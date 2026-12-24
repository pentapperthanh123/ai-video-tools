// People of the 3D world: casters of the 1776 mint, bridge painters, townsfolk in áo dài. Small toon figures built from
// primitives with the two-tone materials of the sets, so they take the same light, shadow and ink line as the houses.
// Posed as a pure function of body time: no clocks, no state. Metres, feet at the origin, front = +z.
import * as THREE from "three";
import { hueFolk } from "./engine/toon";
import { Batch, box, figure, rod } from "./kit";
import type { FolkExpr, FolkMode } from "./spec";

const INK = "#1d1b22", STRAW = "#e3bb62", DEG = Math.PI / 180;
const HIP = 0.8, SHOULDER = 1.27, HEAD = 1.55, ARM = 0.5;

const ball = (r: number, sx = 1, sy = 1, sz = 1, x = 0, y = 0, z = 0) => new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z);
const cone = (r0: number, r1: number, h: number, y: number, seg = 18) => new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, y + h / 2, 0);

type Face = { group: THREE.Group; brows: THREE.Object3D[]; eyes: THREE.Object3D[]; line: THREE.Object3D; smile: THREE.Object3D; open: THREE.Object3D };
const BROW: Record<FolkExpr, number> = { neutral: 0, grin: -6, laugh: -10, nervous: -20, shock: -14, relief: -8, stern: 20 };

const buildFace = (): Face => {
  const ink = figure(INK, 0), mouth = figure("#8f2f26", 0.4), group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); group.add(o); return o; };
  const eyes = [-1, 1].map((s) => add(ball(0.021, 1, 1.35, 0.6), ink, s * 0.07, 0.015, 0.182));
  const brows = [-1, 1].map((s) => add(new THREE.BoxGeometry(0.062, 0.013, 0.014), ink, s * 0.072, 0.075, 0.18));
  const line = add(new THREE.BoxGeometry(0.06, 0.012, 0.014), ink, 0, -0.075, 0.182);
  const smile = add(new THREE.TorusGeometry(0.045, 0.008, 6, 12, Math.PI).rotateZ(Math.PI), ink, 0, -0.055, 0.183);
  const open = add(ball(0.04, 1, 0.8, 0.45), mouth, 0, -0.075, 0.172);
  return { group, brows, eyes, line, smile, open };
};

export type FolkPose = {
  readonly t: number;
  readonly mode: FolkMode;
  readonly expr: FolkExpr;
  readonly walking: boolean;
  /** sledgehammer: 0 = raised, 1 = down (absent = no hammer) */
  readonly strike?: number;
};

export class Folk3DInstance {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly arms: THREE.Group[] = [];
  private readonly hammer = new THREE.Group();
  private readonly face = buildFace();

