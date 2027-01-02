"""Cửa kiểm một tập hue-3d, từ trước khi render tới lúc đóng gói. Chạy từ gốc repo:

    python projects/hue-3d/scripts/kiem_tap.py ep18                       # 1. kiểm tĩnh: kiểu, phân cảnh, chữ, nhân vật, tiếng
    python projects/hue-3d/scripts/kiem_tap.py ep18 --soi                 # 2. dựng bản nháp nhỏ cả tập, ghép dải ảnh động tác từng cảnh
    python projects/hue-3d/scripts/kiem_tap.py ep18 --soi --canh a,b      #    chỉ dựng lại vài cảnh vừa sửa
    python projects/hue-3d/scripts/kiem_tap.py ep18 --xem                 #    chỉ ghép lại video xem thử có tiếng từ ảnh nháp đang có (--soi đã tự làm việc này)
    python projects/hue-3d/scripts/kiem_tap.py ep18 --dat "a=lính chồm tới, mái khua nước" --dat "b=..."   # 3. ghi cảnh đạt kèm điều nhìn thấy
    python projects/hue-3d/scripts/kiem_tap.py ep18 --ra                  # 4. render, QA hình tiếng, bắt nháy, đóng gói; từ chối nếu còn cảnh chưa soi
    python projects/hue-3d/scripts/kiem_tap.py ep18 --ra --khong-render   #    chỉ chạy lại phần QA trên bản render đang có, không đóng gói

Tên video cố định trong episodes/<tập>/out/: <tập>_preview.mp4 (xem thử), <tập>_final_candidate.mp4 (bản render); thành phẩm ở dist_final/<tập>_final.mp4.
Ảnh nháp nằm ở episodes/<tập>/out/soi/ (không commit). Cảnh đã đạt mà hình không đổi thì lần soi sau tự giữ kết quả.
Danh mục lỗi phải soi: .agents/skills/hue-3d-short/references/loi-thuong-gap.md
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT.parents[1]
HERE = Path(__file__).resolve().parent
FPS, STEP = 30, 5  # bản nháp lấy một khung trong mỗi STEP khung
PY = [sys.executable, "-X", "utf8"]
COLS, CELL, ROWS = 8, 232, 4  # một cảnh một hàng ảnh; ROWS cảnh một tờ


def sh(cmd: list, cwd: Path = ROOT) -> tuple[int, str]:
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return r.returncode, r.stdout + r.stderr


def read(path: Path) -> np.ndarray | None:
    return cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_COLOR) if path.is_file() else None  # imread không đọc được đường dẫn có dấu


class Ep:
    def __init__(self, code: str):
        alias = json.loads((PROJECT / "project.config.json").read_text(encoding="utf-8")).get("episode_aliases", {})
        self.code = code
        self.dir = PROJECT / "episodes" / next((d for d, short in alias.items() if short == code), code)
        if not (PROJECT / "src/episodes" / code / "shots.ts").is_file():
            raise SystemExit(f"Không có src/episodes/{code}/shots.ts")
        self.soi = self.dir / "out/soi"
        self.khung, self.duyet, self.so = self.soi / "khung", self.soi / "duyet", self.soi / "ket_qua.json"

    def timeline(self) -> list[dict]:
        code, out = sh(["node", "--experimental-strip-types", HERE / "qa_shots_proj.mjs", "--ep", self.code, "--timeline"])
        line = next((x for x in out.splitlines() if x.startswith("[{")), None)
        if code or not line:
            raise SystemExit("Không đọc được shots.ts:\n" + out[-1500:])
        return json.loads(line)

    def digest(self) -> str:
        code, out = sh([*PY, HERE / "package_episode.py", self.code, "--digest"])
        if code:
            raise SystemExit(out[-1500:])
        return out.strip().splitlines()[-1]

    def table(self) -> dict[str, dict]:
        p = self.dir / "phan_canh.json"
        return {r["id"]: r for r in json.loads(p.read_text(encoding="utf-8"))["canh"]} if p.is_file() else {}

    def words(self) -> list[dict]:
        d = json.loads((self.dir / "out/vo_timing.json").read_text(encoding="utf-8"))
        return d.get("spoken") or d["words"]

    def load(self) -> dict:
        return json.loads(self.so.read_text(encoding="utf-8")) if self.so.is_file() else {"canh": {}}

    def save(self, d: dict) -> None:
        self.soi.mkdir(parents=True, exist_ok=True)
        self.so.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


# ---------------------------------------------------------------- 1. kiểm tĩnh
def tinh(ep: Ep) -> int:
    jobs = {
        "kiểu TypeScript": (["node", "node_modules/typescript/bin/tsc", "--noEmit", "-p", "tsconfig.json"], ROOT / "video"),
        "phân cảnh theo lời": ([*PY, HERE / "phan_canh.py", ep.code, "--check"], ROOT),
        "chữ và vùng an toàn": ([*PY, HERE / "qa_ui_chapters.py", "--ep", ep.code], ROOT),
        "nhân vật trong khung": (["node", "--experimental-strip-types", HERE / "qa_shots_proj.mjs", "--ep", ep.code], ROOT),
    }
    bad = 0
    with ThreadPoolExecutor(2) as pool:  # hai việc một lúc: máy ít RAM
        for name, (code, out) in zip(jobs, pool.map(lambda j: sh(*j), jobs.values())):
            print(f"{'ĐẠT ' if not code else 'LỖI '} {name}")
            if code:
                bad += 1
                hit = [x for x in out.splitlines() if re.search(r"LỖI|ERROR|error|FAIL", x)] or out.splitlines()
                print("\n".join("      " + x for x in hit[:15]))
    master, timing = ep.dir / f"out/{ep.dir.name}_master.wav", ep.dir / "out/vo_timing.json"
    if not master.is_file() or master.stat().st_mtime < timing.stat().st_mtime:
        bad += 1
        print("LỖI  tiếng cũ hơn lời đọc: chạy build_cues.py, studio.py mix, rồi qa-audio")
    else:
        print("ĐẠT  tiếng mới hơn lời đọc")
    ok = re.compile(rf"{re.escape(ep.code)}_(preview|frames|final_candidate(_[a-z]+_\d+x\d+)?)\.mp4")
    if stray := sorted(p.relative_to(ep.dir).as_posix() for p in (ep.dir / "out").rglob("*.mp4") if p.parent != ep.dir / "out" or not ok.fullmatch(p.name)):
        bad += 1
        print(f"LỖI  video sai tên hoặc sai chỗ: {', '.join(stray)}. Chỉ dùng out/{ep.code}_preview.mp4 và out/{ep.code}_final_candidate.mp4; hỏi người dùng trước khi xóa file không do mình tạo")
    else:
        print("ĐẠT  tên và chỗ đặt video")
    return bad


# ---------------------------------------------------------------- 2. bản nháp và dải ảnh
def bare(text: str) -> list[str]:
    return [w for w in (re.sub(r"[^\w-]", "", x.lower()).strip("-") for x in text.split()) if w]


def peaks(row: dict, words: list[dict], a: float, b: float) -> list[float]:
    """Giây của từng mốc `luc` trong cảnh."""
    ws, out = [(bare(w["w"]) or [""])[0] for w in words], []
    for v in row.get("viec", []):
        want = bare(v.get("luc", ""))
        out += [words[i]["s"] for i in range(len(ws) - len(want) + 1) if want and ws[i : i + len(want)] == want and a - 0.1 <= words[i]["s"] <= b][:1]
    return out


def pick(frames: list[int], marks: list[float]) -> list[int]:
    """Khung đầu, khung cuối, tới ba khung liền nhau ở mỗi mốc việc (để thấy tay chân có đổi không), còn lại rải đều."""
    if len(frames) <= COLS:
        return frames
    take, each = {0, len(frames) - 1}, max(1, min(3, (COLS - 2) // max(1, len(marks))))  # cảnh nhiều mốc thì mỗi mốc ít khung hơn, không mốc nào bị bỏ
    for m in marks or [(frames[0] + frames[-1]) / 2 / FPS]:
        i = min(range(len(frames)), key=lambda k: abs(frames[k] - m * FPS))
        for k in range(i, i + each):
            if k < len(frames):
                take.add(k)
    while len(take) < COLS:  # lấp vào khoảng trống lớn nhất
        s = sorted(take)
        gap, at = max((y - x, x) for x, y in zip(s, s[1:]))
        take.add(at + gap // 2)
    return [frames[i] for i in sorted(take)]


def own_motion(ims: list[np.ndarray]) -> tuple[float, float]:
    """Phần khung còn đổi sau khi đã trừ chuyển động máy quay (%): trung vị và lớn nhất."""
    orb, bf, vals = cv2.ORB_create(900), cv2.BFMatcher(cv2.NORM_HAMMING, True), []
    grey = [cv2.resize(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), (240, 427))[72:] for i in ims]
    seen = [(g, *orb.detectAndCompute(g, None)) for g in grey]
    for (A, ka, da), (B, kb, db) in zip(seen, seen[1:]):
        if da is None or db is None or len(m := bf.match(da, db)) < 12:
            continue
        H, _ = cv2.findHomography(np.float32([ka[x.queryIdx].pt for x in m]), np.float32([kb[x.trainIdx].pt for x in m]), cv2.RANSAC, 2.5)
        if H is None:
            continue
        size = A.shape[::-1]
        ok = cv2.erode(cv2.warpPerspective(np.full_like(A, 255), H, size), np.ones((9, 9))) > 0
        soft = [cv2.GaussianBlur(x, (5, 5), 0).astype(np.int16) for x in (cv2.warpPerspective(A, H, size), B)]
        diff = ((np.abs(soft[0] - soft[1]) > 22) & ok).astype(np.uint8)
        vals.append(100 * cv2.morphologyEx(diff, cv2.MORPH_OPEN, np.ones((3, 3))).sum() / max(1, ok.sum()))
    return (float(np.median(vals)), float(max(vals))) if vals else (99.0, 99.0)


def font(px: int) -> ImageFont.ImageFont:
    for name in ("arial.ttf", "DejaVuSans.ttf", "Arial.ttf"):
        try:
            return ImageFont.truetype(name, px)
        except OSError:
            pass
    return ImageFont.load_default(px)


def soi(ep: Ep, only: list[str], jobs: int) -> int:
    shots, book = ep.timeline(), ep.load()
    if only and (unknown := set(only) - {s["id"] for s in shots}):
        raise SystemExit(f"shots.ts không có cảnh: {', '.join(sorted(unknown))}")
    before = ep.digest()
    cmd = ["node", HERE / "nhap.mjs", "--ep", ep.code, "--out", ep.khung, "--every", STEP, "--scale", 1, "--jobs", jobs]  # đúng cỡ xuất 720 × 1280: bản thu nhỏ làm nét vẽ mờ
    if only:
        cmd += ["--ranges", ",".join(f"{int(s['a'] * FPS)}-{int(s['b'] * FPS)}" for s in shots if s["id"] in only)]
    elif ep.khung.is_dir():
        shutil.rmtree(ep.khung)  # ảnh nháp của chính script này
    t0 = time.time()
    code, out = sh(cmd)
    info = next((x for x in out.splitlines() if x.startswith('{"id"')), None)
    if code or not info:
        raise SystemExit("Dựng nháp lỗi:\n" + out[-2500:])
    print(f"Bản nháp: {json.loads(info)['rendered']} khung, {time.time() - t0:.0f} giây")
    if ep.digest() != before:
        book["ma_nguon"] = ""
        print("NHẮC  mã nguồn đổi trong lúc dựng nháp (phiên khác đang sửa tập này?): ngừng sửa rồi --soi lại cả tập")
    elif not only:
        book["ma_nguon"] = before
    table, words, todo, kept, prev = ep.table(), ep.words(), [], 0, None
    ep.duyet.mkdir(parents=True, exist_ok=True)
    last = max(int(p.stem[1:]) for p in ep.khung.glob("f*.jpg"))
    for s in shots:
        frames = [n for n in range(0, last + 1, STEP) if s["a"] * FPS + 2 <= n <= s["b"] * FPS - 2] or [min(last, round(s["a"] * FPS / STEP) * STEP)]
        ims = {n: im for n in frames if (im := read(ep.khung / f"f{n:05d}.jpg")) is not None}
        if not ims:
            raise SystemExit(f"{s['id']}: chưa có ảnh nháp, chạy --soi không kèm --canh trước")
        thumbs = np.stack([cv2.resize(i, (72, 128), interpolation=cv2.INTER_AREA) for i in ims.values()])
        before_cut, prev = prev, thumbs[-1]
        if only and s["id"] not in only:
            continue
        rec, base = book["canh"].get(s["id"], {}), ep.duyet / f"{s['id']}.npz"
        if rec.get("thay") and base.is_file():
            old = np.load(base)["a"]
            if old.shape == thumbs.shape and float(np.abs(old.astype(np.int16) - thumbs).mean(axis=(1, 2, 3)).max()) < 1.2:
                kept += 1  # hình không đổi từ lần soi đạt
                continue
        row, hints = table.get(s["id"], {}), []
        med, top = own_motion(list(ims.values()))
        if med < 1.5 and top < 6:
            hints.append("gần như chỉ có máy quay chạy; việc trong cảnh có đang diễn không?")
        if before_cut is not None and float(np.abs(before_cut.astype(np.int16) - thumbs[0]).mean()) < 14:
            hints.append("khung đầu rất giống cuối cảnh trước, khó thấy đã sang việc mới")
        luma = float(np.mean([i.mean() for i in ims.values()]))
        if luma < 42 or luma > 222:
            hints.append(f"cảnh quá {'tối' if luma < 42 else 'sáng'} (trung bình {luma:.0f}/255)")
        if not row:
            hints.append("không có trong phan_canh.json")
        book["canh"][s["id"]] = {"thay": "", "nhac": hints}
        np.savez_compressed(ep.soi / f"cho_{s['id']}.npz", a=thumbs)
        marks = peaks(row, words, s["a"], s["b"])
        todo.append((s, row, hints, pick(list(ims), marks), ims, marks))
    book["canh"] = {s["id"]: book["canh"][s["id"]] for s in shots if s["id"] in book["canh"]}
    ep.save(book)
    sheets = draw(ep, todo, words, "sua" if only else "to")
    print(f"{len(only) or len(shots)} cảnh: {kept} cảnh giữ kết quả cũ, {len(todo)} cảnh cần soi")
    for s, _, hints, *_ in todo:
        for h in hints:
            print(f"NHẮC  {s['id']} ({s['a']:.1f} s): {h}")
    for p in sheets:
        print("Xem:", p.relative_to(ROOT).as_posix())
    if sheets:
        print('Soi theo loi-thuong-gap.md. Cảnh đạt: --dat "id=điều nhìn thấy". Cảnh hỏng: sửa rồi --soi --canh id.')
    return xem(ep)


def xem(ep: Ep) -> int:
    """Video xem thử cho người dùng duyệt: ảnh nháp cả tập (FPS / STEP khung mỗi giây) ghép với tiếng đã trộn."""
    shots = {int(p.stem[1:]): p for p in ep.khung.glob("f*.jpg")}
    if 0 not in shots:
        print("LỖI  chưa có ảnh nháp cả tập, chạy --soi trước")
        return 1
    master, out = ep.dir / f"out/{ep.dir.name}_master.wav", ep.dir / f"out/{ep.code}_preview.mp4"
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", f"{FPS}/{STEP}", "-i", "-"]
    if master.is_file():
        cmd += ["-i", str(master), "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "128k"]
    cmd += ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)]
    feed, cur = [], b""
    for n in range(0, max(shots) + 1, STEP):  # thiếu khung nào thì giữ khung trước, để hình không lệch tiếng
        cur = shots[n].read_bytes() if n in shots else cur
        feed.append(cur)
    r = subprocess.run(cmd, input=b"".join(feed), capture_output=True)
    if r.returncode:
        print("LỖI  ghép video xem thử: " + r.stderr.decode("utf-8", "replace")[-600:])
        return 1
    print(f"Video xem thử ({FPS // STEP} hình/giây, {'có' if master.is_file() else 'CHƯA có'} tiếng):", out.relative_to(ROOT).as_posix())
    return 0


def draw(ep: Ep, rows: list, words: list[dict], kind: str) -> list[Path]:
    """Tờ ảnh cả tập là to_*.jpg; dựng lại vài cảnh thì ra sua_*.jpg, không đụng tờ cả tập."""
    for old in ep.soi.glob(f"{kind}_*.jpg"):
        old.unlink()
    out, big, mid = [], font(20), font(17)
    head, high = 74, round((CELL - 4) * 16 / 9)
    line = head + high + 26
    for k in range(0, len(rows), ROWS):
        part = rows[k : k + ROWS]
        sheet = Image.new("RGB", (COLS * CELL, len(part) * line), "#161616")
        d = ImageDraw.Draw(sheet)
        for j, (s, row, hints, chosen, ims, marks) in enumerate(part):
            y = j * line
            said = " ".join(w["w"] for w in words if s["a"] - 0.05 <= w["s"] < s["b"] - 0.05)
            want = " | ".join(f"[{v.get('luc', '')}] {v.get('gi', '')}" + (f" → {v['dong_tac']}" if v.get("dong_tac") else "") for v in row.get("viec", []))
            d.text((8, y + 4), f"{s['id']}  {s['a']:.2f}–{s['b']:.2f} s   “{said}”"[:185], font=big, fill="#ffd257")
            d.text((8, y + 29), ("Phải thấy: " + want)[:225], font=mid, fill="#e8e8e8")
            if hints:
                d.text((8, y + 51), ("Nhắc: " + "; ".join(hints))[:225], font=mid, fill="#ff8f80")
            for i, n in enumerate(chosen):
                hot = any(-STEP <= n - m * FPS <= STEP * 2.6 for m in marks)
                sheet.paste(Image.fromarray(ims[n][:, :, ::-1]).resize((CELL - 4, high)), (i * CELL, y + head))
                d.text((i * CELL + 4, y + head + high + 2), f"{n / FPS:.2f} s" + ("  ◄ việc" if hot else ""), font=mid, fill="#ffd257" if hot else "#9a9a9a")
        p = ep.soi / f"{kind}_{k // ROWS + 1:02d}.jpg"
        sheet.save(p, quality=86)
        out.append(p)
    return out


def dat(ep: Ep, notes: list[str]) -> int:
    book, bad = ep.load(), 0
    for note in notes:
        key, _, seen = (x.strip() for x in note.partition("="))
        wait = ep.soi / f"cho_{key}.npz"
        if key not in book["canh"] or not wait.is_file() and not book["canh"][key].get("thay"):
            print(f"LỖI  {key}: chưa có ảnh nháp, chạy --soi trước")
            bad += 1
        elif len(seen.split()) < 4:
            print(f"LỖI  {key}: ghi rõ điều nhìn thấy (ai, tay chân hay vật nào đang đổi), không chỉ ghi “đạt”")
            bad += 1
        else:
            book["canh"][key]["thay"] = seen
            if wait.is_file():
                wait.replace(ep.duyet / f"{key}.npz")
    ep.save(book)
    left = [k for k, v in book["canh"].items() if not v.get("thay")]
    print(f"Còn {len(left)} cảnh chưa đạt: {', '.join(left)}" if left else "Mọi cảnh đã đạt. Có thể chạy --ra")
    return 1 if bad else 0


# ---------------------------------------------------------------- 4. bản render
def dang_troi(frames: list, y: int, x: int) -> bool:
    """Ô ảnh quanh (y, x) chỉ là hoa văn đang trôi (vằn đuôi hổ, hàng gạch): dời khung trước đi vài điểm là khớp khung sau. Nháy thật thì dời kiểu gì cũng lệch."""
    h, w, (H, W) = 48, 45, frames[0].shape
    y0, x0, ratio = min(max(y - h // 2, 0), H - h), min(max(x - w // 2, 0), W - w), []
    for p, f in zip(frames, frames[1:]):
        now, best = f[y0:y0 + h, x0:x0 + w], 1e9
        for yy in range(max(0, y0 - 24), min(H - h, y0 + 24) + 1):
            for xx in range(max(0, x0 - 14), min(W - w, x0 + 14) + 1):
                best = min(best, np.abs(now - p[yy:yy + h, xx:xx + w]).mean())
        ratio.append(best / max(0.1, np.abs(now - p[y0:y0 + h, x0:x0 + w]).mean()))
    return float(np.median(ratio)) < 0.65


def nhay(video: Path) -> list[dict]:
    """Chỗ nhấp nháy: cùng điểm ảnh đổi qua đổi lại giữa hai màu từ 5 khung liền (hai mặt trùng nhau, bóng chập chờn)."""
    W, H = 270, 480
    cmd = ["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"]
    p2 = p1 = None
    run, hits, n, last = np.zeros((H, W), np.int16), [], 0, []
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as p:
        while len(raw := p.stdout.read(W * H)) == W * H:
            f = np.frombuffer(raw, np.uint8).reshape(H, W).astype(np.int16)
            last = [*last[-5:], f]
            if p2 is not None:
                d = f - p1
                flip = (np.abs(d) > 12) & (np.abs(f - p2) < np.abs(d) * 0.35) & (np.sign(d) == np.sign(p2 - p1))
                run = np.where(flip, run + 1, 0)
                box = (run >= 5).reshape(30, 16, 18, 15).sum((1, 3))
                spots = sorted(zip(*np.nonzero(box >= 30)), key=lambda c: -box[c])
                spot = next((c for c in spots if not dang_troi(last, int(c[0]) * 16 + 8, int(c[1]) * 15 + 7)), None)
                if spot:
                    y, x = spot
                    if hits and n - hits[-1]["f1"] < 15:
                        hits[-1]["f1"] = n
                    else:
                        hits.append({"f0": max(0, n - 5), "f1": n, "x": int(x) * 60 + 30, "y": int(y) * 64 + 32})
            p2, p1, n = p1, f, n + 1
    if n == 0:
        raise RuntimeError(f"không đọc được {video}")
    return hits


def ra(ep: Ep, render: bool) -> int:
    def studio(task: str) -> list:
        return [*PY, ROOT / "scripts/studio.py", task, "--project", PROJECT.name, "--ep", ep.code]

    shots = ep.timeline()
    video = ep.dir / f"out/{ep.code}_final_candidate.mp4"
    if render:
        book = ep.load()
        left = [s["id"] for s in shots if not book["canh"].get(s["id"], {}).get("thay")]
        if left:
            print(f"Chưa render: {len(left)} cảnh chưa soi đạt: {', '.join(left)}")
            return 1
        if book.get("ma_nguon") != ep.digest():
            print("Chưa render: mã nguồn đã đổi sau lần soi cả tập. Chạy --soi (cảnh không đổi hình tự giữ kết quả).")
            return 1
        if tinh(ep):
            print("Chưa render: còn lỗi kiểm tĩnh")
            return 1
        t0 = time.time()
        code, out = sh(studio("render"))
        if code:
            print("Render lỗi:\n" + out[-2500:])
            return 1
        print(f"Render xong: {time.time() - t0:.0f} giây")
    if not video.is_file():
        print(f"Chưa có {video.relative_to(ROOT).as_posix()}")
        return 1
    bad = 0
    checks = {"chuyển động": [*PY, HERE / "motion_qa.py", video], "hình đen, đứng, mất tiếng": studio("qa-video"), "âm thanh": studio("qa-audio")}
    with ThreadPoolExecutor(2) as pool:
        flick, done = pool.submit(nhay, video), {k: pool.submit(sh, c) for k, c in checks.items()}
        for name, job in done.items():
            code, out = job.result()
            if name == "chuyển động" and '"passed": true' not in out or name.startswith("hình") and "Black=0 Freeze=0 Silence=0" not in out:
                code = code or 1
            bad += bool(code)
            print(f"{'LỖI ' if code else 'ĐẠT '} {name}" + ("\n" + "\n".join("      " + x for x in out.splitlines()[-12:]) if code else ""))
        hits = flick.result()
    for h in hits:
        bad += 1
        t = h["f0"] / FPS
        where = next((s["id"] for s in shots if s["a"] <= t < s["b"]), "?")
        print(f"LỖI  nhấp nháy {t:.2f}–{h['f1'] / FPS:.2f} s, cảnh {where}, quanh điểm ({h['x']}, {h['y']}) của khung 1080×1920; thường do hai mặt trùng nhau")
    if not hits:
        print("ĐẠT  nhấp nháy")
    if bad:
        print(f"{bad} lỗi" + (": chưa đóng gói" if render else ""))
        return 1
    for extra in ([], ["--check"]) if render else ():
        code, out = sh([*PY, HERE / "package_episode.py", ep.code, *extra])
        print(out.strip())
        if code:
            return 1
    return 0


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ep")
    ap.add_argument("--soi", action="store_true")
    ap.add_argument("--canh", default="", help="id cảnh, cách nhau bằng dấu phẩy")
    ap.add_argument("--jobs", type=int, default=3, help="số trang dựng nháp cùng lúc")
    ap.add_argument("--dat", action="append", default=[], metavar="ID=ĐIỀU NHÌN THẤY")
    ap.add_argument("--ra", action="store_true")
    ap.add_argument("--khong-render", action="store_true")
    ap.add_argument("--xem", action="store_true", help="ghép lại video xem thử")
    a = ap.parse_args()
    ep = Ep(a.ep)
    if a.dat:
        return dat(ep, a.dat)
    if a.soi:
        return soi(ep, [x for x in a.canh.split(",") if x], a.jobs)
    if a.ra:
        return ra(ep, not a.khong_render)
    if a.xem:
        return xem(ep)
    return 1 if tinh(ep) else 0


if __name__ == "__main__":
    raise SystemExit(main())
