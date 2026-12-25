// Scenery of the river sets of ep06 (bachHo*) and ep07 (thaoLong*): banks that slope into the water, curved Huế roofs, houses
// of three periods, steam puffs, spray. Metres, y up. Still parts go into the caller's Batch (one mesh per material); moving
// parts are pure functions of body time (no clocks, no Math.random).
import * as THREE from "three";
import { grassHD, roofHD, stoneHD } from "../engine/paint";
import { Batch, at, box, boxC, figure, flat, lam, rng, rod } from "../kit";
import { clamp01, lerp, V3 } from "../spec";

/** point on the ground plan: x, z */
export type P2 = readonly [number, number];

export const grassM = () => lam("grassHD", () => ({ map: grassHD() }));
export const stoneM = () => lam("bhStone", () => ({ map: stoneHD("bhStoneHD", ["#cbc3b2", "#bfb7a6", "#d5cdbc", "#b6ae9d"], "#948c7e") }));
export const concM = () => lam("bhConc", () => ({ color: "#dcd8cd" }));
export const roofM = (hex: string) => lam(`bhRoof${hex}`, () => ({ map: roofHD(hex), side: THREE.DoubleSide }));
export const SAND = "#e2c98f", ASPHALT = "#737780", PAVE = "#cfc3ae";

/** multiplies the uv of a geometry whose uv are metres (extrusions, shapes) so that one texture tile covers `tile` metres */
export const perTile = (g: THREE.BufferGeometry, tile: number) => {
  const uv = g.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / tile, uv.getY(i) / tile);
  return g;
};
/** flat polygon facing up at height y */
export const slab = (pts: readonly P2[], y: number, tile = 6) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))));
  return perTile(g.rotateX(-Math.PI / 2).translate(0, y, 0), tile);
};
/** arc on the plan; angles in degrees, 0 = +x, 90 = +z */
export const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 7): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + r * Math.cos(a), cz + r * Math.sin(a)] as const; });

type Shore = { readonly closed?: boolean; readonly back?: readonly P2[]; readonly run?: number; readonly foot?: "sand" | "stone"; readonly top?: THREE.Material };
/** Flat ground at height y whose rim `edge` slopes down into the water. out = +1: the water lies to the right of the walking
 *  direction (seen from above with +x right and +z down), -1: to the left. `back` closes the polygon on the land side. */
export const shore = (b: Batch, edge: readonly P2[], out: 1 | -1, y: number, o: Shore = {}) => {
  const run = o.run ?? 6.5, n = edge.length, closed = o.closed ?? false, top = o.top ?? grassM();
  const rows: readonly P2[] = [[0, y], [0.16 * run, y - 0.05 * y], [0.7 * run, 0.17 * y + 0.12], [0.84 * run, 0.36], [run, 0.02], [1.4 * run, -1.6]];
  const nrm = edge.map((p, i) => {
    const seg = (a: P2, c: P2) => { const dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1; return [(-dz / l) * out, (dx / l) * out] as const; };
    const A = i > 0 || closed ? seg(edge[(i + n - 1) % n], p) : null, C = i < n - 1 || closed ? seg(p, edge[(i + 1) % n]) : null;
    const s = A && C ? [A[0] + C[0], A[1] + C[1]] : (A ?? C)!, l = Math.hypot(s[0], s[1]) || 1, u = [s[0] / l, s[1] / l] as const, r = A ?? C!;
    return [u, Math.min(1.5, 1 / Math.max(0.4, u[0] * r[0] + u[1] * r[1]))] as const;
  });
  const strip = (r0: number, r1: number) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], m = r1 - r0 + 1, cols = closed ? n + 1 : n;
    let along = 0;
    for (let i = 0; i < cols; i++) {
      const p = edge[i % n], [u, k] = nrm[i % n];
      if (i) { const q = edge[(i - 1) % n]; along += Math.hypot(p[0] - q[0], p[1] - q[1]); }
      for (let r = r0; r <= r1; r++) { const [d, h] = rows[r]; pos.push(p[0] + u[0] * d * k, h, p[1] + u[1] * d * k); uv.push(along / 4, d / 4); }
    }
    for (let i = 0; i < cols - 1; i++) for (let r = 0; r < m - 1; r++) { const a = i * m + r, c = a + 1, d = a + m, e = d + 1; if (out > 0) idx.push(a, c, d, c, e, d); else idx.push(a, d, c, c, d, e); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (closed) { // the seam of a closed shore is as smooth as the rest
      const N = g.getAttribute("normal"), last = (cols - 1) * m;
      for (let r = 0; r < m; r++) { const v = new THREE.Vector3(N.getX(r) + N.getX(last + r), N.getY(r) + N.getY(last + r), N.getZ(r) + N.getZ(last + r)).normalize(); N.setXYZ(r, v.x, v.y, v.z); N.setXYZ(last + r, v.x, v.y, v.z); }
    }
    return g;
  };
  b.add(slab([...edge, ...(o.back ?? [])], y), top).add(strip(0, 2), top).add(strip(2, 5), o.foot === "stone" ? stoneM() : flat(SAND));
};

