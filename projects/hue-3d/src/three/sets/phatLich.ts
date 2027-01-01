// EP14 (lễ phát lịch ở Ngọ Môn): the places. `cong`: the gate seen from the south square (five ways, nine roofs: one yellow, eight
// green) with its upper pavilion; `kham`: the calendar office; `lang`: a village yard; `phong`: a room of today; `sach`: a table
// top with one big calendar. People and actions are in phatLichStory.ts. World: front of the gate = +z, middle way at x = 0.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ctex, stoneHD } from "../engine/paint";
import { twoTone } from "../engine/shade";
import { Batch, box, boxC, flat, glow, lam, rod } from "../kit";
import { grove, tree } from "../props";
import type { SetParams } from "../spec";
import { boardTex, C, CLOTH, clothTable, officeTex, panelTex, parapetTex, roof, TAU, TILE_G, TILE_Y, bookGeo } from "./phatLichKit";
import { buildPhatLichStory, type PhatLichParams } from "./phatLichStory";
import { THAI_HOA } from "./thaiHoa";
import type { SetCtx, SetDef, SetInstance } from "./types";

const BAN_SOC_GLB = "models/ban_soc_props.glb";
let banSocPromise: Promise<GLTF> | null = null;
let loadedBanSoc: GLTF | null = null;

export const loadBanSocPropsModel = (): Promise<GLTF> => {
  if (!banSocPromise) {
    banSocPromise = new GLTFLoader().loadAsync(staticFile(BAN_SOC_GLB)).then((g) => {
      loadedBanSoc = g;
      return g;
    });
  }
  return banSocPromise;
};

const BS_MAT_CACHE = new Map<string, THREE.Material>();
const BS_COLORS: Readonly<Record<string, { color: string; phong?: boolean; spec?: string }>> = {
  BS_Gold: { color: "#f2bd35", phong: true, spec: "#ffe494" },
  BS_GoldBright: { color: "#ffd44f", phong: true, spec: "#fff2bd" },
  BS_GoldDark: { color: "#b87e1c", phong: true, spec: "#f2bd35" },
  BS_SilkYellow: { color: "#f5c93f" },
  BS_Crimson: { color: "#c5342b" },
  BS_CrimsonDark: { color: "#7a231f" },
  BS_WoodDark: { color: "#6b3a22" },
  BS_WoodCarve: { color: "#a3562e" },
  BS_Bronze: { color: "#b98f3c", phong: true, spec: "#e6cf8b" },
  BS_Silver: { color: "#dce4f0", phong: true, spec: "#ffffff" },
  BS_SilverBright: { color: "#f2f6fc", phong: true, spec: "#ffffff" },
  BS_DrumSkin: { color: "#fbeecb" },
  BS_Paper: { color: "#fff6e0" },
  BS_Porcelain: { color: "#e8f4ee", phong: true, spec: "#ffffff" },
  BS_Bamboo: { color: "#dfb458" },
  BS_Ink: { color: "#241c22" },
  BS_PhoneBody: { color: "#282c38", phong: true, spec: "#808ca6" },
  BS_Skin: { color: "#f7cfa9" },
  BS_Nail: { color: "#fde8dc", phong: true, spec: "#ffffff" },
  BS_TealAccent: { color: "#2d8a82" },
};

const convertBanSocProp = (obj: THREE.Object3D) => {
  obj.traverse((child) => {
    const m = child as THREE.Mesh;
    if (!m.isMesh) return;
    const orig = Array.isArray(m.material) ? m.material : [m.material];
    const next = orig.map((raw) => {
      const std = raw as THREE.MeshStandardMaterial;
      const key = std.name || "BS_Gold";
      let cached = BS_MAT_CACHE.get(key);
      if (!cached) {
        const spec = BS_COLORS[key];
        const col = spec ? new THREE.Color(spec.color) : std.color ? std.color.clone() : new THREE.Color("#f2bd35");
        cached = spec?.phong
          ? twoTone(new THREE.MeshPhongMaterial({ color: col, specular: spec.spec ?? "#e8d6a0", shininess: 48 }), 0.35)
          : twoTone(new THREE.MeshLambertMaterial({ color: col }), 0.9);
        BS_MAT_CACHE.set(key, cached);
      }
      return cached;
    });
    m.material = Array.isArray(m.material) ? next : next[0];
    m.castShadow = true;
    m.receiveShadow = true;
  });
};

