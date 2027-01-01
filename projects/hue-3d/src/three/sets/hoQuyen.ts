// EP15 (Hổ Quyền, 1830): the places. `san`: the arena (inner ring 5,9 m, outer ring 4,75 m, floor 44 m across, walk on top of the wall, the
// king's stand in the north, five tiger cages facing it, the elephant gate); `song`: the bank of the Hương river with the dragon boat; `chuong`:
// inside a cage; `ban`: a desk with two old books; `sg`: the fighting ground of Sài Gòn in 1822; `lang`: a house at night; `mo`: models on a slab; `dien`: the temple of the war elephants.
// Local axes: cages +z, king's stand -z, elephant gate at 216 deg, beside the stand. The arena and the temple are Blender models (hoQuyenModels.ts). People, beasts and actions are in hoQuyenStory.ts.
import * as THREE from "three";
import { grassHD, planksHD, rep } from "../engine/paint";
import { Batch, box, boxC, flat, glow, lam, rod } from "../kit";
import { grove, hull, tree } from "../props";
import type { SetParams, V3 } from "../spec";
import { BRICK, hoQuyenPart, loadHoQuyenModels, PAVE } from "./hoQuyenModels";
import { buildHoQuyenStory, type HoQuyenParams } from "./hoQuyenStory";
import { loadBanSocPropsModel } from "./phatLich";
import { C, parasol, roof, standard, TAU, TILE_Y } from "./phatLichKit";
import type { SetCtx, SetDef, SetInstance } from "./types";

const RAD = Math.PI / 180;
/** measured sizes (m), see episodes/ep15/sources.facts.json */
export const HQ = { R: 22, IN: 5.9, OUT: 4.75, WALK: 4.75, STAND: 6, CAGE_H: 2.35 } as const;
const rIn = (y: number) => HQ.R + y * 0.2, rOut = (y: number) => 28.7 - y * 0.2, R_PAR = 23.75, R_CURB = 27.35;
const curb = () => R_CURB;
/** point of the ring: angle (deg, 0 = +z, + toward +x), radius, height */
export const onRing = (deg: number, r: number, y = 0): V3 => [Math.sin(deg * RAD) * r, y, Math.cos(deg * RAD) * r];
/** middle of cage i (0..4) and of the elephant gate: angle in degrees. Cages 0 and 4 have a big door, the three between them a low vault */
export const cageAt = (i: number) => [-27, -12.5, 0, 12.5, 27][i]; const GATE = 216;

const CAP = () => flat("#d9cfb6"), WALK_T = () => lam("hq:walk", () => ({ color: "#c9a783", side: THREE.DoubleSide }));
const GRASS = () => lam("hq:grass", () => ({ map: grassHD(), color: "#d6c6ae" })), WOOD = () => lam("hq:wood", () => ({ map: planksHD() }));

