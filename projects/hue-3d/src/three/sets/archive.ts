// A scholar's desk with one old thread-bound book on a rest (EP09: Ô châu cận lục, 1555). The desk is the stage: Mèo Mệ stands
// on it beside the book. The binding is on the right, as in the old books of Vietnam, so the cover turns over to the right.
// Enhanced with Blender-crafted hero props (assets/public/models/scholar_props.glb) and strictly watertight, non-overlapping
// shelves/wainscoting/moon window/book geometry (zero protruding books, zero coplanar z-fighting, NOINK dust motes).
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { NOINK } from "../engine/ink";
import { planksHD } from "../engine/paint";
import { twoTone } from "../engine/shade";
import { Batch, beam, box, boxC, flat, glow, lam, metal, rng, rod } from "../kit";
import { clamp01, smoother, type SetParams, type V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

/** top of the desk; the book leans back by TILT; a page is PW x PH */
export const AR = { DESK: 1, TILT: 0.46, PW: 1.62, PH: 2.24, Z: -0.1 } as const;
const c = Math.cos(AR.TILT), s = Math.sin(AR.TILT), Y0 = AR.DESK + 0.3;
/** point of the open book: x to the right of the binding, y up the page, z out of the page */
export const bookPt = (x: number, y: number, z = 0.2): V3 => [x, Y0 + y * c + z * s, AR.Z - y * s + z * c];
/** corners of a page as OnBoard wants them (top-left, top-right, bottom-right, bottom-left); side -1 = left page, 1 = right */
export const pageFace = (side: -1 | 1, z = side < 0 ? 0.235 : 0.14): readonly V3[] => {
  const a = side < 0 ? -AR.PW + 0.06 : 0.04, b = side < 0 ? -0.04 : AR.PW - 0.06, lo = 0.08, hi = AR.PH - 0.08;
  return [bookPt(a, hi, z), bookPt(b, hi, z), bookPt(b, lo, z), bookPt(a, lo, z)];
};

const PROPS_GLB = "models/scholar_props.glb";
const BOOK_DESK_GLB = "models/old_book_desk.glb";
let archiveModelsPromise: Promise<[GLTF, GLTF]> | null = null;
let loadedProps: GLTF | null = null;
let loadedBookDesk: GLTF | null = null;

/** Preload Blender-crafted scholar desk props & antique book/rest once before mounting the archive set. */
export const loadArchiveModels = (): Promise<[GLTF, GLTF]> => {
  if (!archiveModelsPromise) {
    const loader = new GLTFLoader();
    archiveModelsPromise = Promise.all([
      loader.loadAsync(staticFile(PROPS_GLB)),
      loader.loadAsync(staticFile(BOOK_DESK_GLB)),
    ]).then(([p, b]) => {
      loadedProps = p;
      loadedBookDesk = b;
      return [p, b] as [GLTF, GLTF];
    });
  }
  return archiveModelsPromise;
};
export const loadScholarProps = loadArchiveModels;

const convertArchiveMesh = (root: THREE.Object3D) => {
  root.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    const next = orig.map((mat) => {
      const std = mat as THREE.MeshStandardMaterial;
      const name = std.name || "";
      if (name === "SP_Flame" || name === "SP_LampShade") {
        const col = std.color ? std.color.clone() : new THREE.Color("#ffd26a");
        return new THREE.MeshBasicMaterial({ color: col.multiplyScalar(name === "SP_Flame" ? 1.85 : 1.06) });
      }
      if (name === "SP_Bronze") {
        return new THREE.MeshLambertMaterial({ color: new THREE.Color("#b8863f"), emissive: new THREE.Color("#6b4416"), emissiveIntensity: 0.65 });
      }
      if (name === "SP_Mahogany") {
        return twoTone(new THREE.MeshLambertMaterial({ color: new THREE.Color("#7b4b32") }), 1.08);
      }
      if (name === "SP_Slate") {
        return twoTone(new THREE.MeshLambertMaterial({ color: new THREE.Color("#4f5963") }), 1.08);
      }
      if (name.includes("Brass") || name.includes("Gold")) {
        return twoTone(new THREE.MeshPhongMaterial({ color: std.color ? std.color.clone() : new THREE.Color("#dfb03f"), specular: "#e8d29a", shininess: 48 }), 0.65);
      }
      return twoTone(new THREE.MeshLambertMaterial({ color: std.color ? std.color.clone() : new THREE.Color("#d0b080") }), 1.06);
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    m.castShadow = !next.some((mm) => mm instanceof THREE.MeshBasicMaterial);
    m.receiveShadow = true;
  });
};

export type ArchiveParams = { /** 0 = closed, 1 = the cover lies open on the right */ readonly open?: number; /** 0..1 one leaf follows it over */ readonly leaf?: number };

export const ARCHIVE: SetDef = {
  id: "archive",
  preload: loadArchiveModels,
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), b = new Batch(), l = new Batch(), r = rng(1555), D = AR.DESK;
    const desk = lam("arDesk", () => ({ map: planksHD(), color: "#b36c42" })), dark = flat("#4e2c1e"), mid = flat("#73422a"), wall = flat("#edd7ae"), trim = flat("#5c3523"), paper = flat("#f5e3ba"), paper2 = flat("#e0c488"), brass = metal("#dfb03f", "arBrass");

    // 1. Desk (solid, non-coplanar aprons) & closed plaster back wall pushed back to z = -11.35..-11.05
    b.add(box(-12.5, D - 0.36, -5.2, 12.5, D, 5.4, 4), desk);
    b.add(box(-12.5, D - 0.46, 4.95, 12.5, D - 0.36, 5.46), dark);
    b.add(box(-12.5, D - 1.05, 4.55, 12.5, D - 0.46, 4.94), mid);
    b.add(box(-24, -6, -11.45, 24, 17, -11.08), wall);
    b.add(box(-24, -6, -11.07, 24, 0.48, -10.92), trim);
    b.add(box(-24, 0.49, -11.07, 24, 0.72, -10.90), dark);
    b.add(box(-24, 12.3, -11.07, 24, 12.75, -10.82), dark);
    // wainscoting slats strictly between plaster wall (-11.08) and cabinet backs (-10.88), skipping moon window zone
    for (let x = -12; x <= 12; x += 2.4) {
      if (Math.abs(x - 5.9) < 3.0) continue;
      b.add(boxC(x, 6.45, -10.99, 0.14, 11.4, 0.12), trim);
    }

    // 2. Two strictly closed, watertight bookshelves — softened palette reduces visual clutter behind foreground titles
    const cols = ["#8f4a40", "#45687e", "#5c7956", "#ab8549", "#725672", "#9d6448"];
    const labelMat = flat("#e0cfb0"), bandMat = flat("#c7a25a");
    const CAB_W = 5.64, INNER_HALF = CAB_W / 2 - 0.24; // 2.58m inside clear width
    for (const cx of [-7.6, -1.2]) {
      // solid recessed backboard (z: -10.88 .. -10.68)
      b.add(box(cx - CAB_W / 2, -6.0, -10.88, cx + CAB_W / 2, 12.25, -10.68), dark);
      // solid left & right side walls (front z = -8.90, proud of shelves & books)
      b.add(box(cx - CAB_W / 2, -6.0, -10.88, cx - INNER_HALF, 12.25, -8.90), mid);
      b.add(box(cx + INNER_HALF, -6.0, -10.88, cx + CAB_W / 2, 12.25, -8.90), mid);
      // solid crown molding & closed bottom plinth skirt (zero open bottom gap!)
      b.add(box(cx - CAB_W / 2 - 0.18, 12.26, -10.90, cx + CAB_W / 2 + 0.18, 12.64, -8.76), dark);
      b.add(box(cx - CAB_W / 2 - 0.08, -6.0, -10.88, cx + CAB_W / 2 + 0.08, 1.08, -8.84), dark);

      // 5 recessed shelf planks (front z = -9.04, strictly behind side walls at -8.90)
      for (let k = 0; k < 5; k++) {
        const yBot = 1.12 + k * 2.22;
        const yTop = yBot + 0.20;
        b.add(box(cx - INNER_HALF + 0.01, yBot, -10.66, cx + INNER_HALF - 0.01, yTop, -9.04), mid);
        let u = -INNER_HALF + 0.12;
        const uMax = INNER_HALF - 0.12;
        for (let i = 0; u < uMax - 0.28; i++) {
          if ((i + k) % 5 === 4 && u + 0.72 <= uMax) {
            // tidy trio of rolled scrolls seated strictly inside the shelf
            for (let q = 0; q < 3; q++) {
              const sx = cx + u + 0.18 + (q % 2) * 0.28;
              const sy = yTop + 0.165 + (q > 1 ? 0.27 : 0);
              b.add(rod([sx, sy, -10.50], [sx, sy, -9.24], 0.155, 12), paper2);
              b.add(rod([sx, sy, -9.23], [sx, sy, -9.15], 0.072, 10), flat("#4f8f72"));
            }
            u += 0.78;
          } else {
            const w = Math.min(0.36 + r() * 0.42, uMax - u);
            if (w < 0.24) break;
            const h = 1.12 + r() * 0.64;
            const bx = cx + u + w / 2;
            const by = yTop + h / 2 - 0.004; // flush into shelf plank: zero sub-pixel dark gap flashing
            const cBook = cols[(i * 2 + k) % 6];
            // book spine strictly behind shelf edge (-9.22 < -9.04)
            b.add(boxC(bx, by, -9.84, w, h, 1.24), flat(cBook));
            // muted label & subtle band reduce high-frequency background noise behind titles
            b.add(boxC(bx, yTop + h * 0.70, -9.185, w * 0.56, h * 0.24, 0.042), labelMat);
            b.add(boxC(bx, yTop + h * 0.18, -9.185, w * 0.88, 0.068, 0.042), bandMat);
            u += w + 0.07;
          }
        }
      }
    }

    // 3. Round Moon Window (nguyệt môn) — cleanly staggered z layers so sky, bamboo, mullions & torus never flicker
    b.add(new THREE.TorusGeometry(2.58, 0.28, 12, 48).translate(5.9, 6.2, -10.82), trim);
    b.add(new THREE.TorusGeometry(2.38, 0.07, 8, 48).translate(5.9, 6.2, -10.72), brass);
    l.add(new THREE.CircleGeometry(2.50, 48).translate(5.9, 6.2, -11.04), glow("#d9ecf7", 1.04));
    for (const [bx, lean] of [[4.65, 0.26], [5.2, 0.10], [6.5, -0.20], [7.0, -0.14]] as const) {
      l.add(rod([bx, 3.85, -10.99], [bx + lean, 8.2, -10.99], 0.065, 8), flat("#5c8c46"));
      for (const fy of [4.85, 5.75, 6.65, 7.45]) {
        const fx = bx + lean * ((fy - 3.85) / 4.35) + (lean > 0 ? 0.24 : -0.24);
        l.add(new THREE.ConeGeometry(0.15, 0.70, 4).scale(1, 1, 0.22).rotateZ(lean > 0 ? -0.95 : 0.95).translate(fx, fy, -10.97), flat("#6fa354"));
      }
    }
    for (const q of [-1.25, 0, 1.25]) {
      const h = Math.sqrt(Math.max(0.1, 2.46 ** 2 - q * q));
      b.add(boxC(5.9 + q, 6.2, -10.88, 0.11, 2 * h, 0.11), trim);
      b.add(boxC(5.9, 6.2 + q, -10.88, 2 * h, 0.11, 0.11), trim);
    }

    // 4. Ornate mahogany book rest (Blender GLB hero with procedural fallback)
    const restSrc = loadedBookDesk?.scene.getObjectByName("DeskRest");
    if (restSrc) {
      const rest = restSrc.clone(true);
      rest.position.set(0, D, -0.13); // clear of the open cover: its two rails came through the right page
      convertArchiveMesh(rest);
      G.add(rest);
    } else {
      b.add(beam([-1.66, D + 0.075, 0.80], [1.66, D + 0.075, 0.80], 0.15, 0.15), dark);
      for (const x of [-0.98, 0.98]) {
        b.add(beam([x, D + 0.05, AR.Z + 0.12], [x, D + 0.28 + 1.98 * c, AR.Z - 1.98 * s - 0.12], 0.17, 0.09), mid);
        b.add(beam([x, D + 0.05, -1.78], [x, D + 0.24 + 1.72 * c, AR.Z - 1.72 * s - 0.22], 0.13, 0.08), dark);
        b.add(boxC(x, D + 0.30, 0.78, 0.15, 0.36, 0.12), mid);
        b.add(new THREE.SphereGeometry(0.075, 12, 8).translate(x, D + 0.45, 0.84), brass);
      }
      b.add(boxC(0, D + 0.16, 0.32, 3.24, 0.16, 0.82), dark);
      b.add(boxC(0, D + 0.275, 0.78, 3.16, 0.11, 0.14), brass);
    }
    b.build(G); l.build(G, { cast: false, receive: false });

    // 5. Attach Blender-crafted scholar desk props (scholar_props.glb) cleanly onto desk surface Y = AR.DESK
    if (loadedProps) {
      const kit = loadedProps.scene.clone(true);
      kit.position.set(0, D + 0.002, 0);
      convertArchiveMesh(kit);
      G.add(kit);
    }

    // 6. The book itself, in the frame of bookPt() — Blender GLB hero with exact pageFace() parity
    const B = new THREE.Group(); B.position.set(0, Y0, AR.Z); B.rotation.x = -AR.TILT; G.add(B);
    const lid = new THREE.Group(), leaf = new THREE.Group();
    const bkBack = loadedBookDesk?.scene.getObjectByName("BookBack");
    const bkCover = loadedBookDesk?.scene.getObjectByName("BookCover");
    const bkLeaf = loadedBookDesk?.scene.getObjectByName("BookLeaf");
    if (bkBack && bkCover && bkLeaf) {
      const gBack = bkBack.clone(true); gBack.position.set(0, 0, 0); convertArchiveMesh(gBack); B.add(gBack);
      const gCover = bkCover.clone(true); gCover.position.set(0, 0, 0); convertArchiveMesh(gCover); lid.add(gCover);
      const gLeaf = bkLeaf.clone(true); gLeaf.position.set(0, 0, 0); convertArchiveMesh(gLeaf); leaf.add(gLeaf);
      lid.position.z = 0.242; B.add(lid);
      leaf.position.z = 0.252; B.add(leaf);
    } else {
      const cover = flat("#284159"), back = new Batch(), { PW, PH } = AR;
      back.add(box(-PW - 0.06, -0.05, -0.048, 0.06, PH + 0.05, 0.018), cover);
      back.add(box(-PW, 0.03, 0.02, 0, PH, 0.212), paper2).add(box(-PW + 0.01, 0.035, 0.214, -0.005, PH - 0.01, 0.240), paper);
      for (let k = 0; k < 3; k++) back.add(box(-PW - 0.022, 0.04 + k * 0.006, 0.05 + k * 0.055, -PW - 0.001, PH - 0.02, 0.072 + k * 0.055), flat("#b9985c"));
      back.add(box(-0.08, -0.28, 0.145, -0.02, 0.06, 0.165), flat("#a62c22"));
      back.build(B);
      const lb = new Batch(), fb = new Batch();
      lb.add(box(-PW - 0.06, -0.05, 0.0, 0.06, PH + 0.05, 0.052), cover);
      lb.add(box(-PW + 0.18, PH * 0.42, 0.054, -PW + 0.62, PH - 0.16, 0.068), paper);
      lb.add(box(-PW, 0.03, -0.016, 0, PH, -0.002), paper);
      for (const [cx, cy] of [[-PW - 0.015, -0.005], [-PW - 0.015, PH + 0.005]] as const) {
        lb.add(boxC(cx, cy, 0.032, 0.16, 0.16, 0.074), brass);
      }
      for (let k = 0; k < 5; k++) { const y = 0.18 + (k * (PH - 0.36)) / 4; lb.add(rod([-0.18, y, 0.068], [0.04, y, 0.068], 0.024, 8), flat("#f2e6c8")); }
      lb.add(rod([-0.18, 0.18, 0.068], [-0.18, PH - 0.18, 0.068], 0.024, 8), flat("#f2e6c8"));
      for (let k = 0; k < 5; k++) lb.add(box(-PW + 0.3 + (k % 2) * 0.06, PH * 0.5 + k * 0.19, 0.070, -PW + 0.5 - (k % 2) * 0.05, PH * 0.5 + 0.1 + k * 0.19, 0.076), flat("#4a3a34"));
      lb.build(lid); lid.position.z = 0.242; B.add(lid);
      fb.add(box(-PW + 0.02, 0.05, 0, 0, PH - 0.02, 0.014), paper); fb.build(leaf); leaf.position.z = 0.252; B.add(leaf);
    }

    // 7. Gentle dust motes kept strictly in the right-side moon-window sunbeam (NOINK, zero specks over book/mascot)
    const moteMat = new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, opacity: 0.42, depthWrite: false });
    const dust = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.014 + r() * 0.010, 8, 6), moteMat); m.layers.set(NOINK); m.castShadow = false; m.receiveShadow = false; m.userData.p = [2.4 + r() * 3.2, r() * 3.4, -3.5 - r() * 2.5, r()]; G.add(m); return m; });

    return {
      group: G, fogScale: 3,
      update: (t: number, p: SetParams) => {
        const q = p as ArchiveParams, o = smoother(clamp01(q.open ?? 0)), f = smoother(clamp01(q.leaf ?? 0));
        lid.rotation.y = Math.PI * o; lid.position.z = 0.242 * (1 - o) + 0.05 * o;
        leaf.visible = o > 0.4; leaf.rotation.y = Math.PI * f * 0.985; leaf.position.z = 0.252 - 0.16 * f;
        for (const m of dust) { const [x, y, z, h] = m.userData.p as number[]; m.position.set(x + 0.2 * Math.sin(t * 0.5 + h * 6), AR.DESK + 0.3 + ((y + t * 0.12) % 3.4), z); }
      },
    };
  },
};
