//! GoTV app (Windows, macOS, Linux; Android since 06.12.2026): starts the local server
//! (gotv-server) with the embedded app build and opens one window on it.
//! The page talks to KGS through the server's /json/access proxy - the same
//! setup as the Linux desktop app with desktop/goTV_local.py.
//!
//! Game windows (window.open of /partie or /bretter, opened empty by name
//! and then loaded - app/src/lib/gameWindows.ts) open as
//! further app windows on the same server; they share the KGS connection of
//! the first window in the page (windowLink.ts). Links that a page opens in
//! a new window to anywhere else (e.g. from a stream player) go to the
//! system browser.
//!
//! Android (mobile): one window, no further windows - the page knows it
//! (VITE_MOBILE_VERSION) and shows games in the main window. Size and title
//! are desktop-only settings. A link that leaves the app (target=_blank,
//! window.open: Android loads it into the one window) opens in the phone's
//! browser instead, so no other site can pose as GoTV there and ask for the
//! KGS password (security review, 06.12.2026). The stream players
//! (YouTube, Twitch) may navigate inside their frames.

use std::collections::HashSet;
use std::sync::Arc;
#[cfg(desktop)]
use std::sync::atomic::{AtomicUsize, Ordering};

#[cfg(desktop)]
use tauri::webview::{NewWindowFeatures, NewWindowResponse};
#[cfg(desktop)]
use tauri::{AppHandle, Runtime};
use tauri::{Manager, Url, WebviewUrl, WebviewWindowBuilder};

/// Numbers the labels of further windows ("fenster-1", ...).
#[cfg(desktop)]
static WINDOW_COUNT: AtomicUsize = AtomicUsize::new(0);

#[cfg(desktop)]
type NewWindowHandler<R> =
    Box<dyn Fn(Url, NewWindowFeatures) -> NewWindowResponse<R> + Send + 'static>;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    #[cfg(mobile)]
    let builder = builder.plugin(tauri_plugin_opener::init());
    builder
        .setup(|app| {
            let server = gotv_server::Server::start(
                gotv_server::Config::default(),
                embedded_files(app.handle()),
            )?;
            eprintln!("GoTV: local server on {}", server.url());
            let url: Url = server.url().parse()?;
            let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url.clone()));
            #[cfg(desktop)]
            let builder = builder
                .title("GoTV")
                .inner_size(1280.0, 820.0)
                .min_inner_size(480.0, 360.0)
                .resizable(true)
                .on_new_window(new_window_handler(app.handle().clone(), url));
            #[cfg(mobile)]
            let builder = {
                let handle = app.handle().clone();
                builder.on_navigation(move |target| {
                    if stays_in_app(&url, target) {
                        return true;
                    }
                    if matches!(target.scheme(), "http" | "https") {
                        use tauri_plugin_opener::OpenerExt;
                        if let Err(err) = handle.opener().open_url(target.as_str(), None::<&str>) {
                            eprintln!("GoTV: could not open {target}: {err}");
                        }
                    }
                    false
                })
            };
            builder.build()?;
            // Keeps the server running as long as the app.
            app.manage(server);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("GoTV could not start");
}

#[cfg(desktop)]
/// window.open in a GoTV window: a page of the local server becomes another
/// app window (related to the opener, so window.open returns it and the
/// windows share storage); anything else opens in the system browser.
fn new_window_handler<R: Runtime>(app: AppHandle<R>, server: Url) -> NewWindowHandler<R> {
    Box::new(move |url, features| {
        // GoTV opens its windows empty by name first (gameWindows.ts) and
        // then loads the page itself; that is "about:blank".
        let local = url.origin() == server.origin() || url.as_str() == "about:blank";
        if !local {
            if matches!(url.scheme(), "http" | "https") {
                if let Err(err) = gotv_server::open_in_browser(url.as_str()) {
                    eprintln!("GoTV: could not open {url}: {err}");
                }
            }
            return NewWindowResponse::Deny;
        }
        let label = format!(
            "fenster-{}",
            WINDOW_COUNT.fetch_add(1, Ordering::Relaxed) + 1
        );
        let blank = match "about:blank".parse() {
            Ok(blank) => blank,
            Err(_) => return NewWindowResponse::Deny,
        };
        let built = WebviewWindowBuilder::new(&app, label, WebviewUrl::External(blank))
            .window_features(features)
            .title("GoTV")
            .min_inner_size(480.0, 360.0)
            .on_document_title_changed(|window, title| {
                let _ = window.set_title(&title);
            })
            .on_new_window(new_window_handler(app.clone(), server.clone()))
            .build();
        match built {
            Ok(window) => NewWindowResponse::Create { window },
            Err(err) => {
                eprintln!("GoTV: could not open a window: {err}");
                NewWindowResponse::Deny
            }
        }
    })
}

/// Hosts of the stream players GoTV embeds (official embeds only, AGENTS.md):
/// navigations inside their frames stay in the app.
const PLAYER_HOSTS: [&str; 3] = ["youtube-nocookie.com", "youtube.com", "twitch.tv"];

/// Android: may the one app window go to `target`? The app's own server,
/// blank/data pages, and the stream players; everything else leaves the app.
#[cfg_attr(desktop, allow(dead_code))]
fn stays_in_app(server: &Url, target: &Url) -> bool {
    if target.origin() == server.origin() {
        return true;
    }
    match target.scheme() {
        "about" | "data" | "blob" => true,
        "http" | "https" => target.host_str().is_some_and(|host| {
            PLAYER_HOSTS
                .iter()
                .any(|player| host == *player || host.ends_with(&format!(".{player}")))
        }),
        _ => false,
    }
}

/// The app build (frontendDist, embedded at compile time) as a resolver.
/// Only exact file names are looked up: Tauri's own resolver would fall
/// back to index.html, but gotv-server does its own SPA fallback.
fn embedded_files(handle: &tauri::AppHandle) -> gotv_server::Resolver {
    let names: HashSet<String> = handle
        .asset_resolver()
        .iter()
        .map(|(name, _)| name.trim_start_matches('/').to_string())
        .collect();
    let handle = handle.clone();
    Arc::new(move |path: &str| {
        if !names.contains(path) {
            return None;
        }
        handle
            .asset_resolver()
            .get(path.to_string())
            .map(|asset| asset.bytes)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn url(text: &str) -> Url {
        text.parse().unwrap()
    }

    #[test]
    fn only_the_app_and_the_stream_players_stay_in_the_app_window() {
        let server = url("http://127.0.0.1:43210/");
        assert!(stays_in_app(&server, &url("http://127.0.0.1:43210/beobachten")));
        assert!(stays_in_app(&server, &url("about:blank")));
        assert!(stays_in_app(&server, &url("https://www.youtube-nocookie.com/embed/x")));
        assert!(stays_in_app(&server, &url("https://player.twitch.tv/?channel=egf")));
        // Another port of 127.0.0.1, a chat link, a look-alike: the browser.
        assert!(!stays_in_app(&server, &url("http://127.0.0.1:9999/")));
        assert!(!stays_in_app(&server, &url("https://example.org/kgs-login")));
        assert!(!stays_in_app(&server, &url("https://youtube.com.evil.example/")));
        assert!(!stays_in_app(&server, &url("https://notyoutube.com/")));
        assert!(!stays_in_app(&server, &url("intent://scan/#Intent;end")));
    }
}
