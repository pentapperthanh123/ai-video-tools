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

# Chương 1: chụp hình trước tháp, nền đá sáng lên, bóng ngôi đình
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -13, how="start", group="c1_open")
hero("c1_chup", T["T_PHOTO"][0], "own/shutter", -9, group="c1_chup")
ui("c1_nen", B["c1_nen"], "own/storey_1", -10)
ui("c1_dinh", B["c1_dinh"], "ui_sfx/soft_riser", -15, how="peak")
hero("c1_banh", B["c1_quay"] - 0.3, "own/wheel_turn", -12, how="start", group="c1_banh")
stamp("c1_dau", B["c1_dau"] - 0.1, -9.5)

# Chương 2: bảy tầng tháp lần lượt đặt xuống, khung đình ráp lại, mái đậy lên
ui("c2_in", C2, "ui/cam_glide_02", -14, how="peak")
C.count("c2_tang", T["T_DROP"], -10, (540,) * 7, 2.0, "own/storey")
ui("c2_21", B["c2_21"], "ui_sfx/ruler_zip", -14, how="start")
ui("c2_rap", T["T_BUILD"][0], "own/wood_set_1", -9)
hero("c2_mai", T["T_BUILD"][1], "own/frame_down", -9, group="c2_mai")

# Chương 3: bánh xe trên nóc, sáu mươi năm
hero("c3_banh", B["c3_gio"], "own/wheel_turn", -11, how="start", group="c3_banh")
ui("c3_gio", B["c3_gio"] - 0.1, "own/breeze", -13, how="start")
ui("c3_60", B["c3_60"], "ui/cam_glide_03", -14, how="start")

# Chương 4: bão tới, làng tốc mái, đình sập
hero("c4_sam", B["c4_1904"], "impact_sfx/storm_1904_rumble", -11, how="start", group="c4_sam")
ui("c4_nghieng", T["T_LEAN"][0] + 0.2, "own/creak", -11, how="start")
hero("c4_lang", T["T_RUIN"][0] - 0.2, "own/storm_gust", -9, how="start", group="c4_lang")
ui("c4_mai", B["c4_pha"], "own/wood_set_2", -11)
ui("c4_ket", B["c4_go"] - 0.1, "own/creak", -9, how="start")
hero("c4_sap", T["T_FALL"][0] - 0.38, "own/wood_crash", -6.5, how="start", group="c4_sap")

# Chương 5: tháo ra, ráp lại, dời vào phía sau
ui("c5_card", B["c5_mong"] - 0.5, "ui_sfx/paper_card_slide", -14)
ui("c5_thao", T["T_JOINT"][0] + 0.1, "own/frame_lift", -10, how="start")
hero("c5_rap", T["T_JOINT"][1] + 0.36, "own/joint", -8, group="c5_rap")
ui("c5_nhac", T["T_FRAME"][0], "impact_sfx/whoosh_in", -12, how="start")
hero("c5_dat", T["T_FRAME"][1], "own/frame_down", -8.5, group="c5_dat")
ui("c5_mai", T["T_FRAME"][2] + 0.25, "own/wood_set_3", -10)
stamp("c5_khong", B["c5_khong"], -10)
ui("c5_nen", B["c5_nen"], "own/storey_2", -10)
C.count("c5_duong", T["T_WAY"], -12, (540,) * 3, 1.5, "own/wood_set")
ui("c5_den", B["c5_bosuon"], "own/storey_3", -11)

# Quang cảnh
bed("amb_san_1", None, C4, "ambience/day_river_birds_loop", -16, 0.4, 0.6)
bed("amb_bao", C4 - 0.3, C5, "ambience/hue_rain_light_loop", -11.5, 0.4, 0.7)
bed("amb_gio", C4, C5, "ambience/wind_golden_loop", -14, 0.5, 0.5)
bed("amb_san_2", C5, None, "ambience/day_river_birds_loop", -16, 0.6, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep10, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
