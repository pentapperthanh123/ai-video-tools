import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MascotFrame, type Act } from "../../sheet/chrome";
import { ClockProvider, GOLD, Sheet, W } from "../../sheet/kit";
import { Stage3D, type Episode3D } from "../../three/Stage3D";
import { PROFILE, REF_W } from "../../tokens";
import { CalloutOverlay, DualNameplateText3D, NextEpisodeCard } from "./OutroComponents";
import { buildOutroShot, OUTRO_ANCHORS, OUTRO_SETS } from "./presets";
import type { OutroData } from "./types";

const H = (W * 16) / 9;

/** Shared 2-tier data-driven Outro:
 *  Tier 1 (y: 15%–34%): NextEpisodeCard (floating episode tab + AutoFitText teaser question)
 *  Tier 2 (y: 36%–68%): Open 3D stage + live projected SVG callouts
 */
export const OutroScene3D: React.FC<{ readonly data: OutroData }> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const durSec = Math.max(1.2, durationInFrames / fps);

  const shot = useMemo(() => buildOutroShot(data.cameraPreset, durSec), [data.cameraPreset, durSec]);
  const ep = useMemo<Episode3D>(() => ({ sets: OUTRO_SETS, shots: [shot], overlays: [] }), [shot]);

  // Safe zone thresholds sourced directly from config/qa_profiles.json via PROFILE.
  const [, railTop] = PROFILE.safeZonesRatio.rightActionRail;
  const [railX0] = PROFILE.safeZonesRatio.rightActionRail;
  const [, , , topEnd] = PROFILE.safeZonesRatio.topChrome;
  const [, , leftGuard] = PROFILE.safeZonesRatio.leftEdgeGuard;

  // Layout bounds in 1080x1920 reference coordinates:
  const leftPx = Math.max(Math.round(leftGuard * W) + 26, Math.round(0.06 * W)); // 65px (6.0%)
  const cardTopPx = Math.max(Math.round(topEnd * H) + 168, Math.round(0.165 * H)); // ~317px (well below Huế Của Tui watermark ~209px)
  const cardH = Math.round(0.145 * H); // ~278px -> ends ~595px (31.0%)
  const cardW = Math.round(0.72 * W); // 778px -> ends ~843px (78.0%), leaving clean space on the right for the mascot above the rail!

  const mascotAct: readonly Act[] = useMemo(
    () => [{ t: 0, pose: data.mascotPose ?? "pointing", bg: GOLD }],
    [data.mascotPose],
  );
  // Positioned beside NextEpisodeCard at y ~23.8% (well ABOVE right_action_rail which starts at y = 44%!).
  const mascotX = Math.round(0.895 * W);
  const mascotY = Math.min(Math.round(railTop * H) - 110, cardTopPx + Math.round(cardH * 0.52));

  return (
    <AbsoluteFill>
      <Stage3D ep={ep} showChip={false} />
      <ClockProvider value={t}>
        <Sheet u={width / REF_W}>
          {/* 3D-mapped Vietnamese text on the actual bridge-end plates when using dual nameplates preset */}
          {data.cameraPreset === "outro_dual_nameplates" ? <DualNameplateText3D shot={shot} /> : null}

          {/* Tier 2: Open 3D Stage (y: 36%–68%) — NO box or backdrop covering the bridge; only crisp SVG callouts */}
          <CalloutOverlay
            shot={shot}
            t={t}
            highlights={data.highlights}
            anchors={OUTRO_ANCHORS}
            minX={leftPx}
            maxX={Math.round(railX0 * W) - 16}
            minY={Math.round(0.35 * H)}
            maxY={Math.round(0.69 * H)}
          />

          {/* Tier 1: NextEpisodeCard (y: 16.5%–31%, floating episode tab on top-left edge) */}
          <NextEpisodeCard
            label={data.nextEpisodeLabel}
            question={data.teaserQuestion}
            t={t}
            leftPx={leftPx}
            topPx={cardTopPx}
            widthPx={cardW}
            heightPx={cardH}
          />

          {/* Channel Mascot Avatar preserved above the right action rail */}
          <MascotFrame acts={mascotAct} x={mascotX} y={mascotY} d={126} />

        </Sheet>
      </ClockProvider>
    </AbsoluteFill>
  );
};
