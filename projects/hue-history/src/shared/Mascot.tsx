import React from "react";
import { C, STROKE } from "./tokens";

/**
 * "Mèo Mệ" — the channel mascot (LOCKED design, see references/style_guide.md §5).
 * Cream cat, nón lá with chin strap, áo dài ngũ thân tím than (stand collar, diagonal
 * placket with 5 brass buttons, side slits, front & back panels), white trousers, curled tail.
 * Six poses only. Static (no frame dependency) so stills are deterministic.
 */
export type MascotPose =
  | "neutral"
  | "surprised"
  | "magnifying_glass"
  | "pointing"
  | "reading_archive"
  | "shrug_question";

export const MASCOT_POSES: readonly MascotPose[] = [
  "neutral",
  "surprised",
  "magnifying_glass",
  "pointing",
  "reading_archive",
  "shrug_question",
];

type Props = {
  readonly pose?: MascotPose;
  readonly height?: number; // rendered height in px (width = 0.75 * height)
  readonly flip?: boolean;
  readonly folderLabel?: string; // reading_archive prop label (e.g. "1897")
  readonly style?: React.CSSProperties;
};

const S = STROKE.main;
const FUR = C.skin;

const Sleeve: React.FC<{ readonly d: string }> = ({ d }) => (
  <path d={d} fill="none" stroke={C.ink} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
);

/** Arm = ink outline stroke + indigo inner stroke + paw circle. */
const Arm: React.FC<{ readonly d: string; readonly paw: [number, number] }> = ({ d, paw }) => (
  <g>
    <Sleeve d={d} />
    <path d={d} fill="none" stroke={C.indigo} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={paw[0]} cy={paw[1]} r={12} fill={FUR} stroke={C.ink} strokeWidth={S - 1} />
  </g>
);

const Body: React.FC = () => (
  <g>
    {/* tail */}
    <path d="M78 262 C30 268 18 226 40 206 C52 196 66 204 60 216" fill="none" stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
    <path d="M78 262 C30 268 18 226 40 206 C52 196 66 204 60 216" fill="none" stroke={FUR} strokeWidth={11} strokeLinecap="round" />
    {/* trousers */}
    <path d="M92 262 L88 306 L114 306 L120 270 L126 306 L152 306 L148 262 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
    {/* feet */}
    <ellipse cx="100" cy="310" rx="17" ry="8" fill={C.terracotta} stroke={C.ink} strokeWidth={S - 1} />
    <ellipse cx="140" cy="310" rx="17" ry="8" fill={C.terracotta} stroke={C.ink} strokeWidth={S - 1} />
    {/* back panel (tà sau) peeking behind */}
    <path d="M84 214 C80 240 78 266 74 292 L104 292 L104 214 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth={S - 1} strokeLinejoin="round" />
    <path d="M156 214 C160 240 162 266 166 292 L136 292 L136 214 Z" fill={C.indigoSoft} stroke={C.ink} strokeWidth={S - 1} strokeLinejoin="round" />
    {/* bodice + front panel (tà trước) */}
    <path
      d="M88 158 C96 150 144 150 152 158 C162 176 160 200 156 216 L150 216 C152 244 150 270 146 296 L94 296 C90 270 88 244 90 216 L84 216 C80 200 78 176 88 158 Z"
      fill={C.indigo}
      stroke={C.ink}
      strokeWidth={S}
      strokeLinejoin="round"
    />
    {/* side slits */}
    <line x1="90" y1="216" x2="84" y2="216" stroke={C.ink} strokeWidth={S - 1} />
    <line x1="150" y1="216" x2="156" y2="216" stroke={C.ink} strokeWidth={S - 1} />
    {/* stand collar */}
    <path d="M104 146 L136 146 L138 160 L102 160 Z" fill={C.indigo} stroke={C.ink} strokeWidth={S - 1} strokeLinejoin="round" />
    {/* diagonal placket (vạt chéo) + 5 brass buttons */}
    <path d="M120 160 C134 166 146 176 150 192 L152 214" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
    {[
      [124, 160],
      [136, 168],
      [146, 180],
      [150, 196],
      [151, 210],
    ].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="4" fill={C.gold} stroke={C.ink} strokeWidth="2" />
    ))}
    {/* subtle fold shading */}
    <path d="M100 230 C102 256 102 276 100 294" fill="none" stroke={C.ink} strokeWidth="2" opacity="0.35" />
    <path d="M132 230 C134 256 136 276 138 294" fill="none" stroke={C.ink} strokeWidth="2" opacity="0.35" />
  </g>
);

