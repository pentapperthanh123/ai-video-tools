"""EP02: sinh audio_cue_sheet.json (5 lớp) từ đúng các mốc mà hình đang dùng.

Luật chọn tiếng và cách tự giữ lời đọc luôn rõ nằm ở projects/hue-3d/scripts/episode_sound.py.
Chạy:  python projects/hue-3d/episodes/ep02/tools/build_cues.py [--check]
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))
STAMP = 0.05  # con dấu hiện ra rồi mới chạm giấy
RIGHT, LEFT = 760, 320  # biển bê tông bên phải, bảng sắt bên trái

# ================================================================ chương 1: hai tấm biển
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
ui("c1_ring", B["c1_bien"], "ui_sfx/highlighter_marker_swipe", -12, how="start")  # hai vòng khoanh tay
ui("c1_to_right", B["c1_phai"] - 0.06, "ui/cam_glide_01", -16, 700, "peak")
hero("c1_truong", B["c1_truong"], "own/concrete_thud", -8, RIGHT, group="c1_truong")  # biển bê tông
ui("c1_to_left", B["c1_trai"] - 0.08, "impact_sfx/whoosh_in", -13, 380, "peak")
hero("c1_trang", B["c1_trang"], "own/span_set_2", -7, LEFT, group="c1_trang")  # bảng sắt
ui("c1_back", B["c1_hoi"] - 0.08, "ui/cam_glide_03", -16, how="peak")
stamp("c1_q", B["c1_goc"] - 0.22 + STAMP, -8, bgm_drop_before_ms=180, bgm_drop_db=-22)

# ================================================================ chương 2: xưởng đúc 1776
hero("c2_coin", C2, "own/coin_fly", -6.5, how="peak", group="c2_coin")
ui("c2_years", B["c2_1776"] + 0.35, "ui_sfx/soft_riser", -17, how="peak")  # năm chạy lùi
hero("c2_1776", B["c2_1776"] + 0.35, "impact_sfx/stamp_sub_thump", -11, group="c2_1776")
ui("c2_down", B["c2_trinh"] - 0.05, "ui/cam_glide_02", -16, how="peak")
hero("c2_hammer", T["T_HAMMER"][0], "own/bronze_hit", -8, 600, group="c2_hammer")
hero("c2_break", T["T_CRACK"], "own/bronze_break", -4, 580, group="c2_break", bgm_drop_before_ms=160, bgm_drop_db=-22)
hero("c2_break_sub", T["T_CRACK"], "impact_sfx/stamp_sub_thump", -8, group="c2_break")
hero("c2_flare", B["c2_nau"], "own/furnace_flare", -9, 560, group="c2_flare")
ui("c2_pour", T["T_POUR"][0], "own/molten_pour", -8, 480, "start")
hero("c2_rise", T["T_COIN"] + 0.02, "ui_sfx/cross_section_whoosh", -14, how="peak", group="c2_rise")
C.count("c2_char", T["T_CHAR"], -9, (540, 540, 720, 360), 2.0, "own/light_on")  # bốn chữ sáng lên theo lời đọc
a, b = T["T_STRINGS"]
for i in range(5):  # năm xâu tiền thả xuống chiếu
    ui(f"c2_string_{i + 1}", a + 0.12 + (b - a - 0.2) * i / 4, f"own/coins_drop_{i % 3 + 1}", -12, (420, 640, 500, 700, 560)[i], pitch_jitter=0.6)
ui("c2_up", B["c2_xuong"] - 0.05, "ui/cam_glide_01", -16, how="peak")
hero("c2_name", B["c2_truong"], "impact_sfx/stamp_sub_thump", -11.5, group="c2_name")
hero("c2_down_sheds", T["T_GONE"][0] - 0.05, "own/sheds_down", -12.5, 640, "start", group="c2_down_sheds")
a, b = T["T_FERRY"]
for i in range(3):  # đò cập bến: ba nhịp chèo
    ui(f"c2_oar_{i + 1}", a + 0.35 + (b - a - 0.75) * i / 2, f"own/oar_{i + 1}", -11, (420, 450, 480)[i])
ui("c2_bridge", B["c2_cau"] - 0.12, "ui/cam_glide_02", -16, how="peak")
C.count("c2_span", [T["T_SPAN"][i] + 0.24 for i in (1, 3, 5)], -9, (720, 540, 360))  # sáu nhịp, hai nhịp một tiếng

# ================================================================ chương 3: tên trên giấy tờ
hero("c3_page", C3, "ui_sfx/archival_folder_flip", -8.5, how="peak", group="c3_page")
ui("c3_list", B["c3_giay"], "ui_sfx/paper_card_slide", -15)
for i, t in enumerate(T["T_STRIKE"]):  # bút gạch ngang tên cũ
    ui(f"c3_strike_{i + 1}", t, "ui_sfx/highlighter_marker_swipe", -11, 620, "start")
hero("c3_exile", B["c3_day"] - 0.05, "impact_sfx/storm_1904_rumble", -11.5, how="start", group="c3_exile")
ui("c3_1945", B["c3_45"] - 0.12, "ui/cam_glide_03", -16, how="peak")
ui("c3_shrink", B["c3_hue"] - 0.1, "ui_sfx/paper_card_slide", -14)
ui("c3_grow", B["c3_75"] - 0.1, "ui_sfx/paper_card_slide", -14)
ui("c3_folk_card", B["c3_dan"], "ui_sfx/paper_card_slide", -14, 330)
stamp("c3_ok", B["c3_chinh"] - 0.05 + STAMP, -8, 760, bgm_drop_before_ms=160, bgm_drop_db=-20)

# ================================================================ chương 4: vì sao "Tràng"
hero("c4_brush_1", C4 - 0.4, "own/brush_big_1", -8.5, 640, "start", group="c4_brush")
hero("c4_brush_2", C4 - 0.02, "own/brush_big_2", -10, 440, "start", group="c4_brush")
ui("c4_paper", B["c4_hai"], "ui_sfx/paper_card_slide", -14)
a, b = B["c4_hai"] + 0.1, B["c4_han"] + 0.25
for i in range(5):  # bút lông viết hai chữ Hán
    ui(f"c4_write_{i + 1}", a + (b - a) * i / 4, f"own/brush_dab_{i % 3 + 1}", -14, (330, 380, 430, 640, 720)[i], "peak", pitch_jitter=0.6)
ui("c4_read_1", B["c4_doc1"] - 0.1, "ui_sfx/highlighter_marker_swipe", -15, 330, "start")
ui("c4_read_2", B["c4_doc2"] - 0.1, "ui_sfx/highlighter_marker_swipe", -15, 760, "start")
ui("c4_hanoi", B["c4_hanoi"] - 0.05, "impact_sfx/whoosh_in", -14, how="peak")
hero("c4_sign", B["c4_hanoi"] + 0.12, "own/tin_plate", -11, group="c4_sign")  # biển phố đung đưa rồi đứng lại
ui("c4_lo_card", B["c4_lo"] - 0.96, "ui_sfx/paper_card_slide", -15)
ui("c4_back", B["c4_hue"] - 0.06, "ui/cam_glide_02", -16, how="peak")
hero("c4_steel", B["c4_sat"], "own/span_set_1", -7.5, 480, group="c4_steel")
hero("c4_archive", B["c4_khong"] - 0.55, "ui_sfx/quill_scroll_open", -8.5, how="start", group="c4_archive")
hero("c4_empty", B["c4_khong"], "impact_sfx/stamp_sub_thump", -12, group="c4_empty")

# ================================================================ chương 5: tên nào đúng
hero("c5_roller", C5, "own/roller", -9, how="peak", group="c5_roller")
ui("c5_card", B["c5_pta"] - 0.05, "ui_sfx/paper_card_slide", -15)
stamp("c5_right", B["c5_truong"] - 0.04 + STAMP, -7, bgm_drop_before_ms=200, bgm_drop_db=-24)
hero("c5_right_stone", B["c5_truong"] + 0.05, "own/concrete_thud", -12, RIGHT, group="c5_right")
ui("c5_night", B["c5_26"] - 0.06, "ui/cam_glide_01", -16, how="peak")
for i in range(4):  # thợ phun sơn, đúng bốn làn hơi trong hình
    ui(f"c5_spray_{i + 1}", B["c5_26"] + 0.25 + i * 0.36, f"own/spray_{i % 3 + 1}", -15, (420, 640)[i % 2])
hero("c5_coat", T["T_COAT"][0] - 0.05, "own/coat_sweep", -9, how="start", group="c5_coat")
hero("c5_news", B["c5_bao"], "ui_sfx/archival_folder_flip", -11, how="peak", group="c5_news")
hero("c5_no", B["c5_khong"] + 0.03, "impact_sfx/stamp_sub_thump", -9.5, group="c5_no")
ui("c5_both", B["c5_ra"] - 0.06, "ui/cam_glide_03", -16, how="peak")
hero("c5_two", B["c5_hai"], "impact_sfx/stamp_sub_thump", -9.5, group="c5_two")
hero("c5_two_steel", B["c5_hai"] + 0.02, "own/span_set_3", -11, LEFT, group="c5_two")
hero("c5_next", B["c5_t3"], "impact_sfx/stamp_sub_thump", -7.5, group="c5_next", bgm_drop_before_ms=200, bgm_drop_db=-22)
ui("c5_next_in", B["c5_t3"] - 0.06, "impact_sfx/whoosh_in", -13, how="peak")
ui("c5_next_card", B["c5_t3"], "ui_sfx/paper_card_slide", -11)
C.count("c5_walk", [B["c5_loi"] + 0.05, (B["c5_loi"] + B["c5_ngoai"]) / 2 + 0.05, B["c5_ngoai"] + 0.1], -12, (300, 540, 760), 1.0, "own/light_on")  # lối đi bộ sáng dần

# ================================================================ quang cảnh
river, wind, insects = "ambience/song_huong_soft_loop", "ambience/wind_golden_loop", "ambience/night_field_insects_loop"
bed("amb_river_1", None, C4 + 0.1, river, -12.5, 0.3, 0.6)
bed("amb_wind_1", None, C2 + 0.1, wind, -16, 0.3, 0.4)
bed("amb_fire_far", C2 + 0.1, B["c2_nau"], "own/furnace_loop", -23, 0.5, 0.2)
bed("amb_fire_near", B["c2_nau"] - 0.1, T["T_COIN"] + 0.3, "own/furnace_loop", -14, 0.15, 0.5)
bed("amb_fire_yard", T["T_COIN"], B["c2_nghi"] + 0.4, "own/furnace_loop", -23, 0.4, 0.5)
bed("amb_wind_3", C3 - 0.1, C4 - 0.1, wind, -15.5, 0.5, 0.5)
bed("amb_night_1", C4 - 0.05, B["c4_hai"] + 0.2, insects, -16, 0.4, 0.4)
bed("amb_river_4", C4 - 0.2, None, river, -13, 0.6, 1.2)
bed("amb_wind_4", B["c4_hanoi"] - 0.1, B["c4_hue"] + 0.1, wind, -16, 0.4, 0.4)
bed("amb_night_2", B["c4_hue"] - 0.1, C5 + 0.05, insects, -16, 0.4, 0.4)
bed("amb_night_3", B["c5_26"] - 0.1, B["c5_bao"] + 0.1, insects, -16, 0.4, 0.4)
bed("amb_wind_5", B["c5_bao"], None, wind, -16, 0.5, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep02, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py từ counts.ts, beats.ts và vo_timing.json."))
