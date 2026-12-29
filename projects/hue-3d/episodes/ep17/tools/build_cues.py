"""EP17 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_duoc_dinh_san", B["c1_duoc_dinh_san"] - 0.05, -10.0)
C.ui("c1_con_da_vien", B["c1_con_da_vien"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c1_boi_thang_ve_phia", B["c1_boi_thang_ve_phia"] - 0.05, -10.0)
C.ui("c2_bon_muoi_bon_met", B["c2_bon_muoi_bon_met"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_nam_chuong", B["c2_nam_chuong"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_thi_khong_can", B["c3_thi_khong_can"] - 0.05, -10.0)
C.ui("c3_bi_bo_doi", B["c3_bi_bo_doi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_be_nanh_tuot_mong", B["c3_be_nanh_tuot_mong"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_su_lieu_goc", B["c3_su_lieu_goc"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_la_loi_ke", B["c3_la_loi_ke"] - 0.05, -10.0)
C.ui("c4_voi_la_suc_manh", B["c4_voi_la_suc_manh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_ho_la_cai_ac", B["c4_ho_la_cai_ac"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_voi_van_thang", B["c5_voi_van_thang"] - 0.05, -10.0)
C.ui("c5_dau_truong_la_ma", B["c5_dau_truong_la_ma"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_la_da_thua_roi", B["c5_la_da_thua_roi"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP17: cue nháp, sinh từ beats của tập")
