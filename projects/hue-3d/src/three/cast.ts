// Characters and effects as lit flat cards in the 3D world.
// Pool / Actor / Fx are ported from mromidev/claude-animated-shorts templates/bridge/cast.ts (MIT, commit e3b817b);
// the Huế part (Mèo Mệ cards from the series PNGs, áo dài townsfolk, stage()) is ours.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Pen, bodyFront, hueFolk, fxBurst, fxStars, fxRing, fxPuff, fxSplash, fxContact, Expr } from "./engine/toon";
import { NOINK } from "./engine/ink";
import { cardShade, blobMaterial, CARD_K } from "./engine/cardshade";
import { ActorSpec, camEase, FxSpec, MASCOT_POSES, MascotPose, poseAt, clamp01, lerp3, V3 } from "./spec";
import { Puppet } from "./puppet";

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
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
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


// ---------------- Huế cast (ours) ----------------
const FPS = 30;
const q = (x: number, n: number) => Math.round(x * n) / n;

let mascotP: Promise<Record<MascotPose, THREE.Texture>> | null = null;
/** the six locked Mèo Mệ poses (series PNGs, transparent) copied to projects/hue-3d/assets/public/mascot/ */
export const loadMascots = () => {
  if (!mascotP) {
    const L = new THREE.TextureLoader();
    mascotP = Promise.all(MASCOT_POSES.map((p) => L.loadAsync(staticFile(`mascot/${p}.png`)).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [p, t] as const;
    }, () => {
      // TextureLoader rejects with a DOM Event (shown by the Studio as "[object Event]"): turn it into a real Error
      throw new Error(`hue-3d: cannot load mascot/${p}.png from the public dir. The Studio is serving another project's ` +
        `public folder: start it with \`npm run studio -- hue-3d\` (or STUDIO_PROJECT=hue-3d) from video/.`);
    }))).then((l) => Object.fromEntries(l) as Record<MascotPose, THREE.Texture>);
  }
  return mascotP;
};

// PNG 480 x 640 with the feet ~4 % above the bottom edge
const MASCOT_GEO = (() => { const g = new THREE.PlaneGeometry(0.75, 1); g.translate(0, 0.5 - 0.04, 0); return g; })();
class MascotCard {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; puppet = new Puppet();
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mesh = new THREE.Mesh(MASCOT_GEO, this.mat);
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.receiveShadow = true; this.mesh.visible = false; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    this.mesh.rotation.order = "YXZ";
    parent.add(this.mesh);
  }
}

const FX_CANVAS: Record<FxSpec["kind"], [number, number, (p: Pen, t: number, col?: string) => void]> = {
  burst: [500, 500, (p, t, col) => fxBurst(p, t, col ?? "#fff3b0")],
  stars: [420, 220, (p, t) => fxStars(p, t)],
  ring: [600, 600, (p, t) => fxRing(p, t)],
  puff: [300, 300, (p, t) => fxPuff(p, t)],
  splash: [800, 800, (p, t) => fxSplash(p, t)],
};
const FOLK_EXPR: Record<string, Expr> = { neutral: "neutral", grin: "grin", laugh: "laugh", nervous: "nervous", shock: "shock", relief: "relief", stern: "stern" };
const CONTACT = "#9a8f9e";
/** sledgehammer: raised over 0.34 s, down in 0.1 s, lands at each time of `hits`, rests, goes up again */
const strike = (t: number, hits: readonly number[]) => {
  const next = hits.find((h) => t < h), last = [...hits].reverse().find((h) => t >= h);
  if (next !== undefined && next - t < 0.1) return 1 - (next - t) / 0.1;
  if (next !== undefined && next - t < 0.44) return last !== undefined && t - last < 0.12 ? 1 : Math.max(0, (next - t - 0.1) / 0.34 - 0.6);
  return last !== undefined ? 1 : 0.4;
};

