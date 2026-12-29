"""EP22 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_cung_co_ly", B["c1_cung_co_ly"] - 0.05, -10.0)
C.ui("c2_phe_hue_noi_truoc", B["c2_phe_hue_noi_truoc"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_cai_khuy", B["c2_cai_khuy"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_tien_than_cua_ao_dai", B["c2_tien_than_cua_ao_dai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_dat_luon_cau_ca", B["c2_dat_luon_cau_ca"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_cam_quan_khong_day", B["c2_cam_quan_khong_day"] - 0.05, -10.0)
C.ui("c3_phe_ha_noi", B["c3_phe_ha_noi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_cho_om_nguoi", B["c3_cho_om_nguoi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_ra_doi_ngay_nao", B["c4_ra_doi_ngay_nao"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_chua_xac_dinh_duoc", B["c4_chua_xac_dinh_duoc"] - 0.05, -10.0)
C.ui("c5_noi_ve_goc", B["c5_noi_ve_goc"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_noi_ve_dang", B["c5_noi_ve_dang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_mac_ca_hai", B["c5_mac_ca_hai"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/day_river_birds_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP22: cue nháp, sinh từ beats của tập")