// ---------------------------------------------------------------- roofs
/** Huế hip roof: concave slopes and corners that curl up. Eaves at y = 0, ridge at y = h; ridge = half length of the ridge as a
 *  share of w / 2 (0.06 = nearly a point). The plan is w (x) by d (z). */
export const hueRoof = (w: number, d: number, h: number, o: { lift?: number; ridge?: number; tile?: number } = {}) => {
  const lift = o.lift ?? h * 0.24, NU = 12, NV = 5, tile = o.tile ?? 4, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const rx = (w / 2) * (o.ridge ?? 0.06), rz = (d / 2) * 0.06;
  const P = (side: number, u: number, v: number, drop: number): V3 => {
    const hx = lerp(w / 2, rx, v), hz = lerp(d / 2, rz, v), y = h * Math.pow(v, 1.45) + lift * Math.pow(Math.abs(u), 3.5) * (1 - v) * (1 - v) - drop;
    return side === 0 ? [u * hx, y, hz] : side === 1 ? [hx, y, -u * hz] : side === 2 ? [-u * hx, y, -hz] : [-hx, y, u * hz];
  };
  for (const drop of [0, 0.2]) for (let s = 0; s < 4; s++) {
    const base = pos.length / 3, len = s % 2 ? d : w;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = (2 * i) / NU - 1, v = j / NV; pos.push(...P(s, u, v, drop)); uv.push((u * len * (1 - 0.8 * v)) / 2 / tile, (v * Math.hypot(h, len / 2)) / tile); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = base + j * (NU + 1) + i, c = a + 1, e = a + NU + 1, f = e + 1; if (drop) idx.push(a, e, c, c, e, f); else idx.push(a, c, e, c, f, e); }
    if (!drop) { // the lip of the eave
      const q = pos.length / 3;
      for (let i = 0; i <= NU; i++) { const u = (2 * i) / NU - 1; pos.push(...P(s, u, 0, 0), ...P(s, u, 0, 0.2)); uv.push(0, 0, 0, 0.05); }
      for (let i = 0; i < NU; i++) { const a = q + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
/** the four hip ridges of hueRoof as raised ribs, with a small curl at each corner */
export const roofRibs = (b: Batch, w: number, d: number, h: number, mat: THREE.Material, m: THREE.Matrix4, o: { lift?: number; ridge?: number; r?: number } = {}) => {
  const lift = o.lift ?? h * 0.24, r = o.r ?? 0.12, rx = (w / 2) * (o.ridge ?? 0.06), rz = (d / 2) * 0.06;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = (v: number): V3 => [sx * lerp(w / 2, rx, v), h * Math.pow(v, 1.45) + lift * (1 - v) * (1 - v) + r * 0.5, sz * lerp(d / 2, rz, v)];
    for (let j = 0; j < 5; j++) b.add(rod(p(j / 5), p((j + 1) / 5), r, 6), mat, m);
    const e = p(0); b.add(rod(e, [e[0] + sx * 0.42, e[1] + 0.5, e[2] + sz * 0.42], r * 0.8, 6), mat, m);
  }
  if (rx > 0.6) b.add(rod([-rx, h + r * 0.4, 0], [rx, h + r * 0.4, 0], r * 1.3, 6), mat, m);
};
/** gable roof along x with a small overhang; eaves at y = 0 */
export const gable = (w: number, d: number, h: number, tile = 4) => {
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.quadraticCurveTo(-d * 0.2, h * 0.42, 0, h); sh.quadraticCurveTo(d * 0.2, h * 0.42, d / 2, 0); sh.lineTo(d / 2 - 0.25, -0.12); sh.lineTo(-d / 2 + 0.25, -0.12); sh.closePath();
  return perTile(new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 5 }), tile).rotateY(Math.PI / 2).translate(-w / 2, 0, 0);
};

