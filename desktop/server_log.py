"""server.log of the local server: only errors, with time, at most 1 MB.

launch-gotv sends the server's output to ~/.local/share/gotv/server.log
(`>>`). Before, every request landed there (each KGS poll, each file):
76,000 lines in two weeks, 40 of them useful. Now:

- successful requests (HTTP below 400) are not written (`should_log`) - only
  how long KGS took for a game record (once per game, 13.12.2026),
- every line carries date and time (`write`),
- the file the output goes to is renamed to `.1` once it is bigger than
  MAX_BYTES and a new one begins (`rotate_if_big`), also while the server
  runs for days - so at most 2 MB. The path comes from /proc (Linux, like
  the script installation); output to a terminal or a pipe is never rotated.

What GoTV and KGS send each other has its own log (kgs_log.py).
"""

import os
import stat
import sys
import threading
import time

MAX_BYTES = 1024 * 1024
_lock = threading.Lock()


def should_log(code):
    """Only errors: HTTP answers from 400 on (an unknown code counts)."""
    try:
        return int(code) >= 400
    except (TypeError, ValueError):
        return True


def output_path(fd):
    """The regular file behind `fd`, or None (terminal, pipe, deleted file)."""
    try:
        if not stat.S_ISREG(os.fstat(fd).st_mode):
            return None
        path = os.readlink("/proc/self/fd/%d" % fd)
    except OSError:
        return None
    if not os.path.isabs(path) or path.endswith(" (deleted)"):
        return None
    return path


def rotate_if_big(stream, max_bytes=MAX_BYTES):
    """Rename the file behind `stream` to `.1` and continue in a new one."""
    try:
        fd = stream.fileno()
    except (AttributeError, OSError, ValueError):
        return False
    path = output_path(fd)
    if not path:
        return False
    try:
        if os.fstat(fd).st_size <= max_bytes:
            return False
        # launch-gotv sends stdout to the same file: move it along.
        also_stdout = fd == 2 and os.path.sameopenfile(1, 2)
        stream.flush()
        os.replace(path, path + ".1")
        new = os.open(path, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o644)
        os.dup2(new, fd)
        if also_stdout:
            sys.stdout.flush()
            os.dup2(new, 1)
        os.close(new)
    except OSError:
        return False
    return True


def write(line, stream=None, max_bytes=MAX_BYTES):
    """One line with date and time; a full disk must not stop the server."""
    stream = stream or sys.stderr
    with _lock:
        rotate_if_big(stream, max_bytes)
        try:
            stream.write("%s %s\n" % (time.strftime("%Y-%m-%d %H:%M:%S"), line))
            stream.flush()
        except (OSError, ValueError):
            pass
