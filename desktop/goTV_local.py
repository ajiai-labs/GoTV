#!/usr/bin/env python3
"""goTV_local.py - Local server for the GoTV desktop app.

Serves the production build (build-desktop/) on 127.0.0.1 only, so the app
can run in a browser window without any remote exposure.

KGS access is proxied through /json/access: the regular JSON endpoint for
non-browser clients (measured: POST with Origin https://shin.gokgs.com ->
200, Origin http://127.0.0.1:8788 -> HTTP 403; no Origin -> 200 + cookie).
Even /json/access enforces the CORS origin whitelist, so the proxy keeps
stripping the Origin header - forwarding it breaks the login (403).
So the desktop build is compiled with VITE_API_URL=/json/access (the
old React build: REACT_APP_API_URL=/json/access) and this server forwards POST/GET/OPTIONS to
https://www.gokgs.com/json/access, passing session cookies (JSESSIONID,
Path=/json matches the local /json/access) and keeping GET requests open
for long-polling. Measurement + rationale: AGENTS.md.

/igs-bridge is reserved for a future IGS source (TCP->WebSocket bridge) and
deliberately returns 501. See AGENTS.md roadmap ("IgsTvSource - BLOCKIERT").

Usage:
    python3 goTV_local.py [--build DIR] [--port N]
Environment:
    GOTV_BUILD_DIR, GOTV_PORT
"""

import argparse
import http.client
import json
import http.server
import os
import re
import socketserver
import sys
import time
import urllib.parse

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server_log  # noqa: E402 - next to this file

DEFAULT_PORT = 8788
DEFAULT_BUILD_DIR = "build-desktop"

KGS_UPSTREAM_HOST = "www.gokgs.com"
KGS_UPSTREAM_PATH = "/json/access"
PROXY_PATH = "/json/access"

# Long-polling: KGS keeps GET open until messages arrive. No read timeout.
KGS_GET_TIMEOUT = None
KGS_POST_TIMEOUT = 60
# Connecting (normally about 30 ms) must not wait like that: on 12.12.2026 KGS
# never answered the connection of one poll, the system tried for 131 s - the
# move had reached KGS and the game went on, GoTV showed nothing of it. Nothing
# is sent before the connection stands, so another try is always safe.
KGS_CONNECT_TIMEOUT = 5
KGS_CONNECT_TRIES = 3

# Headers passed from the browser to KGS and back. Everything else is dropped
# (host, content-length etc. are handled by the http library). The Origin
# header is deliberately NOT forwarded: even the regular /json/access endpoint
# enforces the CORS origin whitelist and rejects 127.0.0.1 with HTTP 403
# (measured); server-side requests need no Origin.
REQUEST_HEADERS = {
    "accept",
    "accept-encoding",
    "accept-language",
    "content-type",
    "cookie",
    "user-agent",
    "x-requested-with",
}
RESPONSE_HEADERS = {
    "content-type",
    "set-cookie",
    "content-length",
    "cache-control",
    "expires",
    "pragma",
}

CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".webmanifest": "application/manifest+json",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".eot": "application/vnd.ms-fontobject",
    ".txt": "text/plain; charset=utf-8",
    ".sgf": "application/x-go-sgf",
    ".wasm": "application/wasm",
    ".xml": "application/xml",
}

# "Nach Updates suchen" of the script installation (script_update.py).
UPDATE_PATH = "/desktop/script-update"
UPDATE_HEADER = "X-GoTV-Update"

# Anything outside these characters in a URL path is refused outright.
SAFE_PATH_RE = re.compile(r"^[A-Za-z0-9_\-./]+$")

