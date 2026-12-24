"""EP05: sinh audio_cue_sheet.json (5 lớp)."""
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
stamp("c1_moi", B["c1_moi"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c1_px", B["c1_phuxuan"], "ui/cam_glide_01", -13.5, how="start")
stamp("c1_1970", B["c1_1970"], -10.0, bgm_drop_before_ms=140, bgm_drop_db=-16)
hero("c2_doc", C2, "ui_sfx/blueprint_unroll", -10, how="start", group="c2_doc")
ui("c2_len", B["c2_dai"], "ui_sfx/ruler_zip", -14, how="start")
ui("c2_wid", B["c2_rong"], "own/light_on_1", -12)
ui("c2_cmp", B["c2_sosanh"], "ui_sfx/paper_card_slide", -13, how="start")
hero("c3_in", C3, "own/pontoon_splash", -9, how="start", group="c3_in")
ui("c3_float", B["c3_phao"], "own/span_set_1", -11)
hero("c3_no", B["c3_no"], "own/concrete_thud", -9.5, how="start", group="c3_no")
hero("c4_in", C4, "own/concrete_thud", -9, how="start", group="c4_in")
ui("c4_tt", B["c4_tt"], "ui/cam_glide_02", -15, how="peak")
stamp("c5_chua", B["c5_chua"], -9.5, bgm_drop_before_ms=160, bgm_drop_db=-18)

bed("amb_river", None, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)
bed("amb_wind", None, None, "ambience/wind_golden_loop", -16.5, 0.3, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep05, 5 lớp âm thanh."))
