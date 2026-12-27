// Cầu Cửa Thuận over the Thuận An sea mouth (thông xe kỹ thuật 30/4/2026, EP08): 2.36 km long, 4 lanes, RED A-shaped towers with
// low stay cables (extradosed), ships of 5 000 tons pass under the main span. Toon scale: 1 240 m of deck, heights are readable
// metres. World axes: +x = north (Hải Dương), +z = east = the open sea, -z = the Tam Giang lagoon.
import * as THREE from "three";
import { ctex, grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, beam, box, boxC, flat, lam, metal, quadUp, rng, rod } from "../kit";
import { cargoShip, grove, hull, sampan, traffic } from "../props";
import { clamp01, SetParams, smoother, V3 } from "../spec";
import { rollOut } from "./nguyenHoang";
import { curve, lowHouse, noInk, rib } from "./nguyenHoangParts";
import type { SetCtx, SetDef, SetInstance } from "./types";

const HALF = 620;
/** road surface of the bridge at x: a long hump, highest over the main span */
export const ctDeck = (x: number) => 7 + 25 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(x) / 480)));
export const CT = {
  HALF,
  W: 10, // half width
  LANES: [2.2, 5.8],
  WALK_Z: 8.3, // hard shoulder where people stand
  TX: 76, // towers at x = ±TX
  TOP: 25, // tower over the road
  SHORE: 330, // the land begins here on both sides
  COAST: 150, // beach line of the open sea
  SAND: 2.4, // height of the dry sand
  GATE: -176, // where the first cars wait on the opening day
} as const;
/** z of a tower leg h metres above the road (h from -3 to TOP) */
const legZ = (h: number) => 11.7 - 10.6 * ((h + 3) / (CT.TOP + 3));

/** stage on the south beach where the name is voted for. It looks toward -x, so that the bridge stands behind it: local x = to the
 *  right on the picture, local z = toward the viewer (stageAt gives the world point, y over the sand). */
export const VOTE = { X: -362, Z: 47, PILES: [-2.1, 2.1] as const, K: 0.165, N: [28, 22] as const } as const;
export const stageAt = (x: number, y: number, z: number): V3 => [VOTE.X - z, CT.SAND + y, VOTE.Z + x];
/** name board over the road, seen by a driver who comes from the south */
export const SIGN = { X: -150, H: 9.2, W: 15.4, T: 3.7 } as const;
export const signFace = (): V3[] => {
  const x = SIGN.X - 0.36, y = ctDeck(SIGN.X) + SIGN.H, w = SIGN.W / 2 - 0.3, h = SIGN.T / 2 - 0.3;
  return [[x, y + h, -w], [x, y + h, w], [x, y - h, w], [x, y - h, -w]];
};
/** front face of the name plate at the foot of a pile (0 = Cửa Thuận, 1 = Thai Dương) */
export const plateFace = (i: 0 | 1): V3[] => {
  const x = VOTE.PILES[i], z = 1.62;
  return [stageAt(x - 1.46, 1.12, z), stageAt(x + 1.46, 1.12, z), stageAt(x + 1.46, 0.2, z), stageAt(x - 1.46, 0.2, z)];
};
export const pileTop = (i: 0 | 1, k = 1): V3 => stageAt(VOTE.PILES[i], 0.3 + VOTE.N[i] * VOTE.K * k, 0);
/** top of the south tower: a flat red cap, 2.9 m along the road and 4.6 m across it */
export const towerTop = (s: 1 | -1 = -1): V3 => [s * CT.TX, ctDeck(CT.TX) + CT.TOP + 1.3, 0];

export type ThuanAnParams = {
  /** false: the time of the ferry, nothing over the water */
  readonly bridge?: boolean;
  /** seconds since the road was opened (absent = steady traffic) */
  readonly open?: number;
  readonly cars?: boolean;
  /** false = nobody on the scooter lanes */
  readonly bikes?: boolean;
  /** z of the ship on its way through the main span; heading: 1 = out to sea */
  readonly ship?: { readonly x?: number; readonly z: number; readonly out?: boolean };
  readonly ferry?: { readonly x: number; readonly z: number; readonly yaw: number };
  /** the vote on the beach: share 0..1 of the ballots on the piles, and the time the papers start to fly */
  readonly vote?: { readonly k: number; readonly from: number; readonly until: number };
  /** name board: 0 = under its cloth, 1 = the cloth is down */
  readonly sign?: number;
};

