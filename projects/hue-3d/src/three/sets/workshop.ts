// The coin mint of 1776 on the north bank of the Hương (ILLUSTRATION: no drawing of the real place survives; sources only give
// the bank, the year, melted bronze cannon and the coin's legend). Same world axes as truongTien.ts: +x = north, +z = east,
// river between x = ±128, bank at y = 5, so a cut from here to the bridge set lands on the same spot of the river.
// Nothing later than 1776 may appear: no bridge, no Kinh Thành wall, no flag tower, no paved road, no lamp posts.
// Everything is posed from the shot params at body time t.
import * as THREE from "three";
import { ctex, grassHD, planksHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, at, beam, box, boxC, flat, glow, lam, metal, metalOwn, quadUp, rng, rod } from "../kit";
import { clamp01, lerp, ramp, SetParams, smoother, V3 } from "../spec";
import { HAN, HAN_BOX, HanId } from "../../sheet/han";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const MINT = {
  Y: 5,
  FURNACE: [151, 5, -9] as V3,
  CANNON: [150.5, 5, 5.5] as V3, // the barrel on the chopping blocks
  PILE: [157, 5, 13] as V3,
  MOULD: [142, 5, -10] as V3,
  STRINGS: [141, 5, 7] as V3, // mats with strings of coins
  COIN: [146, 11.5, 0] as V3, // the big coin of the close-up
  LANDING: [124, 3, 0] as V3, // ferry landing: where the bridge will start
} as const;

export type MintParams = {
  /** 0..1 furnace fire and smoke */
  readonly fire?: number;
  /** 0..1 the barrel breaks in two */
  readonly crack?: number;
  /** 0..1 bronze runs from the ladle into the mould tree */
  readonly pour?: number;
  /** 0..1 the fresh coins cool from yellow to bronze */
  readonly cool?: number;
  /** 0..1 strings of coins lying on the mats */
  readonly coins?: number;
  /** 0..1 the yard is taken down (1 = only the landing is left) */
  readonly gone?: number;
  /** 0..1 the ferry crosses from midstream to the landing */
  readonly ferry?: number;
  /** the big coin: rise 0..1, turn in radians, lit characters */
  readonly coin?: { readonly k: number; readonly turn: number; readonly lit?: Readonly<Partial<Record<HanId, number>>> };
};

const EARTH = "#b28a5c", EARTH_D = "#8f6a44", BAMBOO = "#b39455", WOOD = "#6f4a30", CLAY = "#a4603e", BRONZE = "#b07d3a", BRONZE_D = "#7c6a3c";

const thatch = () => ctex("thatchHue", 512, 512, (g, r) => {
  g.fillStyle = "#b9924f"; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    const y0 = row * 64;
    g.fillStyle = "rgba(70,44,22,0.35)"; g.fillRect(0, y0, 512, 9);
    for (let i = 0; i < 210; i++) {
      const x = r() * 512, l = 46 + r() * 26;
      g.strokeStyle = ["#d3ad66", "#a47c3f", "#c49a55", "#8d6833", "#e0bd78"][Math.floor(r() * 5)]; g.lineWidth = 1.5 + r() * 2.5;
      g.beginPath(); g.moveTo(x, y0 + r() * 10); g.lineTo(x + (r() - 0.5) * 9, y0 + l); g.stroke();
    }
  }
});
const haze = () => ctex("fireHaze", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.42)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});

/** open shed: bamboo posts, two thatched slopes, ridge and rafters */
const shed = (b: Batch, x: number, z: number, w: number, d: number, h: number, yaw: number) => {
  const m = at(x, MINT.Y, z, yaw), straw = lam("thatchM", () => ({ map: thatch() })), pole = flat(BAMBOO), dark = flat("#7d6233");
  for (const px of [-w / 2 + 0.5, 0, w / 2 - 0.5]) for (const pz of [-d / 2 + 0.4, d / 2 - 0.4]) b.add(rod([px, 0, pz], [px, h, pz], 0.13, 6), pole, m);
  const rise = d * 0.42, run = d / 2 + 0.9, a = Math.atan2(rise + 0.35, run), len = Math.hypot(rise + 0.35, run);
  for (const s of [-1, 1]) {
    const g = new THREE.BoxGeometry(w + 1.4, 0.34, len, 1, 1, 1);
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * (w + 1.4)) / 3.2, (uv.getY(i) * len) / 3.2);
    g.translate(0, 0, (s * len) / 2); g.rotateX(s * a); g.translate(0, h + rise + 0.25 + (s > 0 ? 0.006 : 0), 0);
    b.add(g, straw, m);
  }
  b.add(rod([-w / 2 - 0.8, h + rise + 0.45, 0], [w / 2 + 0.8, h + rise + 0.45, 0], 0.2, 7), dark, m);
  for (const s of [-1, 1]) b.add(rod([-w / 2, h, s * (d / 2 - 0.4)], [w / 2, h, s * (d / 2 - 0.4)], 0.1, 6), pole, m);
};

