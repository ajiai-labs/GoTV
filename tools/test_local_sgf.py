"""KGS game records through the local server (/kgs-sgf/, desktop/goTV_local.py).

files.gokgs.com has no CORS, so the page asks the local server - only the exact
year/month/day/white-black(-N).sgf pattern, only GET, never another address.
"""

import http.client
import io
import os
import sys
import tempfile
import threading
import unittest
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "desktop"))

import goTV_local  # noqa: E402
import sgf_store  # noqa: E402
from sgf_store import SgfStore  # noqa: E402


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

    def connect(self):
        pass

    def request(self, method, path, headers=None):
        FakeConnection.requests.append((self.host, method, path))
        self.path = path

    def getresponse(self):
        if self.path.endswith("missing.sgf"):
            return FakeResponse(404, b"not found")
        return FakeResponse(200, b"(;GM[1]SZ[19];B[pd])")

    def close(self):
        pass


class LocalServerTest(unittest.TestCase):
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


class SgfRouteTest(LocalServerTest):
    def test_fetches_a_game_record_from_files_gokgs_com(self):
        status, body, kind = self.get("/kgs-sgf/games/2026/11/30/andy1975-kim.sgf")
        self.assertEqual(status, 200)
        self.assertEqual(body, b"(;GM[1]SZ[19];B[pd])")
        self.assertIn("go-sgf", kind)
        self.assertEqual(
            FakeConnection.requests,
            [("files.gokgs.com", "GET", "/games/2026/11/30/andy1975-kim.sgf")],
        )

    def test_writes_down_how_long_kgs_took_without_names(self):
        # 13.12.2026: three games took over a minute, nothing said where.
        with mock.patch.object(goTV_local.server_log, "write") as write:
            self.get("/kgs-sgf/games/2026/11/30/andy1975-kim.sgf")
            with mock.patch.object(FakeConnection, "connect", side_effect=TimeoutError("zu")):
                self.assertEqual(self.get("/kgs-sgf/games/2026/11/30/kim-andy1975.sgf")[0], 502)
        lines = [call.args[0] for call in write.call_args_list]
        self.assertRegex(
            lines[0], r"record from KGS: HTTP 200, 20 bytes in \d+\.\d s \(connecting \d+\.\d s\)$"
        )
        self.assertRegex(lines[1], r"sgf error after \d+\.\d s: zu$")
        self.assertNotIn("andy1975", "".join(lines))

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



class FakeNetConnection:
    requests = []
    status = 200
    data = b"netz" * 100000
    length = None

    def __init__(self, host, timeout=None):
        self.host = host

    def request(self, method, path, headers=None):
        FakeNetConnection.requests.append((self.host, method, path))

    def getresponse(self):
        resp = io.BytesIO(self.data)
        resp.status = self.status
        resp.getheader = lambda name: str(self.length or len(self.data))
        return resp

    def close(self):
        pass


class KataGoNetTest(LocalServerTest):
    """The strong net through the local server (13.12.2026): one fixed file,
    only for GoTV's own page."""

    def setUp(self):
        super().setUp()
        FakeNetConnection.requests = []
        patcher = mock.patch.object(goTV_local.http.client, "HTTPSConnection", FakeNetConnection)
        patcher.start()
        self.addCleanup(patcher.stop)
        log = mock.patch.object(goTV_local.server_log, "write")
        log.start()
        self.addCleanup(log.stop)

    def ask(self, path="/desktop/katago-net", **headers):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.request("GET", path, headers={"Host": "127.0.0.1:%d" % self.port, **headers})
        resp = conn.getresponse()
        body = resp.read()
        conn.close()
        return resp.status, body, resp.getheader("Content-Length")

    def test_passes_on_exactly_the_one_file(self):
        status, body, length = self.ask(
            "/desktop/katago-net?url=https://evil.example/x", **{"X-GoTV-Net": "1"}
        )
        self.assertEqual((status, body), (200, FakeNetConnection.data))
        self.assertEqual(length, str(len(body)))
        self.assertEqual(
            FakeNetConnection.requests,
            [("media.katagotraining.org", "GET", goTV_local.KATAGO_NET_FILE)],
        )

    def test_only_for_the_page_itself(self):
        self.assertEqual(self.ask()[0], 403)
        self.assertEqual(
            self.ask(**{"X-GoTV-Net": "1", "Origin": "https://evil.example"})[0], 403
        )
        self.assertEqual(FakeNetConnection.requests, [])

    def test_an_error_there_is_an_error_here(self):
        with mock.patch.object(FakeNetConnection, "status", 404):
            self.assertEqual(self.ask(**{"X-GoTV-Net": "1"})[0], 502)
        with mock.patch.object(FakeNetConnection, "length", 10**10):
            self.assertEqual(self.ask(**{"X-GoTV-Net": "1"})[0], 502)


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


