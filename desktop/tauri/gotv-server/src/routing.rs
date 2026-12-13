//! Request routing, DNS-rebinding guard and static-file lookup.
//!
//! Pure functions without I/O, so they are unit-tested directly. Behaviour
//! mirrors `desktop/goTV_local.py` (the Linux desktop server).

/// The KGS endpoint the app calls (built with `VITE_API_URL=/json/access`).
pub const PROXY_PATH: &str = "/json/access";

/// Reserved for a future IGS source; answers 501 until the IGS terms of
/// use are checked (AGENTS.md, "IgsTvSource - BLOCKIERT").
const IGS_BRIDGE_PATH: &str = "/igs-bridge";

const INDEX: &str = "index.html";

/// GoTV's releases on GitHub.
pub const RELEASES_URL: &str = "https://github.com/ajiai-labs/GoTV/releases";

/// The installers the app may open in the system browser (update notice):
/// the fixed names every release carries (.github/workflows/desktop.yml).
/// Only these - the endpoint never opens an address from the request.
pub const DOWNLOAD_FILES: [&str; 5] = [
    "GoTV-windows-x64-setup.exe",
    "GoTV-windows-x64.msi",
    "GoTV-macos-universal.dmg",
    "GoTV-linux-x86_64.AppImage",
    "GoTV-linux-amd64.deb",
];

const OPEN_DOWNLOAD_PREFIX: &str = "/desktop/open-download/";

/// KGS game records (files.gokgs.com has no CORS): "Meine letzten Partien mit
/// KataGo". Only `/kgs-sgf/games/YYYY/M/D/white[-black][-N].sgf`, never an
/// address from the request (mirrors `SGF_PATH_RE` in goTV_local.py).
const KGS_SGF_PREFIX: &str = "/kgs-sgf/";
const OPEN_RELEASES_PATH: &str = "/desktop/open-releases";
const OPEN_SGF_FOLDER_PATH: &str = "/desktop/open-sgf-folder";
/// The folder of imported games (import_store.rs), like goTV_local.py.
const IMPORTS_PATH: &str = "/desktop/imports";

/// KataGo's strong net from the KataGo project, like goTV_local.py.
const KATAGO_NET_PATH: &str = "/desktop/katago-net";

/// What is asked of the folder of imported games.
#[derive(Debug, PartialEq, Eq)]
pub enum ImportAction {
    /// `/desktop/imports`: GET the list, POST a copy (body: the SGF).
    Collection,
    /// `/desktop/imports/file?name=N`: GET one file.
    File,
    /// `/desktop/imports/remove?name=N`: POST, deletes that file.
    Remove,
    /// `/desktop/imports/open`: POST, shows the folder.
    Open,
}

/// Where a request goes.
#[derive(Debug, PartialEq, Eq)]
pub enum Route {
    /// `/json/access` - forwarded to KGS.
    Proxy,
    /// `/igs-bridge` - deliberately not implemented (501).
    IgsBridge,
    /// `/desktop/open-download/<file>`, `/desktop/open-releases` - opens this
    /// GitHub address in the system browser (POST only).
    OpenUrl(String),
    /// `/desktop/open-sgf-folder` - shows the folder of the kept games in the
    /// file manager (POST from the page only).
    OpenSgfFolder,
    /// `/desktop/imports...` - the folder of imported games; the `name`
    /// from the query, decoded (checked by import_store::valid_name).
    Imports(ImportAction, String),
    /// `/desktop/katago-net` - the one fixed net file (GET from the page only).
    KataGoNet,
    /// `/kgs-sgf/...` - this path fetched from files.gokgs.com (GET only).
    KgsSgf(String),
    /// A file of the build; the relative path ("" = the start page).
    Static(String),
    /// Characters outside `[A-Za-z0-9_\-./]` (400).
    BadRequest,
    /// The path leaves the build directory (403).
    Forbidden,
}

