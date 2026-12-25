// Cầu Nguyễn Hoàng (thông xe 26/3/2025, EP08): 380 m long, 43 m wide, 6 car lanes plus a scooter lane on each side, golden steel
// arches ("Hạc chầu Thiên Mụ"), and on both edges lamps shaped like royal parasols: 4.6 m at the ends, over 14 m in the
// middle, so their tops draw one arc. Toon scale: lengths are pressed to 240 m, heights are true metres.
// World axes: +x = north, +y up, +z = downstream (east). Thiên Mụ stands on the north bank, upstream (-z).
import * as THREE from "three";
import { cobbleHD, grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, beam, box, boxC, flat, lam, metal, quadUp, rng, rod } from "../kit";
import { cranes, grove, sampan, traffic, tree } from "../props";
import { clamp01, SetParams, V3 } from "../spec";
import { curve, lowHouse, noInk, pagodaTower, parasolGeo, PARASOL_TOP, poolGeo, poolMat, rib } from "./nguyenHoangParts";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const NH = {
  X: 120, // half length of the bridge
  W: 17.5, // half width
  DECK: 10, // road surface
  WALK: 10.25, // top of the sidewalks
  LANES: [2.15, 5.35, 8.55], // centres of the car lanes on one side of the middle
  BIKE: 13, // centre of the scooter lane
  ARCH_Z: 11, // planes of the two arches, between the cars and the scooters
  ARCH_X: 68,
  RISE: 22,
  WALK_Z: 15.3, // middle of the free part of the sidewalk
  LONG_Z: 16.7, // line of the parasol lamps
  STEP: 8,
  N: 29,
  LOW: 4.6,
  HIGH: 14.4,
  BANK: 5,
  BANK_X: 106,
  ROAD: 420, // the road goes on as far as this
  GATE: -98, // ribbon of the opening day
} as const;

/** x of the lamp i = 0..28 (0 at the south end) */
export const longX = (i: number) => (i - (NH.N - 1) / 2) * NH.STEP;
/** height of the lamp at x, foot to finial */
export const longH = (x: number) => NH.LOW + (NH.HIGH - NH.LOW) * (1 - (x / longX(NH.N - 1)) ** 2);
/** finial of lamp i on the side s */
export const longTop = (i: number, s: 1 | -1 = 1): V3 => [longX(i), NH.WALK + longH(longX(i)), s * NH.LONG_Z];
export const archY = (x: number) => NH.DECK + NH.RISE * (1 - (x / NH.ARCH_X) ** 2);
export const PAGODA: V3 = [150, NH.BANK + 13, -300];

export type NguyenHoangParams = {
  /** 0..1: the lamps light up from both ends to the middle */
  readonly lit?: number;
  /** seconds since the road was opened: cars wait in line behind a ribbon at x = NH.GATE, then roll in. Absent = steady traffic */
  readonly open?: number;
  /** false = no traffic at all */
  readonly cars?: boolean;
  /** false = nobody on the scooter lanes (when they would pass right in front of the lens) */
  readonly bikes?: boolean;
  /** x of six cars, one per lane, counted from -z to +z (the three first ones drive toward -x) */
  readonly six?: readonly number[];
  readonly cranes?: { readonly lead: V3; readonly heading: number };
};

const LOOP = 560, ROAD_V = 9.5, BIKE_V = 7;
/** way driven T seconds after the start: speeds up for one second, then steady */
export const rollOut = (v: number, T: number) => (T <= 0 ? 0 : T < 1 ? (v * T * T) / 2 : v * (T - 0.5));

