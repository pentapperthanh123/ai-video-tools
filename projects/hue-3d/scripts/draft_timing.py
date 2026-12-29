"""Ước tính mốc giờ cho tập chưa thu giọng, để xem khung hình trong Studio.

    python projects/hue-3d/scripts/draft_timing.py ep13 [ep14 …]

Đọc vo.json + beats.map.json, ghi out/vo_timing.json (có "estimated": true), timing.ts, beats.ts và out/<tập>.srt.
Tập đã thu giọng thật thì dừng, không ghi đè. Thu giọng xong, tools/build_vo.py ghi lại đúng các file này bằng mốc thật.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import episode_vo as V  # noqa: E402

PROJECT = Path(__file__).resolve().parents[1]
SYL = 0.195  # giây mỗi tiếng; cộng các quãng nghỉ thì ra đúng nhịp ep11 (234 tiếng, 53,5 giây)


def draft(ep: str) -> int:
    d, src = PROJECT / "episodes" / ep, PROJECT / "src" / "episodes" / ep
    cfg = json.loads((d / "vo.json").read_text(encoding="utf-8"))
    V.BEAT_MAP = json.loads((d / "beats.map.json").read_text(encoding="utf-8"))
    out = d / "out" / "vo_timing.json"
    if out.is_file() and not json.loads(out.read_text(encoding="utf-8")).get("estimated"):
        print(f"{ep}: đã có mốc của giọng thật, không ghi đè")
        return 1
    if err := V.check_script(cfg):
        print(f"{ep}: LỖI\n  " + "\n  ".join(err))
        return 1
    t, scenes, words, spoken, cues, beats = float(cfg["lead_in_sec"]), [], [], [], [], []
    for sc in cfg["scenes"]:
        a, toks, ph = t, [], V.phrases_of(sc)
        for k, p in enumerate(ph):
            for w in p["say"].split():
                step = SYL * max(1, len(w.strip("-").split("-"))) / float(p.get("speed") or 1)
                toks.append({"tok": w, "s": t, "e": t + step * 0.92})
                t += step + (float(p.get("comma", cfg["comma_sec"])) if w[-1] in ",:;" else 0)
            t += float(p.get("pause", 0)) if k + 1 < len(ph) else 0
        shown = V.to_display(toks, sc["displayText"])
        scenes.append({"id": sc["id"], "chapter": sc["chapter"], "audio_start": round(a, 3), "audio_end": round(t, 3), "speech_end": round(toks[-1]["e"], 3), "tempo": cfg["tempo"]})
        words += [{"scene": sc["id"], "w": x["tok"], "s": round(x["s"], 3), "e": round(x["e"], 3)} for x in shown]
        spoken += [{"w": x["tok"], "s": round(x["s"], 3), "e": round(x["e"], 3)} for x in toks]
        cues += V.caption_cues(shown, sc["captions"])
        norm = [V.mv.norm(x["tok"]) for x in toks]
        beats += [{"key": b["key"], "t": round(toks[V.find_phrase(norm, b["at"])[0]]["s"], 3), "what": b["what"]} for b in V.BEAT_MAP if b["scene"] == sc["id"]]
        t += float(sc["gap_after_sec"])
    total = round(scenes[-1]["audio_end"] + float(cfg["tail_sec"]), 3)
    for i, s in enumerate(scenes):
        s["start"] = 0.0 if i == 0 else round((scenes[i - 1]["audio_end"] + s["audio_start"]) / 2, 3)
    for i, s in enumerate(scenes):
        s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else total
    chapters = [{**c, "start": own[0]["start"], "end": own[-1]["end"]} for c in cfg["chapters"] for own in [[s for s in scenes if s["chapter"] == c["id"]]]]
    n = sum(len(s["spokenText"].split()) for s in cfg["scenes"])
    out.parent.mkdir(parents=True, exist_ok=True)
    V.put(out, json.dumps({"ep": ep, "estimated": True, "engine": cfg["engine"], "voice": cfg["voice"], "tempo": cfg["tempo"], "fps": 30, "durationSec": total, "syllables": n, "chapters": chapters, "scenes": scenes, "words": words, "spoken": spoken, "cues": [{"start": round(c["start"], 3), "end": round(c["end"], 3), "text": c["text"]} for c in cues]}, ensure_ascii=False, indent=1) + "\n")
    V.put(out.with_name(f"{ep}.srt"), "\n".join(f"{i + 1}\n{V.mv.fmt(c['start'])} --> {V.mv.fmt(c['end'])}\n{c['text']}\n" for i, c in enumerate(cues)))
    head = f"// ƯỚC TÍNH, chưa thu giọng: scripts/draft_timing.py {ep}. tools/build_vo.py sẽ ghi lại bằng mốc thật. Không sửa tay.\n"
    rows = "\n".join(f'    {{ id: "{s["id"]}", start: {s["start"]}, end: {s["end"]} }},' for s in scenes)
    V.put(src / "timing.ts", f'{head}import type {{ Timing }} from "@core/engine/types";\n\nexport const TIMING: Timing = {{\n  fps: 30,\n  durationSec: {total},\n  scenes: [\n{rows}\n  ],\n}};\n')
    br = "\n".join(f"  {b['key']}: {b['t']}, // {b['what']}" for b in beats)
    cr = "\n".join(f'  {{ id: "{c["id"]}", title: {json.dumps(c["title"], ensure_ascii=False)}, start: {c["start"]}, end: {c["end"]} }},' for c in chapters)
    V.put(src / "beats.ts", f"{head}export const BEATS = {{\n{br}\n}} as const;\n\nexport const CHAPTERS = [\n{cr}\n] as const;\n")
    print(f"{ep}: ước tính {total:.1f} s, {n} tiếng, {len(scenes)} đoạn, {len(beats)} mốc")
    return 0


if __name__ == "__main__":
    eps = [a for a in sys.argv[1:] if re.fullmatch(r"ep\d{2}", a)]
    if not eps:
        raise SystemExit(__doc__)
    raise SystemExit(max(draft(e) for e in eps))
