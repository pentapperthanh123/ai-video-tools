"""EP06: sinh audio_cue_sheet.json (5 lớp)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, T, CH, C = M.beats, M.counts, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

hero("c1_open", 0.0, "ui_sfx/cross_section_whoosh", -11.5, how="start", group="c1_open")
stamp("c1_dv", B["c1_dv"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c1_hoi", B["c1_hoi"], "ui_sfx/paper_card_slide", -13.5, how="start")
hero("c2_in", C2, "ui/cam_glide_01", -12, how="peak", group="c2_in")
ui("c2_bac", B["c2_bac"], "own/span_set_1", -10, 680)
ui("c2_nam", B["c2_nam"], "own/span_set_2", -10, 360)
stamp("c2_ten", B["c2_ten"], -9.5, bgm_drop_before_ms=140, bgm_drop_db=-16)
hero("c3_in", C3, "ui/cam_glide_02", -12, how="peak", group="c3_in")
stamp("c3_1990", B["c3_1990"], -9.0, bgm_drop_before_ms=150, bgm_drop_db=-18)
hero("c3_kl", B["c3_kl"], "own/concrete_thud", -9.5, how="start", group="c3_kl")
hero("c4_in", C4, "ui/cam_glide_03", -12, how="peak", group="c4_in")
ui("c4_542", B["c4_542"], "ui_sfx/ruler_zip", -13.5, how="start")
C.count("c4_pav", T["T_PAV"], -11, (340, 540, 740), 2.0, "own/light_on")
hero("c5_chot", B["c5_chot"], "ui_sfx/paper_card_slide", -12.0, how="start", group="c5_chot")

bed("amb_river", None, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)
bed("amb_birds", None, C4, "ambience/day_river_birds_loop", -17.0, 0.4, 0.6)
bed("amb_wind", C4, None, "ambience/wind_golden_loop", -16.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep06, 5 lớp âm thanh."))
