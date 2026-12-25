"""EP06: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: ba cây cầu tráo tên; hai tấm bảng lật mặt
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12, how="start", group="c1_open")
stamp("c1_trao", B["c1_trao"], -9)
hero("c1_train", 2.05, "own/train_pass", -15, how="start", group="c1_train")
ui("c1_flip_1", B["c1_bh_dv"], "own/sign_flip", -9.5, how="start")
ui("c1_flip_2", B["c1_dv_bh"], "own/sign_flip", -9.5, how="start")

# Chương 2: tàu hơi nước năm 1908, bay xuống cồn, đo hai khúc cầu
hero("c2_steam", C2 + 0.2, "own/steam_train", -10, how="start", group="c2_steam")
ui("c2_glide", 11.9, "ui/cam_glide_01", -14, how="peak")
ui("c2_ten", B["c2_ten"], "own/sign_clack", -10)
ui("c2_chia", B["c2_chia"], "ui_sfx/paintbrush_silver_swish_01", -13, how="start")
ui("c2_bac", B["c2_bac"], "ui_sfx/ruler_zip", -14, 480, "start")
ui("c2_nam", B["c2_nam"], "ui_sfx/ruler_zip", -14, 480, "start")

# Chương 3: cầu gỗ, sập năm 1990, cầu bê tông
ui("c3_oar_1", 23.2, "own/oar_dip", -13, how="start")
ui("c3_oar_2", 25.15, "own/oar_dip", -12, how="start")
ui("c3_flip", B["c3_loite"] - 0.14, "own/sign_flip", -9.5, how="start")
hero("c3_creak", T["T_SAG"], "own/wood_creak", -8, 420, "start", group="c3_creak")
hero("c3_break", T["T_BREAK"], "own/wood_break", -5, 460, "start", group="c3_break")
hero("c3_deck_1", 31.3, "own/span_land_1", -10, 460, group="c3_deck")
hero("c3_deck_2", 31.66, "own/span_land_2", -9, 640, group="c3_deck")
ui("c3_kl", B["c3_kl"], "own/sign_clack", -10)
hero("c3_train", 32.85, "own/train_pass", -16, 300, "start", group="c3_train")
ui("c3_olai", B["c3_olai"] + 0.32, "own/sign_clack", -9)

# Chương 4: cầu đường bộ lên từng nhịp, cắt băng, bỏ phiếu, tên đổi chủ
C.count("c4_span", T["T_SPAN"], -11, (300, 320, 340, 360, 380), 2.0, "own/span_land")
hero("c4_deck", 40.5, "own/span_land_3", -10, 640, group="c4_deck")
ui("c4_flip_1", B["c4_bh"] - 0.14, "own/sign_flip", -10, how="start")
ui("c4_ribbon", T["T_OPEN"], "ui/cloth_swish_01", -11)
hero("c4_cars", T["T_OPEN"] + 0.1, "own/cars_go", -11, 700, "start", group="c4_cars")
stamp("c4_chot", B["c4_chot"] + 0.33, -10)
ui("c4_77", B["c4_77"], "ui/cloth_swish_02", -12)
ui("c4_fly", T["T_PLATE"][1] - 0.05, "impact_sfx/whoosh_in", -14, 600, "peak")
hero("c4_land", T["T_PLATE"][1], "own/sign_clack", -7, 360, group="c4_land")

# Chương 5: mỗi cầu một dấu nhận ra
hero("c5_train", C5 + 0.35, "own/train_pass", -12, 760, "start", group="c5_train")
C.count("c5_pav", T["T_PAV"], -10, (900, 180, 760, 320, 660, 430), 2.0, "own/wood_set")
ui("c5_kl", 57.12, "own/sign_clack", -10, 780)

# Quang cảnh
river, birds, wind = "ambience/song_huong_soft_loop", "ambience/day_river_birds_loop", "ambience/wind_golden_loop"
bed("amb_river", None, None, river, -13.0, 0.4, 1.2)
bed("amb_birds", None, 48.5, birds, -17.0, 0.4, 0.6)
bed("amb_wind", 48.5, None, wind, -16.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep06, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
