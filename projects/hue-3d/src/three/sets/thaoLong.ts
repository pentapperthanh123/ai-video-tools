// Cầu – đập Thảo Long (EP07): 571 m long bridge seated atop a 15-bay saltwater barrier dam (31.5 m per gate).
// Params control: gatesClosed (0..1), newGates (highlight 6 replaced gates in bright gold),
// overhaulGates (highlight 9 overhauled gates in cyan), saltSurge (0..1 coastal wave push on +z seaward side).
import * as THREE from "three";
import { grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, beam, box, boxC, flat, lam, metal, quadUp, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const TL = {
  BAYS: 15,
  BAY_W: 16, // 15 * 16 = 240 m toon-scaled (represents 571 m real bridge)
  X0: -120,
  BANK_X: 128,
  BANK: 5,
  DECK: 9.2,
} as const;

export type ThaoLongParams = {
  /** 0 = gates raised high, 1 = gates slammed shut blocking saltwater */
  readonly gatesClosed?: number;
  /** 0..1 highlight the 6 brand-new gates (bays 0..5) in gold */
  readonly newGates?: number;
  /** 0..1 highlight the 9 overhauled gates (bays 6..14) in teal */
  readonly overhaulGates?: number;
  /** 0..1 show surging salty tide on the seaward (+z) side vs calm freshwater (-z) */
  readonly saltSurge?: number;
};

export const THAO_LONG: SetDef = {
  id: "thaoLong",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group();
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const conc = lam("tlConc", () => ({ map: stoneHD("tlConcHD", ["#d2cdc2", "#c8c2b6", "#dcd7cc", "#beb8ac"], "#9a9488") }));
    const steel = metal("#4f6170", "tlSteel");
    const gateM = metal("#2d7ea1", "tlGate");
    const deckM = flat("#53575f"), railM = metal("#dbe1e7", "tlRail");

    // Base water + freshwater/saltwater color overlays
    G.add(ctx.water(quadUp(-TL.BANK_X - 2, TL.BANK_X + 2, -1600, 1600, 0)));
    const saltMat = new THREE.MeshBasicMaterial({ color: "#1d5d82", transparent: true, opacity: 0.48, depthWrite: false });
    const saltPlane = new THREE.Mesh(quadUp(-TL.BANK_X, TL.BANK_X, 0, 520, 0.24), saltMat);
    saltPlane.layers.set(NOINK);
    G.add(saltPlane);

    const freshMat = new THREE.MeshBasicMaterial({ color: "#43b57f", transparent: true, opacity: 0.42, depthWrite: false });
    const freshPlane = new THREE.Mesh(quadUp(-TL.BANK_X, TL.BANK_X, -520, 0, 0.16), freshMat);
    freshPlane.layers.set(NOINK);
    G.add(freshPlane);

    // Banks
    const env = new Batch();
    for (const s of [-1, 1]) {
      const xa = s * TL.BANK_X, xb = s * 1800;
      env.add(quadUp(Math.min(xa, xb), Math.max(xa, xb), -1600, 1600, TL.BANK, 6), grass);
      env.add(box(Math.min(xa, xa + s * 1.4), -3, -1600, Math.max(xa, xa + s * 1.4), TL.BANK, 1600, 4), conc);
    }
    env.build(G);
    ctx.hills(G, { r: 950, color: "#689378", seed: 31 });

    // Dam piers, bridge roadway, approach ramps, supported railings & overhead gantry crane beam
    const dam = new Batch();
    dam.add(box(TL.X0 - 8, TL.DECK - 1.1, -5.2, -TL.X0 + 8, TL.DECK + 0.3, 5.2, 4), deckM);
    for (const s of [-1, 1]) {
      const rampL = 22;
      const rg = new THREE.BoxGeometry(rampL, 0.85, 10.4);
      rg.rotateZ(-s * Math.atan2(TL.DECK - TL.BANK, rampL));
      rg.translate(s * (TL.BANK_X + rampL / 2), (TL.DECK + TL.BANK) / 2, 0);
      dam.add(rg, deckM);
      dam.add(box(TL.X0 - 8, TL.DECK + 0.9, s * 5.0 - 0.1, -TL.X0 + 8, TL.DECK + 1.15, s * 5.0 + 0.1), railM);
      for (let x = TL.X0 - 8; x <= -TL.X0 + 8; x += 4) {
        dam.add(rod([x, TL.DECK + 0.25, s * 5.0], [x, TL.DECK + 1.1, s * 5.0], 0.07, 5), railM);
      }
    }
    for (let i = 0; i <= TL.BAYS; i++) {
      const x = TL.X0 + i * TL.BAY_W;
      dam.add(boxC(x, 3.8, 0, 2.4, 11.4, 12.6, 3), conc);
      // Tall concrete hydraulic control portal rising at both z=-4.8 & z=+4.4 bridging cleanly across gates
      dam.add(boxC(x, TL.DECK + 2.8, 4.4, 1.8, 5.2, 2.1, 2), conc);
      dam.add(boxC(x, TL.DECK + 2.8, -4.4, 1.6, 5.2, 1.6, 2), conc);
      dam.add(beam([x, TL.DECK + 5.6, -4.6], [x, TL.DECK + 5.6, 4.6], 1.1, 1.1), steel);
      dam.add(boxC(x, TL.DECK + 5.6, 4.4, 2.3, 0.5, 2.5, 2), steel);
    }
    // Continuous longitudinal gantry hoist beam running at y = TL.DECK + 5.6 directly above gate center (z = 0)
    dam.add(box(TL.X0 - 1, TL.DECK + 5.2, -0.7, -TL.X0 + 1, TL.DECK + 6.0, 0.7), steel);
    dam.build(G);

    // 15 movable steel sluice gates (overlap pier guide slots) + moving hoist rods attached to gantry
    const gates: THREE.Mesh[] = [];
    const liftRods: THREE.Mesh[] = [];
    const newFrames: THREE.Mesh[] = [];
    const ovFrames: THREE.Mesh[] = [];
    const newMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.7), transparent: true, opacity: 0.85 });
    const ovMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#29d4c5").multiplyScalar(1.6), transparent: true, opacity: 0.85 });
    const gateGeo = new THREE.BoxGeometry(TL.BAY_W - 2.0, 6.2, 0.9);
    const frameGeo = new THREE.BoxGeometry(TL.BAY_W - 2.2, 0.55, 11.6);

    for (let i = 0; i < TL.BAYS; i++) {
      const cx = TL.X0 + (i + 0.5) * TL.BAY_W;
      const gMesh = new THREE.Mesh(gateGeo, gateM);
      gMesh.position.set(cx, 6.2, 0);
      gMesh.castShadow = true;
      G.add(gMesh);
      gates.push(gMesh);

      const fm = new THREE.Mesh(frameGeo, i < 6 ? newMat : ovMat);
      fm.position.set(cx, TL.DECK + 0.45, 0);
      fm.layers.set(NOINK);
      fm.visible = false;
      G.add(fm);
      if (i < 6) newFrames.push(fm);
      else ovFrames.push(fm);

      // Lifting rod unit length (1 m tall), dynamically scaled from gate top up to overhead gantry at TL.DECK + 5.6
      const rodMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1, 6), steel);
      rodMesh.position.set(cx, TL.DECK + 5.6, 0);
      G.add(rodMesh);
      liftRods.push(rodMesh);
    }

    // Also add subtle wave barrier wall mesh when salt surges
    const waveMat = new THREE.MeshBasicMaterial({ color: "#58b8e0", transparent: true, opacity: 0.65 });
    const waveWall = new THREE.Mesh(new THREE.BoxGeometry(TL.BAYS * TL.BAY_W, 2.2, 8), waveMat);
    waveWall.position.set(0, 1.1, 16);
    waveWall.layers.set(NOINK);
    waveWall.visible = false;
    G.add(waveWall);

    return {
      group: G,
      fogScale: 3.4,
      update: (t: number, p: SetParams) => {
        const q = p as ThaoLongParams;
        const closed = clamp01(q.gatesClosed ?? 0.5);
        gates.forEach((m, i) => {
          // Stagger subtly during drop/raise and stretch hoist rod smoothly between gate top and gantry beam
          const local = clamp01((closed - i * 0.015) / 0.78);
          m.position.y = 6.2 - local * 4.4;
          const gateTop = m.position.y + 3.05;
          const gantryTop = TL.DECK + 5.65;
          const span = Math.max(0.2, gantryTop - gateTop);
          liftRods[i].scale.y = span;
          liftRods[i].position.y = gateTop + span * 0.5;
        });

        const surge = clamp01(q.saltSurge ?? 0);
        saltPlane.visible = surge > 0.02;
        saltMat.opacity = 0.25 + 0.35 * surge;
        freshPlane.visible = surge > 0.02;
        freshMat.opacity = 0.2 + 0.28 * surge;
        waveWall.visible = surge > 0.1;
        waveWall.position.z = closed > 0.6 ? 10.5 + 1.4 * Math.sin(t * 4) : 10 - 16 * (1 - closed);
        waveMat.opacity = 0.55 * surge;

        const ng = clamp01(q.newGates ?? 0);
        newFrames.forEach((m, i) => { m.visible = ng > 0.02 && i < Math.ceil(ng * 6); });
        const og = clamp01(q.overhaulGates ?? 0);
        ovFrames.forEach((m, i) => { m.visible = og > 0.02 && i < Math.ceil(og * 9); });
      },
    };
  },
};
