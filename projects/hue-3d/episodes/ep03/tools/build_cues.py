"""EP03: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: hook đi ngoài vòm thép
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
ui("c1_glide", B["c1_ngoai"], "ui/cam_glide_01", -15, 700, "peak")
ui("c1_xe", B["c1_xe"], "ui/label_pop_soft", -14, 540)
stamp("c1_q", B["c1_hoi"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)

# Chương 2: thiết kế 1900
hero("c2_page", C2, "ui_sfx/blueprint_unroll", -9.5, how="start", group="c2_page")
ui("c2_width", B["c2_sau"], "ui_sfx/ruler_zip", -14, how="start")
ui("c2_road", B["c2_long"], "own/light_on_1", -12, 540)
ui("c2_walk", B["c2_le"], "own/light_on_2", -12, 360)

# Chương 3: đại tu 1937-1939
hero("c3_in", C3, "ui/cam_glide_02", -12, how="peak", group="c3_in")
ui("c3_eiffel", B["c3_eiffel"], "ui_sfx/archival_folder_flip", -13, 540)
hero("c3_slide", B["c3_doi"], "own/steel_slide", -7.5, how="start", group="c3_slide")
ui("c3_195", B["c3_195"], "own/span_set_1", -10, 320)
ui("c3_56", B["c3_56"], "own/span_set_2", -10, 540)
stamp("c3_chot", B["c3_chot"], -8, bgm_drop_before_ms=160, bgm_drop_db=-20)

# Chương 4: 10 bao lơn và đợt cắt 1995
hero("c4_in", C4, "ui/cam_glide_03", -12, how="peak", group="c4_in")
C.count("c4_bal", T["T_BAL"], -10, (320, 440, 540, 640, 740), 2.5, "own/light_on")
ui("c4_ngam", B["c4_ngam"], "ui/label_pop_soft_02", -13, 440)
hero("c4_cut", B["c4_cat"], "own/rivet_cut", -6.5, how="start", group="c4_cut", bgm_drop_before_ms=160, bgm_drop_db=-22)

# Chương 5: phục hồi 2017 & chốt nếp đi ngoài xe trong
ui("c5_in", C5, "ui/cam_glide_02", -13, how="peak")
hero("c5_hoi", B["c5_hoi"], "own/girder_lock", -8, how="start", group="c5_hoi")
C.count("c5_hex", T["T_HEX"], -10.5, (360, 540, 720), 2.0, "own/span_set")

# Quang cảnh
river, wind = "ambience/song_huong_soft_loop", "ambience/wind_golden_loop"
bed("amb_river", None, None, river, -13.0, 0.4, 1.2)
bed("amb_wind_1", None, C4, wind, -15.5, 0.3, 0.5)
bed("amb_wind_2", C4, None, wind, -16.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep03, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
