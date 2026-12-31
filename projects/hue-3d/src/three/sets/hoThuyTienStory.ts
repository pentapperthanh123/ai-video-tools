// EP13: what HAPPENS at Hồ Thủy Tiên. hoThuyTien.ts holds the place (three Blender models, lake, pines); this file holds the
// people and events the voice talks about: money pouring in, the audience that comes and goes, riders on the slides, the sale,
// roots, breaking glass, crocodiles carried out, the press, a film crew, visitors, the demolished house, stone tiles, lamps.
// Everything is a pure function of the parameters (seconds or 0..1 shares given by the shot), never of a clock.
import * as THREE from "three";
import { NOINK } from "../engine/ink";
import { Batch, box, boxC, figure, flat, glow, rng, rod } from "../kit";
import { clamp01, lerp, smoother, type V3 } from "../spec";

export type StoryParams = {
  /** 0..1: the dragon and its aquarium come up out of the lake */
  readonly rise?: number;
  /** seconds since the first bundle of money was thrown */
  readonly cash?: number;
  /** 0..1 share of the seats taken */
  readonly seats?: number;
  /** clock of the riders on the slides (absent = nobody) */
  readonly riders?: number;
  /** fish in front of the tanks */
  readonly fish?: boolean;
  /** 0..1: the park changes hands in front of the gate */
  readonly deal?: number;
  /** 0..1: roots climb the slides */
  readonly roots?: number;
  /** seconds since the pane broke (negative = still whole) */
  readonly shatter?: number;
  /** clock of the crocodiles (absent = they lie still) */
  readonly crawl?: number;
  /** seconds since the rangers lifted the cage (absent = no rangers) */
  readonly haul?: number;
  /** people on their way; clock in seconds, n = how many */
  readonly visitors?: { readonly t: number; readonly n: number; readonly on: "bridge" | "ring"; readonly who: "local" | "tourist" };
  /** reporters with cameras on the bank */
  readonly press?: boolean;
  /** dancers and a camera on the bridge */
  readonly film?: number;
  /** 0..1: an airliner crosses the sky */
  readonly plane?: number; readonly planeDrop?: number;
  /** seconds since the ball hit the old house (negative = it is still swinging in) */
  readonly wreck?: number;
  /** 0..1: the stone path is laid round the lake, from the west bank to the east */
  readonly tiles?: number;
  /** 0..1: the lamps come on one after the other */
  readonly lamps?: number;
  /** seconds since somebody began to climb the dragon */
  readonly climb?: number;
  /** two people inside the dragon's mouth */
  readonly jaw?: boolean;
};

const DEG = Math.PI / 180, TAU = Math.PI * 2;
const ball = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 12) => new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.75))).scale(sx, sy, sz).translate(x, y, z);

// ---------------------------------------------------------------- people
type Look = { readonly coat: string; readonly pants: string; readonly skin: string; readonly hair: string; readonly hat?: "cap" | "nonla" | "wide" | "helmet"; readonly hatCol?: string; readonly pack?: string; readonly cam?: boolean; readonly tie?: string; readonly long?: boolean };
const LOCALS: readonly Look[] = [
  { coat: "#d9583f", pants: "#38405a", skin: "#e0b48a", hair: "#241c1a" }, { coat: "#f1ece2", pants: "#38405a", skin: "#ecc9a2", hair: "#241c1a", hat: "nonla" },
  { coat: "#3f7fb8", pants: "#2e2f3a", skin: "#d9a878", hair: "#1f1816" }, { coat: "#e8b23c", pants: "#5b4a3a", skin: "#f0cfa8", hair: "#241c1a", long: true },
  { coat: "#5b3f8c", pants: "#f1ece2", skin: "#ecc9a2", hair: "#241c1a", hat: "nonla" }, { coat: "#4f9a63", pants: "#38405a", skin: "#e0b48a", hair: "#241c1a", hat: "cap", hatCol: "#e2453c" },
  { coat: "#f0a7b4", pants: "#fbf3e6", skin: "#f5d3b0", hair: "#3a2620", long: true }, { coat: "#2f8a8a", pants: "#2e2f3a", skin: "#d9a878", hair: "#1f1816" },
];
const TOURISTS: readonly Look[] = [
  { coat: "#e8b23c", pants: "#7a6a4a", skin: "#f7d3b4", hair: "#d8a441", pack: "#c8372d", cam: true }, { coat: "#3f9a9a", pants: "#4a5a7a", skin: "#f5cda8", hair: "#a8542a", pack: "#2f5f9e", long: true },
  { coat: "#f1ece2", pants: "#4a5a7a", skin: "#8a5a3c", hair: "#1f1816", pack: "#e07a2a", hat: "cap", hatCol: "#3f7fb8" }, { coat: "#d9583f", pants: "#c9b890", skin: "#f7d3b4", hair: "#6a4630", pack: "#3f7a4a", hat: "wide", hatCol: "#c9a86a", cam: true },
  { coat: "#7b5ac9", pants: "#38405a", skin: "#f0cfa8", hair: "#241c1a", pack: "#e8b23c", long: true }, { coat: "#5a8f4a", pants: "#7a6a4a", skin: "#f7d3b4", hair: "#e6c069", pack: "#5b4a3a", hat: "wide", hatCol: "#8a7a5a" },
];
const RANGER: Look = { coat: "#4f7a3e", pants: "#3a5a34", skin: "#d9a878", hair: "#1f1816", hat: "wide", hatCol: "#6a8a4a" };
const SELLER: Look = { coat: "#4a5a7a", pants: "#2e3346", skin: "#e0b48a", hair: "#241c1a", tie: "#c8372d" };
const BUYER: Look = { coat: "#6a4a3a", pants: "#3a2f2c", skin: "#ecc9a2", hair: "#1f1816", tie: "#e8b23c" };

