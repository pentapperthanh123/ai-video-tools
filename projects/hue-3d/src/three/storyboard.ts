// Storyboard rows → ShotSpec[]: one row per sentence group of the script. Pure (no React, no WebGL), so the projection QA
// reads it like any other shots.ts. Used while an episode is a frame; a produced episode writes its shots out by hand.
import { meoWith } from "./actors";
import { type ActorSpec, type CamPose, camAt, type LightId, type MascotPose, orbit, type ShotSpec, unproject, type V3 } from "./spec";

/** [distance (m), azimuth (° from +z toward +x), elevation (°)] around `at` */
export type Aim = readonly [number, number, number];
export type Row = {
  readonly id: string;
  /** script block (vo.json scene id) the shot covers */
  readonly scene: string;
  readonly set: string;
  readonly light?: LightId;
  /** what the lens looks at, and its way round it */
  readonly at: V3;
  readonly from: Aim;
  readonly to: Aim;
  readonly fov?: number;
  /** parts of a blockout set shown in this shot */
  readonly show?: readonly string[];
  readonly params?: ShotSpec["params"];
  /** Mèo Mệ: pose, feet on the 1080 × 1920 sheet, share of the frame height, height of the floor */
  readonly meo?: { readonly pose: MascotPose; readonly x?: number; readonly y?: number; readonly tall?: number; readonly floor?: number };
  readonly cast?: (a: number, b: number) => readonly ActorSpec[];
  readonly blur?: number;
};
type Win = { readonly id: string; readonly start: number; readonly end: number };

/** where the ray through a point of the sheet meets the floor */
const onFloor = (c: CamPose, x: number, y: number, floor: number): { readonly p: V3; readonly d: number } => {
  const u = unproject(c, x, y, 1), dy = u[1] - c.pos[1];
  if (dy > -0.02) throw new Error("storyboard: ống kính quá thấp, chân Mèo Mệ không chạm nền");
  const d = (floor - c.pos[1]) / dy;
  return { d, p: [c.pos[0] + (u[0] - c.pos[0]) * d, floor, c.pos[2] + (u[2] - c.pos[2]) * d] };
};

export const storyboard = (scenes: readonly Win[], spoken: Parameters<typeof meoWith>[0], rows: readonly Row[]): readonly ShotSpec[] => {
  const meo = meoWith(spoken);
  return rows.map((r, i): ShotSpec => {
    const w = scenes.find((s) => s.id === r.scene);
    if (!w) throw new Error(`storyboard: kịch bản không có đoạn ${r.scene}`);
    const a = w.start, b = i === rows.length - 1 ? w.end + 1 : w.end, fov = r.fov ?? 48;
    const base: ShotSpec = {
      id: r.id, a, b, set: r.set, light: r.light ?? "day", blur: r.blur ?? 0, sunAz: 140, sunEl: 28, focus: r.at,
      params: r.params ?? (() => ({ show: r.show ?? [] })),
      cam: [orbit(a, r.at, ...r.from, fov), orbit(b, r.at, ...r.to, fov)],
    };
    const cast: ActorSpec[] = [...(r.cast?.(a, b) ?? [])];
    if (r.meo) {
      const { pose, x = 270, y = 1500, tall = 0.2, floor = 0 } = r.meo, c = camAt(base, (a + b) / 2), f = onFloor(c, x, y, floor);
      cast.unshift(meo(a, b, f.p, pose, { h: 2 * f.d * Math.tan((c.fov * Math.PI) / 360) * tall, turn: x < 540 ? 0.25 : -0.25 }));
    }
    return { ...base, cast };
  });
};