/** poses every card of the shot at body time t (pure function of t + specs; canvases are cached by drawing key) */
export class Cast {
  private pool = new Pool();
  private actors: Actor[] = [];
  private mascots: MascotCard[] = [];
  private fxs: Fx[] = [];
  private v = new THREE.Vector3();
  constructor(private root: THREE.Object3D, private tex: Record<MascotPose, THREE.Texture>) {}
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private mascot(i: number) { while (this.mascots.length <= i) this.mascots.push(new MascotCard(this.root)); return this.mascots[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(t: number, actors: readonly ActorSpec[], fx: readonly FxSpec[], cam: THREE.Camera) {
    let ia = 0, im = 0, ifx = 0;
    const yawTo = (x: number, z: number) => Math.atan2(cam.position.x - x, cam.position.z - z);
    const blob = (x: number, y: number, z: number, w: number) => {
      const e = this.fx(ifx++);
      e.r = this.pool.req("blob|contact", 128, 128, 1, (p) => fxContact(p, CONTACT));
      e.mesh.position.set(x, y + 0.03, z); e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(w, w * 0.6, 1); e.mesh.visible = true;
    };
    for (const a of actors) {
      if ((a.from !== undefined && t < a.from) || (a.to !== undefined && t >= a.to)) continue;
      if (a.kind === "mascot") {
        const m = this.mascot(im++), h = a.h ?? 2.6;
        const wk = a.walkTo && a.from !== undefined && a.to !== undefined ? camEase(clamp01((t - a.from) / (a.to - a.from))) : 0;
        const wp: V3 = a.walkTo ? lerp3(a.pos, a.walkTo, wk) : a.pos;
        const walking = Boolean(a.walkTo && wk > 0.01 && wk < 0.99);
        const walkLean = walking ? Math.sin(t * 7) * 0.035 : 0;
        const pose = poseAt(a.pose, t);
        const body = m.puppet.draw(pose, this.tex[pose].image as CanvasImageSource, t, a.talk);
        m.mat.map = m.puppet.tex;
        const yaw = yawTo(wp[0], wp[2]), sw = (body.sway + (walking ? Math.sin(t * 7) * 0.015 : 0)) * h;
        m.mesh.position.set(wp[0] + Math.cos(yaw) * sw, wp[1], wp[2] - Math.sin(yaw) * sw);
        m.mesh.rotation.set(0, yaw, body.lean + walkLean);
        m.mesh.scale.set((h * (a.mirror ? -1 : 1)) / (1 + (body.squash - 1) / 2), h * body.squash, 1);
        m.mesh.visible = true;
        blob(wp[0], wp[1], wp[2], 0.55 * h);
      } else {
        const k = a.walkTo && a.from !== undefined && a.to !== undefined ? camEase(clamp01((t - a.from) / (a.to - a.from))) : 0;
        const p: V3 = a.walkTo ? lerp3(a.pos, a.walkTo, k) : a.pos;
        const mode = a.mode ?? (a.walkTo ? "stroll" : "stand");
        const phase = mode === "stand" ? 0 : q((t * 0.75 + a.v * 0.37) % 1, 40);
        const expr = FOLK_EXPR[a.expr ?? "neutral"] ?? "neutral";
        const facing = a.facing ?? 0, o = hueFolk(a.v), s = a.scale ?? 1;
        const act = this.actor(ia++), k3 = a.hammer ? q(strike(t, a.hammer), 12) : -1;
        act.r = this.pool.req(`folk|${a.v}|${mode}|${phase}|${expr}|${facing}${k3 < 0 ? "" : `|h${k3}`}`, 360, 600, 0.6, (pen) => bodyFront(pen, o, { mode, phase, expr, facing, seed: a.v + 3, ...(k3 < 0 ? {} : { prop: ["hammer", k3], tilt: 7 * k3 }) }));
        act.mesh.position.set(p[0], p[1], p[2]);
        act.mesh.rotation.set(0, yawTo(p[0], p[2]), 0);
        act.mesh.scale.set(s, s, s);
        act.mesh.visible = true;
        blob(p[0], p[1], p[2], 0.9 * s);
      }
    }
    for (const f of fx) {
      const dur = f.dur ?? 0.6;
      if (t < f.at || t >= f.at + dur) continue;
      const tau = q((t - f.at) / dur, FPS), [cw, ch, draw] = FX_CANVAS[f.kind], size = f.size ?? 3;
      const e = this.fx(ifx++);
      e.r = this.pool.req(`fx|${f.kind}|${f.color ?? ""}|${tau}`, cw, ch, 1, (p) => draw(p, tau, f.color));
      e.mesh.position.set(f.pos[0], f.pos[1], f.pos[2]);
      if (f.kind === "ring") e.mesh.rotation.set(-Math.PI / 2, 0, 0);
      else { e.mesh.rotation.set(0, 0, 0); e.mesh.lookAt(this.v.copy(cam.position)); }
      e.mesh.scale.set(size, (size * ch) / cw, 1);
      e.use(f.kind === "puff");
      e.mesh.visible = true;
    }
    for (let i = ia; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = im; i < this.mascots.length; i++) this.mascots[i].mesh.visible = false;
    for (let i = ifx; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ia; i++) this.actors[i].bind();
    for (let i = 0; i < ifx; i++) this.fxs[i].bind();
  }
}


