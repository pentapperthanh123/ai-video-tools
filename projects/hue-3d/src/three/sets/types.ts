import type * as THREE from "three";
import type { LightId, SetParams } from "../spec";

/** What the world gives every set builder. */
export type SetCtx = {
  /** a mesh with the shared animated river material */
  readonly water: (g: THREE.BufferGeometry) => THREE.Mesh;
  /** ring of soft hills on the horizon */
  readonly hills: (parent: THREE.Object3D, o: { r: number; y?: number; color?: string; seed?: number; skip?: [number, number] }) => void;
};

export type SetInstance = {
  readonly group: THREE.Group;
  /** pose dynamic parts (highlights, paint, collapse…) from the shot's params at body time t */
  readonly update?: (t: number, p: SetParams, cam: THREE.Camera, light: LightId) => void;
  /** Optional deterministic key of shadow-casting set state. Return `null` whenever any shadow-casting
   *  geometry moves with `t` (forces dynamic shadowMap update every frame). Returning the same string across
   *  consecutive frames of the same shot allows reusing the frozen per-shot shadowMap. */
  readonly shadowKey?: (t: number, p: SetParams, light: LightId, shadowBox: { readonly c: THREE.Vector3; readonly r: number }) => string | null;
  /** fog distances multiplier (large sets push the fog away) */
  readonly fogScale?: number;
};

export type SetDef = {
  readonly id: string;
  readonly preload?: () => Promise<unknown>;
  readonly build: (ctx: SetCtx) => SetInstance;
};
