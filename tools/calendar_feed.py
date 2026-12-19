#!/usr/bin/env python3
"""All tournaments of public/tv/events.json as a calendar to subscribe to.

Nutzer 19.12.2026: Google Calendar (or any calendar app) subscribes once to
public/tv/turniere.ics on GitHub and then shows new and changed tournaments by
itself. The daily import writes the file after events.json (no server: the
file is served by raw.githubusercontent.com like events.json).

One event becomes exactly the lines the app writes for its .ics download
(app/src/lib/model/calendarExport.ts) - both are tested against
app/src/lib/model/__fixtures__/calendar-cases.json.

    python3 tools/calendar_feed.py [--events public/tv/events.json] [--out public/tv/turniere.ics]
"""

import argparse
import json
import re
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EVENTS = ROOT / "public" / "tv" / "events.json"
OUT = ROOT / "public" / "tv" / "turniere.ics"

UID_DOMAIN = "ajiai-labs.github.io"
CALENDAR_NAME = "GoTV – Go-Turniere"
# one calendar per country beside the one of all (Nutzer 19.12.2026)
COUNTRY_FOLDER = "kalender"
ONLINE_FILE = "online.ics"
ONLINE_NAME = "GoTV – Online-Turniere und Übertragungen"
EMPTY_COMPONENT = [
    "BEGIN:VTIMEZONE",
    "TZID:UTC",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:+0000",
    "TZOFFSETTO:+0000",
    "END:STANDARD",
    "END:VTIMEZONE",
]
# as the app's live window (getLiveWindow in app/src/lib/model/tv.ts)
DEFAULT_MINUTES = 240
MAX_MINUTES = 48 * 60
# finished tournaments stay this long (replays, results)
KEEP_DAYS = 30
DATE_RE = re.compile(r"^(\d{4})-(\d{2})-(\d{2})")


def _text(value):
    """A string field as text; anything else (a number, a list) as nothing - a
    broken entry must not stop every feed (Codex review 19.12.2026)."""
    return value if isinstance(value, str) else ""


def _code(event):
    code = _text(event.get("country")).strip()
    return code if re.fullmatch(r"[A-Z]{2}", code) else ""


def _day(text):
    match = DATE_RE.match(text if isinstance(text, str) else "")
    if not match:
        return None
    try:
        return date(int(match[1]), int(match[2]), int(match[3]))
    except ValueError:
        return None


def _instant(text):
    if not isinstance(text, str):
        return None  # a start that is no text: the whole day (DeepSeek review)
    try:
        value = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        return None
    return value if value.tzinfo else None


def usable(event):
    """What the app shows (validateTvEvent in app/src/lib/model/tv.ts): an
    object; a length, if given, a number of minutes above 0 and at most 48
    hours; a channel, if given, YouTube or Twitch with an id. Anything else is
    left out - it must neither stop every feed nor give an end before the
    start (DeepSeek review 19.12.2026)."""
    if not isinstance(event, dict):
        return False
    minutes = event.get("duration_minutes")
    if minutes is not None and (
        isinstance(minutes, bool)
        or not isinstance(minutes, (int, float))
        or not 0 < minutes <= MAX_MINUTES
    ):
        return False
    channel = event.get("channel")
    if channel is not None and not (
        isinstance(channel, dict)
        and channel.get("platform") in ("youtube", "twitch")
        and isinstance(channel.get("id"), str)
        and channel["id"]
    ):
        return False
    return True


def _utc(value):
    return value.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")


def timing(event):
    """(all_day, start, end) as calendar text, end exclusive; None without a date."""
    first = _day(event.get("date_start"))
    if not first:
        return None
    # an end before the start is the one day (Codex review 19.12.2026)
    last = max(_day(event.get("date_end")) or first, first)
    start = _instant(event.get("start"))
    if start and last == first:
        minutes = min(event.get("duration_minutes") or DEFAULT_MINUTES, MAX_MINUTES)
        return False, _utc(start), _utc(start + timedelta(minutes=minutes))
    return True, first.strftime("%Y%m%d"), (last + timedelta(days=1)).strftime("%Y%m%d")


# events.json is edited by pull requests and filled by imports: a line break
# or control character must never start a calendar line of its own.
# C0 except tab, DEL, C1 and the Unicode line and paragraph separators
CONTROL_RE = re.compile(r"[\x00-\x08\x0a-\x1f\x7f-\x9f\u2028\u2029]")
BREAK_RE = re.compile(r"\r\n|\r|\n")
# only the characters of an address (RFC 3986), matched to the very end (fullmatch)
SAFE_URL_RE = re.compile(r"https://[A-Za-z0-9\-._~:/?#\[\]@!$&'()*+,;=%]+")


def _escape(text):
    text = (
        text.replace("\\", "\\\\")
        .replace(";", "\\;")
        .replace(",", "\\,")
    )
    return CONTROL_RE.sub("", BREAK_RE.sub("\\\\n", text))


def _plain(text):
    return CONTROL_RE.sub("", text or "")


def _fold(line):
    """Lines of at most 75 bytes (RFC 5545), never inside a character."""
    parts, current, size = [], "", 0
    for char in line:
        width = len(char.encode("utf-8"))
        if size + width > 75:
            parts.append(current)
            current, size = " ", 1
        current += char
        size += width
    parts.append(current)
    return parts


