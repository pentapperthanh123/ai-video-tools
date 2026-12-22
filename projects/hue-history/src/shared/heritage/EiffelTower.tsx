import React from "react";
import { C, STROKE } from "../tokens";

/** Eiffel Tower (1889) — comic 2D with lattice bracing, first-level arch, 3 platforms, antenna. viewBox 0 0 220 460. */
export const EiffelTower: React.FC<{ readonly height: number; readonly color?: string; readonly id: string }> = ({ height, color = "#8E6E4E", id }) => {
  const w = (height / 460) * 220;
  // leg outline (left half mirrored)
  const leftLeg = "M110 30 C104 120 92 200 70 270 C56 320 38 380 14 450 L56 450 C66 410 80 380 110 372";
  const rightLeg = "M110 30 C116 120 128 200 150 270 C164 320 182 380 206 450 L164 450 C154 410 140 380 110 372";
  const lattice: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const y = 60 + i * 24;
    const spread = 6 + Math.pow(i / 15, 1.6) * 92;
    lattice.push(<line key={`h${i}`} x1={110 - spread} y1={y} x2={110 + spread} y2={y} stroke={C.ink} strokeWidth="1.8" opacity="0.7" />);
    const spread2 = 6 + Math.pow((i + 1) / 15, 1.6) * 92;
    lattice.push(<line key={`a${i}`} x1={110 - spread} y1={y} x2={110 - spread2 * 0.35} y2={y + 24} stroke={C.ink} strokeWidth="1.5" opacity="0.6" />);
    lattice.push(<line key={`b${i}`} x1={110 + spread} y1={y} x2={110 + spread2 * 0.35} y2={y + 24} stroke={C.ink} strokeWidth="1.5" opacity="0.6" />);
  }
  return (
    <svg width={w} height={height} viewBox="0 0 220 460" style={{ overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={`${leftLeg} L110 30 Z`} />
          <path d={`${rightLeg} L110 30 Z`} />
        </clipPath>
      </defs>
      <path d={`${leftLeg} L110 30 Z`} fill={color} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <path d={`${rightLeg} L110 30 Z`} fill="#6E5238" stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-clip)`}>{lattice}</g>
      {/* first-level decorative arch */}
      <path d="M44 400 C70 330 150 330 176 400" fill="none" stroke={C.ink} strokeWidth={STROKE.main} />
      <path d="M44 400 C70 330 150 330 176 400" fill="none" stroke={color} strokeWidth="2" />
      {/* platforms */}
      <rect x="40" y="300" width="140" height="16" fill={color} stroke={C.ink} strokeWidth="4" />
      {Array.from({ length: 13 }).map((_, i) => (
        <line key={i} x1={46 + i * 10.5} y1="300" x2={46 + i * 10.5} y2="316" stroke={C.ink} strokeWidth="1.5" />
      ))}
      <rect x="74" y="190" width="72" height="12" fill={color} stroke={C.ink} strokeWidth="3.5" />
      <rect x="96" y="70" width="28" height="12" fill={color} stroke={C.ink} strokeWidth="3" />
      {/* top & antenna */}
      <path d="M102 70 L110 18 L118 70 Z" fill="#6E5238" stroke={C.ink} strokeWidth="3" />
      <line x1="110" y1="18" x2="110" y2="0" stroke={C.ink} strokeWidth="3.5" />
    </svg>
  );
};
