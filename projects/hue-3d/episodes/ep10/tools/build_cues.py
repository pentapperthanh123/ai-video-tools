"""EP10: sinh audio_cue_sheet.json (5 lớp)."""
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
ui("c1_dinh", B["c1_dinh"], "ui/label_pop_soft", -15, how="peak")
ui("c2_in", C2, "ui/cam_glide_01", -14, how="peak")
ui("c2_pd", B["c2_pd"], "ui/label_pop_soft_02", -15, how="peak")
C.count("c3_tiers", T["T_TIERS"], -12, (540, 540, 540, 540, 540, 540, 540), 2.0, "own/light_on")
ui("c3_xoan", B["c3_xoan"], "ui/label_pop_soft", -15, how="peak")
hero("c4_storm", B["c4_sap"], "impact_sfx/storm_1904_rumble", -9.5, how="start", group="c4_storm")
hero("c4_fall", B["c4_sap"] + 0.25, "own/wood_collapse", -7.0, how="start", group="c4_storm", bgm_drop_before_ms=160, bgm_drop_db=-22)

bed("amb_wind", None, C4, "ambience/wind_golden_loop", -15.5, 0.4, 0.6)
bed("amb_rain", C4, C5, "ambience/hue_rain_light_loop", -14.5, 0.4, 0.6)
bed("amb_river", C5, None, "ambience/song_huong_soft_loop", -14.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep10, 5 lớp âm thanh."))