def location(event):
    """Where it is for the calendar app (Google shows the way there): place,
    city, country code; none for a tournament online."""
    if event.get("online"):
        return None
    parts = [_text(event.get("place")), _text(event.get("city")), _code(event)]
    return ", ".join(part for part in parts if part) or None


def _details(event):
    return "\n\n".join(
        text for text in (_text(event.get("notes")), _text(event.get("stream_url"))) if text
    )


def event_lines(event, stamp):
    when = timing(event)
    if not when:
        return None
    all_day, start, end = when
    kind = ";VALUE=DATE" if all_day else ""
    lines = [
        "BEGIN:VEVENT",
        f"UID:{_plain(_text(event.get('id')))}@{UID_DOMAIN}",
        f"DTSTAMP:{_utc(stamp)}",
        f"DTSTART{kind}:{start}",
        f"DTEND{kind}:{end}",
        f"SUMMARY:{_escape(_text(event.get('name')))}",
    ]
    where = location(event)
    if where:
        lines.append(f"LOCATION:{_escape(where)}")
    details = _details(event)
    if details:
        lines.append(f"DESCRIPTION:{_escape(details)}")
    if SAFE_URL_RE.fullmatch(_text(event.get("stream_url"))):
        lines.append(f"URL:{event['stream_url']}")
    lines.append("END:VEVENT")
    return [part for line in lines for part in _fold(line)]


def _rank(event):
    source = event.get("source")
    return 0 if not source else 1 if source == "speedgo" else 2


def _broadcast_key(event):
    start = _instant(event.get("start"))
    if not start:
        return None
    channel = event.get("channel")
    where = (
        f"{channel['platform']}/{channel['id'].lower()}"
        if channel
        else (event.get("stream_url") or "").lower()
    )
    return f"{start.timestamp()}@{where}"


def feed_events(events, stamp):
    """Recent and coming events, a broadcast imported twice only once (like
    dropImportedDuplicates in the app)."""
    best = {}
    for event in events:
        key = _broadcast_key(event)
        if key:
            best[key] = min(best.get(key, 99), _rank(event))
    oldest = stamp.date() - timedelta(days=KEEP_DAYS)
    kept = []
    for event in events:
        key = _broadcast_key(event)
        if key and event.get("source") and _rank(event) > best[key]:
            continue
        last = _day(event.get("date_end")) or _day(event.get("date_start"))
        if not last or last < oldest:
            continue
        kept.append(event)
    return kept


def feed(events, stamp, name=CALENDAR_NAME):
    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//GoTV//Go-Turniere//DE",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        f"X-WR-CALNAME:{_escape(name)}",
        "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
        "X-PUBLISHED-TTL:PT12H",
    ]
    for event in events:
        lines.extend(event_lines(event, stamp) or [])
    if not any(line == "BEGIN:VEVENT" for line in lines):
        # RFC 5545 3.6: a calendar has at least one component - a country
        # without tournaments now keeps a readable, empty calendar
        lines.extend(EMPTY_COMPONENT)
    lines.append("END:VCALENDAR")
    return "".join(line + "\r\n" for line in lines)


def write(source, target, stamp):
    """Writes all tournaments to target and one calendar per country (plus
    one for those without, online and broadcasts) to kalender/ beside it.
    An unreadable events.json leaves every file as it was."""
    try:
        data = json.loads(Path(source).read_text(encoding="utf-8"))
        events = data["events"]
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise ValueError(f"events.json not readable: {error}") from error
    if not isinstance(events, list):
        raise ValueError("events.json not readable: no list of events")
    events = [event for event in events if usable(event)]
    kept = [event for event in feed_events(events, stamp) if timing(event)]
    _write_if_changed(Path(target), feed(kept, stamp))
    folder = Path(target).parent / COUNTRY_FOLDER
    folder.mkdir(exist_ok=True)
    by_file = {path.name: [] for path in folder.glob("*.ics")}
    # every country the app can offer (also archived ones) has its file
    for event in events:
        if isinstance(event, dict) and _code(event):
            by_file.setdefault(f"{_code(event).lower()}.ics", [])
    for event in kept:
        code = _code(event).lower()
        name = f"{code}.ics" if code else ONLINE_FILE
        by_file.setdefault(name, []).append(event)
    by_file.setdefault(ONLINE_FILE, [])
    for name, items in by_file.items():
        title = ONLINE_NAME if name == ONLINE_FILE else f"{CALENDAR_NAME} {name[:-4].upper()}"
        # a country without tournaments now keeps an empty calendar
        _write_if_changed(folder / name, feed(items, stamp, title))
    return len(kept)


def _write_if_changed(target, text):
    """Only the time stamp new: the file stays, the daily import commits nothing."""
    try:
        old = target.read_bytes().decode("utf-8", "replace")
    except OSError:
        old = None
    if old is not None and _without_stamp(old) == _without_stamp(text):
        return
    temp = target.with_suffix(".ics.tmp")
    temp.write_bytes(text.encode("utf-8"))
    temp.replace(target)


def _without_stamp(text):
    return re.sub(r"^DTSTAMP:[^\r\n]*\r?\n", "", text, flags=re.MULTILINE)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--events", default=str(EVENTS))
    parser.add_argument("--out", default=str(OUT))
    args = parser.parse_args(argv)
    try:
        count = write(args.events, args.out, datetime.now(timezone.utc))
    except ValueError as error:
        print(error, file=sys.stderr)
        return 1
    print(f"{count} events written to {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
