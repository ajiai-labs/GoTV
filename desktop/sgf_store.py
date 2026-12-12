"""Keeps fetched KGS game records on disk (12.12.2026).

A finished game never changes, so GoTV asks files.gokgs.com for it once; the
training over many own games works without fetching them again. Readable file
names, one folder - "Ordner öffnen" in GoTV shows it in the file manager.

Only records with a final result are kept: an unfinished game can go on.
"""

import os
import re
import subprocess
import tempfile

# Then new games are no longer kept. Nothing in the folder is ever deleted: the
# user can open it and keep own files there (Codex review, 12.12.2026).
MAX_FILES = 5000
FINAL_RESULT_RE = re.compile(rb"\s*(?:[BW]\+.*|0|draw|jigo)\s*", re.DOTALL | re.IGNORECASE)


def root_results(data):
    """Every value of RE in the game's first node. Read property by property: a
    comment can contain "RE[B+3" as text. None for anything but one whole
    game tree, "( … )" with every bracket and value closed."""
    at, size, name, nodes, results, depth = 0, len(data), b"", 0, [], 0
    new_name = True
    while at < size:
        char = data[at : at + 1]
        if depth == 0 and not char.isspace() and (char != b"(" or nodes):
            return None  # text outside the game
        if char == b";":
            nodes += 1
            new_name = True
        elif char in (b"(", b")"):
            depth += 1 if char == b"(" else -1
            new_name = True
        elif char == b"[":
            start = at + 1
            at = start
            while at < size and data[at : at + 1] != b"]":
                at += 2 if data[at : at + 1] == b"\\" else 1
            if at >= size:
                return None
            if nodes == 1 and name == b"RE":
                results.append(data[start:at])
            new_name = True
        elif char.isalpha() and char.isascii():
            name = char if new_name else name + char
            new_name = False
        else:
            new_name = True
        at += 1
    return results if depth == 0 else None


def is_finished(data):
    """Whole record, exactly one result, a final one."""
    results = root_results(data)
    return bool(results) and len(results) == 1 and FINAL_RESULT_RE.fullmatch(results[0]) is not None


def default_folder():
    base = os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share")
    return os.path.join(base, "gotv", "partien")


class SgfStore:
    def __init__(self, folder, opener="xdg-open"):
        self.folder = folder
        self.opener = opener

    def path(self, year, month, day, name):
        """2026-12-09 littlet-andy1975.sgf; the parts come from SGF_PATH_RE
        (digits, letters and "-" only)."""
        return os.path.join(self.folder, "%s-%02d-%02d %s.sgf" % (year, int(month), int(day), name))

    def read(self, parts):
        try:
            with open(self.path(*parts), "rb") as fh:
                data = fh.read()
        except OSError:
            return None
        # Cut off or changed by hand: asked for again, the file stays as it is.
        return data if is_finished(data) else None

    def keep(self, parts, data):
        """Stores a finished game; a full or read-only disk is no error."""
        if not is_finished(data):
            return False
        try:
            os.makedirs(self.folder, exist_ok=True)
            if len(os.listdir(self.folder)) >= MAX_FILES:
                return False
            # Whole or not at all: a file cut off half way would stay for good.
            handle, temp = tempfile.mkstemp(dir=self.folder, suffix=".tmp")
            try:
                with os.fdopen(handle, "wb") as fh:
                    fh.write(data)
                self._publish(temp, self.path(*parts))
            finally:
                os.unlink(temp)
            return True
        except OSError:
            return False

    @staticmethod
    def _publish(temp, target):
        """Under its name, but never over a file that is there meanwhile - the
        user may keep an own one under that name (Codex review)."""
        try:
            os.link(temp, target)
        except FileExistsError:
            pass
        except OSError:
            # A file system without hard links: only as a new file.
            with open(temp, "rb") as source, open(target, "xb") as fh:
                fh.write(source.read())

    def open_folder(self):
        """Shows the folder in the file manager. Only ever this one folder."""
        try:
            os.makedirs(self.folder, exist_ok=True)
            subprocess.Popen(
                [self.opener, self.folder],
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                start_new_session=True,
            )
            return True
        except OSError:
            return False