export const cloneBanSocProp = (name: string): THREE.Object3D | null => {
  if (!loadedBanSoc) return null;
  const src = loadedBanSoc.scene.getObjectByName(name);
  if (!src) return null;
  const copy = src.clone(true);
  copy.position.set(0, 0, 0);
  copy.rotation.set(0, 0, 0);
  copy.scale.set(1, 1, 1);
  convertBanSocProp(copy);
  return copy;
};

/** measures other files stand things on */
export const NM = { DECK: 5.6, SIDE: 4.7, ARM_X: 9.5, ARM_Z: 10, ARCH_Z: 5.2 } as const;

const wall = () => lam("pl:wall", () => ({ map: stoneHD("plWall", ["#c9b795", "#bda985", "#d3c3a3", "#b39f7c"], "#8f7d61") }), 0.9);
const pave = () => lam("pl:pave", () => ({ map: stoneHD("plPave", ["#dccfb4", "#d3c5a8", "#e4d9c1", "#cbbb9c"], "#b3a283") }), 0.9);
const panel = () => lam("pl:panel", () => ({ map: panelTex() }), 0.9);
const parapet = () => lam("pl:parapet", () => ({ map: parapetTex() }), 0.9);

const gate = (G: THREE.Group) => {
  const b = new Batch(), W = wall(), { DECK: Y, ARM_X: AX, ARM_Z: AZ, ARCH_Z: ZC } = NM, dim = flat("#6e5a48"), inside = flat("#a08a6c");
  // middle block with three straight doors (rectangular, stone lintels)
  const doors = [[0, 1.65, 4.15], [-NM.SIDE, 1.2, 3.5], [NM.SIDE, 1.2, 3.5]] as const;
  for (const [x0, x1] of [[-AX, -5.9], [-3.5, -1.65], [1.65, 3.5], [5.9, AX]] as const) b.add(box(x0, 0, -6, x1, Y, 0, 4), W);
  for (const [x, hw, h] of doors) {
    b.add(box(x - hw, h, -6, x + hw, Y, 0, 4), W).add(boxC(x, h + 0.19, 0.06, hw * 2 + 0.8, 0.38, 0.22), flat("#e2d5b8")).add(boxC(x, h - 0.03, -3, hw * 2, 0.06, 5.9), dim);
    for (const s of [-1, 1]) {
      b.add(boxC(x + s * (hw + 0.16), h / 2, 0.05, 0.32, h, 0.2), flat("#e2d5b8")).add(boxC(x + s * (hw - 0.03), h / 2, -3, 0.06, h, 5.9), inside);
      const col = flat(x === 0 ? "#d23a2e" : "#a8362a"); // leaf folded against the wall, studs in gold
      b.add(boxC(x + s * (hw - 0.14), h / 2 - 0.05, -1.35, 0.12, h - 0.15, 2.2), col);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) b.add(new THREE.SphereGeometry(0.075, 8, 6).translate(x + s * (hw - 0.22), 0.6 + (j * (h - 1.1)) / 4, -0.55 - i * 0.52), flat(C.gold));
    }
  }
  b.add(boxC(0, 4.88, 0.14, 2.35, 1.0, 0.16), flat(C.gold)).add(new THREE.PlaneGeometry(2.2, 0.92).translate(0, 4.88, 0.226), lam("pl:board", () => ({ map: boardTex() }), 0.8));
  // two arms toward the south; each holds one winding way behind an arch
  for (const s of [-1, 1]) {
    const X = (a: number, c: number): [number, number] => (s > 0 ? [a, c] : [-c, -a]), put = (a: number, y0: number, z0: number, c: number, y1: number, z1: number, m: THREE.Material, tile = 4) => { const [p, q] = X(a, c); b.add(box(p, y0, z0, q, y1, z1, tile), m); };
    put(AX, 0, -6, 16, Y, ZC - 1.55, W); put(AX, 0, ZC + 1.55, 16, Y, AZ, W); put(14.4, 0, ZC - 1.55, 16, Y, ZC + 1.55, dim, 0); put(AX + 0.5, 4.5, ZC - 1.55, 14.4, Y, ZC + 1.55, W);
    const sh = new THREE.Shape(); sh.moveTo(-1.55, 0); sh.lineTo(-1.55, Y); sh.lineTo(1.55, Y); sh.lineTo(1.55, 0); sh.lineTo(1.4, 0); sh.lineTo(1.4, 2.7); sh.absarc(0, 2.7, 1.4, 0, Math.PI, false); sh.lineTo(-1.4, 0); sh.closePath();
    const arch = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 18 }), uv = arch.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 4);
    b.add(arch.rotateY(Math.PI / 2).translate(s > 0 ? AX : -AX - 0.5, 0, ZC), W);
    b.add(new THREE.TorusGeometry(1.5, 0.13, 8, 24, Math.PI).rotateY(Math.PI / 2).translate(s * (AX - 0.03), 2.7, ZC), flat("#e2d5b8"));
    for (const z of [-1.5, 1.5]) b.add(boxC(s * (AX - 0.03), 1.35, ZC + z, 0.24, 2.7, 0.26), flat("#e2d5b8"));
    put(12.4, 0, AZ, 13.1, 0.01, AZ + 0.01, W);
    b.add(boxC(s * 12.75, 2.9, AZ + 0.04, 3.6, 3.0, 0.1), flat("#bfae8d")).add(boxC(s * 12.75, 2.9, AZ + 0.09, 3.1, 2.5, 0.08), flat("#d9ccb0"));
  }
  // cornice and parapet round the deck
  const rail = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0), along = Math.abs(x1 - x0) > 0.1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = along ? L : 0.3, d = along ? 0.3 : L;
    b.add(boxC(cx, Y + 0.06, cz, w + 0.3, 0.24, d + 0.3), flat("#e2d5b8")).add(boxC(cx, Y + 0.55, cz, w, 0.78, d, 1.6), parapet()).add(boxC(cx, Y + 1.0, cz, w + 0.12, 0.14, d + 0.12), flat("#efe4ca"));
    for (let i = 0, n = L > 10 ? 7 : Math.max(1, Math.round(L / 3.2)); i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; b.add(boxC(x, Y + 0.62, z, 0.42, 1.06, 0.42), flat("#efe4ca")).add(new THREE.SphereGeometry(0.17, 8, 6).translate(x, Y + 1.26, z), flat("#d9c9a6")); }
  };
  rail(-AX, -0.05, AX, -0.05);
  for (const s of [-1, 1]) { rail(s * AX, 0, s * AX, AZ - 0.15); rail(s * AX, AZ - 0.15, s * 16, AZ - 0.15); rail(s * 15.9, -6, s * 15.9, AZ - 0.15); }
  // nine roofs: the middle one yellow and tall, four green ones on each side
  const red = flat("#c23a2f"), base = flat("#e6d9bd");
  const lau = (x: number, z: number, w: number, d: number, tall: boolean, tile: THREE.Material, up2 = 0) => {
    const nx = tall ? 4 : Math.max(2, Math.round(w / 2)), nz = Math.max(2, Math.round(d / 2)), H = tall ? 3.3 : 2.5;
    b.add(boxC(x, Y + 0.12, z, w + 0.7, 0.24, d + 0.7), base);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if (i === 0 || i === nx || j === 0 || j === nz) { const px = x - w / 2 + (w * i) / nx, pz = z - d / 2 + (d * j) / nz; if (tall && j === nz && (i === nx / 2)) continue; b.add(rod([px, Y + 0.2, pz], [px, Y + H, pz], tall ? 0.17 : 0.13, 10), red).add(new THREE.CylinderGeometry(0.26, 0.3, 0.16, 10).translate(px, Y + 0.3, pz), flat("#efe4ca")); }
    for (const q of [-1, 1]) b.add(boxC(x, Y + H - 0.12, z + (q * d) / 2, w, 0.3, 0.14), flat("#a8322a")).add(boxC(x, Y + H - 0.36, z + (q * d) / 2, w, 0.12, 0.1), flat(C.gold)).add(boxC(x + (q * w) / 2, Y + H - 0.12, z, 0.14, 0.3, d), flat("#a8322a"));
    if (!tall) b.add(boxC(x, Y + 1.35, z, w - 1.3, 2.3, d - 1.3, 2), panel());
    if (up2) {
      roof(b, { x, z, w: w + 2.3, d: d + 2.3, y: Y + H, h: 1.15, w1: w * 0.72 + 0.5, d1: d * 0.62 + 0.5, up: 0.5, tile, ridge: false });
      b.add(boxC(x, Y + H + 1.0 + up2 / 2, z, w * 0.72, up2, d * 0.62, 2), panel()).add(boxC(x, Y + H + 1.2, z, w * 0.72 + 0.3, 0.14, d * 0.62 + 0.3), flat(C.gold));
      for (let i = 0; i <= nx; i++) for (const q of [-1, 1]) b.add(rod([x - w * 0.36 + (w * 0.72 * i) / nx, Y + H + 1, z + q * d * 0.33], [x - w * 0.36 + (w * 0.72 * i) / nx, Y + H + 1 + up2, z + q * d * 0.33], 0.1, 8), red);
      roof(b, { x, z, w: w * 0.72 + 2.2, d: d * 0.62 + 2.2, y: Y + H + 1 + up2, h: tall ? 2.1 : 1.45, up: 0.6, tile });
    } else roof(b, { x, z, w: w + 1.7, d: d + 1.7, y: Y + H, h: 1.5, up: 0.5, tile });
  };
  lau(0, -3.1, 9.2, 4.4, true, TILE_Y(), 1.7);
  for (const s of [-1, 1]) { lau(s * 7.75, -3.4, 2.4, 3.4, false, TILE_G()); lau(s * 12.7, -3.2, 4.2, 4.2, false, TILE_G(), 1.1); lau(s * 12.7, 2.2, 3.2, 2.8, false, TILE_G()); lau(s * 12.7, 7.2, 3.8, 3.8, false, TILE_G(), 1.1); }
  b.build(G);
  // back wall of the middle pavilion: hidden when the lens stands behind the king
  const back = new THREE.Group(), k = new Batch();
  k.add(boxC(0, Y + 1.7, -4.7, 8.6, 3.1, 0.14, 2), panel()); k.build(back); G.add(back);
  // ground, Hồ Kim Thủy twin square ponds + Cầu Trung Đạo + outer side bridges, lawns, rear Thái Hòa Citadel!
  const g = new Batch(), grass = flat("#7fb25a"), water = lam("pl:water", () => ({ color: "#3d7a6c" }), 0.75), coping = flat("#d9ccb0");
  g.add(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2).translate(0, -0.06, 0), grass);
  // Courtyard pavement split cleanly around twin sunken Citadel lakes (`|x| in [2.6..14.6], z in [25.5..42.5]`)
  g.add(box(-22, -0.05, -40, 22, 0, 25.5, 4), pave())
    .add(box(-22, -0.05, 42.5, 22, 0, 68, 4), pave())
    .add(box(-2.6, -0.05, 25.5, 2.6, 0, 42.5, 4), pave())
    .add(box(-22, -0.05, 25.5, -14.6, 0, 42.5, 4), pave())
    .add(box(14.6, -0.05, 25.5, 22, 0, 42.5, 4), pave())
    .add(box(-1.55, 0, 0.3, 1.55, 0.02, 66, 0), flat("#e9c98f"));
  // Twin jade-emerald square Hồ Kim Thủy ponds with stone retaining walls & low carved balustrades + 3 bridges!
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 2.6 : -14.6, x1 = s > 0 ? 14.6 : -2.6, cx = (x0 + x1) / 2;
    g.add(box(x0, -0.055, 25.5, x1, -0.015, 42.5, 0), water)
      .add(boxC(cx, -0.04, 25.5, 12.2, 0.25, 0.35), dim)
      .add(boxC(cx, -0.04, 42.5, 12.2, 0.25, 0.35), dim)
      .add(boxC(x0, -0.04, 34.0, 0.35, 0.25, 17.2), dim)
      .add(boxC(x1, -0.04, 34.0, 0.35, 0.25, 17.2), dim);
    for (const bx of [s * 2.45, s * 14.75]) {
      g.add(boxC(bx, 0.32, 34.0, 0.24, 0.64, 17.4), coping);
      for (let z = 25.5; z <= 42.5; z += 4.25) g.add(boxC(bx, 0.44, z, 0.34, 0.88, 0.34), coping);
    }
    for (const bz of [25.35, 42.65]) {
      g.add(boxC(cx, 0.32, bz, 12.4, 0.64, 0.24), coping);
      for (let x = 2.6; x <= 14.6; x += 4.0) g.add(boxC(s * x, 0.44, bz, 0.34, 0.88, 0.34), coping);
    }
    g.add(box(s * 1.55 - 0.1, 0, 0.3, s * 1.55 + 0.1, 0.05, 66, 0), flat("#b5543a"));
    grove(g, [s * 25, 0, -24], [s * 28, 0, 56], 14, { wide: 8, s: 1.15, seed: 4 + s, kinds: ["round", "phuong", "tall"] });
  }
  // Citadel rear backdrop behind Ngọ Môn (gilded Điện Thái Hòa silhouette + flanking courtyard walls + lush pine trees)
  g.add(boxC(0, 2.2, -34, 60, 4.4, 1.2, 4), W)
    .add(boxC(0, 1.8, -22, 16, 3.6, 5.2, 3), flat("#a8322a"))
    .add(boxC(0, 0.02, -11, 28, 0.06, 9.5, 0), water);
  roof(g, { x: 0, z: -22, w: 18.5, d: 7.4, y: 3.6, h: 3.1, up: 0.6, tile: TILE_Y() });
  for (const s of [-1, 1]) {
    g.add(boxC(s * 14, 1.5, -21, 9, 3.0, 4.0, 2), panel());
    roof(g, { x: s * 14, z: -21, w: 11, d: 5.5, y: 3.0, h: 2.1, up: 0.45, tile: TILE_G() });
  }
  for (const x of [-24, -18, -9, 9, 18, 24]) tree(g, x, 0, -29, { kind: "round", s: 1.25 });
  g.build(G, { cast: true });
  const lanes: THREE.Mesh[] = [];
  const L = (geo: THREE.BufferGeometry, col: string) => { const m = new THREE.Mesh(geo, glow(col, 1.15)); m.visible = false; G.add(m); lanes.push(m); };
  L(boxC(-(AX - 1.5), 0.05, ZC, 5.4, 0.05, 2.0), "#59d08a"); L(boxC(-NM.SIDE, 0.05, 1.6, 1.8, 0.05, 6.4), "#5aa9f2"); L(boxC(0, 0.05, 2.2, 2.6, 0.05, 7.6), "#ffd23f"); L(boxC(NM.SIDE, 0.05, 1.6, 1.8, 0.05, 6.4), "#f5714f"); L(boxC(AX - 1.5, 0.05, ZC, 5.4, 0.05, 2.0), "#59d08a");
  return { back, lanes };
};

