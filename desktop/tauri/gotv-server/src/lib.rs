//! Local HTTP server of the GoTV desktop apps (Windows, macOS, Linux).
//!
//! Same behaviour as `desktop/goTV_local.py`, the Linux desktop server:
//! listens on 127.0.0.1 only (here on a free port), serves the app build
//! with SPA fallback, guards against DNS rebinding and forwards
//! `/json/access` to KGS without the Origin header (AGENTS.md,
//! "Proxy-Begründung"). Static files come from an injected resolver, so the
//! Tauri app can serve its embedded assets and tests can use a map - this
//! crate has no Tauri dependency.

mod import_store;
mod open;
mod proxy;
pub mod routing;
mod sgf_store;

/// Opens a URL in the system browser (also used by the desktop app for
/// links that a page opens in a new window).
pub use open::open_in_browser;

use std::io;
use std::path::PathBuf;
use std::sync::Arc;
use std::thread::{self, JoinHandle};
use std::time::Duration;

use tiny_http::{Header, Method, Request, Response};

use routing::Route;

/// The KGS JSON endpoint for clients outside the browser.
pub const KGS_UPSTREAM_URL: &str = "https://www.gokgs.com/json/access";

/// The port asked for first. The page keeps everything (settings, login,
/// replays, training) in the browser storage of its address, and the port is
/// part of that address: a new port at every start was a new, empty storage
/// (12.12.2026). Below the ports systems hand out by themselves.
pub const PREFERRED_PORT: u16 = 18788;

/// Returns the bytes of a build file by its relative path ("index.html",
/// "_app/immutable/x.js"), or None if there is no such file.
pub type Resolver = Arc<dyn Fn(&str) -> Option<Vec<u8>> + Send + Sync>;

/// Opens an address in the system browser.
pub type Opener = Arc<dyn Fn(&str) -> io::Result<()> + Send + Sync>;

#[derive(Clone)]
pub struct Config {
    /// Where `/json/access` goes; tests point it at a local fake.
    pub upstream_url: String,
    /// Where `/kgs-sgf/` game records come from; tests point it at a fake.
    pub files_url: String,
    /// Opens the GoTV download addresses (`/desktop/open-...`); tests record
    /// the address instead of starting a browser.
    pub open_url: Opener,
    /// Tried first; taken (a second GoTV) or None: any free port.
    pub port: Option<u16>,
    /// Where fetched finished games are kept; None: nowhere.
    pub sgf_folder: Option<PathBuf>,
    /// KataGo's strong net (tests use another address).
    pub katago_net_url: String,
    /// The folder of imported games; None: none (the page keeps copies in
    /// the browser then).
    pub import_folder: Option<PathBuf>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            upstream_url: KGS_UPSTREAM_URL.to_string(),
            files_url: proxy::FILES_URL.to_string(),
            katago_net_url: proxy::KATAGO_NET_URL.to_string(),
            open_url: Arc::new(open::open_in_browser),
            port: Some(PREFERRED_PORT),
            sgf_folder: sgf_store::default_folder(),
            import_folder: import_store::default_folder(),
        }
    }
}

/// How long the wanted port may still be busy: GoTV closed and opened again at
/// once - with another port it would start without its settings.
const PORT_TRIES: u32 = 10;
const PORT_RETRY: Duration = Duration::from_millis(100);

type Bound = Result<tiny_http::Server, Box<dyn std::error::Error + Send + Sync + 'static>>;

/// The wanted port, else (a second GoTV runs on it) any free one.
fn bind(wanted: Option<u16>) -> Bound {
    if let Some(port) = wanted {
        for attempt in 1..=PORT_TRIES {
            if let Ok(http) = tiny_http::Server::http(("127.0.0.1", port)) {
                return Ok(http);
            }
            if attempt < PORT_TRIES {
                thread::sleep(PORT_RETRY);
            }
        }
    }
    tiny_http::Server::http("127.0.0.1:0")
}

/// A running server; stops when dropped.
pub struct Server {
    port: u16,
    http: Arc<tiny_http::Server>,
    thread: Option<JoinHandle<()>>,
}

