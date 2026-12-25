"""Tập phụ: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Vật gì chuyển động trên hình thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C3, C4, C5 = CH["c3"]["start"], T["T_1937"], CH["c5"]["start"]
DESK = B["c1_truot"] - 1.5  # cắt từ cầu sang bàn hồ sơ
BACK = B["c3_chuaai"] - 2.07  # rời phòng màn hình, về giá vẽ trống

# Chương 1: gạch bỏ câu hỏi, đóng dấu trượt
hero("c1_open", 0.0, "ui/cam_glide_01", -13, how="start", group="c1_open")
ui("c1_strike", B["c1_khong"], "ui_sfx/highlighter_marker_swipe", -14, 540, "start")
ui("c1_desk", DESK, "own/dossier_slide_1", -13, 640, "start")
stamp("c1_fail", T["T_STAMP"][0], -8.5, 700)

# Chương 2: năm tập hồ sơ, dấu trúng thầu, tờ lịch, giao hợp đồng
hero("c2_page", T["T_ROOM"], "ui_sfx/paper_card_slide", -13, how="start", group="c2_page")
C.count("c2_doc", T["T_DOCS"], -12, (560, 420, 380, 720, 660), 1.5, "own/dossier_slide")
stamp("c2_win", T["T_STAMP"][1], -9, 700)
ui("c2_leaf", T["T_LEAF"][0], "own/leaf_fall", -11.5, 600, "start")
ui("c2_scroll", B["c2_ngay"] + 1.3, "ui_sfx/quill_scroll_open", -15, 540, "start")

# Chương 3: tìm trong chồng bị loại, bìa xoay ra tên cũ, bản vẽ lan đi
ui("c3_find", B["c3_dau"] - 0.35, "own/dossier_slide_2", -12.5, 700, "start")
hero("c3_turn", T["T_SPIN"][0], "own/cover_turn", -10, how="start", group="c3_turn")
stamp("c3_out", T["T_STAMP"][2], -9, 700)
C.count("c3_phone", T["T_PHONES"], -13, (560, 700, 300, 860, 260, 820, 640, 780), 1.0, "own/phone_set")
ui("c3_easel", BACK, "ui/cam_glide_02", -14, 540, "peak")

# Chương 4: đại tu 1937-1939 rồi sửa lần hai
hero("c4_in", C4, "ui/cam_glide_03", -13, how="peak", group="c4_in")
ui("c4_flip", T["T_FLIP"][0], "own/cover_turn", -12, 540, "start")
C.count("c4_rivet", T["T_RIVET"], -12, (620, 640, 620, 640), 0.0, "own/rivet_hit")
hero("c4_walk", T["T_WALK"][0], "own/walkway_slide", -9.5, how="start", group="c4_walk")
ui("c4_paint", T["T_PAINT"][0], "own/brush_sweep", -11.5, 480, "start")
ui("c4_fire", B["c4_hienluong"] - 0.95, "own/forge_fire", -14, 380, "start")
C.count("c4_smith", T["T_SMITH"], -12.5, (600, 600, 600), 0.0, "own/anvil_hit")
C.count("c4_again", T["T_1953"], -12.5, (560, 580, 560), 0.0, "own/rivet_hit")

# Chương 5: hai tấm biển, hàng thợ cầm búa
hero("c5_xay", B["c5_xay"], "own/concrete_thud", -11.5, 330, group="c5_xay")
hero("c5_sua", B["c5_sua"] + 0.4, "own/concrete_thud", -11.5, 750, group="c5_sua")
C.count("c5_hammer", T["T_LAST"], -12, (320, 700, 340, 720), 0.0, "own/rivet_hit")

# Quang cảnh: bờ sông ngoài cầu, phòng giấy yên bên trong
river, room, birds = "ambience/song_huong_soft_loop", "ambience/archive_room_air", "ambience/day_river_birds_loop"
bed("amb_river_1", None, DESK, river, -14.0, 0.4, 0.3)
bed("amb_room_1", DESK, C4, room, -19.0, 0.3, 0.4)
bed("amb_river_2", C4, None, river, -14.5, 0.4, 1.2)
bed("amb_birds", C5, None, birds, -19.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d tập phụ, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
