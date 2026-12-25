// What Mèo Mệ stands on in EP01 and EP02 now that nothing carries it through the air:
//   - `boat`: a sampan on the river, for shots that skim the water;
//   - `badge`: a round presenter's window with a floor, for shots that look down on the bridge from high above (the same
//     round window the blueprint shots of EP01 already use), at the place and size the graphics were laid out around;
//   - `standAt`: a fixed spot on real ground (bank, deck, yard) given by its place on the sheet.
// Everything is a pure function of body time t.
import * as THREE from "three";
import { NOINK } from "../../three/engine/ink";
import { untone } from "../../three/engine/shade";
import { sampan } from "../../three/props";
import { ActorSpec, CamKey, camAt, CamPose, flyWith, LightId, ShotSpec, V3 } from "../../three/spec";

export type BadgeAt = { readonly p: V3; /** metres per sheet pixel at the feet */ readonly m: number };
export type BoatAt = { readonly p: V3; readonly yaw: number; readonly s: number; readonly roll: number };
export type PresenterParams = { readonly badge?: BadgeAt; readonly boat?: BoatAt };

type Meo = Extract<ActorSpec, { kind: "mascot" }>;
type Look = Pick<Meo, "pose" | "talk">;
type Staged = { readonly cast: readonly ActorSpec[]; readonly params: (t: number) => PresenterParams };

const steady = (cam: readonly CamKey[], t: number): CamPose => camAt({ cam } as unknown as ShotSpec, t);
/** level frame of the camera: forward, right */
const level = (c: CamPose) => {
  const x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z);
  return { f: [x / n, z / n] as const, r: [-z / n, x / n] as const };
};
/** ground point `d` metres ahead of the lens, at sheet column x */
const ahead = (c: CamPose, x: number, d: number): readonly [number, number] => {
  const { f, r } = level(c), side = (x / 540 - 1) * Math.tan((c.fov * Math.PI) / 360) * 0.5625 * d;
  return [c.pos[0] + f[0] * d + r[0] * side, c.pos[2] + f[1] * d + r[1] * side];
};
/** a spot on level ground `y`, `d` metres ahead of the camera of time t, at sheet column x: it stays there for the whole shot */
export const standAt = (cam: readonly CamKey[], t: number, x: number, d: number, y: number): V3 => {
  const [X, Z] = ahead(steady(cam, t), x, d);
  return [X, y, Z];
};

// ---------------------------------------------------------------- sampan
const LEN = 6, SEAT = 0.3 * LEN, BOARD = 0.4;
/** Mèo Mệ stands at the end of a sampan that keeps pace with the camera; the boat lies to the right of it, slightly turned away */
export const boatWith = (cam: readonly CamKey[], look: Look, o: { readonly x?: number; readonly d: number; readonly h: number; readonly turn?: number; readonly away?: number; readonly sea?: (x: number, z: number, t: number) => number }): Staged => {
  const s = o.h / 2.3, a = o.away ?? 0.5;
  const at = (t: number) => {
    const c = steady(cam, t), { f, r } = level(c), [x, z] = ahead(c, o.x ?? 290, o.d);
    const bow = [-(r[0] * Math.cos(a) + f[0] * Math.sin(a)), -(r[1] * Math.cos(a) + f[1] * Math.sin(a))] as const; // from the hull's middle to Mèo Mệ
    const y = (o.sea ? o.sea(x, z, t) : 0) + s * 0.05 * Math.sin(1.5 * t);
    return { x, y, z, bow };
  };
  const path = (t: number): V3 => { const q = at(t); return [q.x, q.y + s * BOARD, q.z]; };
  return {
    cast: [{ kind: "mascot", ...look, h: o.h, turn: o.turn ?? 0.2, pos: path(cam[0].t), path }],
    params: (t) => { const q = at(t); return { boat: { p: [q.x - q.bow[0] * SEAT * s, q.y, q.z - q.bow[1] * SEAT * s], yaw: Math.atan2(q.bow[0], q.bow[1]), s, roll: 0.03 * Math.sin(1.1 * t + 1) } }; },
  };
};

