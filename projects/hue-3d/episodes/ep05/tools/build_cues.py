"""EP05: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Hình có vật gì chuyển động thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: hỏi đường ra Cầu Mới
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
ui("c1_bien", B["c1_moi"], "own/sign_turn", -12)
stamp("c1_tuoi", B["c1_tuoi"], -9.5)

# Chương 2: Tết Mậu Thân 1968, cầu phao
hero("c2_in", C2, "ui/cam_glide_02", -13, how="peak", group="c2_in")
hero("c2_gay", C.said("gãy nhịp"), "own/steel_fall", -7.5, how="start", group="c2_gay")
a, b = T["T_FLOAT"]
C.count("c2_phao", [a + (b - a) * k / 6 for k in range(7)], -12.5, (260, 820, 330, 750, 400, 680, 540), 2.0, "own/float_set")
hero("c2_len", T["T_TIDE"][0], "own/water_up", -9.5, how="start", group="c2_len")
hero("c2_xuong", T["T_TIDE"][1], "own/water_down", -9.5, how="start", group="c2_xuong")

# Chương 3: nhịp bê tông vào chỗ từ hai bờ
hero("c3_in", C3, "ui/cam_glide_03", -13, how="peak", group="c3_in")
a, b = T["T_BUILD"]
C.count("c3_nhip", [a + (b - a) * k for k in (0.52, 0.66, 0.8, 0.94)], -9.5, (300, 780, 400, 540), 2.0, "own/span_down")
ui("c3_dai", B["c3_dai"] - 0.1, "ui_sfx/ruler_zip", -14, how="start")
ui("c3_rong", B["c3_rong"] - 0.2, "ui_sfx/ruler_zip", -15, how="start")
stamp("c3_gap", B["c3_gap"], -9.5)

# Chương 4: ba cái tên trên một tấm biển
ui("c4_in", C4, "ui_sfx/paper_card_slide", -13, how="start")
C.count("c4_ten", T["T_NAME"], -11, (540, 540, 540), 2.0, "own/float_set")

# Chương 5: cầu mới hơn cũng không giành được cái tên
hero("c5_in", C5, "ui/cam_glide_01", -14, how="peak", group="c5_in")
stamp("c5_hon", B["c5_hon"], -10.5)
ui("c5_bien", C.said("chữ Mới"), "own/sign_turn", -12)
stamp("c5_rieng", B["c5_rieng"], -9)

# Quang cảnh
bed("amb_river", None, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)
bed("amb_xe_1", None, C2, "own/traffic_loop", -19, 0.4, 0.5)
bed("amb_gio_1968", C2, C3, "ambience/wind_golden_loop", -15, 0.4, 0.6)
bed("amb_xe_2", B["c3_dai"] - 0.4, C4, "own/traffic_loop", -20, 0.6, 0.5)
bed("amb_ngay", C4, C.said("Gọi mãi"), "ambience/day_river_birds_loop", -17, 0.4, 0.5)
bed("amb_dem", C.said("Gọi mãi"), None, "ambience/night_river_insects_loop", -16, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep05, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
