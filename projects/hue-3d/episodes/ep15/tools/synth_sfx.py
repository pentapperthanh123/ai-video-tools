"""EP15 (Hổ Quyền): tiếng riêng của tập, tổng hợp theo việc nhìn thấy trong shots.ts (không dùng foley giấy 2D)."""
import sys
from pathlib import Path

import numpy as np

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
import foley as F  # noqa: E402
from episode_sound import SR, add, bump, lowpass, norm, save, shaped, tt  # noqa: E402


def elephant_steps(n: int, gap: float) -> np.ndarray:
    """Chân voi nện xuống sân, trầm và nặng."""
    y = np.zeros((int((n * gap + 0.7) * SR), 2))
    for i in range(n):
        add(y, norm(F.stone_step(i)), i * gap, 0.8, 0.25 * (-1) ** i)
        add(y, norm(shaped(0.3, lambda f, s: bump(f, 620, 0.8) * np.minimum(1, s / 0.008) * np.exp(-s / 0.06), 1650 + i, 0.5)), i * gap + 0.01, 0.5, 0.25 * (-1) ** i)  # cỏ và đất lạo xạo: loa điện thoại chỉ nghe được phần này
    return lowpass(y, 1900)


def voice(dur: float, pitch, formants, seed: int, rough: float, air: float) -> np.ndarray:
    """Giọng thú: dây thanh nhiều bội âm, rung thô, đi qua vài khoang cộng hưởng, thêm hơi gió. pitch(u) với u chạy 0..1."""
    t, rng = tt(dur), np.random.default_rng(seed)
    u, knots = t / dur, np.arange(0, dur + 0.03, 0.02)
    wob = np.interp(t, knots, np.cumsum(rng.standard_normal(len(knots))) * 0.006)
    f = pitch(u) * (1 + wob - wob.mean())
    ph, y = 2 * np.pi * np.cumsum(f) / SR, np.zeros(len(t))
    for k in range(1, 40):
        fk = f * k
        y += np.where(fk < 9000, sum(a * np.exp(-0.5 * ((fk - c) / w) ** 2) for c, w, a in formants) + 0.02 / k, 0) * np.sin(ph * k + rng.random() * 6)
    y = norm(y * (1 - rough + rough * (0.5 + 0.5 * np.sin(2 * np.pi * 27 * t + 2 * np.sin(2 * np.pi * 3.1 * t)))))
    hiss = norm(shaped(dur, lambda q, s: sum(a * bump(q, c, 0.45) for c, _, a in formants), seed + 1, 0.4))
    n = min(len(hiss), len(y))
    return np.stack([y, y], 1)[:n] * (1 - air) + hiss[:n] * air


def env(x: np.ndarray, rise: float, hold: float) -> np.ndarray:
    u = np.arange(len(x)) / len(x)
    return x * (np.clip(u / rise, 0, 1) * np.clip((1 - u) / (1 - hold), 0, 1) ** 1.4)[:, None]


def roar(dur: float, seed: int, base: float = 78.0) -> np.ndarray:
    """Hổ gầm: trầm, rè, mở miệng rồi khép lại."""
    pitch = lambda u: base * (1 + 0.55 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)))
    return lowpass(norm(env(voice(dur, pitch, ((330, 150, 1.0), (760, 230, 0.7), (1650, 420, 0.22)), seed, 0.62, 0.34), 0.12, 0.45)), 3400)


def big_roar(dur: float, seed: int, base: float = 62.0) -> np.ndarray:
    """Hổ gầm hết cỡ: hai lớp thanh lệch nhau một quãng tám, ngực rung, ép cho dày, bật hơi ở đầu."""
    pitch = lambda u: base * (1 + 0.75 * np.sin(np.pi * np.clip(u * 1.25, 0, 1)) ** 0.8)
    chest = voice(dur, pitch, ((170, 90, 1.0), (360, 150, 0.9), (820, 260, 0.5)), seed, 0.72, 0.18)
    throat = voice(dur, lambda u: 2.02 * pitch(u), ((520, 190, 1.0), (1180, 330, 0.7), (2250, 520, 0.28)), seed + 7, 0.66, 0.42)
    n = min(len(chest), len(throat))
    y = np.tanh(2.1 * norm(chest[:n] + 0.75 * throat[:n]))
    return lowpass(norm(env(y, 0.07, 0.42)), 3600)


