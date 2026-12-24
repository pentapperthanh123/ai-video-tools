// Episode data contract for the 3D toon series. Everything here is PURE (no React, no WebGL): camera poses, shot
// lookup and world→screen projection are functions of the body time t (seconds from the start of the VO), so the
// WebGL layer and the HTML overlay layer agree on every frame and multi-threaded renders stay deterministic.
import * as THREE from "three";

export type V3 = readonly [number, number, number];
export type LightId = "day" | "golden" | "storm" | "night";

/** Camera key at body time t (s). Between keys the pose glides with smootherstep (eases out of and into each key). */
export type CamKey = { readonly t: number; readonly pos: V3; readonly look: V3; readonly fov?: number; readonly roll?: number };

export type MascotPose = "neutral" | "surprised" | "magnifying_glass" | "pointing" | "reading_archive" | "shrug_question";
export type FolkMode = "stand" | "stroll" | "march";
export type FolkExpr = "neutral" | "grin" | "laugh" | "nervous" | "shock" | "relief" | "stern";

/** Characters are flat cards in the world (yaw-only billboards). from/to bound their visibility (body seconds). */
export type ActorSpec =
  | {
      readonly kind: "mascot";
      readonly pose: MascotPose | ReadonlyArray<{ readonly t: number; readonly pose: MascotPose }>;
      readonly pos: V3;
      readonly walkTo?: V3;
      readonly h?: number; // card height (m), default 2.6
      readonly mirror?: boolean;
      readonly hopAt?: readonly number[]; // little reaction hops (body seconds)
      /** VO words (body seconds): the puppet moves its mouth on each word and gestures while it "speaks" */
      readonly talk?: ReadonlyArray<{ readonly s: number; readonly e: number; readonly w: string }>;
      readonly from?: number;
      readonly to?: number;
    }
  | {
      readonly kind: "folk";
      readonly v: number; // outfit variant (toon.ts hueFolk; CREW ids from 100 up)
      readonly pos: V3;
      readonly walkTo?: V3; // stroll from pos to walkTo over [from, to]
      readonly mode?: FolkMode;
      readonly expr?: FolkExpr;
      readonly facing?: -1 | 0 | 1;
      readonly from?: number;
      readonly to?: number;
      readonly scale?: number;
      /** body seconds at which a sledgehammer comes down (the character holds one) */
      readonly hammer?: readonly number[];
    };

export type FxKind = "burst" | "stars" | "ring" | "puff" | "splash";
export type FxSpec = { readonly kind: FxKind; readonly at: number; readonly pos: V3; readonly size?: number; readonly dur?: number; readonly color?: string };

export type SetParams = Readonly<Record<string, unknown>>;

export type KickSpec = { readonly at: number; readonly amp?: number; readonly frames?: number };

