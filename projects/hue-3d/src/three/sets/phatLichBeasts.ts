// EP14: the royal elephant and horse. One skin: legs start inside the body, the trunk is a single bent tube, so nothing comes apart
// when they walk. Posed as pure functions of time. Metres, front = +z.
import * as THREE from "three";
import { Batch, boxC, figure, rod } from "../kit";
import { C, TAU } from "./phatLichKit";

const ell = (rx: number, ry: number, rz: number, x: number, y: number, z: number) => new THREE.SphereGeometry(1, 26, 18).scale(rx, ry, rz).translate(x, y, z);
const turned = (p: ReadonlyArray<readonly [number, number]>, seg = 22) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export type Beast = { readonly group: THREE.Group; readonly pose: (t: number, moving: boolean) => void };

/** tube along a curve in the y-z plane (x sways); one closed skin, bent again every frame */
const makeTube = (rings: number, seg: number, r: (u: number) => number, mat: THREE.Material) => {
  const g = new THREE.BufferGeometry(), idx: number[] = [], pos = new Float32Array((rings * seg + 1) * 3);
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + ((j + 1) % seg); idx.push(a, b, a + seg, b, b + seg, a + seg); }
  for (let j = 0; j < seg; j++) idx.push((rings - 1) * seg + j, (rings - 1) * seg + ((j + 1) % seg), rings * seg);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  return {
    mesh,
    /** from p, first heading a (rad below +z), then turning by turn(u) each step of length d */
    bend: (p: readonly [number, number, number], a: number, d: number, turn: (u: number) => number, sway: (u: number) => number) => {
      let y = p[1], z = p[2];
      for (let i = 0; i < rings; i++) {
        const u = i / (rings - 1), R = r(u), cx = p[0] + sway(u);
        for (let j = 0; j < seg; j++) { const q = (j / seg) * TAU, c = Math.cos(q) * R, s = Math.sin(q) * R; pos.set([cx + c, y + s * Math.cos(a), z + s * Math.sin(a)], (i * seg + j) * 3); }
        if (i === rings - 1) pos.set([cx, y - Math.sin(a) * 0.02, z + Math.cos(a) * 0.02], rings * seg * 3);
        a += turn(u); y -= Math.sin(a) * d; z += Math.cos(a) * d;
      }
      g.getAttribute("position").needsUpdate = true; g.computeVertexNormals();
    },
  };
};

