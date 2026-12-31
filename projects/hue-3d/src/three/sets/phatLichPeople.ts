// EP14: the people of the court and the village. Folk3D bodies dressed for the ceremony: robes to the ground with wide sleeves, the
// winged cap of the civil mandarins (round) and of the military ones (square), guards, craftsmen, the king seen from behind.
// Hands are solved onto the thing they hold, so a brush, a mallet or a book always sits in the hand. Metres, front = +z.
import * as THREE from "three";
import { hueFolk } from "../engine/toon";
import { Folk3DInstance } from "../folk3d";
import { Batch, boxC, figure, rod } from "../kit";
import { lerp, type FolkExpr, type FolkMode, type V3 } from "../spec";
import { cloneBanSocProp } from "./phatLich";
import { C, makeBook } from "./phatLichKit";

type Rig = { readonly body: THREE.Group; readonly head: THREE.Group; readonly legs: THREE.Group[]; readonly arms: THREE.Group[]; readonly fores: THREE.Group[]; solveArmIK: (i: number, x: number, y: number, z: number, px: number, py: number, pz: number) => void };
export type Role = "van" | "vo" | "linh" | "dan" | "khach" | "vua" | "tho";
/** hold: book flat against the chest · up: book over the head · give: book pushed forward · carry: arms under a load · spear · beat: two
 *  drumsticks · write: brush, its tip at `at` · carve: chisel tip at `at`, mallet · cap: hands to the hat · point: right arm out ·
 *  pole: hand on a shoulder pole · reach: both hands at `at` / `at2` · beg: both hands raised, palms up · mouth: hands over the mouth */
export type Hands = "hold" | "up" | "give" | "carry" | "spear" | "beat" | "write" | "carve" | "cap" | "point" | "pole" | "reach" | "beg" | "mouth" | "hot" | "whip" | "scroll";
export type Pose = {
  readonly p: V3; readonly yaw?: number; readonly mode?: FolkMode; readonly expr?: FolkExpr; readonly walk?: boolean; readonly hands?: Hands; readonly k?: number; readonly book?: boolean; readonly s?: number; readonly tilt?: number;
  /** bend at the hip (rad), kneeling 0..1, and seated 0..1 */
  readonly bow?: number; readonly kneel?: number; readonly sit?: number; readonly look?: number; readonly turn?: number; readonly noHat?: boolean; readonly noSpear?: boolean;
  /** points in the person's own frame (feet at 0, front +z) */
  readonly at?: V3; readonly at2?: V3;
};
export const LICH_FOLK: Record<Role, readonly number[]> = { van: [113, 125, 126], vo: [111, 127], linh: [101, 102, 103, 100], dan: [117, 118, 100, 103, 101, 3, 122, 5, 117, 118], khach: [119, 120, 2, 119, 4, 120], vua: [112], tho: [117, 101, 100] };
const HIP = 0.8, KNEEL = 0.6, SIT = 0.34, ROBED: readonly Role[] = ["van", "vo", "vua"];
type ToolId = "brush" | "chisel" | "mallet" | "stickL" | "stickR" | "hot" | "cane";

