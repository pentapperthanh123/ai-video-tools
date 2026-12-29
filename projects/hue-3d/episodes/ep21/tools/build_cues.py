"""EP21 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_khong_co_ai", B["c1_khong_co_ai"] - 0.05, -10.0)
C.ui("c2_khong_vo", B["c2_khong_vo"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_khong_ai_cung_gio", B["c2_khong_ai_cung_gio"] - 0.05, -10.0)
C.ui("c3_tam_tram_bon_muoi_tam", B["c3_tam_tram_bon_muoi_tam"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_gop_tien_gop_dat", B["c3_gop_tien_gop_dat"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_vua_tu_duc_dat_ten", B["c3_vua_tu_duc_dat_ten"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_mot_nghin_chin_tram_linh_mot", B["c4_mot_nghin_chin_tram_linh_mot"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_biet_nuong_nho", B["c4_biet_nuong_nho"] - 0.05, -10.0)
C.ui("c4_ba_bac_theo", B["c4_ba_bac_theo"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_la_mo_gio", B["c4_la_mo_gio"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_le_gio_chung", B["c5_le_gio_chung"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_tung_so_khong_ai", B["c5_tung_so_khong_ai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.bed("amb", None, None, "ambience/night_field_insects_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP21: cue nháp, sinh từ beats của tập")