const starTex = () => ctex("plStars", 1024, 1024, (g, r) => {
  g.fillStyle = "#1c2f5c"; g.beginPath(); g.arc(512, 512, 508, 0, 7); g.fill();
  g.strokeStyle = "#e9b949"; for (const q of [480, 360, 240, 110]) { g.lineWidth = q === 480 ? 20 : 6; g.beginPath(); g.arc(512, 512, q, 0, 7); g.stroke(); }
  g.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.beginPath(); g.moveTo(512 + Math.cos(a) * 110, 512 + Math.sin(a) * 110); g.lineTo(512 + Math.cos(a) * 480, 512 + Math.sin(a) * 480); g.stroke(); }
  g.fillStyle = "#fff3cf"; g.strokeStyle = "#fff3cf"; g.lineWidth = 5;
  for (let c = 0; c < 13; c++) { let a = r() * TAU, d = 150 + r() * 280; g.beginPath(); for (let i = 0; i < 4; i++) { const x = 512 + Math.cos(a) * d, y = 512 + Math.sin(a) * d; if (i) g.lineTo(x, y); else g.moveTo(x, y); a += (r() - 0.2) * 0.3; d = Math.min(450, Math.max(130, d + (r() - 0.5) * 110)); g.save(); g.fillRect(x - 9, y - 9, 18, 18); g.restore(); } g.stroke(); }
  g.fillStyle = "#f5c93f"; g.beginPath(); g.arc(512, 512, 62, 0, 7); g.fill();
});

