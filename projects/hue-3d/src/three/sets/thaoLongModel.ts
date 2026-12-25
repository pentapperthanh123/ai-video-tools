// Two exhibits of ep07 on a stone plinth beside the dam. Both face -x (the camera looks toward +x: river left, lagoon right).
//   - cutaway(): a slice through one bay, open on the near side: river bed, sill, the flap, its cylinder on the pier wall, half
//     of the road above it, and the water with soft edges (fresh, salt creeping in along the bed, or brown flood water);
//   - gateRack(): the 15 flaps as small plates on a stand; each one turns over to its new colour.
import * as THREE from "three";
import { NOINK } from "../engine/ink";
import { untone } from "../engine/shade";
import { Batch, box, boxC, figure, flat, lam, metal, rod } from "../kit";
import { clamp01, lerp } from "../spec";
import { ASPHALT, concM, PAVE, perTile, stoneM } from "./bachHoKit";
import { cylinder, flapGeo, GATE, rustM, TL } from "./thaoLongDam";

/** colours of the water on screen */
export const WATER = { fresh: "#37b89a", salt: "#2450a8", mud: "#b0743c" } as const;

export type CutParams = {
  /** flap: 0 lying .. 1 upright */
  readonly k: number;
  /** z (dam metres) that the salt water has reached; undefined = no salt water */
  readonly salt?: number;
  /** 0..1 flood water rushing out to the sea */
  readonly flood?: number;
};
const Z0 = -1.4, Z1 = 15.2, XB = 7.2, H = TL.HINGE, NX = 84, NY = 12;
/** river bed at z */
const bedY = (z: number) => (z < H - 0.3 ? TL.SILL : z < H + 4.8 ? TL.SILL - 0.62 : TL.SILL - 0.35);
export const CUT = { S: 0.55, Z0, Z1 } as const;

/** a fish of about 0.8 m, head toward +z */
const fish = (c: string) => {
  const g = new THREE.Group(), b = new Batch(), m = figure(c);
  b.add(new THREE.SphereGeometry(0.3, 14, 10).scale(0.42, 0.72, 1.35), m).add(new THREE.ConeGeometry(0.26, 0.42, 4).rotateX(Math.PI / 2).scale(0.3, 1, 1).translate(0, 0, -0.5), m);
  b.add(new THREE.ConeGeometry(0.14, 0.26, 4).scale(0.3, 1, 1).translate(0, 0.27, 0), m); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.055, 8, 6).translate(s * 0.1, 0.06, 0.24), figure("#20242c"));
  b.build(g); return g;
};

