import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag, TimelineStrip } from "../../../shared";
import { Plaque } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S4 (ep09-s04-linh-mu-1862): Năm 1862 vua Tự Đức đổi tên thành Linh Mụ; nay cả hai tên được gọi song song. */
export const Ep09S04LinhMu1862: React.FC = () => (
  <SceneLayout
    kicker="TẬP 09 · HỒI 3"
    badge="MỐC 1862"
    titleSize={82}
    title={
      <>
        NĂM 1862 ĐỔI THÀNH
        <br />
        <Hl>“LINH MỤ”</Hl>
      </>
    }
  >
    <Backdrop gid="e09s4" variant="sepia" horizon={640} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 48, y: 400, s: 0.8 }, { x: 410, y: 390, s: 0.76 }, { x: 740, y: 400, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <Beat at={B.s4_1862} fx="drop">
      <At x={24} y={18}>
        <DossierCard w={866} attach={[]} padding="4px 14px 8px">
          <TimelineStrip
            w={816}
            size={26}
            active={[2]}
            items={[
              { year: "1555", label: "Ô châu cận lục ghi sẵn chùa", at: B.s4_1862 },
              { year: "1601", label: "Chúa Nguyễn Hoàng dựng lại", at: B.s4_1862 },
              { year: "1862", label: "Vua Tự Đức đổi tên Linh Mụ", at: B.s4_1862 },
            ]}
          />
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_tuduc} fx="drop">
      <At x={24} y={190}>
        <DossierCard w={866} title="TRIỀU TỰ ĐỨC · 1862" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>VUA TỰ ĐỨC ĐỔI TÊN → CHÙA LINH MỤ</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Đến nay cả hai tên Thiên Mụ &amp; Linh Mụ vẫn gọi song song</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_linhmu} fx="pop">
      <PanelSvg>
        <Plaque x={48} y={490} w={370} word1="THIÊN" word2="MỤ" size={34} />
        <Plaque x={566} y={490} w={370} word1="LINH" word2="MỤ" color={C.terracotta} size={34} />
        <DashedArrow from={[428, 525]} to={[556, 525]} bend={0} color={C.gold} />
      </PanelSvg>
      <At x={48} y={388} rotate={-1}>
        <Tag size={21} color={C.paperCard}>
          Đổi chữ “Thiên” sang chữ “Linh” (1862)
        </Tag>
      </At>
      <At x={560} y={388} rotate={1}>
        <Tag size={21} color={C.goldSoft}>
          Hai tên vẫn dùng song song
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_both} fx="pop" origin={[492, 720]}>
      <At x={200} y={720}>
        <Tag size={26} color={C.goldSoft}>
          GỌI SONG SONG: THIÊN MỤ ⇄ LINH MỤ
        </Tag>
      </At>
      <At x={24} y={870} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Tên “Linh Mụ” xuất hiện từ năm 1862 dưới triều Tự Đức
        </Tag>
      </At>
      <At x={24} y={946} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Nay vẫn song hành cả hai cách gọi quen thuộc
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_tuduc} fx="rise">
      <MascotAnchor id="e09s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_both} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1026}>
        <SpeechBubble id="e09s4-bub" w={274} tail="right" size={24}>
          Gọi cả hai tên tới tận ngày nay!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
