"""EP15 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_khong_nam_o_hue", B["c1_khong_nam_o_hue"] - 0.05, -10.0)
C.ui("c1_bao_tang_tu_nhan", B["c1_bao_tang_tu_nhan"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c1_tam_tram_hai_muoi_ba", B["c1_tam_tram_hai_muoi_ba"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c1_trao_an_o_ngo_mon", B["c1_trao_an_o_ngo_mon"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_nghia_do", B["c2_nghia_do"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_an_va_kiem", B["c2_an_va_kiem"] - 0.05, -10.0)
C.ui("c2_giao_lai_cho", B["c2_giao_lai_cho"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_gan_bay_muoi_nam", B["c3_gan_bay_muoi_nam"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_phien_dau_dung_lai", B["c3_phien_dau_dung_lai"] - 0.05, -10.0)
C.ui("c3_nha_suu_tap", B["c3_nha_suu_tap"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_mot_tram_nam_muoi_ba", B["c3_mot_tram_nam_muoi_ba"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_thi_nen_ve_lai", B["c4_thi_nen_ve_lai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_khong_ai_bo_tien", B["c4_khong_ai_bo_tien"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_khong_giu_nua", B["c4_khong_giu_nua"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_them_mot_quang", B["c5_them_mot_quang"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/archive_room_air", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP15: cue nháp, sinh từ beats của tập")