const office = (G: THREE.Group) => {
  const b = new Batch(), wood = flat("#a8683c"), dark = flat("#7a4327");
  b.add(box(-9, -0.1, -5, 9, 0, 9), flat("#b9784a"));
  for (let i = -8; i <= 8; i++) b.add(boxC(i, 0.005, 2, 0.035, 0.01, 14), flat("#8f5732"));
  b.add(box(-14, 0, -5.2, 14, 13, -5), flat("#f0dcb4")).add(boxC(0, 0.5, -4.95, 18, 1.0, 0.12), dark).add(boxC(0, 5.2, -4.9, 18, 0.35, 0.3), dark);
  for (const x of [-6.4, -2.7, 2.7, 6.4]) b.add(rod([x, 0, -4.4], [x, 6.2, -4.4], 0.2, 12), flat("#a8322a")).add(new THREE.CylinderGeometry(0.3, 0.34, 0.24, 12).translate(x, 0.12, -4.4), flat("#efe4ca"));
  const chart = new THREE.CircleGeometry(1.75, 48).translate(0, 3.2, -4.86); b.add(chart, lam("pl:stars", () => ({ map: starTex(), transparent: true }), 0.9)).add(new THREE.TorusGeometry(1.75, 0.09, 8, 48).translate(0, 3.2, -4.86), flat(C.gold));
  b.add(boxC(0, 5.45, -4.84, 3.1, 1.05, 0.14), flat(C.gold)).add(new THREE.PlaneGeometry(2.9, 0.96).translate(0, 5.45, -4.76), lam("pl:office", () => ({ map: officeTex() }), 0.8));
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { // shelves with stacks of calendars
    b.add(boxC(s * 4.55, 0.9 + j * 1.0, -4.5, 3.0, 0.08, 0.75), wood);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 2 + ((i * 3 + j) % 3); k++) bookGeo(b, new THREE.Matrix4().makeTranslation(s * 4.55 - 1.2 + i * 0.6, 0.95 + j + k * 0.105, -4.5));
  }
  b.build(G);
  const arm = new THREE.Group(), a = new Batch(), br = flat("#d9a93c"); // armillary sphere
  a.add(new THREE.TorusGeometry(0.62, 0.035, 8, 40), br).add(new THREE.TorusGeometry(0.58, 0.03, 8, 40).rotateY(Math.PI / 2), br).add(new THREE.TorusGeometry(0.6, 0.045, 8, 40).rotateX(Math.PI / 2 - 0.41), flat("#c5342b")).add(new THREE.SphereGeometry(0.13, 14, 10), flat("#3f8fc8")); a.build(arm); arm.position.set(3.1, 1.85, -2.3); G.add(arm);
  const st = new Batch(); st.add(rod([3.1, 0.8, -2.3], [3.1, 1.24, -2.3], 0.06, 8), br).add(boxC(3.1, 0.78, -2.3, 1.0, 0.08, 0.8), dark); for (const x of [-0.42, 0.42]) for (const z of [-0.32, 0.32]) st.add(rod([3.1 + x, 0, -2.3 + z], [3.1 + x, 0.76, -2.3 + z], 0.045, 6), dark); st.build(G);
  return { arm };
};

