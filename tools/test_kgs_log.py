"""Tests for the KGS protocol log of the local server (desktop/kgs_log.py)."""

import json
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "desktop"))

from kgs_log import ProtocolLog, summarize_request, summarize_response  # noqa: E402


def body(data):
    return json.dumps(data).encode("utf-8")


class SummaryTest(unittest.TestCase):
    def test_never_a_password_nor_a_chat_line(self):
        login = summarize_request(body({"type": "LOGIN", "name": "andy1975", "password": "geheim"}))
        self.assertNotIn("geheim", login)
        self.assertEqual(login, "LOGIN name=andy1975")
        chat = summarize_request(body({"type": "CHAT", "channelId": 7, "text": "Hallo Anna"}))
        self.assertEqual(chat, "CHAT channelId=7 text=<10 Zeichen>")
        profile = summarize_request(body({"type": "DETAILS_CHANGE", "channelId": 9,
                                          "personalInfo": "über mich", "personalEmail": "a@b.de"}))
        self.assertNotIn("a@b.de", profile)
        self.assertNotIn("über", profile)

    def test_answers_with_type_channel_and_the_logout_reason(self):
        answer = body({"messages": [
            {"type": "GAME_UPDATE", "channelId": 5, "sgfEvents": [1, 2]},
            {"type": "CHAT", "channelId": 6, "text": "privat"},
            {"type": "LOGOUT", "text": "Internal error: Unknown channel 109735821"},
        ]})
        entries = summarize_response(answer)
        self.assertEqual(entries[:2], ["GAME_UPDATE@5", "CHAT@6"])
        self.assertIn("Unknown channel 109735821", entries[2])
        self.assertNotIn("privat", " ".join(entries))

    def test_odd_input_does_not_break_it(self):
        self.assertIn("kein JSON", summarize_request(b"<html>"))
        self.assertEqual(summarize_response(b""), [])
        self.assertIn("keine JSON", summarize_response(b"<html>")[0])

    def test_the_ok_of_a_request_is_no_broken_answer(self):
        # KGS answers every request (POST) with the text "OK" (05.12.2026: it
        # showed up as "keine JSON-Antwort (2 Bytes)"); a GET must bring JSON.
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "kgs.log")
            log = ProtocolLog(path)
            log.request("POST", b'{"type": "CHAT"}', 200, b"OK")
            with open(path, encoding="utf-8") as handle:
                text = handle.read()
            self.assertIn("-> CHAT", text)
            self.assertNotIn("keine JSON", text)
            log.request("GET", None, 200, b"OK")
            with open(path, encoding="utf-8") as handle:
                self.assertIn("keine JSON-Antwort (2 Bytes)", handle.read())
            log.request("GET", None, 503, b"OK")
            with open(path, encoding="utf-8") as handle:
                self.assertIn("<- HTTP 503, ?? keine JSON-Antwort", handle.read())

    def test_game_join_names_the_result_kgs_sends(self):
        body = json.dumps({"messages": [
            {"type": "GAME_JOIN", "channelId": 913, "gameSummary": {"score": "W+RESIGN"}},
            {"type": "GAME_JOIN", "channelId": 914, "gameSummary": {"timestamp": "t"}},
            {"type": "GAME_JOIN", "channelId": 915, "score": 3.5},
        ]}).encode("utf-8")
        entries = summarize_response(body)
        self.assertEqual(entries[0], "GAME_JOIN@913 summary.score=W+RESIGN")
        self.assertEqual(entries[1], "GAME_JOIN@914 summary ohne score")
        self.assertEqual(entries[2], "GAME_JOIN@915 score=3.5")