/// Maps a request URL (path plus optional query) to a route.
pub fn route(url: &str) -> Route {
    let path = url.split(['?', '#']).next().unwrap_or("");
    if path == PROXY_PATH {
        return Route::Proxy;
    }
    if path == IGS_BRIDGE_PATH || path.starts_with("/igs-bridge/") {
        return Route::IgsBridge;
    }
    if path == OPEN_SGF_FOLDER_PATH {
        return Route::OpenSgfFolder;
    }
    if path == KATAGO_NET_PATH {
        return Route::KataGoNet;
    }
    if let Some(rest) = path.strip_prefix(IMPORTS_PATH) {
        let action = match rest {
            "" => ImportAction::Collection,
            "/file" => ImportAction::File,
            "/remove" => ImportAction::Remove,
            "/open" => ImportAction::Open,
            _ => return Route::Forbidden,
        };
        // A name that is there but cannot be read: 400 (as goTV_local.py).
        let raw = url
            .split_once('?')
            .is_some_and(|(_, query)| query.split('&').any(|pair| pair.starts_with("name=")));
        return match query_value(url, "name") {
            Some(name) => Route::Imports(action, name),
            None if raw => Route::BadRequest,
            None => Route::Imports(action, String::new()),
        };
    }
    if path == OPEN_RELEASES_PATH {
        return Route::OpenUrl(format!("{RELEASES_URL}/latest"));
    }
    if let Some(file) = path.strip_prefix(OPEN_DOWNLOAD_PREFIX) {
        return match DOWNLOAD_FILES.iter().find(|name| **name == file) {
            Some(name) => Route::OpenUrl(format!("{RELEASES_URL}/latest/download/{name}")),
            None => Route::Forbidden,
        };
    }
    if path.starts_with(KGS_SGF_PREFIX) {
        return match kgs_sgf_path(path) {
            Some(upstream) => Route::KgsSgf(upstream),
            None => Route::Forbidden,
        };
    }
    if path.is_empty() || !path.chars().all(is_safe_path_char) {
        return Route::BadRequest;
    }
    match normalize(path) {
        Some(rel) => Route::Static(rel),
        None => Route::Forbidden,
    }
}

/// The path of a game record on files.gokgs.com, or None for anything that
/// is not exactly year/month/day/name(-name)(-number).sgf.
pub fn kgs_sgf_path(path: &str) -> Option<String> {
    let rest = path.strip_prefix("/kgs-sgf/games/")?;
    let parts: Vec<&str> = rest.split('/').collect();
    let [year, month, day, file] = parts.as_slice() else {
        return None;
    };
    let digits = |s: &str, min: usize, max: usize| {
        (min..=max).contains(&s.len()) && s.chars().all(|c| c.is_ascii_digit())
    };
    if !digits(year, 4, 4) || !digits(month, 1, 2) || !digits(day, 1, 2) {
        return None;
    }
    let name = file.strip_suffix(".sgf")?;
    // As in goTV_local.py: name(-name)(-number), the number 1-3 digits.
    let pieces: Vec<&str> = name.split('-').collect();
    let is_name =
        |p: &str| (1..=10).contains(&p.len()) && p.chars().all(|c| c.is_ascii_alphanumeric());
    let names_ok = match pieces.as_slice() {
        [a] => is_name(a),
        [a, b] => is_name(a) && is_name(b),
        [a, b, n] => is_name(a) && is_name(b) && digits(n, 1, 3),
        _ => false,
    };
    if !names_ok {
        return None;
    }
    Some(format!("/games/{year}/{month}/{day}/{name}.sgf"))
}

/// A query value, percent-decoded (UTF-8); None if missing or not decodable.
pub fn query_value(url: &str, key: &str) -> Option<String> {
    let query = url.split_once('?')?.1.split('#').next()?;
    let raw = query
        .split('&')
        .find_map(|pair| pair.strip_prefix(key)?.strip_prefix('='))?;
    let bytes = raw.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut at = 0;
    while at < bytes.len() {
        if bytes[at] == b'+' {
            // as Python's parse_qs: "+" is a space
            out.push(b' ');
            at += 1;
        } else if bytes[at] == b'%' {
            let hex = std::str::from_utf8(bytes.get(at + 1..at + 3)?).ok()?;
            out.push(u8::from_str_radix(hex, 16).ok()?);
            at += 3;
        } else {
            out.push(bytes[at]);
            at += 1;
        }
    }
    String::from_utf8(out).ok()
}

fn is_safe_path_char(c: char) -> bool {
    c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | '/')
}

/// Resolves "." and ".." like `os.path.normpath`; None if the path would
/// leave the build directory.
fn normalize(path: &str) -> Option<String> {
    let mut parts: Vec<&str> = Vec::new();
    for segment in path.split('/') {
        match segment {
            "" | "." => {}
            ".." => {
                parts.pop()?;
            }
            other => parts.push(other),
        }
    }
    Some(parts.join("/"))
}

/// Files tried for a static route, in order: the path itself, `<path>.html`
/// (SvelteKit prerenders one file per page: /kalender -> kalender.html),
/// `<path>/index.html`, then the start page (SPA fallback).
pub fn static_candidates(rel: &str) -> Vec<String> {
    if rel.is_empty() {
        return vec![INDEX.to_string()];
    }
    vec![
        rel.to_string(),
        format!("{rel}.html"),
        format!("{rel}/{INDEX}"),
        INDEX.to_string(),
    ]
}

