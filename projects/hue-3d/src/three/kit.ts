// Geometry + material helpers for the Huế sets: two-tone (toon) materials, metre-tiled boxes, beams between points,
// and Batch (one merged mesh per material, so a whole set costs a handful of draw calls).
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { twoTone } from "./engine/shade";
import type { V3 } from "./spec";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const MATS = new Map<string, THREE.Material>();
/** cached two-tone Lambert material (`figure`: of a character, see shade.ts) */
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters, liftK = 1, figure = false): THREE.MeshLambertMaterial => {
  let m = MATS.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial(make()), liftK, figure); MATS.set(key, m); }
  return m;
};
/** flat colour two-tone material */
export const flat = (hex: string, liftK = 1) => lam(`flat:${hex}:${liftK}`, () => ({ color: hex }), liftK);
/** the same for people and what they carry */
export const figure = (hex: string, liftK = 1) => lam(`figure:${hex}:${liftK}`, () => ({ color: hex }), liftK, true);
/** painted metal: coloured dark with one soft highlight (never pure black) */
export const metal = (hex: string, key = hex) => {
  let m = MATS.get("metal:" + key) as THREE.MeshPhongMaterial | undefined;
  if (!m) { m = twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#9a9a9a", shininess: 50 }), 0.2); MATS.set("metal:" + key, m); }
  return m;
};
/** a fresh (uncached) metal material, for parts whose colour changes per frame (highlights) */
export const metalOwn = (hex: string) => twoTone(new THREE.MeshPhongMaterial({ color: hex, specular: "#9a9a9a", shininess: 50 }), 0.2);
/** unlit glow (lamps, lit windows): goes over the bloom threshold */
export const glow = (hex: string, k = 2.2) => {
  const key = `glow:${hex}:${k}`;
  let m = MATS.get(key) as THREE.MeshBasicMaterial | undefined;
  if (!m) { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: true }); MATS.set(key, m); }
  return m;
};

/** box from corner (x0,y0,z0) to (x1,y1,z1); uv in metres / tile so textures keep their scale */
export const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, tile = 0) => {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (tile > 0) {
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    const size: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, (uv.getX(i) * size[f][0]) / tile, (uv.getY(i) * size[f][1]) / tile);
    }
  }
  return g;
};
/** centred box */
export const boxC = (cx: number, cy: number, cz: number, w: number, h: number, d: number, tile = 0) =>
  box(cx - w / 2, cy - h / 2, cz - d / 2, cx + w / 2, cy + h / 2, cz + d / 2, tile);

const UP = new THREE.Vector3(0, 1, 0);
/** square-section beam from a to b (th x th2) */
export const beam = (a: V3, b: V3, th: number, th2 = th) => {
  const A = V(...a), B = V(...b);
  const g = new THREE.BoxGeometry(th, A.distanceTo(B), th2);
  const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
};
/** round post from a to b */
export const rod = (a: V3, b: V3, r: number, seg = 8) => {
  const A = V(...a), B = V(...b);
  const g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg);
  const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, B.clone().sub(A).normalize()), V(1, 1, 1));
  return g.applyMatrix4(m);
};
/** horizontal quad facing up */
export const quadUp = (x0: number, x1: number, z0: number, z1: number, y: number, tile = 0) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  if (tile > 0) {
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (x1 - x0)) / tile, (uv.getY(i) * (z1 - z0)) / tile);
  }
  return g;
};
/** at = translation (+ optional yaw in radians, uniform scale) */
export const at = (x: number, y: number, z: number, yaw = 0, s = 1) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, yaw), V(s, s, s));

const norm = (g: THREE.BufferGeometry) => {
  let n = g.index ? g.toNonIndexed() : g;
  if (!n.getAttribute("normal")) n.computeVertexNormals();
  if (!n.getAttribute("uv")) n.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n.getAttribute("position").count * 2), 2));
  for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") n.deleteAttribute(k);
  if (n === g) n = g.clone();
  return n;
};

/** collects geometry per material and merges it into one mesh per material */
export class Batch {
  private m = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(g: THREE.BufferGeometry, mat: THREE.Material, matrix?: THREE.Matrix4) {
    const n = norm(g);
    if (matrix) n.applyMatrix4(matrix);
    const l = this.m.get(mat);
    if (l) l.push(n); else this.m.set(mat, [n]);
    return this;
  }
  get empty() { return this.m.size === 0; }
  build(parent: THREE.Object3D, o: { cast?: boolean; receive?: boolean } = {}) {
    const meshes: THREE.Mesh[] = [];
    for (const [mat, list] of this.m) {
      const g = mergeGeometries(list, false);
      if (!g) continue;
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = o.cast ?? true; mesh.receiveShadow = o.receive ?? true;
      parent.add(mesh); meshes.push(mesh);
    }
    this.m.clear();
    return meshes;
  }
}

/** seeded random */
export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
