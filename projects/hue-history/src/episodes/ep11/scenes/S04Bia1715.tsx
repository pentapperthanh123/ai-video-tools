import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { PineTree, SteleTurtle, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S4 (ep11-s04-bia-1715): Bảo vật thứ 2: Bia "Ngự kiến Thiên Mụ tự" dựng năm 1715 trên lưng rùa đá, công nhận 2020. */
export const Ep11S04Bia1715: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · HỒI 3"
    badge="BIA ĐÁ 1715 · BVQG 2020"
    titleSize={80}
    title={
      <>
        BẢO VẬT THỨ 2:
        <br />
        <Hl>BIA RÙA ĐÁ 1715</Hl>
      </>
    }
  >
    <Backdrop gid="e11s4" variant="sepia" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 260, s: 0.74 }, { x: 740, y: 260, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s4_name} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={450} title="BẢO VẬT THỨ 2" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.indigo }}>BIA NGỰ KIẾN THIÊN MỤ TỰ</div>
          <Beat inline at={B.s4_1715} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>DỰNG NĂM 1715 (trên lưng rùa đá)</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_2020} fx="right">
      <At x={500} y={24} rotate={1}>
        <DossierCard w={384} title="CÔNG NHẬN 2020" tabColor={C.stampGreen} attach={["pin"]} padding="10px 16px" shadow={C.stampGreen}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 36, fontWeight: 800, color: C.stampGreen }}>NĂM 2020</div>
          <Beat inline at={B.s4_7y} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>2013 → 2020: sau chuông 7 năm!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e11s4" y={820} h={90} />
      <PineTree x={78} y={826} s={1.0} />
      <PineTree x={900} y={826} s={0.98} dark />
      <SteleTurtle x={330} y={834} s={1.4} gid="e11s4-st" />
    </PanelSvg>

    <Beat at={B.s4_turtle} fx="pop" origin={[560, 740]}>
      <At x={484} y={466} rotate={-1}>
        <DossierCard w={400} title="ĐẶC ĐIỂM BIA RÙA 1715" tabColor={C.goldSoft} attach={["tape"]} padding="10px 14px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink }}>
            Bia đá nguyên khối dựng trên lưng rùa đá lớn bên trái đình chùa Thiên Mụ.
          </div>
        </DossierCard>
      </At>
      <At x={510} y={690} rotate={1}>
        <Tag size={22} color={C.goldSoft}>
          Bia đặt vững trên lưng rùa đá
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_name} fx="left">
      <At x={42} y={896}>
        <Tag size={20} color={C.paperCard}>
          Văn bia chúa Nguyễn Phúc Chu khắc năm 1715
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s4_2020} fx="left">
      <At x={42} y={962}>
        <Tag size={20} color={C.goldSoft}>
          Công nhận Bảo vật Quốc gia năm 2020
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_bvqg} fx="slam" origin={[640, 420]}>
      <At x={490} y={320}>
        <Stamp id="e11s4-bv" text="BẢO VẬT QUỐC GIA · 2020" color="green" size={28} rotate={-6} />
      </At>
    </Beat>

    <Beat at={B.s4_two} fx="rise">
      <MascotAnchor id="e11s4-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s4_7y} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e11s4-bub" w={266} tail="right" size={24}>
          Sau Đại Hồng Chung đúng 7 năm!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
