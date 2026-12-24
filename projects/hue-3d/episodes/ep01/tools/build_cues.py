"""EP01: sinh audio_cue_sheet.json (5 lớp) từ đúng các mốc mà hình đang dùng.

Cold-open 0.00s (INTRO = 0.0). Nhạc nền là một bản ghép liền mạch (tools/build_score.py), sidechain + micro-drops đúng beat.
Chạy:  python projects/hue-3d/episodes/ep01/tools/build_cues.py [--check]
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
from scipy.signal import butter, sosfiltfilt

EP = Path(__file__).resolve().parents[1]
PROJECT = EP.parents[1]
INTRO = 0.0  # project.config.json → intro_sec (cold-open ngay ở 0.00s)
LIB, OWN = "assets/audio/library/", "episodes/ep01/sfx/"

D = json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", str(EP / "tools" / "dump_counts.mjs")], capture_output=True, check=True, encoding="utf-8").stdout)
B, T, CH = D["beats"], D["counts"], {c["id"]: c for c in D["chapters"]}
VO = json.loads((EP / "out" / "vo_timing.json").read_text(encoding="utf-8"))
END = VO["durationSec"]


def say(scene: str, phrase: str) -> float:
    """Giây mà một cụm chữ trên màn hình bắt đầu được đọc."""
    bare = lambda w: w.lower().strip("“”\".,:;?!")
    ws, want = [w for w in VO["words"] if w["scene"] == scene], [bare(x) for x in phrase.split()]
    for i in range(len(ws) - len(want) + 1):
        if [bare(w["w"]) for w in ws[i : i + len(want)]] == want:
            return ws[i]["s"]
    raise SystemExit(f"Không thấy “{phrase}” trong {scene}")


def asset(name: str) -> str:
    return (OWN + name[4:] if name.startswith("own/") else LIB + name) + ".wav"


@lru_cache(None)
def lead(name: str, how: str) -> float:
    """Độ trễ trong file: tới cú gõ đầu tiên ("hit") hoặc tới chỗ to nhất ("peak")."""
    x, sr = sf.read(PROJECT / asset(name), always_2d=True)
    n = int(0.004 * sr)
    env = np.sqrt(np.convolve(x.mean(1) ** 2, np.ones(n) / n, "same"))
    return float(env.argmax() / sr) if how == "peak" else float(np.argmax(env >= 0.4 * env.max()) / sr)


HERO: list[dict] = []
UI: list[dict] = []


def cue(bus: list, cid: str, t: float, name: str, gain: float, x: float = 540, how: str = "hit", **kw) -> None:
    at = t - (0 if how == "start" else lead(name, how))
    bus.append({"id": cid, "time_s": round(max(-INTRO, at), 3), "asset": asset(name), "x": round(x), "gain_db": gain, **kw})


def hero(cid, t, name, gain, x=540, how="hit", **kw):
    cue(HERO, cid, t, name, gain, x, how, **kw)


def ui(cid, t, name, gain, x=540, how="hit", **kw):
    cue(UI, cid, t, name, gain, x, how, **kw)


def stamp(cid, t, gain, x=540, sub=True, **kw):
    """Con dấu đập xuống: gió lướt trước, tiếng dập và tiếng trầm cùng lúc."""
    hero(f"{cid}_whoosh", t - 0.02, "impact_sfx/whoosh_in", gain - 5, x, "peak", group=cid)
    hero(f"{cid}_slam", t + 0.03, "impact_sfx/rubber_stamp_slam", gain, x, group=cid, **kw)
    if sub:
        hero(f"{cid}_sub", t + 0.03, "impact_sfx/stamp_sub_thump", gain - 1, x, group=cid)


def spread_x(i: int, n: int, a: float = 230, b: float = 850) -> float:
    return a + (b - a) * i / max(1, n - 1)


# Luật chọn tiếng: hình có vật gì chuyển động thì nghe đúng vật đó, chữ hiện ra thì để lời đọc tự nhấn.
#   đèn / vày sáng lên -> light_on (phụp êm)      thép đặt xuống, lắp vào -> span_set (cộp thép)
#   trụ, mố, bê tông   -> concrete_thud (bộp đặc) giấy, lịch, bút dạ, thước -> đúng tiếng của món đó
# Đếm: cùng một chất tiếng, không cao dần theo số; các số cách nhau dưới 0,2 giây thì gộp lại, chỉ gõ ở số chốt;
# không dùng chuông, bíp hay tíc tắc. Con dấu chỉ dành cho ba câu chốt của tập: "12 ở đâu?", "12 vày", "Tập 02".
def count(cid, times, gain, xs, last=3.0, kind="span_set"):
    """Mỗi mốc một tiếng cùng loại; tiếng chốt nặng hơn `last` dB."""
    for i, (t, x) in enumerate(zip(times, xs)):
        ui(f"{cid}_{i + 1}", t, f"own/{kind}_{i % 3 + 1}", gain + (last if i == len(times) - 1 else 0), x)


def tap(cid, t, gain=-17, x=540):
    ui(cid, t, "ui_sfx/dossier_tap_01", gain, x)


# ================================================================ chương 1 (0.00s cold open!)
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
hero("c1_vai_sub", B["c1_vai"], "impact_sfx/stamp_sub_thump", -11, group="c1_vai")
hero("c1_nhip_sub", B["c1_nhip"], "impact_sfx/stamp_sub_thump", -12.5, group="c1_nhip")
ui("c1_cut", B["c1_dem"], "ui/cam_glide_01", -16.5, how="peak")
count("c1_arch", T["T_ARCH"], -9, [spread_x(i, 6) for i in range(6)], 2.0, "light_on")
stamp("c1_q", B["c1_rua"] + 0.25, -8.5, bgm_drop_before_ms=180, bgm_drop_db=-24)

# ================================================================ chương 2
c2 = CH["c2"]["start"]
hero("c2_scan", c2 - 0.1, "ui_sfx/blueprint_unroll", -10, how="start", group="c2_scan")
ui("c2_dim", B["c2_dai"] - 0.15, "ui_sfx/ruler_zip", -11, 420, "start")  # thước kéo suốt lúc số chạy, không gõ từng số
count("c2_built", [T["T_BUILT"][i] + 0.35 for i in (1, 3, 5)], -12, [spread_x(i, 6, 860, 260) for i in (1, 3, 5)])
ui("c2_lens_out", B["c2_gac"] - 0.1, "ui_sfx/cross_section_whoosh", -16, how="start")
ui("c2_pier", T["T_PIER"][4], "own/concrete_thud", -13)
for i, (t, x) in enumerate(zip(T["T_ABUT"], (250, 840))):
    ui(f"c2_abut_{i + 1}", t, "own/concrete_thud", -13, x)
count("c2_six", [T["T_SPAN"][5]], -7, [540], 0)
ui("c2_lens_in", B["c2_moi_nhip"] - 0.06, "ui_sfx/blueprint_unroll", -15, how="start")
ui("c2_67_zip", B["c2_moi_nhip"] + 0.12, "ui_sfx/ruler_zip", -13, how="start")
hero("c2_split", B["c2_nhip_nao"] + 0.1, "ui_sfx/cross_section_whoosh", -11.5, how="peak", group="c2_split")
count("c2_ring", [B["c2_hai_vong"], B["c2_hai_vong"] + 0.25], -10, [760, 380], 0)
ui("c2_vay_card", B["c2_vay"], "ui_sfx/paper_card_slide", -15, 330)
ui("c2_vai_card", B["c2_vai"], "ui_sfx/paper_card_slide", -15, 770, pitch_jitter=0.6)
ui("c2_vi_line", B["c2_vi"] + 0.05, "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c2_fly", B["c2_nhan"] - 0.05, "ui/cam_glide_02", -16, how="peak")
count("c2_vay", T["T_VAY"][1::2], -9, [spread_x(i, 6, 350, 730) for i in range(6)], 0, "light_on")  # 12 vày sáng lên theo 6 cặp
hero("c2_12_riser", B["c2_12"] - 0.06, "ui_sfx/soft_riser", -13, how="peak", group="c2_12")
stamp("c2_12", B["c2_12"] - 0.04, -6.5, bgm_drop_before_ms=220, bgm_drop_db=-26)

# ================================================================ chương 3
c3 = CH["c3"]["start"]
hero("c3_page", c3 + 0.02, "ui_sfx/archival_folder_flip", -8.5, how="peak", group="c3_page")
wrong = say("ep01-c3-di-ban", "đếm nhầm")
ui("c3_wrong_ring", wrong - 0.05, "ui_sfx/highlighter_marker_swipe", -13, how="start")
hero("c3_no", B["c3_khong"], "impact_sfx/stamp_sub_thump", -9.5, group="c3_no", bgm_drop_before_ms=160, bgm_drop_db=-22)
ui("c3_flip_1", B["c3_ca_dao"] + 0.45, "ui_sfx/archival_folder_flip", -11.5, how="peak")
for k in ("c3_12vai", "c3_6nhip"):
    ui(f"{k}_mark", B[k], "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c3_flip_2", B["c3_cau2"] + 0.15, "ui_sfx/archival_folder_flip", -11.5, how="peak")
ui("c3_2_mark", say("ep01-c3-di-ban", "sáu nhịp bến"), "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c3_leave", B["c3_ts"] - 0.1, "ui/cam_glide_03", -15, how="peak")
ui("c3_ts_card", B["c3_ts"] + 0.02, "ui_sfx/paper_card_slide", -12)
ui("c3_cards", B["c3_biet"] - 0.04, "ui_sfx/paper_card_slide", -13)
hero("c3_swap", B["c3_dao"] + 0.02, "impact_sfx/whoosh_in", -9.5, how="start", group="c3_swap", bgm_drop_before_ms=260, bgm_drop_db=-24)
hero("c3_swap_paper", B["c3_dao"] + 0.1, "ui_sfx/archival_folder_flip", -14, how="start", group="c3_swap")
for k, t, x in (("6", B["c3_6vai"] + 0.15, 292), ("12", B["c3_12nhip"], 788)):  # hai thẻ giấy đã đổi chỗ, đáp xuống
    tap(f"c3_land_{k}", t, -12, x)
ui("c3_tai_note", B["c3_tai"], "own/rhyme_2", -14, 330)  # "thuận tai, dễ bắt vần": mi về rê
ui("c3_van_note", B["c3_van"], "own/rhyme_1", -14, 700)

# ================================================================ chương 4
c4 = CH["c4"]["start"]
hero("c4_far", c4 - 0.12, "own/thunder_far", -10.5, how="start", group="c4_far")
ui("c4_wipe", c4 - 0.35, "ui/cam_glide_02", -14.5, how="start")
for i, t in enumerate(T["T_TEAR"]):
    ui(f"c4_tear_{i + 1}", t, "ui_sfx/paper_card_slide", -13, 540 - 40 * i, pitch_jitter=1.4)
hero("c4_day", B["c4_ngay"], "impact_sfx/stamp_sub_thump", -11, group="c4_day")
hero("c4_bao_crack", B["c4_bao"], "own/thunder_near", -6.0, 760, "start", group="c4_bao", bgm_drop_before_ms=180, bgm_drop_db=-24)
hero("c4_bao_rumble", B["c4_bao"], "impact_sfx/storm_1904_rumble", -8.5, how="start", group="c4_bao")
for i, t in enumerate(T["T_FALL"]):
    hero(f"c4_fall_{i + 1}", t, f"own/span_fall_{i + 1}", -9.0 + 0.5 * i, (690, 330, 850, 520)[i], "start", group="c4_fall")
hero("c4_fall_far", T["T_FALL"][3] + 0.1, "own/thunder_far", -12.5, 820, "start", group="c4_fall")
hero("c4_clear", B["c4_sua"], "ui_sfx/cross_section_whoosh", -13, how="peak", group="c4_clear")
count("c4_lift", [t + 0.5 for t in T["T_LIFT"]], -11, [spread_x(i, 4, 800, 300) for i in range(4)])
ui("c4_pour", B["c4_duc"] - 0.3, "own/concrete_pour", -9.5, how="start")
hero("c4_set", B["c4_moi_la"], "own/concrete_thud", -5, group="c4_set")
hero("c4_set_slam", B["c4_moi_la"], "impact_sfx/stamp_sub_thump", -10, group="c4_set")
hero("c4_scroll", B["c4_ke"] + 0.1, "ui_sfx/quill_scroll_open", -8, how="start", group="c4_scroll")
for i, t in enumerate(T["T_RHYME"]):  # moong, con, tròn: tiếng gảy trầm, mỗi vần một nốt
    hero(f"c4_rhyme_{i + 1}", t, f"own/rhyme_{i + 1}", -11.0, (760, 640, 560)[i], group=f"c4_rhyme_{i}")
for i, k in enumerate(("c4_l1", "c4_l2", "c4_l3", "c4_l4")):  # mỗi câu hát lật một khung tranh, tiếng nhỏ dưới giọng đọc
    ui(f"c4_panel_{i + 1}", B[k] - 0.06, "ui_sfx/paper_card_slide", -17, (400, 680)[i % 2], pitch_jitter=0.8)
hero("c4_xm2_sub", B["c4_xi_moong"], "impact_sfx/stamp_sub_thump", -9.5, group="c4_xm2")

# ================================================================ chương 5
c5 = CH["c5"]["start"]
ui("c5_iris_in", c5 - 0.02, "impact_sfx/whoosh_in", -13, how="peak")
hero("c5_sign_1", B["c5_truong"], "own/concrete_thud", -8, 400, group="c5_sign_1")  # tấm thứ nhất là bia đá
hero("c5_sign_2", B["c5_trang"], "own/span_set_2", -7, 700, group="c5_sign_2")  # tấm thứ hai là khung thép
ui("c5_vs", B["c5_ten"], "ui_sfx/paper_card_slide", -13)
stamp("c5_next", B["c5_tap2"] - 0.04, -7.5, bgm_drop_before_ms=220, bgm_drop_db=-24)

# ================================================================ nền: quang cảnh & nhạc nền
def bed(cid, a, b, name, gain, fi=0.4, fo=0.5):
    """a, b tính theo lời đọc; None = đầu video / hết video."""
    return {"id": cid, "anchor": "abs", "start_s": 0.0 if a is None else round(a + INTRO, 3), "end_s": "auto" if b is None else round(b + INTRO, 3), "asset": asset(name), "gain_db": gain, "fade_in_s": fi, "fade_out_s": fo}


AMB = [  # côn trùng đêm là bản thu thật, tiếng đều; không dùng dế/chim tổng hợp vì nghe thành "bíp"
    bed("amb_night_1", None, c2 + 0.15, "ambience/night_field_insects_loop", -17, 0.25, 0.4),
    bed("amb_river_1", None, c4 + 0.2, "ambience/song_huong_soft_loop", -12, 0.3, 0.7),
    bed("amb_wind_3", c3 - 0.2, c4 + 0.1, "ambience/wind_golden_loop", -15, 0.5, 0.5),
    bed("amb_storm_wind", c4 - 0.25, B["c4_sua"] + 0.3, "own/storm_wind_loop", -7.5, 1.0, 0.4),
    bed("amb_storm_rain", c4 + 0.15, B["c4_sua"] + 0.25, "ambience/hue_rain_light_loop", -8.5, 1.2, 0.4),
    bed("amb_river_2", B["c4_sua"], None, "ambience/song_huong_soft_loop", -12, 0.5, 1.2),
    bed("amb_wind_4", B["c4_ke"], c5 + 0.1, "ambience/wind_golden_loop", -16, 0.5, 0.4),
    bed("amb_night_5", c5 - 0.05, None, "ambience/night_field_insects_loop", -16, 0.4, 1.2),
]
BGM = [bed("bgm_score", None, None, "own/score", 0.0, 0.02, 0.6)]  # đã cân độ to và ghim nhịp theo chương trong tools/build_score.py


# ================================================================ giữ lời đọc luôn rõ
VOICE = "episodes/ep01/out/ep01_vo.wav"
GUARD_DB, GUARD_MAX, CELL = 3.0, {"hero": 4.5, "ui": 6.0}, 0.01  # giọng hơn tổng hiệu ứng chừng này; mỗi tiếng hạ tối đa ngần kia


@lru_cache(None)
def speech_power(rel: str) -> np.ndarray:
    """Năng lượng dải tiếng nói (500–4000 Hz) theo từng ô 10 ms."""
    x, sr = sf.read(PROJECT / rel, dtype="float64", always_2d=True)
    y = sosfiltfilt(butter(4, [500, 4000], "band", fs=sr, output="sos"), np.pad(x.mean(1), sr // 50))[sr // 50 : -(sr // 50)] ** 2
    n = int(CELL * sr)
    return np.pad(y, (0, -len(y) % n)).reshape(-1, n).mean(1)


def guard_voice() -> dict[str, float]:
    """Tiếng hiệu ứng nào đè lên một từ trong dải tiếng nói thì hạ vừa đủ để nghe ra từ đó. Trả về {id: số dB đã hạ}."""
    voice, cues = speech_power(VOICE), [(c, "hero") for c in HERO] + [(c, "ui") for c in UI]
    words = []
    for w in VO["words"]:
        a, b = int(w["s"] / CELL), max(int(w["s"] / CELL) + 1, int(w["e"] / CELL))
        seg = voice[a:b]
        words.append((a, seg, seg > 0.05 * seg.max()))
    share = np.zeros((len(cues), len(words)))  # năng lượng mỗi tiếng rơi vào mỗi từ
    for i, (c, _) in enumerate(cues):
        p, at = speech_power(c["asset"]) * 10 ** (c["gain_db"] / 10), round(c["time_s"] / CELL)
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
        step = np.where(blame, over, 0).max(1)
        new = np.maximum(cut - step, [-GUARD_MAX[k] for _, k in cues])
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


def apply_guard() -> int:
    old = EP / "audio_cue_sheet.json"
    if (PROJECT / VOICE).is_file():
        trims = guard_voice()
    else:  # máy chưa có file giọng (không nằm trong Git): giữ mức đã tính lần trước
        rows = json.loads(old.read_text(encoding="utf-8")) if old.is_file() else {}
        trims = {c["id"]: c["extensions"]["voiceGuardDb"] for k in ("bus2_hero_sfx", "bus3_ui_sfx") for c in rows.get(k, []) if "voiceGuardDb" in c.get("extensions", {})}
    for c in HERO + UI:
        if trims.get(c["id"]):
            c["gain_db"] += trims[c["id"]]
            c["extensions"] = {"voiceGuardDb": trims[c["id"]]}
    return len(trims)


TRIMMED = apply_guard()
SHEET = {
    "_doc": "hue-3d ep01 v3.2, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py từ counts.ts, beats.ts và vo_timing.json.",
    "episode_id": "ep01",
    "bus1_vo": {"asset": VOICE, "start_s": 0.0, "gain_db": 0.0},
    "bus2_hero_sfx": sorted(HERO, key=lambda c: c["time_s"]),
    "bus3_ui_sfx": sorted(UI, key=lambda c: c["time_s"]),
    "bus4_ambience": AMB,
    "bus5_bgm": BGM,
}


def main() -> int:
    out = EP / "audio_cue_sheet.json"
    missing = sorted({c["asset"] for c in HERO + UI + AMB + BGM if not (PROJECT / c["asset"]).is_file()})
    ids = [c["id"] for c in HERO + UI + AMB + BGM]
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if missing or dup:
        print("Thiếu file:", missing, "| Trùng id:", dup)
        return 1
    text = json.dumps(SHEET, ensure_ascii=False, indent=1) + "\n"
    if "--check" in sys.argv:
        same = out.is_file() and out.read_text(encoding="utf-8") == text
        print("Bảng cue khớp với script" if same else "Bảng cue đã cũ: chạy lại build_cues.py")
        return 0 if same else 1
    out.write_text(text, encoding="utf-8", newline="\n")
    print(f"{len(HERO)} tiếng nhấn, {len(UI)} tiếng nhỏ, {len(AMB)} lớp quang cảnh, {len(BGM)} đoạn nhạc; {TRIMMED} tiếng đã hạ để giữ lời đọc -> {out.relative_to(PROJECT)}")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
