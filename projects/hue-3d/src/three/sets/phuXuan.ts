// Cầu Phú Xuân ("Cầu Mới"), EP05: 374.65 m long, 17 m wide with a carriageway of 12 m, at true scale. Before it, on the same
// line across the river, the pontoon bridge of 1968: planks on steel floats that ride with the water (param tide).
// World axes: +x = north, +y = up, +z = downstream (east). Trường Tiền stands downstream, small in the distance.
// The number and shape of the piers are a plain drawing, no claim about the real ones.
import * as THREE from "three";
import { grassHD, stoneHD } from "../engine/paint";
import { Batch, beam, box, boxC, flat, glow, lam, metal, quadUp, rod } from "../kit";
import { grove, sampan, traffic } from "../props";
import { clamp01, lerp, SetParams, smoother } from "../spec";
import { street } from "./bachHoKit";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const PX = {
  X: 187.325, // half of 374.65 m
  W: 8.5, // half of 17 m
  ROAD: 6, // half of the 12 m carriageway
  DECK: 9,
  WALK: 9.26, // top of the sidewalks
  WALK_Z: 7.2, // middle of a sidewalk
  BANK: 5,
  BANK_X: 190,
  FLAT: 198, // the deck level goes on to here, then the ramp falls to the bank
  FOOT: 250,
  PONTOON: 1.45, // top of the planks at tide 0
  PONTOON_X: 172,
  PILE: [-158, 4.9] as const, // striped pile that does not move with the water
  TT_Z: 215,
} as const;

export type PhuXuanParams = {
  /** 0..1: the concrete bridge is built (piers rise, then the spans come in from both banks) */
  readonly bridge?: number;
  /** 0..1: the floats of 1968 are lined up from both banks */
  readonly pontoon?: number;
  /** metres added to the water level; the floats go along */
  readonly tide?: number;
  /** "1968": low houses, no traffic, no Trường Tiền in the distance */
  readonly era?: "now" | "1968";
  /** cars and scooters on the bridge (default: with the finished bridge) */
  readonly cars?: boolean;
};

const N = 7, SPAN = (2 * PX.X) / N, SECT = 27, LEN = (2 * PX.PONTOON_X) / SECT;
export const roadY = (x: number) => { const a = Math.abs(x); return a <= PX.FLAT ? PX.DECK : a >= PX.FOOT ? PX.BANK + 0.08 : lerp(PX.DECK, PX.BANK + 0.08, (a - PX.FLAT) / (PX.FOOT - PX.FLAT)); };

