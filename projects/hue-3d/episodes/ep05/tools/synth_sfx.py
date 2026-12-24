"""EP05: tổng hợp tiếng động riêng (cầu phao bồng bềnh, gỗ dầm cầu, tiếng sông)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import bump, concrete_thud, light_on, norm, save, shaped, span_set  # noqa: E402


def pontoon_splash():
    return norm(shaped(1.1, lambda f, t: (t / 0.12).clip(0, 1) * pow(2.718, -t / 0.35) * (bump(f, 360, 0.9) + 0.4 * bump(f, 1200, 0.8)), 1968, 0.5))


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("concrete_thud", concrete_thud())
    out("pontoon_splash", pontoon_splash())
    for i in range(3):
        out(f"span_set_{i + 1}", span_set(i))
        out(f"light_on_{i + 1}", light_on(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
