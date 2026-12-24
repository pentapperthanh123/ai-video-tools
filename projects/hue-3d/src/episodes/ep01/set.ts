// EP01 only. Wraps the shared Trường Tiền set (read-only import) and adds what this episode needs:
//   - a deck cut into six spans, so a fallen span no longer leaves its road and girder hanging in the air;
//   - spans that tip over one by one (typhoon 1904) and can be lifted back (repair 1904–1906) or assembled (1897–1900);
//   - piers and abutments painted in two different colours, filled from the water up while they are counted;
//   - each of the 12 vày tinted on its own (2n - 1 = front row, 2n = back row of span n);
//   - faceted storm sea, timber deck, rebar mat and concrete pour front, and two sign boards without text
//     (the Vietnamese text of the boards is mapped on them by the HTML layer, see signs.tsx).
// Everything is posed from the shot params at body time t: no clocks, no randomness outside the seeded rng.
import * as THREE from "three";
import { NOINK } from "../../three/engine/ink";
import { twoTone, untone } from "../../three/engine/shade";
import { RIVER_KEY } from "../../three/engine/water";
import { Batch, box, boxC, flat, glow, metal, rng, rod } from "../../three/kit";
import { TRUONG_TIEN, TT, ttMid, ttX } from "../../three/sets/truongTien";
import type { SetCtx, SetDef, SetInstance } from "../../three/sets/types";
import { clamp01, lerp, SetParams, smoother, V3 } from "../../three/spec";

export const SET_ID = "ep01Bridge";
/** half distance between the truss planes in the 1900 layout (walkways inside) */
export const TZ_IN = TT.TZ + 0.9;
const GIRDER = "#8b939b", BRACE = "#aeb6bf"; // material keys of the shared set (kit.ts caches them by colour + name)

/** what a shot of this episode may pass (on top of the shared set's own params) */
export type BridgeParams = {
  /** span -> 0..1, 0 = standing, 1 = lying in the river */
  readonly fall?: Readonly<Record<number, number>>;
  /** 0..6 spans already lifted into place (1897–1900 assembly) */
  readonly built?: number;
  /** pier/abutment index 0..6 -> { fill 0..1 from the water up, colour } */
  readonly piers?: Readonly<Record<number, { readonly k: number; readonly color: string }>>;
  /** vày 1..12 -> colour */
  readonly vay?: Readonly<Record<number, string>>;
  readonly vayGlow?: number;
  /** metres each row of trusses slides outwards from the deck (exploded view of the two sides) */
  readonly explode?: number;
  /** radians each row folds outwards around its bottom chord, like the covers of an open book */
  readonly unfold?: number;
  /** 0..1 storm swell */
  readonly swell?: number;
  /** deck surface seen from afar */
  readonly deck?: "road" | "wood" | "concrete";
  /** x of the concrete pour front (detailed deck of spans 1–3) */
  readonly pour?: number;
  readonly boards?: boolean;
};

/** board faces (corner order: top-left, top-right, bottom-right, bottom-left as read), used by signs.tsx */
const face = (cx: number, cy: number, cz: number, w: number, h: number, yaw: number): readonly V3[] => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // yaw 0 = the board faces +z; its reading direction is +x
  const p = (dx: number, dy: number): V3 => [cx + dx * c, cy + dy, cz - dx * s];
  return [p(-w / 2, h / 2), p(w / 2, h / 2), p(w / 2, -h / 2), p(-w / 2, -h / 2)];
};
// board A: a stone block at the south end; board B: a steel frame over the road side at the north end
export const BOARD_A = { x: -124.5, y: TT.DECK + 1.75, z: 7.4, w: 6.4, h: 2.1, yaw: Math.PI * 0.12 };
export const BOARD_B = { x: 124.5, y: TT.DECK + 2.6, z: 7.4, w: 6.4, h: 1.9, yaw: -Math.PI * 0.12 };
export const BOARD_FACE = {
  a: face(BOARD_A.x + 0.42 * Math.sin(BOARD_A.yaw), BOARD_A.y, BOARD_A.z + 0.42 * Math.cos(BOARD_A.yaw), BOARD_A.w, BOARD_A.h, BOARD_A.yaw),
  b: face(BOARD_B.x + 0.14 * Math.sin(BOARD_B.yaw), BOARD_B.y, BOARD_B.z + 0.14 * Math.cos(BOARD_B.yaw), BOARD_B.w, BOARD_B.h, BOARD_B.yaw),
};

