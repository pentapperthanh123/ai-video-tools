// Building blocks of the two new bridges (EP08): curved steel ribs, the parasol lamps, a pagoda tower, low houses, light pools.
// Metres, y up. Still parts go into the caller's Batch; nothing here moves by itself.
import * as THREE from "three";
import { ctex, facadeHD, roofHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, at, box, boxC, flat, lam, rod } from "../kit";
import type { V3 } from "../spec";

type P2 = readonly [number, number];

/** box-section rib along a curve in a plane z = const: `pts` = [x, y] of the axis, `w` = thickness along z, `depth(u)` = depth across
 *  the curve. One smooth skin, so no ink line at the joints of the segments. */
export const rib = (pts: readonly P2[], z: number, w: number, depth: number | ((u: number) => number)) => {
  const n = pts.length, pos: number[] = [], nor: number[] = [];
  const tan = pts.map((_, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const;
  });
  const edge = (i: number, s: number): P2 => {
    const h = (typeof depth === "function" ? depth(i / (n - 1)) : depth) / 2;
    return [pts[i][0] - tan[i][1] * h * s, pts[i][1] + tan[i][0] * h * s];
  };
  /** quad a b c d with one normal per corner; the winding follows the normals */
  const quad = (q: readonly V3[], m: readonly V3[]) => {
    const u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], v = [q[2][0] - q[0][0], q[2][1] - q[0][1], q[2][2] - q[0][2]];
    const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], out = c[0] * m[0][0] + c[1] * m[0][1] + c[2] * m[0][2] > 0;
    for (const k of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { pos.push(...q[k]); nor.push(...m[k]); }
  };
  for (let i = 0; i < n - 1; i++) {
    const a = edge(i, 1), b = edge(i + 1, 1), c = edge(i, -1), d = edge(i + 1, -1), z0 = z - w / 2, z1 = z + w / 2;
    const up = (k: number, s: number): V3 => [-tan[k][1] * s, tan[k][0] * s, 0];
    quad([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], [up(i, 1), up(i + 1, 1), up(i + 1, 1), up(i, 1)]);
    quad([[c[0], c[1], z0], [d[0], d[1], z0], [d[0], d[1], z1], [c[0], c[1], z1]], [up(i, -1), up(i + 1, -1), up(i + 1, -1), up(i, -1)]);
    for (const s of [-1, 1]) { const zz = s > 0 ? z1 : z0, m: V3 = [0, 0, s]; quad([[a[0], a[1], zz], [b[0], b[1], zz], [d[0], d[1], zz], [c[0], c[1], zz]], [m, m, m, m]); }
  }
  for (const [i, s] of [[0, -1], [n - 1, 1]] as const) {
    const a = edge(i, 1), c = edge(i, -1), m: V3 = [tan[i][0] * s, tan[i][1] * s, 0];
    quad([[a[0], a[1], z - w / 2], [a[0], a[1], z + w / 2], [c[0], c[1], z + w / 2], [c[0], c[1], z - w / 2]], [m, m, m, m]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  return g;
};

/** n + 1 points of a curve y = f(x) */
export const curve = (x0: number, x1: number, n: number, f: (x: number) => number): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, f(x)] as const; });

const lathe = (pts: readonly P2[], seg = 30) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

/** the lamp shaped like a royal parasol, as unit shapes (rim radius 1, rim at y = 0): a shallow dome, a valance under its rim, and
 *  the ribs, piping and fringe that only show up close. `TOP` = height of the finial over the rim. */
