"""BONUS: sinh audio_cue_sheet.json (5 lớp) cho tập phụ Eiffel."""
import json
import subprocess
import sys
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EP.parents[1] / "scripts"))
from episode_sound import CueBoard  # noqa: E402


class _BonusMarks:
    def __init__(self):
        d = json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", str(EP.parents[1] / "scripts" / "dump_counts.mjs"), "bonus"], capture_output=True, encoding="utf-8", check=True).stdout)
        self.ep, self.dir = "bonus_dau_thau_eiffel", EP
        self.beats, self.counts, self.chapters = d["beats"], d["counts"], {c["id"]: c for c in d["chapters"]}
        self.vo = json.loads((EP / "out" / "vo_timing.json").read_text(encoding="utf-8"))


M = _BonusMarks()
B, CH, C = M.beats, M.chapters, CueBoard(M)
hero, ui, stamp, bed = C.hero, C.ui, C.stamp, C.bed
C2, C3, C4, C5 = (CH[k]["start"] for k in ("c2", "c3", "c4", "c5"))

hero("c1_open", 0.0, "ui_sfx/archival_folder_flip", -10, how="start", group="c1_open")
stamp("c1_sai", B["c1_sai"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
ui("c2_hs", B["c2_5hs"], "ui_sfx/paper_card_slide", -13)
stamp("c2_win", B["c2_win"], -8.5, bgm_drop_before_ms=160, bgm_drop_db=-20)
hero("c3_rot", B["c3_rot"], "ui_sfx/archival_folder_flip", -10, how="peak", group="c3_rot")
ui("c3_ts", B["c3_ts"], "ui_sfx/quill_scroll_open", -12, how="start")
hero("c4_1937", C4, "ui/cam_glide_02", -12, how="peak", group="c4_1937")
ui("c4_bac", B["c4_bac"], "own/span_set_1", -10.5)
stamp("c5_chot", B["c5_chot"], -9.0, bgm_drop_before_ms=160, bgm_drop_db=-20)

bed("amb_room", None, C4, "ambience/archive_room_air", -15.5, 0.4, 0.6)
bed("amb_river", C4, None, "ambience/song_huong_soft_loop", -13.5, 0.4, 1.2)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(C.write("hue-3d bonus_dau_thau_eiffel, 5 lớp âm thanh."))