// ---------------------------------------------------------------- houses
export type HouseKind = "tube" | "tile" | "thatch";
const WALLS = ["#f3d98b", "#f1e8d2", "#f2b98a", "#bfe0dc", "#f6cfcf", "#d9e6b4"], SHUT = ["#3f7f6a", "#3f6f9c", "#8a4a34"];
/** one house, its front toward +z of its own yaw. tube: 2-3 storeys of today; tile: low house with a tiled roof; thatch: old
 *  bamboo house with a straw roof */
export const house = (b: Batch, x: number, y: number, z: number, yaw: number, kind: HouseKind, seed = 1, s = 1) => {
  const r = rng(seed * 17 + 3), m = at(x, y, z, yaw, s), wall = flat(WALLS[Math.floor(r() * WALLS.length)]), shut = flat(SHUT[Math.floor(r() * 3)]), glass = flat("#4a6076"), trim = flat("#fbf6ea"), wood = flat("#7a4d30");
  const win = (wx: number, wy: number, zf: number, w = 1.1, h = 1.3) => { b.add(boxC(wx, wy, zf + 0.02, w + 0.24, h + 0.24, 0.1), trim, m).add(boxC(wx, wy, zf + 0.08, w, h, 0.08), glass, m); for (const q of [-1, 1]) b.add(boxC(wx + q * (w / 2 + 0.34), wy, zf + 0.07, 0.42, h, 0.1), shut, m); };
  if (kind === "tube") {
    const w = 5 + r() * 1.6, d = 9 + r() * 3, n = r() < 0.45 ? 3 : 2, H = 3.2;
    b.add(box(-w / 2, 0, -d / 2, w / 2, n * H, d / 2), wall, m).add(boxC(0, n * H + 0.12, 0, w + 0.5, 0.3, d + 0.5), trim, m);
    b.add(boxC(0, 1.25, d / 2 + 0.05, w * 0.62, 2.5, 0.12), shut, m);
    for (let i = 1; i < n; i++) { // balcony with a parapet, door-window behind it
      b.add(boxC(0, i * H, d / 2 + 0.55, w * 0.92, 0.22, 1.3), trim, m).add(boxC(0, i * H + 0.55, d / 2 + 1.12, w * 0.9, 0.8, 0.12), i % 2 ? shut : trim, m);
      win(0, i * H + 1.6, d / 2, w * 0.34, 1.7);
    }
    if (r() < 0.55) b.add(gable(w + 0.7, d * 0.72, 1.7), roofM("#c2603f"), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, n * H + 0.3, 0)));
    else b.add(boxC(-w * 0.2, n * H + 1.1, -d * 0.2, w * 0.5, 1.8, 2.6), wall, m).add(boxC(-w * 0.2, n * H + 2.05, -d * 0.2, w * 0.6, 0.18, 3), trim, m);
    return;
  }
  const w = 8.5 + r() * 2.5, d = 6.4, H = kind === "tile" ? 2.9 : 2.3, straw = kind === "thatch";
  b.add(box(-w / 2, 0, -d / 2, w / 2, H, d / 2 - 1.1), straw ? flat("#c69c5c") : wall, m).add(boxC(0, 0.12, 0.2, w + 0.8, 0.26, d + 0.6), stoneM(), m);
  b.add(boxC(0, 1.1, d / 2 - 1.05, 1.7, 2.1, 0.12), wood, m);
  for (const q of [-1, 1]) if (straw) b.add(boxC(q * w * 0.3, 1.35, d / 2 - 1.04, 1.2, 0.95, 0.1), wood, m); else win(q * w * 0.31, 1.6, d / 2 - 1.1, 1.0, 1.1);
  for (let i = 0; i < 5; i++) { const cx = -w / 2 + 0.3 + (i * (w - 0.6)) / 4; b.add(rod([cx, 0.2, d / 2 - 0.1], [cx, H, d / 2 - 0.1], 0.11, 7), straw ? flat("#8a6a3c") : wood, m); }
  const up = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, H - 0.05, 0));
  b.add(gable(w + 1.4, d + 1.7, straw ? 3 : 2.4), straw ? lam("bhStraw", () => ({ color: "#c79f58", side: THREE.DoubleSide })) : roofM("#b5553a"), up);
  if (!straw) b.add(boxC(0, 2.42, 0, w + 1.5, 0.3, 0.36), flat("#8d3f2c"), up);
};
/** rows of houses that look at the river: from a to e, every `step` metres, fronts turned by yaw */
export const street = (b: Batch, a: P2, e: P2, y: number, yaw: number, kinds: readonly HouseKind[], step: number, seed: number, skip?: (x: number, z: number) => boolean) => {
  const L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.floor(L / step), r = rng(seed);
  for (let i = 0; i <= n; i++) {
    const u = i / Math.max(1, n), x = lerp(a[0], e[0], u) + (r() - 0.5) * 2, z = lerp(a[1], e[1], u) + (r() - 0.5) * 2;
    if (!skip?.(x, z)) house(b, x, y, z, yaw, kinds[i % kinds.length], seed * 31 + i, 0.95 + r() * 0.2);
  }
};

