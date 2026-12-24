// Cầu Bạch Hổ – Dã Viên – Kim Long (EP06):
//   - Cồn Dã Viên (green river islet in the middle of the Hương River)
//   - Cầu sắt Bạch Hổ (1908, original name Dã Viên): two steel truss segments crossing north (302.1 m scaled) and south (102.7 m scaled)
//   - Cầu đường bộ Dã Viên (2012, 542.5 m, 24.5 m wide): 5 spans + 6 iconic royal vọng lâu pavilions along its deck
//   - Kẻ Vạn branch stream & wooden bridge Lợi Tế / Kim Long on the north bank (-z)
import * as THREE from "three";
import { grassHD, roofHD, stoneHD } from "../engine/paint";
import { NOINK } from "../engine/ink";
import { Batch, at, beam, box, boxC, flat, glow, lam, metal, quadUp, rng, rod } from "../kit";
import { clamp01, SetParams } from "../spec";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const BH = {
  BANK_X: 155,
  ISLAND_X: -62, // Cồn Dã Viên sits closer to the south bank, so north steel segment > south segment
  RAIL_Z: -44, // Railway bridge upstream (-z)
  ROAD_Z: 28, // 2012 Road bridge downstream (+z)
  DECK: 8.6,
  BANK: 5,
} as const;

export type BachHoParams = {
  /** Highlight "rail" (Bạch Hổ 1908), "road" (Dã Viên 2012), "kimlong" (wooden/Kim Long), or "island" */
  readonly focusPart?: "rail" | "road" | "kimlong" | "island" | "none";
  /** 0 = 1990 collapsed wooden bridge Lợi Tế, 1 = rebuilt concrete Kim Long bridge */
  readonly kimLongRebuilt?: number;
  /** 0..1 show the 2012 road bridge */
  readonly showRoad?: number;
  /** 0..1 highlight the 6 vọng lâu pavilions */
  readonly pavHl?: number;
};

const hipRoof = (w: number, d: number, h: number, y: number) => {
  const g = new THREE.CylinderGeometry(0.16, Math.SQRT2 / 2, 1, 4, 1);
  g.rotateY(Math.PI / 4);
  g.scale(w, h, d);
  g.translate(0, y + h / 2, 0);
  return g;
};

const buildSteelSegment = (b: Batch, x0: number, x1: number, z: number, nSpans: number, steel: THREE.Material, stone: THREE.Material) => {
  const spanL = (x1 - x0) / nSpans;
  const deckY = BH.DECK - 0.6;
  b.add(box(x0, deckY - 0.5, z - 2.3, x1, deckY + 0.15, z + 2.3), flat("#4a4c52"));
  // Railway tracks
  for (const dz of [-0.72, 0.72]) b.add(box(x0, deckY + 0.15, z + dz - 0.08, x1, deckY + 0.34, z + dz + 0.08), steel);
  for (let i = 0; i < nSpans; i++) {
    const a = x0 + i * spanL, c = a + spanL;
    for (const s of [-1, 1]) {
      const zz = z + s * 2.25;
      // Box truss chords + diagonals
      b.add(beam([a, deckY + 0.2, zz], [a + 1.2, deckY + 6.4, zz], 0.36), steel);
      b.add(beam([c, deckY + 0.2, zz], [c - 1.2, deckY + 6.4, zz], 0.36), steel);
      b.add(beam([a + 1.2, deckY + 6.4, zz], [c - 1.2, deckY + 6.4, zz], 0.38), steel);
      const panels = 5;
      for (let k = 0; k < panels; k++) {
        const u0 = a + 1.2 + ((c - a - 2.4) * k) / panels;
        const u1 = a + 1.2 + ((c - a - 2.4) * (k + 1)) / panels;
        b.add(beam([u0, deckY + 0.2, zz], [u0, deckY + 6.4, zz], 0.2), steel);
        b.add(beam([u0, deckY + (k % 2 ? 0.2 : 6.4), zz], [u1, deckY + (k % 2 ? 6.4 : 0.2), zz], 0.18), steel);
      }
    }
    if (i > 0) b.add(boxC(a, 2.2, z, 2.8, 10.6, 6.4, 3), stone);
  }
};

