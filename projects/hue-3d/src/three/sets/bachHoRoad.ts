// The road bridge of ep06 (opened in 2012): five haunched concrete spans, six watch pavilions with curled Huế roofs, and the
// parts that build it up in front of the camera: piers rise, spans come down one after the other, pavilions follow.
import * as THREE from "three";
import { Batch, at, beam, box, boxC, figure, flat, metal, rod } from "../kit";
import { traffic } from "../props";
import { clamp01, ramp } from "../spec";
import { ASPHALT, concM, hueRoof, PAVE, perTile, roofM, roofRibs, stoneM } from "./bachHoKit";

/** TOP = asphalt, WALK = top of the pavements (|z - Z| from LANE to EDGE); the ramps come down to the bank at x = +-RAMP */
export const ROAD = { Z: 28, X: 149, SPANS: 5, TOP: 9, WALK: 9.24, LANE: 6.1, EDGE: 8.6, RAMP: 236 } as const;
export const roadPierX = [-89.4, -29.8, 29.8, 89.4] as const;
/** the six pavilions, counted along the +z side from the south, then along the -z side */
export const PAVILIONS: ReadonlyArray<readonly [number, number]> = [[-89.4, 1], [0, 1], [89.4, 1], [-89.4, -1], [0, -1], [89.4, -1]];
export const pavilionTop = (i: number): readonly [number, number, number] => [PAVILIONS[i][0], ROAD.WALK + 8.4, ROAD.Z + PAVILIONS[i][1] * 11.6];

const RED = "#b5382b", GOLD = "#e6ae3c";
/** one pavilion in its own frame: platform centre at the origin, +z = away from the road */
const pavilion = (b: Batch, m: THREE.Matrix4) => {
  const red = flat(RED), gold = flat(GOLD), base = concM(), tile = roofM("#e0a92f"), up = (y: number) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, 0));
  b.add(boxC(0, -0.2, -0.1, 7.2, 0.4, 6.8), base, m).add(boxC(0, -0.62, -0.1, 6.5, 0.45, 6.2), base, m);
  for (const s of [-1, 1]) b.add(beam([s * 2.5, -0.75, 2.6], [s * 2.5, -2.7, -3.3], 0.5, 0.45), base, m);
  for (const [cx, cz] of [[-2.55, -2.3], [2.55, -2.3], [-2.55, 2.3], [2.55, 2.3]] as const) b.add(rod([cx, 0, cz], [cx, 3.75, cz], 0.21, 12), red, m).add(boxC(cx, 0.16, cz, 0.66, 0.32, 0.66), base, m).add(boxC(cx, 3.5, cz, 0.56, 0.24, 0.56), gold, m);
  // balustrade on the three open sides
  const fence = (x0: number, z0: number, x1: number, z1: number) => { b.add(beam([x0, 0.95, z0], [x1, 0.95, z1], 0.16), red, m).add(beam([x0, 0.25, z0], [x1, 0.25, z1], 0.14), red, m); const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.55); for (let i = 1; i < n; i++) b.add(boxC(x0 + ((x1 - x0) * i) / n, 0.6, z0 + ((z1 - z0) * i) / n, 0.1, 0.66, 0.1), gold, m); };
  fence(-2.55, 3.05, 2.55, 3.05); for (const s of [-1, 1]) fence(s * 3.3, -2.6, s * 3.3, 3.05);
  for (const [cx, cz] of [[-3.3, 3.05], [3.3, 3.05], [-3.3, -2.7], [3.3, -2.7]] as const) b.add(boxC(cx, 0.6, cz, 0.36, 1.2, 0.36), red, m).add(new THREE.SphereGeometry(0.2, 10, 8).translate(cx, 1.34, cz), gold, m);
  for (const s of [-1, 1]) { b.add(boxC(0, 3.45, s * 2.3, 5.4, 0.32, 0.26), red, m).add(boxC(s * 2.55, 3.45, 0, 0.26, 0.32, 4.8), red, m).add(boxC(0, 3.1, s * 2.3, 4.7, 0.3, 0.08), gold, m).add(boxC(s * 2.55, 3.1, 0, 0.08, 0.3, 4.2), gold, m); }
  b.add(hueRoof(8.0, 7.6, 2.0, { lift: 0.75 }), tile, up(3.62)); roofRibs(b, 8.0, 7.6, 2.0, gold, up(3.62), { lift: 0.75, r: 0.13 });
  b.add(boxC(0, 5.3, 0, 2.7, 1.2, 2.5), red, m); for (const s of [-1, 1]) b.add(boxC(0, 5.3, s * 1.27, 1.7, 0.6, 0.06), gold, m).add(boxC(s * 1.37, 5.3, 0, 0.06, 0.6, 1.5), gold, m);
  b.add(hueRoof(4.9, 4.6, 1.55, { lift: 0.6 }), tile, up(5.82)); roofRibs(b, 4.9, 4.6, 1.55, gold, up(5.82), { lift: 0.6, r: 0.11 });
  b.add(rod([0, 7.3, 0], [0, 7.9, 0], 0.12, 8), gold, m).add(new THREE.SphereGeometry(0.3, 12, 10).translate(0, 7.78, 0), gold, m).add(new THREE.ConeGeometry(0.13, 0.6, 10).translate(0, 8.3, 0), gold, m);
};

