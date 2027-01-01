// Blockout sets: plain masses that hold the place of a landmark while an episode is only a frame (camera, timing, text).
// A set drawn here is replaced by a real one (its own module in this folder) before the episode is produced. Masses are
// stand-ins for size and place only: they are not checked against drawings or photos.
import * as THREE from "three";
import { at, Batch, boxC, flat, glow, quadUp, rod } from "../kit";
import { grove, tree, type TreeKind } from "../props";
import type { SetParams, V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

/** parts named here are drawn only when the shot lists them: params: () => ({ show: ["shards"] }) */
export type BlockParams = { readonly show?: readonly string[] };

const hip = (w: number, d: number, h: number, ridge: number) => { // hipped roof, eaves at y = 0
  const x = w / 2, z = d / 2, r = ridge / 2, P: V3[] = [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z], [-r, h, 0], [r, h, 0]];
  const F = [[3, 2, 5], [3, 5, 4], [1, 0, 4], [1, 4, 5], [2, 1, 5], [0, 3, 4], [0, 1, 2], [0, 2, 3]];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(F.flat().flatMap((i) => [...P[i]]), 3));
  g.computeVertexNormals();
  return g;
};

export class Blk {
  private b = new Batch();
  constructor(readonly ctx: SetCtx, readonly root: THREE.Group, private readonly parts: Map<string, THREE.Group>) {}
  geo(g: THREE.BufferGeometry, color: string, m?: THREE.Matrix4) { this.b.add(g, flat(color), m); return this; }
  /** w (x) × h (y) × d (z), standing at y on the point (x, z) */
  box(x: number, z: number, w: number, h: number, d: number, color: string, y = 0, yaw = 0) { return this.geo(boxC(0, h / 2, 0, w, h, d), color, at(x, y, z, yaw)); }
  cyl(x: number, z: number, r: number, h: number, color: string, y = 0, r2 = r) { return this.geo(new THREE.CylinderGeometry(r2, r, h, 24).translate(x, y + h / 2, z), color); }
  ball(x: number, y: number, z: number, r: number, color: string, sx = 1, sy = 1, sz = 1) { return this.geo(new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).translate(x, y, z), color); }
  rod(a: V3, e: V3, r: number, color: string) { return this.geo(rod(a, e, r, 10), color); }
  roof(x: number, z: number, w: number, d: number, h: number, y: number, color: string, yaw = 0) { return this.geo(hip(w, d, h, Math.max(0.2, w - d * 0.9)), color, at(x, y, z, yaw)); }
  /** hall: base, columns' mass and hipped roof */
  hall(x: number, z: number, w: number, d: number, h: number, wall: string, tile: string, y = 0, yaw = 0) {
    return this.box(x, z, w * 1.12, 0.6, d * 1.18, "#cfc5b5", y, yaw).box(x, z, w * 0.94, h, d * 0.9, wall, y + 0.6, yaw).roof(x, z, w * 1.22, d * 1.36, h * 0.72, y + 0.6 + h, tile, yaw);
  }
  /** round wall; gap = [from, to] in degrees from +z toward +x */
  ring(x: number, z: number, r: number, h: number, th: number, color: string, y = 0, gap?: readonly [number, number]) {
    const n = 64;
    for (let i = 0; i < n; i++) {
      const deg = (i / n) * 360, a = (deg * Math.PI) / 180;
      if (gap && deg >= gap[0] && deg <= gap[1]) continue;
      this.box(x + Math.sin(a) * r, z + Math.cos(a) * r, (2 * Math.PI * (r + th / 2)) / n + 0.02, h, th, color, y, a);
    }
    return this;
  }
  ground(color: string, half = 600, y = 0) { return this.geo(quadUp(-half, half, -half, half, y), color); }
  tree(x: number, z: number, kind: TreeKind = "round", s = 1, y = 0) { tree(this.b, x, y, z, { kind, s }); return this; }
  grove(a: V3, e: V3, n: number, kinds: readonly TreeKind[] = ["round", "tall"], s = 1, wide = 5) { grove(this.b, a, e, n, { kinds, s, wide }); return this; }
  water(x0: number, x1: number, z0: number, z1: number, y = 0.05) { this.root.add(this.ctx.water(quadUp(x0, x1, z0, z1, y))); return this; }
  light(x: number, y: number, z: number, r: number, color = "#ffb03a", k = 2.4) { this.b.add(new THREE.SphereGeometry(r, 14, 10).translate(x, y, z), glow(color, k)); return this; }
  /** fire of height h: two glowing cones over crossed logs */
  flame(x: number, z: number, h: number, y = 0) {
    for (let i = 0; i < 3; i++) this.rod([x + Math.sin(i * 2.1) * h * 0.42, y + 0.05 * h, z + Math.cos(i * 2.1) * h * 0.42], [x - Math.sin(i * 2.1) * h * 0.3, y + 0.24 * h, z - Math.cos(i * 2.1) * h * 0.3], h * 0.05, "#5a3b2a");
    for (const [r, k, dx, c] of [[0.3, 1, 0, "#ff7a1f"], [0.17, 0.7, 0.16, "#ffc23a"], [0.15, 0.62, -0.18, "#ff9a2a"]] as const) this.b.add(new THREE.ConeGeometry(h * r, h * k, 9).translate(x + dx * h, y + h * (0.1 + k / 2), z + Math.abs(dx) * h), glow(c, 1.3));
    return this;
  }
  /** a person's mass, where no face is wanted */
  shade(x: number, z: number, h = 1.7, color = "#4a4350", y = 0) { return this.geo(new THREE.CapsuleGeometry(h * 0.16, h * 0.5, 6, 12).translate(x, y + h * 0.41, z), color).ball(x, y + h * 0.87, z, h * 0.13, color); }
  hills(y = -4, r = 700) { this.ctx.hills(this.root, { r, y }); return this; }
  /** masses that only show in the shots that ask for them */
  part(name: string, draw: (k: Blk) => void) {
    const G = new THREE.Group(), k = new Blk(this.ctx, G, this.parts);
    draw(k); k.done(); this.root.add(G); this.parts.set(name, G);
    return this;
  }
  done() { if (!this.b.empty) this.b.build(this.root); }
}

