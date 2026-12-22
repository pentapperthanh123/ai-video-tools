"""EP01: sinh audio_cue_sheet.json (5 lớp) từ đúng các mốc mà hình đang dùng.

Cold-open 0.00s (INTRO = 0.0), BGM có tiết tấu rõ ràng theo 5 chương, sidechain + micro-drops đúng beat.
Chạy:  python projects/hue-3d/episodes/ep01/tools/build_cues.py [--check]
"""
from __future__ import annotations

import json
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf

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


# ================================================================ chương 1 (0.00s cold open!)
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
for i, w in enumerate([w for w in VO["words"] if w["scene"] == "ep01-c1-hook"][:8]):
    ui(f"c1_word_{i + 1}", w["s"], f"ui/{['label_pop_soft', 'label_pop_soft_02', 'label_pop_soft_03'][i % 3]}", -16 if i in (3, 4) else -19, spread_x(i % 4, 4))
hero("c1_vai_sub", B["c1_vai"], "impact_sfx/stamp_sub_thump", -11, group="c1_vai")
hero("c1_nhip_sub", B["c1_nhip"], "impact_sfx/stamp_sub_thump", -12.5, group="c1_nhip")
ui("c1_cut", B["c1_dem"], "ui/cam_glide_01", -16.5, how="peak")
for i, t in enumerate(T["T_ARCH"]):
    ui(f"c1_arch_{i + 1}", t, f"ui_sfx/count_pop_0{i + 1}", -12.0, spread_x(i, 6))
for i in range(6):
    ui(f"c1_ask_{i + 1}", B["c1_rua"] - 0.05 + i * 0.06, f"ui_sfx/timeline_tick_0{i + 1}", -18, spread_x(i, 6))
stamp("c1_q", B["c1_rua"] + 0.25, -8.5, bgm_drop_before_ms=180, bgm_drop_db=-24)

# ================================================================ chương 2
c2 = CH["c2"]["start"]
hero("c2_scan", c2 - 0.1, "ui_sfx/blueprint_unroll", -10, how="start", group="c2_scan")
for i, k in enumerate(("c2_thep", "c2_luoc", "c2_song")):
    ui(f"{k}_cell", B[k], f"ui_sfx/timeline_tick_0{2 * i + 1}", -13, spread_x(i, 3))
ui("c2_dim", B["c2_dai"] - 0.15, "ui_sfx/ruler_zip", -11, 420, "start")
n = 9
for i in range(n):
    ui(f"c2_roll_{i + 1}", B["c2_dai"] + (B["c2_dai_xong"] - 0.22 - B["c2_dai"]) * (i / n) ** 1.35, f"ui_sfx/timeline_tick_0{i % 6 + 1}", -19.5, 400)
ui("c2_len_lock", B["c2_dai_xong"] - 0.22, "impact_sfx/ding_winner_chime", -14, 400)
ui("c2_cut_years", B["c2_hop_dong"], "ui/cam_glide_02", -17, how="peak")
ui("c2_1897_tap", B["c2_1897"], "ui_sfx/dossier_tap_02", -13, 260)
for i, t in enumerate(T["T_BUILT"]):
    ui(f"c2_built_{i + 1}", t + 0.35, f"impact_sfx/rivet_hammer_hit_0{i % 3 + 1}", -16 if i % 2 else -14, spread_x(i, 6, 860, 260), pitch_jitter=0.8)
ui("c2_1900_chime", B["c2_1900"], "ui_sfx/timeline_active_chime", -13.5, 820)
ui("c2_vua_pop", B["c2_vua"] - 0.05, "ui/label_pop_soft", -15.5)
ui("c2_lens_out", B["c2_gac"] - 0.1, "ui_sfx/cross_section_whoosh", -16, how="start")
for i, t in enumerate(T["T_PIER"]):
    ui(f"c2_pier_{i + 1}", t, f"ui_sfx/count_pop_0{i + 1}", -11, spread_x(i, 5))
for i, t in enumerate(T["T_ABUT"]):
    ui(f"c2_abut_{i + 1}", t, "ui_sfx/dossier_tap_02", -9.5, (250, 840)[i], group=f"c2_abut_{i}")
    ui(f"c2_abut_low_{i + 1}", t, "impact_sfx/stamp_sub_thump", -12, (250, 840)[i], group=f"c2_abut_{i}")
