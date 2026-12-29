// People of the 3D world: casters of the 1776 mint, bridge painters, townsfolk in áo dài. Small toon figures built from
// primitives with the two-tone materials of the sets, so they take the same light, shadow and ink line as the houses.
// Posed as a pure function of body time: no clocks, no state. Metres, feet at the origin, front = +z.
import * as THREE from "three";
import { NOINK } from "./engine/ink";
import { hueFolk } from "./engine/toon";
import { Batch, box, figure, rod } from "./kit";
import type { FolkExpr, FolkMode } from "./spec";

const INK = "#1d1b22", STRAW = "#e3bb62", DEG = Math.PI / 180;
const HIP = 0.8, SHOULDER = 1.27, HEAD = 1.55, ARM = 0.5, ARM_U = 0.25, ARM_F = 0.25;
const DOWN = new THREE.Vector3(0, -1, 0);

const ball = (r: number, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z);
const cone = (r0: number, r1: number, h: number, y: number, seg = 18) => new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0);

export type Face = { group: THREE.Group; brows: THREE.Object3D[]; eyes: THREE.Object3D[]; line: THREE.Object3D; smile: THREE.Object3D; open: THREE.Object3D };
const BROW: Record<FolkExpr, number> = { neutral: 0, grin: -6, laugh: -10, nervous: -20, shock: -14, relief: -8, stern: 20 };

export const buildFace = (): Face => {
  const ink = figure(INK, 0), mouth = figure("#8f2f26", 0.4), group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); group.add(o); return o; };
  const eyes = [-1, 1].map((s) => add(ball(0.019, 1, 1.25, 0.55), ink, s * 0.068, 0.018, 0.184));
  const brows = [-1, 1].map((s) => add(new THREE.BoxGeometry(0.056, 0.010, 0.012), ink, s * 0.068, 0.070, 0.182));
  const line = add(new THREE.BoxGeometry(0.052, 0.010, 0.012), ink, 0, -0.068, 0.184);
  const smile = add(new THREE.TorusGeometry(0.036, 0.007, 6, 12, Math.PI).rotateZ(Math.PI), ink, 0, -0.052, 0.184);
  const open = add(ball(0.034, 1, 0.78, 0.45), mouth, 0, -0.068, 0.175);
  return { group, brows, eyes, line, smile, open };
};

/** eyes, brows and mouth of an expression; people blink now and then */
export const poseFace = (f: Face, { t, v, expr }: { readonly t: number; readonly v: number; readonly expr: FolkExpr }) => {
  const wide = expr === "shock" ? 1.5 : 1, blink = expr !== "shock" && ((t + v * 0.61) % 3.1) < 0.12;
  f.eyes.forEach((e) => e.scale.set(wide, blink || expr === "laugh" ? 0.16 : wide, 1));
  f.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * BROW[expr] * DEG; b.position.y = 0.075 + (expr === "shock" ? 0.022 : 0); });
  f.line.visible = expr === "neutral" || expr === "stern" || expr === "nervous";
  f.smile.visible = expr === "grin" || expr === "relief";
  f.open.visible = expr === "laugh" || expr === "shock";
  f.open.scale.set(expr === "shock" ? 0.75 : 1.3, expr === "shock" ? 1.3 : 1, 1);
};

export type FolkPose = {
  readonly t: number;
  readonly mode: FolkMode;
  readonly expr: FolkExpr;
  readonly walking: boolean;
  /** sledgehammer: 0 = raised, 1 = down (absent = no hammer) */
  readonly strike?: number;
  /** temple bell wooden striker pullback: 0 = impact (pushed forward), 0.55 = rest, 1 = drawn back */
  readonly bell?: number;
};

export class Folk3DInstance {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly arms: THREE.Group[] = [];
  private readonly fores: THREE.Group[] = [];
  private readonly prayPalms = new THREE.Group();
  private readonly ikS = new THREE.Vector3();
  private readonly ikD = new THREE.Vector3();
  private readonly ikP = new THREE.Vector3();
  private readonly ikE = new THREE.Vector3();
  private readonly ikQ = new THREE.Quaternion();
  private readonly hammer = new THREE.Group();
  private readonly incenseG = new THREE.Group();
  private readonly incenseSmoke: THREE.Mesh[] = [];
  private readonly face = buildFace();
  private readonly old: boolean;