class GameChannelNamesTest(unittest.TestCase):
    """Who entered or left a game: the name, only for game channels (not rooms)."""

    def lines(self, *answers):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "kgs-protocol.log")
            log = ProtocolLog(path)
            for answer in answers:
                log.request("GET", None, 200, body({"messages": answer}))
            with open(path, encoding="utf-8") as fh:
                return fh.read().splitlines()

    def test_game_state_says_whether_the_game_can_go_on(self):
        body = json.dumps({"messages": [
            {"type": "GAME_JOIN", "channelId": 726, "actions": [],
             "clocks": {"white": {"time": 300}, "black": {"time": 280}}},
            {"type": "GAME_STATE", "channelId": 726, "adjourned": True,
             "actions": [{"action": "MOVE", "user": {"name": "andy1975"}}],
             "clocks": {"white": {"time": 300, "running": True}}},
        ]}).encode()
        self.assertEqual(summarize_response(body), [
            "GAME_JOIN@726 actions=[] running=-",
            "GAME_STATE@726 adjourned actions=[MOVE:andy1975] running=white",
        ])

    def test_names_in_a_joined_game_but_not_in_rooms(self):
        lines = self.lines(
            [{"type": "GAME_JOIN", "channelId": 726, "gameSummary": {}},
             {"type": "USER_ADDED", "channelId": 13, "user": {"name": "roomguest"}}],
            [{"type": "USER_REMOVED", "channelId": 726, "user": {"name": "watcher1"}},
             {"type": "USER_ADDED", "channelId": 726, "user": {"name": "watcher2", "rank": "3k"}}],
        )
        self.assertIn("USER_ADDED@13", lines[0])
        self.assertNotIn("roomguest", lines[0])
        self.assertIn("USER_REMOVED@726 (watcher1)", lines[1])
        self.assertIn("USER_ADDED@726 (watcher2)", lines[1])

    def test_a_closed_game_is_forgotten(self):
        lines = self.lines(
            [{"type": "GAME_JOIN", "channelId": 726}],
            [{"type": "CLOSE", "channelId": 726}],
            [{"type": "USER_ADDED", "channelId": 726, "user": {"name": "late"}}],
        )
        self.assertNotIn("late", lines[2])

    def test_odd_user_fields_do_not_break_it(self):
        lines = self.lines(
            [{"type": "GAME_JOIN", "channelId": 9}],
            [{"type": "USER_ADDED", "channelId": 9, "user": "x"},
             {"type": "USER_ADDED", "channelId": 9}],
        )
        self.assertEqual(lines[1].split("<- ")[1], "USER_ADDED@9, USER_ADDED@9")


class FileTest(unittest.TestCase):
    def test_writes_lines_and_keeps_one_old_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "gotv", "kgs-protocol.log")
            log = ProtocolLog(path, max_bytes=200)
            log.request("POST", body({"type": "UNJOIN_REQUEST", "channelId": 3}), 200, b"")
            log.request("GET", None, 200, body({"messages": [{"type": "UNJOIN", "channelId": 3}]}))
            with open(path, encoding="utf-8") as fh:
                text = fh.read()
            self.assertIn("-> UNJOIN_REQUEST channelId=3  [HTTP 200]", text)
            self.assertIn("<- UNJOIN@3", text)
            for _ in range(10):
                log.write("x" * 50)
            self.assertTrue(os.path.exists(path + ".1"))
            self.assertLess(os.path.getsize(path), 400)

    def test_names_how_long_a_slow_request_took(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = os.path.join(tmp, "kgs-protocol.log")
            log = ProtocolLog(path)
            move = body({"type": "GAME_MOVE", "channelId": 3})
            log.request("POST", move, 200, b"OK", 0.2)
            log.request("POST", move, 200, b"OK", 4.25)
            # The waiting request is long by design.
            log.request("GET", None, 200, body({"messages": [{"type": "UNJOIN", "channelId": 3}]}), 60.0)
            log.error("POST", move, "timed out", 60.0)
            with open(path, encoding="utf-8") as fh:
                lines = [line.split(" ", 2)[2].strip() for line in fh]
            self.assertEqual(
                lines,
                [
                    "-> GAME_MOVE channelId=3  [HTTP 200]",
                    "-> GAME_MOVE channelId=3  [HTTP 200, 4.2 s]",
                    "<- UNJOIN@3",
                    "!! GAME_MOVE channelId=3: Verbindung zu KGS fehlgeschlagen (timed out, 60.0 s)",
                ],
            )


if __name__ == "__main__":
    unittest.main()