def snarl(seed: int) -> np.ndarray:
    """Hổ gầm gừ: trầm, rè đều, hàm hé."""
    return lowpass(norm(env(np.tanh(1.8 * voice(1.15, lambda u: 54 + 16 * np.sin(np.pi * u), ((210, 100, 1.0), (560, 200, 0.6), (1400, 380, 0.25)), seed, 0.85, 0.3)), 0.15, 0.55)), 2800)


def pack_roar() -> np.ndarray:
    """Cả đàn hổ gầm nối nhau."""
    y = np.zeros((int(1.9 * SR), 2))
    for i, (at, b) in enumerate(((0.0, 64.0), (0.16, 78.0), (0.34, 56.0), (0.55, 86.0))):
        add(y, big_roar(1.1, 1580 + i, b), at, 0.8 - 0.08 * i, 0.5 * (-1) ** i)
    return norm(y)


def wall_hit() -> np.ndarray:
    """Voi ghì hổ vào tường gạch: cú trầm, gạch vụn lăn."""
    y = np.zeros((int(1.4 * SR), 2))
    add(y, clash(), 0.0, 1.0)
    add(y, F.stone_step(2), 0.03, 0.9, -0.2)
    for i, at in enumerate((0.22, 0.31, 0.43, 0.6)):
        add(y, F.wood_set(i % 3), at, 0.16 - 0.03 * i, 0.3 * (-1) ** i)
    return lowpass(norm(y), 1900)


def oars() -> np.ndarray:
    """Một nhịp chèo 1,24 s: cả hàng mái vào nước ở 0 s, nhấc lên ở 0,62 s."""
    y = np.zeros((int(1.5 * SR), 2))
    for i, (at, g) in enumerate(((0.0, 1.0), (0.09, 0.8), (0.17, 0.6), (0.62, 0.4), (0.72, 0.3))):
        add(y, F.water_lap(0.75, i % 2 == 0, 1590 + i), at, 0.6 * g, 0.45 * (-1) ** i)
    return lowpass(norm(y), 2600)


def whimper(seed: int) -> np.ndarray:
    """Hổ rên khẽ, cụp tai."""
    return lowpass(norm(env(voice(0.75, lambda u: 210 - 70 * u, ((420, 160, 1.0), (980, 260, 0.35)), seed, 0.3, 0.3), 0.2, 0.3)), 2400)


def trumpet(dur: float, seed: int) -> np.ndarray:
    """Voi rống: vút lên, rung, hơi kèn đồng; giữ dải cao êm để không chói."""
    pitch = lambda u: 300 + 210 * np.sin(np.pi * np.clip(u * 1.2, 0, 1)) + 14 * np.sin(2 * np.pi * 21 * u * dur)
    return lowpass(norm(env(voice(dur, pitch, ((620, 240, 1.0), (1250, 380, 0.75), (2300, 520, 0.25)), seed, 0.3, 0.16), 0.08, 0.55)), 3600)


def growl(dur: float, seed: int, base: float = 46.0) -> np.ndarray:
    """Hổ gừ trong cổ, hàm khép: từng nhịp rung tách rời, hơi thở phập phồng."""
    t, rng = tt(dur), np.random.default_rng(seed)
    y, at = np.zeros(len(t)), 0.0
    k = np.arange(int(0.05 * SR)) / SR
    while at < dur - 0.06:  # mỗi nhịp dây thanh là một cú đập ngắn, khoảng cách hơi lệch nhau
        a = (0.75 + 0.5 * rng.random()) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * at))
        hit = sum(g * np.sin(2 * np.pi * f * (0.95 + 0.1 * rng.random()) * k) * np.exp(-k / d) for f, g, d in ((115, 1.0, 0.016), (290, 0.75, 0.011), (640, 0.42, 0.007), (1250, 0.18, 0.004)))
        i = int(at * SR)
        y[i : i + len(k)] += a * hit[: len(y) - i]
        at += (1 + 0.14 * rng.standard_normal()) / (base * (1 + 0.22 * np.sin(np.pi * at / dur)))
    breath = shaped(dur, lambda f, s: (bump(f, 520, 0.7) + 0.4 * bump(f, 1500, 0.6)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.1 * s)), seed + 3, 0.4)
    n = min(len(y), len(breath))
    return lowpass(norm(env(norm(np.tanh(1.6 * norm(np.stack([y, y], 1)[:n]))) + 0.3 * norm(breath[:n]), 0.12, 0.7)), 2600)


