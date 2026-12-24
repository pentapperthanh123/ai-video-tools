"""EP08: sinh audio_cue_sheet.json (5 lớp)."""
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
ui("c1_long", B["c1_long"], "own/light_on_1", -12.0, how="start")
ui("c1_sea", B["c1_bien"], "own/sea_breeze", -13, how="peak")
hero("c2_in", C2, "own/concrete_thud", -10, how="start", group="c2_in")
ui("c2_2025", B["c2_2025"], "ui/label_pop_soft", -13.0, how="start")
ui("c2_6", B["c2_6lan"], "own/light_on_2", -12)
ui("c3_hac", B["c3_hac"], "ui/cam_glide_01", -13.5, how="peak")
C.count("c3_long", T["T_LONG"], -11.5, (320, 460, 600, 740), 2.0, "own/light_on")
hero("c4_in", C4, "own/sea_breeze", -9.5, how="start", group="c4_in")
stamp("c4_236", B["c4_236"], -9.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c4_2026", B["c4_2026"], "ui/label_pop_soft_02", -13.0, how="start")
hero("c5_chot", B["c5_chot"], "ui_sfx/paper_card_slide", -12.0, how="start", group="c5_chot")

bed("amb_river", None, C4, "ambience/song_huong_soft_loop", -13.5, 0.4, 0.6)
bed("amb_wind", C4, None, "ambience/wind_golden_loop", -15.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep08, 5 lớp âm thanh."))
