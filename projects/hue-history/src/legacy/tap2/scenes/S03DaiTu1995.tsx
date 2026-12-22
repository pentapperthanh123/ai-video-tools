import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  Mascot,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TruongTienBridge,
} from "../../../shared";
import { CargoShip, CostBarChart, MemorialFlower, NoCarSign, RivetZoom, TrussTruck, bridgeGeo } from "../art";

/**
 * VO 01:28–02:10 — 9/1990 cấm xe cơ giới; 18/5/1991 khởi công; Baudin-Châteauneuf chế tạo mới nhịp 4,
 * tàu biển về cảng Đà Nẵng → Huế; 150.000 đinh rivê (nhịp 4: 110.000, 3 tháng); 19/5/1995 khánh thành
 * 6 nhịp – 12 vài; 3 người thợ mất; 3 tỉ → 54 tỉ (×18).
 */
const BR = { x: 22, y: 600, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);
const CH = { x: 606, y: 112, unit: 24 }; // chart origin; base at y + 18*unit + 20
const CH_BASE = CH.y + 18 * CH.unit + 20;

export const Ep02S03DaiTu1995: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · HỒI 3"
    badge="18/5/1991 – 19/5/1995"
    titleSize={84}
    title={
      <>
        ĐẠI TU 1991–1995:
        <br />
        KINH PHÍ <Hl>ĐỘI ×18</Hl>
      </>
    }
  >
    <Backdrop gid="e2s3" horizon={g.water + 8} reflections={[{ x: 480, w: 700, color: C.riverLight }]} boat={{ x: 640, y: 1150, s: 0.75 }} clouds={[{ x: 380, y: 560, s: 0.6 }]} />

    {/* L4: ship → Đà Nẵng port → truck to Huế */}
    <PanelSvg>
      <rect x="16" y="24" width="570" height="262" rx="16" fill={C.paperCard} stroke={C.ink} strokeWidth="5" />
      <rect x="21" y="200" width="560" height="81" fill={C.riverLight} />
      <rect x="21" y="200" width="560" height="81" fill="url(#e2s3-halftone)" opacity="0.6" />
      <CargoShip x={24} y={64} s={0.78} />
      <TrussTruck x={398} y={198} s={0.86} />
      <DashedArrow from={[350, 214]} to={[400, 252]} bend={-12} color={C.terracotta} width={4} />
    </PanelSvg>
    <At x={30} y={36}>
      <Tag size={20} color={C.goldSoft}>Cảng Đà Nẵng</Tag>
    </At>
    <At x={440} y={150}>
      <Tag size={20} color={C.paperCard}>→ ra Huế</Tag>
    </At>
    <At x={16} y={300} rotate={-1}>
      <DossierCard w={570} title="NHỊP THÉP SỐ 4 MỚI" attach={["clip"]} padding="8px 14px">
        <Field size={23}>Baudin-Châteauneuf (Pháp) + Cầu 1 Thăng Long</Field>
        <Field size={15} color={C.indigoSoft}>
          Kế hoạch đầu: chỉ vá 5 nhịp cũ, giữ cầu tạm số 4 · tên hãng mỗi báo chép một kiểu
        </Field>
      </DossierCard>
    </At>

    {/* L4: rivet zoom + counter */}
    <PanelSvg>
      <RivetZoom x={24} y={452} r={80} gid="e2s3" />
      <DashedArrow from={[196, 622]} to={[g.spanC(4) - 30, g.archTop + 8]} bend={-30} color={C.terracotta} width={4} />
    </PanelSvg>
    <At x={236} y={458} rotate={1}>
      <DossierCard w={350} attach={["pin"]} padding="8px 14px" shadow={C.terracotta}>
        <div style={{ fontSize: 40, fontWeight: 900, color: C.indigo, lineHeight: 1 }}>150.000</div>
        <Field size={20}>đinh rivê tán thủ công</Field>
        <Field size={22} color={C.terracotta}>
          Nhịp 4: 110.000
        </Field>
        <Field size={18} color={C.indigoSoft}>
          tán ròng rã 3 tháng
        </Field>
      </DossierCard>
    </At>

    {/* L4: cost chart 3 tỉ → 54 tỉ */}
    <PanelSvg>
      <CostBarChart x={CH.x} y={CH.y} unit={CH.unit} />
    </PanelSvg>
    <At x={CH.x + 6} y={CH.y - 86}>
      <Tag size={22} color={C.gold}>54 TỈ ĐỒNG</Tag>
    </At>
    <At x={CH.x + 4} y={CH_BASE - CH.unit - 70} w={120}>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 900, fontSize: 22, color: C.indigo, background: C.paperCard, border: `3px solid ${C.ink}`, borderRadius: 8, padding: "2px 8px", textAlign: "center", lineHeight: 1.1 }}>
        Dự toán
        <br />3 TỈ
      </div>
    </At>
    <At x={CH.x + 136} y={CH.y + 150}>
      <Stamp id="e2s3-x18" text="×18!" size={40} rotate={-12} />
    </At>

    {/* L3: the bridge reopened 19/5/1995 — new span 4, lam xám paint, no balconies */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s3-br" paint="lamxam" balconies={false} walkways highlightSpans={[4]} />
    </At>
    <At x={g.spanL(4) + 4} y={g.water + 8}>
      <Tag size={18} color={C.goldSoft}>Nhịp 4 · 26/3/1995</Tag>
    </At>
    <At x={260} y={g.archTop - 66} rotate={-1}>
      <Tag size={22} color={C.paperCard}>19/5/1995 · 6 NHỊP – 12 VÀI</Tag>
    </At>

    {/* bottom row */}
    <At x={16} y={g.bottom + 12} rotate={-1}>
      <DossierCard w={380} attach={["pin"]} padding="6px 12px 6px 96px">
        <Field size={20} color={C.terracotta}>
          9/1990
        </Field>
        <Field size={18}>Cầu võng · cấm xe cơ giới</Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <NoCarSign x={30} y={g.bottom + 12} s={0.56} />
    </PanelSvg>
    <At x={410} y={g.bottom + 16} rotate={1}>
      <DossierCard w={320} bg={C.paperCard} shadow={C.ink} attach={["pin"]} padding="6px 12px 6px 88px">
        <Field size={20}>3 người thợ mất</Field>
        <Field size={16} color={C.indigoSoft}>
          tại công trường
        </Field>
      </DossierCard>
    </At>
    <PanelSvg>
      <MemorialFlower x={420} y={g.bottom + 24} s={0.62} />
    </PanelSvg>
    <At x={30} y={g.bottom + 98} w={640}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 800, color: C.paperCard, background: "rgba(43,45,66,0.86)", border: `3px solid ${C.ink}`, borderRadius: 10, padding: "4px 10px", lineHeight: 1.15 }}>
        Ca dao “sáu vài mười hai nhịp” chỉ đảo chữ cho thuận tai thôi!
      </div>
    </At>

    {/* L5 */}
    <At x={730} y={g.deck - 196}>
      <Mascot pose="pointing" height={200} flip />
    </At>
    <At x={610} y={CH_BASE + 18}>
      <SpeechBubble w={190} tail="bottom-right" size={24}>
        Đội vốn chi mà dữ rứa!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
