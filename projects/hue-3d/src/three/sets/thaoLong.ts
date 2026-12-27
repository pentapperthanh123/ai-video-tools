// ep07: the Thảo Long dam between the Hương (fresh, -z) and the Tam Giang lagoon (salt, +z): thaoLongDam.ts holds the road, the
// piers, the 15 flaps on the river bed and the ship lock; thaoLongModel.ts the cut-away model and the rack of 15 plates.
// Here: banks, fields and houses, the lagoon, the river surface whose colours can flow, the flood of 1999, the crane barge.
import * as THREE from "three";
import { RIVER_KEY } from "../engine/water";
import { untone } from "../engine/shade";
import { Batch, at, beam, box, boxC, figure, flat, glow, metal, quadUp, rng, rod } from "../kit";
import { grove, sampan, tree } from "../props";
import { SetParams, V3 } from "../spec";
import { house, shore, street } from "./bachHoKit";
import { buildDam, deckY, GATE, looseFlap, rustM, TL } from "./thaoLongDam";
import { CUT, CutParams, cutaway, gateRack, plinth, WATER } from "./thaoLongModel";
import type { SetCtx, SetDef, SetInstance } from "./types";

export { TL };
/** the exhibits: middle of the plinth on the west bank; camera looks toward +x */
export const SHOW = { X: -289, Z: 27, PLINTH: 1.5 } as const;
/** world point of the cut-away model from dam metres (x 0 = near face) */
export const cutAt = (x: number, y: number, z: number): V3 => [SHOW.X - 2 + x * CUT.S, TL.BANK + SHOW.PLINTH + (y + 5.4) * CUT.S, SHOW.Z + (z - (CUT.Z0 + CUT.Z1) / 2) * CUT.S];
export const rackAt = (p: readonly [number, number, number]): V3 => [SHOW.X + p[0], TL.BANK + SHOW.PLINTH + p[1], SHOW.Z + p[2]];
/** barge with the crane: deck height and place */
export const BARGE = { X: -34.5 * 2, Z: 33, DECK: 1.5 } as const;

export type ThaoLongParams = {
  readonly era?: "now" | "1999";
  /** 0..1 builds the dam (default: standing in "now", absent in 1999) */
  readonly build?: number;
  /** 0 lying on the bed .. 1 upright, per bay (0 = west) and body time */
  readonly gate?: (i: number, t: number) => number;
  /** seconds the traffic has run (default body time), null = empty road */
  readonly drive?: number | null;
  /** colours of the river: front = z the salt water has reached, rag = how ragged that front is (0..1) */
  readonly tint?: { readonly on: number; readonly front: number; readonly rag?: number };
  /** flood water: 0..1 brown, reach = z that the brown water has reached in the lagoon, v = speed of the streaks */
  readonly flood?: { readonly k: number; readonly reach: number; readonly v?: number };
  /** height of the water */
  readonly level?: number;
  readonly cut?: CutParams;
  /** rack of 15 plates: 0..1 turned to the new face */
  readonly rack?: (i: number) => number;
  /** crane barge: height of the crest of the flap that hangs on the hook, its turn, new = already replaced */
  readonly barge?: { readonly lift: number; readonly yaw?: number; readonly gone?: number; readonly fresh?: boolean };
  /** welding points that flicker */
  readonly weld?: readonly V3[];
  /** boats: place on the water and heading (rad, 0 = +z) */
  readonly boats?: ReadonlyArray<{ readonly p: V3; readonly yaw: number }>;
  /** x of the scooter that the camera follows (north lane, toward +x) */
  readonly bike?: number;
  readonly lock?: { readonly river: number; readonly sea: number };
};