const trunkOf = (b: Batch, o: Look, m?: THREE.Matrix4) => {
  const prof = [[0.001, 0.74], [0.195, 0.76], [0.186, 0.92], [0.184, 1.12], [0.174, 1.23], [0.145, 1.295], [0.068, 1.32]];
  b.add(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 16).scale(1.06, 1, 0.86), figure(o.coat), m);
  b.add(rod([0, 1.28, 0], [0, 1.42, 0], 0.06, 8), figure(o.skin), m).add(ball(0.19, 0, 1.55, 0, 0.98, 1.06, 0.98, 14), figure(o.skin), m);
  b.add(new THREE.SphereGeometry(0.202, 14, 8, 0, TAU, 0, Math.PI * 0.46).scale(1.02, 1.06, 1.04).rotateX(-0.34).translate(0, 1.55, 0), figure(o.hair), m);
  if (o.long) b.add(ball(0.17, 0, 1.4, -0.12, 1.02, 1.6, 0.5), figure(o.hair), m);
  for (const s of [-1, 1]) b.add(ball(0.021, s * 0.068, 1.57, 0.184, 1, 1.25, 0.55, 8), figure("#1d1b22", 0), m);
  b.add(new THREE.TorusGeometry(0.036, 0.008, 5, 10, Math.PI).rotateZ(Math.PI).translate(0, 1.5, 0.186), figure("#1d1b22", 0), m);
  if (o.hat === "nonla") b.add(new THREE.ConeGeometry(0.4, 0.25, 20).translate(0, 1.76, 0), figure("#e3bb62"), m);
  if (o.hat === "cap" || o.hat === "helmet") b.add(new THREE.SphereGeometry(0.212, 14, 8, 0, TAU, 0, Math.PI * 0.5).translate(0, 1.58, 0), figure(o.hatCol!), m).add(boxC(0, 1.585, 0.2, 0.26, 0.025, 0.2), figure(o.hatCol!), m);
  if (o.hat === "wide") b.add(new THREE.CylinderGeometry(0.33, 0.35, 0.03, 20).translate(0, 1.63, 0), figure(o.hatCol!), m).add(new THREE.CylinderGeometry(0.16, 0.2, 0.17, 16).translate(0, 1.72, 0), figure(o.hatCol!), m);
  if (o.pack) b.add(box(-0.19, 0.84, -0.42, 0.19, 1.38, -0.15), figure(o.pack), m).add(boxC(0, 1.0, -0.46, 0.26, 0.2, 0.08), figure("#3a3040"), m);
  if (o.tie) b.add(boxC(0, 1.1, 0.158, 0.06, 0.32, 0.03), figure(o.tie), m).add(boxC(0, 1.27, 0.13, 0.2, 0.05, 0.06), figure("#f6f2ea"), m);
};
/** walks, holds, waves; `arm` = [left, right] raise in degrees (0 = hanging, 90 = straight ahead, 170 = up) */
class Person {
  readonly group = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly arms: THREE.Group[] = [];
  constructor(o: Look, private readonly seed: number) {
    const b = new Batch();
    trunkOf(b, o); b.build(this.group);
    for (const s of [-1, 1]) {
      const l = new THREE.Group(), lb = new Batch(), a = new THREE.Group(), ab = new Batch();
      lb.add(rod([0, 0, 0], [0, -0.73, 0], 0.085, 8), figure(o.pants)).add(ball(0.085, 0, -0.745, 0.04, 0.95, 0.62, 1.45, 8), figure("#4a3426"));
      lb.build(l); l.position.set(s * 0.1, 0.8, 0);
      ab.add(rod([0, 0, 0], [0, -0.42, 0], 0.054, 8), figure(o.coat)).add(ball(0.05, 0, -0.47, 0, 1, 1, 1, 8), figure(o.skin));
      if (o.cam && s > 0) ab.add(boxC(0, -0.55, 0.05, 0.24, 0.12, 0.16), figure("#2a2730")).add(rod([0, -0.6, 0.05], [0, -0.72, 0.05], 0.05, 10), figure("#4a4652"));
      ab.build(a); a.position.set(s * 0.19, 1.23, 0);
      this.group.add(l, a); this.legs.push(l); this.arms.push(a);
    }
    this.group.visible = false;
  }
  at(t: number, p: V3, yaw: number, o: { walk?: boolean; arm?: readonly [number, number]; s?: number; lean?: number } = {}) {
    const g = this.group, ph = this.seed * 1.7, w = TAU * 1.5 * t + ph, sw = o.walk ? Math.sin(w) : 0, arm = o.arm ?? [0, 0], idle = 3 * Math.sin(1.9 * t + ph);
    g.visible = true; g.scale.setScalar(o.s ?? 1);
    g.position.set(p[0], p[1] + (o.walk ? 0.035 * Math.abs(Math.cos(w)) : 0), p[2]);
    g.rotation.set(0, yaw, 0); g.rotateX((o.lean ?? 0) * DEG);
    this.legs.forEach((l, i) => { l.rotation.x = (i ? -1 : 1) * 30 * DEG * sw; });
    this.arms.forEach((a, i) => { a.rotation.set(-(arm[i] + idle + (arm[i] ? 0 : (i ? 1 : -1) * 26 * sw)) * DEG, 0, (i ? 1 : -1) * 8 * DEG); });
  }
}

/** meshes of `src` cut into n pieces by a rule on the centre of every triangle; the pieces keep material and layer */
const cutUp = (src: THREE.Object3D, n: number, pieceOf: (x: number, y: number, z: number) => number): THREE.Group[] => {
  const out = Array.from({ length: n }, () => new THREE.Group());
  src.updateWorldMatrix(true, true);
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld), p = g.getAttribute("position"), lists: number[][] = Array.from({ length: n }, () => []);
    for (let i = 0; i < p.count; i += 3) lists[pieceOf((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)].push(i, i + 1, i + 2);
    lists.forEach((l, k) => {
      if (!l.length) return;
      const q = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv"]) {
        const a = g.getAttribute(name) as THREE.BufferAttribute | undefined;
        if (!a) continue;
        const arr = new Float32Array(l.length * a.itemSize);
        l.forEach((v, j) => { for (let c = 0; c < a.itemSize; c++) arr[j * a.itemSize + c] = a.array[v * a.itemSize + c]; });
        q.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize));
      }
      const e = new THREE.Mesh(q, m.material); e.layers.mask = m.layers.mask; e.castShadow = m.castShadow; e.receiveShadow = m.receiveShadow;
      out[k].add(e);
    });
  });
  return out;
};
/** puts the origin of a piece at `c`, so that it turns and grows round its own middle */
const pivot = (g: THREE.Group, c: V3) => { for (const m of g.children) (m as THREE.Mesh).geometry.translate(-c[0], -c[1], -c[2]); g.position.set(...c); return g; };

