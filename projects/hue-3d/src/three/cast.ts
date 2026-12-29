// Characters and effects of a shot: Mèo Mệ (mascot3d.ts) on foot or hovering (kite removed), people (folk3d.ts), and effect
// cards. Pool / Fx are ported from mromidev/claude-animated-shorts templates/bridge/cast.ts (MIT, commit e3b817b).
import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Pen, fxBurst, fxStars, fxRing, fxPuff, fxSplash, fxContact, hueFolk } from "./engine/toon";
import { NOINK } from "./engine/ink";
import { blobMaterial } from "./engine/cardshade";
import { Costume3DInstance } from "./costume3d";
import { Folk3DInstance } from "./folk3d";
import { Mascot3DInstance } from "./mascot3d";
import { ActorSpec, actorAt, clamp01, FxSpec, poseAt } from "./spec";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}


// ---------------- cast ----------------
const FPS = 30;
const q = (x: number, n: number) => Math.round(x * n) / n;

const FX_CANVAS: Record<FxSpec["kind"], [number, number, (p: Pen, t: number, col?: string) => void]> = {
  burst: [500, 500, (p, t, col) => fxBurst(p, t, col ?? "#fff3b0")],
  stars: [420, 220, (p, t) => fxStars(p, t)],
  ring: [600, 600, (p, t) => fxRing(p, t)],
  puff: [300, 300, (p, t) => fxPuff(p, t)],
  splash: [800, 800, (p, t) => fxSplash(p, t)],
};
const CONTACT = "#9a8f9e";
/** sledgehammer 0 (raised) … 1 (down): lifted over 0.34 s, down in 0.1 s, lands at each time of `hits`, rests, goes up again */
const strike = (t: number, hits: readonly number[]) => {
  const next = hits.find((h) => t < h), last = [...hits].reverse().find((h) => t >= h);
  if (next !== undefined && next - t < 0.1) return 1 - (next - t) / 0.1;
  if (next !== undefined && next - t < 0.44) return last !== undefined && t - last < 0.12 ? 1 : clamp01((next - t - 0.1) / 0.34);
  return last !== undefined ? 1 : 0.6;
};
/** seen from more than this angle above (rad) the brim of the hat starts to hide the face: Mèo Mệ looks up by the rest, at
 *  most LOOK_UP, and on the kite the whole kite leans back for what is still missing */
const FACE_VIEW = 0.17, LOOK_UP = 0.36;
/** the lens looks down steeply between these angles (rad): the kite then follows the top of the picture, not the zenith */
const STEEP = [0.5, 0.9] as const;

