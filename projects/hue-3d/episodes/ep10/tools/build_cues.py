"""EP10: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Hình có vật gì chuyển động thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: ngôi đình mất tích
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
hero("c1_banh", B["c1_quay"], "own/wheel_turn", -12, how="start", group="c1_banh")
stamp("c1_dau", B["c1_dau"], -9.5)

# Chương 2: bảy tầng tháp lần lượt đặt xuống
ui("c2_in", C2, "ui/cam_glide_02", -14, how="peak")
C.count("c2_tang", T["T_DROP"], -10, (540,) * 7, 2.0, "own/storey")
ui("c2_ten", B["c2_phuocduyen"], "own/wood_set_1", -11)

# Chương 3: đếm tầng, bắc thang
ui("c3_21", B["c3_21"], "ui_sfx/ruler_zip", -14, how="start")
C.count("c3_den", T["T_TIERS"], -14, (540,) * 7, 1.5, "own/wood_set")
ui("c3_thang", B["c3_bacthang"], "own/wood_set_2", -10)

# Chương 4: bánh xe trên nóc, bão năm Thìn 1904
hero("c4_banh", B["c4_gio"], "own/wheel_turn", -11, how="start", group="c4_banh")
hero("c4_gio", T["T_LEAN"][0] - 0.4, "own/storm_gust", -9, how="start", group="c4_gio")
ui("c4_nghieng", T["T_LEAN"][0], "own/creak", -10, how="start")
hero("c4_sap", T["T_FALL"][0] - 0.42, "own/wood_crash", -6.5, how="start", group="c4_sap")
hero("c4_cau", B["c4_tt"], "own/steel_fall", -9, how="start", group="c4_cau")

# Chương 5: bộ sườn dời vào trong
ui("c5_in", C5, "ui/cam_glide_03", -14, how="peak")
ui("c5_nhac", T["T_FRAME"][0], "own/frame_lift", -10, how="start")
hero("c5_dat", T["T_FRAME"][1], "own/frame_down", -8.5, group="c5_dat")
ui("c5_mai", T["T_FRAME"][2] + 0.25, "own/wood_set_3", -10)

# Quang cảnh
bed("amb_san_1", None, C4, "ambience/day_river_birds_loop", -16, 0.4, 0.6)
bed("amb_gio", C4, T["T_LEAN"][0] - 0.3, "ambience/wind_golden_loop", -14, 0.5, 0.5)
bed("amb_bao", T["T_LEAN"][0] - 0.5, C5, "ambience/hue_rain_light_loop", -11.5, 0.4, 0.7)
bed("amb_san_2", C5, None, "ambience/day_river_birds_loop", -16, 0.6, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep10, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
