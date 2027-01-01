"""EP14 (Lễ Ban Sóc - Ngọ Môn): dựng audio_cue_sheet.json 5 bus cho kịch bản 8 chương (108,7 s).

Mọi tiếng khớp đúng cụm lời được đọc và việc nhìn thấy trên 3D stage.
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
CH, C = M.chapters, CueBoard(M)
at, hero, ui, stamp, bed = C.said, C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5, C6, C7, C8 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5", "c6", "c7", "c8"))
glide = lambda cid, t, i, db=-15.0: ui(cid, t, f"ui/cam_glide_0{i}", db, how="peak")

# c1: rương lịch bật mở, vua trên lầu, biển Ngọ Môn, cảnh báo luật
ui("c1_mo_ruong", at("phát lịch") - 0.35, "own/wood_chest", -11.5, how="start")
ui("c1_bay_lich", at("phát lịch"), "own/books_fly", -12.0, how="start")
glide("c1_vua", at("là vua") - 0.25, 1)
ui("c1_ngo_mon", at("cổng Ngọ Môn") - 0.1, "ui/label_pop_soft", -13.0, how="peak")
ui("c1_luat_so", at("nhận tội") - 0.2, "ui/label_pop_soft_02", -12.5, how="peak")
stamp("c1_phat_roi", at("phạt roi"), -10.5)

# c2: Khâm Thiên Giám viết, khắc ván gỗ, đóng dấu, in Bắc Nam 1809
glide("c2_kham", C2, 2, -14.0)
ui("c2_but_long", at("Khâm Thiên Giám") + 0.3, "own/brush_stroke", -12.5, how="start")
ui("c2_khac_1", at("khắc chữ"), "impact_sfx/rivet_hammer_hit_01", -13.5, x=520)
ui("c2_khac_2", at("khắc chữ") + 0.42, "impact_sfx/rivet_hammer_hit_02", -14.0, x=520)
ui("c2_mot_to", at("một tờ") - 0.15, "own/page_flip", -13.0, x=680)
ui("c2_giay_vang", at("giấy vàng") - 0.1, "ui/cloth_swish_01", -13.5, how="peak")
ui("c2_dong_dau", at("đóng dấu"), "impact/rubber_stamp_slam", -11.5, x=580)
ui("c2_1809_bac", at("hai mươi nghìn"), "ui/label_pop_soft", -12.5, x=320)
ui("c2_1809_nam", at("mười ba nghìn"), "ui/label_pop_soft_03", -12.5, x=760)

# c3: tháng đủ thiếu, vòng mực nông dân, thưởng 1842 vs nhận tội 1849
ui("c3_mo_lich", at("tháng đủ") - 0.2, "own/page_flip", -12.5, how="start")
ui("c3_nong_dan", at("Nhà nông"), "ui/cam_glide_03", -15.0, how="peak")
ui("c3_vong_muc", at("vòng mực"), "own/brush_stroke", -11.5, how="start")
ui("c3_thuong", at("ba tháng lương"), "impact/ding_winner_chime", -11.5, how="start")
stamp("c3_nhan_toi_1849", at("nhận tội", 1), -10.5)

# c4: 5 lối đi (đếm 5 lối, chéo giáo, kiệu vua, quan hai bên, voi ngựa)
C.count("c4_nam_loi", [at("năm lối") + 0.05 + 0.18 * i for i in range(5)], -13.0, [540, 320, 760, 140, 940], kind="own/lane_lit")
hero("c4_chan_giao", at("không phải muốn đi") + 0.15, "own/spears_cross", -10.0)
ui("c4_kieu_vua", at("cho vua") - 0.2, "own/royal_march", -13.0, how="start")
ui("c4_quan_ben", at("quan văn") - 0.1, "ui/cloth_swish_02", -13.5, how="peak")
ui("c4_voi_ngua", at("voi và ngựa") - 0.5, "own/elephant_steps", -11.5, how="start")

# c5: mồng 1 tháng Chạp, chuông trống, vua ngồi, 5 lạy, chia bậc 25 vs 1
ui("c5_xep_hang", at("mồng một") - 0.1, "own/royal_march", -13.5, how="start")
ui("c5_trong_hoi", at("Chuông trống"), "own/drum_roll", -11.0, x=640, how="start")
hero("c5_chuong_dong", at("Chuông trống") + 0.45, "own/bronze_bell", -9.5)
glide("c5_vua_ngoi", at("ngồi xuống") - 0.3, 1)
ui("c5_quy_xin", at("ra quỳ"), "ui/cloth_swish_01", -13.5, how="peak")
stamp("c5_nam_lay", at("lạy năm lạy"), -11.0)
ui("c5_bac_25", at("hai mươi lăm"), "ui/label_pop_soft", -12.5, x=320)
ui("c5_bac_1", at("mỗi làng"), "ui/label_pop_soft_02", -12.5, x=760)

# c6: điện Thái Hòa -> dời ra Ngọ Môn -> ban tới cả dân
glide("c6_thai_hoa", C6, 2, -14.0)
ui("c6_khien_ruong", at("cho dời ra") - 0.1, "own/wood_chest", -12.0, how="start")
ui("c6_trieu_dinh", at("triều đình"), "ui/label_pop_soft", -13.0, x=300)
hero("c6_ban_ca_dan", at("cả dân") - 0.15, "own/books_fly", -10.5)
ui("c6_dan_reo", at("cả dân") + 0.15, "own/crowd_rush", -13.0, how="start")

# c7: nhật thực 1879, lộn xộn 1889, 11 roi
glide("c7_nhat_thuc", at("có nhật thực") - 0.25, 3, -14.0)
ui("c7_doi_mong_2", at("sang mồng hai") - 0.1, "own/wood_chest", -12.5, how="start")
ui("c7_linh_chay", at("đi lại lộn xộn") - 0.2, "own/crowd_rush", -13.0, how="start")
hero("c7_va_do", at("lộn xộn giữa buổi lễ") + 0.15, "own/spill", -10.0)
ui("c7_11_roi", at("mười một roi"), "own/tally", -11.5, how="start")

# c8: 1945 -> điện thoại -> tái hiện Ngọ Môn -> nhận lịch lật trang kết
ui("c8_xe_lich", at("hết triều Nguyễn") - 0.2, "own/page_flip", -13.0, how="start")
ui("c8_dien_thoai", at("mở điện thoại"), "own/phone_chime", -11.5, how="start")
ui("c8_tai_hien", at("mấy năm gần đây") - 0.2, "own/crowd_rush", -13.0, how="start")
ui("c8_nhan_lich", at("được nhận") - 0.1, "ui/cloth_swish_02", -13.0, how="peak")
ui("c8_lat_ket", at("lật xem"), "own/page_flip", -12.0, how="start")

# Ambience xuyên suốt theo bối cảnh (trong nhà vs sân Ngọ Môn vs gió bão)
bed("amb_ngo_mon_1", None, C2, "ambience/wind_golden_loop", -18.5, 0.4, 0.4)
bed("amb_kham_giam", C2, at("Năm một nghìn tám trăm linh chín"), "ambience/archive_room_air", -18.0, 0.4, 0.4)
bed("amb_san_sach", at("Năm một nghìn tám trăm linh chín"), C4, "ambience/day_river_birds_loop", -18.5, 0.4, 0.4)
bed("amb_cong_le", C4, C7, "ambience/wind_golden_loop", -18.5, 0.4, 0.4)
bed("amb_truc_trac", C7, at("hết triều Nguyễn"), "ambience/hue_rain_light_loop", -18.5, 0.3, 0.4)
bed("amb_hien_dai", at("hết triều Nguyễn"), at("mấy năm gần đây"), "ambience/archive_room_air", -18.5, 0.3, 0.4)
bed("amb_ket", at("mấy năm gần đây"), None, "ambience/day_river_birds_loop", -18.5, 0.4, 0.9)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("EP14 (Lễ Ban Sóc - Ngọ Môn): 5 lớp âm thanh 8 chương bám sự việc trên hình."))
