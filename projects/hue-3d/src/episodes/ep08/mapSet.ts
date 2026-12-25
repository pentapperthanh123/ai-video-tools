// EP08 only: a toy map of Huế for the opening line "Huế có thêm hai cây cầu". The Perfume River winds from the lens toward the
// lagoon and the open sea; the golden bridge pops up across the river, the bridge with the red towers across the sea mouth.
// The lens looks downstream: left = north bank (the citadel), back (-z) = the sea. Few thick parts: ink lines keep their width.
import * as THREE from "three";
import { grassHD, stoneHD } from "../../three/engine/paint";
import { NOINK } from "../../three/engine/ink";
import { at, Batch, beam, box, boxC, flat, lam, metal, quadUp, rng, rod } from "../../three/kit";
import { grove, tree } from "../../three/props";
import { curve, lowHouse, noInk, parasolGeo, PARASOL_TOP, rib } from "../../three/sets/nguyenHoangParts";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { SetParams, V3 } from "../../three/spec";

export const MAP_ID = "ep08Map";
export const MAP = {
  LAND: 0.34, // top of the land
  GOLD: [1.05, 0, 4.4] as V3, // middle of the golden bridge
  SEA: [1.6, 0, -15.6] as V3, // middle of the sea bridge
  TURN: 0.5, // the coast runs at an angle, so that the two towers show their A
  ME: [-1.42, 0.34, 7.7] as V3, // where Mèo Mệ stands
} as const;
export type Ep08MapParams = {
  /** 0..1 (a little over 1 while it bounces): size of the two bridges */
  readonly gold?: number;
  readonly sea?: number;
};

/** middle line and half width of the river at z */
const riverX = (z: number) => 0.75 + 1.5 * Math.sin((z - 3.4) / 4.3) * (z > 3.4 ? 1.25 : 1);
const riverW = (z: number) => 1.05 + 0.05 * Math.max(0, 6 - z);

