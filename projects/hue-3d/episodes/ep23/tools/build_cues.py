"""EP23 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)

C.ui("c2_in", CH["c2"]["start"], "ui/cam_glide_01", -14.0, how="peak")
C.ui("c3_in", CH["c3"]["start"], "ui/cam_glide_02", -14.0, how="peak")
C.ui("c4_in", CH["c4"]["start"], "ui/cam_glide_03", -14.0, how="peak")
C.ui("c5_in", CH["c5"]["start"], "ui/cam_glide_01", -14.0, how="peak")
C.stamp("c1_nho_bi_bo_hoang", B["c1_nho_bi_bo_hoang"] - 0.05, -10.0)
C.ui("c2_nhung_it_khach", B["c2_nhung_it_khach"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_roi_bo_khong", B["c2_roi_bo_khong"] - 0.05, -10.0)
C.ui("c2_bao_nuoc_ngoai", B["c2_bao_nuoc_ngoai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_dap_con_rong", B["c3_dap_con_rong"] - 0.05, -10.0)
C.ui("c3_nhieu_nguoi_tiec", B["c3_nhieu_nguoi_tiec"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_khong_duoc_leo", B["c4_khong_duoc_leo"] - 0.05, -10.0)
C.ui("c5_khong_keo_duoc_khach", B["c5_khong_keo_duoc_khach"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_lai_tim_toi", B["c5_lai_tim_toi"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP23: cue nháp, sinh từ beats của tập")
