// EP15: the two Blender models (assets/src/blender/build_ho_quyen.py, rebuilt from photographs, see docs/ep15_ho_quyen_reference_spec.md) and the
// toon materials painted on them by name. ho_quyen.glb: the arena, cages +z, king's stand -z. dien_voi_re.glb: the temple of the war elephants.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ctex, jit, planksHD, roofHD } from "../engine/paint";
import { flat, glow, lam } from "../kit";
import { paintGateHan } from "./hoQuyenHan";
import { C } from "./phatLichKit";

let wait: Promise<void> | null = null; const got: GLTF[] = [];
export const loadHoQuyenModels = (): Promise<void> => (wait ??= Promise.all(["ho_quyen", "dien_voi_re"].map((n) => new GLTFLoader().loadAsync(staticFile(`models/${n}.glb`)))).then((l) => { got.push(...l); }));

// ---------------------------------------------------------------- paint
/** soft stains that wrap round the tile */
const blots = (g: CanvasRenderingContext2D, r: () => number, S: number, c: string, n: number, a: number, b: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, q = a + r() * b; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q); gr.addColorStop(0, c); gr.addColorStop(0.6, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, 2 * q, 2 * q); } } };
const brickTex = (key: string, old: number) => ctex(key, 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = old ? "#a8977c" : "#dcc7a2"; g.fillRect(0, 0, S, S);
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) {
    const x = i * 128 + (row % 2) * 64 + 3, y = row * 64 + 3; g.fillStyle = jit(r, r() < 0.14 ? "#8d5142" : old ? "#a4614a" : "#bf6d4c", 0.13, 5, 0.16); g.fillRect(x, y, 121, 57);
    g.fillStyle = "rgba(255,232,205,0.17)"; g.fillRect(x + 3, y, 114, 6); g.fillStyle = "rgba(60,25,20,0.16)"; g.fillRect(x + 3, y + 50, 114, 7);
  }
  blots(g, r, S, "rgba(214,196,160,0.32)", old ? 6 : 4, 50, 90); if (old) { blots(g, r, S, "rgba(74,70,66,0.3)", 9, 40, 120); blots(g, r, S, "rgba(86,98,66,0.24)", 5, 30, 80); }
});
/** lime plaster darkened by rain */
const limeTex = (key: string, base: string, spots: string, moss: string) => ctex(key, 1024, 1024, (g, r) => {
  const S = 1024; g.fillStyle = base; g.fillRect(0, 0, S, S); blots(g, r, S, spots, 12, 50, 150); blots(g, r, S, moss, 9, 30, 90);
  for (let i = 0; i < 26; i++) { const x = r() * S, w = 8 + r() * 26, h = 160 + r() * 420, y = r() * S; g.fillStyle = spots; for (const oy of [-S, 0]) g.fillRect(x, y + oy, w, h); }
});
const tilesTex = (key: string, a: string, joint: string) => ctex(key, 1024, 1024, (g, r) => { const S = 1024, n = 8, q = S / n; g.fillStyle = joint; g.fillRect(0, 0, S, S); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { g.fillStyle = jit(r, a, 0.1, 5, 0.1); g.fillRect(i * q + 4, k * q + 4, q - 8, q - 8); g.fillStyle = "rgba(255,235,205,0.16)"; g.fillRect(i * q + 8, k * q + 6, q - 16, 7); } });
const plaqueTex = () => ctex("hqPlaque", 900, 400, (g) => { g.fillStyle = "#d9d2be"; g.fillRect(0, 0, 900, 400); g.strokeStyle = "#7f7564"; g.lineWidth = 16; g.strokeRect(24, 24, 852, 352); g.lineWidth = 5; g.strokeRect(50, 50, 800, 300); paintGateHan(g, "quyen", 130, 72, 260, "#3a2c2a"); paintGateHan(g, "ho", 510, 72, 260, "#3a2c2a"); });
const porcelainTex = () => ctex("vrBlueWhite", 512, 256, (g) => { g.fillStyle = "#f4f6f4"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#2f5aa8"; g.lineWidth = 9; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(32 + i * 64, 128, 22, 0, 5); g.stroke(); } g.fillStyle = "#2f5aa8"; g.fillRect(0, 30, 512, 10); g.fillRect(0, 214, 512, 10); });

const DS = THREE.DoubleSide;
export const BRICK = () => lam("hq:brick", () => ({ map: brickTex("hqBrick", 0), side: DS })), BRICK_OLD = () => lam("hq:brickOld", () => ({ map: brickTex("hqBrickOld", 1), side: DS }));
export const PAVE = () => lam("hq:pave", () => ({ map: tilesTex("hqPaveT", "#c08a66", "#8d6a50"), side: DS }));
/** what a material of the models is painted with: first when it was new (1830), second in later years */
const PAINT: Readonly<Record<string, readonly [() => THREE.Material, (() => THREE.Material)?]>> = {
  HQ_Brick: [BRICK, BRICK_OLD], HQ_Pave: [PAVE], HQ_TileFloor: [() => lam("hq:floorT", () => ({ map: tilesTex("hqFloorT", "#c8683a", "#8a4a30") }))],
  HQ_Stone: [() => flat("#d9cfb6"), () => flat("#a9a99c")],
  HQ_Plaster: [() => lam("hq:lime", () => ({ map: limeTex("hqLime", "#e2d6b8", "rgba(150,130,100,0.12)", "rgba(190,170,130,0.16)"), side: DS })), () => lam("hq:limeOld", () => ({ map: limeTex("hqLimeOld", "#b5b2a4", "rgba(84,82,80,0.14)", "rgba(96,104,82,0.2)"), side: DS }))],
  HQ_Dark: [() => lam("hq:dark", () => ({ color: "#4f3029", side: DS }))], HQ_Glaze: [() => flat("#e8a032"), () => flat("#c98a3a")],
  HQ_Wood: [() => lam("hq:doorWood", () => ({ map: planksHD(), color: "#c98a5c" }))], HQ_WoodRed: [() => flat("#8f4a30")], HQ_WoodDark: [() => flat("#63352a")], HQ_Iron: [() => flat("#4d4650")],
  HQ_Red: [() => flat("#c5342b")], HQ_Gold: [() => flat(C.gold)], HQ_Plaque: [() => lam("hq:plaque", () => ({ map: plaqueTex(), side: DS }))],
  VR_Yellow: [() => lam("vr:yellow", () => ({ map: limeTex("vrYellow", "#f2c02c", "rgba(196,140,30,0.1)", "rgba(255,226,130,0.16)") }))],
  VR_Old: [() => lam("vr:old", () => ({ map: limeTex("vrOld", "#a19c90", "rgba(66,62,62,0.15)", "rgba(190,184,168,0.26)"), side: DS }))],
  VR_Stone: [() => flat("#bcb9ae")], VR_Plaster: [() => flat("#e6dcc6")], VR_Brick: [BRICK_OLD], VR_Terra: [() => flat("#b5563a")], VR_TileFloor: [() => flat("#b7744f")],
  VR_Roof: [() => lam("vr:roof", () => ({ map: roofHD("#a8543a"), side: DS }))], VR_Eave: [() => lam("vr:eave", () => ({ color: "#7d3b2c", side: DS }))], VR_Soffit: [() => lam("vr:soffit", () => ({ color: "#6e4534", side: DS }))],
  VR_Ridge: [() => flat("#9fb0c4")], VR_RidgeGold: [() => flat("#eab53c")], VR_Porcelain: [() => flat("#d3dde6")],
  VR_Wood: [() => flat("#7d4a2c")], VR_WoodDark: [() => flat("#5a3226")], VR_Dark: [() => flat("#3d2c2e")], VR_StatueStone: [() => flat("#c2bdac")], VR_BlueWhite: [() => lam("vr:bw", () => ({ map: porcelainTex() }))],
  VR_Ash: [() => flat("#cfc6b4")], VR_Incense: [() => flat("#c5342b")], VR_Ember: [() => glow("#ff8a3a", 2.4)], VR_Fruit: [() => flat("#f0902e")], VR_Leaf: [() => flat("#4f9a48")], VR_Flower: [() => flat("#f7c93a")],
};

/** a fresh copy of the named parts (all of them if none is named), painted */
export const hoQuyenPart = (file: 0 | 1, pick: (name: string) => boolean = () => true, old = false): THREE.Group => {
  const src = got[file]; if (!src) throw new Error("hoQuyenModels: mô hình chưa nạp xong"); const g = new THREE.Group(), top = src.scene.children[0];
  for (const o of top.children) if (pick(o.name)) g.add(o.clone(true));
  if (!g.children.length) throw new Error("hoQuyenModels: không có phần nào khớp tên");
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const name = (m.material as THREE.Material).name, p = PAINT[name]; if (!p) throw new Error(`hoQuyenModels: chưa có màu cho "${name}"`); m.material = ((old && p[1]) || p[0])(); m.castShadow = m.receiveShadow = true; });
  return g;
};