/** uncached toon material whose colour is set per frame */
const paint = (hex: string) => twoTone(new THREE.MeshLambertMaterial({ color: hex }));

type SpanPart = {
  group: THREE.Group;
  /** [front outside, front inside, back outside, back inside] truss materials */
  mats: THREE.MeshPhongMaterial[];
  trusses: THREE.Group[];
  braces: THREE.Mesh[];
  slabOut: THREE.Object3D;
  slabIn: THREE.Object3D;
};

const isMesh = (o: THREE.Object3D): o is THREE.Mesh => (o as THREE.Mesh).isMesh === true;
const isGroup = (o: THREE.Object3D): o is THREE.Group => (o as THREE.Group).isGroup === true;

// ---- storm sea: a faceted grid whose heights and face tones are recomputed per frame ----
const SEA = { x: TT.BANK_X + 1, z0: -230, z1: 190, cell: 5.2 };
const seaHeight = (x: number, z: number, t: number) =>
  1.05 * Math.sin(x * 0.085 + t * 1.9) * Math.cos(z * 0.06 - t * 1.25) +
  0.75 * Math.sin((x * 0.6 + z) * 0.13 - t * 2.6) +
  0.35 * Math.sin((x - z * 0.7) * 0.31 + t * 3.7);

class StormSea {
  readonly mesh: THREE.Mesh;
  private pos: Float32Array;
  private col: Float32Array;
  private geo = new THREE.BufferGeometry();
  private nx: number;
  private nz: number;
  private tones = ["#263a43", "#36515b", "#4b6a74", "#7f9aa2", "#dfe9ea"].map((c) => untone(c));
  constructor() {
    this.nx = Math.ceil((2 * SEA.x) / SEA.cell);
    this.nz = Math.ceil((SEA.z1 - SEA.z0) / SEA.cell);
    const n = this.nx * this.nz * 6;
    this.pos = new Float32Array(n * 3);
    this.col = new Float32Array(n * 3);
    this.geo.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute("color", new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.layers.set(NOINK);
    this.mesh.visible = false;
  }
  pose(t: number, swell: number) {
    const { nx, nz, pos, col } = this, H = new Float32Array((nx + 1) * (nz + 1));
    const px = (i: number) => -SEA.x + (i / nx) * 2 * SEA.x, pz = (j: number) => SEA.z0 + (j / nz) * (SEA.z1 - SEA.z0);
    for (let j = 0; j <= nz; j++) {
      const edge = Math.min(1, Math.min(j, nz - j) / 6);
      for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = swell * edge * seaHeight(px(i), pz(j), t) + 0.25 * swell * edge;
    }
    let k = 0;
    const v = (i: number, j: number) => {
      pos[k] = px(i); pos[k + 1] = H[j * (nx + 1) + i]; pos[k + 2] = pz(j); k += 3;
    };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = H[j * (nx + 1) + i], b = H[j * (nx + 1) + i + 1], c = H[(j + 1) * (nx + 1) + i], d = H[(j + 1) * (nx + 1) + i + 1];
      const flip = (i + j) % 2 === 0;
      const at0 = k;
      if (flip) { v(i, j); v(i, j + 1); v(i + 1, j + 1); v(i, j); v(i + 1, j + 1); v(i + 1, j); }
      else { v(i, j); v(i, j + 1); v(i + 1, j); v(i + 1, j); v(i, j + 1); v(i + 1, j + 1); }
      const f1 = flip ? [a, c, d] : [a, c, b], f2 = flip ? [a, d, b] : [b, c, d];
      [f1, f2].forEach((f, q) => {
        const mean = (f[0] + f[1] + f[2]) / 3, slope = f[0] - f[2] + (q ? 0.15 : -0.15);
        const s = mean * 0.95 + slope * 0.5;
        const tone = this.tones[s > 1.75 ? 4 : s > 1.0 ? 3 : s > 0.2 ? 2 : s > -0.7 ? 1 : 0];
        for (let m = 0; m < 3; m++) { const o = at0 + q * 9 + m * 3; col[o] = tone.r; col[o + 1] = tone.g; col[o + 2] = tone.b; }
      });
    }
    this.geo.getAttribute("position").needsUpdate = true;
    this.geo.getAttribute("color").needsUpdate = true;
  }
}