export const cutaway = () => {
  const G = new THREE.Group(), b = new Batch(), conc = concM(), hand = metal("#e6ebef", "bhRailHand");
  // river bed: two layers of soil and the concrete sill, cut clean on the near face (staggered in x so coplanar faces never z-fight)
  const layer = (ys: readonly (readonly [number, number])[], base: number, x0: number, x1: number, m: THREE.Material) => { const sh = new THREE.Shape(); sh.moveTo(ys[0][0], base); ys.forEach(([z, y]) => sh.lineTo(z, y)); sh.lineTo(ys[ys.length - 1][0], base); sh.closePath(); b.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false }), 4).rotateY(-Math.PI / 2).translate(x1, 0, 0), m); };
  layer([[Z0, -3.75], [Z1, -4.1]], -5.4, 0.02, XB, flat("#8a6a48")); layer([[Z0, -3.05], [H - 6, -3.05], [H - 6, -4], [H + 5.4, -4], [H + 5.4, -3.4], [Z1, -3.3]], -4.25, 0.01, XB, flat("#c9a878"));
  layer([[H - 6, TL.SILL], [H - 0.35, TL.SILL], [H - 0.35, TL.SILL - 0.62], [H + 4.7, TL.SILL - 0.62], [H + 4.7, TL.SILL - 0.35], [H + 5.6, TL.SILL - 0.35]], -4.3, 0, XB + 0.02, conc);
  for (const [z, y, r] of [[-0.4, -4.6, 0.22], [3, -4.75, 0.3], [9.4, -4.8, 0.26], [13.6, -4.65, 0.3], [6.2, -5.0, 0.2]] as const) b.add(new THREE.SphereGeometry(r, 9, 7).scale(0.5, 0.7, 1.2).translate(0.015, y, z), flat("#a98a63"));
  // pier wall at the far side
  b.add(box(XB, -5.4, Z0, XB + 1.4, TL.UNDER, 6.2, 3), conc).add(box(XB, -5.4, 6.2, XB + 1.4, TL.PLAT, 13.9, 3), conc).add(box(XB, -5.4, 13.9, XB + 1.4, -3.4, Z1), flat("#c9a878"));
  // half of the road
  const e = TL.EDGE;
  b.add(box(0, 5.1, Z0, XB + 1.4, 5.44, e), conc).add(box(0, 5.44, Z0, XB + 1.4, TL.TOP, TL.LANE), flat(ASPHALT)).add(box(0, 5.44, TL.LANE, XB + 1.4, TL.WALK, e), flat(PAVE));
  for (const z of [0, 1.9, 4.2]) b.add(box(0, TL.UNDER, z - 0.35, XB + 1.4, 5.1, z + 0.35), conc);
  for (const y of [TL.WALK + 0.5, TL.WALK + 0.95]) b.add(rod([0, y, e - 0.16], [XB + 1.4, y, e - 0.16], 0.07, 7), hand); for (let x = 0.4; x < XB + 1.4; x += 1.9) b.add(boxC(x, TL.WALK + 0.47, e - 0.16, 0.18, 0.94, 0.18), conc);
  b.build(G);
  const flap = new THREE.Group(), fb = new Batch(); flapGeo(fb, XB - 0.35, flat(GATE.steel), flat(GATE.rib)); fb.build(flap); flap.position.set(XB / 2 - 0.05, TL.SILL, H); G.add(flap);
  const cyl = cylinder(XB - 0.55, 1.15); G.add(cyl.group);
  const f1 = fish("#f0803c"), f2 = fish("#f3c64a"); G.add(f1, f2);

  // water: a front face and a top face; vertex colours carry the fresh / salt / flood mix, so its edges stay soft
  const n = NX + 1, pos = new Float32Array(n * (NY + 1) * 3 + n * 2 * 3), col = new Float32Array(pos.length), idx: number[] = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const a = i * (NY + 1) + j, c = a + 1, d = a + NY + 1; idx.push(a, d, c, c, d, d + 1); }
  const T0 = n * (NY + 1); for (let i = 0; i < NX; i++) { const a = T0 + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const water = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  water.frustumCulled = false; water.renderOrder = 3; water.layers.set(NOINK); G.add(water);
  const foam = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: untone("#f4fdff"), side: THREE.DoubleSide, fog: false })), fp = new Float32Array(n * 2 * 3), fi: number[] = [];
  for (let i = 0; i < NX; i++) { const a = i * 2; fi.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  foam.geometry.setAttribute("position", new THREE.BufferAttribute(fp, 3)); foam.geometry.setIndex(fi); foam.frustumCulled = false; foam.renderOrder = 4; foam.layers.set(NOINK); G.add(foam);
  const cF = untone("#2fae98"), cS = untone("#1c3f9c"), cM = untone(WATER.mud), cL = untone("#ecc48c"), c = new THREE.Color();
  return {
    group: G,
    update: (t: number, p: CutParams) => {
      const k = clamp01(p.k), a = (Math.PI / 2) * k, fl = p.flood ?? 0; flap.rotation.x = -a; cyl.set(k);
      const tipY = TL.SILL + TL.FLAP * Math.sin(a), shut = clamp01((tipY + 0.9) / 0.9);
      const top = (z: number) => (0.07 * Math.sin(1.5 * z + 1.9 * t) + 0.05 * Math.sin(2.7 * z - 2.6 * t)) * (1 + 1.6 * fl) + (z > H ? 0.22 : -0.02) * shut + fl * (0.9 - 0.55 * clamp01((z - 3) / 7));
      const mix = (z: number, y: number) => {
        c.copy(cF);
        if (p.salt !== undefined) { // heavy salt water creeps in as a wedge along the bed; the flap cuts it off
          const wedge = clamp01(0.5 + (z - p.salt - (y + 3) * 1.5 + 0.35 * Math.sin(y * 2.4 + t * 1.6)) / 1.8), zb = y < tipY && k > 0.02 ? H + (y - TL.SILL) / Math.max(0.06, Math.tan(a)) : -99;
          c.lerp(cS, wedge * wedge * (3 - 2 * wedge) * clamp01(0.5 + (z - zb) / 0.5));
        }
        if (fl > 0) { const s = Math.sin((z - 6.5 * t) * 1.15 + Math.sin(y * 2.1) * 1.3 + y * 0.6); c.lerp(cM, fl).lerp(cL, fl * 0.55 * clamp01((s - 0.55) * 3)); }
        return c;
      };
      for (let i = 0; i < n; i++) {
        const z = lerp(Z0, Z1, i / NX), y0 = bedY(z), y1 = top(z);
        for (let j = 0; j <= NY; j++) { const q = (i * (NY + 1) + j) * 3, y = lerp(y0, y1, j / NY), m = mix(z, y); pos[q] = -0.03; pos[q + 1] = y; pos[q + 2] = z; col[q] = m.r; col[q + 1] = m.g; col[q + 2] = m.b; }
        const m = mix(z, y1); for (let s = 0; s < 2; s++) { const q = (T0 + i * 2 + s) * 3; pos[q] = s ? XB : -0.03; pos[q + 1] = y1; pos[q + 2] = z; col[q] = m.r * 1.12; col[q + 1] = m.g * 1.12; col[q + 2] = m.b * 1.12; }
        const w = i * 6; fp[w] = fp[w + 3] = -0.05; fp[w + 1] = y1 + 0.05; fp[w + 4] = y1 - 0.055; fp[w + 2] = fp[w + 5] = z;
      }
      g.getAttribute("position").needsUpdate = true; g.getAttribute("color").needsUpdate = true; foam.geometry.getAttribute("position").needsUpdate = true;
      const swim = (o: THREE.Group, z: number, y: number, v: number, ph: number) => { o.position.set(2.2 + ph, y + 0.12 * Math.sin(1.7 * t + ph), z + 0.9 * Math.sin(v * t + ph)); o.rotation.y = (Math.cos(v * t + ph) > 0 ? 0 : Math.PI) + 0.22 * Math.sin(9 * t + ph); o.visible = fl < 0.5; };
      swim(f1, 1.6, -1.5, 0.9, 0.4); swim(f2, 3.4, -2.15, 0.7, 2.1);
    },
  };
};

