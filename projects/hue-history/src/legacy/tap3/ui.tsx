import React from "react";
import { C, FONT_BODY } from "../../shared";

/** Inline numbered disc (avoids relying on ①..⑧ glyphs in the web font). */
export const NB: React.FC<{ readonly n: number | string; readonly size?: number; readonly bg?: string; readonly color?: string }> = ({
  n,
  size = 1,
  bg = C.terracotta,
  color = C.paper,
}) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: `${1.05 * size}em`,
      height: `${1.05 * size}em`,
      borderRadius: "50%",
      backgroundColor: bg,
      color,
      border: `0.07em solid ${C.ink}`,
      fontFamily: FONT_BODY,
      fontWeight: 900,
      fontSize: `${0.62 * size}em`,
      lineHeight: 1,
      verticalAlign: "0.12em",
      marginRight: "0.18em",
      boxSizing: "border-box",
    }}
  >
    <span style={{ fontSize: "1.25em" }}>{n}</span>
  </span>
);

/** Small fact line used inside DossierCards. */
export const Line: React.FC<{ readonly children: React.ReactNode; readonly size?: number; readonly color?: string; readonly weight?: number }> = ({
  children,
  size = 24,
  color = C.ink,
  weight = 800,
}) => <div style={{ fontFamily: FONT_BODY, fontSize: size, fontWeight: weight, color, lineHeight: 1.22 }}>{children}</div>;
