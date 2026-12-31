"""Nhạc nền của cả series: các bản nhạc, kế hoạch của từng tập theo chương, và score() để dựng nhạc cho một tập.

Mỗi tập có tools/build_score.py vài dòng gọi score(EP.name) -> sfx/score.wav + sfx/score.json. Kế hoạch không gõ giây nào của video,
mốc lấy từ lời đọc nên lời đổi thì chỉ cần chạy lại:
  - đầu video: nhạc vào dần, có mặt từ câu đầu;
  - đổi bản (nhiều nhất một lần mỗi tập): ngay ranh giới chương, xê dịch tối đa 1/4 ô nhịp để phách của bản mới trùng chỗ bản cũ về hợp âm chủ, hai bản chéo dần;
  - cuối video: hợp âm chủ rơi đúng lúc dứt chữ cuối, rồi nhạc tắt dần tới khi hết hình.

Nếu tập có override trong `project.config.json → episode_overrides.<ep>.bgm`, `score()` sẽ ưu tiên cấu hình từ Portal
(chọn track từ thư viện, import file custom trong `assets/audio/library/bgm/custom/`, chỉnh âm lượng dB, fade in/out, start_sec, hoặc tắt nhạc).

Xem và kiểm kế hoạch của cả series:  python -X utf8 projects/hue-3d/scripts/series_music.py
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path
from typing import NamedTuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from episode_sound import CONFIG, Marks, SR, build_score  # noqa: E402


class Track(NamedTuple):
    id: str  # khớp id trong assets/audio/sources_audio.json, cũng là tên file trong assets/audio/library/bgm/
    bar: float  # độ dài một ô nhịp (giây)
    ends: tuple[float, ...]  # những chỗ hợp âm chủ gảy xuống ở đầu câu nhạc (giây trong file): đoạn nhạc nào cũng dừng ở một chỗ như vậy
    low: float = -5.0  # dB dưới 150 Hz: giữ độ ấm mà không ù loa điện thoại
    dull: float = -2.5  # dB dưới 700 Hz: bớt nhẹ để rõ lời đọc nhưng vẫn giữ nhịp nhạc


TRACKS = {
    # chuyện cầu đường: ấm, tò mò, bước đều
    "cầu treo": Track("bgm_ville_ponts_suspendus", 2.7690, (90.302, 117.899, 181.597)),
    "bờ cỏ": Track("bgm_herbe_sous_les_pieds", 2.8569, (103.967,)),  # nửa sau có cú gõ thùng đàn rất gắt, không dùng
    "thuyền": Track("bgm_barque_sur_le_lac", 2.7016, (81.444, 173.389)),
    "hướng dương": Track("bgm_champ_de_tournesol", 2.2687, (80.747, 105.662)),
    # chùa Thiên Mụ, và lúc chuyện trầm xuống
    "thành cổ": Track("bgm_la_citadelle", 2.7690, (77.317, 118.863, 149.304), -6.0, -3.0),
    "bóng xưa": Track("bgm_remember_this_shadow", 2.7892, (105.999, 189.655)),
    # các bản giàu nhịp & màu sắc hơn trong thư viện (dùng trực tiếp từ Portal hoặc PLAN)
    "điện ảnh": Track("bgm_groove_cinematic", 2.4000, (90.0, 120.0), -5.0, -2.0),
    "nhịp tươi": Track("bgm_uplifting_beat", 2.4000, (90.0, 120.0), -5.0, -2.0),
    "guitar kể chuyện": Track("bgm_story_guitar", 2.4000, (90.0, 120.0), -5.0, -2.0),
    "trống lễ hội": Track("bgm_dragon_dance", 2.4000, (60.0, 90.0), -6.0, -2.5),
    "hồ sen": Track("bgm_lotus_pond", 2.5000, (60.0, 90.0), -5.0, -2.5),
    "điều tra huế": Track("bgm_investigative_hue_3d", 2.4000, (60.0, 90.0), -4.0, -2.0),
    "di sản ấm": Track("bgm_warm_heritage_3d", 2.4000, (60.0, 90.0), -4.0, -2.0),
    "silent clouds": Track("bgm_silent_clouds", 2.4000, (90.0, 120.0), -5.0, -2.0),
}

# tập: ((từ chương nào, bản nào, dừng ở chỗ thứ mấy trong Track.ends), …)
PLAN: dict[str, tuple[tuple[str, str, int], ...]] = {
    "ep01": (("c1", "cầu treo", 0), ("c4", "thành cổ", 0)),
    "ep02": (("c1", "bờ cỏ", 0),),
    "ep03": (("c1", "thuyền", 0),),
    "ep04": (("c1", "thành cổ", 1),),
    "ep05": (("c1", "hướng dương", 0),),
    "ep06": (("c1", "cầu treo", 2),),
    "ep07": (("c1", "thuyền", 1),),
    "ep08": (("c1", "hướng dương", 1),),
    "ep09": (("c1", "bóng xưa", 0),),
    "ep10": (("c1", "điện ảnh", 0), ("c5", "nhịp tươi", 0)),
    "ep11": (("c1", "bóng xưa", 1),),
    "ep12": (("c1", "thành cổ", 0), ("c3", "bờ cỏ", 0)),
    "ep13": (("c1", "điện ảnh", 0),),
    "ep14": (("c1", "trống lễ hội", 0),),
    "ep15": (("c1", "điều tra huế", 0),),
    "ep16": (("c1", "bóng xưa", 0),),
    "ep17": (("c1", "trống lễ hội", 0),),
    "ep18": (("c1", "nhịp tươi", 0),),
    "ep19": (("c1", "thành cổ", 0),),
    "ep20": (("c1", "trống lễ hội", 0),),
    "ep21": (("c1", "bóng xưa", 0),),
    "ep22": (("c1", "hồ sen", 0),),
    "ep23": (("c1", "điện ảnh", 0),),
    "ep24": (("c1", "bóng xưa", 0),),
    "ep25": (("c1", "thành cổ", 0),),
    "bonus_dau_thau_eiffel": (("c1", "cầu treo", 1),),
}

BGM_ENABLED = False  # Mặc định tắt toàn bộ nhạc nền của series, chỉ giữ VO + SFX + Ambience.
LEVEL = -22.0  # LUFS của nhạc khi bật lại qua Portal hoặc BGM_ENABLED = True
FADE_IN, CROSS, LAND = 0.45, (1.6, 0.8), 0.04  # vào dần; chéo dần trước và sau chỗ đổi bản; hợp âm chủ rơi sau chữ cuối chừng này


def _load_bgm_override(m: Marks) -> dict | None:
    cfg_path = m.dir.parents[1] / "project.config.json"
    if not cfg_path.is_file():
        return None
    try:
        cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    except Exception:
        return None
    ov = (cfg.get("episode_overrides") or {}).get(m.ep) or {}
    bgm = ov.get("bgm") or cfg.get("bgm")
    return bgm if isinstance(bgm, dict) else None


def _render_custom_score(out_dir: Path, src_file: Path, total: float, bgm: dict) -> int:
    """Dựng sfx/score.wav + sfx/score.json từ 1 file BGM được chọn/import trên Portal."""
    out_dir.mkdir(parents=True, exist_ok=True)
    out_wav = out_dir / "score.wav"
    gain_db = float(bgm.get("gain_db", -18.0))
    fade_in = max(0.0, min(5.0, float(bgm.get("fade_in", 0.6))))
    fade_out = max(0.0, min(8.0, float(bgm.get("fade_out", 1.2))))
    start_sec = max(0.0, float(bgm.get("start_sec", 0.0)))
    fo_start = max(0.0, total - fade_out)

    af = (
        f"aformat=sample_fmts=fltp:sample_rates={SR}:channel_layouts=stereo,"
        f"highpass=f=70,lowshelf=f=150:g=-4,equalizer=f=450:t=o:w=1.4:g=-2,"
        f"volume={gain_db:.2f}dB,"
        f"afade=t=in:st=0:d={fade_in:.2f},"
        f"afade=t=out:st={fo_start:.2f}:d={fade_out:.2f}"
    )
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-stream_loop", "-1", "-ss", f"{start_sec:.3f}",
        "-i", str(src_file),
        "-t", f"{total:.3f}",
        "-af", af,
        "-c:a", "pcm_s24le",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True)
    meta = {
        "mode": bgm.get("mode", "custom"),
        "source": str(src_file.name),
        "duration_s": round(total, 3),
        "total_sec": round(total, 3),
        "gain_db": gain_db,
        "start_sec": start_sec,
        "fade_in": fade_in,
        "fade_out": fade_out,
    }
    (out_dir / "score.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  custom score -> {out_wav.name} ({src_file.name}, {gain_db:.1f} dB, {total:.1f}s)")
    return 0


def _render_silent_score(out_dir: Path, total: float) -> int:
    out_dir.mkdir(parents=True, exist_ok=True)
    out_wav = out_dir / "score.wav"
    cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo",
        "-t", f"{total:.3f}",
        "-c:a", "pcm_s24le",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True)
    (out_dir / "score.json").write_text(json.dumps({"mode": "off", "duration_s": round(total, 3), "total_sec": round(total, 3)}, indent=2) + "\n", encoding="utf-8")
    print(f"  score OFF (silent) -> {out_wav.name}")
    return 0


def parts_for(m: Marks) -> tuple[list[dict], float]:
    """Đổi kế hoạch của tập thành các đoạn nhạc có mốc giây, theo lời đọc hiện tại. Tính từ cuối video ngược lên."""
    total, last = m.vo["durationSec"] + CONFIG["outro_sec"], max(w["e"] for w in m.vo["words"])
    plan, parts, land = PLAN[m.ep], [], last + LAND  # land: giây trong video mà đoạn nhạc đang xét phải về hợp âm chủ
    missing = [c for c, _, _ in plan if c not in m.chapters]
    if missing:
        raise SystemExit(f"{m.ep}: kế hoạch nhạc nhắc tới chương không có: {missing}")
    for k in reversed(range(len(plan))):
        chapter, name, want = plan[k]
        tr, final = TRACKS[name], k == len(plan) - 1
        half = tr.bar / 2
        join = land - max(1, round((land - m.chapters[chapter]["start"]) / half)) * half
        a = join - CROSS[0] if k else 0.0
        src = [e - (land - a) for e in tr.ends]
        usable = [i for i, s in enumerate(src) if s >= 0]  # chỗ dừng quá sớm thì thiếu nhạc ở đầu đoạn
        if not usable:
            # Nếu file nhạc ngắn hơn đoạn cần dùng thì lặp lại từ đầu an toàn
            best_src = 0.0
        else:
            best_src = src[min(usable, key=lambda i: abs(i - want))]
        parts.insert(0, {
            "track": tr, "src": best_src, "a": a, "b": total if final else land + CROSS[1],
            "fi": sum(CROSS) if k else FADE_IN, "fo": max(0.6, total - last) if final else sum(CROSS), "last": final,
        })
        land = join
    return parts, total


def score(ep: str, sfx: Path | None = None) -> int:
    """Dựng sfx/score.wav và sfx/score.json cho một tập (tên thư mục hoặc mã ngắn)."""
    m = Marks(ep)
    out_dir = sfx or m.dir / "sfx"
    total = m.vo["durationSec"] + CONFIG["outro_sec"]
    bgm = _load_bgm_override(m)
    if bgm:
        mode = bgm.get("mode", "series")
        if mode == "off" or bgm.get("enabled") is False:
            return _render_silent_score(out_dir, total)
        if mode in ("library", "custom"):
            rel = str(bgm.get("file") or bgm.get("track") or "").strip()
            bgm_root = m.dir.parents[1] / "assets" / "audio" / "library" / "bgm"
            cand = (bgm_root / rel).resolve() if rel else None
            if cand and cand.is_file() and str(cand).startswith(str(bgm_root.resolve())):
                return _render_custom_score(out_dir, cand, total, bgm)
            # fallback match by stem/id without extension
            if rel:
                for p in bgm_root.rglob("*"):
                    if p.is_file() and p.stem == rel:
                        return _render_custom_score(out_dir, p, total, bgm)
    if not BGM_ENABLED:
        return _render_silent_score(out_dir, total)
    return build_score(out_dir, m.ep, *parts_for(m), LEVEL)


def main() -> int:
    """In kế hoạch cả series và báo hai tập liền nhau mở đầu bằng cùng một bản."""
    before, bad = None, 0
    for ep in PLAN:
        parts, total = parts_for(Marks(ep))
        print(f"{ep} ({total:.1f} s)")
        for p in parts:
            print(f"  {p['a']:6.2f}–{p['b']:6.2f} s  {p['track'].id:28s} từ giây {p['src']:6.2f} của bản gốc")
        if parts[0]["track"] == before:
            bad += 1
            print("  TRÙNG: mở đầu cùng bản với tập liền trước")
        before = parts[0]["track"]
    return bad


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main())
