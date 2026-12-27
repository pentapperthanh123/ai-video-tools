// Props shared by the sets of ep05+: trees, boats, a ship, a train, road traffic, cranes, lantern strings.
// Still parts go into the caller's Batch (one mesh per material); moving parts return a group and an update(t) that is
// a pure function of body time (no clocks), so frames may render in any order. Metres, y up.
import * as THREE from "three";
import { Batch, at, beam, box, boxC, figure, flat, glow, metal, rng, rod } from "./kit";
import type { V3 } from "./spec";

const ball = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 12) =>
  new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.75))).scale(sx, sy, sz).translate(x, y, z);

// ---------------------------------------------------------------- trees
export type TreeKind = "round" | "tall" | "phuong" | "areca" | "pine" | "bamboo" | "bush";
const GREENS = { round: ["#4f9148", "#64a856", "#3f7d3e"], tall: ["#3f8245", "#57984d", "#336d3b"], pine: ["#2f6b4a", "#3f7f57", "#275a40"], bamboo: ["#79a83f", "#8fbd4e", "#628f35"], bush: ["#5a9c4a", "#74b35c", "#48853f"] } as const;

/** one tree with its foot at (x, y, z); s = 1 is a tree of about 9 m (bush 1.4 m). The crown is a cluster of leaf masses in
 *  three greens, never a single ball. */