export type ShotSpec = {
  readonly id: string;
  readonly a: number; // body seconds
  readonly b: number;
  readonly set: string; // set id (src/three/sets)
  readonly light: LightId;
  readonly cam: readonly CamKey[];
  /** Set-specific state as a pure function of body time (highlights, paint, collapse progress…). */
  readonly params?: (t: number) => SetParams;
  readonly cast?: readonly ActorSpec[];
  readonly fx?: readonly FxSpec[];
  /** Thin-lens blur of the background: radius (px at the reference height) of things at infinity. 0 = sharp. */
  readonly blur?: number | ((t: number) => number);
  /** depth-of-field focus point. Default: the first visible character of the shot (so faces stay sharp),
   *  else the camera's look target. */
  readonly focus?: V3 | ((t: number) => V3);
  /** Impact camera flip-shakes: alternating (-1)^frame damped displacement starting at `at`. */
  readonly kicks?: readonly KickSpec[];
  /** Brief white camera flashes (body seconds). */
  readonly flashAt?: readonly number[];
  /** Soft cross-transition veil (seconds) at shot entry `a`. */
  readonly xfade?: number;
  readonly sunAz?: number; // camera-relative sun azimuth override (deg)
  readonly sunEl?: number;
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smoother = (x: number) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** 0 before t0, 1 after t0 + d, smooth in between */
export const ramp = (t: number, t0: number, d = 0.35) => smoother((t - t0) / d);

export type CamPose = { pos: V3; look: V3; fov: number; roll: number };
export const DEFAULT_FOV = 40;

/** camera easing: sine in-out (peak speed 1.57x the mean, vs 1.88x for smootherstep) so glides read as one
 *  steady move instead of a lurch in the middle of the shot */
export const camEase = (x: number) => { const t = clamp01(x); return 0.5 - 0.5 * Math.cos(Math.PI * t); };

const applyKicks = (base: CamPose, kicks: readonly KickSpec[] | undefined, t: number): CamPose => {
  if (!kicks || kicks.length === 0) return base;
  let dy = 0, dr = 0;
  for (const k of kicks) {
    const frames = k.frames ?? 7;
    const f = (t - k.at) * 30;
    if (f < 0 || f > frames) continue;
    const u = f / frames;
    const sgn = Math.round(f) % 2 === 0 ? 1 : -1;
    const env = (1 - u) * (1 - u) * (k.amp ?? 1);
    dy += sgn * 0.28 * env;
    dr += sgn * 0.014 * env;
  }
  if (dy === 0 && dr === 0) return base;
  return { ...base, look: [base.look[0], base.look[1] + dy, base.look[2]], roll: base.roll + dr };
};

export const camAt = (shot: ShotSpec, t: number): CamPose => {
  const K = shot.cam;
  if (K.length === 0) return { pos: [0, 10, 60], look: [0, 5, 0], fov: DEFAULT_FOV, roll: 0 };
  const pose = (k: CamKey): CamPose => ({ pos: k.pos, look: k.look, fov: k.fov ?? DEFAULT_FOV, roll: k.roll ?? 0 });
  let res: CamPose;
  if (t <= K[0].t || K.length === 1) res = pose(K[0]);
  else {
    res = pose(K[K.length - 1]);
    for (let i = 0; i < K.length - 1; i++) {
      const A = K[i], B = K[i + 1];
      if (t <= B.t) {
        const k = camEase((t - A.t) / Math.max(1e-3, B.t - A.t));
        const pa = pose(A), pb = pose(B);
        res = { pos: lerp3(pa.pos, pb.pos, k), look: lerp3(pa.look, pb.look, k), fov: lerp(pa.fov, pb.fov, k), roll: lerp(pa.roll, pb.roll, k) };
        break;
      }
    }
  }
  return applyKicks(res, shot.kicks, t);
};

export const shotAt = (shots: readonly ShotSpec[], t: number): ShotSpec => {
  for (const s of shots) if (t >= s.a && t < s.b) return s;
  return t < shots[0].a ? shots[0] : shots[shots.length - 1];
};

/** Poses a three.js camera exactly like the WebGL layer does (shared by the overlay projection). */
export const applyCam = (cam: THREE.PerspectiveCamera, p: CamPose, aspect: number) => {
  cam.position.set(p.pos[0], p.pos[1], p.pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(p.look[0], p.look[1], p.look[2]);
  cam.rotateZ(p.roll);
  cam.fov = p.fov;
  cam.aspect = aspect;
  cam.near = 0.2;
  cam.far = 2400;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};

const projCam = new THREE.PerspectiveCamera();
const pv = new THREE.Vector3();
/** World point → screen ratios (0..1, y down). visible = in front of the camera and inside the frame. */
export const project = (shot: ShotSpec, t: number, p: V3, aspect: number): { x: number; y: number; visible: boolean } => {
  applyCam(projCam, camAt(shot, t), aspect);
  pv.set(p[0], p[1], p[2]).project(projCam);
  const x = (pv.x + 1) / 2, y = (1 - pv.y) / 2;
  return { x, y, visible: pv.z < 1 && x > -0.05 && x < 1.05 && y > -0.05 && y < 1.05 };
};

/** Mascot pose at time t (a single pose or a pose schedule). */
export const poseAt = (pose: Extract<ActorSpec, { kind: "mascot" }>["pose"], t: number): MascotPose => {
  if (typeof pose === "string") return pose;
  let cur = pose[0].pose;
  for (const p of pose) if (t >= p.t) cur = p.pose;
  return cur;
};

export const MASCOT_POSES: readonly MascotPose[] = ["neutral", "surprised", "magnifying_glass", "pointing", "reading_archive", "shrug_question"];

/** camera key from a target: az = degrees around the target from +z (toward +x), el = degrees up, d = distance */
export const orbit = (t: number, target: V3, d: number, az: number, el: number, fov = DEFAULT_FOV, roll = 0): CamKey => {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return { t, pos: [target[0] + d * Math.sin(a) * Math.cos(e), target[1] + d * Math.sin(e), target[2] + d * Math.cos(a) * Math.cos(e)], look: target, fov, roll };
};

/** where the lens focuses at t: shot.focus, else the first character visible at t (chest height), else the look target */
export const focusAt = (shot: ShotSpec, t: number): V3 => {
  if (shot.focus) return typeof shot.focus === "function" ? shot.focus(t) : shot.focus;
  for (const a of shot.cast ?? []) {
    if ((a.from !== undefined && t < a.from) || (a.to !== undefined && t >= a.to)) continue;
    if (a.kind === "mascot") {
      const k = a.walkTo && a.from !== undefined && a.to !== undefined ? clamp01((t - a.from) / (a.to - a.from)) : 0;
      const p = a.walkTo ? lerp3(a.pos, a.walkTo, k) : a.pos;
      return [p[0], p[1] + 0.55 * (a.h ?? 2.6), p[2]];
    }
    const k = a.walkTo && a.from !== undefined && a.to !== undefined ? clamp01((t - a.from) / (a.to - a.from)) : 0;
    const p = a.walkTo ? lerp3(a.pos, a.walkTo, k) : a.pos;
    return [p[0], p[1] + 1.2 * (a.scale ?? 1), p[2]];
  }
  return camAt(shot, t).look;
};
