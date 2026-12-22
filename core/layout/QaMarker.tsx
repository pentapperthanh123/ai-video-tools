import React from "react";
import type { AnchorMode } from "../contracts/layout";
import { qaAttrs } from "./qa";

/**
 * Standard QA attributes for DOM/SVG nodes (read by core/qa/layout_logic_qa.py and inspect-geometry.mjs):
 *   data-qa-id, data-layer-type, data-parent-id, data-anchor-mode, data-support-edges, data-waterline-y.
 * Spread qaMarkerAttrs(...) on an existing element, or wrap children with <QaMarker>.
 */
export type QaMarkerProps = {
  readonly id: string;
  readonly layerType: string;
  readonly parentId?: string;
  readonly anchorMode?: AnchorMode | string;
  /** edges that must touch their support, e.g. "bottom" or "bottom,left" */
  readonly supportEdges?: string;
  /** y (ratio 0..1 of the parent) where a reflection/water surface meets the object */
  readonly waterlineY?: number;
};

export const qaMarkerAttrs = ({ id, layerType, parentId, anchorMode, supportEdges, waterlineY }: QaMarkerProps): Record<string, string> =>
  qaAttrs({
    id,
    layer: layerType,
    parentId,
    anchorMode: anchorMode as AnchorMode | undefined,
    extra: { "support-edges": supportEdges, "waterline-y": waterlineY },
  });

export const QaMarker: React.FC<QaMarkerProps & { readonly style?: React.CSSProperties; readonly children?: React.ReactNode }> = ({ style, children, ...qa }) => (
  <div {...qaMarkerAttrs(qa)} style={{ position: "absolute", ...style }}>
    {children}
  </div>
);
