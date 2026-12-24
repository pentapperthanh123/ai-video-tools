import React from "react";
import { AbsoluteFill, Img, useVideoConfig } from "remotion";
import type { WatermarkConfig } from "../contracts/watermark";
import { resolveAssetUri } from "../engine/assets";

/** Sizes at scale 1, as a share of the frame's short side. The Portal preview uses the same numbers. */
export const WATERMARK_TEXT_RATIO = 1 / 36; // font size
export const WATERMARK_IMAGE_RATIO = 4 / 27; // logo width

export const WatermarkLayer: React.FC<{ readonly watermark: WatermarkConfig; readonly fontFamily: string }> = ({ watermark: w, fontFamily }) => {
  const { width, height } = useVideoConfig();
  if (!w.enabled || !(w.kind === "image" ? w.image : w.text.trim())) return null;
  const base = Math.min(width, height) * w.scale;
  const font = base * WATERMARK_TEXT_RATIO;
  const place: React.CSSProperties = { position: "absolute", left: `${w.x * 100}%`, top: `${w.y * 100}%`, transform: "translate(-50%, -50%)", opacity: w.opacity };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {w.kind === "image" ? (
        <Img src={resolveAssetUri(`public:${w.image}`)} style={{ ...place, width: base * WATERMARK_IMAGE_RATIO, height: "auto" }} />
      ) : (
        <div style={{ ...place, color: w.color, fontFamily, fontWeight: 700, fontSize: font, lineHeight: 1.2, whiteSpace: "nowrap", textShadow: `0 ${font / 20}px ${font / 6}px rgba(0,0,0,0.65)` }}>{w.text.trim()}</div>
      )}
    </AbsoluteFill>
  );
};