const buildTool = (id: ToolId) => {
  const g = new THREE.Group(), b = new Batch(), wood = figure("#7a4a2c");
  // Shortened, authentic calligraphy brush (top ends cleanly at +0.13 so it NEVER stabs the scholar's chin!)
  if (id === "brush") b.add(rod([0, -0.09, 0], [0, 0.13, 0], 0.015, 8), wood).add(new THREE.ConeGeometry(0.026, 0.095, 10).rotateX(Math.PI).translate(0, -0.135, 0), figure(C.ink)).add(rod([0, 0.105, 0], [0, 0.13, 0], 0.02, 8), figure(C.gold));
  if (id === "chisel") b.add(rod([0, -0.06, 0], [0, 0.12, 0], 0.024, 8), wood).add(boxC(0, -0.12, 0, 0.038, 0.13, 0.014), figure("#cfd6de")).add(rod([0, 0.1, 0], [0, 0.125, 0], 0.029, 8), figure("#4a4048"));
  if (id === "mallet") b.add(rod([0, 0, 0], [0.2, 0, 0], 0.017, 8), wood).add(new THREE.CylinderGeometry(0.062, 0.062, 0.17, 16).translate(0.23, 0, 0), figure("#c08a52"));
  if (id === "stickL" || id === "stickR") b.add(rod([0, 0, -0.05], [0, 0, 0.34], 0.017, 8), wood).add(new THREE.SphereGeometry(0.045, 12, 8).translate(0, 0, 0.35), figure("#e2453c"));
  if (id === "hot") b.add(boxC(0, 0.06, 0, 0.085, 0.24, 0.016), figure("#eef5ef")).add(boxC(0, 0.17, 0, 0.095, 0.024, 0.02), figure(C.gold));
  if (id === "cane") {
    const m = cloneBanSocProp("BS_GayTruong");
    if (m) { g.add(m); return g; }
    b.add(rod([0, -0.12, 0], [0, 0.42, 0], 0.032, 8), figure("#6b3a22")).add(boxC(0, 0.92, 0, 0.085, 0.72, 0.042), figure("#c5342b"));
  }
  b.build(g); return g;
};

