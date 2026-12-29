"""EP12 v6: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5, C6 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5", "c6"))

# Chương 1: Hook nghịch lý Chùa Hà vs Thiên Mụ & đám cưới trong chùa
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -13, how="start", group="c1_open")
ui("c1_buoc", 0.35, "own/steps", -14, how="start")
stamp("c1_chia", B["c1_chiatay"], -9.5)
stamp("c1_hangthuan", B["c1_hangthuan"], -9.0)

# Chương 2: Tích cũ bến sông
ui("c2_to", C2, "own/page_turn", -12, how="start")
stamp("c2_cam", B["c2_cam"], -10.5)
hero("c2_dem", C.said("Từ đó") - 0.25, "own/night_gust", -12, how="start", group="c2_dem")
stamp("c2_chiare", B["c2_chiare"], -10.0)

# Chương 3: NNC Hồ Vĩnh & Lễ hằng thuận
ui("c3_to", C3, "own/page_turn", -12, how="start")
ui("c3_the", B["c3_hovinh"], "ui_sfx/paper_card_slide", -13, how="start")
stamp("c3_khongthat", B["c3_khongthat"], -9.5)
ui("c3_hangthuan", B["c3_hangthuan"], "own/light_on_1", -11, how="start")

# Chương 4: NNC Phan Thuận An & mẹo cảnh giác
ui("c4_to", C4, "own/page_turn", -12, how="start")
ui("c4_the", B["c4_phanthuanan"], "ui_sfx/paper_card_slide", -13, how="start")
stamp("c4_canhgiac", B["c4_canhgiac"], -10.0)

# Chương 5: Tâm lý học (thiên kiến xác nhận & tự ám thị)
hero("c5_wipe", C5, "ui_sfx/cross_section_whoosh", -13, how="start", group="c5_wipe")
ui("c5_thienkien", B["c5_thienkien"], "ui_sfx/paper_card_slide", -13, how="start")
ui("c5_amthi", B["c5_amthi"], "own/wood_set_1", -11.5)
stamp("c5_dochochua", B["c5_dochochua"], -10.0)

# Chương 6: 2 quả chuông 1710/1815, 108 phiền não, thơ vua Thiệu Trị & cái kết
ui("c6_to", C6, "own/page_turn", -12, how="start")
ui("c6_1710", B["c6_1710"], "own/wood_set_2", -12)
s = T["T_STROKE"]
hero("c6_chuong_1", s[0], "own/bell", -9.0, how="start", group="c6_chuong_a")
hero("c6_chuong_2", s[1], "own/bell", -9.0, how="start", group="c6_chuong_b")
hero("c6_chuong_3", s[2], "own/bell_soft", -10.0, how="start", group="c6_chuong_c")
hero("c6_chuong_4", s[3], "own/bell", -9.5, how="start", group="c6_chuong_d")
ui("c6_buoc", B["c6_namtay"], "own/steps", -14.5, how="start")
ui("c6_nguoi", B["c6_nguoi"], "own/light_on_2", -11.5, how="start")

# Ambience theo quang cảnh từng chương
bed("amb_c1", None, C2, "ambience/song_huong_soft_loop", -14.5, 0.4, 0.5)
bed("amb_c2_chieu", C2, C.said("Từ đó"), "ambience/wind_golden_loop", -15.5, 0.4, 0.5)
bed("amb_c2_dem", C.said("Từ đó"), C3, "ambience/night_field_insects_loop", -16.0, 0.4, 0.5)
bed("amb_c3_c5", C3, C6, "ambience/day_river_birds_loop", -16.0, 0.4, 0.6)
bed("amb_c6_dem", C6, B["c6_namtay"] - 0.5, "ambience/night_river_insects_loop", -15.5, 0.4, 0.6)
bed("amb_c6_chieu", B["c6_namtay"] - 0.5, None, "ambience/wind_golden_loop", -15.5, 0.5, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep12 v6 (~2 phút), 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