const village = (G: THREE.Group) => {
  const b = new Batch(), straw = flat("#d9b25c"), straw2 = flat("#c29a48"), mud = flat("#d9b98c"), bam = flat("#b98f4e");
  b.add(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), flat("#86b552")).add(new THREE.CircleGeometry(8.5, 40).rotateX(-Math.PI / 2).scale(1.3, 1, 1).translate(0, 0.02, 1.5), flat("#e2c48f"));
  b.add(boxC(0.8, 1.25, -5.4, 7.4, 2.5, 3.4), mud).add(boxC(0.8, 1.05, -3.68, 1.3, 2.1, 0.06), flat("#6b4630"));
  for (const x of [-1.8, 3.3]) b.add(boxC(x, 1.4, -3.68, 1.1, 0.9, 0.06), flat("#8a5a34"));
  for (const x of [-3.2, -1.1, 0.0, 1.6, 2.7, 4.8]) b.add(rod([x, 0, -3.1], [x, 2.6, -3.1], 0.08, 8), bam);
  for (let i = 0; i < 7; i++) { const u = i / 6; for (const s of [-1, 1]) b.add(boxC(0, 0, 0, 9.4 - u * 0.5, 0.26, 0.66).rotateX(s * 0.66).translate(0.8, 2.55 + u * 2.1, -5.4 + s * (2.75 - u * 2.7)), i % 2 ? straw : straw2); }
  b.add(boxC(0.8, 4.82, -5.4, 8.8, 0.3, 0.5), straw2);
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.01, 2.6, 2.1, 3, 1).rotateY(Math.PI / 2).scale(0.05, 1, 1).translate(0.8 + s * 3.7, 3.45, -5.4), mud);
  for (let i = 0; i < 17; i++) { const x = -10.4 + i * 1.3; if (Math.abs(x) < 9) b.add(rod([x, 0, -8.2], [x, 1.2, -8.2], 0.06, 6), bam); } b.add(rod([-10, 0.9, -8.2], [10, 0.9, -8.2], 0.045, 6), bam).add(rod([-10, 0.45, -8.2], [10, 0.45, -8.2], 0.045, 6), bam);
  b.add(new THREE.ConeGeometry(1.35, 2.6, 18).translate(-6.0, 1.3, -3.6), straw).add(rod([-6, 2.4, -3.6], [-6, 3.2, -3.6], 0.06, 6), bam);
  b.build(G);
  const t = new Batch(); for (const [x, z, k] of [[-5.4, -7, "areca"], [-3.9, -8.6, "areca"], [6.6, -6.8, "areca"], [8.6, -4.2, "bamboo"], [-9.6, -6.0, "bamboo"], [12, -14, "round"], [-13, -15, "round"], [2, -16, "tall"]] as const) tree(t, x, 0, z, { kind: k, s: k === "areca" ? 0.8 : 0.9 }); t.build(G);
};

