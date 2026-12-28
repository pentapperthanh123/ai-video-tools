// Buildings and relics of chùa Thiên Mụ, each built around its own origin with the ground at y = 0 and the front toward +z.
// thienMu.ts places them on the hill and decides which era shows what. Metres, life size (people of the cast are about 1.75 m).
import * as THREE from "three";
import { ctex, roofHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, at, beam, box, boxC, flat, glow, lam, metal, rng, rod } from "../kit";
import { clamp01, lerp, smoother } from "../spec";

export const brick = () => lam("tmBrick", () => ({ map: stoneHD("tmBrickHD", ["#d99a80", "#d08d73", "#e2a78e", "#c98468"], "#a86a55") }));
export const stone = () => lam("tmStone", () => ({ map: stoneHD("tmStoneHD", ["#d2c9ba", "#c7beaf", "#dbd2c3", "#bdb4a5"], "#9c9385") }));
export const ochre = () => flat("#ecd9ae");
export const tileR = () => lam("tmRoofR", () => ({ map: roofHD("#b04731") }));
export const tileY = () => lam("roofGold", () => ({ map: roofHD("#d9a62e") }));
export const wood = () => flat("#7a4630"), woodD = () => flat("#4f2f22"), lacquer = () => flat("#a3352b"), gold = () => metal("#f2be35", "tmGold");
const DARK = "#3a2a2c";

/** flat facets: one normal per triangle */
export const facet = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute("normal"); n.computeVertexNormals(); return n; };
const uvK = (g: THREE.BufferGeometry, su: number, sv: number) => { const uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return g; };

/** concave roof over a regular n-gon: outer radius R at the eaves, r1 at the top, flat side to the front */
export const polyRoof = (n: number, R: number, h: number, y: number, r1 = 0.12) => {
  const pts = [0, 0.18, 0.4, 0.66, 1].map((u) => new THREE.Vector2(lerp(R, r1, Math.pow(u, 0.8)), h * Math.pow(u, 1.45)));
  return facet(uvK(new THREE.LatheGeometry(pts, n), (R * 5.6) / 3, (R + h) / 3)).rotateY(Math.PI / n).translate(0, y, 0);
};
/** closed board under the eaves */
export const eave = (n: number, R: number, y: number, th = 0.2) => new THREE.CylinderGeometry(R, R * 0.97, th, n).rotateY(Math.PI / n).translate(0, y, 0);

/** hipped roof over a rectangle with a ridge along x and lifted corners */
export const rectRoof = (w: number, d: number, ridge: number, h: number, y: number) => {
  const pos: number[] = [], uv: number[] = [], NU = 6, NS = 8;
  const P = (side: number, s: number, u: number) => {
    const X = lerp(w / 2, ridge / 2, u), Z = lerp(d / 2, 0, u), k = 2 * s - 1, up = h * Math.pow(u, 1.4) + 0.09 * h * Math.pow(1 - u, 3) * Math.pow(Math.abs(k), 5);
    return side === 0 ? [k * X, y + up, Z] : side === 1 ? [X, y + up, -k * Z] : side === 2 ? [-k * X, y + up, -Z] : [-X, y + up, k * Z];
  };
  for (let side = 0; side < 4; side++) for (let i = 0; i < NU; i++) for (let j = 0; j < NS; j++) {
    const len = side % 2 ? d : w, q = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i], [j + 1, i + 1], [j, i + 1]];
    for (const [a, b] of q) { pos.push(...P(side, a / NS, b / NU)); uv.push(((a / NS) * len) / 3, ((b / NU) * Math.hypot(h, d / 2)) / 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
};
/** a full tiled roof: tiles, a wooden underside (no flat ceiling, so timber below stays in view), an eave board that follows the lifted
 *  corners, and the four hip ridges. Same measures as rectRoof. */
export const tileRoof = (b: Batch, w: number, d: number, ridge: number, h: number, y: number, tiles: THREE.Material, m?: THREE.Matrix4) => {
  const put = (g: THREE.BufferGeometry, mat: THREE.Material) => { b.add(g, mat, m); };
  put(rectRoof(w, d, ridge, h, y), tiles);
  const under = rectRoof(w - 0.06, d - 0.06, ridge, h, y - 0.12), p = under.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 3) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i); p.setXYZ(i, p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)); p.setXYZ(i + 1, x, yy, z); }
  under.computeVertexNormals(); put(under, flat("#9a5a35"));
  const N = 12, lift = (k: number) => 0.09 * h * Math.pow(Math.abs(k), 5);
  for (let side = 0; side < 4; side++) for (let j = 0; j < N; j++) {
    const e = (q: number): [number, number, number] => { const k = (2 * q) / N - 1, X = w / 2, Z = d / 2, yy = y + lift(k) - 0.07; return side === 0 ? [k * X, yy, Z] : side === 1 ? [X, yy, -k * Z] : side === 2 ? [-k * X, yy, -Z] : [-X, yy, k * Z]; };
    put(beam(e(j), e(j + 1), 0.2, 0.26), lacquer());
  }
  const hip = (sx: number, sz: number, u: number): [number, number, number] => [sx * lerp(w / 2, ridge / 2, u), y + h * Math.pow(u, 1.4) + 0.09 * h * Math.pow(1 - u, 3) + 0.08, sz * lerp(d / 2, 0, u)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (let i = 0; i < 6; i++) put(rod(hip(sx, sz, i / 6), hip(sx, sz, (i + 1) / 6), 0.17, 8), flat("#c9713f"));
    put(new THREE.SphereGeometry(0.24, 12, 10).translate(...hip(sx, sz, 0)), gold());
  }
};
/** ridge of a hall, `len` long with its foot at y: a bar, a horn that grows out of each end and curls inward, a pearl on a lotus foot in the middle */
export const ridgeSet = (b: Batch, len: number, y: number, k = 1, m?: THREE.Matrix4) => {
  const V = (x: number, yy: number) => new THREE.Vector3(x, yy, 0), H = 0.42 * k;
  b.add(boxC(0, y + H / 2 - 0.2, 0, len + 0.5 * k, H + 0.34, 0.42 * k), flat("#c9713f"), m).add(boxC(0, y + H - 0.02, 0, len + 0.7 * k, 0.12 * k, 0.56 * k), gold(), m);
  for (const s of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3([V(-0.75, 0.08), V(-0.05, 0.2), V(0.5, 0.55), V(0.66, 1.1), V(0.36, 1.52), V(-0.08, 1.42), V(-0.14, 1.08), V(0.1, 0.98)]), NT = 40, NR = 12, g = new THREE.TubeGeometry(c, NT, 1, NR, false), p = g.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i <= NT; i++) { const o = c.getPointAt(i / NT), q = lerp(0.3, 0.1, Math.pow(i / NT, 0.8)); for (let j = 0; j <= NR; j++) { const n = i * (NR + 1) + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * q, o.y + (p.getY(n) - o.y) * q, o.z + (p.getZ(n) - o.z) * q); } }
    const horn = [g, new THREE.SphereGeometry(0.15, 12, 10).translate(0.1, 0.98, 0)];
    for (const h of horn) { h.scale(k, k, k); if (s < 0) h.rotateY(Math.PI); b.add(h.translate(s * (len / 2 - 0.05 * k), y + H, 0), gold(), m); }
  }
  b.add(new THREE.LatheGeometry([[0.001, 0], [0.55, 0], [0.5, 0.12], [0.24, 0.24], [0.3, 0.36], [0.46, 0.62], [0.4, 0.9], [0.2, 1.1], [0.08, 1.32], [0.001, 1.5]].map(([x, yy]) => new THREE.Vector2(x * k, yy * k)), 20).translate(0, y + H, 0), gold(), m);
};
/** round-headed doorway or niche lying on a wall whose surface is z = 0 */
export const arch = (w: number, h: number, th = 0.12) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 10 });
};
/** small seated golden figure of the Buddha, s = height in metres */
export const buddha = (b: Batch, m: THREE.Matrix4, s = 1) => {
  const k = new THREE.Matrix4().makeScale(s, s, s).premultiply(m), g = gold(), e = (r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 14, 10).scale(sx, sy, sz).translate(x, y, z);
  b.add(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 16).translate(0, 0.07, 0), flat("#c0453a"), k).add(e(0.36, 1.25, 0.45, 0.95, 0, 0.27, 0.04), g, k).add(e(0.23, 1, 1.35, 0.8, 0, 0.5, 0), g, k).add(e(0.14, 1, 1.1, 1, 0, 0.85, 0.02), g, k).add(e(0.06, 1, 1, 1, 0, 1.0, 0), g, k);
};