export const PHU_XUAN: SetDef = {
  id: "phuXuan",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), grp = (p: THREE.Object3D = G) => { const g = new THREE.Group(); p.add(g); return g; };
    const grass = lam("grassHD", () => ({ map: grassHD() })), wall = lam("embank", () => ({ map: stoneHD("embHD") }));
    const conc = flat("#d9d4c8"), shade = flat("#c3beb2"), asphalt = flat("#5d636d"), walk = flat("#cdb9a0"), white = flat("#f6f0de"), yellow = flat("#f0bd3a");
    const rail = metal("#dfe5ea", "pxRail"), post = metal("#6c7682", "pxSteel"), wood = flat("#b98f5e"), wood2 = flat("#8a653f"), float = metal("#a8593a", "pxFloat"), dark = flat("#3b332f");

    // ---- river, banks
    const water = ctx.water(quadUp(-PX.BANK_X - 1, PX.BANK_X + 1, -1600, 1600, 0)); G.add(water);
    const land = new Batch(), now = new Batch(), old = new Batch();
    for (const s of [-1, 1]) {
      const X = (a: number, b: number) => [Math.min(s * a, s * b), Math.max(s * a, s * b)] as const;
      land.add(quadUp(...X(PX.BANK_X, 1800), -1600, 1600, PX.BANK, 6), grass);
      { const [a, b] = X(PX.BANK_X - 0.4, PX.BANK_X + 0.9); land.add(box(a, -4, -1600, b, PX.BANK + 0.12, 1600, 4), wall); }
      land.add(quadUp(...X(PX.BANK_X + 2, PX.BANK_X + 6.5), -700, 700, PX.BANK + 0.05), walk);
      for (const q of [-1, 1]) {
        grove(land, [s * 201, PX.BANK, q * 62], [s * 200, PX.BANK, q * 340], 20, { kinds: ["round", "phuong", "tall", "round", "bush"], s: 1.05, wide: 2.2, seed: 5 + q + s * 3 });
        grove(land, [s * 292, PX.BANK, q * 26], [s * 300, PX.BANK, q * 420], 26, { kinds: ["tall", "round", "pine"], s: 1.5, wide: 7, seed: 15 + q + s * 3 });
        street(now, [s * 268, q * 30], [s * 268, q * 330], PX.BANK, -s * Math.PI / 2, ["tube", "tile", "tube"], 13, 21 + q + s * 5);
        street(old, [s * 268, q * 26], [s * 268, q * 260], PX.BANK, -s * Math.PI / 2, ["tile", "thatch", "tile"], 17, 31 + q + s * 5);
      }
    }
    land.build(G);
    const nowG = grp(), oldG = grp(); now.build(nowG); old.build(oldG);
    ctx.hills(G, { r: 950, color: "#6d9877", seed: 19 });
    const boats = [[-96, 58, 0.5], [30, 96, -0.35], [112, -64, 2.4]].map(([x, z, yaw]) => { const g = sampan({ L: 10 }); g.position.set(x, 0, z); g.rotation.y = yaw; G.add(g); return g; });

    // ---- the concrete bridge: approaches, piers, seven spans
    const bridge = grp(), approach = grp(bridge), ab = new Batch(), W = PX.W;
    for (const s of [-1, 1]) {
      const sh = new THREE.Shape().moveTo(PX.X, -4).lineTo(PX.X, PX.DECK - 0.1).lineTo(PX.FLAT, PX.DECK - 0.1).lineTo(PX.FOOT, PX.BANK).lineTo(PX.FOOT, -4).closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 2 * W, bevelEnabled: false }).translate(0, 0, -W); if (s < 0) g.rotateY(Math.PI);
      ab.add(g, conc);
      const slope = (z0: number, z1: number, lift: number, m: THREE.Material) => { // a strip that follows the road down to the bank
        const pos: number[] = [], xs = [PX.X, PX.FLAT, PX.FOOT];
        for (let i = 0; i < 2; i++) { const a = [s * xs[i], roadY(xs[i]) + lift], b = [s * xs[i + 1], roadY(xs[i + 1]) + lift]; const q = [[a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0]]; for (const k of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) pos.push(...q[k]); }
        const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.computeVertexNormals(); ab.add(o, m);
      };
      slope(-PX.ROAD, PX.ROAD, 0, asphalt); slope(-0.12, 0.12, 0.05, yellow);
      for (const q of [-1, 1]) {
        slope(Math.min(q * PX.ROAD, q * W), Math.max(q * PX.ROAD, q * W), 0.26, walk); slope(q * 3 - 0.08, q * 3 + 0.08, 0.05, white);
        for (const h of [0.75, 1.3]) ab.add(beam([s * PX.X, PX.DECK + h, q * (W - 0.15)], [s * PX.FLAT, PX.DECK + h, q * (W - 0.15)], 0.13), rail).add(beam([s * PX.FLAT, PX.DECK + h, q * (W - 0.15)], [s * PX.FOOT, PX.BANK + 0.08 + h, q * (W - 0.15)], 0.13), rail);
        for (let x = PX.X + 1.5; x <= PX.FOOT; x += 3) ab.add(boxC(s * x, roadY(x) + 0.74, q * (W - 0.15), 0.24, 1.3, 0.24), conc);
      }
      const [a, b] = [Math.min(s * PX.FOOT, s * 1500), Math.max(s * PX.FOOT, s * 1500)];
      ab.add(quadUp(a, b, -PX.ROAD - 0.02, PX.ROAD + 0.02, PX.BANK + 0.08), asphalt);
      for (let x = PX.FOOT + 4; x < 460; x += 9) ab.add(boxC(s * x, PX.BANK + 0.11, 0, 4.5, 0.05, 0.2), white);
    }
    ab.build(approach);
    const piers = grp(bridge), pb = new Batch();
    for (let i = 1; i < N; i++) {
      const x = -PX.X + i * SPAN;
      pb.add(boxC(x, 0.1, 0, 4.4, 1.8, 15.4), shade).add(boxC(x, PX.DECK - 2.5, 0, 2.6, 1.3, 15.2), conc);
      for (const z of [-4.9, 0, 4.9]) pb.add(new THREE.CylinderGeometry(0.95, 1.05, 8.2, 18).translate(x, 3.2, z), conc);
    }
    pb.build(piers);
    const spans = Array.from({ length: N }, (_, j) => {
      const g = grp(bridge), b = new Batch(), x0 = -PX.X + j * SPAN, x1 = x0 + SPAN, D = PX.DECK;
      b.add(box(x0, D - 0.75, -W, x1, D - 0.12, W), conc).add(box(x0, D - 0.12, -PX.ROAD, x1, D, PX.ROAD), asphalt);
      for (const z of [-5.6, -1.9, 1.9, 5.6]) b.add(box(x0 + 0.05, D - 1.85, z - 0.45, x1 - 0.05, D - 0.75, z + 0.45), shade);
      for (const s of [-1, 1]) {
        b.add(box(x0, D - 0.12, Math.min(s * PX.ROAD, s * W), x1, PX.WALK - 0.04, Math.max(s * PX.ROAD, s * W)), conc).add(quadUp(x0, x1, Math.min(s * (PX.ROAD + 0.25), s * (W - 0.3)), Math.max(s * (PX.ROAD + 0.25), s * (W - 0.3)), PX.WALK), walk);
        const zr = s * (W - 0.15);
        for (const h of [0.75, 1.3]) b.add(box(x0, D + h - 0.06, zr - 0.06, x1, D + h + 0.06, zr + 0.06), rail);
        for (let x = x0 + 1.5; x < x1; x += 3) b.add(boxC(x, D + 0.74, zr, 0.24, 1.3, 0.24), conc);
        for (const u of [0.25, 0.75]) { const x = x0 + u * SPAN, zl = s * (PX.ROAD + 0.4); b.add(rod([x, PX.WALK, zl], [x, D + 7.4, zl], 0.1, 8), post).add(rod([x, D + 7.4, zl], [x, D + 7.9, zl - s * 2.2], 0.07, 8), post); }
      }
      for (let x = x0 + 2; x < x1 - 2; x += 7) { b.add(boxC(x + 1.6, D + 0.03, 0, 6.9, 0.04, 0.2), yellow); for (const z of [-3, 3]) b.add(boxC(x + 1.6, D + 0.03, z, 3.4, 0.04, 0.15), white); }
      b.build(g); return g;
    });
    const lampG = [false, true].map((lit) => { const g = grp(bridge), b = new Batch(); for (let j = 0; j < N; j++) for (const u of [0.25, 0.75]) for (const s of [-1, 1]) b.add(boxC(-PX.X + (j + u) * SPAN, PX.DECK + 7.88, s * (PX.ROAD - 1.9), 0.4, 0.16, 0.95), lit ? glow("#ffe2a0", 3) : post); b.build(g, { cast: false, receive: false }); return g; });
    const cars = traffic({ x0: -430, x1: 430, y: 0, gap: 34, seed: 7, lanes: [{ z: 1.6, dir: 1, speed: 9 }, { z: 4.6, dir: 1, speed: 7, kind: "bike" }, { z: -1.6, dir: -1, speed: 9.5 }, { z: -4.6, dir: -1, speed: 6.5, kind: "bike" }] });
    bridge.add(cars.group);

    // ---- the floats of 1968
    const pontoon = grp(), one = new THREE.Group(), sb = new Batch();
    sb.add(boxC(0, 1.02, -1.9, LEN - 0.1, 0.26, 0.3), wood2).add(boxC(0, 1.02, 1.9, LEN - 0.1, 0.26, 0.3), wood2);
    for (let i = 0; i < 16; i++) sb.add(boxC(-LEN / 2 + (i + 0.5) * (LEN / 16), 1.3, 0, LEN / 16 - 0.08, 0.3, 6), i % 5 === 2 ? wood2 : wood);
    for (const q of [-1, 1]) {
      sb.add(boxC(0, 1.56, q * 2.8, LEN - 0.3, 0.22, 0.24), wood2);
      for (const x of [-LEN / 4, LEN / 4]) sb.add(rod([x, 1.45, q * 2.8], [x, 2.5, q * 2.8], 0.07, 8), dark);
      sb.add(rod([-LEN / 2, 2.42, q * 2.8], [LEN / 2, 2.42, q * 2.8], 0.035, 6), dark);
    }
    for (const x of [-LEN / 4, LEN / 4]) { // each float: a long steel drum with closed ends and three hoops
      sb.add(new THREE.CapsuleGeometry(0.88, 6.4, 6, 18).rotateX(Math.PI / 2).translate(x, 0.12, 0), float);
      for (const z of [-2.9, 0, 2.9]) sb.add(new THREE.TorusGeometry(0.9, 0.06, 6, 20).translate(x, 0.12, z), dark);
    }
    sb.build(one);
    const sect = Array.from({ length: SECT }, (_, i) => { const g = i ? one.clone() : one; pontoon.add(g); return { g, x: -PX.PONTOON_X + (i + 0.5) * LEN, rank: Math.min(i, SECT - 1 - i), ph: i * 0.75 }; });
    const gang = [-1, 1].map((s) => { const g = grp(pontoon), b = new Batch(); b.add(boxC(0, 0, 0, 1, 0.26, 4.6), wood); for (const q of [-1, 1]) b.add(boxC(0, 0.95, q * 2.2, 1, 0.09, 0.09), dark).add(boxC(0, 0.22, q * 2.2, 1, 0.2, 0.2), wood2); b.build(g); return { g, s }; });
    const pile = grp(), qb = new Batch();
    for (let i = 0; i < 16; i++) qb.add(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 14).translate(PX.PILE[0], -3 + i * 0.5, PX.PILE[1]), i % 2 ? flat("#e0533f") : white);
    qb.add(new THREE.SphereGeometry(0.34, 14, 10).translate(PX.PILE[0], 5, PX.PILE[1]), flat("#e0533f")); qb.build(pile);

    // ---- Trường Tiền far downstream: six pairs of arches (it was there first)
    const far = grp(), fb = new Batch(), steel = metal("#93a4b6", "pxFar"), S6 = (2 * 186) / 6;
    fb.add(box(-188, 7.4, PX.TT_Z - 5, 188, 8.4, PX.TT_Z + 5), steel);
    for (let i = 0; i < 6; i++) {
      const a = -186 + i * S6 + 1.2, L = S6 - 2.4, y = (u: number) => 8.4 + 12 * Math.pow(Math.sin(Math.PI * u), 0.72);
      for (const z of [-3.6, 3.6]) { for (let k = 0; k < 16; k++) fb.add(beam([a + (L * k) / 16, k ? y(k / 16) : 8.4, PX.TT_Z + z], [a + (L * (k + 1)) / 16, k < 15 ? y((k + 1) / 16) : 8.4, PX.TT_Z + z], 1), steel); for (let k = 1; k < 8; k++) fb.add(beam([a + (L * k) / 8, 8.4, PX.TT_Z + z], [a + (L * k) / 8, y(k / 8), PX.TT_Z + z], 0.42), steel); }
      if (i) fb.add(boxC(-186 + i * S6, 2.6, PX.TT_Z, 4, 10, 11), conc);
    }
    fb.build(far);

    return {
      group: G,
      fogScale: 3.4,
      update: (t: number, p: SetParams, _cam, light) => {
        const q = p as PhuXuanParams, k = clamp01(q.bridge ?? 1), f = clamp01(q.pontoon ?? 0), tide = q.tide ?? 0, was = q.era === "1968";
        nowG.visible = !was; oldG.visible = was; far.visible = !was;
        water.position.y = tide;
        boats.forEach((g, i) => { g.position.y = tide + 0.08 * Math.sin(1.4 * t + i * 2); g.rotation.z = 0.025 * Math.sin(1.1 * t + i); });
        bridge.visible = k > 0.001;
        approach.position.y = -9.5 * (1 - smoother(k / 0.3)); piers.position.y = -13 * (1 - smoother(k / 0.4));
        spans.forEach((g, j) => { const u = smoother((k - 0.36 - Math.min(j, N - 1 - j) * 0.14) / 0.22); g.visible = u > 0.001; g.position.y = 13 * (1 - u); });
        const lit = light === "night"; lampG[0].visible = k >= 1 && !lit; lampG[1].visible = k >= 1 && lit;
        cars.update(t, k >= 1 && (q.cars ?? true) ? 1 : 0);
        for (const c of cars.group.children) { const x = c.position.x, dir = Math.abs(c.rotation.y) > 1 ? -1 : 1; c.position.y = roadY(x); c.rotation.z = Math.atan2(roadY(x + 0.5) - roadY(x - 0.5), 1) * dir; }
        pontoon.visible = pile.visible = f > 0.001;
        if (pontoon.visible) {
          for (const { g, x, rank, ph } of sect) { const u = smoother((f * 1.3 - (rank / 14)) / 0.3); g.visible = u > 0.001; g.position.set(x, tide + 0.05 * Math.sin(1.7 * t + ph), 34 * (1 - u)); g.rotation.z = 0.006 * Math.sin(1.3 * t + ph); }
          for (const { g, s } of gang) { // hinged on the bank, its foot rides on the first float
            const xb = PX.BANK_X + 0.6, yb = PX.BANK + 0.02, xf = PX.PONTOON_X - 0.6, yf = 1.42 + tide, dx = xb - xf, dy = yb - yf;
            g.visible = f > 0.06; g.position.set((s * (xb + xf)) / 2, (yb + yf) / 2, 0); g.rotation.z = s * Math.atan2(dy, dx); g.scale.set(Math.hypot(dx, dy), 1, 1);
          }
        }
      },
    };
  },
};
