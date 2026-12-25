// The tender room of 1897 (bonus episode): a light colonial office with tiled floor, tall windows and a long table. Five thick
// dossiers are real things here: they slide in, stand up, turn round and get stamped. Every name on them is drawn by the text layer
// on docFace(), and a dossier takes its place from a DocPose, so that picture and lettering share one source.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { at, Batch, box, boxC, flat, lam, metal, quadUp, rod } from "../kit";
import { clamp01, lerp, lerp3, SetParams, smoother, V3 } from "../spec";
import { tree } from "../props";
import type { SetCtx, SetDef, SetInstance } from "./types";

export const DOC = { W: 1.1, L: 1.3, T: 0.15 } as const;
export const ROOM = {
  TABLE: 1.05, // top of the long table
  BACK: -6, // face of the rear wall
  /** places of the five dossiers on the table: 0 = the one of Levallois-Perret, 1 = Schneider & Letellier */
  SLOT: [[0, -0.55], [-0.68, 0.98], [-1.36, -0.55], [1.36, -0.55], [0.68, 0.98]] as const,
  CAL: [0, 3.35, -5.86] as V3, CAL_W: 1.9, CAL_H: 2.3,
  CRATE: [0.55, 0.62, 3.0] as V3, // top of the low crate where the losing dossiers lie
  EASEL: [0.75, 2.02, 1.3] as V3, EASEL_W: 2.3, EASEL_H: 1.7,
} as const;

/** a dossier: middle of its foot plane, tilt (0 = lying, PI/2 = standing, cover to the viewer), turn round the vertical, size */
export type DocPose = { readonly pos: V3; readonly tilt?: number; readonly yaw?: number; readonly s?: number };
export const docRest = (i: number): DocPose => ({ pos: [ROOM.SLOT[i][0], ROOM.TABLE + 0.01, ROOM.SLOT[i][1]], yaw: [0.03, -0.04, 0.05, -0.05, 0.03][i] });
export const docMix = (a: DocPose, b: DocPose, k: number): DocPose => ({ pos: lerp3(a.pos, b.pos, k), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, k), yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, k), s: lerp(a.s ?? 1, b.s ?? 1, k) });
const docMatrix = (p: DocPose) => new THREE.Matrix4().compose(new THREE.Vector3(...p.pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(p.tilt ?? 0, p.yaw ?? 0, 0, "YXZ")), new THREE.Vector3().setScalar(p.s ?? 1));
/** corners (TL, TR, BR, BL) of a part of the cover: x and y from -0.5 to 0.5, y up when the dossier stands */
export const docFace = (p: DocPose, x0 = -0.43, y0 = 0.01, x1 = 0.43, y1 = 0.35): V3[] => {
  const m = docMatrix(p), q = (x: number, y: number): V3 => { const v = new THREE.Vector3(x * DOC.W, DOC.T + 0.012, -y * DOC.L).applyMatrix4(m); return [v.x, v.y, v.z]; };
  return [q(x0, y1), q(x1, y1), q(x1, y0), q(x0, y0)];
};
/** true while the cover looks toward +z (a standing dossier that spins shows its back half of the time) */
export const docFront = (p: DocPose) => Math.cos(p.yaw ?? 0) > 0.05;
export const calFace = (): V3[] => {
  const [x, y, z] = ROOM.CAL, w = ROOM.CAL_W / 2, h = ROOM.CAL_H / 2;
  return [[x - w, y + h, z + 0.09], [x + w, y + h, z + 0.09], [x + w, y - h, z + 0.09], [x - w, y - h, z + 0.09]];
};
export const easelFace = (): V3[] => {
  const [x, y, z] = ROOM.EASEL, w = ROOM.EASEL_W / 2, h = ROOM.EASEL_H / 2, a = 0.13;
  const q = (u: number, v: number): V3 => [x + u, y + v * Math.cos(a), z - v * Math.sin(a) + 0.05];
  return [q(-w, h), q(w, h), q(w, -h), q(-w, -h)];
};