// ---------------------------------------------------------------- the 15 flaps as plates
export const RACK = { COLS: 3, ROWS: 5, W: 2.55, H: 0.98, DX: 2.78, DY: 1.2 } as const;
/** centre of plate i in the frame of the rack: x toward the viewer's back, y up, z to the right */
export const plateAt = (i: number): readonly [number, number, number] => { const r = Math.floor(i / RACK.COLS), c = i % RACK.COLS; return [0, RACK.DY * (RACK.ROWS - 1 - r) + 0.75, (c - 1) * RACK.DX]; };
export const gateRack = () => {
  const G = new THREE.Group(), b = new Batch(), wood = flat("#8a5a38"), dark = flat("#5f3c28");
  for (const z of [-1.5, -0.5, 0.5, 1.5]) b.add(boxC(0.05, 3.2, z * RACK.DX, 0.22, 6.4, 0.2), wood);
  for (const y of [0.12, 6.35]) b.add(boxC(0.05, y, 0, 0.3, 0.24, 3 * RACK.DX + 0.5), dark); b.add(boxC(0.3, 0.1, 0, 1.6, 0.2, 3 * RACK.DX + 0.7), dark);
  b.build(G);
  const face = (s: 1 | -1, skin: THREE.Material, rib: THREE.Material, q: Batch) => { // s = -1: the side that looks at the viewer first
    q.add(box(s * 0.03, -RACK.H / 2, -RACK.W / 2, s * 0.09, RACK.H / 2, RACK.W / 2, 1.6), skin);
    for (const y of [-0.43, 0, 0.43]) q.add(boxC(s * 0.13, y, 0, 0.12, 0.1, RACK.W), rib); for (let i = 0; i < 6; i++) q.add(boxC(s * 0.12, 0, -RACK.W / 2 + 0.06 + (i * (RACK.W - 0.12)) / 5, 0.1, RACK.H, 0.1), rib);
  };
  const plates = Array.from({ length: 15 }, (_, i) => {
    const g = new THREE.Group(), q = new Batch(), isNew = i < 6;
    face(-1, rustM(), flat("#8a4420"), q); face(1, flat(isNew ? GATE.fresh : GATE.fixed), flat(isNew ? GATE.freshRib : GATE.fixedRib), q);
    q.add(rod([0, 0, -RACK.W / 2 - 0.1], [0, 0, RACK.W / 2 + 0.1], 0.06, 8), metal("#3c4650", "tlPin")); q.build(g); const [x, y, z] = plateAt(i); g.position.set(x, y, z); G.add(g); return g;
  });
  return { group: G, update: (turn: (i: number) => number) => plates.forEach((g, i) => { g.rotation.z = Math.PI * turn(i); }) };
};

/** the stone plinth under either exhibit: top at y = 0, w along z, d along x */
export const plinth = (w: number, d: number, h: number) => {
  const G = new THREE.Group(), b = new Batch(), cap = lam("tlCap", () => ({ color: "#efe6d2" }));
  b.add(boxC(0, -h / 2, 0, d, h, w, 3), stoneM()).add(boxC(0, -0.14, 0, d + 0.5, 0.28, w + 0.5), cap).add(boxC(0, -h + 0.2, 0, d + 0.6, 0.4, w + 0.6), cap);
  b.build(G); return G;
};
