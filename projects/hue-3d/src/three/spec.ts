// Episode data contract for the 3D toon series. Everything here is PURE (no React, no WebGL): camera poses, shot
// lookup and world→screen projection are functions of the body time t (seconds from the start of the VO), so the
// WebGL layer and the HTML overlay layer agree on every frame and multi-threaded renders stay deterministic.
import * as THREE from "three";

export type V3 = readonly [number, number, number];
export type LightId = "day" | "golden" | "storm" | "night";

/** Camera key at body time t (s). Between keys the pose glides with smootherstep (eases out of and into each key). */
export type CamKey = { readonly t: number; readonly pos: V3; readonly look: V3; readonly fov?: number; readonly roll?: number };

export type MascotPose = "neutral" | "surprised" | "magnifying_glass" | "pointing" | "reading_archive" | "shrug_question";
/** stand: breathes and looks around · work: stirs the furnace, rolls paint · cheer: waves (with walkTo: walks) */
/** holdL / holdR: that arm reaches out to a partner 0.72 m away (hands touch) · pray: palms together · incense: holds 3 lit incense sticks · row: works an oar */
export type FolkMode = "stand" | "work" | "cheer" | "holdL" | "holdR" | "pray" | "incense" | "row" | "order" | "tell";
export type FolkExpr = "neutral" | "grin" | "laugh" | "nervous" | "shock" | "relief" | "stern";
/** facing: toward the camera (default), the walking direction, or a fixed angle in rad (0 = +z) */
type Yaw = number | "camera" | "walk";

/** Characters are 3D models that stand on a point of the world (feet at `pos`). from/to bound their visibility (body
 *  seconds); with walkTo they go from pos to walkTo over [from, to] with the easing of the camera. */
export type ActorSpec =
  | {
      readonly kind: "mascot"; // Mèo Mệ (mascot3d.ts)
      readonly pose: MascotPose | ReadonlyArray<{ readonly t: number; readonly pose: MascotPose }>;
      readonly pos: V3;
      readonly walkTo?: V3;
      /** feet position as a function of t, in place of pos → walkTo (flyWith) */
      readonly path?: (t: number) => V3;
      readonly h?: number; // model height (m), default 2.6
      readonly yaw?: Yaw;
      /** rad added to the yaw: turns Mèo Mệ from the lens toward what is being shown (+ = to the screen right) */
      readonly turn?: number;
      /** what Mèo Mệ rides when the shot has no ground near the lens: a Huế kite (kite.ts), see flyWith */
      readonly ride?: "kite";
      /** extra [height (m), roll (rad), pitch (rad)] of the ride at t (gusts) */
      readonly heave?: (t: number) => V3;
      /** the ride carries a lit lantern (night, storm) */
      readonly lamp?: boolean;
      /** VO words (body seconds): the mouth moves on each word while the pose is "neutral" */
      readonly talk?: ReadonlyArray<{ readonly s: number; readonly e: number; readonly w: string }>;
      readonly from?: number;
      readonly to?: number;
    }
  | {
      readonly kind: "folk"; // people (folk3d.ts)
      readonly v: number; // outfit variant (toon.ts hueFolk; CREW ids from 100 up, CAST ids from 110 up)
      readonly pos: V3;
      readonly walkTo?: V3;
      /** feet position as a function of t, in place of pos -> walkTo (e.g. leaping off a quay or rising spirit) */
      readonly path?: (t: number) => V3;
      readonly yaw?: Yaw; // default: toward the camera, or the walking direction with walkTo
      readonly mode?: FolkMode;
      readonly expr?: FolkExpr;
      readonly from?: number;
      readonly to?: number;
      readonly scale?: number;
      /** walkTo is the way of what carries this person (a boat): the feet stay still */
      readonly carried?: boolean;
      /** body seconds at which a sledgehammer comes down (the character holds one) */
      readonly hammer?: readonly number[];
      /** synchronized bell-striking log pullback 0 (impact) .. 1 (drawn back): monk grips and swings the wooden striker */
      readonly bell?: (t: number) => number;
    };

