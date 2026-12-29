"""EP24 (bản khung): sinh audio_cue_sheet.json mức cơ bản: chuyển chương, con dấu, nhãn chữ, quang cảnh. Tiếng riêng của cảnh thêm khi có hình thật."""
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
C.stamp("c1_nhung_nguoi_khong_quen", B["c1_nhung_nguoi_khong_quen"] - 0.05, -10.0)
C.stamp("c2_kinh_do_that_thu", B["c2_kinh_do_that_thu"] - 0.05, -10.0)
C.ui("c2_co_nguon_ghi", B["c2_co_nguon_ghi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c2_nhieu_ngan", B["c2_nhieu_ngan"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c2_chua_co_con_so", B["c2_chua_co_con_so"] - 0.05, -10.0)
C.ui("c3_toi_cuoi_thang", B["c3_toi_cuoi_thang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_chao_loang", B["c4_chao_loang"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c4_nuoc_trong", B["c4_nuoc_trong"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.stamp("c4_cho_nguoi_chet_khat", B["c4_cho_nguoi_chet_khat"] - 0.05, -10.0)
C.ui("c4_toi_suoi", B["c4_toi_suoi"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_dan_am_hon", B["c5_dan_am_hon"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.ui("c5_them_cui", B["c5_them_cui"] - 0.05, "ui_sfx/paper_card_slide", -14.0)
C.bed("amb", None, None, "ambience/night_field_insects_loop", -16.0, 0.4, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP24: cue nháp, sinh từ beats của tập")