// ---------------------------------------------------------------- Tháp Phước Duyên (1844-1845, 21 m, 8 sides, 7 storeys)
export const TIERS = Array.from({ length: 7 }, (_, i) => ({ r: 4.9 - 0.5 * i, h: 2.8 - 0.17 * i })).reduce<Array<{ r: number; h: number; y: number }>>((a, q) => [...a, { ...q, y: a.length ? a[a.length - 1].y + a[a.length - 1].h + 0.28 : 1.5 }], []);
export const TOWER_H = 21;
export const tower = () => {
  const G = new THREE.Group(), base = new Batch(), tiers: Array<{ g: THREE.Group; lit: THREE.Object3D; y: number }> = [], B = brick(), S = stone(), R = tileR();
  base.add(new THREE.CylinderGeometry(6.4, 6.8, 0.8, 8).rotateY(Math.PI / 8).translate(0, 0.4, 0), S).add(new THREE.CylinderGeometry(5.7, 5.9, 0.7, 8).rotateY(Math.PI / 8).translate(0, 1.15, 0), S);
  for (let s = 0; s < 4; s++) base.add(box(-1.3, 0, 6.0, 1.3, 1.5 - s * 0.36, 6.3 + s * 0.42), S);
  base.build(G);
  TIERS.forEach(({ r, h, y }, i) => {
    const g = new THREE.Group(), b = new Batch(), l = new Batch(), ap = r * Math.cos(Math.PI / 8);
    b.add(facet(uvK(new THREE.CylinderGeometry(r * 0.965, r, h, 8), (r * 6) / 3, h / 3)).rotateY(Math.PI / 8).translate(0, h / 2, 0), B);
    b.add(new THREE.CylinderGeometry(r * 1.07, r * 1.02, 0.2, 8).rotateY(Math.PI / 8).translate(0, h, 0), S).add(polyRoof(8, r * 1.3, 0.62, h + 0.08, r * 0.86), R).add(eave(8, r * 1.29, h + 0.06, 0.1), S);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4, c = a + Math.PI / 8, m = at(0, 0, 0, a);
      b.add(boxC(Math.sin(c) * r * 0.985, h / 2, Math.cos(c) * r * 0.985, 0.2, h, 0.2), S);
      if (k % 2 === 0) { // doorway (ground floor, front) or shrine niche on the four main sides
        const w = i === 0 && k === 0 ? 1.7 : Math.max(0.8, 1.35 - i * 0.09), H = Math.min(h - 0.5, i === 0 && k === 0 ? 2.25 : 1.85 - i * 0.1), y0 = i === 0 && k === 0 ? 0 : 0.34;
        b.add(arch(w + 0.3, H + 0.16, 0.12).translate(0, y0 - 0.02, ap * 0.985), S, m).add(arch(w, H, 0.17).translate(0, y0, ap * 0.985), flat(DARK), m);
        l.add(arch(w * 0.94, H * 0.97, 0.05).translate(0, y0 + 0.02, ap * 0.985 + 0.15), glow("#ffc763", 1.5), m);
        if (!(i === 0 && k === 0)) buddha(b, new THREE.Matrix4().multiplyMatrices(m, at(0, y0 + 0.05, ap * 0.985 + 0.24)), H * 0.62);
      } else b.add(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 18).rotateX(Math.PI / 2).translate(0, h * 0.55, ap * 0.985), S, m).add(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 18).rotateX(Math.PI / 2).translate(0, h * 0.55, ap * 0.985), flat(DARK), m);
    }
    if (i === 6) b.add(polyRoof(8, r * 1.0, 1.0, h + 0.5, 0.3), R).add(new THREE.CylinderGeometry(0.16, 0.42, 0.7, 12).translate(0, h + 1.65, 0), gold()).add(new THREE.SphereGeometry(0.36, 14, 10).translate(0, h + 2.1, 0), gold()).add(new THREE.ConeGeometry(0.16, 0.8, 10).translate(0, h + 2.75, 0), gold());
    b.build(g);
    const lit = new THREE.Group(); l.build(lit, { cast: false, receive: false }); g.add(lit); g.position.y = y; G.add(g);
    tiers.push({ g, lit, y });
  });
  return {
    group: G,
    /** build 0..1: the storeys are set down one after another; lit: number of storeys with light in their niches */
    pose: (build: number, lit: number) => tiers.forEach((q, i) => {
      const k = clamp01(build * 7 - i), e = smoother(k);
      const sxz = 0.9 + 0.1 * e;
      q.g.visible = k > 0.001; q.g.position.y = q.y; q.g.scale.set(sxz, Math.max(0.01, e), sxz); q.lit.visible = lit > i + 0.02;
    }),
  };
};