// ---------------------------------------------------------------- places of the Blender models (Three.js axes)
const SEAT = { x: -42, z: 2, y: 1.45 };
/** middle of the crocodiles in the dry pool */
export const CROCS: readonly V3[] = [[42.8, 1.8, 22.2], [48.6, 1.8, 21.2], [45.6, 1.8, 24.5]];
const CROC_YAW = [0.32, -1.18, 1.95];
const SLIDES: ReadonlyArray<ReadonlyArray<V3>> = [
  [[44.2, 10.7, 9], [41.8, 9.1, 10.8], [40.6, 7, 13.2], [41.5, 5, 15.4], [43.2, 3.2, 16.8], [43.8, 2.15, 17.9]],
  [[46, 10.7, 9], [46, 8.6, 11.2], [45.6, 6.2, 13.4], [46.4, 4.2, 15.4], [46, 2.65, 17.2], [46, 2.15, 18.2]],
  [[47.8, 10.7, 9], [50.2, 9, 10.8], [51.2, 6.8, 13.2], [50.2, 4.8, 15.4], [48.6, 3.1, 16.8], [48.2, 2.15, 17.9]],
];
const curveOf = (p: ReadonlyArray<V3>) => new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)));
const LANES = SLIDES.map(curveOf);
/** seat of a rider on slide i, u = 0 (tower) .. 1 (pool) and on over the water */
export const slideAt = (i: number, u: number): V3 => {
  const c = LANES[i], p = c.getPointAt(clamp01(u)), over = Math.max(0, u - 1);
  return [p.x, u > 1 ? 2.12 : p.y - 0.2, p.z + over * 7];
};
/** foot on the spiral stairs inside the dome: u = 0 (ground floor) .. 1 (under the neck), and the direction of the climb */
export const stairAt = (u: number): { readonly p: V3; readonly yaw: number } => {
  const f = (v: number): V3 => { const a = -0.7 + v * TAU * 1.85, r = 1.8 * (1 - 0.28 * v); return [Math.cos(a) * r, 1.88 + v * 8.35, -(0.2 + Math.sin(a) * r)]; };
  const p = f(u), q = f(u + 0.01);
  return { p, yaw: Math.atan2(q[0] - p[0], q[2] - p[2]) };
};
/** point of the dragon's head: right, forward, up (m) from the middle of the skull */
export const headAt = (right: number, fwd: number, up: number): V3 => [0.35 - 0.916 * right + 0.4 * fwd, 15.65 + up, 0.55 + 0.4 * right + 0.916 * fwd];
export const HEAD_YAW = Math.atan2(0.4, 0.916);
/** back of the dragon from the tail to the snout, for the line that measures it */
export const SPINE: readonly V3[] = [[12.6, 8.4, 1.2], [10.6, 7.2, 1.5], [8.6, 5.4, -0.2], [6.4, 4.8, -3.2], [3.2, 4.9, -6.2], [-1.6, 5.8, -6.5], [-5.4, 7, -4.4], [-7.4, 7.8, -1.2], [-7.2, 9.4, -0.3], [-5.9, 11.6, -0.3], [-4.2, 13.9, -0.4], [-2.2, 16, -0.5], [0, 17.8, 0.4], [1.2, 17.6, 2.8], [2.2, 17.3, 4.9]];
/** the old house on the north-east bank that is torn down */
export const HOUSE: V3 = [26, 3.6, -30];
/** front of the blue board over the gate: corners as read */
export const GATE_FACE: readonly V3[] = [[-28.6, 9.05, 45.35], [-20.4, 9.05, 45.35], [-20.4, 7.35, 45.35], [-28.6, 7.35, 45.35]];

const PANE = { a: 218.6 * DEG, el: 0.70, r: 6.12, y: 4.95 };
const paneAt = (da: number, de: number, r = PANE.r): THREE.Vector3 => {
  const a = PANE.a + da, e = PANE.el + de;
  return new THREE.Vector3(Math.cos(a) * Math.cos(e) * r, PANE.y + Math.sin(e) * r, -Math.sin(a) * Math.cos(e) * r);
};
export const PANE_AT: V3 = paneAt(0, 0).toArray();

export type StoryNodes = { readonly rong: THREE.Object3D; readonly crocs: THREE.Object3D | null; readonly promenade: THREE.Object3D | null; readonly lamps: THREE.Object3D | null; readonly oldHouses: THREE.Object3D | null };

