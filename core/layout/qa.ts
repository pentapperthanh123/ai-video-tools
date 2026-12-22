import type { AnchorMode, LayerType } from "../contracts/layout";

/**
 * DOM attributes read by core/qa/layout_logic_qa.py (bbox dump from Remotion's Chromium).
 * Every pack component spreads qaAttrs(...) on its root element.
 */
export type QaMeta = {
  readonly id: string;
  readonly layer: LayerType | string;
  readonly parentId?: string;
  readonly anchorMode?: AnchorMode;
  readonly extra?: Record<string, string | number | boolean | undefined>;
};

export const qaAttrs = ({ id, layer, parentId, anchorMode, extra }: QaMeta): Record<string, string> => {
  const out: Record<string, string> = { "data-qa-id": id, "data-layer-type": String(layer) };
  if (parentId) out["data-parent-id"] = parentId;
  if (anchorMode) out["data-anchor-mode"] = anchorMode;
  for (const [k, v] of Object.entries(extra ?? {})) {
    if (v !== undefined) out[`data-${k}`] = String(v);
  }
  return out;
};
