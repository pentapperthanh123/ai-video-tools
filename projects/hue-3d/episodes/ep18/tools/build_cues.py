"""EP18 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_co_phai_xin_phep", B["c1_co_phai_xin_phep"] - 0.05, -10.0)
C.ui("c2_nhan_hieu_chung_nhan", B["c2_nhan_hieu_chung_nhan"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_cung_phai_xin", B["c2_cung_phai_xin"] - 0.05, -10.0)
C.stamp("c2_la_cai_lo_go", B["c2_la_cai_lo_go"] - 0.05, -10.0)
C.ui("c3_thang_sau_nam", B["c3_thang_sau_nam"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_hang_mi", B["c3_hang_mi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_hoan_nghenh", B["c3_hoan_nghenh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_bun_gio_heo", B["c4_bun_gio_heo"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_thit_bo_them_vao", B["c4_thit_bo_them_vao"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_di_xa_duoc", B["c5_di_xa_duoc"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/day_river_birds_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP18: cue nháp, sinh từ beats của tập")
