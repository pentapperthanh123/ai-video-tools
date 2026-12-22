import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, Polaroid, SceneLayout, SpeechBubble } from "../../../shared";
import { NguyenHoangBridge, ThaoLongElevation, ThuanAnBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S6 (ep07-s06-chot): Dự kiến xong 31/12/2027; Tập sau: cầu Nguyễn Hoàng & cầu vượt cửa biển Thuận An. */
export const Ep07S06Chot: React.FC = () => (
  <SceneLayout
    kicker="TẬP 07 · CHỐT"
    badge="MỐC 31/12/2027 & TẬP 08"
    titleSize={82}
    title={
      <>
        XONG <Hl>31/12/2027</Hl>
        <br />
        &amp; CẦU TÂN KỶ NGUYÊN!
      </>
    }
  >
    <Backdrop gid="e07s6" variant="dusk" horizon={680} boat={{ x: 220, y: 1120, s: 0.92 }} clouds={[{ x: 46, y: 250, s: 0.78 }, { x: 740, y: 255, s: 0.78 }]} reflections={[{ x: 492, w: 920, color: C.goldSoft }]} />

    <Beat at={B.s6_dk} fx="drop">
      <At x={24} y={24}>
        <DossierCard w={866} title="TIẾN ĐỘ DỰ KIẾN" attach={["clip"]} padding="12px 18px" shadow={C.stampGreen}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink }}>Hoàn thành toàn bộ 15 khoang &amp; âu thuyền Thảo Long:</div>
            <Beat inline at={B.s6_date} fx="pop">
              <div style={{ fontFamily: FONT_COMIC, fontSize: 38, fontWeight: 800, color: C.stampGreen }}>31 / 12 / 2027</div>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <ThaoLongElevation x={-16} y={310} s={1.18} />
    </PanelSvg>

    <Beat at={B.s6_next} fx="rise">
      <At x={24} y={716} rotate={-1}>
        <DossierCard w={480} title="TẬP 08 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="8px 12px" shadow={C.terracotta}>
          <div style={{ display: "flex", gap: 10 }}>
            <Beat inline at={B.s6_nh} fx="pop">
              <Polaroid w={208} h={108} caption="Cầu Nguyễn Hoàng (2025)" kind="illustrated_reconstruction" rotate={-1}>
                <svg width="182" height="104" viewBox="0 0 900 330">
                  <rect width="900" height="330" fill="#DCE8EA" />
                  <NguyenHoangBridge x={0} y={0} crane={false} />
                </svg>
              </Polaroid>
            </Beat>
            <Beat inline at={B.s6_ta} fx="pop">
              <Polaroid w={208} h={108} caption="Vượt biển Thuận An (2026)" kind="illustrated_reconstruction" rotate={1}>
                <svg width="182" height="104" viewBox="0 0 900 320">
                  <rect width="900" height="320" fill="#DCE8EA" />
                  <ThuanAnBridge x={0} y={0} piers={10} />
                </svg>
              </Polaroid>
            </Beat>
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s6_next} fx="rise">
      <MascotAnchor id="e07s6-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="pointing" height={300} flip />
    </Beat>
    <Beat at={B.s6_ta} fx="pop" origin={[700, 1080]}>
      <At x={516} y={1028}>
        <SpeechBubble id="e07s6-bub" w={204} tail="right" size={22}>
          Tập 08 gặp 2 cầu mới!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
