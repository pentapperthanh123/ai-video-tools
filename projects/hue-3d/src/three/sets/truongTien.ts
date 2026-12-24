// Cầu Trường Tiền over the Hương, toon-scaled (span 40 m instead of ~67 m; proportions kept readable).
// LOCKED FACTS (facts_lock ep01, same as the 2D TruongTienBridge.tsx): 6 spans (nhịp) between 5 river piers + 2
// abutments; each span has 2 comb-shaped ("vành lược") arch trusses = 12 vày, drawn with verticals AND diagonals.
// Span numbering 1..6 runs from the SOUTH bank (x < 0, screen-left when the camera looks along -z) to the NORTH bank.
// Era switches come from the shot params: paint (silver 2026 / lamxam 1995 / grey), walkways outside (after the
// 1937–1939 overhaul) or inside (1900 design), 10 half-hexagon balconies, collapse of chosen spans, night lamps.
import * as THREE from "three";
import { grassHD, stoneHD, cobbleHD, roofHD, facadeHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { buildNorthBank, NB_ANCHOR } from "./hueLandmarks";
import { Batch, at, beam, box, boxC, flat, glow, lam, metal, metalOwn, quadUp, rng, rod } from "../kit";
import { ramp, SetParams, V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const TT = {
  SPAN: 40,
  N: 6,
  X0: -120,
  DECK: 8,
  RISE: 9,
  TZ: 3.4, // truss planes at z = ±TZ
  WALK0: 3.8, // outside walkways from |z| 3.8 to 5.8
  WALK1: 5.8,
  KERB: 0.18, // lift of the 1900 inside walkways with params.kerb
  BANK: 5, // bank ground height
  BANK_X: 128, // river edges at x = ±BANK_X
} as const;

export const ttX = (i: number) => TT.X0 + i * TT.SPAN; // pier / abutment i = 0..6
export const ttMid = (i: number) => TT.X0 + (i - 0.5) * TT.SPAN; // span i = 1..6
export const archY = (u: number) => TT.DECK + 0.4 + TT.RISE * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72);
/** anchors for overlay marks */
export const TT_ANCHOR = {
  spanTop: (i: number): V3 => [ttMid(i), archY(0.5) + 2.2, 0],
  archTop: (i: number, side: 1 | -1): V3 => [ttMid(i), archY(0.5), side * TT.TZ],
  pier: (i: number): V3 => [ttX(i), TT.DECK - 1, 0],
  pierTop: (i: number): V3 => [ttX(i), TT.DECK + 0.4, TT.TZ + 0.6],
  deck: (x: number): V3 => [x, TT.DECK + 0.5, 0],
  south: [-TT.BANK_X - 30, TT.BANK + 4, 20] as V3,
  ...NB_ANCHOR,
  north: [TT.BANK_X + 30, TT.BANK + 4, 20] as V3,
};

// Night "đổi đèn": every span glows in its own colour and the colours drift slowly (palette taken from night photos
// of the bridge: red, pink, violet, blue, green, cyan, warm yellow).
const RAINBOW = ["#ff2a3d", "#ff3fd0", "#9a4dff", "#3a7bff", "#20d67a", "#21e0e6", "#ffd23a"].map((c) => new THREE.Color(c));
export const spanColour = (span: number, t: number, out = new THREE.Color()) => {
  const ph = (((span - 1) * 1.37 + t / 2.2) % RAINBOW.length + RAINBOW.length) % RAINBOW.length, i = Math.floor(ph), k = ph - i;
  const e = k * k * (3 - 2 * k);
  return out.copy(RAINBOW[i]).lerp(RAINBOW[(i + 1) % RAINBOW.length], e);
};
export const PAINT: Record<string, string> = { silver: "#c7cfd6", lamxam: "#6f8194", grey: "#8d9196", rust: "#8e5b3e" };
const PANELS = 10;
/** half width of the core roadway slab and its girder; walkways and side girders start here */
const SLAB_Z = TT.TZ + 0.25;

type TrussPart = { group: THREE.Group; mat: THREE.MeshPhongMaterial; span: number; side: 1 | -1 };

const buildTruss = (span: number, side: 1 | -1, inside: boolean): TrussPart => {
  const g = new THREE.Group(), mat = metalOwn(PAINT.silver), b = new Batch();
  const x0 = ttX(span - 1) + 0.9, x1 = ttX(span) - 0.9, z = side * (inside ? TT.TZ + 0.9 : TT.TZ), L = x1 - x0;
  const P = (u: number, top: boolean): V3 => [x0 + u * L, top ? archY(u) : TT.DECK + 0.4, z];
  // top chord (arched, heavier) and bottom chord
  const NS = 24;
  for (let k = 0; k < NS; k++) b.add(beam(P(k / NS, true), P((k + 1) / NS, true), 0.62, 0.5), mat);
  b.add(beam(P(0, false), P(1, false), 0.5, 0.45), mat);
  // end posts + comb verticals + diagonals (the "vành lược" look)
  for (let k = 1; k < PANELS; k++) {
    const u = k / PANELS;
    b.add(beam(P(u, false), P(u, true), 0.26, 0.26), mat);
  }
  for (let k = 0; k < PANELS; k++) {
    const u0 = k / PANELS, u1 = (k + 1) / PANELS;
    if (k < PANELS / 2) b.add(beam(P(u0, true), P(u1, false), 0.2, 0.2), mat);
    else b.add(beam(P(u0, false), P(u1, true), 0.2, 0.2), mat);
  }
  b.build(g);
  return { group: g, mat, span, side };
};

const tree = (b: Batch, x: number, y: number, z: number, s: number, r: () => number, flower = false) => {
  const trunk = flat("#6b4a35"), leaf = flat(r() < 0.5 ? "#5f8a4a" : "#6f9a52"), red = flat("#d2492e");
  b.add(rod([x, y, z], [x, y + 2.8 * s, z], 0.22 * s, 6), trunk);
  const n = 3;
  for (let k = 0; k < n; k++) {
    const cx = x + (r() - 0.5) * 1.2 * s;
    const cy = y + (3.0 + r() * 0.7) * s;
    const cz = z + (r() - 0.5) * 1.2 * s;
    const g = new THREE.IcosahedronGeometry((1.8 + r() * 0.4) * s, 0);
    g.translate(cx, cy, cz);
    b.add(g, leaf);
    if (flower) { // phượng blossoms anchored into crown surface
      const f = new THREE.IcosahedronGeometry(0.95 * s, 0);
      f.translate(cx + (r() - 0.5) * 0.9 * s, cy + (0.65 + r() * 0.45) * s, cz + (r() - 0.5) * 0.9 * s);
      b.add(f, red);
    }
  }
};

const house = (b: Batch, x: number, y: number, z: number, w: number, d: number, h: number, yaw: number, r: () => number) => {
  const walls = ["#e7c46a", "#efd9a6", "#e9b86a", "#f1e6cf", "#d9b38a"];
  const wall = lam(`hwall${Math.floor(r() * 5)}`, () => ({ map: facadeHD(`hf${Math.floor(r() * 3)}`, 8, 4, { wall: walls[Math.floor(r() * 5)], shutter: "#5a7a6a" }) }));
  const roof = lam("roofTile", () => ({ map: roofHD("#b5553a") }));
  const m = at(x, y, z, yaw);
  b.add(box(-w / 2, 0, -d / 2, w / 2, h, d / 2, 4), wall, m);
  // Symmetric pitched gable roof running along w (X axis)
  const sh = new THREE.Shape()
    .moveTo(-d / 2 - 0.4, 0)
    .lineTo(d / 2 + 0.4, 0)
    .lineTo(0, d * 0.42)
    .closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.8, bevelEnabled: false });
  rg.rotateY(Math.PI / 2);
  rg.translate(-(w + 0.8) / 2, h, 0);
  b.add(rg, roof, m);
};