export const tree = (b: Batch, x: number, y: number, z: number, o: { kind?: TreeKind; s?: number; seed?: number } = {}) => {
  const kind = o.kind ?? "round", s = o.s ?? 1, r = rng(Math.abs(Math.round(x * 7 + z * 13)) + (o.seed ?? 1) * 97 + 5), m = at(x, y, z, r() * 6.28, s);
  const bark = flat(kind === "areca" ? "#b9ad98" : "#7b5a40");
  if (kind === "bush") {
    GREENS.bush.forEach((c, i) => b.add(ball(0.62 - i * 0.06, (i - 1) * 0.55, 0.45 + (i % 2) * 0.16, (r() - 0.5) * 0.5, 1.15, 0.86, 1), flat(c), m));
    return;
  }
  if (kind === "areca") {
    const H = 8.6, lean = (r() - 0.5) * 0.9;
    for (let i = 0; i < 5; i++) b.add(rod([lean * (i / 5) ** 2, (H * i) / 5, 0], [lean * ((i + 1) / 5) ** 2, (H * (i + 1)) / 5, 0], 0.17 - i * 0.012, 8), bark, m);
    b.add(rod([lean, H, 0], [lean, H + 0.9, 0], 0.15, 8), flat("#7fae4a"), m);
    for (let k = 0; k < 13; k++) { // fronds arch up and out, then hang; the older ones hang lower
      const a = (k / 13) * Math.PI * 2 + r() * 0.35, low = k % 3 === 0 ? 0.75 : 0, L = 2.5 + r() * 0.5, mat = flat(["#5f9f45", "#4b8a3d", "#76b154"][k % 3]);
      const p = (u: number): V3 => [lean + Math.cos(a) * L * u, H + 0.8 + (1.5 - low) * Math.sin(u * 2.2) - (1.7 + low) * u * u, Math.sin(a) * L * u];
      const c = Math.cos(a), q = Math.sin(a), pos: number[] = [], w = (u: number) => 0.46 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.86)) + 0.03, N = 7;
      for (let i = 0; i < N; i++) { // a folded blade: two strips that fall away from the rib
        const A = p(i / N), E = p((i + 1) / N), wa = w(i / N), we = w((i + 1) / N);
        for (const sd of [-1, 1]) {
          const a1: V3 = [A[0] - q * wa * sd, A[1] - wa * 0.55, A[2] + c * wa * sd], e1: V3 = [E[0] - q * we * sd, E[1] - we * 0.55, E[2] + c * we * sd];
          const f = sd > 0 ? [A, a1, E, a1, e1, E] : [A, E, a1, a1, E, e1];
          for (const v of f) pos.push(...v);
          for (const v of [...f].reverse()) pos.push(v[0], v[1] - 0.03, v[2]);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
      b.add(g, mat, m);
    }
    return;
  }
  if (kind === "bamboo") {
    for (let k = 0; k < 9; k++) {
      const a = r() * 6.28, d = 0.25 + r() * 0.75, H = 6.2 + r() * 3, tx = Math.cos(a) * (d + 1.1 + r()), tz = Math.sin(a) * (d + 1.1 + r());
      b.add(rod([Math.cos(a) * d, 0, Math.sin(a) * d], [tx, H, tz], 0.085, 6), flat(k % 2 ? "#a9b85a" : "#8fa648"), m);
      for (let i = 0; i < 4; i++) { // leaf sprays: narrow masses that hang outward from the bending tips
        const u = 0.58 + i * 0.15, yaw = a + (r() - 0.5) * 1.6, g = ball(0.8 - i * 0.09, 0, 0, 0, 1.5, 0.42, 0.72, 9).rotateZ(-0.32 - r() * 0.35).rotateY(-yaw);
        b.add(g.translate(tx * u + Math.cos(yaw) * 0.45, H * u + (r() - 0.5) * 0.5, tz * u + Math.sin(yaw) * 0.45), flat(GREENS.bamboo[(i + k) % 3]), m);
      }
    }
    return;
  }
  const H = kind === "tall" || kind === "pine" ? 5.6 : 3.6;
  b.add(rod([0, 0, 0], [0.18, H * 0.6, 0.08], 0.34, 8), bark, m).add(rod([0.18, H * 0.58, 0.08], [-0.1, H + 0.8, 0], 0.24, 8), bark, m);
  for (const [bx, bz] of [[1.3, 0.5], [-1.2, 0.7], [0.2, -1.3]] as const) b.add(rod([0.08, H * 0.78, 0], [bx, H + 0.7, bz], 0.13, 6), bark, m);
  if (kind === "pine") {
    for (let i = 0; i < 6; i++) b.add(ball(1.9 - i * 0.22, (r() - 0.5) * 0.9, H + 0.1 + i * 0.86, (r() - 0.5) * 0.9, 1.1, 0.4, 1.05), flat(GREENS.pine[i % 3]), m);
    return;
  }
  const tones = kind === "phuong" ? ["#e2512f", "#f0713c", "#4f9148"] : GREENS[kind === "tall" ? "tall" : "round"];
  const flatY = kind === "phuong" ? 0.5 : kind === "tall" ? 1.02 : 0.82, R = kind === "phuong" ? 2.7 : kind === "tall" ? 1.75 : 2.05;
  for (let k = 0; k < 9; k++) { // a ring of masses around a middle one, the top tone catches the light
    const a = (k / 8) * Math.PI * 2 + r() * 0.5, mid = k === 8, d = mid ? 0 : R * (0.62 + r() * 0.24), q = mid ? 1.72 : 1.12 + r() * 0.42;
    b.add(ball(q, Math.cos(a) * d, H + 1.35 + (mid ? 0.9 : (r() - 0.35) * 0.95) * flatY + (kind === "tall" ? (k % 3) * 0.75 : 0), Math.sin(a) * d, 1.12, flatY, 1.12), flat(tones[mid ? 1 : k % 3]), m);
  }
};