export const blockout = (id: string, draw: (k: Blk) => void, fogScale = 2): SetDef => ({
  id,
  build: (ctx: SetCtx): SetInstance => {
    const group = new THREE.Group(), parts = new Map<string, THREE.Group>(), k = new Blk(ctx, group, parts);
    draw(k); k.done();
    return { group, fogScale, update: (_t: number, p: SetParams) => { const on = (p as BlockParams).show ?? []; for (const [n, g] of parts) g.visible = on.includes(n); } };
  },
});

// ---------------------------------------------------------------- masses used by several episodes
/** Ngọ Môn: U-shaped base open toward +z, five ways through, the pavilion on top. Used by ep14, ep17, ep20 and ep24. */
export const drawNgoMon = (k: Blk, x = 0, z = 0) => {
  const brick = "#c9a27e", dark = "#5a4238", red = "#a63a2c";
  k.box(x, z, 58, 6, 14, brick).box(x - 24.5, z + 14, 9, 6, 16, brick).box(x + 24.5, z + 14, 9, 6, 16, brick);
  for (const [dx, w] of [[0, 4.2], [-7, 3], [7, 3]] as const) k.box(x + dx, z + 7.02, w, 4.4, 0.2, dark);
  for (const s of [-1, 1]) k.box(x + s * 19.9, z + 12, 0.2, 4, 2.6, dark);
  k.box(x, z, 57, 0.7, 13, "#efe2c8", 6).box(x, z, 34, 4, 8, red, 6.7).roof(x, z, 40, 12, 2.6, 10.7, "#5d8f55").box(x, z, 20, 3, 5, red, 12.4).roof(x, z, 25, 9, 3.4, 15.4, "#e2a92f");
  for (const s of [-1, 1]) k.box(x + s * 24.5, z + 9, 7, 3.4, 20, red, 6.7).roof(x + s * 24.5, z + 9, 10, 23, 2.4, 10.1, "#5d8f55").box(x + s * 24.5, z + 20, 6, 3, 6, red, 11.6).roof(x + s * 24.5, z + 20, 9, 9, 2.8, 14.6, "#5d8f55");
};
export const NGO_MON = blockout("khungNgoMon", (k) => {
  k.ground("#d8cbb2").box(-105, -2, 150, 5.2, 8, "#b98f6c").box(105, -2, 150, 5.2, 8, "#b98f6c");
  drawNgoMon(k);
  k.grove([-90, 0, 24], [-44, 0, 30], 5, ["phuong", "round"], 1, 4).grove([44, 0, 30], [90, 0, 24], 5, ["round", "phuong"], 1, 4).hills();
  k.part("crowd", (c) => { for (let i = 0; i < 90; i++) c.shade(-26 + (i % 15) * 3.7 + ((i * 7) % 5) * 0.3, 34 + Math.floor(i / 15) * 3.2, 1.6 + (i % 4) * 0.08, ["#6b5a62", "#7d6a58", "#55606b"][i % 3]); });
  k.part("fire", (c) => { for (const [x, z, h] of [[-15, 20, 5], [16, 23, 4.4], [-8, 32, 3], [8.5, 36, 2.6]] as const) c.flame(x, z, h); });
});

/** a blank table map with raised pins: Huế, Bắc Ninh, Hà Nội, Pháp are named by the text layer, not on the set */
export const PIN = { HUE: [1.2, 1.3, 1.6] as V3, BAC_NINH: [0.35, 1.3, -1.9] as V3, NGHIA_DO: [-0.25, 1.3, -1.7] as V3, PHAP: [-4.4, 1.3, -1.2] as V3 } as const;
export const MAP_TABLE = blockout("khungBanDo", (k) => {
  k.ground("#8a5a3c").box(0, 0, 13, 0.9, 8, "#73422a").box(0, 0, 12.2, 0.1, 7.2, "#f0dfb4", 0.9).box(0, -9, 40, 14, 0.4, "#edd7ae");
  for (const [x, z, w, d] of [[0, -2.1, 1.7, 1.1], [0.35, -1, 0.7, 1.4], [0.8, 0.2, 0.6, 1.4], [1.3, 1.4, 0.7, 1.4], [0.9, 2.5, 1.2, 0.9], [-4.4, -1.2, 1.5, 1.5]] as const) k.box(x, z, w, 0.12, d, "#9fbf7a", 1);
  for (const [n, [x, y, z]] of Object.entries(PIN)) k.part(n, (c) => { c.cyl(x, z, 0.06, 0.9, "#5b2a22", y - 0.2).ball(x, y + 0.8, z, 0.2, n === "HUE" ? "#7b4fd0" : "#e0533f"); });
});
