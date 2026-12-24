"""EP11: sinh audio_cue_sheet.json (5 lớp)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

hero("c1_bell", 0.0, "own/bell_1710", -9.5, how="start", group="c1_bell")
stamp("c1_sai", B["c1_sai"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c1_can", B["c1_can"], "ui/label_pop_soft", -14)
hero("c2_doc", C2, "own/bell_1710", -11.0, how="start", group="c2_doc")
ui("c2_size", B["c2_size"], "ui_sfx/quill_scroll_open", -13, how="start")
ui("c2_2013", B["c2_2013"], "ui/label_pop_soft_02", -14)
hero("c3_bia", C3, "own/concrete_thud", -9.5, how="start", group="c3_bia")
ui("c3_size", B["c3_size"], "ui/cam_glide_02", -14)
stamp("c3_an", B["c3_an"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c3_2020", B["c3_2020"], "ui/label_pop_soft", -14)
hero("c4_car", C4, "ui/cam_glide_01", -11.5, how="peak", group="c4_car")
ui("c4_dba", B["c4_dba"], "own/span_set_1", -11)

bed("amb_wind", None, C4, "ambience/wind_golden_loop", -15.5, 0.4, 0.6)
bed("amb_yard", C4, C5, "ambience/day_river_birds_loop", -14.5, 0.4, 0.6)
bed("amb_river", C5, None, "ambience/song_huong_soft_loop", -14.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep11, 5 lớp âm thanh."))