/** a loose row or grove of trees: n of them between a and b, `wide` metres off the line, never two alike in a row */
export const grove = (b: Batch, a: V3, e: V3, n: number, o: { kinds?: readonly TreeKind[]; s?: number; wide?: number; seed?: number } = {}) => {
  const r = rng((o.seed ?? 3) * 31 + n), kinds = o.kinds ?? ["round", "tall", "round", "bush"], wide = o.wide ?? 4;
  for (let i = 0; i < n; i++) {
    const k = n === 1 ? 0.5 : i / (n - 1), j = (r() - 0.5) * 0.6 / Math.max(1, n - 1);
    const u = Math.min(1, Math.max(0, k + j)), len = Math.hypot(e[0] - a[0], e[2] - a[2]) || 1, off = (r() - 0.5) * 2 * wide;
    tree(b, a[0] + (e[0] - a[0]) * u - ((e[2] - a[2]) / len) * off, a[1] + (e[1] - a[1]) * u, a[2] + (e[2] - a[2]) * u + ((e[0] - a[0]) / len) * off,
      { kind: kinds[i % kinds.length], s: (o.s ?? 1) * (0.82 + r() * 0.42), seed: i + (o.seed ?? 0) });
  }
};

// ---------------------------------------------------------------- hulls
/** boat hull along +z (bow at +z): L long, W wide, H from keel to gunwale; keel at y = 0, bow and stern rise by `sheer` */
export const hull = (L: number, W: number, H: number, sheer = 0.35, blunt = 0.5) => {
  const N = 14, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, s = 2 * u - 1, w = (W / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), blunt), z = s * (L / 2), up = sheer * H * Math.pow(Math.abs(s), 2.4);
    pos.push(-w, H + up, z, -w * 0.62, up * 0.8, z, w * 0.62, up * 0.8, z, w, H + up, z);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, c = i * 4 + ((k + 1) % 4), d = a + 4, e = c + 4;
    idx.push(a, c, d, c, e, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const n = g.toNonIndexed(); n.computeVertexNormals();
  return n;
};

/** wooden ferry boat of the lagoon: hull, planks, woven roof. Origin at the water line, bow +z; people stand at y ≈ 0.42 */
export const sampan = (o: { L?: number; roof?: boolean } = {}) => {
  const G = new THREE.Group(), b = new Batch(), L = o.L ?? 8, W = L * 0.24;
  const wood = flat("#8a5a38"), dark = flat("#5f3c28");
  b.add(hull(L, W, 0.8, 0.9, 0.5), wood, at(0, -0.34, 0)).add(boxC(0, 0.36, 0, W * 0.7, 0.08, L * 0.56), flat("#a97548"));
  // the hull narrows toward its ends: boards and seats there are shorter, or they stick out through the planks
  for (const s of [-1, 1]) b.add(boxC(0, 0.36, s * L * 0.33, W * 0.43, 0.08, L * 0.1), flat("#a97548"));
  for (const z of [-0.3, 0, 0.3]) b.add(boxC(0, 0.5, z * L, W * (z ? 0.62 : 0.8), 0.1, 0.26), dark);
  if (o.roof ?? true) {
    const roof = new THREE.CylinderGeometry(W * 0.52, W * 0.52, L * 0.36, 16, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 0.62, -L * 0.1);
    b.add(roof, figure("#c9a25a"));
    for (const s of [-1, 1]) b.add(boxC(s * W * 0.52, 0.5, -L * 0.1, 0.03, 0.26, L * 0.36), figure("#c9a25a")); // the mat reaches down to the gunwale, no gap under it
    for (const z of [-0.28, -0.1, 0.08]) b.add(new THREE.TorusGeometry(W * 0.53, 0.05, 6, 16, Math.PI).translate(0, 0.62, z * L), dark);
  }
  for (const m of b.build(G)) if (Array.isArray(m.material) === false) (m.material as THREE.Material).side = THREE.DoubleSide;
  return G;
};

