import React, { createContext, useContext } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Progressive reveal synced to the voiceover.
 *
 * - In a <Still> (no provider) every beat is fully visible → thumbnails / contact sheets stay complete.
 * - Inside <RevealProvider offsetSec={sceneStart}> (StudioComposition), an element wrapped in <Beat at={BEATS.x}>
 *   appears when the VO says it. `at` is ABSOLUTE episode time (s), straight from the project's beat sheet.
 * - Geometry-free: the full-panel layer fills its parent (inset 0), so it works for any panel size/aspect.
 * - Everything is driven by useCurrentFrame() (frame-accurate for multi-threaded rendering).
 */
type RevealCtx = { readonly timed: boolean; readonly offsetSec: number };
const Ctx = createContext<RevealCtx>({ timed: false, offsetSec: 0 });

/** Size (px) of the panel that full-panel <Beat> layers cover. Set by the project's scene shell. */
type PanelSize = { readonly w: number; readonly h: number } | null;
const PanelCtx = createContext<PanelSize>(null);
export const PanelSizeProvider: React.FC<{ readonly w: number; readonly h: number; readonly children: React.ReactNode }> = ({ w, h, children }) => (
  <PanelCtx.Provider value={{ w, h }}>{children}</PanelCtx.Provider>
);
export const usePanelSize = (): PanelSize => useContext(PanelCtx);

export const RevealProvider: React.FC<{ readonly offsetSec: number; readonly children: React.ReactNode }> = ({ offsetSec, children }) => (
  <Ctx.Provider value={{ timed: true, offsetSec }}>{children}</Ctx.Provider>
);

export type Fx = "pop" | "fade" | "rise" | "drop" | "left" | "right" | "slam" | "wipe";

/** Seconds the motion starts before the word lands (eye needs a moment). Slam impacts exactly on the word. */
const LEAD: Record<Fx, number> = { pop: 0.25, fade: 0.2, rise: 0.25, drop: 0.25, left: 0.25, right: 0.25, slam: 0.2, wipe: 0.15 };

/** 0..1 (springs may overshoot slightly) — 1 when not in a timed context. */
export const useReveal = (at: number | undefined, fx: Fx = "pop", wipeSec = 0.9): number => {
  const ctx = useContext(Ctx);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!ctx.timed || at === undefined) {
    return 1;
  }
  const start = (at - ctx.offsetSec - LEAD[fx]) * fps;
  const f = frame - start;
  if (f <= 0) {
    return 0;
  }
  if (fx === "wipe") {
    return interpolate(f, [0, wipeSec * fps], [0, 1], { extrapolateRight: "clamp" });
  }
  if (fx === "fade") {
    return interpolate(f, [0, 9], [0, 1], { extrapolateRight: "clamp" });
  }
  const config = fx === "slam" ? { damping: 11, stiffness: 260, mass: 0.55 } : fx === "pop" ? { damping: 13, stiffness: 170 } : { damping: 18, stiffness: 150 };
  return spring({ frame: f, fps, config });
};

const fxStyle = (fx: Fx, p: number, origin: readonly [number, number] | undefined, box?: readonly [number, number, number, number], inline = false): React.CSSProperties => {
  const o = Math.min(1, Math.max(0, p * 1.6));
  const to = origin ? `${origin[0]}px ${origin[1]}px` : "50% 50%";
  switch (fx) {
    case "fade":
      return { opacity: p };
    case "pop":
      return { opacity: o, transform: `scale(${0.55 + 0.45 * p})`, transformOrigin: to };
    case "rise":
      return { opacity: o, transform: `translateY(${(1 - p) * 46}px)` };
    case "drop":
      return { opacity: o, transform: `translateY(${-(1 - p) * 70}px)` };
    case "left":
      return { opacity: o, transform: `translateX(${-(1 - p) * 90}px)` };
    case "right":
      return { opacity: o, transform: `translateX(${(1 - p) * 90}px)` };
    case "slam": {
      const s = interpolate(p, [0, 1], [2.6, 1]);
      return { opacity: Math.min(1, p * 4), transform: `scale(${s}) rotate(${(1 - Math.min(1, p)) * -10}deg)`, transformOrigin: to };
    }
    case "wipe": {
      if (inline) {
        // left → right over the element's own width
        return { clipPath: `inset(-40px ${(1 - Math.min(1, p)) * 100}% -40px -40px)` };
      }
      if (!box) {
        return { clipPath: `inset(-40px ${(1 - p) * 100}% -40px -40px)` };
      }
      const [x, , w] = box;
      return { clipPath: `inset(-40px calc(100% - ${x + p * w}px) -40px -40px)` };
    }
  }
};

type BeatProps = {
  readonly at?: number; // absolute episode seconds (BEATS.x); omit = always visible
  readonly fx?: Fx;
  readonly origin?: readonly [number, number]; // panel coords, for pop/slam
  readonly box?: readonly [number, number, number, number]; // panel coords x,y,w,h, for wipe (ignored when inline: wipes its own width)
  readonly wipeSec?: number;
  readonly inline?: boolean; // inside an HTML card (normal flow) instead of a full-panel layer
  readonly children: React.ReactNode;
};

/**
 * Wrap panel elements (<At>, <PanelSvg>, …). Default: a full-panel absolute layer so child coordinates
 * are unchanged. `inline` wraps a piece of a card's content in normal flow.
 */
export const Beat: React.FC<BeatProps> = ({ at, fx = "pop", origin, box, wipeSec, inline, children }) => {
  const p = useReveal(at, fx, wipeSec);
  const panel = usePanelSize();
  if (p <= 0) {
    return inline ? <div style={{ visibility: "hidden" }}>{children}</div> : null;
  }
  const style = p >= 1 && fx !== "pop" && fx !== "slam" ? {} : fxStyle(fx, p, origin, box, inline);
  if (inline) {
    // inline pieces scale around their own centre unless an origin is given
    return <div style={{ position: "relative", ...style, transformOrigin: origin ? `${origin[0]}px ${origin[1]}px` : "50% 50%" }}>{children}</div>;
  }
  return <div data-layer-type="reveal" style={{ position: "absolute", left: 0, top: 0, ...(panel ? { width: panel.w, height: panel.h } : { right: 0, bottom: 0 }), pointerEvents: "none", ...style }}>{children}</div>;
};

/** Same, for elements inside an existing <svg> (transform in svg units). */
export const BeatG: React.FC<Omit<BeatProps, "inline" | "box" | "wipeSec">> = ({ at, fx = "pop", origin = [0, 0], children }) => {
  const p = useReveal(at, fx);
  if (p <= 0) {
    return null;
  }
  const [ox, oy] = origin;
  const o = Math.min(1, p * 1.6);
  const tf =
    fx === "pop"
      ? `translate(${ox} ${oy}) scale(${0.55 + 0.45 * p}) translate(${-ox} ${-oy})`
      : fx === "slam"
        ? `translate(${ox} ${oy}) scale(${interpolate(p, [0, 1], [2.6, 1])}) translate(${-ox} ${-oy})`
        : fx === "rise"
          ? `translate(0 ${(1 - p) * 46})`
          : fx === "drop"
            ? `translate(0 ${-(1 - p) * 70})`
            : fx === "left"
              ? `translate(${-(1 - p) * 90} 0)`
              : fx === "right"
                ? `translate(${(1 - p) * 90} 0)`
                : undefined;
  return (
    <g opacity={fx === "fade" ? p : o} transform={tf}>
      {children}
    </g>
  );
};
