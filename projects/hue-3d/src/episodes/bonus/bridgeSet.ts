// Bonus only. Wraps the shared TRUONG_TIEN set (read-only) with what the overhaul of 1937-1939 and the repair of 1953-1954 need:
// timber scaffolds with planks, walkway panels that slide out past the arches bay by bay, silver paint that travels along the bridge,
// a field forge with anvil, a girder on trestles, the table of the engineer, hanging cradles and name boards.
import * as THREE from "three";
import { Batch, box, boxC, flat, glow, metal, rod } from "../../three/kit";
import { TRUONG_TIEN, TT, ttX } from "../../three/sets/truongTien";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { clamp01, SetParams, smoother, V3 } from "../../three/spec";

export const BRIDGE_ID = "bonusBridge";
/** road surface between the arches; top of the outer walkway */
export const ROAD = TT.DECK + 0.3;
export const WALK_Y = TT.DECK + 0.3;
/** planks of the scaffold (feet of the painters) and their distance from the middle of the road */
export const PLANK_Y = ROAD + 3.3;
export const PLANK_Z = 2.72;

/** two boards on posts across the road, seen by someone who looks toward +x; [z of the middle, y of the middle] */
export const BOARD = { W: 2.7, H: 1.75, Y: ROAD + 4.0, Z: [-1.45, 1.45] as const } as const;
/** cover of a board, for the lettering: i 0 = left, 1 = right on the picture; one = a single wide board in the middle */
export const boardFace = (x: number, i: 0 | 1 | "one"): V3[] => {
  const w = (i === "one" ? 4.3 : BOARD.W) / 2 - 0.12, h = BOARD.H / 2 - 0.12, z = i === "one" ? 0 : BOARD.Z[i], X = x - 0.1;
  return [[X, BOARD.Y + h, z - w], [X, BOARD.Y + h, z + w], [X, BOARD.Y - h, z + w], [X, BOARD.Y - h, z - w]];
};

export type BonusBridgeParams = {
  /** old = paint of before the overhaul; a number = silver up to this x; absent = silver all over */
  readonly paint?: "old" | number;
  readonly walk?: "inside" | "outside";
  /** the walkway panels are outside up to this x, the others still lie inside the arches */
  readonly slide?: number;
  /** left = only on the far side of the picture, so that the other arch stays in view */
  readonly scaffold?: boolean | "left";
  readonly cradles?: boolean;
  readonly forge?: number;
  readonly girder?: number;
  readonly plan?: number;
  /** x of the boards; turn 0..1 = the single board flips over once */
  readonly boards?: { readonly x: number; readonly one?: boolean; readonly turn?: number; readonly up?: number };
  readonly flag?: string;
};

const OLD = new THREE.Color("#8a7768"), NEW = new THREE.Color("#c7cfd6");