/** poses every character and effect of the shot at body time t (pure function of t + specs; models and canvases are pooled) */
export class Cast {
  private pool = new Pool();
  private mascots: Array<{ m: Mascot3DInstance; lit: boolean }> = [];
  private folks = new Map<number, Array<Folk3DInstance | Costume3DInstance>>();
  private fxs: Fx[] = [];
  private v = new THREE.Vector3();
  private readonly axes = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] as const;
  private readonly basis = new THREE.Matrix4();
  private readonly turnQ = new THREE.Quaternion();
  private readonly turnE = new THREE.Euler(0, 0, 0, "YXZ");
  constructor(private root: THREE.Object3D, private mascotGltf: GLTF) {}
  private mascot(i: number) {
    while (this.mascots.length <= i) {
      const m = new Mascot3DInstance(this.mascotGltf);
      this.root.add(m.group);
      this.mascots.push({ m, lit: true });
    }
    return this.mascots[i];
  }
  /** the i-th person of variant v on screen */
  private folk(v: number, i: number) {
    const l = this.folks.get(v) ?? [];
    this.folks.set(v, l);
    while (l.length <= i) { const o = hueFolk(v), f = o.robe ? new Costume3DInstance(v, o) : new Folk3DInstance(v); this.root.add(f.group); l.push(f); }
    return l[i];
  }
  /** turns a rider at p to the lens: `view` = angle of the lens above it, then pitch, yaw and roll of its own */
  private faceLens(g: THREE.Object3D, p: THREE.Vector3, cam: THREE.Camera, view: number, pitch: number, turn: number, roll: number) {
    const [X, Y, Z] = this.axes, k = clamp01((view - STEEP[0]) / (STEEP[1] - STEEP[0]));
    Z.copy(cam.position).sub(p).normalize();
    Y.set(0, 1, 0).multiplyScalar(1 - k).addScaledVector(this.v.set(0, 1, 0).applyQuaternion(cam.quaternion), k);
    X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X);
    g.quaternion.setFromRotationMatrix(this.basis.makeBasis(X, Y, Z)).multiply(this.turnQ.setFromEuler(this.turnE.set(Math.min(view, FACE_VIEW + LOOK_UP) + pitch, turn, roll)));
  }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(t: number, actors: readonly ActorSpec[], fx: readonly FxSpec[], cam: THREE.Camera): { readonly hasShadowCaster: boolean; readonly spawned: boolean } {
    const prevMascots = this.mascots.length, prevFxs = this.fxs.length;
    let prevFolks = 0;
    for (const l of this.folks.values()) prevFolks += l.length;
    let im = 0, ifx = 0;
    const C = cam.position, used = new Map<number, number>();
    const blob = (x: number, y: number, z: number, w: number) => {
      const e = this.fx(ifx++);
      e.r = this.pool.req("blob|contact", 128, 128, 1, (p) => fxContact(p, CONTACT));
      e.mesh.position.set(x, y + 0.03, z); e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(w, w * 0.6, 1); e.mesh.visible = true;
    };
    for (const l of this.folks.values()) for (const f of l) f.group.visible = false;
    for (const { m } of this.mascots) { m.group.visible = false; }
    for (const a of actors) {
      const at = actorAt(a, t);
      if (!at) continue;
      const [x, y, z] = at.p, onWay = Boolean(a.walkTo) && at.k > 0.01 && at.k < 0.99;
      const ahead = a.walkTo ? Math.atan2(a.walkTo[0] - a.pos[0], a.walkTo[2] - a.pos[2]) : 0;
      const face = typeof a.yaw === "number" ? a.yaw : a.walkTo && (a.yaw === "walk" || (a.kind === "folk" && a.yaw === undefined)) ? ahead : Math.atan2(C.x - x, C.z - z);
      if (a.kind === "folk") {
        const i = used.get(a.v) ?? 0, f = this.folk(a.v, i), s = a.scale ?? 1;
        used.set(a.v, i + 1);
        f.group.position.set(x, y, z); f.group.rotation.set(0, face, 0); f.group.scale.setScalar(s);
        f.pose({ t, mode: a.mode ?? "stand", expr: a.expr ?? "neutral", walking: onWay && !a.carried, ...(a.hammer ? { strike: strike(t, a.hammer) } : {}), ...(a.bell ? { bell: a.bell(t) } : {}) });
        f.group.visible = true;
        if (!a.path && y > 0.25) blob(x, y, z, 0.9 * s);
        continue;
      }
      const c = this.mascot(im++), h = a.h ?? 2.6, G = c.m.group, riding = a.ride === "kite";
      const [dy, droll, dpitch] = riding && a.heave ? a.heave(t) : [0, 0, 0];
      G.position.set(x, y + dy + (riding ? 0.03 * h * Math.sin(2.1 * t) : 0), z);
      const yaw = face + (a.turn ?? 0), view = Math.atan2(C.y - (y + 0.7 * h), Math.hypot(C.x - x, C.z - z));
      const lookUp = clamp01((view - FACE_VIEW) / LOOK_UP) * LOOK_UP * (riding ? 1 : Math.max(0, Math.cos(yaw - Math.atan2(C.x - x, C.z - z))));
      if (riding) this.faceLens(G, G.position, cam, view, dpitch + 0.035 * Math.sin(1.7 * t), a.turn ?? 0, droll + 0.05 * Math.sin(1.45 * t + 1));
      else G.rotation.set(0, yaw, 0);
      G.scale.setScalar(h);
      c.m.pose({ t, pose: poseAt(a.pose, t), walking: onWay && !riding, talk: a.talk, lookUp });
      G.visible = true;
      // up in the air the shadow map of the scene is far too coarse for one small figure: there it keeps its form shadow only
      if (c.lit === riding) { c.lit = !riding; G.traverse((q) => { q.receiveShadow = c.lit && !q.name.endsWith("_Outline"); }); }
      if (!riding) blob(x, y, z, 0.58 * h);
    }
    for (const f of fx) {
      const dur = f.dur ?? 0.6;
      if (t < f.at || t >= f.at + dur) continue;
      const tau = q((t - f.at) / dur, FPS), [cw, ch, draw] = FX_CANVAS[f.kind], size = f.size ?? 3;
      const e = this.fx(ifx++);
      e.r = this.pool.req(`fx|${f.kind}|${f.color ?? ""}|${tau}`, cw, ch, 1, (p) => draw(p, tau, f.color));
      e.mesh.position.set(f.pos[0], f.pos[1], f.pos[2]);
      if (f.kind === "ring") e.mesh.rotation.set(-Math.PI / 2, 0, 0);
      else { e.mesh.rotation.set(0, 0, 0); e.mesh.lookAt(this.v.copy(C)); }
      e.mesh.scale.set(size, (size * ch) / cw, 1);
      e.use(f.kind === "puff");
      e.mesh.visible = true;
    }
    for (let i = ifx; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ifx; i++) this.fxs[i].bind();
    let curFolks = 0;
    for (const l of this.folks.values()) curFolks += l.length;
    return {
      hasShadowCaster: im > 0 || used.size > 0,
      spawned: this.mascots.length !== prevMascots || this.fxs.length !== prevFxs || curFolks !== prevFolks,
    };
  }
}