  constructor(readonly v: number) {
    const o = hueFolk(v), skin = figure(o.skin ?? "#d9a878"), coat = figure(o.jacket), pants = figure(o.pants), shoes = figure(o.boots);
    const own = { cast: !o.ghost, receive: !o.ghost };
    this.group.visible = false;
    this.group.add(this.body);
    // legs: the pivot is the hip
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(), b = new Batch();
      b.add(rod([0, 0, 0], [0, -HIP + 0.07, 0], 0.085, 12), pants).add(ball(0.085, 0.95, 0.62, 1.45, 0, -HIP + 0.055, 0.04), shoes);
      b.build(leg, own); leg.position.set(s * 0.1, HIP, 0); this.group.add(leg); this.legs.push(leg);
    }
    // trunk: single watertight LatheGeometry robe/jacket (zero intersecting shoulder seam, zero chest/back ink dots or dashes)
    const b = new Batch();
    const prof = o.dress
      ? [[0.001, 0.44], [0.258, 0.44], [0.232, 0.62], [0.200, 0.84], [0.184, 1.00], [0.182, 1.15], [0.175, 1.24], [0.145, 1.295], [0.068, 1.32]]
      : [[0.001, 0.76], [0.195, 0.76], [0.186, 0.92], [0.184, 1.12], [0.174, 1.23], [0.145, 1.295], [0.068, 1.32]];
    const trunk = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 24).scale(1.06, 1.0, 0.86);
    b.add(trunk, coat).add(cone(0.060, 0.056, 0.12, 1.30, 12), skin);
    if (o.belt ?? o.sash) {
      const r = o.dress ? 0.196 : 0.186;
      b.add(new THREE.TorusGeometry(r, 0.028, 12, 28).rotateX(Math.PI / 2).scale(1.06, 1.5, 0.86).translate(0, 0.885, 0), figure((o.belt ?? o.sash) as string));
    }
    if (o.belt) for (const s of [-1, 1]) b.add(box(s * 0.1 - 0.025, 0.9, 0.13, s * 0.1 + 0.025, 1.26, 0.19), figure(o.belt)); // reflective vest
    b.build(this.body, own);
    // head: hair, conical hat or helmet
    const hb = new Batch();
    hb.add(ball(0.19, 0.98, 1.06, 0.98), skin).add(ball(0.017, 1.0, 0.85, 0.75, 0, -0.022, 0.188), skin);
    if (o.hat !== "cap" && o.hat !== "bald" && o.hat !== "pith") hb.add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.46).scale(1.02, 1.06, 1.04).rotateX(-0.34), figure(o.hair ?? "#241c1a"));
    if (o.hat === "nonla") hb.add(new THREE.ConeGeometry(0.4, 0.25, 28).translate(0, 0.2, 0), figure(STRAW));
    if (o.hat === "cap") hb.add(new THREE.SphereGeometry(0.21, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).translate(0, 0.03, 0), figure(o.cap ?? "#f6c62e")).add(cone(0.235, 0.235, 0.02, 0.025, 22), figure(o.cap ?? "#f6c62e"));
    if (o.hat === "bun") hb.add(ball(0.095, 1, 1, 1, 0, 0.1, -0.2), figure(o.hair ?? "#241c1a"));
    if (o.hat === "granny") hb.add(new THREE.SphereGeometry(0.212, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1.02, 1.08, 1.04).rotateX(-0.42), figure(o.hair as string)).add(ball(0.1, 1.05, 0.9, 1, 0, 0.235, -0.07), figure(o.hair as string)).add(new THREE.TorusGeometry(0.075, 0.016, 6, 16).rotateX(Math.PI / 2).translate(0, 0.172, -0.06), figure("#a8463a"));
    if (o.hat === "longhair") hb.add(ball(0.17, 1.02, 1.75, 0.5, 0, -0.14, -0.13), figure(o.hair ?? "#241c1a"));
    // khăn đóng: one stiff ring; khăn vành (bride): wide rings laid on each other
    if (o.hat === "khandong") hb.add(new THREE.TorusGeometry(0.178, 0.046, 10, 26).scale(1, 1.04, 1.5).rotateX(Math.PI / 2 - 0.2).translate(0, 0.105, -0.008), figure(o.cap ?? "#241c2a"));
    if (o.hat === "khanvan") for (const [R, y] of [[0.2, 0.085], [0.235, 0.125], [0.26, 0.165]] as const) hb.add(new THREE.TorusGeometry(R, 0.036, 8, 28).rotateX(Math.PI / 2 - 0.24).translate(0, y, -0.02), figure(o.cap ?? "#f0b43c"));
    if (o.hat === "pith") hb.add(new THREE.SphereGeometry(0.205, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 1.05, 1.1).translate(0, 0.05, 0), figure(o.jacket)).add(cone(0.31, 0.2, 0.06, 0.02, 24), figure(o.jacket)).add(cone(0.212, 0.21, 0.035, 0.065, 22), figure("#8a5a2c"));
    if (o.moustache) hb.add(ball(0.05, 1.5, 0.4, 0.5, 0, -0.048, 0.19), figure(o.moustache));
    hb.build(this.head, own);
    this.head.add(this.face.group); this.head.position.set(0, HEAD, 0); this.body.add(this.head);
    // arms: 2-segment (upper + articulated forearm) so normal modes stay identical while `pray`/`incense` bend elbows
    // inward and clasp both hands cleanly together at chest center (authentic Buddhist chắp tay posture, no zombie arms).
    const ar = o.dress ? 0.056 : 0.052;
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(), ub = new Batch();
      ub.add(rod([0, 0, 0], [0, -ARM_U, 0], ar, 12), coat)
        .add(ball(ar * 0.96, 0.88, 0.94, 0.88), coat)
        .add(ball(ar * 0.95, 1, 1, 1, 0, -ARM_U, 0), coat);
      ub.build(arm, own);
      const fore = new THREE.Group(), fb = new Batch();
      fb.add(rod([0, 0, 0], [0, -(ARM_F - 0.08), 0], ar * 0.92, 12), coat)
        .add(ball(0.048, 1, 1, 1, 0, -(ARM_F - 0.03), 0), skin);
      fb.build(fore, own);
      fore.position.set(0, -ARM_U, 0);
      arm.add(fore);
      arm.position.set(s * 0.160, SHOULDER - 0.034, 0);
      arm.rotation.order = "ZXY";
      this.body.add(arm);
      this.arms.push(arm);
      this.fores.push(fore);
    }
    // Clasped lotus-bud palms (chắp tay búp sen) shown in `pray` mode so hands visibly press together in front of chest
    const pb = new Batch();
    pb.add(ball(0.042, 0.62, 1.35, 0.78, -0.015, 0.03, 0), skin)
      .add(ball(0.042, 0.62, 1.35, 0.78, 0.015, 0.03, 0), skin);
    pb.build(this.prayPalms, own);
    this.prayPalms.position.set(0, SHOULDER - 0.15, 0.27);
    this.prayPalms.rotation.x = 0.22;
    this.prayPalms.visible = false;
    this.body.add(this.prayPalms);
    // 3 lit incense sticks (cây hương) held in praying hands when mode === "incense"
    const ib = new Batch();
    const stemM = figure("#b82e24"), bodyM = figure("#cfa864");
    for (const [dx, angZ] of [[-0.022, 0.11], [0, 0], [0.022, -0.11]] as const) {
      const sx = dx * 0.35;
      ib.add(rod([sx, 0, 0], [sx + Math.sin(angZ) * 0.12, 0.12, 0], 0.008, 6), stemM)
        .add(rod([sx + Math.sin(angZ) * 0.12, 0.12, 0], [sx + Math.sin(angZ) * 0.44, 0.44, 0], 0.010, 6), bodyM);
    }
    ib.build(this.incenseG, { cast: false, receive: false });
    const emberM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff5a1f").multiplyScalar(2.6), toneMapped: true });
    for (const [dx, angZ] of [[-0.022, 0.11], [0, 0], [0.022, -0.11]] as const) {
      const sx = dx * 0.35;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), emberM);
      tip.position.set(sx + Math.sin(angZ) * 0.445, 0.445, 0);
      tip.layers.set(NOINK);
      this.incenseG.add(tip);
    }
    const smokeMat = new THREE.MeshBasicMaterial({ color: "#f7f3ea", transparent: true, opacity: 0.20, depthWrite: false });
    for (let i = 0; i < 6; i++) {
      const wisp = new THREE.Mesh(new THREE.SphereGeometry(0.022 + (i % 3) * 0.008, 8, 6), smokeMat);
      wisp.layers.set(NOINK);
      this.incenseG.add(wisp);
      this.incenseSmoke.push(wisp);
    }
    this.incenseG.position.set(0, SHOULDER - 0.15, 0.28);
    this.incenseG.rotation.x = 0.24;
    this.incenseG.visible = false;
    this.body.add(this.incenseG);
    if (o.hat === "granny") { const cb = new Batch(); cb.add(rod([0.27, 0, 0.3], [0.27, 1.0, 0.27], 0.02, 8), figure("#7a5236")).add(ball(0.034, 1, 1, 1, 0.27, 1.02, 0.27), figure("#7a5236")); cb.build(this.group, own); }
    this.old = o.hat === "granny";
    const mb = new Batch();
    mb.add(rod([0, 0, -0.18], [0, 0, 0.78], 0.024, 8), figure("#8a5f3a")).add(box(-0.075, -0.16, 0.7, 0.075, 0.16, 0.88), figure("#5c6068"));
    mb.build(this.hammer, own); this.body.add(this.hammer);
    if (o.ghost) {
      const pale = new THREE.MeshBasicMaterial({ color: "#d7ecff", transparent: true, opacity: 0.55, depthWrite: false });
      this.group.traverse((q) => { if (q instanceof THREE.Mesh) { q.material = pale; q.layers.set(NOINK); } });
    }
  }

  private solveArmIK(i: number, tx: number, ty: number, tz: number, poleX: number, poleY: number, poleZ: number) {
    const arm = this.arms[i], fore = this.fores[i];
    this.ikS.copy(arm.position);
    this.ikD.set(tx, ty, tz).sub(this.ikS);
    const dist = THREE.MathUtils.clamp(this.ikD.length(), 0.06, ARM_U + ARM_F - 0.004);
    this.ikD.normalize();
    const a = (ARM_U * ARM_U - ARM_F * ARM_F + dist * dist) / (2 * dist);
    const h = Math.sqrt(Math.max(0, ARM_U * ARM_U - a * a));
    this.ikP.set(poleX, poleY, poleZ);
    this.ikP.addScaledVector(this.ikD, -this.ikP.dot(this.ikD)).normalize();
    this.ikE.copy(this.ikS).addScaledVector(this.ikD, a).addScaledVector(this.ikP, h);
    arm.quaternion.setFromUnitVectors(DOWN, this.ikP.copy(this.ikE).sub(this.ikS).normalize());
    const worldForeDir = this.ikP.copy(this.ikS).addScaledVector(this.ikD, dist).sub(this.ikE).normalize();
    this.ikQ.copy(arm.quaternion).invert();
    worldForeDir.applyQuaternion(this.ikQ);
    fore.quaternion.setFromUnitVectors(DOWN, worldForeDir);
  }

  pose({ t, mode, expr, walking, strike, bell }: FolkPose) {
    const ph = this.v * 1.7, w = 2 * Math.PI * 1.15 * t + ph, breath = Math.sin(1.9 * t + ph), swing = walking ? Math.sin(w) : 0;
    const [L, R] = this.arms;
    this.legs.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * 30 * DEG * swing; });
    this.body.position.set(0, walking ? 0.03 * Math.abs(Math.cos(w)) : 0, 0);
    this.body.rotation.set(0, 0, 0);
    this.body.scale.set(1, 1 + 0.008 * breath, 1);
    this.head.rotation.set(0.04 * breath, 0.16 * Math.sin(0.55 * t + ph), 0.03 * Math.sin(0.8 * t + ph));
    L.rotation.set(-26 * DEG * swing, 0, -9 * DEG); R.rotation.set(26 * DEG * swing, 0, 9 * DEG);
    this.fores[0].rotation.set(0, 0, 0); this.fores[1].rotation.set(0, 0, 0);
    this.hammer.visible = strike !== undefined;
    this.incenseG.visible = mode === "incense";
    this.prayPalms.visible = mode === "pray";
    if (bell !== undefined) {
      // Synchronized temple bell ringing (thỉnh Đại Hồng Chung): both hands grip the wooden striking log (chày kình),
      // pull back with elbows tucked and torso leaning back (bell = 1), hold at rest (0.55), then lean forward to strike (0)
      const lg = THREE.MathUtils.clamp(bell, 0, 1);
      const pitch = (15 * (1 - lg) - 7 * lg) * DEG; // +15 deg forward push at impact -> -7 deg pull back
      this.body.rotation.x = pitch;
      this.body.position.z = -HIP * Math.sin(pitch);
      this.head.rotation.set(0.06 - 0.10 * lg, 0, 0);
      // Hand target in body-local space compensating for hip-pivoted body lean so hands stay locked onto the swinging wooden log
      const handY = 1.00 + 0.18 * lg;
      const handZ = 0.56 - 0.27 * lg;
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        this.solveArmIK(i, s * 0.135, handY, handZ, s * 0.65, -0.85, -0.15);
      }
    } else if (strike !== undefined) {
      const a = (-150 + 92 * strike) * DEG; // both arms go from over the head to the front
      this.body.rotation.x = (strike * 20 - 6) * DEG;
      L.rotation.set(a, 0, 16 * DEG); R.rotation.set(a, 0, -16 * DEG);
      const y = SHOULDER - ARM * Math.cos(a), z = -ARM * Math.sin(a);
      this.hammer.position.set(0, y, z); this.hammer.rotation.set(a + 74 * DEG, 0, 0);
    } else if (mode === "work") {
      const c = 2.6 * t + ph; // stirring, or rolling paint up and down
      L.rotation.set((-62 + 14 * Math.sin(c)) * DEG, 0, 8 * DEG); R.rotation.set((-74 + 20 * Math.cos(c)) * DEG, 0, -6 * DEG);
      this.body.rotation.x = (7 + 2 * Math.sin(c)) * DEG;
    } else if (mode === "holdL" || mode === "holdR") {
      // 22 deg inward reach makes hands meet cleanly palm-to-palm at spacing ~0.71*scale without forearms crossing in an X
      if (mode === "holdL") L.rotation.set(-6 * DEG, 0, -22 * DEG); else R.rotation.set(-6 * DEG, 0, 22 * DEG);
    } else if (mode === "pray" || mode === "incense") {
      // Authentic Vietnamese vái hương / chắp tay vái rhythm (smooth raise to chin/forehead + solemn bow, hip-pivoted so robes never clip)
      const u = ((t + (mode === "incense" ? 0.35 : ph * 0.25)) % 3.2) / 3.2;
      const k = 0.5 - 0.5 * Math.cos(u * Math.PI * 2); // 0 -> 1 -> 0 calm bowing cycle
      const isInc = mode === "incense";
      const handY = isInc ? 1.12 + 0.20 * k : 1.13 + 0.08 * k;
      const handZ = isInc ? 0.30 - 0.015 * k : 0.29 - 0.01 * k;
      for (let i = 0; i < 2; i++) {
        const s = i === 0 ? -1 : 1;
        this.solveArmIK(i, s * 0.022, handY, handZ, s * 0.85, -0.78, 0.06);
      }
      const pitch = (isInc ? 2.5 + 8.5 * k : 2.5 + 5.5 * k) * DEG;
      this.body.rotation.x = pitch;
      this.body.position.z = -HIP * Math.sin(pitch);
      this.head.rotation.x = (isInc ? 6 + 14 * k : 7 + 10 * k) * DEG;
      this.head.rotation.y *= 0.22;
      this.prayPalms.position.set(0, handY, handZ + 0.012);
      this.prayPalms.rotation.x = 0.20 + 0.08 * k;
      if (isInc) {
        this.incenseG.position.set(0, handY, handZ + 0.014);
        this.incenseG.rotation.set(0.14 + 0.12 * k, 0, 0);
        this.incenseSmoke.forEach((w, i) => {
          const su = (t * 0.50 + i / this.incenseSmoke.length) % 1;
          w.position.set(Math.sin(t * 2.0 + i * 1.4) * 0.04 * su, 0.47 + su * 0.55, Math.cos(t * 1.5 + i) * 0.025 * su);
          w.scale.setScalar(0.55 + su * 1.25);
        });
      }
    } else if (mode === "row") {
      const c = Math.sin(2.3 * t + ph);
      L.rotation.set((-66 + 22 * c) * DEG, 0, 8 * DEG); R.rotation.set((-66 + 22 * c) * DEG, 0, -8 * DEG);
      this.body.rotation.x = (8 + 9 * c) * DEG;
    } else if (mode === "cheer") {
      const c = 7.5 * t + ph;
      L.rotation.set(0, 0, (-148 + 10 * Math.sin(c)) * DEG); R.rotation.set(0, 0, (34 + 6 * Math.sin(c * 0.6)) * DEG);
      this.body.position.y += 0.035 * Math.abs(Math.sin(c * 0.5));
    }
    if (this.old && mode === "stand") { R.rotation.set(-32 * DEG, 0, 4 * DEG); this.body.rotation.x = 5 * DEG; } // leaning on the stick
    poseFace(this.face, { t, v: this.v, expr });
  }
}
