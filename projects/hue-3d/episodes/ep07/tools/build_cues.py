"""EP07: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: hàng cửa trồi lên, đo một cửa, cửa nằm rạp trong mô hình, đập Thảo Long
hero("c1_rise", T["T_UP1"], "own/gate_rise", -9, how="start", group="c1_rise")
ui("c1_ruler", B["c1_30"], "ui_sfx/ruler_zip", -13, how="start")
hero("c1_down", T["T_DOWN1"], "own/gate_fall", -11, how="start", group="c1_down")
ui("c1_ten", B["c1_ten"], "ui/cloth_swish_01", -12)
hero("c1_guard", B["c1_gac"] - 0.1, "own/gate_rise", -12, how="start", group="c1_guard")

# Chương 2: bay lên đo cầu, đếm khoang, lũ 1999, đập dựng năm 2008, thuyền qua âu
hero("c2_fly", 10.75, "impact/cam_whoosh_orbit", -14, how="peak", group="c2_fly")
ui("c2_ruler", B["c2_571"], "ui_sfx/ruler_zip", -13, how="start")
ui("c2_up", 14.5, "ui/cam_glide_01", -14, how="peak")
C.count("c2_bay", T["T_BAY"][::4], -13, (300, 420, 560, 700), 2.0, "own/plate_turn")
hero("c2_one", 15.86, "own/gate_rise", -13, how="start", group="c2_one")
hero("c2_flood", 17.05, "own/flood_rush", -10, how="start", group="c2_flood")
stamp("c2_1999", 19.41, -9)
for i, at in enumerate((20.95, 21.35, 21.75)):
    hero(f"c2_span_{i + 1}", at, f"own/span_land_{i + 1}", -11 + i, 640, group="c2_span")
ui("c2_oar", 22.75, "own/oar_dip", -12, how="start")

# Chương 3: nước mặn lấn vào, xi lanh đẩy cửa đứng lên, mùa lũ cửa nằm xuống
hero("c3_salt", B["c3_man"] - 0.1, "own/salt_creep", -11, how="start", group="c3_salt")
hero("c3_push", T["T_UP2"] - 0.05, "own/hydraulic", -8, 620, "start", group="c3_push")
ui("c3_up", 31.0, "ui/cam_glide_02", -15, how="peak")
hero("c3_flood", 32.95, "own/flood_rush", -11, how="start", group="c3_flood")
hero("c3_down", T["T_DOWN2"], "own/gate_fall", -8, 700, "start", group="c3_down")

# Chương 4: cửa gỉ trên móc cẩu, đại tu, 6 cửa mới, 9 cửa sửa, ba việc cùng lúc
hero("c4_crane", C4 + 0.25, "own/crane", -11, how="start", group="c4_crane")
stamp("c4_gi", B["c4_gi"], -9)
ui("c4_drip", 38.8, "own/drips", -13, how="start")
ui("c4_weld", 41.3, "own/weld", -15, 260, "start")
C.count("c4_new", T["T_NEW"][::3], -10, (300, 760), 2.0, "own/plate_turn")
C.count("c4_fix", T["T_FIX"][::4], -10, (300, 540, 780), 2.0, "own/plate_turn")
ui("c4_i1", B["c4_sua"], "ui/label_pop_soft", -12, 220)
hero("c4_up", B["c4_man"] - 0.05, "own/gate_rise", -13, 700, "start", group="c4_up")
hero("c4_down", B["c4_lu"], "own/gate_fall", -12, 700, "start", group="c4_down")

# Chương 5: xe máy chạy qua, máy quay lặn xuống cánh cửa
hero("c5_bike", 51.95, "own/bike", -13, how="start", group="c5_bike")
hero("c5_dive", 55.1, "impact_sfx/whoosh_in", -14, how="peak", group="c5_dive")

# Quang cảnh
river, birds, wind = "ambience/song_huong_soft_loop", "ambience/day_river_birds_loop", "ambience/wind_golden_loop"
bed("amb_river", None, None, river, -12.5, 0.4, 1.2)
bed("amb_birds_1", None, 17.0, birds, -17.0, 0.4, 0.4)
bed("amb_rain", 17.0, 20.4, "ambience/hue_rain_light_loop", -18.0, 0.3, 0.4)
bed("amb_birds_2", 20.4, C5, birds, -17.0, 0.4, 0.6)
bed("amb_wind", C5, None, wind, -16.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep07, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
