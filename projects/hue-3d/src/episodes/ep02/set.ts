// EP02 only. Wraps the shared Trường Tiền set (read-only import) and adds what this episode needs:
//   - the two name boards of the real bridge ends: a concrete board on the right ("Trường Tiền") and a small steel plate
//     screwed on the riveted end column of the left truss ("Tràng Tiền"). Blank here: the HTML layer maps the text on them;
//   - spans that are lifted into place one by one, a new coat of paint that runs from span to span, a painters' scaffold,
//     and a bright strip on the outside walkways (teaser of the next episode).
// Drawn after photographs of the bridge ends, simplified; nothing is copied. Posed from the shot params at body time t.
import * as THREE from "three";
import { stoneHD } from "../../three/engine/paint";
import { twoTone } from "../../three/engine/shade";
import { NOINK } from "../../three/engine/ink";
import { Batch, beam, box, boxC, flat, glow, lam, metal, metalOwn, rod } from "../../three/kit";
import { archY, PAINT, TRUONG_TIEN, TT, ttX } from "../../three/sets/truongTien";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { clamp01, lerp, SetParams, V3 } from "../../three/spec";

export const SET_ID = "ep02Bridge";

export type BridgeParams = {
  /** the two name boards (they exist since the 1991–1995 repair) */
  readonly boards?: boolean;
  /** 0..1 how much the boards shine on their own (night) */
  readonly boardGlow?: number;
  /** 0..6 spans already lifted into place, from the north bank (span 6) to the south bank */
  readonly built?: number;
  /** span 1..6 -> 0..1 share of the new silver coat over the old grey one */
  readonly coat?: readonly number[];
  readonly scaffold?: boolean;
  /** 0..1 bright strip running along the outside walkways */
  readonly walkHl?: number;
};

type Quad = readonly [V3, V3, V3, V3];
/** boards of the south end, seen by somebody who walks north (+x): right = +z */
export const CONCRETE = { x: -123.4, y: TT.DECK + 2.72, z: 5.5, w: 3.9, h: 2.9 };
export const STEEL = { x: -121.17, y: TT.DECK + 2.62, z: -3.75, w: 1.5, h: 2.2 };
const quad = (x: number, y: number, z: number, w: number, h: number, s: 1 | -1): Quad => [
  [x * s, y + h / 2, (z - w / 2) * s], [x * s, y + h / 2, (z + w / 2) * s], [x * s, y - h / 2, (z + w / 2) * s], [x * s, y - h / 2, (z - w / 2) * s],
];
/** text faces (top-left, top-right, bottom-right, bottom-left as read); 1 = south end, -1 = north end */
export const FACE = {
  concrete: (s: 1 | -1 = 1) => quad(CONCRETE.x - 0.34, CONCRETE.y, CONCRETE.z, CONCRETE.w - 0.5, CONCRETE.h - 0.5, s),
  steel: (s: 1 | -1 = 1) => quad(STEEL.x - 0.09, STEEL.y, STEEL.z, STEEL.w, STEEL.h, s),
};
export const SCAFFOLD = { x0: -97, x1: -87.5, y: TT.DECK + 3.4, z: 5.0 } as const;

