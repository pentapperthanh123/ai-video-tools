"""EP13 (Hồ Thủy Tiên): dựng audio_cue_sheet.json chuẩn 5-bus 3D (không dùng foley giấy 2D).
- Chuyển chương bằng cam_glide mượt.
- Tối đa 3 con dấu (stamp) vào 3 câu chốt mạnh nhất: bị bỏ hoang, 3 con cá sấu, suýt đập năm Giáp Thìn.
- Foley vật thật 3D: tiếng nước/cổng sắt đóng/quả tạ thép/ánh đèn công viên bật sáng + nền không gian hồ đồi thông.
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)

# Chapter transition camera glides
C.ui("c2_in", CH["c2"]["start"], "ui/cam_glide_01", -14.0, how="peak")
C.ui("c3_in", CH["c3"]["start"], "ui/cam_glide_02", -14.0, how="peak")
C.ui("c4_in", CH["c4"]["start"], "ui/cam_glide_03", -14.0, how="peak")
C.ui("c5_in", CH["c5"]["start"], "ui/cam_glide_01", -14.0, how="peak")
C.ui("c6_in", CH["c6"]["start"], "ui/cam_glide_02", -14.0, how="peak")

# Hero impacts & 3D foley (strictly max 3 stamps)
C.stamp("c1_bo_hoang", B["c1_bo_hoang"] - 0.05, -10.5)
C.ui("c2_70_ty_pop", B["c2_70_ty"] - 0.05, "ui/count_pop_02", -15.0, how="peak")
C.hero("c2_gate_shut", B["c2_dong_cua_2011"] - 0.06, "impact/rivet_hammer_hit_01", -12.0)
C.ui("c3_cutaway_open", B["c3_thuy_cung"] - 0.08, "ui/cloth_swish_01", -13.5, how="peak")
C.stamp("c3_ba_ca_sau", B["c3_ba_ca_sau"] - 0.05, -10.5)
C.ui("c4_bao_my_glint", B["c4_bao_my_2016"] - 0.05, "ui/glass_glint", -12.5, how="peak")
C.ui("c4_mv_spot", B["c4_mv_quoc_te"] - 0.06, "ui/cloth_swish_02", -13.5, how="peak")
C.hero("c5_wreck_stop", B["c5_pha_do_2024"] - 0.04, "impact/rivet_hammer_hit_01", -11.5)
C.stamp("c5_giap_thin", B["c5_nam_giap_thin"] - 0.05, -10.5)
C.ui("c6_20_ty_shine", B["c6_20_ty"] - 0.05, "ui/glass_glint", -12.5, how="peak")
C.ui("c6_finale_glint", B["c6_nua_vong"] - 0.05, "ui/glass_glint", -13.5, how="peak")

# Outdoor lake/pine ambience: sunlit birds in c1-c2 & c6, eerie mountain wind in c3-c5
C.bed("amb_day_1", 0.0, CH["c3"]["start"], "ambience/day_river_birds_loop", -17.5, 0.4, 0.6)
C.bed("amb_eerie", CH["c3"]["start"], CH["c6"]["start"], "ambience/wind_golden_loop", -17.0, 0.6, 0.6)
C.bed("amb_day_2", CH["c6"]["start"], None, "ambience/day_river_birds_loop", -17.5, 0.6, 0.9)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP13: cue 3D chuẩn 5-bus (Công viên Hồ Thủy Tiên, đồi Thiên An)")
