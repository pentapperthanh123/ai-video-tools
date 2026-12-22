import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Field,
  Hl,
  Mascot,
  PaintBrush,
  PanelSvg,
  SceneLayout,
  SoundRings,
  SpeechBubble,
  Stamp,
  Tag,
  Tint,
  TruongTienBridge,
} from "../../../shared";
import { SteelFrameSign, bridgeGeo } from "../art";

/** VO 00:00–00:14 — 2026 sơn nhũ bạc mới tinh, nhưng khung sắt hai đầu vẫn ghi "TRÀNG TIỀN"; 3 lần gãy sập. */
const BR = { x: 22, y: 560, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);
const PORTAL_S = 0.2;

export const Ep02S00Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · MỞ ĐẦU"
    badge="CẦU TRƯỜNG TIỀN · 2026"
    titleSize={84}
    title={
      <>
        <Tint color={C.silverDark}>NHŨ BẠC</Tint> MỚI TINH…
        <br />
        <Hl>
          <span style={{ fontSize: 74 }}>VẪN “TRÀNG TIỀN”?</span>
        </Hl>
      </>
    }
  >
    <Backdrop gid="e2s0" horizon={g.water + 8} reflections={[{ x: 490, w: 760 }]} boat={{ x: 640, y: 1130, s: 0.8 }} clouds={[{ x: 380, y: 240, s: 0.8 }, { x: 40, y: 470, s: 0.7 }]} />

    {/* L3: gleaming silver bridge + the two end portals */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s0-br" paint="silver" crackSpans={[{ span: 4 }, { span: 5 }, { span: 6 }]} />
    </At>
    <PanelSvg>
      <SteelFrameSign x={g.pier(0) - 44} y={g.deck - 50} s={PORTAL_S} text="TRÀNG TIỀN" size={50} />
      <SteelFrameSign x={g.pier(6) - 44} y={g.deck - 50} s={PORTAL_S} text="TRÀNG TIỀN" size={50} />
      {/* zoom cone: top-right card ← right end portal */}
      <path d={`M430 330 L${g.pier(6) - 44} ${g.deck - 50} L${g.pier(6) + 44} ${g.deck - 50} L874 330 Z`} fill={C.goldSoft} opacity="0.35" />
      <path d={`M430 330 L${g.pier(6) - 44} ${g.deck - 50} M874 330 L${g.pier(6) + 44} ${g.deck - 50}`} stroke={C.ink} strokeWidth="3" strokeDasharray="10 8" />
      {/* shine on fresh paint */}
      {[2, 3].map((n) => (
        <g key={n} transform={`translate(${g.spanC(n)} ${g.archTop - 18})`}>
          <path d="M0 -18 L5 -5 L18 0 L5 5 L0 18 L-5 5 L-18 0 L-5 -5 Z" fill="#FFFFFF" stroke={C.ink} strokeWidth="2.5" />
        </g>
      ))}
      {/* bracket over the north half */}
      <path d={`M${g.spanL(4) + 4} ${g.water + 52} L${g.spanL(4) + 4} ${g.water + 70} L${g.spanR(6) - 4} ${g.water + 70} L${g.spanR(6) - 4} ${g.water + 52}`} fill="none" stroke={C.terracotta} strokeWidth="6" strokeLinejoin="round" />
      <SoundRings x={830} y={150} s={0.8} />
    </PanelSvg>

    {/* L4: zoom card on the steel portal board */}
    <At x={420} y={24} rotate={1.5}>
      <DossierCard w={460} title="ZOOM ĐẦU CẦU" tabColor={C.silver} attach={["tapeCorners"]} padding="8px 10px 10px">
        <svg width="436" height="232" viewBox="0 0 440 234">
          <SteelFrameSign x={0} y={0} text="TRÀNG TIỀN" size={50} />
        </svg>
        <div style={{ fontSize: 26, fontWeight: 900, color: C.terracotta, textAlign: "center", marginTop: -6 }}>VẪN GHI “TRÀNG TIỀN”?</div>
      </DossierCard>
    </At>

    <At x={22} y={34} rotate={-2}>
      <DossierCard w={360} title="2026" attach={["pin"]} padding="10px 16px">
        <Field size={30}>Sơn nhũ bạc mới</Field>
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <div style={{ width: 120, height: 34, borderRadius: 8, border: `4px solid ${C.ink}`, background: `linear-gradient(90deg, ${C.silverLight}, ${C.silver}, #FFFFFF, ${C.silver})` }} />
          <span style={{ fontSize: 20, fontWeight: 800, color: C.indigoSoft, alignSelf: "center" }}>áo cầu sáng rực</span>
        </div>
      </DossierCard>
    </At>
    <PanelSvg>
      <DashedArrow from={[330, 186]} to={[g.spanC(3) - 20, g.archTop - 10]} bend={-20} color={C.silverDark} />
    </PanelSvg>

    {/* 3 breaks — all on the north half */}
    <At x={g.spanL(4) - 60} y={g.water + 84}>
      <Stamp id="e2s0-st" text="3 LẦN GÃY SẬP" size={48} rotate={-5} />
    </At>
    <At x={g.spanL(4) - 20} y={g.water + 196}>
      <Tag size={24} color={C.paperCard} rotate={-2}>
        1904 · 1946 · 1968 — nửa bờ bắc
      </Tag>
    </At>

    {/* L5: mascot with paint brush, frozen mid-stroke */}
    <At x={60} y={372}>
      <Mascot pose="surprised" height={310} />
    </At>
    <PanelSvg>
      <PaintBrush x={96} y={540} s={0.72} rotate={-104} paint={C.silver} />
    </PanelSvg>
    <At x={318} y={420}>
      <SpeechBubble w={300} tail="left" size={30}>
        Ủa, sơn mới mà tên vẫn <span style={{ color: C.terracotta }}>lệch</span> hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
