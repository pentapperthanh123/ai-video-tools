import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Hl,
  Mascot,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TimelineStrip,
  TruongTienBridge,
} from "../../../shared";
import { DimH, MoiSticker, PhuXuanBridge, PontoonBridge } from "../art";
import { Line } from "../ui";

/** VO 00:15–00:50 — cầu phao 1968 → 1970 khởi công cầu BTCT 374,65 m × 17 m (lòng 12 m), 18 T; tên Sông Hương → Phú Xuân (sau 1975) → dân gọi "Cầu Mới". */
export const Ep03S01CauMoi: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HỒI 1"
    badge="1968 → 1970 → SAU 1975"
    titleSize={84}
    title={
      <>
        TỪ CẦU PHAO 1968
        <br />
        <Hl>ĐẾN “CẦU MỚI”</Hl>
      </>
    }
  >
    <Backdrop gid="e3s1" horizon={770} boat={{ x: 330, y: 960, s: 0.7, flip: true }} clouds={[{ x: 430, y: 330, s: 0.6 }]} />

    {/* L3: hero — Phú Xuân concrete bridge */}
    <PanelSvg>
      <PhuXuanBridge x={24} y={596} s={1.04} w={900} spans={8} />
      {/* 18 T load sign */}
      <line x1="56" y1="670" x2="56" y2="586" stroke={C.silverDark} strokeWidth="7" />
      <circle cx="56" cy="560" r="36" fill={C.paperCard} stroke={C.terracotta} strokeWidth="9" />
      <circle cx="56" cy="560" r="40" fill="none" stroke={C.ink} strokeWidth="3" />
      <text x="56" y="570" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="28" fill={C.ink}>
        18T
      </text>
      <MoiSticker x={500} y={628} s={0.62} />
      <DimH x1={24} x2={860} y={852} label="dài 374,65 m" size={24} />
    </PanelSvg>
    <At x={110} y={520} rotate={-1}>
      <Tag size={20} color={C.silverLight}>rộng 17 m · lòng 12 m · 18 tấn</Tag>
    </At>

    {/* L4a: 1968 pontoon polaroid */}
    <At x={22} y={34}>
      <Polaroid w={430} h={196} caption="1968 · Cầu phao tạm, ngay chỗ cầu Phú Xuân nay" kind="illustrated_reconstruction" rotate={-3}>
        <svg width="398" height="196" viewBox="0 0 398 196">
          <rect width="398" height="196" fill="#E3D3B4" />
          <rect y="96" width="398" height="100" fill={C.river} />
          <g opacity="0.75">
            <svg x="150" y="34" width="240" height="66" viewBox="0 0 1200 330" overflow="visible">
              <TruongTienBridge width={1200} id="e3s1-tt" paint="grey" collapsedSpans={[4]} balconies={false} walkways={false} />
            </svg>
          </g>
          <PontoonBridge x={-10} y={98} s={0.8} w={520} />
        </svg>
      </Polaroid>
    </At>
    <At x={260} y={52} rotate={4}>
      <Tag size={17} color={C.paperCard}>Trường Tiền gãy nhịp 4</Tag>
    </At>

    {/* L4b: name change card */}
    <At x={500} y={30} rotate={2}>
      <DossierCard w={380} title="BẢNG TÊN" attach={["clip"]} padding="10px 18px">
        <Line size={19} color={C.indigoSoft} weight={700}>Lúc mới hoàn thành:</Line>
        <Line size={25} color={C.ink}>
          <span style={{ textDecoration: "line-through", textDecorationColor: C.terracotta, textDecorationThickness: 5 }}>CẦU SÔNG HƯƠNG</span>
        </Line>
        <Line size={19} color={C.indigoSoft} weight={700}>Sau năm 1975:</Line>
        <Line size={30} color={C.indigo} weight={900}>CẦU PHÚ XUÂN</Line>
        <Line size={21} color={C.terracotta}>Dân Huế quen gọi: “Cầu Mới”</Line>
      </DossierCard>
    </At>

    {/* timeline + caution card */}
    <At x={18} y={328}>
      <div style={{ background: C.paperCard, border: `4px solid ${C.ink}`, borderRadius: 14, padding: "4px 8px 8px", boxShadow: `6px 6px 0 ${C.indigo}` }}>
        <TimelineStrip
          w={560}
          size={26}
          active={[1, 3]}
          items={[
            { year: "1968", label: "cầu phao tạm" },
            { year: "1970", label: "khởi công" },
            { year: "sau 1975", label: "tên Phú Xuân" },
            { year: "2026", label: "vẫn “Mới”" },
          ]}
        />
      </div>
    </At>
    <At x={600} y={300} rotate={-2}>
      <DossierCard w={262} title="NGUỒN" tabColor={C.silver} attach={["pin"]} padding="10px 14px" shadow={C.terracotta}>
        <Line size={20}>Nhiều tài liệu ghi do hãng Eiffel thiết kế, thi công</Line>
      </DossierCard>
    </At>
    <At x={600} y={446}>
      <Stamp id="e3s1-xm" text="CẦN XÁC MINH" size={28} rotate={-6} />
    </At>
    <At x={476} y={770} rotate={-2}>
      <Tag size={20}>Tu bổ: 1998 · 2009 · 2019</Tag>
    </At>

    <PanelSvg>
      <DashedArrow from={[640, 252]} to={[530, 600]} bend={30} color={C.gold} />
    </PanelSvg>

    {/* L5 */}
    <At x={700} y={832}>
      <Mascot pose="reading_archive" height={240} folderLabel="1970" />
    </At>
    <At x={380} y={892}>
      <SpeechBubble w={300} tail="right" size={26}>
        Gọi riết thành tên luôn nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