export const PARASOL_TOP = 0.66;
export const parasolGeo = () => {
  const dome = lathe([[0.001, 0.44], [0.1, 0.435], [0.3, 0.395], [0.52, 0.32], [0.74, 0.205], [0.9, 0.09], [1.0, 0]]);
  const skirt = lathe([[1.0, 0], [1.035, -0.05], [1.03, -0.29]]);
  const under = lathe([[0.001, 0.3], [0.5, 0.21], [0.97, -0.03]]);
  const trim = new Batch(), m = flat("#c2571d"), G = new THREE.Group();
  for (const [r, y, k] of [[1.02, 0, 0.032], [1.035, -0.29, 0.026], [0.13, 0.44, 0.03]] as const) trim.add(new THREE.TorusGeometry(r, k, 6, 36).rotateX(Math.PI / 2).translate(0, y, 0), m);
  trim.add(new THREE.SphereGeometry(0.075, 12, 9).translate(0, 0.52, 0), m).add(new THREE.ConeGeometry(0.04, 0.12, 10).translate(0, 0.6, 0), m);
  const trimGeo = trim.build(G)[0].geometry;
  const near = new Batch(), fr = flat("#e0862a");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), p: P2[] = [[0.13, 0.44], [0.36, 0.385], [0.6, 0.29], [0.82, 0.155], [1.0, 0.012]];
    for (let k = 0; k < p.length - 1; k++) near.add(rod([p[k][0] * c, p[k][1], p[k][0] * s], [p[k + 1][0] * c, p[k + 1][1], p[k + 1][0] * s], 0.014, 5), fr);
  }
  for (let i = 0; i < 40; i++) {
    const a = ((i + 0.5) / 40) * Math.PI * 2, c = Math.cos(a) * 1.03, s = Math.sin(a) * 1.03;
    near.add(new THREE.ConeGeometry(0.03, 0.2, 5).translate(c, -0.4, s), fr);
  }
  return { dome, skirt, under, trim: trimGeo, near: near.build(G)[0].geometry };
};

/** seven-storey octagonal pagoda tower on a green hill (the shape of Phước Duyên tower, no inscription); s = 1 is about 21 m */
export const pagodaTower = (b: Batch, x: number, y: number, z: number, s = 1) => {
  const m = at(x, y, z, Math.PI / 8, s), brick = flat("#d79a78"), dark = flat("#a9654a"), door = flat("#5e3528");
  b.add(new THREE.CylinderGeometry(4.6, 5.0, 1.2, 8).translate(0, 0.6, 0), flat("#cdbfa9"), m);
  let h = 1.2;
  for (let i = 0; i < 7; i++) {
    const r = 3.5 - i * 0.29, t = 2.75 - i * 0.12;
    b.add(new THREE.CylinderGeometry(r * 0.96, r, t, 8).translate(0, h + t / 2, 0), brick, m);
    b.add(new THREE.CylinderGeometry(r * 1.02, r * 1.28, 0.42, 8).translate(0, h + t + 0.1, 0), dark, m);
    for (let k = 0; k < 4; k++) b.add(boxC(0, h + t * 0.45, r * 0.92, 0.95, t * 0.55, 0.12).rotateY(Math.PI / 8 + (k * Math.PI) / 2), door, m);
    h += t + 0.2;
  }
  b.add(new THREE.ConeGeometry(1.7, 1.3, 8).translate(0, h + 0.6, 0), dark, m).add(rod([0, h + 1.1, 0], [0, h + 2.9, 0], 0.22, 8), flat("#e8c45a"), m);
};

/** low house with a tiled gable roof, foot at (x, y, z) */
export const lowHouse = (b: Batch, x: number, y: number, z: number, w: number, d: number, h: number, yaw: number, k = 0) => {
  const wall = lam(`ep8wall${k % 3}`, () => ({ map: facadeHD(`ep8f${k % 3}`, 8, 4, { wall: ["#f0dfae", "#f3ead2", "#e9c98a"][k % 3], shutter: ["#5a7a6a", "#7a5a48", "#4f7286"][k % 3] }) }));
  const roof = lam(`ep8roof${k % 2}`, () => ({ map: roofHD(k % 2 ? "#b5553a" : "#a8492f") })), m = at(x, y, z, yaw);
  b.add(box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 4), wall, m);
  const sh = new THREE.Shape().moveTo(-d / 2 - 0.5, 0).lineTo(d / 2 + 0.5, 0).lineTo(0, d * 0.4).closePath();
  b.add(new THREE.ExtrudeGeometry(sh, { depth: w + 0.9, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-(w + 0.9) / 2, h, 0), roof, m);
};

/** warm pool of light on the ground under a lamp: soft round picture added to what lies below */
export const poolMat = (k: number, hex = "#ffb347") => {
  const map = ctex("ep8pool", 256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 4, 128, 128, 126);
    r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,0.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  return new THREE.MeshBasicMaterial({ map, color: new THREE.Color(hex).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
};
export const poolGeo = (r: number) => new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2);

/** thin things that must stay pale lines instead of ink strokes (hangers, stay cables) */
export const noInk = (b: Batch, G: THREE.Object3D, cast = false) => { for (const m of b.build(G, { cast, receive: false })) m.layers.set(NOINK); };
