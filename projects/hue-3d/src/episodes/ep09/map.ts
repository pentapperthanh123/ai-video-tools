// EP09: the coast from Thanh Hóa to the north of Quảng Nam, drawn by hand from approximate [longitude, latitude] of river
// mouths and capes. An illustration of the way, not a map to measure on; the picture says so.
import { type LonLat, type MapView } from "@packs/map-story";

const COAST: readonly LonLat[] = [
  [107.6, 21.6], [106.95, 20.9], [106.75, 20.62], [106.6, 20.24], [106.24, 19.99], [106.07, 19.93], [105.93, 19.77], [105.81, 19.57], [105.79, 19.42], [105.83, 19.3], [105.72, 19.18], [105.62, 18.98], [105.73, 18.8], [105.79, 18.7], [105.95, 18.44], [106.12, 18.28], [106.36, 18.13],
  [106.5, 17.98], [106.46, 17.7], [106.63, 17.48], [106.87, 17.24], [107.1, 17.03], [107.19, 16.9], [107.4, 16.73], [107.64, 16.57], [107.92, 16.36], [108.05, 16.31], [108.2, 16.19], [108.33, 16.1], [108.38, 15.86], [108.68, 15.5], [108.95, 15.2], [109.1, 14.4], [109.3, 13.4],
];
export const LAND: ReadonlyArray<readonly LonLat[]> = [[[101, 21.6], ...COAST, [101, 13.4]]];
/** sông Hương and sông Thạch Hãn, sông Mã, sông Lam: lower courses, simplified */
export const RIVERS: ReadonlyArray<readonly LonLat[]> = [
  [[107.38, 16.2], [107.52, 16.33], [107.53, 16.44], [107.61, 16.49], [107.63, 16.57]],
  [[106.9, 16.5], [107.1, 16.68], [107.12, 16.82], [107.19, 16.9]],
  [[104.9, 20.3], [105.4, 20.15], [105.75, 19.88], [105.93, 19.77]],
  [[104.7, 19.05], [105.2, 18.85], [105.6, 18.68], [105.79, 18.72]],
];
export const THANH_HOA: LonLat = [105.78, 19.8];
export const CHUA: LonLat = [107.545, 16.453];
export const CUA_VIET: LonLat = [107.19, 16.9];
/** by sea, off the coast, into Cửa Việt */
export const WAY: readonly LonLat[] = [[106.1, 19.72], [106.3, 19.35], [106.28, 18.95], [106.5, 18.5], [106.88, 18.1], [106.98, 17.65], [107.28, 17.25], [107.21, 16.92]];
export const WIDE: MapView = { center: [106.72, 18.05], spanLat: 5.9 };
export const NEAR: MapView = { center: [107.12, 16.86], spanLat: 3.3 };
