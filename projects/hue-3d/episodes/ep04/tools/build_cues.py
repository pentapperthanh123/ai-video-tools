"""EP04: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: 3 lần sập, 1 nửa cầu
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
stamp("c1_ba", B["c1_ba"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
C.count("c1_bac", T["T_NORTH"], -11, (480, 600, 720, 820), 2.0, "own/light_on")
ui("c1_nam", B["c1_nam"], "ui/label_pop_soft", -13, 320)

# Chương 2: Bão Giáp Thìn 1904
hero("c2_storm", C2, "impact_sfx/storm_1904_rumble", -10, how="start", group="c2_storm")
ui("c2_wind", B["c2_bao"], "own/wind_gust", -12, how="peak")
hero("c2_fall", B["c2_cuon"], "own/steel_splash", -6.5, 680, how="start", group="c2_fall", bgm_drop_before_ms=160, bgm_drop_db=-22)
ui("c2_note", B["c2_minhhoa"], "ui/archival_folder_flip", -13, 540)

# Chương 3: Bom mìn 1946
hero("c3_in", C3, "ui/cam_glide_02", -13, how="peak", group="c3_in")
hero("c3_boom", B["c3_no"], "own/muffled_blast", -6.5, 660, how="start", group="c3_boom", bgm_drop_before_ms=180, bgm_drop_db=-22)
hero("c3_splash", B["c3_no"] + 0.25, "own/steel_splash", -9.5, 700, how="start", group="c3_boom")
ui("c3_bac", B["c3_bac"], "ui/label_pop_soft_02", -13, 620)

# Chương 4: Tết Mậu Thân 1968
hero("c4_in", C4, "ui/cam_glide_03", -13, how="peak", group="c4_in")
ui("c4_vne", B["c4_vne"], "ui_sfx/paper_card_slide", -13, 540)
ui("c4_src", B["c4_tuoitre"], "ui_sfx/archival_folder_flip", -12, 340)
ui("c4_pier", B["c4_tru3"], "own/light_on_1", -11, 560)
hero("c4_fall", B["c4_nhip4"], "own/muffled_blast", -7.0, 640, how="start", group="c4_fall", bgm_drop_before_ms=160, bgm_drop_db=-22)

# Chương 5: dấu hỏi mở
hero("c5_in", C5, "ui/cam_glide_01", -13, how="peak", group="c5_in")
C.count("c5_yrs", T["T_YEARS"], -11.5, (320, 540, 760), 2.0, "own/span_set")
stamp("c5_open", B["c5_chua"], -9.0, bgm_drop_before_ms=160, bgm_drop_db=-20)

# Quang cảnh
bed("amb_river", None, None, "ambience/song_huong_soft_loop", -13.0, 0.4, 1.2)
bed("amb_rain_1904", C2, C3, "ambience/hue_rain_light_loop", -14.5, 0.4, 0.6)
bed("amb_night_1968", C4, C5, "ambience/night_field_insects_loop", -16.0, 0.4, 0.5)
bed("amb_wind_end", C5, None, "ambience/wind_golden_loop", -15.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep04, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
