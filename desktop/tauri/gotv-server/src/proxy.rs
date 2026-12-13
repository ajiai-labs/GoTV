//! Forwards `/json/access` to KGS.
//!
//! The Origin header is deliberately NOT forwarded: even the regular
//! /json/access endpoint enforces KGS' origin whitelist and answers 403 for
//! http://127.0.0.1:<port>; without Origin it answers 200 + cookie
//! (measured, see AGENTS.md "Proxy-Begründung").

use crate::sgf_store::SgfStore;
use std::io::Read;
use std::time::Duration;

use tiny_http::{Header, Request, Response, StatusCode};
use ureq::http;

/// Headers passed from the app to KGS; everything else (Origin, Host,
/// Referer, Accept-Encoding, ...) is dropped.
const REQUEST_HEADERS: &[&str] = &[
    "accept",
    "accept-language",
    "content-type",
    "cookie",
    "user-agent",
    "x-requested-with",
];

/// Headers passed from KGS back to the app (Content-Length is set anew).
const RESPONSE_HEADERS: &[&str] = &[
    "content-type",
    "set-cookie",
    "cache-control",
    "expires",
    "pragma",
];

/// Largest request body accepted from the app (KGS messages are small).
const MAX_REQUEST_BODY: u64 = 1024 * 1024;
/// Largest KGS response read.
const MAX_RESPONSE_BODY: u64 = 32 * 1024 * 1024;

/// Connecting normally takes about 30 ms. On 12.12.2026 KGS never answered the
/// connection of one poll: the move had reached KGS and the game went on, the
/// board stood still. So: a short limit and another try at once.
const CONNECT_TIMEOUT: Duration = Duration::from_secs(5);
const CONNECT_TRIES: u32 = 3;
/// POST/OPTIONS; GET is KGS long-polling and has no timeout at all.
const REQUEST_TIMEOUT: Duration = Duration::from_secs(60);

/// Where KGS keeps its game records (`/kgs-sgf/`).
pub const FILES_URL: &str = "https://files.gokgs.com";
/// Largest game record read.
const MAX_SGF_BODY: u64 = 2 * 1024 * 1024;

/// KataGo's strong net b18: this one file only (as in goTV_local.py and
/// STRONG_NET in the app). The page checks it (SHA-256).
pub const KATAGO_NET_URL: &str = "https://media.katagotraining.org/uploaded/networks/models/kata1/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz";
const MAX_KATAGO_NET: u64 = 200 * 1024 * 1024;
/// 98 MB over a slow line.
const KATAGO_NET_TIMEOUT: Duration = Duration::from_secs(60 * 60);

pub struct Proxy {
    upstream_url: String,
    files_url: String,
    katago_net_url: String,
    /// Finished games kept on disk.
    sgf_store: Option<SgfStore>,
    /// For GET: KGS keeps the request open until messages arrive.
    long_poll: ureq::Agent,
    /// For POST/OPTIONS.
    short: ureq::Agent,
}

impl Proxy {
    pub fn new(upstream_url: String) -> Self {
        Self {
            upstream_url,
            files_url: FILES_URL.to_string(),
            katago_net_url: KATAGO_NET_URL.to_string(),
            sgf_store: None,
            long_poll: agent(CONNECT_TIMEOUT, None),
            short: agent(CONNECT_TIMEOUT, Some(REQUEST_TIMEOUT)),
        }
    }

    /// Another host for the game records (tests).
    pub fn with_files_url(mut self, url: String) -> Self {
        self.files_url = url;
        self
    }

    /// Another address for the net (tests).
    pub fn with_katago_net_url(mut self, url: String) -> Self {
        self.katago_net_url = url;
        self
    }

    pub(crate) fn with_sgf_store(mut self, store: Option<SgfStore>) -> Self {
        self.sgf_store = store;
        self
    }

    /// The folder of the kept games, if there is one.
    pub(crate) fn sgf_folder(&self) -> Option<std::io::Result<&std::path::Path>> {
        self.sgf_store.as_ref().map(SgfStore::folder)
    }

