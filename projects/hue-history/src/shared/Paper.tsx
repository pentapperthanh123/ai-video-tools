import React from "react";
import { AbsoluteFill } from "remotion";
import { C } from "./tokens";

/**
 * Reusable SVG <defs>: paper grain, halftone dots, hatch, distress mask.
 * Put <PaperDefs id="x"/> once inside any <svg>; reference with url(#x-grain) etc.
 * Filters are deterministic (fixed seed) so every render is identical.
 */
export const PaperDefs: React.FC<{ readonly id: string; readonly seed?: number }> = ({ id, seed = 7 }) => (
  <defs>
    <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0.5 -0.14" />
    </filter>
    <filter id={`${id}-rough`} x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed + 3} result="t" />
      <feDisplacementMap in="SourceGraphic" in2="t" scale="3" />
    </filter>
    <pattern id={`${id}-halftone`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
      <circle cx="4.5" cy="4.5" r="1.7" fill={C.ink} opacity="0.22" />
    </pattern>
    <pattern id={`${id}-halftone-lg`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <circle cx="7" cy="7" r="2.6" fill={C.ink} opacity="0.16" />
    </pattern>
    <pattern id={`${id}-hatch`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="10" stroke={C.ink} strokeWidth="2" opacity="0.28" />
    </pattern>
  </defs>
);

/** Full-frame cream paper with grain + faint halftone vignette (layer 0). */
export const PaperBackground: React.FC<{ readonly tone?: string }> = ({ tone = C.paper }) => (
  <AbsoluteFill style={{ backgroundColor: tone }}>
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" preserveAspectRatio="none">
      <PaperDefs id="bgp" seed={11} />
      <rect width="1080" height="1920" fill="#000" filter="url(#bgp-grain)" />
      <rect width="1080" height="1920" fill="url(#bgp-halftone-lg)" opacity="0.35" />
      <rect x="0" y="0" width="1080" height="1920" fill="none" stroke={C.paperShade} strokeWidth="40" opacity="0.5" />
    </svg>
  </AbsoluteFill>
);

/** Grain overlay for any box (absolute, pointer-less). */
export const GrainOverlay: React.FC<{ readonly opacity?: number; readonly seed?: number }> = ({ opacity = 1, seed = 5 }) => (
  <svg
    width="100%"
    height="100%"
    style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
    preserveAspectRatio="none"
  >
    <PaperDefs id={`go${seed}`} seed={seed} />
    <rect width="100%" height="100%" fill="#000" filter={`url(#go${seed}-grain)`} />
  </svg>
);
