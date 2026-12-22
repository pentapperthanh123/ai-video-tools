import React from "react";
import {
  At,
  Backdrop,
  BridgeSection,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  Mascot,
  PaintBrush,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  TruongTienBridge,
} from "../../../shared";
import { CheckBadge, HanoiLakeHint, MintFurnace, PorterFigure, Scissors, SteelFrameSign, bridgeGeo } from "../art";

/**
 * VO 02:10–02:48 — 4 "cái lạ" năm 1995: ① sơn lam xám ② cắt 10 bao lơn ③ 2 ống sắt: lòng xe 6,2 → 5,4 m
 * ④ biển "TRÀNG TIỀN" (giả thuyết nhầm với Tràng Tiền Hà Nội). Phan Thuận An: TRƯỜNG TIỀN = trường (xưởng) đúc tiền 1776,
 * tả ngạn, thời chúa Trịnh chiếm Phú Xuân. Tên: Thành Thái → Clémenceau → Nguyễn Hoàng → Trường Tiền.
 */
const BR = { x: 22, y: 236, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);

const ItemHead: React.FC<{ readonly n: number; readonly children: React.ReactNode; readonly size?: number }> = ({ n, children, size = 24 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <svg width="44" height="44" viewBox="0 0 56 56" style={{ flexShrink: 0 }}>
      <CheckBadge x={0} y={0} n={n} />
    </svg>
    <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: size, lineHeight: 1.1, color: C.ink }}>{children}</div>
  </div>
);

const NAMES = ["Thành Thái", "Clémenceau", "Nguyễn Hoàng", "Trường Tiền"];

