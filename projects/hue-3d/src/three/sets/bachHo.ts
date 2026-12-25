// ep06: three bridges that share two names. The Hương between its banks, the islet of Dã Viên in the middle, and
//   - the railway bridge of 1908 (bachHoRail.ts): steel south and north of the islet;
//   - the road bridge of 2012 with its six watch pavilions (bachHoRoad.ts), downstream (+z);
//   - the bridge over the little Kẻ Vạn on the north bank, upstream (bachHoKeVan.ts): wood until 1990, then concrete.
// Axes: +x = north, +y = up, +z = east = downstream. `era` picks what stands on the banks (no town in the old scenes).
import * as THREE from "three";
import { Batch, box, flat, quadUp, rng } from "../kit";
import { grove, sampan, train as diesel, tree, TreeKind } from "../props";
import { ActorSpec, clamp01, SetParams, V3 } from "../spec";
import { arc, ASPHALT, grassM, house, P2, puffs, shore, street } from "./bachHoKit";
import { carriers, concreteBridge, KV, woodenBridge } from "./bachHoKeVan";
import { buildRail, CHIMNEY, RAIL, steamTrain } from "./bachHoRail";
import { buildRoad, ROAD } from "./bachHoRoad";
import { buildNorthBank } from "./hueLandmarks";
import type { SetCtx, SetDef, SetInstance } from "./types";

export { KV, RAIL, ROAD };
/** BANK / ISLET = height of the ground; HILL = top of the look-out hill of the first shot */
export const BH = { BANK: 4.2, BANK_X: 155, ISLET: 3.6, ISLET_X: -62, HILL: [236, 46.4, -196] as V3 } as const;
/** half width of the flat top of the islet at z */
export const isletHalf = (z: number) => { const u = Math.abs((z - 2) / 112); return u >= 1 ? 0 : 26 * Math.pow(1 - Math.pow(u, 2.2), 0.62); };

export type BachHoParams = {
  readonly era?: "now" | "1990" | "1908" | "old";
  /** 0..1 builds the road bridge (default: standing in "now", absent before) */
  readonly road?: number;
  /** seconds the traffic has run (default: body time); null = nobody on the road yet */
  readonly drive?: number | null;
  /** traffic of one direction only: 1 = northbound (the +z half), -1 = southbound */
  readonly oneWay?: 1 | -1;
  /** hoist ropes on the span that comes down */
  readonly ropes?: boolean;
  /** opening day: ribbon at x = -30 cut at `at`; the first cars queue behind x (the traffic has then run `d0` seconds) */
  readonly open?: { readonly x: number; readonly d0: number; readonly at: number };
  /** the wooden bridge: sag 0..1, tau = seconds since it broke (below 0 = whole), load = sacks on the deck; null = gone */
  readonly wood?: { readonly sag?: number; readonly tau?: number; readonly load?: boolean } | null;
  /** 0..1 builds the concrete bridge over the Kẻ Vạn */
  readonly kl?: number;
  /** train whose nose is at x0 when t = t0 and runs at v m/s (v < 0: to the south) */
  readonly train?: { readonly kind: "diesel" | "steam"; readonly x0: number; readonly t0: number; readonly v: number } | null;
  /** paint over the two steel parts: [colour, 0..1] */
  readonly south?: readonly [string, number];
  readonly north?: readonly [string, number];
  readonly hill?: boolean;
  /** walkers of the cast that carry a shoulder pole */
  readonly carriers?: readonly ActorSpec[];
  /** sampans under way: water line position and heading (rad, 0 = +z) */
  readonly boats?: ReadonlyArray<{ readonly p: V3; readonly yaw: number }>;
};

const nearRail = (z: number, m = 16) => Math.abs(z - RAIL.Z) < m, nearRoad = (z: number, m = 18) => Math.abs(z - ROAD.Z) < m;

