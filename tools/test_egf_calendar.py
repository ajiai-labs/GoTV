"""Tests for tools/egf_calendar.py: the EGF tournament calendar of all member
countries (Nutzer 19.12.2026: pick your country, get its tournaments).

The page excerpt tools/testdata/egf-full-calendar-sample.html is the real page
of 19.12.2026 with the contact column emptied.
"""

import unittest
from pathlib import Path

from tools import egf_calendar

SAMPLE = (Path(__file__).parent / "testdata" / "egf-full-calendar-sample.html").read_text(
    encoding="utf-8"
)


class ParseTest(unittest.TestCase):
    def setUp(self):
        self.rows = egf_calendar.parse_calendar_html(SAMPLE)
        self.by_city = {}
        for row in self.rows:
            self.by_city.setdefault(row["city"], []).append(row)

    def test_both_tables_congresses_and_tournaments(self):
        self.assertEqual(len(self.rows), 13)
        ankara = self.by_city["Ankara"][0]
        self.assertEqual(ankara["name"], "68th European Go Congress")
        self.assertEqual(ankara["date_start"], "2026-07-25")
        self.assertEqual(ankara["date_end"], "2026-08-08")
        self.assertEqual(ankara["country"], "TR")
        self.assertEqual(ankara["url"], "https://www.egc2026.com/")

    def test_names_unescaped_and_the_link_of_the_name(self):
        jena = self.by_city["Jena"][0]
        self.assertEqual(jena["name"], "JIGS Go Camp ‘Adults’")
        self.assertEqual(jena["url"], "https://go4jigs.eu/intensive-training-go-camp/")
        vaujany = self.by_city["Vaujany"][0]
        self.assertEqual(vaujany["name"], "Go&Ski week")

    def test_the_same_tournament_twice_on_the_page_is_one(self):
        doubled = SAMPLE.replace("</table>", self._first_tournament_row() + "</table>")
        self.assertEqual(len(egf_calendar.parse_calendar_html(doubled)), 13)

    def test_the_grand_prix_level_is_no_part_of_the_name(self):
        budapest = self.by_city["Budapest"][0]
        self.assertEqual(budapest["name"], "Hungarian OPEN")
        self.assertTrue(budapest["url"].startswith("https://goszovetseg.hu/?page=competition&mode="))

    def test_a_page_without_rows_gives_none(self):
        self.assertEqual(egf_calendar.parse_calendar_html("<html></html>"), [])

    def _first_tournament_row(self):
        start = SAMPLE.index("<tr", SAMPLE.index("Orsay") - 400)
        return SAMPLE[start : SAMPLE.index("</tr>", start) + 5]


class EventTest(unittest.TestCase):
    def setUp(self):
        self.rows = {row["city"]: row for row in egf_calendar.parse_calendar_html(SAMPLE)}

    def test_a_tournament_on_site_has_country_and_city(self):
        event = egf_calendar.event_to_tv_event(self.rows["Orsay"])
        self.assertEqual(
            event,
            {
                "id": "egf-30th-orsay-tournament-2026-01-03-orsay",
                "name": "30th Orsay Tournament",
                "date_start": "2026-01-03",
                "date_end": "2026-01-04",
                "platform": "other",
                "stream_url": event["stream_url"],
                "region": "intl",
                "source": "egf",
                "country": "FR",
                "city": "Orsay",
            },
        )
        self.assertTrue(event["stream_url"].startswith("https://"))

    def test_an_online_tournament_has_no_country_and_names_its_server(self):
        event = egf_calendar.event_to_tv_event(self.rows["online-go.com"])
        self.assertIs(event["online"], True)
        self.assertNotIn("country", event)
        self.assertNotIn("city", event)
        self.assertEqual(event["notes"], "online-go.com")

    def test_one_day_has_no_end(self):
        row = dict(self.rows["Orsay"], date_end="2026-01-03")
        self.assertNotIn("date_end", egf_calendar.event_to_tv_event(row))

    def test_without_a_link_the_calendar_page(self):
        row = dict(self.rows["Orsay"], url="")
        self.assertEqual(egf_calendar.event_to_tv_event(row)["stream_url"], egf_calendar.URL)