const paint = (hex: string) => twoTone(new THREE.MeshLambertMaterial({ color: hex }));
const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true;
const isGroup = (o: THREE.Object3D): o is THREE.Group => (o as THREE.Group).isGroup === true;
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export const EP02_BRIDGE: SetDef = {
  id: SET_ID,
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx), G = base.group;
    // ---- shared parts (fail loudly if the shared set changes) ----
    const spans = G.children.filter((o): o is THREE.Group => isGroup(o) && o.children.filter(isGroup).length === 4);
    if (spans.length !== TT.N) throw new Error(`ep02 set: expected ${TT.N} span groups in the shared bridge, found ${spans.length}`);
    const roadway = flat("#5b5d63"), girder = metal("#8b939b", "girder");
    const fixed = G.children.filter((o): o is THREE.Mesh => isMesh(o) && (o.material === roadway || o.material === girder));
    if (fixed.length !== 2) throw new Error(`ep02 set: expected the shared roadway and girder meshes, found ${fixed.length}`);
    const trussMats = spans.map((g) => g.children.filter(isGroup).map((x) => (x.children[0] as THREE.Mesh).material as THREE.MeshPhongMaterial));

    // ---- a deck cut into spans, shown while the bridge is put together ----
    const ramps = new Batch(), rampG = new THREE.Group();
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(34, 0.6, 7.6);
      g.rotateZ(-s * Math.atan2(TT.DECK - TT.BANK, 34)); g.translate(s * (TT.BANK_X + 17), (TT.DECK + TT.BANK) / 2, 0);
      ramps.add(g, roadway);
    }
    ramps.build(rampG); G.add(rampG);
    const slabs = spans.map((sg, i) => {
      const g = new THREE.Group(), b = new Batch(), x0 = ttX(i) + 0.15, x1 = ttX(i + 1) - 0.15;
      b.add(box(x0, TT.DECK - 0.16, -TT.TZ - 0.6, x1, TT.DECK + 0.28, TT.TZ + 0.6), roadway);
      b.add(box(x0, TT.DECK - 0.9, -TT.TZ - 1.1, x1, TT.DECK - 0.2, TT.TZ + 1.1), girder);
      b.build(g); sg.add(g); return g;
    });

    // ---- bridge ends: a wing of the abutment under the concrete board, riveted end columns, the two boards ----
    const stone = lam("pierStone", () => ({ map: stoneHD("pierHD", ["#cfc6b4", "#c4baa6", "#d8cfbd", "#bdb29d"], "#9c9282") }));
    const ends = new THREE.Group(), boardG = new THREE.Group();
    const colM = metalOwn(PAINT.silver), concM = paint("#cdc7ba"), concD = paint("#a59d8f"), frameM = paint("#2a69b4"), panelM = paint("#a9aeb3"), plateM = metalOwn("#aab4bd"), screwM = metal("#5e6670", "ep02-screw");
    for (const s of [1, -1] as const) {
      const eb = new Batch(), bb = new Batch(), m = s === 1 ? new THREE.Matrix4() : new THREE.Matrix4().makeRotationY(Math.PI);
      eb.add(box(-129, -3, 6.3, -120, TT.DECK, 8.1, 4), stone, m);
      for (const side of [-1, 1]) {
        const z = side * 3.75, x = -120.55, y0 = TT.DECK, h = 4.9;
        eb.add(boxC(x, y0 + h / 2, z, 1.0, h, 1.86), colM, m);
        eb.add(boxC(x, y0 + 0.16, z, 1.3, 0.34, 2.16), colM, m);
        eb.add(boxC(x, y0 + h + 0.1, z, 1.24, 0.26, 2.1), colM, m);
        const a: V3 = [ttX(0) + 0.9 + 0.13 * (TT.SPAN - 1.8), archY(0.13), side * TT.TZ];
        eb.add(beam([x, y0 + h - 0.35, z], a, 0.72, 0.6), colM, m);
        // rivets along both edges of the column face and of the beam
        for (const dz of [-0.8, 0.8]) for (let k = 0; k < 13; k++) eb.add(new THREE.SphereGeometry(0.055, 6, 4).translate(x - 0.5, y0 + 0.5 + k * 0.35, z + dz), colM, m);
      }
      // concrete board: pedestal, blue frame, grey panel
      const C = CONCRETE;
      bb.add(boxC(C.x, TT.DECK + 0.5, C.z, 1.0, 1.0, C.w + 0.5), concM, m);
      bb.add(boxC(C.x, TT.DECK + 1.06, C.z, 1.2, 0.16, C.w + 0.8), concD, m);
      bb.add(boxC(C.x, C.y, C.z, 0.46, C.h, C.w), frameM, m);
      bb.add(boxC(C.x - 0.2, C.y, C.z, 0.24, C.h - 0.46, C.w - 0.46), panelM, m);
      // steel plate with four slotted screws
      const S = STEEL;
      bb.add(boxC(S.x + 0.02, S.y, S.z, 0.12, S.h, S.w), plateM, m);
      for (const dy of [-1, 1]) for (const dz of [-1, 1]) {
        const g = new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10); g.rotateZ(Math.PI / 2);
        bb.add(g.translate(S.x - 0.07, S.y + dy * (S.h / 2 - 0.13), S.z + dz * (S.w / 2 - 0.13)), screwM, m);
      }
      eb.build(ends); bb.build(boardG);
    }
    G.add(ends, boardG);

    // ---- painters' scaffold beside spans 1 and 2 with two work lamps ----
    const scaf = new THREE.Group(), sb = new Batch(), lampB = new Batch();
    const tube = metal("#c9a13a", "ep02-tube"), planks = flat("#8f6f4c");
    const { x0, x1, y, z } = SCAFFOLD;
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) for (const dz of [-0.75, 0.75]) sb.add(rod([x, TT.DECK + 0.3, z + dz], [x, y + 1.2, z + dz], 0.06, 6), tube);
    for (const dz of [-0.75, 0.75]) for (const h of [y - 0.1, y + 1.1]) sb.add(rod([x0, h, z + dz], [x1, h, z + dz], 0.05, 6), tube);
    for (let k = 0; k < 3; k++) { const a = x0 + (k * (x1 - x0)) / 3, b = a + (x1 - x0) / 3; sb.add(rod([a, TT.DECK + 0.3, z + 0.75], [b, y, z + 0.75], 0.045, 5), tube); }
    sb.add(box(x0 - 0.2, y - 0.05, z - 0.8, x1 + 0.2, y + 0.06, z + 0.8), planks);
    for (const x of [x0 + 0.4, x1 - 0.4]) { sb.add(rod([x, y, z + 0.6], [x, y + 2.7, z + 0.6], 0.05, 6), tube); lampB.add(boxC(x, y + 2.8, z + 0.5, 0.75, 0.5, 0.2), glow("#fff1cf", 3.4)); }
    sb.build(scaf); lampB.build(scaf, { cast: false, receive: false });
    scaf.visible = false; G.add(scaf);

    // ---- bright strip on the outside walkways ----
    const strip = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc93a").multiplyScalar(1.7), transparent: true, opacity: 0.95 });
    const strips = [-1, 1].map((s) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1.7).translate(0.5, 0, 0), strip);
      m.position.set(TT.X0, TT.DECK + 0.36, s * 4.8); m.layers.set(NOINK); m.visible = false; G.add(m); return m;
    });

    const old = new THREE.Color(PAINT.grey), fresh = new THREE.Color("#d5dde4"), tmp = new THREE.Color();
    return {
      group: G,
      fogScale: base.fogScale,
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as BridgeParams;
        base.update?.(t, p, cam, light);
        const built = q.built ?? TT.N, cut = built < TT.N;
        fixed[0].visible = fixed[1].visible = !cut; rampG.visible = cut;
        spans.forEach((g, i) => {
          const k = clamp01(built - (TT.N - 1 - i));
          slabs[i].visible = cut; g.visible = k > 0;
          if (cut && k < 1) g.position.y = (1 - easeOut(k)) * 16;
        });
        if (q.coat) trussMats.forEach((mats, i) => { tmp.copy(old).lerp(fresh, clamp01(q.coat?.[i] ?? 0)); const k = clamp01(q.coat?.[i] ?? 0), wet = light === "night" ? 1.35 * k + 0.7 * Math.sin(Math.PI * k) : 0; // fresh paint catches the work lamps
          for (const m of mats) { m.color.copy(tmp); m.emissive.copy(fresh); m.emissiveIntensity = wet; } });
        const own = p.lights === "rainbow" ? PAINT.silver : PAINT[(p.paint as string) ?? "silver"] ?? PAINT.silver;
        colM.color.set(own); if (q.coat) colM.color.copy(old).lerp(fresh, clamp01(q.coat[0] ?? 0));
        plateM.color.copy(colM.color).multiplyScalar(light === "night" ? 0.97 : 0.72);
        boardG.visible = q.boards === true;
        const e = q.boardGlow ?? 0;
        for (const m of [frameM, panelM, concM, plateM]) { m.emissive.copy(m.color); m.emissiveIntensity = 0.55 * e; }
        colM.emissive.copy(colM.color); colM.emissiveIntensity = 0.3 * e;
        scaf.visible = q.scaffold === true;
        const w = clamp01(q.walkHl ?? 0);
        for (const m of strips) { m.visible = w > 0.01; m.scale.x = Math.max(0.01, lerp(0, -2 * TT.X0, w)); }
      },
    };
  },
};
