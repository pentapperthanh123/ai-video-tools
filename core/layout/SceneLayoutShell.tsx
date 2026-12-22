import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import type { ThemeTokens } from "../contracts/theme";
import { PanelSizeProvider } from "./Reveal";
import { computeRegions, type LayoutRegionRatios } from "./regions";
import { qaAttrs } from "./qa";

/**
 * Generic two-region frame: header box + main stage panel, sized from profile ratios and styled
 * from theme tokens. Children of `stage` use panel pixel coordinates (0..panelW, 0..panelH).
 * Works for 9:16, 16:9 and 1:1 — geometry comes only from the profile.
 */
export const SceneLayoutShell: React.FC<{
  readonly theme: ThemeTokens;
  readonly regions: LayoutRegionRatios;
  readonly header: React.ReactNode;
  readonly stage: React.ReactNode;
  readonly background?: React.ReactNode;
  readonly stageBg?: string;
  readonly overlay?: React.ReactNode;
}> = ({ theme, regions, header, stage, background, stageBg, overlay }) => {
  const { width, height } = useVideoConfig();
  const g = computeRegions(regions, width, height);
  const t = theme;
  const shadow = t.shadow.mode === "none" ? undefined : `${t.shadow.offsetX}px ${t.shadow.offsetY}px ${t.shadow.blur}px ${t.shadow.color}`;
  return (
    <AbsoluteFill style={{ backgroundColor: t.palette.canvas, fontFamily: t.typography.bodyFont, color: t.palette.ink }}>
      {background}
      <div
        {...qaAttrs({ id: "header", layer: "header_box" })}
        style={{
          position: "absolute",
          left: g.marginX,
          top: g.titleTop,
          width: g.panelW,
          height: g.titleH,
          boxSizing: "border-box",
          backgroundColor: t.palette.surface,
          border: `${t.stroke.main}px solid ${t.palette.ink}`,
          borderRadius: t.radius.box,
          boxShadow: shadow,
          overflow: "hidden",
        }}
      >
        {header}
      </div>
      <div
        {...qaAttrs({ id: "stage", layer: "stage" })}
        style={{
          position: "absolute",
          left: g.marginX,
          top: g.panelTop,
          width: g.panelW,
          height: g.panelH,
          boxSizing: "border-box",
          border: `${t.stroke.main}px solid ${t.palette.ink}`,
          borderRadius: t.radius.box,
          boxShadow: shadow,
          backgroundColor: stageBg ?? t.palette.surfaceAlt,
          overflow: "hidden",
        }}
      >
        <div data-panel-root="true" style={{ position: "absolute", left: -t.stroke.main, top: -t.stroke.main, width: g.panelW, height: g.panelH }}>
          <PanelSizeProvider w={g.panelW} h={g.panelH}>
            {stage}
          </PanelSizeProvider>
        </div>
      </div>
      {overlay}
    </AbsoluteFill>
  );
};