export const buildStory = (G: THREE.Group, nodes: StoryNodes) => {
  const R = rng(1302), root = new THREE.Group();
  G.add(root);
  const add = <T extends THREE.Object3D>(o: T, vis = false): T => { o.visible = vis; root.add(o); return o; };

  // ---- audience: 14 parties spread over the ten tiers, so that the stand can fill and empty
  const parties = Array.from({ length: 14 }, () => ({ g: add(new THREE.Group()), b: new Batch(), y: 0 }));
  for (let tier = 0; tier < 10; tier++) {
    const r = 6.55 + tier * 1.15, n = Math.floor((2.5 * r) / 0.92);
    for (let i = 0; i < n; i++) {
      const deg = 107 + (146 * (i + 0.5)) / n;
      if ([135, 180, 225].some((k) => Math.abs(deg - k) * DEG * r < 0.95) || R() < 0.06) continue;
      const a = deg * DEG, x = SEAT.x + Math.cos(a) * r, z = SEAT.z - Math.sin(a) * r, y = SEAT.y + tier * 0.48 + 0.62, yaw = Math.atan2(SEAT.x + 5 - x, SEAT.z - z), L = LOCALS[Math.floor(R() * LOCALS.length)], p = parties[Math.floor(R() * 14)].b;
      const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
      p.add(new THREE.CylinderGeometry(0.16, 0.24, 0.62, 8).translate(0, 0.31, 0), figure(L.coat), m).add(boxC(0, 0.08, 0.26, 0.36, 0.16, 0.4), figure(L.pants), m).add(ball(0.2, 0, 0.8, 0, 1, 1.05, 1, 9), figure(L.skin), m);
      if (L.hat === "nonla") p.add(new THREE.ConeGeometry(0.4, 0.26, 12).translate(0, 1.0, 0), figure("#e3bb62"), m); else p.add(new THREE.SphereGeometry(0.215, 9, 6, 0, TAU, 0, Math.PI * 0.5).translate(0, 0.82, -0.02), figure(L.hair), m);
      if (R() < 0.3) for (const s of [-1, 1]) p.add(rod([s * 0.17, 0.5, 0], [s * 0.32, 1.05, 0.08], 0.05, 6), figure(L.coat), m);
    }
  }
  for (const p of parties) p.b.build(p.g, { cast: false });

  // ---- money: bundles that rain on the building site
  const cashG = add(new THREE.Group()), bundles = Array.from({ length: 90 }, (_, i) => {
    const g = new THREE.Group(), b = new Batch(), c = ["#5fae6a", "#4f9a8a", "#e0a848"][i % 3];
    b.add(boxC(0, 0, 0, 1.7, 0.62, 0.86), figure(c)).add(boxC(0, 0, 0, 0.44, 0.65, 0.89), figure("#fbf3e6")); b.build(g, { receive: false });
    cashG.add(g);
    const a = R() * TAU, r = 1.5 + 9.5 * Math.sqrt(R());
    return { g, x: Math.cos(a) * r, z: Math.sin(a) * r + 2, t0: i * 0.026 + R() * 0.12, rx: R() * 6, ry: R() * 6, sp: 2 + R() * 3 };
  });

  // ---- riders in rubber rings
  const riderG = add(new THREE.Group()), riders = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group(), b = new Batch(), L = LOCALS[(i * 3 + 1) % LOCALS.length], drop = new THREE.Matrix4().makeTranslation(0, -0.62, -0.08);
    b.add(new THREE.TorusGeometry(0.46, 0.17, 10, 22).rotateX(Math.PI / 2), figure(["#ff7a59", "#f6c445", "#fff6e6"][i % 3]));
    trunkOf(b, { ...L, hat: undefined }, drop);
    for (const s of [-1, 1]) b.add(rod([s * 0.12, 0.16, 0.05], [s * 0.17, 0.2, 0.72], 0.085, 8), figure(L.skin)).add(rod([s * 0.19, 0.6, -0.06], [s * 0.42, 1.12, 0.08], 0.052, 8), figure(L.coat)).add(ball(0.055, s * 0.43, 1.16, 0.09, 1, 1, 1, 8), figure(L.skin));
    b.build(g); riderG.add(g);
    return g;
  });
  const sprayM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#eafaff").multiplyScalar(1.1), transparent: true, opacity: 0.9 });
  const spray = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 5), sprayM); m.layers.set(NOINK); riderG.add(m); return m; });

  // ---- fish that swim before the tanks of the two open floors
  const fishG = add(new THREE.Group()), fish: Array<{ g: THREE.Group; a: number; r: number; y: number; s: number }> = [];
  for (const [y, r, n] of [[6.3, 4.45, 9], [8.9, 2.3, 5], [6.8, 3.6, 5]] as const) for (let k = 0; k < n; k++) {
    const g = new THREE.Group(), b = new Batch(), c = ["#ff8a3c", "#ffd34a", "#f2f7ff", "#ff6b7a"][(k + n) % 4];
    b.add(ball(0.2, 0, 0, 0, 0.5, 0.82, 1.45, 10), figure(c)).add(new THREE.ConeGeometry(0.17, 0.26, 4).scale(0.35, 1, 1).rotateX(Math.PI / 2).translate(0, 0, -0.38), figure(c)).add(ball(0.035, 0.09, 0.05, 0.17, 1, 1, 1, 6), figure("#1d1b22", 0)).add(ball(0.035, -0.09, 0.05, 0.17, 1, 1, 1, 6), figure("#1d1b22", 0));
    b.build(g, { cast: false }); fishG.add(g); fish.push({ g, a: (Math.PI * (k + 0.5)) / n, r, y: y + 0.4 * Math.sin(k * 2.1), s: k % 2 ? 1 : -1 });
  }

  // ---- the sale in front of the gate
  const dealG = add(new THREE.Group()), seller = new Person(SELLER, 1), buyer = new Person(BUYER, 2), deed = new THREE.Group();
  { const b = new Batch(); b.add(boxC(0, 0, 0, 0.42, 0.56, 0.05), figure("#fffaf0")).add(boxC(0, 0.12, 0.03, 0.3, 0.05, 0.01), figure("#4a5a7a")).add(boxC(0, 0.0, 0.03, 0.3, 0.05, 0.01), figure("#4a5a7a")).add(ball(0.07, 0.08, -0.16, 0.03, 1, 1, 0.3, 8), figure("#c8372d")); b.build(deed); }
  dealG.add(seller.group, buyer.group, deed);

  // ---- roots over the slides: tubes that are drawn from the ground up, with leaves
  const rootG = add(new THREE.Group()), rootM = [flat("#6e5238"), flat("#5a4530"), flat("#4d6a34")], leafM = [figure("#5a9c4a"), figure("#74b35c"), figure("#48853f")];
  const vines: Array<{ m: THREE.Mesh; n: number; t0: number }> = [], leaves: Array<{ m: THREE.Mesh; t0: number }> = [], leafGeo = ball(0.3, 0, 0, 0, 1.25, 0.6, 1, 8);
  for (let i = 0; i < 15; i++) {
    const lane = LANES[i % 3], from = 0.98 - (i % 5) * 0.07, to = 0.12 + R() * 0.25, turns = 2.2 + R() * 1.8, ph = R() * TAU, pts: THREE.Vector3[] = [];
    const foot = lane.getPointAt(from); pts.push(new THREE.Vector3(foot.x + (R() - 0.5) * 3, 1.5, foot.z + 0.6 * (R() - 0.5)));
    for (let k = 0; k <= 26; k++) { const v = k / 26, c = lane.getPointAt(lerp(from, to, v)), a = ph + v * turns * TAU, r = 0.86; pts.push(new THREE.Vector3(c.x + Math.cos(a) * r, c.y + Math.max(-0.75, Math.sin(a) * r), c.z)); }
    const cv = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(cv, 150, 0.13 - (i % 4) * 0.018, 6), m = new THREE.Mesh(g, rootM[i % 3]), t0 = (i % 5) * 0.07;
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; rootG.add(m); vines.push({ m, n: g.index!.count, t0 });
    for (let k = 0; k < 11; k++) { const u = 0.06 + 0.9 * ((k + R()) / 11), q = cv.getPointAt(u), l = new THREE.Mesh(leafGeo, leafM[(i + k) % 3]); l.position.copy(q).add(new THREE.Vector3((R() - 0.5) * 0.4, 0.12, (R() - 0.5) * 0.4)); l.rotation.set(R(), R() * 6, R()); l.castShadow = true; rootG.add(l); leaves.push({ m: l, t0: t0 + u * 0.62 }); }
  }

  // ---- a pane of the dome that breaks
  const glassG = add(new THREE.Group()), glassM = new THREE.MeshBasicMaterial({ color: "#c4f1ff", transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false }), shards: Array<{ m: THREE.Mesh; c: THREE.Vector3; v: THREE.Vector3; w: V3 }> = [];
  { const N = 6, wA = 0.2, wE = 0.44, j = (i: number, k: number) => (i === 0 || k === 0 || i === N || k === N ? [0, 0] : [(R() - 0.5) * 0.7, (R() - 0.5) * 0.7]), grid = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, k) => { const [da, de] = j(i, k); return paneAt(((i + da) / N - 0.5) * 2 * wA, ((k + de) / N - 0.5) * 2 * wE); }));
    const out = paneAt(0, 0).sub(new THREE.Vector3(0, PANE.y, 0)).normalize();
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) for (const tri of [[grid[i][k], grid[i + 1][k], grid[i + 1][k + 1]], [grid[i][k], grid[i + 1][k + 1], grid[i][k + 1]]]) {
      const c = tri[0].clone().add(tri[1]).add(tri[2]).divideScalar(3), g = new THREE.BufferGeometry().setFromPoints(tri.map((q) => q.clone().sub(c))); g.computeVertexNormals();
      const m = new THREE.Mesh(g, glassM); m.position.copy(c); glassG.add(m);
      const side = c.clone().sub(paneAt(0, 0)); shards.push({ m, c, v: out.clone().multiplyScalar(3.5 + R() * 6).add(side.multiplyScalar(2.2)).add(new THREE.Vector3(0, 1.5 + R() * 2.5, 0)), w: [(R() - 0.5) * 14, (R() - 0.5) * 14, (R() - 0.5) * 14] });
    } }

  // ---- crocodiles one by one, the cage and the rangers
  const crocs = nodes.crocs ? cutUp(nodes.crocs, 3, (x, _y, z) => { let best = 0, d = 1e9; CROCS.forEach((c, i) => { const a = CROC_YAW[i], dx = x - c[0], dz = -(z - c[2]), u = Math.abs(dx * Math.sin(a) - dz * Math.cos(a)), v = Math.abs(dx * Math.cos(a) + dz * Math.sin(a)), q = Math.min(Math.hypot(u, v * 2.4), Math.hypot(v, u * 2.4)); if (q < d) { d = q; best = i; } }); return best; }).map((g, i) => pivot(g, CROCS[i])) : [];
  for (const c of crocs) add(c);
  const haulG = add(new THREE.Group()), cage = new THREE.Group(), rangers = Array.from({ length: 4 }, (_, i) => new Person(RANGER, i));
  { const b = new Batch(), bar = figure("#e8a63c"), dark = figure("#3a5a34");
    b.add(boxC(0, 0.1, 0, 5.4, 0.16, 2.0), dark).add(boxC(0, 1.62, 0, 5.4, 0.12, 2.0), dark);
    for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) b.add(rod([-2.62 + i * 0.582, 0.14, s * 0.94], [-2.62 + i * 0.582, 1.6, s * 0.94], 0.05, 7), bar);
    for (let i = 1; i < 4; i++) for (const s of [-1, 1]) b.add(rod([s * 2.62, 0.14, -0.94 + i * 0.47], [s * 2.62, 1.6, -0.94 + i * 0.47], 0.05, 7), bar);
    for (const s of [-1, 1]) b.add(rod([-3.6, 1.05, s * 1.06], [3.6, 1.05, s * 1.06], 0.07, 8), figure("#8a5f3a"));
    b.build(cage); haulG.add(cage, ...rangers.map((r) => r.group)); }

  // ---- visitors
  const locals = Array.from({ length: 16 }, (_, i) => new Person(LOCALS[i % LOCALS.length], i)), tourists = Array.from({ length: 30 }, (_, i) => new Person(TOURISTS[i % TOURISTS.length], i + 20));
  for (const p of [...locals, ...tourists]) root.add(p.group);

  // ---- press and film crew
  const tripod = (b: Batch, x: number, y: number, z: number, s = 1) => {
    for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.5; b.add(rod([x + Math.cos(a) * 0.42 * s, y, z + Math.sin(a) * 0.42 * s], [x, y + 1.25 * s, z], 0.035 * s, 6), figure("#2a2730")); }
    b.add(boxC(x, y + 1.42 * s, z, 0.34 * s, 0.32 * s, 0.62 * s), figure("#3a3644")).add(rod([x, y + 1.42 * s, z - 0.3 * s], [x, y + 1.42 * s, z - 0.58 * s], 0.12 * s, 12), figure("#55505f")).add(ball(0.05 * s, x + 0.12 * s, y + 1.62 * s, z + 0.2 * s), glow("#ff3b30", 2));
  };
  const PRESS_X = [-3.4, -1.3, 1.2, 3.3], pressG = add(new THREE.Group()), reporters = PRESS_X.map((_, i) => new Person({ ...TOURISTS[(i * 2 + 1) % 6], pack: undefined, coat: ["#c9b890", "#4a5a7a", "#8a6a44", "#5a7a5a"][i] }, 60 + i));
  { const b = new Batch(); PRESS_X.forEach((x) => tripod(b, x, 1.57, 35.7, 1.15)); b.build(pressG); pressG.add(...reporters.map((r) => r.group)); }
  const filmG = add(new THREE.Group()), dancers = Array.from({ length: 5 }, (_, i) => new Person({ coat: ["#f04f78", "#f6c445", "#3fc1c9", "#f6c445", "#3fc1c9"][i], pants: "#2a2440", skin: "#f5d3b0", hair: ["#f0e0ff", "#241c1a", "#241c1a", "#a8542a", "#241c1a"][i], long: i % 2 === 0 }, 70 + i)), filmer = new Person({ ...TOURISTS[2], pack: undefined }, 80);
  { const b = new Batch(); tripod(b, 0, 1.65, 28.8, 1.25);
    for (const s of [-1, 1]) { b.add(rod([s * 1.35, 1.65, 25.4], [s * 1.35, 4.7, 25.4], 0.05, 8), figure("#2a2730")).add(boxC(s * 1.35, 4.8, 25.3, 0.8, 0.5, 0.22), figure("#3a3644")).add(boxC(s * 1.35, 4.8, 25.17, 0.68, 0.38, 0.04), glow("#ffe9b0", 2.1)); }
    b.build(filmG); filmG.add(...dancers.map((d) => d.group), filmer.group);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(3.4, 30).rotateX(-Math.PI / 2).scale(0.46, 1, 1.25), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd9a0"), transparent: true, opacity: 0.55, depthWrite: false })); floor.position.set(0, 1.69, 22); floor.layers.set(NOINK); filmG.add(floor); }
  const beams = [[-8.6, "#ff5fa2", 0.32], [-5.4, "#5fd4ff", 0.12], [5.4, "#ffd35f", -0.12], [8.6, "#a77bff", -0.32]].map(([x, c, lean], i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.16, 27, 20, 1, true).translate(0, 13.5, 0), new THREE.MeshBasicMaterial({ color: c as string, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    m.position.set(x as number, 1.8, 8.4 - Math.abs(x as number) * 0.35); m.layers.set(NOINK); filmG.add(m);
    return { m, lean: lean as number, i };
  });

  // ---- airliner
  const plane = add(new THREE.Group());
  { const b = new Batch(), w = flat("#f6f8fb"), c = flat("#2f6fb5"), prof = [[0.02, -9], [0.7, -7.6], [1.15, -5], [1.2, 5], [0.95, 7.2], [0.5, 8.5], [0.02, 9]];
    b.add(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 18).rotateX(Math.PI / 2), w);
    const wing = (L: number, r: number, tip: number, sw: number) => { const s = new THREE.Shape(); s.moveTo(0, r); s.lineTo(L, r - sw); s.lineTo(L, r - sw - tip); s.lineTo(0, -r); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }).rotateX(Math.PI / 2); };
    for (const s of [1, -1]) { const f = new THREE.Matrix4().makeScale(1, 1, 1); if (s < 0) f.makeRotationZ(Math.PI); b.add(wing(9, 1.9, 1.1, 5.2), w, f.clone().multiply(new THREE.Matrix4().makeTranslation(0, s * -0.3, 0.4))).add(wing(3.6, 0.9, 0.6, 2), c, f.clone().multiply(new THREE.Matrix4().makeTranslation(0, s * 0.35, -7.4))); b.add(rod([s * 3.4, -0.95, 0.2], [s * 3.4, -0.95, 2.6], 0.52, 14), c); }
    b.add(wing(3.3, 1.1, 0.8, 1.9), c, new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(0, 0.7, -7.2)); // fin
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) b.add(boxC(s * 1.16, 0.3, -5 + i * 0.95, 0.1, 0.32, 0.36), flat("#33506e"));
    b.add(boxC(0, 0.52, 7.2, 1.35, 0.34, 0.7), flat("#33506e")); b.build(plane, { receive: false }); }

  // ---- the old house and the ball that hits it
  const wreckG = add(new THREE.Group()), arm = new THREE.Group(), debris: Array<{ m: THREE.Mesh; v: THREE.Vector3; w: V3; c: THREE.Vector3 }> = [];
  { const b = new Batch(); b.add(rod([0, 0, 0], [0, -12, 0], 0.09, 8), flat("#3a3644")).add(ball(1.35, 0, -13.1, 0, 1, 1, 1, 22), flat("#5a4a52")).add(new THREE.TorusGeometry(1.36, 0.13, 8, 26).rotateX(Math.PI / 2).translate(0, -13.1, 0), flat("#e8a63c")); b.build(arm);
    arm.position.set(HOUSE[0], 17.4, HOUSE[2] + 1.2); wreckG.add(arm);
    for (let i = 0; i < 44; i++) { const s = 0.35 + R() * 0.85, m = new THREE.Mesh(new THREE.BoxGeometry(s, s * (0.4 + R() * 0.5), s * 0.8), [flat("#d8d2c4"), flat("#c96a45"), flat("#a39d92")][i % 3]); m.castShadow = true; wreckG.add(m);
      debris.push({ m, c: new THREE.Vector3(HOUSE[0] + (R() - 0.5) * 6.4, 2.2 + R() * 4.4, HOUSE[2] + (R() - 0.5) * 4.4), v: new THREE.Vector3((R() - 0.25) * 9, 2 + R() * 6, R() * 7), w: [(R() - 0.5) * 12, (R() - 0.5) * 12, (R() - 0.5) * 12] }); } }
  const houseE = nodes.oldHouses ? cutUp(nodes.oldHouses, 2, (x) => (x > 0 ? 1 : 0)) : [];
  if (houseE[1]) add(pivot(houseE[1], [HOUSE[0], 1.5, HOUSE[2]]));

  // ---- stone path in 64 slabs, lamps one by one (angle 0 = south bank, + = east)
  const angOf = (x: number, z: number) => Math.atan2(x, z), SLABS = 64;
  const slabs = nodes.promenade ? cutUp(nodes.promenade, SLABS, (x, _y, z) => Math.min(SLABS - 1, Math.floor(((angOf(x, z) + Math.PI) / TAU) * SLABS))) : [];
  for (const s of slabs) add(s);
  const LAMP_DEG = Array.from({ length: 8 }, (_, i) => -140 + i * 14), lampPos = LAMP_DEG.map((d): V3 => [Math.cos(d * DEG) * 35.1, 1.55, -Math.sin(d * DEG) * 35.1]);
  const lampsG = nodes.lamps ? cutUp(nodes.lamps, 8, (x, _y, z) => { let k = 0, d = 1e9; lampPos.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[2] - z); if (q < d) { d = q; k = i; } }); return k; }).map((g, i) => pivot(g, lampPos[i])) : [];
  for (const l of lampsG) add(l);
  const poolM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd98a"), transparent: true, opacity: 0.34, depthWrite: false }), pools = lampPos.map((p) => { const m = new THREE.Mesh(new THREE.CircleGeometry(3.1, 28).rotateX(-Math.PI / 2), poolM); m.position.set(p[0] * 1.03, 1.6, p[2] * 1.03); m.layers.set(NOINK); return add(m); });
  const bulbs = lampPos.map((p) => { const m = new THREE.Mesh(ball(0.5, 0, 0, 0, 1, 0.42, 1), glow("#ffe2a0", 2.1)); m.position.set(p[0], 5.22, p[2]); m.layers.set(NOINK); return add(m); });

  // ---- somebody who climbs where it is forbidden, and two people in the mouth
  const climber = new Person(LOCALS[5], 90), up1 = new Person(LOCALS[3], 91), up2 = new Person(LOCALS[5], 92);
  root.add(climber.group, up1.group, up2.group);

  const hide = (l: readonly Person[]) => { for (const p of l) p.group.visible = false; };
  return {
    lampPos,
    update: (t: number, q: StoryParams) => {
      // the building comes up out of the water
      const rise = q.rise ?? 1;
      nodes.rong.position.y = rise >= 1 ? 0 : lerp(-21.5, 0, rise) + 0.1 * Math.sin(t * 38) * (rise > 0.01 && rise < 0.97 ? 1 : 0);

      cashG.visible = q.cash !== undefined;
      if (q.cash !== undefined) for (const b of bundles) { const u = q.cash - b.t0, y = 33 - 19 * Math.max(0, u) - 4 * Math.max(0, u) ** 2; b.g.visible = u > 0 && y > 0.1; b.g.position.set(b.x, y, b.z); b.g.rotation.set(b.rx + b.sp * u, b.ry + b.sp * u * 0.7, 0); }

      const seats = q.seats ?? 0;
      parties.forEach((p, i) => { const k = clamp01(seats * 14 - i); p.g.visible = k > 0.01; p.g.position.y = -1.5 * (1 - smoother(k)) + 0.05 * Math.abs(Math.sin(t * 5.2 + i * 1.3)) * (seats > 0.5 ? 1 : 0); });

      riderG.visible = q.riders !== undefined;
      if (q.riders !== undefined) {
        const c = q.riders;
        riders.forEach((g, i) => { const lane = i % 3, u = ((c * 0.52 + i * 0.29 + (i > 2 ? 0.16 : 0)) % 1.5), p = slideAt(lane, u), n = slideAt(lane, u + 0.02); g.visible = u < 1.45; g.position.set(...p); g.rotation.set(0, Math.atan2(n[0] - p[0], n[2] - p[2]), 0); g.rotateX(u < 1 ? Math.atan2(p[1] - n[1], Math.hypot(n[0] - p[0], n[2] - p[2])) * 0.8 : 0.05 * Math.sin(6 * c + i)); });
        spray.forEach((m, k) => { const lane = k % 3, e = slideAt(lane, 1.05), w = (c * 1.7 + k * 0.137) % 1, a = k * 2.4; m.position.set(e[0] + Math.cos(a) * (0.3 + 1.2 * w), 2.15 + 2.6 * w - 3.1 * w * w, e[2] + 0.3 + Math.sin(a) * (0.3 + 1.1 * w)); m.scale.setScalar(1.35 - w); });
      }

      fishG.visible = Boolean(q.fish);
      if (q.fish) for (const f of fish) { const a = f.a + 0.24 * Math.sin(t * 0.9 * f.s + f.a * 5), dir = Math.cos(t * 0.9 * f.s + f.a * 5) * f.s; f.g.position.set(Math.cos(a) * f.r, f.y + 0.12 * Math.sin(t * 2.2 + f.a * 9), -Math.sin(a) * f.r); f.g.rotation.set(0, Math.atan2(-Math.sin(a) * dir, -Math.cos(a) * dir), 0); }

      dealG.visible = q.deal !== undefined;
      if (q.deal !== undefined) { const k = smoother(q.deal), x = -24; seller.at(t, [x - 1.35, 1.56, 49.4], 0.95, { arm: [0, 78], s: 1.5 }); buyer.at(t, [x + 1.35, 1.56, 49.4], -0.95, { arm: [78, 0], s: 1.5 }); deed.position.set(x + lerp(-0.62, 0.62, k), 3.55 + 0.35 * Math.sin(Math.PI * k), 50.05); deed.rotation.set(-0.12, 0, 0.12 * Math.sin(t * 3)); deed.scale.setScalar(1.7); }

      rootG.visible = (q.roots ?? 0) > 0.005;
      if (rootG.visible) { const g = q.roots!; for (const v of vines) v.m.geometry.setDrawRange(0, Math.floor((v.n * clamp01((g - v.t0) / 0.68)) / 36) * 36); for (const l of leaves) l.m.scale.setScalar(Math.max(0.001, smoother((g - l.t0) / 0.14))); }

      glassG.visible = q.shatter !== undefined;
      if (q.shatter !== undefined) { const u = Math.max(0, q.shatter); for (const s of shards) { s.m.position.copy(s.c).addScaledVector(s.v, u); s.m.position.y -= 5.5 * u * u; s.m.rotation.set(s.w[0] * u, s.w[1] * u, s.w[2] * u); } }

      const own = q.crawl !== undefined || q.haul !== undefined;
      if (nodes.crocs && own) nodes.crocs.visible = false;
      crocs.forEach((c, i) => {
        c.visible = own && !(q.haul !== undefined && i === 2); c.scale.setScalar(1);
        const s = q.crawl ?? t, w = Math.sin(s * 3.4 + i * 2.1); c.position.set(...CROCS[i]); c.position.y += 0.05 * Math.abs(w); c.rotation.set(0, 0.1 * w, 0);
      });
      haulG.visible = q.haul !== undefined;
      if (q.haul !== undefined && crocs[2]) {
        const lift = smoother(q.haul / 0.35), x = 44.2 - 2.6 * smoother((q.haul - 0.25) / 2.4), z = 30.2, y = 1.5 + 0.55 * lift + 0.03 * Math.sin(t * 9), walk = q.haul > 0.3;
        cage.position.set(x, y, z);
        crocs[2].visible = true; crocs[2].scale.setScalar(0.92); crocs[2].position.set(x, y + 0.24, z); crocs[2].rotation.set(0, -CROC_YAW[2] + 0.05 * Math.sin(t * 7), 0);
        rangers.forEach((r, i) => { const s = i % 2 ? 1 : -1, e = i < 2 ? -1 : 1; r.at(t, [x + e * 3.25, 1.5, z + s * 1.42], -Math.PI / 2, { walk, arm: [38, 38], s: 1.35 }); });
      } else hide(rangers);

      hide(locals); hide(tourists);
      if (q.visitors) {
        const v = q.visitors, l = v.who === "local" ? locals : tourists;
        for (let i = 0; i < Math.min(v.n, l.length); i++) {
          const e = (i * 0.618) % 1;
          if (v.on === "bridge") { const run = 28, d = (i * (run / Math.min(v.n, l.length)) + v.t * 2.3 + e) % run; l[i].at(v.t, [((i * 7) % 3 - 1) * 0.92 + (e - 0.5) * 0.3, d < 2.4 ? 1.57 : 1.66, 38 - d], Math.PI + 0.1 * Math.sin(i), { walk: true, s: 1.28, arm: i % 5 === 0 ? [0, 118] : [0, 0] }); }
          else { const dir = i % 2 ? 1 : -1, r = i % 2 ? 36.7 : 39.2, a = (-46 + ((i * 92) / v.n) + dir * v.t * 2.1 + 6 * e) * DEG; l[i].at(v.t, [Math.sin(a) * r, 1.58, Math.cos(a) * r], a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2), { walk: true, s: 1.28, arm: i % 6 === 0 ? [150, 0] : [0, 0] }); }
        }
      }

      pressG.visible = Boolean(q.press);
      if (q.press) reporters.forEach((r, i) => r.at(t, [PRESS_X[i] + (i % 2 ? 0.62 : -0.62), 1.57, 36.7], Math.PI + (i % 2 ? 0.25 : -0.25), { arm: i % 2 ? [95, 60] : [60, 95], s: 1.3 }));

      filmG.visible = q.film !== undefined;
      if (q.film !== undefined) {
        const c = q.film * TAU * 1.05;
        dancers.forEach((d, i) => { const x = [0, -0.95, 0.95, -0.5, 0.5][i], z = [23.2, 21.4, 21.4, 19.8, 19.8][i], s = Math.sin(c + (i ? 0.35 : 0)); d.at(t, [x + 0.16 * s, 1.66 + 0.12 * Math.abs(s), z], 0.28 * s, { arm: [90 + 78 * s, 90 - 78 * s], s: 1.35 }); });
        for (const b of beams) b.m.rotation.set(-0.12, 0, b.lean + 0.16 * Math.sin(q.film * 2.6 + b.i * 1.4));
        filmer.at(t, [0.05, 1.66, 30.0], Math.PI, { arm: [82, 82], s: 1.35 });
      }

      plane.visible = q.plane !== undefined;
      if (q.plane !== undefined) { const k = clamp01(q.plane); plane.position.set(lerp(-26, 9, k), lerp(36, 25, k) - (q.planeDrop ?? 0), lerp(-30, 12, k)); plane.rotation.set(0.16, Math.atan2(35, 42), -0.18, "YXZ"); plane.scale.setScalar(0.92); }

      wreckG.visible = q.wreck !== undefined;
      if (houseE[1]) houseE[1].visible = q.wreck !== undefined;
      if (q.wreck !== undefined) {
        if (nodes.oldHouses) nodes.oldHouses.visible = false;
        const w = q.wreck, u = Math.max(0, w);
        arm.rotation.z = w < 0 ? -0.95 * Math.sin(clamp01(-w / 0.7) * (Math.PI / 2)) : 0.32 * Math.sin(u * 2.2);
        if (houseE[1]) { const k = smoother(u / 0.62); houseE[1].scale.set(1 + 0.1 * k, Math.max(0.02, 1 - 0.95 * k), 1 + 0.1 * k); houseE[1].rotation.set(0, 0, -0.12 * k); }
        for (const d of debris) { d.m.visible = w >= 0; d.m.position.copy(d.c).addScaledVector(d.v, u); d.m.position.y = Math.max(1.75, d.m.position.y - 9 * u * u); const r = Math.min(u, 0.9); d.m.rotation.set(d.w[0] * r, d.w[1] * r, d.w[2] * r); }
      }

      const laid = q.tiles;
      if (nodes.promenade && laid !== undefined) nodes.promenade.visible = false;
      slabs.forEach((s, i) => { // from both sides of the far bank to the front: slab 32 lies in the south
        s.visible = laid !== undefined;
        if (laid === undefined) return;
        const k = smoother((laid * 1.25 - i / SLABS) / 0.09); s.visible = k > 0.001; s.position.y = 2.6 * (1 - k); s.scale.setScalar(1);
      });

      const lit = q.lamps;
      if (nodes.lamps && lit !== undefined) nodes.lamps.visible = false;
      lampsG.forEach((l, i) => { const k = lit === undefined ? 0 : clamp01((lit * 1.15 - i / 8) / 0.1), on = k > 0.95; l.visible = lit !== undefined; l.scale.set(1, Math.max(0.02, smoother(k)), 1); pools[i].visible = bulbs[i].visible = on; });

      if (q.climb !== undefined) { const up = smoother(q.climb / 1.1), off = smoother((q.climb - 1.75) / 0.5); climber.at(t, [lerp(-5.6, -5.9, up), lerp(2.6, 5.6, up) - 3.4 * off, lerp(5.6, 4.6, up) + 1.1 * off], off > 0.1 ? 0.2 : 2.7, { arm: off > 0.1 ? [20, 20] : [150 + 22 * Math.sin(t * 9), 150 - 22 * Math.sin(t * 9)], s: 1.35, walk: up < 1 && off < 0.05 }); }
      else hide([climber]);
      if (q.jaw) { up1.at(t, headAt(-0.36, 3.0, -1.25), HEAD_YAW, { arm: [0, 150 + 14 * Math.sin(t * 7)], s: 0.86 }); up2.at(t, headAt(0.38, 2.7, -1.25), HEAD_YAW, { arm: [96, 96], s: 0.86 }); }
      else hide([up1, up2]);
    },
  };
};
