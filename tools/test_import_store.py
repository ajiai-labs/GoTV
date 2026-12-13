"""The folder of imported games (desktop/import_store.py, /desktop/imports in
desktop/goTV_local.py, 13.12.2026): only this folder, never over a file, adding
and removing only from the page itself."""

import http.client
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.parse
from unittest import mock

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "desktop"))

import goTV_local  # noqa: E402
import import_store  # noqa: E402
from import_store import ImportStore, clean_name, valid_name  # noqa: E402

GAME = b"(;GM[1]SZ[19]PB[andy1975]PW[Kylie]RE[W+3.5];B[pd];W[dp])"


class NamesTest(unittest.TestCase):
    def test_one_file_name_of_the_folder_only(self):
        self.assertTrue(valid_name("2026-12-06 andy1975-Kylie.sgf"))
        self.assertTrue(valid_name("Partie gegen Jörg (2).SGF"))
        for bad in ["../x.sgf", "a/b.sgf", "a\\b.sgf", ".hidden.sgf", "x.txt", "", "a\x00.sgf", "x" * 200 + ".sgf"]:
            self.assertFalse(valid_name(bad), bad)

    def test_a_new_file_gets_a_safe_name(self):
        self.assertEqual(clean_name("/home/a/Downloads/andy-Kylie.sgf"), "andy-Kylie.sgf")
        self.assertEqual(clean_name("..\\..\\evil:name?.sgf"), "evil name.sgf")
        self.assertEqual(clean_name(""), "Partie.sgf")
        self.assertEqual(clean_name("..."), "Partie.sgf")
        # Windows does not allow these names; long names fit the file system.
        self.assertEqual(clean_name("CON.sgf"), "_CON.sgf")
        self.assertEqual(clean_name("com1.notes.sgf"), "_com1.notes.sgf")
        self.assertLessEqual(len(clean_name("ö" * 150 + ".sgf").encode("utf-8")), 200)


