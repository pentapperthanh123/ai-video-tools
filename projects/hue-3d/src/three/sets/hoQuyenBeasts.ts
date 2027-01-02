// EP15 (Hổ Quyền): the tiger and the war elephant. The body, the legs and the tail of the tiger are lofts bent again every frame, so the
// skin never comes apart when it runs, leaps, swims or sits. Everything is a pure function of the pose. Metres, front = +z, feet at y = 0.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, figure, lam, rod } from "../kit";
import { clamp01, lerp } from "../spec";
import { makeElephant } from "./phatLichBeasts";
import { C } from "./phatLichKit";

const TAU = Math.PI * 2, INK = "#2a1d22", ORANGE = "#f08d2c", CREAM = "#fff0d4";
const ell = (rx: number, ry: number, rz: number, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(1, 24, 16).scale(rx, ry, rz).translate(x, y, z);

// ---------------------------------------------------------------- lofts
type Ring = { readonly x?: number; readonly y: number; readonly z: number; /** heading of the spine: 0 = +z, + = up */ readonly a: number; readonly rx: number; readonly ry: number };
/** closed skin over `rings` sections; u runs round the section from the belly, v along the spine */
const makeLoft = (rings: number, seg: number, mat: THREE.Material) => {
  const cols = seg + 1, n = rings * cols + 2, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx: number[] = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < rings; i++) for (let j = 0; j < cols; j++) { uv[(i * cols + j) * 2] = j / seg; uv[(i * cols + j) * 2 + 1] = i / (rings - 1); }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) { const a = i * cols + j, b = a + 1, c = a + cols, d = c + 1; idx.push(a, b, c, b, d, c); }
  const T = rings * cols, E = T + 1;
  uv.set([0.5, 0, 0.5, 1], T * 2);
  for (let j = 0; j < seg; j++) { idx.push(T, j + 1, j); idx.push(E, (rings - 1) * cols + j, (rings - 1) * cols + j + 1); }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  return {
    mesh,
    set: (at: (u: number, i: number) => Ring) => {
      for (let i = 0; i < rings; i++) {
        const q = at(i / (rings - 1), i), ca = Math.cos(q.a), sa = Math.sin(q.a), x = q.x ?? 0;
        for (let j = 0; j < cols; j++) { // from the belly (down) round the left side (+x)
          const w = (j / seg) * TAU - Math.PI / 2, c = Math.cos(w) * q.rx, s = Math.sin(w) * q.ry;
          pos.set([x + c, q.y + s * ca, q.z - s * sa], (i * cols + j) * 3);
        }
        if (i === 0) pos.set([x, q.y - sa * q.ry * 0.35, q.z - ca * q.ry * 0.35], T * 3);
        if (i === rings - 1) pos.set([x, q.y + sa * q.ry * 0.5, q.z + ca * q.ry * 0.5], E * 3);
      }
      g.getAttribute("position").needsUpdate = true; g.computeVertexNormals();
      const N = g.getAttribute("normal") as THREE.BufferAttribute; // no crease along the seam
      for (let i = 0; i < rings; i++) {
        const a = i * cols, b = a + seg, nx = N.getX(a) + N.getX(b), ny = N.getY(a) + N.getY(b), nz = N.getZ(a) + N.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
        N.setXYZ(a, nx / l, ny / l, nz / l); N.setXYZ(b, nx / l, ny / l, nz / l);
      }
      N.needsUpdate = true;
    },
  };
};
/** value of a table [u, v][] at u, smooth between its rows */
const tab = (T: ReadonlyArray<readonly [number, number]>, u: number) => {
  let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++;
  const k = clamp01((u - T[i][0]) / (T[i + 1][0] - T[i][0])); return lerp(T[i][1], T[i + 1][1], k * k * (3 - 2 * k));
};

