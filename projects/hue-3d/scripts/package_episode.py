"""Đóng gói dist_final/ của một tập từ bản render đã qua QA. Tập phụ gọi bằng tên thư mục hay mã ngắn đều được.

Chạy từ gốc repo, sau khi render (studio.py render, render-stills) và QA xong:
    python projects/hue-3d/scripts/package_episode.py ep02            # chép video, bìa; dựng sources.json, render.lock.json
    python projects/hue-3d/scripts/package_episode.py ep02 --check    # dist_final còn khớp khóa và khớp mã nguồn không

caption.md và pinned_comment.md do người viết: script chỉ kiểm là có, không ghi đè.
Bản render cũ hơn mã hình, lời đọc hoặc bản trộn thì dừng, để không đóng gói nhầm video cũ.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

import jsonschema

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
from core.contracts.extensions import CONTRACT_SCHEMA_VERSION  # noqa: E402

ASKED = next((a for a in sys.argv[1:] if re.fullmatch(r"[a-z0-9_]+", a)), "")
ALIAS = json.loads((PROJECT / "project.config.json").read_text(encoding="utf-8")).get("episode_aliases", {})
NAME = next((d for d, short in ALIAS.items() if short == ASKED), ASKED)  # thư mục dữ liệu, tên file trong out/
CODE = ALIAS.get(NAME, NAME)  # mã ngắn: thư mục mã, bản render, file trong assets/public
EP = PROJECT / "episodes" / NAME
SRC, OUT, DIST = PROJECT / "src" / "episodes" / CODE, EP / "out", EP / "dist_final"
VIDEO, COVER = OUT / f"{CODE}_final_candidate.mp4", EP / "scenes" / "3d-cover.png"
HAND = ("caption.md", "pinned_comment.md")
KEY = f"hue3d.{CODE}"

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def load(p: Path) -> dict:
    return json.loads(p.read_text(encoding="utf-8"))


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def text_sha(p: Path) -> str:
    """Băm chữ theo LF, để Git đổi xuống dòng giữa hai máy không làm khóa sai."""
    return hashlib.sha256(p.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def digest(p: Path) -> str:
    return text_sha(p) if p.suffix in (".md", ".json") else sha(p)


def rel(p: Path) -> str:
    return p.relative_to(PROJECT).as_posix()


def fonts(theme: Path) -> list[dict]:
    """Họ chữ, độ đậm và bộ ký tự lấy thẳng từ file theme, không chép tay."""
    s = theme.read_text(encoding="utf-8")
    one = lambda k: re.search(rf'{k}: "([^"]+)"', s).group(1)  # noqa: E731
    many = lambda k: re.findall(r'"([^"]+)"', re.search(rf"{k}: \[([^\]]*)\]", s).group(1))  # noqa: E731
    return [{"family": one(f"{r}Font"), "weights": many(f"{r}Weights"), "subsets": many(sub), "source": "core/fonts"} for r, sub in (("display", "displaySubsets"), ("body", "subsets"))]


IMPORT = re.compile(r"""(?:from|import)\s*\(?\s*["'](\.{1,2}/[^"']+)["']""")


def shared_sources() -> list[Path]:
    """Mã ngoài thư mục tập nhưng vẫn quyết định hình của tập: lần theo import, nên sửa cảnh riêng của tập khác không làm tập này cũ."""
    src = PROJECT / "src"
    frame = [src / "tokens.ts", src / "index.tsx"]  # index.tsx nạp mọi tập: tính nó nhưng không lần tiếp từ nó
    intro = (src / "shared").rglob("*.ts*") if load(PROJECT / "project.config.json")["intro_sec"] > 0 else ()
    todo, seen = [*SRC.glob("*.ts*"), *intro, frame[0]], set()
    while todo:
        p = todo.pop()
        if p in seen:
            continue
        seen.add(p)
        for name in IMPORT.findall(p.read_text(encoding="utf-8")):
            q = (p.parent / name).resolve()
            hit = next((c for c in (q, Path(f"{q}.ts"), Path(f"{q}.tsx"), q / "index.ts", q / "index.tsx") if c.is_file()), None)
            if hit is None:
                raise SystemExit(f"{rel(p)} nạp {name} nhưng không thấy file")
            if hit.suffix in (".ts", ".tsx"):
                todo.append(hit)
    return sorted((seen | set(frame)) - set(SRC.glob("*.ts*")))


def inputs() -> list[Path]:
    """Mọi file chữ quyết định hình và tiếng của tập."""
    data = [EP / n for n in ("vo.json", "beats.map.json", "audio_cue_sheet.json", "sfx/score.json", "sources.facts.json")] + [OUT / "vo_timing.json"]
    return sorted(SRC.glob("*.ts*")) + shared_sources() + data + sorted((EP / "tools").glob("*.*"))


def probe(p: Path) -> dict:
    cmd = ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration,size", "-of", "json", str(p)]
    return json.loads(subprocess.run(cmd, capture_output=True, check=True, text=True).stdout)


def watermark() -> dict:
    """Dấu đang áp cho tập: kênh rồi tới phần riêng của tập (cùng thứ tự với core/watermark/schema.ts)."""
    cfg = load(PROJECT / "project.config.json")
    layers = (cfg.get("watermark"), cfg.get("episode_overrides", {}).get(NAME, {}).get("watermark"))
    return {k: v for layer in layers for k, v in (layer or {}).items()}


SCORE = f"episodes/{NAME}/sfx/score.wav"  # tools/build_score.py ghép; bản nhạc nào, đoạn nào nằm ở score.json cạnh nó


def used_audio() -> list[dict]:
    """Tiếng nào thật sự có trong bản trộn, của ai, giấy phép gì."""
    sheet, brand = load(EP / "audio_cue_sheet.json"), load(PROJECT / "assets/audio/intro_outro_cues.json")
    used = {c["asset"] for s in (sheet, brand) for bus in ("bus2_hero_sfx", "bus3_ui_sfx", "bus4_ambience", "bus5_bgm") for c in s.get(bus, [])}
    known = {a["path"]: a for a in load(PROJECT / "assets/audio/library/sources_3d_sfx.json")["assets"]}
    known |= {a["path"]: a for a in load(PROJECT / "assets/audio/sources_audio.json")["assets"]}
    rows, lost = [], []
    if SCORE in used:  # nhạc nền là bản ghép: ghi công đúng các bản gốc đã dùng
        used = (used - {SCORE}) | {p["path"] for p in load(EP / "sfx/score.json").get("parts", [])}
    for path in sorted(used):
        if path.startswith(f"episodes/{NAME}/sfx/"):
            rows.append({"path": path, "license": "Original", "source": "Tổng hợp bằng tools/synth_sfx.py, không dùng mẫu ghi âm"})
        elif path in known:
            a = known[path]
            rows.append({"path": path, "license": a["license"], **{k: a[k] for k in ("author", "url", "source") if a.get(k)}})
        else:
            lost.append(path)
    if lost:
        raise SystemExit("Âm thanh chưa có hồ sơ nguồn: " + ", ".join(lost))
    return rows


def sources() -> dict:
    facts, vo = load(EP / "sources.facts.json"), load(EP / "vo.json")
    keys = {s["id"] for s in facts["sources"]}
    unknown = sorted({i for f in facts["facts"] for i in f["sources"]} - keys)
    if unknown:
        raise SystemExit(f"sources.facts.json dẫn nguồn chưa khai báo: {unknown}")
    return {
        "schemaVersion": "1.0", "episode": NAME, "scriptVersion": vo["version"],
        "sources": facts["sources"], "facts": facts["facts"], "visuals": facts["visuals"],
        "voice": {"engine": vo["engine"], "voice": vo["voice"], "tempo": vo["tempo"], "note": "Giọng máy tổng hợp"},
        "audio": used_audio(),
    }


def lock(outputs: list[Path]) -> dict:
    cfg, vo = load(PROJECT / "project.config.json"), load(EP / "vo.json")
    git = lambda *a: subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()  # noqa: E731
    qa = load(ROOT / "config/qa_profiles.json")["profiles"][cfg["default_profile"]]
    video = next(s for s in probe(VIDEO)["streams"] if s["codec_type"] == "video")
    theme = ROOT / "themes" / f"{cfg['theme']}.ts"
    public = PROJECT / "assets/public"
    pictures = [public / "models" / "meo_me.glb", public / "covers" / f"{CODE}.png", public / "audio" / f"{CODE}-master.mp3"]
    if watermark().get("image"):
        pictures.append(public / watermark()["image"])
    audio = [OUT / f"{NAME}_master.wav", OUT / f"{NAME}_vo.wav", *sorted((EP / "stems").glob("*.wav"))]
    return {
        "schemaVersion": CONTRACT_SCHEMA_VERSION,
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "job": {"id": f"{PROJECT.name}-{NAME}", "path": rel(EP / "vo.json"), "sha256": text_sha(EP / "vo.json")},
        "core": {"gitCommit": git("rev-parse", "HEAD") or None, "gitDirty": bool(git("status", "--porcelain", "--", "core", "themes", "packs", "video/src", "video/package.json")), "contractVersion": CONTRACT_SCHEMA_VERSION},
        "engine": {"remotion": load(ROOT / "video/node_modules/remotion/package.json")["version"], "node": subprocess.run(["node", "--version"], capture_output=True, text=True).stdout.strip()},
        "profile": {"id": cfg["default_profile"], "width": video["width"], "height": video["height"], "fps": round(eval_rate(video["r_frame_rate"]))},
        "theme": {"id": cfg["theme"], "sha256": text_sha(theme)},
        "packs": [],
        "fonts": fonts(theme),
        "assets": [{"id": p.stem, "uri": "public:" + p.relative_to(public).as_posix(), "sha256": sha(p)} for p in pictures],
        "audio": [{"path": rel(p), "sha256": sha(p)} for p in audio if p.is_file()],
        "seed": NAME,
        "outputs": [{"path": rel(p), "sha256": digest(p)} for p in outputs],
        "extensions": {
            KEY: {
                "scriptVersion": vo["version"], "durationSec": round(float(probe(VIDEO)["format"]["duration"]), 3),
                "episodeDirty": bool(git("status", "--porcelain", "--", rel_root(EP), rel_root(SRC))),
                "loudnessTarget": {"lufs": qa["audio"]["integrated_lufs_target"], "maxTruePeakDbtp": qa["audio"]["max_true_peak_dbtp"]},
                "watermark": watermark(),
                "inputs": [{"path": rel(p), "sha256": text_sha(p)} for p in inputs()],
            }
        },
    }


def rel_root(p: Path) -> str:
    return p.relative_to(ROOT).as_posix()


def eval_rate(r: str) -> float:
    a, _, b = r.partition("/")
    return float(a) / float(b or 1)


def expected_sec() -> float:
    cfg = load(PROJECT / "project.config.json")
    return cfg["intro_sec"] + load(OUT / "vo_timing.json")["durationSec"] + cfg["outro_sec"]


def packed_with() -> dict[str, str]:
    """Băm các file đã làm ra VIDEO này theo khóa cũ; rỗng nếu khóa cũ thuộc bản render khác."""
    if not (DIST / "render.lock.json").is_file():
        return {}
    data = load(DIST / "render.lock.json")
    if sha(VIDEO) not in {o["sha256"] for o in data["outputs"]}:
        return {}
    known = {i["path"]: i["sha256"] for i in data["extensions"][KEY]["inputs"]}
    return known | {"assets/public/" + a["uri"].removeprefix("public:"): a["sha256"] for a in data["assets"]}


def picture_digest() -> str:
    """Một mã cho mọi thứ quyết định hình của tập; kiem_tap.py dùng để biết bản nháp đã soi còn khớp mã nguồn không."""
    files = [*sorted(SRC.glob("*.ts*")), *shared_sources(), OUT / "vo_timing.json"]
    return hashlib.sha256("".join(f"{rel(p)}:{text_sha(p)}\n" for p in files if p.is_file()).encode()).hexdigest()


def ready() -> list[str]:
    err = [f"thiếu {rel(p)}" for p in (VIDEO, COVER, OUT / f"{NAME}_master.wav") if not p.is_file()]
    err += [f"thiếu {rel(DIST / n)} (viết tay)" for n in HAND if not (DIST / n).is_file()]
    first = PROJECT / f"assets/public/covers/{CODE}.png"
    if not err and (not first.is_file() or sha(first) != sha(COVER)):
        err.append("khung hình đầu của video chưa phải ảnh bìa mới nhất: chạy scripts/make_cover.py rồi render lại")
    if err:
        return err
    decides_picture = [*SRC.glob("*.ts*"), *shared_sources(), OUT / "vo_timing.json", first, PROJECT / f"assets/public/audio/{CODE}-master.mp3"]
    newer = [p for p in decides_picture if p.stat().st_mtime > VIDEO.stat().st_mtime]
    if newer:  # sinh lại ra đúng nội dung cũ thì giờ sửa file mới hơn không có nghĩa là phải render lại
        known = packed_with()
        newer = [rel(p) for p in newer if known.get(rel(p)) != (sha(p) if p.suffix in (".mp3", ".png") else text_sha(p))]
    if newer:
        err.append("bản render cũ hơn: " + ", ".join(newer))
    got = float(probe(VIDEO)["format"]["duration"])
    if abs(got - expected_sec()) > 0.1:
        err.append(f"video dài {got:.2f} s, lời đọc cần {expected_sec():.2f} s")
    return err


def check() -> int:
    data = load(DIST / "render.lock.json")
    bad = [o["path"] for o in data["outputs"] if not (PROJECT / o["path"]).is_file() or digest(PROJECT / o["path"]) != o["sha256"]]
    stale = [i["path"] for i in data["extensions"][KEY]["inputs"] if not (PROJECT / i["path"]).is_file() or text_sha(PROJECT / i["path"]) != i["sha256"]]
    if data["extensions"][KEY].get("watermark") != watermark():
        stale.append("watermark (project.config.json)")
    print("Thành phẩm khớp khóa" if not bad else f"Thành phẩm đã đổi: {bad}")
    print("Mã nguồn khớp khóa" if not stale else f"Mã nguồn đã đổi từ lúc đóng gói: {stale}")
    return 1 if bad or stale else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("ep", help="mã tập, ví dụ ep02")
    ap.add_argument("--check", action="store_true", help="chỉ đối chiếu dist_final với render.lock.json")
    ap.add_argument("--digest", action="store_true", help="chỉ in mã băm của phần quyết định hình")
    args = ap.parse_args()
    if not SRC.is_dir():
        ap.error(f"không có tập {args.ep} trong src/episodes")
    if args.digest:
        print(picture_digest())
        return 0
    if args.check:
        return check()
    DIST.mkdir(parents=True, exist_ok=True)
    errors = ready()
    if errors:
        print("Chưa đóng gói được:\n  " + "\n  ".join(errors))
        return 1
    final, cover = DIST / f"{NAME}_final.mp4", DIST / "cover.png"
    shutil.copyfile(VIDEO, final)
    shutil.copyfile(COVER, cover)
    dump = lambda p, o: p.write_text(json.dumps(o, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")  # noqa: E731
    dump(DIST / "sources.json", sources())
    data = lock([final, cover, DIST / "sources.json", *(DIST / n for n in HAND)])
    jsonschema.validate(data, load(ROOT / "core/contracts/generated/render_lock.schema.json"))
    dump(DIST / "render.lock.json", data)
    for p in sorted(DIST.iterdir()):
        print(f"  {p.name:20s} {p.stat().st_size / 1e6:8.2f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
