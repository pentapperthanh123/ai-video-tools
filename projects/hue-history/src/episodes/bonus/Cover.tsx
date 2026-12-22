import React from "react";
import {
  At,
  Backdrop,
  C,
  Cloud,
  DashedArrow,
  DossierCard,
  EiffelTower,
  Field,
  Hl,
  MascotAnchor,
  NotEqual,
  PanelSvg,
  PaperDefs,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  Tint,
  TruongTienBridge,
} from "../../shared";

/** Recipe: cover_split_myth — Eiffel (myth) vs Trường Tiền (fact), diagonal split + "≠". */
export const Ep01Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01"
    badge="HỒ SƠ 1897 · 1937"
    titleSize={92}
    title={
      <>
        <Tint>CẦU TRƯỜNG TIỀN</Tint>
        <br />
        <span style={{ fontSize: 70 }}>có phải của</span> <Hl>EIFFEL?</Hl>
      </>
    }
  >
    {/* L1+L2: Huế side (river, embankments, phượng, lamps, sampan) */}
    <Backdrop gid="e1c" horizon={875} reflections={[{ x: 492, w: 860 }]} boat={{ x: 640, y: 1110, s: 0.85 }} />
    {/* L1: Paris side (sepia) clipped to top-left triangle */}
    <PanelSvg>
      <PaperDefs id="e1cp" />
      <defs>
        <clipPath id="e1c-paris">
          <path d="M0 0 L984 0 L0 900 Z" />
        </clipPath>
        <linearGradient id="e1c-sep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3D3B4" />
          <stop offset="1" stopColor="#F3E6CC" />
        </linearGradient>
      </defs>
      <g clipPath="url(#e1c-paris)">
        <rect width="984" height="900" fill="url(#e1c-sep)" />
        <rect width="984" height="900" fill="url(#e1cp-halftone)" opacity="0.6" />
        <Cloud x={380} y={40} s={0.9} hid="e1cp" />
        <Cloud x={590} y={120} s={0.7} hid="e1cp" />
        {/* Paris rooftops + Seine strip */}
        <path d="M0 640 L40 640 L40 600 L70 580 L100 600 L100 560 L140 560 L140 610 L190 610 L190 590 L230 570 L270 590 L270 640 L330 640 L330 600 L380 600 L380 640 L460 640 L460 660 L0 660 Z" fill="#C9B79A" stroke={C.ink} strokeWidth="3" opacity="0.8" />
        <rect x="0" y="660" width="984" height="70" fill="#9DA79E" stroke={C.ink} strokeWidth="3" opacity="0.9" />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M${i * 70 + 10} 695 q14 -6 28 0 t28 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
        ))}
      </g>
      {/* torn diagonal border in gold */}
      <path d="M-10 909 L994 -9" stroke={C.ink} strokeWidth="26" />
      <path d="M-10 909 L994 -9" stroke={C.gold} strokeWidth="14" />
      <path d="M-10 909 L994 -9" stroke={C.ink} strokeWidth="2" strokeDasharray="10 12" />
    </PanelSvg>

    {/* L3: hero subjects */}
    <At x={40} y={110}>
      <EiffelTower height={560} id="e1c-eif" />
    </At>
    <At x={0} y={660}>
      <TruongTienBridge width={984} id="e1c-br" paint="silver" balconies walkways />
    </At>
    <At x={52} y={638}>
      <Tag size={22} rotate={-3}>PARIS · 1889</Tag>
    </At>
    <At x={664} y={592}>
      <Tag size={20} color={C.silverLight} rotate={2}>6 NHỊP · 12 VÀI</Tag>
    </At>

    {/* L4: info props */}
    <At x={398} y={258}>
      <NotEqual size={170} />
    </At>
    <At x={540} y={136} rotate={2}>
      <DossierCard w={380} title="HỒ SƠ 1897" attach={["clip"]} padding="12px 18px">
        <Field k="Trúng thầu" size={30}>
          Schneider
        </Field>
        <Field size={30}>& Letellier</Field>
      </DossierCard>
    </At>
    <At x={636} y={376} rotate={-2}>
      <DossierCard w={250} title="HỒ SƠ 1937" tabColor={C.silver} attach={["pin"]} padding="12px 18px" shadow={C.terracotta}>
        <Field k="Trùng tu" size={28}>
          SAEE
        </Field>
        <Field size={20} color={C.indigoSoft}>
          (hậu duệ hãng Eiffel)
        </Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <DashedArrow from={[592, 300]} to={[560, 772]} bend={-20} color={C.stampGreen} />
      <DashedArrow from={[652, 520]} to={[700, 772]} bend={14} color={C.terracotta} />
    </PanelSvg>
    <At x={186} y={890}>
      <Stamp id="e1c-st" text="KHÔNG PHẢI GỐC!" size={60} rotate={-7} />
    </At>

    {/* L5: mascot + speech bubble */}
    <MascotAnchor id="bonus-c-mascot" anchorMode="bottom_bust" dockY={1280} x={686} pose="magnifying_glass" height={310} flip />
    <At x={196} y={34}>
      <SpeechBubble w={300} tail="bottom-left" size={34}>
        Eiffel xây <span style={{ color: C.terracotta }}>thiệt</span> hông?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
