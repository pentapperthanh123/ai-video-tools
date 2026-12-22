import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { Couple, CrackedHeart, CurseRibbon, GiaLongBellTower, PineTree, TempleYard } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S1 (ep12-s01-hook): Đi Huế mà đang yêu hay bị dọa lên chùa Thiên Mụ về là chia tay. Rứa lời nguyền có thật? */
export const Ep12S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12 · MỞ ĐẦU"
    badge="CHÙA THIÊN MỤ · TIN ĐỒN"
    titleSize={82}
    title={
      <>
        ĐANG YÊU LÊN CHÙA
        <br />
        LÀ VỀ <Hl>CHIA TAY</Hl>?
      </>
    }
  >
    <Backdrop gid="e12s1" variant="dusk" horizon={760} boat={{ x: 205, y: 1125, s: 1.06 }} clouds={[{ x: 46, y: 270, s: 0.78 }, { x: 410, y: 265, s: 0.74 }, { x: 740, y: 270, s: 0.8 }]} reflections={[{ x: 492, w: 940 }]} />

    <PanelSvg>
      <TempleYard gid="e12s1-ty" y={730} h={100} />
      <PineTree x={74} y={736} s={1.06} />
      <PineTree x={900} y={736} s={1.06} dark />
      <GiaLongBellTower x={710} y={736} s={1.16} swing={false} />
      <Couple x={260} y={736} s={1.5} />
    </PanelSvg>

    <Beat at={B.s1_love} fx="drop">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={480} title="LỜI DỌA QUEN TAI KHI ĐI HUẾ" tabColor={C.goldSoft} attach={["clip"]} padding="12px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>ĐI HUẾ MÀ ĐANG YÊU...</div>
          <Beat inline at={B.s1_warn} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>
              “Coi chừng lên chùa Thiên Mụ về chia tay!”
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_split} fx="pop" origin={[260, 480]}>
      <PanelSvg>
        <CrackedHeart x={260} y={420} s={0.95} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s1_curse} fx="wipe" box={[40, 320, 480, 100]}>
      <PanelSvg>
        <CurseRibbon x={56} y={336} w={420} label="LỜI NGUYỀN CHIA TAY?" />
      </PanelSvg>
    </Beat>

    <Beat at={B.s1_q} fx="slam" origin={[710, 200]}>
      <At x={556} y={140}>
        <Stamp id="e12s1-q" text="CÓ THẬT KHÔNG?" color="gold" size={32} rotate={7} />
      </At>
      <At x={24} y={880} rotate={-1}>
        <Tag size={22} color={C.paperCard}>
          Lời đồn truyền miệng qua nhiều thế hệ du khách tới Huế
        </Tag>
      </At>
      <At x={24} y={954} rotate={0.5}>
        <Tag size={20} color={C.goldSoft}>
          Rứa lời nguyền chia tay có thật không?
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_love} fx="rise">
      <MascotAnchor id="e12s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="surprised" height={300} flip />
    </Beat>
    <Beat at={B.s1_q} fx="pop" origin={[700, 1080]}>
      <At x={442} y={1028}>
        <SpeechBubble id="e12s1-bub" w={274} tail="right" size={24}>
          Thực hư lời nguyền ni ra sao?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
