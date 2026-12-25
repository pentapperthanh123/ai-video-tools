// The railway bridge of ep06: two rows of steel truss spans that meet the islet, stone piers whose caps reach out past the
// steel (a character can stand there in front of the truss), the track on its banks, and the steam train of 1908.
import * as THREE from "three";
import { Batch, beam, box, boxC, flat, glow, metal, metalOwn, rod } from "../kit";
import type { V3 } from "../spec";
import { concM, grassM, perTile, stoneM } from "./bachHoKit";

/** x of the steel: short southern part S0-S1, long northern part N0-N1 (in the ratio of 102.7 m to 302.1 m) */
export const RAIL = { Z: -44, S0: -149, S1: -86, N0: -38, N1: 149, TOP: 9, CAP: 7.3, TZ: 2.6, WALK: 8.78, WALKZ: 4.35, TERRACE: 8.36, HIGH: 15.1 } as const;
const SPANS_S = 2, SPANS_N = 6, Z = RAIL.Z;
/** x of the river piers, south to north */
export const railPierX = [-117.5, -6.83, 24.33, 55.5, 86.67, 117.83] as const;

export type Section = { readonly group: THREE.Group; readonly steel: THREE.MeshPhongMaterial; readonly deck: THREE.MeshPhongMaterial };

const section = (x0: number, x1: number, n: number): Section => {
  const group = new THREE.Group(), steel = metalOwn("#7d8a96"), deck = metalOwn("#6d757d"), b = new Batch(), L = (x1 - x0) / n, lo = 8.25, hi = RAIL.HIGH, tz = RAIL.TZ;
  const sleeper = flat("#6b4f3a"), rail = metal("#aeb4ba", "bhRailHead"), hand = metal("#e6ebef", "bhRailHand");
  b.add(box(x0, 7.86, Z - tz + 0.25, x1, 8.08, Z + tz - 0.25), deck); // floor plate: what a painted section shows from above
  for (const s of [-1, 1]) {
    b.add(box(x0, 8.08, Z + s * 0.9 - 0.16, x1, 8.66, Z + s * 0.9 + 0.16), deck).add(box(x0, 8.86, Z + s * 0.9 - 0.07, x1, RAIL.TOP, Z + s * 0.9 + 0.07), rail);
    b.add(box(x0, RAIL.WALK - 0.14, s > 0 ? Z + tz + 0.32 : Z - RAIL.WALKZ, x1, RAIL.WALK, s > 0 ? Z + RAIL.WALKZ : Z - tz - 0.32), deck);
    for (const y of [9.28, 9.8]) b.add(rod([x0, y, Z + s * (RAIL.WALKZ - 0.06)], [x1, y, Z + s * (RAIL.WALKZ - 0.06)], 0.045, 6), hand);
    for (let x = x0 + 0.3; x <= x1 + 0.01; x += (x1 - x0 - 0.6) / Math.round((x1 - x0) / 2.6)) b.add(rod([x, RAIL.WALK, Z + s * (RAIL.WALKZ - 0.06)], [x, 9.8, Z + s * (RAIL.WALKZ - 0.06)], 0.05, 6), hand);
  }
  for (let x = x0 + 0.4; x < x1; x += 0.95) b.add(boxC(x, 8.76, Z, 0.3, 0.2, 2.7), sleeper);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * L + 0.25, c = a + L - 0.5, N = 8, p = (c - a) / N;
    for (const s of [-1, 1]) {
      const z = Z + s * tz, lowP = (k: number): V3 => [a + k * p, lo, z], topP = (k: number): V3 => [a + k * p, hi, z];
      b.add(beam([a, lo, z], [c, lo, z], 0.46, 0.4), steel).add(beam(topP(1), topP(N - 1), 0.46, 0.44), steel);
      b.add(beam(lowP(0), topP(1), 0.46, 0.44), steel).add(beam(lowP(N), topP(N - 1), 0.46, 0.44), steel);
      for (let k = 1; k < N; k++) { b.add(beam(lowP(k), topP(k), 0.24, 0.26), steel).add(boxC(a + k * p, hi - 0.2, z, 0.9, 0.7, 0.54), steel).add(boxC(a + k * p, lo + 0.2, z, 0.8, 0.6, 0.5), steel); }
      for (let k = 1; k < N - 1; k++) { b.add(k < N / 2 ? beam(topP(k), lowP(k + 1), 0.2, 0.2) : beam(lowP(k), topP(k + 1), 0.2, 0.2), steel); if (k === 3 || k === 4) b.add(k < N / 2 ? beam(lowP(k), topP(k + 1), 0.13, 0.13) : beam(topP(k), lowP(k + 1), 0.13, 0.13), steel); }
      for (let k = 0; k <= N; k += 2) b.add(beam([a + k * p, 7.95, z], [a + k * p, RAIL.WALK - 0.1, Z + s * (RAIL.WALKZ - 0.1)], 0.16), steel);
    }
    for (let k = 0; k <= N; k++) b.add(boxC(a + k * p, 8.0, Z, 0.32, 0.5, tz * 2 + 0.3), steel);
    for (let k = 1; k < N; k++) b.add(boxC(a + k * p, hi, Z, 0.26, 0.3, tz * 2), steel);
    for (let k = 1; k < N - 1; k++) b.add(beam([a + k * p, hi, Z + (k % 2 ? tz : -tz)], [a + (k + 1) * p, hi, Z + (k % 2 ? -tz : tz)], 0.13), steel);
    for (const [q, dir] of [[0, 1], [N, -1]] as const) { // portal frame on the slanted end posts, with two knees
      const px = a + (q + dir * 0.86) * p, py = lo + (hi - lo) * 0.86;
      b.add(boxC(px, py, Z, 0.34, 0.62, tz * 2), steel);
      for (const s of [-1, 1]) b.add(beam([px, py - 0.2, Z + s * 1.5], [a + (q + dir * 0.66) * p, lo + (hi - lo) * 0.66, Z + s * tz], 0.2), steel);
    }
  }
  b.build(group);
  return { group, steel, deck };
};

