// Short forms for the cast of a shot (ep05 and later). Feet stand on `pos`; times are body seconds.
import type { ActorSpec, MascotPose, V3 } from "./spec";

type Mascot = Extract<ActorSpec, { kind: "mascot" }>;
type Folk = Extract<ActorSpec, { kind: "folk" }>;
type Poses = MascotPose | ReadonlyArray<readonly [number, MascotPose]>;

/** Mèo Mệ from `from` to `to`; poses as [[second, pose], …]. Bind the spoken words once: const meo = meoWith(SPOKEN). */
export const meoWith = (talk: Mascot["talk"]) => (from: number, to: number, pos: V3, pose: Poses, o: Partial<Mascot> = {}): ActorSpec =>
  ({ kind: "mascot", pos, from, to, talk, pose: typeof pose === "string" ? pose : pose.map(([t, p]) => ({ t, pose: p })), ...o });

/** one person of the cast (outfit v) */
export const nguoi = (v: number, from: number, to: number, pos: V3, o: Partial<Folk> = {}): ActorSpec => ({ kind: "folk", v, pos, from, to, mode: "stand", expr: "neutral", ...o });