# Game records of KGS (files.gokgs.com, public, but without CORS - the page
# cannot load them itself): "Meine letzten Partien mit KataGo". Only this
# exact pattern - year/month/day/white-black(-N).sgf - and only GET; never an
# address taken from the request.
SGF_PREFIX = "/kgs-sgf/"
SGF_PATH_RE = re.compile(
    r"^/kgs-sgf/games/(\d{4})/(\d{1,2})/(\d{1,2})/"
    r"([A-Za-z0-9]{1,10}(?:-[A-Za-z0-9]{1,10})?(?:-\d{1,3})?)\.sgf$"
)
SGF_UPSTREAM_HOST = "files.gokgs.com"
MAX_SGF_BYTES = 2 * 1024 * 1024
# "Ordner öffnen": the folder with the kept game records (sgf_store.py).
OPEN_SGF_FOLDER_PATH = "/desktop/open-sgf-folder"
# The folder of imported games (import_store.py): list, read, add, remove,
# open. Adding and removing need the local Origin and this header.
IMPORTS_PATH = "/desktop/imports"
IMPORT_HEADER = "X-GoTV-Import"
# KataGo's strong net: this one file only (same as STRONG_NET in the app).
KATAGO_NET_PATH = "/desktop/katago-net"
KATAGO_NET_HEADER = "X-GoTV-Net"
KATAGO_NET_HOST = "media.katagotraining.org"
KATAGO_NET_FILE = (
    "/uploaded/networks/models/kata1/kata1-b18c384nbt-s9996604416-d4316597426.bin.gz"
)
MAX_KATAGO_NET_BYTES = 200 * 1024 * 1024



def upstream_excerpt(body, limit=160):
    """The readable text of an error page from KGS, shortened."""
    text = body.decode("utf-8", "replace") if isinstance(body, bytes) else str(body or "")
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", text, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = " ".join(text.split())
    return (text[:limit] + " …") if len(text) > limit else (text or "(leer)")

def connect_to_kgs(timeout):
    """An open connection to KGS; `timeout` applies to what follows on it."""
    for attempt in range(1, KGS_CONNECT_TRIES + 1):
        conn = http.client.HTTPSConnection(
            KGS_UPSTREAM_HOST, timeout=KGS_CONNECT_TIMEOUT
        )
        try:
            conn.connect()
        except TimeoutError:
            conn.close()
            server_log.write(
                "gotv-local KGS did not answer the connection within %d s (try %d of %d)"
                % (KGS_CONNECT_TIMEOUT, attempt, KGS_CONNECT_TRIES)
            )
            if attempt == KGS_CONNECT_TRIES:
                raise
            continue
        conn.sock.settimeout(timeout)
        return conn


