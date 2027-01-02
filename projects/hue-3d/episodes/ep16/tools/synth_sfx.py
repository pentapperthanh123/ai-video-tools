"""EP16 (Khiêm Lăng): tiếng vật thật của tập, khớp động tác trong khiemLangStory.ts. Ghi vào episodes/ep16/sfx/."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import SR, add, bump, lowpass, norm, save, shaped  # noqa: E402


def pad(dur: float) -> np.ndarray:
    return np.zeros((int(dur * SR), 2))


def slab() -> np.ndarray:
    """Nắp mộ đá trượt 1,1 giây rồi dừng nặng."""
    y = pad(1.9)
    add(y, norm(shaped(1.15, lambda f, s: (bump(f, 190, 0.8) + 0.5 * bump(f, 620, 0.9)) * np.minimum(1, s / 0.12) * (0.75 + 0.25 * np.sin(2 * np.pi * 9 * s)), 1601, 0.4)), 0.0, 0.7)
    add(y, F.stone_step(1), 1.08, 1.0)
    return y


def hoe(seed: int) -> np.ndarray:
    """Một nhát cuốc vào đất lẫn đá."""
    y = pad(0.7)
    add(y, F.stone_step(seed % 3), 0.0, 0.9)
    add(y, norm(shaped(0.34, lambda f, s: (bump(f, 900, 0.9) + 0.6 * bump(f, 2100, 0.7)) * np.exp(-s / 0.08), 1610 + seed, 0.5)), 0.01, 0.55)
    return y


def chisel(seed: int) -> np.ndarray:
    """Vồ gỗ gõ đầu đục, đá tóe nhẹ."""
    y = pad(0.4)
    add(y, F.wood_set(seed % 3), 0.0, 0.8)
    add(y, lowpass(norm(shaped(0.16, lambda f, s: bump(f, 2500, 0.5) * np.exp(-s / 0.03), 1620 + seed, 0.4)), 5200), 0.0, 0.5)
    return y


def clash(seed: int) -> np.ndarray:
    """Chày gỗ quật vào cán giáo."""
    y = pad(0.6)
    add(y, F.wood_set(seed % 3), 0.0, 1.0)
    add(y, F.wood_set((seed + 1) % 3), 0.06, 0.6)
    return y


def main() -> None:
    sfx = EP / "sfx"
    save(sfx, "slab", slab())
    save(sfx, "walk", F.steps(6, 0.435, 1631))
    save(sfx, "run", F.steps(9, 0.2, 1632))
    save(sfx, "creak", F.creak(0.9, 1633))
    save(sfx, "gust", F.gust(1.6, 1634))
    save(sfx, "brick_1", F.stone_step(0))
    save(sfx, "brick_2", F.stone_step(2))
    for i in range(3):
        save(sfx, f"page_{i + 1}", F.page_turn(1640 + i))
        save(sfx, f"brush_{i + 1}", F.ink_brush(0.55, 1650 + i))
        save(sfx, f"hoe_{i + 1}", hoe(i))
        save(sfx, f"chisel_{i + 1}", chisel(i))
        save(sfx, f"clash_{i + 1}", clash(i))


if __name__ == "__main__":
    main()