const room = (G: THREE.Group) => {
  const b = new Batch();
  b.add(box(-6, -0.1, -2.6, 6, 0, 6), flat("#c99a68")).add(box(-6, 0, -2.8, 6, 7, -2.6), flat("#8fc7c0")).add(boxC(0, 0.12, -2.55, 12, 0.24, 0.1), flat("#fff6e6"));
  b.add(boxC(0.3, 1.0, -1.1, 4.6, 0.12, 1.7), flat("#e2b07a")); for (const x of [-1.8, 2.4]) b.add(boxC(x, 0.5, -1.1, 0.14, 1.0, 1.4), flat("#a8683c"));
  b.add(boxC(-1.55, 3.25, -2.52, 1.5, 1.9, 0.1), flat("#fff6e6")).add(boxC(-1.55, 3.25, -2.48, 1.3, 1.7, 0.08), glow("#bfe6ff", 1.1)).add(boxC(-1.55, 3.25, -2.42, 0.07, 1.7, 0.06), flat("#fff6e6")).add(boxC(-1.55, 3.25, -2.42, 1.3, 0.07, 0.06), flat("#fff6e6"));
  b.add(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 16).translate(2.15, 1.24, -1.45), flat("#f4efe2"));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.add(new THREE.SphereGeometry(1, 10, 8).scale(0.09, 0.36, 0.045).translate(0, 0.32, 0).rotateZ(0.62).rotateY(a).translate(2.15, 1.38, -1.45), flat(i % 2 ? "#3f9a57" : "#57b06a")); }
  b.add(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 16).translate(-1.45, 1.19, -0.75), flat("#e2453c")).add(new THREE.TorusGeometry(0.09, 0.025, 6, 14).translate(-1.6, 1.2, -0.75), flat("#e2453c"));
  b.build(G);
};

