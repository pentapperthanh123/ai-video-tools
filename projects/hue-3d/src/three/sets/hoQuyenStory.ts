// EP15 (Hổ Quyền): people, beasts and props, one act per row of ep15/phan_canh.json. Times come in `m` from shots.ts (words of the
// voice-over). The cruelty is told by shadows and gestures; the beasts carry cartoon scratches and bruises that grow with the fight (`hurt` 0..3), never open flesh or blood; the king is always seen from behind.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, figure, flat, glow, lam, rod } from "../kit";
import { hull } from "../props";
import { clamp01, lerp, ramp, smoother, type FolkExpr, type V3 } from "../spec";
import { FONT_BODY, FONT_DISPLAY } from "../../tokens";
import { type Arena, HQ, makeDragonBoat, onRing, type Places } from "./hoQuyen";
import { makeTiger, makeWarElephant, type ElePose, type TigerPose } from "./hoQuyenBeasts";
import { makeElephant } from "./phatLichBeasts";
import { C, makeFlags, parasol, TAU } from "./phatLichKit";
import { Person, type Pose, type Role } from "./phatLichPeople";

export type HoQuyenParams = { readonly at?: keyof Places; readonly act?: string; readonly m?: Readonly<Record<string, number>>; readonly old?: boolean; /** turn of the arena, degrees */ readonly spin?: number; readonly build?: (t: number) => number };

const PI = Math.PI, RAD = PI / 180, COUNT: Record<Role, number> = { van: 4, vo: 2, linh: 10, dan: 8, khach: 6, vua: 1, tho: 3 };
const hop = (t: number, at: number, d = 0.45) => { const u = (t - at) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u); };
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------------------------------------------------------- crowd on the wall
type Seat = readonly [number, number, number, number];
/** many small onlookers in a handful of meshes; five groups that bob out of step, arms up when they cheer */
const makeCrowd = (seats: readonly Seat[], soldiers = 0.35) => {
  const g = new THREE.Group(), coats = ["#7a5230", "#3f5f8c", "#8a6a44", "#5a7a4a", "#8c4a3a", "#d6c8a6"], parts = Array.from({ length: 5 }, () => ({ g: new THREE.Group(), b: new Batch(), up: new Batch(), dn: new Batch(), u: new THREE.Group(), d: new THREE.Group() }));
  seats.forEach(([x, y, z, yaw], i) => {
    const p = parts[i % 5], r = (k: number) => { const s = Math.sin(i * 91.7 + k * 47.3) * 9301.77; return s - Math.floor(s); }, war = r(1) < soldiers, m = new THREE.Matrix4().makeRotationY(yaw + (r(2) - 0.5) * 0.5).setPosition(x, y, z), coat = figure(war ? "#c5342b" : coats[Math.floor(r(3) * 6)]), skin = figure(["#e0b48a", "#d9a878", "#f0cfa8"][i % 3]), ink = figure("#241c22", 0);
    p.b.add(new THREE.LatheGeometry([[0.24, 0], [0.22, 0.5], [0.2, 0.95], [0.18, 1.18], [0.08, 1.3]].map(([a, h]) => new THREE.Vector2(a, h)), 12), coat, m).add(new THREE.SphereGeometry(0.19, 14, 10).translate(0, 1.5, 0), skin, m);
    for (const s of [-1, 1]) p.b.add(new THREE.SphereGeometry(0.024, 8, 6).translate(s * 0.068, 1.52, 0.178), ink, m);
    if (war || i % 3 === 0) p.b.add(new THREE.SphereGeometry(0.2, 14, 10, PI, PI, PI * 0.1, PI * 0.62).translate(0, 1.5, -0.006), figure("#2a2228"), m); // hair on the nape
    if (war) p.b.add(new THREE.ConeGeometry(0.29, 0.2, 16).translate(0, 1.71, 0), figure("#e3bb62"), m).add(new THREE.SphereGeometry(0.04, 8, 6).translate(0, 1.82, 0), figure("#e2453c"), m);
    else if (i % 3 === 0) p.b.add(new THREE.ConeGeometry(0.38, 0.24, 18).translate(0, 1.72, 0), figure("#e9c673"), m); else p.b.add(new THREE.SphereGeometry(0.2, 14, 8, 0, TAU, 0, PI * 0.5).rotateX(-0.3).translate(0, 1.52, -0.01), figure("#2a2024"), m);
    for (const s of [-1, 1]) { p.up.add(rod([s * 0.17, 1.16, 0], [s * 0.34, 1.78 + 0.1 * r(4), 0.06], 0.055, 8), coat, m).add(new THREE.SphereGeometry(0.055, 8, 6).translate(s * 0.35, 1.84 + 0.1 * r(4), 0.06), skin, m); p.dn.add(rod([s * 0.19, 1.16, 0], [s * 0.2, 0.8, 0.2], 0.055, 8), coat, m).add(new THREE.SphereGeometry(0.055, 8, 6).translate(s * 0.19, 0.78, 0.24), skin, m); }
  });
  for (const p of parts) { p.b.build(p.g, { cast: false }); p.up.build(p.u, { cast: false }); p.dn.build(p.d, { cast: false }); p.g.add(p.u, p.d); g.add(p.g); }
  return { group: g, pose: (t: number, cheer: number) => parts.forEach((p, i) => { p.g.position.y = cheer * 0.16 * Math.abs(Math.sin(t * 7.5 + i * 1.3)) + 0.015 * Math.sin(t * 2 + i); p.u.visible = cheer > 0.25; p.d.visible = !p.u.visible; }) };
};
/** seats on the walk, looking into the arena; two rows, the second one stands higher */
const wallSeats = (d0: number, d1: number, step = 1.9, rows = 2): Seat[] => { const l: Seat[] = []; for (let r = 0; r < rows; r++) for (let a = d0 + r * step * 0.5; a <= d1; a += step) { const [x, , z] = onRing(a, 24.35 + r * 0.85); l.push([x, HQ.WALK + 0.42 + r * 0.42, z, (a + 180) * RAD]); } return l; };

/** rope between two points, hanging by `sag`; n short cylinders */
const makeRope = (n = 14, r = 0.035, color = "#b98a4e") => {
  const g = new THREE.Group(), geo = new THREE.CylinderGeometry(r, r, 1, 8), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), parts = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, figure(color)); m.castShadow = true; g.add(m); return m; });
  return { group: g, set: (a: V3, b: V3, sag = 0) => { g.visible = true; const at = (u: number, o: THREE.Vector3) => o.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)); parts.forEach((m, i) => { at(i / n, A); at((i + 1) / n, B); m.position.copy(A).add(B).multiplyScalar(0.5); m.scale.y = A.distanceTo(B) * 1.06; m.quaternion.setFromUnitVectors(up, B.sub(A).normalize()); }); } };
};

/** standing rowers who face the bow (+z): they push the handle forward, the blade goes aft through the water, then lifts and comes back */
type RowSeat = { /** +1 left, -1 right */ readonly s: number; readonly x: number; readonly z: number; readonly deck: number; /** where the oar rests on the rail */ readonly pin: V3 };
const STROKE = 1.24, STROKE0 = 5.09; // seconds; the blades bite on the beats of the sound `own/oars`
const makeCrew = (seats: readonly RowSeat[], len = 1.4, deep = 0.75) => {
  const g = new THREE.Group(), man = new THREE.Group(), oar = new THREE.Group(), b = new Batch(), o = new Batch(), coat = figure("#c5342b"), skin = figure("#e0b48a"), wood = figure("#c98f45"), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3();
  b.add(new THREE.LatheGeometry([[0.24, 0], [0.22, 0.5], [0.2, 0.95], [0.18, 1.18], [0.08, 1.3]].map(([r, h]) => new THREE.Vector2(r, h)), 14), coat).add(new THREE.TorusGeometry(0.212, 0.03, 8, 24).rotateX(PI / 2).translate(0, 0.72, 0), figure("#33405e")).add(new THREE.SphereGeometry(0.19, 16, 12).translate(0, 1.5, 0), skin).add(new THREE.SphereGeometry(0.2, 18, 12, PI, PI, PI * 0.1, PI * 0.62).translate(0, 1.5, -0.006), figure("#2a2228")).add(new THREE.ConeGeometry(0.29, 0.2, 18).translate(0, 1.71, 0), figure("#e3bb62")).add(new THREE.SphereGeometry(0.04, 8, 6).translate(0, 1.82, 0), figure("#e2453c")); for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.024, 8, 6).translate(s * 0.068, 1.52, 0.178), figure("#241c22", 0)); b.build(man);
  o.add(rod([0, 0, -0.8], [0, 0, len - 0.1], 0.034, 8), wood).add(new THREE.SphereGeometry(1, 16, 10).scale(0.03, 0.12, 0.34).translate(0, 0, len), figure("#e9c27a")); o.build(oar);
  const armGeo = new THREE.CylinderGeometry(0.05, 0.062, 1, 8), handGeo = new THREE.SphereGeometry(0.062, 10, 8), foamGeo = new THREE.RingGeometry(0.66, 1, 28, 1).rotateX(-PI / 2);
  const rows = seats.map((q) => {
    const m = man.clone(), w = oar.clone(), pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.34, 8).translate(0, -0.17, 0), figure("#7d4a2c")), foam = new THREE.Mesh(foamGeo, new THREE.MeshBasicMaterial({ color: "#eefcff", transparent: true, opacity: 0, depthWrite: false })); pin.position.set(...q.pin); foam.castShadow = false;
    const arms = [-1, 1].map((k) => { const a = new THREE.Mesh(armGeo, coat), h = new THREE.Mesh(handGeo, skin); a.castShadow = h.castShadow = true; g.add(a, h); return { k, a, h }; }); g.add(m, w, pin, foam); return { q, m, w, foam, arms };
  });
  return { group: g, pose: (t: number, lag = 0, k = 1) => rows.forEach(({ q, m, w, foam, arms }, i) => {
    const ph = ((t - STROKE0) / STROKE) * TAU - lag - 0.12 * i, th = 0.58 * k * Math.cos(ph), dip = lerp(deep - 0.45, deep - 0.2 + 0.2 * Math.sin(ph), k), lean = 0.06 - 0.25 * k * Math.cos(ph);
    const d = new THREE.Vector3(q.s * Math.cos(dip) * Math.cos(th), -Math.sin(dip), Math.cos(dip) * Math.sin(th)); w.position.set(...q.pin); w.quaternion.setFromUnitVectors(Z, d);
    m.position.set(q.x, q.deck, q.z); m.rotation.set(lean, 0, 0);
    arms.forEach(({ k: e, a, h }) => { A.set(q.x + e * 0.17, q.deck + 1.17 * Math.cos(lean), q.z + 1.17 * Math.sin(lean) + 0.03); B.set(...q.pin).addScaledVector(d, e === q.s ? -0.5 : -0.74); h.position.copy(B); a.position.copy(A).add(B).multiplyScalar(0.5); a.scale.y = A.distanceTo(B); a.quaternion.setFromUnitVectors(Y, B.sub(A).normalize()); });
    const wet = k * clamp01(Math.sin(ph) * 2.2); foam.visible = wet > 0.02; foam.position.set(q.pin[0] + d.x * len, 0.07, q.pin[2] + d.z * len); { const run = clamp01((((ph / TAU) % 1) + 1) % 1 * 2), r = 0.16 + 0.24 * run; foam.scale.set(r, 1, r * 1.35); (foam.material as THREE.MeshBasicMaterial).opacity = 0.7 * wet * (1 - 0.5 * run); }
  }) };
};

