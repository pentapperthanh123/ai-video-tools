import React from "react";
import type { ThemeTokens } from "@core/contracts/theme";

export type RoleGroup =
  | "scholar_researcher"
  | "historian_classic"
  | "engineer_architect"
  | "monk_clergy"
  | "artisan_folk"
  | "monarch_official"
  | "chronicler_book";

/** Theme palette → the named tints the icon drawings use (works with any theme). */
const tints = (t: ThemeTokens) => {
  const p = t.palette;
  return {
    gold: p.accent,
    goldSoft: p.accentSoft,
    indigo: p.primary,
    indigoSoft: p.inkMuted,
    ink: p.ink,
    leaf: p.foliage ?? p.positive,
    paper: p.canvas,
    paperCard: p.surface,
    paperDeep: p.surfaceAlt,
    silverLight: p.surfaceShade,
    skin: p.highlight,
    terracotta: p.secondary,
  };
};

const roleBg = (role: RoleGroup, C: ReturnType<typeof tints>): string =>
  ({
    scholar_researcher: C.goldSoft,
    historian_classic: C.paperDeep,
    engineer_architect: C.silverLight,
    monk_clergy: C.paperDeep,
    artisan_folk: C.goldSoft,
    monarch_official: C.paperCard,
    chronicler_book: C.silverLight,
  })[role] ?? C.goldSoft;

/**
 * Neutral layered 2D comic role icon pack (Fallback Step 3).
 * Never attempts to fabricate photorealistic likenesses of living people.
 */
export const RoleAvatar: React.FC<{ readonly theme: ThemeTokens; readonly role: RoleGroup; readonly size?: number }> = ({ theme, role, size = 86 }) => {
  const C = tints(theme);
  const STROKE = theme.stroke;
  const bg = roleBg(role, C);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block" }}>
      <rect width="100" height="100" fill={bg} />
      {/* subtle diagonal comic hatching background */}
      <path d="M-10 30 L30 -10 M-10 60 L60 -10 M40 110 L110 40 M70 110 L110 70" stroke={C.ink} strokeWidth="2" opacity="0.1" />

      {role === "scholar_researcher" ? (
        <g>
          {/* Open book + glasses + nib */}
          <path d="M16 74 L48 68 L48 34 L18 40 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
          <path d="M84 74 L52 68 L52 34 L82 40 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} strokeLinejoin="round" />
          <line x1="25" y1="48" x2="42" y2="45" stroke={C.indigoSoft} strokeWidth="3" strokeLinecap="round" />
          <line x1="25" y1="57" x2="42" y2="54" stroke={C.indigoSoft} strokeWidth="3" strokeLinecap="round" />
          <line x1="58" y1="45" x2="75" y2="48" stroke={C.indigoSoft} strokeWidth="3" strokeLinecap="round" />
          <circle cx="34" cy="24" r="10" fill={C.paper} stroke={C.ink} strokeWidth="3.5" />
          <circle cx="66" cy="24" r="10" fill={C.paper} stroke={C.ink} strokeWidth="3.5" />
          <line x1="44" y1="24" x2="56" y2="24" stroke={C.ink} strokeWidth="3.5" />
          <path d="M62 72 L78 50 L85 55 L69 77 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
        </g>
      ) : null}

      {role === "engineer_architect" ? (
        <g>
          {/* Drafting compass + steel truss triangle */}
          <path d="M14 78 L50 22 L86 78 Z" fill="none" stroke={C.indigo} strokeWidth="6" strokeLinejoin="round" />
          <path d="M30 78 L50 48 L70 78 M50 22 L50 78" fill="none" stroke={C.terracotta} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="20" r="8" fill={C.gold} stroke={C.ink} strokeWidth="3.5" />
          <rect x="20" y="76" width="60" height="10" rx="3" fill={C.paperCard} stroke={C.ink} strokeWidth="3.5" />
        </g>
      ) : null}

      {role === "historian_classic" ? (
        <g>
          {/* Bamboo/paper scroll + brush */}
          <rect x="24" y="20" width="52" height="60" rx="6" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} />
          <rect x="18" y="16" width="64" height="10" rx="5" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
          <rect x="18" y="74" width="64" height="10" rx="5" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
          <line x1="34" y1="36" x2="66" y2="36" stroke={C.indigo} strokeWidth="4" strokeLinecap="round" />
          <line x1="34" y1="48" x2="66" y2="48" stroke={C.indigoSoft} strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="60" x2="56" y2="60" stroke={C.indigoSoft} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : null}

      {role === "monk_clergy" ? (
        <g>
          {/* Stylized lotus + dharma silhouette */}
          <path d="M50 20 C60 36 62 56 50 70 C38 56 40 36 50 20 Z" fill={C.paperCard} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M50 70 C30 66 20 48 24 34 C36 42 44 54 50 70 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M50 70 C70 66 80 48 76 34 C64 42 56 54 50 70 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <ellipse cx="50" cy="76" rx="30" ry="7" fill={C.leaf} stroke={C.ink} strokeWidth="3" />
        </g>
      ) : null}

      {role === "artisan_folk" ? (
        <g>
          {/* Heritage scroll + flower medallion */}
          <circle cx="50" cy="48" r="26" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} />
          <circle cx="50" cy="48" r="14" fill={C.gold} stroke={C.ink} strokeWidth="3" />
          <path d="M36 74 L50 64 L64 74 L60 88 L40 88 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
        </g>
      ) : null}

      {role === "monarch_official" ? (
        <g>
          {/* Royal seal crest & robe collar silhouette (faceless) */}
          <path d="M22 86 C24 62 36 52 50 52 C64 52 76 62 78 86 Z" fill={C.indigo} stroke={C.ink} strokeWidth={STROKE.mid} />
          <path d="M40 54 L50 68 L60 54" fill="none" stroke={C.gold} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="36" r="15" fill={C.skin} stroke={C.ink} strokeWidth="3.5" />
          {/* khăn đóng */}
          <path d="M33 32 C34 18 66 18 67 32 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3.5" />
          <rect x="33" y="29" width="34" height="6" rx="2" fill={C.gold} stroke={C.ink} strokeWidth="2.5" />
        </g>
      ) : null}

      {role === "chronicler_book" ? (
        <g>
          {/* Thread-bound antique book + vertical Hán-Nôm column bars */}
          <rect x="22" y="16" width="56" height="68" rx="5" fill={C.paperCard} stroke={C.ink} strokeWidth={STROKE.mid} />
          <rect x="22" y="16" width="12" height="68" fill={C.indigo} stroke={C.ink} strokeWidth="3" />
          {[32, 48, 64].map((yy) => (
            <line key={yy} x1="22" y1={yy} x2="34" y2={yy} stroke={C.goldSoft} strokeWidth="2.5" />
          ))}
          <rect x="44" y="28" width="22" height="44" fill="none" stroke={C.terracotta} strokeWidth="3" />
          <line x1="55" y1="34" x2="55" y2="66" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ) : null}
    </svg>
  );
};

