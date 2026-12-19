"""The EGF tournament calendar of all member countries (--source egf).

Nutzer 19.12.2026: everyone picks their country and finds its tournaments in
GoTV - city tournaments to travel to, too. https://www.eurogofed.org/calendar/
lists the tournaments of every EGF member country with country code and city
(robots.txt allows it, checked 19.12.2026). Germany is left to the DGoB
(--source dgob), which knows more about its tournaments.

Taken over: dates, country, city, name and the link of the name. Not the
contact column (addresses of people).
"""

import html
import re
import urllib.request

SOURCE = "egf"
URL = "https://www.eurogofed.org/calendar/"
USER_AGENT = "shinkgs-go-tv-egf-importer/1.0 (+https://github.com/ajiai-labs/GoTV)"
RETENTION_DAYS = 90
# Germany comes from the DGoB with venue and categories
EXCLUDED = {"DE"}
# the country column of an online tournament
ONLINE = "INT"

_ROW_RE = re.compile(r"<tr[^>]*>(.*?)</tr>", re.S)
_CELL_RE = re.compile(r"<td[^>]*>(.*?)</td>", re.S)
_TAG_RE = re.compile(r"<[^>]+>")
_DATE_RE = re.compile(r"^(\d{2})\.(\d{2})\.(\d{4})$")
_COUNTRY_RE = re.compile(r"^[A-Z]{2,3}$")
_HREF_RE = re.compile(r"""<a\b[^>]*\bhref\s*=\s*["'](https?://[^"']+)["']""", re.I)
# the name is the text of the link: a Grand Prix level ("C") follows it
_LINK_TEXT_RE = re.compile(r"<a\b[^>]*>(.*?)</a>", re.S | re.I)
_BRACKETS_RE = re.compile(r"\s*\([^)]*\)")

# English names of the Grand Prix page (--source egf-calendar) to the codes
# of this calendar, so both sources name a country alike.
_COUNTRY_CODES = {
    "albania": "AL", "armenia": "AM", "austria": "AT", "azerbaijan": "AZ",
    "belarus": "BY", "belgium": "BE", "bosnia and herzegovina": "BA",
    "bulgaria": "BG", "croatia": "HR", "cyprus": "CY", "czech republic": "CZ",
    "czechia": "CZ", "denmark": "DK", "estonia": "EE", "finland": "FI",
    "france": "FR", "georgia": "GE", "germany": "DE", "greece": "GR",
    "hungary": "HU", "iceland": "IS", "ireland": "IE", "israel": "IL",
    "italy": "IT", "latvia": "LV", "lithuania": "LT", "luxembourg": "LU",
    "malta": "MT", "moldova": "MD", "montenegro": "ME", "netherlands": "NL",
    "north macedonia": "MK", "norway": "NO", "poland": "PL", "portugal": "PT",
    "romania": "RO", "russia": "RU", "serbia": "RS", "slovakia": "SK",
    "slovenia": "SI", "spain": "ES", "sweden": "SE", "switzerland": "CH",
    "turkey": "TR", "türkiye": "TR", "ukraine": "UA", "united kingdom": "GB",
    "uk": "GB",
}


def country_code(name):
    return _COUNTRY_CODES.get((name or "").strip().lower())


def _text(cell):
    return html.unescape(_TAG_RE.sub("", cell)).strip()


def _date(text):
    match = _DATE_RE.match(text)
    return f"{match[3]}-{match[2]}-{match[1]}" if match else None


def parse_calendar_html(html_text):
    """Every row of both tables (congresses, tournaments) as a dict; a row
    the page shows twice is one."""
    rows, seen = [], set()
    for row in _ROW_RE.findall(html_text):
        cells = _CELL_RE.findall(row)
        if len(cells) != 6:
            continue
        start, end = _date(_text(cells[0])), _date(_text(cells[1]))
        link_text = _LINK_TEXT_RE.search(cells[4])
        country, city = _text(cells[2]), _text(cells[3])
        name = _text(link_text[1] if link_text else cells[4])
        if not (start and end and _COUNTRY_RE.match(country) and name):
            continue
        key = (start, city.casefold(), name.casefold())
        if key in seen:
            continue
        seen.add(key)
        link = _HREF_RE.search(cells[4])
        rows.append(
            {
                "date_start": start,
                "date_end": end,
                "country": country,
                "city": city,
                "name": name,
                "url": html.unescape(link[1]) if link else "",
            }
        )
    return rows


def _slug(text):
    return re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()


def event_to_tv_event(raw):
    event = {
        # with the city: two tournaments of one name on one day in two cities
        "id": SOURCE + "-" + _slug(raw["name"] + "-" + raw["date_start"] + "-" + raw["city"]),
        "name": raw["name"],
        "date_start": raw["date_start"],
        "platform": "other",
        "stream_url": raw["url"] or URL,
        "region": "intl",
        "source": SOURCE,
    }
    if raw["date_end"] != raw["date_start"]:
        event["date_end"] = raw["date_end"]
    if raw["country"] == ONLINE:
        # played on a server: for everyone, whatever country they picked
        event["online"] = True
        if raw["city"]:
            event["notes"] = raw["city"]
    else:
        event["country"] = raw["country"]
        if raw["city"]:
            event["city"] = raw["city"]
    return event


def _same_city(city):
    """"Żołędowo (Bydgoszcz)" and "żołędowo" are one place."""
    return _BRACKETS_RE.sub("", city).strip().casefold()


# words that say nothing about which tournament it is
_GENERIC = {
    "tournament", "turnier", "tournoi", "torneo", "turniej", "toernooi", "open", "championship",
    "championships", "meisterschaft", "cup", "international", "city", "grand", "prix",
}
_WORD_RE = re.compile(r"[^\W\d_]{4,}")


def _words(name):
    return {word for word in _WORD_RE.findall((name or "").casefold()) if word not in _GENERIC}


def fresh_events(rows, existing_events):
    """The events of this run: no German ones, none another source already
    has - same day, same city and a word of the name in common ("Hungarian
    Open Go Championship" on the Grand Prix page is "Hungarian OPEN" here); a
    parallel tournament with another name stays."""
    known = {}
    for event in existing_events:
        if event.get("source") != SOURCE and isinstance(event.get("city"), str):
            key = (event.get("date_start"), _same_city(event["city"]))
            known.setdefault(key, []).append(_words(event.get("name")))
    events = []
    for raw in rows:
        if raw["country"] in EXCLUDED:
            continue
        words = _words(raw["name"])
        others = known.get((raw["date_start"], _same_city(raw["city"])), [])
        if any(words & other for other in others):
            continue
        events.append(event_to_tv_event(raw))
    return events


def fetch_calendar_html(timeout=20):
    request = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode("utf-8")