for i, t in enumerate(T["T_SPAN"]):
    ui(f"c2_span_{i + 1}", t, f"ui_sfx/timeline_tick_0{i + 1}", -11.5, spread_x(i, 6))
hero("c2_six", B["c2_sau_nhip"] + 0.55, "ui_sfx/timeline_active_chime", -12, group="c2_six")
ui("c2_lens_in", B["c2_moi_nhip"] - 0.06, "ui_sfx/blueprint_unroll", -15, how="start")
ui("c2_67_zip", B["c2_moi_nhip"] + 0.22, "ui_sfx/ruler_zip", -13, how="start")
ui("c2_67_pop", B["c2_67"] - 0.05, "ui_sfx/count_pop_03", -13)
ui("c2_6m_cut", B["c2_mat_cau"], "ui/cam_glide_03", -17, how="peak")
ui("c2_6m_zip", B["c2_mat_cau"] + 0.18, "ui_sfx/ruler_zip", -14, how="start", pitch_jitter=0.6)
ui("c2_6m_pop", B["c2_6m"] - 0.05, "ui_sfx/count_pop_05", -13)
ui("c2_side_out", B["c2_ngo"] - 0.05, "ui/cam_glide_01", -15, how="start")
hero("c2_split", B["c2_nhip_nao"] + 0.1, "ui_sfx/cross_section_whoosh", -11.5, how="peak", group="c2_split")
ui("c2_ring_1", B["c2_hai_vong"], "ui/span_light_01", -13.5, 760)
ui("c2_ring_2", B["c2_hai_vong"] + 0.25, "ui/span_light_04", -13.5, 380)
ui("c2_vay_pop", B["c2_vay"], "ui_sfx/count_pop_01", -11.5, 330)
ui("c2_vai_pop", B["c2_vai"], "ui_sfx/count_pop_03", -11.5, 770)
ui("c2_vi_pop", B["c2_vi"], "ui_sfx/count_pop_06", -11.5)
ui("c2_vi_line", B["c2_vi"] + 0.12, "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c2_fly", B["c2_nhan"] - 0.05, "ui/cam_glide_02", -16, how="peak")
for i, t in enumerate(T["T_VAY"]):
    ui(f"c2_vay_{i + 1}", t, f"ui/{['label_pop_soft', 'label_pop_soft_02', 'label_pop_soft_03'][i % 3] if i % 2 else 'span_light_0' + str((i // 2) + 1)}", -12.5 if i % 2 else -14, 350 if i % 2 else 730)
hero("c2_12_riser", B["c2_12"] - 0.06, "ui_sfx/soft_riser", -13, how="peak", group="c2_12")
stamp("c2_12", B["c2_12"] - 0.04, -6.5, bgm_drop_before_ms=220, bgm_drop_db=-26)
hero("c2_12_ding", B["c2_12"] + 0.05, "impact_sfx/ding_winner_chime", -10, group="c2_12")