/// DNS-rebinding guard: the Host header must be exactly 127.0.0.1:<port> or
/// localhost:<port>; an Origin header, if present, must be exactly
/// http://127.0.0.1:<port> or http://localhost:<port>. Err = reason for 403.
pub fn check_guard(
    host: Option<&str>,
    origin: Option<&str>,
    port: u16,
) -> Result<(), &'static str> {
    let host = host.map(str::trim).unwrap_or("");
    let allowed_host = [format!("127.0.0.1:{port}"), format!("localhost:{port}")];
    if !allowed_host.iter().any(|h| h == host) {
        return Err("Forbidden host");
    }
    let origin = origin.map(str::trim).unwrap_or("");
    if !origin.is_empty() {
        let allowed_origin = [
            format!("http://127.0.0.1:{port}"),
            format!("http://localhost:{port}"),
        ];
        if !allowed_origin.iter().any(|o| o == origin) {
            return Err("Forbidden origin");
        }
    }
    Ok(())
}

/// Content type by file extension (same table as goTV_local.py).
pub fn content_type(path: &str) -> &'static str {
    let file = path.rsplit('/').next().unwrap_or(path);
    let ext = match file.rfind('.') {
        Some(i) => file[i + 1..].to_ascii_lowercase(),
        None => String::new(),
    };
    match ext.as_str() {
        "html" => "text/html; charset=utf-8",
        "js" | "mjs" => "application/javascript; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "svg" => "image/svg+xml",
        "ico" => "image/x-icon",
        "webmanifest" => "application/manifest+json",
        "woff" => "font/woff",
        "woff2" => "font/woff2",
        "ttf" => "font/ttf",
        "eot" => "application/vnd.ms-fontobject",
        "txt" => "text/plain; charset=utf-8",
        "sgf" => "application/x-go-sgf",
        "wasm" => "application/wasm",
        "xml" => "application/xml",
        _ => "application/octet-stream",
    }
}

