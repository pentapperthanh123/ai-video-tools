"""Crash-safe JSON state on the local disk: atomic writes, an inter-process lock, and job leases.

- write_json(): temp file in the same folder + fsync + os.replace → readers see the old or the new file, never half.
- locked(): OS file lock (msvcrt/fcntl) on "<file>.lock"; the OS drops it when the process dies, so no stale lock.
- update_json(): read → modify → write under that lock (no lost updates).
- LeaseStore: claim / heartbeat / complete / release on top of update_json; an expired lease can be claimed again.

Limits: one machine, local disk (OS locks are unreliable on network shares), whole-file rewrites. When several
machines or thousands of jobs are needed, move LeaseStore to SQLite in WAL mode behind the same methods
(core/EXTENDING.md, "Lộ trình DB").
"""

from __future__ import annotations

import json
import os
import tempfile
import time
import uuid
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Callable, Iterator

_WINDOWS = os.name == "nt"
if _WINDOWS:
    import msvcrt
else:
    import fcntl


class LockTimeout(TimeoutError):
    pass


def _retry_sharing_violation(fn: Callable[[], Any], timeout: float = 5.0) -> Any:
    """Windows raises PermissionError while another process has the file open for a moment: retry briefly."""
    deadline = time.monotonic() + timeout
    while True:
        try:
            return fn()
        except PermissionError:
            if not _WINDOWS or time.monotonic() > deadline:
                raise
            time.sleep(0.01)


def write_text(path: Path, text: str) -> None:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
            f.flush()
            os.fsync(f.fileno())
        _retry_sharing_violation(lambda: os.replace(tmp, path))
    except BaseException:
        Path(tmp).unlink(missing_ok=True)
        raise


def write_json(path: Path, data: Any) -> None:
    # serialise first: a non-JSON value must not leave a temp file or touch the target
    write_text(path, json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def read_json(path: Path, default: Any = None) -> Any:
    path = Path(path)
    try:
        return json.loads(_retry_sharing_violation(lambda: path.read_text(encoding="utf-8")))
    except FileNotFoundError:
        return default


@contextmanager
def locked(path: Path, timeout: float = 15.0) -> Iterator[None]:
    """Exclusive inter-process (and inter-thread) lock guarding `path`. Not re-entrant."""
    lock = Path(path).with_name(Path(path).name + ".lock")
    lock.parent.mkdir(parents=True, exist_ok=True)
    deadline = time.monotonic() + timeout
    f = open(lock, "a+b")  # noqa: SIM115 — closed in finally, must outlive the yield
    try:
        while True:
            try:
                if _WINDOWS:
                    f.seek(0)
                    msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
                else:
                    fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError as exc:
                if time.monotonic() > deadline:
                    raise LockTimeout(f"không lấy được khóa {lock.name} sau {timeout:.0f}s") from exc
                time.sleep(0.01)
        try:
            yield
        finally:
            if _WINDOWS:
                f.seek(0)
                msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(f, fcntl.LOCK_UN)
    finally:
        f.close()


def update_json(path: Path, fn: Callable[[Any], Any], default: Any = None, timeout: float = 15.0) -> Any:
    """fn(current) → new value (or mutate in place and return None). Returns what was written."""
    with locked(path, timeout):
        cur = read_json(path, default)
        new = fn(cur)
        value = cur if new is None else new
        write_json(path, value)
        return value


class LeaseStore:
    """Work items with leases: {"items": {id: {status, worker, token, leaseUntil, attempts, payload, result}}}."""

    def __init__(self, path: Path, now: Callable[[], float] = time.time):
        self.path = Path(path)
        self._now = now

    def add(self, item_id: str, payload: Any = None) -> bool:
        """Queue an item once; False when the id already exists."""
        added = False

        def fn(state: dict) -> None:
            nonlocal added
            if item_id not in state["items"]:
                state["items"][item_id] = {"status": "queued", "attempts": 0, "payload": payload}
                added = True

        self._update(fn)
        return added

    def claim(self, worker: str, ttl_s: float = 60.0) -> dict | None:
        """First queued item, or one whose lease expired. The returned token proves ownership."""
        got: dict | None = None

        def fn(state: dict) -> None:
            nonlocal got
            for item_id, it in state["items"].items():
                if it["status"] == "queued" or (it["status"] == "running" and it["leaseUntil"] <= self._now()):
                    it.update(status="running", worker=worker, token=uuid.uuid4().hex, leaseUntil=self._now() + ttl_s, attempts=it["attempts"] + 1)
                    got = {"id": item_id, **it}
                    return

        self._update(fn)
        return got

    def heartbeat(self, item_id: str, token: str, ttl_s: float = 60.0) -> bool:
        return self._owned(item_id, token, {"leaseUntil": self._now() + ttl_s} if ttl_s else {})

    def complete(self, item_id: str, token: str, result: Any = None, ok: bool = True) -> bool:
        return self._owned(item_id, token, {"status": "done" if ok else "failed", "result": result})

    def release(self, item_id: str, token: str) -> bool:
        return self._owned(item_id, token, {"status": "queued"})

    def items(self) -> dict:
        return (read_json(self.path) or {"items": {}})["items"]

    def _owned(self, item_id: str, token: str, patch: dict) -> bool:
        """Apply patch only if `token` still owns the running item (a worker that lost its lease changes nothing)."""
        ok = False

        def fn(state: dict) -> None:
            nonlocal ok
            it = state["items"].get(item_id)
            if it and it["status"] == "running" and it.get("token") == token:
                it.update(patch)
                ok = True

        self._update(fn)
        return ok

    def _update(self, fn: Callable[[dict], None]) -> None:
        update_json(self.path, fn, default={"items": {}})
