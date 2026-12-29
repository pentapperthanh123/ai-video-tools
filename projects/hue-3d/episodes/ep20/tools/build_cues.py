"""EP20 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_chua_ra_tran", B["c1_chua_ra_tran"] - 0.05, -10.0)
C.ui("c2_cua_nha_tay_son", B["c2_cua_nha_tay_son"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_thanh_chin_khau", B["c2_thanh_chin_khau"] - 0.05, -10.0)
C.ui("c2_bon_mua", B["c2_bon_mua"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_ngu_hanh", B["c2_ngu_hanh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_than_oai_vo_dich", B["c3_than_oai_vo_dich"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c3_bo_non_cui_chao", B["c3_bo_non_cui_chao"] - 0.05, -10.0)
C.stamp("c4_giai_thoai_ke", B["c4_giai_thoai_ke"] - 0.05, -10.0)
C.ui("c4_sung_lan_banh", B["c4_sung_lan_banh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_nau_thanh_tien", B["c5_nau_thanh_tien"] - 0.05, -10.0)
C.ui("c5_moi_duoc_tra", B["c5_moi_duoc_tra"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_cua_nguoi_thua", B["c5_cua_nguoi_thua"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_dem_nau_chay", B["c5_dem_nau_chay"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_hai_lan_thang_thua", B["c5_hai_lan_thang_thua"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP20: cue nháp, sinh từ beats của tập")