const sampan = (b: Batch, x: number, z: number, yaw: number) => {
  const hull = flat("#5a3b2a");
  const canopy = lam("sampanCanopy", () => ({ color: "#8a6a45", side: THREE.DoubleSide }));
  const m = at(x, 0.15, z, yaw);
  b.add(boxC(0, 0.3, 0, 1.8, 0.6, 7), hull, m);
  for (const s of [-1, 1]) {
    const tip = new THREE.ConeGeometry(0.9 * Math.SQRT2, 1.7, 4);
    tip.rotateY(Math.PI / 4);
    tip.scale(1, 1, 0.6 / 1.8);
    tip.rotateX(s * Math.PI / 2);
    tip.translate(0, 0.3, s * 4.3); // base at ±3.45 flush into hull ±3.5
    b.add(tip, hull, m);
  }
  const c = new THREE.CylinderGeometry(0.95, 0.95, 3.4, 10, 1, true, 0, Math.PI);
  c.rotateZ(Math.PI / 2);
  c.rotateY(Math.PI / 2);
  c.translate(0, 0.58, -0.2);
  b.add(c, canopy, m);
};

export const TRUONG_TIEN: SetDef = {
  id: "truongTien",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(11);
    const stone = lam("pierStone", () => ({ map: stoneHD("pierHD", ["#cfc6b4", "#c4baa6", "#d8cfbd", "#bdb29d"], "#9c9282") }));
    const deckM = flat("#5b5d63"), walkM = flat("#a99f8f"), railM = metal("#d9dee3", "rail");
    const grass = lam("grassHD", () => ({ map: grassHD() })), road = lam("cobble", () => ({ map: cobbleHD() })), wall = lam("embank", () => ({ map: stoneHD("embHD") }));
    // ---- river + banks ----
    G.add(ctx.water(quadUp(-TT.BANK_X - 1, TT.BANK_X + 1, -1600, 1600, 0)));
    const sb = new Batch();
    for (const s of [-1, 1]) {
      const xa = s * TT.BANK_X, xb = s * 1800;
      sb.add(quadUp(Math.min(xa, xb), Math.max(xa, xb), -1600, 1600, TT.BANK, 6), grass);
      sb.add(box(Math.min(xa, xa + s * 0.8) , -3, -1600, Math.max(xa, xa + s * 0.8), TT.BANK, 1600, 4), wall);
      // riverside road along the bank + approach ramp up to the deck
      sb.add(quadUp(Math.min(s * (TT.BANK_X + 2), s * (TT.BANK_X + 12)), Math.max(s * (TT.BANK_X + 2), s * (TT.BANK_X + 12)), -1600, 1600, TT.BANK + 0.03, 3), road);
      sb.add(box(Math.min(s * 120, s * (TT.BANK_X + 1)), -3, -6.5, Math.max(s * 120, s * (TT.BANK_X + 1)), TT.DECK, 6.5, 4), stone);
      const ramp0 = new THREE.BoxGeometry(34, 0.6, 7.6);
      ramp0.rotateZ(-s * Math.atan2(TT.DECK - TT.BANK, 34)); ramp0.translate(s * (TT.BANK_X + 17), (TT.DECK + TT.BANK) / 2, 0);
      sb.add(ramp0, deckM);
    }
    // piers (5 in the river) with pointed cutwaters projecting upstream (-z) and downstream (+z)
    for (let i = 1; i < TT.N; i++) {
      const x = ttX(i);
      sb.add(boxC(x, (TT.DECK - 0.5 - 3) / 2, 0, 3.2, TT.DECK - 0.5 + 3, 12, 3), stone);
      for (const s of [-1, 1]) {
        const nose = new THREE.CylinderGeometry(1.6, 1.6, TT.DECK + 2.5, 3);
        nose.rotateY(s > 0 ? 0 : Math.PI); nose.translate(x, (TT.DECK - 0.5 - 3) / 2, s * 6.0);
        sb.add(nose, stone);
      }
      sb.add(boxC(x, TT.DECK - 0.35, 0, 3.8, 0.5, 13.2, 3), stone);
    }
    sb.build(G);
    // river piers 0..6 highlight collars (abutments 0 & 6 + 5 river piers 1..5)
    const pierHlG: THREE.Group[] = [];
    const pierHlMat = new THREE.MeshBasicMaterial({ color: "#f6c445", transparent: true, opacity: 0.88 });
    for (let i = 0; i <= TT.N; i++) {
      const pg = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.55, 13.4), pierHlMat);
      m.position.set(ttX(i), TT.DECK - 0.35, 0);
      m.layers.set(NOINK);
      pg.add(m);
      pg.visible = false;
      G.add(pg);
      pierHlG.push(pg);
    }
    // 2 bridge-end signboards (south & north approaches, activated when params.signs === true)
    const signG = new THREE.Group(), sigB = new Batch();
    const postM = metal("#2d313c", "signpost"), boardM = flat("#fff6e6"), rimM = flat("#241726");
    for (const sx of [-TT.BANK_X - 4, TT.BANK_X + 4]) {
      sigB.add(rod([sx, TT.BANK, 7.2], [sx, TT.DECK + 2.8, 7.2], 0.14, 6), postM);
      sigB.add(boxC(sx, TT.DECK + 2.1, 7.2, 0.28, 1.3, 3.2), rimM);
      sigB.add(boxC(sx, TT.DECK + 2.1, 7.2, 0.32, 1.1, 2.95), boardM);
    }
    sigB.build(signG);
    signG.visible = false;
    G.add(signG);
    // 10 balconies bulging radially over piers 1..5 in outside mode (hidden when adjacent span collapses)
    const balNodes: Array<{ group: THREE.Group; pierIdx: number }> = [];
    for (let i = 1; i < TT.N; i++) {
      const bg = new THREE.Group(), bb = new Batch();
      for (const s of [-1, 1]) {
        const hex = new THREE.CylinderGeometry(2.0, 2.0, 0.3, 6, 1, false, 0, Math.PI);
        hex.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); hex.translate(ttX(i), TT.DECK + 0.15, s * TT.WALK1);
        bb.add(hex, walkM);
        const rail = new THREE.CylinderGeometry(1.96, 1.96, 0.12, 6, 1, true, 0, Math.PI);
        rail.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2); rail.translate(ttX(i), TT.DECK + 1.2, s * TT.WALK1);
        bb.add(rail, railM);
        for (let k = 0; k <= 4; k++) {
          const ang = -Math.PI / 2 + (k * Math.PI) / 4;
          const px = ttX(i) + Math.sin(ang) * 1.88, pz = s * (TT.WALK1 + Math.cos(ang) * 1.88);
          bb.add(rod([px, TT.DECK + 0.25, pz], [px, TT.DECK + 1.2, pz], 0.05, 5), railM);
        }
      }
      bb.build(bg);
      G.add(bg);
      balNodes.push({ group: bg, pierIdx: i });
    }
    // ---- trusses: 6 spans x 2 sides, separate per-span groups so deck, girders, walkways & braces move on collapse ----
    const parts: TrussPart[] = [], inner: TrussPart[] = [];
    const spanG: THREE.Group[] = [], spanWalkOut: THREE.Group[] = [], spanWalkIn: THREE.Group[] = [];
    const spanBraceOut: THREE.Group[] = [], spanBraceIn: THREE.Group[] = [], kerbs: THREE.Group[] = [];
    for (let i = 1; i <= TT.N; i++) {
      const sg = new THREE.Group(), xa = ttX(i - 1) + 0.15, xb = ttX(i) - 0.15;
      for (const side of [1, -1] as const) {
        const p = buildTruss(i, side, false); parts.push(p); sg.add(p.group);
        const q = buildTruss(i, side, true); q.group.visible = false; inner.push(q); sg.add(q.group);
      }
      // overhead lateral struts spanning exact truss plane width (±TT.TZ outside vs ±(TT.TZ+0.9) inside)
      const obOut = new THREE.Group(), obOutB = new Batch();
      const obIn = new THREE.Group(), obInB = new Batch();
      for (const u of [0.35, 0.5, 0.65]) {
        const x = ttX(i - 1) + 0.9 + u * (TT.SPAN - 1.8), y = archY(u) - 0.2;
        obOutB.add(beam([x, y, -TT.TZ - 0.22], [x, y, TT.TZ + 0.22], 0.24), metal("#aeb6bf", "brace"));
        obInB.add(beam([x, y, -(TT.TZ + 0.9) - 0.22], [x, y, TT.TZ + 0.9 + 0.22], 0.24), metal("#aeb6bf", "brace"));
      }
      obOutB.build(obOut); obInB.build(obIn);
      obIn.visible = false;
      sg.add(obOut, obIn);
      spanBraceOut.push(obOut); spanBraceIn.push(obIn);
      // per-span outside walkways + brackets + railings (moves with span on collapse!)
      const wo = new THREE.Group(), wob = new Batch();
      for (const s of [-1, 1]) {
        wob.add(box(xa, TT.DECK + 0.05, s > 0 ? SLAB_Z : -TT.WALK1, xb, TT.DECK + 0.3, s > 0 ? TT.WALK1 : -SLAB_Z), walkM);
        wob.add(box(xa, TT.DECK + 1.15, s * TT.WALK1 - 0.06, xb, TT.DECK + 1.28, s * TT.WALK1 + 0.06), railM);
        for (let x = xa + 1; x <= xb - 0.5; x += 2.5) wob.add(rod([x, TT.DECK + 0.25, s * TT.WALK1], [x, TT.DECK + 1.2, s * TT.WALK1], 0.05, 5), railM);
        for (let x = xa + 2; x < xb; x += 5) wob.add(beam([x, TT.DECK - 0.6, s * TT.TZ], [x, TT.DECK + 0.05, s * (TT.WALK1 - 0.2)], 0.18), metal("#8b939b", "girder"));
      }
      wob.build(wo);
      sg.add(wo);
      spanWalkOut.push(wo);
      // per-span 1900 inside walkways (0.75 m strips inside ±4.3 trusses) + full girder base across ±4.5 m
      const wi = new THREE.Group(), wib = new Batch(), kerb = new THREE.Group(), kb = new Batch();
      // side girders start where the core girder ends, and the strips reach 4 cm past the slab at both ends: two faces in
      // one plane would flicker (z-fighting) at the bridge ends
      for (const s of [-1, 1]) {
        wib.add(box(xa, TT.DECK - 0.9, s > 0 ? SLAB_Z : -TT.TZ - 1.1, xb, TT.DECK - 0.2, s > 0 ? TT.TZ + 1.1 : -SLAB_Z), metal("#8b939b", "girder"));
        kb.add(box(xa - 0.04, TT.DECK - 0.13, s > 0 ? 2.85 : -4.45, xb + 0.04, TT.DECK + 0.32, s > 0 ? 4.45 : -2.85), walkM);
      }
      wib.build(wi); kb.build(kerb);
      wi.add(kerb); kerbs.push(kerb);
      wi.visible = false;
      sg.add(wi);
      spanWalkIn.push(wi);
      // core roadway slab + girder for outside layout (one clean piece per span, no duplicate static slab Z-fighting!)
      const db = new Batch();
      db.add(box(xa, TT.DECK - 0.2, -SLAB_Z, xb, TT.DECK + 0.3, SLAB_Z), deckM);
      db.add(box(xa, TT.DECK - 0.9, -SLAB_Z, xb, TT.DECK - 0.18, SLAB_Z), metal("#8b939b", "girder"));
      db.build(sg);
      spanG.push(sg); G.add(sg);
    }
    // night lamps along the top chords (Trường Tiền is lit at night)
    const lampG = new THREE.Group(), lb = new Batch();
    for (let i = 1; i <= TT.N; i++) for (const side of [1, -1]) for (let k = 1; k < 24; k++) {
      const u = k / 24, x = ttX(i - 1) + 0.9 + u * (TT.SPAN - 1.8);
      lb.add(new THREE.SphereGeometry(0.22, 6, 4).translate(x, archY(u) + 0.35, side * TT.TZ), glow("#ffd27a", 3));
    }
    lb.build(lampG, { cast: false, receive: false });
    lampG.visible = false; G.add(lampG);
    // ---- town: trees, houses, lamps, boats ----
    const tb = new Batch(), lampNightB = new Batch();
    // keep the north-bank landmark plaza (Phu Văn Lâu, Kỳ Đài) free of trees and houses
    const plaza = (x: number, z: number) => x > TT.BANK_X + 8 && x < 260 && z > -150 && z < -70;
    for (const s of [-1, 1]) {
      for (let z = -420; z <= 420; z += 14 + r() * 6) {
        const x = s * (TT.BANK_X + 15 + r() * 3), sc = 1.4 + r() * 0.4, fl = r() < 0.18;
        if (Math.abs(z) > 10 && !plaza(x, z)) tree(tb, x, TT.BANK, z, sc, r, fl);
      }
      for (let k = 0; k < 70; k++) {
        const x = s * (TT.BANK_X + 30 + r() * 420), z = (r() - 0.5) * 900;
        if ((Math.abs(z) < 14 && Math.abs(x) < TT.BANK_X + 60) || plaza(x, z) || (x > 200 && x < 230 && z > -430 && z < 40)) continue;
        if (r() < 0.55) tree(tb, x, TT.BANK, z, 1.5 + r() * 0.8, r, r() < 0.12);
        else house(tb, x, TT.BANK, z, 8 + r() * 6, 7 + r() * 4, 4 + r() * 4, Math.round(r() * 3) * (Math.PI / 2), r);
      }
      for (let z = -300; z <= 300; z += 24) {
        if (Math.abs(z) < 10) continue;
        const x = s * (TT.BANK_X + 2.5);
        tb.add(rod([x, TT.BANK, z], [x, TT.BANK + 4.2, z], 0.08, 6), metal("#3d414c", "lamppost"));
        tb.add(boxC(x, TT.BANK + 4.3, z, 0.45, 0.35, 0.45), flat("#f3e6c0"));
        lampNightB.add(boxC(x, TT.BANK + 4.3, z, 0.5, 0.4, 0.5), glow("#ffd890", 3.2));
      }
    }
    for (const s of [-1, 1]) {
      for (let z = -260; z <= 260; z += 18) {
        if (Math.abs(z) < 12) continue;
        tb.add(boxC(s * (TT.BANK_X + 0.65), TT.BANK + 0.45, z, 0.42, 0.8, 0.42), stone);
      }
      tb.add(box(s * (TT.BANK_X + 0.55), TT.BANK + 0.18, -260, s * (TT.BANK_X + 0.75), TT.BANK + 0.32, -12), stone);
      tb.add(box(s * (TT.BANK_X + 0.55), TT.BANK + 0.18, 12, s * (TT.BANK_X + 0.75), TT.BANK + 0.32, 260), stone);
    }
    tb.build(G);
    // animated river sampans (drift along z with wave roll) + night hoa đăng lanterns
    const boats: Array<{ group: THREE.Group; x: number; z0: number; yaw: number; speed: number; phase: number }> = [];
    const boatSpecs: Array<[number, number, number, number]> = [
      [-60, 48, 0.18, 1.8],
      [35, -82, -0.35, 2.4],
      [82, 125, 0.12, 1.5],
      [-28, -42, 0.25, 2.1],
    ];
    for (let i = 0; i < boatSpecs.length; i++) {
      const [bx, bz, byaw, spd] = boatSpecs[i];
      const bg = new THREE.Group(), bb = new Batch();
      sampan(bb, 0, 0, 0);
      bb.build(bg);
      G.add(bg);
      boats.push({ group: bg, x: bx, z0: bz, yaw: byaw, speed: spd, phase: i * 1.7 });
    }
    const lanternG = new THREE.Group(), lanMat = glow("#ffb84d", 2.8);
    const lanGeo = new THREE.SphereGeometry(0.28, 6, 4);
    const lanterns: Array<{ mesh: THREE.Mesh; z0: number; speed: number; phase: number }> = [];
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(lanGeo, lanMat);
      m.position.set(-96 + ((i * 37) % 192), 0.22, -90 + i * 14);
      m.layers.set(NOINK);
      lanternG.add(m);
      lanterns.push({ mesh: m, z0: m.position.z, speed: 0.7 + (i % 3) * 0.25, phase: i * 0.9 });
    }
    lanternG.visible = false;
    G.add(lanternG);
    const lampNightG = new THREE.Group();
    lampNightB.build(lampNightG, { cast: false, receive: false });
    lampNightG.visible = false; G.add(lampNightG);
    const north = buildNorthBank(G);
    // ---- night colour show: LED strip on both deck edges (the river mirrors it, engine/water.ts) ----
    const ledG = new THREE.Group(), lgb = new Batch();
    for (const s of [-1, 1]) lgb.add(box(TT.X0, TT.DECK - 0.05, s * TT.WALK1 - 0.12, -TT.X0, TT.DECK + 0.12, s * TT.WALK1 + 0.12), glow("#8fd0ff", 2.6));
    lgb.build(ledG, { cast: false, receive: false });
    ledG.visible = false; G.add(ledG);
    const tmpC = new THREE.Color();
    ctx.hills(G, { r: 950, color: "#6e9a78", seed: 5 });

    return {
      group: G,
      fogScale: 3.2,
      update: (t: number, p: SetParams, _cam: THREE.Camera, light: string) => {
        const paint = PAINT[(p.paint as string) ?? "silver"] ?? PAINT.silver;
        const hl = (p.hl as Record<number, string> | undefined) ?? {};
        const rows = (p.rows as { front?: string; back?: string } | undefined) ?? {};
        const insideWalk = p.walk === "inside";
        const showOutWalk = !insideWalk && p.walk !== "none";
        spanWalkOut.forEach((wo) => { wo.visible = showOutWalk; });
        spanWalkIn.forEach((wi) => { wi.visible = insideWalk; });
        // kerb: 18 cm higher for shots close to the deck, where the 2 cm step draws a dotted, shimmering ink line
        kerbs.forEach((k) => { k.position.y = p.kerb === true ? TT.KERB : 0; });
        spanBraceOut.forEach((bo) => { bo.visible = !insideWalk; });
        spanBraceIn.forEach((bi) => { bi.visible = insideWalk; });
        const col = p.collapse as { spans: number[]; k: number } | undefined;
        balNodes.forEach(({ group, pierIdx }) => {
          const hit = col && col.k > 0.05 && (col.spans.includes(pierIdx) || col.spans.includes(pierIdx + 1));
          group.visible = !insideWalk && p.balconies !== false && p.walk !== "none" && !hit;
        });
        const rainbow = p.lights === "rainbow";
        const lit = typeof p.litSpans === "number" ? (p.litSpans as number) : TT.N; // spans 1..lit glow (counting)
        lampG.visible = p.lights === true;
        ledG.visible = rainbow;
        lampNightG.visible = light === "night";
        lanternG.visible = light === "night";
        signG.visible = p.signs === true;
        const hlPiers = Array.isArray(p.hlPiers) ? (p.hlPiers as number[]) : [];
        pierHlG.forEach((pg, idx) => { pg.visible = hlPiers.includes(idx); });
        for (const b of boats) {
          const zWrap = (((b.z0 + b.speed * t + 160) % 320) + 320) % 320 - 160;
          b.group.position.set(b.x, Math.sin(t * 1.9 + b.phase) * 0.08, zWrap);
          b.group.rotation.set(Math.sin(t * 1.5 + b.phase) * 0.025, b.yaw, Math.cos(t * 2.1 + b.phase) * 0.035);
        }
        if (lanternG.visible) {
          for (const l of lanterns) {
            const zWrap = (((l.z0 + l.speed * t + 130) % 260) + 260) % 260 - 130;
            l.mesh.position.y = 0.2 + Math.sin(t * 2.4 + l.phase) * 0.05;
            l.mesh.position.z = zWrap;
          }
        }
        north.update(t, p.flag !== "none", light === "night");
        for (const list of [parts, inner]) for (const part of list) {
          const c = hl[part.span] ?? (part.side > 0 ? rows.front : rows.back) ?? paint;
          part.mat.color.set(c);
          part.mat.emissive.set(hl[part.span] || (part.side > 0 ? rows.front : rows.back) ? c : "#000000");
          part.mat.emissiveIntensity = 0.18;
        }
        if (rainbow) {
          for (const list of [parts, inner]) for (const part of list) {
            const on = part.span <= lit;
            spanColour(part.span, t, tmpC);
            part.mat.color.copy(on ? tmpC : new THREE.Color("#30344a"));
            part.mat.emissive.copy(on ? tmpC : new THREE.Color("#000000"));
            part.mat.emissiveIntensity = on ? 1.35 : 0;
          }
        }
        for (const part of parts) part.group.visible = !insideWalk;
        for (const part of inner) part.group.visible = insideWalk;
        // collapse: listed spans tip off the pier on their south end and drop visibly onto river surface
        spanG.forEach((sg, idx) => {
          const span = idx + 1, k = col && col.spans.includes(span) ? col.k : 0;
          const pivotX = ttX(span - 1);
          sg.position.set(0, 0, 0); sg.rotation.set(0, 0, 0);
          if (k > 0) {
            const drop = -k * 2.1, tilt = -k * 0.21;
            const m = new THREE.Matrix4().makeTranslation(pivotX, TT.DECK + drop, 0)
              .multiply(new THREE.Matrix4().makeRotationZ(tilt))
              .multiply(new THREE.Matrix4().makeTranslation(-pivotX, -TT.DECK, 0));
            m.decompose(sg.position, sg.quaternion, sg.scale);
          }
        });
        void ramp;
      },
    };
  },
};