    /// A KGS game record; `path` comes from `routing::kgs_sgf_path` only.
    pub fn fetch_sgf(&self, path: &str) -> Response<std::io::Cursor<Vec<u8>>> {
        if let Some(data) = self.sgf_store.as_ref().and_then(|store| store.read(path)) {
            return sgf_response(200, data);
        }
        let url = format!("{}{path}", self.files_url);
        let began = std::time::Instant::now();
        let result = self
            .short
            .get(&url)
            .header("User-Agent", "GoTV")
            .call()
            .map_err(|e| e.to_string())
            .and_then(|upstream| {
                let status = upstream.status().as_u16();
                upstream
                    .into_body()
                    .with_config()
                    .limit(MAX_SGF_BODY)
                    .read_to_vec()
                    .map(|data| (status, data))
                    .map_err(|e| e.to_string())
            });
        match result {
            Ok((status, data)) => {
                // Each game once, no names - as goTV_local.py (13.12.2026).
                eprintln!(
                    "gotv-server game record from KGS: HTTP {status}, {} bytes in {:.1} s",
                    data.len(),
                    began.elapsed().as_secs_f32()
                );
                if let (200, Some(store)) = (status, &self.sgf_store) {
                    store.keep(path, &data);
                }
                sgf_response(status, data)
            }
            Err(err) => {
                eprintln!(
                    "gotv-server sgf error after {:.1} s: {err}",
                    began.elapsed().as_secs_f32()
                );
                crate::text_response(502, "KGS file error")
            }
        }
    }

    /// The net, passed on as it comes - nothing from the request is used.
    pub fn pass_katago_net(&self, request: Request) {
        let upstream = agent(CONNECT_TIMEOUT, Some(KATAGO_NET_TIMEOUT))
            .get(&self.katago_net_url)
            .header("User-Agent", "GoTV")
            .call()
            .map_err(|e| e.to_string())
            .and_then(|upstream| match upstream.status().as_u16() {
                200 => Ok(upstream),
                status => Err(format!("HTTP {status}")),
            });
        match upstream {
            Ok(upstream) => {
                let body = upstream.into_body();
                let length = body
                    .content_length()
                    .and_then(|bytes| usize::try_from(bytes).ok());
                let reader = body.into_with_config().limit(MAX_KATAGO_NET).reader();
                let headers = vec![
                    Header::from_bytes("Content-Type", "application/octet-stream")
                        .expect("valid header"),
                    Header::from_bytes("Cache-Control", "no-store").expect("valid header"),
                ];
                // An error here: "Abbrechen", or the window was closed.
                let _ = request.respond(Response::new(
                    StatusCode(200),
                    headers,
                    reader,
                    length,
                    None,
                ));
            }
            Err(err) => {
                eprintln!("gotv-server KataGo net error: {err}");
                let _ = request.respond(crate::text_response(502, "KataGo net error"));
            }
        }
    }

    pub fn handle(&self, mut request: Request) {
        let response = match self.forward(&mut request) {
            Ok(response) => response,
            Err(err) => {
                eprintln!("gotv-server proxy error: {err}");
                crate::text_response(502, "KGS proxy error")
            }
        };
        let _ = request.respond(response);
    }

