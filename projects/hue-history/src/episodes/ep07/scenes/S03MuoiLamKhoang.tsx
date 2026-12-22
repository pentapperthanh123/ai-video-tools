import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { ThaoLongElevation } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S3 (ep07-s03-15-khoang): Thân đập chia 15 khoang cống, mỗi cửa rộng 31,5 m lận. */
export const Ep07S03MuoiLamKhoang: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · HỒI 2"
    badge="15 KHOANG × 31,5 m"
    titleSize={82}
    title={
      <>
        <Hl>15 KHOANG CỐNG</Hl>
        <br />
        MỖI CỬA RỘNG 31,5 m!
      </>
    }
  >
    <Backdrop gid="e07s3" variant="day" horizon={700} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 360, s: 0.74 }, { x: 740, y: 360, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s3_chia} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={420} title="THÂN ĐẬP" attach={["clip"]} padding="12px 16px">
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Chia đều thành:</div>
          <Beat inline at={B.s3_khoang} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.indigo }}>= 15 KHOANG CỐNG</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_moi} fx="right">
      <At x={490} y={24} rotate={1.5}>
        <DossierCard w={394} title="CỠ MỖI CỬA CỐNG" tabColor={C.goldSoft} attach={["pin"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Khẩu độ từng khoang:</div>
          <Beat inline at={B.s3_315} fx="pop">
            <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.terracotta }}>31,5 m / CỬA!</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <ThaoLongElevation x={-10} y={480} s={1.14} />
    </PanelSvg>

    <Beat at={B.s3_15} fx="pop" origin={[492, 460]}>
      <At x={26} y={420}>
        <Tag size={22} color={C.paperCard}>
          1 · 2 · 3 · … · 15 khoang cống + âu thuyền bên phải
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_315} fx="left">
      <At x={36} y={880} rotate={-1}>
        <Tag size={24} color={C.goldSoft}>
          Mỗi cửa rộng bằng cả ngôi nhà lớn: 31,5 m!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_lan - 0.2} fx="rise">
      <MascotAnchor id="e07s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s3_lan} fx="pop" origin={[700, 1080]}>
      <At x={472} y={1026}>
        <SpeechBubble id="e07s3-bub" w={244} tail="right" size={24}>
          31,5 m mỗi cửa lận!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

