import { CONCRETE, EP02_BRIDGE, SET_ID, STEEL } from "../../episodes/ep02/set";
import { TT } from "../../three/sets/truongTien";
import type { SetDef } from "../../three/sets/types";
import { ramp, type ShotSpec, type V3 } from "../../three/spec";
import type { OutroCameraPresetId } from "./types";

export const OUTRO_SETS: Readonly<Record<string, SetDef>> = { [SET_ID]: EP02_BRIDGE };

/** 3D anchor lookup referenced by `targetId` in each episode's outro.json. */
export const OUTRO_ANCHORS: Readonly<Record<string, V3>> = {
  // Anchor on bezel edges so SVG callout stems never cut across board lettering.
  board_concrete: [CONCRETE.x - 0.34, CONCRETE.y - CONCRETE.h / 2 + 0.08, CONCRETE.z],
  board_steel: [STEEL.x - 0.09, STEEL.y + STEEL.h / 2 + 0.02, STEEL.z],
  walkway_north: [-84, TT.DECK + 0.55, -(TT.WALK0 + TT.WALK1) / 2],
  walkway_south: [-88, TT.DECK + 0.55, (TT.WALK0 + TT.WALK1) / 2],
};

export const buildOutroShot = (preset: OutroCameraPresetId, durationSec: number): ShotSpec => {
  const end = Math.max(1.2, durationSec);
  if (preset === "outro_dual_nameplates") {
    return {
      id: "outro_dual_nameplates",
      a: 0,
      b: end,
      set: SET_ID,
      light: "night",
      blur: 0,
      params: (t) => ({
        boards: true,
        boardGlow: 0.45 + 0.75 * ramp(t, 0.16, 0.5),
        lights: "rainbow",
      }),
      cam: [
        { t: 0, pos: [-158.0, 13.8, 3.8], look: [-121.5, 10.6, 1.4], fov: 50, roll: 0.01 },
        { t: end, pos: [-153.5, 12.6, 1.9], look: [-121.5, 10.4, 1.25], fov: 48.5, roll: 0 },
      ],
    };
  }
  // outro_outer_walkways: pull close to the side of spans 1–2, highlight both cantilevered outer walkways.
  return {
    id: "outro_outer_walkways",
    a: 0,
    b: end,
    set: SET_ID,
    light: "night",
    blur: 0,
    params: (t) => ({
      boards: false,
      lights: "rainbow",
      walkHl: 0.35 + 0.65 * ramp(t, 0.14, 0.52),
      paint: "silver",
    }),
    cam: [
      { t: 0, pos: [-142, 19.2, 30.0], look: [-84, 9.0, 0.4], fov: 45, roll: 0.015 },
      { t: end, pos: [-130, 16.0, 22.5], look: [-80, 8.9, 0.1], fov: 44, roll: 0 },
    ],
  };
};
