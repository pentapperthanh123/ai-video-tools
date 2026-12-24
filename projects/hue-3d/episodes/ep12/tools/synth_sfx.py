"""EP12: tổng hợp tiếng động riêng (lễ chuông 1815, nhẹ nhàng)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import light_on, save, span_set  # noqa: E402


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
