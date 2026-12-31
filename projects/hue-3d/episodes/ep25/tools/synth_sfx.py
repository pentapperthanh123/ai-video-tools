"""EP25 (Kinh thành Huế): tổng hợp tiếng động riêng của tập (ổ khóa sắt mở, đầm đất 1805, thước đo 21m, nước lũ 1953, mái chèo Ngự Hà, kiệu vua, xe qua cửa Kẻ Trài)."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import SR, add, bump, concrete_thud, lowpass, norm, save, shaped, span_set, tt  # noqa: E402


def lock_open() -> np.ndarray:
    """Ổ khóa sắt bật tung & tường đá trượt xuống."""
    y = np.zeros((int(1.2 * SR), 2))
    add(y, span_set(0), 0.0, 0.85, -0.2)
    add(y, span_set(2), 0.08, 0.7, 0.25)
    add(y, concrete_thud(), 0.24, 0.85)
    return lowpass(y, 4400)


def earth_ram() -> np.ndarray:
    """Tiếng đầm đất & cuốc xẻng công trường 1805."""
    y = np.zeros((int(2.2 * SR), 2))
    for k in range(5):
        add(y, concrete_thud(), k * 0.42, 0.65 - 0.06 * k, (-1) ** k * 0.35)
        add(y, F.stone_step(k), k * 0.42 + 0.16, 0.5)
    return lowpass(y, 3200)


def tape() -> np.ndarray:
    """Thước dây kéo đo 10 km / 21 m."""
    y = 0.4 * norm(shaped(0.9, lambda f, t: np.sin(np.pi * np.clip(t / 0.9, 0, 1)) * bump(f, 920, 0.7), 1401, 0.4))
    for k in range(18):
        add(y, F.wood_set(k)[: int(0.06 * SR)], 0.74 * (k / 18) ** 0.8, 0.28)
    return lowpass(y, 3200)


def flood_collapse() -> np.ndarray:
    """Nước lũ dâng & mái vòm Cửa Sập 1953 đổ xuống."""
    y = np.zeros((int(2.4 * SR), 2))
    add(y, F.splash(1402, 1.4), 0.0, 0.85)
    add(y, concrete_thud(), 0.35, 1.05)
    add(y, F.wood_crash()[int(0.35 * SR):], 0.42, 0.82)
    return lowpass(y, 4200)


def river_row() -> np.ndarray:
    """Tiếng mái chèo & nước rẽ qua Thủy Quan."""
    y = np.zeros((int(2.2 * SR), 2))
    add(y, F.water_lap(2.0, True, 1403), 0.0, 0.75)
    for k in range(3):
        add(y, F.splash(1410 + k, 0.45), 0.2 + k * 0.65, 0.48, -0.25 if k % 2 else 0.25)
    return lowpass(y, 3600)


def traffic_flow() -> np.ndarray:
    """Tiếng xe cộ êm dịu qua Cửa Kẻ Trài 2026."""
    y = np.zeros((int(2.0 * SR), 2))
    c = shaped(1.8, lambda f, t: np.exp(-(((t - 0.9) / 0.55) ** 2)) * bump(f, 220 + 60 * np.sin(t * 2), 0.8), 1405, 0.45)
    add(y, norm(c), 0.05, 0.75)
    return lowpass(y, 2600)


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("lock_open", lock_open())
    out("earth_ram", earth_ram())
    out("tape", tape())
    out("flood_collapse", flood_collapse())
    out("river_row", river_row())
    out("traffic_flow", traffic_flow())
    out("wood_creak", F.creak(1.2, 1406))
    out("wood_set", F.wood_set(1407))
    out("marche", F.steps(6, 0.45, 1408))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())

