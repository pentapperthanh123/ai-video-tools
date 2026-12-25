"""EP08: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Vật gì chuyển động trên hình thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))
SEA = B["c1_bien"] - 1.05  # cắt sang bãi biển, "Một cây băng qua cửa biển"

# Chương 1: hai cây cầu bật lên trên bản đồ, hàng lọng, biển
hero("c1_open", 0.0, "ui/cam_glide_01", -13, how="start", group="c1_open")
hero("c1_gold", T["T_POP"][0] + 0.12, "own/concrete_thud", -9, 620, group="c1_gold")
hero("c1_sea", T["T_POP"][1] + 0.12, "own/concrete_thud", -9.5, 640, group="c1_sea")
ui("c1_long", B["c1_long"] - 0.55, "ui/cam_glide_02", -15, 700, "peak")
ui("c1_wash", B["c1_bien"], "own/sea_wash", -13, 640, "peak")

# Chương 2: cắt băng, sáu xe vào làn, đàn hạc
hero("c2_page", T["T_FIRST"], "ui_sfx/paper_card_slide", -12, how="start", group="c2_page")
hero("c2_cut", T["T_OPEN"], "own/ribbon_snip", -9, 600, group="c2_cut")
ui("c2_go", T["T_OPEN"] + 0.25, "own/engines_go", -11, 420, "start")
ui("c2_dive", B["c2_rong"] - 0.5, "ui/cam_glide_03", -13.5, 540, "peak")
C.count("c2_car", T["T_SIX"][::2], -11, (300, 540, 780), 1.0, "own/car_pass")
ui("c2_wings", B["c2_canh"] + 0.1, "own/crane_wings", -11, 400, "start")

# Chương 3: thước đo hai cây đèn, cả dãy sáng lên
hero("c3_roll", C3, "ui/cam_glide_02", -13, how="peak", group="c3_roll")
ui("c3_low", B["c3_thap"], "ui_sfx/ruler_zip", -14.5, 460, "start")
ui("c3_high", B["c3_cao"], "ui_sfx/ruler_zip", -13, 760, "start")
hero("c3_lamps", T["T_LIGHT"][0], "own/lamp_sweep", -8, how="start", group="c3_lamps")

# Chương 4: cầu qua cửa biển, tàu hàng, bình chọn, tên chính thức
hero("c4_wash", C4 + 0.7, "own/sea_wash", -12, how="peak", group="c4_wash")
ui("c4_go", T["T_OPEN2"], "own/engines_go", -11.5, 420, "start")
hero("c4_horn", B["c4_tau"] + 0.15, "own/ship_horn", -12, how="start", group="c4_horn")
ui("c4_vote", T["T_VOTE"][0], "own/ballots", -11, 540, "start")
hero("c4_cloth", T["T_CLOTH"][0], "own/silk_fall", -10, how="start", group="c4_cloth")
stamp("c4_name", B["c4_chinhthuc"], -10)

# Chương 5: con đò rồi dòng xe trên cầu
ui("c5_oar_1", C5 + 0.6, "own/oar_dip", -11, 420, "start")
ui("c5_oar_2", B["c5_do"] - 0.35, "own/oar_dip", -11.5, 460, "start")
hero("c5_up", B["c5_phut"] - 0.5, "ui/cam_glide_03", -12.5, how="peak", group="c5_up")
ui("c5_car_1", B["c5_phut"] + 0.35, "own/car_pass_1", -11.5, 420)
ui("c5_car_2", B["c5_phut"] + 1.0, "own/car_pass_2", -11, 620)

# Quang cảnh: sông Hương ở cầu Nguyễn Hoàng, biển ở Thuận An
river, sea, night = "ambience/song_huong_soft_loop", "own/sea_loop", "ambience/night_river_insects_loop"
bed("amb_river_1", None, SEA, river, -14.0, 0.4, 0.4)
bed("amb_sea_1", SEA, C2, sea, -17.0, 0.4, 0.4)
bed("amb_river_2", C2, B["c3_dem"], river, -14.0, 0.4, 0.4)
bed("amb_night", B["c3_dem"], C4, night, -17.0, 0.4, 0.4)
bed("amb_sea_2", C4, None, sea, -16.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep08, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
