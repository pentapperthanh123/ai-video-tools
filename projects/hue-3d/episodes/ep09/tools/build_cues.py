"""EP09: sinh audio_cue_sheet.json (5 lớp)."""
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard, Marks  # noqa: E402

M = Marks(EP.name)
B, CH, C = M.beats, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

hero("c1_gong", 0.0, "own/temple_gong", -9.5, how="start", group="c1_gong")
stamp("c1_truoc", B["c1_truoc"], -9.5, bgm_drop_before_ms=140, bgm_drop_db=-18)
hero("c2_book", C2, "ui_sfx/quill_scroll_open", -10, how="start", group="c2_book")
ui("c2_1558", B["c2_1558"], "own/light_on_1", -12)
hero("c3_rebuild", B["c3_dunglai"], "own/concrete_thud", -9, how="start", group="c3_rebuild")
hero("c4_1862", B["c4_1862"], "ui_sfx/archival_folder_flip", -10.5, how="peak", group="c4_1862")
stamp("c4_hai", B["c4_hai"], -9.5, bgm_drop_before_ms=160, bgm_drop_db=-18)
hero("c5_moc", B["c5_3moc"], "ui_sfx/paper_card_slide", -12, how="start", group="c5_moc")

bed("amb_river", None, C2, "ambience/song_huong_soft_loop", -14.0, 0.4, 0.6)
bed("amb_room", C2, C3, "ambience/archive_room_air", -16.0, 0.4, 0.6)
bed("amb_river2", C3, None, "ambience/song_huong_soft_loop", -14.0, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d ep09, 5 lớp âm thanh."))
