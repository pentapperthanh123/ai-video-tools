"""EP12: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Hình có vật gì chuyển động thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: lời đồn
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -13, how="start", group="c1_open")
ui("c1_buoc", 0.35, "own/steps", -14, how="start")
stamp("c1_chia", B["c1_chiatay"], -9.5)

# Chương 2: chuyện kể
ui("c2_to", C2, "own/page_turn", -12, how="start")
stamp("c2_cam", B["c2_cam"], -10.5)
hero("c2_dem", C.said("Từ đó") - 0.3, "own/night_gust", -12, how="start", group="c2_dem")

# Chương 3: nhà nghiên cứu nói gì
ui("c3_the_1", B["c3_hovinh"], "ui_sfx/paper_card_slide", -13, how="start")
ui("c3_the_2", B["c3_phanthuanan"], "ui_sfx/paper_card_slide", -13, how="start")
stamp("c3_nguoc", B["c3_nguoclai"], -9.5)

# Chương 4, 5: tiếng chuông 1815, đúng lúc chày chạm chuông trên hình
s = T["T_STROKE"]
hero("c4_chuong", s[0], "own/bell", -9, how="start", group="c4_chuong")
ui("c4_1815", B["c4_1815"], "own/wood_set_1", -11)
hero("c5_chuong_1", s[1], "own/bell", -9, how="start", group="c5_chuong")
hero("c5_chuong_2", s[2], "own/bell_soft", -10, how="start", group="c5_chuong")
hero("c5_chuong_3", s[3], "own/bell", -9.5, how="start", group="c5_chuong")
ui("c5_buoc", C.said("Vậy nên"), "own/steps", -15, how="start")

# Quang cảnh
bed("amb_song", None, C2, "ambience/song_huong_soft_loop", -14, 0.4, 0.5)
bed("amb_gio", C2, C.said("Từ đó"), "ambience/wind_golden_loop", -15.5, 0.4, 0.5)
bed("amb_dem_1", C.said("Từ đó"), C3, "ambience/night_field_insects_loop", -16, 0.4, 0.5)
bed("amb_san", C3, C5, "ambience/day_river_birds_loop", -16, 0.4, 0.6)
bed("amb_dem_2", C5, C.said("Vậy nên"), "ambience/night_river_insects_loop", -15.5, 0.4, 0.6)
bed("amb_chieu", C.said("Vậy nên"), None, "ambience/wind_golden_loop", -15.5, 0.5, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep12, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
