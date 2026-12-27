// People in the long robes of old Huế: the old lady of the legend, the lord, the king and the mandarins (outfits with
// `robe` in toon.ts). Unlike folk3d.ts their arms have elbows and are solved from where the HANDS are, so a hand really
// lies on the stick, both hands really close round the incense, and sleeves fall as sleeves do.
// Pure function of body time: no clocks, no state. Metres, feet at the origin, front = +z, +x = right side of the screen.
import * as THREE from "three";
import { NOINK } from "./engine/ink";
import type { Outfit } from "./engine/toon";
import { buildFace, poseFace, type FolkPose } from "./folk3d";
import { Batch, figure, rod } from "./kit";
import type { V3 } from "./spec";

const HIP = 0.8, L1 = 0.27, L2 = 0.25, DOWN = new THREE.Vector3(0, -1, 0);
const ball = (r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 18, 14).scale(sx, sy, sz).translate(x, y, z);
/** seam at the back, so that no line runs down the front of a robe */
const lathe = (prof: ReadonlyArray<readonly [number, number]>) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32, Math.PI).scale(1.06, 1, 0.9);
const soft = (u: number) => u * u * (3 - 2 * u);
/** 0..1..0, smooth, period p */
const wave = (t: number, p: number) => soft(0.5 - 0.5 * Math.cos((2 * Math.PI * t) / p));
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

let puffTex: THREE.CanvasTexture | null = null;
/** soft round puff for incense smoke (balls with a hard rim look like bubbles) */
const smokeMap = () => {
  if (puffTex) return puffTex;
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d") as CanvasRenderingContext2D, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return (puffTex = new THREE.CanvasTexture(c));
};
/** a thread of smoke that rises from the origin of its group */
export class IncenseSmoke {
  readonly group = new THREE.Group();
  private readonly puffs: THREE.Sprite[];
  constructor(private readonly h = 0.8, n = 16, private readonly size = 0.1) {
    this.puffs = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeMap(), color: "#fbf7ee", transparent: true, depthWrite: false })); s.layers.set(NOINK); this.group.add(s); return s; });
  }
  pose(t: number) {
    this.puffs.forEach((s, i) => {
      const u = (t * 0.32 + i / this.puffs.length) % 1, a = u * 7 - t * 1.6;
      s.position.set(Math.sin(a) * 0.075 * u, u * this.h, Math.cos(a * 0.8) * 0.03 * u);
      s.scale.setScalar(this.size * (0.45 + 1.5 * u));
      s.material.opacity = 0.42 * Math.min(1, u * 8) * (1 - u) * (1 - u);
    });
  }
}

/** three joss sticks: the origin is where the hands close; red foot, tan body, glowing tip. NOINK: an ink line would swallow them. */
export const jossSticks = (len = 0.5, r = 0.011) => {
  const g = new THREE.Group(), b = new Batch(), tipM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#ff6a2a").multiplyScalar(2.2) });
  for (const k of [-1, 0, 1]) {
    const p = (y: number): V3 => [k * (0.014 + 0.11 * Math.max(0, y)), y, k === 0 ? 0.012 : 0];
    b.add(rod(p(-0.07), p(0.12), r * 0.85, 8), figure("#c23a2c")).add(rod(p(0.12), p(len), r, 8), figure("#d9b272"));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 1.5, 10, 8), tipM); tip.position.set(...p(len)); tip.layers.set(NOINK); g.add(tip);
  }
  for (const m of b.build(g, { cast: false, receive: false })) m.layers.set(NOINK);
  return g;
};

