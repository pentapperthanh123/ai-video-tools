"""Soi mô hình Blender trước khi đưa vào cảnh: mỗi phần một hàng ảnh (trước, chéo, sau, cận), đặt cạnh ảnh thật, kèm số đo.

    python projects/hue-3d/scripts/soi_mo_hinh.py khiem_lang                         # mọi phần trong assets/public/models/khiem_lang.glb
    python projects/hue-3d/scripts/soi_mo_hinh.py khiem_lang --phan KL_Mo,KL_Kieu    # chỉ vài phần vừa sửa
    python projects/hue-3d/scripts/soi_mo_hinh.py khiem_lang --anh KL_Mo=<ảnh thật>  # ghép ảnh thật vào đầu hàng để so
    python projects/hue-3d/scripts/soi_mo_hinh.py khiem_lang --dung                  # chạy build_khiem_lang.py trước rồi soi

Ảnh ra projects/hue-3d/audit/mo_hinh/<mô hình>/to_01.jpg… Màu ở đây chỉ để phân biệt vật liệu, màu thật gán trong src/three/sets/*Models.ts.
Tìm Blender theo thứ tự: biến môi trường BLENDER_EXE, PATH, chương trình gắn với file .blend, Program Files.
Quy trình đầy đủ: .agents/skills/hue-3d-short/references/ve-blender.md
"""
from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
MODELS = PROJECT / "assets/public/models"
VIEWS = ("truoc", "cheo", "sau", "can")
CELL = 440
# chữ trong tên vật liệu -> màu xem tạm; khớp trước thì lấy trước
TINT = (("RoofStone", "#8e8a84"), ("Roof", "#d99a35"), ("Gold", "#e6ab32"), ("RedDark", "#98351f"), ("Red", "#c0392b"), ("Brick", "#b4654a"), ("Wood", "#9a6238"), ("Bronze", "#7f7446"),
        ("Green", "#2f8a68"), ("Blue", "#3a73a8"), ("Yellow", "#efc04a"), ("Ochre", "#dd9a55"), ("Silk", "#f3c64a"), ("Dark", "#4a3b40"), ("Black", "#30282e"), ("Pit", "#15101a"), ("Iron", "#4b4652"), ("Leaf", "#4f8a4a"), ("Porcelain", "#dbe5ec"))


