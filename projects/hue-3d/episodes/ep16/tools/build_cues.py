"""EP16 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_khong_co_vua", B["c1_khong_co_vua"] - 0.05, -10.0)
C.ui("c1_mot_cho_khac", B["c1_mot_cho_khac"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c1_khong_ai_lo", B["c1_khong_ai_lo"] - 0.05, -10.0)
C.stamp("c2_chua_tung_duoc_chung_minh", B["c2_chua_tung_duoc_chung_minh"] - 0.05, -10.0)
C.ui("c2_chua_thay_su_lieu", B["c2_chua_thay_su_lieu"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_tu_luc_vua_con_song", B["c3_tu_luc_vua_con_song"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_tam_tram_tam_muoi_ba", B["c3_tam_tram_tam_muoi_ba"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_loan_chay_voi", B["c3_loan_chay_voi"] - 0.05, -10.0)
C.ui("c3_co_the_ky_uc", B["c3_co_the_ky_uc"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_la_minh_doan", B["c3_la_minh_doan"] - 0.05, -10.0)
C.ui("c4_mo_nghi_trang", B["c4_mo_nghi_trang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_mo_that_nam_o_dau", B["c4_mo_that_nam_o_dau"] - 0.05, -10.0)
C.ui("c5_khong_ai_biet_tu_dau", B["c5_khong_ai_biet_tu_dau"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.bed("amb", None, None, "ambience/night_field_insects_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP16: cue nháp, sinh từ beats của tập")
