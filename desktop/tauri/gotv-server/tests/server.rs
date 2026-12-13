//! End-to-end tests: real sockets, a fake KGS upstream on 127.0.0.1, no
//! internet.

use std::collections::HashMap;
use std::io::{Read, Write};
use std::net::TcpStream;
use std::sync::mpsc;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use gotv_server::{Config, Resolver, Server};

struct Reply {
    status: u16,
    headers: Vec<(String, String)>,
    body: String,
}

impl Reply {
    fn header(&self, name: &str) -> Option<&str> {
        self.headers
            .iter()
            .find(|(n, _)| n.eq_ignore_ascii_case(name))
            .map(|(_, v)| v.as_str())
    }

    fn all(&self, name: &str) -> Vec<&str> {
        self.headers
            .iter()
            .filter(|(n, _)| n.eq_ignore_ascii_case(name))
            .map(|(_, v)| v.as_str())
            .collect()
    }
}

/// Sends a raw HTTP/1.1 request (full control over Host/Origin).
fn send(port: u16, method: &str, path: &str, headers: &[(&str, &str)], body: &str) -> Reply {
    let mut stream = TcpStream::connect(("127.0.0.1", port)).unwrap();
    stream
        .set_read_timeout(Some(Duration::from_secs(20)))
        .unwrap();
    let mut text = format!("{method} {path} HTTP/1.1\r\nConnection: close\r\n");
    for (name, value) in headers {
        text.push_str(&format!("{name}: {value}\r\n"));
    }
    if !body.is_empty() {
        text.push_str(&format!("Content-Length: {}\r\n", body.len()));
    }
    text.push_str("\r\n");
    text.push_str(body);
    stream.write_all(text.as_bytes()).unwrap();

    let mut raw = Vec::new();
    stream.read_to_end(&mut raw).unwrap();
    let raw = String::from_utf8_lossy(&raw).to_string();
    let (head, body) = raw.split_once("\r\n\r\n").unwrap_or((&raw, ""));
    let mut lines = head.split("\r\n");
    let status = lines
        .next()
        .unwrap()
        .split(' ')
        .nth(1)
        .unwrap()
        .parse()
        .unwrap();
    let headers = lines
        .filter_map(|l| l.split_once(':'))
        .map(|(n, v)| (n.trim().to_string(), v.trim().to_string()))
        .collect();
    Reply {
        status,
        headers,
        body: body.to_string(),
    }
}

fn get(server: &Server, path: &str) -> Reply {
    let host = format!("127.0.0.1:{}", server.port());
    send(server.port(), "GET", path, &[("Host", &host)], "")
}

fn files() -> Resolver {
    let mut map: HashMap<String, Vec<u8>> = HashMap::new();
    for (path, body) in [
        ("index.html", "START"),
        ("kalender.html", "KALENDER"),
        ("docs/index.html", "DOCS"),
        ("_app/app.js", "JS"),
        ("katago/x.wasm", "WASM"),
    ] {
        map.insert(path.to_string(), body.as_bytes().to_vec());
    }
    Arc::new(move |path: &str| map.get(path).cloned())
}

fn start(upstream_url: &str) -> Server {
    Server::start(
        Config {
            upstream_url: upstream_url.to_string(),
            files_url: "http://127.0.0.1:9".to_string(),
            port: None,
            sgf_folder: None,
            katago_net_url: "http://127.0.0.1:9".to_string(),
            import_folder: None,
            open_url: Arc::new(|_url: &str| Ok(())),
        },
        files(),
    )
    .unwrap()
}

#[test]
fn binds_to_loopback_on_a_free_port() {
    let a = start("http://127.0.0.1:9/json/access");
    let b = start("http://127.0.0.1:9/json/access");
    assert_ne!(a.port(), 0);
    assert_ne!(a.port(), b.port());
    assert_eq!(a.url(), format!("http://127.0.0.1:{}/", a.port()));
}