def chuff(seed: int) -> np.ndarray:
    """Hổ phì hơi qua mũi: ba nhịp ngắn."""
    y = np.zeros((int(0.62 * SR), 2))
    for i in range(3):
        add(y, norm(shaped(0.17, lambda f, s: bump(f, 620, 0.7) * np.minimum(1, s / 0.01) * np.exp(-s / 0.045), seed + i, 0.3)), 0.17 * i, 0.8 - 0.12 * i)
    return lowpass(norm(y), 2200)


def hiss(seed: int) -> np.ndarray:
    """Hổ nhe nanh khè: hơi dồn qua răng, có tiếng cổ ở dưới."""
    h = norm(shaped(0.9, lambda f, s: (bump(f, 1900, 0.7) + 0.7 * bump(f, 850, 0.6)) * np.minimum(1, s / 0.05) * np.exp(-np.maximum(0, s - 0.35) / 0.18), seed, 0.5))
    g = growl(0.9, seed + 9, 60.0)
    n = min(len(h), len(g))
    return lowpass(norm(0.8 * h[:n] + 0.7 * g[:n]), 3400)


def paws(n: int, gap: float, seed: int, claws: bool = True) -> np.ndarray:
    """Chân hổ: bốn nhịp mềm, chắc; phi nước đại thì thêm tiếng vuốt cào cỏ."""
    y, rng = np.zeros((int((n * gap + 0.4) * SR), 2)), np.random.default_rng(seed)
    for i in range(n):
        at = i * gap + 0.012 * rng.standard_normal() + 0.01 + 0.01 * (i % 2)
        u = tt(0.16)
        thud = np.sin(2 * np.pi * np.cumsum(78 + 70 * np.exp(-u / 0.012)) / SR) * np.exp(-u / 0.035)
        add(y, norm(thud), max(0, at), 0.8 + 0.2 * (i % 2), 0.35 * (-1) ** i)
        add(y, norm(shaped(0.12, lambda f, s: bump(f, 560, 0.7) * np.exp(-s / 0.03), seed + 40 + i, 0.4)), max(0, at), 0.55, 0.35 * (-1) ** i)
        if claws:
            add(y, norm(shaped(0.11, lambda f, s: bump(f, 1700, 0.8) * np.exp(-s / 0.022), seed + i, 0.5)), max(0, at + 0.012), 0.6, 0.35 * (-1) ** i)
    return lowpass(norm(y), 3000)


def scratch(seed: int) -> np.ndarray:
    """Vuốt hổ cào: năm vệt xé liền nhau."""
    y = np.zeros((int(0.6 * SR), 2))
    for i in range(4):
        add(y, norm(shaped(0.3, lambda f, s: bump(f, 1500 + 420 * i + 900 * s, 0.38) * np.minimum(1, s / 0.02) * np.exp(-s / 0.09), seed + i, 0.5)), 0.018 * i, 0.6, 0.2 * (-1) ** i)
    return lowpass(norm(y), 4200)


def snort(seed: int) -> np.ndarray:
    """Voi thở phì qua vòi: hơi dài, ống vòi rung."""
    dur = 0.95
    air = norm(shaped(dur, lambda f, s: (bump(f, 300 + 160 * np.exp(-s / 0.2), 0.55) + 0.45 * bump(f, 900, 0.5)) * np.minimum(1, s / 0.04) * np.exp(-np.maximum(0, s - 0.3) / 0.2), seed, 0.4))
    s = tt(dur)[: len(air)]
    return lowpass(norm(air * (0.62 + 0.38 * np.sign(np.sin(2 * np.pi * (24 - 7 * s / dur) * s)))[:, None]), 2000)


def rumble(dur: float, seed: int) -> np.ndarray:
    """Voi gầm gừ trong bụng: rất trầm, rung từng hồi; thêm bội âm để loa điện thoại còn nghe ra."""
    return lowpass(norm(env(np.tanh(1.7 * voice(dur, lambda u: 34 + 9 * np.sin(np.pi * u), ((130, 70, 1.0), (300, 120, 0.8), (620, 180, 0.35)), seed, 0.5, 0.14)), 0.2, 0.6)), 1500)


def ears(n: int, seed: int) -> np.ndarray:
    """Tai voi phe phẩy: mảng da lớn quạt gió rồi vỗ vào cổ."""
    y = np.zeros((int((n * 0.34 + 0.4) * SR), 2))
    for i in range(n):
        add(y, norm(shaped(0.28, lambda f, s: bump(f, 420, 0.8) * np.sin(np.pi * np.clip(s / 0.2, 0, 1)), seed + i, 0.5)), 0.34 * i, 0.5, 0.3 * (-1) ** i)
        add(y, norm(shaped(0.1, lambda f, s: bump(f, 700, 0.7) * np.exp(-s / 0.018), seed + 20 + i, 0.3)), 0.34 * i + 0.17, 0.7, 0.3 * (-1) ** i)
    return lowpass(norm(y), 2200)