// ---------------------------------------------------------------- wounds
// Cartoon wounds only: closed scratches and bruises. Nothing drips and nothing is open. Level 0..3, each level adds to the one before.
const SORE = "#8a2230", RAW = "#e0483c", BRUISE = "#8a5a9a";
type Ell = readonly [number, number, number, number, number, number];
/** first point of a union of ellipsoids [rx, ry, rz, x, y, z] met by the ray that comes in along -v towards p */
const hit = (S: readonly Ell[], p: THREE.Vector3, v: THREE.Vector3) => {
  const o = p.clone().addScaledVector(v, 6); let best = Infinity, n: THREE.Vector3 | null = null;
  for (const [a, b, c, x, y, z] of S) {
    const ox = (o.x - x) / a, oy = (o.y - y) / b, oz = (o.z - z) / c, dx = -v.x / a, dy = -v.y / b, dz = -v.z / c, A = dx * dx + dy * dy + dz * dz, H = ox * dx + oy * dy + oz * dz, D = H * H - A * (ox * ox + oy * oy + oz * oz - 1);
    if (D < 0) continue; const k = (-H - Math.sqrt(D)) / A; if (k > 0 && k < best) { best = k; n = new THREE.Vector3((ox + dx * k) / a, (oy + dy * k) / b, (oz + dz * k) / c).normalize(); }
  }
  return n ? { p: o.addScaledVector(v, -best), n } : null;
};
type P3 = readonly [number, number, number];
const frame = (vw: P3) => { const v = new THREE.Vector3(...vw).normalize(), r = new THREE.Vector3(0, 1, 0).cross(v); if (r.lengthSq() < 1e-4) r.set(1, 0, 0); r.normalize(); return { v, r, u: v.clone().cross(r) }; };
/** a tapered stroke lying on the skin, seen from `vw`: centre c, angle in that view, half width w, raised by h */
const stroke = (S: readonly Ell[], vw: P3, c: P3, ang: number, len: number, w: number, h: number, bow = 0.08) => {
  const { v, r, u } = frame(vw), N = 16, pts: { p: THREE.Vector3; n: THREE.Vector3; k: number }[] = [];
  for (let i = 0; i <= N; i++) { const k = i / N, a = (k - 0.5) * len, q = bow * len * Math.sin(Math.PI * k), x = hit(S, new THREE.Vector3(...c).addScaledVector(r, a * Math.cos(ang) - q * Math.sin(ang)).addScaledVector(u, a * Math.sin(ang) + q * Math.cos(ang)), v); if (x) pts.push({ ...x, k }); }
  const pos: number[] = [], idx: number[] = [];
  pts.forEach((q, i) => {
    const T = pts[Math.min(pts.length - 1, i + 1)].p.clone().sub(pts[Math.max(0, i - 1)].p).normalize(), s = q.n.clone().cross(T).normalize(), W = w * Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, q.k))), 0.7);
    for (const [e, l] of [[-1, 0.15], [0, 1], [1, 0.15]] as const) { const z = q.p.clone().addScaledVector(s, e * W).addScaledVector(q.n, h * l + 0.0015); pos.push(z.x, z.y, z.z); }
    if (i) for (const e of [0, 1]) { const a = (i - 1) * 3 + e, b = i * 3 + e; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** n parallel scratches: a dark seam with a raw red line on it */
const rake = (b: Batch, S: readonly Ell[], vw: P3, c: P3, ang: number, len: number, w: number, n = 3, gap = w * 4.2) => {
  const { r, u } = frame(vw);
  for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap, q = new THREE.Vector3(...c).addScaledVector(r, -o * Math.sin(ang)).addScaledVector(u, o * Math.cos(ang)), L = len * (1 - 0.16 * Math.abs(i - (n - 1) / 2) - 0.07 * (i % 2)), C: P3 = [q.x, q.y, q.z]; b.add(stroke(S, vw, C, ang, L, w, w * 0.25), figure(SORE)).add(stroke(S, vw, C, ang, L * 0.84, w * 0.5, w * 0.62), figure(RAW)); }
};
/** a bruise: a soft-edged oval lying on the skin */
const bruise = (b: Batch, S: readonly Ell[], vw: P3, c: P3, rx: number, ry: number, color: string) => {
  const { v, r, u } = frame(vw), pos: number[] = [], idx: number[] = [], M = 24, put = (x: number, y: number) => { const q = hit(S, new THREE.Vector3(...c).addScaledVector(r, x).addScaledVector(u, y), v); if (!q) { const l = pos.length; pos.push(pos[l - 3] ?? 0, pos[l - 2] ?? 0, pos[l - 1] ?? 0); return; } q.p.addScaledVector(q.n, rx * 0.035); pos.push(q.p.x, q.p.y, q.p.z); };
  put(0, 0); for (const k of [0.5, 1]) for (let j = 0; j < M; j++) { const a = (j / M) * TAU, e = k * (1 + 0.09 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5)); put(Math.cos(a) * rx * e, Math.sin(a) * ry * e); }
  for (let j = 0; j < M; j++) { const a = 1 + j, d = 1 + ((j + 1) % M); idx.push(0, a, d, a, a + M, d, d, a + M, d + M); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); b.add(g, figure(color));
};
/** the same scratches painted on a texture, for the skins that bend */
const paintRake = (g: CanvasRenderingContext2D, x: number, y: number, ang: number, len: number, w: number, n = 3) => {
  for (const [col, kl, kw] of [[SORE, 1, 1], [RAW, 0.86, 0.48]] as const) { g.fillStyle = col; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * w * 4.4, L = (len * kl * (1 - 0.14 * Math.abs(i - (n - 1) / 2))) / 2; g.save(); g.translate(x - o * Math.sin(ang), y + o * Math.cos(ang)); g.rotate(ang); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -w * kw * 2 - L * 0.12, L, 0); g.quadraticCurveTo(0, w * kw * 2 - L * 0.12, -L, 0); g.fill(); g.restore(); } }
};
const paintSmudge = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, col: string) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0.2, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(0.7, col); q.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.55; g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };

// ---------------------------------------------------------------- coat
const coatTex = (L: number) => ctex(`hqCoat${L}`, 1024, 1024, (g, r) => {
  const S = 1024, gr = g.createLinearGradient(0, 0, S, 0);
  for (const [k, c] of [[0, CREAM], [0.13, CREAM], [0.2, "#f7b566"], [0.3, ORANGE], [0.5, "#e87f20"], [0.7, ORANGE], [0.8, "#f7b566"], [0.87, CREAM], [1, CREAM]] as const) gr.addColorStop(k, c);
  g.fillStyle = gr; g.fillRect(0, 0, S, S); g.fillStyle = INK;
  for (let i = 0; i < 12; i++) { // wedges that hang from the spine, left and right never quite level
    const y = S - (70 + i * 78);
    for (const s of [-1, 1]) {
      const len = S * (0.24 + 0.09 * r()), w = 15 + 9 * r(), dy = 24 + 26 * r(), y0 = y + (s > 0 ? 14 : 0), x0 = S / 2 - s * 6, X = (k: number) => x0 + s * len * k;
      g.beginPath(); g.moveTo(x0, y0 - w); g.quadraticCurveTo(X(0.5), y0 - w * 1.2 + dy * 0.2, X(1), y0 + dy); g.quadraticCurveTo(X(0.5), y0 + w * 1.25 + dy * 0.45, x0, y0 + w); g.fill();
      if (i % 2) { const b = S * (0.13 + 0.03 * r()), yb = y0 - 34; g.beginPath(); g.moveTo(s > 0 ? S : 0, yb - 7); g.quadraticCurveTo((s > 0 ? S : 0) - s * b * 0.6, yb - 10, (s > 0 ? S : 0) - s * b, yb - 20); g.quadraticCurveTo((s > 0 ? S : 0) - s * b * 0.6, yb + 9, s > 0 ? S : 0, yb + 9); g.fill(); }
    }
  }
  // wounds: shoulder (v 0.7) first, then the flank, then the haunch; x 0.25 = its left side, 0.75 = its right side
  const at = (u: number, v: number) => [u * S, (1 - v) * S] as const;
  if (L > 0) { paintRake(g, ...at(0.29, 0.62), 1.15, 170, 7); paintRake(g, ...at(0.71, 0.6), 1.95, 170, 7); }
  if (L > 1) { paintSmudge(g, ...at(0.24, 0.4), 84, 62, BRUISE); paintSmudge(g, ...at(0.77, 0.38), 84, 62, BRUISE); paintRake(g, ...at(0.3, 0.3), 0.5, 200, 8); paintRake(g, ...at(0.7, 0.28), 2.6, 200, 8); paintRake(g, ...at(0.47, 0.48), 1.3, 130, 6, 2); }
  if (L > 2) { paintSmudge(g, ...at(0.34, 0.74), 92, 50, "#8a6a42"); paintSmudge(g, ...at(0.66, 0.5), 110, 54, "#8a6a42"); paintRake(g, ...at(0.25, 0.47), 2.3, 190, 8); paintRake(g, ...at(0.75, 0.46), 0.9, 190, 8); paintRake(g, ...at(0.33, 0.13), 1.5, 150, 7, 2); paintRake(g, ...at(0.67, 0.13), 1.7, 150, 7, 2); paintRake(g, ...at(0.56, 0.7), 0.3, 120, 6, 2); }
});
const legTex = (L: number) => ctex(`hqLeg${L}`, 256, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#f6c486"); gr.addColorStop(0.3, "#f3a24c"); gr.addColorStop(0.7, ORANGE); gr.addColorStop(1, ORANGE);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 512); g.fillStyle = INK;
  for (let i = 0; i < 4; i++) for (const x of [0, 128, 256]) { const y = 120 + i * 92, o = x === 128 ? 30 : 0; g.beginPath(); g.ellipse(x, y + o, 46, 11, 0.08, 0, 7); g.fill(); }
  if (L > 1) { paintRake(g, 70, 215, 1.1, 80, 4, 2); paintRake(g, 196, 300, 2.0, 76, 4, 2); }
  if (L > 2) { paintRake(g, 186, 160, 1.0, 80, 4, 2); paintRake(g, 60, 350, 2.1, 70, 4, 2); }
});
const trunkTex = (L: number) => ctex(`hqTrunk${L}`, 256, 512, (g) => {
  g.fillStyle = "#a3aab6"; g.fillRect(0, 0, 256, 512); // v 0 = the root of the trunk; x 128 = its upper (front) side
  paintRake(g, 128, 400, 1.0, 84, 5); if (L > 1) { paintRake(g, 60, 330, 2.0, 70, 5, 2); paintRake(g, 196, 300, 1.2, 70, 5, 2); } if (L > 2) { paintRake(g, 128, 250, 2.1, 76, 5); paintRake(g, 40, 190, 1.2, 60, 4, 2); paintRake(g, 210, 170, 1.9, 60, 4, 2); }
});
const tailTex = () => ctex("hqTail", 64, 512, (g) => {
  g.fillStyle = ORANGE; g.fillRect(0, 0, 64, 512); g.fillStyle = INK; g.fillRect(0, 0, 64, 84); for (let i = 1; i < 6; i++) g.fillRect(0, 84 + i * 64, 64, 24);
});
const COAT = (L = 0) => lam(`hq:coat${L}`, () => ({ map: coatTex(L) }), 1, true), LEG = (L = 0) => lam(`hq:leg${L}`, () => ({ map: legTex(L) }), 1, true), TRUNK = (L: number) => (L ? lam(`hq:trunk${L}`, () => ({ map: trunkTex(L) }), 1, true) : figure("#a3aab6")), TAIL = () => lam("hq:tail", () => ({ map: tailTex() }), 1, true);

