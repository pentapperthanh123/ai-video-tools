// STUB, contract and documentation only. Not registered, not imported by the runtime, no package installed.
//
// `external_media` = footage that is not drawn by the studio: live-action clips, game captures, pre-rendered
// 3D passes (EXR/PNG sequences), screen recordings. A future pack (packs/<name>/) would:
//   1. register an AssetStore for its URI scheme (e.g. "store:footage/<key>") that resolves to a staticFile()/URL;
//   2. register a LayerRenderer with layerKind EXTERNAL_PLATE_KIND whose component plays the clip with
//      Remotion's <OffthreadVideo>/<Img> sequence, timed ONLY by useCurrentFrame() (frame-pure, no autoplay);
//   3. declare capabilities ["external_media"] in its PackManifest so assertCapabilities() passes.
// Projects then put { kind: "external_plate", payload: ExternalPlatePayload, requires: ["external_media"] } in a scene.
import type { AssetRef } from "../../contracts/extensions";
import type { LayerRenderer } from "../registry";

export const EXTERNAL_PLATE_KIND = "external_plate";

export type ExternalPlatePayload = {
  /** AssetRef.id of the clip or of the first frame of an image sequence. */
  readonly assetId: string;
  /** Trim into the source, in ms. */
  readonly inMs?: number;
  readonly outMs?: number;
  /** Playback rate; the renderer maps frame → source time, never real time. */
  readonly rate?: number;
  /** Placement as container ratios [x, y, w, h] in 0..1 (no pixels). */
  readonly rect?: readonly [number, number, number, number];
  readonly fit?: "cover" | "contain";
  /** Keyed/alpha plates composite over drawn layers. */
  readonly hasAlpha?: boolean;
  readonly muted?: boolean;
};

/** What a real adapter must provide. Kept as a type so the contract is checked by tsc. */
export type ExternalMediaAdapter = {
  readonly renderer: LayerRenderer<ExternalPlatePayload>;
  /** Probe duration/fps/alpha of an asset before render (e.g. via ffprobe in a Python stage). */
  readonly probe?: (ref: AssetRef) => Promise<{ readonly durationMs: number; readonly fps: number; readonly hasAlpha: boolean }>;
};

/** Placeholder factory: fails loudly so nobody ships the stub by accident. */
export const createExternalMediaAdapter = (): ExternalMediaAdapter => {
  throw new Error("external_media adapter chưa được triển khai (stub). Xem core/EXTENDING.md mục (a).");
};
