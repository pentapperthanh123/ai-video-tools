"""EP10: tổng hợp tiếng động riêng của tập (bánh xe trên nóc đình, tầng tháp đặt xuống, đình sập, mộng gỗ khớp vào, máy chụp hình, gió nhẹ). Cách làm từng tiếng nằm ở scripts/foley.py."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
import numpy as np  # noqa: E402
from episode_sound import add, bump, save, shaped  # noqa: E402


def shutter() -> np.ndarray:
    """Màn trập máy ảnh: hai tiếng tách khô cách nhau chừng 70 ms."""
    buf = np.zeros((int(0.32 * 48000), 2))
    for k, (at, hz, g) in enumerate([(0.01, 2600, 1.0), (0.08, 1700, 0.8)]):
        add(buf, shaped(0.09, lambda f, t: bump(f, hz, 0.8) * np.exp(-t / 0.012), 61 + k), at, g)
    return buf


def joint() -> np.ndarray:
    """Mộng trượt vào lỗ rồi khớp: tiếng gỗ cọ ngắn, sau đó là tiếng cộc."""
    slide, knock = F.creak(0.3, 15), F.wood_set(1)
    buf = np.zeros((int(0.3 * 48000) + len(knock) + 10, 2))
    add(buf, slide, 0.0, 0.35)
    add(buf, knock, 0.24, 1.0)
    return buf


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("wheel_turn", F.wheel_turn())
    out("storm_gust", F.gust(2.2, 34))
    out("creak", F.creak())
    out("shutter", shutter())
    out("joint", joint())
    out("breeze", F.gust(1.8, 37), -6.0)
    out("wood_crash", F.wood_crash())
    out("frame_lift", F.creak(0.7, 12))
    out("frame_down", F.stone_step(2))
    for i in range(3):
        out(f"storey_{i + 1}", F.stone_step(i))
        out(f"wood_set_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
