"""EP16 (Khiêm Lăng): dựng audio_cue_sheet.json 5 bus khớp từng việc trong phan_canh.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)
at, hero, ui, stamp, bed = C.said, C.hero, C.ui, C.stamp, C.bed

D = 0.07  # cảnh cắt trước chữ 0,07 giây (shots.ts)


def beats(period: float, a: float, b: float, phase: float = 0.0, hit: float = 0.0) -> list[float]:
    """Các lần chạm của một động tác lặp theo giây tuyệt đối: (t / period + phase) lẻ đúng bằng `hit`."""
    k = int((a / period + phase - hit) + 1)
    out = []
    while (t := (k + hit - phase) * period) < b:
        if t >= a:
            out.append(round(t, 3))
        k += 1
    return out


def each(cid: str, times: list[float], name: str, db: float, n: int = 3) -> None:
    for i, t in enumerate(times):
        ui(f"{cid}_{i + 1}", t, f"own/{name}_{i % n + 1}", db)


# c1: nắp mộ trượt, khiêng quan tài, 200 ngọn đuốc tắt
hero("c1_nap_mo", 1.0, "own/slab", -12.0, how="start")
ui("c1_dau_hoi", at("không có vua") + 0.1, "ui/glass_glint", -13.0, how="peak")
ui("c1_khieng", at("Người ta kể") - D, "own/walk", -12.5, how="start")
ui("c1_don_got", at("Người ta kể") + 0.3, "own/creak", -18.0, how="start")
ui("c1_duoc_chay", at("Khoảng hai trăm"), "ui/cloth_swish_01", -14.0, how="start")
ui("c1_duoc_tat", at("bị xử tử") - 0.05, "own/gust", -12.0, how="start")
for k in range(6):
    ui(f"c1_duoc_tat_{k + 1}", at("bị xử tử") + 0.05 + 0.3 * k, f"ui/light_switch_tock_0{k + 1}", -17.0, how="peak")
stamp("c1_khong_ai_lo", B["c1_khong_ai_lo"] - 0.05, -10.5)
ui("c1_duoc_cuoi", at("rợn người") + 0.1, "own/gust", -16.0, how="start")

# c2: sách và con triện, lật sử, vua mất, xây hầm, an táng
ui("c2_kinh_lup", at("Nhưng tới giờ") + 0.2, "ui/glass_glint", -15.0, how="peak")
stamp("c2_trien", at("chưa từng") + 0.12, -10.0)
each("c2_lat", beats(0.62, at("Không thấy sử liệu") - D, at("Theo ghi chép") - 0.15), "page", -13.5)
ui("c2_vua_mat", at("vua mất") + 0.1, "ambience/temple_bell_1815_tail", -15.0, how="start")
ui("c2_nen_tat", at("vua mất") + 0.18, "own/gust", -19.0, how="start")
ui("c2_cui", at("tháng Bảy") + 0.1, "ui/cloth_swish_02", -14.0, how="start")
for i in (0, 1):
    each(f"c2_gach_{i + 1}", [at("Tháng Tám") - D + 0.15 + 0.3 * (i + 2 * k) + 0.45 for k in range(3)], "brick", -15.0, 2)
ui("c2_an_tang", at("Cuối năm đó") - D, "own/walk", -12.5, how="start")

# c3: dựng công trình, mở lọng, viết, tuồng, ghế trống, khắc bia, nhận lỗi
ui("c3_sao_don", at("sống dai") + 0.1, "ui/mascot_pop", -13.5, how="peak")
for i, name in enumerate(("brick_1", "clash_1", "clash_2", "clash_3")):  # nền, cột, mái dưới, mái trên vào chỗ
    ui(f"c3_dung_{i + 1}", at("vua cho xây") - D + 0.45 + 0.42 + 0.5 * i, f"own/{name}", -12.5)
ui("c3_mo_long", at("hoàn thành") + 0.1, "ui/flag_flutter", -13.0, how="start")
ui("c3_vua_vao", at("vua lui tới") - 0.9, "own/walk", -16.0, how="start")
ui("c3_doc_tho", at("đọc sách, làm thơ"), "own/brush_1", -13.0, how="start")
for i in range(4):
    ui(f"c3_tuong_{i + 1}", at("xem hát tuồng") + 0.2 + 0.72 * i, f"ui/cloth_swish_0{i % 2 + 1}", -14.0, how="start")
ui("c3_khong_con", at("Vua lại không"), "own/creak", -18.0, how="start")
each("c3_duc_bia", [at("Thường bia lăng") - D + 0.3 * (k + 0.78) for k in range(6)], "chisel", -13.0)
each("c3_tu_viet", [at("Còn năm") + 0.1 + 0.72 * k for k in range(3)], "brush", -13.5)
ui("c3_cui_lay", at("tự nhận lỗi") + 0.1, "ui/cloth_swish_02", -13.5, how="start")

# c4: gánh đá, ép 3 năm, kéo đá, nổi dậy, trước cửa thành, đổi biển, tường bóng
ui("c4_ganh_1", at("Thứ hai") - D, "own/walk", -12.5, how="start")
ui("c4_ganh_2", at("Vạn Niên Cơ") - 0.1, "own/walk", -13.0, how="start")
ui("c4_don_ganh", at("Thứ hai") + 0.7, "own/creak", -18.0, how="start")
ui("c4_gach_6_nam", at("rút tiến độ"), "own/brush_1", -11.5, how="start")
ui("c4_da_roi", at("ba năm") + 0.38, "own/brick_2", -13.0)
hero("c4_ep_3_nam", at("ba năm") + 0.05, "own/clash_2", -11.5)
ui("c4_keo_da", at("Dân gian lưu truyền"), "own/creak", -15.0, how="start")
ui("c4_khuyu", at("máu dân") + 0.05, "own/brick_2", -13.0)
each("c4_cuoc_hao", beats(0.95, at("Dân gian lưu truyền") - D, at("máu dân") + 0.5, 0.0, 0.78), "hoe", -16.5)
ui("c4_noi_day", at("dẫn binh thợ"), "ui/cloth_swish_02", -12.5, how="start")
ui("c4_chay_toi", at("Họ cầm") - D, "own/run", -11.5, how="start")
each("c4_quat_chay", beats(0.72, at("Họ cầm") + 2.0, at("dập tắt") - 0.15, 0.0, 0.78), "clash", -14.0)
hero("c4_dong_cong", at("loạn Chày Vôi") + 0.85, "ui_sfx/door_close_clack", -10.5, how="peak")
stamp("c4_loan_chay_voi", B["c4_loan_chay_voi"] - 0.05, -10.5)
for k in range(3):
    ui(f"c4_chay_roi_{k + 1}", at("dập tắt") + 0.24 + 0.08 * k, f"own/clash_{k + 1}", -14.0 - k)
ui("c4_lui", at("dập tắt"), "own/walk", -15.0, how="start")
ui("c4_ha_bien", at("đổi tên") + 0.15, "own/creak", -13.5, how="start")
ui("c4_treo_bien", at("đổi tên") + 2.05, "own/clash_1", -12.5)
ui("c4_bong", at("nuôi lớn lời đồn") + 0.3, "own/gust", -16.0, how="start")
stamp("c4_la_minh_doan", at("mình đoán") + 0.05, -11.0)

# c5: rương trên bản vẽ, phu vác cuốc, can ngăn, đào 10 ngày
ui("c5_kho_bau", at("kho báu") + 0.1, "ui/glass_glint", -12.5, how="peak")
ui("c5_go_ban_1", at("Pháp thuộc"), "ui_sfx/dossier_tap_01", -14.0, how="peak")
ui("c5_go_ban_2", at("Pháp thuộc") + 0.6, "ui_sfx/dossier_tap_02", -14.0, how="peak")
ui("c5_phu_vao", at("cho đào tìm"), "own/walk", -12.5, how="start")
ui("c5_bai_can", at("phản đối"), "ui/cloth_swish_01", -12.5, how="peak")
for i in (0, 1):
    each(f"c5_cuoc_{i + 1}", beats(0.84, at("Nhưng người Pháp") - D, at("chẳng thấy gì") - 0.1, 0.5 * i, 0.78), "hoe", -13.0)
stamp("c5_chang_thay_gi", B["c5_chang_thay_gi"] - 0.05, -10.0)

# c6: hai ngôi mộ, năm dấu hỏi, tô vàng tạp chí, 200 lính, 200 đốm lửa, kết
ui("c6_mo_gia", at("mộ giả") + 0.1, "own/brick_1", -14.0)
ui("c6_mo_that", at("mộ thật?") + 0.1, "own/brick_2", -14.0)
ui("c6_nghi_trang", at("mộ nghi trang") + 0.1, "own/brick_1", -14.0)
for k in range(5):
    ui(f"c6_hoi_{k + 1}", at("nằm ở đâu") - D + 0.3 + 0.2 * k, f"ui/count_pop_0{k + 1}", -15.0, how="peak")
ui("c6_to_vang_1", at("con số hai trăm") + 0.25, "ui_sfx/highlighter_marker_swipe", -12.5, how="start")
ui("c6_to_vang_2", at("thời Nguyễn"), "ui_sfx/highlighter_marker_swipe", -13.5, how="start")
ui("c6_linh_xep_hang", at("hai trăm lính canh") - D, "own/walk", -12.0, how="start")
ui("c6_linh_quay", at("bảo vệ") - 0.05, "ui/cloth_swish_02", -13.0, how="start")
ui("c6_dom_lua", at("hai trăm người", 2), "ui/cloth_swish_01", -14.0, how="start")
ui("c6_lua_tat", at("bị giết", 1) + 0.15, "own/gust", -12.5, how="start")
ui("c6_ket_200", at("không ai biết từ đâu") + 0.1, "ui/outro_pop", -13.5, how="peak")

# Ambience beds theo ánh sáng ngày/đêm/phòng tư liệu
bed("amb_night_open", 0.0, CH["c2"]["start"], "ambience/night_field_insects_loop", -17.0, 0.3, 0.5)
bed("amb_day_mid", CH["c2"]["start"], CH["c4"]["start"], "ambience/day_river_birds_loop", -18.5, 0.5, 0.5)
bed("amb_storm", CH["c4"]["start"], CH["c5"]["start"], "ambience/wind_golden_loop", -17.5, 0.5, 0.5)
bed("amb_end", CH["c5"]["start"], None, "ambience/day_river_birds_loop", -18.0, 0.5, 0.8)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    C.write("EP16: 5-bus cue sheet cho 35 cảnh Khiêm Lăng")
