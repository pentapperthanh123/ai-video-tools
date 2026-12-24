// Cầu Phú Xuân ("Cầu Mới", 1970): 374.65 m long, 17 m wide concrete box-girder bridge over the Hương River.
// Includes optional 1968 temporary floating pontoon bridge (`pontoon: 0..1`) beside or replacing the concrete deck.
// World axes: +x = north, +y = up, +z = east (upstream -z).
import * as THREE from "three";
import { cobbleHD, grassHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, box, boxC, flat, glow, lam, metal, quadUp, rng, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const PX = {
  X0: -120,
  X1: 120,
  BANK_X: 128,
  BANK: 5,
  DECK: 8.6,
  W: 11.4, // toon-scaled representation of the wide 17 m deck
} as const;

export type PhuXuanParams = {
  /** 0 = hidden, 1 = concrete 1970 bridge visible */
  readonly bridge?: number;
  /** 0 = hidden, 1 = 1968 temporary floating pontoon bridge visible */
  readonly pontoon?: number;
  /** 0..1 golden glow highlight strip along the bridge deck */
  readonly hl?: number;
  /** 0..1 show subtle streetlamps at dusk/night */
  readonly lamps?: number;
};

export const PHU_XUAN: SetDef = {
  id: "phuXuan",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1970);
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const road = lam("cobble", () => ({ map: cobbleHD() }));
    const wall = lam("embank", () => ({ map: stoneHD("embHD") }));
    const conc = lam("pxConc", () => ({ map: stoneHD("pxConcHD", ["#d9d4c9", "#cfc9bd", "#e2ddd2", "#c5bfb3"], "#9e988c") }));
    const asphalt = flat("#4d5159"), lineM = flat("#f6f0de"), railM = metal("#d4dade", "pxRail");
    const steelM = metal("#6c7682", "pxSteel"), drumM = flat("#755233"), plankM = flat("#a88659");

    // River and banks
    G.add(ctx.water(quadUp(-PX.BANK_X - 1, PX.BANK_X + 1, -1600, 1600, 0)));
    const sb = new Batch();
    for (const s of [-1, 1]) {
      const xa = s * PX.BANK_X, xb = s * 1800;
      sb.add(quadUp(Math.min(xa, xb), Math.max(xa, xb), -1600, 1600, PX.BANK, 6), grass);
      sb.add(box(Math.min(xa, xa + s * 0.8), -3, -1600, Math.max(xa, xa + s * 0.8), PX.BANK, 1600, 4), wall);
      sb.add(quadUp(Math.min(s * (PX.BANK_X + 2), s * (PX.BANK_X + 14)), Math.max(s * (PX.BANK_X + 2), s * (PX.BANK_X + 14)), -1600, 1600, PX.BANK + 0.04, 3), road);
      // Trees along the wide boulevard
      for (let z = -340; z <= 340; z += 18 + r() * 8) {
        if (Math.abs(z) < 15) continue;
        const x = s * (PX.BANK_X + 18 + r() * 6), sc = 1.4 + r() * 0.5;
        sb.add(rod([x, PX.BANK, z], [x, PX.BANK + 2.8 * sc, z], 0.24 * sc, 6), flat("#694a34"));
        const leaf = new THREE.IcosahedronGeometry(2.1 * sc, 0);
        leaf.translate(x, PX.BANK + 4.4 * sc, z);
        sb.add(leaf, flat(r() < 0.5 ? "#578447" : "#6b9954"));
      }
      // City blocks beyond the riverside park
      for (let k = 0; k < 42; k++) {
        const x = s * (PX.BANK_X + 42 + r() * 260), z = (r() - 0.5) * 680;
        if (Math.abs(z) < 18) continue;
        const w = 10 + r() * 12, d = 10 + r() * 14, h = 6 + r() * 14;
        sb.add(boxC(x, PX.BANK + h / 2, z, w, h, d), flat(["#e8dcc4", "#dfd0b4", "#cfbfa4", "#ece3d2"][Math.floor(r() * 4)]));
      }
    }
    sb.build(G);
    ctx.hills(G, { r: 950, color: "#6d9877", seed: 19 });

    // ---- 1970 Concrete Bridge (6 river piers, wide 17m-style roadway + 4 lane dividers + sidewalks) ----
    const bridgeG = new THREE.Group(), bb = new Batch(), lampB = new Batch();
    // Approach ramps
    for (const s of [-1, 1]) {
      const rg = new THREE.BoxGeometry(36, 0.9, PX.W + 2.8);
      rg.rotateZ(-s * Math.atan2(PX.DECK - PX.BANK, 36));
      rg.translate(s * (PX.BANK_X + 18), (PX.DECK + PX.BANK) / 2, 0);
      bb.add(rg, asphalt);
      bb.add(box(Math.min(s * 120, s * (PX.BANK_X + 2)), -3, -PX.W / 2 - 2, Math.max(s * 120, s * (PX.BANK_X + 2)), PX.DECK - 0.2, PX.W / 2 + 2, 3), conc);
    }
    // Box girder deck
    bb.add(box(PX.X0, PX.DECK - 1.7, -PX.W / 2, PX.X1, PX.DECK - 0.2, PX.W / 2, 4), conc);
    bb.add(box(PX.X0, PX.DECK - 0.2, -PX.W / 2 - 1.4, PX.X1, PX.DECK + 0.25, PX.W / 2 + 1.4), asphalt);
    // Raised sidewalks & concrete parapets
    for (const s of [-1, 1]) {
      const z0 = s * (PX.W / 2 + 0.1), z1 = s * (PX.W / 2 + 1.4);
      bb.add(box(PX.X0, PX.DECK + 0.25, Math.min(z0, z1), PX.X1, PX.DECK + 0.48, Math.max(z0, z1), 3), conc);
      bb.add(box(PX.X0, PX.DECK + 1.15, s * (PX.W / 2 + 1.32) - 0.1, PX.X1, PX.DECK + 1.35, s * (PX.W / 2 + 1.32) + 0.1), railM);
      for (let x = PX.X0; x <= PX.X1; x += 6) {
        bb.add(boxC(x, PX.DECK + 0.85, s * (PX.W / 2 + 1.32), 0.26, 0.82, 0.26), conc);
      }
      // Curved modern streetlamps
      for (let x = PX.X0 + 18; x < PX.X1; x += 36) {
        const lz = s * (PX.W / 2 + 1.1);
        bb.add(rod([x, PX.DECK + 0.4, lz], [x, PX.DECK + 6.2, lz], 0.11, 6), steelM);
        bb.add(rod([x, PX.DECK + 6.2, lz], [x, PX.DECK + 6.4, lz - s * 1.4], 0.08, 6), steelM);
        lampB.add(boxC(x, PX.DECK + 6.3, lz - s * 1.45, 0.65, 0.28, 0.4), glow("#ffe6a8", 3.2));
      }
    }
    // Road markings (dashed center + lane dividers)
    for (let x = PX.X0 + 4; x < PX.X1 - 4; x += 10) {
      bb.add(boxC(x, PX.DECK + 0.28, 0, 5.2, 0.04, 0.24), flat("#f5c842"));
      for (const lz of [-2.8, 2.8]) bb.add(boxC(x, PX.DECK + 0.28, lz, 4.0, 0.04, 0.14), lineM);
    }
    // 6 robust tapered concrete piers across the river with upstream/downstream cutwaters
    for (let i = 1; i <= 6; i++) {
      const x = PX.X0 + (i * (PX.X1 - PX.X0)) / 7;
      bb.add(boxC(x, 2.4, 0, 2.8, 9.8, PX.W - 0.6, 3), conc);
      bb.add(boxC(x, PX.DECK - 2.1, 0, 4.4, 1.0, PX.W + 0.8, 3), conc);
      for (const s of [-1, 1]) {
        const nose = new THREE.CylinderGeometry(1.4, 1.6, 9.8, 3);
        nose.rotateY(s > 0 ? 0 : Math.PI);
        nose.translate(x, 2.4, s * ((PX.W - 0.6) / 2 + 0.25));
        bb.add(nose, conc);
      }
    }
    // Vehicles seated with wheels flush on road deck (asphalt top = PX.DECK + 0.25)
    const carColors = ["#d9534f", "#3a7bd5", "#f6c445", "#eef2f5", "#2f8a4f"];
    const carSpecs: Array<[number, number, number]> = [[-82, -1.6, 0], [-28, 1.5, 1], [14, -4.1, 2], [58, 3.8, 3], [92, -1.6, 4]];
    const tireM = flat("#24262b");
    for (const [cx, cz, ci] of carSpecs) {
      for (const wx of [-1.25, 1.25]) for (const wz of [-0.78, 0.78]) {
        const wg = new THREE.CylinderGeometry(0.28, 0.28, 0.24, 10);
        wg.rotateX(Math.PI / 2);
        wg.translate(cx + wx, PX.DECK + 0.51, cz + wz);
        bb.add(wg, tireM);
      }
      bb.add(boxC(cx, PX.DECK + 0.88, cz, 4.1, 0.76, 1.85), flat(carColors[ci]));
      bb.add(boxC(cx - 0.2, PX.DECK + 1.50, cz, 2.2, 0.56, 1.62), flat("#dfe9f2"));
    }
    bb.build(bridgeG);
    const lampG = new THREE.Group();
    lampB.build(lampG, { cast: false, receive: false });
    bridgeG.add(lampG);
    G.add(bridgeG);

    // ---- 1968 Temporary Pontoon Bridge (sits low on water at z = 22, ramps sloping up cleanly onto banks) ----
    const ponG = new THREE.Group(), pb = new Batch();
    const pz = 22;
    pb.add(box(-118, 1.15, pz - 2.6, 118, 1.55, pz + 2.6, 3), plankM);
    for (const s of [-1, 1]) {
      pb.add(box(-118, 2.1, pz + s * 2.5, 118, 2.25, pz + s * 2.65), steelM);
      // Connecting shore ramps sloping UP from pontoon (x=±118, y=1.35) to river bank (x=±134, y=5.0)
      const rampLen = Math.hypot(16, PX.BANK - 1.35);
      const rg = new THREE.BoxGeometry(rampLen, 0.45, 5.2);
      rg.rotateZ(s * Math.atan2(PX.BANK - 1.35, 16));
      rg.translate(s * 126, (PX.BANK + 1.35) / 2, pz);
      pb.add(rg, plankM);
    }
    for (let x = -PX.BANK_X + 10; x <= PX.BANK_X - 10; x += 12) {
      // Twin steel pontoon drums floating under the plank deck
      for (const dz of [-1.8, 1.8]) {
        const cyl = new THREE.CylinderGeometry(0.95, 0.95, 5.2, 10);
        cyl.rotateX(Math.PI / 2);
        cyl.translate(x, 0.35, pz + dz);
        pb.add(cyl, drumM);
      }
      pb.add(rod([x, 1.55, pz - 2.55], [x, 2.25, pz - 2.55], 0.08, 6), steelM);
      pb.add(rod([x, 1.55, pz + 2.55], [x, 2.25, pz + 2.55], 0.08, 6), steelM);
    }
    pb.build(ponG);
    ponG.visible = false;
    G.add(ponG);

    // Highlight strip on deck
    const hlMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.65), transparent: true, opacity: 0.78 });
    const hlStrip = new THREE.Mesh(new THREE.BoxGeometry(PX.X1 - PX.X0, 0.14, PX.W + 3.0), hlMat);
    hlStrip.position.set(0, PX.DECK + 0.36, 0);
    hlStrip.layers.set(NOINK);
    hlStrip.visible = false;
    G.add(hlStrip);

    return {
      group: G,
      fogScale: 3.2,
      update: (t: number, p: SetParams, _cam, light) => {
        const q = p as PhuXuanParams;
        const bk = clamp01(q.bridge ?? 1);
        bridgeG.visible = bk > 0.01;
        bridgeG.position.y = (bk - 1) * 14;

        const pk = clamp01(q.pontoon ?? 0);
        ponG.visible = pk > 0.01;
        ponG.position.y = (pk - 1) * 4 + 0.12 * Math.sin(t * 2.1);

        const hk = clamp01(q.hl ?? 0);
        hlStrip.visible = hk > 0.02;
        hlMat.opacity = hk * (0.6 + 0.18 * Math.sin(t * 5));

        lampG.visible = (q.lamps ?? (light === "night" || light === "golden" ? 1 : 0)) > 0.2;
      },
    };
  },
};