export class Person {
  readonly f: Folk3DInstance; readonly hat = new THREE.Group(); readonly book = makeBook(0.92); readonly scroll = new THREE.Group();
  private readonly spear = new THREE.Group(); private readonly skirt = new THREE.Group(); private readonly rig: Rig; private readonly tools = new Map<ToolId, THREE.Group>(); private readonly nonla: boolean; private readonly robed: boolean;
  private readonly q = new THREE.Vector3(); private readonly ax = new THREE.Vector3(1, 0, 0);
  constructor(readonly role: Role, i: number) {
    const v = LICH_FOLK[role][i % LICH_FOLK[role].length], o = hueFolk(v), coat = figure(o.jacket), hem = figure(o.hem ?? C.gold);
    this.f = new Folk3DInstance(v); this.rig = this.f as unknown as Rig; this.nonla = o.hat === "nonla"; this.robed = ROBED.includes(role);
    const h = new Batch(), b = new Batch(), black = figure("#2a2430"), gold = figure(C.gold), red = figure("#e2453c");
    if (role === "van" || role === "vo") {
      const van = role === "van";
      if (van) h.add(new THREE.SphereGeometry(0.212, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1).translate(0, 0.09, -0.01), black).add(new THREE.SphereGeometry(0.13, 18, 12).scale(1, 1.05, 0.8).translate(0, 0.27, -0.09), black);
      else h.add(boxC(0, 0.18, -0.01, 0.37, 0.2, 0.37), black).add(boxC(0, 0.32, -0.08, 0.27, 0.16, 0.2), black).add(boxC(0, 0.405, -0.08, 0.29, 0.022, 0.22), gold);
      h.add(new THREE.TorusGeometry(0.215, 0.02, 8, 28).rotateX(Math.PI / 2).translate(0, 0.095, -0.01), gold).add(new THREE.SphereGeometry(0.036, 12, 8).translate(0, 0.2, van ? 0.185 : 0.19), red);
      // two wings attached cleanly with stems close to the cap
      for (const s of [-1, 1]) { const w = van ? 0.145 : 0.11, tip = van ? 0.05 : 0.26; const wing = (g: THREE.BufferGeometry) => g.translate(s * w, 0, 0).rotateZ(s * tip).translate(s * 0.175, 0.16, -0.06); h.add(rod([s * 0.14, 0.16, -0.06], [s * 0.22, 0.168, -0.065], 0.014, 6), black).add(wing(new THREE.SphereGeometry(1, 18, 10).scale(w, 0.05, 0.014)), black).add(wing(new THREE.TorusGeometry(1, 0.075, 6, 28).scale(w, 0.05, 0.12)), gold); }
      b.add(boxC(0, 1.07, 0.163, 0.21, 0.21, 0.02), figure(van ? "#f3e6c6" : "#f5c93f")).add(boxC(0, 1.07, 0.176, 0.15, 0.15, 0.012), figure(van ? "#3f8fc8" : "#c5342b")).add(new THREE.SphereGeometry(0.045, 10, 8).scale(1, 1, 0.4).translate(0, 1.07, 0.184), gold);
    }
    if (role === "vua") {
      // Mũ Cửu Long (Xung Thiên Quan): black-gold two-tier imperial crown, front dragon crest + ruby pearl, sweeping royal wings
      const lacquer = figure("#221c28"), jade = figure("#f2f6ef");
      h.add(new THREE.CylinderGeometry(0.195, 0.215, 0.17, 26).translate(0, 0.14, -0.01), lacquer)
        .add(new THREE.SphereGeometry(0.175, 20, 12).scale(1, 0.85, 0.92).translate(0, 0.28, -0.05), lacquer)
        .add(new THREE.TorusGeometry(0.214, 0.018, 8, 28).rotateX(Math.PI / 2).translate(0, 0.075, -0.01), gold)
        .add(new THREE.TorusGeometry(0.198, 0.015, 8, 28).rotateX(Math.PI / 2).translate(0, 0.23, -0.01), gold)
        .add(boxC(0, 0.21, 0.178, 0.14, 0.13, 0.032), gold)
        .add(new THREE.SphereGeometry(0.042, 12, 8).translate(0, 0.21, 0.2), red)
        .add(new THREE.SphereGeometry(0.052, 12, 8).translate(0, 0.43, -0.05), red);
      for (const s of [-1, 1]) {
        const w = (g: THREE.BufferGeometry) => g.translate(s * 0.13, 0, 0).rotateZ(s * 0.65).translate(s * 0.20, 0.19, -0.11);
        h.add(w(new THREE.SphereGeometry(1, 16, 10).scale(0.13, 0.05, 0.016)), lacquer).add(w(new THREE.TorusGeometry(1, 0.08, 6, 24).scale(0.13, 0.05, 0.12)), gold);
      }
      for (let k = 0; k < 7; k++) { const a = Math.PI + (k - 3) * 0.42; h.add(new THREE.SphereGeometry(0.025, 8, 6).translate(Math.sin(a) * 0.205, 0.15, Math.cos(a) * 0.205), k % 2 ? red : figure("#3aa36a")); }
      // Hoàng Bào (Emperor's Dragon Robe): crimson cloud collar (Vân Kiên), front+back Đoàn Long dragon roundels, Jade Belt (Đai Ngọc)
      b.add(new THREE.TorusGeometry(0.185, 0.028, 8, 28).rotateX(Math.PI / 2).scale(1.12, 1, 0.94).translate(0, 1.24, 0), red)
        .add(new THREE.TorusGeometry(0.192, 0.014, 6, 28).rotateX(Math.PI / 2).scale(1.14, 1, 0.96).translate(0, 1.225, 0), gold);
      for (const z of [0.168, -0.168]) {
        const sg = z > 0 ? 1 : -1;
        b.add(new THREE.CylinderGeometry(0.145, 0.145, 0.022, 26).rotateX(Math.PI / 2).translate(0, 1.04, z), figure("#c5342b"))
          .add(new THREE.TorusGeometry(0.142, 0.016, 6, 28).translate(0, 1.04, z + sg * 0.014), gold)
          .add(new THREE.TorusGeometry(0.068, 0.022, 6, 22, 4.7).translate(0, 1.04, z + sg * 0.018), figure("#fff1c2"))
          .add(new THREE.SphereGeometry(0.024, 8, 8).translate(0.04 * sg, 1.05, z + sg * 0.022), red);
      }
      // Imperial jade belt plaques & pendant
      b.add(new THREE.TorusGeometry(0.208, 0.026, 8, 28).rotateX(Math.PI / 2).scale(1.06, 1, 0.88).translate(0, 0.885, 0), red);
      for (let k = 0; k < 6; k++) {
        const a = ((k - 2.5) / 3) * 1.15;
        b.add(boxC(Math.sin(a) * 0.215, 0.885, Math.cos(a) * 0.185, 0.046, 0.052, 0.018).rotateY(a), jade);
      }
      b.add(boxC(0, 0.72, 0.205, 0.052, 0.18, 0.016), jade).add(boxC(0, 0.62, 0.205, 0.064, 0.032, 0.022), gold);
    }
    if (role === "linh") {
      h.add(new THREE.ConeGeometry(0.3, 0.2, 24).translate(0, 0.2, 0), figure("#e3bb62")).add(new THREE.TorusGeometry(0.292, 0.012, 6, 28).rotateX(Math.PI / 2).translate(0, 0.105, 0), red).add(new THREE.SphereGeometry(0.04, 10, 8).translate(0, 0.315, 0), red);
      b.add(new THREE.LatheGeometry([[0.222, 0.7], [0.206, 0.92], [0.2, 1.12], [0.188, 1.22], [0.15, 1.285]].map(([r, y]) => new THREE.Vector2(r, y)), 24).scale(1.06, 1, 0.9), figure("#cf3a30")).add(new THREE.TorusGeometry(0.222, 0.018, 6, 28).rotateX(Math.PI / 2).scale(1.06, 1, 0.9).translate(0, 0.71, 0), gold).add(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 20).rotateX(Math.PI / 2).translate(0, 1.06, 0.182), figure(C.cream)).add(new THREE.TorusGeometry(0.212, 0.026, 8, 28).rotateX(Math.PI / 2).scale(1.06, 1, 0.9).translate(0, 0.88, 0), figure("#2f3a55"));
    }
    if (role === "tho") { // craftsmen: rolled headband, long work apron
      h.add(new THREE.TorusGeometry(0.186, 0.032, 8, 26).rotateX(Math.PI / 2 - 0.15).translate(0, 0.08, 0), figure("#f3e6c6"));
      b.add(new THREE.LatheGeometry([[0.222, 0.56], [0.212, 0.8], [0.2, 1.0], [0.192, 1.14]].map(([r, y]) => new THREE.Vector2(r, y)), 18, -1.0, 2.0).scale(1.06, 1, 0.92), figure("#e4c88f"));
    }
    if (this.robed) { // robe down to the shoes and wide sleeves
      const sk = new Batch(), R = 0.312;
      sk.add(new THREE.LatheGeometry([[0.196, 0.06], [0.224, -0.12], [0.262, -0.36], [0.295, -0.58], [R, -0.71], [0.02, -0.7]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 28).scale(1.06, 1, 0.9), coat).add(new THREE.TorusGeometry(R, 0.02, 6, 32).rotateX(Math.PI / 2).scale(1.06, 1.3, 0.9).translate(0, -0.685, 0), hem);
      sk.build(this.skirt); this.skirt.position.y = HIP; this.f.group.add(this.skirt);
      for (const fore of this.rig.fores) { const c = new Batch(); c.add(new THREE.LatheGeometry([[0.055, 0.0], [0.075, -0.07], [0.108, -0.17], [0.1, -0.175], [0.04, -0.12]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 18), coat).add(new THREE.TorusGeometry(0.106, 0.011, 6, 22).rotateX(Math.PI / 2).translate(0, -0.168, 0), hem); c.build(fore); }
    }
    if (!h.empty) h.build(this.hat); this.rig.head.add(this.hat); if (!b.empty) b.build(this.rig.body);
    const sp = new Batch(); sp.add(rod([0, -1.05, 0], [0, 1.3, 0], 0.024, 8), figure("#6b3a22")).add(new THREE.ConeGeometry(0.06, 0.3, 6).scale(1, 1, 0.5).translate(0, 1.44, 0), figure("#d9dee6")).add(new THREE.SphereGeometry(0.065, 10, 8).scale(1, 1.3, 1).translate(0, 1.22, 0), red); sp.build(this.spear);
    this.f.group.add(this.spear); this.rig.body.add(this.book);
    const sc = cloneBanSocProp("BS_ToSoDang");
    if (sc) {
      this.scroll.add(sc);
    } else {
      const sb = new Batch();
      sb.add(new THREE.CylinderGeometry(0.052, 0.052, 0.56, 14).rotateZ(Math.PI / 2), figure("#f5c93f")).add(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 14).rotateZ(Math.PI / 2), figure("#c5342b")).build(this.scroll);
    }
    this.rig.body.add(this.scroll);
    this.book.visible = this.spear.visible = this.scroll.visible = false;
  }
  private tool(id: ToolId, p: V3, rx = 0, ry = 0, rz = 0) { let g = this.tools.get(id); if (!g) { g = buildTool(id); this.tools.set(id, g); this.f.group.add(g); } g.visible = true; g.position.set(...p); g.rotation.set(rx, ry, rz); }