# ================================================================ chương 3
c3 = CH["c3"]["start"]
hero("c3_page", c3 + 0.02, "ui_sfx/archival_folder_flip", -8.5, how="peak", group="c3_page")
hero("c3_page_air", c3 - 0.05, "ui_sfx/cross_section_whoosh", -14.5, how="peak", group="c3_page")
ui("c3_page_land", c3 + 0.3, "ui_sfx/paper_card_slide", -13.5, 420)
wrong = say("ep01-c3-di-ban", "đếm nhầm")
ui("c3_wrong_ring", wrong - 0.05, "ui_sfx/highlighter_marker_swipe", -13, how="start")
ui("c3_wrong_pop", wrong, "ui_sfx/mascot_pop", -14, 760)
stamp("c3_no", B["c3_khong"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-22)
ui("c3_down", B["c3_ca_dao"], "ui_sfx/paper_card_slide", -14, 420)
ui("c3_flip_1", B["c3_ca_dao"] + 0.45, "ui_sfx/archival_folder_flip", -11.5, how="peak")
for k, i in (("c3_12vai", 3), ("c3_6nhip", 5)):
    ui(f"{k}_mark", B[k], "ui_sfx/highlighter_marker_swipe", -14, how="start")
    ui(f"{k}_tick", B[k] + 0.25, f"ui_sfx/count_pop_0{i}", -13.5, 400 if i == 3 else 690)
ui("c3_flip_2", B["c3_cau2"] + 0.15, "ui_sfx/archival_folder_flip", -11.5, how="peak")
six = say("ep01-c3-di-ban", "sáu nhịp bến")
ui("c3_2_mark", six, "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c3_2_tick", six + 0.25, "ui_sfx/count_pop_05", -13.5)
ui("c3_leave", B["c3_ts"] - 0.1, "ui/cam_glide_03", -15, how="peak")
ui("c3_ts_card", B["c3_ts"] + 0.02, "ui_sfx/paper_card_slide", -12)
ui("c3_ts_tap", B["c3_ts"] + 0.05, "ui_sfx/dossier_tap_01", -14)
for i, x in enumerate((292, 788)):
    ui(f"c3_card_{i + 1}", B["c3_biet"] - 0.1 + 0.12 * i, "ui_sfx/paper_card_slide", -14, x, pitch_jitter=0.6)
hero("c3_swap", B["c3_dao"] + 0.02, "impact_sfx/whoosh_in", -7.5, how="start", group="c3_swap", bgm_drop_before_ms=340, bgm_drop_db=-34)
hero("c3_swap_zip", B["c3_dao"], "ui_sfx/ruler_zip", -10.5, how="start", group="c3_swap")
hero("c3_swap_paper", B["c3_dao"] + 0.1, "ui_sfx/archival_folder_flip", -14, how="start", group="c3_swap")
hero("c3_land_6", B["c3_6vai"] + 0.15, "impact_sfx/stamp_sub_thump", -9.5, 292, group="c3_land_6")
ui("c3_land_6_pop", B["c3_6vai"] + 0.15, "ui_sfx/count_pop_06", -13, 292)
hero("c3_land_12", B["c3_12nhip"], "impact_sfx/stamp_sub_thump", -9.5, 788, group="c3_land_12")
ui("c3_land_12_pop", B["c3_12nhip"], "ui_sfx/count_pop_02", -13, 788)
ui("c3_tai_note", B["c3_tai"], "own/rhyme_1", -13, 330)
ui("c3_van_note", B["c3_van"], "own/rhyme_3", -13, 700)

# ================================================================ chương 4
c4 = CH["c4"]["start"]
hero("c4_far", c4 - 0.12, "own/thunder_far", -10.5, how="start", group="c4_far")
ui("c4_wipe", c4 - 0.35, "ui/cam_glide_02", -14.5, how="start")
for i, t in enumerate(T["T_TEAR"]):
    ui(f"c4_tear_{i + 1}", t, "ui_sfx/paper_card_slide", -10.5, 540 - 40 * i, pitch_jitter=1.4)
    ui(f"c4_flutter_{i + 1}", t + 0.1, "ui/cloth_swish_02", -16.5, 300, pitch_jitter=1.5)
hero("c4_day", B["c4_ngay"], "impact_sfx/stamp_sub_thump", -11, group="c4_day")
hero("c4_bao_crack", B["c4_bao"], "own/thunder_near", -6.0, 760, "start", group="c4_bao", bgm_drop_before_ms=180, bgm_drop_db=-24)
hero("c4_bao_rumble", B["c4_bao"], "impact_sfx/storm_1904_rumble", -8.5, how="start", group="c4_bao")
hero("c4_bao_stamp", B["c4_cuon"] - 0.25, "impact_sfx/rubber_stamp_slam", -9.5, group="c4_bao_stamp")
for i, t in enumerate(T["T_FALL"]):
    hero(f"c4_fall_{i + 1}", t, f"own/span_fall_{i + 1}", -9.0 + 0.5 * i, (690, 330, 850, 520)[i], "start", group="c4_fall")
hero("c4_fall_far", T["T_FALL"][3] + 0.1, "own/thunder_far", -12.5, 820, "start", group="c4_fall")
hero("c4_clear", B["c4_sua"], "ui_sfx/cross_section_whoosh", -13, how="peak", group="c4_clear")
ui("c4_1905", B["c4_sua"] + 0.25, "ui_sfx/timeline_tick_02", -13)
ui("c4_1906_chime", B["c4_1906"] + 0.15, "ui_sfx/timeline_active_chime", -13)
for i, t in enumerate(T["T_LIFT"]):
    ui(f"c4_lift_{i + 1}", t + 0.5, f"impact_sfx/rivet_hammer_hit_0{i % 3 + 1}", -14, spread_x(i, 4, 800, 300), pitch_jitter=0.8)
ui("c4_wood", say("ep01-c4-duc-lai", "ván"), "ui_sfx/dossier_tap_02", -12, 640)
ui("c4_pour", B["c4_duc"] - 0.3, "own/concrete_pour", -9.5, how="start")
ui("c4_be_tong", say("ep01-c4-duc-lai", "bê tông"), "ui/label_pop_soft", -15, 420)
ui("c4_thep", B["c4_cot_thep"], "impact_sfx/rivet_hammer_hit_02", -13, 520)
hero("c4_set", B["c4_moi_la"], "own/concrete_thud", -5, group="c4_set")
hero("c4_set_slam", B["c4_moi_la"], "impact_sfx/stamp_sub_thump", -10, group="c4_set")
for i, d in enumerate((0.1, 0.26)):
    ui(f"c4_cut_{i + 1}", B["c4_moi_la"] + d, f"ui_sfx/count_pop_0{2 + 2 * i}", -15, (330, 720)[i])
ui("c4_new", say("ep01-c4-duc-lai", "mới tinh"), "ui_sfx/dossier_tap_02", -10.5, 800)
hero("c4_scroll", B["c4_ke"] + 0.1, "ui_sfx/quill_scroll_open", -8, how="start", group="c4_scroll")
ui("c4_scroll_end", B["c4_ke"] + 0.75, "ui_sfx/dossier_tap_01", -16)
for i, t in enumerate(T["T_RHYME"]):
    hero(f"c4_rhyme_{i + 1}", t, f"own/rhyme_{i + 1}", -9.0, (760, 640, 560)[i], group=f"c4_rhyme_{i}")
    if i < 2:
        ui(f"c4_run_{i + 1}", t + 0.25, "ui_sfx/glass_glint", -17.5, 700, "start")
ui("c4_xm", B["c4_xi_mang"], "ui_sfx/dossier_tap_02", -12)
ui("c4_chech", say("ep01-c4-van", "đọc chệch"), "ui_sfx/ruler_zip", -14, how="start")
hero("c4_xm2", B["c4_xi_moong"], "own/rhyme_1", -9.5, group="c4_xm2")
hero("c4_xm2_sub", B["c4_xi_moong"], "impact_sfx/stamp_sub_thump", -11.5, group="c4_xm2")
hero("c4_con2", B["c4_chu_con"], "own/rhyme_2", -9.5, 300, group="c4_con2")
hero("c4_tron2", B["c4_chu_tron"], "own/rhyme_3", -9.5, 740, group="c4_tron2")

# ================================================================ chương 5
c5 = CH["c5"]["start"]
ui("c5_iris_in", c5 - 0.02, "impact_sfx/whoosh_in", -13, how="peak")
ui("c5_lamps", c5 + 0.05, "ui/span_light_02", -13.5)
stamp("c5_not", say("ep01-c5-tap-2", "chưa hết đâu"), -10.5, sub=False)
ui("c5_one", B["c5_mot_cau"], "ui_sfx/count_pop_01", -11.5)
ui("c5_two_a", B["c5_hai_bien"], "ui_sfx/count_pop_02", -11.5, 400)
ui("c5_two_b", B["c5_hai_bien"] + 0.13, "ui_sfx/count_pop_04", -11.5, 680)
hero("c5_sign_1", B["c5_truong"], "impact_sfx/rivet_hammer_hit_01", -10, 400, group="c5_sign_1")
hero("c5_sign_1_low", B["c5_truong"], "own/concrete_thud", -12, 400, group="c5_sign_1")
hero("c5_sign_2", B["c5_trang"], "impact_sfx/rivet_hammer_hit_03", -10, 700, group="c5_sign_2")
hero("c5_sign_2_low", B["c5_trang"], "ui_sfx/dossier_tap_02", -11, 700, group="c5_sign_2")
ui("c5_vs_a", B["c5_ten"], "ui_sfx/paper_card_slide", -13, 330)
ui("c5_vs_b", B["c5_ten"] + 0.12, "ui_sfx/paper_card_slide", -13, 740, pitch_jitter=0.8)
stamp("c5_which", say("ep01-c5-tap-2", "tên mô"), -10.5, sub=False)
stamp("c5_next", B["c5_tap2"] - 0.04, -6.5, bgm_drop_before_ms=420, bgm_drop_db=-36)
hero("c5_next_chime", B["c5_tap2"] + 0.04, "impact_sfx/ding_winner_chime", -10.0, group="c5_next")


# ================================================================ nền: quang cảnh & nhạc nền có nhịp (grooves CC0)
def bed(cid, a, b, name, gain, fi=0.4, fo=0.5):
    """a, b tính theo lời đọc; None = đầu video / hết video."""
    return {"id": cid, "anchor": "abs", "start_s": 0.0 if a is None else round(a + INTRO, 3), "end_s": "auto" if b is None else round(b + INTRO, 3), "asset": asset(name), "gain_db": gain, "fade_in_s": fi, "fade_out_s": fo}


AMB = [
    bed("amb_night_1", None, c2 + 0.15, "ambience/night_river_insects_loop", -15, 0.25, 0.4),
    bed("amb_river_1", None, c4 + 0.2, "ambience/song_huong_soft_loop", -12, 0.3, 0.7),
    bed("amb_day_1", c2 - 0.1, c3 + 0.2, "ambience/day_river_birds_loop", -16, 0.5, 0.5),
    bed("amb_wind_3", c3 - 0.2, c4 + 0.1, "ambience/wind_golden_loop", -15, 0.5, 0.5),
    bed("amb_storm_wind", c4 - 0.25, B["c4_sua"] + 0.3, "own/storm_wind_loop", -7.5, 1.0, 0.4),
    bed("amb_storm_rain", c4 + 0.15, B["c4_sua"] + 0.25, "ambience/hue_rain_light_loop", -8.5, 1.2, 0.4),
    bed("amb_river_2", B["c4_sua"], None, "ambience/song_huong_soft_loop", -12, 0.5, 1.2),
    bed("amb_day_2", B["c4_sua"], B["c4_ke"] + 0.2, "ambience/day_river_birds_loop", -16, 0.5, 0.5),
    bed("amb_wind_4", B["c4_ke"], c5 + 0.1, "ambience/wind_golden_loop", -16, 0.5, 0.4),
    bed("amb_night_5", c5 - 0.05, None, "ambience/night_river_insects_loop", -14, 0.4, 1.2),
]
BGM = [
    bed("bgm_hook_groove", None, c3 + 0.1, "bgm/bgm_groove_cinematic", -5.0, 0.15, 0.5),
    bed("bgm_folk_guitar", c3 - 0.05, c4 + 0.1, "bgm/bgm_story_guitar", -6.0, 0.5, 0.6),
    bed("bgm_storm", c4 - 0.05, B["c4_sua"] + 0.3, "bgm/bgm_tension_storm", -0.5, 0.4, 0.4),
    bed("bgm_rebuild_upbeat", B["c4_sua"], c5 + 0.1, "bgm/bgm_uplifting_beat", -5.5, 0.5, 0.5),
    bed("bgm_outro_groove", c5, None, "bgm/bgm_groove_cinematic", -4.5, 0.4, 1.2),
]

SHEET = {
    "_doc": "hue-3d ep01 v3, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py từ counts.ts, beats.ts và vo_timing.json.",
    "episode_id": "ep01",
    "bus1_vo": {"asset": "episodes/ep01/out/ep01_vo.wav", "start_s": 0.0, "gain_db": 0.0},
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
    print(f"{len(HERO)} tiếng nhấn, {len(UI)} tiếng nhỏ, {len(AMB)} lớp quang cảnh, {len(BGM)} đoạn nhạc -> {out.relative_to(PROJECT)}")
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
