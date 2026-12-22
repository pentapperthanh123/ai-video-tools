"""Tiny helper: python scripts/_refactor_state.py <phase_key> <status> [note]"""
import json, sys
from datetime import datetime
from pathlib import Path
p = Path(__file__).resolve().parents[1] / "audit" / "core_refactor_state.json"
s = json.loads(p.read_text(encoding="utf-8"))
s["phases"][sys.argv[1]] = sys.argv[2]
s.setdefault("notes", {})
if len(sys.argv) > 3:
    s["notes"][sys.argv[1]] = sys.argv[3]
s["updated_at"] = datetime.now().isoformat(timespec="seconds")
p.write_text(json.dumps(s, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(sys.argv[1], "->", sys.argv[2])