export const Ep02S04BonCaiLa: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · HỒI 4"
    badge="KHÁNH THÀNH 1995"
    titleSize={84}
    title={
      <>
        1995: <Hl><span style={{ fontSize: 72 }}>4 “CÁI LẠ”</span></Hl>
        <br />
        <span style={{ display: "inline-block", marginTop: 12 }}>
          & BIỂN <span style={{ color: C.terracotta }}>TRÀNG TIỀN</span>
        </span>
      </>
    }
  >
    <Backdrop gid="e2s4" variant="dusk" horizon={g.water + 8} reflections={[{ x: 480, w: 700, color: C.lamXam }]} boat={{ x: 600, y: 1150, s: 0.75 }} clouds={[{ x: 400, y: 200, s: 0.6 }]} />

    {/* ① paint */}
    <At x={14} y={22} rotate={-1}>
      <DossierCard w={430} attach={["pin"]} padding="10px 14px">
        <ItemHead n={1}>Sơn nhũ bạc → lam xám</ItemHead>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <div style={{ width: 92, height: 40, borderRadius: 8, border: `4px solid ${C.ink}`, background: `linear-gradient(90deg, ${C.silverLight}, #FFFFFF, ${C.silver})` }} />
          <span style={{ fontSize: 30, fontWeight: 900, color: C.terracotta }}>→</span>
          <div style={{ width: 92, height: 40, borderRadius: 8, border: `4px solid ${C.ink}`, background: C.lamXam }} />
          <svg width="120" height="50" viewBox="0 0 220 80">
            <PaintBrush x={0} y={0} paint={C.lamXam} />
          </svg>
        </div>
        <Field size={17} color={C.indigoSoft}>
          màu lam xám nặng nề
        </Field>
      </DossierCard>
    </At>

    {/* ② balconies cut */}
    <At x={458} y={30} rotate={1}>
      <DossierCard w={418} attach={["clip"]} padding="10px 14px">
        <ItemHead n={2}>Cắt cả 10 bao lơn</ItemHead>
        <div style={{ height: 112 }} />
        <Field size={16} color={C.indigoSoft}>
          mất chỗ hóng gió, chỗ mệ gánh hàng trở vai
        </Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <Scissors x={480} y={96} s={0.72} rotate={-8} />
      <PorterFigure x={612} y={84} s={0.56} />
      {/* cut balcony pieces falling */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${740 + i * 36} ${110 + i * 26} l30 0 l-6 12 l-18 0 Z`} fill={C.paperCard} stroke={C.ink} strokeWidth="3" transform={`rotate(${i * 18 - 10} ${755 + i * 36} ${116 + i * 26})`} />
      ))}
    </PanelSvg>

    {/* L3: bridge 1995 — lam xám, no balconies */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s4-br" paint="lamxam" balconies={false} walkways />
    </At>
    <PanelSvg>
      {/* cut stubs at piers */}
      {[1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={g.pier(i) - 20} y={g.deck - 4} width="40" height="10" fill="none" stroke={C.terracotta} strokeWidth="3" strokeDasharray="5 4" />
        </g>
      ))}
      <DashedArrow from={[120, 176]} to={[g.spanC(1) + 10, g.archTop + 6]} bend={20} color={C.lamXam} width={4} />
      <DashedArrow from={[700, 222]} to={[g.pier(4) + 4, g.deck - 8]} bend={-16} color={C.terracotta} width={4} />
      <SteelFrameSign x={g.pier(6) - 44} y={g.deck - 50} s={0.2} text="TRÀNG TIỀN" size={50} />
    </PanelSvg>

    {/* name chain strip */}
    <At x={20} y={g.water + 40} w={860}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: FONT_BODY }}>
        <span style={{ fontSize: 17, fontWeight: 800, color: C.paperCard, background: C.indigo, border: `3px solid ${C.ink}`, borderRadius: 8, padding: "3px 8px" }}>Tên chính thức:</span>
        {NAMES.map((n, i) => (
          <React.Fragment key={n}>
            <span
              style={{
                fontSize: 19,
                fontWeight: 900,
                color: C.ink,
                background: i === 3 ? C.gold : C.paperCard,
                border: `3px solid ${C.ink}`,
                borderRadius: 8,
                padding: "3px 9px",
                boxShadow: `3px 3px 0 ${C.ink}`,
              }}
            >
              {n}
            </span>
            {i < 3 ? <span style={{ fontSize: 22, fontWeight: 900, color: C.paperCard }}>→</span> : null}
          </React.Fragment>
        ))}
      </div>
    </At>

    {/* ③ lane squeezed */}
    <At x={14} y={g.water + 92} rotate={-0.5}>
      <DossierCard w={400} attach={["pin"]} padding="8px 12px">
        <ItemHead n={3} size={22}>
          Lòng xe: 6,2 m → 5,4 m
        </ItemHead>
        <Field size={17} color={C.indigoSoft}>
          do 2 đường ống sắt ốp thêm
        </Field>
        <div style={{ marginTop: 2 }}>
          <BridgeSection variant="1995" width={340} showTitle={false} />
        </div>
      </DossierCard>
    </At>

    {/* ④ name board */}
    <At x={430} y={g.water + 92} rotate={1}>
      <DossierCard w={448} attach={["pin"]} padding="8px 12px" shadow={C.terracotta}>
        <ItemHead n={4} size={23}>
          Biển tên: “TRÀNG TIỀN”!
        </ItemHead>
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 6 }}>
          <svg width="230" height="124" viewBox="0 0 440 234">
            <SteelFrameSign x={0} y={0} text="TRÀNG TIỀN" size={50} />
          </svg>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 34, color: C.indigo, lineHeight: 1 }}>
            Ư-Ờ
            <div style={{ fontSize: 26, color: C.terracotta }}>↓ À</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="120" height="84" viewBox="0 0 180 124">
            <HanoiLakeHint x={0} y={0} />
          </svg>
          <Field size={16} color={C.indigoSoft}>
            Giả thuyết: người viết tên nhầm với địa danh Tràng Tiền ở Hà Nội
          </Field>
        </div>
      </DossierCard>
    </At>
    <At x={478} y={g.water + 236}>
      <Stamp id="e2s4-lt" text="LỆCH TÊN!" size={20} rotate={-6} />
    </At>

    {/* 1776 mint (Phan Thuận An) */}
    <At x={14} y={g.water + 398} rotate={-0.5}>
      <DossierCard w={560} title="VÌ SAO LÀ “TRƯỜNG TIỀN”?" tabColor={C.gold} attach={["pin"]} padding="8px 14px 8px 172px" shadow={C.terracotta}>
        <Field size={22} color={C.terracotta}>
          1776: trường (xưởng) đúc tiền
        </Field>
        <Field size={17}>ở tả ngạn sông Hương, thời chúa Trịnh chiếm đóng Phú Xuân</Field>
        <Field size={15} color={C.indigoSoft}>
          Theo nhà nghiên cứu Phan Thuận An
        </Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <MintFurnace x={28} y={g.water + 470} s={0.48} />
    </PanelSvg>

    {/* L5 */}
    <At x={776} y={g.water + 404}>
      <Mascot pose="magnifying_glass" height={180} flip />
    </At>
    <At x={588} y={g.water + 400}>
      <SpeechBubble w={180} tail="right" size={22}>
        Tên Huế là Trường Tiền nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