class StalledConnection:
    """KGS does not answer the first `stalls` attempts to connect."""

    stalls = 0
    log = []

    def __init__(self, host, timeout=None):
        self.timeout = timeout
        self.sock = mock.Mock()

    def connect(self):
        StalledConnection.log.append(("connect", self.timeout))
        if StalledConnection.stalls:
            StalledConnection.stalls -= 1
            raise TimeoutError("timed out")

    def request(self, method, path, body=None, headers=None):
        StalledConnection.log.append(("request", method))

    def getresponse(self):
        response = FakeResponse(200, b'{"messages":[]}')
        response.getheaders = lambda: [("Content-Type", "application/json")]
        return response

    def close(self):
        StalledConnection.log.append(("close",))


class KgsConnectTest(LocalServerTest):
    """A poll whose connection KGS never answered hung for two minutes
    (12.12.2026): the own move stayed grey while the game went on."""

    def setUp(self):
        super().setUp()
        StalledConnection.log = []
        StalledConnection.stalls = 0
        for target in (
            mock.patch.object(goTV_local.http.client, "HTTPSConnection", StalledConnection),
            mock.patch.object(goTV_local.server_log, "write"),
        ):
            target.start()
            self.addCleanup(target.stop)

    def sent(self):
        return [entry for entry in StalledConnection.log if entry[0] == "request"]

    def test_connects_again_at_once_when_kgs_does_not_answer(self):
        StalledConnection.stalls = 1
        status, body, _ = self.get("/json/access")
        self.assertEqual((status, body), (200, b'{"messages":[]}'))
        limits = [entry[1] for entry in StalledConnection.log if entry[0] == "connect"]
        self.assertEqual(limits, [goTV_local.KGS_CONNECT_TIMEOUT] * 2)
        self.assertLessEqual(goTV_local.KGS_CONNECT_TIMEOUT, 5)
        # Never twice: only the connection that stands carries the request.
        self.assertEqual(self.sent(), [("request", "GET")])

    def test_a_move_is_sent_once_after_a_stalled_connection(self):
        StalledConnection.stalls = 1
        status, _, _ = self.get("/json/access", "POST")
        self.assertEqual(status, 200)
        self.assertEqual(self.sent(), [("request", "POST")])

    def test_gives_up_with_502_so_the_page_tries_again(self):
        StalledConnection.stalls = 99
        status, _, _ = self.get("/json/access")
        self.assertEqual(status, 502)
        self.assertEqual(self.sent(), [])
        tries = [entry for entry in StalledConnection.log if entry[0] == "connect"]
        self.assertEqual(len(tries), goTV_local.KGS_CONNECT_TRIES)


FINISHED = b"(;GM[1]SZ[19]RE[B+Resign];B[pd])"