// ---------------------------------------------------------------- things that move
/** steam or smoke: a puff leaves src(t) every dt seconds, rises, grows and closes up at the end of its life */
export const puffs = (o: { dt?: number; life?: number; size?: number; color?: string; rise?: number; wind?: V3 } = {}) => {
  const dt = o.dt ?? 0.17, life = o.life ?? 2.4, size = o.size ?? 1.7, rise = o.rise ?? 3.2, wind = o.wind ?? [-1.6, 0, 1.2], n = Math.ceil(life / dt) + 1, G = new THREE.Group(), mat = figure(o.color ?? "#f3efe6");
  const lump = new Batch();
  for (const [x, y, z, k] of [[0, 0, 0, 1], [0.62, 0.22, 0.2, 0.66], [-0.55, 0.3, -0.25, 0.7], [0.05, 0.55, 0.3, 0.62]] as const) lump.add(new THREE.SphereGeometry(k, 12, 9).translate(x, y, z), mat);
  const tmp = new THREE.Group(), geo = lump.build(tmp)[0].geometry, list = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.visible = false; G.add(m); return m; });
  return {
    group: G,
    /** src gives the chimney at a time, or null when it does not smoke (yet) */
    update: (t: number, src: (t: number) => V3 | null) => {
      const k0 = Math.floor(t / dt);
      list.forEach((m, i) => {
        const id = k0 - i, te = id * dt, age = t - te, p = age <= life ? src(te) : null;
        m.visible = p !== null;
        if (!p) return;
        const f = Math.sin(id * 91.7) * 43758.5, q = f - Math.floor(f); // every puff has its own size and drift
        const u = age / life, s = size * (0.72 + 0.56 * q) * (0.22 + 0.95 * Math.pow(u, 0.6)) * clamp01((1 - u) / 0.28), h = Math.sin(id * 12.9) * 0.62 * size;
        m.position.set(p[0] + wind[0] * age + h * u, p[1] + rise * (0.8 + 0.45 * q) * Math.pow(age, 0.72), p[2] + wind[2] * age + Math.cos(id * 7.3) * 0.7 * size * u);
        m.rotation.set(id * 0.9, id * 1.7 + age * 0.4, 0); m.scale.setScalar(Math.max(0.001, s));
      });
    },
  };
};
/** drops of water thrown up at a point: update(age in seconds since the hit); hidden before 0 and after they fell back */
export const spray = (n: number, power = 6, seed = 3) => {
  const G = new THREE.Group(), r = rng(seed), mat = figure("#eaf7fb"), geo = new THREE.SphereGeometry(1, 8, 6);
  const drops = Array.from({ length: n }, () => {
    const m = new THREE.Mesh(geo, mat), a = r() * Math.PI * 2, out = (0.25 + r() * 0.75) * power * 0.42, up = (0.55 + r() * 0.6) * power;
    m.visible = false; G.add(m);
    return { m, vx: Math.cos(a) * out, vz: Math.sin(a) * out, up, s: 0.1 + r() * 0.2, ox: (r() - 0.5) * 1.6, oz: (r() - 0.5) * 1.6 };
  });
  return {
    group: G,
    update: (age: number) => drops.forEach((d) => {
      const y = d.up * age - 4.9 * age * age;
      d.m.visible = age > 0 && y > -0.1;
      if (d.m.visible) { d.m.position.set(d.ox + d.vx * age, y, d.oz + d.vz * age); d.m.scale.set(d.s, d.s * (1 + 0.12 * Math.abs(d.up - 9.8 * age)), d.s); }
    }),
  };
};