class GoTvHandler(http.server.BaseHTTPRequestHandler):
    server_version = "GoTvLocal/1.0"

    build_dir = DEFAULT_BUILD_DIR
    # Set only by main() of this server (not by tools built on its handler,
    # such as the practice KGS): the update actions of the script install.
    updater = None
    # kgs_log.ProtocolLog: every request to KGS and answer, one line each
    # (set in main(); not in tests and the practice KGS).
    protocol_log = None
    # sgf_store.SgfStore: finished games kept on disk (set in main()).
    sgf_store = None
    # import_store.ImportStore: the imported games (set in main()).
    import_store = None

    def do_GET(self):
        if not self._request_allowed():
            return
        if self._maybe_proxy("GET"):
            return
        if self._maybe_sgf():
            return
        if self._maybe_imports("GET"):
            return
        if self._maybe_katago_net():
            return
        if self._maybe_update("GET"):
            return
        self._handle("GET")

    def do_POST(self):
        if not self._request_allowed():
            return
        if self._maybe_proxy("POST"):
            return
        if self._maybe_update("POST"):
            return
        if self._maybe_open_sgf_folder():
            return
        if self._maybe_imports("POST"):
            return
        if self._sgf_method_not_allowed():
            return
        self._handle("POST")

    def do_OPTIONS(self):
        if not self._request_allowed():
            return
        if self._maybe_proxy("OPTIONS"):
            return
        self.send_error(404, "Not found")

    def do_HEAD(self):
        if not self._request_allowed():
            return
        if self._sgf_method_not_allowed():
            return
        self._handle("HEAD")

    def _sgf_method_not_allowed(self):
        """Game records only by GET: anything else gets 405, never the app's
        index page (review 01.12.2026)."""
        path = urllib.parse.urlparse(self.path).path
        if not path.startswith(SGF_PREFIX):
            return False
        self.send_response(405, "Method Not Allowed")
        self.send_header("Allow", "GET")
        self.send_header("Content-Length", "0")
        self.end_headers()
        return True

    def _request_allowed(self):
        """DNS-rebinding guard: only local host names and local origins.

        The browser must address us as 127.0.0.1:<port> or localhost:<port>
        (Host header), and any Origin header must be one of those two exact
        origins. Anything else gets 403.
        """
        addr = self.server.server_address
        port = addr[1] if isinstance(addr, tuple) else addr
        allowed_hosts = {"127.0.0.1:%d" % port, "localhost:%d" % port}
        allowed_origins = {
            "http://127.0.0.1:%d" % port,
            "http://localhost:%d" % port,
        }
        host = (self.headers.get("Host") or "").strip()
        origin = (self.headers.get("Origin") or "").strip()
        if host not in allowed_hosts:
            self._deny("Forbidden host")
            return False
        if origin and origin not in allowed_origins:
            self._deny("Forbidden origin")
            return False
        return True

    def _deny(self, reason):
        body = (reason + "\n").encode("utf-8")
        self.send_response(403)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _maybe_update(self, method):
        """The update actions; returns True if the path was one of them.

        GET UPDATE_PATH: the state. POST UPDATE_PATH/check: fetch and count
        new commits. POST UPDATE_PATH/run: pull and install. POST
        UPDATE_PATH/restart: start the server again after an update that
        changed it (the page asks when no own game runs). A POST must come
        from the page itself: local Origin (checked in _request_allowed, here
        also required) and the header X-GoTV-Update (a plain form or link
        elsewhere cannot set it).
        """
        path = urllib.parse.urlparse(self.path).path
        if path != UPDATE_PATH and not path.startswith(UPDATE_PATH + "/"):
            return False
        updater = type(self).updater
        if updater is None:
            self.send_error(404, "Not found")
            return True
        if method == "GET" and path == UPDATE_PATH:
            self._send_json(200, updater.status())
            return True
        actions = (UPDATE_PATH + "/check", UPDATE_PATH + "/run", UPDATE_PATH + "/restart")
        if method != "POST" or path not in actions:
            self.send_error(404, "Not found")
            return True
        if not self.headers.get("Origin") or self.headers.get(UPDATE_HEADER) != "1":
            self._deny("Forbidden")
            return True
        length = int(self.headers.get("Content-Length") or 0)
        if length:
            self.rfile.read(min(length, 4096))
        if path.endswith("/check"):
            self._send_json(200, updater.check())
        elif path.endswith("/restart"):
            self._send_json(200, updater.restart_now())
        else:
            self._send_json(200, updater.start())
        return True

    def _send_json(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _maybe_proxy(self, method):
        """Forward KGS API requests; returns True if handled."""
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path != PROXY_PATH:
            return False
        self._proxy_request(method)
        return True

    def _maybe_sgf(self):
        """A KGS game record from files.gokgs.com; True if handled."""
        path = urllib.parse.urlparse(self.path).path
        if not path.startswith(SGF_PREFIX):
            return False
        match = SGF_PATH_RE.match(path)
        if not match:
            self.send_error(404, "Not found")
            return True
        store = type(self).sgf_store
        kept = store.read(match.groups()) if store else None
        if kept is not None:
            self._send_sgf(200, kept, final=True)
            return True
        upstream = "/games/%s/%s/%s/%s.sgf" % match.groups()
        # How long KGS takes for a game, written down (user, 13.12.2026: three
        # games took over a minute, nothing said where the time went). Each
        # game once - it stays in the folder. No names in the log.
        began = connected = time.monotonic()
        try:
            conn = http.client.HTTPSConnection(SGF_UPSTREAM_HOST, timeout=20)
            conn.connect()
            connected = time.monotonic()
            conn.request("GET", upstream, headers={"User-Agent": "GoTV"})
            resp = conn.getresponse()
            data = resp.read(MAX_SGF_BYTES + 1)
            conn.close()
        except Exception as err:
            server_log.write(
                "gotv-local sgf error after %.1f s: %s" % (time.monotonic() - began, err)
            )
            self.send_error(502, "KGS file error")
            return True
        server_log.write(
            "gotv-local game record from KGS: HTTP %d, %d bytes in %.1f s (connecting %.1f s)"
            % (resp.status, len(data), time.monotonic() - began, connected - began)
        )
        if len(data) > MAX_SGF_BYTES:
            self.send_error(502, "KGS file too big")
            return True
        final = bool(store) and resp.status == 200 and store.keep(match.groups(), data)
        self._send_sgf(resp.status, data, final)
        return True

    def _send_sgf(self, status, data, final=False):
        self.send_response(status)
        self.send_header("Content-Type", "application/x-go-sgf; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        # A game that can go on must not stay in the browser's cache.
        self.send_header("Cache-Control", "max-age=3600" if final else "no-store")
        self.end_headers()
        try:
            self.wfile.write(data)
        except BrokenPipeError:
            pass

    def _maybe_imports(self, method):
        """The folder of imported games; True if the path was one of it.

        GET /desktop/imports: the list. GET …/file?name=N: one file.
        POST /desktop/imports?name=N (body: the SGF): a copy, under a free
        name. POST …/remove?name=N: deletes that file. POST …/open: shows the
        folder. A POST needs the local Origin and X-GoTV-Import: 1.
        """
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        if path != IMPORTS_PATH and not path.startswith(IMPORTS_PATH + "/"):
            return False
        store = type(self).import_store
        if store is None:
            self.send_error(404, "Not found")
            return True
        try:
            # A "%" without two hex digits is broken too (as in gotv-server).
            if re.search(r"%(?![0-9A-Fa-f]{2})", parsed.query):
                raise ValueError("broken percent")
            query = urllib.parse.parse_qs(parsed.query, errors="strict")
            length = int(self.headers.get("Content-Length") or 0)
            size = query.get("size")
            modified = query.get("modified")
            size = int(size[0]) if size else None
            modified = int(modified[0]) if modified else None
        except (UnicodeDecodeError, ValueError):
            self.send_error(400, "Bad request")
            return True
        if length < 0:
            self.send_error(400, "Bad request")
            return True
        name = (query.get("name") or [""])[0]
        if method == "GET":
            if path == IMPORTS_PATH:
                self._send_json(200, {"files": store.list()})
            elif path == IMPORTS_PATH + "/file":
                data = store.read(name)
                if data is None:
                    self.send_error(404, "Not found")
                else:
                    self._send_sgf(200, data)
            else:
                self.send_error(404, "Not found")
            return True
        if not self.headers.get("Origin") or self.headers.get(IMPORT_HEADER) != "1":
            self._deny("Forbidden")
            return True
        if path == IMPORTS_PATH:
            from import_store import MAX_BYTES  # noqa: E402 - next to this file

            if length > MAX_BYTES:
                self.send_error(413, "Too large")
                return True
            stored = store.add(name, self.rfile.read(length) if length else b"")
            if stored is None:
                self.send_error(422, "Not stored")
            else:
                self._send_json(200, {"name": stored})
            return True
        if length:
            self.rfile.read(min(length, 4096))
        if path == IMPORTS_PATH + "/remove":
            self._send_json(200, {"ok": store.remove(name, size, modified)})
        elif path == IMPORTS_PATH + "/open":
            self._send_json(200, {"ok": store.open_folder()})
        else:
            self.send_error(404, "Not found")
        return True

    def _maybe_katago_net(self):
        """KataGo's strong net b18 from the KataGo project, passed on as it
        comes (98 MB; their server sends no CORS). GET only, always this one
        file - nothing from the request is used - and only with the header
        X-GoTV-Net: 1, which a page elsewhere cannot set. The page checks the
        file (SHA-256) and keeps it in the browser's storage."""
        if urllib.parse.urlparse(self.path).path != KATAGO_NET_PATH:
            return False
        if self.headers.get(KATAGO_NET_HEADER) != "1":
            self._deny("Forbidden")
            return True
        conn = None
        try:
            conn = http.client.HTTPSConnection(KATAGO_NET_HOST, timeout=30)
            conn.request("GET", KATAGO_NET_FILE, headers={"User-Agent": "GoTV"})
            resp = conn.getresponse()
            length = int(resp.getheader("Content-Length") or 0)
            if resp.status != 200 or not 0 < length <= MAX_KATAGO_NET_BYTES:
                raise OSError("HTTP %d, %d bytes" % (resp.status, length))
        except (OSError, ValueError, http.client.HTTPException) as err:
            server_log.write("gotv-local KataGo net error: %s" % err)
            if conn:
                conn.close()
            self.send_error(502, "KataGo net error")
            return True
        try:
            self.send_response(200)
            self.send_header("Content-Type", "application/octet-stream")
            self.send_header("Content-Length", str(length))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            while chunk := resp.read(256 * 1024):
                self.wfile.write(chunk)
        except (BrokenPipeError, ConnectionResetError):
            pass  # "Abbrechen", or the window was closed
        except (OSError, http.client.HTTPException) as err:
            # The page sees a file that is too short and says so.
            server_log.write("gotv-local KataGo net broke off: %s" % err)
        finally:
            conn.close()
        return True

    def _maybe_open_sgf_folder(self):
        """POST only, from the page itself (local Origin required): shows the
        folder of the kept games. Nothing from the request is used."""
        if urllib.parse.urlparse(self.path).path != OPEN_SGF_FOLDER_PATH:
            return False
        store = type(self).sgf_store
        if store is None:
            self.send_error(404, "Not found")
        elif not self.headers.get("Origin"):
            self._deny("Forbidden")
        elif store.open_folder():
            self._send_json(200, {"ok": True})
        else:
            self.send_error(500, "Cannot open the folder")
        return True

    def _proxy_request(self, method):
        body = None
        length = int(self.headers.get("Content-Length") or 0)
        if length:
            body = self.rfile.read(length)

        headers = {}
        for name, value in self.headers.items():
            if name.lower() in REQUEST_HEADERS:
                headers[name] = value

        timeout = KGS_GET_TIMEOUT if method == "GET" else KGS_POST_TIMEOUT
        began = time.monotonic()
        try:
            conn = connect_to_kgs(timeout)
            conn.request(method, KGS_UPSTREAM_PATH, body=body, headers=headers)
            resp = conn.getresponse()
            resp_body = resp.read()
        except Exception as err:
            server_log.write("gotv-local proxy error: %s" % err)
            if type(self).protocol_log:
                type(self).protocol_log.error(method, body, err, time.monotonic() - began)
            self.send_error(502, "KGS proxy error")
            return

        if type(self).protocol_log:
            type(self).protocol_log.request(
                method, body, resp.status, resp_body, time.monotonic() - began
            )
        if resp.status >= 500 or (method == "GET" and resp.status != 200):
            # KGS itself answered with an error (06.12.2026: a 502 from KGS
            # ended a game; only "502" was in this log, no reason).
            server_log.write(
                "gotv-local KGS answered %d to %s: %s"
                % (resp.status, method, upstream_excerpt(resp_body))
            )

        self.send_response(resp.status)
        for name, value in resp.getheaders():
            if name.lower() in RESPONSE_HEADERS:
                self.send_header(name, value)
        self.send_header("Connection", "close")
        self.end_headers()
        try:
            self.wfile.write(resp_body)
        except BrokenPipeError:
            pass
        conn.close()

    def _handle(self, method):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path in ("/igs-bridge",) or path.startswith("/igs-bridge/"):
            self._not_implemented()
            return

        if not SAFE_PATH_RE.match(path):
            self.send_error(400, "Bad request")
            return

        rel = path.lstrip("/")
        if not rel:
            rel = "index.html"

        file_path = os.path.normpath(os.path.join(self.build_dir, rel))
        if not file_path.startswith(os.path.abspath(self.build_dir)):
            self.send_error(403, "Forbidden")
            return

        if os.path.isdir(file_path):
            file_path = os.path.join(file_path, "index.html")

        # Pages written one file each (SvelteKit prerender): /kalender ->
        # kalender.html. Still inside the build directory (checked above).
        if not os.path.isfile(file_path) and os.path.isfile(file_path + ".html"):
            file_path = file_path + ".html"

        if os.path.isfile(file_path):
            self._serve_file(file_path, method)
        else:
            # SPA fallback: the app uses history-based routing (/tv, /watch)
            index = os.path.join(self.build_dir, "index.html")
            if os.path.isfile(index):
                self._serve_file(index, method)
            else:
                self.send_error(404, "Not found: " + self.path)

    def _serve_file(self, file_path, method):
        ext = os.path.splitext(file_path)[1].lower()
        content_type = CONTENT_TYPES.get(ext, "application/octet-stream")
        try:
            with open(file_path, "rb") as fh:
                data = fh.read()
        except OSError:
            self.send_error(404, "Not found: " + self.path)
            return
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if method != "HEAD":
            self.wfile.write(data)

    def _not_implemented(self):
        body = (
            b"501 Not Implemented\n\n"
            b"/igs-bridge ist reserviert fuer eine kuenftige IGS-Quelle "
            b"(TCP<->WebSocket-Bruecke). Solange die IGS-Nutzungsbedingungen "
            b"nicht geprueft sind, wird nichts implementiert. Siehe AGENTS.md "
            b"(Roadmap: IgsTvSource - BLOCKIERT)."
        )
        self.send_response(501)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_request(self, code="-", size="-"):
        # Successful requests (each KGS poll, each file) stay out of server.log.
        if server_log.should_log(code):
            super().log_request(code, size)

    def log_message(self, format, *args):  # noqa: A002 - http.server API
        server_log.write("gotv-local %s - %s" % (self.address_string(), format % args))


class ThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main(argv=None):
    parser = argparse.ArgumentParser(description="GoTV local server")
    parser.add_argument(
        "--build",
        default=os.environ.get("GOTV_BUILD_DIR", DEFAULT_BUILD_DIR),
        help="directory with the production build (default: build-desktop)",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=int(os.environ.get("GOTV_PORT", DEFAULT_PORT)),
        help="port to listen on (default: 8788)",
    )
    args = parser.parse_args(argv)

    build_dir = os.path.abspath(args.build)
    if not os.path.isfile(os.path.join(build_dir, "index.html")):
        server_log.write(
            "No build found in %s. Run install.sh first "
            "(it builds with VITE_API_URL=/json/access)." % build_dir
        )
        return 1

    GoTvHandler.build_dir = build_dir
    from script_update import ScriptUpdater  # noqa: E402 - next to this file

    def restart():
        # The update changed this server: start the new one in its place
        # (same arguments; the listening socket closes on exec).
        server_log.write("GoTV local server: restarting after the update")
        os.execv(sys.executable, [sys.executable] + sys.argv)

    from kgs_log import ProtocolLog, default_path  # noqa: E402 - next to this file

    GoTvHandler.protocol_log = ProtocolLog(os.environ.get("GOTV_PROTOCOL_LOG") or default_path())
    from sgf_store import SgfStore, default_folder  # noqa: E402 - next to this file

    GoTvHandler.sgf_store = SgfStore(os.environ.get("GOTV_SGF_DIR") or default_folder())
    import import_store  # noqa: E402 - next to this file

    GoTvHandler.import_store = import_store.ImportStore(
        os.environ.get("GOTV_IMPORT_DIR") or import_store.default_folder()
    )
    GoTvHandler.updater = ScriptUpdater(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        on_restart=restart,
        build_dir=build_dir,
    )
    server = ThreadingServer(("127.0.0.1", args.port), GoTvHandler)
    server_log.write(
        "GoTV local server: http://127.0.0.1:%d (build: %s, 127.0.0.1 only)"
        % (args.port, build_dir)
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
