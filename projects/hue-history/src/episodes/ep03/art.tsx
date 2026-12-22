import React from "react";
import { BridgeSection, type SectionVariant, C, FONT_BODY, STROKE, hardShadow } from "../../shared";
export { HalfHexBalcony, Scissors } from "../../legacy/tap2/art";

/** Framed technical cross-section card with subtle blueprint grid background. */
export const SectionBlueprintCard: React.FC<{
  readonly id: string;
  readonly variant: SectionVariant;
  readonly title: string;
  readonly badge?: string;
  readonly width?: number;
  readonly sectionWidth?: number;
}> = ({ id, variant, title, badge, width = 916, sectionWidth = 860 }) => (
  <div
    data-layer-type="ui_card"
    data-id={id}
    style={{
      width,
      background: C.paperCard,
      border: `${STROKE.main}px solid ${C.ink}`,
      borderRadius: 20,
      boxShadow: hardShadow(C.indigo, 9),
      padding: "12px 20px 10px",
      backgroundImage: `linear-gradient(${C.paperShade} 1px, transparent 1px), linear-gradient(90deg, ${C.paperShade} 1px, transparent 1px)`,
      backgroundSize: "32px 32px",
    }}
  >
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
      <span style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 24, color: C.indigo, letterSpacing: 1 }}>{title}</span>
      {badge ? (
        <span
          style={{
            background: C.goldSoft,
            border: `3px solid ${C.ink}`,
            borderRadius: 999,
            padding: "2px 14px",
            fontFamily: FONT_BODY,
            fontWeight: 900,
            fontSize: 20,
            color: C.ink,
          }}
        >
          {badge}
        </span>
      ) : null}
    </div>
    <div style={{ display: "flex", justifyContent: "center" }}>
      <BridgeSection variant={variant} width={sectionWidth} showTitle={false} />
    </div>
  </div>
);