const Head: React.FC<{ readonly face: "smile" | "wow" | "focus" | "read" | "puzzled" | "talk" }> = ({ face }) => (
  <g>
    {/* ears */}
    <path d="M78 84 L72 40 L106 62 Z" fill={FUR} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
    <path d="M162 84 L168 40 L134 62 Z" fill={FUR} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
    <path d="M82 74 L80 52 L98 64 Z" fill={C.terracottaSoft} opacity="0.7" />
    <path d="M158 74 L160 52 L142 64 Z" fill={C.terracottaSoft} opacity="0.7" />
    {/* head */}
    <ellipse cx="120" cy="104" rx="52" ry="46" fill={FUR} stroke={C.ink} strokeWidth={S} />
    {/* cheeks */}
    <ellipse cx="88" cy="118" rx="9" ry="5" fill={C.terracottaSoft} opacity="0.55" />
    <ellipse cx="152" cy="118" rx="9" ry="5" fill={C.terracottaSoft} opacity="0.55" />
    {/* whiskers */}
    <path d="M70 112 L50 108 M70 120 L50 122 M170 112 L190 108 M170 120 L190 122" stroke={C.ink} strokeWidth="2.5" strokeLinecap="round" />
    {/* eyes */}
    {face === "wow" ? (
      <>
        <circle cx="102" cy="102" r="10" fill="#fff" stroke={C.ink} strokeWidth="3.5" />
        <circle cx="138" cy="102" r="10" fill="#fff" stroke={C.ink} strokeWidth="3.5" />
        <circle cx="102" cy="103" r="4.5" fill={C.ink} />
        <circle cx="138" cy="103" r="4.5" fill={C.ink} />
      </>
    ) : face === "read" ? (
      <>
        <path d="M94 106 Q102 112 110 106" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M130 106 Q138 112 146 106" fill="none" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      </>
    ) : face === "focus" ? (
      <>
        <circle cx="102" cy="102" r="5.5" fill={C.ink} />
        <path d="M130 100 L146 100" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M92 88 L110 92" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ) : face === "puzzled" ? (
      <>
        <circle cx="102" cy="104" r="5.5" fill={C.ink} />
        <circle cx="138" cy="104" r="5.5" fill={C.ink} />
        <path d="M92 90 L110 86" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M130 84 L148 92" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="102" cy="102" r="6" fill={C.ink} />
        <circle cx="138" cy="102" r="6" fill={C.ink} />
        <circle cx="104" cy="100" r="2" fill="#fff" />
        <circle cx="140" cy="100" r="2" fill="#fff" />
      </>
    )}
    {/* nose + mouth */}
    <path d="M116 114 L124 114 L120 119 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
    {face === "wow" ? (
      <ellipse cx="120" cy="131" rx="8" ry="10" fill={C.terracotta} stroke={C.ink} strokeWidth="3.5" />
    ) : face === "puzzled" ? (
      <path d="M110 130 Q116 126 122 130 T134 130" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
    ) : face === "talk" ? (
      <path d="M108 124 Q120 140 132 124 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    ) : (
      <path d="M110 122 Q115 128 120 122 Q125 128 130 122" fill="none" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
    )}
  </g>
);

const NonLa: React.FC = () => (
  <g transform="rotate(-6 120 60)">
    <path d="M120 6 L28 76 C70 88 170 88 212 76 Z" fill={C.goldSoft} stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
    {[0.3, 0.5, 0.7, 0.88].map((t, i) => {
      const y = 6 + t * 74;
      const half = t * 92;
      return <path key={i} d={`M${120 - half} ${y} Q120 ${y + 6} ${120 + half} ${y}`} fill="none" stroke="#9C7E45" strokeWidth="2.5" />;
    })}
    <path d="M120 6 L72 78" stroke="#9C7E45" strokeWidth="2" opacity="0.6" />
    <path d="M120 6 L160 80" stroke="#9C7E45" strokeWidth="2" opacity="0.6" />
    <path d="M30 76 C70 88 170 88 210 76" fill="none" stroke={C.ink} strokeWidth="3" />
  </g>
);

const Magnifier: React.FC = () => (
  <g>
    <line x1="196" y1="164" x2="222" y2="200" stroke={C.terracotta} strokeWidth="12" strokeLinecap="round" />
    <line x1="196" y1="164" x2="222" y2="200" stroke={C.ink} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
    <circle cx="180" cy="140" r="30" fill="#DDF0F4" fillOpacity="0.75" stroke={C.ink} strokeWidth={S + 1} />
    <circle cx="180" cy="140" r="30" fill="none" stroke={C.gold} strokeWidth="3" />
    <path d="M164 128 Q170 118 182 116" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
  </g>
);

