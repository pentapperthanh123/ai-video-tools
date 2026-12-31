"""EP14 (Lễ Ban Sóc tại Ngọ Môn): tổng hợp SFX 3D theo từng hành động trong shots.ts (không dùng foley giấy 2D)."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import SR, add, bump, lowpass, norm, save, shaped, tt  # noqa: E402


def drum_roll() -> np.ndarray:
    """Trống cái trên Lầu Ngũ Phụng đổ hồi uy nghi."""
    y = np.zeros((int(2.1 * SR), 2))
    t = tt(0.28)
    hit = norm(np.sin(2 * np.pi * np.cumsum(98 + 42 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.09))
    for i, at in enumerate((0.0, 0.34, 0.62, 0.85, 1.04, 1.20, 1.34, 1.46, 1.62)):
        add(y, hit, at, 0.55 + 0.05 * i, 0.15 if i % 2 else -0.15)
    return lowpass(y, 1800)


def bronze_bell() -> np.ndarray:
    """Chuông đồng trên lầu ngân êm khi dâng/ban lịch."""
    t = tt(2.4)
    modes = ((294, 1.0, 1.3), (588, 0.55, 0.9), (892, 0.32, 0.6), (1186, 0.18, 0.4))
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in modes)
    y = y * np.minimum(1.0, t / 0.008)
    return lowpass(norm(y), 4800)


def wood_chest() -> np.ndarray:
    """Nắp hòm lịch gỗ sơn son mở ra: kẽo nhẹ rồi đặt lịch gọn."""
    y = np.zeros((int(1.0 * SR), 2))
    add(y, F.creak(0.48, 1401), 0.0, 0.55)
    add(y, F.wood_set(0), 0.38, 0.72)
    return lowpass(y, 3600)


def brush_stroke() -> np.ndarray:
    """Cọ lông chấm mực kéo nhẹ trên trang lịch vàng Khâm Thiên Giám."""
    dur = 0.85
    return lowpass(
        0.5 * norm(shaped(dur, lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) * bump(f, 1400, 0.9), 1402, 0.4)),
        3400,
    )


def phone_chime() -> np.ndarray:
    """Tiếng bật sáng màn hình lịch điện thoại hiện đại."""
    t = tt(0.45)
    b = np.sin(2 * np.pi * 880 * t) * np.exp(-t / 0.08) + 0.7 * np.sin(2 * np.pi * 1320 * np.maximum(0, t - 0.06)) * np.exp(-np.maximum(0, t - 0.06) / 0.12) * (t >= 0.06)
    return lowpass(norm(b), 5200)


def royal_march(n: int = 8) -> np.ndarray:
    """Nhịp bước đều kiệu vua / quan qua sân đá Ngọ Môn."""
    return lowpass(F.steps(n, 0.30, 1403), 2400)


def crowd_rush(n: int = 12) -> np.ndarray:
    """Tiếng chân đông người ùa vào quảng trường hoặc lính đi lộn xộn."""
    return lowpass(F.steps(n, 0.17, 1404), 2800)


def books_fly(n: int = 9, seed: int = 1420) -> np.ndarray:
    """Nhiều cuốn lịch bay lên hoặc rơi vào tay người: loạt tiếng giấy phần phật chồng nhau."""
    y = np.zeros((int((0.085 * n + 0.9) * SR), 2))
    for i in range(n):
        add(y, F.page_turn(seed + i), 0.085 * i, 0.5 + 0.06 * (i % 3), 0.5 * (-1) ** i)
    return lowpass(norm(y), 4200)


def spears_cross() -> np.ndarray:
    """Hai cán giáo gỗ chạm chéo vào nhau: hai tiếng cốc gọn."""
    y = np.zeros((int(0.6 * SR), 2))
    add(y, F.wood_set(1), 0.0, 0.9, -0.2)
    add(y, F.wood_set(2), 0.07, 0.8, 0.2)
    return lowpass(y, 4200)


def elephant_steps(n: int = 5, gap: float = 0.36) -> np.ndarray:
    """Chân voi nện xuống sân đá, trầm và nặng."""
    y = np.zeros((int((n * gap + 0.7) * SR), 2))
    for i in range(n):
        add(y, F.stone_step(i), i * gap, 0.8, 0.25 * (-1) ** i)
    return lowpass(y, 900)


def spill() -> np.ndarray:
    """Va vào nhau, mũ văng, lịch rơi lộp bộp xuống sân."""
    y = np.zeros((int(1.7 * SR), 2))
    add(y, F.wood_crash(), 0.0, 0.5)
    for i in range(6):
        add(y, F.wood_set(i % 3), 0.42 + 0.11 * i, 0.55, 0.4 * (-1) ** i)
        add(y, F.page_turn(1450 + i), 0.12 + 0.12 * i, 0.4, 0.4 * (-1) ** i)
    return lowpass(norm(y), 3400)


def tally() -> np.ndarray:
    """Mười một nét bút đỏ vạch liên tiếp lên tờ sớ."""
    y = np.zeros((int(1.3 * SR), 2))
    for i in range(11):
        add(y, F.ink_brush(0.13, 1470 + i), 0.075 * i, 0.7, 0.05 * (i - 5))
    return lowpass(y, 3600)


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("page_flip", F.page_turn(1400))
    out("drum_roll", drum_roll())
    out("bronze_bell", bronze_bell())
    out("wood_chest", wood_chest())
    out("brush_stroke", brush_stroke())
    out("phone_chime", phone_chime())
    out("royal_march", royal_march())
    out("crowd_rush", crowd_rush())
    out("books_fly", books_fly())
    out("spears_cross", spears_cross())
    out("elephant_steps", elephant_steps())
    out("spill", spill())
    out("tally", tally())
    for i in range(5):
        out(f"lane_lit_{i + 1}", F.stone_step(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

