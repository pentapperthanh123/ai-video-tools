"""Tìm & tải ảnh tư liệu bản quyền mở (Public Domain / CC0 / CC BY / CC BY-SA) cho series.

Nguồn (--providers, mặc định commons,openverse):
  commons   — Wikimedia Commons API (chính)
  openverse — Openverse API (api.openverse.org, lọc license=cc0,pdm,by,by-sa)
  gallica   — Gallica/BnF (SRU + IIIF). Ảnh cổ thường là public domain NHƯNG BnF thu phí khi tái sử dụng
              thương mại → ứng viên Gallica luôn ok=false; chỉ tải khi pick có "bnf_reuse_ok": true
              (người dùng đã kiểm tra điều kiện tái sử dụng của BnF cho kênh).
Không bao giờ tải ảnh "All rights reserved".

Hai bước:
  1) search  — liệt kê ứng viên để người/agent soi bằng mắt (không tải ảnh gốc):
       python -I fetch_archive_assets.py search --spec asset_requests.json --out audit/asset_candidates.json
  2) fetch   — tải đúng các file đã chọn (theo tên File: trên Commons) và ghi sources.json:
       python -I fetch_archive_assets.py fetch --picks picks.json --dest projects/hue-history/assets/public/assets/archive --sources projects/hue-history/assets/sources.json

asset_requests.json: [{"asset_id": "eiffel_tower_1889", "queries": ["Eiffel Tower 1889", "Tour Eiffel 1889"], "used_in_scene": ["ep01_cover"]}]
picks.json:          [{"asset_id": "eiffel_tower_1889", "file": "File:Tour Eiffel Wikimedia Commons.jpg", "used_in_scene": ["ep01_cover"], "year": "1889"},
                      {"asset_id": "hue_bridge_pc", "provider": "openverse", "id": "<openverse uuid>", "used_in_scene": ["ep02_s01"]},
                      {"asset_id": "hue_map_1909", "provider": "gallica", "ark": "ark:/12148/btv1b…", "bnf_reuse_ok": true}]

Quy tắc (references/image_sourcing_rules.md): giấy phép trong ALLOWED, cạnh ngắn >= 800px, không watermark/logo,
ghi url, author, year, license, license_url, attribution_text, used_in_scene. Không có ảnh hợp lệ → vẽ minh họa
và gắn nhãn illustrated_reconstruction, tuyệt đối không lấy ảnh bản quyền.
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
import time
from pathlib import Path

import xml.etree.ElementTree as ET

import requests

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

API = "https://commons.wikimedia.org/w/api.php"
OPENVERSE = "https://api.openverse.org/v1/images/"
HEADERS = {"User-Agent": "genre-comic-hue/1.0 (educational heritage short-video pipeline; python-requests)"}
ALLOWED = re.compile(r"^(public domain|pd|cc0|cc[- ]by( |-)?(sa)?[- ]?\d(\.\d)?|cc by|cc by-sa|no restrictions)", re.I)
BAD_WORDS = re.compile(r"watermark|logo|copyright|©|all rights reserved", re.I)
MIN_EDGE = 800


def api_get(url: str, params: dict | None = None, timeout: int = 30, tries: int = 6) -> requests.Response:
    """GET with polite pacing + exponential backoff on 429/5xx (honours Retry-After)."""
    delay = 2.0
    for attempt in range(tries):
        r = requests.get(url, params=params, headers=HEADERS, timeout=timeout)
        if r.status_code not in (429, 500, 502, 503, 504):
            r.raise_for_status()
            time.sleep(1.0)
            return r
        wait = float(r.headers.get("Retry-After") or delay)
        print(f"   ... HTTP {r.status_code}, chờ {wait:.0f}s (lần {attempt + 1})")
        time.sleep(wait)
        delay = min(delay * 2, 60)
    r.raise_for_status()
    return r


def strip_html(s: str | None) -> str:
    if not s:
        return ""
    return html.unescape(re.sub(r"<[^>]+>", "", s)).strip()


def commons_info(titles: list[str], width: int = 1600) -> list[dict]:
    out: list[dict] = []
    for i in range(0, len(titles), 40):
        r = api_get(
            API,
            params={
                "action": "query",
                "format": "json",
                "prop": "imageinfo",
                "titles": "|".join(titles[i : i + 40]),
                "iiprop": "url|size|extmetadata|mime",
                "iiurlwidth": width,
            },
        )
        for page in r.json().get("query", {}).get("pages", {}).values():
            if "imageinfo" not in page:
                continue
            ii = page["imageinfo"][0]
            md = ii.get("extmetadata", {})
            get = lambda k: strip_html(md.get(k, {}).get("value"))  # noqa: E731
            out.append(
                {
                    "file": page["title"],
                    "page_url": ii.get("descriptionurl"),
                    "download_url": ii.get("thumburl") or ii.get("url"),
                    "original_url": ii.get("url"),
                    "width": ii.get("width"),
                    "height": ii.get("height"),
                    "mime": ii.get("mime"),
                    "license": get("LicenseShortName"),
                    "license_url": get("LicenseUrl"),
                    "author": get("Artist")[:200],
                    "date": get("DateTimeOriginal")[:80],
                    "credit": get("Credit")[:200],
                    "description": get("ImageDescription")[:300],
                    "attribution_required": get("AttributionRequired"),
                }
            )
    return out


OV_LICENSE = {"cc0": "CC0", "pdm": "Public Domain Mark", "by": "CC BY", "by-sa": "CC BY-SA"}


def openverse_candidate(r: dict) -> dict:
    lic = r.get("license", "")
    name = OV_LICENSE.get(lic, lic.upper())
    if lic not in ("cc0", "pdm") and r.get("license_version"):
        name = f"{name} {r['license_version']}"
    ft = (r.get("filetype") or Path(str(r.get("url", ""))).suffix.lstrip(".")).lower()
    mime = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "tif": "image/tiff", "tiff": "image/tiff"}.get(ft, f"image/{ft}")
    return {
        "provider": "openverse",
        "file": f"openverse:{r.get('id')}",
        "id": r.get("id"),
        "page_url": r.get("foreign_landing_url"),
        "download_url": r.get("url"),
        "original_url": r.get("url"),
        "width": r.get("width"),
        "height": r.get("height"),
        "mime": mime,
        "license": name,
        "license_url": r.get("license_url"),
        "author": (r.get("creator") or "")[:200],
        "date": "",
        "credit": f"{r.get('provider', '')}/{r.get('source', '')}",
        "description": (r.get("title") or "")[:300],
    }


def openverse_search(q: str, limit: int) -> list[dict]:
    r = api_get(OPENVERSE, params={"q": q, "license": "cc0,pdm,by,by-sa", "page_size": min(limit, 20)})
    return [openverse_candidate(x) for x in r.json().get("results", [])]


GALLICA_SRU = "https://gallica.bnf.fr/SRU"
DC = "{http://purl.org/dc/elements/1.1/}"


def gallica_search(q: str, limit: int) -> list[dict]:
    query = f'gallica all "{q}" and dc.type all "image"'
    r = api_get(GALLICA_SRU, params={"operation": "searchRetrieve", "version": "1.2", "query": query, "maximumRecords": min(limit, 20)})
    out = []
    for rec in ET.fromstring(r.content).iter():
        if not rec.tag.endswith("recordData"):
            continue
        get = lambda tag: [e.text or "" for e in rec.iter(DC + tag)]  # noqa: E731
        ark_url = next((i for i in get("identifier") if "ark:/12148/" in i), "")
        if not ark_url:
            continue
        ark = ark_url[ark_url.index("ark:/"):]
        out.append({
            "provider": "gallica",
            "file": f"gallica:{ark}",
            "ark": ark,
            "page_url": ark_url,
            "download_url": f"https://gallica.bnf.fr/iiif/{ark}/f1/full/1600,/0/native.jpg",
            "original_url": f"https://gallica.bnf.fr/iiif/{ark}/f1/full/full/0/native.jpg",
            "width": None, "height": None, "mime": "image/jpeg",
            "license": "; ".join(get("rights"))[:120] or "Gallica (BnF)",
            "license_url": "https://gallica.bnf.fr/edit/und/conditions-dutilisation-des-contenus-de-gallica",
            "author": "; ".join(get("creator"))[:200],
            "date": "; ".join(get("date"))[:80],
            "credit": "Gallica / Bibliothèque nationale de France",
            "description": "; ".join(get("title"))[:300],
        })
    return out


def acceptable(c: dict) -> tuple[bool, str]:
    if c.get("provider") == "gallica":
        return False, "Gallica/BnF: tái sử dụng thương mại phải xin phép/trả phí BnF — chỉ dùng khi pick có bnf_reuse_ok"
    if not c.get("license") or not ALLOWED.search(c["license"]):
        return False, f"license not allowed: {c.get('license')}"
    if c.get("width") is not None and min(c.get("width") or 0, c.get("height") or 0) < MIN_EDGE:
        return False, f"too small {c.get('width')}x{c.get('height')}"
    if BAD_WORDS.search(c["file"]) or BAD_WORDS.search(c.get("description", "")[:120]):
        return False, "watermark/logo keyword"
    if c.get("mime") not in ("image/jpeg", "image/png", "image/tiff"):
        return False, f"mime {c.get('mime')}"
    return True, "ok"


def search(spec_path: Path, out: Path, limit: int, providers: tuple[str, ...] = ("commons", "openverse")) -> None:
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    report = []
    for req in spec:
        titles: list[str] = []
        extra: list[dict] = []
        for q in req["queries"]:
            if "commons" in providers:
                r = api_get(
                    API,
                    params={"action": "query", "format": "json", "list": "search", "srsearch": q, "srnamespace": 6, "srlimit": limit},
                )
                titles += [h["title"] for h in r.json().get("query", {}).get("search", [])]
            for prov, fn in (("openverse", openverse_search), ("gallica", gallica_search)):
                if prov not in providers:
                    continue
                try:
                    extra += fn(q, limit)
                except requests.RequestException as e:  # one blocked provider must not kill the search
                    print(f"   ! {prov}: {e.__class__.__name__} {str(e)[:120]} → bỏ qua nguồn này")
        titles = list(dict.fromkeys(titles))
        cands = (commons_info(titles) if titles else []) + list({c["file"]: c for c in extra}.values())
        for c in cands:
            c["ok"], c["reason"] = acceptable(c)
        cands.sort(key=lambda c: (not c["ok"], -(c.get("width") or 0)))
        report.append({"asset_id": req["asset_id"], "used_in_scene": req.get("used_in_scene", []), "candidates": cands})
        ok = sum(c["ok"] for c in cands)
        print(f"{req['asset_id']}: {len(cands)} ứng viên, {ok} hợp lệ")
        for c in [c for c in cands if c["ok"]][:6]:
            print(f"   + {c['file']} [{c['license']}] {c['width']}x{c['height']} · {c['date'][:20]}")
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def attribution(c: dict) -> str:
    author = c.get("author") or "Unknown author"
    lic = c.get("license") or ""
    where = {"openverse": c.get("credit") or "Openverse", "gallica": "Gallica / BnF"}.get(c.get("provider", ""), "Wikimedia Commons")
    return f"{author} · {lic} · {where}"


def fetch(picks_path: Path, dest: Path, sources_path: Path) -> int:
    picks = json.loads(picks_path.read_text(encoding="utf-8"))
    commons_picks = [p["file"] for p in picks if p.get("provider", "commons") == "commons"]
    infos = {c["file"]: c for c in commons_info(commons_picks)} if commons_picks else {}
    for p in picks:
        if p.get("provider") == "openverse":
            c = openverse_candidate(api_get(f"{OPENVERSE}{p['id']}/").json())
            infos[c["file"]] = c
            p["file"] = c["file"]
        elif p.get("provider") == "gallica":
            ark = p["ark"]
            c = {"provider": "gallica", "file": f"gallica:{ark}", "page_url": f"https://gallica.bnf.fr/{ark}",
                 "download_url": f"https://gallica.bnf.fr/iiif/{ark}/f1/full/1600,/0/native.jpg",
                 "original_url": f"https://gallica.bnf.fr/iiif/{ark}/f1/full/full/0/native.jpg", "width": None, "height": None,
                 "mime": "image/jpeg", "license": p.get("license", "Domaine public — conditions BnF"),
                 "license_url": "https://gallica.bnf.fr/edit/und/conditions-dutilisation-des-contenus-de-gallica",
                 "author": p.get("author", ""), "date": p.get("year", ""), "credit": "Gallica / BnF", "description": p.get("description", "")}
            infos[c["file"]] = c
            p["file"] = c["file"]
    sources = json.loads(sources_path.read_text(encoding="utf-8")) if sources_path.is_file() else {"assets": []}
    by_id = {a["id"]: a for a in sources["assets"]}
    dest.mkdir(parents=True, exist_ok=True)
    failures = 0
    for p in picks:
        c = infos.get(p["file"])
        if not c:
            print(f"MISS {p['file']}")
            failures += 1
            continue
        ok, why = acceptable(c)
        if c.get("provider") == "gallica" and p.get("bnf_reuse_ok"):
            ok, why = True, "bnf_reuse_ok (người dùng xác nhận điều kiện BnF)"
        if not ok:
            print(f"REJECT {p['asset_id']}: {why}")
            failures += 1
            continue
        ext = ".png" if c["mime"] == "image/png" else ".jpg"
        target = dest / f"{p['asset_id']}{ext}"
        # panoramas: thumbnails can fall under MIN_EDGE on the short side → take the original
        url = c["original_url"] if p.get("use_original") else c["download_url"]
        resp = api_get(url, timeout=120)
        target.write_bytes(resp.content)
        by_id[p["asset_id"]] = {
            "id": p["asset_id"],
            "kind": "archival_photo",
            "source": {"openverse": "openverse", "gallica": "gallica_bnf"}.get(c.get("provider", ""), "wikimedia_commons"),
            "file_title": c["file"],
            "url": c["page_url"],
            "download_url": url,
            "local_path": target.as_posix(),
            "author": c["author"],
            "year": p.get("year") or c["date"][:10],
            "license": c["license"],
            "license_url": c["license_url"],
            "attribution_text": p.get("attribution_text") or attribution(c),
            "description": c["description"],
            "width": c["width"],
            "height": c["height"],
            "used_in_scene": p.get("used_in_scene", []),
        }
        print(f"OK {p['asset_id']} <- {c['file']} [{c['license']}]")
        time.sleep(0.4)
    sources["assets"] = sorted(by_id.values(), key=lambda a: a["id"])
    sources["generated_by"] = "fetch_archive_assets.py"
    sources_path.parent.mkdir(parents=True, exist_ok=True)
    sources_path.write_text(json.dumps(sources, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 1 if failures else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search")
    s.add_argument("--spec", type=Path, required=True)
    s.add_argument("--out", type=Path, required=True)
    s.add_argument("--limit", type=int, default=12)
    s.add_argument("--providers", default="commons,openverse", help="commons,openverse,gallica")
    f = sub.add_parser("fetch")
    f.add_argument("--picks", type=Path, required=True)
    f.add_argument("--dest", type=Path, required=True)
    f.add_argument("--sources", type=Path, required=True)
    a = ap.parse_args()
    if a.cmd == "search":
        search(a.spec, a.out, a.limit, tuple(x.strip() for x in a.providers.split(",") if x.strip()))
        return 0
    return fetch(a.picks, a.dest, a.sources)


if __name__ == "__main__":
    raise SystemExit(main())