export const THAO_LONG: SetDef = {
  id: "thaoLong",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), B = TL.BANK, r = rng(571);
    const sub = () => { const g = new THREE.Group(); G.add(g); return g; };

    // ---- water: the river material with colours of its own (salt front, flood streaks) ----
    const W = ctx.water(quadUp(-1790, 1790, -1600, 1600, 0)), base = W.material as THREE.MeshLambertMaterial;
    const U = { tOn: { value: 0 }, tFront: { value: 0 }, tRag: { value: 1 }, tFlood: { value: 0 }, tReach: { value: 0 }, tV: { value: 9 }, tFresh: { value: untone(WATER.fresh) }, tSalt: { value: untone(WATER.salt) }, tMud: { value: untone(WATER.mud) }, tLight: { value: untone("#e6bd86") } };
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    mat.onBeforeCompile = (sh, renderer) => {
      base.onBeforeCompile(sh, renderer); Object.assign(sh.uniforms, U);
      if (!sh.fragmentShader.includes("diffuseColor.rgb = wc;")) throw new Error("thaoLong: water shader changed");
      sh.fragmentShader = sh.fragmentShader
        .replace("varying vec3 vWP;", "varying vec3 vWP;\nuniform float tOn; uniform float tFront; uniform float tRag; uniform float tFlood; uniform float tReach; uniform float tV; uniform vec3 tFresh; uniform vec3 tSalt; uniform vec3 tMud; uniform vec3 tLight;")
        .replace("diffuseColor.rgb = wc;", `
  float n1 = texture2D(wMap, wp / 210.0 + vec2(0.13, wTime * 0.004)).z, n2 = texture2D(wMap, wp / 83.0 + vec2(0.4, wTime * 0.01)).z;
  vec3 K = vec3(0.2126, 0.7152, 0.0722), bs = mix(wNearC, wMidC, smoothstep(0.75, 0.08, cosV));
  float kd = clamp(dot(wc, K) / max(dot(bs, K), 1e-3), 0.7, 1.4);
  float edge = vWP.z - tFront + (16.0 * n1 + 6.0 * n2) * tRag;
  vec3 tb = mix(tFresh, tSalt, smoothstep(-2.0 - 7.0 * tRag, 2.0 + 7.0 * tRag, edge));
  float mud = tFlood * smoothstep(14.0, -14.0, vWP.z - tReach + 15.0 * n1 + 7.0 * n2);
  float sw = 0.7 * sin(wp.y / 23.0 + n1);
  float st = texture2D(wMap, vec2((wp.x + sw) / 17.0, (wp.y - wTime * tV) / 170.0)).z + 0.5 * texture2D(wMap, vec2((wp.x - sw) / 7.0, (wp.y - wTime * tV * 1.2) / 90.0) + 0.37).z;
  tb = mix(tb, mix(tMud, tLight, 0.5 * smoothstep(0.75, 1.25, st)), mud);
  wc = mix(wc, tb * mix(kd, 1.0, 0.6 * mud), tOn);
  wF *= 1.0 - 0.55 * tOn;
  diffuseColor.rgb = wc;`);
    };
    mat.customProgramCacheKey = () => RIVER_KEY + "tl1";
    W.material = mat; G.add(W);

    // ---- banks: the river widens into the lagoon ----
    const env = new Batch();
    shore(env, [[-760, 178], [-520, 160], [-400, 135], [-318, 98], [-280, 62], [-268, 38], [-268, -30], [-268, -300], [-268, -1600]], 1, B, { back: [[-1790, -1600], [-1790, 178]], run: 5.5 });
    shore(env, [[282, -1600], [282, -300], [282, -30], [282, 38], [296, 64], [340, 100], [430, 138], [560, 160], [800, 178]], 1, B, { back: [[1790, 178], [1790, -1600]], run: 5.5 });
    // rice fields: patches of several greens between low banks of earth
    const fields = (x0: number, x1: number, z0: number, z1: number, seed: number) => {
      const q = rng(seed), greens = ["#8fce4c", "#79c144", "#a6d655", "#6cb53f", "#bfdc62"], nx = Math.round((x1 - x0) / 26), nz = Math.round((z1 - z0) / 34), dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
      env.add(box(x0 - 1, B - 0.3, z0 - 1, x1 + 1, B + 0.1, z1 + 1), flat("#b99a63"));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const X = x0 + i * dx + 0.8, Z = z0 + j * dz + 0.8, w = dx - 1.6, d = dz - 1.6; env.add(box(X, B, Z, X + w, B + 0.32, Z + d), flat(greens[Math.floor(q() * 5)]));
        if (Math.abs(X) < 420 && Z > -230) for (let k = 0; k < 9; k++) env.add(box(X + 0.5, B + 0.3, Z + ((k + 0.5) * d) / 9 - 0.35, X + w - 0.5, B + 0.75, Z + ((k + 0.5) * d) / 9 + 0.35), flat(greens[(i + j * 2) % 5]));
      }
    };
    fields(-560, -326, -330, -50, 4); fields(340, 560, -330, -50, 9); fields(-560, -340, -620, -350, 5); fields(340, 560, -620, -350, 6);
    grove(env, [-560, B, -345], [-300, B, -340], 14, { wide: 3, seed: 8 }); grove(env, [330, B, -345], [560, B, -340], 14, { wide: 3, seed: 9 });
    grove(env, [-700, B, 150], [-420, B, 116], 14, { wide: 5, seed: 12, kinds: ["areca", "round", "bush", "round"] }); grove(env, [330, B, 74], [700, B, 150], 16, { wide: 5, seed: 13, kinds: ["areca", "round", "bush", "round"] });
    for (const [x, z, k, s] of [[-296, -28, "round", 0.8], [-300, 58, "areca", 1], [-311, 66, "areca", 0.9], [-322, 56, "bush", 1.2], [296, -26, "tall", 0.8], [300, 34, "areca", 1], [306, 26, "round", 0.8]] as const) tree(env, x, B, z, { kind: k, s });
    env.build(G);
    ctx.hills(G, { r: 1150, color: "#6d9a79", seed: 31, skip: [0.75, 2.4] });
    // the lagoon: fish traps of bamboo stakes, a far strip of dunes
    const lag = new Batch(), stake = flat("#8a6a3c"), net = flat("#c9a25a");
    const trap = (x: number, z: number, a: number, s: number) => { for (const q of [-1, 1]) { const m = at(x, 0, z, a + q * 0.45); for (let i = 0; i < 13; i++) lag.add(rod([0, -1, i * 3.2 * s], [0.1 * Math.sin(i * 3), 2.6, i * 3.2 * s], 0.09, 5), stake, m); lag.add(box(-0.05, 0, 0, 0.05, 1.5, 38.4 * s), net, m); } };
    trap(-150, 178, 0.3, 1); trap(60, 210, -0.4, 1.2); trap(190, 165, 0.6, 0.9); trap(-40, 300, 0.2, 1.5); trap(-250, 260, 0.9, 1.2);
    lag.add(boxC(0, 1.4, 1450, 3400, 4, 60), flat("#e6cf9a")).build(G);

    // ---- people live on both banks ----
    const now = sub(), nb = new Batch();
    street(nb, [-335, -14], [-560, -14], B, 0, ["tile", "tube", "tile"], 17, 5); street(nb, [-352, 14], [-560, 14], B, Math.PI, ["tube", "tile", "tube"], 17, 8);
    street(nb, [346, -14], [560, -14], B, 0, ["tile", "tube", "tile"], 17, 6); street(nb, [346, 14], [560, 14], B, Math.PI, ["tube", "tile", "tile"], 17, 7);
    street(nb, [-292, -300], [-292, -66], B, Math.PI / 2, ["tile", "tube", "tile", "tile"], 21, 11); street(nb, [307, -300], [307, -66], B, -Math.PI / 2, ["tile", "tile", "tube"], 21, 12);
    for (const [xa, seed] of [[-279, 3], [293, 5]] as const) grove(nb, [xa, B, -330], [xa, B, -58], 11, { wide: 2, seed, kinds: ["round", "bamboo", "tall", "round"] });
    nb.build(now);
    // 1999: low houses with tiled roofs near the river; the flood stands at their eaves
    const old = sub(), ob = new Batch();
    for (const [x, z, yaw, k] of [[-292, -66, 1.45, "tile"], [-294, -84, 1.62, "tile"], [-290, -103, 1.5, "tile"], [-311, -75, 1.3, "tile"], [-312, -96, 1.7, "thatch"], [-293, -124, 1.6, "tile"], [-312, -118, 1.45, "tile"], [-290, -48, 1.7, "thatch"], [-296, -146, 1.5, "tile"], [-314, -140, 1.6, "tile"]] as const) house(ob, x, B, z, yaw, k, Math.round(-x + z * 3) & 255, 1.08);
    for (const [x, z, s] of [[-303, -58, 1], [-301, -75, 0.92], [-303, -94, 1.05], [-300, -113, 0.95], [-304, -134, 1]] as const) tree(ob, x, B, z, { kind: "areca", s });
    street(ob, [300, -260], [300, -40], B, -Math.PI / 2, ["tile", "thatch"], 24, 21);
    ob.build(old);
    const junk = Array.from({ length: 16 }, (_, i) => { const g = new THREE.Group(), b = new Batch(); if (i % 3 === 0) b.add(boxC(0, 0.05, 0, 0.9, 0.6, 0.7), flat("#b98a50")); else b.add(rod([-1.6 - (i % 4) * 0.3, 0, 0], [1.6, 0.05, 0.2], 0.16, 7), flat("#7a5a3a")); if (i % 3 === 1) b.add(new THREE.SphereGeometry(0.5, 8, 6).scale(1.2, 0.6, 1).translate(-1.4, 0.15, 0.1), flat("#4f8a3f")); b.build(g); G.add(g); return { g, x: -283 + r() * 8, z: r() * 200 }; }); // between the houses and the boat: nothing floats past the lens

    // ---- dam, exhibits, barge, boats ----
    const dam = buildDam(), cut = cutaway(), rack = gateRack(), pl = plinth(9.7, 5.4, SHOW.PLINTH);
    G.add(dam.group, cut.group, rack.group, pl);
    pl.position.set(SHOW.X, B + SHOW.PLINTH, SHOW.Z); rack.group.position.set(SHOW.X, B + SHOW.PLINTH, SHOW.Z);
    cut.group.scale.setScalar(CUT.S); cut.group.position.set(...cutAt(0, 0, 0));
    const barge = sub(), bb = new Batch(), yellow = flat("#e8a92f"), dark = flat("#3a4048"), red = flat("#a83c32");
    barge.position.set(BARGE.X, 0, BARGE.Z);
    bb.add(box(-17, -0.9, -6.5, 17, 1.4, 6.5), flat("#35506b")).add(box(-17.1, -0.9, -6.6, 17.1, 0.05, 6.6), red).add(box(-16.6, 1.4, -6.1, 16.6, BARGE.DECK, 6.1), flat("#8e979c"));
    for (const x of [-15.5, 15.5]) for (const z of [-5.4, 5.4]) bb.add(rod([x, -6, z], [x, 9, z], 0.42, 12), metal("#5c6670", "tlSpud"));
    // crawler crane at the middle of the barge, boom over the dam (-z)
    for (const s of [-1, 1]) bb.add(box(s * 2.4 - 0.55, 1.5, -2.6, s * 2.4 + 0.55, 2.7, 3.6), dark); bb.add(box(-2.1, 2.7, -1.9, 2.1, 3.1, 3.4), dark).add(box(-2.0, 3.1, -0.6, 2.0, 5.6, 4.4), yellow).add(box(-2.05, 3.2, -2.0, -0.2, 5.4, -0.6), metal("#38506b", "trainGlass")).add(box(-1.9, 3.1, 4.4, 1.9, 4.9, 5.5), dark);
    const tip: V3 = [0, 25, -14], foot: V3 = [0, 3.6, -1.4];
    const bm = (u: number, x: number, y: number): V3 => [x * (1 - 0.6 * u), foot[1] + (tip[1] - foot[1]) * u + y * 0.5 * (1 - 0.6 * u), foot[2] + (tip[2] - foot[2]) * u + y * 0.8 * (1 - 0.6 * u)];
    for (const [x, y] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]] as const) bb.add(beam(bm(0, x, y), bm(1, x, y), 0.17), yellow);
    for (let i = 0; i < 12; i++) { const a = i / 12, e = (i + 1) / 12, s = i % 2 ? 1 : -1; bb.add(beam(bm(a, -0.8, 0.8), bm(e, 0.8, 0.8), 0.1), yellow).add(beam(bm(a, s * 0.8, -0.8), bm(e, s * 0.8, 0.8), 0.1), yellow).add(beam(bm(a, -s * 0.8, 0.8), bm(e, -s * 0.8, -0.8), 0.1), yellow); }
    bb.add(rod([0, 5.6, 4], tip, 0.06, 6), dark); for (let i = 0; i < 4; i++) bb.add(boxC(-12 + i * 1.6, 1.9, 4.6, 1.3, 0.8, 1.3), flat(["#b98a50", "#5f8fb0", "#c9713a", "#8a9aa4"][i]));
    bb.build(barge);
    const hang = new THREE.Group(), rusty = looseFlap(20, rustM(), flat("#8a4420")), clean = looseFlap(20, flat(GATE.fresh), flat(GATE.freshRib)); hang.add(rusty, clean); barge.add(hang);
    const ropeB = new Batch(); for (const x of [-7, 7]) ropeB.add(rod([x, 0, 0], [0, 3.6, 0], 0.07, 6), dark); ropeB.add(boxC(0, 3.8, 0, 0.7, 0.8, 0.5), yellow).build(hang);
    const ropeG = new THREE.Group(), rb = new Batch(); for (const x of [-0.14, 0.14]) rb.add(rod([x, 0, 0], [x, 1, 0], 0.05, 6), dark); rb.build(ropeG); barge.add(ropeG);
    const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 5), figure("#d8f1f7"), 60); drops.frustumCulled = false; barge.add(drops);
    // welding: a white-hot point and drops of light that fall in arcs
    const arcs = [0, 1, 2].map(() => { const g = sub(), core = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glow("#e6f6ff", 3.4)), sp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 5, 4), glow("#ffc45a", 2.6), 26); sp.frustumCulled = false; g.add(core, sp); return { g, core, sp }; });
    const boats = [sampan({ L: 7.6 }), sampan({ L: 7, roof: false }), sampan({ L: 7.4 })]; boats.forEach((s) => G.add(s));
    const far = [[-120, 120, 0.7, 0.4], [96, 150, -0.6, 2.2], [-210, 190, 0.5, 1.2], [150, -140, 0.8, -0.3], [-60, -210, 0.6, 3.0]].map(([x, z, v, yaw], i) => { const s = sampan({ L: 8 + (i % 3) * 0.5, roof: i % 2 === 0 }); G.add(s); return { s, x, z, v, yaw }; });

    const heroBike = () => {
      const g = new THREE.Group(), b = new Batch();
      const cream = flat("#f2ece0"), coral = flat("#c84b36"), dark = flat("#262a33"), tyre = flat("#1e2128");
      const alloy = metal("#cfd6dc", "heroRim"), jacket = flat("#f2bd3d"), pants = flat("#303d59"), skin = flat("#e8bc96");
      const sph = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, seg = 14) =>
        new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.75))).scale(sx, sy, sz).translate(x, y, z);
      // wheels: real tyres + alloy rims + hubs
      for (const x of [-0.62, 0.62]) {
        b.add(new THREE.TorusGeometry(0.215, 0.068, 10, 20).translate(x, 0.28, 0), tyre);
        b.add(new THREE.CylinderGeometry(0.155, 0.155, 0.085, 16).rotateX(Math.PI / 2).translate(x, 0.28, 0), alloy);
        b.add(new THREE.CylinderGeometry(0.055, 0.055, 0.15, 12).rotateX(Math.PI / 2).translate(x, 0.28, 0), dark);
      }
      // floorboard, rear fairing & sculpted side panels
      b.add(box(-0.18, 0.24, -0.17, 0.42, 0.34, 0.17), dark);
      b.add(box(-0.64, 0.38, -0.14, -0.10, 0.68, 0.14), cream);
      for (const s of [-1, 1]) {
        b.add(sph(0.24, -0.40, 0.56, s * 0.11, 1.66, 0.80, 0.58, 16), cream);
        b.add(sph(0.14, -0.42, 0.57, s * 0.22, 1.56, 0.32, 0.16, 12), coral);
      }
      // cushion seat + chrome grab rail
      b.add(sph(0.25, -0.34, 0.76, 0, 1.56, 0.38, 0.86, 14), dark);
      b.add(rod([-0.74, 0.78, -0.15], [-0.74, 0.78, 0.15], 0.024, 8), alloy);
      for (const s of [-1, 1]) b.add(rod([-0.74, 0.78, s * 0.15], [-0.56, 0.74, s * 0.17], 0.024, 8), alloy);
      // rear fender, plate, taillight & blinkers
      b.add(box(-0.81, 0.47, -0.11, -0.66, 0.64, 0.11), dark);
      b.add(box(-0.84, 0.41, -0.09, -0.81, 0.54, 0.09), flat("#f7f4ec"));
      b.add(box(-0.81, 0.65, -0.10, -0.76, 0.73, 0.10), glow("#e33b2e", 1.1));
      for (const s of [-1, 1]) b.add(boxC(-0.79, 0.66, s * 0.16, 0.05, 0.05, 0.06), glow("#f5a623", 0.9));
      // exhaust pipe + heat shield on right side
      b.add(rod([-0.14, 0.28, 0.19], [-0.70, 0.38, 0.22], 0.042, 8), dark);
      b.add(rod([-0.26, 0.31, 0.23], [-0.60, 0.37, 0.25], 0.032, 8), alloy);
      // front apron, fender, fork, headlight & handlebars
      b.add(beam([0.48, 0.30, 0], [0.36, 0.98, 0], 0.24, 0.20), cream);
      b.add(sph(0.24, 0.48, 0.66, 0, 0.54, 1.32, 1.02, 14), cream);
      b.add(sph(0.11, 0.56, 0.68, 0, 0.32, 1.05, 0.85, 10), coral);
      b.add(sph(0.30, 0.62, 0.46, 0, 0.92, 0.44, 0.50, 12), cream);
      for (const s of [-1, 1]) b.add(rod([0.62, 0.28, s * 0.10], [0.44, 0.70, s * 0.10], 0.03, 8), alloy);
      b.add(boxC(0.36, 1.02, 0, 0.16, 0.12, 0.26), cream);
      b.add(sph(0.08, 0.46, 1.02, 0, 0.6, 0.85, 1.1, 10), glow("#fff2c0", 1.2));
      b.add(rod([0.36, 1.03, -0.34], [0.36, 1.03, 0.34], 0.028, 8), dark);
      for (const s of [-1, 1]) {
        b.add(rod([0.36, 1.03, s * 0.25], [0.36, 1.03, s * 0.39], 0.038, 8), dark);
        b.add(rod([0.36, 1.06, s * 0.21], [0.39, 1.24, s * 0.33], 0.015, 6), alloy);
        b.add(sph(0.055, 0.39, 1.25, s * 0.36, 0.45, 0.82, 1.15, 10), dark);
      }
      // stylized rider: connected neck, jacket collar, joints & helmet
      b.add(sph(0.18, -0.30, 0.87, 0, 1.08, 0.78, 1.18, 12), pants);
      b.add(sph(0.22, -0.23, 1.12, 0, 0.92, 1.12, 1.08, 14), jacket);
      b.add(rod([-0.26, 0.94, 0], [-0.18, 1.29, 0], 0.17, 12), jacket);
      b.add(sph(0.115, -0.17, 1.32, 0, 1.0, 0.48, 1.05, 10), dark); // collar
      b.add(rod([-0.17, 1.31, 0], [-0.14, 1.48, 0], 0.072, 10), skin); // neck
      b.add(sph(0.155, -0.13, 1.56, 0, 1, 1, 0.96, 14), skin); // head
      b.add(sph(0.188, -0.145, 1.60, 0, 1.04, 0.94, 1.0, 16), cream); // helmet shell
      b.add(new THREE.TorusGeometry(0.182, 0.018, 8, 22).rotateX(Math.PI / 2).translate(-0.145, 1.565, 0), coral); // helmet rim
      b.add(rod([-0.03, 1.56, -0.13], [-0.03, 1.56, 0.13], 0.030, 8), dark); // visor lip
      for (const s of [-1, 1]) {
        const sh: V3 = [-0.18, 1.27, s * 0.165], el: V3 = [0.06, 1.14, s * 0.265], ha: V3 = [0.34, 1.04, s * 0.31];
        b.add(sph(0.068, ...sh, 1, 1, 1, 10), jacket).add(rod(sh, el, 0.062, 8), jacket);
        b.add(sph(0.062, ...el, 1, 1, 1, 10), jacket).add(rod(el, ha, 0.052, 8), jacket);
        b.add(sph(0.050, ...ha, 1, 1, 1, 8), skin);
        const hi: V3 = [-0.28, 0.87, s * 0.16], kn: V3 = [0.10, 0.72, s * 0.23], ft: V3 = [0.15, 0.39, s * 0.20];
        b.add(sph(0.086, ...hi, 1, 1, 1, 10), pants).add(rod(hi, kn, 0.078, 8), pants);
        b.add(sph(0.072, ...kn, 1, 1, 1, 10), pants).add(rod(kn, ft, 0.064, 8), pants);
        b.add(boxC(0.18, 0.37, s * 0.20, 0.20, 0.085, 0.10), dark);
        b.add(boxC(0.18, 0.335, s * 0.20, 0.21, 0.025, 0.105), cream);
      }
      b.build(g);
      g.position.set(0, 0, 3.25);
      return g;
    };
    const hero = heroBike(); G.add(hero);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s3 = new THREE.Vector3(), v3 = new THREE.Vector3(), H = (n: number) => { const f = Math.sin(n * 12.9898) * 43758.5; return f - Math.floor(f); };
    return {
      group: G,
      fogScale: 3.4,
      update: (t: number, q: SetParams) => {
        const p = q as ThaoLongParams, is99 = p.era === "1999", build = p.build ?? (is99 ? 0 : 1), fl = p.flood;
        now.visible = !is99; old.visible = is99;
        W.position.y = p.level ?? 0;
        U.tOn.value = Math.max(p.tint?.on ?? 0, fl ? fl.k : 0); U.tFront.value = p.tint?.front ?? 1e5; U.tRag.value = p.tint?.rag ?? 1; U.tFlood.value = fl?.k ?? 0; U.tReach.value = fl?.reach ?? -1e5; U.tV.value = fl?.v ?? 9;
        dam.group.visible = build > 0;
        if (build > 0) dam.update(t, build, p.gate ?? (() => 0), p.drive === undefined ? t : p.drive, p.barge?.gone ?? -1, fl ? fl.k : 0);
        hero.visible = p.bike !== undefined; if (p.bike !== undefined) hero.position.set(p.bike, deckY(p.bike), 3.25);
        dam.lock(p.lock?.river ?? 0, p.lock?.sea ?? 0);
        cut.group.visible = Boolean(p.cut); rack.group.visible = Boolean(p.rack); pl.visible = Boolean(p.cut || p.rack);
        if (p.cut) cut.update(t, p.cut);
        if (p.rack) rack.update(p.rack);
        barge.visible = Boolean(p.barge);
        if (p.barge) {
          const y = p.barge.lift, sw = 0.025 * Math.sin(1.3 * t); hang.position.set(0, y, tip[2]); hang.rotation.set(0.02 * Math.sin(1.1 * t), (p.barge.yaw ?? 0) + sw, 0); rusty.visible = !p.barge.fresh; clean.visible = Boolean(p.barge.fresh);
          ropeG.position.set(0, y + 4.1, tip[2]); ropeG.scale.y = Math.max(0.1, tip[1] - y - 4.1);
          drops.visible = !p.barge.fresh; // sea water runs off the steel
          const yaw = (p.barge.yaw ?? 0) + sw, bottom = y - TL.FLAP;
          for (let i = 0; i < 60; i++) { const h = H(i + 1), dur = Math.sqrt(Math.max(0.1, bottom) / 4.9), u = (t * (0.9 / dur) + H(i * 7 + 3)) % 1, x = (h - 0.5) * 19.6; v3.set(x * Math.cos(yaw), bottom - bottom * u * u, tip[2] - x * Math.sin(yaw)); s3.set(1, 1 + 1.6 * u, 1).multiplyScalar(bottom > 0.2 ? 1 : 0.001); drops.setMatrixAt(i, m4.compose(v3, q4, s3)); }
          drops.instanceMatrix.needsUpdate = true;
        }
        arcs.forEach(({ g, core, sp }, i) => {
          const w = p.weld?.[i]; g.visible = Boolean(w); if (!w) return;
          g.position.set(...w); const f = H(Math.floor(t * 15) * 3 + i * 17); core.scale.setScalar(f > 0.22 ? 0.7 + 0.9 * f : 0.01);
          for (let j = 0; j < 26; j++) { const life = 0.45 + 0.35 * H(j + 40), n = Math.floor(t / life + H(j * 3)), age = (t / life + H(j * 3) - n) * life, a = H(n * 7 + j) * 6.28, o = 1.2 + 2.4 * H(n + j * 11); v3.set(Math.cos(a) * o * age, (1.2 + 2.6 * H(n * 3 + j)) * age - 4.9 * age * age, Math.sin(a) * o * age); s3.setScalar(1.5 * (1 - age / life)); sp.setMatrixAt(j, m4.compose(v3, q4, s3)); }
          sp.instanceMatrix.needsUpdate = true;
        });
        const lv = p.level ?? 0;
        boats.forEach((s, i) => { const b = p.boats?.[i]; s.visible = Boolean(b); if (b) { s.position.set(b.p[0], b.p[1] + 0.05 * Math.sin(1.7 * t + i), b.p[2]); s.rotation.set(0.014 * Math.sin(1.3 * t + i), b.yaw, 0.022 * Math.sin(1.1 * t + i * 2)); } });
        far.forEach(({ s, x, z, v, yaw }, i) => { s.visible = !is99 && !fl; s.position.set(x + Math.sin(yaw) * v * t, 0.04 * Math.sin(1.5 * t + i), z + Math.cos(yaw) * v * t); s.rotation.set(0, yaw, 0.02 * Math.sin(1.1 * t + i)); });
        junk.forEach(({ g, x, z }, i) => { g.visible = is99 && lv > 1; if (g.visible) { g.position.set(x, lv + 0.04 * Math.sin(2 * t + i), -190 + ((z + t * (5.5 + (i % 3))) % 200)); g.rotation.set(0.06 * Math.sin(1.7 * t + i), 1.3 + i + 0.25 * Math.sin(0.8 * t + i), 0.05 * Math.sin(2.1 * t + i)); } });
      },
    };
  },
};