export type EiffelParams = {
  /** one pose per dossier, null = not here yet */
  readonly docs?: ReadonlyArray<DocPose | null>;
  /** rubber stamp over a dossier: k 0 = high above, 1 = on the paper; x, y = place on the cover */
  readonly stamp?: { readonly on: DocPose; readonly k: number; readonly x?: number; readonly y?: number };
  /** leaves torn off the wall calendar, 0..3 (absent = no calendar on the wall) */
  readonly leaves?: number;
  /** rolled contract with a red ribbon */
  readonly scroll?: V3;
  readonly crate?: boolean;
  readonly easel?: boolean;
  /** false: the long table is out of the way */
  readonly table?: boolean;
};

const tiles = () => ctex("efTiles", 512, 512, (g) => {
  g.fillStyle = "#ead9b8"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const X = x * 256, Y = y * 256;
    g.fillStyle = (x + y) % 2 ? "#e2cda4" : "#efe2c6"; g.fillRect(X + 3, Y + 3, 250, 250);
    g.fillStyle = "#d9a983"; for (const [a, b] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { g.beginPath(); g.arc(X + a, Y + b, 40, 0, 7); g.fill(); }
    g.fillStyle = "#b9cbb4"; g.beginPath(); g.moveTo(X + 128, Y + 76); g.lineTo(X + 180, Y + 128); g.lineTo(X + 128, Y + 180); g.lineTo(X + 76, Y + 128); g.fill();
    g.fillStyle = "#efe2c6"; g.beginPath(); g.arc(X + 128, Y + 128, 26, 0, 7); g.fill();
  }
});