export const EP08_MAP: SetDef = {
  id: MAP_ID,
  build: (ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), r = rng(8), Y = MAP.LAND;
    const grass = lam("grassHD", () => ({ map: grassHD() })), sand = flat("#f2dca0"), brick = lam("ep8mapWall", () => ({ map: stoneHD("ep8mapWallHD", ["#b98a6a", "#a97a5c", "#c69a7a", "#9c6f53"], "#7a553f") }));
    G.add(ctx.water(quadUp(-260, 260, -420, 60, 0)));

    // ---- land on both sides of the river, two sand spits in front of the sea
    const slab = (P: ReadonlyArray<readonly [number, number]>, y0: number, y1: number, bevel = 0.1) => {
      const sh = new THREE.Shape(); P.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z))); sh.closePath();
      return new THREE.ExtrudeGeometry(sh, { depth: y1 - y0 - bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, y0, 0);
    };
    const env = new Batch(), coast = new Batch(), SG = new THREE.Group(); SG.position.set(...MAP.SEA); SG.rotation.y = MAP.TURN; G.add(SG);
    /** keeps the view from the lens to Mèo Mệ and to the golden bridge open */
    const free = (x: number, z: number) => Math.hypot(x - MAP.ME[0], z - MAP.ME[2]) > 1.9 && !(z > MAP.GOLD[2] - 1 && x > -3.4 && x < 4.6);
    for (const s of [-1, 1]) {
      const bank = (o: number) => { const P: Array<readonly [number, number]> = []; for (let z = 34; z >= -9; z -= 0.8) P.push([riverX(z) + s * (riverW(z) + o), z]); for (let k = 0; k <= 8; k++) { const x = riverX(-9) + s * (riverW(-9) + o + k * 7); P.push([x, -9.4 - o * 0.2 + 0.5 * Math.sin(k * 1.9)]); } P.push([s * 90, -9.4], [s * 90, 34]); return P; };
      env.add(slab(bank(-0.16), -0.6, Y - 0.13), sand).add(slab(bank(0.08), -0.5, Y), grass);
      const spit = (o: number): Array<readonly [number, number]> => {
        const x0 = s * (4.6 + o), P: Array<readonly [number, number]> = [];
        for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + (k / 6) * Math.PI; P.push([x0 + s * (1.5 - 1.5 * Math.cos(a)), 1.9 * Math.sin(a) * (1 - o * 0.3)]); }
        return [...P, [s * 90, 2.3 - o * 0.5], [s * 90, -2.6 + o * 0.5]];
      };
      coast.add(slab(spit(0), -0.6, Y - 0.1), sand).add(slab(spit(1.1), -0.4, Y + 0.02), grass);
      grove(coast, [s * 6.4, Y, 0.2], [s * 26, Y, 0.3], 14, { wide: 0.7, s: 0.14, seed: 4 + s, kinds: ["pine", "areca", "round"] });
      grove(env, [s * 6.6, Y, 7], [s * 7.4, Y, -7], 12, { wide: 1.1, s: 0.17, seed: 9 + s, kinds: ["round", "tall", "round", "phuong", "areca"] });
      for (let i = 0; i < 16; i++) { const z = 9 - r() * 17, x = riverX(z) + s * (riverW(z) + 1.3 + r() * 5.2); if (s < 0 && z < 2.4 && z > -4.4 && x > -7.4) continue; if (free(x, z)) lowHouse(env, x, Y, z, 0.86, 0.62, 0.36, Math.round(r() * 3) * (Math.PI / 2) + 0.2 * r(), i); }
      for (let i = 0; i < 11; i++) { const z = 10 - r() * 18, x = riverX(z) + s * (riverW(z) + 0.45 + r() * 0.35); if (free(x, z)) tree(env, x, Y, z, { kind: (["round", "areca", "tall", "phuong"] as const)[i % 4], s: 0.13 + r() * 0.05, seed: i }); }
    }
    // the citadel: a square of walls with four corner towers and one gate house
    const cx = -4.35, cz = -1.1, h = 1.55;
    for (const [x0, z0, x1, z1] of [[-h, -h, h, -h + 0.24], [-h, h - 0.24, h, h], [-h, -h, -h + 0.24, h], [h - 0.24, -h, h, h]] as const) env.add(box(cx + x0, Y - 0.05, cz + z0, cx + x1, Y + 0.4, cz + z1, 0.5), brick);
    for (const a of [-h + 0.1, h - 0.1]) for (const c of [-h + 0.1, h - 0.1]) env.add(boxC(cx + a, Y + 0.28, cz + c, 0.48, 0.6, 0.48, 0.5), brick);
    env.add(boxC(cx, Y + 0.3, cz + h - 0.12, 0.8, 0.62, 0.44, 0.5), brick);
    lowHouse(env, cx, Y + 0.6, cz + h - 0.12, 0.7, 0.4, 0.2, 0, 0);
    lowHouse(env, cx, Y, cz - 0.1, 1.5, 0.9, 0.42, 0, 1);
    env.build(G); coast.build(SG);
    // surf along the outer beach
    for (const [z, w, a] of [[-2.9, 0.42, 0.95], [-4, 0.26, 0.6]] as const) for (const s of [-1, 1]) {
      const m = new THREE.Mesh(quadUp(0, 1, -w / 2, w / 2, 0), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: a, depthWrite: false }));
      m.position.set(s > 0 ? 6 : -90, 0.05, z); m.scale.set(84, 1, 1); m.layers.set(NOINK); SG.add(m);
    }

    // ---- the golden bridge (its true shape: two arches, six pairs of parasol lamps that rise to the middle)
    const AG = new THREE.Group(), A = new THREE.Group(), a = new Batch(), ha = new Batch(), gold = metal("#f4bf33", "nhGold"), road = flat("#50555f"), cream = flat("#efe6d2"), conc = flat("#d9d3c8"), pale = flat("#fff6df", 0.4), L = 2.15, D = 0.62, arc = (x: number) => D + 1.32 * (1 - (x / 1.62) ** 2);
    a.add(boxC(0, D - 0.07, 0, 2 * L, 0.14, 1.12), cream).add(boxC(0, D + 0.02, 0, 2 * L, 0.05, 0.62), road);
    for (const s of [-1, 1]) {
      a.add(rib(curve(-1.66, 1.66, 26, arc), s * 0.4, 0.13, 0.17), gold);
      for (let x = -1.2; x <= 1.21; x += 0.4) ha.add(rod([x, D, s * 0.4], [x, arc(x) - 0.06, s * 0.4], 0.014, 5), pale);
      for (const k of [-1, 1]) a.add(beam([s * 1.3 + k * 0.04, -0.4, 0], [s * 1.3 + k * 0.24, D - 0.1, 0], 0.13, 0.7), conc);
      a.add(boxC(s * 2.3, 0.36, 0, 0.6, 0.5, 1.12), conc);
    }
    const PG = parasolGeo(), dome = flat("#f7c22e"), skirt = flat("#eea321"), trim = flat("#c2571d");
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const x = -1.95 + i * 0.78, H = 0.44 + 0.5 * (1 - (x / 2.1) ** 2), R = 0.21, m = at(x, D + H - PARASOL_TOP * R, s * 0.54, 0, R);
      a.add(rod([x, D, s * 0.54], [x, D + H - 0.1, s * 0.54], 0.024, 6), gold).add(PG.dome, dome, m).add(PG.skirt, skirt, m).add(PG.trim, trim, m);
    }
    a.build(A); noInk(ha, A); A.position.set(MAP.GOLD[0], 0, MAP.GOLD[2]); A.rotation.y = 0.12; AG.scale.setScalar(1.18); AG.position.set(-0.18 * MAP.GOLD[0], 0, -0.18 * MAP.GOLD[2]); AG.add(A); G.add(AG);

    // ---- the sea bridge: a long hump, two red towers shaped like an A, low stays
    const S = new THREE.Group(), b = new Batch(), hb = new Batch(), red = metal("#d8362a", "ctRed"), dk = (x: number) => 0.55 + 1.25 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(x) / 9.5))), T = 2.5;
    b.add(rib(curve(-11, 11, 40, dk), 0, 1.5, 0.2), road).add(rib(curve(-11, 11, 40, (x) => dk(x) - 0.18), 0, 1.2, 0.2), conc);
    for (const s of [-1, 1]) b.add(rib(curve(-11, 11, 40, (x) => dk(x) + 0.13), s * 0.78, 0.12, 0.32), flat("#e9edf0"));
    for (const s of [-1, 1]) {
      const x = s * T, y = dk(x);
      for (const k of [-1, 1]) {
        b.add(beam([x, y - 0.35, k * 1.02], [x, y + 2.45, k * 0.12], 0.32, 0.3), red).add(beam([x, -0.3, k * 0.9], [x, y - 0.3, k * 0.9], 0.36, 0.34), conc);
        for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const X = x + d * (0.7 + i * 0.52); hb.add(rod([x, y + 1.05 + i * 0.3, k * (0.62 - i * 0.1)], [X, dk(X) + 0.2, k * 0.74], 0.02, 5), pale); }
      }
      b.add(boxC(x, y + 1.0, 0, 0.26, 0.22, 1.2), red).add(boxC(x, y + 2.45, 0, 0.36, 0.34, 0.5), red).add(boxC(x, 0.05, 0, 1.1, 0.4, 2.5), conc);
      for (const X of [5.2, 7.6]) b.add(boxC(s * X, dk(X) / 2 - 0.3, 0, 0.3, dk(X), 0.9), conc);
    }
    b.build(S); noInk(hb, S); SG.add(S);

    // small boats on the river and at sea
    const bo = new Batch();
    for (const [x, z, yaw, k] of [[riverX(7.6) + 0.2, 7.6, 0.5, 1], [riverX(-2.4), -2.4, 2.7, 1.1], [-3.4, -12, 1.2, 1.5], [5.6, -20.6, 0.8, 2.2], [-4.6, -23, -0.6, 2.2]] as const)
      bo.add(new THREE.SphereGeometry(0.3, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.42, 0.5, 1.2), flat("#8a5a38"), at(x, 0.12, z, yaw, k)).add(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), flat("#e2b45c"), at(x, 0.12, z, yaw, k));
    bo.build(G);

    return {
      group: G,
      fogScale: 0.9,
      update: (_t: number, p: SetParams) => {
        const q = p as Ep08MapParams;
        for (const [g, k] of [[A, q.gold ?? 0], [S, q.sea ?? 0]] as const) { g.visible = k > 0.01; g.scale.set(Math.max(0.01, 0.55 + 0.45 * k), Math.max(0.01, k), Math.max(0.01, 0.55 + 0.45 * k)); }
      },
    };
  },
};
