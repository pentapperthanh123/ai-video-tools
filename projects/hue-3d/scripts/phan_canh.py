"""Phân cảnh theo lời đọc: tách lời thành cụm, gợi ý kiểu cảnh, rồi kiểm bảng phân cảnh trước khi dựng.

    python projects/hue-3d/scripts/phan_canh.py <ep> --init     # tạo episodes/<ep>/phan_canh.json để điền
    python projects/hue-3d/scripts/phan_canh.py <ep> --check    # kiểm bảng; có LỖI thì chưa được dựng, chưa render

--init chỉ tách cụm và đoán kiểu theo từ khóa. Việc nhìn thấy, người, nơi chốn phải do người dựng nghĩ và điền.
Luật và cách chọn kiểu: .agents/skills/hue-3d-short/references/phan-canh-theo-loi.md
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]

# kiểu cảnh -> từ khóa gợi ý. Xếp theo độ ưu tiên: khớp trước thì lấy trước.
KIEU: dict[str, tuple[str, ...]] = {
    "so_sanh": ("bạn thích", "hay là", "xưa và nay", "so với", "khác với"),
    "doi_lap": ("ngược đời", "trớ trêu", "nghĩ cũng lạ", "nhưng hôm đó", "không phải vì"),
    "loi_khuyen": ("đừng", "nên nhớ", "ghé chơi", "nhớ là"),
    "va_cham": ("vỡ", "gãy", "sập", "đổ xuống", "phá", "dỡ", "đóng cửa", "đập", "cháy", "nổ"),
    "giao_dich": ("đổi chủ", "trao", "bán", "mua", "ký", "đàm phán", "chuyển nhượng", "nhận ấn"),
    "tu_lieu": ("báo ", "đưa tin", "chiếu", "văn bản", "sách", "viết", "theo báo", "tài liệu"),
    "ben_trong": ("bên trong", "trong bụng", "tầng", "cấu tạo", "ruột", "ít người biết"),
    "dong_vang": ("khách", "vắng", "đông", "hàng vạn", "đám đông", "chỗ"),
    "cam_xuc": ("tiếc", "sợ", "mừng", "vui", "buồn", "thương", "giận"),
    "bien_doi": ("xây", "lát", "lắp", "sửa", "vá", "phủ kín", "chỉnh trang", "trở lại", "đúc"),
    "do_dem": ("mét", "tấn", "cây số", "mảnh", "héc-ta", "con cá", "tỷ đồng"),
    "dinh_vi": ("nằm ở", "nằm giữa", "đây là", "trên đồi", "bên sông", "trước ngọ môn"),
    "thoi_gian": ("chục năm", "nhiều năm", "sau này", "tưởng đã quên", "từ đó"),
    "hanh_dong": (),
    "khoe_canh": (),
}
CO = ("toan", "trung", "can")
ANH_SANG = ("day", "golden", "storm", "night")
NGUOI = ("khách", "người ta", "người dân", "dân tiếc", "thợ", "đổi chủ", "kiểm lâm", "phóng viên", "vua bảo đại", "lính", "phái đoàn", "em-vi", "đám đông", "hàng vạn người")
MAY_QUAY = re.compile(r"^(cận|lia|xoay|quay quanh|quay vòng|lùi máy|đẩy máy|zoom|camera|máy quay|toàn cảnh|góc nhìn|flycam)\b", re.I)
DAI, NGAN = 5.0, 1.0
LUAT = 3  # 2 (01/2027): bắt buộc `dong_tac` và `nguon`. 3 (02/01/2027): thêm bảng `vat_the`, vật chính phải dựng bằng Blender. Bảng cũ giữ luật ghi trong khóa `luat`


def bare(text: str) -> list[str]:
    return [w for w in (re.sub(r"[^\w-]", "", x.lower()).strip("-") for x in text.split()) if w]


def find(words: list[str], phrase: str) -> int:
    want = bare(phrase)
    return next((i for i in range(len(words) - len(want) + 1) if want and words[i : i + len(want)] == want), -1)


def load(ep: Path) -> list[dict]:
    """Từng chữ được đọc kèm giây bắt đầu, kết thúc (mốc thật hoặc mốc ước tính của bản khung)."""
    timing = ep / "out" / "vo_timing.json"
    if not timing.is_file():
        raise SystemExit(f"Chưa có {timing}: chạy tools/build_vo.py, hoặc scripts/draft_timing.py cho bản khung")
    data = json.loads(timing.read_text(encoding="utf-8"))
    spoken = data.get("spoken") or data["words"]
    return [{"w": w["w"], "k": k, "s": w["s"], "e": w["e"]} for w in spoken for k in (bare(w["w"]) or [""])[:1] if k]


def guess(text: str) -> str:
    low = " " + " ".join(bare(text)) + " "
    return next((k for k, keys in KIEU.items() if any(f" {x.strip()} " in low for x in keys)), "hanh_dong")


def init(ep: Path, out: Path) -> int:
    if out.exists():
        print(f"Đã có {out.name}, không ghi đè. Xóa hoặc đổi tên file cũ nếu muốn làm lại từ đầu.")
        return 1
    rows, cur = [], []
    words = load(ep)
    for i, w in enumerate(words):
        cur.append(w)
        long = w["e"] - cur[0]["s"]
        if re.search(r"[.?!:]$", w["w"]) or (w["w"].endswith((",", ";")) and long >= 1.2) or i == len(words) - 1:
            rows.append(cur)
            cur = []
    table = [{
        "id": f"s{i + 1:02d}", "loi": " ".join(w["w"] for w in r), "giay": round(r[-1]["e"] - r[0]["s"], 1), "kieu": guess(" ".join(w["w"] for w in r)),
        "viec": [{"luc": "", "gi": "", "dong_tac": ""}], "nguoi": [], "noi": "", "co": "", "anh_sang": "", "tieng": "", "nguon": "", "vat": [],
    } for i, r in enumerate(rows)]
    out.write_text(json.dumps({"luat": LUAT, "_doc": "Mỗi dòng một cảnh. Được gộp hoặc tách dòng, miễn là ghép mọi `loi` lại vẫn đúng lời đọc. `kieu` mới là gợi ý theo từ khóa. `dong_tac`: tay chân hay bộ phận nào cử động, chạm vào vật gì, lặp theo nhịp nào. `nguon`: id nguồn trong sources.facts.json, hoặc \"minh họa: lý do\". `vat`: tên các vật nhìn rõ trong cảnh, khai báo ở `vat_the`.", "vat_the": {"(tên vật)": {"cach": "blender", "mo_hinh": "", "can_cu": ""}}, "canh": table}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(table)} cụm lời -> {out.relative_to(PROJECT)}. Điền xong chạy lại với --check.")
    return 0


def glb_nodes(path: Path) -> set[str]:
    raw = path.read_bytes()
    return {n.get("name", "") for n in json.loads(raw[20 : 20 + int.from_bytes(raw[12:16], "little")]).get("nodes", [])}


def check_vat(data: dict, built: bool) -> tuple[list[str], list[str]]:
    """Bảng vật thể: vật chính dựng bằng Blender, có căn cứ; khi đã dựng cảnh thì mô hình phải có thật và khai nguồn."""
    err, warn, table = [], [], data.get("vat_the") or {}
    used = {v for r in data["canh"] for v in r.get("vat", [])}
    for r in data["canh"]:
        if not r.get("vat") and not str(r.get("ly_do", "")).strip():
            err.append(f"{r['id']}: chưa ghi `vat` (vật nhìn rõ trong cảnh); cảnh chỉ có người hoặc chữ thì ghi `ly_do`")
    err += [f"vật “{v}” chưa khai báo ở `vat_the`" for v in sorted(used - set(table))]
    warn += [f"vật “{v}” khai báo mà không cảnh nào dùng" for v in sorted(set(table) - used)]
    sources = (PROJECT / "assets/sources.json").read_text(encoding="utf-8")
    for name in sorted(used & set(table)):
        v, say = table[name], lambda m, name=name: err.append(f"vật “{name}”: {m}")
        how = v.get("cach")
        if how not in ("blender", "code"):
            say("`cach` phải là blender hoặc code")
        elif how == "code":
            if len(bare(v.get("ly_do", ""))) < 3:
                say("vẽ bằng code phải ghi `ly_do` (vật xa, nền, nước, cây, hoặc hình đổi liên tục)")
        else:
            spec = str(v.get("can_cu", "")).strip()
            if not re.match(r"ước: *\S+", spec, re.I) and not (spec and (PROJECT / spec.split("#")[0]).is_file()):
                say("`can_cu` phải là file đặc tả trong docs/, hoặc “ước: lý do”")
            file, _, part = str(v.get("mo_hinh", "")).partition("#")
            if not file.endswith(".glb"):
                say("`mo_hinh` phải dạng ten_file.glb#TEN_PHAN")
            elif (glb := PROJECT / "assets/public/models" / file).is_file():
                if part and part not in glb_nodes(glb):
                    say(f"{file} không có phần “{part}”")
                if f"models/{file}" not in sources:
                    say(f"{file} chưa khai nguồn trong assets/sources.json")
            elif built:
                say(f"chưa có {file}: dựng bằng Blender trước, theo references/ve-blender.md")
            else:
                warn.append(f"vật “{name}”: còn phải dựng {file}")
    return err, warn


def check(ep: Path, code: str, out: Path) -> int:
    if not out.is_file():
        print(f"Chưa có {out.relative_to(PROJECT)}: chạy --init trước")
        return 1
    data, words = json.loads(out.read_text(encoding="utf-8")), load(ep)
    rows, strict = data["canh"], data.get("luat", 1) >= 2
    facts = ep / "sources.facts.json"
    known = {s["id"] for s in json.loads(facts.read_text(encoding="utf-8")).get("sources", [])} if strict and facts.is_file() else set()
    errors, warns, at, spans = [], [], 0, []
    for r in rows:  # ghép lại phải đúng lời đọc, đúng thứ tự
        k = bare(r["loi"])
        if [w["k"] for w in words[at : at + len(k)]] != k or not k:
            errors.append(f"{r['id']}: `loi` lệch lời đọc từ chữ “{' '.join(w['w'] for w in words[at : at + 6])}”")
            break
        spans.append((words[at]["s"], at + len(k)))
        at += len(k)
    else:
        if at < len(words):
            errors.append(f"Lời chưa có cảnh: “{' '.join(w['w'] for w in words[at : at + 10])}…”")
    ids = [r["id"] for r in rows]
    errors += [f"{i}: trùng id" for i in sorted({i for i in ids if ids.count(i) > 1})]
    for i, r in enumerate(rows):
        say, why = lambda m, r=r: errors.append(f"{r['id']}: {m}"), str(r.get("ly_do", "")).strip()
        low, events = " " + " ".join(bare(r["loi"])) + " ", [v for v in r.get("viec", []) if v.get("gi", "").strip()]
        if r.get("kieu") not in KIEU:
            say(f"kiểu “{r.get('kieu')}” không có trong danh sách")
        if r.get("co") not in CO or r.get("anh_sang") not in ANH_SANG or not r.get("noi"):
            say("thiếu hoặc sai nơi chốn / cỡ cảnh / ánh sáng")
        if not events:
            say("chưa có việc nhìn thấy")
        for v in events:
            if MAY_QUAY.match(v["gi"].strip()):
                say(f"“{v['gi']}” là chuyển động máy quay, không phải việc")
            if find(bare(r["loi"]), v.get("luc", "")) < 0:
                say(f"mốc “{v.get('luc', '')}” không nằm trong cụm lời")
        if strict:
            if (r.get("nguoi") or r.get("kieu") in ("hanh_dong", "giao_dich")) and not why and not any(len(bare(v.get("dong_tac", ""))) >= 4 for v in events):
                say("có người mà chưa ghi `dong_tac` (tay chân nào cử động, chạm vào vật gì, theo nhịp nào)")
            src = str(r.get("nguon", "")).strip()
            if not re.match(r"minh họa: *\S+", src, re.I) and not known & set(re.findall(r"[\w-]+", src)):
                say("`nguon` phải là id có trong sources.facts.json, hoặc “minh họa: lý do”")
        if not r.get("nguoi") and not why and (hit := next((n for n in NGUOI if f" {n} " in low), None)):
            say(f"lời nhắc “{hit}” mà cảnh không có người (đúng ý thì ghi `ly_do`)")
        if i < len(spans):
            end = words[spans[i][1]]["s"] if spans[i][1] < len(words) else words[-1]["e"]
            dur = end - spans[i][0]
            if dur > DAI and len(events) < 2 and not why:
                say(f"dài {dur:.1f} s mà chỉ có một việc")
            if dur < NGAN:
                warns.append(f"{r['id']}: chỉ {dur:.1f} s, người xem khó kịp nhìn")
        if why:
            warns.append(f"{r['id']}: ngoại lệ có lý do: {why}")
        if i and not why:
            p = rows[i - 1]
            same = [n for n, key in (("nơi chốn", "noi"), ("cỡ cảnh", "co"), ("nhân vật", "nguoi"), ("ánh sáng", "anh_sang")) if p.get(key) == r.get(key)]
            if len(same) > 2:
                say(f"quá giống cảnh trước ({', '.join(same)})")
        if i > 1 and r.get("kieu") == rows[i - 1].get("kieu") == rows[i - 2].get("kieu"):
            warns.append(f"{r['id']}: ba cảnh liền cùng kiểu {r['kieu']}")
    kinds = [r.get("kieu") for r in rows]
    if kinds.count("khoe_canh") > 0.2 * len(rows):
        errors.append(f"{kinds.count('khoe_canh')}/{len(rows)} cảnh chỉ khoe công trình (tối đa 1/5)")
    if len(set(kinds)) < min(6, len(rows)):
        errors.append(f"cả tập chỉ có {len(set(kinds))} kiểu cảnh, cần ít nhất 6")
    for label, ok in (("nhìn vào bên trong hoặc cận vật thể", "ben_trong" in kinds or any(r.get("co") == "can" for r in rows)), ("cảnh đông người", "dong_vang" in kinds), ("cảnh so sánh hoặc đối lập", {"so_sanh", "doi_lap"} & set(kinds))):
        if not ok:
            warns.append(f"cả tập chưa có {label}")
    shots = PROJECT / "src" / "episodes" / code / "shots.ts"
    text = shots.read_text(encoding="utf-8") if shots.is_file() else ""
    if text and "storyboard(" not in text:  # đã dựng thật, không còn là bản khung
        missing = [i for i in ids if not re.search(rf'\bid: "{re.escape(i)}"', text)]
        if missing:
            errors.append(f"shots.ts chưa có cảnh: {', '.join(missing)}")
    elif text:
        warns.append("shots.ts còn là bản khung (storyboard), chưa dựng theo bảng này")
    if data.get("luat", 1) >= 3:
        e, w = check_vat(data, bool(text) and "storyboard(" not in text)
        errors, warns = errors + e, warns + w
    for m in errors:
        print("LỖI  ", m)
    for m in warns:
        print("NHẮC ", m)
    print(f"\n{code}: {len(rows)} cảnh, {len(set(kinds))} kiểu, {len(errors)} lỗi, {len(warns)} lời nhắc -> {'ĐẠT' if not errors else 'CHƯA ĐẠT, chưa dựng và chưa render'}")
    return 1 if errors else 0


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Bảng phân cảnh theo lời đọc")
    ap.add_argument("ep")
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--init", action="store_true")
    mode.add_argument("--check", action="store_true")
    a = ap.parse_args()
    alias = json.loads((PROJECT / "project.config.json").read_text(encoding="utf-8")).get("episode_aliases", {})
    folder = next((d for d, short in alias.items() if short == a.ep), a.ep)
    ep = PROJECT / "episodes" / folder
    if not ep.is_dir():
        raise SystemExit(f"Không có tập {a.ep}")
    out = ep / "phan_canh.json"
    return init(ep, out) if a.init else check(ep, alias.get(folder, folder), out)


if __name__ == "__main__":
    raise SystemExit(main())