/** many copies of one posed beast: geometry merged per material, one instanced mesh each */
const makeHerd = (posed: THREE.Group, n: number) => {
  const g = new THREE.Group(), tmp = new THREE.Group(), b = new Batch(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); posed.updateMatrixWorld(true);
  posed.traverseVisible((o) => { const x = o as THREE.Mesh; if (x.isMesh) b.add(x.geometry.clone(), x.material as THREE.Material, x.matrixWorld); }); b.build(tmp);
  const parts = tmp.children.map((c) => { const x = c as THREE.Mesh, i = new THREE.InstancedMesh(x.geometry, x.material as THREE.Material, n); i.frustumCulled = false; i.castShadow = i.receiveShadow = true; g.add(i); return i; });
  return { group: g, put: (i: number, p: V3, yaw: number, s = 1) => { m.compose(new THREE.Vector3(...p), q.setFromAxisAngle(up, yaw), new THREE.Vector3(s, s, s)); for (const k of parts) { k.setMatrixAt(i, m); k.instanceMatrix.needsUpdate = true; } } };
};
/** where the 18 tigers and the 40 elephants stand on the islet */
const PACK: readonly V3[] = [4, 4, 5, 5].flatMap((n, r) => Array.from({ length: n }, (_, i): V3 => [(i - (n - 1) / 2) * 1.42 + (r % 2 ? 0.2 : -0.2), 0.9, -2.7 - r * 2.3]));
const WAR: readonly V3[] = Array.from({ length: 40 }, (_, i): V3 => [((i % 5) - 2) * 2.75 + (Math.floor(i / 5) % 2 ? 0.7 : -0.7), 0.95, -15.5 - Math.floor(i / 5) * 2.7]);

// ---------------------------------------------------------------- the shadows on the wall of the cage
/** pliers held by a hand, as a shadow: two arms turning about a pin, origin at the jaws */
const makePliers = () => {
  const g = new THREE.Group(), k = 1 / 240;
  const pl = new THREE.Group(); g.add(pl); const arms = [-1, 1].map((e) => { const a = new THREE.Group(), q = new THREE.Shape(), P = (x: number, y: number) => [x * k, e * y * k] as const; q.moveTo(...P(-118, 2)); q.lineTo(...P(-118, 20)); q.quadraticCurveTo(...P(-60, 52), ...P(-14, 20)); q.lineTo(...P(190, 62)); q.lineTo(...P(196, 34)); q.lineTo(...P(14, -14)); q.quadraticCurveTo(...P(-62, 18), ...P(-118, 2)); a.add(new THREE.Mesh(new THREE.ShapeGeometry(q), new THREE.MeshBasicMaterial({ color: "#3a1a18", side: THREE.DoubleSide }))); pl.add(a); return a; });
  const hand = new THREE.Group(); pl.add(hand); const hs = new THREE.Shape(); ([[120, -70], [180, -92], [520, -150], [520, 120], [190, 84], [122, 60], [104, 0]] as const).forEach(([x, y], i) => (i ? hs.lineTo(x * k, y * k) : hs.moveTo(x * k, y * k))); hand.add(new THREE.Mesh(new THREE.ShapeGeometry(hs), new THREE.MeshBasicMaterial({ color: "#3a1a18" }))); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.CircleGeometry(21 * k, 20).scale(1.3, 1, 1), new THREE.MeshBasicMaterial({ color: "#3a1a18" })); f.position.set((112 + i * 5) * k, (52 - i * 34) * k, 0); hand.add(f); }
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return { group: g, pl, grip: (k1: number) => arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.3 * (1 - k1); }) };
};

// ---------------------------------------------------------------- books, board, scale, tape
const coverTex = (i: number) => ctex(`hqBook${i}`, 720, 1000, (g) => {
  g.fillStyle = i ? "#5b2f2a" : "#27424d"; g.fillRect(0, 0, 720, 1000); g.strokeStyle = "#d8b25e"; g.lineWidth = 12; g.strokeRect(38, 38, 644, 924); g.lineWidth = 4; g.strokeRect(62, 62, 596, 876); g.fillStyle = "#ecd08a"; g.textAlign = "center";
  const L = i ? ["THE", "MISSION", "TO SIAM", "AND HUÉ"] : ["JOURNAL", "OF AN", "EMBASSY", "1822"]; L.forEach((x, k) => { g.font = `800 ${x.length > 6 ? 104 : 118}px ${FONT_DISPLAY}`; g.fillText(x, 360, 260 + k * 132); }); g.font = `800 50px ${FONT_BODY}`; g.fillText(i ? "G. FINLAYSON" : "J. CRAWFURD", 360, 860);
});
const pageTex = () => ctex("hqPage", 720, 1000, (g, r) => {
  g.fillStyle = "#f6e9c8"; g.fillRect(0, 0, 720, 1000); g.fillStyle = "#3a2c2a"; g.textAlign = "center"; g.font = `800 150px ${FONT_DISPLAY}`; g.fillText("1822", 360, 210); g.fillStyle = "#c5342b"; g.fillRect(150, 244, 420, 10); g.fillStyle = "#8a7762";
  for (let i = 0; i < 9; i++) g.fillRect(86, 320 + i * 38, 470 + r() * 80, 11); g.strokeStyle = "#5a463c"; g.lineWidth = 7; g.strokeRect(150, 690, 420, 250); g.fillStyle = "#8a7762"; g.beginPath(); g.ellipse(300, 830, 90, 62, 0, 0, 7); g.fill(); g.fillRect(228, 850, 34, 70); g.fillRect(330, 850, 34, 70); g.beginPath(); g.ellipse(398, 800, 42, 48, 0, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = "#8a7762"; g.beginPath(); g.moveTo(424, 820); g.quadraticCurveTo(460, 880, 440, 920); g.stroke(); g.fillStyle = "#b8743a"; g.fillRect(480, 880, 60, 24);
});
const bookOf = (i: number) => { const g = new THREE.Group(), b = new Batch(), col = i ? "#5b2f2a" : "#27424d"; b.add(boxC(0, 0.03, 0, 1.24, 0.05, 1.7), figure(col)).add(boxC(0.02, 0.16, 0, 1.16, 0.22, 1.6), figure("#efe0bb")).add(boxC(-0.6, 0.16, 0, 0.06, 0.3, 1.7), figure(col)); b.build(g); const lid = new THREE.Group(), q = new Batch(); q.add(boxC(0.62, 0, 0, 1.24, 0.05, 1.7), figure(col)).add(new THREE.PlaneGeometry(1.2, 1.66).rotateX(-PI / 2).translate(0.62, 0.032, 0), lam(`hq:book${i}`, () => ({ map: coverTex(i) }), 1, true)); q.build(lid); lid.position.set(-0.62, 0.295, 0); g.add(lid); const pg = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 1.58).rotateX(-PI / 2).translate(0.02, 0.278, 0), lam("hq:page", () => ({ map: pageTex() }), 1, true)); pg.receiveShadow = true; g.add(pg); return { group: g, open: (k: number) => { lid.rotation.z = 2.95 * k; } }; };
const boardTex = () => ctex("hqScore", 640, 520, (g) => { g.fillStyle = "#6b4630"; g.fillRect(0, 0, 640, 520); g.strokeStyle = "#e9cf9a"; g.lineWidth = 9; g.beginPath(); g.moveTo(320, 30); g.lineTo(320, 490); g.moveTo(34, 148); g.lineTo(606, 148); g.stroke(); g.fillStyle = "#f6e9c8"; g.textAlign = "center"; g.font = `800 104px ${FONT_DISPLAY}`; g.fillText("VOI", 172, 122); g.fillText("HỔ", 474, 122); });