/** cargo ship for the scale of a sea bridge, bow +z, origin at the water line; L metres long */
export const cargoShip = (L = 90) => {
  const G = new THREE.Group(), b = new Batch(), W = L * 0.17, H = L * 0.085;
  b.add(hull(L, W, H + 2, 0.28, 0.34), flat("#28425e"), at(0, -2, 0)).add(hull(L * 0.985, W * 0.985, 1.5, 0.1, 0.34), flat("#a83c32"), at(0, -1.4, 0));
  b.add(boxC(0, H + 0.15, 0, W * 0.86, 0.3, L * 0.84), flat("#7d8a94"));
  const cols = ["#d9583f", "#e8b23c", "#3f7fb8", "#4f9a63", "#c9ccd0"];
  for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) for (let j = 0; j < 1 + ((i * 2 + k) % 3); j++)
    b.add(boxC((k - 1) * W * 0.28, H + 0.3 + (j + 0.5) * L * 0.028, (i - 2.4) * L * 0.088, W * 0.265, L * 0.027, L * 0.082), flat(cols[(i * 3 + k * 2 + j) % 5]));
  const zc = -L * 0.36, wall = flat("#f2efe6");
  b.add(boxC(0, H + L * 0.05, zc, W * 0.8, L * 0.1, L * 0.09), wall).add(boxC(0, H + L * 0.118, zc, W * 0.98, L * 0.036, L * 0.06), wall);
  b.add(boxC(0, H + L * 0.12, zc + L * 0.0305, W * 0.92, L * 0.016, 0.1), flat("#26313d")).add(rod([0, H + L * 0.12, zc - L * 0.03], [0, H + L * 0.19, zc - L * 0.03], L * 0.017, 12), flat("#d9583f"));
  b.build(G);
  return G;
};

// ---------------------------------------------------------------- rail and road
/** diesel train along +x: locomotive and n coaches, wheels at y = 0, nose at x = 0, tail toward -x */
export const train = (n = 5) => {
  const G = new THREE.Group(), b = new Batch(), red = flat("#c8372d"), blue = flat("#2f5f9e"), cream = flat("#f1e7d2"), roof = flat("#9aa3ab"), dark = flat("#2b2f38"), glass = metal("#38506b", "trainGlass");
  const car = (x0: number, len: number, loco: boolean) => {
    const xc = x0 - len / 2;
    b.add(box(x0 - len, 0.75, -1.42, x0, 1.55, 1.42), loco ? blue : red).add(box(x0 - len, 1.55, -1.42, x0 - (loco ? 1.5 : 0), 3.3, 1.42), loco ? red : cream);
    b.add(new THREE.CylinderGeometry(1.44, 1.44, len - (loco ? 1.5 : 0), 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.42, 1).translate(xc - (loco ? 0.75 : 0), 3.3, 0), roof);
    if (loco) b.add(box(x0 - 1.5, 1.55, -1.3, x0 - 0.1, 2.15, 1.3), blue).add(boxC(x0 - 1.46, 2.75, 0, 0.12, 0.8, 2.3), glass).add(ball(0.2, x0 - 0.05, 1.25, 0.8), glow("#fff2c0", 1.6)).add(ball(0.2, x0 - 0.05, 1.25, -0.8), glow("#fff2c0", 1.6));
    const w = Math.floor(len / 2);
    for (let i = 0; i < w; i++) for (const s of [-1, 1]) if (!loco || i > 1) b.add(boxC(x0 - 1.1 - i * 2, 2.45, s * 1.44, 1.15, 0.8, 0.07), glass);
    for (const u of [0.16, 0.3, 0.7, 0.84]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14).rotateX(Math.PI / 2).translate(x0 - u * len, 0.45, s * 0.9), dark);
  };
  car(0, 12, true);
  for (let i = 0; i < n; i++) car(-12.7 - i * 14.5, 13.8, false);
  b.build(G);
  return { group: G, length: 12 + n * 14.5 };
};

