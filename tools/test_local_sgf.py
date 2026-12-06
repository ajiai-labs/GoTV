"""KGS game records through the local server (/kgs-sgf/, desktop/goTV_local.py).

files.gokgs.com has no CORS, so the page asks the local server - only the exact
year/month/day/white-black(-N).sgf pattern, only GET, never another address.
"""

import http.client
import os
import sys
import tempfile
import threading
import unittest
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "desktop"))

import goTV_local  # noqa: E402


class FakeResponse:
    def __init__(self, status, data):
        self.status = status
        self._data = data

    def read(self, limit=None):
        return self._data if limit is None else self._data[:limit]


class FakeConnection:
    requests = []

    def __init__(self, host, timeout=None):
        self.host = host

    def request(self, method, path, headers=None):
        FakeConnection.requests.append((self.host, method, path))
        self.path = path

    def getresponse(self):
        if self.path.endswith("missing.sgf"):
            return FakeResponse(404, b"not found")
        return FakeResponse(200, b"(;GM[1]SZ[19];B[pd])")

    def close(self):
        pass


class SgfRouteTest(unittest.TestCase):
    def setUp(self):
        FakeConnection.requests = []
        build = tempfile.TemporaryDirectory()
        self.addCleanup(build.cleanup)
        with open(os.path.join(build.name, "index.html"), "w") as fh:
            fh.write("<html></html>")

        class Handler(goTV_local.GoTvHandler):
            build_dir = build.name

            def log_message(self, *args):
                pass

        self.server = goTV_local.ThreadingServer(("127.0.0.1", 0), Handler)
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        patcher = mock.patch.object(goTV_local.http.client, "HTTPSConnection", FakeConnection)
        patcher.start()
        self.addCleanup(patcher.stop)

    def get(self, path, method="GET"):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.request(method, path, headers={"Host": "127.0.0.1:%d" % self.port})
        resp = conn.getresponse()
        body = resp.read()
        conn.close()
        return resp.status, body, resp.getheader("Content-Type")

    def test_fetches_a_game_record_from_files_gokgs_com(self):
        status, body, kind = self.get("/kgs-sgf/games/2026/11/30/andy1975-kim.sgf")
        self.assertEqual(status, 200)
        self.assertEqual(body, b"(;GM[1]SZ[19];B[pd])")
        self.assertIn("go-sgf", kind)
        self.assertEqual(
            FakeConnection.requests,
            [("files.gokgs.com", "GET", "/games/2026/11/30/andy1975-kim.sgf")],
        )

    def test_passes_on_a_missing_record(self):
        status, _, _ = self.get("/kgs-sgf/games/2026/11/30/missing.sgf")
        self.assertEqual(status, 404)

    def test_never_another_address(self):
        for path in (
            "/kgs-sgf/games/2026/11/30/../../avatars/x.sgf",
            "/kgs-sgf/games/2026/11/30/a.b.sgf",
            "/kgs-sgf/elsewhere",
            "/kgs-sgf/games/2026/11/30/aaaaaaaaaaaa-b.sgf",
            "/kgs-sgf/games/2026/11/30/alice-bob-extra.sgf",
        ):
            status, _, _ = self.get(path)
            self.assertIn(status, (400, 404), path)
        self.assertEqual(FakeConnection.requests, [])


    def test_only_get(self):
        # Review 01.12.2026: POST and HEAD got the app's index page with 200.
        for method in ("POST", "HEAD"):
            status, body, _ = self.get("/kgs-sgf/games/2026/11/30/andy1975-kim.sgf", method)
            self.assertEqual(status, 405, method)
            self.assertEqual(body, b"", method)
        self.assertEqual(FakeConnection.requests, [])

    def test_other_hosts_are_turned_away(self):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.request(
            "GET",
            "/kgs-sgf/games/2026/11/30/andy1975-kim.sgf",
            headers={"Host": "evil.example:%d" % self.port},
        )
        resp = conn.getresponse()
        resp.read()
        conn.close()
        self.assertEqual(resp.status, 403)
        self.assertEqual(FakeConnection.requests, [])


if __name__ == "__main__":
    unittest.main()


class UpstreamErrorTest(unittest.TestCase):
    """An error page from KGS itself is logged with its text (06.12.2026)."""

    def test_excerpt_of_an_html_error_page(self):
        page = (
            b"<html><head><title>502 Bad Gateway</title><style>b{}</style></head>"
            b"<body><h1>502 Bad Gateway</h1><hr><center>nginx</center></body></html>"
        )
        self.assertEqual(
            goTV_local.upstream_excerpt(page), "502 Bad Gateway 502 Bad Gateway nginx"
        )

    def test_excerpt_is_short_and_never_empty(self):
        self.assertEqual(goTV_local.upstream_excerpt(b""), "(leer)")
        self.assertTrue(goTV_local.upstream_excerpt(b"x" * 500).endswith(" …"))
        self.assertLessEqual(len(goTV_local.upstream_excerpt(b"x" * 500)), 162)