const palm = (b: Batch, x: number, y: number, z: number, h: number, r: () => number) => {
  const lean = (r() - 0.5) * 0.9, top: V3 = [x + lean, y + h, z + (r() - 0.5) * 0.9];
  b.add(rod([x, y, z], top, 0.17, 6), flat("#8c8468"));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + r() * 0.4, g = new THREE.ConeGeometry(0.46, 3.1, 4);
    g.scale(1, 1, 0.2); g.translate(0, 1.5, 0); g.rotateZ(-1.15 - r() * 0.45); g.rotateY(a); g.translate(...top);
    b.add(g, flat(k % 2 ? "#5b8a42" : "#6d9c4c"));
  }
};
const bamboo = (b: Batch, x: number, y: number, z: number, s: number, r: () => number) => {
  for (let k = 0; k < 7; k++) {
    const a = r() * 6.28, l = (6 + r() * 3) * s, p0: V3 = [x + Math.cos(a) * 0.5 * s, y, z + Math.sin(a) * 0.5 * s];
    const p1: V3 = [p0[0] + Math.cos(a) * 0.7 * s, y + l * 0.62, p0[2] + Math.sin(a) * 0.7 * s], p2: V3 = [p1[0] + Math.cos(a) * 1.9 * s, y + l, p1[2] + Math.sin(a) * 1.9 * s];
    b.add(rod(p0, p1, 0.1 * s, 5), flat("#8fa04e")); b.add(rod(p1, p2, 0.07 * s, 5), flat("#8fa04e"));
    for (const q of [0.45, 0.8, 1.02]) {
      const g = new THREE.IcosahedronGeometry((0.85 + r() * 0.5) * s, 0); g.scale(1.25, 0.6, 1.25);
      g.translate(lerp(p1[0], p2[0], q), lerp(p1[1], p2[1], q), lerp(p1[2], p2[2], q)); b.add(g, flat(r() < 0.5 ? "#6f9a45" : "#83ad55"));
    }
  }
};
const crown = (b: Batch, x: number, y: number, z: number, s: number, r: () => number) => {
  b.add(rod([x, y, z], [x, y + 3.0 * s, z], 0.24 * s, 6), flat("#6b4a35"));
  for (let k = 0; k < 4; k++) {
    const g = new THREE.IcosahedronGeometry((1.65 + r() * 0.5) * s, 0);
    g.translate(x + (r() - 0.5) * 1.4 * s, y + (3.0 + r() * 0.9) * s, z + (r() - 0.5) * 1.4 * s); b.add(g, flat(r() < 0.5 ? "#5f8a4a" : "#6f9a52"));
  }
};

/** bronze barrel along +z, breech at z = 0, muzzle at z = L */
const L = 3.7;
const barrelGeo = (from = 0, to = 1) => {
  const prof: [number, number][] = [[0.0, 0.42], [0.05, 0.5], [0.1, 0.44], [0.32, 0.41], [0.34, 0.47], [0.38, 0.47], [0.4, 0.39], [0.66, 0.34], [0.68, 0.4], [0.72, 0.4], [0.74, 0.33], [0.92, 0.29], [0.95, 0.4], [1, 0.38]];
  const rAt = (u: number) => { for (let i = 1; i < prof.length; i++) if (u <= prof[i][0]) { const [a, ra] = prof[i - 1], [c, rc] = prof[i]; return lerp(ra, rc, (u - a) / Math.max(1e-6, c - a)); } return 0.38; };
  const us = [from, ...prof.map((p) => p[0]).filter((u) => u > from && u < to), to];
  const g = new THREE.LatheGeometry([new THREE.Vector2(0.001, from * L), ...us.map((u) => new THREE.Vector2(rAt(u), u * L)), new THREE.Vector2(0.001, to * L)], 16);
  g.rotateX(Math.PI / 2);
  return g;
};
const cannon = (b: Batch, mat: THREE.Material, m: THREE.Matrix4) => {
  b.add(barrelGeo(), mat, m);
  b.add(new THREE.SphereGeometry(0.2, 8, 6).translate(0, 0, -0.2), mat, m);
  b.add(rod([-0.72, 0, 0.44 * L], [0.72, 0, 0.44 * L], 0.13, 8), mat, m);
  b.add(new THREE.CircleGeometry(0.19, 12).translate(0, 0, L + 0.012), flat("#2a2024"), m);
};