// ---------------------------------------------------------------- round window
/** radius of the window and drop of the feet below its middle, in sheet px (chapter2.tsx HOLE) */
const R = 198, DROP = 166;
/** cancels the hover of cast.ts, so that the feet rest on the floor of the window */
const rest = (h: number) => (t: number): V3 => [-0.03 * h * Math.sin(2.1 * t), -0.05 * Math.sin(1.45 * t + 1), -0.035 * Math.sin(1.7 * t)];
/** Mèo Mệ in the window: feet at sheet point `at`, `px` high */
export const badgeWith = (cam: readonly CamKey[], look: Look, o: { readonly at?: readonly [number, number]; readonly px: number; readonly h?: number; readonly turn?: number }): Staged => {
  const h = o.h ?? 1.8, cast = flyWith(cam, { ...look, h, at: [o.at ?? [290, 1560]], px: [o.px], turn: o.turn ?? 0.2, heave: rest(h) });
  const { path } = cast[0] as Meo;
  return { cast, params: (t) => ({ badge: { p: (path as (t: number) => V3)(t), m: h / o.px } }) };
};

const TONES: Record<LightId, readonly [string, string]> = {
  day: ["#4fb3c4", "#e7d3a2"], golden: ["#e79a5c", "#f3d9a4"], storm: ["#3f5a70", "#93a1a4"], night: ["#3b4c90", "#7480b8"],
};
/** the two props; add `group` to the set and call `pose` from the set's update */
export class PresenterProps {
  readonly group = new THREE.Group();
  private readonly badge = new THREE.Group();
  private readonly boat: THREE.Object3D;
  private readonly wall = flatMat("#4fb3c4");
  private readonly floor = flatMat("#e7d3a2");
  private readonly v = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  constructor() {
    const seg = 72, add = (g: THREE.BufferGeometry, m: THREE.Material, z: number) => {
      const mesh = new THREE.Mesh(g, m); mesh.position.z = z; mesh.layers.set(NOINK); mesh.castShadow = mesh.receiveShadow = false; this.badge.add(mesh);
    };
    // unit = 1 sheet px, middle of the window at the origin
    add(new THREE.RingGeometry(R + 7, R + 13, seg), flatMat("#1d1420"), 0);
    add(new THREE.RingGeometry(R - 1, R + 7.5, seg), flatMat("#e9e0cc"), 0.5);
    add(new THREE.CircleGeometry(R, seg), this.wall, 0);
    const edge = -R * 0.56, a = Math.asin(0.56), cut = new THREE.Shape();
    cut.moveTo(-R * Math.cos(a), edge); cut.absarc(0, 0, R, Math.PI + a, 2 * Math.PI - a, false); cut.closePath();
    add(new THREE.ShapeGeometry(cut, 40), this.floor, 1);
    const shade = new THREE.CircleGeometry(1, 40); shade.scale(66, 11, 1); shade.translate(0, -DROP - 1, 0);
    const dark = flatMat("#1d1420"); dark.transparent = true; dark.opacity = 0.34;
    add(shade, dark, 2);
    this.boat = sampan({ L: LEN });
    this.group.add(this.badge, this.boat);
  }
  pose(p: PresenterParams, cam: THREE.Camera, light: LightId) {
    const { badge: b, boat } = p;
    this.badge.visible = b !== undefined; this.boat.visible = boat !== undefined;
    if (b) {
      untone(TONES[light][0], this.wall.color); untone(TONES[light][1], this.floor.color);
      // behind the tail: pushed back along the line of sight and enlarged as much, so it keeps its place and size on the sheet
      const back = 1.11;
      this.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
      this.v.set(b.p[0], b.p[1], b.p[2]).addScaledVector(this.up, DROP * b.m).sub(cam.position).multiplyScalar(back).add(cam.position);
      this.badge.position.copy(this.v); this.badge.quaternion.copy(cam.quaternion); this.badge.scale.setScalar(b.m * back);
    }
    if (boat) { this.boat.position.set(boat.p[0], boat.p[1], boat.p[2]); this.boat.rotation.set(0, boat.yaw, boat.roll, "YXZ"); this.boat.scale.setScalar(boat.s); }
  }
}
function flatMat(c: string) { return new THREE.MeshBasicMaterial({ color: untone(c), fog: false }); }

/** a shot with its presenter: cast and set parameters of `s` stay, those of the presenter come on top */
export const staged = (s: ShotSpec, q: Staged): ShotSpec => ({ ...s, cast: [...q.cast, ...(s.cast ?? [])], params: (t) => ({ ...s.params?.(t), ...q.params(t) }) });
