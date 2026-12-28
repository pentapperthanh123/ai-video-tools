"""EP11 v5: sinh audio_cue_sheet.json (5 lớp) cho kịch bản cắt lớp tháp Phước Duyên."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: mở mặt cắt tháp, cầu thang dừng ở tầng 6, thang gỗ rơi xuống
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
hero("c1_cut", B["c1_cut"] - 0.08, "impact_sfx/whoosh_in", -11.5, how="start", group="c1_cut")
stamp("c1_sau", B["c1_sau"], -9.5)
hero("c1_thang", B["c1_thang"] - 0.05, "own/wood_set_1", -9.0, group="c1_thang")
ui("c1_21m", B["c1_21m"], "ui_sfx/ruler_zip", -14.0, how="start")

# Chương 2: 1844 Từ Nhân, về sau đổi thành Phước Duyên
ui("c2_in", C2, "ui/cam_glide_02", -14.0, how="peak")
ui("c2_tunhan", B["c2_tunhan"] - 0.05, "ui_sfx/paper_card_slide", -13.5)
hero("c2_pd", B["c2_phuocduyen"] - 0.05, "ui_sfx/soft_riser", -13.5, how="peak", group="c2_pd")
ui("c2_bg", B["c2_batgiac"], "ui/cam_glide_03", -14.5, how="start")

# Chương 3: 7 tầng Quá Khứ Thất Phật sáng lần lượt, zoom tầng 7
ui("c3_in", C3, "ui/cam_glide_01", -14.0, how="peak")
ui("c3_bia", B["c3_bia"], "own/brush", -13.0, how="start")
C.count("c3_tang", T["T_TIERS"], -12.0, (540,) * 7, 1.8, "own/wood_set")
hero("c3_vang", B["c3_vang"] - 0.1, "own/metal_drop_1", -11.5, group="c3_vang")

# Chương 4: 3 lớp bảo vệ, đủ ba bên & thang gỗ ráp vào
ui("c4_in", C4, "ui/cam_glide_02", -13.5, how="peak")
ui("c4_k1", B["c4_chanhtong"] - 0.05, "own/metal_drop_1", -11.0)
ui("c4_k2", B["c4_bole"] - 0.05, "own/metal_drop_2", -11.0)
hero("c4_k3", B["c4_bocong"] - 0.05, "own/wood_set_2", -9.5, group="c4_k3")
stamp("c4_mo", B["c4_mocua"] - 0.05, -9.0)
hero("c4_thang_in", T["T_LADDER"][2] + 0.18, "own/wood_set_3", -9.5, group="c4_thang_in")

# Chương 5: đóng vỏ tháp, khép vòng
ui("c5_in", C5, "ui/cam_glide_01", -14.0, how="peak")
stamp("c5_okhoa", B["c5_okhoa"] - 0.05, -10.0)

# Quang cảnh
bed("amb_san_1", None, C3, "ambience/day_river_birds_loop", -16.0, 0.4, 0.6)
bed("amb_gio_1", C3, C5, "ambience/wind_golden_loop", -15.5, 0.5, 0.5)
bed("amb_san_2", C5, None, "ambience/day_river_birds_loop", -16.0, 0.6, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep11 v5, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