    fn forward(&self, request: &mut Request) -> Result<Response<std::io::Cursor<Vec<u8>>>, String> {
        let method = request.method().as_str().to_ascii_uppercase();
        let (agent, method) = match method.as_str() {
            "GET" => (&self.long_poll, http::Method::GET),
            "POST" => (&self.short, http::Method::POST),
            "OPTIONS" => (&self.short, http::Method::OPTIONS),
            _ => return Ok(crate::text_response(501, "Unsupported method")),
        };

        let mut body = Vec::new();
        request
            .as_reader()
            .take(MAX_REQUEST_BODY)
            .read_to_end(&mut body)
            .map_err(|e| format!("reading request body: {e}"))?;

        let mut builder = http::Request::builder()
            .method(method)
            .uri(&self.upstream_url);
        for header in request.headers() {
            let name = header.field.as_str().as_str().to_ascii_lowercase();
            if REQUEST_HEADERS.contains(&name.as_str()) {
                builder = builder.header(name, header.value.as_str());
            }
        }

        let result = if body.is_empty() {
            run_connecting(agent, &builder.body(()).map_err(|e| e.to_string())?)
        } else {
            run_connecting(agent, &builder.body(body).map_err(|e| e.to_string())?)
        };
        let upstream = result.map_err(|e| e.to_string())?;

        let status = upstream.status().as_u16();
        let mut headers = Vec::new();
        for (name, value) in upstream.headers() {
            let name = name.as_str();
            if !RESPONSE_HEADERS.contains(&name) {
                continue;
            }
            let Ok(value) = value.to_str() else { continue };
            let value = if name == "set-cookie" {
                crate::routing::rewrite_set_cookie(value)
            } else {
                value.to_string()
            };
            if let Ok(header) = Header::from_bytes(name.as_bytes(), value.as_bytes()) {
                headers.push(header);
            }
        }
        let data = upstream
            .into_body()
            .with_config()
            .limit(MAX_RESPONSE_BODY)
            .read_to_vec()
            .map_err(|e| format!("reading KGS response: {e}"))?;

        let mut response = Response::from_data(data).with_status_code(StatusCode(status));
        for header in headers {
            response.add_header(header);
        }
        Ok(response)
    }
}

fn sgf_response(status: u16, data: Vec<u8>) -> Response<std::io::Cursor<Vec<u8>>> {
    Response::from_data(data)
        .with_status_code(StatusCode(status))
        .with_header(
            Header::from_bytes("Content-Type", "application/x-go-sgf; charset=utf-8")
                .expect("valid header"),
        )
        // A game that can go on must not stay in the browser's cache; the
        // finished ones are on disk (DeepSeek review, 12.12.2026).
        .with_header(Header::from_bytes("Cache-Control", "no-store").expect("valid header"))
}

/// Runs the request, connecting again when KGS does not answer the connection.
/// Nothing is sent before the connection stands, so a move never goes twice.
fn run_connecting<B: ureq::AsSendBody + Clone>(
    agent: &ureq::Agent,
    request: &http::Request<B>,
) -> Result<http::Response<ureq::Body>, ureq::Error> {
    let mut attempt = 1;
    loop {
        match agent.run(request.clone()) {
            Err(ureq::Error::Timeout(ureq::Timeout::Connect)) if attempt < CONNECT_TRIES => {
                eprintln!("gotv-server: KGS did not answer the connection (try {attempt})");
                attempt += 1;
            }
            result => return result,
        }
    }
}

fn agent(connect: Duration, timeout: Option<Duration>) -> ureq::Agent {
    ureq::Agent::config_builder()
        // KGS status codes (403, 500, ...) go to the app unchanged.
        .http_status_as_error(false)
        .max_redirects(0)
        .timeout_connect(Some(connect))
        .timeout_global(timeout)
        .build()
        .into()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::TcpListener;
    use std::sync::mpsc;

    #[test]
    fn connects_again_when_kgs_does_not_answer_the_connection() {
        // Accepts, but never answers the TLS handshake.
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("https://{}/json/access", listener.local_addr().unwrap());
        let (seen, tries) = mpsc::channel();
        std::thread::spawn(move || {
            let mut open = Vec::new();
            for stream in listener.incoming() {
                open.push(stream);
                let _ = seen.send(());
            }
        });
        // The long poll has no limit of its own - only connecting has one.
        let agent = agent(Duration::from_millis(100), None);
        let request = http::Request::builder().uri(url).body(()).unwrap();
        let result = run_connecting(&agent, &request);
        assert!(matches!(
            result,
            Err(ureq::Error::Timeout(ureq::Timeout::Connect))
        ));
        std::thread::sleep(Duration::from_millis(50));
        assert_eq!(tries.try_iter().count() as u32, CONNECT_TRIES);
    }
}