export const BACH_HO: SetDef = {
  id: "bachHo",
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(1908);
    const grass = lam("grassHD", () => ({ map: grassHD() }));
    const stone = lam("bhStone", () => ({ map: stoneHD("bhStoneHD", ["#cbc3b2", "#bfb7a6", "#d5cdbc", "#b6ae9d"], "#948c7e") }));
    const steel = metal("#626d77", "bhRailSteel");
    const goldRoof = lam("roofGold", () => ({ map: roofHD("#d9a62e") }));
    const deckM = flat("#535760"), redP = flat("#a8382c"), woodM = flat("#7a5233");

    // River + Kẻ Vạn tributary carving into north bank
    G.add(ctx.water(quadUp(-BH.BANK_X - 2, BH.BANK_X + 2, -1600, 1600, 0)));
    G.add(ctx.water(quadUp(BH.BANK_X, BH.BANK_X + 190, -142, -98, 0)));

    const env = new Batch();
    // South bank
    env.add(quadUp(-1800, -BH.BANK_X, -1600, 1600, BH.BANK, 6), grass);
    env.add(box(-BH.BANK_X - 1.2, -3, -1600, -BH.BANK_X, BH.BANK, 1600, 4), stone);
    // North bank split by Kẻ Vạn stream at z = -142..-98 (with retaining walls along stream sides too)
    env.add(quadUp(BH.BANK_X, 1800, -98, 1600, BH.BANK, 6), grass);
    env.add(quadUp(BH.BANK_X, 1800, -1600, -142, BH.BANK, 6), grass);
    env.add(box(BH.BANK_X, -3, -98, BH.BANK_X + 1.2, BH.BANK, 1600, 4), stone);
    env.add(box(BH.BANK_X, -3, -1600, BH.BANK_X + 1.2, BH.BANK, -142, 4), stone);
    env.add(box(BH.BANK_X, -3, -98, BH.BANK_X + 190, BH.BANK, -96.8, 4), stone);
    env.add(box(BH.BANK_X, -3, -143.2, BH.BANK_X + 190, BH.BANK, -142, 4), stone);

    // Cồn Dã Viên lush green islet dividing the river
    const islGeo = new THREE.CylinderGeometry(36, 44, BH.BANK + 2, 16);
    islGeo.scale(0.85, 1, 4.2);
    islGeo.translate(BH.ISLAND_X, (BH.BANK - 2) / 2, 0);
    env.add(islGeo, grass);
    for (let k = 0; k < 28; k++) {
      const tx = BH.ISLAND_X + (r() - 0.5) * 44, tz = (r() - 0.5) * 210;
      if (Math.abs(tz - BH.RAIL_Z) < 10 || Math.abs(tz - BH.ROAD_Z) < 14) continue;
      env.add(rod([tx, BH.BANK, tz], [tx, BH.BANK + 3.2, tz], 0.25, 6), flat("#694a34"));
      env.add(new THREE.IcosahedronGeometry(2.6 + r() * 1.4, 0).translate(tx, BH.BANK + 5.2, tz), flat(r() < 0.5 ? "#578846" : "#6ea158"));
    }
    env.build(G);
    ctx.hills(G, { r: 980, color: "#6d9a79", seed: 23 });

    // ---- 1908 Steel Railway Bridge (Bạch Hổ, original name Dã Viên) ----
    const railG = new THREE.Group(), rb = new Batch();
    // South segment (shorter: 102.7 m represented from -155 to -86)
    buildSteelSegment(rb, -BH.BANK_X, BH.ISLAND_X - 24, BH.RAIL_Z, 2, steel, stone);
    // North segment (longer: 302.1 m represented from -38 to +155)
    buildSteelSegment(rb, BH.ISLAND_X + 24, BH.BANK_X, BH.RAIL_Z, 5, steel, stone);
    // Stone trackbed crossing the island + approach ramps on banks
    rb.add(box(BH.ISLAND_X - 24, BH.BANK - 0.2, BH.RAIL_Z - 3.2, BH.ISLAND_X + 24, BH.DECK - 0.45, BH.RAIL_Z + 3.2, 3), stone);
    for (const s of [-1, 1]) {
      const rampL = 22;
      const rg = new THREE.BoxGeometry(rampL, 0.7, 5.4);
      rg.rotateZ(-s * Math.atan2(BH.DECK - 0.6 - BH.BANK, rampL));
      rg.translate(s * (BH.BANK_X + rampL / 2), (BH.DECK - 0.6 + BH.BANK) / 2, BH.RAIL_Z);
      rb.add(rg, stone);
    }
    rb.build(railG);
    G.add(railG);

    // ---- 2012 Dã Viên Road Bridge (5 spans, wide 24.5 m deck, 6 vọng lâu pavilions!) ----
    const roadG = new THREE.Group(), db = new Batch(), glowB = new Batch();
    const rw = 16.5;
    db.add(box(-BH.BANK_X, BH.DECK - 1.5, BH.ROAD_Z - rw / 2, BH.BANK_X, BH.DECK + 0.35, BH.ROAD_Z + rw / 2, 4), deckM);
    db.add(box(-BH.BANK_X, BH.DECK - 2.3, BH.ROAD_Z - rw / 2 + 1.2, BH.BANK_X, BH.DECK - 1.5, BH.ROAD_Z + rw / 2 - 1.2, 4), stone);
    // Road bridge approach ramps from both banks
    for (const s of [-1, 1]) {
      const rampL = 26;
      const rg = new THREE.BoxGeometry(rampL, 0.85, rw);
      rg.rotateZ(-s * Math.atan2(BH.DECK - BH.BANK, rampL));
      rg.translate(s * (BH.BANK_X + rampL / 2), (BH.DECK + BH.BANK) / 2, BH.ROAD_Z);
      db.add(rg, deckM);
    }
    // Railings broken cleanly at the 3 pavilion locations (-92, 0, +92) so access to each vọng lâu is unobstructed
    const railSegs: Array<[number, number]> = [[-BH.BANK_X, -95.2], [-88.8, -3.2], [3.2, 88.8], [95.2, BH.BANK_X]];
    for (const s of [-1, 1]) {
      for (const [rx0, rx1] of railSegs) {
        db.add(box(rx0, BH.DECK + 0.35, BH.ROAD_Z + s * (rw / 2 - 0.4) - 0.25, rx1, BH.DECK + 1.1, BH.ROAD_Z + s * (rw / 2 - 0.4) + 0.25), stone);
      }
    }
    // River piers + mid-island pier + 6 cantilevered vọng lâu pavilion platforms solidly tied to road edge & pier cap
    const pierXs = [-92, -32, 0, 32, 92];
    for (const px of pierXs) {
      db.add(boxC(px, 2.5, BH.ROAD_Z, 3.6, 10.6, rw + 1.2, 3), stone);
    }
    const pavXs = [-92, 0, 92];
    const pavHlMeshes: THREE.Mesh[] = [];
    const pavHlMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f6c445").multiplyScalar(1.7), transparent: true, opacity: 0.72 });
    for (const px of pavXs) {
      for (const s of [-1, 1]) {
        const pz = BH.ROAD_Z + s * (rw / 2 + 2.8);
        const m = at(px, BH.DECK + 0.3, pz);
        // Connector slab bridging pavilion seamlessly into main deck (eliminates 0.10m air gap)
        db.add(boxC(0, -0.5, -s * 1.1, 6.4, 1.3, 8.4, 2), stone, m);
        // Supporting pier corbel beneath outer edge
        db.add(rod([0, -BH.DECK - 0.3, 0], [0, -0.5, 0], 1.1, 8), stone, m);
        for (const cx of [-2.3, 2.3]) for (const cz of [-2.3, 2.3]) {
          db.add(rod([cx, 0.1, cz], [cx, 4.4, cz], 0.24, 6), redP, m);
        }
        db.add(hipRoof(8.0, 8.0, 2.4, 4.2), goldRoof, m);
        db.add(boxC(0, 6.3, 0, 3.4, 1.1, 3.4), redP, m); // recessed upper neck supporting upper roof tier
        db.add(hipRoof(4.8, 4.8, 1.7, 6.5), goldRoof, m);
        db.add(rod([0, 3.5, 0], [0, 4.8, 0], 0.05, 5), flat("#3d414c"), m); // lantern cord
        glowB.add(new THREE.SphereGeometry(0.42, 6, 4).translate(0, 3.5, 0), glow("#ffd97d", 3.2), m);
        const hm = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 7.2), pavHlMat);
        hm.position.set(px, BH.DECK + 0.5, pz);
        hm.layers.set(NOINK);
        hm.visible = false;
        roadG.add(hm);
        pavHlMeshes.push(hm);
      }
    }
    db.build(roadG);
    const pavGlow = new THREE.Group();
    glowB.build(pavGlow, { cast: false, receive: false });
    roadG.add(pavGlow);
    G.add(roadG);

    // ---- Sông Kẻ Vạn wooden bridge (Lợi Tế, collapsed 1990) & rebuilt Kim Long bridge (local origin at center for pivot) ----
    const klX = BH.BANK_X + 34, klZ = -120;
    const woodG = new THREE.Group(), wb = new Batch();
    wb.add(box(-4, -0.1, -24, 4, 0.5, 24, 3), woodM);
    for (const s of [-1, 1]) wb.add(box(s * 3.8, 0.5, -24, s * 4.0, 1.4, 24), woodM);
    for (const z of [-12, 0, 12]) for (const sx of [-3, 3]) wb.add(rod([sx, -BH.BANK - 1, z], [sx, 0, z], 0.35, 6), woodM);
    wb.build(woodG);
    woodG.position.set(klX, BH.BANK, klZ);
    G.add(woodG);

    const klG = new THREE.Group(), kb = new Batch();
    kb.add(box(-5.5, -0.3, -25, 5.5, 0.65, 25, 3), stone);
    for (const s of [-1, 1]) kb.add(box(s * 5.2, 0.65, -25, s * 5.6, 1.6, 25), metal("#dde2e6", "klRail"));
    for (const z of [-14, 0, 14]) kb.add(boxC(0, -BH.BANK / 2, z, 9.5, BH.BANK, 2.0, 2), stone);
    kb.build(klG);
    klG.position.set(klX, BH.BANK, klZ);
    G.add(klG);

    // Subtle low focus highlight strip hugging the deck/ground so camera never enters a tinted box
    const hlBox = (w: number, d: number, x: number, y: number, z: number, color: string) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.25), transparent: true, opacity: 0.2, depthWrite: false });
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.4, d), mat);
      m.position.set(x, y, z);
      m.layers.set(NOINK);
      m.visible = false;
      G.add(m);
      return m;
    };
    const hlRail = hlBox(BH.BANK_X * 2 + 2, 6.4, 0, BH.DECK - 0.1, BH.RAIL_Z, "#e0533f");
    const hlRoad = hlBox(BH.BANK_X * 2 + 2, rw + 2, 0, BH.DECK + 0.2, BH.ROAD_Z, "#f6c445");
    const hlKL = hlBox(12, 50, klX, BH.BANK + 0.4, klZ, "#17a2a2");
    const hlIsl = hlBox(60, 200, BH.ISLAND_X, BH.BANK + 0.3, 0, "#50d27a");

    return {
      group: G,
      fogScale: 3.6,
      update: (t: number, p: SetParams, _cam, light) => {
        const q = p as BachHoParams;
        const sr = clamp01(q.showRoad ?? 1);
        roadG.visible = sr > 0.02;
        roadG.position.y = (sr - 1) * 14;
        pavGlow.visible = light === "night" || light === "golden";

        const rebuilt = clamp01(q.kimLongRebuilt ?? 1);
        woodG.visible = rebuilt < 0.5;
        woodG.rotation.x = rebuilt > 0.05 && rebuilt < 0.5 ? rebuilt * 0.25 : 0;
        klG.visible = rebuilt >= 0.5;

        const fp = q.focusPart ?? "none";
        hlRail.visible = fp === "rail";
        hlRoad.visible = fp === "road";
        hlKL.visible = fp === "kimlong";
        hlIsl.visible = fp === "island";

        const ph = clamp01(q.pavHl ?? 0);
        pavHlMeshes.forEach((m, i) => {
          m.visible = ph > 0.02 && i < Math.ceil(ph * pavHlMeshes.length);
          m.scale.setScalar(1 + 0.06 * Math.sin(t * 6 + i));
        });
      },
    };
  },
};
