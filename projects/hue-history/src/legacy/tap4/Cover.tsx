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
  PanelSvg,
  PaperDefs,
  SceneLayout,
  SpeechBubble,
  Stamp,
  STAMPS,
  Tag,
  Tint,
} from "../../shared";
import { AustinA95, CrackedHeart, DaiHongChung, HuongNguyenGhost, PhuocDuyenTower, PineTree, SteleTurtle, TempleYard } from "./art";

/** Cover — mặt cắt trục chùa: bóng đình 1904 (trước), tháp 7 tầng + ổ khóa (giữa), 2 bảo vật (trái), Austin xanh DBA 599 (phải), tim nứt + TIN ĐỒN! */
export const Ep04Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04"
    badge="1601–2026"
    titleSize={84}
    title={
      <>
        <Tint>CHÙA THIÊN MỤ</Tint> <span style={{ fontSize: 44, color: C.indigoSoft, letterSpacing: 0 }}>có thật</span>
        <br />
        <span style={{ fontSize: 70 }}>
          LỜI NGUYỀN <Hl>CHIA TAY?</Hl>
        </span>
      </>
    }
  >
    <Backdrop
      gid="e4c"
      horizon={1062}
      reflections={[{ x: 520, w: 300 }]}
      boat={{ x: 650, y: 1180, s: 0.7 }}
      trees={false}
      lamps={false}
      clouds={[
        { x: 30, y: 300, s: 0.8 },
        { x: 760, y: 250, s: 0.9 },
      ]}
    />
    {/* L2: Hà Khê terrace */}
    <PanelSvg>
      <PaperDefs id="e4cy" />
      <PineTree x={952} y={862} s={0.85} />
      <PineTree x={30} y={862} s={0.75} dark />
      <TempleYard y={850} h={212} gid="e4cy" />
      {/* forecourt perspective joints */}
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => (
        <line key={k} x1={492 + k * 70} y1={870} x2={492 + k * 170} y2={1062} stroke={C.ink} strokeWidth="2" opacity="0.25" />
      ))}
    </PanelSvg>

    {/* L3: hero — axis section */}
    <PanelSvg>
      <PhuocDuyenTower x={492} y={862} s={0.84} gid="e4c-t" lock />
      <SteleTurtle x={268} y={872} s={0.52} gid="e4c-st" />
      <DaiHongChung x={108} y={872} s={0.74} />
      <AustinA95 x={630} y={690} s={0.78} />
      <HuongNguyenGhost x={492} y={1046} s={0.56} />

    </PanelSvg>

    {/* tags tied to objects */}
    <At x={40} y={588} rotate={-2}>
      <Tag size={21} color={C.goldSoft}>2 BẢO VẬT · 1710 &amp; 1715</Tag>
    </At>
    <At x={606} y={612} rotate={2}>
      <Tag size={19} color={C.silverLight}>AUSTIN XANH · 1963</Tag>
    </At>
    <At x={330} y={420} rotate={-3}>
      <Tag size={20}>7 TẦNG</Tag>
    </At>
    <At x={30} y={924} rotate={-2}>
      <Tag size={20} color={C.paperCard}>bóng đình Hương Nguyện · 1904</Tag>
    </At>
    <PanelSvg>
      <DashedArrow from={[150, 638]} to={[116, 680]} bend={-10} color={C.gold} />
      <DashedArrow from={[300, 638]} to={[270, 680]} bend={10} color={C.gold} />
      <DashedArrow from={[700, 662]} to={[690, 740]} bend={-8} color={C.river} />
      <DashedArrow from={[406, 946]} to={[446, 940]} bend={0} color={C.indigo} />
    </PanelSvg>

    {/* L4: cracked heart + TIN ĐỒN! */}
    <PanelSvg>
      <CrackedHeart x={600} y={70} s={1.15} />
    </PanelSvg>
    <At x={430} y={150} z={3}>
      <Stamp id="e4c-st1" text={STAMPS.TIN_DON} size={70} rotate={-9} />
    </At>
    <At x={704} y={334} rotate={3}>
      <DossierCard w={176} title="4 LỚP" attach={["pin"]} padding="8px 12px">
        <Field size={19}>① Tên gọi</Field>
        <Field size={19}>② Tháp &amp; đình</Field>
        <Field size={19}>③ 2 bảo vật</Field>
        <Field size={19}>④ Năm 1963</Field>
      </DossierCard>
    </At>

    {/* L5: mascot + bubble */}
    <At x={34} y={322}>
      <Mascot pose="shrug_question" height={250} />
    </At>
    <At x={26} y={40}>
      <SpeechBubble w={330} tail="bottom-left" size={32}>
        Lên chùa là chia tay? Thiệt hông hè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
