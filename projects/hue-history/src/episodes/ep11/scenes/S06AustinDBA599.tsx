import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Tag } from "../../../shared";
import { AustinA95, CurseRibbon, DisplayRoom } from "../../../legacy/tap4/art";
import { BEATS as B } from "../beats";

/** S6 (ep11-s06-austin-dba599): Austin A95 Westminster xanh dương nhạt DBA 599 (1963 → Huế 1964); Tập 12: lời nguyền chia tay. */
export const Ep11S06AustinDBA599: React.FC = () => (
  <SceneLayout
    kicker="TẬP 11 · CHỐT"
    badge="DI VẬT 1963–1964 & TẬP 12"
    titleSize={80}
    title={
      <>
        XE XANH <Hl>DBA 599</Hl>
        <br />
        &amp; LỜI NGUYỀN CHIA TAY?
      </>
    }
  >
    <Backdrop gid="e11s6" variant="day" horizon={860} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 48, y: 240, s: 0.74 }, { x: 740, y: 240, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s6_model} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={480} title="DI VẬT LỊCH SỬ" attach={["clip"]} padding="10px 16px" shadow={C.indigo}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 32, fontWeight: 800, color: C.indigo }}>AUSTIN A95 WESTMINSTER</div>
          <div style={{ display: "flex", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
            <Beat inline at={B.s6_1963} fx="pop">
              <Tag size={20} color={C.paperCard}>
                Sự kiện 1963
              </Tag>
            </Beat>
            <Beat inline at={B.s6_1964} fx="pop">
              <Tag size={20} color={C.goldSoft}>
                1964 · đưa về Huế
              </Tag>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s6_plate} fx="right">
      <At x={536} y={24} rotate={2}>
        <DossierCard w={348} title="BIỂN SỐ GỐC" tabColor={C.silverLight} attach={["pin"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 48, fontWeight: 800, color: C.ink, background: "#FFFFFF", border: `4px solid ${C.ink}`, borderRadius: 10, textAlign: "center", padding: "2px 0" }}>
            DBA 599
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <DisplayRoom x={48} y={320} w={888} h={340} gid="e11s6-dr" />
      <AustinA95 x={240} y={400} s={1.25} />
    </PanelSvg>

    <Beat at={B.s6_car} fx="left">
      <At x={58} y={346}>
        <Tag size={20} color={C.riverLight}>
          Màu sơn xanh dương nhạt tại nhà trưng bày
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <At x={24} y={710} rotate={-1}>
        <DossierCard w={530} title="TẬP 12 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="12px 16px" shadow={C.terracotta}>
          <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink }}>Thực hư câu chuyện truyền miệng:</div>
          <svg width="490" height="74" viewBox="0 0 490 74" style={{ display: "block", marginTop: 6 }}>
            <CurseRibbon x={10} y={18} w={440} label="LỜI NGUYỀN CHIA TAY?" />
          </svg>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <MascotAnchor id="e11s6-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s6_q} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e11s6-bub" w={256} tail="right" size={24}>
          Tập 12: thiệt hay lời đồn?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