export type FxKind = "burst" | "stars" | "ring" | "puff" | "splash";
export type FxSpec = { readonly kind: FxKind; readonly at: number; readonly pos: V3; readonly size?: number; readonly dur?: number; readonly color?: string };

export type SetParams = Readonly<Record<string, unknown>>;

export type KickSpec = { readonly at: number; readonly amp?: number; readonly frames?: number };

export type Arc = { readonly d: number; readonly az: number; readonly el: number; readonly fov?: number };

export type ShotSpec = {
  readonly id: string;
  readonly a: number; // body seconds
  readonly b: number;
  readonly set: string; // set id (src/three/sets)
  readonly light: LightId;
  readonly cam: readonly CamKey[];
  /** The camera turns round a point instead of gliding from key to key (then `cam` may be empty): a steady turn that only
   *  eases at its two ends, from `a` to `b` of the shot. az, el, d, fov: as in orbit(). */
  readonly spin?: { readonly at: V3; readonly from: Arc; readonly to: Arc };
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
    const wave = Math.sin(f * 1.15);
    const env = (1 - u) * (1 - u) * (k.amp ?? 1);
    dy += wave * 0.14 * env;
    dr += wave * 0.006 * env;
  }
  if (dy === 0 && dr === 0) return base;
  return { ...base, look: [base.look[0], base.look[1] + dy, base.look[2]], roll: base.roll + dr };
};

/** steady camera at t (no shakes): the pose, the key i it left and the 0..1 share of its way to key i + 1 */
const glide = (K: readonly CamKey[], t: number): { readonly c: CamPose; readonly i: number; readonly k: number } => {
  if (K.length === 0) return { c: { pos: [0, 10, 60], look: [0, 5, 0], fov: DEFAULT_FOV, roll: 0 }, i: 0, k: 0 };
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const A = K[i], B = K[Math.min(i + 1, K.length - 1)], k = camEase((t - A.t) / Math.max(1e-3, B.t - A.t));
  return { c: { pos: lerp3(A.pos, B.pos, k), look: lerp3(A.look, B.look, k), fov: lerp(A.fov ?? DEFAULT_FOV, B.fov ?? DEFAULT_FOV, k), roll: lerp(A.roll ?? 0, B.roll ?? 0, k) }, i, k };
};

/** linear in the middle, a short soft start and stop (e = share of the way spent on each) */
const steady = (x: number, e = 0.16) => { const u = clamp01(x), v = 1 / (1 - e); return u < e ? (v * u * u) / (2 * e) : u > 1 - e ? 1 - (v * (1 - u) * (1 - u)) / (2 * e) : v * (u - e / 2); };
const turnRound = ({ a, b, spin }: ShotSpec, t: number): CamPose => {
  const { at, from: p, to: q } = spin!, k = steady((t - a) / (b - a)), c = orbit(t, at, lerp(p.d, q.d, k), lerp(p.az, q.az, k), lerp(p.el, q.el, k), lerp(p.fov ?? DEFAULT_FOV, q.fov ?? DEFAULT_FOV, k));
  return { pos: c.pos, look: c.look, fov: c.fov ?? DEFAULT_FOV, roll: 0 };
};

export const camAt = (shot: ShotSpec, t: number): CamPose => applyKicks(shot.spin ? turnRound(shot, t) : glide(shot.cam, t).c, shot.kicks, t);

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
  cam.near = 0.5;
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

/** Where an actor is at t: feet position and the 0..1 share of its way (null = off stage). */
export const actorAt = (a: ActorSpec, t: number): { readonly p: V3; readonly k: number } | null => {
  if ((a.from !== undefined && t < a.from) || (a.to !== undefined && t >= a.to)) return null;
  if (a.path) return { p: a.path(t), k: 0 };
  if (!a.walkTo || a.from === undefined || a.to === undefined) return { p: a.pos, k: 0 };
  const k = camEase(clamp01((t - a.from) / (a.to - a.from)));
  return { p: lerp3(a.pos, a.walkTo, k), k };
};

