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

MAX_FILES = 2000
FINAL_RESULT_RE = re.compile(rb"RE\[\s*(?:[BWbw]\+[^\]]*|0|[Dd]raw|[Jj]igo)\s*\]")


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
        if not FINAL_RESULT_RE.search(data):
            return False
        try:
            os.makedirs(self.folder, exist_ok=True)
            # Whole or not at all: a file cut off half way would stay for good.
            handle, temp = tempfile.mkstemp(dir=self.folder, suffix=".tmp")
            try:
                with os.fdopen(handle, "wb") as fh:
                    fh.write(data)
                os.replace(temp, self.path(*parts))
            except OSError:
                os.unlink(temp)
                raise
            self._prune()
            return True
        except OSError:
            return False

    def _prune(self):
        files = [entry for entry in os.scandir(self.folder) if entry.name.endswith(".sgf")]
        files.sort(key=lambda entry: entry.stat().st_mtime)
        for entry in files[: max(0, len(files) - MAX_FILES)]:
            os.unlink(entry.path)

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