/** Cảnh Hưng thuận bảo, radius 1, thickness ~0.16, face toward +z; read top, bottom, right, left (景 興 順 寶) */
const LEGEND: readonly (readonly [HanId, number, number])[] = [["canh", 0, 1], ["hung", 0, -1], ["thuan", 1, 0], ["bao", -1, 0]];
const CHAR_AT = 0.595, CHAR_SIZE = 0.5;
const squareHole = (s: THREE.Shape, h: number) => { s.holes.push(new THREE.Path().moveTo(-h, -h).lineTo(-h, h).lineTo(h, h).lineTo(h, -h).closePath()); return s; };
const buildCoin = (parent: THREE.Object3D) => {
  const b = new Batch(), body = metal("#b98440", "coinBody"), rim = metal("#d9a756", "coinRim");
  const disc = squareHole(new THREE.Shape().absarc(0, 0, 0.985, 0, Math.PI * 2, false), 0.23);
  b.add(new THREE.ExtrudeGeometry(disc, { depth: 0.1, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.05), body);
  for (const s of [1, -1]) {
    const ring = new THREE.Shape().absarc(0, 0, 1, 0, Math.PI * 2, false);
    ring.holes.push(new THREE.Path().absarc(0, 0, 0.885, 0, Math.PI * 2, true));
    const sq = squareHole(new THREE.Shape().moveTo(-0.3, -0.3).lineTo(0.3, -0.3).lineTo(0.3, 0.3).lineTo(-0.3, 0.3).closePath(), 0.23);
    for (const sh of [ring, sq]) b.add(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, s > 0 ? 0.045 : -0.095), rim);
  }
  b.build(parent);
  return LEGEND.map(([id, cx, cy]) => {
    const mat = metalOwn("#f0c87a"), c = new Batch(), k = CHAR_SIZE / HAN_BOX;
    for (const poly of HAN[id]) {
      const pts = poly.split(" ").map((p) => { const [x, y] = p.split(",").map(Number); return new THREE.Vector2((x - HAN_BOX / 2) * k, (HAN_BOX / 2 - y) * k); });
      c.add(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.05, bevelEnabled: false }).translate(cx * CHAR_AT, cy * CHAR_AT, 0.045), mat);
    }
    c.build(parent);
    return { id, mat };
  });
};
/** where the characters stand on the big coin of radius R turned by `turn` (for the labels of the HTML layer) */
export const COIN_R = 3.1;
export const coinPoint = (id: HanId, turn = 0, out = 1): V3 => {
  const e = LEGEND.find((x) => x[0] === id) ?? LEGEND[0], x = e[1] * CHAR_AT * COIN_R * out, y = e[2] * CHAR_AT * COIN_R * out, a = turn + COIN_YAW;
  return [MINT.COIN[0] + x * Math.cos(a), MINT.COIN[1] + y, MINT.COIN[2] - x * Math.sin(a)];
};
/** the coin faces south-east, where its camera stands */
export const COIN_YAW = -0.62;

type Tree = { discs: THREE.Mesh[]; mats: THREE.MeshBasicMaterial[] };

