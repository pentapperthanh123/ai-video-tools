"""EP15 (Hổ Quyền): dựng audio_cue_sheet.json 5 bus. Mỗi tiếng khớp cụm lời được đọc và việc nhìn thấy trong shots.ts."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import DUCKING, CueBoard, Marks  # noqa: E402

DUCKING["ratio"] = 1.95  # nhạc tập này to hơn mức chung 4 dB, nên lúc có lời phải nhường thêm một chút
M = Marks(EP.name)
CH, C = M.chapters, CueBoard(M)
at, hero, ui, stamp, bed = C.said, C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5, C6, C7, C8, C9 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9"))
glide = lambda cid, t, i, db=-15.0: ui(cid, t, f"ui/cam_glide_0{i}", db, how="peak")

# c1: hổ gầm vào ống kính, voi và hổ lao vào nhau, bảng điểm, hổ ngồi bệt
hero("c1_ho_gam", 0.05, "own/big_roar_1", -9.5, how="start")
ui("c1_ho_gu", at("nơi voi") - 0.95, "own/growl_2", -11.0, how="start")
ui("c1_ho_lao", at("nơi voi") + 0.05, "own/paws_run", -12.0, x=420, how="start")
ui("c1_voi_chay", at("nơi voi") - 0.1, "own/elephant_steps", -12.0, x=640, how="start")
hero("c1_va_nhau", at("voi đấu") + 0.1, "own/clash", -9.0)
ui("c1_voi_rong", at("voi đấu") + 0.22, "own/war_trumpet", -12.0, x=640, how="start")
ui("c1_voi_huc", at("Và gần như") + 0.15, "own/stomp", -12.0, x=620)
ui("c1_ho_khe", at("Và gần như") + 0.4, "own/hiss_1", -13.0, x=460, how="start")
ui("c1_ho_xiu", at("phải thua") + 0.35, "own/whimper", -14.0, x=480, how="start")
stamp("c1_ho_thua", at("phải thua"), -10.0)

# c2: đoàn thuyền, người Pháp ghi sổ, 40 voi 18 hổ, bãi vắng
for k in range(5):  # nhịp 1,24 s khớp STROKE trong hoQuyenStory.ts
    ui(f"c2_cheo_{k + 1}", at("Chuyện này") + 0.1 + 1.24 * k, "own/oars", -15.0 if k < 2 else -13.0, how="start")
ui("c2_ghi_so", at("Một người Pháp") + 0.1, "own/quill", -12.5, x=560, how="start")
ui("c2_voi_di_qua", at("Một người Pháp") + 0.5, "own/elephant_walk", -14.0, x=700, how="start")
ui("c2_40_voi", at("bốn mươi con voi") - 0.05, "own/herd", -11.5, how="start")
hero("c2_18_ho", at("mười tám con hổ") - 0.05, "own/pack_roar", -11.0, how="start")
ui("c2_bai_vang", at("không còn") - 0.3, "own/gust", -15.0, how="start")
ui("c2_voi_tho", at("Hết trận") + 0.05, "own/snort_2", -13.5, x=300, how="start")
ui("c2_voi_phay_tai", at("không còn") + 0.45, "own/ears", -15.0, x=760, how="start")

# c3: bờ sông, dây đứt, hổ xuống nước, sào đẩy
glide("c3_bo_song", C3, 1, -14.0)
ui("c3_voi_gu", at("Trước kia") + 0.05, "own/rumble", -12.0, x=360, how="start")
ui("c3_ho_khe", at("Trước kia") + 0.9, "own/hiss_2", -13.0, x=720, how="start")
ui("c3_dan_reo", at("bờ sông") - 0.3, "own/crowd_1", -15.5, how="start")
ui("c3_ho_giat", at("Chuyện kể") + 0.25, "own/big_roar_2", -12.5, how="start")
ui("c3_ho_cao", at("đứt dây") - 0.55, "own/scratch", -13.0, how="start")
hero("c3_day_dut", at("đứt dây"), "own/rope_snap", -9.0, how="peak")
hero("c3_um_nuoc", at("xuống nước") + 0.3, "own/splash", -9.0)
ui("c3_ho_phong", at("nhảy xuống") + 0.02, "own/roar_2", -12.0, how="start")
ui("c3_boi", at("bơi thẳng") - 0.05, "own/lap", -13.0, how="start")
ui("c3_ho_phi", at("bơi thẳng") + 0.35, "own/chuff", -13.5, x=520, how="start")
ui("c3_ho_gam", at("Vua Minh Mạng") + 0.05, "own/growl_1", -11.5, x=440, how="start")
ui("c3_sao_day", at("đẩy nó") + 0.2, "own/splash", -12.0, x=640)
ui("c3_ho_tuc", at("đẩy nó") + 0.3, "own/roar_1", -12.5, x=440, how="start")

# c4: xây tường, đo sân, năm cửa chuồng, kéo cửa
ui("c4_xep_gach", at("vua cho") - 0.1, "own/bricks", -11.0, how="start")
glide("c4_len_cao", at("hai vòng") + 0.1, 2, -14.0)
ui("c4_du_44", at("bốn mươi bốn") + 0.3, "ui/label_pop_soft", -13.5, how="peak")
C.count("c4_cua", [at("năm chuồng") + 0.11 * i for i in range(5)], -14.0, [300, 420, 540, 660, 780], last=2.0, kind="own/gate")
ui("c4_keo_cua", at("kéo bằng") - 0.1, "own/rope_pull", -10.5, how="start")
ui("c4_ho_trong_chuong", at("cửa kéo") + 0.02, "own/growl_3", -11.5, how="start")
ui("c4_ho_ra", at("kéo bằng") + 0.45, "own/paws_walk", -12.0, how="start")
ui("c4_gam_gu", at("mặt tường") - 0.1, "own/snarl", -14.0, how="start")

# c5: cân lệch, nanh và móng mất, hai cuốn sách, dây căng, hổ nhảy, voi chạy
hero("c5_can_lech", at("không cân") + 0.2, "own/scale_tip", -9.0, how="peak")
ui("c5_ho_bi_hat", at("không cân") + 0.38, "own/hiss_1", -13.5, x=300, how="start")
ui("c5_voi_dam", at("không cân") + 0.55, "own/snort_1", -13.0, x=760, how="start")
ui("c5_ho_doi", at("bị bỏ đói"), "own/whimper", -14.0, how="start")
ui("c5_ho_gu_doi", at("móng trước") + 0.15, "own/growl_2", -13.0, x=460, how="start")
ui("c5_be_nanh", at("bẻ nanh") + 0.15, "own/pliers", -12.0, x=620)
ui("c5_rut_mong", at("rút móng") + 0.1, "own/pliers", -12.0, x=700)
ui("c5_sach_roi", at("không riêng") + 0.05, "own/books", -10.5)
ui("c5_mo_sach", at("Năm một nghìn tám trăm hai mươi hai") - 0.25, "own/book_open", -12.5, how="start")
ui("c5_ghi_lai", at("ghi lại") - 0.05, "own/quill", -12.5, x=400, how="start")
ui("c5_voi_hang", at("được mời") - 0.05, "own/ears", -14.5, x=300, how="start")
ui("c5_voi_hang_tho", at("voi đấu hổ") + 0.1, "own/rumble", -13.0, x=700, how="start")
ui("c5_buoc_coc", at("buộc vào") + 0.05, "own/snarl", -13.5, how="start")
ui("c5_ho_cao_dat", at("rút móng", 1) - 0.05, "own/scratch", -13.5, how="start")
ui("c5_ho_ngam", at("khâu miệng") - 0.05, "own/growl_2", -12.0, how="start")
ui("c5_lay_da", at("vẫn nhảy") - 0.05, "ui/cloth_swish_01", -13.0, how="peak")
hero("c5_len_dau", at("đầu voi"), "own/grip", -9.5)
ui("c5_ho_gam", at("vẫn nhảy") - 0.02, "own/roar_2", -12.0, x=460, how="start")
ui("c5_voi_hoang", at("Voi sợ") - 0.1, "own/war_trumpet", -11.5, how="start")
ui("c5_voi_chay", at("bỏ chạy") - 0.05, "own/run_away", -10.0, how="start")

# c6: cổng Hổ Quyền, voi rước, bóng hổ, voi thẹn
glide("c6_cong", C6, 3, -14.0)
ui("c6_ho_thac_mac", at("Sao phải") + 0.5, "own/chuff", -14.0, x=700, how="start")
ui("c6_voi_di", at("Vì thời") + 0.1, "own/elephant_walk", -12.0, how="start")
ui("c6_voi_rong", at("sức mạnh") + 0.05, "own/trumpet_1", -13.0, how="start")
ui("c6_ho_ac", at("cái ác") - 0.45, "own/big_roar_1", -12.0, how="start")
ui("c6_che_mat", at("khó coi") - 0.15, "ui/cloth_swish_02", -13.0, how="peak")
ui("c6_ho_ngoi", at("Voi mà") + 0.05, "own/growl_1", -13.0, how="start")
ui("c6_voi_then", at("khó coi") + 0.15, "own/snort_2", -13.0, how="start")

# c7: trận 1904, từng đòn theo lời
ui("c7_voi_vao", at("Trận cuối") + 0.25, "own/elephant_walk", -12.0, how="start")
ui("c7_ho_rinh", at("Trận cuối") + 0.9, "own/growl_3", -12.0, x=380, how="start")
ui("c7_ho_gam_1", at("Thành Thái") + 0.05, "own/big_roar_2", -13.0, x=380, how="start")
ui("c7_dan_ri_ram", at("Thành Thái") - 0.2, "own/crowd_2", -16.0, how="start")
ui("c7_gam_gu", at("đi ngang") - 0.1, "own/snarl", -12.0, x=640, how="start")
ui("c7_voi_buoc", at("nó thản nhiên") + 0.02, "own/elephant_walk", -12.0, x=640, how="start")
ui("c7_voi_phi", at("nó thản nhiên") + 0.3, "own/snort_1", -13.0, x=700, how="start")
ui("c7_nam_voi_vao", at("năm con voi") - 0.3, "own/elephant_walk", -15.0, how="start")
ui("c7_ho_doa", at("thấy hổ") - 0.05, "own/roar_1", -12.5, how="start")
ui("c7_nam_voi_chay", at("thấy hổ") + 0.25, "own/run_away", -12.0, how="start")
ui("c7_khen", at("khen voi"), "own/crowd_1", -15.5, how="start")
ui("c7_phong_1", at("nhảy phắt") + 0.05, "own/roar_2", -12.5, how="start")
ui("c7_ho_chay", at("hổ nhảy phắt") - 0.1, "own/paws_run", -13.0, x=420, how="start")
hero("c7_nhay_1", at("trán voi"), "own/grip", -9.5)
ui("c7_voi_dau", at("trán voi") + 0.18, "own/trumpet_2", -12.5, x=700, how="start")
ui("c7_lac", at("lắc mạnh") - 0.1, "ui/cloth_swish_02", -13.0, how="peak")
ui("c7_ho_bam", at("Voi lắc") + 0.02, "own/hiss_2", -13.0, x=520, how="start")
ui("c7_voi_giam", at("lắc mạnh") + 0.12, "own/stomp", -12.0, x=600)
hero("c7_hat_xuong", at("hất xuống") + 0.42, "own/clash", -10.0)
hero("c7_phong_2", at("nhảy lên") - 0.1, "own/big_roar_2", -10.0, how="start")
ui("c7_ho_lay_da", at("Hổ lại") - 0.02, "own/paws_run", -12.0, x=500, how="start")
hero("c7_nhay_2", at("lần nữa"), "own/grip", -10.0)
ui("c7_voi_rong", at("Voi rống") - 0.03, "own/war_trumpet", -10.0, how="start")
ui("c7_voi_chay", at("chạy tới") - 0.05, "own/elephant_steps", -11.0, how="start")
hero("c7_ep_tuong", at("ép hổ vào") + 0.1, "own/wall_hit", -8.5)
ui("c7_ho_bi_ep", at("ép hổ vào") + 0.22, "own/roar_3", -12.5, x=640, how="start")
hero("c7_giam", at("giẫm chết") + 0.1, "own/stomp", -9.5)
ui("c7_ho_ren", at("Voi thắng") + 0.35, "own/whimper", -14.5, x=700, how="start")
ui("c7_dan_o", at("Voi thắng") - 0.05, "own/crowd_1", -13.0, how="start")
ui("c7_voi_thang", at("Voi thắng") + 0.1, "own/trumpet_2", -13.0, how="start")

# c8: điện Voi Ré, chuồng trống
glide("c8_duong", C8, 1, -15.0)
ui("c8_dien_hien", at("điện Voi Ré") - 0.05, "own/gate_2", -13.5)
ui("c8_chuong_trong", at("năm cái") - 0.4, "own/gust", -15.0, how="start")

# c9: hai đấu trường, hổ bước ra, con dấu cuối
glide("c9_mo_hinh", C9, 2, -14.0)
ui("c9_la_ma", at("la mã"), "own/gate_1", -12.5)
ui("c9_keo_cua", at("Nhưng ở đây") - 0.05, "own/rope_pull", -13.0, how="start")
ui("c9_ho_buoc", at("Nhưng ở đây") + 0.5, "own/paws_walk", -12.0, how="start")
ui("c9_ho_gu", at("Nhưng ở đây") + 0.25, "own/growl_3", -12.0, how="start")
ui("c9_voi_cho", at("thua rồi") - 0.55, "own/snort_1", -13.0, x=660, how="start")
stamp("c9_thua_roi", at("thua rồi"), -9.0)

# quang cảnh theo nơi
VO_TRAN, VAO_CHUONG, SAI_GON = at("Chuyện này"), at("Hổ bị bỏ"), at("hai người trong phái bộ")
bed("amb_san_1", None, VO_TRAN, "ambience/wind_golden_loop", -24.5, 0.3, 0.4)
bed("amb_song", VO_TRAN, C4, "ambience/song_huong_soft_loop", -23.0, 0.4, 0.4)
bed("amb_san_2", C4, VAO_CHUONG, "ambience/wind_golden_loop", -24.5, 0.4, 0.4)
bed("amb_chuong", VAO_CHUONG, SAI_GON, "ambience/archive_room_air", -24.0, 0.3, 0.4)
bed("amb_sai_gon", SAI_GON, C6, "ambience/day_river_birds_loop", -24.5, 0.4, 0.4)
bed("amb_san_3", C6, at("còn hổ là"), "ambience/wind_golden_loop", -24.5, 0.3, 0.3)
bed("amb_dem", at("còn hổ là"), at("Voi mà"), "ambience/night_field_insects_loop", -23.5, 0.2, 0.3)
bed("amb_san_4", at("Voi mà"), C8, "ambience/wind_golden_loop", -24.5, 0.3, 0.4)
bed("amb_dien", C8, at("Còn hổ, chỉ"), "ambience/day_river_birds_loop", -24.5, 0.4, 0.4)
bed("amb_ket", at("Còn hổ, chỉ"), None, "ambience/wind_golden_loop", -24.5, 0.4, 0.9)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("EP15 (Hổ Quyền): 5 lớp âm thanh 9 chương, bám việc trên hình."))
