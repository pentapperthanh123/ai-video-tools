import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { DaiHongChung, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S3 (ep11-s03-chuong-1710): Đại Hồng Chung đúc năm 1710, công nhận Bảo vật Quốc gia năm 2013. */
export const Ep11S03Chuong1710: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · HỒI 2"
    badge="ĐÚC NĂM 1710 · BVQG 2013"
    titleSize={60}
    title={
      <>
        CHUÔNG ĐÚC <Hl>NĂM 1710</Hl>
        <br />
        BẢO VẬT QUỐC GIA 2013
      </>
    }
  >
    <Backdrop gid="e11s3" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 240, s: 0.75 }, { x: 740, y: 240, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s3_cast} fx="left">
      <At x={24} y={24} rotate={-1.5}>
        <DossierCard w={430} title="ĐẠI HỒNG CHUNG" attach={["clip"]} padding="12px 16px" shadow={C.gold}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.indigo }}>ĐÚC NĂM 1710</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Thời chúa Nguyễn Phúc Chu (hơn 300 tuổi)</div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_2013} fx="right">
      <At x={490} y={24} rotate={1.5}>
        <DossierCard w={394} title="CÔNG NHẬN" tabColor={C.stampGreen} attach={["pin"]} padding="12px 16px" shadow={C.stampGreen}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.stampGreen }}>NĂM 2013</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.ink }}>Bảo vật Quốc gia đợt đầu tiên ở chùa Thiên Mụ</div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <TempleYard gid="e11s3" y={820} h={90} />
      <DaiHongChung x={480} y={820} s={1.9} dims hung />
    </PanelSvg>

    <Beat at={B.s3_bvqg} fx="slam" origin={[230, 320]}>
      <At x={48} y={250}>
        <Stamp id="e11s3-bv" text="BẢO VẬT QUỐC GIA · 2013" color="green" size={30} rotate={-6} />
      </At>
    </Beat>

    <Beat at={B.s3_cast} fx="left">
      <At x={36} y={950}>
        <Tag size={22} color={C.goldSoft}>
          Hiện vẫn treo tĩnh tại lầu chuông chùa Thiên Mụ
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_2013} fx="rise">
      <MascotAnchor id="e11s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s3_2013} fx="pop" origin={[700, 1080]}>
      <At x={450} y={1026}>
        <SpeechBubble id="e11s3-bub" w={266} tail="right" size={24}>
          Bảo vật đầu tiên công nhận 2013!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
