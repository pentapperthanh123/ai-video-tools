import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { DimH, NHSection } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S3 (ep08-s03-mat-cau): Mặt cầu Nguyễn Hoàng rộng tới 43 m, cho 6 làn xe chạy song song. */
export const Ep08S03MatCau: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · HỒI 2"
    badge="RỘNG 43 m · 6 LÀN"
    titleSize={64}
    title={
      <>
        MẶT CẦU <Hl>RỘNG 43 m</Hl>
        <br />6 LÀN XE SONG SONG!
      </>
    }
  >
    <Backdrop gid="e08s3" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 200, s: 0.72 }, { x: 740, y: 190, s: 0.74 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s3_w} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="MẶT CẮT NGANG CẦU NGUYỄN HOÀNG" attach={["clip"]} padding="12px 18px" shadow={C.indigo}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Beat inline at={B.s3_43} fx="pop">
              <div style={{ fontFamily: FONT_COMIC, fontSize: 44, fontWeight: 800, color: C.terracotta }}>BỀ RỘNG: 43 m</div>
            </Beat>
            <Beat inline at={B.s3_card} fx="pop">
              <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, color: C.paperCard, background: C.indigo, border: `4px solid ${C.ink}`, borderRadius: 12, padding: "8px 18px" }}>
                = 6 LÀN XE SONG SONG
              </div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <NHSection x={62} y={400} s={1.32} />
    </PanelSvg>

    <Beat at={B.s3_w} fx="wipe" box={[50, 660, 884, 80]} wipeSec={0.8}>
      <PanelSvg>
        <DimH x1={62} x2={932} y={700} label="Bề rộng mặt cầu: 43 m" size={24} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s3_lanes} fx="pop" origin={[492, 820]}>
      <At x={40} y={790}>
        <Tag size={22} color={C.goldSoft}>
          Đi bộ · môtô · 3 làn ôtô | 3 làn ôtô · môtô · đi bộ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_w} fx="rise">
      <MascotAnchor id="e08s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="magnifying_glass" height={300} flip />
    </Beat>
    <Beat at={B.s3_card} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e08s3-bub" w={266} tail="right" size={24}>
          Rộng gấp 7 lần Cầu Trường Tiền 1900!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