export const BACH_HO: SetDef = {
  id: "bachHo",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1908), B = BH.BANK, X = BH.BANK_X;
    const sub = () => { const g = new THREE.Group(); G.add(g); return g; };
    G.add(ctx.water(quadUp(-X - 2, X + 2, -1600, 1600, 0)));
    G.add(ctx.water(quadUp(X + 2, 520, -118, -90, 0)));

    // ---- ground ----
    const env = new Batch();
    shore(env, [[-X, 1600], [-X, 120], [-X, 0], [-X, -120], [-X, -1600]], 1, B, { back: [[-1800, -1600], [-1800, 1600]] });
    shore(env, [[X, -1600], [X, -300], ...arc(X + 8, -126, 8, 180, 90), [300, -118], [520, -118]], 1, B, { back: [[1800, -118], [1800, -1600]] });
    shore(env, [[520, -90], [300, -90], ...arc(X + 8, -82, 8, 270, 180), [X, 200], [X, 1600]], 1, B, { back: [[1800, 1600], [1800, -90]] });
    env.add(quadUp(514, 1800, -119, -89, B - 0.02, 6), grassM());
    const isl: P2[] = [], N = 28, zi = (i: number) => 2 - 112 * Math.cos((Math.PI * i) / N); // points crowd at the two tips: they are round
    for (let i = 0; i <= N; i++) isl.push([BH.ISLET_X + isletHalf(zi(i)), zi(i)]);
    for (let i = N - 1; i > 0; i--) isl.push([BH.ISLET_X - isletHalf(zi(i)), zi(i)]);
    shore(env, isl, -1, BH.ISLET, { closed: true, run: 7 });
    // ---- trees that are there at every time ----
    const kinds: readonly TreeKind[] = ["round", "tall", "round", "phuong", "tall", "round", "bamboo"], spots: P2[] = [];
    for (let i = 0; i < 700 && spots.length < 44; i++) {
      const z = -86 + r() * 184, h = isletHalf(z) - 3.2, x = BH.ISLET_X + (r() * 2 - 1) * h;
      if (h < 2 || (z < -31 && (z < -56 ? h < 13 || Math.abs(x - BH.ISLET_X) < h - 2.5 : true)) || nearRoad(z, 16) || spots.some(([a, c]) => Math.hypot(a - x, c - z) < 6.2)) continue; // the meadow upstream stays open: the railway shows
      tree(env, x, BH.ISLET, z, { kind: kinds[spots.length % kinds.length], s: 0.78 + r() * 0.42, seed: spots.length }); spots.push([x, z]);
    }
    for (let i = 0; i < 26; i++) { const z = -98 + i * 7.9, s = i % 2 ? 1 : -1; if (!nearRail(z, 8) && !nearRoad(z, 12)) tree(env, BH.ISLET_X + s * Math.max(0, isletHalf(z) - 1.2), BH.ISLET, z, { kind: "bush", s: 1 + r() * 0.7, seed: i }); }
    grove(env, [-X - 9, B, -330], [-X - 9, B, -74], 15, { wide: 4, seed: 5 }); grove(env, [-X - 9, B, -8], [-X - 9, B, 6], 1, { wide: 2, seed: 6 }); grove(env, [-X - 9, B, 56], [-X - 9, B, 330], 14, { wide: 4, seed: 7 });
    grove(env, [X + 10, B, -420], [X + 10, B, -178], 12, { wide: 4, seed: 8 }); grove(env, [X + 9, B, 62], [X + 9, B, 330], 14, { wide: 4, seed: 9, kinds: ["phuong", "round", "tall", "round"] });
    env.build(G);
    ctx.hills(G, { r: 1050, color: "#6d9a79", seed: 23 });
    const wall = sub(); wall.position.set(0, B - 5, 500); const citadel = buildNorthBank(wall);

    // ---- the banks at three times ----
    const now = sub(), mid = sub(), old = sub();
    const nb = new Batch(), skip = (x: number, z: number) => nearRail(z, 17) || nearRoad(z, 19) || (x > 0 && z > -160 && z < -56);
    street(nb, [-X - 27, -330], [-X - 27, 340], B, Math.PI / 2, ["tube", "tube", "tile", "tube"], 12.5, 4, skip);
    street(nb, [-X - 48, -330], [-X - 48, 340], B, Math.PI / 2, ["tile", "tube", "tube"], 17, 9, skip);
    street(nb, [X + 30, -420], [X + 30, 70], B, -Math.PI / 2, ["tube", "tile", "tube"], 12.5, 6, skip);
    for (const [x, z, yaw, k] of [[214, -72, Math.PI, "tube"], [226, -72, Math.PI, "tile"], [238, -73, Math.PI, "tube"], [240, -134, 0, "tube"], [168, -139, 0, "tube"], [252, -74, Math.PI, "tube"], [252, -135, 0, "tile"]] as const) house(nb, x, B, z, yaw, k, Math.round(x + z * 3) & 255, 1);
    nb.add(box(KV.X - 3.4, B - 0.4, -170, KV.X + 3.4, B + 0.1, KV.Z - KV.L - 0.5), flat(ASPHALT)).add(box(KV.X - 3.4, B - 0.4, KV.Z + KV.L + 0.5, KV.X + 3.4, B + 0.1, -61), flat(ASPHALT)).add(box(KV.X - 24, B - 0.4, -67, 420, B + 0.09, -61), flat(ASPHALT));
    for (const [x, z, k] of [[196, -84, "round"], [207, -85, "round"], [222, -85, "tall"], [173, -127, "tall"], [241, -85, "round"], [246, -124, "round"], [258, -124, "phuong"]] as const) tree(nb, x, B, z, { kind: k, s: 0.72 });
    nb.build(now);
    const mb = new Batch(), ob = new Batch(), DIRT = flat("#c9a873");
    for (const [b, k] of [[mb, "tile"], [ob, "thatch"]] as const) {
      for (const [x, z, yaw] of [[203, -76, Math.PI * 0.94], [219, -73, Math.PI], [236, -77, Math.PI * 1.05], [170, -139, 0.1], [203, -135, -0.12], [220, -138, 0], [238, -134, 0.08], [186, -152, 0]] as const) house(b, x, B, z, yaw, k, Math.round(x * 3 + z) & 255, 1);
      b.add(box(KV.X - 1.9, B - 0.4, -146, KV.X + 1.9, B + 0.07, KV.Z - KV.L + 0.4), DIRT).add(box(KV.X - 1.9, B - 0.4, KV.Z + KV.L - 0.4, KV.X + 1.9, B + 0.07, -58), DIRT).add(box(KV.X - 1.8, B - 0.4, -85, 262, B + 0.06, -82.2), DIRT).add(box(172, B - 0.4, -128.4, 262, B + 0.06, -125.6), DIRT);
      for (const [x, z, s] of [[198, -88.2, 0.86], [213, -88, 0.8], [230, -87.6, 0.9], [221, -121.4, 0.82], [233, -121, 0.9], [166, -124, 0.8]] as const) tree(b, x, B, z, { kind: "bamboo", s, seed: 3 });
      for (const [x, z, s] of [[194, -78, 0.9], [211, -80, 1], [227, -79, 0.86], [178, -133, 1], [194, -131, 0.92], [212, -130, 1.04], [230, -128, 0.9], [161.5, -131, 0.86], [190.5, -141, 0.96]] as const) tree(b, x, B, z, { kind: "areca", s, seed: 5 });
      for (const [x, z, k2] of [[246, -83, "round"], [250, -126, "tall"], [178, -147, "round"], [209, -148, "round"], [228, -150, "tall"], [246, -147, "round"], [209, -64, "round"], [228, -65, "tall"]] as const) tree(b, x, B, z, { kind: k2, s: 0.9 });
      for (const [x, z] of [[191.5, -88.5], [180.4, -119.6], [191.2, -119.4], [206, -89], [221, -120], [175, -120.5]] as const) tree(b, x, B, z, { kind: "bush", s: 1.1 });
    }
    street(mb, [-X - 30, -300], [-X - 30, 330], B, Math.PI / 2, ["tile"], 27, 14, skip); street(mb, [X + 34, 60], [X + 34, 70], B, -Math.PI / 2, ["tile"], 20, 15);
    grove(mb, [-X - 26, B, -290], [-X - 26, B, 320], 22, { wide: 9, seed: 12 });
    street(ob, [-X - 34, -300], [-X - 34, 330], B, Math.PI / 2, ["thatch"], 44, 17, skip); grove(ob, [-X - 26, B, -290], [-X - 26, B, 320], 26, { wide: 9, seed: 13 });
    mb.build(mid); ob.build(old);

    // ---- look-out hill of the opening ----
    const hill = sub(), hb = new Batch(), prof = [[0, 46.4], [6, 46.2], [10, 45.6], [13, 44.1], [17, 40], [24, 31], [33, 20], [46, 9], [60, 3.4]] as const;
    const hg = new THREE.LatheGeometry([...prof].reverse().map(([d, y]) => new THREE.Vector2(d, y)), 48).translate(BH.HILL[0], 0, BH.HILL[2]), hp = hg.getAttribute("position"), hu = hg.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < hp.count; i++) hu.setXY(i, hp.getX(i) / 6, hp.getZ(i) / 6);
    hb.add(hg, grassM());
    for (const [dx, dz, y, s, k] of [[-12.6, 4.4, 43.6, 1.2, "bush"], [-15.5, 7.4, 40.4, 0.55, "round"]] as const) tree(hb, BH.HILL[0] + dx, y, BH.HILL[2] + dz, { kind: k, s });
    const fr = rng(61);
    for (let i = 0; i < 46; i++) { const a = fr() * 6.28, d = 3 + fr() * 6, x = BH.HILL[0] + Math.cos(a) * d, z = BH.HILL[2] + Math.sin(a) * d, y = 46.35 - 0.012 * d * d * 0.42; hb.add(new THREE.SphereGeometry(0.13, 7, 5).scale(1, 0.6, 1).translate(x, y + 0.24, z), flat(["#fbf3e2", "#f3c64a", "#e8806a"][i % 3])).add(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 4).translate(x, y + 0.08, z), flat("#4f8a3f")); }
    hb.build(hill);

    // ---- bridges, trains, boats ----
    const rail = buildRail(B), road = buildRoad(B), wood = woodenBridge(), kl = concreteBridge(), poles = carriers(4);
    G.add(rail.group, road.group, wood.group, kl.group, poles.group);
    const base = { steel: rail.south.steel.color.clone(), deck: rail.south.deck.color.clone() }, paint = new THREE.Color();
    const dT = diesel(4), sT = steamTrain(3), smoke = puffs({ dt: 0.24, life: 2.6, size: 2, rise: 3.2, wind: [-1.2, 0, 1.6] });
    G.add(dT.group, sT.group, smoke.group);
    const boats = [sampan({ L: 7.4 }), sampan({ L: 6.6, roof: false }), sampan({ L: 7 })]; boats.forEach((s) => G.add(s));
    const drift = [[34, -250, 1.5], [104, 160, -1.2], [-126, -10, 1.1], [70, -70, 1.3]].map(([x, z, v], i) => { const s = sampan({ L: 8.2 + i * 0.4, roof: i !== 1 }); G.add(s); return { s, x, z, v }; });

    return {
      group: G,
      fogScale: 3.6,
      update: (t: number, q: SetParams, _cam, light) => {
        const p = q as BachHoParams, era = p.era ?? "now";
        now.visible = era === "now"; mid.visible = era === "1908" || era === "1990"; old.visible = era === "old";
        hill.visible = p.hill ?? false;
        citadel.update(t, era === "now", light === "night");
        rail.group.visible = era !== "old";
        for (const [part, c] of [[rail.south, p.south], [rail.north, p.north]] as const) {
          part.steel.color.copy(base.steel); part.deck.color.copy(base.deck);
          if (c) { paint.set(c[0]); part.steel.color.lerp(paint, clamp01(c[1])); part.deck.color.lerp(paint, clamp01(c[1])); }
        }
        const k = p.road ?? (era === "now" ? 1 : 0); road.group.visible = k > 0;
        if (k > 0) road.update(k, p.drive === undefined ? t : p.drive, p.open && { x: p.open.x, d0: p.open.d0, cut: t - p.open.at }, p.ropes ?? false, p.oneWay);
        const c = p.kl ?? (era === "now" ? 1 : 0), w = p.wood === undefined ? (c > 0 ? null : {}) : p.wood;
        kl.update(c); wood.group.visible = Boolean(w);
        if (w) wood.update(w.sag ?? 0, w.tau ?? -1, w.load ?? false);
        poles.update(t, p.carriers ?? []);
        // trains run on the rails, nose first
        const tr = p.train ?? null;
        dT.group.visible = tr?.kind === "diesel"; sT.group.visible = tr?.kind === "steam"; smoke.group.visible = sT.group.visible;
        if (tr) {
          const s = tr.v < 0 ? -1 : 1, x = (u: number) => tr.x0 + tr.v * (u - tr.t0), g = tr.kind === "steam" ? sT.group : dT.group;
          g.position.set(x(t), RAIL.TOP, RAIL.Z); g.rotation.y = s < 0 ? Math.PI : 0;
          if (tr.kind === "steam") { sT.update(Math.abs(tr.v) * (t - tr.t0)); smoke.update(t, (u) => [x(u) + s * CHIMNEY[0], RAIL.TOP + CHIMNEY[1], RAIL.Z]); }
        }
        boats.forEach((s, i) => { const b = p.boats?.[i]; s.visible = Boolean(b); if (b) { s.position.set(b.p[0], b.p[1] + 0.05 * Math.sin(1.7 * t + i), b.p[2]); s.rotation.set(0.012 * Math.sin(1.3 * t + i), b.yaw, 0.02 * Math.sin(1.1 * t + i * 2)); } });
        drift.forEach(({ s, x, z, v }, i) => { s.position.set(x, 0.04 * Math.sin(1.5 * t + i), z + v * t); s.rotation.set(0, v < 0 ? Math.PI : 0, 0.02 * Math.sin(1.1 * t + i)); });
      },
    };
  },
};
