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

type Rig = { readonly body: THREE.Group; readonly head: THREE.Group; readonly legs: THREE.Group[]; readonly arms: THREE.Group[]; readonly fores: THREE.Group[]; readonly ikE: THREE.Vector3; solveArmIK: (i: number, x: number, y: number, z: number, px: number, py: number, pz: number) => void };
export type Role = "van" | "vo" | "linh" | "dan" | "khach" | "vua" | "tho";
/** hold: book flat against the chest · up: book over the head · give: book pushed forward · carry: arms under a load · spear · beat: two
 *  drumsticks, their heads on the skin at `at` / `at2` · ram: bell log in both hands · write: brush, its tip at `at`, left hand flat at `at2` ·
 *  abacus: index fingertip on the bead at `at`, left hand flat on the frame at `at2` · lay: right fist at `at`, left hand flat at `at2` ·
 *  carve: chisel tip at `at`, mallet (k = 1: the blow lands) · staff: court staff stood upright · cap: hands to the hat · point: right arm out ·
 *  pole: hand on a shoulder pole · reach: both hands at `at` / `at2` · beg: both hands raised, palms up · mouth: hands over the mouth */
export type Hands = "hold" | "up" | "give" | "carry" | "spear" | "beat" | "write" | "carve" | "cap" | "point" | "pole" | "reach" | "beg" | "mouth" | "hot" | "staff" | "ram" | "lay" | "scroll" | "abacus";
export type Pose = {
  readonly p: V3; readonly yaw?: number; readonly mode?: FolkMode; readonly expr?: FolkExpr; readonly walk?: boolean; readonly hands?: Hands; readonly k?: number; readonly book?: boolean; readonly s?: number; readonly tilt?: number;
  /** bend at the hip (rad), kneeling 0..1, and seated 0..1 */
  readonly bow?: number; readonly kneel?: number; readonly sit?: number; readonly look?: number; readonly turn?: number; readonly noHat?: boolean; readonly noSpear?: boolean;
  /** spear in the left hand */
  readonly left?: boolean;
  /** points in the person's own frame (feet at 0, front +z) */
  readonly at?: V3; readonly at2?: V3;
};
export const LICH_FOLK: Record<Role, readonly number[]> = { van: [113, 125, 126], vo: [111, 127], linh: [101, 102, 103, 100], dan: [117, 118, 100, 103, 101, 3, 122, 5, 117, 118], khach: [119, 120, 2, 119, 4, 120], vua: [112], tho: [117, 101, 100] };
const HIP = 0.8, KNEEL = 0.44, SIT = 0.34, ROBED: readonly Role[] = ["van", "vo", "vua"];
type ToolId = "handWrite" | "handPick" | "handLay" | "chisel" | "mallet" | "stickL" | "stickR" | "hot" | "cane" | "log";
/** the modelled hands (ban_soc_props.glb): where the cuff of the sleeve closes round the wrist, from the point that touches the prop */
const HAND_WRIST: Readonly<Record<"handWrite" | "handPick" | "handLay", V3>> = { handWrite: [-0.058, 0.108, -0.135], handPick: [-0.035, 0.068, -0.17], handLay: [0.002, 0.045, -0.085] };
const HAND_S = 1.05, CHISEL = { len: 0.2, rx: -0.3, rz: -0.12 }, STICK = 0.38;

