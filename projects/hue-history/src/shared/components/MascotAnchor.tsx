import React from "react";
import { Mascot, type MascotPose } from "../Mascot";
import { C, STROKE } from "../tokens";
import { STAGE_H, STAGE_W, type MascotAnchorMode, type SpatialBBox } from "./spatialTypes";

type BaseProps = {
  readonly id?: string;
  readonly pose?: MascotPose;
  readonly height?: number;
  readonly flip?: boolean;
  readonly folderLabel?: string;
  /** Panel coordinate target [x, y] to validate pointer orientation. */
  readonly pointerTarget?: readonly [number, number];
  readonly z?: number;
  readonly style?: React.CSSProperties;
};

export type GroundSurface = "left_bank" | "right_bank" | "road" | "ground_strip" | "boat";

export type MascotAnchorProps =
  | (BaseProps & {
      readonly anchorMode: "ground";
      readonly surface: GroundSurface;
      /** Panel Y of ground/deck contact line where mascot feet rest cleanly. */
      readonly groundY: number;
      /** Panel X left position. */
      readonly x: number;
      /** River top Y (if groundY > riverTopY without boatId, throws build/render error). */
      readonly riverTopY?: number;
      /** Required if standing on a boat over water. */
      readonly boatId?: string;
    })
  | (BaseProps & {
      readonly anchorMode: "bottom_bust";
      /** Panel X left position. */
      readonly x: number;
      /** Bottom rail Y where torso waist cut terminates flush (defaults to 1280 stage bottom or caption dock). */
      readonly dockY?: number;
    })
  | (BaseProps & {
      readonly anchorMode: "card_peek";
      /** ID of parent UI card (Law 2 & 3). */
      readonly cardId: string;
      /** Card bbox in panel coords so peeking bust attaches cleanly without floating legs. */
      readonly cardRect: SpatialBBox;
      readonly edge?: "top-left" | "top-right" | "right-top";
      /** Offset along edge (px). */
      readonly offset?: number;
    });

/**
 * Mandatory gravity-safe wrapper for Mèo Mệ (Law 2 & Law 7).
 * Rejects ungrounded / mid-sky / water-standing placements at both TypeScript compile time and runtime.
 */
