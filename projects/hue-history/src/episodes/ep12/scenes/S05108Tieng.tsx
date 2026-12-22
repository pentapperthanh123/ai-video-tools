import React from "react";
import { At, Beat, C, DossierCard, EiffelTower, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, Polaroid, RiverBridgeScene, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { BEATS as B } from "../beats";

/** S5 (ep12-s05-108-tieng): 108 tiếng chuông từng tiếng một; lần sau cứ nắm tay nghe chuông; Tập phụ: hồ sơ Eiffel & cầu Trường Tiền. */
export const Ep12S05108Tieng: React.FC = () => (
  <SceneLayout
    kicker="TẬP 12 · CHỐT"
    badge="108 TIẾNG & TẬP PHỤ"
    titleSize={80}
    title={
      <>
        <Hl>108 TIẾNG CHUÔNG</Hl>
        <br />
        &amp; HỒ SƠ CẦU TRƯỜNG TIỀN!
      </>
    }
  >
    <RiverBridgeScene
      gid="e12s5"
      variant="dusk"
      bridgeTopY={430}
      fullWidth
      showAbutments
      boat={{ x: 220, y: 1120, s: 0.94 }}
      clouds={[{ x: 46, y: 392, s: 0.7 }, { x: 420, y: 368, s: 0.68 }, { x: 750, y: 375, s: 0.72 }]}
      reflections={[{ x: 492, w: 920, color: C.goldSoft }]}
    />

    <Beat at={B.s5_108} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={450} title="CHUÔNG 1815 · MỖI LẦN THỈNH" tabColor={C.goldSoft} attach={["clip"]} padding="10px 14px" shadow={C.gold}>
          <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.terracotta }}>ĐỦ 108 TIẾNG</div>
          <Beat inline at={B.s5_each} fx="fade">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 900, color: C.ink }}>Thỉnh chậm rãi, từng tiếng một</div>
          </Beat>
          <Beat inline at={B.s5_couple} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.stampGreen, marginTop: 4 }}>
              Cứ nắm tay nhau mà nghe chuông nghen!
            </div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_next} fx="right">
      <At x={502} y={24} rotate={1}>
        <DossierCard w={458} title="TẬP PHỤ · MỞ HỒ SƠ" tabColor={C.terracottaSoft} attach={["tape"]} padding="10px 14px" shadow={C.terracotta}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Beat inline at={B.s5_eiffel} fx="pop">
              <Polaroid w={132} h={132} caption="Hãng Eiffel?" kind="illustrated_reconstruction" rotate={-2}>
                <div style={{ width: 108, height: 132, background: "#DCE8EA", display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <EiffelTower id="e12s5-ef" height={122} />
                </div>
              </Polaroid>
            </Beat>
            <div style={{ flex: 1 }}>
              <Beat inline at={B.s5_bridge} fx="fade">
                <div style={{ fontFamily: FONT_COMIC, fontSize: 27, fontWeight: 800, color: C.indigo }}>CẦU TRƯỜNG TIỀN</div>
              </Beat>
              <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, color: C.terracotta, marginTop: 4 }}>
                Có chắc hãng Eiffel xây từ đầu?
              </div>
            </div>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s5_listen} fx="slam" origin={[200, 340]}>
      <At x={40} y={292}>
        <Stamp id="e12s5-st" text="108 TIẾNG CHUÔNG" color="gold" size={26} rotate={-7} />
      </At>
      <At x={28} y={936} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          Lần sau lên Thiên Mụ: nắm tay nhau nghe chuông nghen!
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s5_couple} fx="rise">
      <MascotAnchor id="e12s5-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s5_eiffel} fx="pop" origin={[700, 1080]}>
      <At x={436} y={1028}>
        <SpeechBubble id="e12s5-bub" w={280} tail="right" size={24}>
          Tập phụ mở hồ sơ Trường Tiền!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