/** World point that shows at (x, y) on the 1080 × 1920 sheet, `d` metres in front of the lens (along the view axis). */
export const unproject = (c: CamPose, x: number, y: number, d: number): V3 => {
  applyCam(projCam, c, 1080 / 1920);
  pv.set((x / 1080) * 2 - 1, 1 - (y / 1920) * 2, 0.5).unproject(projCam).sub(projCam.position);
  const f = projCam.getWorldDirection(new THREE.Vector3());
  pv.multiplyScalar(d / pv.dot(f)).add(projCam.position);
  return [pv.x, pv.y, pv.z];
};

type Flight = Omit<Extract<ActorSpec, { kind: "mascot" }>, "kind" | "pos" | "path" | "walkTo" | "from" | "to"> & {
  /** place of the feet on the 1080 × 1920 sheet, one per camera key (the last one is repeated) */
  readonly at: ReadonlyArray<readonly [number, number]>;
  /** height on the sheet in px, one per camera key (the last one is repeated) */
  readonly px: readonly number[];
};
/** Mèo Mệ on a kite that keeps pace with the camera: it holds its place on the sheet whatever the timing of the shot
 *  becomes, so it never drifts under a card. Shakes and gusts move the lens and the kite, not this path. */
export const flyWith = (cam: readonly CamKey[], f: Flight): ActorSpec[] => {
  const { at, px, ...rest } = f, h = rest.h ?? 2.6, nth = <T,>(l: readonly T[], i: number) => l[Math.min(i, l.length - 1)];
  const path = (t: number): V3 => {
    const { c, i, k } = glide(cam, t), p = nth(at, i), q = nth(at, i + 1), size = lerp(nth(px, i), nth(px, i + 1), k);
    return unproject(c, lerp(p[0], q[0], k), lerp(p[1], q[1], k), (h * 960) / (size * Math.tan((c.fov * Math.PI) / 360)));
  };
  return [{ kind: "mascot", ride: "kite", ...rest, pos: path(cam[0].t), path }];
};

/** the same for a shot whose lens turns round a point (ShotSpec.spin) */
export const flyRound = (shot: Pick<ShotSpec, "a" | "b"> & { readonly spin: NonNullable<ShotSpec["spin"]> }, f: Omit<Flight, "at" | "px"> & { readonly at: readonly [number, number]; readonly px: number }): ActorSpec => {
  const { at, px, ...rest } = f, h = rest.h ?? 2.6, s = shot as ShotSpec;
  const path = (t: number): V3 => { const c = turnRound(s, t); return unproject(c, at[0], at[1], (h * 960) / (px * Math.tan((c.fov * Math.PI) / 360))); };
  return { kind: "mascot", ride: "kite", ...rest, pos: path(shot.a), path };
};

/** camera key from a target: az = degrees around the target from +z (toward +x), el = degrees up, d = distance */
export const orbit = (t: number, target: V3, d: number, az: number, el: number, fov = DEFAULT_FOV, roll = 0): CamKey => {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return { t, pos: [target[0] + d * Math.sin(a) * Math.cos(e), target[1] + d * Math.sin(e), target[2] + d * Math.cos(a) * Math.cos(e)], look: target, fov, roll };
};

/** where the lens focuses at t: shot.focus, else the first character visible at t (chest height), else the look target */
export const focusAt = (shot: ShotSpec, t: number): V3 => {
  if (shot.focus) return typeof shot.focus === "function" ? shot.focus(t) : shot.focus;
  for (const a of shot.cast ?? []) {
    const w = actorAt(a, t);
    if (w) return [w.p[0], w.p[1] + (a.kind === "mascot" ? 0.55 * (a.h ?? 2.6) : 1.2 * (a.scale ?? 1)), w.p[2]];
  }
  return camAt(shot, t).look;
};
