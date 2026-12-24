"""Phần âm thanh dùng chung cho các tập 3D từ tập 02 (tập 01 giữ bản riêng vì đã khóa trong render.lock.json).

  - tổng hợp tiếng động bằng numpy/scipy: tt, shaped, bump, add, save và vài tiếng quen của cả series;
  - ghép nhạc nền: build_score(ep, parts) ghim vạch nhịp của bản nhạc vào mốc của hình;
  - bảng tiếng động: CueBoard (hero, ui, stamp, count, bed), tự hạ tiếng nào đè lên lời đọc, rồi ghi audio_cue_sheet.json.

Mỗi tập có tools/synth_sfx.py, tools/build_score.py, tools/build_cues.py ngắn, chỉ khai báo tiếng, nhạc và mốc của tập đó.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

PROJECT = Path(__file__).resolve().parents[1]
SR = 48000


# ================================================================ mốc của tập
class Marks:
    """beats, counts, chapters của tập, đọc từ đúng các file .ts mà hình đang dùng."""

    def __init__(self, ep: str):
        script = Path(__file__).with_name("dump_counts.mjs")
        run = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", str(script), ep], capture_output=True, encoding="utf-8")
        if run.returncode:
            raise SystemExit(run.stderr.strip())
        d = json.loads(run.stdout)
        self.ep, self.dir = ep, PROJECT / "episodes" / ep
        self.beats, self.counts, self.chapters = d["beats"], d["counts"], {c["id"]: c for c in d["chapters"]}
        self.vo = json.loads((self.dir / "out" / "vo_timing.json").read_text(encoding="utf-8"))


# ================================================================ tổng hợp tiếng động
def tt(dur: float) -> np.ndarray:
    return np.arange(int(dur * SR)) / SR


def shaped(dur: float, gain, seed: int, width: float = 0.45) -> np.ndarray:
    """Tiếng ồn trắng nắn phổ theo thời gian: gain(f, t) là biên độ. width = độ rộng stereo (0 = mono)."""
    n, rng = int(dur * SR), np.random.default_rng(seed)
    mid, side = rng.standard_normal((2, n))
    x = np.stack([mid + width * side, mid - width * side])
    f, t, z = signal.stft(x, SR, nperseg=2048, noverlap=1536)
    _, y = signal.istft(z * gain(f[:, None], t[None, :]), SR, nperseg=2048, noverlap=1536)
    return y[:, :n].T


def bump(f, centre, octaves):
    return np.exp(-0.5 * (np.log2(np.maximum(f, 20) / centre) / octaves) ** 2)


def add(buf: np.ndarray, clip: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.0) -> None:
    i = int(at * SR)
    clip = clip[: max(0, len(buf) - i)]
    if clip.ndim == 1:
        a = (pan + 1) * np.pi / 4
        clip = np.stack([clip * np.cos(a), clip * np.sin(a)], axis=1) * 1.4142
    buf[i : i + len(clip)] += clip * gain


def norm(x: np.ndarray) -> np.ndarray:
    return x / max(1e-9, np.abs(x).max())


def lowpass(x: np.ndarray, hz: float, order: int = 2) -> np.ndarray:
    return signal.sosfilt(signal.butter(order, hz, fs=SR, output="sos"), x, axis=0)


def looped(x: np.ndarray, loop: float) -> np.ndarray:
    """Nối đuôi vào đầu bằng chéo đều công suất để lặp liền mạch."""
    n = int(loop * SR)
    k = len(x) - n
    w = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
    y = x[:n].copy()
    y[:k] = y[:k] * w + x[n : n + k] * np.sqrt(1 - w**2)
    return y


def save(folder: Path, name: str, x: np.ndarray, peak_db: float = -3.0) -> None:
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    k = min(len(x) // 4, int(0.004 * SR))
    x = x.copy()
    if not name.endswith("_loop"):
        x[-k:] *= np.linspace(1, 0, k)[:, None]
    x *= 10 ** (peak_db / 20) / np.abs(x).max()
    folder.mkdir(parents=True, exist_ok=True)
    sf.write(folder / f"{name}.wav", x, SR, subtype="PCM_24")
    print(f"  {name:20s} {len(x) / SR:5.2f} s")


def concrete_thud() -> np.ndarray:
    """Một tiếng 'bộp' đặc, vang ngắn: khối bê tông hoặc bia đá đã nằm chắc."""
    t, dry = tt(0.7), np.zeros(int(1.2 * SR))
    dry[: len(t)] += np.sin(2 * np.pi * np.cumsum(52 + 60 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.15)
    dry[: len(t)] += 0.42 * np.sin(2 * np.pi * 164 * t) * np.exp(-t / 0.055) + 0.2 * np.sin(2 * np.pi * 271 * t) * np.exp(-t / 0.035)
    c = np.random.default_rng(5).standard_normal(int(0.03 * SR))
    c = signal.sosfilt(signal.butter(2, [260, 2400], "band", fs=SR, output="sos"), c) * np.exp(-np.arange(len(c)) / (0.007 * SR))
    dry[: len(c)] += 0.8 * norm(c)
    lp, y = lowpass(dry, 1100), np.zeros((len(dry), 2))
    add(y, dry, 0)
    for k, (d, a) in enumerate(((0.019, 0.42), (0.037, 0.32), (0.058, 0.23), (0.083, 0.16), (0.121, 0.11), (0.168, 0.07))):
        add(y, lp, d, a, 0.6 if k % 2 else -0.6)
    return y


def span_set(i: int) -> np.ndarray:
    """Thép đặt xuống gối: "cộp" trầm và khô, không ngân và không cao dần theo số đếm."""
    dur, rng = 0.32, np.random.default_rng(1899 + i)
    t, k = tt(dur), (1.0, 0.96, 1.03)[i]
    body = np.sin(2 * np.pi * np.cumsum(k * (128 + 70 * np.exp(-t / 0.012))) / SR) * np.exp(-t / 0.055)
    for f, a, d in ((287, 0.6, 0.034), (431, 0.6, 0.026), (668, 0.42, 0.017)):
        body += a * np.sin(2 * np.pi * f * k * t + rng.random() * 6) * np.exp(-t / d)
    grit = signal.sosfilt(signal.butter(2, [350, 1900], "band", fs=SR, output="sos"), rng.standard_normal(len(t)))
    y = lowpass(body + 1.3 * norm(grit) * np.exp(-t / 0.011), 2600) * np.clip(t / 0.0015, 0, 1)
    out = np.zeros((len(t), 2))
    for at, a, p in ((0, 1, 0), (0.013, 0.16, -0.6), (0.021, 0.12, 0.6)):
        add(out, y, at, a, p)
    return out


def light_on(i: int) -> np.ndarray:
    """Đèn bật, chữ sáng lên: "phụp" êm và trầm, chỉ có hơi gió, không có nốt nên không thành tiếng bíp."""
    dur = 0.34
    y = norm(shaped(dur, lambda f, u: (bump(f, 210 + 500 * np.exp(-u / 0.03), 0.75) + 0.12 * bump(f, 1500, 0.8)) * np.minimum(1, u / 0.012) * np.exp(-u / 0.075), 520 + i, 0.35))
    t = tt(dur)
    add(y, np.sin(2 * np.pi * np.cumsum(72 + 45 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07) * np.clip(t / 0.004, 0, 1), 0, 0.55)
    return y


# ================================================================ nhạc nền
LOTUS, DRAGON = ("bgm_lotus_pond.wav", 240 / 120), ("bgm_dragon_dance.wav", 240 / 140)  # file, độ dài một ô nhịp (giây)
LOW_SHELF = {LOTUS[0]: 0.0, DRAGON[0]: -6.0}


def _biquad(kind: str, f0: float, gain: float, q: float) -> np.ndarray:
    """Bộ lọc EQ một khâu (công thức RBJ)."""
    a, w = 10 ** (gain / 40), 2 * np.pi * f0 / SR
    c, al = np.cos(w), np.sin(w) / (2 * q)
    if kind == "peak":
        b, d = [1 + al * a, -2 * c, 1 - al * a], [1 + al / a, -2 * c, 1 - al / a]
    else:  # lowshelf
        r = 2 * np.sqrt(a) * al
        b = [a * ((a + 1) - (a - 1) * c + r), 2 * a * ((a - 1) - (a + 1) * c), a * ((a + 1) - (a - 1) * c - r)]
        d = [(a + 1) + (a - 1) * c + r, -2 * ((a - 1) + (a + 1) * c), (a + 1) + (a - 1) * c - r]
    return np.array([[*b, *d]]) / d[0]


def lufs(x: np.ndarray) -> float:
    """Độ to tích hợp theo BS.1770 (lọc K, khối 400 ms, hai ngưỡng)."""
    k = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1.0, -1.69065929318241, 0.73248077421585], [1.0, -2.0, 1.0, 1.0, -1.99004745483398, 0.99007225036621]])
    p = (signal.sosfilt(k, x, axis=0) ** 2).sum(1)
    n, h = int(0.4 * SR), int(0.1 * SR)
    c = np.concatenate([[0], np.cumsum(p)])
    z = (c[n::h] - c[:-n:h][: len(c[n::h])]) / n
    db = -0.691 + 10 * np.log10(np.maximum(z, 1e-12))
    z = z[db > -70]
    z = z[-0.691 + 10 * np.log10(z) > -0.691 + 10 * np.log10(z.mean()) - 10]
    return float(-0.691 + 10 * np.log10(z.mean()))


def build_score(ep_dir: Path, parts: list[tuple], total: float) -> int:
    """parts: (bản nhạc, vạch nhịp số mấy, rơi vào giây nào của lời đọc, từ giây, đến giây, vào dần, ra dần, độ to LUFS)."""
    src = {}
    for name in {p[0][0] for p in parts}:
        x, sr = sf.read(PROJECT / "assets/audio/library/bgm" / name, dtype="float64", always_2d=True)
        x = signal.resample_poly(x, SR, sr, axis=0) if sr != SR else x
        x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, axis=1)
        # bớt trống trầm (loa điện thoại không phát được mà vẫn ăn hết độ to), chừa chỗ cho giọng đọc quanh 1–3 kHz
        sos = np.vstack([signal.butter(2, 40, "high", fs=SR, output="sos"), _biquad("shelf", 125, LOW_SHELF[name], 0.7), _biquad("peak", 1900, -3.5, 0.7)])
        src[name] = signal.sosfilt(sos, x, axis=0)
    out = np.zeros((int(total * SR), 2))
    for (name, bar), line, anchor, a, b, fi, fo, level in parts:
        i, n = round((line * bar + a - anchor) * SR), round((b - a) * SR)
        if i < 0:
            raise SystemExit(f"{name}: vạch {line} ghim tại {anchor:.2f} s thì thiếu nhạc ở đầu đoạn ({i / SR:.2f} s)")
        seg = src[name][i : i + n]
        seg = np.pad(seg, ((0, n - len(seg)), (0, 0)))
        gain, u = level - lufs(seg), np.arange(n) / SR
        env = np.sin(np.pi / 2 * np.clip(u / fi, 0, 1)) * np.sin(np.pi / 2 * np.clip((b - a - u) / fo, 0, 1))  # chéo đều công suất
        j = round(a * SR)
        out[j : j + n] += (seg * env[:, None] * 10 ** (gain / 20))[: len(out) - j]
        print(f"  {a:6.2f}–{b:6.2f} s  {name[4:-4]:13s} ô nhịp {i / SR / bar + 1:5.1f} -> {(i + n) / SR / bar + 1:5.1f}  {level:.1f} LUFS ({gain:+.1f} dB)")
    (ep_dir / "sfx").mkdir(exist_ok=True)
    sf.write(ep_dir / "sfx/score.wav", out, SR, subtype="PCM_24")
    print(f"score.wav {total:.2f} s, đỉnh {20 * np.log10(np.abs(out).max()):.1f} dBFS, {lufs(out):.1f} LUFS")
    return 0


# ================================================================ bảng tiếng động
GUARD_DB, GUARD_MAX, CELL = 3.0, {"hero": 4.5, "ui": 6.0}, 0.01  # giọng hơn tổng hiệu ứng chừng này; mỗi tiếng hạ tối đa ngần kia


class CueBoard:
    """Luật chọn tiếng: hình có vật gì chuyển động thì nghe đúng vật đó; chữ hiện ra thì để lời đọc tự nhấn.

    Đếm: cùng một chất tiếng, không cao dần; các số cách nhau dưới 0,2 giây thì gộp lại. Không chuông, bíp, tích tắc.
    Tiếng đóng dấu chỉ dành cho vài câu chốt của tập.
    """

    def __init__(self, marks: Marks):
        self.ep, self.dir, self.vo = marks.ep, marks.dir, marks.vo
        self.hero_cues: list[dict] = []
        self.ui_cues: list[dict] = []
        self.amb: list[dict] = []
        self.voice = f"episodes/{self.ep}/out/{self.ep}_vo.wav"

    def say(self, scene: str, phrase: str) -> float:
        """Giây mà một cụm chữ trên màn hình bắt đầu được đọc."""
        bare = lambda w: w.lower().strip("“”\".,:;?!")
        ws, want = [w for w in self.vo["words"] if w["scene"] == scene], [bare(x) for x in phrase.split()]
        for i in range(len(ws) - len(want) + 1):
            if [bare(w["w"]) for w in ws[i : i + len(want)]] == want:
                return ws[i]["s"]
        raise SystemExit(f"Không thấy “{phrase}” trong {scene}")

    def asset(self, name: str) -> str:
        """"own/x" là tiếng riêng của tập, còn lại lấy trong kho chung."""
        return (f"episodes/{self.ep}/sfx/{name[4:]}" if name.startswith("own/") else f"assets/audio/library/{name}") + ".wav"

    def _cue(self, bus: list, cid: str, t: float, name: str, gain: float, x: float, how: str, **kw) -> None:
        at = t - (0 if how == "start" else _lead(self.asset(name), how))
        bus.append({"id": cid, "time_s": round(max(0.0, at), 3), "asset": self.asset(name), "x": round(x), "gain_db": gain, **kw})

    def hero(self, cid, t, name, gain, x=540, how="hit", **kw):
        self._cue(self.hero_cues, cid, t, name, gain, x, how, **kw)

    def ui(self, cid, t, name, gain, x=540, how="hit", **kw):
        self._cue(self.ui_cues, cid, t, name, gain, x, how, **kw)

    def stamp(self, cid, t, gain, x=540, **kw):
        """Con dấu đập xuống: gió lướt trước, tiếng dập và tiếng trầm cùng lúc."""
        self.hero(f"{cid}_whoosh", t - 0.02, "impact_sfx/whoosh_in", gain - 5, x, "peak", group=cid)
        self.hero(f"{cid}_slam", t + 0.03, "impact_sfx/rubber_stamp_slam", gain, x, group=cid, **kw)
        self.hero(f"{cid}_sub", t + 0.03, "impact_sfx/stamp_sub_thump", gain - 1, x, group=cid)

    def count(self, cid, times, gain, xs, last=3.0, kind="own/span_set"):
        """Mỗi mốc một tiếng cùng loại; tiếng chốt nặng hơn `last` dB."""
        for i, (t, x) in enumerate(zip(times, xs)):
            self.ui(f"{cid}_{i + 1}", t, f"{kind}_{i % 3 + 1}", gain + (last if i == len(times) - 1 else 0), x)

    def bed(self, cid, a, b, name, gain, fi=0.4, fo=0.5) -> dict:
        """a, b tính theo lời đọc; None = đầu video / hết video."""
        row = {"id": cid, "anchor": "abs", "start_s": 0.0 if a is None else round(a, 3), "end_s": "auto" if b is None else round(b, 3), "asset": self.asset(name), "gain_db": gain, "fade_in_s": fi, "fade_out_s": fo}
        self.amb.append(row)
        return row

    def _guard(self) -> dict[str, float]:
        """Tiếng hiệu ứng nào đè lên một từ trong dải tiếng nói thì hạ vừa đủ để nghe ra từ đó. Trả về {id: số dB đã hạ}."""
        voice = _speech_power(self.voice)
        cues = [(c, "hero") for c in self.hero_cues] + [(c, "ui") for c in self.ui_cues]
        words = []
        for w in self.vo["words"]:
            a, b = int(w["s"] / CELL), max(int(w["s"] / CELL) + 1, int(w["e"] / CELL))
            seg = voice[a:b]
            words.append((a, seg, seg > 0.05 * seg.max()))
        share = np.zeros((len(cues), len(words)))  # năng lượng mỗi tiếng rơi vào mỗi từ
        for i, (c, _) in enumerate(cues):
            p, at = _speech_power(c["asset"]) * 10 ** (c["gain_db"] / 10), round(c["time_s"] / CELL)
            for j, (a, seg, live) in enumerate(words):
                lo, hi = max(a, at), min(a + len(seg), at + len(p))
                if hi > lo:
                    share[i, j] = p[lo - at : hi - at][live[lo - a : hi - a]].sum()
        want = np.array([seg[live].sum() for _, seg, live in words]) / 10 ** (GUARD_DB / 10)
        cut = np.zeros(len(cues))
        for _ in range(12):
            now = share * 10 ** (cut[:, None] / 10)
            over = 10 * np.log10(np.maximum(now.sum(0), 1e-15) / want)
            blame = (now >= 0.15 * now.sum(0)) & (over > 0.25)
            new = np.maximum(cut - np.where(blame, over, 0).max(1), [-GUARD_MAX[k] for _, k in cues])
            if np.allclose(new, cut):
                break
            cut = new
        # một chuỗi đếm (…_1, …_2, …_3) phải đều tay: các tiếng chỉ được lệch nhau tối đa 2 dB
        series: dict[str, list[int]] = {}
        for i, (c, _) in enumerate(cues):
            series.setdefault(re.sub(r"_\d+$", "", c["id"]), []).append(i)
        for ix in (v for v in series.values() if len(v) > 2):
            cut[ix] = np.clip(cut[ix], cut[ix].mean() - 1, min(0.0, cut[ix].mean() + 1))
        return {c["id"]: round(float(x) * 2) / 2 for (c, _), x in zip(cues, cut) if x <= -0.25}

    def write(self, doc: str) -> int:
        """Hạ các tiếng đè lời đọc, kiểm tra file và id, rồi ghi (hoặc --check) audio_cue_sheet.json."""
        out = self.dir / "audio_cue_sheet.json"
        bgm = self.bed("bgm_score", None, None, "own/score", 0.0, 0.02, 0.6)  # đã cân độ to và ghim nhịp trong build_score.py
        self.amb.remove(bgm)
        rows = self.hero_cues + self.ui_cues
        missing = sorted({c["asset"] for c in [*rows, *self.amb, bgm] if not (PROJECT / c["asset"]).is_file()})
        ids = [c["id"] for c in [*rows, *self.amb, bgm]]
        dup = sorted({i for i in ids if ids.count(i) > 1})
        if missing or dup:
            print("Thiếu file:", missing, "| Trùng id:", dup)
            return 1
        if (PROJECT / self.voice).is_file():
            trims = self._guard()
        else:  # máy chưa có file giọng (không nằm trong Git): giữ mức đã tính lần trước
            old = json.loads(out.read_text(encoding="utf-8")) if out.is_file() else {}
            trims = {c["id"]: c["extensions"]["voiceGuardDb"] for k in ("bus2_hero_sfx", "bus3_ui_sfx") for c in old.get(k, []) if "voiceGuardDb" in c.get("extensions", {})}
        for c in rows:
            if trims.get(c["id"]):
                c["gain_db"] += trims[c["id"]]
                c["extensions"] = {"voiceGuardDb": trims[c["id"]]}
        order = lambda c: c["time_s"]
        sheet = {
            "_doc": doc, "episode_id": self.ep, "bus1_vo": {"asset": self.voice, "start_s": 0.0, "gain_db": 0.0},
            "bus2_hero_sfx": sorted(self.hero_cues, key=order), "bus3_ui_sfx": sorted(self.ui_cues, key=order), "bus4_ambience": self.amb, "bus5_bgm": [bgm],
        }
        text = json.dumps(sheet, ensure_ascii=False, indent=1) + "\n"
        if "--check" in sys.argv:
            same = out.is_file() and out.read_text(encoding="utf-8") == text
            print("Bảng cue khớp với script" if same else "Bảng cue đã cũ: chạy lại build_cues.py")
            return 0 if same else 1
        out.write_text(text, encoding="utf-8", newline="\n")
        print(f"{len(self.hero_cues)} tiếng nhấn, {len(self.ui_cues)} tiếng nhỏ, {len(self.amb)} lớp quang cảnh, 1 bản nhạc; {len(trims)} tiếng đã hạ để giữ lời đọc -> {out.relative_to(PROJECT)}")
        return 0


@lru_cache(None)
def _lead(asset: str, how: str) -> float:
    """Độ trễ trong file: tới cú gõ đầu tiên ("hit") hoặc tới chỗ to nhất ("peak")."""
    x, sr = sf.read(PROJECT / asset, always_2d=True)
    n = int(0.004 * sr)
    env = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(n) / n, "same"))
    return float(env.argmax() / sr) if how == "peak" else float(np.argmax(env >= 0.4 * env.max()) / sr)


@lru_cache(None)
def _speech_power(asset: str) -> np.ndarray:
    """Năng lượng dải tiếng nói (500–4000 Hz) theo từng ô 10 ms."""
    x, sr = sf.read(PROJECT / asset, dtype="float64", always_2d=True)
    y = signal.sosfiltfilt(signal.butter(4, [500, 4000], "band", fs=sr, output="sos"), np.pad(x.mean(1), sr // 50))[sr // 50 : -(sr // 50)] ** 2
    n = int(CELL * sr)
    return np.pad(y, (0, -len(y) % n)).reshape(-1, n).mean(1)