def stomp() -> np.ndarray:
    """Một chân voi nện xuống: sàn đất rung, bụi rơi."""
    t = tt(0.55)
    y = np.zeros((int(0.9 * SR), 2))
    add(y, norm(np.sin(2 * np.pi * np.cumsum(44 + 62 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.14) + 0.4 * np.sin(2 * np.pi * 148 * t) * np.exp(-t / 0.05)), 0.0, 1.0)
    add(y, F.stone_step(1), 0.0, 0.7)
    add(y, norm(shaped(0.5, lambda f, s: bump(f, 900, 0.9) * np.minimum(1, s / 0.03) * np.exp(-s / 0.12), 1620, 0.7)), 0.02, 0.5)
    return lowpass(norm(y), 1700)


def war_trumpet(seed: int) -> np.ndarray:
    """Voi rống xung trận: hai hồi liền, hồi sau gắt và dài hơn, tiếng bụng đỡ dưới."""
    y = np.zeros((int(1.9 * SR), 2))
    add(y, trumpet(0.55, seed), 0.0, 0.7)
    add(y, norm(np.tanh(1.9 * trumpet(1.25, seed + 2))), 0.5, 1.0)
    add(y, rumble(1.6, seed + 5), 0.1, 0.45)
    return lowpass(norm(y), 3600)


def herd() -> np.ndarray:
    """Cả đàn voi: nhiều con rống lệch nhau trên nền chân giậm."""
    y = np.zeros((int(2.2 * SR), 2))
    add(y, elephant_steps(6, 0.28), 0.0, 0.8)
    for i, at in enumerate((0.0, 0.3, 0.62)):
        add(y, trumpet(1.0 + 0.1 * i, 1630 + 3 * i), at, 0.55 - 0.08 * i, 0.6 * (-1) ** i)
    return lowpass(norm(y), 3200)


def grip() -> np.ndarray:
    """Hổ chồm lên đầu voi: thân nặng đập vào da dày, vuốt bám."""
    y = np.zeros((int(1.1 * SR), 2))
    add(y, clash(), 0.0, 1.0)
    add(y, scratch(1640), 0.05, 0.42)
    return lowpass(norm(y), 2800)


def clash() -> np.ndarray:
    """Voi và hổ lao trúng nhau: một cú trầm, bụi đất."""
    y = np.zeros((int(1.3 * SR), 2))
    add(y, F.stone_step(0), 0.0, 1.0)
    add(y, F.stone_step(1), 0.05, 0.6, 0.3)
    add(y, lowpass(F.gust(0.9, 1501), 700), 0.02, 0.5)
    return lowpass(norm(y), 1500)


def rope_snap() -> np.ndarray:
    """Dây thừng rên căng rồi bựt đứt."""
    y, t = np.zeros((int(1.1 * SR), 2)), tt(0.16)
    add(y, F.creak(0.42, 1510), 0.0, 0.45)
    add(y, norm(np.sin(2 * np.pi * np.cumsum(150 + 420 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.035)), 0.42, 1.0)
    add(y, norm(shaped(0.3, lambda f, s: np.exp(-s / 0.05) * bump(f, 1500, 0.8), 1511, 0.5)), 0.42, 0.55)
    return lowpass(y, 3800)


def rope_pull() -> np.ndarray:
    """Dây kéo cửa gỗ: kẽo kẹt ba nhịp, cửa chạm khung."""
    y = np.zeros((int(1.6 * SR), 2))
    for i in range(3):
        add(y, F.creak(0.38, 1520 + i), 0.34 * i, 0.6 + 0.1 * i, 0.15 * (-1) ** i)
    add(y, F.wood_set(0), 1.08, 0.8)
    return lowpass(y, 2600)


def scale_tip() -> np.ndarray:
    """Cân đòn gỗ nghiêng hẳn: rên rồi đĩa cân chạm đất."""
    y = np.zeros((int(1.3 * SR), 2))
    add(y, F.creak(0.34, 1530), 0.0, 0.6)
    add(y, F.stone_step(0), 0.3, 1.0)
    add(y, F.wood_set(1), 0.3, 0.5)
    return lowpass(y, 2400)


def pliers() -> np.ndarray:
    """Kìm khép lại: hai tiếng sắt khô, nhỏ, không ngân."""
    y, t = np.zeros((int(0.4 * SR), 2)), tt(0.1)
    for at, k in ((0.0, 1.0), (0.07, 0.82)):
        add(y, sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) for f, a, d in ((410, 1.0, 0.016), (1130, 0.5, 0.01), (1960, 0.22, 0.006))), at, 0.8, 0.1)
    return lowpass(norm(y), 3000)