const spanLen = (2 * ROAD.X) / ROAD.SPANS;
/** height of the road surface at x: level on the bridge, then down the ramps */
export const roadY = (x: number, bank: number) => { const a = Math.abs(x), k = clamp01((a - ROAD.X) / (ROAD.RAMP - ROAD.X)); return ROAD.TOP + (bank + 0.08 - ROAD.TOP) * k; };

export const buildRoad = (bank: number) => {
  const G = new THREE.Group(), conc = concM(), asph = flat(ASPHALT), pave = flat(PAVE), line = flat("#f4f1e6"), hand = metal("#e6ebef", "bhRailHand"), Z = ROAD.Z, piers: THREE.Group[] = [], spans: THREE.Group[] = [], ropes: THREE.Group[] = [], pavs: THREE.Group[] = [];
  roadPierX.forEach((x) => {
    const g = new THREE.Group(), b = new Batch();
    b.add(boxC(x, 1.6, Z, 2.4, 9.4, 9.2, 3), conc).add(boxC(x, 6.35, Z, 3.4, 0.7, 11.2), conc).add(boxC(x, -0.1, Z, 5.4, 1.2, 13.5), conc);
    b.build(g); G.add(g); piers.push(g);
  });
  const lampB = new Batch(), lampG = new THREE.Group();
  for (let i = 0; i < ROAD.SPANS; i++) {
    const g = new THREE.Group(), b = new Batch(), x0 = -ROAD.X + i * spanLen + 0.08, x1 = x0 + spanLen - 0.16, L = x1 - x0;
    const sh = new THREE.Shape(); sh.moveTo(x0, 8.74); sh.lineTo(x0, 6.75); sh.quadraticCurveTo(x0 + L / 2, 8.5, x1, 6.75); sh.lineTo(x1, 8.74); sh.closePath();
    b.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: 10.4, bevelEnabled: false, curveSegments: 14 }), 4).translate(0, 0, Z - 5.2), conc);
    b.add(box(x0, 8.62, Z - ROAD.EDGE, x1, 8.86, Z + ROAD.EDGE), conc).add(box(x0, 8.86, Z - ROAD.LANE, x1, ROAD.TOP, Z + ROAD.LANE), asph);
    for (const s of [-1, 1]) {
      b.add(box(x0, 8.86, s > 0 ? Z + ROAD.LANE : Z - ROAD.EDGE, x1, ROAD.WALK, s > 0 ? Z + ROAD.EDGE : Z - ROAD.LANE), pave);
      const zr = Z + s * (ROAD.EDGE - 0.16), gap = (x: number) => PAVILIONS.some(([px]) => Math.abs(x - px) < 3.5);
      const cuts = [x0, ...PAVILIONS.filter(([px, q]) => q === s && px > x0 - 3 && px < x1 + 3).flatMap(([px]) => [px - 3.5, px + 3.5]), x1];
      for (let k = 0; k + 1 < cuts.length; k += 2) if (cuts[k + 1] > cuts[k]) for (const y of [ROAD.WALK + 0.55, ROAD.WALK + 0.98]) b.add(rod([Math.max(x0, cuts[k]), y, zr], [Math.min(x1, cuts[k + 1]), y, zr], y > 10 ? 0.07 : 0.045, 7), hand);
      for (let x = x0 + 0.4; x < x1; x += 2.95) if (!gap(x)) b.add(boxC(x, ROAD.WALK + 0.48, zr, 0.2, 0.96, 0.2), conc);
      for (const u of [0.26, 0.74]) { // street lamps lean over the road
        const x = x0 + u * L; if (gap(x) || Math.abs(x) < 20) continue; // the pavilions in the middle stand free of posts
        lampB.add(rod([x, ROAD.WALK, zr - s * 0.35], [x, 16.6, zr - s * 0.35], 0.1, 8), metal("#48505c", "bhLamp")).add(rod([x, 16.5, zr - s * 0.35], [x, 17.2, zr - s * 2.6], 0.07, 6), metal("#48505c", "bhLamp")).add(boxC(x, 17.18, zr - s * 2.9, 0.42, 0.16, 1.0), flat("#f6ecd0"));
      }
    }
    for (let x = x0 + 1; x < x1 - 2; x += 5.6) for (const s of [-1, 1]) b.add(box(x, ROAD.TOP, Z + s * 3.1 - 0.09, x + 2.6, ROAD.TOP + 0.035, Z + s * 3.1 + 0.09), line);
    for (const s of [-1, 1]) b.add(box(x0, ROAD.TOP, Z + s * 0.22 - 0.07, x1, ROAD.TOP + 0.035, Z + s * 0.22 + 0.07), flat("#f2c230"));
    b.build(g); G.add(g); spans.push(g);
    const rp = new THREE.Group(), rb = new Batch();
    for (const x of [x0 + 7, x1 - 7]) for (const s of [-1, 1]) rb.add(rod([x, ROAD.WALK, Z + s * 7.4], [x, 96, Z + s * 7.4], 0.07, 6), flat("#3a4048")).add(boxC(x, ROAD.WALK + 0.3, Z + s * 7.4, 0.7, 0.6, 0.7), flat("#e0a92f"));
    rb.build(rp); g.add(rp); ropes.push(rp);
  }
  lampB.build(lampG); G.add(lampG);
  PAVILIONS.forEach(([x, s]) => { const g = new THREE.Group(), b = new Batch(); pavilion(b, at(x, ROAD.WALK, Z + s * 11.9, s > 0 ? 0 : Math.PI)); b.build(g); G.add(g); pavs.push(g); });
  // abutments and ramps
  const rb = new Batch(), rampG = new THREE.Group();
  for (const s of [-1, 1]) {
    rb.add(box(Math.min(s * 147.6, s * 153), -3, Z - 8.4, Math.max(s * 147.6, s * 153), 8.6, Z + 8.4, 4), stoneM());
    const sh = new THREE.Shape([[s * ROAD.X, bank - 1.5], [s * ROAD.X, 8.84], [s * ROAD.RAMP, bank + 0.02], [s * ROAD.RAMP, bank - 1.5]].map(([x, y]) => new THREE.Vector2(x, y)));
    rb.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: 2 * ROAD.EDGE, bevelEnabled: false }), 4).translate(0, 0, Z - ROAD.EDGE), stoneM());
    const L = ROAD.RAMP - ROAD.X, dy = ROAD.TOP - bank - 0.08, len = Math.hypot(L, dy), top = new THREE.BoxGeometry(len, 0.22, 2 * ROAD.LANE).rotateZ(-s * Math.atan2(dy, L)).translate(s * (ROAD.X + L / 2), (ROAD.TOP + bank + 0.08) / 2 - 0.1, Z);
    rb.add(top, asph).add(box(Math.min(s * ROAD.RAMP, s * 700), bank - 0.5, Z - ROAD.LANE, Math.max(s * ROAD.RAMP, s * 700), bank + 0.08, Z + ROAD.LANE), asph);
    for (const q of [-1, 1]) rb.add(beam([s * ROAD.X, 10.0, Z + q * 8.4], [s * ROAD.RAMP, bank + 1.1, Z + q * 8.4], 0.3), conc);
  }
  rb.build(rampG); G.add(rampG);
  // cars keep right: northbound (+x) on the +z half
  const cars = traffic({ x0: -330, x1: 330, y: 0, gap: 66, seed: 12, lanes: [{ z: Z + 1.7, dir: 1, speed: 12 }, { z: Z + 4.6, dir: 1, speed: 8, kind: "bike" }, { z: Z - 1.7, dir: -1, speed: 12 }, { z: Z - 4.6, dir: -1, speed: 8, kind: "bike" }] });
  G.add(cars.group);
  // ribbon of the opening day at x = -18: two halves that swing down when it is cut
  const rg = new THREE.Group(), posts = new Batch(), halves = [-1, 1].map((q) => { const g = new THREE.Group(), b = new Batch(); b.add(box(-0.03, -0.17, q > 0 ? -5.7 : 0, 0.03, 0.17, q > 0 ? 0 : 5.7), figure("#d8352b")); b.build(g); g.position.set(-18, 10.15, Z + q * 5.7); rg.add(g); return g; });
  const bow = new THREE.Group(), bb = new Batch();
  for (const q of [-1, 1]) { posts.add(rod([-18, 9, Z + q * 5.8], [-18, 10.5, Z + q * 5.8], 0.09, 8), metal("#e0aa3e", "bhBrass")).add(boxC(-18, 9.06, Z + q * 5.8, 0.6, 0.12, 0.6), metal("#e0aa3e", "bhBrass")); bb.add(new THREE.SphereGeometry(0.42, 12, 8).scale(0.4, 0.62, 1).translate(0, 0.08, q * 0.42), figure("#d8352b")); }
  bb.add(new THREE.SphereGeometry(0.2, 10, 8), figure("#f0c04a")); bb.build(bow); posts.build(rg); rg.add(bow); G.add(rg);
  const ribbon = { group: rg, update: (cut: number) => {
    const u = Math.max(0, cut), a = Math.min(1.45, 4.9 * u * u * 1.6);
    halves.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * a; });
    bow.position.set(-18, Math.max(9.2, 10.15 - 4.9 * u * u), Z); bow.rotation.x = 3 * u;
  } };
  return {
    group: G,
    /** k 0..1 builds the bridge (1 = as it stands); drive = seconds the traffic has run, or null for an empty road.
     *  open: opening day: the ribbon across the road falls `cut` seconds ago (below 0: still up); only the cars of the +x lanes
     *  that queued behind x (when drive = d0) are there */
    update: (k: number, drive: number | null, open?: { readonly x: number; readonly d0: number; readonly cut: number }, hoist = false, only?: 1 | -1) => {
      const land = (q: number) => { const u = clamp01(q); return u >= 1 ? 0 : 1 - (1 - (1 - u) ** 3); };
      piers.forEach((g, i) => { const u = ramp(k, 0.02 + 0.09 * i, 0.16); g.visible = u > 0.001; g.position.y = -(1 - u) * 11; });
      spans.forEach((g, i) => { const u = (k - 0.16 - 0.125 * i) / 0.125; g.visible = u > 0; g.position.y = 30 * land(u); ropes[i].visible = hoist && u > 0 && u < 1; });
      pavs.forEach((g, i) => { const u = (k - 0.8 - 0.016 * ((i % 3) * 2 + (i > 2 ? 1 : 0))) / 0.11; g.visible = u > 0; g.position.y = 16 * land(u); });
      lampG.visible = k >= 1; rampG.visible = k > 0;
      cars.update(drive ?? 0, drive === null || k < 1 ? 0 : 1);
      if (cars.group.visible) for (const c of cars.group.children) { const x = c.position.x, a = Math.abs(x); c.position.y = roadY(x, bank); const slope = a > ROAD.X && a < ROAD.RAMP ? Math.atan2(ROAD.TOP - bank, ROAD.RAMP - ROAD.X) * Math.sign(x) : 0; c.rotation.z = c.rotation.y === 0 ? -slope : slope;
        const bike = Math.abs(c.position.z - Z) > 3; c.visible = !open ? !only || (c.rotation.y === 0) === (only > 0) : (c.rotation.y === 0 && x <= open.x + (bike ? 8 : 12) * ((drive ?? 0) - open.d0)); }
      ribbon.group.visible = Boolean(open);
      if (open) ribbon.update(open.cut);
    },
  };
};