impl Server {
    /// Binds 127.0.0.1 (the wanted port, else a free one) and serves in a
    /// background thread
    /// (one more thread per request, so long-polling never blocks others).
    pub fn start(config: Config, resolver: Resolver) -> io::Result<Self> {
        let http = bind(config.port).map_err(io::Error::other)?;
        let port = http
            .server_addr()
            .to_ip()
            .map(|addr| addr.port())
            .ok_or_else(|| io::Error::other("no TCP port"))?;
        let http = Arc::new(http);
        let context = Arc::new(Context {
            port,
            resolver,
            proxy: proxy::Proxy::new(config.upstream_url)
                .with_files_url(config.files_url)
                .with_katago_net_url(config.katago_net_url)
                .with_sgf_store(config.sgf_folder.map(sgf_store::SgfStore::new)),
            open_url: config.open_url,
            imports: config.import_folder.map(import_store::ImportStore::new),
        });

        let server = Arc::clone(&http);
        let thread = thread::Builder::new()
            .name("gotv-server".into())
            .spawn(move || {
                for request in server.incoming_requests() {
                    let context = Arc::clone(&context);
                    let spawned = thread::Builder::new()
                        .name("gotv-request".into())
                        .spawn(move || context.handle(request));
                    if let Err(err) = spawned {
                        eprintln!("gotv-server: cannot start request thread: {err}");
                    }
                }
            })?;

        Ok(Self {
            port,
            http,
            thread: Some(thread),
        })
    }

    pub fn port(&self) -> u16 {
        self.port
    }

    /// The start page, e.g. http://127.0.0.1:49152/
    pub fn url(&self) -> String {
        format!("http://127.0.0.1:{}/", self.port)
    }
}

impl Drop for Server {
    fn drop(&mut self) {
        self.http.unblock();
        if let Some(thread) = self.thread.take() {
            let _ = thread.join();
        }
    }
}

struct Context {
    port: u16,
    resolver: Resolver,
    proxy: proxy::Proxy,
    open_url: Opener,
    imports: Option<import_store::ImportStore>,
}

impl Context {
    fn handle(&self, mut request: Request) {
        let host = header_value(&request, "Host");
        let origin = header_value(&request, "Origin");
        if let Err(reason) = routing::check_guard(host.as_deref(), origin.as_deref(), self.port) {
            let _ = request.respond(text_response(403, reason));
            return;
        }

        let method = request.method().clone();
        let response = match routing::route(request.url()) {
            Route::Proxy => return self.proxy.handle(request),
            Route::IgsBridge => text_response(
                501,
                "/igs-bridge ist reserviert fuer eine kuenftige IGS-Quelle. Solange die \
                 IGS-Nutzungsbedingungen nicht geprueft sind, wird nichts implementiert.",
            ),
            Route::OpenUrl(url) => match method {
                Method::Post => match (self.open_url)(&url) {
                    Ok(()) => text_response(200, "OK"),
                    Err(err) => {
                        eprintln!("gotv-server: cannot open {url}: {err}");
                        text_response(500, "Browser konnte nicht gestartet werden")
                    }
                },
                _ => text_response(405, "Method not allowed"),
            },
            // Only from the page itself: a request elsewhere has no local Origin.
            Route::OpenSgfFolder => match method {
                Method::Post if origin.is_some() => self.open_sgf_folder(),
                Method::Post => text_response(403, "Forbidden"),
                _ => text_response(405, "Method not allowed"),
            },
            Route::Imports(action, name) => {
                // A real local Origin (an empty one does not count), checked by
                // the guard above, and the header (Codex review, 13.12.2026).
                let page = origin.as_deref().is_some_and(|value| !value.is_empty())
                    && header_value(&request, "X-GoTV-Import").as_deref() == Some("1");
                self.imports(action, &name, &method, page, &mut request)
            }
            // The header: a page elsewhere cannot set it.
            Route::KataGoNet => match method {
                Method::Get if header_value(&request, "X-GoTV-Net").as_deref() == Some("1") => {
                    return self.proxy.pass_katago_net(request);
                }
                Method::Get => text_response(403, "Forbidden"),
                _ => text_response(405, "Method not allowed"),
            },
            Route::KgsSgf(path) => match method {
                Method::Get => self.proxy.fetch_sgf(&path),
                _ => text_response(405, "Method not allowed"),
            },
            Route::BadRequest => text_response(400, "Bad request"),
            Route::Forbidden => text_response(403, "Forbidden"),
            Route::Static(rel) => match method {
                Method::Get | Method::Head | Method::Post => self.serve_static(&rel),
                Method::Options => text_response(404, "Not found"),
                _ => text_response(501, "Unsupported method"),
            },
        };
        // tiny_http leaves out the body for HEAD itself.
        let _ = request.respond(response);
    }