// ---- detailed deck of spans 1–3: planks ahead of the pour front, rebar under it, concrete behind it ----
const DECK_X0 = TT.X0 + 0.3, DECK_X1 = -0.4, PLANK = 0.62;
export const REBAR_LEN = 3.6;
class PourDeck {
  readonly group = new THREE.Group();
  private planks: { mesh: THREE.Mesh; xs: number[]; verts: number }[] = [];
  private bars: { mesh: THREE.Mesh; xs: number[]; verts: number };
  private slab: THREE.Mesh;
  private wet: THREE.Mesh;
  private bed: THREE.Mesh;
  private joints: { mesh: THREE.Mesh; x: number }[] = [];
  constructor() {
    const y = TT.DECK + 0.3, half = TZ_IN - 0.35, r = rng(41);
    const woods = ["#7b6552", "#8b735d", "#6c5849"].map((c) => flat(c));
    const lists = woods.map(() => ({ b: new Batch(), xs: [] as number[] }));
    for (let x = DECK_X0, i = 0; x < DECK_X1; x += PLANK, i++) {
      const w = lists[(i * 2 + (r() < 0.35 ? 1 : 0)) % 3];
      w.b.add(box(x + 0.035, y, -half, x + PLANK - 0.035, y + 0.1 + r() * 0.04, half), woods[lists.indexOf(w)]);
      w.xs.push(x);
    }
    for (const l of lists) this.planks.push({ mesh: l.b.build(this.group)[0], xs: l.xs, verts: 36 });
    // rebar mat, sorted by x so a draw range can cut it
    const rust = flat("#c0562b"), rb = new Batch(), xs: number[] = [];
    for (let x = DECK_X0; x < DECK_X1; x += 0.6) {
      rb.add(boxC(x, y + 0.2, 0, 0.09, 0.09, 2 * half), rust); xs.push(x);
      for (let k = 0; k < 11; k++) { rb.add(boxC(x + 0.3, y + 0.12, -half + 0.3 + (k * (2 * half - 0.6)) / 10, 0.6, 0.08, 0.08), rust); xs.push(x); }
    }
    this.bars = { mesh: rb.build(this.group)[0], xs, verts: 36 };
    const unit = (m: THREE.Material, h: number) => {
      const g = new THREE.BoxGeometry(1, h, 2 * half); g.translate(0.5, h / 2, 0);
      const mesh = new THREE.Mesh(g, m); mesh.position.set(DECK_X0, y, 0); mesh.castShadow = false; mesh.receiveShadow = true;
      this.group.add(mesh); return mesh;
    };
    this.bed = unit(flat("#4a4149"), 0.05);
    this.slab = unit(flat("#d3cfc4"), 0.3);
    this.wet = unit(flat("#a7a399"), 0.31);
    const jm = flat("#8f8b82");
    for (let x = DECK_X0 + 5; x < DECK_X1; x += 5) {
      const m = new THREE.Mesh(boxC(0, y + 0.305, 0, 0.12, 0.02, 2 * half), jm);
      m.position.x = x; this.group.add(m); this.joints.push({ mesh: m, x });
    }
    this.group.visible = false;
  }
  pose(front: number) {
    const cut = (l: { mesh: THREE.Mesh; xs: number[]; verts: number }, from: number, to: number) => {
      let a = l.xs.findIndex((x) => x >= from); if (a < 0) a = l.xs.length;
      let b = l.xs.findIndex((x) => x >= to); if (b < 0) b = l.xs.length;
      l.mesh.geometry.setDrawRange(a * l.verts, Math.max(0, b - a) * l.verts);
      l.mesh.visible = b > a; l.mesh.frustumCulled = false;
    };
    const conc = Math.max(DECK_X0 + 0.01, front - REBAR_LEN), wet0 = Math.max(DECK_X0, conc - 2.4);
    for (const p of this.planks) cut(p, front, DECK_X1);
    cut(this.bars, conc - 0.6, front);
    this.bed.scale.x = Math.max(0.01, Math.min(front, DECK_X1) - DECK_X0);
    this.slab.scale.x = Math.max(0.01, wet0 - DECK_X0);
    this.wet.position.x = wet0; this.wet.scale.x = Math.max(0.01, conc - wet0);
    this.wet.visible = this.slab.visible = conc > DECK_X0 + 0.05;
    for (const j of this.joints) j.mesh.visible = j.x < wet0;
  }
}

