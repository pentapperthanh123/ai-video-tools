// Cầu Nguyễn Hoàng (2025, EP08): ~380 m long, ultra-wide 43 m deck (6 lanes), iconic golden steel arches
// styled after royal Hue parasols ("Hạc chầu Thiên Mụ") with 64 golden parasols (lọng vàng) lining both sides!
import * as THREE from "three";
import { grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, beam, box, boxC, flat, glow, lam, metal, quadUp, rng, rod } from "../kit";
import { clamp01, SetParams, V3 } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const NH = {
  X0: -120,
  X1: 120,
  BANK_X: 128,
  BANK: 5,
  DECK: 9.0,
  W: 24, // wide 6-lane toon scale (43 m real)
} as const;

export type NguyenHoangParams = {
  /** 0..1 highlight the 64 golden parasols (32 per side) */
  readonly parasolHl?: number;
  /** 0..1 highlight the 6 traffic lanes */
  readonly laneHl?: number;
};

export const NGUYEN_HOANG: SetDef = {
  id: "nguyenHoang",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(2025);
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const conc = lam("nhConc", () => ({ map: stoneHD("nhConcHD", ["#dcd7ce", "#d2ccc2", "#e6e2da", "#c8c2b7"], "#a09b91") }));
    const gold = metal("#f2be35", "nhGold");
    const goldGlow = glow("#ffd55c", 2.6);
    const deckM = flat("#494d55"), lineM = flat("#f6f2e4");

    G.add(ctx.water(quadUp(-NH.BANK_X - 2, NH.BANK_X + 2, -1600, 1600, 0)));
    const env = new Batch();
    for (const s of [-1, 1]) {
      const xa = s * NH.BANK_X, xb = s * 1800;
      env.add(quadUp(Math.min(xa, xb), Math.max(xa, xb), -1600, 1600, NH.BANK, 6), grass);
      env.add(box(Math.min(xa, xa + s * 1.2), -3, -1600, Math.max(xa, xa + s * 1.2), NH.BANK, 1600, 4), conc);
      for (let z = -340; z <= 340; z += 22) {
        if (Math.abs(z) < 20) continue;
        const tx = s * (NH.BANK_X + 16 + r() * 8);
        env.add(rod([tx, NH.BANK, z], [tx, NH.BANK + 3.4, z], 0.25, 6), flat("#6c4b34"));
        env.add(new THREE.IcosahedronGeometry(2.8, 0).translate(tx, NH.BANK + 5.6, z), flat("#5a8c4a"));
      }
    }
    env.build(G);
    ctx.hills(G, { r: 960, color: "#689378", seed: 25 });

    // Wide 6-lane deck, cantilevered parasol curbs, approach ramps & twin golden arches ("Hạc chầu Thiên Mụ")
    const br = new Batch(), lg = new Batch();
    br.add(box(NH.X0 - 8, NH.DECK - 1.6, -NH.W / 2 - 1.8, NH.X1 + 8, NH.DECK + 0.3, NH.W / 2 + 1.8, 4), deckM);
    // Raised concrete parasol/sidewalk curbs & approach ramps on both river banks
    for (const s of [-1, 1]) {
      const rampL = 24;
      const rg = new THREE.BoxGeometry(rampL, 0.9, NH.W + 3.6);
      rg.rotateZ(-s * Math.atan2(NH.DECK - NH.BANK, rampL));
      rg.translate(s * (NH.BANK_X + rampL / 2), (NH.DECK + NH.BANK) / 2, 0);
      br.add(rg, deckM);
      const z0 = s * (NH.W / 2 - 0.1), z1 = s * (NH.W / 2 + 1.8);
      br.add(box(NH.X0 - 8, NH.DECK + 0.25, Math.min(z0, z1), NH.X1 + 8, NH.DECK + 0.52, Math.max(z0, z1), 3), conc);
      // Outer safety parapet rail + stanchions every 6 m
      br.add(box(NH.X0 - 8, NH.DECK + 1.15, s * (NH.W / 2 + 1.68) - 0.1, NH.X1 + 8, NH.DECK + 1.35, s * (NH.W / 2 + 1.68) + 0.1), gold);
      for (let x = NH.X0 - 8; x <= NH.X1 + 8; x += 6) {
        br.add(rod([x, NH.DECK + 0.48, s * (NH.W / 2 + 1.68)], [x, NH.DECK + 1.25, s * (NH.W / 2 + 1.68)], 0.08, 5), gold);
      }
    }
    // Main V-piers aligned directly beneath twin arch springings (±96) + end bank abutments
    for (const px of [-96, 96]) {
      br.add(boxC(px, 2.8, 0, 5.6, 11.4, NH.W + 2.4, 3), conc);
    }
    // 6-lane lines
    for (const lz of [-8, -4, 4, 8]) {
      for (let x = NH.X0; x < NH.X1; x += 12) br.add(boxC(x + 3, NH.DECK + 0.34, lz, 6, 0.04, 0.22), lineM);
    }
    br.add(box(NH.X0, NH.DECK + 0.34, -0.35, NH.X1, NH.DECK + 0.44, 0.35), flat("#f5c842"));

    // Signature twin soaring steel arches on both outer edges + curved night arch LED + vertical cables
    const NS = 24;
    for (const s of [-1, 1]) {
      const z = s * (NH.W / 2 - 1.2);
      const archPt = (u: number): V3 => [-96 + u * 192, NH.DECK + 0.3 + 29 * Math.sin(Math.PI * u), z];
      for (let k = 0; k < NS; k++) {
        const p0 = archPt(k / NS), p1 = archPt((k + 1) / NS);
        br.add(beam(p0, p1, 1.45, 1.3), gold);
        if (k >= 4 && k < NS - 4) {
          lg.add(beam([p0[0], p0[1] + 0.55, z], [p1[0], p1[1] + 0.55, z], 0.42, 0.42), goldGlow);
        }
        if (k > 1 && k < NS - 1) {
          br.add(rod([p0[0], NH.DECK + 0.3, z], p0, 0.14, 6), metal("#e6ecf2", "nhCable"));
        }
      }
    }
    // Overhead cross-struts linking the arches
    for (const u of [0.3, 0.42, 0.5, 0.58, 0.7]) {
      const x = -96 + u * 192, y = NH.DECK + 0.3 + 29 * Math.sin(Math.PI * u);
      br.add(beam([x, y, -NH.W / 2 + 1.2], [x, y, NH.W / 2 - 1.2], 0.9, 0.9), gold);
    }
    br.build(G);

    // **EXACTLY 64 golden parasols (lọng vàng): 32 per curb anchored directly onto sidewalk pedestal**
    const parasols: THREE.Mesh[] = [];
    const capGeo = new THREE.ConeGeometry(1.75, 1.15, 8);
    const poleGeo = new THREE.CylinderGeometry(0.11, 0.14, 5.4, 6);
    const pMat = gold;
    const pHlMat = glow("#fff29a", 3.4);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const px = NH.X0 + 4 + (i * (NH.X1 - NH.X0 - 8)) / 31;
        const pz = s * (NH.W / 2 + 0.95);
        const pole = new THREE.Mesh(poleGeo, pMat);
        pole.position.set(px, NH.DECK + 3.15, pz); // bottom 0.45 inside concrete curb (top = DECK + 0.52), top 5.85 into cap
        G.add(pole);
        const cap = new THREE.Mesh(capGeo, pMat);
        cap.position.set(px, NH.DECK + 6.0, pz);
        cap.castShadow = true;
        G.add(cap);
        parasols.push(cap);
      }
    }

    const nightG = new THREE.Group();
    lg.build(nightG, { cast: false, receive: false });
    G.add(nightG);

    // 6-lane highlight strips
    const laneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#42d4ff").multiplyScalar(1.5), transparent: true, opacity: 0.72 });
    const laneStrips = [-9.8, -6.0, -2.1, 2.1, 6.0, 9.8].map((lz) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(NH.X1 - NH.X0, 0.12, 2.8), laneMat);
      m.position.set(0, NH.DECK + 0.42, lz);
      m.layers.set(NOINK);
      m.visible = false;
      G.add(m);
      return m;
    });

    return {
      group: G,
      fogScale: 3.5,
      update: (_t: number, p: SetParams, _cam, light) => {
        const q = p as NguyenHoangParams;
        nightG.visible = light === "night" || light === "golden";
        const ph = clamp01(q.parasolHl ?? 0);
        const litN = Math.round(ph * parasols.length);
        parasols.forEach((cap, idx) => {
          cap.material = ph > 0.02 && idx < litN ? pHlMat : pMat;
        });
        const lh = clamp01(q.laneHl ?? 0);
        laneStrips.forEach((m, idx) => {
          m.visible = lh > 0.02 && idx < Math.ceil(lh * 6);
        });
      },
    };
  },
};