export const WORKSHOP: SetDef = {
  id: "workshop",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1776), Y = MINT.Y;
    const grass = lam("grassHD", () => ({ map: grassHD() })), earth = flat(EARTH), earthD = flat(EARTH_D);
    G.add(ctx.water(quadUp(-129, 129, -1600, 1600, 0)));
    // ---- banks: grass on top, an earth slope down to the water, no stone embankment yet ----
    const land = new Batch();
    for (const s of [-1, 1]) {
      const xa = s * 128, xb = s * 1800;
      land.add(quadUp(Math.min(xa, xb), Math.max(xa, xb), -1600, 1600, Y, 6), grass);
      for (let z = -420; z < 420; z += 14) {
        const g = new THREE.BoxGeometry(9.4, 1.6, 14.6); g.rotateZ(s * (0.86 + 0.08 * r())); g.translate(s * (126.6 + r() * 0.9), 1.7, z + 7);
        land.add(g, r() < 0.5 ? earthD : flat("#84643f"));
      }
      for (const [z0, z1] of [[-1600, -420], [420, 1600]]) land.add(box(Math.min(xa, xa - s), -2, z0, Math.max(xa, xa - s), Y, z1), earthD);
    }
    // the yard: trodden earth, a path to the landing
    for (const [x, z, rx, rz] of [[149, 0, 21, 27], [160, -14, 16, 18], [143, 16, 14, 14], [136, 0, 12, 7]] as const) {
      const g = new THREE.CircleGeometry(1, 26); g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz); g.translate(x, Y + 0.02 + 0.004 * rx, z); land.add(g, earth);
    }
    land.build(G, { cast: false });

    // ---- landing: inclined stringers connecting all 9 planks down to posts ----
    const jetty = new Batch(), plank = lam("planksHD", () => ({ map: planksHD() })), wood = flat(WOOD);
    for (let i = 0; i < 9; i++) jetty.add(box(116.5 + i * 1.2, 1.55 + i * 0.36, -1.9, 117.6 + i * 1.2, 1.7 + i * 0.36, 1.9, 4), plank);
    for (const z of [-1.45, 1.45]) jetty.add(beam([116.5, 1.52, z], [127.6, 4.78, z], 0.24, 0.28), wood);
    for (const x of [117.2, 120.6, 124]) for (const z of [-1.8, 1.8]) jetty.add(rod([x, -1, z], [x, 3.4 + (x - 117) * 0.3, z], 0.14, 6), wood);
    jetty.build(G);

    // ---- trees and a hamlet behind ----
    const green = new Batch();
    const yard = (x: number, z: number) => x < 176 && Math.abs(z) < 34;
    for (let k = 0; k < 120; k++) {
      const s = k % 5 === 0 ? -1 : 1, x = s * (133 + r() * (s > 0 ? 190 : 90)), z = (r() - 0.5) * 520;
      if (s > 0 && yard(x, z)) continue;
      const q = r();
      if (q < 0.34) bamboo(green, x, Y, z, 1 + r() * 0.5, r); else if (q < 0.6) palm(green, x, Y, z, 7 + r() * 4, r); else crown(green, x, Y, z, 1.3 + r() * 0.8, r);
    }
    for (const [x, z, h] of [[172, -26, 9], [175, 22, 10], [168, 31, 8], [137, -31, 9.5], [136, 33, 8.5]] as const) palm(green, x, Y, z, h, r);
    for (const [x, z, s] of [[178, -8, 1.5], [180, 9, 1.4], [166, -33, 1.3]] as const) bamboo(green, x, Y, z, s, r);
    for (let i = 0; i < 9; i++) shed(green, 196 + r() * 90, -120 + i * 30 + r() * 12, 7 + r() * 3, 5, 2.4, r() * 1.4);
    green.build(G);
    ctx.hills(G, { r: 950, color: "#6e9a78", seed: 5 });

    // ---- the mint: everything in one group, so that it can be taken down ----
    const M = new THREE.Group(); G.add(M);
    const works = new Batch();
    shed(works, 153, -10, 11, 8, 3.7, Math.PI / 2);
    shed(works, 163, 6, 9, 7, 3.2, Math.PI / 2);
    shed(works, 150, 23, 10, 7, 3.0, 0.16);
    // furnace: clay stack with two iron hoops and a fire mouth toward the river
    const [fx, fy, fz] = MINT.FURNACE, clay = flat(CLAY), iron = flat("#4a4146");
    works.add(new THREE.LatheGeometry([[1.75, 0], [1.9, 0.35], [1.7, 1.5], [1.25, 2.5], [1.32, 2.75], [0.95, 2.75], [0.9, 2.2]].map(([a, b2]) => new THREE.Vector2(a, b2)), 18).translate(fx, fy, fz), clay);
    for (const [y, rr] of [[0.55, 1.9], [1.7, 1.66]] as const) works.add(new THREE.TorusGeometry(rr, 0.07, 6, 20).rotateX(Math.PI / 2).translate(fx, fy + y, fz), iron);
    works.add(boxC(fx - 1.62, fy + 0.75, fz, 0.6, 1.5, 1.5), flat("#8a4e32"));
    // piston bellows
    for (const z of [2.7, 3.7]) works.add(new THREE.CylinderGeometry(0.42, 0.42, 2, 12).translate(fx + 0.4, fy + 1, fz + z), wood);
    works.add(rod([fx + 0.4, fy + 0.3, fz + 1.4], [fx + 0.4, fy + 0.3, fz + 3.7], 0.14, 7), flat(BAMBOO));
    // firewood, charcoal baskets, water jar
    for (let k = 0; k < 16; k++) works.add(rod([fx + 4.6, fy + 0.18 + 0.34 * Math.floor(k / 5), fz - 2.4 + (k % 5) * 0.4 + 0.2 * (Math.floor(k / 5) % 2)], [fx + 7, fy + 0.18 + 0.34 * Math.floor(k / 5), fz - 2.4 + (k % 5) * 0.4 + 0.2 * (Math.floor(k / 5) % 2)], 0.17, 6), k % 3 ? wood : flat("#8a6242"));
    for (const [x, z] of [[-1.2, -3.1], [0.5, -3.5]] as const) {
      works.add(new THREE.CylinderGeometry(0.75, 0.5, 0.8, 12).translate(fx + x, fy + 0.4, fz + z), flat(BAMBOO));
      for (let k = 0; k < 6; k++) works.add(new THREE.IcosahedronGeometry(0.26, 0).translate(fx + x + (r() - 0.5) * 0.8, fy + 0.86, fz + z + (r() - 0.5) * 0.8), flat("#332a2e"));
    }
    works.add(new THREE.LatheGeometry([[0.3, 0], [0.75, 0.5], [0.8, 0.95], [0.5, 1.4], [0.58, 1.5]].map(([a, b2]) => new THREE.Vector2(a, b2)), 14).translate(146, Y, -17), flat("#6b4433"));
    // pile of captured cannon
    const [px, py, pz] = MINT.PILE, old = [metal(BRONZE_D, "gunOld"), metal("#8f7440", "gunOld2")];
    ([[0, 0, 0], [1.05, 0, 0.2], [2.1, 0, -0.1], [3.15, 0, 0.15], [0.52, 0.86, 0.1], [1.58, 0.86, -0.15], [2.62, 0.86, 0.1], [1.05, 1.72, 0], [2.1, 1.72, 0.12]] as const).forEach(([dx, dy, dz], i) =>
      cannon(works, old[i % 2], new THREE.Matrix4().makeRotationY(i % 3 === 1 ? Math.PI : 0).setPosition(px + dx, py + 0.45 + dy, pz + dz + (i % 3 === 1 ? L : 0))));
    cannon(works, old[0], new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.32, 0.7, 0, "YXZ")).setPosition(px - 1.9, py + 0.5, pz + 0.2));
    // old bronze ware
    for (const [x, z, s, tip] of [[-3.4, -2.2, 1, 0.5], [-4.6, -1.2, 0.8, 0], [-3.2, -0.4, 0.7, 1.2]] as const) {
      const g = new THREE.LatheGeometry([[0.05, 0], [0.55, 0.05], [0.8, 0.5], [0.72, 0.95], [0.9, 1.05]].map(([a, b2]) => new THREE.Vector2(a * s, b2 * s)), 16);
      g.rotateX(tip); works.add(g.translate(px + x, py + 0.05 + 0.35 * tip * s, pz + z), old[1]);
    }
    // chopping blocks
    const [cx, cy, cz] = MINT.CANNON;
    for (const z of [0.55, 3.0]) works.add(boxC(cx, cy + 0.3, cz + z - L / 2, 1.5, 0.6, 0.55), wood);
    // mould: two rows of coins along a runner + wrought-iron pivoting cradle stand supporting the pouring ladle
    const [mx, my, mz] = MINT.MOULD;
    works.add(boxC(mx, my + 0.35, mz, 3.3, 0.7, 6.4), flat("#6d4a34"));
    works.add(boxC(mx, my + 0.72, mz, 2.9, 0.08, 6.0), flat("#3f2e2a"));
    works.add(rod([mx - 0.8, my, mz - 3.45], [mx - 0.8, my + 2.15, mz - 3.45], 0.09, 6), flat("#3f3538"));
    works.add(rod([mx + 0.8, my, mz - 3.45], [mx + 0.8, my + 2.15, mz - 3.45], 0.09, 6), flat("#3f3538"));
    works.add(rod([mx - 0.85, my + 2.15, mz - 3.45], [mx + 0.85, my + 2.15, mz - 3.45], 0.09, 6), flat("#3f3538"));
    // mats under the strings of coins
    const [sx, sy, sz] = MINT.STRINGS;
    for (const k of [0, 1, 2]) works.add(boxC(sx + 0.2 * k, sy + 0.12, sz + k * 5.2, 5.6, 0.06, 4.4), flat(k % 2 ? "#cdb377" : "#d8c088"));
    works.build(M);

    // strings of coins, stacked in order so that a draw range can uncover them
    const strB = new Batch(), coinM = metal(BRONZE, "coinStr"), prof: THREE.Vector2[] = [new THREE.Vector2(0.05, 0)];
    for (let i = 0; i < 16; i++) { prof.push(new THREE.Vector2(0.26, i * 0.21 + 0.02), new THREE.Vector2(0.26, i * 0.21 + 0.17), new THREE.Vector2(0.2, i * 0.21 + 0.2)); }
    let strings = 0;
    for (const layer of [0, 1, 2, 3]) for (const k of [0, 1, 2]) for (let i = 0; i < 7 - layer; i++) {
      const g = new THREE.LatheGeometry(prof, 9); g.rotateZ(-Math.PI / 2); g.rotateY((r() - 0.5) * 0.06);
      g.translate(sx + 0.2 * k - 1.7 + (r() - 0.5) * 0.2, sy + 0.4 + layer * 0.46, sz + k * 5.2 - 1.62 + i * 0.54 + layer * 0.27); strB.add(g, coinM); strings++;
    }
    const strMesh = strB.build(M)[0], perString = strMesh.geometry.getAttribute("position").count / strings;
    strMesh.frustumCulled = false;

    // the barrel that is broken up: two halves, each with a bright jagged fracture
    const halves = ([[0, 0.5], [0.5, 1]] as const).map(([a, b2], i) => {
      const g = new THREE.Group(), hb = new Batch(), m = metal("#96783f", "gunHero");
      hb.add(barrelGeo(a, b2).translate(0, 0, -L / 2), m);
      if (i === 0) { hb.add(new THREE.SphereGeometry(0.2, 8, 6).translate(0, 0, -L / 2 - 0.2), m); hb.add(rod([-0.72, 0, 0.44 * L - L / 2], [0.72, 0, 0.44 * L - L / 2], 0.13, 8), m); }
      else hb.add(new THREE.CircleGeometry(0.19, 12).translate(0, 0, L / 2 + 0.012), flat("#2a2024"));
      const frac = new THREE.ConeGeometry(0.34, 0.16, 7); frac.rotateX(i === 0 ? Math.PI / 2 : -Math.PI / 2); frac.translate(0, 0, i === 0 ? 0.05 : -0.05);
      hb.add(frac, metal("#f0bf62", "gunCore")); hb.build(g); M.add(g); return g;
    });

    // bellows rods, ladle, stream, coin tree
    const pumps = [2.7, 3.7].map((z) => { const g = new THREE.Group(), pb = new Batch(); pb.add(rod([0, 0, 0], [0, 1.7, 0], 0.07, 6), flat(BAMBOO)); pb.add(boxC(0, 1.7, 0, 0.7, 0.12, 0.12), wood); pb.build(g); g.position.set(fx + 0.4, fy + 1.4, fz + z); M.add(g); return g; });
    const ladle = new THREE.Group(), lb = new Batch();
    lb.add(new THREE.LatheGeometry([[0.05, -0.55], [0.42, -0.5], [0.6, -0.1], [0.62, 0.2], [0.52, 0.2], [0.48, 0.05]].map(([a, b2]) => new THREE.Vector2(a, b2)), 16), flat("#4d3f40"));
    lb.add(rod([0, 0.05, -0.55], [0, 0.55, -3.6], 0.09, 7), wood); lb.build(ladle);
    const melt = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16).rotateX(-Math.PI / 2).translate(0, 0.1, 0), glow("#ffb03a", 3)); melt.layers.set(NOINK); ladle.add(melt); M.add(ladle);
    const basic = (hex: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) });
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.07, 1, 8).translate(0, -0.5, 0), basic("#ffc04a", 3)); stream.layers.set(NOINK); M.add(stream);
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 1).translate(0, 0, 0.5), basic("#ffa030", 2.6)); runner.position.set(mx, my + 0.79, mz - 2.85); M.add(runner);
    const coinShape = squareHole(new THREE.Shape().absarc(0, 0, 0.37, 0, Math.PI * 2, false), 0.1);
    const coinGeo = new THREE.ExtrudeGeometry(coinShape, { depth: 0.07, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2);
    const tree: Tree = { discs: [], mats: [] };
    for (let k = 0; k < 12; k++) {
      const mat = basic("#ffa030", 2.6), m = new THREE.Mesh(coinGeo, mat);
      m.position.set(mx + (k % 2 ? 1 : -1) * 0.72, my + 0.76, mz - 2.3 + Math.floor(k / 2) * 0.98); m.castShadow = false;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.12), mat); arm.position.set((k % 2 ? -1 : 1) * 0.46, 0.03, 0); m.add(arm);
      M.add(m); tree.discs.push(m); tree.mats.push(mat);
    }

    // fire: flames that lick up from the stack, a glowing mouth, a soft halo; smoke puffs that rise and grow
    const flames = [0, 1, 2, 3, 4].map((k) => {
      const g = new THREE.ConeGeometry(0.42 - 0.05 * (k % 3), 1.5, 6); g.translate(0, 0.7, 0);
      const m = new THREE.Mesh(g, glow(k % 2 ? "#ffd23a" : "#ff7a1f", 2.6)); m.layers.set(NOINK);
      m.position.set(fx + 0.42 * Math.cos(k * 1.26), fy + 2.45, fz + 0.42 * Math.sin(k * 1.26)); M.add(m); return m;
    });
    const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.52, 14).rotateY(-Math.PI / 2), glow("#ff8a2a", 3.2)); mouth.position.set(fx - 1.94, fy + 0.72, fz); mouth.layers.set(NOINK); M.add(mouth);
    const halo = [[fx - 0.6, fy + 3.1, fz, 9], [fx - 2.1, fy + 0.9, fz, 5]].map(([x, y, z, s]) => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze(), color: new THREE.Color("#ff8a30"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
      m.position.set(x, y, z); m.scale.setScalar(s); m.layers.set(NOINK); M.add(m); return m;
    });
    const mouldHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haze(), color: new THREE.Color("#ffa040"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false }));
    mouldHalo.position.set(mx, my + 1.3, mz); mouldHalo.scale.setScalar(6.5); mouldHalo.layers.set(NOINK); M.add(mouldHalo);
    const smokeM = flat("#cfc3b6"), smoke = Array.from({ length: 13 }, (_, k) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), smokeM); m.castShadow = false; m.receiveShadow = false; M.add(m); return { m, k }; });

    // the big coin
    const coinG = new THREE.Group(); coinG.position.set(...MINT.COIN); G.add(coinG);
    const chars = buildCoin(coinG);

    // ferry: pointed ends flush against ±4.2 hull & upright arched canopy over +y deck
    const boat = new THREE.Group(), bb = new Batch(), hull = flat("#5a3b2a");
    bb.add(boxC(0, 0.35, 0, 8.4, 0.7, 2), hull);
    for (const s of [-1, 1]) {
      const tip = new THREE.ConeGeometry(1.0 * Math.SQRT2, 2.2, 4);
      tip.rotateY(Math.PI / 4);
      tip.scale(1, 1, 0.7 / 2.0);
      tip.rotateZ(-s * Math.PI / 2);
      tip.translate(s * 5.28, 0.35, 0);
      bb.add(tip, hull);
    }
    const cab = new THREE.CylinderGeometry(1.1, 1.1, 3.2, 12, 1, true, 0, Math.PI);
    cab.rotateZ(Math.PI / 2);
    cab.translate(-1.2, 0.7, 0);
    bb.add(cab, lam("boatMat", () => ({ color: "#a7834f", side: THREE.DoubleSide })));
    bb.add(beam([3.2, 1.2, -0.9], [5.2, -0.6, -3.1], 0.12), flat(BAMBOO)); bb.build(boat); G.add(boat);
    const boat2 = boat.clone(); boat2.rotation.y = 0.5; G.add(boat2);

    const hot = new THREE.Color(), cold = new THREE.Color("#c08a3e");
    return {
      group: G,
      fogScale: 3.2,
      update: (t: number, p: SetParams) => {
        const q = p as MintParams, fire = q.fire ?? 1, gone = clamp01(q.gone ?? 0);
        M.visible = gone < 0.995;
        M.scale.y = Math.max(0.004, 1 - smoother(gone)); M.position.y = Y * (1 - M.scale.y);
        const live = fire * (1 - gone);
        flames.forEach((m, k) => { const f = 0.75 + 0.25 * Math.sin(t * (9 + 2.3 * k) + k * 1.9) + 0.18 * Math.sin(t * 23 + k); m.visible = live > 0.03; m.scale.set(1, Math.max(0.05, live * f), 1); m.rotation.z = 0.12 * Math.sin(t * 7 + k); });
        mouth.visible = live > 0.03; mouth.scale.setScalar(0.94 + 0.06 * Math.sin(t * 13));
        halo.forEach((s, k) => { s.visible = live > 0.03; (s.material as THREE.SpriteMaterial).opacity = live * (0.62 + 0.1 * Math.sin(t * 11 + k * 2) + 0.06 * Math.sin(t * 27)); });
        for (const { m, k } of smoke) {
          const u = ((t * 0.16 + k / smoke.length) % 1 + 1) % 1, s = (0.5 + 2.5 * u) * Math.min(1, (1 - u) * 3.4) * live;
          m.visible = s > 0.05; m.scale.setScalar(Math.max(0.01, s)); m.rotation.y = k + t * 0.3;
          m.position.set(fx + 5.5 * u * u + 0.7 * Math.sin(k * 2.1 + t * 0.7), fy + 4.1 + 15 * u, fz + 4.5 * u + 0.8 * Math.cos(k * 1.3 + t * 0.6));
        }
        pumps.forEach((g, k) => { g.position.y = fy + 1.4 + 0.42 * Math.sin(t * 5 + k * Math.PI) * Math.min(1, live * 2); });
        // barrel
        const c = clamp01(q.crack ?? 0), e = 1 - Math.pow(1 - c, 3);
        halves.forEach((g, k) => { const s = k ? 1 : -1; g.position.set(cx + 0.22 * s * e, cy + 1.0 - 0.18 * e, cz + s * 0.34 * e); g.rotation.set(s * 0.3 * e, s * 0.12 * e, 0); });
        // casting
        const pour = clamp01(q.pour ?? 0), cool = clamp01(q.cool ?? 0), tip = ramp(pour, 0, 0.12) * (1 - ramp(pour, 0.9, 0.1));
        ladle.position.set(mx, my + 2.15, mz - 3.45); ladle.rotation.set(0.95 * tip, 0, 0);
        const lipY = my + 1.98, flow = pour > 0.06 && pour < 0.96;
        stream.visible = flow; stream.position.set(mx, lipY, mz - 2.86); stream.scale.set(1 + 0.15 * Math.sin(t * 40), lipY - my - 0.8, 1);
        const front = clamp01((pour - 0.1) / 0.8);
        runner.visible = front > 0.01; runner.scale.z = Math.max(0.01, 5.6 * front);
        const tone = (m: THREE.MeshBasicMaterial, k: number) => m.color.copy(hot.set("#ffb040").multiplyScalar(2.7)).lerp(cold, k);
        tone(runner.material as THREE.MeshBasicMaterial, cool);
        tree.discs.forEach((m, k) => { const s = clamp01((front - (Math.floor(k / 2) + 0.5) / 6.4) * 9); m.visible = s > 0.02; m.scale.set(s, 1, s); tone(tree.mats[k], clamp01(cool * 1.5 - 0.04 * k)); });
        mouldHalo.visible = pour > 0.05; (mouldHalo.material as THREE.SpriteMaterial).opacity = 0.45 * Math.min(1, front * 2) * (1 - 0.92 * cool);
        // strings of coins
        strMesh.visible = (q.coins ?? 0) > 0; strMesh.geometry.setDrawRange(0, Math.round(strings * clamp01(q.coins ?? 0)) * perString);
        // big coin
        const co = q.coin; coinG.visible = !!co && co.k > 0.01;
        if (co && coinG.visible) {
          const k = co.k; coinG.scale.setScalar(COIN_R * Math.max(0.02, k)); coinG.position.y = MINT.COIN[1] - 5 * (1 - k) + 0.12 * Math.sin(t * 1.7);
          coinG.rotation.set(0, COIN_YAW + co.turn, 0);
          for (const ch of chars) { const l = co.lit?.[ch.id] ?? 0; ch.mat.color.set("#f0c87a").lerp(hot.set("#fff2b8"), l); ch.mat.emissive.set("#ffb93a"); ch.mat.emissiveIntensity = 0.95 * l; }
        }
        // ferry: always on the water; it comes in to the landing
        const f = smoother(q.ferry ?? 0);
        boat.position.set(lerp(58, 111.5, f), 0.1 + 0.07 * Math.sin(t * 1.9), lerp(9, 0.4, f)); boat.rotation.set(0.03 * Math.sin(t * 1.5), lerp(0.16, 0, f), 0.02 * Math.cos(t * 2.1));
        boat2.position.set(-40 + 1.4 * t, 0.1 + 0.07 * Math.sin(t * 1.7 + 1), -46);
      },
    };
  },
};
/** the ferry's bow at ferry = f (for labels) */
export const ferryAt = (f: number): V3 => [lerp(58, 111.5, smoother(f)), 2.4, lerp(9, 0.4, smoother(f))];