/** part of a ring-shaped face: radius as a function of height, or flat (y0 = y1) between two radii */
const arc = (r: (y: number) => number, y0: number, y1: number, d0: number, d1: number, r1?: number) => {
  const n = Math.max(1, Math.ceil(Math.abs(d1 - d0) / 3)), pos: number[] = [], uv: number[] = [], T = 4;
  const up = r1 !== undefined || r === rIn || r === curb; // faces the sky or the arena: wound the other way round
  const p = (i: number, k: number): readonly [V3, number, number] => { const a = d0 + ((d1 - d0) * i) / n, y = k ? y1 : y0, q = r1 !== undefined && k ? r1 : r(y); return [onRing(a, q, y), (a * RAD * HQ.R) / T, (r1 !== undefined ? q : y) / T]; };
  for (let i = 0; i < n; i++) for (const [a, b] of up ? ([[i, 0], [i + 1, 1], [i + 1, 0], [i, 0], [i, 1], [i + 1, 1]] as const) : ([[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]] as const)) { const [q, u, v] = p(a, b); pos.push(...q); uv.push(u, v); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
};
// ---------------------------------------------------------------- arena
export type Arena = { readonly doors: readonly THREE.Group[]; readonly build: (k: number) => void; readonly age: (old: boolean) => void; /** turns the whole arena: +54 brings the elephant gate to -x, +27 cage 0 (big door) to +z */ readonly spin: (deg: number) => void };
const arena = (G0: THREE.Group): Arena => {
  const G = new THREE.Group(), ground = new Batch(); G0.add(G);
  ground.add(new THREE.CircleGeometry(23.3, 64).rotateX(-Math.PI / 2), lam("hq:lawn", () => ({ map: rep(grassHD(), 9, 9), color: "#dcc9b6" }))).add(new THREE.RingGeometry(2.7, 3.15, 56).rotateX(-Math.PI / 2).translate(0, 0.03, 0), flat("#d8caa6"));
  const go = new THREE.PlaneGeometry(260, 260, 1, 1).rotateX(-Math.PI / 2).translate(0, -0.06, 0), uv = go.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 52, uv.getY(i) * 52);
  ground.add(go, GRASS()).add(boxC(0, -0.05, 45.5, 5.4, 0.06, 37).rotateY(GATE * RAD), flat("#d9bb85"));
  ground.build(G, { cast: false, receive: true });
  const still = (n: string) => !n.startsWith("HQ_Door"), now = hoQuyenPart(0, still), then = hoQuyenPart(0, still, true), fixed = new THREE.Group(); G.add(now, then, fixed);
  const f = new Batch(), bk = BRICK(); for (const [x, z] of [[-3.5, -24.6], [3.5, -24.6], [-3.5, -28.6], [3.5, -28.6]]) parasol(f, x, z, 3.5, 1.15, C.yellow, HQ.STAND); for (const s of [-1, 1]) standard(f, s * 4.4, -24.1, 2.7, HQ.STAND); f.build(fixed);
  const doors = [0, 1, 2, 3, 4].map((i) => { const d = hoQuyenPart(0, (n) => n === `HQ_Door${i}`); fixed.add(d); return d; });
  const t = new Batch(); for (let i = 0; i < 20; i++) { const a = 18 * i + (i % 2) * 7; if (Math.abs(a - GATE) < 16 || Math.abs(a - 236) < 8 || (a > 148 && a < 190)) continue; const [x, , z] = onRing(a, 41 + ((i * 7) % 13)); tree(t, x, 0, z, { kind: (["round", "tall", "bamboo", "phuong"] as const)[i % 4], s: 0.95 + (i % 3) * 0.15, seed: i }); } for (const s of [-1, 1]) grove(t, onRing(GATE + s * 17, 38), onRing(GATE + s * 13, 62), 6, { seed: 5 + s }); t.build(fixed);
  // courses of the two rings while they are being built
  const rise = new THREE.Group(), N = 12, courses = [0, 1].map((ring) => Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(), b = new Batch(), H = ring ? HQ.OUT : HQ.IN, y0 = (H * i) / N, y1 = (H * (i + 1)) / N;
    if (ring) b.add(arc(rOut, y0, y1, 0, 360), bk).add(arc(curb, y0, y1, 0, 360), bk).add(arc(curb, y1, y1, 0, 360, rOut(y1)), CAP()); else b.add(arc(rIn, y0, y1, 0, 360), bk).add(arc(() => R_PAR, y0, y1, 0, 360), bk).add(arc(rIn, y1, y1, 0, 360, R_PAR), CAP());
    b.build(g); rise.add(g); return g;
  })); const walk = new THREE.Group(), wb = new Batch(); wb.add(arc(() => R_PAR, HQ.WALK, HQ.WALK, 0, 360, R_CURB), WALK_T()); wb.build(walk); rise.add(walk); G.add(rise);
  let old = false;
  return {
    doors,
    age: (o) => { old = o; },
    spin: (deg) => { G.rotation.y = deg * RAD; },
    /** k: 0 bare ground, 1 inner ring closed, 2 outer ring closed, 3 finished */
    build: (k) => {
      const done = k >= 3; now.visible = done && !old; then.visible = done && old; fixed.visible = done; rise.visible = !done; if (done) return;
      courses.forEach((l, r) => l.forEach((g, i) => { const u = Math.max(0, Math.min(1, ((k - r) * 1.0 - (i / N) * 0.86) / 0.14)); g.visible = u > 0; g.traverse((o) => { o.castShadow = u >= 1; }); g.position.y = 2.6 * (1 - u) * (1 - u); })); walk.visible = k > 2.15;
    },
  };
};

