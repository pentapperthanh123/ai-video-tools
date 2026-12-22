"""Layout and logic QA of a RenderJob from its rendered DOM geometry (geometry.json). Pure Python, no browser.

errors         layer error placeholder, text that does not fit, chrome outside the safe zone, text on text,
               a "ground" object that does not touch its support, a continuity lock that is broken
manual review  what boxes cannot prove: reflections/waterlines, screen direction inside an axisGroup, and bare text
               lying across the edge of a picture or shape (often hard to read)

continuity.json (projects/<slug>/data/): {"entities": {"<layer id>": {"payload": {field: value}, "scenes": [ids]?}}}
An entity keeps the listed payload values in every scene that shows it. Values come from the channel, never from core.

Complex SVG shapes (episode pipeline) stay with core/qa/layout_logic_qa.py, which needs Shapely.
"""

from __future__ import annotations

from itertools import combinations

TOL_PX = 1.5
OVERLAP_MIN = 0.02  # share of the smaller text box
STRADDLE = (0.05, 0.95)  # share of a text box lying on another object
CONTACT_TOL = 0.01  # share of the frame height
CONTAINERS = ("stage", "chrome")


def _outside(box: dict, zone: tuple[float, float, float, float]) -> float:
    x0, y0, x1, y1 = zone
    return max(x0 - box["x"], y0 - box["y"], box["x"] + box["w"] - x1, box["y"] + box["h"] - y1)


def _overlap(a: dict, b: dict) -> float:
    w = min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"])
    h = min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"])
    return max(0.0, w) * max(0.0, h) / max(1e-6, min(a["w"] * a["h"], b["w"] * b["h"]))


def check_frame(f: dict) -> tuple[list[dict], list[dict]]:
    w, h, s = f["width"], f["height"], f["safeZone"]
    zone = (s["left"] * w, s["top"] * h, (1 - s["right"]) * w, (1 - s["bottom"]) * h)
    issues: list[dict] = []
    manual: list[dict] = []
    nodes = [n for n in f["nodes"] if n["layerType"] not in CONTAINERS]
    by_id = {n["id"]: n for n in nodes}

    def add(code: str, at: str, message: str) -> None:
        issues.append({"level": "error", "code": code, "frame": f["frame"], "at": at, "message": message})

    for n in nodes:
        if n["error"]:
            add("layer_error", n["id"], n["error"])
            continue
        if n["textOverflow"]:
            add("text_overflow", n["id"], f"chữ không vừa khung ở cỡ nhỏ nhất: {n['text'][:60]!r}")
        elif n["textBox"] and _outside(n["textBox"], (n["box"]["x"], n["box"]["y"], n["box"]["x"] + n["box"]["w"], n["box"]["y"] + n["box"]["h"])) > TOL_PX:
            add("text_clipped", n["id"], "dòng chữ tràn khỏi hộp của nó")
        if n["plane"] == "chrome" and (over := _outside(n["box"], zone)) > TOL_PX:
            add("safe_zone", n["id"], f"vượt safe zone {over:.0f}px")
        if n["anchorMode"] == "ground":
            p = by_id.get(n["parentId"] or "")
            if p is None:
                add("support_missing", n["id"], f"anchorMode ground nhưng không thấy parentId {n['parentId']!r} trong khung")
            else:
                foot, tol = n["box"]["y"] + n["box"]["h"], CONTACT_TOL * h
                touches_y = p["box"]["y"] - tol <= foot <= p["box"]["y"] + p["box"]["h"] + tol
                touches_x = n["box"]["x"] < p["box"]["x"] + p["box"]["w"] and p["box"]["x"] < n["box"]["x"] + n["box"]["w"]
                if not (touches_x and touches_y):
                    add("no_contact", n["id"], f"đáy ở y={foot:.0f}px không chạm {p['id']} (mặt trên y={p['box']['y']:.0f}px)")
        if n["waterlineY"] is not None:
            manual.append({"code": "reflection", "frame": f["frame"], "at": n["id"], "message": "kiểm bằng mắt: bóng nước lật đúng quanh đường mặt nước"})
    for a, b in combinations([n for n in nodes if n["textBox"]], 2):
        if a["id"] not in (b["parentId"],) and b["id"] not in (a["parentId"],) and (share := _overlap(a["textBox"], b["textBox"])) > OVERLAP_MIN:
            add("text_overlap", f"{a['id']} × {b['id']}", f"chữ đè chữ {share:.0%}")
    for t in (n for n in nodes if n["textBox"] and not n["opaque"]):
        for o in (n for n in nodes if not n["textBox"] and n["id"] != t["id"]):
            if STRADDLE[0] < _overlap(t["textBox"], o["box"]) < STRADDLE[1]:
                manual.append({"code": "text_straddle", "frame": f["frame"], "at": f"{t['id']} × {o['id']}", "message": "chữ không có nền nằm vắt qua mép hình"})
    return issues, manual


def check_continuity(job: dict, continuity: dict | None) -> tuple[list[dict], list[dict]]:
    issues: list[dict] = []
    manual: list[dict] = []
    groups: dict[str, list[str]] = {}
    entities = (continuity or {}).get("entities", {})
    for scene in job["scenes"]:
        if group := (scene.get("cameraIntent") or {}).get("axisGroup"):
            groups.setdefault(group, []).append(scene["id"])
        for layer in scene["layers"]:
            e = entities.get(layer["id"])
            if not e or scene["id"] not in e.get("scenes", [scene["id"]]):
                continue
            for k, want in e.get("payload", {}).items():
                if (got := layer["payload"].get(k)) != want:
                    issues.append({"level": "error", "code": "continuity", "at": f"{scene['id']}/{layer['id']}", "message": f"{k} = {got!r}, continuity.json khóa {want!r}"})
    for g, scenes in groups.items():
        if len(scenes) > 1:
            manual.append({"code": "axis_180", "at": ", ".join(scenes), "message": f"kiểm bằng mắt: hướng nhìn không đổi trong axisGroup {g!r}"})
    return issues, manual


def check_geometry(frames: list[dict], job: dict, continuity: dict | None = None) -> dict:
    if not frames:
        return {"status": "BLOCKED", "frames": 0, "issues": [], "manual_review": [], "reason": "không có khung nào được đo"}
    issues, manual = check_continuity(job, continuity)
    for f in frames:
        i, m = check_frame(f)
        issues += i
        manual += m
    return {"status": "FAIL" if issues else "PASS", "frames": len(frames), "issues": issues, "manual_review": manual}