class FreshEventsTest(unittest.TestCase):
    def test_germany_is_left_to_the_dgob(self):
        events = egf_calendar.fresh_events(egf_calendar.parse_calendar_html(SAMPLE), [])
        self.assertNotIn("DE", {event.get("country") for event in events})
        self.assertEqual(len(events), 11)

    def test_a_tournament_known_from_another_source_is_not_added_twice(self):
        # same day, same city (any spelling of case): the Grand Prix entry or a
        # hand entry keeps it
        known = [
            {
                "id": "egf-calendar-orsay",
                "source": "egf-calendar",
                "name": "Orsay Tournament 2026",
                "date_start": "2026-01-03",
                "city": "ORSAY",
            },
            # an earlier run of this source does not count as "another source"
            {"id": "egf-old", "source": "egf", "date_start": "2026-01-24", "city": "Grenoble"},
        ]
        events = egf_calendar.fresh_events(egf_calendar.parse_calendar_html(SAMPLE), known)
        cities = [event.get("city") for event in events]
        self.assertNotIn("Orsay", cities)
        self.assertIn("Grenoble", cities)

    def test_a_place_in_brackets_is_the_same_city(self):
        # hand entry "Żołędowo", EGF "Żołędowo (Bydgoszcz)" (19.12.2026)
        rows = [dict(egf_calendar.parse_calendar_html(SAMPLE)[0], city="Żołędowo (Bydgoszcz)")]
        known = [
            {"id": "h", "name": rows[0]["name"], "date_start": rows[0]["date_start"], "city": "żołędowo"}
        ]
        self.assertEqual(egf_calendar.fresh_events(rows, known), [])


class SameTournamentTest(unittest.TestCase):
    # Codex review 19.12.2026: a parallel tournament on the same day in the same
    # city is another tournament; two tournaments of the same name on the same
    # day in two cities are two.
    def setUp(self):
        self.row = dict(egf_calendar.parse_calendar_html(SAMPLE)[0])

    def test_a_parallel_tournament_with_another_name_stays(self):
        row = dict(self.row, name="Junior Cup", city="Wrocław")
        known = [{"id": "h", "name": "Polish Championship", "date_start": row["date_start"], "city": "Wrocław"}]
        self.assertEqual(len(egf_calendar.fresh_events([row], known)), 1)

    def test_the_grand_prix_name_and_the_calendar_name_are_one(self):
        row = dict(self.row, name="Hungarian OPEN", city="Budapest")
        known = [
            {
                "id": "gp",
                "name": "Hungarian Open Go Championship 2026",
                "date_start": row["date_start"],
                "city": "Budapest",
            }
        ]
        self.assertEqual(egf_calendar.fresh_events([row], known), [])

    def test_the_same_name_in_two_cities_is_two_events(self):
        paris = dict(self.row, name="New Year Open", city="Paris", country="FR")
        warsaw = dict(self.row, name="New Year Open", city="Warszawa", country="PL")
        ids = {e["id"] for e in egf_calendar.fresh_events([paris, warsaw], [])}
        self.assertEqual(len(ids), 2)


class CountryCodeTest(unittest.TestCase):
    def test_english_names_of_the_grand_prix_page(self):
        self.assertEqual(egf_calendar.country_code("Hungary"), "HU")
        self.assertEqual(egf_calendar.country_code("Czech Republic"), "CZ")
        self.assertEqual(egf_calendar.country_code("Czechia"), "CZ")
        self.assertEqual(egf_calendar.country_code(" croatia "), "HR")
        self.assertIsNone(egf_calendar.country_code("Atlantis"))


if __name__ == "__main__":
    unittest.main()