const table = (G: THREE.Group) => {
  const b = new Batch();
  b.add(boxC(0, -0.12, 0, 26, 0.2, 13, 2.4), CLOTH()).add(boxC(0, -0.6, 6.6, 26, 1.2, 0.3), flat(C.red)).add(boxC(0, -1.2, 0, 60, 0.2, 60), flat("#8c3a2c"));
  b.add(boxC(0, 4.6, -14, 60, 14, 0.4, 6), panel());
  for (const x of [-7.4, 7.4]) b.add(rod([x, -1, -10], [x, 12, -10], 0.7, 18), flat("#c23a2f"));
  b.build(G);
};

export const PHAT_LICH: SetDef = {
  id: "phatLich",
  preload: loadBanSocPropsModel,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), st = { cong: new THREE.Group(), kham: new THREE.Group(), lang: new THREE.Group(), phong: new THREE.Group(), sach: new THREE.Group() };
    for (const g of Object.values(st)) G.add(g);
    const { back, lanes } = gate(st.cong); office(st.kham); village(st.lang); room(st.phong); table(st.sach);
    const hills = new THREE.Group(); ctx.hills(hills, { r: 330, y: -2, color: "#6fa07c", seed: 14 }); G.add(hills);
    const story = buildPhatLichStory(st);
    return {
      group: G, fogScale: 2.6,
      update: (t: number, p: SetParams) => {
        const q = p as PhatLichParams, at = q.at ?? "cong";
        for (const [k, g] of Object.entries(st)) g.visible = k === at;
        hills.visible = at === "cong" || at === "lang"; back.visible = !q.openBack;
        lanes.forEach((m, i) => { m.visible = (q.lanes ?? 0) > i; });
        story.update(t, q);
      },
    };
  },
};

/** Điện Thái Hòa with the court of EP14 in it (the throne hall itself is the set of EP12) */
export const THAI_HOA_LE: SetDef = {
  id: "thaiHoaLe",
  preload: () => Promise.all([THAI_HOA.preload?.(), loadBanSocPropsModel()]).then(() => undefined),
  build: (ctx) => {
    const base = THAI_HOA.build(ctx), G = new THREE.Group(), here = new THREE.Group(); G.add(base.group, here);
    const story = buildPhatLichStory({ cong: here, kham: here, lang: here, phong: here, sach: here }, true);
    return { ...base, group: G, shadowKey: undefined, update: (t, p, cam, light) => { base.update?.(t, p, cam, light); story.update(t, p as PhatLichParams); } };
  },
};
void clothTable;
