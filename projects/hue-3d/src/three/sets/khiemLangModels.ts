// EP16: the Blender model of Khiêm Lăng (assets/src/blender/build_khiem_lang.py, rebuilt from photographs, see docs/ep16_khiem_lang_reference_spec.md)
// and the toon materials painted on it by name. Every part has its own origin; khiemLang.ts puts them in place.
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ctex, jit, planksHD, roofHD } from "../engine/paint";
import { figure, flat, glow, lam } from "../kit";

// khiem_lang.glb: buildings; khiem_lang_vat.glb: things seen close (crown, bed, cradle, tools, chest…), build_khiem_lang_vat.py
let wait: Promise<void> | null = null, got: readonly GLTF[] = [];
export const loadKhiemLangModel = (): Promise<void> => (wait ??= Promise.all(["khiem_lang", "khiem_lang_vat"].map((n) => new GLTFLoader().loadAsync(staticFile(`models/${n}.glb`)))).then((g) => { got = g; }));

// ---------------------------------------------------------------- paint
type G = CanvasRenderingContext2D;
type R = () => number;
const S = 1024;
/** soft stains that wrap round the tile */
const blots = (g: G, r: R, c: string, n: number, a: number, b: number) => {
  for (let i = 0; i < n; i++) {
    const x = r() * S, y = r() * S, q = a + r() * b;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q);
      gr.addColorStop(0, c); gr.addColorStop(0.55, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)"));
      g.fillStyle = gr; g.fillRect(x + ox - q, y + oy - q, 2 * q, 2 * q);
    }
  }
};
/** rain streaks from the top of the wall */
const streaks = (g: G, r: R, c: string, n: number) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const x = r() * S, w = 5 + r() * 18, h = 120 + r() * 380, y = r() * S; for (const oy of [-S, 0]) g.fillRect(x, y + oy, w, h); } };
/** chisel marks of dressed stone */
const chips = (g: G, r: R, dark: string, light: string, n: number) => { for (let i = 0; i < n; i++) { const x = r() * S, y = r() * S, w = 5 + r() * 16; g.fillStyle = dark; g.fillRect(x, y, w, 3); g.fillStyle = light; g.fillRect(x, y + 3, w, 2); } };
const stoneTex = (key: string, base: string, dark: string, light: string, spots = 9) => ctex(key, S, S, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, S, S); blots(g, r, dark, spots, 50, 130); blots(g, r, light, spots, 40, 110); chips(g, r, dark, light, 260); });
const plasterTex = (key: string, base: string, dark: string, light: string, n: number) => ctex(key, S, S, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, S, S); blots(g, r, dark, n, 40, 120); blots(g, r, light, n, 40, 100); streaks(g, r, dark, n * 2); });
const gridTex = (key: string, nx: number, ny: number, base: string, joint: string, dv: number, run = 0) => ctex(key, S, S, (g, r) => {
  const w = S / nx, h = S / ny; g.fillStyle = joint; g.fillRect(0, 0, S, S);
  for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const x = i * w + (j % 2) * w * run, y = j * h; g.fillStyle = jit(r, base, dv, 5, 0.12); g.fillRect(x + 3, y + 3, w - 6, h - 6); g.fillStyle = "rgba(255,240,215,0.2)"; g.fillRect(x + 6, y + 4, w - 12, 6); g.fillStyle = "rgba(50,30,30,0.14)"; g.fillRect(x + 6, y + h - 11, w - 12, 6); }
});
const rubbleTex = () => ctex("klRubble", S, S, (g, r) => {
  g.fillStyle = "#6d645c"; g.fillRect(0, 0, S, S);
  for (let j = 0; j < 9; j++) { let x = -40 - r() * 60; const h = S / 9; while (x < S) { const w = 90 + r() * 130; g.fillStyle = jit(r, r() < 0.25 ? "#a98a6a" : "#9b9184", 0.14, 8, 0.2); g.beginPath(); g.roundRect(x + 5, j * h + 5, w - 10, h - 10, 20); g.fill(); g.fillStyle = "rgba(255,245,225,0.2)"; g.fillRect(x + 20, j * h + 10, w - 40, 7); x += w; } }
});
const DS = THREE.DoubleSide;
const tex = (key: string, map: () => THREE.Texture) => () => lam(`klm:${key}`, () => ({ map: map(), side: DS }));
const col = (c: string) => () => flat(c);
/** lacquer and gilding keep their own hue under the roofs, where the blue of the shade would turn them purple */
const warm = (c: string, e: string) => () => lam(`klm:warm${c}`, () => ({ color: c, emissive: e, emissiveIntensity: 1 }));