const carGeo = (b: Batch, c: string) => { // nose +x
  const p = flat(c), glass = metal("#2c4058", "carGlass"), dark = flat("#23252c");
  b.add(box(-2.1, 0.38, -0.88, 2.1, 1.02, 0.88), p).add(box(-1.45, 1.02, -0.78, 0.85, 1.56, 0.78), glass).add(box(-1.3, 1.52, -0.74, 0.65, 1.64, 0.74), p);
  for (const x of [-1.3, 1.3]) for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12).rotateX(Math.PI / 2).translate(x, 0.36, s * 0.84), dark);
  for (const s of [-1, 1]) b.add(boxC(2.11, 0.76, s * 0.58, 0.06, 0.2, 0.34), glow("#fff2c0", 1.2)).add(boxC(-2.11, 0.78, s * 0.58, 0.06, 0.18, 0.34), flat("#c22f2a"));
};
const bikeGeo = (b: Batch, c: string, shirt: string) => { // scooter with its rider in a helmet, nose +x
  const p = flat(c), dark = flat("#23252c");
  for (const x of [-0.6, 0.62]) b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 12).rotateX(Math.PI / 2).translate(x, 0.28, 0), dark);
  b.add(box(-0.75, 0.42, -0.16, 0.1, 0.78, 0.16), p).add(box(0.1, 0.3, -0.14, 0.5, 0.42, 0.14), p).add(beam([0.5, 0.36, 0], [0.42, 1.02, 0], 0.16, 0.2), p).add(rod([0.42, 1.04, -0.32], [0.42, 1.04, 0.32], 0.035, 6), dark);
  b.add(ball(0.24, -0.28, 1.18, 0, 0.8, 1.35, 0.95), figure(shirt)).add(ball(0.16, -0.2, 1.68, 0), figure("#e0b48a")).add(ball(0.2, -0.22, 1.76, 0, 1, 0.82, 1), figure(c));
  for (const s of [-1, 1]) b.add(rod([-0.2, 1.32, s * 0.2], [0.38, 1.06, s * 0.28], 0.055, 6), figure(shirt)).add(rod([-0.25, 0.86, s * 0.12], [0.2, 0.46, s * 0.14], 0.08, 6), figure("#38405a"));
};
export type Lane = { readonly z: number; readonly dir: 1 | -1; readonly speed?: number; readonly kind?: "car" | "bike" };
/** cars and scooters that keep moving along x between x0 and x1 on a deck at height y (loops at the ends, off camera) */
export const traffic = (o: { x0: number; x1: number; y: number; lanes: readonly Lane[]; gap?: number; seed?: number }) => {
  const G = new THREE.Group(), cars = ["#d9583f", "#f2efe6", "#3f7fb8", "#e8b23c", "#5c6670", "#2f8a6a"], L = o.x1 - o.x0, gap = o.gap ?? 26, r = rng(o.seed ?? 11);
  const all: Array<{ g: THREE.Group; x: number; lane: Lane }> = [];
  o.lanes.forEach((lane, li) => {
    const bike = lane.kind === "bike", step = bike ? gap * 0.55 : gap, n = Math.max(1, Math.floor(L / step));
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group(), b = new Batch(), c = cars[Math.floor(r() * cars.length)];
      if (bike) bikeGeo(b, c, cars[Math.floor(r() * cars.length)]); else carGeo(b, c);
      b.build(g); g.rotation.y = lane.dir > 0 ? 0 : Math.PI; G.add(g);
      all.push({ g, x: i * step + (r() - 0.5) * step * 0.5 + li * 7, lane });
    }
  });
  return {
    group: G,
    /** k = 0 hides the traffic (historic scenes, closed bridge) */
    update: (t: number, k = 1) => {
      G.visible = k > 0.02;
      for (const a of all) {
        const d = (a.x + a.lane.dir * (a.lane.speed ?? 9) * t) % L;
        a.g.position.set(o.x0 + (d < 0 ? d + L : d), o.y, a.lane.z);
      }
    },
  };
};

