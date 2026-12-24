"""Nhạc nền của cả series: các bản nhạc, kế hoạch của từng tập theo chương, và score() để dựng nhạc cho một tập.

Mỗi tập có tools/build_score.py vài dòng gọi score(EP.name) -> sfx/score.wav + sfx/score.json. Kế hoạch không gõ giây nào của video,
mốc lấy từ lời đọc nên lời đổi thì chỉ cần chạy lại:
  - đầu video: nhạc vào dần, có mặt từ câu đầu;
  - đổi bản (nhiều nhất một lần mỗi tập): ngay ranh giới chương, xê dịch tối đa 1/4 ô nhịp để phách của bản mới trùng chỗ bản cũ về hợp âm chủ, hai bản chéo dần;
  - cuối video: hợp âm chủ rơi đúng lúc dứt chữ cuối, rồi nhạc tắt dần tới khi hết hình.

Xem và kiểm kế hoạch của cả series:  python -X utf8 projects/hue-3d/scripts/series_music.py
"""
from __future__ import annotations

import sys
from pathlib import Path
from typing import NamedTuple

sys.path.insert(0, str(Path(__file__).resolve().parent))
from episode_sound import CONFIG, Marks, build_score  # noqa: E402


class Track(NamedTuple):
    id: str  # khớp id trong assets/audio/sources_audio.json, cũng là tên file trong assets/audio/library/bgm/
    bar: float  # độ dài một ô nhịp (giây)
    ends: tuple[float, ...]  # những chỗ hợp âm chủ gảy xuống ở đầu câu nhạc (giây trong file): đoạn nhạc nào cũng dừng ở một chỗ như vậy
    low: float = -9.0  # dB dưới 150 Hz: loa điện thoại không phát được mà vẫn ăn hết độ to
    dull: float = -6.0  # dB dưới 700 Hz: bản thu hơi tối, bớt đi để nghe rõ tiếng dây


TRACKS = {
    # chuyện cầu đường: ấm, tò mò, bước đều
    "cầu treo": Track("bgm_ville_ponts_suspendus", 2.7690, (90.302, 117.899, 181.597)),
    "bờ cỏ": Track("bgm_herbe_sous_les_pieds", 2.8569, (103.967,)),  # nửa sau có cú gõ thùng đàn rất gắt, không dùng
    "thuyền": Track("bgm_barque_sur_le_lac", 2.7016, (81.444, 173.389)),
    "hướng dương": Track("bgm_champ_de_tournesol", 2.2687, (80.747, 105.662)),
    # chùa Thiên Mụ, và lúc chuyện trầm xuống
    "thành cổ": Track("bgm_la_citadelle", 2.7690, (77.317, 118.863, 149.304), -12.0, -9.0),
    "bóng xưa": Track("bgm_remember_this_shadow", 2.7892, (105.999, 189.655)),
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
    "ep10": (("c1", "thành cổ", 2),),
    "ep11": (("c1", "bóng xưa", 1),),
    "ep12": (("c1", "thành cổ", 0), ("c3", "bờ cỏ", 0)),
    "bonus_dau_thau_eiffel": (("c1", "cầu treo", 1),),
}

LEVEL = -30.0  # LUFS của nhạc trước khi giọng đẩy xuống
FADE_IN, CROSS, LAND = 0.5, (1.6, 0.8), 0.04  # vào dần; chéo dần trước và sau chỗ đổi bản; hợp âm chủ rơi sau chữ cuối chừng này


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
            raise SystemExit(f"{m.ep}: đoạn {land - a:.1f} s dài hơn cả {tr.id} tính tới chỗ dừng cuối cùng, cần đổi bản")
        parts.insert(0, {
            "track": tr, "src": src[min(usable, key=lambda i: abs(i - want))], "a": a, "b": total if final else land + CROSS[1],
            "fi": sum(CROSS) if k else FADE_IN, "fo": max(0.6, total - last) if final else sum(CROSS), "last": final,
        })
        land = join
    return parts, total


def score(ep: str, sfx: Path | None = None) -> int:
    """Dựng sfx/score.wav và sfx/score.json cho một tập (tên thư mục hoặc mã ngắn)."""
    m = Marks(ep)
    return build_score(sfx or m.dir / "sfx", m.ep, *parts_for(m), LEVEL)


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
