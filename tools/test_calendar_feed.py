"""Tests for tools/calendar_feed.py: the subscription feed of all tournaments.

The lines of one event come from app/src/lib/model/__fixtures__/calendar-cases.json - the app's
.ics file (app/src/lib/model/calendarExport.ts) is tested against the same file,
so a subscribed event and a downloaded one never differ.
"""

import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path

from tools import calendar_feed

CASES = json.loads(
    (
        Path(__file__).parent.parent / "app" / "src" / "lib" / "model" / "__fixtures__" / "calendar-cases.json"
    ).read_text(encoding="utf-8")
)
STAMP = datetime.fromisoformat(CASES["stamp"].replace("Z", "+00:00"))


def event(**fields):
    return {"platform": "other", "stream_url": "https://example.org", **fields}


class EventLinesTest(unittest.TestCase):
    def test_every_case_of_the_shared_file(self):
        for case in CASES["cases"]:
            with self.subTest(case["name"]):
                self.assertEqual(calendar_feed.event_lines(case["event"], STAMP), case["lines"])


class FeedTest(unittest.TestCase):
    def test_calendar_frame_with_crlf_and_a_name(self):
        text = calendar_feed.feed([CASES["cases"][0]["event"]], STAMP)
        self.assertTrue(text.startswith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\n"))
        self.assertIn("\r\nX-WR-CALNAME:GoTV – Go-Turniere\r\n", text)
        self.assertIn("\r\nUID:speedgo-2026-12-20-a-b@ajiai-labs.github.io\r\n", text)
        self.assertTrue(text.endswith("END:VCALENDAR\r\n"))
        self.assertNotIn("\n", text.replace("\r\n", ""))

    def test_keeps_recent_and_coming_events_drops_old_ones(self):
        events = [
            event(id="old", name="Old", date_start="2026-10-01"),
            event(id="recent", name="Recent", date_start="2026-11-25"),
            event(id="long", name="Long", date_start="2026-11-01", date_end="2026-11-30"),
            event(id="coming", name="Coming", date_start="2027-02-01"),
        ]
        kept = [item["id"] for item in calendar_feed.feed_events(events, STAMP)]
        self.assertEqual(kept, ["recent", "long", "coming"])

    def test_a_broadcast_imported_twice_is_in_the_feed_once(self):
        # like dropImportedDuplicates in the app: hand entry before speedgo
        # before other imports, same start and channel
        channel = {"platform": "twitch", "id": "EGFgo"}
        same = {"date_start": "2026-12-20", "start": "2026-12-20T18:00:00+01:00", "channel": channel}
        events = [
            event(id="import", name="Import", source="twitch-egf", **same),
            event(id="speedgo", name="Speedgo", source="speedgo", **same),
            event(id="hand", name="Hand", **{**same, "channel": {"platform": "twitch", "id": "egfgo"}}),
            event(id="other", name="Other", source="twitch-egf", date_start="2026-12-21"),
        ]
        kept = [item["id"] for item in calendar_feed.feed_events(events, STAMP)]
        self.assertEqual(kept, ["hand", "other"])

    def test_write_reads_events_json_and_writes_the_file(self):
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / "events.json"
            target = Path(folder) / "turniere.ics"
            source.write_text(
                json.dumps({"events": [event(id="coming", name="Coming", date_start="2027-02-01")]}),
                encoding="utf-8",
            )
            count = calendar_feed.write(source, target, STAMP)
            self.assertEqual(count, 1)
            data = target.read_bytes()
            self.assertIn(b"\r\nSUMMARY:Coming\r\n", data)

    def test_unchanged_events_leave_the_file_alone_whatever_the_time(self):
        # otherwise the daily import would commit a new DTSTAMP every day
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / "events.json"
            target = Path(folder) / "turniere.ics"
            source.write_text(
                json.dumps({"events": [event(id="coming", name="Coming", date_start="2027-02-01")]}),
                encoding="utf-8",
            )
            calendar_feed.write(source, target, STAMP)
            first = target.read_bytes()
            calendar_feed.write(source, target, datetime(2026, 12, 20, 8, tzinfo=timezone.utc))
            self.assertEqual(target.read_bytes(), first)
            source.write_text(
                json.dumps({"events": [event(id="coming", name="Renamed", date_start="2027-02-01")]}),
                encoding="utf-8",
            )
            calendar_feed.write(source, target, datetime(2026, 12, 20, 8, tzinfo=timezone.utc))
            self.assertIn(b"DTSTAMP:20261220T080000Z", target.read_bytes())

    def test_nothing_readable_writes_nothing(self):
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / "events.json"
            target = Path(folder) / "turniere.ics"
            target.write_text("before", encoding="utf-8")
            source.write_text("{broken", encoding="utf-8")
            with self.assertRaises(ValueError):
                calendar_feed.write(source, target, STAMP)
            self.assertEqual(target.read_text(encoding="utf-8"), "before")


if __name__ == "__main__":
    unittest.main()
