import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";

/**
 * Paper grain + halftone overlay (seeded SVG turbulence → identical on every frame and render thread).
 * Fills its parent. Disabled automatically when the theme has no paper texture.
 */
export const PaperTexture: React.FC<{ readonly theme: ThemeTokens; readonly seed?: number; readonly opacity?: number; readonly id?: string }> = ({
  theme,
  seed = 7,
  opacity = 0.5,
  id = "paper",
}) => {
  if (!theme.textures.paperGrain) return null;
  const fid = `${id}-grain-${seed}`;
  const hid = `${id}-halftone-${seed}`;
  return (
    <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }} data-layer-type="texture">
      <defs>
        <filter id={fid} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.09 0" />
        </filter>
        {theme.textures.halftone ? (
          <pattern id={hid} width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="3.5" cy="3.5" r="1.1" fill={theme.palette.ink} opacity="0.06" />
          </pattern>
        ) : null}
      </defs>
      <rect width="100%" height="100%" filter={`url(#${fid})`} />
      {theme.textures.halftone ? <rect width="100%" height="100%" fill={`url(#${hid})`} /> : null}
    </svg>
  );
};