export const EIFFEL: SetDef = {
  id: "eiffel",
  build: (_ctx: SetCtx): SetInstance => {
    const G = new THREE.Group(), Z = ROOM.BACK;
    const wall = flat("#86b39c"), wallD = flat("#75a38c"), white = flat("#f7efdd"), wood = flat("#9a6238"), woodD = flat("#74462a"), leafG = flat("#3f8069"), brass = metal("#d9a942", "efBrass");
    const b = new Batch(), shell = new Batch();

    // ---------------- shell of the room: rear wall with two tall windows, side walls, tiled floor ----------------
    shell.add(quadUp(-9, 9, Z, 16, 0, 1.2), lam("efFloor", () => ({ map: tiles() })));
    const WX = 3.9, WW = 1.25, Y0 = 1.35, Y1 = 5.4;
    shell.add(box(-9, 0, Z - 0.4, -WX - WW, 12, Z), wall).add(box(-WX + WW, 0, Z - 0.4, WX - WW, 12, Z), wall).add(box(WX + WW, 0, Z - 0.4, 9, 12, Z), wall);
    for (const s of [-1, 1]) {
      shell.add(box(s * WX - WW, 0, Z - 0.4, s * WX + WW, Y0, Z), wall).add(box(s * WX - WW, Y1, Z - 0.4, s * WX + WW, 12, Z), wall);
      shell.add(box(Math.min(s * 9, s * 9.4), 0, Z, Math.max(s * 9, s * 9.4), 12, 16), wallD);
      // frame, bars, and louvred shutters folded back on the wall
      for (const k of [-1, 1]) b.add(boxC(s * WX + k * (WW + 0.02), (Y0 + Y1) / 2, Z + 0.06, 0.2, Y1 - Y0 + 0.3, 0.24), white);
      b.add(boxC(s * WX, Y1 + 0.08, Z + 0.06, 2 * WW + 0.5, 0.26, 0.3), white).add(boxC(s * WX, Y0 - 0.06, Z + 0.12, 2 * WW + 0.6, 0.16, 0.46), white).add(boxC(s * WX, (Y0 + Y1) / 2, Z - 0.12, 0.09, Y1 - Y0, 0.09), white);
      for (const y of [2.6, 3.9]) b.add(boxC(s * WX, y, Z - 0.12, 2 * WW, 0.08, 0.08), white);
      for (const k of [-1, 1]) {
        const x = s * WX + k * (WW + 0.72);
        b.add(boxC(x, (Y0 + Y1) / 2, Z + 0.1, 1.08, Y1 - Y0, 0.08), leafG);
        for (let y = Y0 + 0.25; y < Y1 - 0.1; y += 0.24) b.add(boxC(x, y, Z + 0.17, 0.86, 0.1, 0.06), flat("#54967d"));
      }
    }
    b.add(box(-9, 0, Z, 9, 0.28, Z + 0.1), woodD).add(box(-9, 6.5, Z, 9, 6.66, Z + 0.12), white).add(box(-9, 6.9, Z, 9, 6.97, Z + 0.09), white);
    shell.build(G, { cast: false });
    // garden behind the windows
    const out = new Batch();
    out.add(boxC(0, 4, Z - 14, 60, 30, 0.2), flat("#8ecbf2", 1)).add(quadUp(-30, 30, Z - 14, Z - 0.5, -0.2), flat("#86c25a"));
    for (const [x, z, k, s] of [[-5.2, -10.5, "areca", 1.0], [-3.1, -12, "round", 1.1], [3.3, -10.6, "areca", 0.95], [4.9, -12.4, "phuong", 1.0]] as const) tree(out, x, -0.2, z, { kind: k, s, seed: Math.round(x * 7) + 50 });
    out.build(G, { cast: false });

    // ---------------- furniture along the walls ----------------
    { // bookcase, right
      const x = 6.9, w = 2.5;
      b.add(boxC(x, 2.2, Z + 0.12, w, 4.4, 0.1), woodD);
      for (const k of [-1, 1]) b.add(boxC(x + k * w / 2, 2.2, Z + 0.4, 0.12, 4.4, 0.7), wood);
      const cols = ["#b5483a", "#3f7f5a", "#d9b25f", "#5d7fa8", "#8b6aa0", "#efe2c6"].map((c) => flat(c));
      for (let r = 0; r < 5; r++) { b.add(boxC(x, 0.12 + r * 1.06, Z + 0.4, w, 0.12, 0.7), wood); if (r < 4) for (let i = 0; i < 11; i++) { const h = 0.6 + 0.2 * Math.abs(Math.sin(i * 2.3 + r)); b.add(boxC(x - w / 2 + 0.22 + i * 0.205, 0.18 + r * 1.06 + h / 2, Z + 0.42, 0.17, h, 0.42), cols[(i * 5 + r * 2) % 6]); } }
    }
    { // long-case clock, left
      const x = -7.2;
      b.add(boxC(x, 0.35, Z + 0.4, 1.0, 0.7, 0.7), wood).add(boxC(x, 1.8, Z + 0.4, 0.72, 2.3, 0.56), wood).add(boxC(x, 3.5, Z + 0.4, 1.05, 1.15, 0.72), wood).add(boxC(x, 4.15, Z + 0.4, 1.25, 0.18, 0.86), woodD);
      b.add(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 24).rotateX(Math.PI / 2).translate(x, 3.5, Z + 0.8), white).add(boxC(x, 3.62, Z + 0.84, 0.04, 0.28, 0.03), woodD).add(boxC(x + 0.1, 3.5, Z + 0.84, 0.22, 0.04, 0.03), woodD).add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16).rotateX(Math.PI / 2).translate(x, 1.5, Z + 0.72), brass);
    }
    for (const [x, z, s] of [[-6.4, 1.2, 1], [6.6, 0.6, 1.1]] as const) { // potted palms
      b.add(new THREE.CylinderGeometry(0.5 * s, 0.36 * s, 0.8 * s, 14).translate(x, 0.4 * s, z), flat("#c46a45")).add(new THREE.CylinderGeometry(0.55 * s, 0.55 * s, 0.12, 14).translate(x, 0.8 * s, z), flat("#a9573a"));
      for (let i = 0; i < 9; i++) { const a = i * 0.7, c = new THREE.ConeGeometry(0.17 * s, 1.7 * s, 5).scale(1, 1, 0.25).translate(0, 0.85 * s, 0).rotateZ(-0.35 - 0.55 * ((i * 3) % 4) / 3).rotateY(a).translate(x, 0.8 * s, z); b.add(c, flat(i % 2 ? "#4f9a4a" : "#66b058")); }
    }
    b.build(G);

    // ---------------- long table ----------------
    const T = new THREE.Group(), tb = new Batch(); G.add(T);
    tb.add(box(-2.75, ROOM.TABLE - 0.13, -1.5, 2.75, ROOM.TABLE, 1.95), wood).add(box(-2.45, ROOM.TABLE - 0.42, -1.2, 2.45, ROOM.TABLE - 0.13, 1.65), woodD);
    for (const x of [-2.3, 2.3]) for (const z of [-1.05, 1.5]) tb.add(new THREE.CylinderGeometry(0.13, 0.08, ROOM.TABLE - 0.4, 10).translate(x, (ROOM.TABLE - 0.4) / 2, z), woodD);
    tb.add(boxC(-2.3, ROOM.TABLE + 0.04, -1.1, 0.5, 0.08, 0.4), woodD).add(new THREE.CylinderGeometry(0.09, 0.12, 0.18, 12).translate(-2.3, ROOM.TABLE + 0.17, -1.1), flat("#3b4a7a")).add(rod([-2.22, ROOM.TABLE + 0.2, -1.1], [-2.0, ROOM.TABLE + 0.72, -1.2], 0.018, 5), white);
    tb.build(T);

    // ---------------- dossiers ----------------
    const COLS = ["#c4513d", "#3c8a5c", "#d9a64a", "#5682b8", "#9a6fae"];
    const docs = COLS.map((c, i) => {
      const g = new THREE.Group(), d = new Batch(), W = DOC.W, L = DOC.L, H = DOC.T, cover = flat(c), dark = lam(`efDocEdge${i}`, () => ({ color: new THREE.Color(c).multiplyScalar(0.72) }));
      d.add(box(-W / 2, 0, -L / 2, W / 2, 0.025, L / 2), cover).add(box(-W / 2, H - 0.025, -L / 2, W / 2, H, L / 2), cover).add(box(-W / 2, 0.025, -L / 2, -W / 2 + 0.05, H - 0.025, L / 2), dark);
      d.add(box(-W / 2 + 0.05, 0.03, -L / 2 + 0.04, W / 2 - 0.03, H - 0.03, L / 2 - 0.04), white).add(box(W / 2 - 0.045, 0.06, -L / 2 + 0.05, W / 2 - 0.025, 0.075, L / 2 - 0.05), flat("#cfc2a4"));
      d.add(box(-0.46 * W, H, -0.37 * L, 0.46 * W, H + 0.008, 0.37 * L), flat("#fff6e2")); // label
      for (const z of [-0.435, 0.435]) d.add(box(-W / 2 - 0.006, H, z * L - 0.03, W / 2 + 0.006, H + 0.007, z * L + 0.03), dark); // cloth tapes
      d.build(g); g.visible = false; g.matrixAutoUpdate = false; G.add(g);
      return g;
    });

    // ---------------- rubber stamp ----------------
    const S = new THREE.Group(), st = new Batch();
    st.add(boxC(0, 0.05, 0, 0.62, 0.1, 0.34), flat("#b5382c")).add(boxC(0, 0.16, 0, 0.66, 0.14, 0.38), wood).add(new THREE.CylinderGeometry(0.075, 0.12, 0.42, 14).translate(0, 0.42, 0), wood).add(new THREE.SphereGeometry(0.15, 16, 12).translate(0, 0.7, 0), woodD);
    st.build(S); S.matrixAutoUpdate = false; G.add(S);

    // ---------------- wall calendar ----------------
    const [cx, cy, cz] = ROOM.CAL, C = new THREE.Group(), cb = new Batch(), w = ROOM.CAL_W, h = ROOM.CAL_H; G.add(C);
    cb.add(boxC(cx, cy, cz - 0.03, w + 0.24, h + 0.24, 0.1), woodD).add(boxC(cx, cy, cz + 0.045, w, h, 0.07), white).add(boxC(cx, cy + h / 2 - 0.02, cz + 0.1, w + 0.1, 0.14, 0.12), brass);
    cb.build(C);
    const leaves = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 8).translate(0, -h / 2, 0), lam("efLeaf", () => ({ color: "#fff6e2", emissive: "#6a6250", side: THREE.DoubleSide }))); m.position.set(cx, cy + h / 2 - 0.08, cz + 0.13 + 0.012 * (2 - i)); G.add(m); return m; });

    // ---------------- contract, crate, easel ----------------
    const R = new THREE.Group(), rb = new Batch(); G.add(R);
    rb.add(new THREE.CylinderGeometry(0.12, 0.12, 1.15, 16).rotateZ(Math.PI / 2), white).add(new THREE.CylinderGeometry(0.128, 0.128, 0.13, 16).rotateZ(Math.PI / 2), flat("#c8372c")).add(new THREE.SphereGeometry(0.09, 10, 8).scale(1, 1, 0.6).translate(0, 0, 0.13), flat("#c8372c"));
    rb.build(R);
    const K = new THREE.Group(), kb = new Batch(), [kx, ky, kz] = ROOM.CRATE; G.add(K);
    kb.add(box(kx - 1.0, 0.06, kz - 0.75, kx + 1.0, ky, kz + 0.75), flat("#c08a54"));
    for (const y of [0.2, 0.48]) kb.add(box(kx - 1.03, y - 0.09, kz - 0.78, kx + 1.03, y + 0.09, kz + 0.78), flat("#d49f66"));
    for (const x of [-0.85, 0.85]) kb.add(boxC(kx + x, ky / 2, kz + 0.79, 0.14, ky, 0.05), woodD);
    kb.build(K);
    const E = new THREE.Group(), eb = new Batch(), [ex, ey, ez] = ROOM.EASEL, ew = ROOM.EASEL_W, eh = ROOM.EASEL_H, tilt = at(ex, ey, ez).multiply(new THREE.Matrix4().makeRotationX(-0.13)); G.add(E);
    eb.add(boxC(0, 0, 0, ew, eh, 0.06), flat("#fff9ea"), tilt);
    for (const s of [-1, 1]) eb.add(boxC(s * (ew / 2 + 0.05), 0, 0.02, 0.14, eh + 0.24, 0.14), wood, tilt).add(boxC(0, s * (eh / 2 + 0.05), 0.02, ew + 0.24, 0.14, 0.14), wood, tilt).add(rod([ex + s * 0.95, 0, ez + 0.32], [ex + s * 0.28, 3.4, ez - 0.32], 0.06, 7), woodD);
    eb.add(rod([ex, 0, ez - 1.5], [ex, 3.2, ez - 0.36], 0.06, 7), woodD).add(boxC(ex, ey - eh / 2 - 0.16, ez + 0.2, ew + 0.3, 0.09, 0.34), woodD);
    eb.build(E);

    return {
      group: G,
      fogScale: 6,
      update: (t: number, p: SetParams) => {
        const q = p as EiffelParams;
        docs.forEach((g, i) => { const d = q.docs?.[i] ?? null; g.visible = Boolean(d); if (d) g.matrix.copy(docMatrix(d)); });
        S.visible = Boolean(q.stamp);
        if (q.stamp) {
          const k = clamp01(q.stamp.k), m = docMatrix(q.stamp.on), s = q.stamp.on.s ?? 1;
          S.matrix.copy(m).multiply(new THREE.Matrix4().makeTranslation((q.stamp.x ?? 0) * DOC.W, DOC.T + 0.01 + (1 - k) * 1.5, -(q.stamp.y ?? 0) * DOC.L)).multiply(new THREE.Matrix4().makeRotationZ((1 - k) * 0.35)).multiply(new THREE.Matrix4().makeScale(1 / Math.sqrt(s), 1 / Math.sqrt(s), 1 / Math.sqrt(s)));
        }
        C.visible = q.leaves !== undefined;
        leaves.forEach((m, i) => { // each leaf swings up, comes off and sails down to the floor
          const u = clamp01((q.leaves ?? 0) - i), a = smoother(clamp01(u / 0.5)), f = clamp01((u - 0.35) / 0.65);
          m.visible = u < 1 && q.leaves !== undefined;
          m.rotation.set(-0.95 * a - 0.5 * f, 0, 0.5 * f * (i % 2 ? 1 : -1));
          m.position.set(cx + (i % 2 ? 1 : -1) * 1.3 * f, cy + h / 2 - 0.08 + 0.12 * Math.sin(Math.PI * Math.min(1, f * 1.4)) * (1 - f) - 5.6 * f * f, cz + 0.13 + 0.012 * (2 - i) + 0.7 * f);
        });
        R.visible = Boolean(q.scroll); if (q.scroll) { R.position.set(...q.scroll); R.rotation.set(0, 0, 0.06 * Math.sin(3 * t)); }
        K.visible = q.crate === true; E.visible = q.easel === true; T.visible = q.table !== false;
      },
    };
  },
};