export const BONUS_BRIDGE: SetDef = {
  id: BRIDGE_ID,
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx), G = base.group, Y = ROAD;
    const pole = flat("#c79a5b"), poleD = flat("#a87c42"), plank = flat("#dcb27a"), rope = flat("#8a6a45"), wood = flat("#9a6238"), woodD = flat("#74462a"), iron = metal("#5c646e", "bbIron"), steel = metal("#8b939b", "girder"), railM = metal("#d9dee3", "rail"), slab = flat("#a99f8f"), white = flat("#fff6e6");

    // ---------------- paint: the arches of the base set get a colour per corner, so that a front of new paint can travel along x ----------------
    const arches: Array<{ col: THREE.BufferAttribute; pos: THREE.BufferAttribute }> = [];
    G.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshPhongMaterial)) return;
      o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox as THREE.Box3;
      if (bb.max.x - bb.min.x < 36 || bb.max.y - bb.min.y < 7) return;
      const pos = o.geometry.attributes.position as THREE.BufferAttribute, col = new THREE.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3);
      o.geometry.setAttribute("color", col); o.material.vertexColors = true; o.material.needsUpdate = true; arches.push({ col, pos });
    });
    const ratio = [OLD.r / NEW.r, OLD.g / NEW.g, OLD.b / NEW.b];
    let front = Infinity;
    const paintTo = (x: number) => {
      if (x === front) return;
      front = x;
      for (const a of arches) { for (let i = 0; i < a.pos.count; i++) { const k = clamp01((x - a.pos.getX(i)) / 3 + 0.5); a.col.setXYZ(i, ratio[0] + (1 - ratio[0]) * k, ratio[1] + (1 - ratio[1]) * k, ratio[2] + (1 - ratio[2]) * k); } a.col.needsUpdate = true; }
    };

    // ---------------- walkway panels ----------------
    const bays: Array<{ g: THREE.Group; x: number; s: number }> = [], PW = new THREE.Group(); G.add(PW);
    const panel = (x0: number, x1: number, s: number) => {
      const b = new Batch(), g = new THREE.Group();
      b.add(box(x0 + 0.03, TT.DECK + 0.05, Math.min(s * 3.68, s * TT.WALK1), x1 - 0.03, WALK_Y, Math.max(s * 3.68, s * TT.WALK1)), slab);
      b.add(box(x0 + 0.03, TT.DECK - 0.12, Math.min(s * 3.68, s * TT.WALK1), x1 - 0.03, TT.DECK + 0.05, Math.max(s * 3.68, s * TT.WALK1)), steel);
      b.add(box(x0 + 0.02, TT.DECK + 1.15, s * TT.WALK1 - 0.06, x1 - 0.02, TT.DECK + 1.28, s * TT.WALK1 + 0.06), railM);
      for (let x = x0 + 0.5; x < x1; x += 1.5) b.add(rod([x, TT.DECK + 0.25, s * TT.WALK1], [x, TT.DECK + 1.2, s * TT.WALK1], 0.05, 5), railM);
      b.build(g); PW.add(g); bays.push({ g, x: (x0 + x1) / 2, s });
    };
    for (let i = 0; i < TT.N; i++) for (let k = 0; k < 5; k++) for (const s of [1, -1]) panel(ttX(i) + k * 8, ttX(i) + (k + 1) * 8, s);

    // ---------------- scaffolds inside the arches of spans 3 and 4 ----------------
    const SC = [-1, 1].map(() => { const g = new THREE.Group(); G.add(g); return g; }), both = [new Batch(), new Batch()];
    for (const s of [-1, 1]) for (let x = -38; x <= 38; x += 4) {
      if (Math.abs(x) < 1) continue;
      const sb = both[s < 0 ? 0 : 1];
      const top = Y + 7.6;
      sb.add(rod([x, Y, s * 2.3], [x, top, s * 2.3], 0.065, 6), pole).add(rod([x, Y, s * 3.05], [x, top, s * 3.05], 0.065, 6), poleD);
      for (const y of [PLANK_Y, PLANK_Y + 3]) sb.add(rod([x, y - 0.12, s * 2.15], [x, y - 0.12, s * 3.2], 0.055, 6), poleD).add(boxC(x + 2, y - 0.04, s * PLANK_Z, 4.3, 0.08, 0.8), plank).add(rod([x, y + 0.95, s * 2.3], [x + 4, y + 0.95, s * 2.3], 0.045, 6), pole);
      if (Math.round((x + 38) / 4) % 2 === 0) sb.add(rod([x, Y, s * 2.27], [x + 4, PLANK_Y, s * 2.27], 0.05, 6), poleD);
    }
    for (const [x, s] of [[-30, 1], [-14, -1], [18, 1]] as const) for (const k of [-0.22, 0.22]) both[s < 0 ? 0 : 1].add(rod([x + k, Y, s * 1.55], [x + k, PLANK_Y + 0.6, s * 2.15], 0.04, 6), pole); // ladders
    for (const [x, s] of [[-30, 1], [-14, -1], [18, 1]] as const) for (let j = 1; j < 11; j++) both[s < 0 ? 0 : 1].add(rod([x - 0.22, Y + j * 0.34, s * (1.55 + 0.052 * j)], [x + 0.22, Y + j * 0.34, s * (1.55 + 0.052 * j)], 0.028, 5), pole);
    for (const [x, y, s] of [[-25, PLANK_Y, 1], [-20, PLANK_Y, -1], [-9, PLANK_Y, 1], [10, PLANK_Y, -1], [-33, Y, -1], [-32.4, Y, -1]] as const) both[s < 0 ? 0 : 1].add(new THREE.CylinderGeometry(0.17, 0.14, 0.32, 12).translate(x, y + 0.16, s * (y > Y ? 2.5 : 1.75)), steel).add(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 12).translate(x, y + 0.325, s * (y > Y ? 2.5 : 1.75)), flat("#dfe6ec"));
    both.forEach((sb, i) => sb.build(SC[i]));

    // ---------------- cradles that hang outside spans 1 and 2 (1953-1954) ----------------
    const CR = new THREE.Group(), cb = new Batch(); G.add(CR);
    for (const x of [-108, -98, -88, -72, -62, -50]) {
      cb.add(boxC(x, TT.DECK - 1.5, 6.5, 4.6, 0.1, 1.1), plank).add(rod([x - 2.2, TT.DECK - 0.6, 7.0], [x + 2.2, TT.DECK - 0.6, 7.0], 0.045, 6), pole);
      for (const k of [-2.1, 2.1]) cb.add(rod([x + k, TT.DECK - 1.5, 6.95], [x + k, TT.DECK + 1.25, 6.05], 0.035, 5), rope).add(rod([x + k, TT.DECK - 1.5, 6.05], [x + k, TT.DECK + 1.25, 5.95], 0.035, 5), rope).add(rod([x + k, TT.DECK - 1.5, 6.98], [x + k, TT.DECK - 0.55, 6.98], 0.045, 6), poleD);
    }
    cb.build(CR);

    // ---------------- field forge with anvil (origin = middle of the road) ----------------
    const F = new THREE.Group(), fb = new Batch(), brick = flat("#b5654a"), brickD = flat("#94503b"); G.add(F);
    fb.add(box(0.9, 0, -2.1, 2.3, 0.85, -0.5), brick).add(box(0.84, 0.85, -2.16, 2.36, 0.98, -0.44), brickD).add(boxC(1.6, 1.0, -1.3, 1.0, 0.08, 1.1), flat("#33292a"));
    for (const [a, c] of [[0.3, 0.12], [0.55, 0.36]] as const) for (let z = -2.05; z < -0.6; z += 0.36) fb.add(boxC(0.895, a, z + c * 0.4, 0.012, 0.2, 0.3), brickD);
    fb.add(new THREE.CylinderGeometry(0.28, 0.75, 0.75, 4).rotateY(Math.PI / 4).translate(1.75, 2.55, -1.3), iron).add(rod([1.75, 2.9, -1.3], [1.75, 5.2, -1.3], 0.17, 12), iron);
    for (const z of [-2.0, -0.6]) fb.add(rod([2.25, 0.95, z], [2.2, 2.3, z], 0.05, 6), iron);
    fb.add(new THREE.CylinderGeometry(0.36, 0.42, 0.72, 14).translate(0, 0.36, 0.55), woodD).add(new THREE.TorusGeometry(0.38, 0.03, 6, 18).rotateX(Math.PI / 2).translate(0, 0.56, 0.55), iron); // stump
    fb.add(boxC(0, 0.79, 0.55, 0.34, 0.14, 0.5), iron).add(boxC(0, 0.91, 0.55, 0.22, 0.14, 0.34), iron).add(boxC(0, 1.05, 0.55, 0.32, 0.17, 0.72), iron).add(new THREE.ConeGeometry(0.13, 0.42, 12).rotateX(-Math.PI / 2).translate(0, 1.05, 0.0), iron);
    fb.add(new THREE.CylinderGeometry(0.34, 0.28, 0.55, 14).translate(1.3, 0.28, 1.5), wood).add(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 14).translate(1.3, 0.56, 1.5), flat("#6fb7d6")); // water tub
    for (let i = 0; i < 4; i++) fb.add(rod([1.9 + i * 0.13, 0, 2.2], [2.15 + i * 0.13, 1.7, 2.75], 0.035, 6), iron);
    fb.build(F);
    const hot = new Batch(); hot.add(rod([-0.05, 1.17, 0.35], [0.05, 1.17, 0.95], 0.045, 8), glow("#ff8a2a", 1.9)); for (let i = 0; i < 11; i++) hot.add(new THREE.DodecahedronGeometry(0.11 + 0.03 * (i % 3), 0).translate(1.25 + 0.17 * (i % 5), 1.07, -1.75 + 0.36 * Math.floor(i / 4) + 0.05 * (i % 2)), glow(i % 2 ? "#ff6a1e" : "#ffb03a", 1.5));
    hot.build(F, { cast: false, receive: false });

    // ---------------- girder on trestles, and the table with the plan ----------------
    const I = new THREE.Group(), ib = new Batch(); G.add(I);
    ib.add(box(-0.22, 0.78, -2.1, 0.22, 0.85, 2.1), steel).add(box(-0.05, 0.85, -2.1, 0.05, 1.17, 2.1), steel).add(box(-0.22, 1.17, -2.1, 0.22, 1.24, 2.1), steel);
    for (let z = -1.9; z <= 1.9; z += 0.38) ib.add(new THREE.SphereGeometry(0.055, 8, 6).translate(-0.14, 1.245, z), iron).add(new THREE.SphereGeometry(0.055, 8, 6).translate(0.14, 1.245, z), iron);
    for (const z of [-1.5, 1.5]) for (const k of [-1, 1]) ib.add(rod([k * 0.42, 0, z], [k * 0.08, 0.78, z], 0.05, 6), wood);
    ib.build(I);
    const P = new THREE.Group(), pb = new Batch(); G.add(P);
    pb.add(boxC(0, 0.95, 0, 1.0, 0.07, 2.0), wood); for (const z of [-0.8, 0.8]) for (const k of [-1, 1]) pb.add(rod([k * 0.42, 0, z], [k * 0.3, 0.93, z], 0.045, 6), woodD);
    pb.add(boxC(0, 0.995, 0, 0.8, 0.016, 1.5), white); for (let i = 0; i < 5; i++) pb.add(boxC(-0.25 + i * 0.12, 1.006, 0, 0.02, 0.006, 1.2 - 0.1 * i), flat("#3d6fa8")); pb.add(rod([0.3, 1.04, 0.5], [0.3, 1.04, 0.95], 0.05, 10), white);
    pb.build(P);

    // ---------------- name boards ----------------
    const BD = new THREE.Group(), posts = new Batch(); G.add(BD);
    for (const z of [-2.95, 2.95]) posts.add(rod([0.14, ROAD, z], [0.14, BOARD.Y + 1.15, z], 0.09, 8), woodD);
    for (const y of [-0.6, 0.6]) posts.add(rod([0.14, BOARD.Y + y, -2.95], [0.14, BOARD.Y + y, 2.95], 0.06, 8), woodD);
    posts.build(BD);
    const mk = (w: number, z: number, back: string) => { const g = new THREE.Group(), b = new Batch(); b.add(boxC(0, 0, 0, 0.12, BOARD.H, w), white); b.add(boxC(-0.004, 0, 0, 0.13, BOARD.H - 0.16, w - 0.16), flat(back)); b.build(g, { receive: false }); g.position.set(0, BOARD.Y, z); BD.add(g); return g; };
    const one = mk(4.3, 0, "#7a4b2d"), two = [mk(BOARD.W, BOARD.Z[0], "#2f7a50"), mk(BOARD.W, BOARD.Z[1], "#b8402f")];

    return {
      group: G,
      fogScale: base.fogScale,
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as BonusBridgeParams, sliding = q.slide !== undefined;
        base.update?.(t, { ...p, paint: "silver", walk: sliding ? "none" : (q.walk ?? "outside"), kerb: true, balconies: !sliding && q.walk !== "inside", scaffold: undefined }, cam, light);
        paintTo(q.paint === undefined ? 1e6 : q.paint === "old" ? -1e6 : q.paint);
        PW.visible = sliding;
        if (sliding) for (const b of bays) { // up from the road, out between the posts of the arch, down on its brackets
          const u = clamp01(((q.slide as number) - b.x) / 8 + 0.5), out = smoother(clamp01((u - 0.12) / 0.7)), lift = Math.min(clamp01(u / 0.16), clamp01((1 - u) / 0.16));
          b.g.position.set(0, 0.27 * (1 - out) + 0.62 * smoother(lift), -b.s * 2.35 * (1 - out));
        }
        SC[0].visible = Boolean(q.scaffold); SC[1].visible = q.scaffold === true; CR.visible = q.cradles === true;
        F.visible = q.forge !== undefined; F.position.set(q.forge ?? 0, ROAD, 0);
        I.visible = q.girder !== undefined; I.position.set(q.girder ?? 0, ROAD, 0);
        P.visible = q.plan !== undefined; P.position.set(q.plan ?? 0, ROAD, 0);
        BD.visible = Boolean(q.boards);
        if (q.boards) {
          BD.position.set(q.boards.x, 0, 0); one.visible = q.boards.one === true; two.forEach((g) => { g.visible = q.boards?.one !== true; });
          one.rotation.z = Math.PI * 2 * smoother(clamp01(q.boards.turn ?? 0));
        }
      },
    };
  },
};