const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export const EP01_BRIDGE: SetDef = {
  id: SET_ID,
  build: (ctx: SetCtx): SetInstance => {
    const base = TRUONG_TIEN.build(ctx), G = base.group;
    // ---- find the shared parts (fail loudly if the shared set changes) ----
    const spans = G.children.filter((o): o is THREE.Group => isGroup(o) && o.children.filter(isGroup).length === 4);
    if (spans.length !== TT.N) throw new Error(`ep01 set: expected ${TT.N} span groups in the shared bridge, found ${spans.length}`);
    const roadway = flat("#5b5d63"), slabMat = flat("#55575d"), girder = metal(GIRDER, "girder");
    const fixed = G.children.filter((o): o is THREE.Mesh => isMesh(o) && (o.material === roadway || o.material === girder));
    if (fixed.length !== 2) throw new Error(`ep01 set: expected the shared roadway and girder meshes, found ${fixed.length}`);
    const river = G.children.find((o): o is THREE.Mesh => isMesh(o) && (o.material as THREE.Material).customProgramCacheKey?.() === RIVER_KEY);
    if (!river) throw new Error("ep01 set: shared river mesh not found");
    const hull = flat("#5a3b2a");
    const boats = G.children.filter((o) => isGroup(o) && o.children.some((c) => isMesh(c) && c.material === hull));
    for (const m of fixed) m.visible = false;

    // ---- own ramps + one deck slab and girder per span ----
    const rampB = new Batch();
    for (const s of [-1, 1]) {
      const g = new THREE.BoxGeometry(34, 0.6, 7.6);
      g.rotateZ(-s * Math.atan2(TT.DECK - TT.BANK, 34)); g.translate(s * (TT.BANK_X + 17), (TT.DECK + TT.BANK) / 2, 0);
      rampB.add(g, roadway);
      rampB.add(box(Math.min(s * 120, s * (TT.BANK_X + 1)), TT.DECK, -3.6, Math.max(s * 120, s * (TT.BANK_X + 1)), TT.DECK + 0.26, 3.6), roadway);
    }
    rampB.build(G);
    const deckMat = paint("#5b5d63");
    const parts: SpanPart[] = spans.map((group, i) => {
      const x0 = ttX(i) + 0.15, x1 = ttX(i + 1) - 0.15;
      const trusses = group.children.filter(isGroup);
      for (const m of group.children) if (isMesh(m) && m.material === slabMat) m.visible = false;
      const slab = (half: number, gz: number) => {
        const sg = new THREE.Group(), b = new Batch();
        b.add(box(x0, TT.DECK - 0.16, -half, x1, TT.DECK + 0.3, half), deckMat);
        b.add(box(x0, TT.DECK - 0.9, -gz, x1, TT.DECK - 0.2, gz), girder);
        for (let k = 1; k < 8; k++) { const x = lerp(x0, x1, k / 8); b.add(box(x - 0.12, TT.DECK - 1.2, -gz, x + 0.12, TT.DECK - 0.9, gz), girder); }
        b.build(sg); group.add(sg); return sg;
      };
      const brace = metal(BRACE, "brace");
      return {
        group,
        trusses,
        braces: group.children.filter((o): o is THREE.Mesh => isMesh(o) && o.material === brace),
        mats: trusses.map((g) => (g.children[0] as THREE.Mesh).material as THREE.MeshPhongMaterial),
        slabOut: slab(TT.TZ - 0.3, TT.TZ + 0.2),
        slabIn: slab(TZ_IN - 0.3, TZ_IN + 0.2),
      };
    });

    // ---- counting sleeves over the 5 river piers (1..5) and the 2 abutments (0, 6) ----
    const BOT = -0.4, TOP = TT.DECK - 0.62;
    const sleeves = Array.from({ length: TT.N + 1 }, (_, i) => {
      // unlit, so the two colours stay as bright in the shade as in the sun; the ink pass still draws their edges
      const mat = new THREE.MeshBasicMaterial(), b = new Batch(), h = TOP - BOT;
      const abut = i === 0 || i === TT.N, s = i === 0 ? -1 : 1;
      if (abut) b.add(boxC(s * (TT.BANK_X + 1 + 120) / 2, h / 2, 0, TT.BANK_X + 1 - 120 + 0.6, h, 13.6), mat);
      else {
        b.add(boxC(ttX(i), h / 2, 0, 3.7, h, 12.6), mat);
        for (const e of [-1, 1]) {
          const nose = new THREE.CylinderGeometry(1.95, 1.95, h, 3);
          nose.rotateY(e > 0 ? Math.PI / 2 : -Math.PI / 2); nose.translate(ttX(i), h / 2, e * 6.8);
          b.add(nose, mat);
        }
      }
      const g = new THREE.Group(); b.build(g);
      g.position.y = BOT; g.visible = false; G.add(g);
      return { g, mat };
    });

    const sea = new StormSea(); G.add(sea.mesh);
    const pour = new PourDeck(); G.add(pour.group);

    // ---- two sign boards at the two bridge ends (blank: text comes from the HTML layer) ----
    const boardG = new THREE.Group(), bb = new Batch();
    const local = (o: { x: number; y: number; z: number; yaw: number }) => new THREE.Matrix4().makeRotationY(o.yaw).setPosition(o.x, o.y, o.z);
    // the two plates are unlit: the lamps above them would light them at night
    const lit = (c: string) => new THREE.MeshBasicMaterial({ color: untone(c) });
    const stone = flat("#c9c0b1"), stoneD = flat("#8f8678"), steel = metal("#c3ccd4", "ep01-sign"), plate = lit("#1c55a8"), rim = metal("#e9eef2", "ep01-rim");
    const A = local(BOARD_A), B = local(BOARD_B);
    bb.add(boxC(0, 0, 0, BOARD_A.w + 0.7, BOARD_A.h + 0.7, 0.76), stone, A);
    bb.add(boxC(0, -BOARD_A.h / 2 - 0.6, 0, BOARD_A.w + 1.8, 0.6, 1.5), stoneD, A);
    bb.add(boxC(0, 0, 0.36, BOARD_A.w + 0.1, BOARD_A.h + 0.1, 0.1), lit("#4d443b"), A);
    bb.add(boxC(0, 0, 0, BOARD_B.w + 0.2, BOARD_B.h + 0.2, 0.16), plate, B);
    for (const e of [-1, 1]) {
      bb.add(rod([(e * (BOARD_B.w + 0.7)) / 2, -4.2, 0], [(e * (BOARD_B.w + 0.7)) / 2, BOARD_B.h / 2 + 0.6, 0], 0.15, 10), steel, B);
      bb.add(boxC(0, (e * (BOARD_B.h + 0.35)) / 2, 0, BOARD_B.w + 0.7, 0.16, 0.22), rim, B);
    }
    bb.build(boardG);
    const lampB = new Batch();
    for (const [o, m] of [[BOARD_A, A], [BOARD_B, B]] as const) for (const k of [-0.32, 0.32]) lampB.add(boxC(k * o.w, o.h / 2 + 0.62, 0.5, 0.7, 0.14, 0.2), glow("#ffe2a8", 3), m);
    lampB.build(boardG, { cast: false, receive: false });
    boardG.visible = false; G.add(boardG);

    const mat4 = new THREE.Matrix4(), R = new THREE.Matrix4(), T0 = new THREE.Matrix4(), T1 = new THREE.Matrix4(), e = new THREE.Euler();
    const poseSpan = (g: THREE.Group, span: number, fall: number, lift: number, t: number) => {
      g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1);
      if (lift < 1) { g.position.y = (1 - easeOut(lift)) * 13; return; }
      if (fall <= 0) return;
      // 0..0.16 the span rattles, then it tips over its downstream edge and sinks; afterwards it rocks with the swell
      const k = clamp01((fall - 0.16) / 0.84), f = k * k, odd = span % 2 ? 1 : -1;
      const rattle = fall < 0.4 ? Math.sin(fall * 95 + span) * 0.05 * (1 - k) : 0;
      const rock = k >= 1 ? Math.sin(t * 1.7 + span) * 0.02 : 0;
      const px = ttMid(span), py = TT.DECK - 0.9, pz = TT.TZ;
      e.set(0.82 * smoother(k) + rattle * 0.5 + rock, odd * 0.09 * f, odd * 0.1 * f + rattle * 0.25);
      R.makeRotationFromEuler(e);
      T0.makeTranslation(px, py - f * (TT.DECK + 1.1 + (span % 3) * 0.5), pz + 3.2 * f + rattle);
      T1.makeTranslation(-px, -py, -pz);
      mat4.copy(T0).multiply(R).multiply(T1).decompose(g.position, g.quaternion, g.scale);
    };

    return {
      group: G,
      fogScale: base.fogScale,
      update: (t: number, p: SetParams, cam, light) => {
        const q = p as BridgeParams;
        base.update?.(t, p, cam, light);
        const inside = p.walk === "inside";
        const surface = q.deck ?? "road";
        deckMat.color.set(surface === "wood" ? "#74604f" : surface === "concrete" ? "#cfcabf" : "#5b5d63");
        const built = q.built ?? TT.N;
        parts.forEach((s, i) => {
          const span = i + 1;
          s.slabOut.visible = !inside; s.slabIn.visible = inside;
          s.group.visible = built > i;
          const ex = q.explode ?? 0, un = q.unfold ?? 0;
          s.trusses.forEach((g, n) => {
            const sd = n < 2 ? 1 : -1, cy = TT.DECK + 0.4, cz = sd * (n % 2 ? TZ_IN : TT.TZ), a = sd * un, c = Math.cos(a), sn = Math.sin(a);
            g.rotation.set(a, 0, 0);
            g.position.set(0, cy - (cy * c - cz * sn), cz - (cy * sn + cz * c) + sd * ex);
          });
          for (const m of s.braces) { m.visible = ex < 0.05 && un < 0.02; m.scale.z = inside ? TZ_IN / TT.TZ : 1; }
          poseSpan(s.group, span, q.fall?.[span] ?? 0, clamp01(built - i), t);
          const f = q.vay?.[2 * span - 1], b = q.vay?.[2 * span];
          const tint = (m: THREE.MeshPhongMaterial, c: string | undefined) => {
            if (!c) return;
            m.color.set(c); m.emissive.set(c); m.emissiveIntensity = q.vayGlow ?? 0.22;
          };
          tint(s.mats[0], f); tint(s.mats[1], f); tint(s.mats[2], b); tint(s.mats[3], b);
        });
        sleeves.forEach(({ g, mat }, i) => {
          const s = q.piers?.[i];
          g.visible = !!s && s.k > 0.01;
          if (s && g.visible) { g.scale.y = Math.max(0.02, s.k); untone(s.color, mat.color); }
        });
        const swell = q.swell ?? 0;
        sea.mesh.visible = swell > 0.02;
        river.position.y = swell > 0.02 ? -0.6 - 1.9 * swell : 0;
        if (sea.mesh.visible) sea.pose(t, swell);
        for (const b of boats) b.visible = swell <= 0.02;
        pour.group.visible = q.pour !== undefined;
        if (q.pour !== undefined) pour.pose(q.pour);
        boardG.visible = q.boards === true;
      },
    };
  },
};
