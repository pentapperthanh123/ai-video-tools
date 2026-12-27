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

# Chương 1: 1601 bị gạch, cuốn sách cũ
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
ui("c1_gach", B["c1_khong"], "own/strike_out", -11, how="start")
ui("c1_sach", B["c1_sach"] - 0.42, "ui/cam_glide_02", -14, how="peak")

# Chương 2: mở sách
hero("c2_mo", T["T_BOOK"][0], "own/book_open", -8, how="start", group="c2_mo")
ui("c2_to", T["T_BOOK"][1], "own/page_turn", -10, how="start")
stamp("c2_chua", B["c2_chua"], -9.5)

# Chương 3: dựng lại chùa, rồi chuyện bà lão
hero("c3_dung", T["T_TEMPLE"][0] + 0.1, "own/temple_set", -8, group="c3_dung")
hero("c3_gio", C.said("Chuyện kể") + 0.35, "own/hill_gust", -12, how="start", group="c3_gio")
hero("c3_ten", B["c3_thienmu"], "own/bell_far", -13, how="start", group="c3_ten")

# Chương 4: đổi một chữ, bảy năm
ui("c4_in", C4, "ui/cam_glide_03", -14, how="peak")
hero("c4_doi", B["c4_doi"], "own/brush", -10, how="start", group="c4_doi")
ui("c4_bien", B["c4_linhmu"], "own/wood_set_1", -11)
C.count("c4_nam", T["T_YEARS"][::2], -13, (300, 460, 620, 780), 1.5, "own/wood_set")

# Chương 5: gọi sao cũng đúng
stamp("c5_dung", B["c5_dung"] + 0.05, -9)

# Quang cảnh
bed("amb_song", None, B["c1_sach"] - 0.4, "ambience/song_huong_soft_loop", -13.5, 0.4, 0.5)
bed("amb_phong", B["c1_sach"] - 0.4, C.said("Lúc sách ra đời"), "ambience/archive_room_air", -16, 0.4, 0.5)
bed("amb_doi", C.said("Lúc sách ra đời"), C4, "ambience/wind_golden_loop", -15.5, 0.5, 0.6)
bed("amb_san", C4, C5, "ambience/day_river_birds_loop", -16, 0.5, 0.5)
bed("amb_cuoi", C5, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep09, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