const LOOP = 1100;

export const THUAN_AN: SetDef = {
  id: "thuanAn",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(2026);
    const conc = lam("ctConc", () => ({ map: stoneHD("ctConcHD", ["#e2ded5", "#d8d3c9", "#ebe7de", "#cdc8bd"], "#a8a298") }));
    const red = metal("#d8362a", "ctRed"), road = flat("#4e545e"), line = flat("#f8f4e6"), rail = flat("#e9edf0"), sand = flat("#f0dca4"), wet = flat("#d9bd80"), grass = lam("grassHD", () => ({ map: grassHD() }));

    // ---------------- sea, lagoon, two sand spits ----------------
    G.add(ctx.water(quadUp(-1700, 1700, -1700, 1700, 0)));
    const deep = ctex("ctDeep", 8, 256, (g) => { const k = g.createLinearGradient(0, 0, 0, 256); k.addColorStop(0, "rgba(255,255,255,1)"); k.addColorStop(0.86, "rgba(255,255,255,0.92)"); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, 8, 256); });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3400, 1650).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.45, 845), new THREE.MeshBasicMaterial({ map: deep, color: "#1f63b4", transparent: true, opacity: 0.42, depthWrite: false }));
    sea.layers.set(NOINK); G.add(sea);
    /** outline of one spit, pushed outward by `o` metres */
    const coast = (s: number, o: number) => {
      const sh = new THREE.Shape(), P: Array<[number, number]> = [[1700, -760], [CT.SHORE - o, -760]];
      for (let z = -740; z <= CT.COAST - 64; z += 20) P.push([CT.SHORE - o + 9 * Math.sin(z / 61) * Math.min(1, (CT.COAST - 64 - z) / 60), z]);
      for (let k = 0; k <= 8; k++) { const a = Math.PI - (k / 8) * (Math.PI / 2); P.push([CT.SHORE + 60 + Math.cos(a) * (60 + o), CT.COAST - 60 + Math.sin(a) * (60 + o)]); }
      for (let x = CT.SHORE + 80; x <= 1700; x += 40) P.push([x, CT.COAST + o + 7 * Math.sin(x / 85)]);
      P.forEach(([x, z], i) => (i ? sh.lineTo(s * x, -z) : sh.moveTo(s * x, -z)));
      sh.closePath();
      return sh;
    };
    const slab = (s: number, o: number, y0: number, y1: number) => new THREE.ExtrudeGeometry(coast(s, o), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    const env = new Batch(), foam: THREE.Mesh[] = [];
    for (const s of [-1, 1]) {
      env.add(slab(s, 5, -2, 0.55), wet).add(slab(s, 0, 0, CT.SAND), sand).add(slab(s, -26, 1, CT.SAND + 0.08), grass);
      for (const [o, a] of [[9.5, 0.85], [16, 0.4]] as const) {
        const m = new THREE.Mesh(new THREE.ShapeGeometry(coast(s, o)).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: a, depthWrite: false }));
        m.layers.set(NOINK); G.add(m); foam.push(m);
      }
      grove(env, [s * 382, CT.SAND, -520], [s * 380, CT.SAND, -40], 24, { wide: 14, s: 1.05, seed: 5 + s, kinds: ["pine", "areca", "round", "pine", "bush"] });
      grove(env, [s * 420, CT.SAND, 60], [s * 1100, CT.SAND, 92], 26, { wide: 20, s: 1.1, seed: 11 + s, kinds: ["pine", "pine", "areca", "bush"] });
      grove(env, [s * 440, CT.SAND, -260], [s * 1000, CT.SAND, -300], 24, { wide: 90, s: 1.2, seed: 17 + s, kinds: ["round", "pine", "areca", "round"] });
      for (let i = 0; i < 22; i++) lowHouse(env, s * (420 + r() * 420), CT.SAND, -60 - r() * 380, 9 + r() * 6, 7 + r() * 3, 3.6 + r() * 1.6, Math.round(r() * 3) * (Math.PI / 2) + 0.2 * r(), i);
      for (let i = 0; i < 30; i++) { const R = 2.2 + r() * 1.8; env.add(new THREE.DodecahedronGeometry(R, 0).rotateY(r() * 6).translate(s * (CT.SHORE - 6 - i * 1.6 + r() * 4), 0.4 + r() * 0.8, 112 + i * 7.5), flat(i % 2 ? "#8f8b86" : "#a39e97")); } // breakwater
    }
    // life on the tip of the south beach: boats pulled up, round basket boats, a net on its poles, creeping green with pink flowers
    const bw = flat("#8a5a38"), basket = flat("#b98d52"), rim = flat("#7a5b3e"), SY = CT.SAND;
    for (const [x, z, yaw, L, c] of [[-335.6, 43.2, 1.05, 7.2, "#2f7fae"], [-336.8, 57.5, 2.5, 6.4, "#c8482f"]] as const) {
      const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, SY - 0.1, z).multiply(new THREE.Matrix4().makeRotationZ(0.16));
      env.add(hull(L, L * 0.27, 1.05, 0.7, 0.5), flat(c), m).add(boxC(0, 0.72, 0, L * 0.19, 0.08, L * 0.52), flat("#d8b27a"), m).add(boxC(0, 0.72, L * 0.31, L * 0.15, 0.08, L * 0.1), flat("#d8b27a"), m).add(boxC(0, 0.72, -L * 0.31, L * 0.15, 0.08, L * 0.1), flat("#d8b27a"), m).add(boxC(0, 0.98, L * 0.16, L * 0.24, 0.1, 0.3), bw, m).add(boxC(0, 0.98, -L * 0.16, L * 0.24, 0.1, 0.3), bw, m);
    }
    for (const [x, z, tilt] of [[-341.4, 50.9, 0.12], [-339.4, 53.4, 0], [-342.6, 37.4, 0.05]] as const) {
      const m = new THREE.Matrix4().makeRotationX(tilt).setPosition(x, SY + 0.78, z);
      env.add(new THREE.SphereGeometry(1.15, 18, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.68, 1), basket, m).add(new THREE.CircleGeometry(1.02, 18).rotateX(-Math.PI / 2).translate(0, -0.12, 0), flat("#7d5d38"), m).add(new THREE.TorusGeometry(1.12, 0.075, 7, 22).rotateX(Math.PI / 2), rim, m);
    }
    for (let i = 0; i < 4; i++) env.add(rod([-332.6, SY - 0.2, 48.4 + i * 1.6], [-332.6, SY + 2.5, 48.4 + i * 1.6], 0.07, 6), rim);
    for (let i = 0; i < 26; i++) env.add(rod([-332.6, SY + 2.36 - 0.24 * Math.sin((Math.PI * (i % 9)) / 9), 48.4 + i * 0.185], [-332.6, SY + 0.5, 48.4 + i * 0.185], 0.018, 4), flat("#5fa08f"));
    for (const [x, z, k] of [[-349.5, 41.2, 1], [-346.8, 55.4, 1.2], [-351.5, 57.2, 0.9], [-342.8, 51.5, 0.7], [-353, 38, 1.2], [-371, 42, 1.1], [-372.4, 52.6, 1.3], [-368, 56.5, 1]] as const) {
      for (let j = 0; j < 7; j++) { const a = j * 2.4 + x, d = 0.25 + (j % 3) * 0.42; env.add(new THREE.SphereGeometry(0.42 * k, 9, 6).scale(1, 0.34, 0.8).translate(x + Math.cos(a) * d * k, SY + 0.06, z + Math.sin(a) * d * k), flat(["#5a9c4a", "#74b35c", "#48853f"][j % 3])); }
      for (let j = 0; j < 3; j++) env.add(new THREE.SphereGeometry(0.11 * k, 8, 6).translate(x + Math.cos(j * 2.1) * 0.5 * k, SY + 0.24 * k, z + Math.sin(j * 2.1) * 0.5 * k), flat("#e58ac0"));
    }
    // fish traps of the lagoon: lines of stakes
    for (const [fx, fz, a] of [[-170, -190, 0.5], [120, -260, 2.4], [-60, -340, 1.3], [210, -160, 2.9]] as const) for (const w of [-0.42, 0.42]) for (let k = 0; k < 12; k++)
      env.add(rod([fx + Math.cos(a + w) * k * 5, -1, fz + Math.sin(a + w) * k * 5], [fx + Math.cos(a + w) * k * 5, 2.2, fz + Math.sin(a + w) * k * 5], 0.16, 5), flat("#7a5b3e"));
    env.build(G);
    ctx.hills(G, { r: 1250, color: "#5f8f86", seed: 12, skip: [0.12, 3.02] });

    // ---------------- the bridge ----------------
    const B = new THREE.Group(), b = new Batch(), W = CT.W; G.add(B);
    const strip = (z: number, w: number, dy: number, d: number, n = 124) => rib(curve(-HALF, HALF, n, (x) => ctDeck(x) + dy), z, w, d);
    b.add(strip(0, 2 * W, -0.55, 1.1), road).add(strip(0, 2 * W - 5, -1.9, 1.7), conc);
    for (const s of [-1, 1]) {
      b.add(strip(s * (W + 0.12), 0.5, 0.1, 1.9), rail).add(strip(s * W, 0.14, 1.42, 0.14), rail);
      for (let x = -HALF + 3; x < HALF; x += 6) b.add(boxC(x, ctDeck(x) + 1.2, s * W, 0.12, 0.4, 0.12), rail);
      b.add(strip(s * 7.62, 0.16, 0.012, 0.03), line).add(strip(s * 0.62, 0.14, 0.012, 0.03), line);
      for (let x = -HALF + 6; x < HALF; x += 11) b.add(beam([x - 2.4, ctDeck(x - 2.4) + 0.012, s * 4], [x + 2.4, ctDeck(x + 2.4) + 0.012, s * 4], 0.03, 0.17), line);
    }
    b.add(strip(0, 0.46, 0.38, 0.8), rail);
    for (let x = 118; x < HALF; x += 38) for (const s of [-1, 1]) { const y = ctDeck(x) - 2.7; b.add(boxC(s * x, y - 0.7, 0, 2.6, 1.5, 15), conc); for (const k of [-1, 1]) b.add(rod([s * x, -3, k * 4.4], [s * x, y - 1.4, k * 4.4], 1.15, 14), conc); if (x < CT.SHORE) b.add(boxC(s * x, 0.1, 0, 5, 1.7, 13.5, 3), conc); }
    const cab = new Batch(), cable = flat("#fff4e0", 0.5);
    for (const tx of [-CT.TX, CT.TX]) {
      const y = ctDeck(tx), leg = (h: number, s: number): V3 => [tx, y + h, s * legZ(h)];
      b.add(boxC(tx, 0.2, 0, 13, 3.4, 33, 3), conc).add(boxC(tx, y - 3.7, 0, 3.4, 2.4, 25), conc);
      for (const s of [-1, 1]) {
        b.add(beam([tx, 1.5, s * 12.6], [tx, y - 2.6, s * 11.75], 3.5, 3.1), conc).add(beam(leg(-3, s), leg(CT.TOP, s), 2.7, 2.2), red);
        for (let k = 0; k < 7; k++) for (const d of [-1, 1]) { const h = 11.6 + k * 1.55, X = tx + d * (13 + k * 7.9); cab.add(rod([tx + d * 0.9, y + h, s * (legZ(h) - 0.2)], [X, ctDeck(X) + 0.9, s * (W - 0.2)], 0.085, 6), cable); }
      }
      b.add(boxC(tx, y + 10.4, 0, 2.2, 1.9, 2 * legZ(10.4) + 0.6), red).add(boxC(tx, y + CT.TOP - 0.2, 0, 2.9, 3.0, 4.6), red);
      { // on the cap: a rail along the far edge, the warning lamp, and the ladder that comes up the south face
        const top = y + CT.TOP + 1.3, X = tx - 1.45;
        for (const z of [-2.1, -0.7, 0.7, 2.1]) b.add(rod([tx + 1.3, top, z], [tx + 1.3, top + 1.05, z], 0.05, 6), rail);
        for (const h of [0.55, 1.05]) b.add(rod([tx + 1.3, top + h, -2.1], [tx + 1.3, top + h, 2.1], 0.045, 6), rail);
        b.add(new THREE.CylinderGeometry(0.17, 0.2, 0.5, 12).translate(tx + 0.7, top + 0.25, -1.7), rail).add(new THREE.SphereGeometry(0.2, 12, 9).translate(tx + 0.7, top + 0.6, -1.7), flat("#ff8a3c", 0.7));
        for (const z of [-1.55, -0.95]) b.add(rod([X - 0.16, top + 0.5, z], [X - 0.16, top - 3, z], 0.05, 6), rail);
        for (let k = 0; k < 9; k++) b.add(rod([X - 0.16, top + 0.28 - k * 0.4, -1.55], [X - 0.16, top + 0.28 - k * 0.4, -0.95], 0.04, 6), rail);
      }
    }
    b.build(B); noInk(cab, B);

    // ---------------- traffic (cars follow the hump of the deck) ----------------
    const fleet: Array<{ g: THREE.Group; off: number; dir: number; v: number; z: number; n: number; gap: number }> = [];
    CT.LANES.forEach((z, k) => { for (const dir of [1, -1] as const) {
      const tf = traffic({ x0: 0, x1: LOOP, y: 0, lanes: [{ z: 0, dir: 1, kind: k ? "bike" : "car" }], gap: k ? 86 : 62, seed: 41 + k * 5 + dir }); tf.update(0);
      ([...tf.group.children] as THREE.Group[]).forEach((g, n) => { g.rotation.order = "ZYX"; fleet.push({ g, off: g.position.x, dir, v: k ? 10 : 14, z: dir * z, n, gap: k ? 6.5 : 9 }); B.add(g); });
    } });

    // ---------------- name board ----------------
    const S = new THREE.Group(), sb = new Batch(), sy = ctDeck(SIGN.X) + SIGN.H, post = metal("#8d98a3", "ctPost"); B.add(S);
    for (const s of [-1, 1]) sb.add(rod([SIGN.X, sy - SIGN.H - 0.4, s * (W - 0.55)], [SIGN.X, sy + SIGN.T / 2 + 0.4, s * (W - 0.55)], 0.26, 10), post);
    for (const d of [-1, 1]) sb.add(rod([SIGN.X + 0.2, sy + d * 1.35, -W + 0.6], [SIGN.X + 0.2, sy + d * 1.35, W - 0.6], 0.16, 8), post);
    sb.add(boxC(SIGN.X, sy, 0, 0.5, SIGN.T, SIGN.W), flat("#f7f3ea")).add(boxC(SIGN.X - 0.24, sy, 0, 0.16, SIGN.T - 0.4, SIGN.W - 0.4), flat("#174a9c"));
    sb.build(S);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(SIGN.W + 0.7, SIGN.T + 0.9, 72, 10).rotateY(-Math.PI / 2), lam("ctCloth", () => ({ color: "#ffffff", vertexColors: true, side: THREE.DoubleSide }))), rest = (cloth.geometry.attributes.position.array as Float32Array).slice(); S.add(cloth); cloth.receiveShadow = false;
    { // red silk: darker in the valleys of the folds, a gold hem along the foot
      const n = rest.length / 3, col = new Float32Array(n * 3), c = new THREE.Color(), foot = -(SIGN.T + 0.9) / 2;
      for (let i = 0; i < n; i++) { const y = rest[i * 3 + 1], z = rest[i * 3 + 2], v = 0.5 + 0.5 * Math.sin(z * 2.9 + 0.5 * Math.sin(z)); c.set(y < foot + 0.5 ? "#f2b632" : "#d8362a").multiplyScalar(0.66 + 0.34 * v); col.set([c.r, c.g, c.b], i * 3); }
      cloth.geometry.setAttribute("color", new THREE.BufferAttribute(col, 3));
    }

    // ---------------- the vote on the beach: two piles of ballots (local frame, see stageAt) ----------------
    const V = new THREE.Group(), vb = new Batch(), sheets: THREE.Mesh[][] = [[], []], wood = flat("#a9744a"); V.position.set(VOTE.X, CT.SAND, VOTE.Z); V.rotation.y = -Math.PI / 2; G.add(V);
    const paper = [flat("#fff8e8"), flat("#f3e6c8")], bands = [flat("#d8362a"), flat("#2f7fae")];
    vb.add(boxC(0, 0.06, 0.4, 8.2, 0.12, 5.2), flat("#c99a62"));
    ([0, 1] as const).forEach((i) => {
      const x = VOTE.PILES[i];
      vb.add(boxC(x, 0.2, 0, 2.7, 0.24, 2.3), wood).add(boxC(x, 0.66, 1.5, 3.06, 1.06, 0.16), flat("#fff6e6")).add(boxC(x, 1.24, 1.5, 3.14, 0.12, 0.24), bands[i]);
      const one = new THREE.BoxGeometry(2.3, VOTE.K * 0.94, 1.7), band = new THREE.BoxGeometry(0.5, VOTE.K * 0.96, 1.73);
      for (let n = 0; n < VOTE.N[i]; n++) {
        const m = new THREE.Mesh(one, paper[n % 2]); m.castShadow = m.receiveShadow = true;
        m.position.set(x + Math.sin(n * 2.4) * 0.05, 0.32 + (n + 0.5) * VOTE.K, Math.cos(n * 1.7) * 0.05); m.rotation.y = Math.sin(n * 5.1) * 0.035;
        m.add(new THREE.Mesh(band, bands[i])); V.add(m); sheets[i].push(m);
      }
    });
    vb.build(V);
    const leaf = new THREE.PlaneGeometry(0.42, 0.56), leafM = lam("ctLeaf", () => ({ color: "#fffaf0", side: THREE.DoubleSide }));
    const flying = Array.from({ length: 44 }, (_, i) => { const m = new THREE.Mesh(leaf, leafM); V.add(m); return { m, i, to: i % 9 < 5 ? 0 : 1 }; });

    // ---------------- boats ----------------
    const ship = cargoShip(88), ferry = sampan({ L: 11 }), poop = new Batch(); G.add(ship, ferry);
    poop.add(boxC(0, 0.8, -4.15, 1.0, 0.1, 0.9), flat("#a97548")).build(ferry); // raised board at the stern: the ferryman looks over the mat roof
    // fishing boats; the last three only show from the air, each with the white V of its wake
    const wakeM = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
    const far = [[-120, 62, 0.4, 1.3], [96, -74, -0.7, 1.1], [180, 118, 0.2, 1.6], [-206, -128, 1.2, 0.9], [-152, 62, 0.5, 5], [-86, 78, 2.6, 5.5], [-126, 26, -0.4, 4.5]].map(([x, z, yaw, v], i) => {
      const g = new THREE.Group(), fb = new Batch(); // fishing boats: painted hull, cabin, mast
      fb.add(hull(11, 3.2, 1.3, 0.7, 0.5), flat(["#2f7fae", "#c8482f", "#3b8f6a", "#2f7fae", "#c8482f", "#2f7fae", "#3b8f6a"][i]), new THREE.Matrix4().makeTranslation(0, -0.5, 0)).add(boxC(0, 0.7, 0, 2.4, 0.12, 5.8), flat("#c99a62")).add(boxC(0, 0.7, 3.6, 1.7, 0.12, 1.4), flat("#c99a62")).add(boxC(0, 0.7, -3.6, 1.7, 0.12, 1.4), flat("#c99a62"));
      fb.add(box(-0.9, 0.7, -3.4, 0.9, 2.5, -1.2), flat("#f2ead6")).add(box(-1.1, 2.5, -3.7, 1.1, 2.66, -0.9), flat("#c8482f")).add(rod([0, 0.7, 1.4], [0, 4.4, 1.4], 0.07, 6), flat("#7a5b3e"));
      fb.build(g); g.rotation.y = yaw; g.scale.setScalar(i > 3 ? 1.7 : 1); G.add(g);
      if (i > 3) for (const s of [-1, 1]) {
        const sh = new THREE.Shape().moveTo(0, 0).lineTo(s * 0.5, 0.4).lineTo(s * 6.4, -21).lineTo(s * 4.6, -21).closePath(), w = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateX(Math.PI / 2).translate(0, 0.06, 5), wakeM);
        w.layers.set(NOINK); g.add(w);
      }
      return { g, x, z, yaw, v, air: i > 3 };
    });

    return {
      group: G,
      fogScale: 9,
      update: (t: number, p: SetParams, cam) => {
        const q = p as ThuanAnParams, T = q.open ?? t + 90;
        B.visible = q.bridge !== false;
        foam.forEach((m, i) => { m.position.y = 0.1 + (i % 2 ? 0 : 0.05); (m.material as THREE.MeshBasicMaterial).opacity = (i % 2 ? 0.34 : 0.8) * (0.82 + 0.18 * Math.sin(1.6 * t + i)); });
        for (const c of fleet) {
          // opening day: a line of cars waits at x = GATE, each driver starts a moment after the one ahead
          const d = q.open === undefined ? ((((c.v * T - c.off) % LOOP) + LOOP) % LOOP) - LOOP / 2 : CT.GATE - c.n * c.gap - Math.abs(c.z) * 0.3 + rollOut(c.v, T - c.n * 0.28 - (c.z > 4 ? 0.1 : 0)), x = c.dir * d, dy = ctDeck(x + 0.5) - ctDeck(x - 0.5);
          c.g.visible = q.cars !== false && (q.bikes !== false || Math.abs(c.z) < 4) && Math.abs(d) < LOOP / 2;
          c.g.position.set(x, ctDeck(x) + 0.02, c.z); c.g.rotation.set(0, c.dir > 0 ? 0 : Math.PI, Math.atan(dy));
        }
        ship.visible = q.ship !== undefined;
        if (q.ship) { ship.position.set(q.ship.x ?? 0, 0.12 * Math.sin(0.9 * t), q.ship.z); ship.rotation.y = q.ship.out === false ? Math.PI : 0; }
        ferry.visible = q.ferry !== undefined;
        if (q.ferry) { ferry.position.set(q.ferry.x, 0, q.ferry.z); ferry.rotation.y = q.ferry.yaw; }
        for (const o of far) { o.g.visible = !o.air || cam.position.y > 55; const d = o.v * (o.air ? t - 29.8 : t); o.g.position.set(o.x + Math.sin(o.yaw) * d, 0.08 * Math.sin(1.5 * t + o.x), o.z + Math.cos(o.yaw) * d); o.g.rotation.z = 0.03 * Math.sin(1.3 * t + o.z); }
        // name board and its cloth
        S.visible = q.sign !== undefined;
        if (q.sign !== undefined) {
          const k = smoother(q.sign), pos = cloth.geometry.attributes.position as THREE.BufferAttribute, x0 = SIGN.X - 0.62;
          cloth.visible = q.sign < 0.995;
          for (let i = 0; i < pos.count; i++) { // the cloth gathers toward one side, then slides down
            const y = rest[i * 3 + 1], z = rest[i * 3 + 2], u = (z + SIGN.W / 2) / SIGN.W;
            const low = (SIGN.T / 2 + 0.45 - y) / (SIGN.T + 0.9); // 0 at the upper seam, 1 at the hem
            pos.setXYZ(i, x0 - 0.1 - 0.13 * Math.sin(z * 2.9 + 0.5 * Math.sin(z)) * (0.4 + low) - 0.22 * low * Math.sin(z * 0.8 - t * 3.4) * (0.6 + k), sy + y - 0.14 * Math.abs(Math.sin(z * 1.45)) * low - k * (10.5 + 2.5 * u) * k, z * (1 - 0.18 * k));
          }
          pos.needsUpdate = true; cloth.geometry.computeVertexNormals();
        }
        // vote
        V.visible = q.vote !== undefined;
        if (q.vote) {
          const { k, from, until } = q.vote;
          sheets.forEach((l, i) => l.forEach((m, n) => { m.visible = n < Math.round(VOTE.N[i] * k); }));
          const span = Math.max(0.1, until - from - 0.7);
          for (const f of flying) {
            const at = from + (f.i / flying.length) * span, u = clamp01((t - at) / 0.75), a = f.i * 2.39996;
            f.m.visible = u > 0 && u < 1;
            if (!f.m.visible) continue;
            const side = f.i % 2 ? 1 : -1, S0: V3 = [side * (2.6 + 0.9 * Math.cos(a)), 1.5, 5.6 + 1.2 * Math.sin(a)], E: V3 = [VOTE.PILES[f.to], 0.4 + VOTE.N[f.to] * VOTE.K * k, 0];
            f.m.position.set(S0[0] + (E[0] - S0[0]) * u, S0[1] + (E[1] - S0[1]) * u + 5.6 * u * (1 - u), S0[2] + (E[2] - S0[2]) * u);
            f.m.rotation.set(-1.2 + 2.2 * u, a + 3 * u, 0.6 * Math.sin(9 * u + f.i));
          }
        }
      },
    };
  },
};