/// Makes a KGS Set-Cookie usable on http://127.0.0.1:<port>: drops the
/// Domain attribute (the cookie then belongs to the local host; Path=/json
/// still matches /json/access) and Secure (the local hop is plain http,
/// WebKit would refuse the cookie). SameSite=None needs Secure, so it goes
/// too - the requests are same-origin anyway.
pub fn rewrite_set_cookie(value: &str) -> String {
    value
        .split(';')
        .enumerate()
        .filter(|(i, part)| {
            if *i == 0 {
                return true;
            }
            let attr = part.trim().to_ascii_lowercase();
            let name = attr.split('=').next().unwrap_or("").trim();
            !(name == "domain"
                || name == "secure"
                || (name == "samesite" && attr.ends_with("none")))
        })
        .map(|(_, part)| part.trim())
        .collect::<Vec<_>>()
        .join("; ")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn routes_the_kgs_endpoint_with_and_without_query() {
        assert_eq!(route("/json/access"), Route::Proxy);
        assert_eq!(route("/json/access?x=1"), Route::Proxy);
        assert_eq!(route("/json/accessx"), Route::Static("json/accessx".into()));
    }

    #[test]
    fn reserves_the_igs_bridge() {
        assert_eq!(route("/igs-bridge"), Route::IgsBridge);
        assert_eq!(route("/igs-bridge/x"), Route::IgsBridge);
    }

    #[test]
    fn opens_only_the_known_installers_and_the_release_page() {
        assert_eq!(
            route("/desktop/open-download/GoTV-linux-x86_64.AppImage"),
            Route::OpenUrl(
                "https://github.com/ajiai-labs/GoTV/releases/latest/download/GoTV-linux-x86_64.AppImage"
                    .into()
            )
        );
        assert_eq!(
            route("/desktop/open-releases"),
            Route::OpenUrl("https://github.com/ajiai-labs/GoTV/releases/latest".into())
        );
        for file in DOWNLOAD_FILES {
            assert!(matches!(
                route(&format!("/desktop/open-download/{file}")),
                Route::OpenUrl(_)
            ));
        }
        assert_eq!(route("/desktop/open-download/evil.exe"), Route::Forbidden);
        assert_eq!(route("/desktop/open-download/"), Route::Forbidden);
        assert_eq!(
            route("/desktop/open-download/https://evil.example/x"),
            Route::Forbidden
        );
    }

    #[test]
    fn maps_paths_to_build_files() {
        assert_eq!(route("/"), Route::Static(String::new()));
        assert_eq!(route("/kalender"), Route::Static("kalender".into()));
        assert_eq!(route("/_app/x.js?v=1"), Route::Static("_app/x.js".into()));
        assert_eq!(route("/a/./b//c"), Route::Static("a/b/c".into()));
        assert_eq!(route("/a/../b"), Route::Static("b".into()));
    }

    #[test]
    fn blocks_path_traversal() {
        assert_eq!(route("/../secret"), Route::Forbidden);
        assert_eq!(route("/a/../../secret"), Route::Forbidden);
        assert_eq!(route("/%2e%2e/secret"), Route::BadRequest);
        assert_eq!(route("/a\\..\\b"), Route::BadRequest);
        assert_eq!(route("http://evil.example/"), Route::BadRequest);
        assert_eq!(route(""), Route::BadRequest);
    }

    #[test]
    fn tries_file_html_page_directory_index_then_start_page() {
        assert_eq!(static_candidates(""), vec!["index.html"]);
        assert_eq!(
            static_candidates("kalender"),
            vec![
                "kalender",
                "kalender.html",
                "kalender/index.html",
                "index.html"
            ]
        );
    }

    #[test]
    fn guard_accepts_local_hosts_and_origins() {
        assert!(check_guard(Some("127.0.0.1:4000"), None, 4000).is_ok());
        assert!(check_guard(Some("localhost:4000"), Some("http://localhost:4000"), 4000).is_ok());
        assert!(check_guard(Some("127.0.0.1:4000"), Some("http://127.0.0.1:4000"), 4000).is_ok());
        assert!(check_guard(Some("127.0.0.1:4000"), Some(""), 4000).is_ok());
    }

    #[test]
    fn guard_rejects_foreign_hosts_and_origins() {
        assert_eq!(check_guard(None, None, 4000), Err("Forbidden host"));
        assert_eq!(
            check_guard(Some("evil.example:4000"), None, 4000),
            Err("Forbidden host")
        );
        assert_eq!(
            check_guard(Some("127.0.0.1:4001"), None, 4000),
            Err("Forbidden host")
        );
        assert_eq!(
            check_guard(Some("127.0.0.1"), None, 4000),
            Err("Forbidden host")
        );
        assert_eq!(
            check_guard(Some("127.0.0.1:4000"), Some("http://evil.example"), 4000),
            Err("Forbidden origin")
        );
        assert_eq!(
            check_guard(Some("127.0.0.1:4000"), Some("https://127.0.0.1:4000"), 4000),
            Err("Forbidden origin")
        );
        assert_eq!(
            check_guard(Some("127.0.0.1:4000"), Some("null"), 4000),
            Err("Forbidden origin")
        );
    }

    #[test]
    fn content_types_follow_the_extension() {
        assert_eq!(content_type("index.html"), "text/html; charset=utf-8");
        assert_eq!(content_type("katago/tfjs/x.WASM"), "application/wasm");
        assert_eq!(content_type("tv/demo.sgf"), "application/x-go-sgf");
        assert_eq!(content_type("a.b/noext"), "application/octet-stream");
    }

    #[test]
    fn set_cookie_loses_domain_and_secure() {
        assert_eq!(
            rewrite_set_cookie("JSESSIONID=abc; Path=/json; Domain=.gokgs.com; Secure; HttpOnly"),
            "JSESSIONID=abc; Path=/json; HttpOnly"
        );
        assert_eq!(
            rewrite_set_cookie("a=b; SameSite=None; Secure; path=/json"),
            "a=b; path=/json"
        );
        assert_eq!(rewrite_set_cookie("a=b; SameSite=Lax"), "a=b; SameSite=Lax");
        assert_eq!(rewrite_set_cookie("domain=x; Path=/"), "domain=x; Path=/");
    }

    #[test]
    fn routes_only_exact_kgs_game_records() {
        assert_eq!(
            route("/kgs-sgf/games/2026/11/30/andy1975-kim.sgf"),
            Route::KgsSgf("/games/2026/11/30/andy1975-kim.sgf".to_string())
        );
        assert_eq!(
            route("/kgs-sgf/games/2026/1/5/a-b-2.sgf"),
            Route::KgsSgf("/games/2026/1/5/a-b-2.sgf".to_string())
        );
        for bad in [
            "/kgs-sgf/games/2026/11/30/../../avatars/x.sgf",
            "/kgs-sgf/games/2026/11/30/a.b.sgf",
            "/kgs-sgf/games/26/1/1/a.sgf",
            "/kgs-sgf/games/2026/11/30/aaaaaaaaaaaa-b.sgf",
            "/kgs-sgf/elsewhere",
            "/kgs-sgf/games/2026/11/30/alice-bob-extra.sgf",
            "/kgs-sgf/games/2026/11/30/a-b-1234.sgf",
            "/kgs-sgf/games/2026/11/30/a-b-c-1.sgf",
        ] {
            assert_eq!(route(bad), Route::Forbidden, "{bad}");
        }
    }
}