// ---------------------------------------------------------------- birds, lanterns
/** a flight of cranes: white bodies, black wing tips, red crown. update(t, lead, heading) places the leader and the V behind it */
export const cranes = (n = 7, s = 1) => {
  const G = new THREE.Group(), white = figure("#fbf8f0"), black = figure("#2a2730"), birds: Array<{ g: THREE.Group; w: THREE.Group[]; row: number; side: number }> = [];
  const wing = () => { const sh = new THREE.Shape(); sh.moveTo(0, -0.34); sh.quadraticCurveTo(0.9, -0.5, 1.5, -0.12); sh.lineTo(1.5, 0.12); sh.quadraticCurveTo(0.8, 0.34, 0, 0.3); return new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }).rotateX(-Math.PI / 2); };
  const tip = () => new THREE.BoxGeometry(0.5, 0.06, 0.32).translate(1.62, 0.02, 0.02);
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group(), b = new Batch(), w: THREE.Group[] = [];
    b.add(ball(0.32, 0, 0, 0, 0.8, 0.78, 1.8), white).add(beam([0, 0.06, 0.45], [0, 0.32, 1.35], 0.11), white).add(ball(0.13, 0, 0.36, 1.42, 1, 1, 1.25), white);
    b.add(ball(0.08, 0, 0.45, 1.42), figure("#d63b2f")).add(beam([0, 0.34, 1.54], [0, 0.28, 1.95], 0.05), figure("#e0b54a")).add(beam([0.08, -0.05, -0.5], [0.08, -0.12, -1.5], 0.05), black).add(beam([-0.08, -0.05, -0.5], [-0.08, -0.12, -1.5], 0.05), black);
    b.build(g, { cast: false });
    for (const side of [-1, 1]) {
      const p = new THREE.Group(), wb = new Batch(), flip = new THREE.Matrix4().makeRotationZ(side < 0 ? Math.PI : 0);
      wb.add(wing(), white, flip).add(tip(), black, flip); wb.build(p, { cast: false }); g.add(p); w.push(p);
    }
    G.add(g); birds.push({ g, w, row: Math.ceil(i / 2), side: i % 2 ? -1 : 1 });
  }
  return {
    group: G,
    /** heading in rad (0 = flying toward +z) */
    update: (t: number, lead: V3, heading = 0) => birds.forEach(({ g, w, row, side }, i) => {
      const bx = side * row * 2.5 * s, bz = -row * 2.4 * s, c = Math.cos(heading), q = Math.sin(heading), f = Math.sin(2 * Math.PI * 1.15 * t - row * 0.8 + i * 0.35);
      g.position.set(lead[0] + bx * c + bz * q, lead[1] + 0.35 * s * Math.sin(1.3 * t + i) - row * 0.25 * s, lead[2] - bx * q + bz * c);
      g.rotation.set(0, heading, 0); g.scale.setScalar(s);
      w[0].rotation.z = -0.62 * f; w[1].rotation.z = 0.62 * f;
    }),
  };
};

/** rope with n silk lanterns from a to e, sagging by `sag`; lit: the silk glows */
export const lanternString = (a: V3, e: V3, n: number, o: { r?: number; sag?: number; lit?: boolean; colors?: readonly string[] } = {}) => {
  const G = new THREE.Group(), b = new Batch(), r = o.r ?? 0.3, sag = o.sag ?? 0.6, colors = o.colors ?? ["#e2412f", "#f0a030"], rope = flat("#5a4636"), cap = flat("#8a5a2c");
  const p = (u: number): V3 => [a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (e[2] - a[2]) * u];
  for (let i = 0; i < 12; i++) b.add(rod(p(i / 12), p((i + 1) / 12), 0.025, 5), rope);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = p((i + 0.5) / n), c = colors[i % colors.length], cy = y - 0.18 - r;
    b.add(rod([x, y, z], [x, y - 0.18, z], 0.02, 4), rope).add(ball(r, x, cy, z, 1, 0.82, 1, 16), o.lit ? glow(c, 1.5) : figure(c));
    for (const k of [-1, 1]) b.add(new THREE.CylinderGeometry(r * 0.42, r * 0.42, r * 0.16, 12).translate(x, cy + k * r * 0.8, z), cap);
    b.add(rod([x, cy - r * 0.85, z], [x, cy - r * 1.7, z], r * 0.09, 5), flat("#f0c04a"));
  }
  b.build(G, { receive: false });
  return G;
};
