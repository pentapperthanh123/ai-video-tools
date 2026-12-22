import React, { useEffect, useState } from "react";
import { useCurrentFrame, useDelayRender } from "remotion";
import { useFontsReady } from "../../fonts/FontRegistry";
import type { SafeZoneRatios } from "../../layout/SafeZoneFrame";

/** job.extensions key that switches the probe on (set by video/scripts/render-job.mjs, never by authors). */
export const GEOMETRY_PROBE_KEY = "core.qaProbe";
/** console prefix the render script listens for */
export const GEOMETRY_LOG_PREFIX = "__QA_GEOMETRY__";

const boxOf = (r: DOMRect) => ({ x: r.left, y: r.top, w: r.width, h: r.height });

/** Bounding box of the text lines inside a node (null when it has none). */
const textBox = (el: Element) => {
  const spans = [...el.querySelectorAll("span")].map((s) => s.getBoundingClientRect()).filter((r) => r.width > 0);
  if (!spans.length) return null;
  const x = Math.min(...spans.map((r) => r.left));
  const y = Math.min(...spans.map((r) => r.top));
  return { x, y, w: Math.max(...spans.map((r) => r.right)) - x, h: Math.max(...spans.map((r) => r.bottom)) - y };
};

/**
 * Logs the real DOM geometry of every QA-marked node of this frame, after fonts are ready: the same page and
 * fonts as the render, so no separate browser-automation tool is needed. Read by core/qa/job_layout_qa.py.
 */
export const GeometryProbe: React.FC<{ readonly jobId: string; readonly safeZone: SafeZoneRatios; readonly width: number; readonly height: number }> = ({ jobId, safeZone, width, height }) => {
  const frame = useCurrentFrame();
  const ready = useFontsReady();
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("GeometryProbe"));
  useEffect(() => {
    if (!ready) return;
    // two animation frames: AutoFitText commits its measured lines after fonts are ready
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const nodes = [...document.querySelectorAll("[data-qa-id]")].map((el) => ({
          id: el.getAttribute("data-qa-id"),
          layerType: el.getAttribute("data-layer-type"),
          parentId: el.getAttribute("data-parent-id"),
          anchorMode: el.getAttribute("data-anchor-mode"),
          supportEdges: el.getAttribute("data-support-edges"),
          waterlineY: el.getAttribute("data-waterline-y"),
          plane: el.closest('[data-layer-type="chrome"]') ? "chrome" : "stage",
          error: el.getAttribute("data-layer-error"),
          opaque: !/^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(el).backgroundColor),
          textOverflow: el.getAttribute("data-text-overflow") === "true",
          text: [...el.querySelectorAll("span")].map((s) => s.textContent).join(" ").slice(0, 160),
          box: boxOf(el.getBoundingClientRect()),
          textBox: textBox(el),
        }));
        console.log(GEOMETRY_LOG_PREFIX + JSON.stringify({ jobId, frame, width, height, safeZone, nodes }));
        continueRender(handle);
      }),
    );
  }, [ready, frame, handle, continueRender, jobId, safeZone, width, height]);
  return null;
};
