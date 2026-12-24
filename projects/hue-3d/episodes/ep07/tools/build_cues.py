"""EP07: sinh audio_cue_sheet.json (5 lớp)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
ui("c1_hai", B["c1_hai"], "ui/label_pop_soft", -13.0, how="start")
ui("c1_low", B["c1_cua"], "ui/cam_glide_01", -14.0, how="peak")
hero("c2_in", C2, "ui_sfx/blueprint_unroll", -10, how="start", group="c2_in")
ui("c2_15", B["c2_15"], "own/span_set_1", -11)
ui("c2_315", B["c2_315"], "ui_sfx/ruler_zip", -13.5, how="start")
hero("c3_man", B["c3_man"], "own/concrete_thud", -9.5, how="start", group="c3_man")
hero("c3_slam", B["c3_dong"], "own/gate_slam", -7.0, how="start", group="c3_slam", bgm_drop_before_ms=160, bgm_drop_db=-22)
stamp("c4_349", B["c4_349"], -9.5, bgm_drop_before_ms=150, bgm_drop_db=-18)
ui("c4_6", B["c4_6"], "own/light_on_1", -11.5, 380)
ui("c4_9", B["c4_9"], "own/light_on_2", -11.5, 700)
stamp("c5_2027", B["c5_2027"], -9.5, bgm_drop_before_ms=160, bgm_drop_db=-18)

bed("amb_river", None, None, "ambience/song_huong_soft_loop", -13.0, 0.4, 1.2)
bed("amb_wind", None, None, "ambience/wind_golden_loop", -16.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep07, 5 lớp âm thanh."))