export const KL_MAT = {
  stone: tex("stone", () => stoneTex("klStone", "#bdb4a3", "rgba(96,90,84,0.16)", "rgba(232,224,205,0.2)")),
  flag: tex("flag", () => gridTex("klFlag", 3, 5, "#b9b2a4", "#8b8478", 0.06, 0.5)),
  pave: tex("pave", () => gridTex("klPave", 6, 6, "#c9815a", "#8f5e46", 0.1)),
  rubble: tex("rubble", rubbleTex),
  brick: tex("brick", () => gridTex("klBrick", 8, 16, "#b4654a", "#d8c29e", 0.13, 0.5)),
  wood: () => lam("klm:wood", () => ({ map: planksHD(), color: "#c08154" })),
} as const;

const PAINT: Readonly<Record<string, () => THREE.Material>> = {
  KL_Stone: KL_MAT.stone, KL_StoneDark: col("#857d72"), KL_StoneLight: col("#d8cfbc"), KL_Flag: KL_MAT.flag, KL_Pave: KL_MAT.pave, KL_Rubble: KL_MAT.rubble, KL_Brick: KL_MAT.brick,
  KL_Tomb: tex("tomb", () => stoneTex("klTomb", "#cfc6b2", "rgba(120,104,88,0.17)", "rgba(226,190,140,0.2)", 11)),
  KL_RoofStone: tex("roofStone", () => gridTex("klRoofStone", 4, 4, "#8e8a84", "#625d5a", 0.06)),
  KL_Stucco: tex("stucco", () => plasterTex("klStucco", "#d6c8a8", "rgba(104,92,80,0.11)", "rgba(244,234,208,0.22)", 9)),
  KL_Ochre: tex("ochre", () => plasterTex("klOchre", "#dd9a55", "rgba(150,82,44,0.14)", "rgba(246,206,140,0.2)", 8)),
  KL_Pit: () => glow("#0d0a10", 1), KL_Dark: col("#3b2a30"), KL_Black: col("#3a2a34"), KL_Iron: col("#4b4652"),
  KL_Red: warm("#c0392b", "#5e1608"), KL_RedDark: warm("#98351f", "#541c08"), KL_Gold: warm("#e6ab32", "#5a3c02"), KL_Bronze: col("#7f7446"), KL_Green: col("#2f8a68"), KL_Blue: col("#3a73a8"), KL_Silk: col("#f3c64a"),
  KL_Wood: KL_MAT.wood, KL_WoodDark: col("#613726"), KL_WoodLight: col("#b98150"), KL_Bamboo: col("#c9a04f"), KL_Rope: col("#8f6c40"), KL_Lime: col("#f6f2e6"),
  KL_Slate: col("#545d68"), KL_SlateLight: col("#7b8691"), KL_BlueWhite: col("#dfe8f2"),
  KL_RoofGlaze: col("#d99a35"), KL_RoofBrown: () => lam("klm:roofBrown", () => ({ map: roofHD("#9c6448"), side: DS })),
  KL_White: () => figure("#f4f0e6"), KL_Steel: col("#aeb8c2"), KL_RedInk: warm("#dc2a20", "#5a0a04"), KL_Ember: () => glow("#ff6a24", 1.8), KL_SkyGlass: () => glow("#a9d6f0", 0.95),
  KL_Earth: col("#a8703f"), KL_EarthDark: col("#7d5230"), KL_EarthLight: col("#cda063"), KL_Grass: col("#78a84c"), KV_Mark: () => glow("#f2bd35", 1.2),
  VR_Roof: () => lam("klm:roof", () => ({ map: roofHD("#dd9230"), side: DS })), VR_Eave: () => lam("klm:eave", () => ({ color: "#9a4a2a", side: DS })), VR_Soffit: () => lam("klm:soffit", () => ({ color: "#74402f", side: DS })),
  VR_Ridge: col("#b9c0c2"), VR_RidgeGold: col("#e9b23c"), VR_Porcelain: col("#dbe5ec"),
};
/** the stele house has plain terracotta tiles */
const TERRA = () => lam("klm:roofTerra", () => ({ map: roofHD("#b8664a"), side: DS }));

/** a fresh painted copy of one part */
export const khiemLangPart = (name: string, pos?: readonly [number, number, number], repaint: Readonly<Record<string, () => THREE.Material>> = {}): THREE.Object3D => {
  if (!got.length) throw new Error("khiemLangModels: mô hình chưa nạp xong");
  const src = got.map((g) => g.scene.getObjectByName(name)).find(Boolean);
  if (!src) throw new Error(`khiemLangModels: không có phần "${name}"`);
  const o = src.clone(true);
  o.traverse((q) => {
    const m = q as THREE.Mesh;
    if (!m.isMesh) return;
    const id = (m.material as THREE.Material).name, p = repaint[id] ?? PAINT[id];
    if (!p) throw new Error(`khiemLangModels: chưa có màu cho "${id}"`);
    m.material = p();
    m.castShadow = m.receiveShadow = true;
  });
  if (pos) o.position.set(...pos);
  return o;
};
export const TERRA_ROOF = { VR_Roof: TERRA } as const;