/** the stone parts and the track on the banks; `parts` are the two steel sections (south, north) so that a shot can paint them */
export const buildRail = (bank: number) => {
  const G = new THREE.Group(), b = new Batch(), stone = stoneM(), cap = concM(), south = section(RAIL.S0, RAIL.S1, SPANS_S), north = section(RAIL.N0, RAIL.N1, SPANS_N);
  for (const x of railPierX) { // pier with a pointed nose up and down the river; its cap reaches 7.8 m from the axis
    b.add(boxC(x, 1.8, Z, 3.1, 9.8, 10.4, 3), stone);
    for (const s of [-1, 1]) { const nose = new THREE.CylinderGeometry(2.2, 2.2, 9.8, 4).rotateY(Math.PI / 4).scale(1, 1, 1.25).translate(x, 1.8, Z + s * 5.2); b.add(nose, stone); }
    b.add(boxC(x, 7.0, Z, 4.1, 0.6, 15.6), cap);
    for (const s of [-1, 1]) b.add(boxC(x, 7.62, Z + s * RAIL.TZ, 1.5, 0.64, 0.9), cap);
  }
  // masonry across the islet: a wall with three arches, the track on top of it
  const w = RAIL.N0 - RAIL.S1, sh = new THREE.Shape([[0, -1], [w, -1], [w, 8.1], [0, 8.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (let i = 0; i < 3; i++) { const cx = w * (0.2 + 0.3 * i), h = new THREE.Path(); h.moveTo(cx - 4, -0.5); h.lineTo(cx - 4, 3.6); h.absarc(cx, 3.6, 4, Math.PI, 0, true); h.lineTo(cx + 4, -0.5); h.closePath(); sh.holes.push(h); }
  b.add(perTile(new THREE.ExtrudeGeometry(sh, { depth: 7.6, bevelEnabled: false, curveSegments: 10 }), 4).translate(RAIL.S1, 0, Z - 3.8), stone);
  b.add(box(RAIL.S1 - 0.2, 8.1, Z - 4.2, RAIL.N0 + 0.2, 8.36, Z + 4.2), cap);
  const track = (x0: number, x1: number, sleepersTo: number) => {
    b.add(box(x0, 8.36, Z - 2.1, x1, 8.62, Z + 2.1), flat("#9a9187"));
    for (const s of [-1, 1]) b.add(box(x0, 8.8, Z + s * 0.9 - 0.07, x1, RAIL.TOP, Z + s * 0.9 + 0.07), metal("#aeb4ba", "bhRailHead"));
    for (let x = x0 + 0.5; x < x1; x += 0.95) if (Math.abs(x) < sleepersTo) b.add(boxC(x, 8.71, Z, 0.3, 0.2, 2.7), flat("#6b4f3a"));
  };
  track(RAIL.S1, RAIL.N0, 999);
  for (const s of [-1, 1]) { // abutment terrace beside the track, then the railway bank
    const X = (a: number, c: number) => [Math.min(s * a, s * c), Math.max(s * a, s * c)] as const, [a0, a1] = X(148.6, 166), [e0, e1] = X(166, 900);
    b.add(box(a0, -3, Z - 8.4, a1, 8.0, Z + 8.4, 4), stone).add(box(a0 - 0.2, 8.0, Z - 8.7, a1 + 0.2, RAIL.TERRACE, Z + 8.7), cap);
    const bankS = new THREE.Shape([[-10, bank - 0.3], [-3.9, 8.3], [3.9, 8.3], [10, bank - 0.3]].map(([x, y]) => new THREE.Vector2(x, y)));
    b.add(perTile(new THREE.ExtrudeGeometry(bankS, { depth: e1 - e0, bevelEnabled: false }), 6).rotateY(Math.PI / 2).translate(e0, 0, Z), grassM());
    track(Math.min(a0, e0), Math.max(a1, e1), 260);
  }
  b.build(G);
  G.add(south.group, north.group);
  return { group: G, south, north };
};

// ---------------------------------------------------------------- the train of 1908
const cyl = (r: number, len: number, x: number, y: number, z = 0, seg = 20) => new THREE.CylinderGeometry(r, r, len, seg).rotateZ(Math.PI / 2).translate(x, y, z);
/** steam train along +x, nose at x = 0, wheels at y = 0. CHIMNEY = mouth of the chimney in the frame of the train */
export const CHIMNEY: V3 = [-1.45, 4.35, 0];
export const steamTrain = (coaches = 3) => {
  const G = new THREE.Group(), b = new Batch(), green = flat("#2f5d4b"), black = metal("#30343c", "bhLoco"), red = flat("#b8392c"), brass = metal("#e0aa3e", "bhBrass"), dark = flat("#23252b"), wood = flat("#8a5232"), cream = flat("#f0dfb8"), roof = flat("#6d747c"), glass = flat("#3b4c5c");
  // frame, boiler, smokebox with its door, bands, domes, chimney
  b.add(box(-9.0, 0.95, -0.9, -0.2, 1.35, 0.9), black).add(box(-0.35, 0.75, -1.35, 0, 1.4, 1.35), red);
  for (const s of [-1, 1]) b.add(cyl(0.2, 0.4, 0.15, 1.08, s * 0.85, 12), black).add(box(-6.4, 1.35, s > 0 ? 0.75 : -1.4, -0.6, 1.5, s > 0 ? 1.4 : -0.75), red).add(cyl(0.34, 1.3, -1.25, 0.95, s * 1.1, 14), green);
  b.add(cyl(0.92, 4.7, -4.3, 2.35), green).add(cyl(0.99, 1.5, -1.2, 2.35), black).add(cyl(0.8, 0.12, -0.42, 2.35), metal("#4a505a", "bhDoor")).add(cyl(0.12, 0.2, -0.33, 2.35, 0, 10), brass);
  for (const x of [-2.1, -3.5, -4.9, -6.3]) b.add(cyl(0.96, 0.12, x, 2.35), brass);
  b.add(new THREE.CylinderGeometry(0.42, 0.3, 1.15, 16).translate(CHIMNEY[0], 3.75, 0), black).add(new THREE.CylinderGeometry(0.5, 0.46, 0.18, 16).translate(CHIMNEY[0], 4.3, 0), brass);
  for (const [x, r] of [[-3.0, 0.42], [-4.6, 0.36]] as const) b.add(new THREE.SphereGeometry(r, 16, 10).scale(1, 1.15, 1).translate(x, 3.35, 0), brass);
  b.add(new THREE.CylinderGeometry(0.26, 0.26, 0.34, 14).rotateZ(Math.PI / 2).translate(-0.5, 3.45, 0), brass).add(new THREE.SphereGeometry(0.2, 12, 8).translate(-0.32, 3.45, 0), glow("#fff0b8", 1.7));
  // cab
  b.add(box(-8.9, 1.35, -1.38, -6.65, 2.5, 1.38), green).add(box(-6.85, 1.35, -1.38, -6.65, 4.0, 1.38), green);
  for (const x of [-8.8, -7.75, -6.75]) for (const s of [-1, 1]) b.add(boxC(x, 3.2, s * 1.3, 0.16, 1.6, 0.16), green);
  b.add(new THREE.CylinderGeometry(1.75, 1.75, 2.7, 18, 1, false, -0.95, 1.9).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(-7.75, 2.55, 0), roof);
  // tender with coal
  b.add(box(-13.2, 0.85, -1.3, -9.3, 2.6, 1.3), green).add(box(-13.2, 2.6, -1.38, -9.3, 2.75, 1.38), brass);
  for (let i = 0; i < 7; i++) b.add(new THREE.IcosahedronGeometry(0.55, 0).translate(-12.6 + i * 0.5, 2.75, ((i * 7) % 5) * 0.32 - 0.64), dark);
  // wooden coaches with open ends
  const small: Array<[number, number]> = [[-1.0, 0.42], [-10.1, 0.42], [-12.3, 0.42]];
  for (let c = 0; c < coaches; c++) {
    const x1 = -13.8 - c * 12.2, x0 = x1 - 11.6;
    b.add(box(x0, 0.95, -1.35, x1, 1.2, 1.35), dark).add(box(x0 + 1.1, 1.2, -1.32, x1 - 1.1, 2.15, 1.32), wood).add(box(x0 + 1.1, 2.15, -1.32, x1 - 1.1, 3.55, 1.32), cream);
    b.add(new THREE.CylinderGeometry(1.95, 1.95, 11.8, 18, 1, false, -0.86, 1.72).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate((x0 + x1) / 2, 2.28, 0), roof);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) b.add(boxC(x0 + 2.0 + i * 1.52, 2.82, s * 1.33, 0.95, 0.9, 0.08), glass);
    for (const x of [x0 + 0.12, x1 - 0.12]) for (const s of [-1, 1]) b.add(rod([x, 1.2, s * 1.22], [x, 3.5, s * 1.22], 0.06, 6), brass).add(rod([x, 2.0, s * 1.22], [x, 2.0, 0], 0.05, 6), brass);
    small.push([x0 + 1.7, 0.42], [x0 + 3.2, 0.42], [x1 - 1.7, 0.42], [x1 - 3.2, 0.42]);
  }
  b.build(G);
  // wheels: each pair turns with the way the train has gone
  const pairs: Array<{ g: THREE.Group; r: number }> = [], pair = (x: number, r: number, spokes: number) => {
    const g = new THREE.Group(), w = new Batch();
    for (const s of [-1, 1]) {
      w.add(new THREE.TorusGeometry(r - 0.08, 0.09, 8, 24).translate(0, 0, s * 0.9), dark).add(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12).rotateX(Math.PI / 2).translate(0, 0, s * 0.92), red);
      for (let k = 0; k < spokes; k++) { const a = (k / spokes) * Math.PI; w.add(boxC(0, 0, 0, 0.08, 2 * r - 0.16, 0.08).rotateZ(a).translate(0, 0, s * 0.9), red); }
    }
    w.add(rod([0, 0, -0.95], [0, 0, 0.95], 0.08, 8), dark); w.build(g);
    g.position.set(x, r, 0); G.add(g); pairs.push({ g, r });
  };
  for (const x of [-2.9, -4.5, -6.1]) pair(x, 0.74, 4);
  for (const [x, r] of small) pair(x, r, 2);
  const rods = [-1, 1].map((s) => { const m = new THREE.Mesh(box(-6.25, -0.08, s * 1.08 - 0.05, -2.75, 0.08, s * 1.08 + 0.05), metal("#d3d8dc", "bhRod")); m.castShadow = true; G.add(m); return m; });
  return {
    group: G,
    length: 13.8 + coaches * 12.2,
    /** way = metres the train has rolled, nose first */
    update: (way: number) => {
      for (const p of pairs) p.g.rotation.z = -way / p.r;
      const a = -way / 0.74;
      rods.forEach((m, i) => { const q = a + (i ? Math.PI / 2 : 0); m.position.set(0.4 * Math.cos(q), 0.74 + 0.4 * Math.sin(q), 0); });
    },
  };
};