# ---------------------------------------------------------------- phần chạy bên trong Blender
def in_blender(glb: str, out: str, only: list[str]) -> None:
    import bpy
    from mathutils import Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb)
    sc = bpy.context.scene
    for m in bpy.data.materials:
        h = next((c for k, c in TINT if k.lower() in m.name.lower()), "#c9c0ae")
        m.diffuse_color = (*[(int(h[i : i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1)
    sc.render.engine = "BLENDER_WORKBENCH"
    sh = sc.display.shading
    sh.light, sh.color_type, sh.show_cavity, sh.cavity_type = "STUDIO", "MATERIAL", True, "BOTH"
    sh.show_shadows, sh.show_object_outline = True, True
    sc.render.resolution_x = sc.render.resolution_y = CELL
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    sc.world = bpy.data.worlds.new("w")
    sc.world.color = (0.62, 0.68, 0.74)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    cam.data.lens, cam.data.clip_end = 60, 2000
    sc.collection.objects.link(cam)
    sc.camera = cam
    meshes = [o for o in bpy.data.objects if o.type == "MESH"]
    # mỗi "phần" là object ngay dưới gốc; object không có cha thì tự nó là một phần
    roots = [o for o in bpy.data.objects if o.parent is None and o.name != "cam"]
    while len(roots) == 1 and roots[0].type == "EMPTY" and roots[0].children:
        roots = list(roots[0].children)
    info = []
    for part in sorted(roots, key=lambda o: o.name):
        own = [o for o in (part, *part.children_recursive) if o.type == "MESH"]
        if not own or (only and part.name not in only):
            continue
        for o in meshes:
            o.hide_render = o not in own
        pts = [o.matrix_world @ Vector(c) for o in own for c in o.bound_box]
        lo, hi = (Vector([f(p[i] for p in pts) for i in range(3)]) for f in (min, max))
        mid, size = (lo + hi) / 2, hi - lo
        R = max(size.length / 2, 0.05)
        tris = 0
        for o in own:
            o.data.calc_loop_triangles()
            tris += len(o.data.loop_triangles)
        base = part.matrix_world.translation.z
        info.append({"ten": part.name, "rong": round(size.x, 2), "cao": round(size.z, 2), "sau": round(size.y, 2), "chan": round(lo.z - base, 3), "tam_giac": tris, "vat_lieu": sorted({m.name for o in own for m in o.data.materials if m})})
        for v, (az, el, k) in zip(VIEWS, ((0, 8, 0.82), (38, 24, 0.88), (205, 20, 0.88), (28, 12, 0.42))):
            a, e = math.radians(az), math.radians(el)
            d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))  # mặt tiền +z của Three.js là -y trong Blender
            aim = mid if k > 0.5 else mid + Vector((0, -size.y * 0.3, size.z * 0.12))
            cam.location = aim + d * R * k / math.sin(cam.data.angle / 2) * 1.02
            cam.data.clip_start = R / 200
            cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
            sc.render.filepath = str(Path(out) / f"{part.name}_{v}.png")
            bpy.ops.render.render(write_still=True)
    (Path(out) / "so_do.json").write_text(json.dumps(info, ensure_ascii=False), encoding="utf-8")


# ---------------------------------------------------------------- phần chạy bằng Python thường
def find_blender() -> str:
    if (p := os.environ.get("BLENDER_EXE")) and Path(p).is_file():
        return p
    if p := shutil.which("blender"):
        return p
    if os.name == "nt":
        import winreg

        for root, sub in ((winreg.HKEY_CLASSES_ROOT, k) for k in (r"blendfile\shell\open\command", r"Applications\blender.exe\shell\open\command", r"Applications\blender-launcher.exe\shell\open\command")):
            try:
                exe = Path(winreg.QueryValue(root, sub).split('"')[1]).with_name("blender.exe")
            except (OSError, IndexError):
                continue
            if exe.is_file():
                return str(exe)
        found = sorted(Path(os.environ.get("ProgramFiles", "")).glob("Blender Foundation/*/blender.exe"))
        if found:
            return str(found[-1])
    raise SystemExit("Không tìm thấy Blender. Đặt biến môi trường BLENDER_EXE trỏ tới blender.exe (bản 5.x).")


def notes(i: dict) -> list[str]:
    """Dấu hiệu đáng ngờ, chỉ để nhắc nhìn kỹ."""
    big, out = max(i["rong"], i["cao"], i["sau"]), []
    if i["tam_giac"] < 400 and big > 0.5:
        out.append("rất ít mặt: có phải chỉ là khối hộp?")
    if i["tam_giac"] > 80000:
        out.append("trên 80.000 tam giác: bớt chi tiết mặt khuất")
    if abs(i["chan"]) > 0.02:
        out.append(f"điểm thấp nhất lệch gốc {i['chan']:+.2f} m: đúng ý, hay lún hoặc lơ lửng?")
    if len(i["vat_lieu"]) < 2:
        out.append("chỉ một vật liệu: lên hình dễ bệt")
    return out


def main() -> int:
    import argparse

    from PIL import Image, ImageDraw, ImageFont, ImageOps

    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Soi mô hình Blender cạnh ảnh thật")
    ap.add_argument("mo_hinh", help="tên file .glb, không cần đuôi")
    ap.add_argument("--phan", default="", help="tên phần, cách nhau bằng dấu phẩy")
    ap.add_argument("--anh", action="append", default=[], metavar="PHẦN=ĐƯỜNG_DẪN")
    ap.add_argument("--dung", action="store_true", help="chạy build_<mô hình>.py trước")
    a = ap.parse_args()
    stem, exe = a.mo_hinh.removesuffix(".glb"), find_blender()
    run = lambda args: subprocess.run([exe, "--background", "--factory-startup", *map(str, args)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if a.dung:
        script = PROJECT / f"assets/src/blender/build_{stem}.py"
        if not script.is_file():
            raise SystemExit(f"Chưa có {script.relative_to(PROJECT)}")
        r = run(["--python-exit-code", 1, "--python", script])
        print("\n".join(x for x in r.stdout.splitlines() if x.startswith("OK ")))
        if r.returncode:
            raise SystemExit("Dựng mô hình lỗi:\n" + (r.stdout + r.stderr)[-2500:])
    glb = MODELS / f"{stem}.glb"
    if not glb.is_file():
        raise SystemExit(f"Không có {glb.relative_to(PROJECT)}")
    photos = dict(x.split("=", 1) for x in a.anh)
    if miss := [p for p in photos.values() if not Path(p).is_file()]:
        raise SystemExit(f"Không thấy ảnh: {', '.join(miss)}")
    out = PROJECT / "audit/mo_hinh" / stem
    tmp = out / "tam"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    only = [x for x in a.phan.split(",") if x]
    r = run(["--python-exit-code", 1, "--python", Path(__file__).resolve(), "--", glb, tmp, ",".join(only)])
    if r.returncode or not (tmp / "so_do.json").is_file():
        raise SystemExit("Blender lỗi:\n" + (r.stdout + r.stderr)[-2500:])
    info = json.loads((tmp / "so_do.json").read_text(encoding="utf-8"))
    names = {i["ten"] for i in info}
    if bad := (set(only) | set(photos)) - names:
        raise SystemExit(f"Mô hình không có phần: {', '.join(sorted(bad))}")
    for old in out.glob("to_*.jpg"):
        old.unlink()
    try:
        big, small = (ImageFont.truetype("arial.ttf", s) for s in (24, 18))
    except OSError:
        big = small = ImageFont.load_default(20)
    cols, head, rows = len(VIEWS) + bool(photos), 62, 4
    for n in range(0, len(info), rows):
        page = info[n : n + rows]
        im = Image.new("RGB", (cols * CELL, len(page) * (CELL + head)), "#1b1b1b")
        d = ImageDraw.Draw(im)
        for k, i in enumerate(page):
            y = k * (CELL + head)
            d.text((10, y + 5), f"{i['ten']}   rộng {i['rong']} × cao {i['cao']} × sâu {i['sau']} m   {i['tam_giac']:,} tam giác   {len(i['vat_lieu'])} vật liệu", "#ffd54a", big)
            d.text((10, y + 35), "; ".join(notes(i)) or "không có dấu hiệu lạ, vẫn phải nhìn hình", "#dddddd", small)
            cells = [tmp / f"{i['ten']}_{v}.png" for v in VIEWS]
            if photos:
                cells.insert(0, Path(photos[i["ten"]]) if i["ten"] in photos else None)
            for c, src in enumerate(cells):
                if src:
                    with Image.open(src) as s:
                        im.paste(ImageOps.pad(ImageOps.exif_transpose(s).convert("RGB"), (CELL, CELL), color="#1b1b1b"), (c * CELL, y + head))
        im.save(out / f"to_{n // rows + 1:02d}.jpg", quality=90)
    shutil.rmtree(tmp)  # ảnh tạm của chính script này
    total = sum(i["tam_giac"] for i in info)
    print(f"{glb.name}: {len(info)} phần, {total:,} tam giác, {glb.stat().st_size / 1e6:.1f} MB")
    for i in info:
        for m in notes(i):
            print(f"NHẮC  {i['ten']}: {m}")
    print(f"Xem: {out.relative_to(PROJECT).as_posix()}/to_*.jpg")
    return 0


if __name__ == "__main__":
    if "bpy" in sys.modules:
        g, o, names = sys.argv[sys.argv.index("--") + 1 :]
        in_blender(g, o, [x for x in names.split(",") if x])
    else:
        raise SystemExit(main())