class Arm {
  readonly upper = new THREE.Group();
  readonly fore = new THREE.Group();
  private readonly d = new THREE.Vector3(); private readonly p = new THREE.Vector3(); private readonly e = new THREE.Vector3(); private readonly S = new THREE.Vector3();
  constructor(parent: THREE.Object3D, private readonly s: V3, coat: THREE.Material, lining: THREE.Material, skin: THREE.Material, wrist: number, own: { cast: boolean; receive: boolean }) {
    const u = new Batch(), f = new Batch();
    u.add(new THREE.CylinderGeometry(0.066, 0.064, L1, 16).translate(0, -L1 / 2, 0), coat).add(ball(0.066), coat);
    f.add(ball(0.0645), coat).add(new THREE.CylinderGeometry(0.063, wrist, L2 - 0.05, 18).translate(0, -(L2 - 0.05) / 2, 0), coat);
    f.add(new THREE.CylinderGeometry(wrist * 0.86, wrist * 0.86, 0.022, 18).translate(0, -(L2 - 0.045), 0), lining);
    f.add(ball(0.05, 0, -L2 + 0.004, 0, 0.92, 1.12, 0.86), skin);
    u.build(this.upper, own); f.build(this.fore, own); parent.add(this.upper, this.fore);
  }
  /** hand at `to`; the elbow falls toward `pole` */
  reach(to: V3, pole: V3) {
    const S = this.S.set(...this.s); this.d.set(...to).sub(S);
    const dist = THREE.MathUtils.clamp(this.d.length(), 0.06, L1 + L2 - 0.003); this.d.normalize();
    const a = (L1 * L1 - L2 * L2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    this.p.set(...pole); this.p.addScaledVector(this.d, -this.p.dot(this.d)).normalize();
    this.e.copy(S).addScaledVector(this.d, a).addScaledVector(this.p, h);
    this.upper.position.copy(S); this.upper.quaternion.setFromUnitVectors(DOWN, this.p.copy(this.e).sub(S).normalize());
    this.fore.position.copy(this.e); this.fore.quaternion.setFromUnitVectors(DOWN, this.p.copy(S).addScaledVector(this.d, dist).sub(this.e).normalize());
  }
}

/** place of the old lady's stick; its top is where her right hand rests */
const STICK: V3 = [0.3, 0.9, 0.4];

export class Costume3DInstance {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly legs: THREE.Group[] = [];
  private readonly arms: readonly [Arm, Arm];
  private readonly face = buildFace();
  private readonly joss = jossSticks();
  private readonly smoke = new IncenseSmoke();
  private readonly old: boolean;
  private readonly squint: THREE.Object3D[] = [];

