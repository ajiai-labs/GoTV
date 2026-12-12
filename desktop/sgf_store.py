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
FINAL_RESULT_RE = re.compile(rb"\s*(?:[BWbw]\+.*|0|[Dd]raw|[Jj]igo)\s*", re.DOTALL)


def root_result(data):
    """The value of RE in the game's first node, or None. Read property by
    property: a comment can contain "RE[B+3" as text."""
    at, size, name, nodes = 0, len(data), b"", 0
    while at < size:
        char = data[at : at + 1]
        if char == b";":
            nodes += 1
            if nodes > 1:
                return None
            name = b""
        elif char == b"[":
            start = at + 1
            at = start
            while at < size and data[at : at + 1] != b"]":
                at += 2 if data[at : at + 1] == b"\\" else 1
            if nodes == 1 and name == b"RE":
                return data[start:at]
        elif char.isalpha():
            # A new name after a value ("]RE[")
            name = (b"" if data[at - 1 : at] in (b"]", b"\n", b"\r", b" ", b"\t") else name) + char
        at += 1
    return None


def is_finished(data):
    result = root_result(data)
    return result is not None and FINAL_RESULT_RE.fullmatch(result) is not None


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
                return fh.read()
        except OSError:
            return None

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
                os.replace(temp, self.path(*parts))
            except OSError:
                os.unlink(temp)
                raise
            return True
        except OSError:
            return False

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
