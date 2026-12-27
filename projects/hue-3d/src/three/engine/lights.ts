// Ported from mromidev/claude-animated-shorts templates/bridge/lights.ts (MIT, commit e3b817b) — see .agents/skills/cartoon-3d-short/LICENSE.
// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
import type { WaterLook } from "./water";

type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export type LightKey = "day" | "golden" | "storm" | "night";
export const LIGHTS: Record<LightKey, LightPreset> = {
  day: {
    az: 75, el: 48,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.90, 0.96],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 6, el: 7,
    lit: [1.5, 0.72, 0.28], shade: [0.24, 0.21, 0.32], lift: [0.06, 0.06, 0.12], lambert: 0.35, sideK: 0.82, term: 0.08,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.75, 0.74, 0.9], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#efb489", fogNear: 50, fogFar: 380, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 5.5, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.5,
    bias: -0.0002, normalBias: 0.03,
  },
  // Huế additions (not in the template): a grey typhoon day and a blue night with lit bridge lamps.
  storm: {
    az: 60, el: 35,
    lit: [0.95, 0.98, 1.05], shade: [0.42, 0.44, 0.52], lift: [0.06, 0.07, 0.1], lambert: 0.45, sideK: 0.9, term: 0.35,
    charTint: [0.9, 0.92, 0.98], charShade: 0.9, charGrad: 0.05, bodyGrad: 0.15, sideTint: [0.9, 0.92, 0.98],
    blob: [0.7, 0.7, 0.74], actorShadow: false,
    top: "#4d5566", hor: "#8f98a6", skyCurve: [0.0, 0.5, 0.6], fog: "#8f98a6", fogNear: 20, fogFar: 260, sunDisc: "#000000",
    sunCol: "#dfe6f0", sunI: 1.6, sky: "#a9b3c2", ground: "#5d5a58", hemiI: 0.7,
    bias: -0.00025, normalBias: 0.015,
  },
  night: {
    az: 40, el: 40,
    lit: [0.55, 0.62, 0.9], shade: [0.22, 0.24, 0.42], lift: [0.05, 0.06, 0.14], lambert: 0.4, sideK: 0.86, term: 0.25,
    charTint: [0.78, 0.82, 1.0], charShade: 0.88, charGrad: 0.06, bodyGrad: 0.18, sideTint: [0.8, 0.82, 1.0],
    blob: [0.6, 0.6, 0.72], actorShadow: false,
    top: "#0e1530", hor: "#33406b", skyCurve: [0.0, 0.5, 0.6], fog: "#2b3560", fogNear: 40, fogFar: 420, sunDisc: "#000000",
    sunCol: "#b9c8ff", sunI: 1.2, sky: "#5a6a9a", ground: "#2a2a3a", hemiI: 0.5,
    bias: -0.00025, normalBias: 0.015,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: WaterLook;                                          // engine/water.ts
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
  figure: { lit: C3; shade: C3; lift: C3 };                    // shade.ts FIGURE: the two tones of the characters
};
export const LOOK: Record<LightKey, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#2f8c7f", mid: "#4f9fa2", crest: "#86c9b8", trough: "#22756f", glint: "#ffffff", swell: 0.3, sparkle: 0.5, shade: [0.72, 0.78, 0.86], refl: [0.1, 0.72], tint: [0.88, 0.97, 0.98], lamps: 0, wave: 0.03, rough: 0.012 },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    figure: { lit: [1.58, 1.5, 1.33], shade: [0.36, 0.35, 0.42], lift: [0.05, 0.06, 0.1] },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // sunset, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#ffc47c", "#f7ae78", "#e8967c", "#c4848e", "#8a6f8a"], e: [0, 4, 10, 20, 40] },
    water: { near: "#3d5670", mid: "#7f7487", crest: "#c98f7c", trough: "#2c4260", glint: "#ffe2b0", swell: 0.35, sparkle: 0.6, shade: [0.7, 0.72, 0.86], refl: [0.22, 0.88], tint: [1.0, 0.96, 0.95], lamps: 0, wave: 0.034, rough: 0.018 },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    figure: { lit: [1.46, 0.96, 0.56], shade: [0.52, 0.37, 0.37], lift: [0.05, 0.04, 0.07] }, // the sun stands behind them: a warm fill, or a white cat turns blue
    bounce: [0.04, 0.02, 0.0],
    sat: 1.1,
  },
  storm: {
    sky: { c: ["#9aa3b0", "#8b95a4", "#78839a", "#677289", "#566078"], e: [0, 3, 8, 16, 40] },
    water: { near: "#4b625f", mid: "#5a6e74", crest: "#8fa3a6", trough: "#34474b", glint: "#d6dde2", swell: 0.6, sparkle: 0, shade: [0.8, 0.82, 0.86], refl: [0.06, 0.5], tint: [0.9, 0.95, 0.96], lamps: 0, wave: 0.07, rough: 0.035 },
    cloud: { lit: "#c9ced8", mid: "#a8afbd", shade: "#7f8798" },
    figure: { lit: [0.98, 1.0, 1.06], shade: [0.5, 0.52, 0.6], lift: [0.06, 0.07, 0.1] },
    bounce: [0, 0, 0],
    sat: 0.8,
  },
  night: {
    sky: { c: ["#3a4775", "#2e3a66", "#222d55", "#18224a", "#0d1433"], e: [0, 3, 8, 16, 40] },
    water: { near: "#101c3c", mid: "#17264d", crest: "#2a3d70", trough: "#0a122b", glint: "#b9c8ff", swell: 0.45, sparkle: 0, shade: [0.85, 0.86, 0.92], refl: [0.5, 0.95], tint: [0.95, 0.97, 1.0], lamps: 2.2, wave: 0.035, rough: 0.026 },
    cloud: { lit: "#56628f", mid: "#414c78", shade: "#2b3460" },
    figure: { lit: [0.74, 0.76, 0.98], shade: [0.42, 0.42, 0.58], lift: [0.06, 0.07, 0.13] },
    bounce: [0, 0, 0],
    sat: 1.0,
  },
};