/** the same tower with its three front sides open: spiral stairs, a shrine on every floor, a removable ladder to the 7th */
export const cutTower = () => {
  const G = new THREE.Group(), b = new Batch(), B = brick(), S = stone(), R = tileR(), inner = flat("#f3e2c0"), rail = flat("#8a4a34");
  const ladderG = new THREE.Group(), lb = new Batch();
  const tierLits: THREE.Group[] = [], tierHalos: THREE.Mesh[] = [];
  const stairDots: THREE.Mesh[] = [];
  const stairStopG = new THREE.Group();
  let topAura: THREE.Mesh | null = null;
  b.add(new THREE.CylinderGeometry(6.4, 6.8, 0.8, 8).rotateY(Math.PI / 8).translate(0, 0.4, 0), S).add(new THREE.CylinderGeometry(5.7, 5.9, 0.7, 8).rotateY(Math.PI / 8).translate(0, 1.15, 0), S);
  const haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd466").multiplyScalar(1.45), side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false });
  const dotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc93c").multiplyScalar(1.6) });
  const auraMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf5a").multiplyScalar(1.5), side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false });
  const stopMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#e8423a").multiplyScalar(1.35), side: THREE.DoubleSide });
  TIERS.forEach(({ r, h, y }, i) => {
    const ap = r * Math.cos(Math.PI / 8), side = 2 * r * Math.sin(Math.PI / 8);
    for (let k = 2; k <= 6; k++) {
      const m = at(0, y, 0, (k * Math.PI) / 4);
      b.add(box(-side / 2, 0, ap - 0.3, side / 2, h, ap, 3), B, m).add(box(-side / 2 + 0.1, 0, ap - 0.36, side / 2 - 0.1, h - 0.02, ap - 0.301), inner, m);
      b.add(new THREE.BoxGeometry(side * 1.26, 0.13, 1.15).rotateX(0.5).translate(0, h + 0.2, ap + 0.32), R, m);
    }
    b.add(new THREE.CylinderGeometry(r * 0.99, r * 0.99, 0.2, 8).rotateY(Math.PI / 8).translate(0, y - 0.1, 0), S); // floor, its edge drawn by the cut
    // stairs on the left, shrine on the right, so that neither hides the other
    const big = i === 6, sx = -ap * 0.36, rs = Math.min(2.0, ap * 0.5), sz = -0.15, bx = big ? 0 : ap * 0.42;
    if (i < 5) { // one turn of stairs around a newel post
      b.add(rod([sx, y, sz], [sx, y + h + 0.28, sz], 0.15, 10), rail);
      const n = 12;
      for (let q = 0; q < n; q++) {
        const a = -0.2 + (q / n) * Math.PI * 1.9, yy = y + ((q + 1) / n) * (h + 0.26);
        b.add(new THREE.BoxGeometry(rs, 0.15, 0.72).translate(rs / 2 + 0.08, yy - 0.08, 0), flat(q % 2 ? "#e08a5a" : "#eba274"), at(sx, 0, sz, a));
        if (q % 3 === 0) {
          const dm = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), dotMat);
          const dr = rs * 0.62;
          dm.position.set(sx + Math.cos(a) * dr, yy + 0.18, sz - Math.sin(a) * dr);
          dm.layers.set(NOINK);
          dm.visible = false;
          G.add(dm);
          stairDots.push(dm);
        }
      }
    }
    if (i === 5) { // the last flight is a removable wooden ladder (separate group so it can hide/drop!)
      for (const s of [-0.28, 0.28]) lb.add(beam([sx + s, y, 0.75], [sx * 0.6 + s, y + h + 0.95, -0.1], 0.11), flat("#e8a94f"));
      for (let q = 1; q < 8; q++) { const u = q / 8, x = sx * (1 - 0.4 * u); lb.add(rod([x - 0.28, y + u * (h + 0.95), 0.75 - 0.85 * u], [x + 0.28, y + u * (h + 0.95), 0.75 - 0.85 * u], 0.05, 6), flat("#e8a94f")); }
      // red stop ring right where the spiral stairs end on floor 6
      const sr = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.86, 24).rotateX(-Math.PI / 2), stopMat);
      sr.position.set(sx, y + 0.08, sz + 0.1);
      sr.layers.set(NOINK);
      stairStopG.add(sr);
      const sb = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.2), stopMat);
      sb.position.set(sx, y + 0.12, sz + 0.1);
      sb.rotation.y = 0.78;
      sb.layers.set(NOINK);
      stairStopG.add(sb);
      const sb2 = sb.clone();
      sb2.rotation.y = -0.78;
      stairStopG.add(sb2);
      stairStopG.visible = false;
      G.add(stairStopG);
    }
    b.add(boxC(bx, y + 0.22, -ap * (big ? 0.42 : 0.36), big ? 1.5 : 1.2, 0.44, 0.7), lacquer());
    buddha(b, at(bx, y + 0.44, -ap * (big ? 0.42 : 0.36)), big ? 1.28 : 1.05);
    const tl = new THREE.Group(), lBatch = new Batch();
    lBatch.add(new THREE.SphereGeometry(0.13, 10, 8).translate(-ap * 0.55, y + h - 0.35, -ap * 0.4), glow("#ffd27a", 2.4)).add(new THREE.SphereGeometry(0.13, 10, 8).translate(ap * 0.55, y + h - 0.35, -ap * 0.4), glow("#ffd27a", 2.4));
    lBatch.build(tl, { cast: false, receive: false });
    G.add(tl);
    tierLits.push(tl);
    const halo = new THREE.Mesh(new THREE.RingGeometry(big ? 0.56 : 0.42, big ? 0.74 : 0.56, 24), haloMat);
    halo.position.set(bx, y + (big ? 1.08 : 0.94), -ap * (big ? 0.42 : 0.36) - 0.18);
    halo.layers.set(NOINK);
    halo.visible = false;
    G.add(halo);
    tierHalos.push(halo);
    if (big) {
      topAura = new THREE.Mesh(new THREE.CircleGeometry(1.45, 28), auraMat);
      topAura.position.set(0, y + 0.96, -ap * 0.42 - 0.24);
      topAura.layers.set(NOINK);
      topAura.visible = false;
      G.add(topAura);
      b.add(new THREE.CylinderGeometry(r * 1.05, r * 1.12, 0.2, 8).rotateY(Math.PI / 8).translate(0, y + h + 0.1, 0), S).add(polyRoof(8, r * 1.28, 1.5, y + h + 0.18, 0.3), R).add(new THREE.CylinderGeometry(0.16, 0.42, 0.7, 12).translate(0, y + h + 1.8, 0), gold()).add(new THREE.SphereGeometry(0.36, 14, 10).translate(0, y + h + 2.25, 0), gold());
    }
  });
  b.build(G);
  lb.build(ladderG);
  G.add(ladderG);
  return {
    group: G,
    pose: (opts?: { ladder?: number; lit?: number; topGlow?: number; stairGlow?: number }) => {
      const lad = clamp01(opts?.ladder ?? 1);
      const eLad = smoother(lad);
      ladderG.visible = lad > 0.01;
      ladderG.position.set(0, (1 - eLad) * 1.8, (1 - eLad) * 1.4);
      const lit = opts?.lit ?? 7;
      for (let i = 0; i < 7; i++) {
        const on = lit > i + 0.05;
        tierLits[i].visible = on;
        tierHalos[i].visible = lit < 7 ? on : false;
      }
      const sg = clamp01(opts?.stairGlow ?? 0);
      stairDots.forEach((dm, idx) => {
        const threshold = (idx + 0.3) / Math.max(1, stairDots.length);
        dm.visible = sg > threshold;
      });
      stairStopG.visible = sg > 0.88;
      const tg = clamp01(opts?.topGlow ?? 0);
      if (topAura) {
        topAura.visible = tg > 0.02;
        auraMat.opacity = 0.52 * tg;
        topAura.scale.setScalar(0.8 + 0.35 * tg);
      }
    },
  };
};

