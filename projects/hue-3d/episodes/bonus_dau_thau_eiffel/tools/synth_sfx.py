"""Tập phụ: tổng hợp tiếng động riêng, toàn tiếng của vật trên hình: tập hồ sơ trượt trên bàn gỗ, bìa lật, tờ lịch rời, cuộn giấy,
điện thoại đặt xuống bàn, thanh lối đi trượt ra ngoài vòm, chổi sơn, búa tán đinh, đe rèn."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import SR, add, bump, concrete_thud, lowpass, norm, save, shaped, span_set, tt  # noqa: E402


def arch(u):
    return np.sin(np.pi * np.clip(u, 0, 1))


def knock(f0: float, decay: float, seed: int) -> np.ndarray:
    """Gỗ gõ vào gỗ: khô, trầm, không ngân."""
    t = tt(0.22)
    body = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * np.exp(-t / 0.01))) / SR) * np.exp(-t / decay) + 0.4 * np.sin(2 * np.pi * 2.31 * f0 * t) * np.exp(-t / (0.5 * decay))
    grit = np.random.default_rng(seed).standard_normal(len(t)) * np.exp(-t / 0.006)
    return lowpass(body + 0.35 * grit, 1900) * np.clip(t / 0.0015, 0, 1)


def dossier_slide(i: int) -> np.ndarray:
    """Tập hồ sơ trượt trên mặt bàn rồi dừng."""
    y = np.zeros((int(0.6 * SR), 2))
    add(y, norm(shaped(0.32, lambda f, t: np.clip(t / 0.05, 0, 1) * np.clip((0.32 - t) / 0.12, 0, 1) * (bump(f, 640 - 40 * i, 0.8) + 0.3 * bump(f, 1700, 0.6)), 1897 + i, 0.35)), 0, 0.5)
    add(y, knock(150 - 6 * i, 0.045, 40 + i), 0.27, 0.8)
    return y


def cover_turn() -> np.ndarray:
    """Tập hồ sơ xoay một vòng: gió nhẹ của bìa cứng."""
    dur = 0.6
    y = norm(shaped(dur, lambda f, t: arch(t / dur) ** 1.4 * bump(f, 420 + 420 * arch(t / dur), 0.7), 173, 0.6)) * 0.8
    add(y, knock(170, 0.03, 7), 0.44, 0.45)
    return y


def leaf_fall() -> np.ndarray:
    """Ba tờ lịch rời ra rồi bay xuống: tiếng giấy xé ngắn và giấy lật."""
    y = np.zeros((int(1.2 * SR), 2))
    for i in range(3):
        add(y, norm(shaped(0.16, lambda f, t: np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.045) * bump(f, 1500 - 120 * i, 0.7) * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * t)), 60 + i, 0.3)), 0.13 * i, 0.55, (-0.3, 0.3, -0.2)[i])
        add(y, norm(shaped(0.6, lambda f, t: arch(t / 0.6) * bump(f, 620, 0.8) * (0.6 + 0.4 * np.sin(2 * np.pi * 8 * t + i)), 70 + i, 0.5)), 0.12 + 0.13 * i, 0.3, (-0.5, 0.5, -0.3)[i])
    return y


def phone_set(i: int) -> np.ndarray:
    """Một chiếc điện thoại đặt xuống mặt gỗ."""
    y = np.zeros((int(0.24 * SR), 2))
    add(y, knock((210, 196, 224)[i], 0.026, 90 + i), 0.0, 0.8)
    add(y, knock((210, 196, 224)[i] * 1.12, 0.018, 95 + i), 0.035, 0.3)
    return y


def walkway_slide() -> np.ndarray:
    """Các thanh lối đi trượt ra ngoài vòm rồi hạ xuống giá đỡ, từ gần ra xa."""
    y, dur = np.zeros((int(1.6 * SR), 2)), 1.25
    add(y, norm(shaped(dur, lambda f, t: arch(t / dur) ** 0.7 * (bump(f, 300, 0.8) + 0.3 * bump(f, 900, 0.6)) * (0.72 + 0.28 * np.sin(2 * np.pi * 23 * t)), 1938, 0.4)), 0, 0.55)
    for k, at in enumerate((0.36, 0.55, 0.69, 0.81, 0.92, 1.02)):
        add(y, span_set(k % 3), at, 0.75 - 0.1 * k, 0.1 + 0.12 * k)
    return y


def brush_sweep() -> np.ndarray:
    """Chổi sơn quét ba đường dài trên thép."""
    y = np.zeros((int(1.35 * SR), 2))
    for i in range(3):
        add(y, norm(shaped(0.44, lambda f, t: arch(t / 0.44) ** 1.2 * (bump(f, 1150 - 130 * i, 0.7) + 0.4 * bump(f, 420, 0.7)), 1939 + i, 0.4)), 0.4 * i, 0.7, (-0.5, 0.1, 0.5)[i])
    return y


def rivet_hit(i: int) -> np.ndarray:
    """Búa tạ nện đinh tán trên dầm thép: chắc, trầm, vang rất ngắn."""
    t, y = tt(0.5), np.zeros((int(0.5 * SR), 2))
    k = (1.0, 0.95, 1.05)[i]
    ring = sum(a * np.sin(2 * np.pi * f * k * t + a) * np.exp(-t / d) for f, a, d in ((212, 1.0, 0.07), (348, 0.6, 0.06), (571, 0.4, 0.045), (934, 0.22, 0.03)))
    add(y, lowpass(ring, 2200) * np.clip(t / 0.001, 0, 1), 0, 0.6)
    add(y, span_set(i), 0, 0.8)
    return y


def anvil_hit(i: int) -> np.ndarray:
    """Búa rèn trên đe, sắt đỏ còn mềm: tiếng "keng" đã bọc bớt, ngân ngắn."""
    t, y = tt(0.7), np.zeros((int(0.7 * SR), 2))
    k = (1.0, 0.985, 1.01)[i]
    ring = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) for f, a, d in ((398, 0.8, 0.1), (742, 0.6, 0.12), (1130, 0.34, 0.09), (1690, 0.14, 0.05)))
    add(y, lowpass(ring, 2300) * np.clip(t / 0.001, 0, 1), 0, 0.5)
    add(y, knock(118, 0.05, 30 + i), 0, 0.9)
    return y


def fire_loop() -> np.ndarray:
    """Than trong lò rèn: phù trầm, vài tiếng nổ lách tách."""
    dur, rng = 1.9, np.random.default_rng(122)
    y = 0.5 * norm(shaped(dur, lambda f, t: bump(f, 190, 0.9) * (0.75 + 0.25 * np.sin(2 * np.pi * 1.3 * t)) * np.clip(t / 0.25, 0, 1) * np.clip((dur - t) / 0.35, 0, 1), 123, 0.5))
    for _ in range(14):
        add(y, norm(shaped(0.08, lambda f, t: np.exp(-t / 0.004) * bump(f, 1400, 0.8), int(rng.integers(1000)), 0.2)), 0.2 + 1.4 * rng.random(), 0.1 + 0.12 * rng.random(), 1.2 * rng.random() - 0.6)
    return y


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    for name, make in (("concrete_thud", concrete_thud), ("cover_turn", cover_turn), ("leaf_fall", leaf_fall), ("walkway_slide", walkway_slide), ("brush_sweep", brush_sweep), ("forge_fire", fire_loop)):
        out(name, make())
    for i in range(3):
        for name, make in (("dossier_slide", dossier_slide), ("phone_set", phone_set), ("rivet_hit", rivet_hit), ("anvil_hit", anvil_hit)):
            out(f"{name}_{i + 1}", make(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