export const makeElephant = (): Beast => {
  const g = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), skin = figure("#a3aab6"), dark = figure("#868d9b"), red = figure("#d2352c"), gold = figure(C.gold), b = new Batch(), h = new Batch();
  b.add(ell(0.96, 0.95, 1.5, 0, 2.18, -0.05), skin).add(ell(0.82, 0.92, 0.8, 0, 2.2, 0.72), skin).add(ell(0.86, 0.9, 0.78, 0, 2.12, -0.86), skin).add(ell(0.56, 0.64, 0.7, 0, 2.42, 1.32), skin);
  b.add(rod([0, 2.35, -1.6], [0, 1.45, -1.78], 0.045, 8), skin).add(ell(0.08, 0.17, 0.08, 0, 1.36, -1.79), figure("#4a4650"));
  // saddle cloth: a shell a little wider than the back, two gold borders, tassels
  const shell = (rx: number, ry: number, rz: number, th: number) => new THREE.SphereGeometry(1, 36, 16, 0, TAU, 0, th).scale(rx, ry, rz).translate(0, 2.2, -0.08);
  b.add(shell(1.03, 1.02, 0.86, Math.PI * 0.53), red).add(shell(1.045, 1.035, 0.875, Math.PI * 0.3), figure("#f5c93f")).add(new THREE.TorusGeometry(1, 0.045, 8, 44).rotateX(Math.PI / 2).scale(1.03, 1.4, 0.86).translate(0, 2.11, -0.08), gold);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; b.add(ell(0.045, 0.1, 0.045, Math.cos(a) * 1.05, 1.98, Math.sin(a) * 0.88 - 0.08), gold); }
  b.add(boxC(0, 3.3, -0.1, 0.9, 0.12, 0.9), red).add(boxC(0, 3.37, -0.1, 0.94, 0.05, 0.94), gold); for (const x of [-0.42, 0.42]) { for (const z of [-0.52, 0.32]) b.add(rod([x, 3.36, z], [x, 3.72, z], 0.035, 8), red); b.add(rod([x, 3.7, -0.54], [x, 3.7, 0.34], 0.035, 8), gold); } b.add(rod([-0.42, 3.7, -0.52], [0.42, 3.7, -0.52], 0.035, 8), gold);
  b.build(body); g.add(body);
  h.add(ell(0.58, 0.68, 0.6, 0, 0, 0), skin).add(ell(0.31, 0.27, 0.3, -0.2, 0.46, 0.04), skin).add(ell(0.31, 0.27, 0.3, 0.2, 0.46, 0.04), skin).add(ell(0.34, 0.4, 0.34, 0, -0.18, 0.42), skin).add(ell(0.24, 0.13, 0.26, 0, -0.62, 0.32), skin);
  for (const s of [-1, 1]) {
    h.add(ell(0.062, 0.075, 0.05, s * 0.41, 0.1, 0.44), figure(C.ink, 0)).add(ell(0.02, 0.024, 0.02, s * 0.415, 0.135, 0.484), figure("#ffffff")).add(ell(0.1, 0.035, 0.07, s * 0.4, 0.205, 0.42), dark);
    h.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(s * 0.24, -0.4, 0.5), new THREE.Vector3(s * 0.36, -0.86, 0.82), new THREE.Vector3(s * 0.34, -0.72, 1.24)), 12, 0.058, 10), figure("#fff6e0")).add(ell(0.056, 0.056, 0.056, s * 0.34, -0.72, 1.24), figure("#fff6e0"));
  }
  h.add(ell(0.27, 0.34, 0.1, 0, 0.27, 0.5), red).add(ell(0.13, 0.17, 0.09, 0, 0.27, 0.55), gold).add(ell(0.05, 0.06, 0.05, 0, 0.27, 0.62), figure("#3aa36a")); h.build(head);
  const ears = [-1, 1].map((s) => { const e = new THREE.Group(), q = new Batch(); q.add(ell(0.4, 0.56, 0.06, s * 0.34, -0.16, 0), skin).add(ell(0.29, 0.42, 0.045, s * 0.35, -0.17, 0.035), dark); q.build(e); e.position.set(s * 0.42, 0.18, -0.06); head.add(e); return e; });
  const trunk = makeTube(18, 18, (u) => 0.235 * (1 - u) + 0.085 * u, skin); head.add(trunk.mesh);
  head.position.set(0, 2.52, 1.86); g.add(head);
  const legs = ([[-0.46, 0.86], [0.46, 0.86], [-0.46, -0.94], [0.46, -0.94]] as const).map(([x, z], i) => { const l = new THREE.Group(), q = new Batch(), f = i < 2; q.add(turned([[0.001, 0.42], [0.26, 0.34], [0.4, 0.05], [f ? 0.37 : 0.42, -0.35], [0.31, -0.85], [0.275, -1.2], [0.29, -1.5], [0.32, -1.68], [0.3, -1.75], [0.001, -1.75]]), skin); for (const k of [-1, 0, 1]) q.add(ell(0.075, 0.08, 0.045, k * 0.17, -1.655, 0.305 - Math.abs(k) * 0.055), figure("#efe3d2")); q.build(l); l.position.set(x, 1.75, z); g.add(l); return l; });
  return { group: g, pose: (t, mv) => {
    const w = t * 4.6, on = mv ? 1 : 0; legs.forEach((l, i) => { l.rotation.x = 0.2 * on * Math.sin(w + (i === 0 || i === 3 ? 0 : Math.PI)); });
    body.position.y = 0.025 * on * Math.sin(w * 2); body.rotation.z = 0.02 * on * Math.sin(w); head.position.y = 2.52 + 0.05 * on * Math.sin(w * 2 + 0.6); head.rotation.set(0.04 * Math.sin(w), 0.06 * Math.sin(t * 1.3), 0);
    trunk.bend([0, -0.12, 0.56], 0.75, 0.098, (u) => (u < 0.35 ? 0.13 : u < 0.68 ? 0.02 : -0.17) + 0.018 * Math.sin(t * 2.1), (u) => 0.22 * u * u * Math.sin(t * 1.9 + u * 1.5));
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.y = -s * (-0.55 + 0.2 * Math.sin(t * 3.6)); });
  } };
};