// ---------------------------------------------------------------- Đình Hương Nguyện: before the tower until the storm of 1904
export const DINH = { H: 4.5, WHEEL_Y: 10.35, WHEEL_R: 1.15 } as const;
export const dinh = () => {
  const G = new THREE.Group(), base = new Batch(), H = 3.7, y0 = 0.8;
  base.add(boxC(0, 0.4, 0, 9.4, 0.8, 9.4, 3), stone()).add(boxC(0, 0.2, 5.1, 3.4, 0.4, 0.9, 3), stone());
  const baseG = new THREE.Group(); base.build(baseG); G.add(baseG);
  const cols: Array<{ g: THREE.Group; i: number }> = [], P: Array<[number, number]> = [];
  for (const x of [-3.6, -1.3, 1.3, 3.6]) for (const z of [-3.6, -1.3, 1.3, 3.6]) if (Math.abs(x) > 2 || Math.abs(z) > 2) P.push([x, z]);
  P.forEach(([x, z], i) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(rod([0, 0, 0], [0, H, 0], 0.21, 10), lacquer()).add(new THREE.CylinderGeometry(0.34, 0.4, 0.2, 12).translate(0, 0.1, 0), stone());
    b.build(g); g.position.set(x, y0, z); G.add(g); cols.push({ g, i });
  });
  const top = new THREE.Group(), fr = new Batch(), W = flat("#c07a3c"), W2 = flat("#dd9a52"); // plates, tie beams, rafters: light timber, so the bare frame reads from afar
  for (const s of [-1, 1]) {
    fr.add(boxC(0, 0.12, s * 3.6, 8.0, 0.3, 0.3), W).add(boxC(s * 3.6, 0.12, 0, 0.3, 0.3, 8.0), W).add(boxC(0, 0.12, s * 1.3, 7.4, 0.24, 0.24), W2).add(boxC(s * 1.3, 0.12, 0, 0.24, 0.24, 7.4), W2);
    for (const q of [-1, 1]) {
      // curved two-segment hip beams strictly underneath the concave roof tiles (zero tile piercing)
      fr.add(beam([s * 4.7, 0.18, q * 4.7], [s * 3.2, 0.52, q * 3.2], 0.18), W)
        .add(beam([s * 3.2, 0.52, q * 3.2], [s * 1.52, 1.65, q * 1.52], 0.18), W)
        .add(rod([s * 1.3, 0.1, q * 1.3], [s * 1.3, 2.9, q * 1.3], 0.16, 8), lacquer())
        .add(beam([s * 1.9, 2.95, q * 1.9], [0, 4.6, 0], 0.18), W);
    }
    fr.add(boxC(0, 2.05, s * 1.3, 3.0, 0.24, 0.24), W).add(boxC(s * 1.3, 2.05, 0, 0.24, 0.24, 3.0), W).add(boxC(0, 2.9, s * 1.3, 3.0, 0.22, 0.22), W).add(boxC(s * 1.3, 2.9, 0, 0.22, 0.22, 3.0), W);
    for (let k = -3; k <= 3; k++) {
      const x0 = k * 1.25, x1 = k * 0.80, x2 = k * 0.36;
      fr.add(beam([x0, 0.20, s * 4.7], [x1, 0.56, s * 3.2], 0.09), W2)
        .add(beam([x1, 0.56, s * 3.2], [x2, 1.65, s * 1.52], 0.09), W2)
        .add(beam([s * 4.7, 0.20, x0], [s * 3.2, 0.56, x1], 0.09), W2)
        .add(beam([s * 3.2, 0.56, x1], [s * 1.52, 1.65, x2], 0.09), W2);
    }
  }
  fr.build(top);
  const skin = new THREE.Group(), sk = new Batch(), Q = Math.SQRT2;
  sk.add(polyRoof(4, 5.25 * Q, 1.85, 0.38, 1.5 * Q), tileY()).add(eave(4, 5.20 * Q, 0.36, 0.14), lacquer()).add(boxC(0, 2.5, 0, 2.7, 0.9, 2.7), ochre()).add(polyRoof(4, 2.6 * Q, 2.0, 3.0, 0.2), tileY()).add(eave(4, 2.55 * Q, 3.0, 0.12), lacquer());
  sk.build(skin); top.add(skin);
  const wheel = new THREE.Group(), wb = new Batch(), post = new Batch(), WR = DINH.WHEEL_R;
  post.add(rod([0, 4.9, 0], [0, 5.85, -0.1], 0.13, 8), gold()); const postG = new THREE.Group(); post.build(postG); top.add(postG);
  wb.add(new THREE.TorusGeometry(WR, 0.15, 10, 32), gold()).add(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 16).rotateX(Math.PI / 2), gold());
  for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; wb.add(rod([0, 0, 0], [Math.cos(a) * WR, Math.sin(a) * WR, 0], 0.07, 6), gold()).add(new THREE.SphereGeometry(0.13, 10, 8).translate(Math.cos(a) * (WR + 0.17), Math.sin(a) * (WR + 0.17), 0), flat("#c0353a")); }
  wb.build(wheel); wheel.position.set(0, DINH.WHEEL_Y - y0 - H, 0); top.add(wheel);
  top.position.y = y0 + H; G.add(top);
  return {
    group: G, base: baseG,
    burst: (k: number) => { top.position.y += 3.1 * smoother(clamp01(k)); cols.forEach(({ g, i }) => { const [x, z] = P[i], q = smoother(clamp01(k)); g.position.set(x * (1 + 0.62 * q), y0 + (0.7 + 0.35 * (i % 3)) * q, z * (1 + 0.45 * q)); }); },
    /** fall 0..1: leans before the wind, then the posts go over and the roof comes down; wheel = angle (rad); bare: only the timber frame, without tiles and wheel */
    pose: (fall: number, spin: number, bare = false) => {
      const a = smoother(clamp01(fall / 0.4)), d = clamp01((fall - 0.4) / 0.6), f = d * d, th = 0.24 * a;
      cols.forEach(({ g, i }) => { const own = 0.12 * Math.sin(i * 2.3); g.rotation.z = -(th + (1.3 + own) * f); g.rotation.x = 0.5 * own * f; });
      top.position.set(Math.sin(th) * H + 1.5 * f, y0 + Math.cos(th) * H - (H - 0.75) * f, 0.3 * f);
      top.rotation.set(0.1 * f, 0.12 * f, -(0.05 * a + 0.2 * f));
      skin.visible = !bare; wheel.visible = !bare; postG.visible = !bare;
      wheel.rotation.z = spin;
    },
  };
};

