"""The folder of imported games (13.12.2026, user: "einen zweiten Ordner für
importierte Partien"): SGF files the user brought into GoTV - chosen in the
training, taken over from Nachspielen, or copied into the folder by hand.
Next to the folder of fetched KGS records (sgf_store.py), never mixed.

Only ever this one folder: a name is one file name in it, nothing else (no
"/", no "..", no hidden files); files are never written over; a file is
deleted only on the user's "SGF-Kopie löschen".
"""

import os
import stat
import subprocess
import tempfile

from sgf_store import root_results

MAX_FILES = 5000
MAX_BYTES = 1024 * 1024
MAX_NAME = 120
# File systems count bytes (ext4: 255); UTF-8 names stay well below that.
MAX_NAME_BYTES = 200
# Names Windows does not allow for a file (the copies may be moved there).
WINDOWS_RESERVED = {"CON", "PRN", "AUX", "NUL"} | {"COM%d" % n for n in range(1, 10)} | {
    "LPT%d" % n for n in range(1, 10)
}


def default_folder():
    base = os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share")
    return os.path.join(base, "gotv", "importierte-partien")


def valid_name(name):
    """One SGF file name of the folder, as listed."""
    return (
        isinstance(name, str)
        and 0 < len(name) <= MAX_NAME
        and name.lower().endswith(".sgf")
        and not name.startswith((".", " "))
        and not any(char in name for char in "/\\:*?\"<>|")
        and all(ord(char) >= 32 for char in name)
    )


def clean_name(name):
    """The name a new file gets: the chosen file's name, made safe."""
    base = os.path.basename((name or "").replace("\\", "/"))
    base = "".join(" " if ord(c) < 32 or c in "/\\:*?\"<>|" else c for c in base).strip(" .")
    if base.lower().endswith(".sgf"):
        base = base[:-4].strip(" .")
    base = base[: MAX_NAME - 10]
    while len(base.encode("utf-8")) > MAX_NAME_BYTES - 10:
        base = base[:-1]
    base = base.strip(" .") or "Partie"
    if base.split(".")[0].upper() in WINDOWS_RESERVED:
        base = "_" + base
    return base + ".sgf"


def is_game_record(data):
    """One whole game tree (every bracket and value closed)."""
    return 0 < len(data) <= MAX_BYTES and root_results(data) is not None


class ImportStore:
    def __init__(self, folder, opener="xdg-open"):
        self.folder = folder
        self.opener = opener

    def _file(self, name):
        if not valid_name(name):
            return None
        path = os.path.join(self.folder, name)
        if os.path.islink(path) or not os.path.isfile(path):
            return None
        return path

    def _open(self, name):
        """The file itself, opened without following a link (checked on the
        open file, not on the name - Codex review, 13.12.2026); None if it
        is not a plain file of the folder."""
        if not valid_name(name):
            return None
        flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0)
        try:
            fd = os.open(os.path.join(self.folder, name), flags)
        except OSError:
            return None
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            os.close(fd)
            return None
        return os.fdopen(fd, "rb")

    def list(self):
        """[{name, size, modified}] of the SGF files, newest first."""
        try:
            entries = os.scandir(self.folder)
        except OSError:
            return []
        files = []
        with entries:
            for entry in entries:
                if not valid_name(entry.name) or not entry.is_file(follow_symlinks=False):
                    continue
                stat = entry.stat(follow_symlinks=False)
                if stat.st_size > MAX_BYTES:
                    continue
                files.append({"name": entry.name, "size": stat.st_size, "modified": int(stat.st_mtime)})
        files.sort(key=lambda item: (-item["modified"], item["name"]))
        return files[:MAX_FILES]

    def read(self, name):
        handle = self._open(name)
        if handle is None:
            return None
        try:
            with handle:
                data = handle.read(MAX_BYTES + 1)
        except OSError:
            return None
        return data if len(data) <= MAX_BYTES else None

    def add(self, name, data):
        """Stores a copy under a free name ("x.sgf", "x (2).sgf" …); the name
        it got, or None (no game record, full folder, read-only disk)."""
        if not is_game_record(data):
            return None
        wanted = clean_name(name)
        try:
            os.makedirs(self.folder, exist_ok=True)
            if len(os.listdir(self.folder)) >= MAX_FILES:
                return None
            handle, temp = tempfile.mkstemp(dir=self.folder, suffix=".tmp")
            try:
                with os.fdopen(handle, "wb") as fh:
                    fh.write(data)
                stem = wanted[:-4]
                for number in range(1, 1000):
                    target = wanted if number == 1 else "%s (%d).sgf" % (stem, number)
                    if self._publish(temp, os.path.join(self.folder, target)):
                        return target
                return None
            finally:
                os.unlink(temp)
        except OSError:
            return None

    @staticmethod
    def _publish(temp, target):
        """True if stored under this name; never over a file that is there."""
        try:
            os.link(temp, target)
            return True
        except FileExistsError:
            return False
        except OSError:
            try:
                fh = open(target, "xb")
            except FileExistsError:
                return False
            # Never a half file under the name: removed again on an error.
            try:
                with fh, open(temp, "rb") as source:
                    fh.write(source.read())
                return True
            except OSError:
                try:
                    os.unlink(target)
                except OSError:
                    pass
                raise

    def remove(self, name):
        path = self._file(name)
        if path is None:
            return False
        try:
            os.unlink(path)
            return True
        except OSError:
            return False

    def open_folder(self):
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
