"""EP12: sinh audio_cue_sheet.json (5 lớp) — khép bằng 108 tiếng chuông 1815."""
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
ui("c1_chia", B["c1_chia"], "ui/label_pop_soft", -14)
ui("c2_don", B["c2_don"], "ui/cam_glide_01", -13.5, how="peak")
ui("c2_truyen", B["c2_truyen"], "ui/label_pop_soft_02", -14)
hero("c3_cuoi", C3, "ui/timeline_active_chime", -11.5, how="start", group="c3_cuoi")
ui("c3_chuc", B["c3_chuc"], "ui_sfx/glass_glint", -13.5)
hero("c4_1710", C4, "ui/cam_glide_02", -12.0, how="peak", group="c4_1710")
hero("c4_bell", B["c4_1815"], "ambience/temple_bell_1815_tail", -9.0, how="start", group="c4_bell")
hero("c5_bell", B["c5_108"], "ambience/temple_bell_1815_tail", -8.0, how="start", group="c5_bell", bgm_drop_before_ms=200, bgm_drop_db=-22)
ui("c5_yen", B["c5_yen"], "ui/label_pop_soft", -14)

bed("amb_wind", None, C3, "ambience/wind_golden_loop", -16.0, 0.4, 0.6)
bed("amb_yard", C3, C4, "ambience/day_river_birds_loop", -15.5, 0.4, 0.6)
bed("amb_night", C4, None, "ambience/night_river_insects_loop", -14.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep12, 5 lớp âm thanh."))