  constructor(readonly v: number) {
    const o = hueFolk(v), skin = figure(o.skin ?? "#d9a878"), coat = figure(o.jacket), pants = figure(o.pants), shoes = figure(o.boots);
    const own = { cast: true, receive: true };
    this.group.visible = false;
    this.group.add(this.body);
    // legs: the pivot is the hip
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(), b = new Batch();
      b.add(rod([0, 0, 0], [0, -HIP + 0.07, 0], 0.085, 12), pants).add(ball(0.085, 0.95, 0.62, 1.45, 0, -HIP + 0.055, 0.04), shoes);
      b.build(leg, own); leg.position.set(s * 0.1, HIP, 0); this.group.add(leg); this.legs.push(leg);
    }
    // trunk: a short jacket, or the long flap of the áo dài
    const b = new Batch();
    if (o.dress) b.add(cone(0.255, 0.165, 0.78, 0.44), coat);
    b.add(cone(0.2, 0.15, 0.46, 0.76), coat).add(ball(0.168, 1.12, 0.7, 0.92, 0, 1.24, 0), coat).add(cone(0.062, 0.058, 0.12, 1.3, 12), skin);
    if (o.belt ?? o.sash) b.add(cone(0.212, 0.205, 0.07, 0.84), figure((o.belt ?? o.sash) as string));
    if (o.belt) for (const s of [-1, 1]) b.add(box(s * 0.1 - 0.025, 0.9, 0.13, s * 0.1 + 0.025, 1.26, 0.19), figure(o.belt)); // reflective vest
    b.build(this.body, own);
    // head: hair, conical hat or helmet
    const hb = new Batch();
    hb.add(ball(0.19, 0.98, 1.06, 0.98), skin).add(ball(0.03, 1, 1, 1, 0, -0.03, 0.19), skin);
    if (o.hat !== "cap") hb.add(new THREE.SphereGeometry(0.2, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.46).scale(1.02, 1.06, 1.04).rotateX(-0.34), figure(o.hair ?? "#241c1a"));
    if (o.hat === "nonla") hb.add(new THREE.ConeGeometry(0.4, 0.25, 28).translate(0, 0.2, 0), figure(STRAW));
    if (o.hat === "cap") hb.add(new THREE.SphereGeometry(0.21, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).translate(0, 0.03, 0), figure(o.cap ?? "#f6c62e")).add(cone(0.235, 0.235, 0.02, 0.025, 22), figure(o.cap ?? "#f6c62e"));
    hb.build(this.head, own);
    this.head.add(this.face.group); this.head.position.set(0, HEAD, 0); this.body.add(this.head);
    // arms: the pivot is the shoulder
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(), ab = new Batch();
      ab.add(rod([0, 0, 0], [0, -ARM + 0.08, 0], 0.058, 10), coat).add(ball(0.062), coat).add(ball(0.056, 1, 1, 1, 0, -ARM + 0.03, 0), skin);
      ab.build(arm, own); arm.position.set(s * 0.225, SHOULDER, 0); arm.rotation.order = "ZXY"; this.body.add(arm); this.arms.push(arm);
    }
    const mb = new Batch();
    mb.add(rod([0, 0, -0.18], [0, 0, 0.78], 0.024, 8), figure("#8a5f3a")).add(box(-0.075, -0.16, 0.7, 0.075, 0.16, 0.88), figure("#5c6068"));
    mb.build(this.hammer, own); this.body.add(this.hammer);
  }

  pose({ t, mode, expr, walking, strike }: FolkPose) {
    const ph = this.v * 1.7, w = 2 * Math.PI * 1.15 * t + ph, breath = Math.sin(1.9 * t + ph), swing = walking ? Math.sin(w) : 0;
    const [L, R] = this.arms;
    this.legs.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * 30 * DEG * swing; });
    this.body.position.y = walking ? 0.03 * Math.abs(Math.cos(w)) : 0;
    this.body.rotation.set(0, 0, 0);
    this.body.scale.set(1, 1 + 0.008 * breath, 1);
    this.head.rotation.set(0.04 * breath, 0.16 * Math.sin(0.55 * t + ph), 0.03 * Math.sin(0.8 * t + ph));
    L.rotation.set(-26 * DEG * swing, 0, -9 * DEG); R.rotation.set(26 * DEG * swing, 0, 9 * DEG);
    this.hammer.visible = strike !== undefined;
    if (strike !== undefined) {
      const a = (-150 + 92 * strike) * DEG; // both arms go from over the head to the front
      this.body.rotation.x = (strike * 20 - 6) * DEG;
      L.rotation.set(a, 0, 16 * DEG); R.rotation.set(a, 0, -16 * DEG);
      const y = SHOULDER - ARM * Math.cos(a), z = -ARM * Math.sin(a);
      this.hammer.position.set(0, y, z); this.hammer.rotation.set(a + 74 * DEG, 0, 0);
    } else if (mode === "work") {
      const c = 2.6 * t + ph; // stirring, or rolling paint up and down
      L.rotation.set((-62 + 14 * Math.sin(c)) * DEG, 0, 8 * DEG); R.rotation.set((-74 + 20 * Math.cos(c)) * DEG, 0, -6 * DEG);
      this.body.rotation.x = (7 + 2 * Math.sin(c)) * DEG;
    } else if (mode === "cheer") {
      const c = 7.5 * t + ph;
      L.rotation.set(0, 0, (-148 + 10 * Math.sin(c)) * DEG); R.rotation.set(0, 0, (34 + 6 * Math.sin(c * 0.6)) * DEG);
      this.body.position.y += 0.035 * Math.abs(Math.sin(c * 0.5));
    }
    // face
    const f = this.face, wide = expr === "shock" ? 1.5 : 1, blink = expr !== "shock" && ((t + this.v * 0.61) % 3.1) < 0.12;
    f.eyes.forEach((e) => e.scale.set(wide, blink || expr === "laugh" ? 0.16 : wide, 1));
    f.brows.forEach((b, i) => { b.rotation.z = (i ? 1 : -1) * BROW[expr] * DEG; b.position.y = 0.075 + (expr === "shock" ? 0.022 : 0); });
    f.line.visible = expr === "neutral" || expr === "stern" || expr === "nervous";
    f.smile.visible = expr === "grin" || expr === "relief";
    f.open.visible = expr === "laugh" || expr === "shock";
    f.open.scale.set(expr === "shock" ? 0.75 : 1.3, expr === "shock" ? 1.3 : 1, 1);
  }
}