// ---------------------------------------------------------------- halls, gate, pavilions
/** open pavilion on n sides (n = 6: the bell and the stele stand in these) */
export const pavilion = (n: number, R: number, roof = tileY()) => {
  const G = new THREE.Group(), b = new Batch(), H = 5.0;
  b.add(new THREE.CylinderGeometry(R, R + 0.25, 0.7, n).rotateY(Math.PI / n).translate(0, 0.35, 0), stone()).add(new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.06, n).rotateY(Math.PI / n).translate(0, 0.72, 0), flat("#c9785a"));
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) * 2 * Math.PI) / n, c = ((k + 1.5) * 2 * Math.PI) / n, q = R * 0.86, p: [number, number] = [Math.sin(a) * q, Math.cos(a) * q], e: [number, number] = [Math.sin(c) * q, Math.cos(c) * q];
    b.add(rod([p[0], 0.7, p[1]], [p[0], H, p[1]], 0.23, 10), lacquer()).add(beam([p[0], H - 0.3, p[1]], [e[0], H - 0.3, e[1]], 0.32), woodD()).add(beam([p[0], H - 1.0, p[1]], [e[0], H - 1.0, e[1]], 0.12), wood());
    if (k > 0 && k < n - 2) b.add(beam([p[0], 1.35, p[1]], [e[0], 1.35, e[1]], 0.16), woodD()).add(beam([p[0], 0.98, p[1]], [e[0], 0.98, e[1]], 0.1), wood()); // low rail, open toward the front
  }
  b.add(eave(n, R * 1.2, H, 0.16), flat("#dd9468")).add(polyRoof(n, R * 1.22, 1.9, H + 0.05, R * 0.46), roof).add(new THREE.CylinderGeometry(R * 0.44, R * 0.44, 0.9, n).rotateY(Math.PI / n).translate(0, H + 2.2, 0), ochre());
  b.add(eave(n, R * 0.68, H + 2.65, 0.12), lacquer()).add(polyRoof(n, R * 0.7, 1.9, H + 2.7, 0.18), roof).add(new THREE.SphereGeometry(0.34, 12, 10).translate(0, H + 4.75, 0), gold());
  b.build(G);
  return G;
};

/** Tam Quan: three doorways below, three small towers above */
export const tamQuan = () => {
  const G = new THREE.Group(), b = new Batch(), B = brick(), R = tileY(), F = 2.6;
  b.add(boxC(0, 2.9, 0, 21, 5.8, 5.2, 3), B).add(boxC(0, 5.95, 0, 21.8, 0.3, 6), stone()).add(boxC(0, 0.2, 0, 22, 0.4, 6.4, 3), stone());
  for (const [x, w, h] of [[-6.8, 2.8, 3.9], [0, 3.6, 4.7], [6.8, 2.8, 3.9]] as const) for (const s of [0, Math.PI])
    b.add(arch(w + 0.5, h + 0.25, 0.14).translate(s ? -x : x, 0.4, F + 0.02), stone(), at(0, 0, 0, s)).add(arch(w, h, 0.2).translate(s ? -x : x, 0.4, F + 0.06), flat("#6b2f28"), at(0, 0, 0, s)).add(boxC(s ? -x : x, 0.4 + h * 0.36, F + 0.28, 0.12, h * 0.72, 0.06), gold(), at(0, 0, 0, s));
  b.add(rectRoof(22.6, 7.2, 17, 1.5, 6.1), R).add(boxC(0, 6.12, 0, 22.2, 0.14, 6.8), lacquer()); // boards close every roof from below
  for (const [x, w, d, h, y] of [[0, 7.2, 4.2, 3.1, 6.8], [-7.4, 4.2, 3.2, 2.2, 6.65], [7.4, 4.2, 3.2, 2.2, 6.65]] as const) {
    b.add(boxC(x, y + h / 2, 0, w, h, d, 3), ochre()).add(rectRoof(w + 2.0, d + 2.0, w * 0.62, 1.7, y + h).translate(x, 0, 0), R).add(boxC(x, y + h + 0.02, 0, w + 1.7, 0.14, d + 1.7), lacquer());
    for (const s of [0, Math.PI]) b.add(arch(w * 0.34, h * 0.68, 0.12).translate(s ? -x : x, y + 0.35, d / 2 + 0.02), flat(DARK), at(0, 0, 0, s));
  }
  b.build(G);
  return G;
};