    /// The folder of imported games. Adding, removing and opening only from
    /// the page itself: local Origin and the header X-GoTV-Import.
    fn imports(
        &self,
        action: routing::ImportAction,
        name: &str,
        method: &Method,
        page: bool,
        request: &mut Request,
    ) -> Response<io::Cursor<Vec<u8>>> {
        use routing::ImportAction;
        let Some(store) = &self.imports else {
            return text_response(404, "Not found");
        };
        match (action, method) {
            (ImportAction::Collection, Method::Get) => json_response(store.list_json()),
            (ImportAction::File, Method::Get) => match store.read(name) {
                Some(data) => Response::from_data(data).with_header(header(
                    "Content-Type",
                    "application/x-go-sgf; charset=utf-8",
                )),
                None => text_response(404, "Not found"),
            },
            (_, Method::Post) if !page => text_response(403, "Forbidden"),
            (ImportAction::Collection, Method::Post) => {
                let mut body = Vec::new();
                let limit = import_store::MAX_BYTES as u64 + 1;
                if io::Read::read_to_end(&mut io::Read::take(request.as_reader(), limit), &mut body)
                    .is_err()
                {
                    return text_response(400, "Bad request");
                }
                if body.len() > import_store::MAX_BYTES {
                    return text_response(413, "Too large");
                }
                match store.add(name, &body) {
                    Some(stored) => json_response(format!(
                        "{{\"name\":{}}}",
                        import_store::json_string(&stored)
                    )),
                    None => text_response(422, "Not stored"),
                }
            }
            (ImportAction::Remove, Method::Post) => {
                let number = |key: &str| {
                    routing::query_value(request.url(), key).and_then(|value| value.parse().ok())
                };
                let version = number("size").zip(number("modified"));
                json_response(format!("{{\"ok\":{}}}", store.remove(name, version)))
            }
            (ImportAction::Open, Method::Post) => {
                let opened = store
                    .folder()
                    .and_then(|folder| (self.open_url)(&folder.to_string_lossy()));
                json_response(format!("{{\"ok\":{}}}", opened.is_ok()))
            }
            _ => text_response(405, "Method not allowed"),
        }
    }

    fn open_sgf_folder(&self) -> Response<io::Cursor<Vec<u8>>> {
        let Some(folder) = self.proxy.sgf_folder() else {
            return text_response(404, "Not found");
        };
        match folder.and_then(|folder| (self.open_url)(&folder.to_string_lossy())) {
            Ok(()) => text_response(200, "OK"),
            Err(err) => {
                eprintln!("gotv-server: cannot open the game folder: {err}");
                text_response(500, "Ordner konnte nicht geoeffnet werden")
            }
        }
    }

    fn serve_static(&self, rel: &str) -> Response<io::Cursor<Vec<u8>>> {
        for candidate in routing::static_candidates(rel) {
            if let Some(data) = (self.resolver)(&candidate) {
                return Response::from_data(data)
                    .with_header(header("Content-Type", routing::content_type(&candidate)))
                    .with_header(header("Cache-Control", "no-cache"));
            }
        }
        text_response(404, "Not found")
    }
}

fn header_value(request: &Request, name: &str) -> Option<String> {
    request
        .headers()
        .iter()
        .find(|h| h.field.as_str().as_str().eq_ignore_ascii_case(name))
        .map(|h| h.value.as_str().to_string())
}

fn header(name: &str, value: &str) -> Header {
    Header::from_bytes(name.as_bytes(), value.as_bytes()).expect("valid header")
}

fn json_response(body: String) -> Response<io::Cursor<Vec<u8>>> {
    Response::from_string(body)
        .with_header(header("Content-Type", "application/json; charset=utf-8"))
        .with_header(header("Cache-Control", "no-store"))
}

pub(crate) fn text_response(status: u16, text: &str) -> Response<io::Cursor<Vec<u8>>> {
    Response::from_string(format!("{text}\n"))
        .with_status_code(status)
        .with_header(header("Content-Type", "text/plain; charset=utf-8"))
}