export const buildHoQuyenStory = (st: Places, A: Arena, M: { readonly la: THREE.Group; readonly vn: THREE.Group; readonly dien: THREE.Group }) => {
  const root = new THREE.Group(); st.san.parent?.add(root);
  const people = {} as Record<Role, Person[]>; for (const r of Object.keys(COUNT) as Role[]) people[r] = Array.from({ length: COUNT[r] }, (_, i) => { const p = new Person(r, i); root.add(p.f.group); return p; });
  const T1 = makeTiger(), E1 = makeWarElephant(), rider = new Person("linh", 1), mahout = new Person("tho", 1), pets = Array.from({ length: 5 }, () => makeElephant()); E1.body.add(rider.f.group, mahout.f.group); root.add(T1.group, E1.group, ...pets.map((p) => p.group));
  const boat = makeDragonBoat(); root.add(boat); const shadow = makePliers(); root.add(shadow.group);
  const ropes = [makeRope(), makeRope(), makeRope(10, 0.045), makeRope(10, 0.05, "#f6ead0"), makeRope(10, 0.045)]; for (const r of ropes) root.add(r.group); const pole = makeRope(9, 0.042, "#a9b84e"); root.add(pole.group);
  const books = [bookOf(0), bookOf(1)]; for (const b of books) root.add(b.group);
  // the driver: dark jacket and a turban; the king: the nape is hair, the cap has thin upswept wings (the shared cap shows two flat ears from behind)
  { const q = mahout as unknown as { hat: THREE.Group; rig: { body: THREE.Group } }, h = new Batch(), b = new Batch(), navy = figure("#33405e"), cloth = figure("#2f2a3a"); q.hat.clear(); h.add(new THREE.SphereGeometry(0.206, 20, 12, 0, TAU, 0, PI * 0.52).rotateX(-0.25).scale(1.02, 1.0, 1.04), cloth); for (let k = 0; k < 3; k++) h.add(new THREE.TorusGeometry(0.196 - k * 0.012, 0.034, 8, 28).rotateX(PI / 2 - 0.2).translate(0, 0.07 + k * 0.045, 0.005), cloth); h.build(q.hat);
    b.add(new THREE.LatheGeometry([[0.214, 0.72], [0.204, 0.92], [0.2, 1.12], [0.188, 1.22], [0.14, 1.285]].map(([r, y]) => new THREE.Vector2(r, y)), 24).scale(1.06, 1, 0.9), navy).add(new THREE.TorusGeometry(0.208, 0.024, 8, 28).rotateX(PI / 2).scale(1.06, 1, 0.9).translate(0, 0.86, 0), figure("#c5342b")); b.build(q.rig.body); }
  { const q = people.vua[0] as unknown as { hat: THREE.Group }, h = new Batch(), hair = figure("#2a2228"), lac = figure("#2b2433"), G1 = figure(C.gold), ruby = figure("#e2453c"); q.hat.clear();
    h.add(new THREE.SphereGeometry(0.212, 28, 16, PI, PI, PI * 0.1, PI * 0.62).translate(0, 0.01, -0.004), hair).add(new THREE.SphereGeometry(0.07, 14, 10).scale(1.3, 0.8, 1).translate(0, -0.1, -0.19), hair);
    h.add(new THREE.CylinderGeometry(0.2, 0.216, 0.15, 28).translate(0, 0.14, -0.01), lac).add(new THREE.SphereGeometry(0.198, 24, 12, 0, TAU, 0, PI * 0.5).scale(1, 0.62, 1).translate(0, 0.21, -0.01), lac).add(new THREE.SphereGeometry(0.15, 20, 14).scale(1, 1.15, 0.78).translate(0, 0.33, -0.08), lac); for (const [y, r] of [[0.07, 0.218], [0.215, 0.203]] as const) h.add(new THREE.TorusGeometry(r, 0.016, 8, 32).rotateX(PI / 2).translate(0, y, -0.01), G1);
    h.add(new THREE.TorusGeometry(0.075, 0.014, 8, 24).translate(0, 0.33, -0.2), G1).add(new THREE.SphereGeometry(0.03, 12, 8).translate(0, 0.33, -0.205), ruby).add(new THREE.SphereGeometry(0.036, 12, 8).translate(0, 0.52, -0.08), ruby).add(boxC(0, 0.2, 0.19, 0.13, 0.13, 0.03), G1).add(new THREE.SphereGeometry(0.036, 12, 8).translate(0, 0.2, 0.212), ruby);
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.1, 0.16, -0.2], [0.25, 0.17, -0.235], [0.36, 0.27, -0.235], [0.36, 0.42, -0.22], [0.29, 0.52, -0.21]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))); h.add(new THREE.TubeGeometry(c, 20, 0.02, 8), G1).add(new THREE.SphereGeometry(0.03, 10, 8).translate(s * 0.29, 0.53, -0.21), ruby); } h.build(q.hat); }
  const all = makeCrowd(wallSeats(-58, -20, 2.05).concat(wallSeats(20, 62, 2.05), wallSeats(200, 262, 2.3), wallSeats(98, 160, 2.3))), south = makeCrowd(wallSeats(-22, -3.6, 2.0).concat(wallSeats(3.6, 22, 2.0)), 0.3), near = makeCrowd(wallSeats(8, 62, 2.0), 0.3), bank = makeCrowd(Array.from({ length: 11 }, (_, i): Seat => [-5.2 + i * 1.05, 0.62 - (i % 2) * 0.1, -10.8 - (i % 2) * 0.8, 0.02 * i]), 0.1); root.add(all.group, south.group, near.group, bank.group);
  const flags = makeFlags([[-31.5, 0, -4.4, 0.9], [-31.5, 0, 4.4, 0.9], [-37, 0, -4.6, 0.8], [-37, 0, 4.6, 0.8]], 6.0); root.add(flags.group);
  const mk = (f: (b: Batch) => void) => { const g = new THREE.Group(), b = new Batch(); f(b); b.build(g); root.add(g); return g; };
  const gold = figure(C.gold), red = figure("#d2352c"), wood = figure("#7d4a2c");
  const board = mk((b) => { b.add(boxC(0, 1.75, 0, 2.3, 1.9, 0.12), wood).add(new THREE.PlaneGeometry(2.1, 1.7).translate(0, 1.75, 0.07), lam("hq:score", () => ({ map: boardTex() }), 1, true)); for (const s of [-1, 1]) b.add(rod([s * 0.95, 0, -0.1], [s * 0.95, 2.8, -0.1], 0.07, 8), wood); });
  const ticks = [0, 1, 2, 3].map((i) => mk((b) => b.add(rod([i < 3 ? 0 : 0.25, 1.15, 0], [i < 3 ? 0.06 : -0.72, i < 3 ? 1.85 : 1.72, 0], 0.045, 8), figure("#fff6e6"))));
  const stand = mk((b) => b.add(rod([0, 0, 0], [0, 5.3, 0], 0.2, 14), red).add(new THREE.SphereGeometry(0.34, 18, 12).translate(0, 5.35, 0), gold).add(new THREE.CylinderGeometry(0.9, 1.15, 0.3, 28).translate(0, 0.15, 0), wood).add(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 16).translate(0, 0.5, 0), gold)), beamG = mk((b) => b.add(rod([-3.1, 0, 0], [3.1, 0, 0], 0.13, 12), gold).add(new THREE.SphereGeometry(0.22, 14, 10).translate(-3.1, 0, 0), red).add(new THREE.SphereGeometry(0.22, 14, 10).translate(3.1, 0, 0), red)), pans = [0, 1].map(() => mk((b) => { b.add(new THREE.CylinderGeometry(1.75, 1.35, 0.22, 36), gold).add(new THREE.TorusGeometry(1.75, 0.08, 8, 40).rotateX(PI / 2).translate(0, 0.12, 0), red); for (let k = 0; k < 4; k++) { const a = k * (PI / 2) + PI / 4; b.add(rod([Math.cos(a) * 1.65, 0.1, Math.sin(a) * 1.65], [0, 3.4, 0], 0.03, 6), figure("#8a6a3a")); } }));
  const hatOf = (col: string) => { const g = new THREE.Group(), b = new Batch(), k = figure(col); b.add(new THREE.CylinderGeometry(0.2, 0.185, 0.34, 24).translate(0, 0.31, 0), k).add(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 28).scale(1, 1, 0.86).translate(0, 0.145, 0), k).add(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 24).translate(0, 0.19, 0), figure("#8c3b32")); b.build(g); return g; };
  // the two Englishmen: dark and blue tail coats, white cravat, tall hat (no portrait of a real person)
  [2, 4].forEach((i, k) => { const p = people.khach[i] as unknown as { f: { group: THREE.Group }; hat: THREE.Group; rig: { head: THREE.Group; body: THREE.Group } }, b = new Batch(), h = new Batch(), coat = figure(k ? "#2f5f6a" : "#3f6fb5"); b.add(new THREE.SphereGeometry(0.085, 14, 10).scale(1, 1.1, 0.5).translate(0, 1.24, 0.15), figure("#ffffff")).add(boxC(0, 1.02, 0.155, 0.16, 0.36, 0.02), figure("#f0e2c2")).add(boxC(-0.09, 0.62, -0.13, 0.15, 0.5, 0.05), coat).add(boxC(0.09, 0.62, -0.13, 0.15, 0.5, 0.05), coat); for (let q = 0; q < 3; q++) b.add(new THREE.SphereGeometry(0.016, 8, 6).translate(0.055, 1.1 - q * 0.09, 0.17), gold); b.build(p.rig.body);
    const hair = figure(k ? "#a5562c" : "#8a5a2c"); h.add(new THREE.SphereGeometry(0.206, 20, 12, 0, TAU, 0, PI * 0.5).rotateX(-0.36).scale(1.02, 1.08, 1.05), hair); for (const s of [-1, 1]) h.add(new THREE.SphereGeometry(0.045, 10, 8).scale(0.6, 1.9, 1).translate(s * 0.178, -0.04, 0.06), hair); h.build(p.hat); p.hat.add(hatOf(k ? "#3a2f3a" : "#2a2430")); });
  const note = mk((b) => b.add(boxC(0, 0, 0, 0.3, 0.025, 0.24), figure("#7a3a30")).add(boxC(0, 0.018, 0, 0.27, 0.02, 0.21), figure("#fff6e0"))), quill = mk((b) => b.add(rod([0, 0, 0], [0.03, 0.26, -0.03], 0.008, 6), figure("#f6f1e4")).add(new THREE.SphereGeometry(1, 12, 8).scale(0.028, 0.11, 0.01).translate(0.025, 0.2, -0.025), figure("#ffffff")));
  const tri = new THREE.Group(), tb = new Batch(), felt = figure("#3a2a30"); tb.add(new THREE.SphereGeometry(0.2, 20, 10, 0, TAU, 0, PI * 0.5).translate(0, 0.14, 0), felt); for (let k = 0; k < 3; k++) { const a = k * (TAU / 3) + PI / 3; tb.add(new THREE.SphereGeometry(1, 18, 10).scale(0.27, 0.1, 0.03).rotateX(-0.25).translate(0, 0.2, 0.17).rotateY(a), felt).add(rod([-0.2, 0.285, 0.15], [0.2, 0.285, 0.15], 0.012, 6).rotateY(a), gold); } tb.build(tri);
  { const p = people.khach[5] as unknown as { hat: THREE.Group; rig: { body: THREE.Group } }, h = new Batch(), b = new Batch(), wig = figure("#efe9dc"), coat = figure("#8c4a3a"); h.add(new THREE.SphereGeometry(0.208, 20, 12, 0, TAU, 0, PI * 0.5).rotateX(-0.36).scale(1.02, 1.08, 1.05), wig); for (const s of [-1, 1]) for (const k of [0, 1]) h.add(new THREE.CapsuleGeometry(0.035, 0.09, 4, 8).rotateX(PI / 2).translate(s * 0.195, -0.02 - k * 0.07, 0), wig); h.build(p.hat); p.hat.add(tri); b.add(new THREE.SphereGeometry(0.085, 14, 10).scale(1, 1.3, 0.5).translate(0, 1.22, 0.15), figure("#ffffff")).add(boxC(-0.09, 0.62, -0.13, 0.15, 0.5, 0.05), coat).add(boxC(0.09, 0.62, -0.13, 0.15, 0.5, 0.05), coat); for (let q = 0; q < 4; q++) b.add(new THREE.SphereGeometry(0.018, 8, 6).translate(0.07, 1.1 - q * 0.08, 0.17), gold); b.build(p.rig.body); }
  // herds of 1750, the small boats, the empty stakes
  const e0 = makeElephant(); e0.pose(0.5, true); const army = makeHerd(e0.group, 40), t0 = makeTiger(); t0.pose(0.4, { gait: "roar", mood: "angry", open: 0.9, look: [0, 0.1], hurt: 1 }); const pack = makeHerd(t0.group, 18); root.add(army.group, pack.group);
  const sampan = (() => { const g = new THREE.Group(), b = new Batch(); b.add(hull(6.6, 1.9, 0.9, 0.5, 0.5).translate(0, -0.25, 0), lam("hq:sampan", () => ({ color: "#8a5433", side: THREE.DoubleSide }))).add(boxC(0, 0.36, 0, 1.4, 0.06, 4.6), figure("#b98150")).add(new THREE.CylinderGeometry(0.85, 0.85, 1.9, 20, 1, true, -PI / 2, PI).rotateX(-PI / 2).scale(1, 0.95, 1).translate(0, 0.42, -0.4), lam("hq:mui", () => ({ color: "#d1a65a", side: THREE.DoubleSide }))).add(rod([0, 0.3, -2.6], [0, 3.1, -2.6], 0.04, 8), red).add(boxC(0.48, 2.72, -2.6, 0.9, 0.62, 0.03), figure("#f5c93f")); b.build(g); const c = makeCrowd([[0, 0.38, -1.95, 0]], 0.8); c.pose(0, 0); g.add(c.group); return g; })();
  const SEATS: readonly RowSeat[] = [[1.0, 0.36, 0.88], [1.95, 0.3, 0.72]].flatMap(([z, x, w]) => [-1, 1].map((s): RowSeat => ({ s, x: s * x, z, deck: 0.39, pin: [s * w, 1.0, z + 0.5] })));
  const fleet = Array.from({ length: 11 }, () => { const s = sampan.clone(); root.add(s); return s; }), crews = fleet.map((s) => { const c = makeCrew(SEATS); s.add(c.group); return c; });
  const barge = makeCrew([-4.0, -2.5, -0.7, 1.0].flatMap((z) => [-1, 1].map((s): RowSeat => ({ s, x: s * 1.55, z, deck: 1.155, pin: [s * 2.05, 1.72, z + 0.5] }))), 2.7, 0.66); boat.add(barge.group);
  const knots = Array.from({ length: 5 }, () => mk((b) => b.add(new THREE.TorusGeometry(0.046, 0.016, 8, 16), figure("#7d8a36"))));
  const stakes = mk((b) => { const rope = figure("#c9a468"), paw = flat("#8ba552"), R1 = (i: number, k: number) => { const s = Math.sin(i * 53.1 + k * 17.7) * 7919.3; return s - Math.floor(s); };
    PACK.forEach(([x, , z], i) => { const lean: V3 = [x + (R1(i, 1) - 0.5) * 0.34, 1.62 + 0.25 * R1(i, 2), z + (R1(i, 3) - 0.5) * 0.3]; b.add(rod([x, 0.85, z], lean, 0.07, 10), wood); for (const u of [0.5, 0.58]) b.add(new THREE.TorusGeometry(0.082, 0.022, 8, 16).rotateX(PI / 2).translate(lerp(x, lean[0], u), lerp(0.85, lean[1], u), lerp(z, lean[2], u)), rope);
      const d = R1(i, 4) * TAU, pts = [0, 1, 2, 3, 4, 5].map((k) => new THREE.Vector3(x + Math.cos(d + k * 0.5) * (0.1 + k * 0.15), k ? 0.935 : 1.3, z + Math.sin(d + k * 0.5) * (0.1 + k * 0.15))); b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.021, 7), rope); const e = pts[5]; for (const q of [-1, 0, 1]) b.add(rod([e.x, e.y, e.z], [e.x + 0.1 * Math.cos(d + 2.9 + q * 0.5), e.y + 0.01, e.z + 0.1 * Math.sin(d + 2.9 + q * 0.5)], 0.009, 5), rope);
      for (let k = 0; k < 3; k++) { const px = x + (R1(i, 5) - 0.5) * 1.1 + k * 0.16, pz = z + 0.35 + k * 0.45, disc = (r: number, s: number, ox: number, oz: number) => b.add(new THREE.CircleGeometry(r, 16).rotateX(-PI / 2).scale(1, 1, s).translate(px + ox, 0.938, pz + oz), paw); disc(0.085, 0.85, 0, 0); for (const q of [-1.5, -0.5, 0.5, 1.5]) disc(0.032, 1.2, q * 0.058, -0.115 + Math.abs(q) * 0.018); } }); });
  const dashes = Array.from({ length: 12 }, () => mk((b) => b.add(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 16), red))), smoke = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff6ea", transparent: true, opacity: 0.4, depthWrite: false })); m.castShadow = false; root.add(m); return m; });
  // the shadow on the wall is a real tiger, pressed flat
  const T2 = makeTiger(), flatT = new THREE.Group(), dark = new THREE.MeshBasicMaterial({ color: "#3b1b22" }), lit = new THREE.MeshBasicMaterial({ color: "#ffcf4a" }); T2.pose(0, { mood: "angry", open: 1 }); T2.group.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { const y = (x.material as THREE.MeshToonMaterial).color?.getHexString(); x.material = y === "ffd21f" ? lit : dark; x.castShadow = x.receiveShadow = false; } }); flatT.add(T2.group); root.add(flatT);
  const shade = mk((b) => { parasol(b, 0, 0, 3.5, 0.95, C.yellow); }), shade2 = mk((b) => { parasol(b, 0, 0, 3.5, 0.95, C.yellow); });
  const brickLoad = [0, 1, 2, 3].map(() => mk((b) => { for (let i = 0; i < 6; i++) b.add(boxC((i % 2) * 0.27 - 0.13, 0.07 + Math.floor(i / 2) * 0.13, 0, 0.25, 0.12, 0.4), figure(i % 2 ? "#bf6d4c" : "#a95a40")); }));
  const glowEyes = mk((b) => { for (const s of [-1, 1]) b.add(new THREE.SphereGeometry(0.045, 12, 8).scale(1, 0.75, 0.6).translate(s * 0.12, 0, 0), glow("#ffe27a", 2.0)); });
  const wake = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 40, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: "#e9fbff", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })); m.userData.i = i; m.castShadow = false; root.add(m); return m; });

  let t = 0, naked = true, parade = false;
  const P = (r: Role, i: number, p: V3, o: Omit<Pose, "p"> = {}) => people[r][i].put(t, { p, ...o });
  const show = (o: THREE.Object3D, p: V3, yaw = 0, s = 1) => { o.visible = true; o.position.set(...p); o.rotation.set(0, yaw, 0); o.scale.setScalar(s); return o; };
  const tiger = (p: V3, yaw: number, o: TigerPose = {}, s = 1.3) => { show(T1.group, p, yaw, s); T1.pose(t, o); };
  const ele = (p: V3, yaw: number, o: ElePose = {}, ride: Omit<Pose, "p"> | null = {}, s = 1) => { show(E1.group, [p[0], p[1] + 0.045 * s, p[2]], yaw, s); E1.pose(t, o); E1.dress(!naked); if (!ride) return; if (parade) { rider.put(t, { p: [0, 2.72, 0.98], sit: 1, hands: "reach", at: [-0.2, 1.02, 0.42], at2: [0.2, 1.02, 0.42], ...ride }); return; }
    // astride the neck, knees behind the ears
    mahout.put(t, { p: [0, 2.72, 1.02], sit: 1, hands: "reach", at: [-0.15, 1.0, 0.36], at2: [0.15, 1.0, 0.36], ...ride }); (mahout as unknown as { rig: { legs: THREE.Group[] } }).rig.legs.forEach((l, i) => { l.rotation.set(-0.28, 0, (i ? 1 : -1) * 0.8); l.scale.y = 0.92; }); };
  const loc = (p: V3, yaw: number, w: V3): V3 => { const dx = w[0] - p[0], dz = w[2] - p[2], c = Math.cos(yaw), q = Math.sin(yaw); return [dx * c - dz * q, w[1] - p[1], dx * q + dz * c]; };
  /** both hands on two world points */
  const grab = (r: Role, i: number, p: V3, yaw: number, a: V3, b: V3, o: Omit<Pose, "p" | "yaw"> = {}) => P(r, i, p, { ...o, yaw, hands: "reach", at: loc(p, yaw, a), at2: loc(p, yaw, b) });
  const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];
  /** a leap from a to b between times t0 and t1, h high: where the feet are and the pitch of the body */
  const leap = (a: V3, b: V3, t0: number, t1: number, h: number) => { const u = clamp01((t - t0) / (t1 - t0)), q = mix3(a, b, u); const dy = (b[1] - a[1]) + 4 * h * (1 - 2 * u), dz = Math.hypot(b[0] - a[0], b[2] - a[2]); return { u, p: [q[0], q[1] + 4 * h * u * (1 - u), q[2]] as V3, pitch: Math.atan2(dy, dz) * 0.75 }; };
  /** soldiers in an arc round (x, z) */
  const guard = (n: number, c: V3, R: number, d0: number, d1: number, o: (i: number) => Omit<Pose, "p" | "yaw"> = () => ({}), first = 0) => { for (let i = 0; i < n; i++) { const a = lerp(d0, d1, n > 1 ? i / (n - 1) : 0.5) * RAD; P("linh", first + i, [c[0] + Math.sin(a) * R, c[1], c[2] + Math.cos(a) * R], { yaw: a + PI, hands: "spear", expr: "stern", ...o(i) }); } };
  const shocked = (on: boolean): FolkExpr => (on ? "shock" : "neutral");
  /** tiger hanging on the brow of the elephant, in the frame of the elephant (feet origin of the tiger) */
  const BROW: V3 = [0, 2.1, 3.45], onEle = (p: V3, yaw: number, q: V3, s = 1): V3 => [p[0] + (q[0] * Math.cos(yaw) + q[2] * Math.sin(yaw)) * s, p[1] + q[1] * s, p[2] + (-q[0] * Math.sin(yaw) + q[2] * Math.cos(yaw)) * s];

  const bare = () => { (st.song.userData.post as THREE.Group).visible = false; };
  const post = (x: number | null, z = 0) => { const p = st.sg.userData.post as THREE.Group; p.visible = x !== null; p.position.set(x ?? 0, 0, z); };

  /** along the radius at 40 deg: r metres from the middle, `side` to the right of it */
  const DIAG = 40 * RAD, diag = (r: number, side = 0, y = 0): V3 => [Math.sin(DIAG) * r + Math.cos(DIAG) * side, y, Math.cos(DIAG) * r - Math.sin(DIAG) * side];
  const king = () => { P("vua", 0, [0, HQ.STAND + 0.38, -26.0], { sit: 1 }); P("linh", 8, [-1.9, HQ.STAND, -25.4], { hands: "spear" }); P("linh", 9, [1.9, HQ.STAND, -25.4], { hands: "spear", left: true }); };
  const notes = (p: V3, yaw: number, w: number) => { const c = Math.cos(yaw), s = Math.sin(yaw), at = (x: number, y: number, z: number): V3 => [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c]; show(note, at(0.07, lerp(0.97, 1.05, w), 0.42), yaw).rotation.x = 0.5; show(quill, at(-0.03 + 0.05 * Math.sin(t * 21) * w, lerp(0.92, 1.085, w), 0.42), yaw); return { hands: "reach", at: [-0.06 + 0.05 * Math.sin(t * 21) * w, lerp(0.9, 1.09, w), 0.38], at2: [0.16, lerp(0.95, 1.02, w), 0.36] } as const; };

  const ACT: Record<string, (m: Readonly<Record<string, number>>) => void> = {
    gam: (m) => {
      const k = ramp(t, m.a - 0.1, 0.3), sh = 0.05 * Math.sin(t * 31); tiger([0, 0, -0.35 + 0.35 * k], 0.06 * Math.sin(t * 3), { gait: "roar", mood: "angry", open: 0.55 + 0.45 * k, look: [0.5 * sh, 0.06 + 0.4 * sh], ears: 1, rate: 1.3, hurt: 2 }); all.group.visible = true; all.pose(t, 0.8);
    },
    chua: () => {
      const z = 36 - 0.5 * (t - 4.9), r = 0.05 * Math.sin(t * 2); show(boat, [0, r, z], PI); P("vua", 0, [0.1, 1.12, z - 2.7], { yaw: PI }); P("van", 0, [-1.05, 1.12, z - 3.2], { yaw: PI - 0.5, hands: "point", k: 0.8 + 0.2 * Math.sin(t * 4), expr: "grin" }); P("linh", 0, [1.15, 1.12, z - 2.1], { yaw: PI, hands: "spear", left: true });
      for (const [i, x, d] of [[0, -4.6, -11], [1, 4.4, -9], [2, -6.6, -17], [3, 6.2, -16]] as const) { show(fleet[i], [x, 0.04 * Math.sin(t * 2.2 + i), z + d], PI); crews[i].pose(t, i * 0.25); }
    },
    thuyen_12: (m) => {
      bare();
      const k = (t - m.a) / (m.end - m.a), z = lerp(17, 11.5, k); show(boat, [0, 0.05 * Math.sin(t * 2), z], PI); P("vua", 0, [0, 1.12, z - 3.0], { yaw: PI }); P("linh", 0, [0.95, 1.12, z - 2.2], { yaw: PI, hands: "carry", noSpear: true }); show(shade, [0.85, 1.1, z - 2.55]); P("van", 0, [-0.95, 1.12, z - 2.4], { yaw: PI });
      fleet.forEach((s, i) => { const two = i < 2, r = two ? 0 : 1 + Math.floor((i - 2) / 3), c = two ? i * 2 - 1 : ((i - 2) % 3) - 1; show(s, [c * (two ? 2.9 : 4.7) + 0.15 * Math.sin(t + i), 0.06 * Math.sin(t * 2.1 + i * 1.7), z + 11 + r * 6.4 + (c === 0 ? 1.2 : 0)], PI + 0.03 * Math.sin(t * 1.3 + i)); crews[i].pose(t, r * 0.3); }); barge.group.visible = true; barge.pose(t);
      pets.slice(0, 3).forEach((e, i) => { show(e.group, [-4 + i * 4, 0.9, -9 - i], 0); e.pose(t + i, false); });
    },
    phap: (m) => {
      bare();
      const w = ramp(t, m.write - 0.15, 0.3), p: V3 = [0.05, 0.9, -4.2]; P("khach", 5, p, { yaw: 0.12, ...notes(p, 0.12, w), look: 0.34 * w - 0.05, expr: w > 0.5 ? "neutral" : "shock", bow: 0.06 });
      pets.forEach((e, i) => { show(e.group, [-9 + i * 4.3 + 1.1 * (t - m.a), 0.9, -12.5 - (i % 2)], PI / 2); e.pose(t + i * 0.6, true); }); P("linh", 0, [-1.5, 0.9, -7.2], { hands: "spear", expr: "stern" }); P("linh", 1, [1.6, 0.9, -7.6], { hands: "spear", left: true, expr: "stern" });
    },
    voi_ho: () => {
      bare();
      army.group.visible = pack.group.visible = true; WAR.forEach((p, i) => army.put(i, [p[0], p[1] + 0.1 * Math.abs(Math.sin(t * 5 + i * 1.9)), p[2] + 0.5 * (t - 12.5)], 0.07 * Math.sin(t * 5 + i))); PACK.forEach((p, i) => pack.put(i, [p[0], p[1] + 0.07 * Math.abs(Math.sin(t * 8 + i * 2.3)), p[2]], 0.3 * Math.sin(i * 2.7) + 0.1 * Math.sin(t * 6 + i), 1.25));
    },
    bai_vang: (m) => {
      bare();
      stakes.visible = true; const u = (t - m.a) * 0.85; P("linh", 0, [-0.35 + 0.1 * u, 0.9, -7.6 + u], { yaw: 0.1, walk: true, hands: "carry", noSpear: true, expr: "nervous", look: 0.35, bow: 0.12 }); P("linh", 1, [-2.6, 0.9, -12.6], { hands: "spear", expr: "stern" }); P("linh", 2, [2.5, 0.9, -12.9], { hands: "spear", left: true, expr: "stern" }); pets.forEach((e, i) => { show(e.group, [-6.3 + i * 2.9, 0.9, -17 - (i % 2)], 0.12 * (i % 2 ? -1 : 1)); e.pose(t + i, false); });
    },
    mo_dau: (m) => {
      const k = clamp01((t - m.a) / (m.hit - m.a)), hit = ramp(t, m.hit - 0.05, 0.18), back = 0.5 * hop(t, m.hit, 0.6);
      ele([0, 0, lerp(-5.4, -2.9, k ** 1.15) - back * 0.5], 0, { gait: k < 1 ? "run" : "stamp", mood: "angry", trunk: lerp(0.1, 0.95, hit), pitch: 0.1 * hit, hurt: hit > 0.5 ? 2 : 1 }, { expr: "stern" });
      tiger([0.15, 0.12 * hit, lerp(3.6, 1.45, k ** 1.1) + back], PI, { gait: k < 1 ? "run" : "cling", mood: "angry", open: 1, look: [0, 0.1 * hit], ears: 1, pitch: 0.62 * hit, hurt: hit > 0.5 ? 2 : 1 });
      all.group.visible = true; all.pose(t, 0.3 + 0.7 * hit); king();
    },
    ho_thua: (m) => {
      const shove = [0, 1, 2].map((i) => m.a + 0.18 + i * 0.36), n = shove.filter((q) => t >= q).length, push = shove.reduce((s, q) => s + ramp(t, q, 0.2), 0), fall = ramp(t, m.fall - 0.1, 0.26);
      ele([0.35, 0, 9.4 + push * 0.62], 0.06, { gait: fall < 0.5 ? "stamp" : "stand", mood: fall < 0.5 ? "angry" : "calm", look: [0, -0.28 * hop(t, shove[Math.max(0, n - 1)], 0.34)], trunk: lerp(-0.6, 0.9, fall), hurt: 2 }, { expr: fall > 0.5 ? "laugh" : "grin" });
      tiger([0.3 + 0.2 * fall, 0, 14.4 + push * 0.62 + 0.25 * fall], lerp(PI, 0.35, smoother(fall)), { gait: fall > 0.35 ? "sit" : "strain", mood: fall > 0.35 ? "dizzy" : "angry", open: fall > 0.35 ? 0.3 : 0.7, look: [0, fall > 0.35 ? 0.1 * Math.sin(t * 6) : 0.1], hurt: n > 1 ? 3 : 2 }, 1.18);
      show(board, [-2.6, 0.55, 12.6], 0.34); ticks.forEach((q, i) => { if (t >= (shove[i] ?? m.fall - 0.05)) { const x = -0.78 + i * 0.25, c = Math.cos(0.34), s = Math.sin(0.34), lx = i < 3 ? x : -0.28; show(q, [-2.6 + lx * c + 0.1 * s, 0.55, 12.6 - lx * s + 0.1 * c], 0.34); } });
      P("linh", 4, [-3.35, 0, 14.0], { yaw: 1.3, hands: "point", k: 0.8, expr: "grin", noSpear: true });
    },
    bo_song: (m) => {
      const come = smoother(clamp01((t - m.a + 0.5) / 2.3)); show(boat, [lerp(13, 3.2, come), 0.05 * Math.sin(t * 2), 11.5], -PI / 2); barge.group.visible = true; barge.pose(t, 0, 1 - ramp(come, 0.7, 0.3)); P("vua", 0, [lerp(13, 3.2, come) - 0.6, 1.12, 11.3], { yaw: PI }); for (const i of [0, 1]) P("van", i, [lerp(13, 3.2, come) + 1.4 + i * 1.0, 1.12, 11.0], { yaw: PI });
      const sw = Math.sin((t - m.a) * 3.1); ele([-2.5 + 0.25 * sw, 0.9, -4.6], 1.35 + 0.1 * sw, { gait: "walk", mood: "angry", trunk: 0.4 + 0.4 * sw, look: [0, 0.1 * sw], hurt: 1 }); tiger([2.75 - 0.35 * sw, 0.9, -5.0 - 0.2 * sw], -1.95, { gait: sw > 0 ? "crouch" : "strain", mood: "angry", open: 0.8, collar: true, look: [0, 0.15], hurt: 2 });
      ropes[0].set([0, 1.95, -2.5], v3(T1.at("neck")), 0.15); bank.group.visible = true; bank.pose(t, 0.6); guard(3, [0, 0.9, -5], 5.6, 42, 88); guard(3, [0, 0.9, -5], 5.6, -88, -42, () => ({}), 3);
    },
    dut_day: (m) => {
      const s = t - m.snap, off = ramp(t, m.snap, 0.3), lunge = -3.5 - 0.55 * Math.abs(Math.sin((t - m.a) * 4.2)) * (1 - off);
      tiger([0.12, 0.9, lerp(lunge, -4.3, off)], PI + 0.12 * Math.sin(t * 5) * (1 - off), { gait: off > 0.3 ? "crouch" : "strain", mood: "angry", open: 1, collar: true, look: [0, 0.15], hurt: 2 });
      const nk = v3(T1.at("neck")), post: V3 = [0, 1.95, -2.66];
      if (s < 0) ropes[0].set(post, nk, 0.02 + 0.03 * Math.sin(t * 60)); else { const mid = mix3(post, nk, 0.5); ropes[0].set(post, [mid[0] - 0.9 * off, lerp(mid[1], 1.15, off), lerp(mid[2], -3.0, off)], -0.25 * (1 - off)); ropes[1].set(nk, [nk[0] + 0.5 * off, lerp(mid[1], 1.1, off), nk[2] + lerp(1.0, 0.7, off)], 0.16 * off); }
      for (const [i, x] of [[0, -1.25], [1, 1.25]] as const) { const p: V3 = [x, 0.9 + 0.1 * hop(t, m.snap, 0.4), lerp(-2.5, -1.7, off)]; grab("linh", i, p, PI + (x > 0 ? 0.35 : -0.35), [x * 0.72, 1.9, p[2] - 0.45], [x * 0.5, 1.95, p[2] - 0.62], { expr: s > -0.35 ? "shock" : "nervous", bow: lerp(-0.18, -0.55, off), sit: 0.7 * off }); if (s < 0) ropes[i ? 4 : 2].set([x * 0.72, 1.9, p[2] - 0.45], [0.05 * Math.sign(x), 1.97, -2.55], 0.02); }
      show(boat, [4.5, 0.05 * Math.sin(t * 2), 15], -PI / 2);
    },
    boi_thuyen: (m) => {
      bare();
      show(boat, [2.4, 0.05 * Math.sin(t * 2), 11.5], -PI / 2); const q = leap([-0.9, 0.9, -1.6], [-0.3, -0.35, 2.9], m.a - 0.1, m.splash, 1.0), sw = clamp01((t - m.splash) / (m.end - m.splash));
      if (t < m.splash) tiger(q.p, 0.13, { gait: "leap", mood: "angry", open: 0.5, pitch: q.pitch, collar: true, hurt: 2 }); else tiger([lerp(-0.3, 1.0, sw), -0.62 - 0.5 * hop(t, m.splash, 0.3), lerp(2.9, 7.9, sw)], 0.24, { gait: "swim", mood: "angry", open: 0.4, collar: true, rate: 1.3, hurt: 2 });
      wake.forEach((w, i) => { const u = (((t - m.splash) * 1.15 + i / 3) % 1 + 1) % 1; if (t < m.splash + 0.1) return; show(w, [lerp(-0.3, 1.0, sw) - 0.25 * u, 0.06 + i * 0.01, lerp(2.9, 7.9, sw) - u * 1.3], 0, 1); w.scale.set(0.5 + 1.1 * u, 1, 0.6 + 1.3 * u); (w.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - u); });
      const up = ramp(t, m.swim, 0.4); P("vua", 0, [1.0, 1.12, 11.9], { yaw: PI }); P("van", 0, [2.1, 1.12, 10.7], { yaw: PI, expr: shocked(up > 0.3), hands: up > 0.3 ? "mouth" : undefined }); P("linh", 0, [3.1, 1.12 + 0.1 * hop(t, m.swim, 0.4), 10.6], { yaw: PI - 0.3, expr: shocked(up > 0.3), hands: up > 0.3 ? "up" : "spear", k: up }); P("linh", 1, [-0.2, 1.12, 10.6], { yaw: PI + 0.1, expr: shocked(up > 0.3), hands: "spear" });
    },
    cam_sao: (m) => {
      // seen from his left: the king at the rail, both hands on the pole, its end on the chest of the tiger, the tiger driven back
      (boat.userData.shade as THREE.Group).visible = false;
      show(boat, [2.5, 0.06 * Math.sin(t * 2.4), 11.5], -PI / 2); const thrust = ramp(t, m.push - 0.1, 0.6), jab = 0.16 * hop(t, m.push + 0.55, 0.4), tz = lerp(7.1, 5.75, thrust) - jab, tx = 0.5;
      tiger([tx, lerp(-0.42, -0.62, thrust), tz], 0.2, { gait: "swim", mood: "angry", open: 0.8 + 0.2 * Math.sin(t * 7), look: [-0.12, 0.2 + 0.3 * thrust], pitch: 0.14 * thrust, collar: true, rate: 1.4, ears: 1, hurt: 2 }, 1.45);
      const nk = T1.at("neck"), tip: V3 = [nk.x - 0.16, nk.y + 0.16, nk.z + 0.34], yaw = PI + 0.3, kp: V3 = [1.05, 1.12, lerp(10.55, 10.1, thrust)], hand: V3 = [kp[0] + 0.23 * Math.cos(yaw) + 0.56 * Math.sin(yaw), kp[1] + 0.9, kp[2] - 0.23 * Math.sin(yaw) + 0.56 * Math.cos(yaw)];
      const d = new THREE.Vector3(hand[0] - tip[0], hand[1] - tip[1], hand[2] - tip[2]), l = d.length(); d.normalize(); const on = (q: number): V3 => [tip[0] + d.x * q, tip[1] + d.y * q, tip[2] + d.z * q], LEN = 4.3; pole.set(on(LEN), tip); knots.forEach((k, i) => { show(k, on(0.5 + i * 0.8)); k.lookAt(...tip); });
      grab("vua", 0, kp, yaw, on(l + 0.3), on(l), { bow: 0.05 + 0.13 * thrust });
      wake.forEach((w, i) => { const u = ((t * 1.2 + i / 3) % 1 + 1) % 1; show(w, [tx, 0.05 + i * 0.01, tz + 0.3]); w.scale.setScalar(0.6 + 1.5 * u); (w.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - u); });
    },
    xay: (m) => {
      const k = t - m.a; for (let i = 0; i < 4; i++) { const u = ((k * 0.42 + i * 0.25) % 1 + 1) % 1, z = lerp(6, 18.6, u), p: V3 = [-3.2 + i * 0.95, 0, z]; P(i < 3 ? "tho" : "dan", i < 3 ? i : 0, p, { yaw: 0, walk: true, hands: "carry" }); show(brickLoad[i], [p[0], 0.92, z + 0.42]); }
      for (let i = 0; i < 3; i++) P("linh", i, [1.5 + i * 1.5, 0, 20.4], { yaw: 0.1, hands: "up", k: 0.35 + 0.35 * Math.sin(t * 8 + i), noSpear: true }); for (let i = 1; i < 5; i++) P("dan", i, [-9 + i * 1.5, 0, 20.3], { yaw: 0, hands: "reach", at: [-0.2, 1.1 + 0.2 * Math.sin(t * 7 + i), 0.4], at2: [0.2, 1.1, 0.4] });
    },
    rong_44: (m) => {
      const k = smoother(clamp01((t - m.a) / (m.full - m.a))), z = lerp(-19, 14.6, k); P("linh", 0, [0.1, 0, z], { yaw: 0, walk: k < 1, hands: "reach", at: k < 1 ? [0.16, 1.02, 0.36] : [-0.34, 1.78, 0.1], at2: [0.3, 1.0, 0.24], noSpear: true, expr: "grin" }); P("linh", 1, [0.1, 0, -21.4], { yaw: 0, hands: "carry" });
      ropes[3].set([0, 0.95, -21.9], [0.4, 1.0, z + 0.26], 0.1 * (1 - k)); all.group.visible = true; all.pose(t, 0.6 * ramp(t, m.full, 0.2)); king(); P("tho", 0, [-1.55, 0, 13.4], { yaw: 1.9, hands: "point", k: 0.6, expr: "grin" }); P("tho", 1, [1.75, 0, 9.5], { yaw: -2.2, expr: "grin" });
    },
    vua_ngoi: (m) => {
      const s = ramp(t, m.sit - 0.25, 0.4); P("vua", 0, [0, HQ.STAND + 0.38 * s, lerp(-25.2, -26.0, s)], { sit: s }); for (const q of [-1, 1]) P("linh", q > 0 ? 1 : 0, [q * 1.02, HQ.STAND, -23.75], { yaw: 0, hands: "spear", left: q > 0 });
      south.group.visible = true; south.pose(t, 0.2); A.doors.forEach((d, i) => { d.position.y = 0.18 * hop(t, m.n + i * 0.11, 0.24); });
    },
    keo_day: (m) => {
      const k = ramp(t, m.pull, 1.05), up = k * 2.15; A.doors[0].position.y = up; ropes[2].set([0, HQ.CAGE_H + 0.2 + up, 21.97], [0, 7.28, 21.74], 0); const hy = 6.15 + 0.14 * Math.sin(t * 9) * (1 - ramp(t, m.pull + 1.0, 0.1));
      for (const [i, x, z] of [[0, -0.46, 24.75], [1, 0.46, 25.2]] as const) grab("linh", i, [x, HQ.WALK + 0.24, z], PI + (i ? 0.1 : -0.1), [0.04, hy + 0.15, z - 0.45], [-0.04, hy - 0.12, z - 0.38], { bow: -0.2, expr: "nervous" }); ropes[1].set([0, 7.12, 24.5], [0, hy, 24.5], 0);
      tiger([0, 0, lerp(24.9, 23.1, ramp(t, m.pull + 0.35, 0.9))], PI, { gait: "crouch", mood: "angry", open: 0.35 + 0.55 * ramp(t, m.pull + 0.75, 0.3) }); south.group.visible = true; south.pose(t, 0.3);
    },
    khong_can: (m) => {
      const tip = ramp(t, m.tip - 0.08, 0.34), wob = 0.06 * Math.exp(-3 * Math.max(0, t - m.tip - 0.26)) * Math.sin((t - m.tip) * 16) * (t > m.tip + 0.26 ? 1 : 0), a = 0.03 * Math.sin(t * 2.5) * (1 - tip) + 0.42 * tip + wob, c: V3 = [0.3, 0, 13.6], yaw = -0.5, H0 = 5.2;
      show(stand, c); beamG.visible = true; beamG.position.set(c[0], H0, c[2]); beamG.rotation.set(0, yaw, a, "YXZ"); const end = (s: number): V3 => [c[0] + s * 3.1 * Math.cos(a) * Math.cos(yaw), H0 + s * 3.1 * Math.sin(a), c[2] - s * 3.1 * Math.cos(a) * Math.sin(yaw)];
      const L = end(-1), R = end(1), hang = (e: V3): V3 => [e[0], Math.max(0.12, e[1] - 3.45), e[2]], pl = hang(L), pr = hang(R); show(pans[0], pl, yaw, 1); show(pans[1], pr, yaw, 1);
      ele([pl[0], pl[1] + 0.12, pl[2]], 2.6, { mood: tip > 0.3 ? "calm" : "calm", trunk: 0.9 * tip }, { expr: tip > 0.3 ? "grin" : "neutral" }, 0.62); const fly = 0.5 * hop(t, m.tip + 0.12, 0.5); tiger([pr[0], pr[1] + 0.12 + fly, pr[2]], 2.9, { gait: tip > 0.2 ? "crouch" : "stand", mood: tip > 0.2 ? "fear" : "calm", open: tip > 0.2 ? 0.8 : 0, thin: 1, claws: false }, 1.05);
      const u = Math.sin((t - m.a) * 12); P("linh", 5, [-2.3, 0, 21.15 + 0.05 * u], { yaw: 0.1, walk: t < m.tip, hands: "reach", at: [-0.18, 1.22, 0.5], at2: [0.18, 1.22, 0.5], bow: 0.16, expr: "nervous" });
      ([[1, 1.5, 0.6], [2, 0.2, 0.0], [5, -1.0, 0.7]] as const).forEach(([i, x, z], j) => P("dan", i, [x, 0, z], { yaw: 0.1 * (j - 1), hands: tip > 0.3 ? "up" : "point", k: 0.5 + 0.3 * Math.sin(t * 9 + j) }));
    },
    bo_doi: (m) => {
      const g = 1.24 + 0.012 * Math.sin(t * 11), a1 = m.fang, a2 = m.claw, hurt = Math.max(hop(t, a1 - 0.05, 0.5), hop(t, a2, 0.5)); flatT.visible = T2.group.visible = true; flatT.position.set(-0.32, 0.62, 0.02); flatT.scale.set(g, g, 0.008); T2.group.rotation.y = PI / 2;
      T2.pose(t, { gait: "roar", mood: "angry", open: 0.75 + 0.25 * hurt, thin: 1, look: [0, 0.08 + 0.18 * hurt], fangs: t < a1 + 0.08, claws: t < a2 + 0.12, ears: 0.8 });
      const h = T2.at("head"), go1 = ramp(t, a1 - 0.75, 0.55), out1 = ramp(t, a1 + 0.1, 0.35), go2 = ramp(t, a2 - 0.22, 0.25), out2 = ramp(t, a2 + 0.5, 0.45), far: V3 = [3.9, 3.4, 0.05], A1 = mix3(far, [h.x + 0.86 * g, h.y - 0.26 * g, 0.05], go1), B1 = mix3(A1, [h.x + 0.62 * g, 0.62 + 0.07 * g, 0.05], go2), B2 = mix3(B1, [4.3, 1.1, 0.05], out2); shadow.group.visible = shadow.pl.visible = true; shadow.pl.position.set(...B2); shadow.pl.rotation.z = 0.06 * Math.sin(t * 13) * (go1 > 0.9 ? 1 : 0); shadow.grip(t < a2 - 0.1 ? ramp(t, a1 - 0.14, 0.12) - out1 : ramp(t, a2 - 0.08, 0.1) - out2);
      tiger([-1.0, 0, 2.3], 0.95, { gait: "lie", mood: "sad", thin: 1, collar: true, look: [0, -0.28], fangs: false, hurt: 2 }, 1.2); ropes[0].set([-3.1, 0.9, 0.05], v3(T1.at("neck")), 0.35);
    },
    nhan_chung: (m) => {
      books.forEach((b, i) => { const at = m.drop + i * 0.22, k = clamp01((t - at + 0.34) / 0.34), q = k * k; if (t < at - 0.34) return; const land = hop(t, at, 0.22) * 0.07; show(b.group, [i ? 1.02 : -0.62, lerp(4.2, 0, q) + land, i ? -0.25 : 0.35], (i ? -0.16 : 0.13) + (1 - q) * 0.8, 1); b.group.rotation.x = 0.5 * (1 - q); });
      books[0].open(smoother(clamp01((t - m.open + 0.3) / 0.6))); books[1].open(0);
    },
    hai_nguoi_anh: (m) => {
      post(null);
      const w = ramp(t, m.write - 0.2, 0.3), tip = 0.05 * hop((t - m.a) % 0.8, 0, 0.4) * (1 - w), pa: V3 = [-0.52, tip, 0.5], pb: V3 = [0.62, 0.06 * hop(t, m.a + 0.5, 0.5), 0.3];
      P("khach", 2, pa, { yaw: 0.1, ...notes(pa, 0.1, w), look: 0.3 * w - 0.02, expr: w > 0.5 ? "neutral" : "shock", bow: 0.06 }); P("khach", 4, pb, { yaw: -0.25, hands: w > 0.3 ? "mouth" : "point", k: 0.6, expr: "shock" });
      pets.forEach((e, i) => { show(e.group, [-5.4 + i * 2.7, 0, -8.5 - (i % 2) * 0.6], 0.03 * (2 - i)); e.pose(t + i * 0.7, false); }); for (let i = 0; i < 6; i++) P("linh", i, [-3.1 + i * 1.24, 0, -2.6 - (i % 2) * 0.5], { hands: "spear", expr: "stern" });
    },
    buoc_coc: (m) => {
      post(0);
      const claw = t < m.sew, sew = t >= m.sew && t < m.tie, lun = ramp(t, m.tie - 0.05, 0.28), jerk = ramp(t, m.tie + 0.3, 0.16), z = claw ? 1.55 : sew ? 1.65 : lerp(1.65, 1.95, lun) - 0.35 * jerk, sw = Math.sin((t - m.a) * 13);
      tiger([0.12, 0.1 * hop(t, m.tie + 0.28, 0.3), z], claw ? 0.22 : 0.06 * Math.sin(t * 7), { gait: claw ? "crouch" : sew ? "sit" : "strain", mood: claw ? "angry" : "fear", tied: true, collar: true, look: claw ? [0.1 * sw, -0.12] : sew ? [0.45 * Math.sin(t * 16), 0.12] : [0, 0.25 * jerk], ears: 1, pitch: 0.22 * jerk, hurt: 2 });
      ropes[0].set([0, 1.3, 0.15], v3(T1.at("neck")), 0.32 * (1 - lun)); guard(6, [0, 0, 0.5], 4.6, 118, 242, () => ({ expr: "stern" }));
      for (const i of [0, 2]) { show(pets[i].group, [i ? 4.6 : -4.6, 0, -9.5], i ? -0.3 : 0.3); pets[i].pose(t + i, false); }
    },
    len_dau: (m) => {
      post(2.6, 2.0);
      const e: V3 = [0, 0, -3.6], from: V3 = [0.9, 0, 3.7], goal = onEle(e, 0, BROW), q = leap(from, goal, m.jump, m.land, 0.55), on = t >= m.land, shake = on ? 0.18 * Math.sin((t - m.land) * 11) * Math.exp(-1.2 * (t - m.land)) : 0;
      ele(e, 0, { gait: on ? "stamp" : "stand", mood: on ? "fear" : "angry", trunk: on ? 1 : 0.1, look: [shake, on ? 0.12 : 0], pitch: 0.1 * ramp(t, m.land, 0.25), hurt: on ? 2 : 0 }, { expr: on || q.u > 0.35 ? "shock" : "stern", bow: on ? -0.5 : 0 });
      if (t < m.jump) tiger(from, PI + 0.2, { gait: "crouch", mood: "angry", tied: true, collar: true, ears: 1, hurt: 1 }); else if (!on) tiger(q.p, PI + 0.17 * (1 - q.u), { gait: "leap", mood: "angry", tied: true, collar: true, pitch: q.pitch, hurt: 1 }); else tiger([goal[0] + shake * 0.8, goal[1] + 0.05 * hop(t, m.land, 0.3), goal[2]], PI + shake, { gait: "cling", mood: "angry", tied: true, collar: true, pitch: 0.72, hurt: 1 });
      const nk = v3(T1.at("neck")); ropes[0].set([2.6, 1.3, 1.85], nk, 0.5); guard(5, [0, 0, -2], 6.6, 128, 232, () => ({ expr: shocked(on) }));
    },
    bo_chay: (m) => {
      post(null);
      const k = clamp01((t - m.run) / (m.end - m.run)), z = lerp(-9.5, -2.0, Math.pow(k, 1.25)), go = t >= m.run;
      ele([0.1 + 0.3 * Math.sin(t * 5) * k, 0, z], 0.1 * Math.sin(t * 6) * k, { gait: go ? "run" : "stand", mood: "fear", trunk: 0.78, pitch: go ? 0 : 0.14 * hop(t, m.run - 0.5, 0.6), hurt: 3 }, { expr: "shock", bow: 0.5, hands: "reach", at: [-0.25, 1.1, 0.55], at2: [0.25, 1.1, 0.55] });
      tiger([-0.7, 0, -13.5], 0.1, { gait: "stand", mood: "angry", tied: true, collar: true, hurt: 1 }); [[-1.7, -4.6, -1], [1.8, -3.9, 1], [-1.9, -1.8, -1], [2.0, -0.7, 1], [-2.6, -7.2, -1], [2.7, -7.0, 1]].forEach(([x, z0, s], i) => { const d = ramp(t, m.run + 0.05 + (i % 3) * 0.1, 0.7), p: V3 = [x + s * 1.9 * d, 0.16 * hop(t, m.run + (i % 3) * 0.1, 0.4), z0 + 1.1 * d]; P("linh", i, p, { yaw: s * (d > 0.05 ? 1.1 : -0.6), walk: d > 0.02 && d < 1, hands: "up", k: 0.9, noSpear: true, expr: "shock" }); });
    },
    sao_phai: (m) => { const k = ramp(t, m.a + 0.25, 0.4); tiger([-31.6, 0, 0.95], -PI / 2 + 0.25 - 0.1 * k, { gait: "sit", mood: "sad", look: [-0.55 * k, 0.12 * k], ears: 0.3 }, 1.1); flags.group.visible = true; flags.wave(t); },
    voi_vua: (m) => {
      const k = t - m.a, x = lerp(-29.5, -33.6, clamp01(k / 2.2)); ele([x, 0, 0], -PI / 2, { gait: "stamp", mood: "calm", trunk: 0.85, rate: 1 }, { hands: "up", k: 0.6 + 0.2 * Math.sin(t * 6), expr: "grin", noSpear: true }); flags.group.visible = true; flags.wave(t);
      for (const s of [-1, 1]) { P("linh", s > 0 ? 0 : 2, [x - 2.1, 0, s * 1.8], { yaw: -PI / 2, walk: true, hands: "spear", left: s > 0, expr: "stern" }); P("linh", s > 0 ? 1 : 3, [x + 0.2, 0, s * 1.9], { yaw: -PI / 2, walk: true, hands: "carry", expr: "stern" }); show(s > 0 ? shade : shade2, [x - 0.2, 1.1 + 0.05 * Math.sin(t * 7), s * 1.9]); }
      south.group.visible = false;
    },
    ho_ac: (m) => {
      const k = ramp(t, m.evil - 0.6, 0.55), g = 1.36 + 0.06 * k + 0.015 * Math.sin(t * 9); flatT.visible = T2.group.visible = true; flatT.position.set(lerp(-4.2, -0.12, k), 1.25, -0.14); flatT.scale.set(g, g, 0.012); T2.group.rotation.y = PI / 2 - 0.12; T2.pose(t, { gait: "roar", mood: "angry", open: 0.35 + 0.65 * k, look: [-0.12, 0.05 + 0.03 * Math.sin(t * 21)], pitch: 0.1, ears: 0.6 }); [[-0.75, 0, 0.35], [0.1, 1, -0.05], [0.95, 2, -0.4]].forEach(([x, i, y], j) => P("dan", [7, 2, 1][j] ?? i, [x, 0, 1.55], { yaw: y, hands: "mouth", expr: "shock", bow: 0.18, s: j === 1 ? 0.74 : 1, tilt: 0.02 * Math.sin(t * 38 + j) }));
      P("dan", 2, [0.1, 0, 1.75], { yaw: 0, hands: "mouth", expr: "shock", s: 0.74, tilt: 0.02 * Math.sin(t * 36) });
    },
    kho_coi: (m) => {
      ele([0, 0, -4.6], 0, { mood: "fear", trunk: 0.72, look: [0.04 * Math.sin(t * 9), -0.16] }, null); tiger([0, 2.94, -5.25], 0, { gait: "sit", mood: "calm", open: 0.35 + 0.25 * Math.sin(t * 8), look: [0.2 * Math.sin(t * 2.4), 0.05], ears: 0 }, 1.25);
      const s = ramp(t, m.shy - 0.2, 0.3); ([[-1.15, 0.45], [0, 0], [1.15, -0.45]] as const).forEach(([x, y], i) => P(i === 1 ? "vo" : "van", i, [x, 0, 1.2 + (i === 1 ? 0.5 : 0)], { yaw: y * (1 + s), hands: s > 0.3 ? "mouth" : "hot", expr: s > 0.3 ? "nervous" : "neutral", look: 0.1, turn: (i - 1) * -0.25 * s })); all.group.visible = true; all.pose(t, 0);
    },
    tran_1904: (m) => {
      const k = smoother(clamp01((t - m.in) / (m.end - m.in))); ele([lerp(-10.5, -3.3, k), 0, -9.6], PI / 2 - 0.12, { gait: k < 0.98 ? "walk" : "stand", trunk: 0.5 * ramp(t, m.in + 0.6, 0.5), rate: 1.15 }, { expr: "stern" }, 1.15); all.group.visible = true; all.pose(t, 0.35 + 0.5 * ramp(t, m.king - 0.2, 0.3)); south.group.visible = true; south.pose(t, 0.5);
      tiger([3.1, 0, -10.4], -1.35, { gait: t > m.king ? "roar" : "crouch", mood: "angry", open: 0.5 + 0.5 * ramp(t, m.king, 0.3), ears: 1 }, 1.75); king(); P("linh", 9, [1.5, HQ.STAND, -24.9], { hands: "spear", left: true });
    },
    nam_voi_chay: (m) => {
      // one after another they walk in from the far wall; each sees the tiger, turns and runs back
      const roar = ramp(t, m.run - 0.2, 0.25);
      tiger([0, 0, -4.6 + 0.5 * roar], 0.08 * Math.sin(t * 7), { gait: roar > 0.3 ? "roar" : "crouch", mood: "angry", open: 0.3 + (0.35 + 0.35 * Math.sin(t * 10)) * roar, ears: 1, rate: 1.3 }, 1.55);
      pets.forEach((e, i) => {
        const order = [2, 0, 4, 1, 3].indexOf(i), stop = 3.4 + (i % 2) * 2.2, come = clamp01((t - m.a + 1.0 - order * 0.3) / 1.9), go = m.run + order * 0.09, turn = smoother(clamp01((t - go) / 0.34)), run = Math.max(0, t - go - 0.14);
        show(e.group, [(i - 2) * (2.0 + 0.14 * run), 0, Math.min(18.6 - (i % 2), lerp(15, stop, come) + 9.5 * run)], PI + (i < 2 ? -1 : 1) * (PI - 0.07 * Math.abs(i - 2)) * turn, 1.0);
        e.pose((t + i * 0.4) * (1 + 0.9 * turn), come < 1 || turn > 0.1);
      });
      P("linh", 0, [-7.2, 0, 11.5], { yaw: PI - 0.4, hands: "spear", expr: "shock" });
      P("linh", 1, [7.2, 0, 11.5], { yaw: PI + 0.4, hands: "spear", left: true, expr: "shock" });
      all.group.visible = true; all.pose(t, 0.7); south.group.visible = true; south.pose(t, 0.6);
    },
    di_ngang: (m) => {
      const k = (t - m.a) / (m.end - m.a); ele([lerp(-5.2, 0.9, k), 0, -0.9], PI / 2, { gait: "walk", trunk: 0.25, look: [0, 0.14], rate: 1.05 }, { expr: "grin" }); tiger([1.0, 0, 3.0], -1.0 + 0.06 * Math.sin(t * 4), { gait: "roar", mood: "angry", open: 0.5 + 0.35 * Math.abs(Math.sin(t * 5)), look: [-0.35 + 0.2 * k, 0.16], ears: 1 }, 1.4); all.group.visible = true; all.pose(t, 0.3);
    },
    vua_khen: (m) => {
      const g = ramp(t, m.brave - 0.25, 0.3); P("vua", 0, [0.05, HQ.STAND + 0.03, -24.3], { yaw: 0.2, hands: "point", k: 0.3 + 0.7 * g + 0.1 * Math.sin(t * 8) }); P("van", 0, [-0.85, HQ.STAND, -23.95], { yaw: 0.9, hands: "mouth", expr: "grin" });
      ele([2.3, 0, -9.5], 0.9 - 0.25 * (t - m.a), { gait: "walk", trunk: 0.9 * g }, { hands: "up", k: g, noSpear: true, expr: "grin" }); tiger([5.0, 0, -2.5], -2.2, { gait: "crouch", mood: "angry", open: 0.4 }, 1.4); south.group.visible = true; south.pose(t, g);
    },
    nhay_1: (m) => {
      const e: V3 = [0, 0, -2.9], goal = onEle(e, 0, BROW), from: V3 = [0, 0, 3.55], q = leap(from, goal, m.jump, m.land, 0.5), on = t >= m.land, sh = on ? 0.16 * Math.sin((t - m.land) * 14) * Math.exp(-2 * (t - m.land)) : 0, o: TigerPose = { mood: "angry", open: 1, ears: 1, hurt: on ? 1 : 0 };
      ele(e, 0, { gait: on ? "stamp" : "walk", mood: on ? "fear" : "calm", trunk: on ? 1 : 0.1, look: [sh, 0.1 * ramp(t, m.land, 0.15)], pitch: 0.08 * ramp(t, m.land, 0.2), hurt: on ? 1 : 0 }, { expr: on ? "shock" : "grin", bow: on ? -0.35 : 0 });
      if (t < m.jump) tiger(from, PI, { ...o, gait: "crouch", open: 0.6 }); else if (!on) tiger(q.p, PI, { ...o, gait: "leap", pitch: q.pitch }); else tiger([goal[0] + sh, goal[1], goal[2]], PI + sh, { ...o, gait: "cling", pitch: 0.72 }); all.group.visible = true; all.pose(t, 0.9); near.group.visible = false;
    },
    hat_xuong: (m) => {
      const e: V3 = [0, 0, -4.3], off = m.off, land = off + 0.42, hold = clamp01((t - m.a) / (off - m.a)), sw = 0.34 * Math.sin((t - m.a) * 13) * (t < off ? 0.5 + 0.5 * hold : Math.exp(-5 * (t - off))), goal = onEle(e, sw, BROW), to: V3 = [0.15, 0, 2.3], q = leap(onEle(e, 0, BROW), to, off, land, 0.55), up = ramp(t, land + 0.12, 0.3);
      ele(e, sw * 0.6, { gait: "stamp", mood: "angry", trunk: 1, look: [sw, 0.1 - 0.3 * hop(t, off - 0.1, 0.4)], rate: 1.2, hurt: 2 }, { expr: "shock", bow: -0.2, hands: "reach", at: [-0.25, 1.0, 0.5], at2: [0.25, 1.0, 0.5] });
      if (t < off) tiger(goal, PI + sw, { gait: "cling", mood: "angry", open: 1, pitch: 0.72, hurt: 1 }); else if (t < land) { tiger(q.p, lerp(PI, 0.5, q.u), { gait: "leap", mood: "fear", open: 1, pitch: 0.7 - 0.9 * q.u, hurt: 1 }); T1.group.rotation.z = 0.9 * Math.sin(PI * q.u); } else tiger([to[0], to[1], to[2] + 0.25 * up], lerp(0.5, 0.18, up), { gait: up > 0.5 ? "crouch" : "lie", mood: up > 0.4 ? "angry" : "dizzy", open: up, look: [0, 0.2 * up], hurt: 2 });
      all.group.visible = true; all.pose(t, 1);
    },
    nhay_2: (m) => {
      const e: V3 = [0, 0, -3.6], from: V3 = [0.15, 0, 4.6], goal = onEle(e, 0, BROW), q = leap(from, goal, m.jump, m.land, 0.6), on = t >= m.land, sh = on ? 0.12 * Math.sin((t - m.land) * 15) : 0;
      ele(e, 0, { gait: "stamp", mood: on ? "fear" : "angry", trunk: on ? 1 : -0.2, look: [sh, -0.12 * ramp(t, m.land, 0.1)], hurt: on ? 3 : 2 }, null); const o: TigerPose = { mood: "angry", open: 1, ears: 1, hurt: 2 };
      if (t < m.jump) tiger(from, PI, { ...o, gait: "crouch", look: [0, 0.35] }); else if (!on) tiger(q.p, PI, { ...o, gait: "leap", pitch: q.pitch * 0.8, look: [0, 0.1] }); else tiger([goal[0] + sh, goal[1] + 0.05, goal[2]], PI + sh, { ...o, gait: "cling", pitch: 0.6, look: [0, -0.1 + 0.1 * Math.sin(t * 19)] }); all.group.visible = true; all.pose(t, 1); south.group.visible = true; south.pose(t, 1);
    },
    ep_tuong: (m) => {
      // seen from the side: run, brow against the tiger on the wall, one front leg up and down. The tiger sinks behind the dust; nothing is shown of the blow itself
      const k = clamp01((t - m.run) / (m.pin - m.run)), pin = ramp(t, m.pin - 0.05, 0.2), down = ramp(t, m.stomp - 0.28, 0.25), foot = ramp(t, m.stomp - 0.3, 0.3) * (1 - ramp(t, m.stomp + 0.06, 0.09));
      const push = 0.12 * Math.sin((t - m.pin) * 9) * pin * (1 - down), re = lerp(10.5, 17.0, k ** 1.1) + push + 0.35 * down, rt = lerp(15.6, 20.1, clamp01((t - m.run + 0.1) / (m.pin - m.run)));
      ele(diag(re), DIAG, { gait: k > 0 && k < 1 ? "run" : "stamp", mood: "angry", trunk: t < m.run ? 1 : lerp(0.6, -0.35, pin), pitch: t < m.run ? 0.1 : 0.1 * foot, look: [0, -0.22 * pin * (1 - foot)], hurt: 3, ...(pin > 0.5 ? { foot } : {}) }, { expr: "stern", bow: 0.25, hands: "reach", at: [-0.2, 1.05, 0.5], at2: [0.2, 1.05, 0.5] });
      tiger(diag(rt, 0.3 * Math.sin(t * 6) * (1 - pin) + 0.25 * pin, 0.5 * pin * (1 - down)), DIAG + PI - 0.25 * pin - 0.9 * down, { gait: down > 0.5 ? "lie" : pin > 0.4 ? "strain" : k > 0 ? "walk" : "crouch", mood: down > 0.5 ? "dizzy" : "angry", open: down > 0.5 ? 0.25 : 0.7 + 0.3 * Math.sin(t * 13), rate: 2.2, look: [0.3 * Math.sin(t * 15) * pin * (1 - down), 0.2], ears: down > 0.5 ? 0 : 1, pitch: (1 - down) * 0.62 * pin, hurt: pin > 0.5 ? 3 : 2 });
      all.group.visible = true; all.pose(t, 0.5 + 0.5 * pin);
    },
    voi_thang: (m) => {
      const win = ramp(t, m.a, 0.3); ele(diag(13.6), DIAG, { gait: "stamp", mood: "calm", trunk: lerp(0.3, 0.78, win), pitch: 0.12 * win, rate: 0.9, hurt: 3 }, { hands: "up", k: 0.7 + 0.3 * Math.sin(t * 9), noSpear: true, expr: "laugh" }); tiger(diag(17.2, -0.5), DIAG + 1.0, { gait: "lie", mood: "dizzy", open: 0.3, look: [-0.5, 0], hurt: 3 }, 1.15); all.group.visible = true; all.pose(t, 1);
    },
    duong_400: (m) => {
      const grow = (g: THREE.Group, x: number, z: number, k: number, yaw: number, s: number) => { g.visible = k > 0.01; g.position.set(x, 0.12 - 0.1 * (1 - k), z); g.scale.set(s, s * Math.max(0.01, k), s); g.rotation.y = yaw; }; grow(M.vn, -0.62, 2.1, 1, 0.5, 0.6); grow(M.dien, 0.75, -3.1, ramp(t, m.temple - 0.35, 0.4), -0.18, 0.085);
      const A0: V3 = [0.0, 0.2, 0.75], B0: V3 = [0.85, 0.2, -2.0]; dashes.forEach((d, i) => { const u = (i + 0.5) / 12, at = lerp(m.a + 0.25, m.temple - 0.2, u); if (t < at) return; const q = mix3(A0, B0, u); show(d, [q[0] + 0.5 * Math.sin(PI * u), q[1] + 0.3 * hop(t, at, 0.25), q[2]]); }); pets[0].group.visible = false;
    },
    dien_tho: (m) => {
      const X = 9.4; for (const [i, x, r] of [[0, -1.3, "tho"], [2, 1.42, "khach"]] as const) P(r, i, [X + x, 0, -1.55], { yaw: PI + (i ? 0.42 : -0.42), hands: "hot", bow: 0.1 + 0.3 * Math.max(0, Math.sin((t - m.a) * 2.4)), ...(r === "khach" ? { noHat: true } : {}) });
      smoke.forEach((s, i) => { const u = ((t * 0.45 + i / 6) % 1 + 1) % 1; show(s, [X + 0.07 * Math.sin(t * 2 + i * 2 + u * 4) * u, 1.26 + u * 0.9, -2.92]); s.scale.setScalar(0.25 + 0.95 * u); (s.material as THREE.MeshBasicMaterial).opacity = 0.4 * (1 - u) * Math.min(1, u * 6); });
    },
    chuong_trong: (m) => {
      A.doors.forEach((d, i) => { d.position.y = i % 4 ? 1.15 : 2.2; }); P("khach", 1, [1.0, 0, -9.4], { yaw: 0.25 * Math.sin((t - m.a) * 2), hands: "hold", expr: "nervous" }); P("khach", 0, [-0.75, 0, -9.0], { yaw: -0.1, expr: "nervous", hands: "point", k: 0.5 + 0.2 * Math.sin(t * 3) });
    },
    la_ma: (m) => {
      const a = ramp(t, m.la - 0.2, 0.5), b = ramp(t, m.a - 0.1, 0.5); const grow = (g: THREE.Group, x: number, k: number, yaw: number, z: number) => { g.visible = k > 0.01; g.position.set(x, 0.12 - 0.1 * (1 - k), z); g.scale.set(1, Math.max(0.01, k), 1); g.rotation.y = yaw; }; grow(M.vn, 0.25, b, 0.5, 1.5); grow(M.la, -0.25, a, -0.25, -2.6);
      const pt = ramp(t, m.a + 0.25, 0.3); P("khach", 1, [1.3, 0, 4.9], { yaw: PI - 0.5, hands: "up", k: pt, expr: "grin", s: 0.85 }); P("khach", 0, [-1.35, 0, 4.9], { yaw: PI + 0.6, hands: "point", k: pt, expr: "grin", s: 0.85 }); flags.group.visible = false;
    },
    ket: (m) => {
      const up = ramp(t, m.a + 0.02, 0.5); A.doors[0].position.y = 2.5 * up; const w = clamp01((t - m.step) / (m.stop - m.step)), z = lerp(23.4, 16.1, smoother(w)), low = ramp(t, m.lose - 0.25, 0.5);
      tiger([0, 0, z], PI, { gait: w > 0 && w < 1 ? "walk" : low > 0.4 ? "sit" : "stand", mood: "sad", thin: 1, look: [0, lerp(0.1, -0.35, low)], ears: low, fangs: false, hurt: 1 }, 1.25);
      ele([0.2, 0, lerp(5.5, 8.6, clamp01((t - m.a) / (m.lose - m.a)))], 0, { gait: t < m.lose ? "walk" : "stand", mood: "angry", trunk: lerp(0, 0.7, low), rate: 0.8 }, { expr: "stern" }); for (let i = 0; i < 6; i++) P("linh", i, [(i < 3 ? -1 : 1) * (2.2 + (i % 3) * 1.15), 0, 4.6 - (i % 3) * 0.5], { hands: "spear", left: i >= 3, expr: "stern" }); all.group.visible = true; all.pose(t, 0.2);
    },
  };
  ACT.cover = () => { tiger([-0.5, 0, 0.9], 0.3, { gait: "roar", mood: "angry", open: 1, look: [0.05, 0.02], ears: 1, hurt: 2 }, 1.3); ele([1.25, 0, -4.2], -0.12, { mood: "angry", trunk: 0.35, look: [0, -0.05], hurt: 2 }, { expr: "stern" }); all.group.visible = true; all.pose(t, 1); };

  const acts: THREE.Object3D[] = [army.group, pack.group, ...fleet, stakes, ...knots, ...dashes, ...smoke, flatT, M.la, M.vn, M.dien, T1.group, E1.group, boat, shadow.group, pole.group, all.group, south.group, near.group, bank.group, flags.group, board, ...ticks, stand, beamG, ...pans, note, quill, shade, shade2, ...brickLoad, glowEyes, ...wake, ...ropes.map((r) => r.group), ...books.map((b) => b.group), ...pets.map((p) => p.group)];
  return {
    update: (now: number, q: HoQuyenParams) => {
      t = now; barge.group.visible = false; (boat.userData.shade as THREE.Group).visible = true; (st.song.userData.post as THREE.Group).visible = true; for (const o of acts) o.visible = false; for (const l of Object.values(people)) for (const p of l) p.f.group.visible = false; rider.f.group.visible = mahout.f.group.visible = false; naked = q.at !== "sg" && q.act !== "voi_vua"; parade = q.act === "voi_vua"; for (const d of A.doors) d.position.y = 0;
      const f = ACT[q.act ?? ""]; if (!f) throw new Error(`hoQuyenStory: không có việc "${q.act}"`); f(q.m ?? {}); for (const e of pets) e.group.position.y += 0.045; // soles clear of the ground plane
    },
  };
};
