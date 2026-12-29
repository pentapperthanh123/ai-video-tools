"""EP19 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_ton_kem_nhat", B["c1_ton_kem_nhat"] - 0.05, -10.0)
C.ui("c1_vua_mat", B["c1_vua_mat"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c1_ba_muoi_mot", B["c1_ba_muoi_mot"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_chua_thay_van_ban_goc", B["c2_chua_thay_van_ban_goc"] - 0.05, -10.0)
C.ui("c2_sat_thep_xi_mang", B["c2_sat_thep_xi_mang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_do_su", B["c2_do_su"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_thanh_rong", B["c3_thanh_rong"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_nguoi_che_noi", B["c4_nguoi_che_noi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_nguoi_khen_noi", B["c4_nguoi_khen_noi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_gan_mot_tram_nam", B["c4_gan_mot_tram_nam"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_cua_ong_vua", B["c5_cua_ong_vua"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.bed("amb", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP19: cue nháp, sinh từ beats của tập")
