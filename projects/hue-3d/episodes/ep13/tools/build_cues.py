"""EP13 (Hồ Thủy Tiên): dựng audio_cue_sheet.json, 5 bus 3D, không dùng foley giấy 2D.

Mỗi tiếng là tiếng của một việc nhìn thấy trong shots.ts và bám đúng cụm từ được đọc. Con dấu tối đa ba lần.
Nhạc nền sfx/score.wav là bản người dùng chọn (score.json, mode custom): KHÔNG chạy build_score.py của tập này.
"""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
CH, C = M.chapters, CueBoard(M)
at, hero, ui, stamp, bed = C.said, C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5, C6 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5", "c6"))
glide = lambda cid, t, i, db=-15.0: ui(cid, t, f"ui/cam_glide_0{i}", db, how="peak")

# c1: đo rồng, rồi "bị bỏ hoang"
ui("c1_thuoc", at("dài năm mươi"), "own/tape", -15, how="start")
glide("c1_doi", at("nằm giữa"), 1)
stamp("c1_bo_hoang", at("bị bỏ hoang"), -10.5)

# c2: tiền đổ xuống, rồng mọc lên, khán đài, máng trượt, sang tên, khóa cổng
glide("c2_vao", C2, 2, -14)
hero("c2_do_tien", at("đổ bảy mươi tỷ") + 0.4, "own/splash", -11)
ui("c2_rong_len", at("đổ bảy mươi tỷ") + 0.55, "own/water_rise", -14, how="start")
ui("c2_nhac_nuoc", at("nhạc nước") - 0.1, "own/fountain", -17, how="start")
ui("c2_truot_1", at("máng trượt nước") + 0.15, "own/splash_ride_1", -14, x=400)
ui("c2_truot_2", at("hoành tráng"), "own/splash_ride_2", -14, x=700)
ui("c2_sang_ten", at("đổi chủ"), "own/page_turn", -12, how="start")
ui("c2_cong_ren", at("đóng cửa") - 1.0, "own/gate_creak", -15, how="start")
hero("c2_cong_sap", at("đóng cửa") + 0.02, "own/gate_slam", -9.5)

# c3: mở mái vòm, cầu thang, rễ cây, kính vỡ, ba con cá sấu
ui("c3_mo_vom", C3 + 0.6, "ui/cloth_swish_01", -13.5, how="peak")
ui("c3_cau_thang", at("Bạn có thể"), "own/stairs", -15, how="start")
glide("c3_ham", at("lên hàm răng"), 3)
ui("c3_re", at("rễ cây") - 0.4, "own/root_creak", -14, how="start")
hero("c3_kinh_vo", at("vỡ vụn"), "own/glass_break", -10.5)
C.count("c3_sau", [at("ba con cá sấu") + 0.12 + 0.22 * i for i in range(3)], -13, [320, 760, 540], kind="own/croc")

# c4: tờ báo, tim đập, phóng viên, máy bay, đoàn quay
ui("c4_bao", at("báo Mỹ"), "own/page_turn", -11, how="start")
ui("c4_tim", at("người yếu tim"), "own/heartbeat", -11, how="start")
ui("c4_anh_1", at("lập tức"), "own/shutter", -12, x=380)
ui("c4_anh_2", at("đưa tin") + 0.05, "own/shutter", -12, x=720)
ui("c4_may_bay", at("ca nhạc quốc") + 0.45, "own/plane_pass", -14, how="peak")
ui("c4_den_quay", at("chọn chính") - 0.05, "own/lamp_1", -11, how="start")

# c5: cần cẩu, phá dỡ, giữ lại, nhà cũ sập
ui("c5_can_cau", C5 + 0.15, "own/crane_creak", -14, how="start")
stamp("c5_pha_do", at("phá dỡ con"), -10.5)
glide("c5_nam_rong", at("Trớ trêu"), 1)
stamp("c5_giu_lai", at("giữ lại rồng"), -10.5)
hero("c5_nha_sap", at("dỡ các nhà") + 0.05, "own/house_crash", -8.5)

# c6: đá lát từng tấm, đèn bật, chụp ảnh, dòng khách
lat = at("lát hơn")
C.count("c6_da", [lat + 0.35 + 0.3 * i for i in range(5)], -13.5, [260, 400, 540, 680, 820], last=1.5, kind="own/slab")
C.count("c6_den", [at("lắp đèn") + 0.05 + 0.2 * i for i in range(3)], -11.5, [300, 540, 780], last=1.0, kind="own/lamp")
ui("c6_anh", at("chụp ảnh") + 0.1, "own/shutter", -11.5)
ui("c6_dung_leo", at("đừng leo"), "ui/cloth_swish_02", -13, how="peak")
ui("c6_may_bay", at("nửa vòng") + 0.35, "own/plane_pass", -14.5, how="peak")
glide("c6_reu", at("rêu phong hay"), 2)
glide("c6_dep", at("sáng đẹp"), 3)

# nền: ngày nắng có chim, thời bỏ hoang có gió, đêm có côn trùng
bed("amb_ngay_1", None, at("Ngược đời"), "ambience/day_river_birds_loop", -17.5, 0.4, 0.4)
bed("amb_gio_1", at("Ngược đời"), C2, "ambience/wind_golden_loop", -17.0, 0.3, 0.4)
bed("amb_ngay_2", C2, at("rồi tới năm"), "ambience/day_river_birds_loop", -17.5, 0.4, 0.5)
bed("amb_gio_2", at("rồi tới năm"), C3, "ambience/wind_golden_loop", -17.0, 0.4, 0.4)
bed("amb_long_ho", C3, at("Hơn chục năm"), "ambience/song_huong_soft_loop", -17.5, 0.4, 0.4)
bed("amb_gio_3", at("Hơn chục năm"), at("chọn chính"), "ambience/wind_golden_loop", -17.0, 0.4, 0.4)
bed("amb_dem_1", at("chọn chính"), C5, "ambience/night_field_insects_loop", -18.0, 0.3, 0.4)
bed("amb_gio_4", C5, at("Trớ trêu"), "ambience/wind_golden_loop", -17.0, 0.4, 0.4)
bed("amb_ngay_3", at("Trớ trêu"), at("lắp đèn"), "ambience/day_river_birds_loop", -17.5, 0.4, 0.4)
bed("amb_dem_2", at("lắp đèn"), at("Ghé chơi"), "ambience/night_field_insects_loop", -18.0, 0.3, 0.4)
bed("amb_ngay_4", at("Ghé chơi"), None, "ambience/day_river_birds_loop", -17.5, 0.4, 0.9)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("EP13 (Hồ Thủy Tiên): 5 lớp âm thanh bám sự việc trên hình. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
