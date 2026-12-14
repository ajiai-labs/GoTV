"""kgs_log.py - a protocol of what GoTV and KGS send each other.

Wish of the user (28.11.2026), after KGS ended a session with "Unknown
channel 109735821" and nothing said which request it was: the local server
(goTV_local.py) writes every request to KGS and every answer from it as one
short line to ~/.local/share/gotv/kgs-protocol.log.

Only what tells what happened: the message type, the channel, a few plain
fields (game, list, user name of a profile/archive request, callback key).
Never a password; of chat lines, messages, notes and profile texts only the
length. The file stays on this computer; at 5 MB it moves to .1 (one old
file kept).
"""

import json
import os
import threading
import time

MAX_BYTES = 5 * 1024 * 1024
# From here on a request to KGS counts as slow (usual: 0.2 s).
SLOW_SECONDS = 1.0
# Plain fields worth keeping (no free text, no password).
KEEP = ("channelId", "gameId", "list", "name", "callbackKey", "friendType", "originalId")
# Free text: only its length.
TEXTS = ("text", "personalInfo", "personalName", "personalEmail", "description")
# What KGS says when it ends a session or refuses something: kept in full.
SAY_ALL = ("LOGOUT", "LOGIN_FAILED_BAD_PASSWORD", "LOGIN_FAILED_NO_SUCH_USER", "IDLE_WARNING")
# Who entered or left: with the name, but only in game channels (players and
# watchers of a game GoTV has open), not in rooms - shows who came along
# right before KGS ended a session (29.11.2026: "Unknown channel" as someone
# entered the user's own game).
NAMED = ("USER_ADDED", "USER_REMOVED")


def _fields(message):
    parts = []
    for key in KEEP:
        if key in message and isinstance(message[key], (int, str, bool)):
            parts.append("%s=%s" % (key, message[key]))
    for key in TEXTS:
        if isinstance(message.get(key), str):
            parts.append("%s=<%d Zeichen>" % (key, len(message[key])))
    return parts


def summarize_request(body):
    """One line for a request GoTV sends (a JSON object)."""
    try:
        message = json.loads(body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError, AttributeError):
        return "?? kein JSON (%d Bytes)" % len(body or b"")
    if not isinstance(message, dict):
        return "?? kein Objekt"
    return " ".join([str(message.get("type", "?"))] + _fields(message))


def summarize_response(body, game_channels=None):
    """The messages of an answer from KGS, one short entry each.

    `game_channels` (a set, updated here): the games joined so far - their
    USER_ADDED/USER_REMOVED carry the user's name.
    """
    try:
        data = json.loads(body.decode("utf-8")) if body else {}
    except (ValueError, UnicodeDecodeError):
        return ["?? keine JSON-Antwort (%d Bytes)" % len(body)]
    messages = data.get("messages") if isinstance(data, dict) else None
    if not isinstance(messages, list):
        return []
    entries = []
    for message in messages:
        if not isinstance(message, dict):
            continue
        kind = str(message.get("type", "?"))
        entry = kind
        if isinstance(message.get("channelId"), int):
            entry += "@%d" % message["channelId"]
        if kind in SAY_ALL and isinstance(message.get("text"), str):
            entry += " [%s]" % message["text"][:300]
        if kind == "GAME_JOIN":
            entry += _game_result(message)
        if kind in ("GAME_JOIN", "GAME_STATE"):
            entry += _game_state(message)
        if game_channels is not None:
            _track_games(message, kind, game_channels)
            user = message.get("user")
            if kind in NAMED and message.get("channelId") in game_channels and isinstance(user, dict):
                if isinstance(user.get("name"), str):
                    entry += " (%s)" % user["name"][:40]
        entries.append(entry)
    return entries


