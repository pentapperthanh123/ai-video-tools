import React from "react";
import { ConcreteSign, SteelFrameSign } from "../../legacy/tap2/art";
import { C, FONT_BODY } from "../tokens";

export type BridgeSignboardProps = {
  readonly id?: string;
  readonly variant: "concrete" | "steel_frame";
  readonly text: string;
  readonly width?: number;
  readonly subtitle?: string;
  readonly check?: boolean;
  readonly crossed?: boolean;
  readonly fontSize?: number;
};

/**
 * Illustrated Huế bridge signboard prop (Law 4 & Law 7):
 *  - "concrete": 1900s-era stone/concrete approach block (TRƯỜNG TIỀN)
 *  - "steel_frame": 1995 steel lattice gantry hanging portal (TRÀNG TIỀN)
 */
export const BridgeSignboard: React.FC<BridgeSignboardProps> = ({
  id,
  variant,
  text,
  width = 340,
  subtitle,
  check = false,
  crossed = false,
  fontSize,
}) => {
  const aspectH = variant === "concrete" ? 186 : 234;
  const vbW = variant === "concrete" ? 404 : 440;
  const svgH = Math.round((width / vbW) * aspectH);

  return (
    <div
      data-layer-type="ui_card"
      data-id={id}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <svg width={width} height={svgH} viewBox={`0 0 ${vbW} ${aspectH}`} style={{ overflow: "visible" }}>
        {variant === "concrete" ? (
          <ConcreteSign x={2} y={2} text={text} size={fontSize ?? 40} check={check} />
        ) : (
          <SteelFrameSign x={0} y={0} text={text} size={fontSize ?? 42} crossed={crossed} />
        )}
      </svg>
      {subtitle ? (
        <div
          style={{
            background: variant === "concrete" ? C.paperCard : C.terracottaSoft,
            color: variant === "concrete" ? C.indigo : C.paperCard,
            border: `3px solid ${C.ink}`,
            borderRadius: 8,
            padding: "2px 12px",
            fontFamily: FONT_BODY,
            fontWeight: 800,
            fontSize: 20,
            boxShadow: `3px 3px 0 ${C.ink}`,
            whiteSpace: "nowrap",
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