  put(t: number, o: Pose) {
    const { f, rig } = this, k = o.k ?? 0, kn = o.kneel ?? 0, sit = o.sit ?? 0, bow = o.bow ?? 0, s = o.s ?? 1, up = KNEEL * kn + SIT * sit;
    f.group.visible = true; f.group.position.set(o.p[0], o.p[1] - up * s, o.p[2]); f.group.rotation.set(0, o.yaw ?? 0, o.tilt ?? 0); f.group.scale.setScalar(s);
    f.pose({ t, mode: o.mode ?? "stand", expr: o.expr ?? "neutral", walking: o.walk ?? false });
    if (this.robed) for (const l of rig.legs) l.rotation.x *= 0.42;
    if (kn > 0) for (const l of rig.legs) l.rotation.x = 1.28 * kn;
    if (sit > 0) for (const l of rig.legs) l.rotation.x = -0.52 * sit;
    if (sit > 0) {
      this.skirt.position.set(0, HIP + 0.02 * sit, 0.08 * sit);
      this.skirt.rotation.x = -0.22 * sit;
      this.skirt.scale.set(1.06, 1 - 0.18 * sit, 1 + 0.22 * sit);
    } else {
      this.skirt.position.set(0, HIP, 0);
      this.skirt.rotation.x = 1.12 * kn;
      this.skirt.scale.set(1 + 0.12 * kn, 1 - 0.12 * kn, 1 + 0.25 * kn);
    }
    if (bow) { rig.body.rotation.x = bow; rig.body.position.z = -HIP * Math.sin(bow); rig.body.position.y = HIP * (1 - Math.cos(bow)); }
    if (o.look) rig.head.rotation.x = o.look;
    if (o.turn) rig.head.rotation.y = o.turn;
    this.hat.visible = !o.noHat; this.spear.visible = o.hands === "spear" && !o.noSpear; this.book.visible = Boolean(o.book); this.scroll.visible = o.hands === "scroll"; for (const g of this.tools.values()) g.visible = false;
    const ik = (i: number, x: number, y: number, z: number, p?: V3) => rig.solveArmIK(i, x, y, z, ...(p ?? [(i ? 1 : -1) * 0.8, -0.8, -0.1])), both = (x: number, y: number, z: number) => { ik(0, -x, y, z); ik(1, x, y, z); };
    /** the same with a point of the person's frame (undoes the bow, the kneeling/sitting drop and the scale) */
    const to = (i: number, p: V3, pole?: V3) => { const v = this.q.set(p[0], p[1] + up, p[2]).sub(rig.body.position).applyAxisAngle(this.ax, -rig.body.rotation.x); ik(i, v.x, v.y, v.z, pole); };
    const lay = (y: number, z: number, rx: number, q = 0.92) => { this.book.position.set(0, y, z); this.book.rotation.set(rx, 0, 0); this.book.scale.setScalar(q); };
    switch (o.hands) {
      case "hold": both(0.19, 0.93, 0.36); lay(1.0, 0.33, 1.05, 0.86); break;
      case "hot": {
        const hp: V3 = [0.16, 0.96, 0.28];
        to(0, [-0.14, 0.88, 0.22], [-0.85, -0.6, -0.1]); to(1, hp, [0.85, -0.6, -0.1]);
        this.tool("hot", [hp[0], hp[1] + up, hp[2] + 0.02], 0.14, 0, -0.12);
        break;
      }
      case "give": { const z = lerp(0.3, 0.42, k); both(0.18, 1.02, z); lay(1.05, z + 0.03, 0.5, 0.86); break; }
      case "carry": both(0.17, 0.9, 0.35); break;
      case "beg": both(0.17, 1.3 + 0.12 * k, 0.4); lay(1.36 + 0.12 * k, 0.4, 0.35, 0.8); break;
      case "up": if (this.nonla) { ik(1, lerp(0.3, 0.5, k), lerp(1.1, 1.52, k), 0.16); this.book.position.set(lerp(0.32, 0.56, k), lerp(1.25, 1.74, k), 0.18); this.book.rotation.set(1.4, 0, -0.18); this.book.scale.setScalar(0.72); } else { both(0.18, lerp(1.15, 1.7, k), lerp(0.36, 0.1, k)); lay(lerp(1.2, 2.0, k), lerp(0.4, 0.1, k), 1.42, 0.82); } break;
      case "spear": { const p: V3 = [-0.3, 1.05, 0.24]; to(0, p); this.spear.position.set(...p); this.spear.rotation.set(0, 0, -k); break; }
      case "beat": { const R: V3 = [-0.17, lerp(1.62, 1.3, k), lerp(0.24, 0.4, k)], L: V3 = [0.17, lerp(1.3, 1.62, k), lerp(0.4, 0.24, k)]; to(0, R); to(1, L); this.tool("stickR", R, lerp(-0.95, 0.05, k)); this.tool("stickL", L, lerp(0.05, -0.95, k)); break; }
      case "write": {
        // Right hand grips brush tilted naturally outward/forward AWAY from the scholar's face/chin!
        const q = o.at ?? [0, 0.84, 0.48], grip: V3 = [q[0] - 0.04, q[1] + 0.145, q[2] - 0.04];
        to(0, grip, [-0.95, -0.2, -0.3]);
        this.tool("brush", [grip[0], grip[1] + up, grip[2]], 0.34, 0, -0.28);
        to(1, o.at2 ?? [0.24, q[1] + 0.03, q[2] + 0.02], [0.9, -0.4, -0.2]);
        break;
      }
      case "whip": {
        // Two-handed heavy wooden court trượng (`BS_GayTruong`) swing arcing cleanly down onto the mat!
        const swing = lerp(-0.55, 1.92, k);
        const handR: V3 = [-0.14, lerp(1.56, 1.02, k), lerp(0.08, 0.36, k)];
        const handL: V3 = [0.06, handR[1] + 0.22 * Math.cos(swing), handR[2] + 0.22 * Math.sin(swing)];
        to(0, handR, [-0.85, 0.05, -0.2]);
        to(1, handL, [0.85, 0.05, -0.2]);
        this.tool("cane", [handR[0] + 0.04, handR[1] + up, handR[2]], swing, 0, -0.05);
        break;
      }
      case "scroll": {
        // Kneeling/standing mandarin raises royal yellow-silk memorial scroll (`BS_ToSoDang`) cleanly in BOTH hands!
        const sy = 1.24 + 0.08 * k;
        both(0.22, sy, 0.40);
        this.scroll.position.set(0, sy + 0.05, 0.44);
        this.scroll.rotation.set(0.18, 0, 0);
        this.scroll.scale.setScalar(1.08);
        break;
      }
      case "carve": {
        const q = o.at ?? [0, 0.84, 0.42], c: V3 = [q[0] + 0.03, q[1] + 0.145, q[2] - 0.02], m: V3 = [q[0] - 0.24, q[1] + 0.19 + 0.08 * k, q[2] - 0.02];
        to(1, c, [0.9, -0.3, -0.2]);
        this.tool("chisel", [c[0], c[1] + up, c[2]], -0.18, 0, -0.14);
        to(0, m, [-0.95, -0.25, -0.3]);
        this.tool("mallet", [m[0], m[1] + up, m[2]], 0, 0, 0.55 * k);
        break;
      }
      case "cap": both(0.26, 1.66, 0.07); break;
      case "mouth": both(0.05, 1.42, 0.24); break;
      case "point": ik(1, 0.5, lerp(1.3, 1.48, k), 0.3); break;
      case "pole": {
        // Palanquin bearer grips carrying pole cleanly resting on outer shoulder (y = 1.32, x = +/-0.18)!
        const side = k ? 1 : -1;
        ik(k ? 1 : 0, side * 0.19, 1.35, 0.18);
        ik(k ? 0 : 1, -side * 0.25, 0.88, 0.06);
        break;
      }
      case "reach": if (o.at) to(0, o.at); if (o.at2) to(1, o.at2); break;
      default:
    }
  }
}