// ---------------------------------------------------------------- tiger
export type Gait = "stand" | "walk" | "run" | "leap" | "cling" | "swim" | "sit" | "lie" | "strain" | "crouch" | "roar";
export type Mood = "angry" | "sad" | "fear" | "dizzy" | "calm";
export type TigerPose = {
  readonly gait?: Gait; readonly mood?: Mood;
  /** jaw 0..1 */ readonly open?: number;
  /** head turned (rad, + = to its left) and raised (rad) against the line of the neck */ readonly look?: readonly [number, number];
  /** extra pitch of the whole body (rad, + = nose up) */ readonly pitch?: number;
  /** rope round the muzzle, collar round the neck */ readonly tied?: boolean; readonly collar?: boolean;
  /** hollow belly 0..1 */ readonly thin?: number;
  readonly fangs?: boolean; /** claws out (default: whenever it is angry) */ readonly claws?: boolean; readonly rate?: number;
  /** ears laid back 0..1 */ readonly ears?: number;
  /** wounds 0..3 */ readonly hurt?: number;
};
const LU = 0.4, LL = 0.37, PAW = 0.055;
/** [front upper, front lower, hind upper, hind lower] as world angles from straight down, + = backward; pitch; height of the hips */
type Stance = { readonly f: readonly [number, number]; readonly h: readonly [number, number]; readonly pitch: number; readonly y: number; readonly neck: number; readonly arch: number };
const REST: Stance = { f: [0.06, -0.05], h: [-0.3, 0.34], pitch: 0, y: 0.8, neck: 0.5, arch: 0.02 };
const STANCE: Readonly<Record<Gait, Stance>> = {
  stand: REST, walk: REST, run: { ...REST, neck: 0.3 }, swim: { ...REST, pitch: 0.2, neck: 0.5 },
  leap: { f: [-1.25, -1.35], h: [0.95, 0.75], pitch: 0, y: 0.8, neck: 0.25, arch: -0.06 },
  cling: { f: [-1.5, -0.75], h: [-0.55, 0.65], pitch: 0, y: 0.8, neck: 0.1, arch: 0.08 },
  sit: { f: [0.04, -0.04], h: [-1.35, 0.25], pitch: 0.5, y: 0.36, neck: 0.35, arch: 0.05 },
  lie: { f: [-1.25, -1.5], h: [-1.3, 1.1], pitch: 0, y: 0.3, neck: 0.25, arch: 0.02 },
  strain: { f: [-0.5, -0.35], h: [0.55, 0.75], pitch: 0.16, y: 0.69, neck: 0.3, arch: -0.02 },
  roar: { f: [-0.3, -0.16], h: [-0.62, 0.62], pitch: 0.05, y: 0.74, neck: 0.34, arch: -0.035 },
  crouch: { f: [0.75, -0.95], h: [-1.0, 0.85], pitch: -0.02, y: 0.56, neck: 0.25, arch: 0.05 },
};