// ---------------------------------------------------------------- river
/** the king's boat: bow +z, water line y = 0, deck y = 1.15 */
export const makeDragonBoat = () => {
  const g = new THREE.Group(), b = new Batch(), L = 15, red = flat("#c5342b"), gold = flat(C.gold), green = flat("#2f9160");
  const h1 = hull(L, 4.3, 1.38, 0.34, 0.45).translate(0, -0.42, 0); b.add(h1, lam("hq:hull", () => ({ color: "#b3322a", side: THREE.DoubleSide }))).add(hull(L * 1.005, 4.42, 0.26, 1.6, 0.45).translate(0, 0.74, 0), lam("hq:rail", () => ({ color: C.gold, side: THREE.DoubleSide })));
  b.add(boxC(0, 1.095, 0, 3.9, 0.12, L * 0.52), WOOD()).add(boxC(0, 1.074, L * 0.33, 2.3, 0.12, L * 0.16), WOOD()).add(boxC(0, 1.088, 4.2, 3.3, 0.12, 1.2), WOOD()).add(boxC(0, 1.081, 4.9, 2.8, 0.12, 1.5), WOOD()).add(boxC(0, 1.06, -L * 0.33, 2.3, 0.12, L * 0.16), WOOD());
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.16, 12, 8).scale(0.5, 1, 1).translate(s * (2.13 - Math.abs(i) ** 2 * 0.018), 0.62 + Math.abs(i) ** 2 * 0.006, i * 1.05), gold);
  const tube = (p: readonly V3[], r: number, m: THREE.Material, seg = 24) => b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q))), seg, r, 12), m), ball = (x: number, y: number, z: number, rx: number, ry: number, rz: number, m: THREE.Material) => b.add(new THREE.SphereGeometry(1, 20, 14).scale(rx, ry, rz).translate(x, y, z), m);
  // dragon: neck out of the bow, head, mane, horns, whiskers; the tail curls over the stern
  tube([[0, 0.9, 6.2], [0, 1.6, 7.3], [0, 2.7, 7.5], [0, 3.35, 7.7]], 0.42, green, 30); for (let i = 0; i < 6; i++) ball(0, 1.35 + i * 0.36, 6.72 + Math.sin(i * 0.6) * 0.2, 0.1, 0.24, 0.2, flat("#e8632c"));
  ball(0, 3.55, 7.95, 0.52, 0.46, 0.56, green); ball(0, 3.42, 8.55, 0.36, 0.26, 0.46, green); ball(0, 3.16, 8.4, 0.27, 0.1, 0.42, gold); ball(0, 3.62, 8.9, 0.2, 0.12, 0.13, gold); ball(0, 3.28, 8.45, 0.25, 0.09, 0.36, flat("#8c2a26"));
  for (const s of [-1, 1]) { ball(s * 0.3, 3.8, 8.22, 0.17, 0.17, 0.15, flat("#ffffff")); ball(s * 0.34, 3.81, 8.33, 0.08, 0.09, 0.07, flat("#241c22")); tube([[s * 0.24, 3.9, 7.85], [s * 0.5, 4.5, 7.5], [s * 0.42, 5.0, 7.15]], 0.075, gold, 12); tube([[s * 0.24, 3.45, 8.85], [s * 0.75, 3.35, 9.2], [s * 1.0, 3.7, 8.9]], 0.04, gold, 14); for (let k = 0; k < 3; k++) ball(s * 0.5, 3.35 + k * 0.28, 7.65 - k * 0.1, 0.1, 0.13, 0.34, flat("#e8632c")); }
  tube([[0, 0.9, -6.2], [0, 1.9, -7.2], [0, 3.0, -7.3], [0, 3.4, -6.7], [0, 2.95, -6.35]], 0.28, green, 30); for (let k = -1; k <= 1; k++) ball(0, 3.5 + k * 0.1, -6.9 + k * 0.42, 0.07, 0.42, 0.2, flat("#e8632c"));
  // pavilion on the stern half
  for (const x of [-1.35, 1.35]) for (const z of [-4.9, -1.7]) b.add(rod([x, 1.1, z], [x, 3.6, z], 0.09, 10), red); const sb = new Batch(), sg = new THREE.Group(); roof(sb, { w: 3.9, d: 4.9, y: 3.6, h: 0.95, z: -3.3, w1: 0.3, d1: 2.4, up: 0.3, tile: TILE_Y(), ridge: false }); sb.add(boxC(0, 4.66, -3.3, 0.5, 0.2, 2.6), flat(C.cream)); b.add(boxC(0, 1.35, -3.6, 1.5, 0.5, 1.1), gold).add(boxC(0, 1.62, -3.6, 1.3, 0.1, 0.95), red); parasol(sb, 1.3, 4.0, 2.7, 0.8, C.yellow, 1.1); sb.build(sg); g.add(sg); g.userData.shade = sg;
  b.build(g); return g;
};
const river = (G: THREE.Group, ctx: SetCtx) => {
  const b = new Batch(), bank = lam("hq:bank", () => ({ color: "#8dbd55" })), mud = flat("#c29a66");
  b.add(box(-160, -2, -90, 160, 0.9, -1.2), bank).add(boxC(0, 0.915, -9, 24, 0.03, 15.4), flat("#a9c76a"));
  for (let i = 0; i < 40; i++) { const x = -80 + i * 4; b.add(new THREE.SphereGeometry(1, 12, 8).scale(2.7, 0.9, 1.1 + (i % 3) * 0.25).translate(x, 0.0, -1.1), mud); if (i % 2) for (let k = 0; k < 4; k++) b.add(new THREE.ConeGeometry(0.05, 0.9 + (k % 2) * 0.3, 5).rotateZ((k - 1.5) * 0.14).translate(x + 1.6 + k * 0.17, 0.5, 0.2), flat("#5f9a3a")); }
  b.add(box(-200, -2, 78, 200, 0.8, 140), flat("#7fb04e")); grove(b, [-90, 0.8, 84], [90, 0.8, 84], 26, { seed: 4, wide: 5 }); grove(b, [-60, 0.9, -34], [60, 0.9, -34], 12, { seed: 9 }); tree(b, 8.5, 0.9, -5.5, { kind: "tall", s: 0.9 }); tree(b, -9.5, 0.9, -6, { kind: "bamboo", s: 0.9 }); b.build(G);
  const w = new THREE.PlaneGeometry(400, 82).rotateX(-Math.PI / 2).translate(0, 0, 39); G.add(ctx.water(w));
  const p = new Batch(); p.add(rod([0, 0.7, -2.5], [0, 2.5, -2.5], 0.16, 12), flat("#7d4a2c")).add(new THREE.TorusGeometry(0.17, 0.045, 8, 18).rotateX(Math.PI / 2).translate(0, 1.95, -2.5), flat("#b98a4e")); const post = new THREE.Group(); p.build(post); G.add(post); G.userData.post = post;
};