  constructor(readonly v: number, o: Outfit) {
    const old = o.hat === "granny", own = { cast: true, receive: true }, skin = figure(o.skin ?? "#e0b48a"), coat = figure(o.jacket), pants = figure(o.pants), white = figure("#f7f2e6");
    this.old = old; this.group.visible = false; this.group.add(this.body);
    // the back of the old lady is bent from the waist up; everybody else stands straight
    const A = old ? 0.66 : 0, y0 = 0.74, y1 = 1.3, R = A ? (y1 - y0) / A : 0;
    const bend = (x: number, y: number, z: number): V3 => {
      if (!A || y <= y0) return [x, y, z];
      const a = A * Math.min(1, (y - y0) / (y1 - y0)), more = Math.max(0, y - y1), up = y0 + R * Math.sin(a) + more * Math.cos(a), out = R * (1 - Math.cos(a)) + more * Math.sin(a);
      return [x, up - z * Math.sin(a), out + z * Math.cos(a)];
    };
    const bent = (g: THREE.BufferGeometry) => {
      if (!A) return g;
      const p = g.getAttribute("position"), n = g.getAttribute("normal");
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), a = A * THREE.MathUtils.clamp((y - y0) / (y1 - y0), 0, 1), ny = n.getY(i), nz = n.getZ(i);
        p.setXYZ(i, ...bend(p.getX(i), y, p.getZ(i))); n.setXYZ(i, n.getX(i), ny * Math.cos(a) - nz * Math.sin(a), ny * Math.sin(a) + nz * Math.cos(a));
      }
      return g;
    };
    // wide trousers and shoes; the pivot is the hip
    for (const s of [-1, 1]) {
      const leg = new THREE.Group(), b = new Batch();
      b.add(new THREE.CylinderGeometry(0.085, old ? 0.118 : 0.1, HIP - 0.075, 16).translate(0, -(HIP - 0.075) / 2, 0), pants).add(ball(0.088, 0, -HIP + 0.05, 0.05, 0.95, 0.58, 1.45), figure(o.boots));
      b.build(leg, own); leg.position.set(s * (old ? 0.122 : 0.105), HIP, 0); this.body.add(leg); this.legs.push(leg);
    }
    // robe: one closed surface from the collar to the hem (knee for the old lady, so that the green trousers show; ankle for the men)
    const hem = old ? 0.36 : 0.17, wide = old ? 0.262 : 0.278, b = new Batch();
    b.add(bent(lathe([[0.001, hem], [wide - 0.012, hem], [wide, hem + 0.015], [old ? 0.235 : 0.246, 0.5], [0.208, 0.76], [0.19, 0.94], [0.19, 1.1], [0.18, 1.2], [0.146, 1.275], [0.082, 1.318], [0.001, 1.32]])), coat);
    b.add(bent(lathe([[0.001, 1.3], [0.07, 1.3], [0.066, 1.362], [0.001, 1.362]])), coat).add(bent(lathe([[0.001, 1.31], [0.059, 1.31], [0.057, 1.376], [0.001, 1.376]])), white).add(bent(lathe([[0.001, 1.32], [0.05, 1.32], [0.05, 1.44], [0.001, 1.44]])), skin);
    if (o.hem) b.add(lathe([[wide - 0.03, hem - 0.004], [wide + 0.004, hem - 0.004], [wide + 0.005, hem + 0.02], [wide - 0.0065, hem + 0.1], [wide - 0.03, hem + 0.1]]), figure(o.hem));
    if (o.sash) b.add(lathe([[0.17, 0.85], [0.203, 0.855], [0.2, 0.925], [0.17, 0.93]]), figure(o.sash));
    b.build(this.body, own);
    // the fastening of a five-panel robe: from the collar to the right side, small knots without ink
    const kb = new Batch(), knot = figure(o.buttons ?? "#e8c45a");
    for (const [x, y, z] of [[-0.035, 1.27, 0.125], [-0.095, 1.215, 0.142], [-0.142, 1.13, 0.125]] as const) kb.add(ball(0.013, ...bend(x, y, z)), knot);
    for (const m of kb.build(this.body, { cast: false, receive: false })) m.layers.set(NOINK);
    // head, a little larger than life as on the mascot's scale
    const hb = new Batch(), hair = figure(o.hair ?? "#241c1a");
    hb.add(ball(0.19, 0, 0, 0, 0.98, 1.06, 0.98), skin).add(ball(0.018, 0, -0.022, 0.188, 1, 0.85, 0.75), skin);
    for (const s of [-1, 1]) hb.add(ball(0.036, s * 0.186, -0.012, -0.005, 0.55, 1, 0.8), skin);
    hb.add(new THREE.SphereGeometry(0.2, 22, 12, 0, Math.PI * 2, 0, Math.PI * (old ? 0.5 : 0.46)).scale(1.03, 1.06, 1.05).rotateX(old ? -0.52 : -0.34), hair);
    // the old lady wears her white hair in a bun high at the back, so that it shows from the front; a pin goes through it
    if (old) hb.add(ball(0.092, 0, 0.225, -0.1, 1.08, 0.86, 1), hair).add(rod([-0.15, 0.25, -0.1], [0.15, 0.215, -0.1], 0.0125, 8), figure("#a8463a"));
    else hb.add(new THREE.TorusGeometry(0.178, 0.046, 12, 32).scale(1, 1.04, 1.5).rotateX(Math.PI / 2 - 0.2).translate(0, 0.105, -0.008), figure(o.cap ?? "#241c2a"));
    hb.build(this.head, own);
    if (old) {
      // age: white brows, eyes narrowed by a smile, lines beside the mouth and on the brow (thin, without ink)
      const line = figure("#b9835a"), w = new Batch(), strand = new Batch(), grey = figure("#aeb4bd");
      this.face.brows.forEach((q) => { (q as THREE.Mesh).material = figure("#f3f5f7"); q.layers.set(NOINK); });
      // combed strands from the hairline up to the bun
      for (const a of [-1.05, -0.62, -0.22, 0.22, 0.62, 1.05]) {
        const pts = Array.from({ length: 9 }, (_, i) => { const th = 1.42 - i * 0.135; return new THREE.Vector3(0.207 * Math.sin(th) * Math.sin(a), 0.2125 * Math.cos(th), 0.211 * Math.sin(th) * Math.cos(a)).applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.52); });
        strand.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0034, 6), grey);
      }
      for (const m of strand.build(this.head, { cast: false, receive: false })) m.layers.set(NOINK);
      for (const s of [-1, 1]) {
        const e = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0065, 8, 14, Math.PI), figure("#1d1b22", 0)); e.position.set(s * 0.068, 0.01, 0.178); this.face.group.add(e); this.squint.push(e);
        w.add(new THREE.TorusGeometry(0.052, 0.0042, 6, 14, 1.15).rotateZ(s < 0 ? Math.PI - 0.75 : -0.4).translate(s * 0.052, -0.06, 0.168), line);
      }
      w.add(new THREE.TorusGeometry(0.17, 0.004, 6, 18, 0.62).rotateZ(Math.PI / 2 - 0.31).translate(0, -0.068, 0.163), line);
      for (const m of w.build(this.face.group, { cast: false, receive: false })) m.layers.set(NOINK);
    }
    this.head.add(this.face.group); this.head.scale.setScalar(old ? 1.04 : 1.14); this.head.position.set(...bend(0, 1.565, 0)); this.body.add(this.head);
    const wrist = o.sleeve ?? 0.082, arm = (s: number) => new Arm(this.body, bend(s * 0.158, 1.222, 0), coat, white, skin, wrist, own);
    this.arms = [arm(-1), arm(1)];
    this.joss.add(this.smoke.group); this.smoke.group.position.set(0, 0.5, 0); this.body.add(this.joss);
    if (old) {
      const [x, y, z] = STICK, wood = figure("#7a5236"), sb = new Batch();
      sb.add(rod([x + 0.02, 0, z + 0.05], [x, y - 0.02, z], 0.021, 10), wood).add(new THREE.TorusGeometry(0.052, 0.022, 10, 18, Math.PI * 1.1).rotateY(Math.PI / 2).translate(x, y - 0.02, z + 0.052), wood);
      sb.build(this.group, own);
    }
  }

  pose({ t, mode, expr, walking }: FolkPose) {
    const ph = this.v * 1.7, w = 2 * Math.PI * 1.15 * t + ph, breath = Math.sin(1.9 * t + ph), swing = walking ? Math.sin(w) : 0, [L, R] = this.arms;
    this.legs.forEach((g, i) => { g.rotation.x = (i ? -1 : 1) * 0.22 * swing; });
    this.body.position.y = walking ? 0.02 * Math.abs(Math.cos(w)) : 0;
    this.body.rotation.set(0, 0, 0);
    this.head.rotation.set((this.old ? 0.06 : 0) + 0.03 * breath, 0.1 * Math.sin(0.55 * t + ph), 0.02 * Math.sin(0.8 * t + ph));
    this.joss.visible = mode === "incense";
    const both = (y: number, z: number, x = 0.034) => { L.reach([-x, y, z], [-0.8, -1, 0.05]); R.reach([x, y, z], [0.8, -1, 0.05]); };
    const lift = 0.004 * breath;
    if (this.old) {
      R.reach([STICK[0], STICK[1] + 0.04, STICK[2] - 0.005], [0.9, -0.6, -0.5]);
      if (mode === "tell") { // she tells what will come: the free hand rises from the waist toward the hill
        const k = wave(t + 0.6, 3.2);
        L.reach(mix3([-0.2, 0.96, 0.36], [-0.34, 1.24, 0.42], k), [-0.8, -1, -0.1]); this.head.rotation.x -= 0.08 * k; this.head.rotation.z += 0.04 * k;
      } else L.reach([-0.05, 0.97, -0.19], [-1, -0.2, -0.5]); // hand on the small of the back
    } else if (mode === "incense") {
      // both hands close round the sticks: from the chest up to the forehead, then a bow (vái)
      const k = wave(t, 3.4), y = 1.08 + 0.3 * k + lift, z = 0.31 - 0.015 * k;
      both(y, z, 0.03); this.joss.position.set(0, y, z + 0.012); this.joss.rotation.set(0.16 + 0.12 * k, 0, 0);
      this.body.rotation.x = 0.02 + 0.1 * k; this.head.rotation.x = 0.1 + 0.22 * k; this.head.rotation.y *= 0.2;
      this.smoke.group.rotation.x = -this.joss.rotation.x - this.body.rotation.x; this.smoke.pose(t);
    } else if (mode === "pray") { both(1.1 + lift, 0.29, 0.026); this.body.rotation.x = 0.05; this.head.rotation.x += 0.16; }
    else if (mode === "order") { // one arm out to give the order, the other hand at the waist
      const k = wave(t, 2.6);
      R.reach([0.27, 1.2 + 0.05 * k, 0.44], [0.6, -1, -0.2]); L.reach([-0.06, 0.96, 0.24], [-1, -0.7, 0]);
    } else if (mode === "cheer") { const k = wave(t + ph, 0.9); L.reach([-0.34, 1.52 + 0.06 * k, 0.12], [-1, -0.2, 0]); R.reach([0.34, 1.5 + 0.06 * (1 - k), 0.12], [1, -0.2, 0]); }
    else if (mode === "holdL" || mode === "holdR") { const s = mode === "holdL" ? -1 : 1, H = s < 0 ? L : R, F = s < 0 ? R : L; H.reach([s * 0.4, 0.86, 0.06], [s, -0.6, -0.2]); F.reach([-s * 0.1, 0.96, 0.24], [-s, -0.8, 0]); }
    else if (mode === "work" || mode === "row") { const c = Math.sin(2.4 * t + ph); L.reach([-0.12, 1.0 + 0.07 * c, 0.38], [-0.8, -1, 0]); R.reach([0.12, 1.0 - 0.07 * c, 0.38], [0.8, -1, 0]); this.body.rotation.x = 0.07; }
    else if (walking) { L.reach([-0.25, 0.8, 0.04 - 0.16 * swing], [-0.6, -0.6, -1]); R.reach([0.25, 0.8, 0.04 + 0.16 * swing], [0.6, -0.6, -1]); }
    else both(0.98 + lift, 0.25); // hands folded in front, the manners of the court
    poseFace(this.face, { t, v: this.v, expr });
    if (this.old) {
      this.face.eyes.forEach((e) => { e.visible = false; }); this.face.brows.forEach((e) => { e.position.y = 0.062; });
      if (mode === "tell") { this.face.smile.visible = false; this.face.open.visible = true; this.face.open.scale.set(1.1, 0.35 + 0.65 * Math.abs(Math.sin(8.5 * t)), 1); }
    }
  }
}
