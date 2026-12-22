import React from "react";
import {
  At,
  Backdrop,
  C,
  Cloud,
  DashedArrow,
  DossierCard,
  Hl,
  HuongRiverMap,
  Mascot,
  PanelSvg,
  PaperDefs,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  Tint,
} from "../../shared";
import { MoiSticker, PhuXuanBridge } from "./art";

/** Cover — S-curve map with 8 pins, zoom lens on Phú Xuân ("MỚI" sticker), arrows to Thuận An & Cồn Hến. */
const LX = 700;
const LY = 468;
const LR = 250;

export const Ep03Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03"
    badge="8 CẦU SÔNG HƯƠNG · 2026"
    titleSize={80}
    title={
      <>
        <span style={{ whiteSpace: "nowrap" }}>
          <Tint>CẦU PHÚ XUÂN</Tint> <span style={{ fontSize: 44 }}>hơn 50 tuổi</span>
        </span>
        <br />
        <span style={{ fontSize: 56 }}>sao vẫn gọi</span> <Hl>CẦU MỚI?</Hl>
      </>
    }
  >
    {/* L1+L2: sky, Huế skyline, river, embankments, phượng, lamps, sampan */}
    <Backdrop gid="e3c" horizon={1000} boat={{ x: 640, y: 1150, s: 0.8 }} clouds={[{ x: 560, y: 40, s: 0.9 }, { x: 780, y: 150, s: 0.7 }]} />

    {/* L1b: map pinned on paper card */}
    <At x={18} y={22} rotate={-1.5}>
      <DossierCard w={500} title="BẢN ĐỒ SÔNG HƯƠNG" attach={["pin"]} padding="8px">
        <div style={{ borderRadius: 8, overflow: "hidden", border: `3px solid ${C.ink}` }}>
          <HuongRiverMap width={476} height={793} id="e3c-map" bridges="all" activeBridges={[5]} showConHenProject showThuanAnBridge showBanks={false} />
        </div>
      </DossierCard>
    </At>

    {/* zoom connector + lens */}
    <PanelSvg>
      <PaperDefs id="e3cl" />
      <defs>
        <clipPath id="e3c-lens">
          <circle cx={LX} cy={LY} r={LR} />
        </clipPath>
      </defs>
      <path d={`M304 428 L${LX - LR + 20} ${LY - 120} M304 452 L${LX - LR + 20} ${LY + 120}`} stroke={C.ink} strokeWidth="3" strokeDasharray="8 7" />
      <circle cx="304" cy="440" r="26" fill="none" stroke={C.gold} strokeWidth="6" />
      <circle cx={LX + 10} cy={LY + 10} r={LR} fill={C.ink} />
      <g clipPath="url(#e3c-lens)">
        <rect x={LX - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="#DCE8EA" />
        <rect x={LX - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="url(#e3cl-halftone-lg)" opacity="0.5" />
        <Cloud x={LX - 180} y={LY - 210} s={0.7} hid="e3cl" />
        <path d={`M${LX - LR} ${LY + 40} C${LX - 120} ${LY + 20} ${LX + 60} ${LY + 50} ${LX + LR} ${LY + 30} L${LX + LR} ${LY + LR} L${LX - LR} ${LY + LR} Z`} fill={C.river} />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M${LX - 220 + i * 80} ${LY + 140 + (i % 2) * 30} q14 -7 28 0 t28 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
        ))}
        <PhuXuanBridge x={LX - 330} y={LY - 70} s={0.75} w={880} spans={7} />
        {/* banner strings */}
        <path d={`M${LX - 70} ${LY - 64} L${LX - 30} ${LY - 150} M${LX + 70} ${LY - 64} L${LX + 30} ${LY - 150}`} stroke={C.ink} strokeWidth="3" />
      </g>
      <circle cx={LX} cy={LY} r={LR} fill="none" stroke={C.ink} strokeWidth="10" />
      <circle cx={LX} cy={LY} r={LR - 12} fill="none" stroke={C.gold} strokeWidth="4" strokeDasharray="12 8" />
      <MoiSticker x={LX} y={LY - 170} s={1.05} text="MỚI" size={50} />
    </PanelSvg>
    <At x={LX - 170} y={LY + 70} rotate={-2}>
      <Tag size={26} color={C.silverLight}>KHỞI CÔNG 1970</Tag>
    </At>
    <At x={LX - 190} y={LY + 136}>
      <Stamp id="e3c-st" text="HƠN 50 TUỔI" size={44} rotate={-6} color="indigo" />
    </At>

    {/* L4: arrows to Cồn Hến + Thuận An */}
    <At x={500} y={762} rotate={1}>
      <Tag size={22} color={C.goldSoft}>Dự án cầu qua Cồn Hến</Tag>
    </At>
    <At x={404} y={890} rotate={-1}>
      <Tag size={20}>Cầu vượt cửa biển Thuận An · 2,36 km</Tag>
    </At>
    <PanelSvg>
      <DashedArrow from={[520, 790]} to={[362, 560]} bend={-30} color={C.gold} />
      <DashedArrow from={[436, 892]} to={[466, 836]} bend={14} color={C.terracotta} />
    </PanelSvg>

    {/* L5: mascot + bubble */}
    <At x={20} y={770}>
      <Mascot pose="pointing" height={300} />
    </At>
    <At x={26} y={640}>
      <SpeechBubble w={300} tail="bottom-left" size={32}>
        Hơn 50 tuổi mà “Mới” hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
