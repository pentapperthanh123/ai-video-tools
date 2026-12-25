"""EP11: sinh audio_cue_sheet.json (5 lớp) từ beats.ts, counts.ts và vo_timing.json. Hình có vật gì chuyển động thì nghe đúng vật đó."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

# Chương 1: con số sai
hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -12.5, how="start", group="c1_open")
stamp("c1_sai", B["c1_sai"] + 0.05, -9)
ui("c1_khac", B["c1_khac"], "own/brush", -13, how="start")

# Chương 2: vạc đồng (chuông 1710 nay không đánh nữa nên không có tiếng chuông)
ui("c2_in", C2, "ui/cam_glide_02", -14, how="peak")
C.count("c2_tha", T["T_TOSS"][::2], -11.5, (380, 700, 460, 620, 540, 420, 660), 0.0, "own/metal_drop")
stamp("c2_thoi", B["c2_khongdanh"], -10)

# Chương 3: rùa đá cõng bia
hero("c3_rua", B["c3_rua"], "own/stone_set", -10, group="c3_rua")
ui("c3_chu", T["T_CHARS"][0], "own/brush", -11.5, how="start")
stamp("c3_bv", B["c3_bvqg"], -9.5)

# Chương 4: chiếc xe. Đoạn năm 1963 để yên: chỉ có tiếng xe đi xa dần, không có tiếng nhấn nào
stamp("c4_oto", B["c4_oto"] + 0.12, -9)
hero("c4_xe", C.said("Năm một nghìn chín"), "own/car_pass", -15, how="start", group="c4_xe")

# Chương 5: đi thêm vài chục bước
ui("c5_in", C5, "ui/cam_glide_01", -14, how="peak")
ui("c5_buoc", B["c5_buoc"] - 0.3, "own/steps", -13, how="start")

# Quang cảnh
bed("amb_san_1", None, C.said("Người ta kể"), "ambience/day_river_birds_loop", -16, 0.4, 0.5)
bed("amb_lo", C.said("Người ta kể"), C.said("Chuông cao"), "own/fire_loop", -14, 0.4, 0.4)
bed("amb_san_2", C.said("Chuông cao"), C.said("Năm một nghìn chín"), "ambience/day_river_birds_loop", -16, 0.4, 0.6)
bed("amb_san_3", C.said("Một năm sau"), None, "ambience/day_river_birds_loop", -16, 0.8, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep11, 5 lớp âm thanh. SINH TỰ ĐỘNG bởi tools/build_cues.py."))