#[test]
fn serves_files_with_spa_fallback() {
    let server = start("http://127.0.0.1:9/json/access");
    let start_page = get(&server, "/");
    assert_eq!(
        (start_page.status, start_page.body.as_str()),
        (200, "START")
    );
    assert_eq!(
        start_page.header("Content-Type"),
        Some("text/html; charset=utf-8")
    );
    assert_eq!(start_page.header("Cache-Control"), Some("no-cache"));
    assert_eq!(get(&server, "/kalender").body, "KALENDER");
    assert_eq!(get(&server, "/kalender?x=1").body, "KALENDER");
    assert_eq!(get(&server, "/docs").body, "DOCS");
    assert_eq!(get(&server, "/watch/123").body, "START");
    let js = get(&server, "/_app/app.js");
    assert_eq!(js.body, "JS");
    assert_eq!(
        js.header("Content-Type"),
        Some("application/javascript; charset=utf-8")
    );
    assert_eq!(
        get(&server, "/katago/x.wasm").header("Content-Type"),
        Some("application/wasm")
    );
}

#[test]
fn head_sends_no_body() {
    let server = start("http://127.0.0.1:9/json/access");
    let host = format!("127.0.0.1:{}", server.port());
    let reply = send(server.port(), "HEAD", "/", &[("Host", &host)], "");
    assert_eq!(reply.status, 200);
    assert_eq!(reply.body, "");
}

#[test]
fn refuses_traversal_bad_paths_and_the_igs_bridge() {
    let server = start("http://127.0.0.1:9/json/access");
    assert_eq!(get(&server, "/../etc/passwd").status, 403);
    assert_eq!(get(&server, "/%2e%2e/etc/passwd").status, 400);
    assert_eq!(get(&server, "/igs-bridge").status, 501);
}

#[test]
fn guards_against_dns_rebinding() {
    let server = start("http://127.0.0.1:9/json/access");
    let port = server.port();
    let local = format!("127.0.0.1:{port}");
    let localhost = format!("localhost:{port}");
    let origin = format!("http://localhost:{port}");

    let foreign_host = send(port, "GET", "/", &[("Host", "evil.example")], "");
    assert_eq!(
        (foreign_host.status, foreign_host.body.trim()),
        (403, "Forbidden host")
    );
    let other_port = send(port, "GET", "/", &[("Host", "127.0.0.1:1")], "");
    assert_eq!(other_port.status, 403);
    let foreign_origin = send(
        port,
        "GET",
        "/",
        &[("Host", &local), ("Origin", "http://evil.example")],
        "",
    );
    assert_eq!(
        (foreign_origin.status, foreign_origin.body.trim()),
        (403, "Forbidden origin")
    );
    // The proxy is guarded too.
    let proxied = send(
        port,
        "POST",
        "/json/access",
        &[("Host", "evil.example")],
        "{}",
    );
    assert_eq!(proxied.status, 403);

    assert_eq!(
        send(port, "GET", "/", &[("Host", &localhost)], "").status,
        200
    );
    assert_eq!(
        send(
            port,
            "GET",
            "/",
            &[("Host", &local), ("Origin", &origin)],
            ""
        )
        .status,
        200
    );
}

/// What the fake KGS received.
#[derive(Debug, Clone)]
struct Seen {
    method: String,
    url: String,
    headers: Vec<(String, String)>,
    body: String,
}

impl Seen {
    fn header(&self, name: &str) -> Option<&str> {
        self.headers
            .iter()
            .find(|(n, _)| n.eq_ignore_ascii_case(name))
            .map(|(_, v)| v.as_str())
    }
}

