// EP13 (Hồ Thủy Tiên): 18 phân cảnh điện ảnh đa dạng (~4.5s/cảnh), bám sát góc chụp ảnh thực tế
// (commons_01.jpg flycam 3 cầu chữ Y, bvh_05.jpg cận đầu rồng râu cằm nhọn + vòm xanh cửa tròn,
//  commons_02.jpg cổng chào HỒ THỦY T_ÊN, bvh2_01.jpg đường đá granite & đèn chóp đĩa tròn).
import { meoWith, nguoi } from "../../three/actors";
import { clamp01, type LightId, orbit, type SetParams, type ShotSpec, smoother, type V3 } from "../../three/spec";
import type { HoThuyTienParams } from "../../three/sets/hoThuyTien";
import { BEATS as B } from "./beats";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const HT = (p: HoThuyTienParams): SetParams => p;
const S = (id: string) => TIMING.scenes.find((x) => x.id === id)!;
const meo = meoWith(SPOKEN);

type CutDef = {
  readonly id: string;
  readonly a: number;
  readonly b: number;
  readonly light: LightId;
  readonly at: V3;
  readonly from: readonly [number, number, number];
  readonly to: readonly [number, number, number];
  readonly fov?: number;
  readonly params: ShotSpec["params"];
  readonly cast?: (a: number, b: number) => ShotSpec["cast"];
  readonly kicks?: ShotSpec["kicks"];
  readonly fx?: ShotSpec["fx"];
};

const cut = (c: CutDef): ShotSpec => {
  const fov = c.fov ?? 49;
  return {
    id: c.id,
    a: c.a,
    b: c.b,
    set: "hoThuyTien",
    light: c.light,
    blur: 0,
    sunAz: 142,
    sunEl: 28,
    focus: c.at,
    params: c.params,
    cam: [orbit(c.a, c.at, ...c.from, fov), orbit(c.b, c.at, ...c.to, fov)],
    cast: c.cast ? c.cast(c.a, c.b) : [],
    kicks: c.kicks,
    fx: c.fx,
  };
};

// Exact scene window boundaries from real VO timing (81.97s)
const W1 = S("ep13-c1-s1");   // 0.00 -> 6.70
const W2 = S("ep13-c2-s2");   // 6.70 -> 14.46
const W3 = S("ep13-c2-s3");   // 14.46 -> 19.11
const W4 = S("ep13-c2-s4");   // 19.11 -> 26.16
const W5 = S("ep13-c3-s5");   // 26.16 -> 33.28
const W6 = S("ep13-c3-s6");   // 33.28 -> 39.91
const W7 = S("ep13-c4-s7");   // 39.91 -> 46.51
const W8 = S("ep13-c4-s8");   // 46.51 -> 52.78
const W9 = S("ep13-c5-s9");   // 52.78 -> 63.04
const W10 = S("ep13-c6-s10"); // 63.04 -> 69.46
const W11 = S("ep13-c6-s11"); // 69.46 -> 73.65
const W12 = S("ep13-c6-s12"); // 73.65 -> 81.97

