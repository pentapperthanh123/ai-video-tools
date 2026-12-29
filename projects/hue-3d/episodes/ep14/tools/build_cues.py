"""EP14 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.ui("c1_le_thoai_vi", B["c1_le_thoai_vi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c1_khong_he_doc", B["c1_khong_he_doc"] - 0.05, -10.0)
C.ui("c1_truoc_ngo_mon", B["c1_truoc_ngo_mon"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c1_trao_an_va_kiem", B["c1_trao_an_va_kiem"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_do_lai", B["c2_do_lai"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_khong_co_cau_nay", B["c2_khong_co_cau_nay"] - 0.05, -10.0)
C.ui("c2_phai_doan", B["c2_phai_doan"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_khong_co_cau_ay", B["c2_khong_co_cau_ay"] - 0.05, -10.0)
C.ui("c3_chi_la_som_hon", B["c3_chi_la_som_hon"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_chieu_gui_quoc_dan", B["c3_chieu_gui_quoc_dan"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c3_chieu_gui_hoang_toc", B["c3_chieu_gui_hoang_toc"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_ghep_vao_khung_canh", B["c4_ghep_vao_khung_canh"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c5_duoc_ghep_vao_sau", B["c5_duoc_ghep_vao_sau"] - 0.05, -10.0)
C.bed("amb", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP14: cue nháp, sinh từ beats của tập")