export const MascotAnchor: React.FC<MascotAnchorProps> = (props) => {
  const { id = "mascot", pose = "neutral", height = 250, flip = false, folderLabel, pointerTarget, z, style } = props;

  if (props.anchorMode === "ground") {
    const validSurfaces: readonly GroundSurface[] = ["left_bank", "right_bank", "road", "ground_strip", "boat"];
    if (!validSurfaces.includes(props.surface) || !Number.isFinite(props.groundY)) {
      throw new Error(`MascotAnchor CRITICAL [Law 2]: ground mode requires a valid surface and finite groundY.`);
    }
    if (props.riverTopY !== undefined && props.groundY > props.riverTopY + 4 && !props.boatId) {
      throw new Error(
        `MascotAnchor CRITICAL [Law 2]: Mascot "${id}" feet y=${props.groundY} fall into river region (> ${props.riverTopY}) without a boatId.`
      );
    }
    if (props.surface === "boat" && !props.boatId) {
      throw new Error(`MascotAnchor CRITICAL [Law 2]: surface="boat" requires a non-empty boatId.`);
    }

    const w = Math.round(height * 0.75);
    // Mascot foot contact sits at 311/320 of height (~0.972 * height)
    const top = Math.round(props.groundY - height * 0.972);

    return (
      <div
        data-layer-type="mascot"
        data-id={id}
        data-anchor-mode="ground"
        data-surface={props.surface}
        data-ground-y={props.groundY}
        data-foot-y={props.groundY}
        data-river-y={props.riverTopY ?? ""}
        data-boat-id={props.boatId ?? ""}
        data-pointer-target={pointerTarget ? `${pointerTarget[0]},${pointerTarget[1]}` : ""}
        data-x={props.x}
        data-y={top}
        data-w={w}
        data-h={height}
        style={{
          position: "absolute",
          left: props.x,
          top,
          width: w,
          height,
          zIndex: z ?? 25,
          pointerEvents: "none",
          ...style,
        }}
      >
        <svg width={w} height={18} viewBox="0 0 240 24" style={{ position: "absolute", left: 0, bottom: -3, overflow: "visible" }}>
          <ellipse cx="120" cy="12" rx="74" ry="9" fill={C.ink} opacity="0.26" />
        </svg>
        <Mascot pose={pose} height={height} flip={flip} folderLabel={folderLabel} />
      </div>
    );
  }

  if (props.anchorMode === "bottom_bust") {
    const dockY = props.dockY ?? STAGE_H;
    if (!Number.isFinite(dockY) || dockY <= 0 || dockY > STAGE_H + 10) {
      throw new Error(`MascotAnchor CRITICAL [Law 2]: bottom_bust requires a valid dockY inside stage.`);
    }
    // Crop from top of hat down to waist/hands (218 of 320 units => 0.68 of full height)
    const cropUnitsY = 218;
    const visH = Math.round(height * (cropUnitsY / 320));
    const visW = Math.round(height * 0.75);
    const x = Math.max(4, Math.min(STAGE_W - visW - 4, props.x));
    const top = Math.round(dockY - visH);

    return (
      <div
        data-layer-type="mascot"
        data-id={id}
        data-anchor-mode="bottom_bust"
        data-dock-y={dockY}
        data-pointer-target={pointerTarget ? `${pointerTarget[0]},${pointerTarget[1]}` : ""}
        data-x={x}
        data-y={top}
        data-w={visW}
        data-h={visH}
        style={{
          position: "absolute",
          left: x,
          top,
          width: visW,
          height: visH,
          overflow: "hidden",
          zIndex: z ?? 26,
          pointerEvents: "none",
          ...style,
        }}
      >
        <div style={{ position: "relative", width: visW, height: visH }}>
          <Mascot pose={pose} height={height} flip={flip} folderLabel={folderLabel} />
        </div>
        {/* Clean comic bottom cut-line only if docked above stage bottom border */}
        {dockY < STAGE_H ? (
          <div style={{ position: "absolute", left: 10, right: 10, bottom: 0, height: STROKE.mid, background: C.ink, borderRadius: 2 }} />
        ) : null}
      </div>
    );
  }

  if (props.anchorMode === "card_peek") {
    if (!props.cardId || !props.cardRect || props.cardRect.w <= 0 || props.cardRect.h <= 0) {
      throw new Error(`MascotAnchor CRITICAL [Law 2]: card_peek requires a valid cardId and cardRect.`);
    }
    const edge = props.edge ?? "top-right";
    const cropUnitsY = 212;
    const visH = Math.round(height * (cropUnitsY / 320));
    const visW = Math.round(height * 0.75);
    const off = props.offset ?? 16;

    let x = props.cardRect.x + props.cardRect.w - visW - off;
    let top = props.cardRect.y - visH + 14;
    if (edge === "top-left") {
      x = props.cardRect.x + off;
    } else if (edge === "right-top") {
      x = props.cardRect.x + props.cardRect.w - 18;
      top = props.cardRect.y + off;
    }

    return (
      <div
        data-layer-type="mascot"
        data-id={id}
        data-anchor-mode="card_peek"
        data-parent-id={props.cardId}
        data-pointer-target={pointerTarget ? `${pointerTarget[0]},${pointerTarget[1]}` : ""}
        data-x={Math.round(x)}
        data-y={Math.round(top)}
        data-w={visW}
        data-h={visH}
        style={{
          position: "absolute",
          left: x,
          top,
          width: visW,
          height: visH,
          overflow: "hidden",
          zIndex: z ?? 15,
          pointerEvents: "none",
          ...style,
        }}
      >
        <Mascot pose={pose} height={height} flip={flip} folderLabel={folderLabel} />
      </div>
    );
  }

  const exhaustiveCheck: never = props;
  throw new Error(`MascotAnchor CRITICAL [Law 2]: Unknown anchorMode ${JSON.stringify(exhaustiveCheck)}`);
};

export const assertValidMascotAnchorMode = (mode: string): mode is MascotAnchorMode =>
  mode === "ground" || mode === "bottom_bust" || mode === "card_peek";