export const SHOTS: readonly ShotSpec[] = [
  // 01 (0.0 -> 3.3s): HERO CLOSE-UP matching bvh_04.jpg — roaring sculpted 20m silver-stone dragon head cleanly BELOW top UI pill!
  cut({
    id: "s1a", a: W1.start, b: 3.3, light: "storm",
    at: [0.6, 15.6, 1.5], from: [18.5, -26, 6], to: [22.0, -12, 8], fov: 49,
    params: (t) => HT({ era: "abandoned", mist: 0.72, birds: clamp01((t - 0.1) / 3.2) }),
  }),
  // 02 (3.3 -> 6.7s): EPIC AERIAL DRONE VIEW matching commons_01.jpg — circular lake, 3 radial Y-bridges, blue-white dome & small gazebo!
  cut({
    id: "s1b", a: 3.3, b: W1.end, light: "storm",
    at: [0.0, 6.2, 0.0], from: [46.0, -16, 42], to: [56.0, 12, 46], fov: 50,
    params: () => HT({ era: "abandoned", mist: 0.55 }),
    kicks: [{ at: B.c1_bo_hoang, amp: 0.75, frames: 7 }],
  }),

  // 03 (6.7 -> 10.7s): SUNLIT 2004 LAKESIDE REVEAL — bright đồi Thiên An + Mèo Mệ pointing toward dragon (clean sky headroom above dragon for UI!)
  cut({
    id: "s2a", a: W2.start, b: 10.7, light: "day",
    at: [0.0, 6.4, 18.5], from: [33.5, -7, 10], to: [31.5, 6, 11], fov: 53,
    params: () => HT({ era: "2004", mist: 0 }),
    cast: (a, b) => [
      { kind: "mascot", from: a, to: b, pos: [-2.4, 1.56, 33.2], pose: "pointing", talk: SPOKEN, turn: 0.28, h: 2.55 },
    ],
  }),
  // 04 (10.7 -> 14.46s): 2004 BRIDGE HERO WALK — vibrant blue-white ribbed dome + entire dragon head cleanly below "70 TỶ ĐỒNG"!
  cut({
    id: "s2b", a: 10.7, b: W2.end, light: "day",
    at: [-0.2, 12.8, 1.8], from: [28.5, -18, 8], to: [25.0, 6, 10], fov: 51,
    params: () => HT({ era: "2004", mist: 0 }),
  }),

  // 05 (14.46 -> 17.0s): GRAND 2,500-SEAT FAN AMPHITHEATER — sunlit curved 10-tier blue concrete stadium + symmetrical musical fountains!
  cut({
    id: "s3a", a: W3.start, b: 17.0, light: "day",
    at: [-46.5, 4.4, 2.0], from: [33.0, 74, 26], to: [29.0, 102, 23], fov: 52,
    params: (t) => HT({ era: "2004", fountains: 0.35 + 0.65 * clamp01((t - W3.start) / 1.2) }),
  }),
  // 06 (17.0 -> 19.11s): 2004 SNAKING HALF-PIPE WATER SLIDES — bright colorful twisting fiberglass U-trough chutes + sparkling pool!
  cut({
    id: "s3b", a: 17.0, b: W3.end, light: "day",
    at: [46.0, 5.5, 15.0], from: [23.5, -14, 19], to: [20.5, 12, 16], fov: 50,
    params: () => HT({ era: "2004", crocs: false }),
  }),

  // 07 (19.11 -> 22.5s): DESERTED AMPHITHEATER (2008) — gloomy overcast, fountains dead, vast empty concrete tiers!
  cut({
    id: "s4a", a: W4.start, b: 22.5, light: "storm",
    at: [-47.0, 4.2, 2.0], from: [28.0, 96, 25], to: [24.0, 74, 22], fov: 50,
    params: () => HT({ era: "abandoned", fountains: 0, mist: 0.55 }),
  }),
  // 08 (22.5 -> 26.16s): REAL CREAM-YELLOW ENTRANCE PORTAL (`commons_02.jpg`) WITH DOUBLE IRON GATES SWINGING SHUT + CHAIN & PADLOCK!
  cut({
    id: "s4b", a: 22.5, b: W4.end, light: "storm",
    at: [-23.4, 5.5, 45.0], from: [21.5, -5, 5], to: [18.8, 4, 5], fov: 49,
    params: (t) => HT({ era: "abandoned", gateClose: clamp01((t - 22.65) / 1.45), mist: 0.30 }),
    kicks: [{ at: B.c2_dong_cua_2011, amp: 0.85, frames: 7 }],
  }),

  // 09 (26.16 -> 29.9s): 3D ARCHITECTURAL CUTAWAY — segmented blue-white dome slides open exposing 3 glowing cyan aquarium decks & spiral stairs!
  cut({
    id: "s5a", a: W5.start, b: 29.9, light: "day",
    at: [0.0, 6.8, 0.2], from: [21.5, -14, 11], to: [18.5, 10, 12], fov: 48,
    params: (t) => HT({ era: "abandoned", cutaway: clamp01((t - W5.start - 0.35) / 2.0), mist: 0.10 }),
  }),
  // 10 (29.9 -> 33.28s): SOARING UP TO THE ROARING DRAGON JAWS (clean wide heroic framing showing open mouth & balcony deck!)
  cut({
    id: "s5b", a: 29.9, b: W5.end, light: "day",
    at: [1.0, 16.0, 3.2], from: [17.5, -34, 4], to: [15.0, 18, 7], fov: 49,
    params: () => HT({ era: "abandoned", cutaway: 1.0, mist: 0.10 }),
  }),

  // 11 (33.28 -> 36.2s): OVERGROWN MOSSY SPIRAL SLIDES — gnarled tree roots bursting over faded half-pipe chutes!
  cut({
    id: "s6a", a: W6.start, b: 36.2, light: "storm",
    at: [46.0, 5.2, 14.5], from: [17.0, -18, 18], to: [15.0, 8, 15], fov: 49,
    params: () => HT({ era: "abandoned", crocs: true, mist: 0.45 }),
  }),
  // 12 (36.2 -> 39.91s): CRACKED MOSAIC DRY POOL & 3 SCULPTED ARMORED CROCODILES + RANGER CAGE + MÈO MỆ SHOCKED!
  cut({
    id: "s6b", a: 36.2, b: W6.end, light: "storm",
    at: [45.6, 2.3, 21.8], from: [16.5, -14, 30], to: [14.5, 8, 26], fov: 49,
    params: (t) => HT({ era: "abandoned", crocs: true, ranger: clamp01((t - (B.c3_ba_ca_sau + 0.1)) / 1.5), mist: 0.30 }),
    cast: (a, b) => [
      meo(a, b, [44.2, 1.56, 26.8], "surprised", { turn: 0.24, h: 2.30 }),
    ],
    kicks: [{ at: B.c3_ba_ca_sau, amp: 0.80, frames: 6 }],
  }),

  // 13 (39.91 -> 46.51s): EXACT bvh_04.jpg HERO BRIDGE VIEW (HUFFINGTON POST 1/2016) — massive crouching dragon, clutching claw, hanging chin fins, small gazebo + 2 backpackers visible on bridge!
  cut({
    id: "s7", a: W7.start, b: W7.end, light: "storm",
    at: [0.4, 11.8, 4.5], from: [36.5, -24, 6], to: [33.5, -12, 8], fov: 52,
    params: () => HT({ era: "abandoned", mist: 0.68 }),
    cast: (a, b) => [
      nguoi(42, a, b, [-0.85, 1.65, 17.5], { mode: "stand", yaw: Math.PI - 0.18, scale: 1.25, expr: "shock" }),
      nguoi(43, a, b, [0.85, 1.65, 18.8], { mode: "cheer", yaw: Math.PI + 0.15, scale: 1.25, expr: "grin" }),
    ],
  }),

  // 14 (46.51 -> 52.78s): DEEP CINEMA NIGHT MV SHOOT — tripod spotlights crisscrossing night sky behind dragon + dolly rig on promenade!
  cut({
    id: "s8", a: W8.start, b: W8.end, light: "night",
    at: [-0.8, 11.5, 10.5], from: [35.5, -24, 9], to: [31.5, -4, 11], fov: 51,
    params: () => HT({ era: "abandoned", mvRig: true, mist: 0.45 }),
    fx: [{ kind: "stars", at: B.c4_mv_quoc_te, pos: [1.2, 16.0, 5.0], size: 3.4 }],
  }),

  // 15 (52.78 -> 59.6s): 2024 YEAR OF THE DRAGON CLIMAX — giant iron wrecking ball plunging inches from the dragon's roaring jaws, cleanly below UI headline!
  cut({
    id: "s9a", a: W9.start, b: 59.6, light: "golden",
    at: [2.0, 16.4, 3.8], from: [26.5, -14, 8], to: [24.0, 10, 10], fov: 50,
    params: (t) => {
      const approach = smoother(clamp01((t - W9.start - 0.4) / 2.6));
      return HT({ era: "2024", crane: { show: true, swing: -0.82 * approach, retract: 0, demolish: 0 } });
    },
    kicks: [{ at: B.c5_pha_do_2024, amp: 0.90, frames: 8 }],
  }),
  // 16 (59.6 -> 63.04s): DRAGON SAVED — wrecking ball pulls away upward, decayed hillside pavilions sink away while the dragon stands tall!
  cut({
    id: "s9b", a: 59.6, b: W9.end, light: "golden",
    at: [0.8, 14.0, 2.0], from: [31.0, 12, 12], to: [35.0, -6, 14], fov: 51,
    params: (t) => {
      const ret = smoother(clamp01((t - 59.6) / 2.2));
      return HT({ era: "2024", crane: { show: true, swing: -0.82 * (1 - ret * 0.92), retract: ret, demolish: ret } });
    },
  }),

  // 17 (63.04 -> 69.46s): 2025 GRANITE PROMENADE matching bvh2_01.jpg — wide silver-grey gridded granite lakeside walkway, modern mushroom lamps & locals strolling (dragon cleanly framed below headline!)
  cut({
    id: "s10", a: W10.start, b: W10.end, light: "day",
    at: [0.0, 7.6, 31.0], from: [23.5, -30, 12], to: [21.5, 20, 11], fov: 52,
    params: (t) => HT({ era: "2026", granite: 0.25 + 0.75 * clamp01((t - W10.start) / 2.0), safetySign: true }),
    cast: (a, b) => [
      nguoi(71, a, b, [-8.0, 1.56, 37.4], { walkTo: [-2.2, 1.56, 37.2], mode: "cheer", scale: 1.18, expr: "grin" }),
      nguoi(72, a, b, [8.4, 1.56, 37.6], { walkTo: [2.6, 1.56, 37.4], mode: "stand", scale: 1.18, expr: "laugh" }),
    ],
    fx: [{ kind: "stars", at: B.c6_20_ty, pos: [0.0, 4.2, 35.5], size: 2.8 }],
  }),

  // 18 (69.46 -> 73.65s): BRIDGE ENTRANCE SAFETY SIGN — clean sunlit lakeside view, safety board, gleaming dragon cleanly below red safety pill + Mèo Mệ pointing!
  cut({
    id: "s11", a: W11.start, b: W11.end, light: "day",
    at: [0.0, 7.6, 21.0], from: [27.0, -7, 10], to: [25.5, 6, 10], fov: 52,
    params: () => HT({ era: "2026", granite: 1, safetySign: true }),
    cast: (a, b) => [
      meo(a, b, [-1.45, 1.56, 32.0], "pointing", { turn: 0.24, h: 2.35 }),
    ],
  }),

  // 19 (73.65 -> 82.97s): GOLDEN SUNSET AERIAL GRAND FINALE — entire dragon cleanly below finale banner!
  cut({
    id: "s12", a: W12.start, b: W12.end + 1.0, light: "golden",
    at: [0.0, 12.6, 0.5], from: [31.5, -24, 10], to: [50.0, 16, 30], fov: 52,
    params: () => HT({ era: "2026", granite: 1, safetySign: true, mist: 0.16 }),
  }),
];

// Cover matches bvh_04.jpg dramatic golden-hour hero silhouette with clean sunset sky ABOVE the dragon for the bold title!
export const COVER_SHOT: ShotSpec = {
  ...SHOTS[18],
  light: "golden",
  cam: [{ t: SHOTS[18].a, pos: [-19.5, 13.8, 34.5] as const, look: [0.5, 19.2, 1.5] as const, fov: 50 }],
};