export const makeHorse = (col = "#a5623a"): Beast => {
  const g = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), coat = figure(col), mane = figure("#33231f"), red = figure("#d2352c"), gold = figure(C.gold), b = new Batch(), n = new Batch();
  b.add(ell(0.33, 0.37, 0.78, 0, 1.3, 0), coat).add(ell(0.32, 0.4, 0.38, 0, 1.33, 0.48), coat).add(ell(0.35, 0.39, 0.42, 0, 1.34, -0.5), coat);
  b.add(new THREE.SphereGeometry(1, 26, 12, 0, TAU, 0, Math.PI * 0.55).scale(0.385, 0.41, 0.36).translate(0, 1.32, -0.03), figure("#f5c93f")).add(new THREE.TorusGeometry(1, 0.055, 6, 32).rotateX(Math.PI / 2).scale(0.385, 0.5, 0.36).translate(0, 1.26, -0.03), red).add(ell(0.22, 0.09, 0.27, 0, 1.75, -0.03), red).add(ell(0.17, 0.1, 0.05, 0, 1.82, -0.26), red).add(ell(0.08, 0.1, 0.06, 0, 1.83, 0.2), red);
  b.add(new THREE.TorusGeometry(0.38, 0.03, 6, 28).scale(0.94, 1.08, 1).rotateX(0.25).translate(0, 1.34, 0.6), red); b.build(body); g.add(body);
  const tail = new THREE.Group(), tb = new Batch(); tb.add(ell(0.075, 0.42, 0.085, 0, -0.38, -0.05), mane); tb.build(tail); tail.position.set(0, 1.58, -0.88); g.add(tail);
  n.add(new THREE.CylinderGeometry(0.135, 0.25, 0.8, 18).translate(0, 0.36, 0).rotateX(0.62), coat).add(ell(0.24, 0.24, 0.24, 0, 0, 0), coat);
  n.add(ell(0.145, 0.17, 0.25, 0, 0.72, 0.56), coat).add(new THREE.CylinderGeometry(0.1, 0.145, 0.4, 16).rotateX(Math.PI / 2 + 0.62).translate(0, 0.59, 0.8), coat).add(ell(0.108, 0.115, 0.12, 0, 0.47, 0.96), figure("#d9b48e"));
  for (const s of [-1, 1]) n.add(new THREE.ConeGeometry(0.045, 0.19, 10).rotateX(-0.15).translate(s * 0.085, 0.93, 0.44), coat).add(ell(0.026, 0.036, 0.028, s * 0.135, 0.76, 0.63), figure(C.ink, 0)).add(ell(0.013, 0.018, 0.012, s * 0.055, 0.49, 1.07), figure(C.ink, 0)).add(rod([s * 0.13, 0.6, 0.82], [s * 0.2, 0.16, -0.1], 0.013, 6), red);
  for (let i = 0; i < 8; i++) n.add(ell(0.05, 0.13, 0.1, 0, 0.1 + i * 0.115, -0.16 + i * 0.076), mane);
  n.add(ell(0.06, 0.05, 0.13, 0, 0.88, 0.58), mane).add(new THREE.TorusGeometry(0.132, 0.017, 6, 22).rotateX(0.62).translate(0, 0.58, 0.82), red).add(ell(0.06, 0.1, 0.06, 0, 0.12, 0.38), gold); n.build(neck); neck.position.set(0, 1.5, 0.66); g.add(neck);
  const legs = ([[-0.17, 0.56], [0.17, 0.56], [-0.18, -0.62], [0.18, -0.62]] as const).map(([x, z], i) => { const l = new THREE.Group(), lo = new THREE.Group(), q = new Batch(), p = new Batch(); q.add(turned([[0.001, 0.2], [0.13, 0.12], [i < 2 ? 0.125 : 0.16, -0.08], [0.095, -0.36], [0.07, -0.55], [0.001, -0.56]], 16), coat).add(ell(0.075, 0.075, 0.08, 0, -0.54, 0), coat); p.add(turned([[0.001, 0.02], [0.066, 0], [0.05, -0.22], [0.056, -0.42], [0.001, -0.43]], 14), coat).add(turned([[0.001, -0.4], [0.062, -0.41], [0.092, -0.55], [0.001, -0.555]], 14), mane); q.build(l); p.build(lo); lo.position.y = -0.54; l.add(lo); l.position.set(x, 1.095, z); g.add(l); return { l, lo }; });
  return { group: g, pose: (t, mv) => { const w = t * 8, on = mv ? 1 : 0; legs.forEach(({ l, lo }, i) => { const p = w + (i === 0 || i === 3 ? 0 : Math.PI); l.rotation.x = -0.42 * on * Math.sin(p); lo.rotation.x = 0.75 * on * Math.max(0, Math.cos(p)); }); body.position.y = 0.03 * on * Math.abs(Math.sin(w)); neck.rotation.x = 0.07 * Math.sin(w) * (on || 0.4); tail.rotation.set(0.25 + 0.1 * Math.sin(t * 3), 0, 0.18 * Math.sin(t * 2.4)); } };
};
