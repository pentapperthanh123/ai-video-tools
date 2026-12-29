"""EP13 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_muoi_bon_manh", B["c1_muoi_bon_manh"] - 0.05, -10.0)
C.ui("c1_khong_phai_vi_chien_tranh", B["c1_khong_phai_vi_chien_tranh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c1_leo_len_ngai", B["c1_leo_len_ngai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c1_be_gay", B["c1_be_gay"] - 0.05, -10.0)
C.ui("c2_ngai_vang_duy_nhat", B["c2_ngai_vang_duy_nhat"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_khoi_to", B["c2_khoi_to"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_sao_khach_leo_len", B["c2_sao_khach_leo_len"] - 0.05, -10.0)
C.ui("c3_dua_ve_bao_tang", B["c3_dua_ve_bao_tang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_chup_hinh_voi", B["c3_chup_hinh_voi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_thang_tu", B["c4_thang_tu"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_son_ta_va_vang", B["c4_son_ta_va_vang"] - 0.05, -10.0)
C.ui("c4_hoi_dong_chuyen_mon", B["c4_hoi_dong_chuyen_mon"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_nen_giau_di", B["c5_nen_giau_di"] - 0.05, -10.0)
C.ui("c5_ghi_ro_cho", B["c5_ghi_ro_cho"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.bed("amb", None, None, "ambience/archive_room_air", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP13: cue nháp, sinh từ beats của tập")
