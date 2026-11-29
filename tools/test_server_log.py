"""Tests for server.log of the local server (desktop/server_log.py)."""

import os
import re
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "desktop"))

import server_log  # noqa: E402


class ShouldLogTest(unittest.TestCase):
    def test_only_errors(self):
        for code in (200, 204, 206, 304, "200"):
            self.assertFalse(server_log.should_log(code), code)
        for code in (400, 403, 404, 501, 502, "-"):
            self.assertTrue(server_log.should_log(code), code)


class WriteTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.dir.name, "server.log")
        self.stream = open(self.path, "a", encoding="utf-8")

    def tearDown(self):
        self.stream.close()
        self.dir.cleanup()

    def read(self, path):
        with open(path, encoding="utf-8") as handle:
            return handle.read()

    def test_line_with_date_and_time(self):
        server_log.write("gotv-local proxy error: timed out", self.stream)
        self.assertRegex(self.read(self.path),
                         r"^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d gotv-local proxy error: timed out\n$")

    def test_big_file_becomes_dot_one_and_the_next_line_starts_a_new_one(self):
        self.stream.write("x" * 200 + "\n")
        self.stream.flush()
        server_log.write("first after the limit", self.stream, max_bytes=100)
        self.assertIn("x" * 200, self.read(self.path + ".1"))
        self.assertNotIn("first after the limit", self.read(self.path + ".1"))
        self.assertIn("first after the limit", self.read(self.path))
        # The same stream keeps writing into the new file, not into .1.
        self.stream.write("a traceback\n")
        self.stream.flush()
        self.assertIn("a traceback", self.read(self.path))

    def test_an_older_dot_one_is_replaced(self):
        with open(self.path + ".1", "w", encoding="utf-8") as old:
            old.write("very old\n")
        self.stream.write("y" * 200 + "\n")
        self.stream.flush()
        server_log.write("new", self.stream, max_bytes=100)
        self.assertNotIn("very old", self.read(self.path + ".1"))
        self.assertEqual(sorted(os.listdir(self.dir.name)), ["server.log", "server.log.1"])

    def test_small_file_stays(self):
        server_log.write("one", self.stream, max_bytes=10_000)
        server_log.write("two", self.stream, max_bytes=10_000)
        self.assertFalse(os.path.exists(self.path + ".1"))
        self.assertEqual(len(re.findall(r"\n", self.read(self.path))), 2)

    def test_pipe_is_never_rotated(self):
        read_end, write_end = os.pipe()
        with os.fdopen(write_end, "w") as pipe, os.fdopen(read_end) as reader:
            self.assertFalse(server_log.rotate_if_big(pipe, max_bytes=0))
            server_log.write("to the pipe", pipe, max_bytes=0)
            pipe.close()
            self.assertIn("to the pipe", reader.read())


if __name__ == "__main__":
    unittest.main()
