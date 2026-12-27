"""EP09: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Hình có vật gì chuyển động thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: bay quanh tháp, gạch tên
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
ui("c1_gach", B["c1_khong"], "own/strike_out", -10, how="start")

# Chương 2: đổi một chữ, bảy năm, ba người cháu
hero("c2_doi", B["c2_doi"], "own/brush", -10, how="start", group="c2_doi")
ui("c2_bien", B["c2_linhmu"], "own/wood_set_1", -11)
C.count("c2_nam", T["T_YEARS"][::2], -13, (300, 460, 620, 780), 1.5, "own/wood_set")
ui("c2_ten_cu", B["c2_lai"] - 0.3, "own/wood_set_2", -12)
stamp("c2_khong", B["c2_khong"], -10.5)
for i, t in enumerate(T["T_SONS"]):
    ui(f"c2_chau_{i + 1}", t, f"ui/cloth_swish_0{i % 2 + 1}", -13, x=(560, 720, 860)[i], how="start")
hero("c2_ngoi", B["c2_vuahet"], "own/bell_far", -12, how="start", group="c2_ngoi")

# Chương 3: gió trên đồi, bà lão; dựng chùa, đặt tên
hero("c3_gio", C.said("Chuyện kể") + 0.35, "own/hill_gust", -12, how="start", group="c3_gio")
hero("c3_dung", T["T_TEMPLE"][0] + 0.1, "own/temple_set", -8, group="c3_dung")

# Chương 4: không khớp, mở sách, thuyền vào, 46 năm
stamp("c4_khong", B["c4_khong"], -9)
hero("c4_mo", T["T_BOOK"][0], "own/book_open", -8, how="start", group="c4_mo")
ui("c4_to", T["T_BOOK"][1], "own/page_turn", -10, how="start")
ui("c4_ban_do", C.said("Lúc ấy") - 0.12, "ui/archival_folder_flip", -13, how="peak")
ui("c4_buom", T["T_SAIL"][0], "own/mast", -15, x=420, how="start")
ui("c4_cheo", T["T_SAIL"][0] + 0.25, "own/oar", -11, x=480, how="start")
ui("c4_cap", T["T_SAIL"][1], "own/land", -12, x=720, how="start")
stamp("c4_roi", B["c4_roi"], -9.5)

# Chương 5: sách không nói
stamp("c5_khong", B["c5_khong"] - 0.25, -10)
hero("c5_chuong", B["c5_lm"] + 0.55, "own/bell_far", -15, how="start", group="c5_chuong")

# Quang cảnh
SACH, HA, DO, NOI, HET = C4, C.said("Sách tả"), C.said("Lúc ấy"), C.said("Nghĩa là trước"), C.said("Chỉ biết")
bed("amb_song", None, C2, "ambience/song_huong_soft_loop", -14, 0.4, 0.5)
bed("amb_san", C2, C3, "ambience/day_river_birds_loop", -16, 0.5, 0.5)
bed("amb_doi", C3, SACH, "ambience/wind_golden_loop", -15.5, 0.5, 0.5)
bed("amb_phong", SACH, HA, "ambience/archive_room_air", -16, 0.4, 0.4)
bed("amb_doi2", HA, DO, "ambience/day_river_birds_loop", -16, 0.4, 0.4)
bed("amb_bien", DO, NOI, "ambience/song_huong_soft_loop", -12.5, 0.3, 0.4)
bed("amb_doi3", NOI, C5, "ambience/day_river_birds_loop", -16, 0.4, 0.5)
bed("amb_dem", C5, HET, "ambience/night_field_insects_loop", -17, 0.4, 0.5)
bed("amb_cuoi", HET, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep09, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
