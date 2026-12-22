import React from "react";
import {
  At,
  Backdrop,
  C,
  DossierCard,
  Hl,
  Mascot,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
} from "../../../shared";
import { ConHenFuture, GhostFerry, MapChip, Moon, RoadSign, ThuanAnBridge } from "../art";
import { Line } from "../ui";

/** VO 03:10–03:48 — cầu vượt cửa biển Thuận An (2 tháp chữ A, ~2,36 km, thông xe kỹ thuật 30/4/2026) + dự án cầu qua Cồn Hến ("Bến sông Trăng", tháp 76,2 m). */
const HX = 16;
const HY = 640;
const HS = 0.72;

export const Ep03S05ThuanAnConHen: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HỒI 5"
    badge="MỞ RỘNG 2026"
    titleSize={84}
    title={
      <>
        VƯỢT CỬA BIỂN
        <br />
        <Hl>THUẬN AN</Hl> <span style={{ fontSize: 58 }}>& Cồn Hến</span>
      </>
    }
  >
    <Backdrop gid="e3s5" horizon={410} boat={{ x: 790, y: 1160, s: 0.7, flip: true }} clouds={[{ x: 520, y: 20, s: 0.55 }]} />
    {/* sea band (deeper blue) for the estuary */}
    <PanelSvg>
      <rect x="0" y="410" width="984" height="120" fill={C.riverDark} opacity="0.35" />
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M${i * 124 + 20} ${470 + (i % 2) * 26} q16 -8 32 0 t32 0`} fill="none" stroke={C.paperCard} strokeWidth="3" strokeLinecap="round" />
      ))}
    </PanelSvg>

    {/* L3a: Thuận An sea-crossing bridge */}
    <PanelSvg>
      <ThuanAnBridge x={40} y={140} s={1} piers={18} />
      <GhostFerry x={60} y={440} s={0.8} />
      <RoadSign x={690} y={196} s={0.7} text="30/4/2026" />
    </PanelSvg>
    <At x={14} y={16} rotate={-1}>
      <Tag size={24} color={C.goldSoft}>CẦU VƯỢT CỬA BIỂN THUẬN AN</Tag>
    </At>
    <At x={14} y={72} rotate={-1}>
      <Tag size={19}>~2,36 km · hơn 2.400 tỷ · 50 trụ · 2 tháp chữ A</Tag>
    </At>
    <At x={14} y={122}>
      <Tag size={15} color={C.silverLight}>được xem là cầu vượt cửa biển dài nhất miền Trung</Tag>
    </At>
    <At x={640} y={14} rotate={2}>
      <DossierCard w={240} title="MỐC" attach={["pin"]} padding="6px 12px">
        <Line size={20}>Khởi công 3/2022</Line>
        <Line size={18} color={C.indigoSoft}>Khai thác từ giữa 2026</Line>
      </DossierCard>
    </At>
    <PanelSvg>
      <MapChip x={44} y={514} text="hết cảnh lụy đò qua cửa biển" size={17} />
    </PanelSvg>
    <At x={470} y={440}>
      <Stamp id="e3s5-tx" text="THÔNG XE KỸ THUẬT" size={26} rotate={-4} color="green" />
    </At>

    {/* L3b: Cồn Hến — future, dashed */}
    <At x={14} y={560} rotate={-1}>
      <Tag size={22} color={C.paperCard}>
        <svg width="34" height="34" viewBox="0 0 54 54">
          <Moon x={0} y={0} />
        </svg>
        DỰ ÁN · CẦU QUA CỒN HẾN
      </Tag>
    </At>
    <PanelSvg>
      <ConHenFuture x={HX} y={HY} s={HS} />
      <MapChip x={150} y={756} text="“Bến sông Trăng”" size={20} anchor="middle" fill={C.goldSoft} />
      <MapChip x={20} y={826} text="bờ Vỹ Dạ" size={18} />
      <MapChip x={HX + 800 * HS} y={826} text="bờ Phú Xuân" size={18} anchor="end" />
    </PanelSvg>
    <At x={20} y={642}>
      <Stamp id="e3s5-da" text="NÉT ĐỨT = DỰ ÁN" size={22} rotate={-4} color="indigo" />
    </At>
    <At x={600} y={600} rotate={1}>
      <DossierCard w={280} title="THI TUYỂN" attach={["pin"]} padding="8px 12px" shadow={C.terracotta}>
        <Line size={17} color={C.indigoSoft} weight={700}>Giải Nhất (7/2026):</Line>
        <Line size={20} color={C.terracotta}>“Bến sông Trăng”</Line>
        <Line size={19}>Tháp chính 76,2 m</Line>
        <Line size={19}>Toàn dự án ~2,76 km</Line>
        <Line size={19}>Vốn dự kiến ~2.200 tỷ</Line>
        <Line size={15} color={C.indigoSoft} weight={700}>Đấu thầu, giải phóng mặt bằng từ cuối 2026</Line>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={700} y={846}>
      <Mascot pose="pointing" height={200} flip />
    </At>
    <At x={466} y={872}>
      <SpeechBubble w={226} tail="right" size={22}>
        Hết lụy đò rồi nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