// ---------------------------------------------------------------- small places
const cell = (G: THREE.Group) => {
  const b = new Batch(); b.add(boxC(0, 2.4, -0.1, 12, 4.8, 0.2, 4), BRICK()).add(box(-6, -0.1, 0, 6, 0, 7), flat("#a77a52"));
  for (let i = 0; i < 40; i++) b.add(boxC(-3.4 + ((i * 53) % 68) / 10, 0.02, 0.5 + ((i * 31) % 40) / 10, 0.5, 0.02, 0.035).rotateY(0), flat(i % 2 ? "#e0b964" : "#c99a48"));
  b.add(boxC(1.15, 0.14, 2.3, 1.0, 0.1, 0.5), flat("#7a4729")); for (const s of [-1, 1]) b.add(boxC(1.15, 0.25, 2.3 + s * 0.25, 1.0, 0.26, 0.06), flat("#8a5433")).add(boxC(1.15 + s * 0.5, 0.25, 2.3, 0.06, 0.26, 0.54), flat("#8a5433"));
  b.add(rod([-2.15, 3.55, 0], [-2.15, 3.55, 0.5], 0.035, 8), flat("#4d4650")).add(boxC(-2.15, 3.15, 0.5, 0.3, 0.42, 0.3), glow("#ffc86a", 1.7)).add(boxC(-2.15, 3.4, 0.5, 0.38, 0.07, 0.38), flat("#4d4650")).add(boxC(-2.15, 2.92, 0.5, 0.38, 0.06, 0.38), flat("#4d4650")); b.build(G);
};
const desk = (G: THREE.Group) => {
  const b = new Batch(); b.add(boxC(0, -0.1, 0, 9, 0.2, 4.6), WOOD()).add(box(-9, -3, -5, 9, 9, -4.8), flat("#6f4a3a")).add(boxC(0, -2.9, 0, 24, 0.2, 14), flat("#5a3a2e"));
  for (let j = 0; j < 4; j++) { b.add(boxC(0, 1.2 + j * 1.55, -4.5, 12, 0.14, 0.8), flat("#8a5433")); for (let i = 0; i < 26; i++) { const h = 0.85 + ((i * 7 + j * 3) % 5) * 0.09; if ((i * 5 + j) % 11 === 0) continue; b.add(boxC(-5.4 + i * 0.43, 1.27 + j * 1.55 + h / 2, -4.45, 0.34, h, 0.6), flat(["#8c3b32", "#2f5f6a", "#a9762f", "#4a5a3a", "#6a4560"][(i * 3 + j) % 5])); } }
  b.add(new THREE.CylinderGeometry(0.34, 0.4, 0.14, 24).translate(-2.1, 0.07, -0.9), flat(C.bronze)).add(rod([-2.1, 0.1, -0.9], [-2.1, 0.9, -0.9], 0.07, 12), flat("#f6ecd2")).add(new THREE.SphereGeometry(0.09, 12, 10).scale(0.8, 1.9, 0.8).translate(-2.1, 1.1, -0.9), glow("#ffc86a", 2.2)); b.build(G);
};
const saigon = (G: THREE.Group) => {
  const b = new Batch(); b.add(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), flat("#9dbb5c")).add(new THREE.CircleGeometry(17, 48).rotateX(-Math.PI / 2).translate(0, 0.02, 0), flat("#dcc088"));
  b.add(boxC(0, 2.6, -46, 130, 5.2, 4, 4), BRICK()).add(boxC(0, 5.3, -46, 131, 0.5, 5), CAP()); for (let i = -7; i <= 7; i++) { b.add(boxC(i * 8, 5.9, -44.2, 3.6, 0.9, 0.7), CAP()); tree(b, i * 6.3 + 2, 0, -31 - (i % 3) * 2, { kind: i % 3 ? "areca" : "round", s: 0.95, seed: i }); }
  grove(b, [-30, 0, -24], [-26, 0, 18], 6, { seed: 2 }); grove(b, [30, 0, -24], [26, 0, 18], 6, { seed: 7 }); b.build(G);
  const p = new Batch(); p.add(rod([0, -0.1, 0], [0, 1.75, 0], 0.17, 12), flat("#7d4a2c")).add(new THREE.TorusGeometry(0.18, 0.05, 8, 18).rotateX(Math.PI / 2).translate(0, 1.3, 0), flat("#b98a4e")); const post = new THREE.Group(); p.build(post); G.add(post); G.userData.post = post;
};
const house = (G: THREE.Group) => {
  const b = new Batch(), straw = flat("#c29a48"), straw2 = flat("#d9b25c"); b.add(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), flat("#7f9a4e")).add(boxC(0, 0.01, 2, 13, 0.04, 9), flat("#cfae78"));
  b.add(boxC(0, 1.9, -1.2, 8.4, 3.8, 2.0), flat("#e2c594")); for (const x of [-4.1, -1.4, 1.4, 4.1]) b.add(rod([x, 0, -0.1], [x, 3.8, -0.1], 0.09, 8), flat("#a97b42")); b.add(boxC(0, 3.78, -0.1, 8.6, 0.16, 0.2), flat("#a97b42"));
  for (let i = 0; i < 6; i++) b.add(boxC(0, 0, 0, 9.6 - i * 0.2, 0.3, 0.9).rotateX(0.62).translate(0, 3.85 + i * 0.36, 0.35 - i * 0.44), i % 2 ? straw : straw2);
  b.add(rod([-2.9, 0, 1.2], [-2.9, 1.5, 1.2], 0.05, 8), flat("#7d4a2c")).add(boxC(-2.9, 1.7, 1.2, 0.26, 0.36, 0.26), glow("#ffc86a", 1.8)).add(new THREE.ConeGeometry(0.27, 0.16, 4).rotateY(Math.PI / 4).translate(-2.9, 1.96, 1.2), flat("#4d3a30")); for (const [x, z, k] of [[-7, -3, "bamboo"], [7.4, -2.5, "areca"], [5.8, -6, "round"], [-5, -7, "areca"]] as const) tree(b, x, 0, z, { kind: k, s: 0.9 }); b.build(G);
};
/** two models on a stone slab; the Colosseum has four storeys of arches, its outer wall broken on one side */
const models = (G: THREE.Group) => {
  const b = new Batch(); b.add(boxC(0, -0.4, 0, 500, 0.8, 500), lam("hq:lawn2", () => ({ color: "#8fb565" }))).add(boxC(0, 0.06, -0.6, 11.6, 0.14, 9.6), flat("#e9dcbd")); b.build(G);
  const la = new THREE.Group(), vn = new THREE.Group(), dien = temple(), q = new Batch(), st = flat("#e3c99c"), st2 = flat("#cfae7c"), hole = flat("#6a4a3c"), N = 32;
  for (let f = 0; f < 4; f++) { const hi = 0.62; for (let i = 0; i < N; i++) { const a = (i / N) * TAU; if (f > 1 && a > 0.35 && a < 2.6) continue; const R = 2.25 - f * 0.05, x = Math.sin(a) * R, z = Math.cos(a) * R * 0.84, y = f * hi, yaw = Math.atan2(x, z * 1.4), put = (g: THREE.BufferGeometry) => g.rotateY(yaw).translate(x, y, z); q.add(put(boxC(0, hi / 2, 0, 0.47, hi, 0.22)), f % 2 ? st2 : st); if (f < 3) q.add(put(boxC(0, 0.22, 0.09, 0.2, 0.3, 0.1)), hole).add(put(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 14).rotateX(Math.PI / 2).translate(0, 0.37, 0.09)), hole); else q.add(put(boxC(0, 0.3, 0.09, 0.12, 0.14, 0.08)), hole); q.add(put(boxC(0, hi - 0.04, 0.04, 0.49, 0.08, 0.26)), st2); } }
  for (let k = 0; k < 4; k++) q.add(new THREE.CylinderGeometry(1.95 - k * 0.24, 1.95 - k * 0.24, 0.95 - k * 0.22, 40, 1, false).scale(1, 1, 0.82).translate(0, (0.95 - k * 0.22) / 2, 0), k % 2 ? st : st2); q.add(new THREE.CylinderGeometry(1.05, 1.05, 0.32, 40).scale(1, 1, 0.72).translate(0, 0.17, 0), flat("#e8b96a")); q.build(la);
  const inner = hoQuyenPart(0, () => true, true), kb = new Batch(); inner.scale.setScalar(0.083); kb.add(new THREE.CircleGeometry(23.3, 48).rotateX(-Math.PI / 2).translate(0, 0.3, 0), flat("#86bb4d")); kb.build(inner); vn.add(inner);
  dien.scale.setScalar(0.17); G.add(la, vn, dien); return { la, vn, dien };
};
// ---------------------------------------------------------------- temple of the war elephants (điện Voi Ré)
/** the compound facing +z: hall at the back, a small shrine with the stone elephant on either side, side halls, the wall with its screen, the triple gate */
const temple = (all = true) => {
  const g = new THREE.Group(), put = (n: string, x: number, z: number, deg = 0, y = 0) => { const o = hoQuyenPart(1, (q) => q === n); o.position.set(x, y, z); o.rotation.y = deg * RAD; g.add(o); return o; };
  put("VR_ChinhDien", 0, -16);
  for (const s of [-1, 1]) { put("VR_MieuTuong", s * 9.4, -4); put("VR_TuongVoi", s * 9.4, -4.1, 0, 0.72); put("VR_TuongVoiChiTiet", s * 9.4, -4.1, 0, 0.72); put("VR_DoTho", s * 9.4, -2.96, 0, 0.67); put("VR_PhoiDien", s * 18.5, -6, -s * 90); }
  if (all) { put("VR_BinhPhong", 0, 7); put("VR_TamQuan", 0, 24); }
  return g;
};
const shrine = (G: THREE.Group) => {
  const b = new Batch(), go = new THREE.PlaneGeometry(240, 240).rotateX(-Math.PI / 2), uv = go.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 46, uv.getY(i) * 46); b.add(go, GRASS()).add(boxC(0, 0.01, -2.5, 2.6, 0.05, 15), PAVE());
  grove(b, [-34, 0, -30], [34, 0, -30], 15, { seed: 12, wide: 4 }); grove(b, [-30, 0, -22], [-30, 0, 20], 8, { seed: 3, wide: 3 }); grove(b, [30, 0, -22], [30, 0, 20], 8, { seed: 8, wide: 3 }); tree(b, -14, 0, -12.5, { kind: "round", s: 0.8 }); tree(b, 13.8, 0, -13.5, { kind: "round", s: 0.9, seed: 4 }); b.build(G); G.add(temple(false));
};
export type Places = { readonly dien: THREE.Group; readonly san: THREE.Group; readonly song: THREE.Group; readonly chuong: THREE.Group; readonly ban: THREE.Group; readonly sg: THREE.Group; readonly lang: THREE.Group; readonly mo: THREE.Group };

export const HO_QUYEN: SetDef = {
  id: "hoQuyen",
  preload: () => Promise.all([loadBanSocPropsModel(), loadHoQuyenModels()]).then(() => undefined),
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), mk = () => { const g = new THREE.Group(); G.add(g); return g; }, st: Places = { san: mk(), song: mk(), chuong: mk(), ban: mk(), sg: mk(), lang: mk(), mo: mk(), dien: mk() };
    const A = arena(st.san); river(st.song, ctx); cell(st.chuong); desk(st.ban); saigon(st.sg); house(st.lang); shrine(st.dien); const M = models(st.mo);
    const hills = new THREE.Group(); ctx.hills(hills, { r: 330, y: -2, color: "#6fa07c", seed: 15 }); G.add(hills);
    const story = buildHoQuyenStory(st, A, M);
    return {
      group: G, fogScale: 2.8,
      update: (t: number, p: SetParams) => {
        const q = p as HoQuyenParams, at = q.at ?? "san"; for (const [k, g] of Object.entries(st)) g.visible = k === at;
        hills.visible = at !== "ban" && at !== "chuong"; A.age(q.old ?? false); A.spin(q.spin ?? 0); A.build(q.build ? q.build(t) : 3); story.update(t, q);
      },
    };
  },
};