def _game_result(message):
    """Which result KGS sends with a game it opens (06.12.2026: a review of a
    finished archive game seemed to come without one - GoTV took it as still
    running). Results are no private data."""
    parts = []
    score = message.get("score")
    if isinstance(score, (int, float, str)) and not isinstance(score, bool):
        parts.append("score=%s" % score)
    summary = message.get("gameSummary")
    if isinstance(summary, dict):
        summary_score = summary.get("score")
        if isinstance(summary_score, (int, float, str)) and not isinstance(summary_score, bool):
            parts.append("summary.score=%s" % summary_score)
        else:
            parts.append("summary ohne score")
    return (" " + " ".join(parts)) if parts else ""


def _game_state(message):
    """Whether a game can go on (08.12.2026: after a broken connection the
    rejoined game took no move - was it adjourned?): KGS's flag, who may
    act, which clock runs. User names are no private data on KGS."""
    parts = []
    if message.get("adjourned") is True:
        parts.append("adjourned")
    actions = message.get("actions")
    if isinstance(actions, list):
        names = []
        for item in actions[:6]:
            if isinstance(item, dict):
                user = item.get("user") if isinstance(item.get("user"), dict) else {}
                name = user.get("name") if isinstance(user.get("name"), str) else "?"
                names.append("%s:%s" % (str(item.get("action", "?"))[:12], name[:20]))
        parts.append("actions=[%s]" % ",".join(names))
    clocks = message.get("clocks")
    if isinstance(clocks, dict):
        running = sorted(
            str(role)[:10]
            for role, clock in clocks.items()
            if isinstance(clock, dict) and clock.get("running") is True
        )
        parts.append("running=%s" % (",".join(running) or "-"))
    return (" " + " ".join(parts)) if parts else ""


def _track_games(message, kind, game_channels):
    channel = message.get("channelId")
    if not isinstance(channel, int):
        return
    if kind == "GAME_JOIN":
        if len(game_channels) > 500:  # a session never has that many open
            game_channels.clear()
        game_channels.add(channel)
    elif kind in ("CLOSE", "UNJOIN"):
        game_channels.discard(channel)


def _slow(seconds):
    return ", %.1f s" % seconds if seconds is not None and seconds >= SLOW_SECONDS else ""


class ProtocolLog:
    def __init__(self, path, max_bytes=MAX_BYTES):
        self.path = path
        self.max_bytes = max_bytes
        self.lock = threading.Lock()
        self.game_channels = set()

    def write(self, line):
        stamp = time.strftime("%Y-%m-%d %H:%M:%S")
        text = "%s %s\n" % (stamp, line)
        with self.lock:
            try:
                os.makedirs(os.path.dirname(self.path), exist_ok=True)
                if os.path.exists(self.path) and os.path.getsize(self.path) > self.max_bytes:
                    os.replace(self.path, self.path + ".1")
                with open(self.path, "a", encoding="utf-8") as handle:
                    handle.write(text)
            except OSError:
                pass  # a full disk must not break the connection

    def request(self, method, body, status, response_body, seconds=None):
        """A POST (GoTV -> KGS) or a GET (the answers KGS had waiting).

        A POST is written down once KGS has answered it: a slow one names how
        long that took (user, 14.12.2026: "GoTV scheint zu laggen" - the log
        could not show it). A GET waits by design, so it names nothing.
        """
        if method == "POST":
            self.write("-> %s  [HTTP %s%s]" % (summarize_request(body), status, _slow(seconds)))
        # KGS answers a request (POST) with the plain text "OK": nothing to
        # log. A GET (the waiting answers) must bring JSON - "OK" there is
        # still reported (Codex follow-up, 05.12.2026).
        if method == "POST" and (response_body or b"").strip() == b"OK":
            return
        with self.lock:
            entries = summarize_response(response_body, self.game_channels)
        # A failed GET always names its status (also with a body).
        if method == "GET" and status != 200:
            entries = ["HTTP %s" % status] + entries
        if entries:
            self.write("<- " + ", ".join(entries))

    def error(self, method, body, err, seconds=None):
        what = summarize_request(body) if method == "POST" else "Abruf"
        self.write("!! %s: Verbindung zu KGS fehlgeschlagen (%s%s)" % (what, err, _slow(seconds)))


def default_path():
    base = os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share")
    return os.path.join(base, "gotv", "kgs-protocol.log")
