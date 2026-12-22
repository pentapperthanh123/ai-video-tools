import React from "react";
import { At, Backdrop, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag, Tint } from "../../shared";
import { HaKheHill, PhuocDuyenTower, PineTree, Plaque, TempleYard } from "../../legacy/tap4/art";

/** Cover still for Tập 09 (micro): Chùa Thiên Mụ có trước 1601 — sao lại gọi là Linh Mụ? */
export const Ep09Cover: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09"
    badge="CHÙA THIÊN MỤ"
    titleSize={82}
    title={
      <>
        <Tint>CÓ TRƯỚC 1601?</Tint>
        <br />
        SAO GỌI <Hl>“LINH MỤ”?</Hl>
      </>
    }
  >
    <Backdrop gid="e09c" variant="sepia" horizon={860} boat={{ x: 185, y: 1110, s: 0.85 }} clouds={[{ x: 46, y: 240, s: 0.78 }, { x: 740, y: 230, s: 0.8 }]} reflections={[{ x: 492, w: 840 }]} />

    <PanelSvg>
      <TempleYard gid="e09c" y={810} h={100} />
      <PineTree x={72} y={810} s={0.95} />
      <PineTree x={200} y={810} s={0.8} />
      <PineTree x={900} y={810} s={0.95} dark />
      <HaKheHill x={492} y={840} s={1.6} roof={false} />
      <PhuocDuyenTower x={710} y={820} s={0.76} gid="e09c-pd" lock={false} />
      <Plaque x={42} y={240} w={290} word1="THIÊN" word2="MỤ" size={30} strike="LINH MỤ" />
    </PanelSvg>

    <At x={24} y={24} rotate={-1.5}>
      <DossierCard w={430} title="SỬ LIỆU 1555 vs 1601" attach={["clip"]} padding="10px 16px">
        <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.terracotta }}>1555 ĐÃ CÓ CHÙA!</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>1601 dựng lại · 1862 đổi tên Linh Mụ</div>
      </DossierCard>
    </At>

    <At x={492} y={24} rotate={1.5}>
      <DossierCard w={392} title="2 CÂU HỎI LỚN" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px" shadow={C.indigo}>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo }}>1601 CÓ ĐẦU TIÊN?</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>Và vì răng chùa còn mang tên “Linh Mụ”?</div>
      </DossierCard>
    </At>

    <At x={490} y={248} rotate={-0.5}>
      <Tag size={20} color={C.paperCard}>
        1555: Ô châu cận lục đã ghi tên chùa
      </Tag>
    </At>
    <At x={490} y={316} rotate={0.5}>
      <Tag size={20} color={C.goldSoft}>
        1862: Vua Tự Đức đổi thành Linh Mụ
      </Tag>
    </At>

    <At x={58} y={400}>
      <Stamp id="e09c-st" text="CÓ TRƯỚC 1601!" color="red" size={34} rotate={-8} />
    </At>

    <At x={48} y={498} rotate={-0.5}>
      <Tag size={20} color={C.paperCard}>
        1601: Chúa Nguyễn Hoàng dựng lại
      </Tag>
    </At>
    <At x={48} y={566} rotate={0.5}>
      <Tag size={20} color={C.goldSoft}>
        Hai tên Thiên Mụ &amp; Linh Mụ song hành
      </Tag>
    </At>

    <At x={42} y={960}>
      <Tag size={20} color={C.goldSoft}>
        Chùa cổ bên đồi Hà Khê · Sông Hương
      </Tag>
    </At>
    <At x={580} y={908} rotate={0.5}>
      <Tag size={19} color={C.paperCard}>
        3 mốc: 1555 → 1601 → 1862
      </Tag>
    </At>

    <MascotAnchor id="e09c-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={310} flip />
    <At x={410} y={1026}>
      <SpeechBubble id="e09c-bub" w={300} tail="right" size={26}>
        Thiên Mụ hay Linh Mụ nè?
      </SpeechBubble>
    </At>
  </SceneLayout>
);
