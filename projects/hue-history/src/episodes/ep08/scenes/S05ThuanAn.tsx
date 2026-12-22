import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { DimH, ThuanAnBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S5 (ep08-s05-thuan-an): Cầu vượt cửa biển Thuận An thông xe kỹ thuật 30/4/2026, dài ~2,36 km. */
export const Ep08S05ThuanAn: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · HỒI 4"
    badge="30/4/2026 · ~2,36 km"
    titleSize={82}
    title={
      <>
        VƯỢT CỬA BIỂN
        <br />
        <Hl>THUẬN AN (~2,36 km)</Hl>
      </>
    }
  >
    <Backdrop gid="e08s5" variant="day" horizon={740} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 260, s: 0.74 }, { x: 740, y: 260, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s5_name} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="CÂY THỨ HAI · CỬA BIỂN THUẬN AN" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>CẦU VƯỢT CỬA BIỂN THUẬN AN</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 21, fontWeight: 800, color: C.ink }}>2 tháp chữ A vươn cao qua cửa biển · khai thác toàn tuyến 2026</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_open} fx="slam" origin={[260, 250]}>
      <At x={46} y={200}>
        <Stamp id="e08s5-ok" text="THÔNG XE KỸ THUẬT · 30/4/2026" color="green" size={26} rotate={-5} />
      </At>
    </Beat>

    <PanelSvg>
      <ThuanAnBridge x={-12} y={440} s={1.12} piers={16} />
    </PanelSvg>

    <Beat at={B.s5_len} fx="wipe" box={[20, 770, 944, 80]} wipeSec={0.8}>
      <PanelSvg>
        <DimH x1={26} x2={956} y={810} label="Chiều dài: khoảng 2,36 km" size={24} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s5_236} fx="left">
      <At x={36} y={870} rotate={-1}>
        <Tag size={24} color={C.goldSoft}>
          Nhịp dây văng dài ~2,36 km nối hai bờ cửa biển
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_name} fx="rise">
      <MascotAnchor id="e08s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_236} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e08s5-bub" w={266} tail="right" size={24}>
          Vượt thẳng qua cửa biển Thuận An!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