def bricks() -> np.ndarray:
    """Xếp gạch lên tường: loạt tiếng cộp đặc, dày dần."""
    y = np.zeros((int(1.9 * SR), 2))
    for i, at in enumerate((0.0, 0.26, 0.48, 0.66, 0.82, 0.95, 1.07, 1.18, 1.28)):
        add(y, F.wood_set(i % 3), at, 0.5 + 0.04 * i, 0.5 * (-1) ** i)
    add(y, F.stone_step(2), 1.34, 0.8)
    return lowpass(norm(y), 2200)


def books() -> np.ndarray:
    """Hai cuốn sách dày rơi xuống bàn."""
    y = np.zeros((int(0.9 * SR), 2))
    add(y, F.wood_set(0), 0.0, 1.0, -0.2)
    add(y, F.wood_set(2), 0.22, 0.85, 0.2)
    return lowpass(y, 2600)


def crowd(dur: float, seed: int) -> np.ndarray:
    """Đám đông ồ lên trên mặt tường, xa và êm."""
    gain = lambda f, t: np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * (bump(f, 480 + 160 * np.sin(np.pi * np.clip(t / dur, 0, 1)), 0.5) + 0.5 * bump(f, 1050, 0.45)) * (0.8 + 0.2 * np.sin(2 * np.pi * 5.3 * t))
    return lowpass(norm(shaped(dur, gain, seed, 0.9)), 2200)


def run_away() -> np.ndarray:
    """Voi bỏ chạy: chân nện dồn, lính tản ra."""
    y = np.zeros((int(1.9 * SR), 2))
    add(y, elephant_steps(6, 0.2), 0.0, 1.0)
    add(y, F.steps(10, 0.13, 1560), 0.1, 0.35)
    return lowpass(norm(y), 2000)


def main() -> int:
    out = lambda n, x, db=-3.0: save(EP / "sfx", n, x, db)
    out("elephant_steps", elephant_steps(5, 0.3))
    out("elephant_walk", elephant_steps(4, 0.46))
    out("trumpet_1", trumpet(1.1, 1540))
    out("trumpet_2", trumpet(1.35, 1544))
    out("roar_1", roar(1.1, 1550))
    out("roar_2", roar(0.8, 1553, 92.0))
    out("roar_3", roar(1.3, 1556, 66.0))
    out("big_roar_1", big_roar(1.5, 1570), -2.0)
    out("big_roar_2", big_roar(1.1, 1573, 70.0), -2.0)
    out("snarl", snarl(1576))
    out("pack_roar", pack_roar())
    out("wall_hit", wall_hit())
    out("oars", oars())
    out("whimper", whimper(1558))
    out("clash", clash())
    out("rope_snap", rope_snap())
    out("splash", F.splash(1502, 1.15))
    out("lap", F.water_lap(1.1, True, 1503))
    out("rope_pull", rope_pull())
    out("scale_tip", scale_tip())
    out("pliers", pliers())
    out("bricks", bricks())
    out("books", books())
    out("book_open", F.book_open())
    out("quill", F.ink_brush(0.5, 1505))
    out("crowd_1", crowd(1.5, 1561))
    out("crowd_2", crowd(2.0, 1562))
    out("gust", lowpass(F.gust(1.9, 1595), 1400))
    out("run_away", run_away())
    for i, (d, b) in enumerate(((1.6, 46.0), (1.1, 54.0), (2.2, 41.0))):
        out(f"growl_{i + 1}", growl(d, 1600 + i, b))
    out("chuff", chuff(1604))
    out("hiss_1", hiss(1606))
    out("hiss_2", hiss(1609))
    out("paws_run", paws(8, 0.105, 1611))
    out("paws_walk", paws(4, 0.36, 1612, False))
    out("scratch", scratch(1614))
    out("snort_1", snort(1616))
    out("snort_2", snort(1618))
    out("rumble", rumble(1.7, 1619))
    out("ears", ears(3, 1621))
    out("stomp", stomp())
    out("war_trumpet", war_trumpet(1624))
    out("herd", herd())
    out("grip", grip())
    for i in range(3):
        out(f"gate_{i + 1}", F.wood_set(i))
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
