"""EP25 (Kinh thành Huế): dựng audio_cue_sheet.json, 5 bus 3D, bám sát sự việc trong shots.ts."""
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

# c1
stamp("c1_nham", at("Ngọ Môn là cổng"), -10.5)
glide("c1_vong", at("vòng giữa"), 1)
hero("c1_mo_ketrai", at("mở lại vào năm"), "own/lock_open", -10.5)

# c2
glide("c2_in", C2, 2, -14.0)
hero("c2_ram", at("Khởi công") + 0.2, "own/earth_ram", -11.5)
ui("c2_thuoc1", at("mười cây số"), "own/tape", -14.0, how="start")
ui("c2_thuoc2", at("hai mươi mốt"), "own/tape", -13.5, how="start")
glide("c2_phao_dai", C2 + 18.0, 3)

# c3
glide("c3_in", C3, 1, -14.0)
ui("c3_cua_ngan", at("giăng dây"), "own/wood_creak", -14.0, how="start")
hero("c3_cua_sap", at("đánh sập vòm cửa"), "own/flood_collapse", -9.0)
stamp("c3_stamp_sap", at("Cửa Sập"), -11.0)
glide("c3_nha_do", at("Cửa Nhà Đồ"), 2)

# c4
glide("c4_in", C4, 3, -14.0)
ui("c4_1885", at("rút khỏi kinh thành"), "own/marche", -14.5, how="start")
glide("c4_bac", C4 + 9.5, 1)
hero("c4_ketrai_2026", at("mở thông xe"), "own/traffic_flow", -11.0)
stamp("c4_stamp_2026", at("ba mươi tháng năm"), -10.5)

# c5
glide("c5_in", C5, 2, -14.0)
ui("c5_sluice", at("Đông Thành Thủy Quan"), "own/wood_creak", -13.5, how="start")
hero("c5_boat", at("thuyền chở lương"), "own/river_row", -11.5)

# c6
glide("c6_in", C6, 1, -14.0)
ui("c6_march", at("năm lối đi"), "own/marche", -13.5, how="start")
glide("c6_side", C6 + 18.0, 2)

# c7
glide("c7_in", C7, 3, -14.0)
ui("c7_thuoc", at("ba mét bảy"), "own/tape", -14.5, how="start")
hero("c7_phuc_dung", at("phục dựng trở lại"), "own/wood_set", -11.0)

# c8
glide("c8_in", C8, 1, -14.0)
ui("c8_traffic_end", at("đang dần trở lại"), "own/traffic_flow", -13.5, how="start")
glide("c8_chon", at("Lần tới tới Huế"), 2)

# Ambience beds theo ánh sáng ngày / lũ / đêm / hoàng hôn
bed("amb_1", None, at("đánh sập vòm cửa"), "ambience/day_river_birds_loop", -17.5, 0.4, 0.4)
bed("amb_storm", at("đánh sập vòm cửa"), C4, "ambience/wind_golden_loop", -16.5, 0.3, 0.4)
bed("amb_night", C4, at("Cửa Chánh Tây"), "ambience/night_field_insects_loop", -18.0, 0.3, 0.4)
bed("amb_day2", at("Cửa Chánh Tây"), C5, "ambience/day_river_birds_loop", -17.5, 0.4, 0.4)
bed("amb_water", C5, C6, "ambience/song_huong_soft_loop", -17.0, 0.4, 0.4)
bed("amb_day3", C6, at("Đại Cung Môn"), "ambience/day_river_birds_loop", -17.5, 0.4, 0.4)
bed("amb_wind_tct", at("Đại Cung Môn"), C8, "ambience/wind_golden_loop", -17.0, 0.4, 0.4)
bed("amb_end", C8, None, "ambience/day_river_birds_loop", -17.5, 0.4, 0.9)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("EP25 (Kinh thành Huế): 5 lớp âm thanh bám sự việc trên hình. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