export const makeTiger = () => {
  const group = new THREE.Group(), root = new THREE.Group(), head = new THREE.Group(), coat = figure(ORANGE), cream = figure(CREAM), ink = figure(INK), pink = figure("#d9695e");
  group.add(root);
  const body = makeLoft(30, 30, COAT()); root.add(body.mesh);
  // head: heavy brow, long square muzzle, ruff of pointed fur
  const h = new Batch(), ivory = figure("#fffaf0"), maw = figure("#5c1521"), tongue = figure("#e0655f");
  const spike = (r: number, l: number, at: readonly [number, number, number], to: readonly [number, number, number]) => { const d = new THREE.Vector3(...to).normalize(); return new THREE.ConeGeometry(r, l, 8).translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(...at); };
  h.add(ell(0.268, 0.225, 0.235), coat).add(ell(0.2, 0.06, 0.1, 0, 0.13, 0.14), coat).add(ell(0.112, 0.09, 0.19, 0, 0.005, 0.2), coat).add(ell(0.14, 0.09, 0.13, -0.11, -0.075, 0.12), cream).add(ell(0.14, 0.09, 0.13, 0.11, -0.075, 0.12), cream);
  h.add(ell(0.097, 0.07, 0.1, -0.06, -0.066, 0.285), cream).add(ell(0.097, 0.07, 0.1, 0.06, -0.066, 0.285), cream).add(ell(0.062, 0.036, 0.034, 0, -0.002, 0.378), pink).add(ell(0.014, 0.04, 0.02, 0, -0.05, 0.382), ink).add(ell(0.108, 0.045, 0.14, 0, -0.122, 0.19), maw);
  for (const s of [-1, 1]) {
    h.add(ell(0.075, 0.04, 0.04, s * 0.12, 0.15, 0.175), cream);
    for (let k = 0; k < 7; k++) { const a = 0.62 - k * 0.3, c = Math.cos(a), q = Math.sin(a), l = (0.15 + 0.05 * Math.sin(k * 2.4) ** 2) * (k > 4 ? 0.62 : 1); h.add(spike(0.075, l, [s * c * 0.2, q * 0.19 - 0.02, -0.02], [s * c, q - 0.12, -0.28]), k % 2 || k > 4 ? cream : coat); if (k < 5 && k % 2 === 0) h.add(spike(0.03, l * 0.5, [s * c * (0.2 + l * 0.52), q * 0.19 - 0.02 + (q - 0.12) * l * 0.52, 0.004 - l * 0.1], [s * c, q - 0.12, -0.28]), ink); }
    for (const [y, w] of [[0.03, 0.1], [-0.045, 0.11], [-0.12, 0.085]] as const) h.add(ell(w / 2, 0.016, 0.03).rotateZ(s * -0.3).rotateY(s * 0.95).translate(s * 0.222, y, 0.115), ink);
    for (const k of [0, 1, 2]) h.add(ell(0.009, 0.009, 0.009, s * (0.065 + k * 0.026), -0.055 - (k % 2) * 0.024, 0.378 - k * 0.014), ink);
    for (const k of [0, 1]) h.add(spike(0.03, 0.12, [s * 0.05, -0.16 + k * 0.01, 0.02 + k * 0.06], [s * 0.5, -1, 0.1]), cream);
  }
  // bars on the brow and the nape: painted on the skin, so they never stand up as a cap
  const SKULL: readonly Ell[] = [[0.268, 0.225, 0.235, 0, 0, 0], [0.2, 0.06, 0.1, 0, 0.13, 0.14], [0.112, 0.09, 0.19, 0, 0.005, 0.2], [0.14, 0.09, 0.13, -0.11, -0.075, 0.12], [0.14, 0.09, 0.13, 0.11, -0.075, 0.12], [0.097, 0.07, 0.1, -0.06, -0.066, 0.285], [0.097, 0.07, 0.1, 0.06, -0.066, 0.285]], FORE: P3 = [0, 1, 0.5];
  for (const [y, z, w] of [[0.215, 0.05, 0.24], [0.195, 0.115, 0.18], [0.16, 0.185, 0.12]] as const) h.add(stroke(SKULL, FORE, [0, y, z], 0, w, 0.0145, 0.003, -0.1), ink);
  h.add(stroke(SKULL, FORE, [0, 0.19, 0.115], Math.PI / 2, 0.2, 0.012, 0.003, 0), ink); for (const [y, w] of [[0.15, 0.2], [0.07, 0.27], [-0.02, 0.22]] as const) h.add(stroke(SKULL, [0, 0.35, -1], [0, y, -0.2], 0, w, 0.017, 0.003, 0.1), ink);
  h.build(head);
  const sores = [1, 2, 3].map((L) => { const g = new THREE.Group(), q = new Batch();
    if (L === 1) { rake(q, SKULL, [-1, 0.1, 0.75], [-0.2, -0.02, 0.1], 2.1, 0.17, 0.0085); rake(q, SKULL, [0.15, 1, 0.55], [0.01, 0.08, 0.27], 0.5, 0.15, 0.009, 1); }
    if (L === 2) { bruise(q, SKULL, [0.4, 0.1, 1], [0.128, 0.05, 0.19], 0.088, 0.082, BRUISE); rake(q, SKULL, [1, 0.35, 0.5], [0.215, 0.03, 0.06], 1.0, 0.18, 0.009); rake(q, SKULL, [-0.5, 1, 0.6], [-0.12, 0.17, 0.1], 1.9, 0.16, 0.0095, 2); rake(q, SKULL, [-0.35, 0, 1], [-0.105, -0.07, 0.33], 0.75, 0.13, 0.0085); rake(q, SKULL, [0.1, 0.55, 1], [-0.035, 0.07, 0.3], 2.3, 0.1, 0.008, 2); }
    if (L === 3) { rake(q, SKULL, [0.5, 1, 0.6], [0.13, 0.17, 0.1], 1.2, 0.15, 0.009, 2); rake(q, SKULL, [0.45, 0, 1], [0.1, -0.07, 0.3], 2.2, 0.12, 0.0085, 2); bruise(q, SKULL, [-1, 0.3, 0.5], [-0.2, 0.07, 0.06], 0.07, 0.055, BRUISE); rake(q, SKULL, [0.1, 0.5, -1], [0.05, 0.1, -0.2], 0.9, 0.2, 0.011); }
    q.build(g, { cast: false }); head.add(g); return g; });
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(), q = new Batch(); q.add(ell(0.088, 0.095, 0.035, 0, 0.05, 0), ink).add(ell(0.058, 0.062, 0.03, 0, 0.045, 0.018), cream); q.build(e); e.position.set(s * 0.18, 0.17, -0.03); head.add(e); return e; });
  const jaw = new THREE.Group(), jb = new Batch(), lowT = new THREE.Group(), lt = new Batch(); jb.add(ell(0.088, 0.042, 0.135, 0, -0.035, 0.125), cream).add(ell(0.07, 0.022, 0.115, 0, -0.006, 0.12), maw).add(ell(0.042, 0.016, 0.095, 0, 0.01, 0.115), tongue); jb.build(jaw);
  for (const s of [-1, 1]) { lt.add(spike(0.019, 0.085, [s * 0.054, -0.012, 0.215], [s * 0.1, 1, 0.1]), ivory); for (let k = 0; k < 2; k++) lt.add(spike(0.01, 0.03, [s * (0.012 + k * 0.022), -0.008, 0.238], [0, 1, 0]), ivory); } lt.build(lowT); jaw.add(lowT); const loll = new THREE.Mesh(ell(0.045, 0.014, 0.085).rotateX(1.05).translate(0.035, -0.045, 0.262), tongue); jaw.add(loll); jaw.position.set(0, -0.112, 0.1); head.add(jaw);
  const fangs = new THREE.Group(), fb = new Batch(); for (const s of [-1, 1]) { fb.add(spike(0.024, 0.135, [s * 0.068, -0.108, 0.318], [s * 0.05, -1, -0.12]), ivory); for (let k = 0; k < 3; k++) fb.add(spike(0.011, 0.036, [s * (0.01 + k * 0.018), -0.112, 0.35 - k * 0.005], [0, -1, 0]), ivory); for (let k = 0; k < 2; k++) fb.add(spike(0.014, 0.05, [s * 0.088, -0.108, 0.25 - k * 0.05], [0, -1, 0]), ivory); } fb.build(fangs); head.add(fangs);
  const snarl = new THREE.Group(), sb = new Batch(); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sb.add(new THREE.CapsuleGeometry(0.0085, 0.055 - k * 0.006, 4, 6).rotateZ(s * (0.95 - k * 0.12)).translate(s * (0.052 + k * 0.006), 0.062 - k * 0.032, 0.308 + k * 0.012), ink); sb.build(snarl); head.add(snarl);
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(geo, m); o.castShadow = false; head.add(o); return o; };
  const eyes = [-1, 1].map((s) => { const w = mk(ell(0.056, 0.05, 0.024), figure("#ffd21f")), p = mk(ell(0.021, 0.027, 0.014), figure("#1d1519", 0)), c = mk(ell(0.009, 0.01, 0.006), figure("#ffffff")), b = mk(new THREE.CapsuleGeometry(0.021, 0.1, 4, 8).rotateZ(Math.PI / 2).translate(0, 0.006, 0), ink), d = mk(ell(0.078, 0.036, 0.034, 0, 0.032, -0.006), coat), u = mk(new THREE.CapsuleGeometry(0.009, 0.085, 4, 6).rotateZ(Math.PI / 2), ink), l = mk(new THREE.TorusGeometry(0.03, 0.008, 6, 16, 5), ink); return { s, w, p, c, b, d, u, l }; });
  const rope = new THREE.Group(), rb = new Batch(), cord = figure("#b98a4e");
  rb.add(new THREE.TorusGeometry(0.15, 0.019, 8, 28).scale(1, 0.84, 1).translate(0, -0.078, 0.265), cord).add(new THREE.TorusGeometry(0.155, 0.019, 8, 28).scale(1, 0.86, 1).translate(0, -0.078, 0.222), cord).add(ell(0.03, 0.03, 0.03, 0, 0.058, 0.265), cord);
  for (const s of [-1, 1]) rb.add(rod([s * 0.145, -0.07, 0.235], [s * 0.285, 0.0, -0.02], 0.016, 6), cord);
  rb.build(rope); head.add(rope);
  root.add(head);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 8, 30), cord); collar.castShadow = true; root.add(collar);
  // legs
  const legs = [[-0.155, 0], [0.155, 0], [-0.155, 1], [0.155, 1]].map(([x, hind]) => {
    const skin = makeLoft(14, 16, LEG()), paw = new THREE.Group(), q = new Batch(), claw = new THREE.Group(), cb = new Batch(); root.add(skin.mesh);
    q.add(ell(0.092, 0.062, 0.12, 0, 0, 0.045), cream); for (const k of [-1, 0, 1]) q.add(ell(0.032, 0.036, 0.034, k * 0.05, -0.012, 0.145 - Math.abs(k) * 0.014), cream); q.build(paw); paw.scale.setScalar(hind ? 1.1 : 1.22); root.add(paw);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) cb.add(spike(0.014, 0.075, [k * 0.036, 0.0, 0.165 - Math.abs(k) * 0.014], [k * 0.12, -0.42, 1]), ivory); cb.build(claw); paw.add(claw);
    return { x, hind: hind === 1, skin, paw, claw };
  });
  const hackle = Array.from({ length: 11 }, (_, i) => { const m = new THREE.Mesh(spike(0.042, 0.15, [0, 0, 0], [0, 1, -0.9]), i % 2 ? coat : ink); m.castShadow = false; root.add(m); return m; });
  const tail = makeLoft(20, 10, TAIL()); root.add(tail.mesh);
  const neckAt = new THREE.Vector3(), headAt = new THREE.Vector3(); let sore = 0;

  const pose = (t: number, o: TigerPose = {}) => {
    const gait = o.gait ?? "stand", S = STANCE[gait], hurt = o.hurt ?? 0, rate = o.rate ?? 1, w = t * (gait === "run" ? 13 : gait === "swim" ? 9 : 6) * rate, thin = o.thin ?? 0;
    const shake = gait === "strain" ? 0.012 * Math.sin(t * 47) : 0, breathe = 0.008 * Math.sin(t * (gait === "strain" ? 9 : 3.2));
    const bob = gait === "run" ? 0.07 * Math.sin(w) : gait === "walk" ? 0.018 * Math.sin(w * 2) : gait === "swim" ? 0.03 * Math.sin(w) : 0;
    const pitch = S.pitch + (o.pitch ?? 0) + (gait === "run" ? 0.13 * Math.cos(w) : 0), arch = S.arch + (gait === "run" ? 0.09 * Math.sin(w + 0.6) : 0);
    root.position.set(shake, S.y + bob, -0.55); root.rotation.set(-pitch, 0, gait === "swim" ? 0.05 * Math.sin(w * 0.5) : shake * 1.5);
    if (hurt !== sore) { sore = hurt; body.mesh.material = COAT(hurt); for (const l of legs) l.skin.mesh.material = LEG(hurt); } sores.forEach((g, i) => { g.visible = hurt > i; });
    // spine: from the rump (behind the hips) to the end of the neck; root = the hips
    const spine = (u: number): { y: number; z: number; a: number } => {
      const b = Math.min(1, u / 0.74), n = clamp01((u - 0.7) / 0.3), z0 = lerp(-0.24, 1.08, b), y0 = arch * Math.sin(Math.PI * b) * 1.6 + 0.02 - 0.03 * thin * Math.sin(Math.PI * b), L = 0.34 * n;
      return { y: y0 + L * Math.sin(S.neck * n) + breathe * b, z: z0 + L * Math.cos(S.neck * n), a: arch * 1.6 * Math.cos(Math.PI * b) * 2 * (1 - n) + S.neck * n };
    };
    const RX = [[0, 0.06], [0.05, 0.155], [0.16, 0.225], [0.38, 0.215 - 0.05 * thin], [0.52, 0.215 - 0.045 * thin], [0.7, 0.285], [0.86, 0.235], [1, 0.18]] as const, RY = [[0, 0.07], [0.05, 0.17], [0.16, 0.255], [0.38, 0.235 - 0.085 * thin], [0.52, 0.245 - 0.05 * thin], [0.7, 0.345], [0.86, 0.27], [1, 0.185]] as const;
    body.set((u) => { const q = spine(u); return { ...q, rx: tab(RX, u), ry: tab(RY, u) }; });
    const e = spine(1), nq = spine(0.88);
    head.position.set(0, e.y + 0.16 * Math.sin(S.neck + 0.25), e.z + 0.1);
    const yaw = (o.look?.[0] ?? 0) + (gait === "stand" || gait === "sit" ? 0.05 * Math.sin(t * 1.3) : 0), up = (o.look?.[1] ?? 0) + 0.02 * Math.sin(t * 2.1);
    head.rotation.set(pitch - up, yaw, gait === "strain" ? 0.06 * Math.sin(t * 15) : 0, "YXZ"); head.scale.setScalar(1.34);
    collar.visible = o.collar ?? false; collar.position.set(0, nq.y, nq.z); collar.rotation.set(-nq.a, 0, 0); collar.scale.set(0.235, 0.27, 0.235);
    // face
    const mood = o.mood ?? "calm", open = o.tied ? 0 : Math.max(o.open ?? 0, mood === "angry" ? 0.3 : 0), teeth = (o.fangs ?? true) && open > 0.1; jaw.rotation.x = 0.04 + 0.74 * open; fangs.visible = teeth; lowT.visible = teeth && open > 0.42; loll.visible = mood === "dizzy" && !o.tied; snarl.visible = mood === "angry"; rope.visible = o.tied ?? false;
    const lay = o.ears ?? (mood === "angry" ? 0.75 : mood === "sad" || mood === "fear" ? 1 : 0), blink = mood !== "dizzy" && mood !== "fear" && t % 2.9 < 0.1;
    ears.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.set(-0.15 - 0.5 * lay, 0, -s * (0.3 + 0.75 * lay)); q.scale.set(1, !i && hurt > 1 ? 0.74 : 1, 1); });
    const big = mood === "fear" ? 1.3 : mood === "sad" ? 1.12 : 1, tip = mood === "angry" ? 0.5 : mood === "sad" || mood === "fear" ? -0.45 : 0;
    for (const q of eyes) {
      const x = q.s * 0.118, y = 0.066, z = 0.206, diz = mood === "dizzy", mad = mood === "angry";
      q.w.position.set(x, y, z); q.w.rotation.y = q.s * 0.35; q.w.scale.set(big, (mad ? 0.78 : big) * (blink ? 0.12 : 1), 1);
      q.p.visible = q.c.visible = !diz && !blink; q.l.visible = diz; const px = x - q.s * 0.006 + 0.014 * Math.sin(yaw * 2), py = y - (mood === "sad" ? 0.01 : mad ? 0.011 : 0);
      q.p.position.set(px, py, z + 0.02); q.p.rotation.y = q.s * 0.35; q.p.scale.setScalar(mood === "fear" ? 0.7 : mad ? 0.72 : 1.05); q.c.position.set(px + 0.007, py + (mad ? 0.007 : 0.013), z + 0.034);
      q.l.position.set(x, y, z + 0.022); q.l.rotation.set(0, q.s * 0.35, t * 5 * q.s);
      q.b.position.set(x, y + (mad ? 0.03 : 0.064) + (mood === "fear" ? 0.02 : 0), z + (mad ? 0.026 : 0.014)); q.b.rotation.set(0, q.s * 0.35, q.s * tip); q.d.visible = mad; q.d.position.copy(q.b.position); q.d.rotation.copy(q.b.rotation); q.u.position.set(x - q.s * 0.012, y - (mad ? 0.036 : 0.05 * big), z + 0.012); q.u.rotation.set(0, q.s * 0.35, q.s * 0.3);
    }
    // legs: world angles turned into the frame of the root
    legs.forEach((l, i) => {
      const at = spine(l.hind ? 0.2 : 0.7), ax = l.x * (l.hind ? 1 : 1.05), ay = at.y - 0.03, az = at.z; let [a1, a2] = l.hind ? S.h : S.f;
      if (gait === "walk") { const p = w + (i === 0 || i === 3 ? 0 : Math.PI); a1 += 0.38 * Math.sin(p); a2 += 0.38 * Math.sin(p) + 0.5 * Math.max(0, Math.cos(p)); }
      if (gait === "run") { const p = w + (l.hind ? 2.5 : 0) + (i % 2) * 0.35; a1 += 0.95 * Math.sin(p); a2 += 0.8 * Math.sin(p) + 0.95 * Math.max(0, Math.cos(p)); }
      if (gait === "swim") { const p = w + i * 1.7; a1 += -0.5 + 0.7 * Math.sin(p); a2 += -0.3 + 0.8 * Math.sin(p + 0.9); }
      if (gait === "leap") { a1 += 0.1 * (i % 2); a2 += 0.14 * (i % 2); }
      a1 += pitch; a2 += pitch;
      const kx = ax * 1.08, ky = ay - LU * Math.cos(a1), kz = az - LU * Math.sin(a1), fx = ax * 1.1, fy = ky - LL * Math.cos(a2), fz = kz - LL * Math.sin(a2), W = l.hind ? 0.16 : 0.15;
      // the loft runs from the paw up, so the stripes of the texture sit at the top
      l.skin.set((u) => {
        const k = 1 - u, q = k < 0.5 ? k * 2 : (k - 0.5) * 2, s = clamp01((k - 0.36) / 0.28), a = lerp(a1, a2, s * s * (3 - 2 * s));
        const x = k < 0.5 ? lerp(ax, kx, q) : lerp(kx, fx, q), y = k < 0.5 ? lerp(ay, ky, q) : lerp(ky, fy, q), z = k < 0.5 ? lerp(az, kz, q) : lerp(kz, fz, q);
        const r = tab([[0, W * 0.8], [0.14, W], [0.5, 0.092], [0.82, 0.072], [1, 0.08]], k); return { x, y, z, a: Math.PI / 2 - a * 1, rx: r * 0.92, ry: r * (k < 0.3 ? 1.25 : 1) };
      });
      l.claw.visible = o.claws ?? (mood === "angry" && !o.tied); const flat = gait === "leap" || gait === "cling" || gait === "swim" || ((gait === "run" || gait === "walk") && Math.cos(w + (gait === "walk" ? (i === 0 || i === 3 ? 0 : Math.PI) : l.hind ? 2.5 : 0)) > 0.3);
      l.paw.position.set(fx, fy - 0.01, fz + 0.01); l.paw.rotation.x = flat ? pitch + 0.7 * (a2 - pitch) * 0.6 : pitch;
    });
    hackle.forEach((m, i) => { const u = 0.48 + i * 0.031, q = spine(u), r = tab(RY, u) * 0.94; m.visible = mood === "angry"; m.position.set(i % 2 ? 0.03 : -0.02, q.y + r * Math.cos(q.a), q.z - r * Math.sin(q.a)); m.rotation.x = -q.a; });
    const mad = mood === "angry", q0 = spine(0), lift = gait === "sit" || gait === "lie" ? 0.15 : mood === "sad" || mood === "fear" ? -0.7 : gait === "run" || gait === "leap" ? 0.25 : mad ? 0.2 : -0.1;
    let ty = q0.y + 0.03, tz = q0.z + 0.06, tx = 0, ta = lift + pitch * 0.6;
    const pts = Array.from({ length: 20 }, (_, i) => { const u = i / 19, c = { x: tx, y: ty, z: tz, a: Math.PI - ta, r: lerp(0.052, 0.036, u) }; ta += (mood === "sad" || mood === "fear" ? 0.05 : 0.085) + 0.02 * Math.sin(t * 2.3 + u * 3); tx += (mad ? 0.055 : 0.03) * Math.sin(t * (mad ? 6.5 : 2.6) + u * 4) * u; tz -= 0.052 * Math.cos(ta); ty += 0.052 * Math.sin(ta); return c; });
    tail.set((_, i) => { const c = pts[19 - i]; return { x: c.x, y: c.y, z: c.z, a: c.a - Math.PI, rx: c.r, ry: c.r }; });
    neckAt.set(0, nq.y - 0.23, nq.z); headAt.copy(head.position);
  };
  /** world points of the last pose: the knot of the collar, the head */
  const at = (k: "neck" | "head") => { group.updateWorldMatrix(true, true); return root.localToWorld((k === "neck" ? neckAt : headAt).clone()); };
  return { group, pose, at };
};
export type Tiger = ReturnType<typeof makeTiger>;
void PAW;

