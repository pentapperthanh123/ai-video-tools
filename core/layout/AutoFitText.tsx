import React, { useMemo } from "react";
import { useFontsReady } from "../fonts/FontRegistry";

/**
 * Largest font size at which `text` (wrapped on spaces, NBSP keeps words together) fits a box.
 * Measures with a 2D canvas AFTER FontRegistry.waitUntilReady(), otherwise fallback-font metrics give wrong
 * sizes. @remotion/layout-utils (fitText/fillTextBox) is not installed in this repo; this is the same
 * technique with the browser API, plus multi-line + border handling. Swap it in here if it gets added.
 */
export type FitInput = {
  readonly text: string;
  readonly fontFamily: string;
  readonly fontWeight: string | number;
  readonly maxWidth: number;
  readonly maxHeight: number;
  readonly lineHeight?: number;
  readonly minPx?: number;
  readonly maxPx?: number;
  readonly maxLines?: number;
  readonly letterSpacingEm?: number;
};

export type FitResult = { readonly fontSize: number; readonly lines: readonly string[]; readonly overflow: boolean };

export const wrapLines = (text: string, maxWidth: number, measure: (s: string) => number): string[] => {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ").filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
};

/** Pure fit given a measure(text, sizePx) function (testable without a browser). */
export const fitTextWith = (input: FitInput, measure: (s: string, sizePx: number) => number): FitResult => {
  const { text, maxWidth, maxHeight, lineHeight = 1.25, minPx = 12, maxPx = 400, maxLines = 99 } = input;
  const attempt = (size: number) => {
    const lines = wrapLines(text, maxWidth, (s) => measure(s, size));
    const fits = lines.length <= maxLines && lines.length * size * lineHeight <= maxHeight && lines.every((l) => measure(l, size) <= maxWidth);
    return { lines, fits };
  };
  let lo = minPx;
  let hi = maxPx;
  let best = { size: minPx, ...attempt(minPx) };
  if (best.fits) {
    for (let i = 0; i < 24 && hi - lo > 0.25; i++) {
      const mid = (lo + hi) / 2;
      const a = attempt(mid);
      if (a.fits) {
        best = { size: mid, ...a };
        lo = mid;
      } else hi = mid;
    }
  }
  return { fontSize: Math.floor(best.size * 4) / 4, lines: best.lines, overflow: !best.fits };
};

const canvasMeasure = (fontFamily: string, fontWeight: string | number, letterSpacingEm: number) => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("AutoFitText: 2D canvas not available");
  return (s: string, size: number): number => {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    return ctx.measureText(s).width + letterSpacingEm * size * Math.max(0, [...s].length - 1);
  };
};

export type AutoFitTextProps = {
  readonly text: string;
  readonly width: number;
  readonly height: number;
  readonly fontFamily: string;
  readonly fontWeight?: string | number;
  readonly color: string;
  readonly align?: "left" | "center" | "right";
  readonly valign?: "top" | "center" | "bottom";
  readonly lineHeight?: number;
  readonly minPx?: number;
  readonly maxPx?: number;
  readonly maxLines?: number;
  readonly letterSpacingEm?: number;
  readonly uppercase?: boolean;
  /** Border drawn as `outline` (outside the box) so it never eats the text area (box-sizing: border-box). */
  readonly borderPx?: number;
  readonly borderColor?: string;
  readonly paddingPx?: number;
  readonly background?: string;
  readonly radius?: number;
  readonly textStroke?: { readonly width: number; readonly color: string };
  readonly qa?: Record<string, string>;
  readonly style?: React.CSSProperties;
};

export const AutoFitText: React.FC<AutoFitTextProps> = (props) => {
  const { text, width, height, fontFamily, fontWeight = 700, color, align = "center", valign = "center", lineHeight = 1.25, minPx, maxPx, maxLines, letterSpacingEm = 0, uppercase, borderPx = 0, borderColor, paddingPx = 0, background, radius, textStroke, qa, style } = props;
  const ready = useFontsReady();
  const shown = uppercase ? text.toLocaleUpperCase("vi") : text;
  const fit = useMemo<FitResult | null>(() => {
    if (!ready) return null;
    return fitTextWith(
      { text: shown, fontFamily, fontWeight, maxWidth: Math.max(1, width - 2 * paddingPx), maxHeight: Math.max(1, height - 2 * paddingPx), lineHeight, minPx, maxPx, maxLines, letterSpacingEm },
      canvasMeasure(fontFamily, fontWeight, letterSpacingEm),
    );
  }, [ready, shown, fontFamily, fontWeight, width, height, paddingPx, lineHeight, minPx, maxPx, maxLines, letterSpacingEm]);
  return (
    <div
      {...(qa ?? {})}
      data-text-overflow={fit?.overflow ? "true" : undefined}
      style={{
        position: "absolute",
        width,
        height,
        boxSizing: "border-box",
        padding: paddingPx,
        display: "flex",
        flexDirection: "column",
        justifyContent: valign === "top" ? "flex-start" : valign === "bottom" ? "flex-end" : "center",
        alignItems: align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center",
        outline: borderPx ? `${borderPx}px solid ${borderColor ?? color}` : undefined,
        background,
        borderRadius: radius,
        ...style,
      }}
    >
      {fit?.lines.map((line, i) => (
        <span
          key={i}
          style={{
            whiteSpace: "pre",
            fontFamily,
            fontWeight,
            fontSize: fit.fontSize,
            lineHeight,
            letterSpacing: letterSpacingEm ? `${letterSpacingEm}em` : undefined,
            color,
            WebkitTextStroke: textStroke ? `${textStroke.width}px ${textStroke.color}` : undefined,
            paintOrder: textStroke ? "stroke fill" : undefined,
          }}
        >
          {line}
        </span>
      ))}
    </div>
  );
};
