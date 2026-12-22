import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";
import { qaAttrs } from "@core/layout/qa";
import { useContainer } from "./geometry";

export type SpanKind = "truss" | "arch" | "beam";

/**
 * A structure that spans a gap edge-to-edge (bridge, cable, pipeline, timeline rail…). All geometry is
 * relative: abutments at leftRatio/rightRatio of the container width, deck at deckYRatio, structure
 * height heightRatio. Emits the span_support attributes core/qa checks (left/right abutment, height).
 * `renderDeck` lets a project draw its own deck art on the computed frame.
 */
export const SpanConnector: React.FC<{
  readonly id: string;
  readonly theme: ThemeTokens;
  readonly kind?: SpanKind;
  readonly spans?: number;
  readonly leftRatio?: number;
  readonly rightRatio?: number;
  readonly deckYRatio: number;
  readonly heightRatio: number;
  readonly horizonYRatio?: number;
  readonly color?: string;
  readonly spanType?: string;
  readonly renderDeck?: (frame: { x0: number; x1: number; deckY: number; topY: number; spanW: number }) => React.ReactNode;
}> = ({ id, theme: t, kind = "truss", spans = 3, leftRatio = 0, rightRatio = 1, deckYRatio, heightRatio, horizonYRatio, color, spanType = "span", renderDeck }) => {
  const { w, h } = useContainer();
  const x0 = Math.round(leftRatio * w);
  const x1 = Math.round(rightRatio * w);
  const deckY = Math.round(deckYRatio * h);
  const sh = Math.round(heightRatio * h);
  const topY = deckY - sh;
  const n = Math.max(1, spans);
  const spanW = (x1 - x0) / n;
  const stroke = color ?? t.palette.primary;
  const sw = t.stroke.main;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = x0 + i * spanW;
    const b = a + spanW;
    if (kind === "arch") {
      parts.push(<path key={`a${i}`} d={`M ${a} ${deckY} Q ${(a + b) / 2} ${topY - sh * 0.15} ${b} ${deckY}`} fill="none" stroke={stroke} strokeWidth={sw} />);
    } else if (kind === "truss") {
      const m = (a + b) / 2;
      parts.push(<path key={`t${i}`} d={`M ${a} ${deckY} L ${a + spanW * 0.12} ${topY} L ${b - spanW * 0.12} ${topY} L ${b} ${deckY} M ${a + spanW * 0.12} ${topY} L ${m} ${deckY} L ${b - spanW * 0.12} ${topY}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />);
    }
    parts.push(<line key={`p${i}`} x1={b} y1={deckY} x2={b} y2={deckY + sh * 0.35} stroke={t.palette.ink} strokeWidth={t.stroke.mid} />);
  }
  return (
    <svg
      {...qaAttrs({
        id,
        layer: "span_connector",
        extra: {
          "span-type": spanType,
          "left-abutment": x0,
          "right-abutment-end": x1,
          "stage-width": w,
          "bridge-top": topY,
          "bridge-height": deckY - topY + Math.round(sh * 0.35),
          x: x0,
          w: x1 - x0,
          "horizon-y": horizonYRatio !== undefined ? Math.round(horizonYRatio * h) : undefined,
        },
      })}
      width={w}
      height={h}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}
    >
      {parts}
      <rect x={x0} y={deckY - sw} width={x1 - x0} height={sw * 2} fill={t.palette.ink} />
      {renderDeck ? renderDeck({ x0, x1, deckY, topY, spanW }) : null}
    </svg>
  );
};
