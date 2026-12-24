"""EP01: sinh audio_cue_sheet.json (5 lớp) từ đúng các mốc mà hình đang dùng.

Luật chọn tiếng và cách tự giữ lời đọc luôn rõ nằm ở projects/hue-3d/scripts/episode_sound.py.
Chạy:  python projects/hue-3d/episodes/ep01/tools/build_cues.py [--check]
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed


def spread_x(i: int, n: int, a: float = 230, b: float = 850) -> float:
    return a + (b - a) * i / max(1, n - 1)


def tap(cid, t, gain=-17, x=540):
    ui(cid, t, "ui_sfx/dossier_tap_01", gain, x)


# ================================================================ chương 1
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
hero("c1_vai_sub", B["c1_vai"], "impact_sfx/stamp_sub_thump", -11, group="c1_vai")
hero("c1_nhip_sub", B["c1_nhip"], "impact_sfx/stamp_sub_thump", -12.5, group="c1_nhip")
ui("c1_cut", B["c1_dem"], "ui/cam_glide_01", -16.5, how="peak")
C.count("c1_arch", T["T_ARCH"], -9, [spread_x(i, 6) for i in range(6)], 2.0, "own/light_on")
stamp("c1_q", B["c1_rua"] + 0.25, -8.5, bgm_drop_before_ms=180, bgm_drop_db=-24)

# ================================================================ chương 2
c2 = CH["c2"]["start"]
hero("c2_scan", c2 - 0.1, "ui_sfx/blueprint_unroll", -10, how="start", group="c2_scan")
ui("c2_dim", B["c2_dai"] - 0.15, "ui_sfx/ruler_zip", -11, 420, "start")  # thước kéo suốt lúc số chạy, không gõ từng số
C.count("c2_built", [T["T_BUILT"][i] + 0.35 for i in (1, 3, 5)], -12, [spread_x(i, 6, 860, 260) for i in (1, 3, 5)])
ui("c2_lens_out", B["c2_gac"] - 0.1, "ui_sfx/cross_section_whoosh", -16, how="start")
ui("c2_pier", T["T_PIER"][4], "own/concrete_thud", -13)
for i, (t, x) in enumerate(zip(T["T_ABUT"], (250, 840))):
    ui(f"c2_abut_{i + 1}", t, "own/concrete_thud", -13, x)
C.count("c2_six", [T["T_SPAN"][5]], -7, [540], 0)
ui("c2_lens_in", B["c2_moi_nhip"] - 0.06, "ui_sfx/blueprint_unroll", -15, how="start")
ui("c2_67_zip", B["c2_moi_nhip"] + 0.12, "ui_sfx/ruler_zip", -13, how="start")
hero("c2_split", B["c2_nhip_nao"] + 0.1, "ui_sfx/cross_section_whoosh", -11.5, how="peak", group="c2_split")
C.count("c2_ring", [B["c2_hai_vong"], B["c2_hai_vong"] + 0.25], -10, [760, 380], 0)
ui("c2_vai_card", B["c2_vai"], "ui_sfx/paper_card_slide", -14)
ui("c2_vi_line", B["c2_vi"] + 0.05, "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c2_fly", B["c2_nhan"] - 0.05, "ui/cam_glide_02", -16, how="peak")
C.count("c2_vay", T["T_VAY"][1::2], -9, [spread_x(i, 6, 350, 730) for i in range(6)], 0, "own/light_on")  # 12 vài sáng lên theo 6 cặp
hero("c2_12_riser", B["c2_12"] - 0.06, "ui_sfx/soft_riser", -13, how="peak", group="c2_12")
stamp("c2_12", B["c2_12"] - 0.04, -6.5, bgm_drop_before_ms=220, bgm_drop_db=-26)

# ================================================================ chương 3
c3 = CH["c3"]["start"]
hero("c3_page", c3 + 0.02, "ui_sfx/archival_folder_flip", -8.5, how="peak", group="c3_page")
wrong = C.say("ep01-c3-di-ban", "đếm nhầm")
ui("c3_wrong_ring", wrong - 0.05, "ui_sfx/highlighter_marker_swipe", -13, how="start")
hero("c3_no", B["c3_khong"], "impact_sfx/stamp_sub_thump", -9.5, group="c3_no", bgm_drop_before_ms=160, bgm_drop_db=-22)
ui("c3_flip_1", B["c3_ca_dao"] + 0.45, "ui_sfx/archival_folder_flip", -11.5, how="peak")
for k in ("c3_12vai", "c3_6nhip"):
    ui(f"{k}_mark", B[k], "ui_sfx/highlighter_marker_swipe", -14, how="start")
ui("c3_flip_2", B["c3_cau2"] + 0.15, "ui_sfx/archival_folder_flip", -11.5, how="peak")
ui("c3_2_mark", C.say("ep01-c3-di-ban", "sáu nhịp bến"), "ui_sfx/highlighter_marker_swipe", -14, how="start")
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
C.count("c4_lift", [t + 0.5 for t in T["T_LIFT"]], -11, [spread_x(i, 4, 800, 300) for i in range(4)])
ui("c4_pour", B["c4_duc"] - 0.3, "own/concrete_pour", -9.5, how="start")
hero("c4_set", B["c4_moi_la"], "own/concrete_thud", -5, group="c4_set")
hero("c4_set_slam", B["c4_moi_la"], "impact_sfx/stamp_sub_thump", -10, group="c4_set")
hero("c4_scroll", B["c4_ke"] + 0.1, "ui_sfx/quill_scroll_open", -8, how="start", group="c4_scroll")
for i, t in enumerate(T["T_RHYME"]):  # moong, con, tròn: tiếng gảy trầm, mỗi vần một nốt
    hero(f"c4_rhyme_{i + 1}", t, f"own/rhyme_{i + 1}", -11.0, (760, 640, 560)[i], group=f"c4_rhyme_{i}")
for i, k in enumerate(("c4_l1", "c4_l2", "c4_l3", "c4_l4")):  # mỗi câu hát lật một khung tranh, tiếng nhỏ dưới giọng đọc
    ui(f"c4_panel_{i + 1}", B[k] - 0.06, "ui_sfx/paper_card_slide", -17, (400, 680)[i % 2], pitch_jitter=0.8)
hero("c4_xm2_sub", B["c4_xi_moong"], "impact_sfx/stamp_sub_thump", -9.5, group="c4_xm2")

# ================================================================ quang cảnh
# côn trùng đêm là bản thu thật, tiếng đều; không dùng dế/chim tổng hợp vì nghe thành "bíp"
bed("amb_night_1", None, c2 + 0.15, "ambience/night_field_insects_loop", -17, 0.25, 0.4)
bed("amb_river_1", None, c4 + 0.2, "ambience/song_huong_soft_loop", -12, 0.3, 0.7)
bed("amb_wind_3", c3 - 0.2, c4 + 0.1, "ambience/wind_golden_loop", -15, 0.5, 0.5)
bed("amb_storm_wind", c4 - 0.25, B["c4_sua"] + 0.3, "own/storm_wind_loop", -7.5, 1.0, 0.4)
bed("amb_storm_rain", c4 + 0.15, B["c4_sua"] + 0.25, "ambience/hue_rain_light_loop", -8.5, 1.2, 0.4)
bed("amb_river_2", B["c4_sua"], None, "ambience/song_huong_soft_loop", -12, 0.5, 1.2)
bed("amb_wind_4", B["c4_ke"], None, "ambience/wind_golden_loop", -16, 0.5, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep01, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py từ counts.ts, beats.ts và vo_timing.json."))