class StoreTest(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = os.path.join(folder.name, "importierte-partien")
        self.store = ImportStore(self.folder, opener="true")

    def test_never_over_a_file_that_is_there(self):
        self.assertEqual(self.store.add("andy-Kylie.sgf", GAME), "andy-Kylie.sgf")
        self.assertEqual(self.store.add("andy-Kylie.sgf", GAME), "andy-Kylie (2).sgf")
        self.assertEqual(self.store.read("andy-Kylie.sgf"), GAME)
        self.assertEqual([f["name"] for f in self.store.list()].count("andy-Kylie.sgf"), 1)

    def test_only_game_records(self):
        self.assertIsNone(self.store.add("x.sgf", b"<html>"))
        self.assertIsNone(self.store.add("x.sgf", b"(;GM[1]C[open"))
        self.assertIsNone(self.store.add("x.sgf", b"(" + b";" * (import_store.MAX_BYTES + 1) + b")"))

    def test_lists_and_reads_only_its_sgf_files(self):
        os.makedirs(self.folder)
        with open(os.path.join(self.folder, "Eigene.sgf"), "wb") as fh:
            fh.write(GAME)
        with open(os.path.join(self.folder, "notes.txt"), "w") as fh:
            fh.write("x")
        outside = os.path.join(os.path.dirname(self.folder), "secret.sgf")
        with open(outside, "wb") as fh:
            fh.write(GAME)
        os.symlink(outside, os.path.join(self.folder, "link.sgf"))
        self.assertEqual([f["name"] for f in self.store.list()], ["Eigene.sgf"])
        self.assertIsNone(self.store.read("link.sgf"))
        self.assertIsNone(self.store.read("../secret.sgf"))
        self.assertFalse(self.store.remove("../secret.sgf"))
        self.assertFalse(self.store.remove("link.sgf"))
        self.assertTrue(os.path.exists(outside))

    def test_removes_only_the_version_the_list_showed(self):
        self.store.add("a.sgf", GAME)
        listed = self.store.list()[0]
        self.assertFalse(self.store.remove("a.sgf", listed["size"] + 1, listed["modified"]))
        self.assertFalse(self.store.remove("a.sgf", listed["size"], listed["modified"] - 100))
        self.assertTrue(self.store.remove("a.sgf", listed["size"], listed["modified"]))

    def test_removes_only_the_named_file(self):
        self.store.add("a.sgf", GAME)
        self.store.add("b.sgf", GAME)
        self.assertTrue(self.store.remove("a.sgf"))
        self.assertEqual([f["name"] for f in self.store.list()], ["b.sgf"])
        self.assertFalse(self.store.remove("a.sgf"))

    def test_an_unusable_folder_is_no_error(self):
        store = ImportStore("/proc/no-such-place/gotv", opener="true")
        self.assertEqual(store.list(), [])
        self.assertIsNone(store.add("a.sgf", GAME))


class RouteTest(unittest.TestCase):
    def setUp(self):
        build = tempfile.TemporaryDirectory()
        self.addCleanup(build.cleanup)
        with open(os.path.join(build.name, "index.html"), "w") as fh:
            fh.write("<html></html>")
        self.folder = os.path.join(build.name, "imports")

        class Handler(goTV_local.GoTvHandler):
            build_dir = build.name
            import_store = ImportStore(self.folder, opener="true")

            def log_message(self, *args):
                pass

        self.server = goTV_local.ThreadingServer(("127.0.0.1", 0), Handler)
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def request(self, method, path, body=None, page=True, header=True):
        headers = {"Host": "127.0.0.1:%d" % self.port}
        if page:
            headers["Origin"] = "http://127.0.0.1:%d" % self.port
        if header:
            headers["X-GoTV-Import"] = "1"
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.request(method, path, body=body, headers=headers)
        resp = conn.getresponse()
        data = resp.read()
        conn.close()
        return resp.status, data

    def test_add_list_read_remove(self):
        name = urllib.parse.quote("Partie gegen Jörg.sgf")
        status, data = self.request("POST", "/desktop/imports?name=" + name, GAME)
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(data), {"name": "Partie gegen Jörg.sgf"})
        status, data = self.request("GET", "/desktop/imports", page=False, header=False)
        self.assertEqual([f["name"] for f in json.loads(data)["files"]], ["Partie gegen Jörg.sgf"])
        self.assertEqual(self.request("GET", "/desktop/imports/file?name=" + name)[1], GAME)
        self.assertEqual(self.request("POST", "/desktop/imports/remove?name=" + name)[0], 200)
        self.assertEqual(self.request("GET", "/desktop/imports/file?name=" + name)[0], 404)

    def test_adding_and_removing_only_from_the_page(self):
        self.assertEqual(self.request("POST", "/desktop/imports?name=a.sgf", GAME, page=False)[0], 403)
        self.assertEqual(self.request("POST", "/desktop/imports?name=a.sgf", GAME, header=False)[0], 403)
        self.request("POST", "/desktop/imports?name=a.sgf", GAME)
        self.assertEqual(self.request("POST", "/desktop/imports/remove?name=a.sgf", header=False)[0], 403)
        self.assertTrue(os.path.exists(os.path.join(self.folder, "a.sgf")))

    def test_broken_requests_are_refused(self):
        self.assertEqual(self.request("GET", "/desktop/imports/file?name=%FF.sgf")[0], 400)
        self.assertEqual(self.request("GET", "/desktop/imports/file?name=a%2.sgf")[0], 400)
        headers = {
            "Host": "127.0.0.1:%d" % self.port,
            "Origin": "http://127.0.0.1:%d" % self.port,
            "X-GoTV-Import": "1",
            "Content-Length": "-5",
        }
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        conn.putrequest("POST", "/desktop/imports?name=a.sgf", skip_host=True)
        for key, value in headers.items():
            conn.putheader(key, value)
        conn.endheaders()
        resp = conn.getresponse()
        resp.read()
        conn.close()
        self.assertEqual(resp.status, 400)

    def test_no_game_record_is_refused(self):
        self.assertEqual(self.request("POST", "/desktop/imports?name=a.sgf", b"hello")[0], 422)

    def test_opens_only_its_own_folder(self):
        with mock.patch.object(import_store.subprocess, "Popen") as popen:
            self.assertEqual(self.request("POST", "/desktop/imports/open", header=False)[0], 403)
            popen.assert_not_called()
            self.assertEqual(self.request("POST", "/desktop/imports/open")[0], 200)
            self.assertEqual(popen.call_args[0][0], ["true", self.folder])


if __name__ == "__main__":
    unittest.main()