/** worship hall: w x d body with a columned porch; small = one bay less and a single roof */
export const hall = (w: number, d: number, o: { doors?: number; two?: boolean; roof?: THREE.Material; wall?: THREE.Material; body?: boolean } = {}) => {
  const G = new THREE.Group(), b = new Batch(), n = o.doors ?? 5, H = 4.4, R = o.roof ?? tileY(), wl = o.wall ?? ochre();
  b.add(boxC(0, 0.45, 0, w + 4, 0.9, d + 5, 3), stone());
  for (let s = 0; s < 3; s++) b.add(boxC(0, 0.36 - s * 0.14, d / 2 + 2.7 + s * 0.42, w * 0.5, 0.72 - s * 0.28, 0.46, 3), stone());
  b.add(boxC(0, 0.9 + H / 2, -0.4, w, H, d - 0.8, 3), wl);
  for (let k = 0; k < n; k++) {
    const x = ((k - (n - 1) / 2) * w * 0.9) / n, dw = (w * 0.9) / n - 0.7;
    b.add(boxC(x, 0.9 + 1.55, d / 2 - 0.72, dw, 3.1, 0.14), wood());
    for (let q = 0; q < 4; q++) b.add(boxC(x + (q - 1.5) * (dw / 4), 0.9 + 1.55, d / 2 - 0.62, dw / 4 - 0.12, 2.9, 0.08), flat(q % 2 ? "#a4573a" : "#95492f"));
  }
  for (let k = 0; k <= n; k++) { const x = (k / n - 0.5) * (w + 1.6); b.add(rod([x, 0.9, d / 2 + 1.5], [x, 0.9 + H, d / 2 + 1.5], 0.24, 10), lacquer()); }
  b.add(boxC(0, 0.9 + H - 0.2, d / 2 + 1.5, w + 2.2, 0.34, 0.34), woodD());
  tileRoof(b, w + 5, d + 6.4, w * 0.72, o.two ? 3.0 : 4.4, 0.9 + H, R);
  if (o.two) { b.add(boxC(0, 0.9 + H + 3.3, 0, w * 0.66, 1.9, d * 0.45, 3), wl); tileRoof(b, w * 0.8, d * 0.78, w * 0.5, 2.8, 0.9 + H + 4.1, R); }
  const ry = 0.9 + H + (o.two ? 6.9 : 4.4), rl = w * (o.two ? 0.25 : 0.36);
  ridgeSet(b, rl * 2, ry);
  b.build(G);
  return G;
};

/** closed square stele house (the two of 1846 beside the tower) */
export const steleHouse = () => {
  const G = new THREE.Group(), b = new Batch(), Q = Math.SQRT2;
  b.add(boxC(0, 0.3, 0, 6.2, 0.6, 6.2, 3), stone()).add(boxC(0, 2.3, 0, 4.8, 3.4, 4.8, 3), ochre());
  for (let k = 0; k < 4; k++) b.add(arch(1.9, 2.6, 0.12).translate(0, 0.6, 2.42), flat(DARK), at(0, 0, 0, (k * Math.PI) / 2));
  b.add(eave(4, 3.3 * Q, 4.0, 0.14), lacquer()).add(polyRoof(4, 3.35 * Q, 1.5, 4.05, 1.2 * Q), tileY()).add(boxC(0, 5.7, 0, 2.1, 0.6, 2.1), ochre()).add(polyRoof(4, 1.8 * Q, 1.4, 6.0, 0.15), tileY());
  b.build(G);
  return G;
};

/** plain wooden temple of the early 1600s: one storey, brown tiles */
export const oldTemple = () => {
  const G = new THREE.Group(), b = new Batch(), R = lam("tmRoofOld", () => ({ map: roofHD("#7d5a44") }));
  b.add(boxC(0, 0.35, 0, 17, 0.7, 12, 3), stone()).add(boxC(0, 2.4, -0.6, 13, 3.4, 7.4), flat("#d8b07a"));
  for (let k = 0; k < 6; k++) b.add(rod([-7 + k * 2.8, 0.7, 4.3], [-7 + k * 2.8, 4.1, 4.3], 0.2, 10), woodD());
  for (let k = 0; k < 5; k++) b.add(boxC(-5.2 + k * 2.6, 2.0, 3.16, 2.1, 2.6, 0.12), flat(k === 2 ? "#6b3a28" : "#a8663f"));
  b.add(boxC(0, 4.0, 4.3, 15, 0.3, 0.3), woodD()).add(rectRoof(19, 13.4, 10.5, 4.2, 4.1), R).add(boxC(0, 4.1, 0, 18.4, 0.12, 12.8), woodD()).add(boxC(0, 8.35, 0, 10.8, 0.3, 0.36), flat("#5f4334"));
  b.build(G);
  return G;
};

// ---------------------------------------------------------------- relics
/** scratches that read as rows of characters at a distance; they are not writing */
const glyphs = (key: string, w: number, h: number, cols: number, rows: number, ink: string, bg: string) => ctex(key, w, h, (g) => {
  const r = rng(key.length * 131 + cols); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = ink; g.lineCap = "round";
  const cw = w / cols, ch = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = (i + 0.5) * cw, y = (j + 0.5) * ch, k = Math.min(cw, ch) * 0.36; g.lineWidth = Math.max(1, k * 0.24);
    for (let s = 0; s < 5; s++) { const q = r(), a = (r() - 0.5) * 2 * k, c = (r() - 0.5) * 2 * k; g.beginPath(); if (q < 0.5) { g.moveTo(x - k * (0.4 + r() * 0.6), y + a); g.lineTo(x + k * (0.4 + r() * 0.6), y + a); } else { g.moveTo(x + c, y - k * (0.4 + r() * 0.6)); g.lineTo(x + c + (r() - 0.5) * k * 0.6, y + k * (0.4 + r() * 0.6)); } g.stroke(); }
  }
});