class StoredSgfTest(LocalServerTest):
    """Every finished game is fetched once and kept on disk (12.12.2026)."""

    PATH = "/kgs-sgf/games/2026/12/9/littlet-andy1975.sgf"

    def setUp(self):
        super().setUp()
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = os.path.join(folder.name, "partien")
        self.store = SgfStore(self.folder, opener="true")
        self.server.RequestHandlerClass.sgf_store = self.store
        self.data = FINISHED
        patcher = mock.patch.object(
            FakeConnection, "getresponse", lambda conn: FakeResponse(200, self.data)
        )
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_a_finished_game_is_fetched_once(self):
        for _ in range(2):
            status, body, kind = self.get(self.PATH)
            self.assertEqual((status, body), (200, FINISHED))
            self.assertIn("go-sgf", kind)
        self.assertEqual(len(FakeConnection.requests), 1)
        self.assertEqual(os.listdir(self.folder), ["2026-12-09 littlet-andy1975.sgf"])

    def test_a_game_without_a_final_result_is_asked_again(self):
        for data in (b"(;GM[1]SZ[19];B[pd])", b"(;GM[1]RE[?];B[pd])", b"(;GM[1]RE[Void];B[pd])"):
            self.data = data
            self.assertEqual(self.get(self.PATH)[1], data)
        self.assertEqual(len(FakeConnection.requests), 3)
        self.assertFalse(os.path.exists(self.folder))

    def test_an_unusable_folder_is_no_error(self):
        with open(self.folder, "w") as fh:
            fh.write("a file where the folder should be")
        self.assertEqual(self.get(self.PATH)[:2], (200, FINISHED))

    def test_never_deletes_anything_in_the_folder(self):
        # Codex review, 12.12.2026: the folder is open to the user, and tidying
        # up the oldest files removed own ones.
        os.makedirs(self.folder)
        own = os.path.join(self.folder, "Meine Analyse.sgf")
        with open(own, "wb") as fh:
            fh.write(FINISHED)
        os.utime(own, (1, 1))
        with mock.patch.object(sgf_store, "MAX_FILES", 2):
            self.assertTrue(self.store.keep(("2026", "12", "1", "a-b"), FINISHED))
            self.assertFalse(self.store.keep(("2026", "12", "2", "a-b"), FINISHED))
        self.assertEqual(
            sorted(os.listdir(self.folder)), ["2026-12-01 a-b.sgf", "Meine Analyse.sgf"]
        )

    def test_never_writes_over_a_file_that_is_there(self):
        # Codex review, 12.12.2026: put there while the record was on its way.
        parts = ("2026", "12", "9", "littlet-andy1975")
        os.makedirs(self.folder)
        own = b"(;GM[1]C[meine Notizen];B[pd])"
        for link in (os.link, mock.Mock(side_effect=OSError("no links"))):
            with open(self.store.path(*parts), "wb") as fh:
                fh.write(own)
            with mock.patch.object(sgf_store.os, "link", link):
                self.store.keep(parts, FINISHED)
            with open(self.store.path(*parts), "rb") as fh:
                self.assertEqual(fh.read(), own)
            self.assertEqual(len(os.listdir(self.folder)), 1)
        # Not a finished record: the page gets the one from KGS.
        self.assertIsNone(self.store.read(parts))

    def test_keeps_also_without_hard_links(self):
        parts = ("2026", "12", "9", "littlet-andy1975")
        with mock.patch.object(sgf_store.os, "link", side_effect=OSError("no links")):
            self.assertTrue(self.store.keep(parts, FINISHED))
        self.assertEqual(self.store.read(parts), FINISHED)

    def test_only_the_result_of_the_game_itself_counts(self):
        # Codex review, 12.12.2026: a result written in a comment is none.
        for data, finished in (
            (b"(;GM[1]RE[B+3.5]PB[a];B[pd])", True),
            (b"(;GM[1]\nRE[W+Resign]\nPB[a])", True),
            (b"(;GM[1]RE[?]C[last time RE[B+3.5\\]];B[pd])", False),
            (b"(;GM[1]C[RE[W+Resign]PB[a];B[pd])", False),
            (b"(;GM[1]PB[a];B[pd]RE[W+Resign])", False),
            (b"(;GM[1]PRE[W+1];B[pd])", False),
            (b"(;GM[1]RE[draw];B[pd])", True),
            (b"(;GM[1]RE[DRAW];B[pd])", True),
            # Cut off, or two results: asked for again instead of kept.
            (b"(;GM[1]RE[B+3.5", False),
            (b"(;GM[1]RE[B+3.5]PB[a];B[p", False),
            (b";GM[1]RE[B+3];B[pd]", False),
            (b"(;GM[1]RE[B+3];B[pd]) text", False),
            (b"(;GM[1]RE[B+3];B[pd])(;B[dd])", False),
            (b"(;GM[1]RE[B+3];B[pd])) (", False),
            (b"(;GM[1]RE[B+3];B[pd](;W[dd])", False),
            (b"(;GM[1]RE[B+3]C[(];B[pd](;W[dd])(;W[dp]))\n", True),
            (b"(;GM[1]RE[B+3\\", False),
            (b"(;GM[1]RE[B+3.5]RE[?];B[pd])", False),
            (b"", False),
        ):
            self.assertEqual(sgf_store.is_finished(data), finished, data)

    def post(self, origin):
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        headers = {"Host": "127.0.0.1:%d" % self.port}
        if origin:
            headers["Origin"] = origin
        conn.request("POST", "/desktop/open-sgf-folder", headers=headers)
        resp = conn.getresponse()
        resp.read()
        conn.close()
        return resp.status

    def test_opens_only_its_own_folder_and_only_for_the_page(self):
        with mock.patch.object(sgf_store.subprocess, "Popen") as popen:
            self.assertEqual(self.post(None), 403)
            self.assertEqual(self.post("https://evil.example"), 403)
            popen.assert_not_called()
            self.assertEqual(self.post("http://127.0.0.1:%d" % self.port), 200)
            self.assertEqual(popen.call_args[0][0], ["true", self.folder])
        # It exists then, also before the first game.
        self.assertTrue(os.path.isdir(self.folder))


if __name__ == "__main__":
    unittest.main()