/// A fake KGS on 127.0.0.1. GET waits for `release` (long-polling).
fn fake_kgs() -> (String, Arc<Mutex<Vec<Seen>>>, mpsc::Sender<()>) {
    let server = tiny_http::Server::http("127.0.0.1:0").unwrap();
    let port = server.server_addr().to_ip().unwrap().port();
    let seen = Arc::new(Mutex::new(Vec::new()));
    let (release, released) = mpsc::channel::<()>();
    let released = Arc::new(Mutex::new(released));
    let log = Arc::clone(&seen);
    thread::spawn(move || {
        for mut request in server.incoming_requests() {
            let log = Arc::clone(&log);
            let released = Arc::clone(&released);
            thread::spawn(move || {
                let mut body = String::new();
                request.as_reader().read_to_string(&mut body).unwrap();
                let entry = Seen {
                    method: request.method().as_str().to_string(),
                    url: request.url().to_string(),
                    headers: request
                        .headers()
                        .iter()
                        .map(|h| {
                            (
                                h.field.as_str().as_str().to_string(),
                                h.value.as_str().to_string(),
                            )
                        })
                        .collect(),
                    body: body.clone(),
                };
                log.lock().unwrap().push(entry);
                let header = |n: &str, v: &str| tiny_http::Header::from_bytes(n, v).unwrap();
                let response = match request.method() {
                    tiny_http::Method::Get => {
                        released
                            .lock()
                            .unwrap()
                            .recv_timeout(Duration::from_secs(15))
                            .unwrap();
                        tiny_http::Response::from_string(r#"{"messages":[{"type":"HELLO"}]}"#)
                            .with_header(header("Content-Type", "application/json;charset=UTF-8"))
                    }
                    tiny_http::Method::Options => {
                        tiny_http::Response::from_string("").with_status_code(204)
                    }
                    _ if body.contains("bad") => {
                        tiny_http::Response::from_string("nope").with_status_code(403)
                    }
                    _ => tiny_http::Response::from_string(format!("echo:{body}"))
                        .with_header(header("Content-Type", "text/plain;charset=UTF-8"))
                        .with_header(header(
                            "Set-Cookie",
                            "JSESSIONID=abc; Path=/json; Domain=www.gokgs.com; Secure; HttpOnly",
                        ))
                        .with_header(header("Set-Cookie", "other=1; Path=/json"))
                        .with_header(header("X-Internal", "secret"))
                        .with_header(header("Cache-Control", "no-store")),
                };
                request.respond(response).unwrap();
            });
        }
    });
    (
        format!("http://127.0.0.1:{port}/json/access"),
        seen,
        release,
    )
}

#[test]
fn proxies_post_without_origin_and_with_cookies() {
    let (upstream, seen, _release) = fake_kgs();
    let server = start(&upstream);
    let port = server.port();
    let host = format!("127.0.0.1:{port}");
    let origin = format!("http://127.0.0.1:{port}");

    let reply = send(
        port,
        "POST",
        "/json/access",
        &[
            ("Host", &host),
            ("Origin", &origin),
            ("Cookie", "JSESSIONID=abc"),
            ("Content-Type", "application/json;charset=UTF-8"),
            ("Referer", &origin),
        ],
        r#"{"type":"LOGIN"}"#,
    );
    assert_eq!(reply.status, 200);
    assert_eq!(reply.body, r#"echo:{"type":"LOGIN"}"#);
    assert_eq!(
        reply.header("Content-Type"),
        Some("text/plain;charset=UTF-8")
    );
    assert_eq!(reply.header("Cache-Control"), Some("no-store"));
    assert_eq!(reply.header("X-Internal"), None);
    assert_eq!(
        reply.all("Set-Cookie"),
        vec![
            "JSESSIONID=abc; Path=/json; HttpOnly",
            "other=1; Path=/json"
        ]
    );

    let request = seen.lock().unwrap()[0].clone();
    assert_eq!(request.method, "POST");
    assert_eq!(request.url, "/json/access");
    assert_eq!(request.body, r#"{"type":"LOGIN"}"#);
    assert_eq!(request.header("Origin"), None, "Origin must not reach KGS");
    assert_eq!(request.header("Referer"), None);
    assert_eq!(request.header("Cookie"), Some("JSESSIONID=abc"));
    assert_eq!(
        request.header("Content-Type"),
        Some("application/json;charset=UTF-8")
    );
    assert_eq!(
        request.header("Host"),
        Some(
            upstream
                .trim_start_matches("http://")
                .trim_end_matches("/json/access")
        )
    );
}

#[test]
fn passes_kgs_errors_and_options_through() {
    let (upstream, _seen, _release) = fake_kgs();
    let server = start(&upstream);
    let host = format!("127.0.0.1:{}", server.port());
    let denied = send(
        server.port(),
        "POST",
        "/json/access",
        &[("Host", &host)],
        "bad",
    );
    assert_eq!((denied.status, denied.body.as_str()), (403, "nope"));
    let options = send(
        server.port(),
        "OPTIONS",
        "/json/access",
        &[("Host", &host)],
        "",
    );
    assert_eq!(options.status, 204);
}

#[test]
fn long_polling_get_does_not_block_other_requests() {
    let (upstream, seen, release) = fake_kgs();
    let server = start(&upstream);
    let port = server.port();
    let host = format!("127.0.0.1:{port}");

    let poll_host = host.clone();
    let poll = thread::spawn(move || {
        send(
            port,
            "GET",
            "/json/access",
            &[("Host", &poll_host), ("Cookie", "JSESSIONID=abc")],
            "",
        )
    });
    // Wait until the GET is held open upstream.
    let deadline = Instant::now() + Duration::from_secs(10);
    while !seen.lock().unwrap().iter().any(|s| s.method == "GET") {
        assert!(Instant::now() < deadline, "GET never reached the fake KGS");
        thread::sleep(Duration::from_millis(20));
    }

    // Meanwhile: static files and a POST still answer.
    assert_eq!(get(&server, "/").body, "START");
    let post = send(port, "POST", "/json/access", &[("Host", &host)], "x");
    assert_eq!(post.body, "echo:x");
    assert!(!poll.is_finished());

    release.send(()).unwrap();
    let reply = poll.join().unwrap();
    assert_eq!(reply.status, 200);
    assert_eq!(reply.body, r#"{"messages":[{"type":"HELLO"}]}"#);
    let get_seen = seen
        .lock()
        .unwrap()
        .iter()
        .find(|s| s.method == "GET")
        .cloned()
        .unwrap();
    assert_eq!(get_seen.header("Cookie"), Some("JSESSIONID=abc"));
}

#[test]
fn unreachable_kgs_gives_502() {
    // Port 9 (discard) is closed on loopback.
    let server = start("http://127.0.0.1:9/json/access");
    let host = format!("127.0.0.1:{}", server.port());
    let reply = send(
        server.port(),
        "POST",
        "/json/access",
        &[("Host", &host)],
        "x",
    );
    assert_eq!(reply.status, 502);
}

#[test]
fn opens_a_known_installer_in_the_browser_on_post_only() {
    let opened: Arc<Mutex<Vec<String>>> = Arc::new(Mutex::new(Vec::new()));
    let record = Arc::clone(&opened);
    let server = Server::start(
        Config {
            upstream_url: "http://127.0.0.1:9/json/access".to_string(),
            files_url: "http://127.0.0.1:9".to_string(),
            port: None,
            sgf_folder: None,
            katago_net_url: "http://127.0.0.1:9".to_string(),
            import_folder: None,
            open_url: Arc::new(move |url: &str| {
                record.lock().unwrap().push(url.to_string());
                Ok(())
            }),
        },
        files(),
    )
    .unwrap();
    let host = format!("127.0.0.1:{}", server.port());
    let origin = format!("http://127.0.0.1:{}", server.port());
    let path = "/desktop/open-download/GoTV-windows-x64-setup.exe";

    // GET does not open anything.
    assert_eq!(get(&server, path).status, 405);
    // An unknown file is refused.
    let unknown = send(
        server.port(),
        "POST",
        "/desktop/open-download/other.exe",
        &[("Host", &host), ("Origin", &origin)],
        "",
    );
    assert_eq!(unknown.status, 403);
    // Another website cannot trigger it.
    let foreign = send(
        server.port(),
        "POST",
        path,
        &[("Host", &host), ("Origin", "https://evil.example")],
        "",
    );
    assert_eq!(foreign.status, 403);
    assert!(opened.lock().unwrap().is_empty());

    let reply = send(
        server.port(),
        "POST",
        path,
        &[("Host", &host), ("Origin", &origin)],
        "",
    );
    assert_eq!(reply.status, 200);
    assert_eq!(
        *opened.lock().unwrap(),
        vec![
            "https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-windows-x64-setup.exe"
                .to_string()
        ]
    );
}

/// KGS game records go through `/kgs-sgf/` (files.gokgs.com has no CORS):
/// only the exact record path, only GET.
#[test]
fn fetches_kgs_game_records_and_nothing_else() {
    let records = tiny_http::Server::http("127.0.0.1:0").unwrap();
    let port = records.server_addr().to_ip().unwrap().port();
    let asked: Arc<Mutex<Vec<String>>> = Arc::new(Mutex::new(Vec::new()));
    let log = Arc::clone(&asked);
    thread::spawn(move || {
        for request in records.incoming_requests() {
            log.lock().unwrap().push(request.url().to_string());
            let _ = request.respond(tiny_http::Response::from_string("(;GM[1]SZ[19];B[pd])"));
        }
    });
    let server = Server::start(
        Config {
            upstream_url: "http://127.0.0.1:9/json/access".to_string(),
            files_url: format!("http://127.0.0.1:{port}"),
            port: None,
            sgf_folder: None,
            katago_net_url: "http://127.0.0.1:9".to_string(),
            import_folder: None,
            open_url: Arc::new(|_url: &str| Ok(())),
        },
        files(),
    )
    .unwrap();
    let host = format!("127.0.0.1:{}", server.port());
    let reply = send(
        server.port(),
        "GET",
        "/kgs-sgf/games/2026/11/30/andy1975-kim.sgf",
        &[("Host", &host)],
        "",
    );
    assert_eq!(reply.status, 200);
    assert_eq!(reply.body, "(;GM[1]SZ[19];B[pd])");
    assert!(reply.header("Content-Type").unwrap().contains("go-sgf"));
    assert_eq!(reply.header("Cache-Control"), Some("no-store"));
    let other = send(
        server.port(),
        "GET",
        "/kgs-sgf/games/2026/11/30/../x.sgf",
        &[("Host", &host)],
        "",
    );
    assert_eq!(other.status, 403);
    let post = send(
        server.port(),
        "POST",
        "/kgs-sgf/games/2026/11/30/andy1975-kim.sgf",
        &[("Host", &host)],
        "",
    );
    assert_eq!(post.status, 405);
    assert_eq!(
        *asked.lock().unwrap(),
        vec!["/games/2026/11/30/andy1975-kim.sgf".to_string()]
    );
}

/// "Herunterladen und verwenden" (13.12.2026): the one fixed file, only for
/// GoTV's own page.
#[test]
fn passes_on_the_katago_net_and_only_to_the_page() {
    let nets = tiny_http::Server::http("127.0.0.1:0").unwrap();
    let port = nets.server_addr().to_ip().unwrap().port();
    let asked: Arc<Mutex<Vec<String>>> = Arc::default();
    let log = Arc::clone(&asked);
    thread::spawn(move || {
        for (index, request) in nets.incoming_requests().enumerate() {
            log.lock().unwrap().push(request.url().to_string());
            let _ = request.respond(if index == 0 {
                tiny_http::Response::from_string("NETZ")
            } else {
                tiny_http::Response::from_string("weg").with_status_code(404)
            });
        }
    });
    let server = Server::start(
        Config {
            upstream_url: "http://127.0.0.1:9/json/access".to_string(),
            files_url: "http://127.0.0.1:9".to_string(),
            port: None,
            sgf_folder: None,
            katago_net_url: format!("http://127.0.0.1:{port}/b18.bin.gz"),
            import_folder: None,
            open_url: Arc::new(|_url: &str| Ok(())),
        },
        files(),
    )
    .unwrap();
    let host = format!("127.0.0.1:{}", server.port());
    let ask = |method: &str, headers: &[(&str, &str)]| {
        let headers = [&[("Host", host.as_str())], headers].concat();
        let path = "/desktop/katago-net?url=http://evil.example/x";
        send(server.port(), method, path, &headers, "")
    };
    assert_eq!(ask("GET", &[]).status, 403);
    assert_eq!(ask("POST", &[("X-GoTV-Net", "1")]).status, 405);
    assert!(asked.lock().unwrap().is_empty());
    let reply = ask("GET", &[("X-GoTV-Net", "1")]);
    assert_eq!((reply.status, reply.body.as_str()), (200, "NETZ"));
    assert_eq!(
        reply.header("Content-Type"),
        Some("application/octet-stream")
    );
    assert_eq!(ask("GET", &[("X-GoTV-Net", "1")]).status, 502);
    assert_eq!(*asked.lock().unwrap(), ["/b18.bin.gz", "/b18.bin.gz"]);
}

/// The page's storage belongs to its address: the same port at every start,
/// a second GoTV gets a free one.
#[test]
fn takes_the_wanted_port_again_and_a_free_one_if_it_is_taken() {
    let wanted = start("http://127.0.0.1:9/json/access").port();
    let on_port = || {
        Server::start(
            Config {
                upstream_url: "http://127.0.0.1:9/json/access".to_string(),
                files_url: "http://127.0.0.1:9".to_string(),
                port: Some(wanted),
                sgf_folder: None,
                katago_net_url: "http://127.0.0.1:9".to_string(),
                import_folder: None,
                open_url: Arc::new(|_url: &str| Ok(())),
            },
            files(),
        )
        .unwrap()
    };
    let first = on_port();
    assert_eq!(first.port(), wanted);
    assert_eq!(get(&first, "/").status, 200);
    let second = on_port();
    assert_ne!(second.port(), wanted);
    drop(first);
    drop(second);
    assert_eq!(on_port().port(), wanted);
}

/// A finished game is fetched once; its folder opens only for the page.
#[test]
fn keeps_finished_games_and_opens_their_folder() {
    let records = tiny_http::Server::http("127.0.0.1:0").unwrap();
    let records_port = records.server_addr().to_ip().unwrap().port();
    let asked = Arc::new(Mutex::new(0));
    let count = Arc::clone(&asked);
    thread::spawn(move || {
        for request in records.incoming_requests() {
            *count.lock().unwrap() += 1;
            let _ = request.respond(tiny_http::Response::from_string("(;GM[1]RE[W+12.5];B[pd])"));
        }
    });
    let folder = std::env::temp_dir().join(format!("gotv-server-sgf-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&folder);
    let opened: Arc<Mutex<Vec<String>>> = Arc::new(Mutex::new(Vec::new()));
    let log = Arc::clone(&opened);
    let server = Server::start(
        Config {
            upstream_url: "http://127.0.0.1:9/json/access".to_string(),
            files_url: format!("http://127.0.0.1:{records_port}"),
            port: None,
            sgf_folder: Some(folder.clone()),
            katago_net_url: "http://127.0.0.1:9".to_string(),
            import_folder: None,
            open_url: Arc::new(move |url: &str| {
                log.lock().unwrap().push(url.to_string());
                Ok(())
            }),
        },
        files(),
    )
    .unwrap();
    for _ in 0..2 {
        let reply = get(&server, "/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf");
        assert_eq!(reply.status, 200);
        assert_eq!(reply.body, "(;GM[1]RE[W+12.5];B[pd])");
        assert!(reply.header("Content-Type").unwrap().contains("go-sgf"));
        assert_eq!(reply.header("Cache-Control"), Some("no-store"));
    }
    assert_eq!(*asked.lock().unwrap(), 1);
    assert!(folder.join("2026-12-09 littlet-andy1975.sgf").is_file());

    let host = format!("127.0.0.1:{}", server.port());
    let origin = format!("http://{host}");
    let path = "/desktop/open-sgf-folder";
    assert_eq!(get(&server, path).status, 405);
    let without = send(server.port(), "POST", path, &[("Host", &host)], "");
    assert_eq!(without.status, 403);
    assert!(opened.lock().unwrap().is_empty());
    let headers = [("Host", host.as_str()), ("Origin", origin.as_str())];
    assert_eq!(send(server.port(), "POST", path, &headers, "").status, 200);
    assert_eq!(
        *opened.lock().unwrap(),
        vec![folder.to_string_lossy().to_string()]
    );
    std::fs::remove_dir_all(&folder).unwrap();
}

#[test]
fn keeps_imported_games_in_their_own_folder_and_only_for_the_page() {
    let folder = std::env::temp_dir().join(format!("gotv-server-imports-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&folder);
    let server = Server::start(
        Config {
            upstream_url: "http://127.0.0.1:9/json/access".to_string(),
            files_url: "http://127.0.0.1:9".to_string(),
            port: None,
            sgf_folder: None,
            katago_net_url: "http://127.0.0.1:9".to_string(),
            import_folder: Some(folder.clone()),
            open_url: Arc::new(|_url: &str| Ok(())),
        },
        files(),
    )
    .unwrap();
    let host = format!("127.0.0.1:{}", server.port());
    let origin = format!("http://{host}");
    let page = [
        ("Host", host.as_str()),
        ("Origin", origin.as_str()),
        ("X-GoTV-Import", "1"),
    ];
    let game = "(;GM[1]SZ[19]PB[andy1975]PW[Kylie]RE[W+3.5];B[pd];W[dp])";
    let name = "Partie%20gegen%20J%C3%B6rg.sgf";

    // Not from the page: nothing is stored.
    let without = send(
        server.port(),
        "POST",
        &format!("/desktop/imports?name={name}"),
        &page[..2],
        game,
    );
    assert_eq!(without.status, 403);
    assert_eq!(get(&server, "/desktop/imports").body, "{\"files\":[]}");

    let added = send(
        server.port(),
        "POST",
        &format!("/desktop/imports?name={name}"),
        &page,
        game,
    );
    assert_eq!(
        (added.status, added.body.as_str()),
        (200, "{\"name\":\"Partie gegen Jörg.sgf\"}")
    );
    let again = send(
        server.port(),
        "POST",
        &format!("/desktop/imports?name={name}"),
        &page,
        game,
    );
    assert_eq!(again.body, "{\"name\":\"Partie gegen Jörg (2).sgf\"}");
    assert!(get(&server, "/desktop/imports")
        .body
        .contains("\"Partie gegen Jörg.sgf\""));
    assert_eq!(
        get(&server, &format!("/desktop/imports/file?name={name}")).body,
        game
    );
    assert_eq!(
        get(&server, "/desktop/imports/file?name=..%2Fsecret.sgf").status,
        404
    );
    let refused = send(
        server.port(),
        "POST",
        "/desktop/imports?name=x.sgf",
        &page,
        "<html>",
    );
    assert_eq!(refused.status, 422);

    let remove = format!("/desktop/imports/remove?name={name}");
    assert_eq!(
        get(&server, "/desktop/imports/file?name=a%2.sgf").status,
        400
    );
    assert_eq!(
        send(server.port(), "POST", &remove, &page[..2], "").status,
        403
    );
    assert!(folder.join("Partie gegen Jörg.sgf").is_file());
    assert_eq!(
        send(server.port(), "POST", &remove, &page, "").body,
        "{\"ok\":true}"
    );
    assert!(!folder.join("Partie gegen Jörg.sgf").exists());
    let _ = std::fs::remove_dir_all(&folder);
}