export type Bell = { readonly group: THREE.Group; /** 0..1 the line of characters on the side turns gold */ readonly ink: (k: number) => void };
/** bronze bell: total height H, mouth radius r, hung by a double-headed dragon loop. Origin at the mouth, axis y */
export const bell = (H: number, r: number, tone = "#8a6a3c"): Bell => {
  const G = new THREE.Group(), b = new Batch(), M = metal(tone, "bell" + tone), h = H * 0.8, V2 = (x: number, y: number) => new THREE.Vector2(x * r, y * h);
  b.add(new THREE.LatheGeometry([V2(0.86, 0.02), V2(1.0, 0), V2(1.02, 0.045), V2(0.9, 0.1), V2(0.845, 0.3), V2(0.82, 0.6), V2(0.8, 0.8), V2(0.72, 0.9), V2(0.5, 0.975), V2(0.02, 1)], 40), M);
  b.add(new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.02, 32).translate(0, h * 0.03, 0), flat("#2c2430"));
  for (const [y, k] of [[0.13, 0.9], [0.17, 0.885], [0.44, 0.842], [0.48, 0.84], [0.78, 0.812], [0.82, 0.8]] as const) b.add(new THREE.TorusGeometry(r * k, r * 0.022, 6, 40).rotateX(Math.PI / 2).translate(0, h * y, 0), M);
  for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2 + Math.PI / 4; b.add(new THREE.SphereGeometry(r * 0.1, 12, 8).translate(Math.sin(a) * r * 0.85, h * 0.3, Math.cos(a) * r * 0.85), M).add(boxC(0, h * 0.63, r * 0.815, r * 0.05, h * 0.28, r * 0.04), M, at(0, 0, 0, a)); }
  b.add(new THREE.TorusGeometry(H * 0.1, r * 0.1, 10, 20, Math.PI).translate(0, h * 0.98, 0), M);
  for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(r * 0.17, 12, 8).scale(1.3, 0.9, 1).translate(s * H * 0.115, h * 1.0, 0), M).add(new THREE.ConeGeometry(r * 0.06, r * 0.22, 6).rotateZ(-s * 0.9).translate(s * H * 0.15, h * 1.045, 0), M);
  b.build(G);
  const mk = (ink: string, key: string) => { const mt = new THREE.MeshBasicMaterial({ map: glyphs(key, 192, 512, 3, 8, ink, "rgba(0,0,0,0)"), transparent: true, depthWrite: false }); return new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, h * 0.26, 14, 1, true, -0.24, 0.48).translate(0, h * 0.63, 0), mt); };
  const dull = mk("#4f3a22", "bellGlyphD"), lit = mk("#ffd766", "bellGlyphL"); lit.scale.set(1.012, 1, 1.012); lit.visible = false; G.add(dull, lit);
  return { group: G, ink: (k) => { lit.visible = k > 0.02; (lit.material as THREE.MeshBasicMaterial).opacity = clamp01(k); } };
};

/** stone turtle that carries a stele. chars 0..1: how many of the 25 columns of writing are lit (25 x 50 = 1 250) */
export const STELE = { W: 1.9, H: 3.5, Y: 1.5, Z: -0.1, TH: 0.34, S: 0.72 } as const; // model units; the group is scaled by S: turtle 2.4 m, stele 1.4 x 2.5 m
export const turtleStele = () => {
  const O = new THREE.Group(), G = new THREE.Group(), b = new Batch(), T = flat("#8d949b"), T2 = flat("#7a828a"), S = flat("#5c656d"), sph = (r: number, sx: number, sy: number, sz: number, x: number, y: number, z: number) => new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z);
  G.scale.setScalar(STELE.S); O.add(G);
  b.add(boxC(0, 0.1, 0.05, 3.0, 0.2, 3.5, 3), stone());
  b.add(sph(1, 1.2, 0.74, 1.24, 0, 0.72, 0), T).add(new THREE.CylinderGeometry(1.22, 1.3, 0.2, 26).scale(1, 1, 1.06).translate(0, 0.6, 0), T2);
  for (const [x, z] of [[-0.6, 0.42], [0.6, 0.42], [-0.62, -0.44], [0.62, -0.44], [0, 0.86], [0, -0.9]] as const) b.add(new THREE.TorusGeometry(0.34, 0.04, 6, 6).rotateX(-Math.PI / 2 + (z > 0.8 ? 0.6 : z < -0.8 ? -0.6 : z * 0.4)).rotateZ(-x * 0.66).translate(x, 1.37 - Math.abs(x) * 0.26 - (Math.abs(z) > 0.8 ? 0.2 : 0.02), z), T2);
  b.add(rod([0, 0.66, 1.0], [0, 1.08, 1.5], 0.32, 14), T).add(sph(0.42, 1, 0.86, 1.2, 0, 1.2, 1.7), T).add(boxC(0, 1.1, 2.18, 0.46, 0.035, 0.06), S);
  for (const s of [-1, 1]) b.add(sph(0.12, 1, 1, 1, s * 0.27, 1.35, 1.93), flat("#f4f1e8")).add(sph(0.062, 1, 1, 1, s * 0.31, 1.36, 2.025), flat("#22252b")).add(sph(0.38, 1.0, 0.62, 1.2, s * 1.08, 0.36, 0.98), T).add(sph(0.38, 1.0, 0.62, 1.2, s * 1.08, 0.36, -0.92), T);
  b.add(new THREE.ConeGeometry(0.14, 0.5, 8).rotateX(-2.0).translate(0, 0.56, -1.38), T).add(boxC(0, 1.38, STELE.Z, 2.1, 0.34, 0.7), T2);
  const { W, H, Y, Z, TH } = STELE, sh = (w: number, h: number) => { const q = new THREE.Shape(); q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.lineTo(w / 2, h - w * 0.34); q.quadraticCurveTo(w / 2, h, 0, h); q.quadraticCurveTo(-w / 2, h, -w / 2, h - w * 0.34); q.lineTo(-w / 2, 0); return q; };
  b.add(new THREE.ExtrudeGeometry(sh(W, H), { depth: TH, bevelEnabled: false, curveSegments: 14 }).translate(0, Y, Z - TH / 2), flat("#6f7a83")).add(new THREE.ExtrudeGeometry(sh(W - 0.26, H - 0.24), { depth: 0.05, bevelEnabled: false, curveSegments: 14 }).translate(0, Y + 0.1, Z + TH / 2), flat("#4c565f"));
  b.add(new THREE.TorusGeometry(0.2, 0.05, 8, 20).translate(0, Y + H - 0.52, Z + TH / 2 + 0.06), gold());
  b.build(G);
  const cols: THREE.Mesh[] = [], w0 = (W - 0.44) / 25;
  for (const lit of [false, true]) {
    const map = glyphs(lit ? "steleL" : "steleD", 40, 1600, 1, 50, lit ? "#ffe08a" : "#8f9aa3", "rgba(0,0,0,0)"), mt = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    for (let i = 0; i < 25; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w0, H - 1.05), mt); m.position.set((12 - i) * w0, Y + 0.16 + (H - 1.05) / 2, Z + TH / 2 + (lit ? 0.075 : 0.065)); G.add(m); if (lit) { m.visible = false; cols.push(m); } }
  }
  return { group: O, chars: (k: number) => cols.forEach((m, i) => { m.visible = i < Math.round(25 * clamp01(k)); }) };
};