const buildTool = (id: ToolId, skin: THREE.Material) => {
  const g = new THREE.Group(), b = new Batch(), wood = figure("#7a4a2c");
  if (id === "handWrite" || id === "handPick" || id === "handLay") {
    const m = cloneBanSocProp(id === "handWrite" ? "BS_TayCamBut" : id === "handPick" ? "BS_TayGay" : "BS_TayDe");
    if (m) { m.traverse((o) => { if (o instanceof THREE.Mesh) o.material = skin; }); g.add(m); }
    if (id === "handWrite") { const q = cloneBanSocProp("BS_ButLong"); if (q) g.add(q); }
    g.scale.setScalar(HAND_S);
    return g;
  }
  if (id === "chisel") b.add(boxC(0, 0.045, 0, 0.034, 0.09, 0.012), figure("#cfd6de")).add(rod([0, 0.08, 0], [0, CHISEL.len - 0.02, 0], 0.02, 8), wood).add(rod([0, CHISEL.len - 0.025, 0], [0, CHISEL.len, 0], 0.025, 8), figure("#4a4048")); // tip at the origin
  if (id === "mallet") b.add(rod([-0.05, 0, 0], [0.2, 0, 0], 0.016, 8), wood).add(new THREE.CylinderGeometry(0.046, 0.046, 0.13, 16).translate(0.2, 0, 0), figure("#c08a52"));
  if (id === "log") b.add(rod([0, 0, -0.3], [0, 0, 0.62], 0.05, 12), wood).add(rod([0, 0, 0.5], [0, 0, 0.56], 0.056, 12), figure("#c5342b")).add(rod([0, 0, -0.26], [0, 0, -0.2], 0.056, 12), figure("#c5342b"));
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
  private readonly spear = new THREE.Group(); private readonly skirt = new THREE.Group(); private readonly rig: Rig; private readonly tools = new Map<ToolId, THREE.Group>(); private readonly nonla: boolean; private readonly skin: THREE.Material; private readonly robed: boolean;
  private readonly q = new THREE.Vector3(); private readonly ax = new THREE.Vector3(1, 0, 0);
  constructor(readonly role: Role, i: number) {
    const v = LICH_FOLK[role][i % LICH_FOLK[role].length], o = hueFolk(v), coat = figure(o.jacket), hem = figure(o.hem ?? C.gold);
    this.skin = figure(o.skin ?? "#ecc9a2");
    this.f = new Folk3DInstance(v); this.rig = this.f as unknown as Rig; this.nonla = o.hat === "nonla"; this.robed = ROBED.includes(role);
    const h = new Batch(), b = new Batch(), black = figure("#2a2430"), gold = figure(C.gold), red = figure("#e2453c");
    if (role === "van" || role === "vo") {
      const van = role === "van";
      if (van) h.add(new THREE.SphereGeometry(0.212, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1).translate(0, 0.09, -0.01), black).add(new THREE.SphereGeometry(0.13, 18, 12).scale(1, 1.05, 0.8).translate(0, 0.27, -0.09), black);
      else h.add(boxC(0, 0.18, -0.01, 0.37, 0.2, 0.37), black).add(boxC(0, 0.32, -0.08, 0.27, 0.16, 0.2), black).add(boxC(0, 0.405, -0.08, 0.29, 0.022, 0.22), gold);
      h.add(new THREE.TorusGeometry(0.215, 0.02, 8, 28).rotateX(Math.PI / 2).translate(0, 0.095, -0.01), gold).add(new THREE.SphereGeometry(0.036, 12, 8).translate(0, 0.2, van ? 0.185 : 0.19), red);
      // two wings attached cleanly with stems close to the cap
      for (const s of [-1, 1]) { const w = van ? 0.145 : 0.11, tip = van ? 0.05 : 0.26; const wing = (g: THREE.BufferGeometry) => g.translate(s * w, 0, 0).rotateZ(s * tip).translate(s * 0.175, 0.16, -0.06); h.add(rod([s * 0.14, 0.16, -0.06], [s * 0.22, 0.168, -0.065], 0.014, 6), black).add(wing(new THREE.SphereGeometry(1, 18, 10).scale(w, 0.05, 0.014)), black).add(wing(new THREE.TorusGeometry(1, 0.075, 6, 28).scale(w, 0.05, 0.12)), gold); }
      b.add(boxC(0, 1.1, 0.158, 0.19, 0.19, 0.016), figure(van ? "#f3e6c6" : "#f5c93f")).add(boxC(0, 1.1, 0.168, 0.14, 0.14, 0.01), figure(van ? "#3f8fc8" : "#c5342b")).add(new THREE.SphereGeometry(0.045, 10, 8).scale(1, 1, 0.4).translate(0, 1.1, 0.174), gold);
    }
    if (role === "vua") {
      // Mũ Cửu Long (Xung Thiên Quan): black-gold two-tier imperial crown, front dragon crest + ruby pearl, sweeping royal wings
      const lacquer = figure("#221c28"), jade = figure("#f2f6ef");
      h.add(new THREE.SphereGeometry(0.197, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.50).scale(1.01, 1.05, 1.04).rotateX(-0.34), lacquer)
        .add(new THREE.CylinderGeometry(0.195, 0.215, 0.17, 26).translate(0, 0.14, -0.01), lacquer)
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
      // Hoàng Bào (Emperor's Dragon Robe): crimson cloud collar (Vân Kiên), crisp compact Đoàn Long roundels, snug Jade Belt
      b.add(new THREE.TorusGeometry(0.180, 0.024, 8, 28).rotateX(Math.PI / 2).scale(1.10, 1, 0.92).translate(0, 1.24, 0), red)
        .add(new THREE.TorusGeometry(0.186, 0.012, 6, 28).rotateX(Math.PI / 2).scale(1.12, 1, 0.94).translate(0, 1.225, 0), gold);
      for (const z of [0.156, -0.156]) {
        const sg = z > 0 ? 1 : -1;
        b.add(new THREE.CylinderGeometry(0.112, 0.112, 0.014, 24).rotateX(Math.PI / 2).translate(0, 1.075, z), figure("#9e221b"))
          .add(new THREE.TorusGeometry(0.110, 0.013, 6, 24).translate(0, 1.075, z + sg * 0.008), gold)
          .add(new THREE.TorusGeometry(0.052, 0.016, 6, 20, 4.4).translate(0, 1.075, z + sg * 0.011), gold)
          .add(new THREE.SphereGeometry(0.020, 8, 8).translate(0.03 * sg, 1.08, z + sg * 0.013), figure("#ff7038"));
      }
      // Imperial jade belt snugly hugging waist (zero protruding loop!)
      b.add(new THREE.TorusGeometry(0.194, 0.020, 8, 28).rotateX(Math.PI / 2).scale(1.05, 1, 0.87).translate(0, 0.885, 0), red);
      for (let k = 0; k < 6; k++) {
        const a = ((k - 2.5) / 3) * 1.15;
        b.add(boxC(Math.sin(a) * 0.200, 0.885, Math.cos(a) * 0.172, 0.042, 0.046, 0.014).rotateY(a), jade);
      }
      b.add(boxC(0, 0.72, 0.192, 0.046, 0.16, 0.014), jade).add(boxC(0, 0.63, 0.192, 0.056, 0.028, 0.018), gold);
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
    // the caps of the mandarins replace the turban underneath and sit above the brow: forehead and eyebrows stay free
    if (role === "van" || role === "vo") {
      const turban = figure(o.cap ?? "#241c2a");
      this.rig.head.traverse((m) => { if (m instanceof THREE.Mesh && m.material === turban) m.visible = false; });
      this.hat.position.y = 0.022;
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
  private tool(id: ToolId, p: V3, rx = 0, ry = 0, rz = 0) { let g = this.tools.get(id); if (!g) { g = buildTool(id, this.skin); this.tools.set(id, g); this.f.group.add(g); } g.visible = true; g.position.set(...p); g.rotation.set(rx, ry, rz); }

  put(t: number, o: Pose) {
    const { f, rig } = this, k = o.k ?? 0, kn = o.kneel ?? 0, sit = o.sit ?? 0, bow = o.bow ?? 0, s = o.s ?? 1, up = KNEEL * kn + SIT * sit;
    f.group.visible = true; f.group.position.set(o.p[0], o.p[1] - up * s, o.p[2]); f.group.rotation.set(0, o.yaw ?? 0, o.tilt ?? 0); f.group.scale.setScalar(s);
    f.pose({ t, mode: o.mode ?? "stand", expr: o.expr ?? "neutral", walking: o.walk ?? false });
    if (this.robed) for (const l of rig.legs) l.rotation.x *= 0.42;
    for (const l of rig.legs) l.scale.set(1, kn > 0 && sit === 0 ? 1 - 0.54 * kn : sit > 0 ? 1 - 0.36 * sit : 1, 1);
    if (kn > 0) for (const l of rig.legs) l.rotation.x = 0.56 * kn;
    if (sit > 0) for (const l of rig.legs) l.rotation.x = -0.62 * sit;
    const desk = sit > 0 && (o.hands === "write" || o.hands === "abacus" || o.hands === "lay" || o.hands === "reach");
    for (const l of rig.legs) l.visible = !(desk && this.robed); // under the robe; the shoes would come through its front
    if (sit > 0) {
      this.skirt.position.set(0, HIP + 0.02 * sit, 0.12 * sit);
      this.skirt.rotation.x = -0.35 * sit;
      this.skirt.scale.set(1.06, 1 - 0.22 * sit, 1 + 0.28 * sit);
      // at a desk the lap stays under the top: tipped forward it would come up through the sheet and the abacus
      if (desk) { this.skirt.position.z = -0.02; this.skirt.position.y = HIP - 0.035; this.skirt.rotation.x = 0; this.skirt.scale.z = 0.9; }
    } else {
      this.skirt.position.set(0, HIP - 0.05 * kn, -0.02 * kn);
      this.skirt.rotation.x = 0.54 * kn;
      this.skirt.scale.set(1 + 0.14 * kn, 1 - 0.42 * kn, 1 + 0.12 * kn);
    }
    if (bow) { rig.body.rotation.x = bow; rig.body.position.z = -HIP * Math.sin(bow); rig.body.position.y = HIP * (1 - Math.cos(bow)); }
    if (o.look) rig.head.rotation.x = o.look;
    if (o.turn) rig.head.rotation.y = o.turn;
    this.hat.visible = !o.noHat; this.spear.visible = o.hands === "spear" && !o.noSpear; this.book.visible = Boolean(o.book); this.scroll.visible = o.hands === "scroll"; for (const g of this.tools.values()) g.visible = false;
    // a modelled hand stands in for the plain one
    const own = [o.hands === "write" || o.hands === "abacus", o.hands === "write" || o.hands === "abacus" || o.hands === "lay"];
    rig.fores.forEach((fore, i) => { if (fore.children[1]) fore.children[1].visible = !own[i]; for (const k of [2, 3]) fore.children[k]?.scale.set(own[i] ? 0.66 : 1, 1, own[i] ? 0.66 : 1); });
    const ik = (i: number, x: number, y: number, z: number, p?: V3) => rig.solveArmIK(i, x, y, z, ...(p ?? [(i ? 1 : -1) * 0.8, -0.8, -0.1])), both = (x: number, y: number, z: number) => { ik(0, -x, y, z); ik(1, x, y, z); };
    /** the same with a point of the person's frame (undoes the bow, the kneeling/sitting drop and the scale) */
    const to = (i: number, p: V3, pole?: V3) => { const v = this.q.set(p[0], p[1] + up, p[2]).sub(rig.body.position).applyAxisAngle(this.ax, -rig.body.rotation.x); ik(i, v.x, v.y, v.z, pole); };
    /** a modelled hand with its contact point at p. It is turned about that point until it runs on from the forearm, so the wrist leaves the
     *  sleeve straight; the elbow moves with the turn, hence the few rounds */
    const palm = (i: number, id: "handWrite" | "handPick" | "handLay", p: V3, pole: V3) => {
      const w = HAND_WRIST[id], e = new THREE.Vector3();
      let th = i ? -0.3 : 0.3;
      const aim = () => { const c = Math.cos(th) * HAND_S, s = Math.sin(th) * HAND_S, g: V3 = [p[0] + w[0] * c + w[2] * s, p[1] + w[1] * HAND_S, p[2] - w[0] * s + w[2] * c]; to(i, g, pole); return g; };
      for (let n = 0; n < 8; n++) {
        const g = aim();
        e.copy(rig.ikE).applyAxisAngle(this.ax, rig.body.rotation.x).add(rig.body.position);
        th += 0.6 * (Math.max(-1, Math.min(1, Math.atan2(g[0] - e.x, g[2] - e.z))) - th);
      }
      aim();
      this.tool(id, [p[0], p[1] + up, p[2]], 0, th, 0);
    };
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
      case "up":
        if (this.nonla) {
          ik(1, lerp(0.3, 0.5, k), lerp(1.1, 1.52, k), 0.16);
          this.book.position.set(lerp(0.32, 0.56, k), lerp(1.25, 1.74, k), 0.18);
          this.book.rotation.set(1.4, 0, -0.18);
          this.book.scale.setScalar(0.72);
        } else if (o.book) {
          both(0.18, lerp(1.15, 1.66, k), lerp(0.36, 0.24, k));
          lay(lerp(1.2, 1.94, k), lerp(0.4, 0.26, k), 1.42, 0.82);
        } else {
          both(lerp(0.22, 0.4, k), lerp(1.15, 1.78, k), lerp(0.3, 0.16, k));
        }
        break;
      case "spear": {
        const sd = o.left ? 1 : -1, p: V3 = [sd * 0.3, 1.05, 0.24];
        to(o.left ? 1 : 0, p); this.spear.position.set(...p); this.spear.rotation.set(0, 0, -k);
        if (Math.abs(k) > 0.3) { const q = 0.36 * Math.min(1, (Math.abs(k) - 0.3) / 0.4); to(o.left ? 0 : 1, [p[0] - q * Math.sin(k), p[1] - q * Math.cos(k), p[2]]); } // both hands on a levelled spear
        break;
      }
      case "beat": {
        // the heads of the sticks land on the skin; one is up while the other strikes
        ([["stickR", o.at ?? [-0.17, 1.45, 0.72], k], ["stickL", o.at2 ?? [0.17, 1.45, 0.72], 1 - k]] as const).forEach(([id, q, hit], i) => {
          const d = new THREE.Vector3(q[0] - (i ? 0.16 : -0.16), q[1] - 1.24, q[2] - 0.02).normalize(), up1 = 1 - hit;
          const h: V3 = [q[0] - d.x * STICK, q[1] - d.y * STICK + 0.2 * up1, q[2] - d.z * STICK - 0.1 * up1];
          to(i, h); this.tool(id, h, Math.atan2(-d.y, d.z) - 0.85 * up1, Math.asin(d.x));
        });
        break;
      }
      case "ram": { const y = 1.16, z = lerp(0.14, 0.38, k); to(0, [-0.06, y, z]); to(1, [0.06, y, z - 0.14]); this.tool("log", [0, y, z]); break; }
      case "write": palm(0, "handWrite", o.at ?? [0, 0.84, 0.48], [-0.95, -0.35, -0.25]); palm(1, "handLay", o.at2 ?? [0.26, 0.84, 0.4], [0.95, -0.35, -0.25]); break;
      case "abacus": palm(0, "handPick", o.at ?? [0, 0.84, 0.48], [-0.95, -0.35, -0.25]); palm(1, "handLay", o.at2 ?? [0.3, 0.84, 0.48], [0.95, -0.35, -0.25]); break;
      case "lay": if (o.at) to(0, o.at, [-0.95, -0.3, -0.2]); palm(1, "handLay", o.at2 ?? [0.26, 0.84, 0.4], [0.95, -0.35, -0.25]); break;
      case "staff": { const p: V3 = [-0.34, 0.98, 0.26]; to(0, p); this.tool("cane", [p[0], 0.16, p[2]]); break; }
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
        // left hand round the chisel, tip on the block; the mallet swings about the right fist and its face meets the head of the chisel at k = 1
        const q = o.at ?? [0, 0.84, 0.42], ax = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(CHISEL.rx, 0, CHISEL.rz)), on = (u: number): V3 => [q[0] + ax.x * u, q[1] + ax.y * u, q[2] + ax.z * u];
        const grip = on(CHISEL.len * 0.58), head = on(CHISEL.len), m: V3 = [head[0] - 0.2, head[1] + 0.065, head[2]];
        to(1, grip, [0.9, -0.3, -0.2]);
        this.tool("chisel", [q[0], q[1] + up, q[2]], CHISEL.rx, 0, CHISEL.rz);
        to(0, m, [-0.95, -0.25, -0.3]);
        this.tool("mallet", [m[0], m[1] + up, m[2]], 0, 0, 0.75 * (1 - k));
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