const Folder: React.FC<{ readonly label?: string }> = ({ label }) => (
  <g transform="rotate(-4 120 210)">
    <path d="M60 176 L118 186 L118 252 L60 242 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={S - 1} strokeLinejoin="round" />
    <path d="M180 176 L122 186 L122 252 L180 242 Z" fill={C.paperCard} stroke={C.ink} strokeWidth={S - 1} strokeLinejoin="round" />
    <path d="M56 172 L120 184 L184 172 L184 248 L120 260 L56 248 Z" fill="none" stroke={C.ink} strokeWidth={S} strokeLinejoin="round" />
    {[198, 210, 222].map((y) => (
      <line key={y} x1="70" y1={y - 6} x2="110" y2={y + 1} stroke={C.ink} strokeWidth="2.5" opacity="0.55" />
    ))}
    <rect x="132" y="196" width="40" height="30" fill={C.paperShade} stroke={C.ink} strokeWidth="2.5" />
    {label ? (
      <text x="152" y="241" textAnchor="middle" fontSize="15" fontWeight="900" fill={C.terracotta} fontFamily="inherit">
        {label}
      </text>
    ) : null}
  </g>
);

export const Mascot: React.FC<Props> = ({ pose = "neutral", height = 320, flip = false, folderLabel, style }) => {
  const face =
    pose === "surprised" ? "wow" : pose === "magnifying_glass" ? "focus" : pose === "reading_archive" ? "read" : pose === "shrug_question" ? "puzzled" : pose === "pointing" ? "talk" : "smile";
  return (
    <svg
      width={height * 0.75}
      height={height}
      viewBox="0 0 240 320"
      style={{ overflow: "visible", ...style }}
    >
      <g transform={flip ? "translate(240 0) scale(-1 1)" : undefined}>
      {/* soft contact shadow */}
      <ellipse cx="120" cy="314" rx="62" ry="9" fill={C.ink} opacity="0.18" />
      <Body />
      {/* arms per pose */}
      {pose === "neutral" ? (
        <>
          <Arm d="M92 168 C78 190 76 214 80 232" paw={[80, 234]} />
          <Arm d="M148 168 C162 190 164 214 160 232" paw={[160, 234]} />
        </>
      ) : null}
      {pose === "surprised" ? (
        <>
          <Arm d="M92 168 C70 160 62 140 66 120" paw={[66, 118]} />
          <Arm d="M148 168 C170 160 178 140 174 120" paw={[174, 118]} />
        </>
      ) : null}
      {pose === "magnifying_glass" ? (
        <>
          <Arm d="M92 168 C78 190 80 210 92 224" paw={[94, 226]} />
          <Arm d="M148 168 C170 176 186 176 198 168" paw={[200, 166]} />
        </>
      ) : null}
      {pose === "pointing" ? (
        <>
          <Arm d="M92 168 C76 184 78 204 96 212" paw={[98, 212]} />
          <Arm d="M148 166 C176 150 200 136 222 122" paw={[224, 120]} />
          <path d="M228 116 L246 104" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
          <path d="M228 116 L246 104" stroke={FUR} strokeWidth="4" strokeLinecap="round" />
        </>
      ) : null}
      {pose === "reading_archive" ? (
        <>
          <Folder label={folderLabel} />
          <Arm d="M92 168 C76 184 70 204 62 214" paw={[62, 214]} />
          <Arm d="M148 168 C164 184 170 204 178 214" paw={[178, 214]} />
        </>
      ) : null}
      {pose === "shrug_question" ? (
        <>
          <Arm d="M92 168 C70 176 54 170 42 154" paw={[40, 152]} />
          <Arm d="M148 168 C170 176 186 170 198 154" paw={[200, 152]} />
        </>
      ) : null}
      {/* chin strap (quai nón): behind the head, visible only under the chin */}
      <path d="M70 80 C66 130 100 158 120 158 C140 158 174 130 170 80" fill="none" stroke={C.terracotta} strokeWidth="3.5" />
      <Head face={face} />
      <NonLa />
      {pose === "magnifying_glass" ? <Magnifier /> : null}
      {pose === "surprised" ? (
        <g stroke={C.terracotta} strokeWidth="6" strokeLinecap="round">
          <line x1="30" y1="40" x2="14" y2="24" />
          <line x1="22" y1="70" x2="2" y2="66" />
          <line x1="210" y1="40" x2="226" y2="24" />
          <line x1="218" y1="70" x2="238" y2="66" />
        </g>
      ) : null}
      </g>
      {pose === "shrug_question" ? (
        <text x={flip ? 6 : 188} y="34" fontSize="54" fontWeight="900" fill={C.terracotta} stroke={C.ink} strokeWidth="3" paintOrder="stroke">
          ?
        </text>
      ) : null}
    </svg>
  );
};