export const NGUYEN_HOANG: SetDef = {
  id: "nguyenHoang",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(2025);
    const grass = lam("grassHD", () => ({ map: grassHD() })), pave = lam("nhPave", () => ({ map: stoneHD("nhPaveHD", ["#e3d8c4", "#d9cdb8", "#eadfcd", "#d2c5af"], "#b3a68f") }));
    const conc = lam("nhConc", () => ({ map: stoneHD("nhConcHD", ["#dcd7ce", "#d2ccc2", "#e6e2da", "#c8c2b7"], "#a09b91") })), quay = lam("cobble", () => ({ map: cobbleHD() }));
    const gold = metal("#f4bf33", "nhGold"), goldD = metal("#d99a24", "nhGoldD"), cream = flat("#efe6d2"), road = flat("#50555f"), roadB = flat("#626873"), line = flat("#f8f4e6"), hedge = flat("#5c9f49");

    // ---------------- river, banks, road on both sides ----------------
    G.add(ctx.water(quadUp(-NH.BANK_X - 1, NH.BANK_X + 1, -1600, 1600, 0)));
    const env = new Batch();
    for (const s of [-1, 1]) {
      const X = (a: number, b: number): [number, number] => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
      const [g0, g1] = X(NH.BANK_X, 1800), [q0, q1] = X(NH.BANK_X, NH.BANK_X + 1), [p0, p1] = X(NH.BANK_X + 1, NH.BANK_X + 9), [e0, e1] = X(NH.X, NH.ROAD);
      env.add(quadUp(g0, g1, -1600, 1600, NH.BANK, 6), grass).add(box(q0, -3, -1600, q1, NH.BANK + 0.55, 1600, 4), conc).add(quadUp(p0, p1, -1600, 1600, NH.BANK + 0.05, 3), quay);
      env.add(box(e0, NH.BANK - 1, -NH.W, e1, NH.DECK - 0.3, NH.W, 4), conc); // road embankment
      for (const k of [-1, 1]) env.add(box(e0, NH.DECK - 0.4, Math.min(k * 14.2, k * NH.W), e1, NH.WALK, Math.max(k * 14.2, k * NH.W), 3), pave);
      grove(env, [s * 126, NH.BANK, -330], [s * 128, NH.BANK, -34], 20, { wide: 5, s: 1.05, seed: 3 + s, kinds: ["round", "tall", "round", "phuong", "round", "areca"] });
      grove(env, [s * 128, NH.BANK, 34], [s * 126, NH.BANK, 330], 20, { wide: 5, s: 1.05, seed: 9 + s, kinds: ["round", "areca", "tall", "round", "round", "phuong"] });
      grove(env, [s * 168, NH.BANK, -300], [s * 172, NH.BANK, 300], 22, { wide: 22, s: 1.25, seed: 15 + s, kinds: ["round", "tall", "round", "bamboo"] });
      for (const k of [-1, 1]) grove(env, [s * 136, NH.DECK - 5, k * 25], [s * 400, NH.DECK - 5, k * 25], 15, { wide: 1.5, s: 1.15, seed: 21 + s + k, kinds: ["round", "tall"] });
      for (let i = 0; i < 26; i++) {
        const z = (r() - 0.5) * 620, x = s * (146 + r() * 190);
        if (Math.abs(z) > 40) lowHouse(env, x, NH.BANK, z, 9 + r() * 6, 7 + r() * 3, 3.6 + r() * 1.6, Math.round(r() * 3) * (Math.PI / 2) + 0.15 * r(), i);
      }
    }
    // the hill of Thiên Mụ, upstream on the north bank
    env.add(new THREE.SphereGeometry(1, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(58, 14, 74).translate(PAGODA[0] + 6, NH.BANK - 1, PAGODA[2]), flat("#69a552"));
    pagodaTower(env, ...PAGODA, 1.75);
    for (const [dx, dz, k] of [[-24, 26, 1], [26, 22, 1.2], [30, -18, 1], [-22, -26, 1.1], [14, 40, 1.2], [-6, 46, 0.9], [40, 2, 1.1]] as const) tree(env, PAGODA[0] + dx, NH.BANK + 8.5 - Math.hypot(dx, dz) * 0.09, PAGODA[2] + dz, { kind: "pine", s: 1.15 * k, seed: 4 });
    env.build(G);
    ctx.hills(G, { r: 960, color: "#689378", seed: 25 });

    // ---------------- deck ----------------
    const b = new Batch(), L = NH.ROAD, D = NH.DECK;
    b.add(box(-NH.X, D - 1.1, -NH.W + 0.3, NH.X, D - 0.06, NH.W - 0.3, 4), conc).add(box(-NH.X, D - 2.2, -13, NH.X, D - 1.1, 13, 4), conc); // slab and girder box
    b.add(box(-L, D - 0.08, -10.2, L, D, 10.2), road);
    for (const s of [-1, 1]) {
      const Z = (a: number, c: number): [number, number] => [Math.min(s * a, s * c), Math.max(s * a, s * c)];
      const [a0, a1] = Z(10.2, 11.8), [c0, c1] = Z(11.8, 14.2), [w0, w1] = Z(14.2, NH.W), [f0, f1] = Z(NH.W - 0.3, NH.W + 0.12);
      b.add(box(-L, D - 0.08, a0, L, D + 0.22, a1), cream).add(box(-L, D - 0.08, c0, L, D - 0.005, c1), roadB); // kerb of the arches, scooter lane
      b.add(box(-NH.X, D - 0.08, w0, NH.X, NH.WALK, w1, 3), pave).add(box(-NH.X, D - 1.3, f0, NH.X, NH.WALK + 0.12, f1), cream);
      b.add(box(-NH.X, D - 0.62, s * NH.W + s * 0.12 - 0.02, NH.X, D - 0.38, s * NH.W + s * 0.12 + 0.05), gold); // golden band along the edge
      for (let x = -NH.X; x <= NH.X; x += 4) b.add(boxC(x, NH.WALK + 0.55, s * (NH.W - 0.12), 0.14, 1.1, 0.14), gold);
      for (const [y, h] of [[1.12, 0.12], [0.78, 0.05], [0.44, 0.05]] as const) b.add(boxC(0, NH.WALK + y, s * (NH.W - 0.12), 2 * NH.X, h, 0.1), gold);
      for (let x = -L + 4; x < L; x += 9) for (const z of [3.75, 6.95]) b.add(boxC(x, D + 0.02, s * z, 4, 0.05, 0.17), line);
      for (const z of [0.72, 10.0]) b.add(boxC(0, D + 0.02, s * z, 2 * L, 0.05, 0.15), line);
    }
    // planted middle strip
    b.add(box(-L, D - 0.08, -0.5, L, D + 0.25, 0.5), cream);
    for (let x = -L + 8; x < L; x += 16) {
      b.add(boxC(x, D + 0.5, 0, 12.5, 0.55, 0.72), hedge);
      for (let k = 0; k < 5; k++) b.add(new THREE.SphereGeometry(0.3, 9, 7).translate(x - 5 + k * 2.5, D + 0.82, (k % 2 ? 0.12 : -0.12)), flat(["#e8506a", "#f2c23a", "#f0f0e6"][(k + Math.round(x)) % 3 < 0 ? 0 : (k + Math.abs(Math.round(x))) % 3]));
    }
    // V-shaped piers under the feet of the arches, plain piers near the banks
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) b.add(beam([s * NH.ARCH_X + k * 1.2, -2, 0], [s * NH.ARCH_X + k * 9.5, D - 1.6, 0], 1.9, 25), conc);
      b.add(boxC(s * NH.ARCH_X, -0.2, 0, 8.4, 2.2, 28, 3), conc).add(boxC(s * 95, 2.6, 0, 2.4, 11.2, 25, 3), conc);
    }

    // ---------------- golden arches ----------------
    const hang = new Batch(), cable = flat("#fff6df", 0.4);
    for (const s of [-1, 1]) {
      const z = s * NH.ARCH_Z;
      b.add(rib(curve(-NH.ARCH_X - 1.2, NH.ARCH_X + 1.2, 48, archY), z, 1.15, (u) => 1.45 + 1.1 * (2 * u - 1) ** 2), gold);
      for (const k of [-1, 1]) b.add(boxC(k * (NH.ARCH_X - 0.6), D + 0.75, z, 5.2, 1.5, 1.5), goldD);
      for (let x = -56; x <= 56; x += 8) hang.add(rod([x, D + 0.2, z], [x, archY(x) - 0.6, z], 0.075, 6), cable);
    }
    for (const x of [-34, -18, 0, 18, 34]) b.add(boxC(x, archY(x) - 0.1, 0, 1.0, 0.8, 2 * NH.ARCH_Z - 1.1), gold);
    b.build(G);
    noInk(hang, G);

    // ---------------- parasol lamps ----------------
    const PG = parasolGeo(), posts = new Batch(), stone = flat("#d8ccb6");
    // silk lets the daylight through: the shaded side stays gold (emissive), and the thin skins take no shadow of their own
    const domeM = lam("nhDome", () => ({ color: "#f9c832", emissive: "#4a2f00", side: THREE.DoubleSide })), skirtM = lam("nhSkirt", () => ({ color: "#f0a824", emissive: "#5a3200", side: THREE.DoubleSide })), underM = lam("nhUnder", () => ({ color: "#f6cf60", emissive: "#8a5a08", side: THREE.DoubleSide }));
    const trimM = flat("#c2571d"), nearM = flat("#e0862a"), LEVELS = 6;
    const ramped = (dark: string, hot: string, k: number) => Array.from({ length: LEVELS }, (_, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(dark).lerp(new THREE.Color(hot).multiplyScalar(k), (i + 1) / LEVELS), side: THREE.DoubleSide }));
    const domeL = ramped("#5a4a3a", "#ffb52e", 1.55), skirtL = ramped("#5a4a3a", "#ffd062", 2.5), underL = ramped("#5a4a3a", "#ffe9a8", 3), pools = [0.2, 0.36, 0.52, 0.68, 0.84, 1].map((k) => poolMat(k * 0.95)), halos = [0.05, 0.1, 0.15, 0.2, 0.26, 0.32].map((k) => poolMat(k, "#ffbe52"));
    type Lamp = { dome: THREE.Mesh; skirt: THREE.Mesh; under: THREE.Mesh; near: THREE.Mesh; pool: THREE.Mesh; halo: THREE.Mesh; x: number; from: number };
    const card = new THREE.PlaneGeometry(1, 1);
    const lamps: Lamp[] = [], half = (NH.N - 1) / 2, pg = poolGeo(1);
    for (const s of [1, -1] as const) for (let i = 0; i < NH.N; i++) {
      const x = longX(i), z = s * NH.LONG_Z, h = longH(x), R = 1.5 + 0.55 * ((h - NH.LOW) / (NH.HIGH - NH.LOW)), rim = NH.WALK + h - PARASOL_TOP * R, w = 0.085 + 0.06 * (h / NH.HIGH);
      posts.add(new THREE.CylinderGeometry(0.34, 0.42, 0.5, 8).translate(x, NH.WALK + 0.25, z), stone).add(new THREE.CylinderGeometry(0.2, 0.26, 0.3, 10).translate(x, NH.WALK + 0.62, z), goldD);
      posts.add(new THREE.CylinderGeometry(w * 0.8, w, h - 0.3 - PARASOL_TOP * R, 10).translate(x, NH.WALK + 0.4 + (h - 0.3 - PARASOL_TOP * R) / 2, z), gold);
      posts.add(new THREE.SphereGeometry(w * 1.7, 10, 8).translate(x, rim - 0.42 * R, z), goldD);
      const put = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, rim, z); o.scale.setScalar(R); o.castShadow = cast; o.receiveShadow = false; G.add(o); return o; };
      put(PG.trim, trimM, false);
      const pool = new THREE.Mesh(pg, pools[0]); pool.position.set(x, NH.WALK + 0.035, s * 15.7); pool.scale.set(3.8, 1, 1.5); pool.layers.set(NOINK); pool.visible = false; G.add(pool);
      const halo = new THREE.Mesh(card, halos[0]); halo.position.set(x, rim - 0.1 * R, z); halo.scale.setScalar(R * 3.7); halo.layers.set(NOINK); halo.visible = false; G.add(halo);
      lamps.push({ halo, dome: put(PG.dome, domeM), skirt: put(PG.skirt, skirtM, false), under: put(PG.under, underM, false), near: put(PG.near, nearM, false), pool, x, from: (1 - Math.abs(i - half) / half) * 0.8 });
    }
    posts.build(G);

    // ---------------- traffic ----------------
    const fleet: Array<{ g: THREE.Group; off: number; dir: number; v: number; z: number; n: number; gap: number }> = [];
    [...NH.LANES.map((z) => [z, "car"] as const), [NH.BIKE, "bike"] as const].forEach(([z, kind], k) => {
      for (const dir of [1, -1] as const) {
        const tf = traffic({ x0: 0, x1: LOOP, y: 0, lanes: [{ z: 0, dir: 1, kind }], gap: kind === "bike" ? 46 : 52, seed: 31 + k * 7 + dir });
        tf.update(0);
        ([...tf.group.children] as THREE.Group[]).forEach((g, n) => { fleet.push({ g, off: g.position.x, dir, v: kind === "bike" ? BIKE_V : ROAD_V + (k % 3) * 0.8, z: dir * z, n, gap: kind === "bike" ? 3.4 : 7.6 }); g.rotation.y = dir > 0 ? 0 : Math.PI; G.add(g); });
      }
    });
    const six = [-8.55, -5.35, -2.15, 2.15, 5.35, 8.55].map((z, i) => {
      const tf = traffic({ x0: 0, x1: 10, y: 0, lanes: [{ z: 0, dir: 1 }], gap: 10, seed: [3, 5, 8, 12, 17, 22][i] }), g = tf.group.children[0] as THREE.Group;
      g.rotation.y = z > 0 ? 0 : Math.PI; g.scale.setScalar(1.12); G.add(g);
      return { g, z };
    });

    // ribbon of the opening day: two halves on golden stands, cut in the middle
    const RB = new THREE.Group(), rb = new Batch(), silk = flat("#d3222a"); G.add(RB);
    for (const s of [-1, 1]) rb.add(new THREE.CylinderGeometry(0.42, 0.5, 0.16, 16).translate(NH.GATE, NH.DECK + 0.3, s * 11), goldD).add(rod([NH.GATE, NH.DECK + 0.2, s * 11], [NH.GATE, NH.DECK + 1.5, s * 11], 0.09, 10), gold).add(new THREE.SphereGeometry(0.17, 12, 9).translate(NH.GATE, NH.DECK + 1.6, s * 11), gold);
    rb.build(RB);
    const halves = [-1, 1].map((s) => { const g = new THREE.Group(), hb = new Batch(); hb.add(box(-0.035, -0.18, 0, 0.035, 0.18, -s * 10.9), silk).add(new THREE.SphereGeometry(0.42, 12, 9).scale(0.6, 1, 0.8).translate(0, 0, -s * 10.75), silk); hb.build(g); g.position.set(NH.GATE, NH.DECK + 1.36, s * 10.95); RB.add(g); return { g, s }; });

    // ---------------- boats and cranes ----------------
    const boats = [[-52, 58, 0.25, 1.1], [30, 96, -0.3, 0.9], [66, -70, 0.2, 1.2], [-20, -130, -0.15, 1]].map(([x, z, yaw, v]) => { const g = sampan({ L: 9 }); g.rotation.y = yaw; G.add(g); return { g, x, z, v }; });
    const flock = cranes(7, 1); G.add(flock.group);

    return {
      group: G,
      fogScale: 3.6,
      update: (t: number, p: SetParams, cam) => {
        const q = p as NguyenHoangParams, lit = clamp01(q.lit ?? 0);
        for (const l of lamps) {
          const k = clamp01((lit - l.from) / 0.2), i = Math.min(LEVELS, Math.ceil(k * LEVELS)) - 1, on = i >= 0;
          l.dome.material = on ? domeL[i] : domeM; l.skirt.material = on ? skirtL[i] : skirtM; l.under.material = on ? underL[i] : underM;
          l.pool.visible = l.halo.visible = on; const far = Math.hypot(cam.position.x - l.x, cam.position.y - l.dome.position.y, cam.position.z - l.dome.position.z);
          // the far lamps overlap on the picture: their glow is thinner, otherwise the row turns into one orange cloud
          if (on) { l.pool.material = pools[i]; l.halo.material = halos[Math.max(0, Math.min(i, Math.round((i * 34) / Math.max(34, far) - (far > 70 ? 1 : 0))))]; l.halo.visible = far < 120; l.halo.quaternion.copy(cam.quaternion); }
          l.near.visible = far < 34;
        }
        const T = q.open ?? t + 60, cars = q.cars !== false;
        for (const c of fleet) {
          c.g.visible = cars && (q.bikes !== false || Math.abs(c.z) < 12);
          // on the opening day everybody waits in line behind the ribbon; each driver starts a moment after the one ahead
          const x = q.open === undefined ? ((((c.v * T - c.off) % LOOP) + LOOP) % LOOP) - LOOP / 2 : NH.GATE - 4.2 - c.n * c.gap - Math.abs(c.z) * 0.12 + rollOut(c.v, T - 0.12 - c.n * 0.3 - (Math.abs(c.z) % 3) * 0.06);
          c.g.position.set(c.dir * x, NH.DECK, c.z);
        }
        RB.visible = q.open !== undefined && q.open < 2.2;
        for (const h of halves) { const u = clamp01((q.open ?? 0) / 0.42); h.g.rotation.x = -h.s * 1.42 * u * u * (1 - 0.12 * Math.sin(u * 9) * (1 - u)); }
        six.forEach((c, i) => { const x = q.six?.[i]; c.g.visible = x !== undefined; if (x !== undefined) c.g.position.set(x, NH.DECK, c.z); });
        for (const o of boats) o.g.position.set(o.x, 0.05 * Math.sin(1.7 * t + o.x), o.z + o.v * t);
        flock.group.visible = Boolean(q.cranes);
        if (q.cranes) flock.update(t, q.cranes.lead, q.cranes.heading);
      },
    };
  },
};
