"""Spend ledger for paid providers (TTS, AI SFX, image APIs). Stub policy, real bookkeeping.

reserve() BEFORE the paid call, commit()/cancel() after. The idempotency key identifies one side effect: a repeat
with the same key is not charged again and gets the stored result. Unit prices are supplied by the caller —
no price list lives in core. An interrupted call stays "reserved" (it may have been billed) and still counts.
"""

from __future__ import annotations

import datetime as dt
from pathlib import Path
from typing import Any

from core.io.atomic_store import read_json, update_json


class BudgetExceeded(RuntimeError):
    pass


class BudgetLedger:
    def __init__(self, path: Path, limit_usd: float | None = None):
        self.path = Path(path)
        self.limit_usd = limit_usd

    def entries(self) -> dict:
        return (read_json(self.path) or {"entries": {}})["entries"]

    def spent_usd(self) -> float:
        return round(sum(e["usd"] for e in self.entries().values() if e["status"] != "cancelled"), 6)

    def reserve(self, key: str, provider: str, usd: float, units: dict | None = None) -> dict:
        """New reservation, or the existing entry when `key` was already reserved/committed."""
        out: dict = {}

        def fn(state: dict) -> None:
            old = state["entries"].get(key)
            if old and old["status"] != "cancelled":
                out.update(old, repeat=True)
                return
            total = sum(e["usd"] for e in state["entries"].values() if e["status"] != "cancelled")
            if self.limit_usd is not None and total + usd > self.limit_usd + 1e-9:
                raise BudgetExceeded(f"{provider}: {total:.4f} + {usd:.4f} USD vượt hạn mức {self.limit_usd:.4f} USD")
            e = {"provider": provider, "usd": usd, "units": units or {}, "status": "reserved", "at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")}
            state["entries"][key] = e
            out.update(e, repeat=False)

        update_json(self.path, fn, default={"entries": {}})
        return out

    def commit(self, key: str, usd: float | None = None, result: Any = None) -> None:
        self._set(key, {"status": "committed", "result": result, **({} if usd is None else {"usd": usd})})

    def cancel(self, key: str) -> None:
        self._set(key, {"status": "cancelled"})

    def _set(self, key: str, patch: dict) -> None:
        def fn(state: dict) -> None:
            if key not in state["entries"]:
                raise KeyError(f"budget_ledger: chưa reserve khóa {key}")
            state["entries"][key].update(patch)

        update_json(self.path, fn, default={"entries": {}})
