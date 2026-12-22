/** Relative bounding rectangle normalized to [0.0 .. 1.0] of container width/height. */
export interface RelativeRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

export type AnchorMode = "ground" | "bottom_bust" | "card_peek";

export type LayerType =
  | "header_box"
  | "stage"
  | "sky_bg"
  | "cloud"
  | "horizon"
  | "river"
  | "span_connector"
  | "actor"
  | "ui_card"
  | "ui_pill"
  | "caption"
  | "landmark";

export interface LayoutSlot {
  readonly id: string;
  readonly rect: RelativeRect;
  readonly role: string;
  readonly zIndex?: number;
}

export interface SafeZonesRatio {
  readonly topChrome: readonly [number, number, number, number];
  readonly rightActionRail: readonly [number, number, number, number];
  readonly bottomCaptionBar: readonly [number, number, number, number];
  readonly leftEdgeGuard: readonly [number, number, number, number];
}

export interface PlatformProfile {
  readonly id: string;
  readonly label: string;
  readonly aspectRatio: readonly [number, number];
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly allowVfr: boolean;
  readonly durationSecMin: number;
  readonly durationSecMax: number;
  readonly audioTargetLufs: number;
  readonly audioLufsTolerance: number;
  readonly audioMaxTruePeakDbtp: number;
  readonly safeZonesRatio: SafeZonesRatio;
  readonly layoutRegions: {
    readonly marginXRatio: number;
    readonly headerTopRatio: number;
    readonly headerHeightRatio: number;
    readonly gapRatio: number;
    readonly stageHeightRatio: number;
  };
}

