import React from "react";
import { At, Backdrop, Beat, C, DashedArrow, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { BlessingCard, Couple, DharmaWheel, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S3 (ep12-s03-hang-thuan): Ngược đời: Chùa Thiên Mụ từng tổ chức Lễ Hằng Thuận (lễ cưới nhà Phật) chúc phúc đôi lứa! */
export const Ep12S03HangThuan: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12 · HỒI 2"
    badge="NGHI THỨC NHÀ PHẬT"
    titleSize={82}
    title={
      <>
        CHÙA TỪNG TỔ CHỨC
        <br />
        <Hl>LỄ HẰNG THUẬN</Hl>!
      </>
    }
  >
    <Backdrop gid="e12s3" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.9 }} clouds={[{ x: 46, y: 270, s: 0.78 }, { x: 410, y: 260, s: 0.74 }, { x: 740, y: 270, s: 0.8 }]} reflections={[{ x: 492, w: 920 }]} />

    <PanelSvg>
      <TempleYard gid="e12s3-ty" y={820} h={90} />
      <Couple x={220} y={824} s={1.48} />
      <DharmaWheel x={492} y={480} s={1.35} />
    </PanelSvg>

    <Beat at={B.s3_twist} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={440} title="NGƯỢC ĐỜI CHƯA?" tabColor={C.goldSoft} attach={["clip"]} padding="12px 16px" shadow={C.gold}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>CHÙA THIÊN MỤ</div>
          <Beat inline at={B.s3_ht} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.stampGreen, marginTop: 4 }}>
              Từng tổ chức LỄ HẰNG THUẬN
            </div>
          </Beat>
          <Beat inline at={B.s3_wed} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink, marginTop: 4 }}>
              Tức là lễ cưới trang nghiêm theo nghi thức nhà Phật!
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_buddha} fx="right">
      <At x={516} y={24} rotate={1}>
        <DossierCard w={438} title="Ý NGHĨA CHÍNH" tabColor={C.leaf} attach={["pin"]} padding="12px 16px" shadow={C.stampGreen}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.stampGreen }}>CHÚC PHÚC ĐÔI LỨA</div>
          <Beat inline at={B.s3_bless} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink, marginTop: 4 }}>
              Cầu chúc vợ chồng hòa thuận, gắn bó bền lâu
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_bless} fx="pop" origin={[730, 560]}>
      <PanelSvg>
        <BlessingCard x={580} y={470} s={1.26} />
        <DashedArrow from={[476, 480]} to={[568, 530]} bend={-20} color={C.stampGreen} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s3_vs} fx="slam" origin={[492, 690]}>
      <At x={316} y={650}>
        <Stamp id="e12s3-st" text="NGUYỀN SAO ĐƯỢC?" color="green" size={28} rotate={-5} />
      </At>
    </Beat>

    <Beat at={B.s3_why} fx="left">
      <At x={28} y={950} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Chùa đi chúc phúc cho người ta, răng lại nguyền chia tay?!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_ht} fx="rise">
      <MascotAnchor id="e12s3-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s3_why} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1028}>
        <SpeechBubble id="e12s3-bub" w={274} tail="right" size={24}>
          Chùa chúc phúc chớ đâu nguyền!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