// ---------------------------------------------------------------- elephant
export type ElePose = { readonly gait?: "stand" | "walk" | "run" | "stamp"; readonly mood?: "calm" | "angry" | "fear"; /** -1 = hangs, 0 = as drawn, 1 = raised over the brow */ readonly trunk?: number; readonly look?: readonly [number, number]; readonly pitch?: number; readonly rate?: number; /** wounds 0..3 */ readonly hurt?: number; /** 0..1: the near front leg is lifted to come down on something */ readonly foot?: number };
/** the royal elephant of EP14 with its own trunk (it can be raised), eyes that show fear or anger, and a run */
export const makeWarElephant = () => {
  const e = makeElephant(), group = new THREE.Group(), tilt = new THREE.Group(); group.add(tilt); tilt.add(e.group);
  const head = e.group.children[1] as THREE.Group, legs = e.group.children.slice(2, 6);
  const old = head.children.find((c) => c.frustumCulled === false); if (old) old.visible = false;
  const trunk = makeLoft(24, 20, figure("#a3aab6")); head.add(trunk.mesh);
  const tip = new THREE.Mesh(ell(0.06, 0.06, 0.03), figure("#e8a8a0")); head.add(tip);
  // what the elephant wears: cloth, howdah, brow plate. In Hổ Quyền it fought bare, with its driver astride the neck (postcard, early 1900s)
  const WEAR = new Set(["d2352c", "f5c93f", "3aa36a", figure(C.gold).color.getHexString()]), wear = [...e.group.children[0].children, ...head.children].filter((o) => { const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined; return m?.color && WEAR.has(m.color.getHexString()); });
  const ink = figure(INK, 0), eyes = [-1, 1].map((s) => {
    const g = new THREE.Group(), w = new THREE.Mesh(ell(0.115, 0.13, 0.07), figure("#ffffff")), p = new THREE.Mesh(ell(0.05, 0.06, 0.035), ink), b = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.17, 4, 8).rotateZ(Math.PI / 2), figure("#4d4a58"));
    g.add(w, p); p.position.z = 0.058; g.position.set(s * 0.4, 0.1, 0.47); g.rotation.y = s * 0.62; head.add(g, b); b.position.set(s * 0.385, 0.28, 0.5); return { s, g, p, b };
  });
  // wounds: scratches on the brow, then the cheek, an ear and the shoulders, then the flanks and the rump
  const HEAD: readonly Ell[] = [[0.58, 0.68, 0.6, 0, 0, 0], [0.31, 0.27, 0.3, -0.2, 0.46, 0.04], [0.31, 0.27, 0.3, 0.2, 0.46, 0.04], [0.34, 0.4, 0.34, 0, -0.18, 0.42]], BODY: readonly Ell[] = [[0.96, 0.95, 1.5, 0, 2.18, -0.05], [0.82, 0.92, 0.8, 0, 2.2, 0.72], [0.86, 0.9, 0.78, 0, 2.12, -0.86], [0.56, 0.64, 0.7, 0, 2.42, 1.32]], flank = e.group.children[0], ears = head.children.filter((c) => (c as THREE.Group).isGroup && Math.abs(c.position.x) > 0.41 && c.children.length === 2);
  const sores = [1, 2, 3].map((L) => { const on = (p: THREE.Object3D, f: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); f(b); b.build(g, { cast: false }); p.add(g); return g; }, ear = (i: number, f: (b: Batch, S: readonly Ell[], s: number) => void) => (ears[i] ? [on(ears[i], (b) => { const s = i ? 1 : -1; f(b, [[0.4, 0.56, 0.06, s * 0.34, -0.16, 0], [0.29, 0.42, 0.045, s * 0.35, -0.17, 0.035]], s); })] : []);
    if (L === 1) return [on(head, (b) => { rake(b, HEAD, [-0.4, 0.55, 1], [-0.26, 0.36, 0.4], 1.25, 0.5, 0.026); rake(b, HEAD, [0.5, 0.4, 1], [0.3, 0.34, 0.4], 1.95, 0.36, 0.022, 2); })];
    if (L === 2) return [on(head, (b) => { bruise(b, HEAD, [0.2, 1, 0.8], [0.2, 0.62, 0.2], 0.15, 0.11, "#857aa3"); rake(b, HEAD, [1, 0, 0.9], [0.42, -0.2, 0.34], 0.9, 0.42, 0.024); rake(b, HEAD, [-1, 0, 0.9], [-0.42, -0.2, 0.34], 2.2, 0.42, 0.024); }), on(flank, (b) => { for (const s of [-1, 1]) rake(b, BODY, [s, 0.35, 0.35], [s * 0.72, 2.55, 0.95], s > 0 ? 1.1 : 2.0, 0.85, 0.038); }), ...ear(0, (b, S, s) => rake(b, S, [0, 0, 1], [s * 0.42, -0.2, 0.05], 1.2, 0.5, 0.024))];
    return [on(head, (b) => { rake(b, HEAD, [0.1, 1, 0.5], [-0.05, 0.6, 0.1], 0.5, 0.5, 0.026); }), on(flank, (b) => { for (const s of [-1, 1]) { rake(b, BODY, [s, 0.2, 0], [s * 0.95, 2.3, -0.35], s > 0 ? 0.75 : 2.4, 0.95, 0.04); bruise(b, BODY, [s, 0.1, 0.1], [s * 0.95, 1.95, 0.45], 0.26, 0.2, "#857aa3"); } rake(b, BODY, [0.5, 0.45, -1], [0.45, 2.55, -1.4], 1.0, 0.75, 0.036); rake(b, BODY, [-0.6, 0.2, -1], [-0.5, 2.1, -1.45], 2.1, 0.6, 0.034, 2); }), ...ear(1, (b, S, s) => rake(b, S, [0, 0, 1], [s * 0.45, -0.1, 0.05], 1.9, 0.5, 0.024)), ...ear(0, (b, S, s) => rake(b, S, [0, 0, -1], [s * 0.4, -0.15, -0.05], 1.3, 0.55, 0.026))]; });
  let sore = -1;
  const pose = (t: number, o: ElePose = {}) => {
    const hurt = o.hurt ?? 0; if (hurt !== sore) { sore = hurt; trunk.mesh.material = TRUNK(hurt); sores.forEach((l, i) => l.forEach((g) => { g.visible = hurt > i; })); }
    const gait = o.gait ?? "stand", mood = o.mood ?? "calm", rate = o.rate ?? 1; e.pose(t, gait !== "stand");
    const w = t * (gait === "run" ? 11.5 : gait === "stamp" ? 7 : 5) * rate;
    if (gait === "run" || gait === "walk") { const A = gait === "run" ? 0.62 : 0.24; legs.forEach((l, i) => { l.rotation.x = A * Math.sin(w + (i === 0 || i === 3 ? 0 : Math.PI)); }); }
    if (o.foot !== undefined) legs.forEach((l, i) => { l.rotation.x = i === 0 ? -1.05 * (o.foot ?? 0) : 0; }); else if (gait === "stamp") legs.forEach((l, i) => { l.rotation.x = i < 2 ? -0.55 * Math.max(0, Math.sin(w + i * Math.PI)) : 0; });
    tilt.position.y = (gait === "run" ? 0.11 * Math.abs(Math.sin(w)) : 0) + 1.27 * Math.sin(Math.max(0, o.pitch ?? 0)); // rears on its hind feet: they stay on the ground
    tilt.rotation.x = -(o.pitch ?? 0) + (gait === "run" ? 0.045 * Math.sin(w * 2) : 0);
    head.rotation.x += -(o.look?.[1] ?? 0); head.rotation.y += o.look?.[0] ?? 0;
    const k = o.trunk ?? 0, up = clamp01(k), down = clamp01(-k); let a = lerp(lerp(-0.75, -0.95, down), 0.25, up), y = -0.14, z = 0.52; const D = lerp(0.073, 0.082, up);
    const P = Array.from({ length: 24 }, (_, i) => { const u = i / 23, c = { y, z, a, x: 0.2 * u * u * Math.sin(t * 1.9 + u * 1.5) }; const base = u < 0.35 ? -0.1 : u < 0.68 ? -0.015 : 0.125, rise = u < 0.3 ? 0.03 : 0.095; a += lerp(lerp(base, u < 0.35 ? -0.1 : 0, down), rise, up) + 0.014 * Math.sin(t * 2.1); y += Math.sin(a) * D; z += Math.cos(a) * D; return c; });
    trunk.set((u, i) => { const c = P[i], r = lerp(0.235, 0.085, Math.pow(u, 0.8)); return { ...c, rx: r, ry: r }; });
    const q = P[23]; tip.position.set(q.x, q.y + Math.sin(q.a) * 0.045, q.z + Math.cos(q.a) * 0.045); tip.rotation.x = -q.a;
    for (const v of eyes) {
      v.g.visible = mood !== "calm"; v.b.visible = mood !== "calm"; v.g.scale.setScalar(mood === "fear" ? 1.12 : 0.86); v.p.scale.setScalar(mood === "fear" ? 0.62 : 1.05);
      v.b.rotation.set(0, v.s * 0.62, v.s * (mood === "angry" ? 0.42 : -0.35)); v.b.position.y = mood === "angry" ? 0.235 : 0.33;
    }
  };
  /** group to hang a rider on (moves with the body) */
  return { group, body: tilt, head, pose, dress: (on: boolean) => { for (const o of wear) o.visible = on; } };
};
export type WarElephant = ReturnType<typeof makeWarElephant>;