/** four-door saloon of the 1950s (Austin A95 Westminster), pale blue, number plate DBA 599; nose toward +z, 4.6 m long */
export const austin = () => {
  const O = new THREE.Group(), G = new THREE.Group(), b = new Batch(), blue = metal("#9cc6dc", "tmAustin"), chrome = metal("#eef3f7", "tmChrome"), glass = metal("#34495e", "tmGlass"), dark = flat("#23252a");
  const prof = (pts: ReadonlyArray<readonly [number, number]>) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
  const curve = (pts: ReadonlyArray<readonly [number, number]>, n = 48) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", 0.32).getPoints(n).map((p) => [p.x, p.y] as const);
  const slab = (pts: ReadonlyArray<readonly [number, number]>, w: number, bev: number) => new THREE.ExtrudeGeometry(prof(pts), { depth: w - 2 * bev, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: 4 }).translate(0, 0, -(w - 2 * bev) / 2).rotateY(-Math.PI / 2);
  const lower = curve([[-2.95, 0.5], [-3.0, 1.0], [-2.7, 1.32], [-1.6, 1.42], [0.2, 1.4], [1.7, 1.36], [2.7, 1.22], [3.0, 0.9], [2.95, 0.5], [0, 0.42]], 70), upper = curve([[-1.95, 1.36], [-1.5, 2.02], [-0.7, 2.24], [0.25, 2.2], [0.85, 1.9], [1.3, 1.38], [-0.3, 1.3]], 60);
  b.add(slab(lower, 2.2, 0.22), blue).add(slab(upper, 1.76, 0.2), blue);
  const win = (pts: ReadonlyArray<readonly [number, number]>) => slab(pts, 1.82, 0.02);
  b.add(win([[-1.42, 1.44], [-1.2, 1.92], [-0.42, 2.06], [-0.42, 1.44]]), glass).add(win([[-0.28, 1.44], [-0.28, 2.07], [0.28, 2.02], [0.92, 1.46]]), glass);
  b.add(new THREE.BoxGeometry(1.42, 0.05, 0.66).rotateX(0.95).translate(0, 1.72, 1.03), glass).add(new THREE.BoxGeometry(1.36, 0.05, 0.6).rotateX(-0.9).translate(0, 1.76, -1.72), glass);
  for (const s of [-1, 1]) {
    for (const z of [-1.85, 1.85]) b.add(new THREE.CylinderGeometry(0.47, 0.47, 0.32, 24).rotateZ(Math.PI / 2).translate(s * 0.98, 0.47, z), dark).add(new THREE.CylinderGeometry(0.35, 0.35, 0.34, 24).rotateZ(Math.PI / 2).translate(s * 0.985, 0.47, z), flat("#efe9dc")).add(new THREE.CylinderGeometry(0.24, 0.24, 0.38, 20).rotateZ(Math.PI / 2).translate(s * 0.985, 0.47, z), chrome).add(new THREE.TorusGeometry(0.56, 0.07, 8, 20, Math.PI).rotateY(Math.PI / 2).translate(s * 1.08, 0.5, z), blue);
    b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20).rotateX(Math.PI / 2).translate(s * 0.78, 1.0, 2.93), chrome).add(new THREE.CylinderGeometry(0.19, 0.19, 0.18, 20).rotateX(Math.PI / 2).translate(s * 0.78, 1.0, 2.95), flat("#fff8df")).add(new THREE.SphereGeometry(0.1, 10, 8).translate(s * 0.78, 0.9, -2.98), flat("#c22f2a"));
    b.add(boxC(s * 1.1, 1.16, 0, 0.04, 0.05, 4.6), chrome).add(boxC(s * 1.1, 1.24, -0.95, 0.06, 0.05, 0.26), chrome).add(boxC(s * 1.1, 1.24, 0.1, 0.06, 0.05, 0.26), chrome);
  }
  b.add(new THREE.SphereGeometry(0.5, 20, 12).scale(1, 0.62, 0.22).translate(0, 0.92, 2.96), chrome);
  for (let k = -4; k <= 4; k++) b.add(boxC(k * 0.1, 0.92, 3.05, 0.035, 0.48 - Math.abs(k) * 0.05, 0.06), dark);
  for (const z of [3.14, -3.12]) { b.add(rod([-1.05, 0.52, z], [1.05, 0.52, z], 0.09, 10), chrome); for (const s of [-1, 1]) b.add(rod([s * 1.05, 0.52, z], [s * 1.12, 0.52, z * 0.9], 0.09, 10), chrome); }
  b.build(G);
  const plate = new THREE.MeshBasicMaterial({ map: ctex("dba599", 384, 104, (g) => { g.fillStyle = "#17161b"; g.fillRect(0, 0, 384, 104); g.strokeStyle = "#f4f1e8"; g.lineWidth = 6; g.strokeRect(6, 6, 372, 92); g.fillStyle = "#f4f1e8"; g.font = "bold 74px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("DBA 599", 192, 56); }) });
  for (const [z, ry] of [[3.26, 0], [-3.24, Math.PI]] as const) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.27), plate); m.position.set(0, 0.56, z); m.rotation.y = ry; G.add(m); }
  G.scale.setScalar(0.765); O.add(G);
  return O;
};

/** open shelter for the car, front toward +z */
export const shelter = () => {
  const G = new THREE.Group(), b = new Batch();
  b.add(boxC(0, 0.06, 0, 7.4, 0.12, 9.4, 3), stone()).add(box(-3.6, 0.12, -4.5, 3.6, 3.7, -4.3), ochre());
  for (const s of [-1, 1]) { b.add(box(Math.min(s * 3.6, s * 3.4), 0.24, -4.5, Math.max(s * 3.6, s * 3.4), 1.0, 4.3), ochre()); for (const z of [-4.2, 0, 4.2]) b.add(rod([s * 3.5, 0.12, z], [s * 3.5, 3.8, z], 0.17, 10), lacquer()); }
  b.add(boxC(0, 3.75, 4.2, 7.4, 0.26, 0.26), woodD()).add(boxC(0, 3.85, 0, 8.4, 0.12, 10.4), lacquer()).add(rectRoof(9, 11, 3.4, 2.0, 3.9), tileR());
  b.build(G);
  return G;
};

/** low stone garden lantern; `lit` sits on its own mesh */
export const stoneLantern = (b: Batch, l: Batch, x: number, y: number, z: number, s = 1) => {
  const m = at(x, y, z, 0, s), S = stone();
  b.add(new THREE.CylinderGeometry(0.42, 0.52, 0.24, 8).translate(0, 0.12, 0), S, m).add(rod([0, 0.24, 0], [0, 1.2, 0], 0.15, 8), S, m).add(boxC(0, 1.28, 0, 0.7, 0.16, 0.7), S, m).add(polyRoof(4, 0.72, 0.42, 1.94, 0.08), S, m);
  for (const [px, pz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]] as const) b.add(boxC(px, 1.65, pz, 0.1, 0.6, 0.1), S, m);
  l.add(boxC(0, 1.64, 0, 0.42, 0.5, 0.42), glow("#ffcb6e", 2.6), m);
};
