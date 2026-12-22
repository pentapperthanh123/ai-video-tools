import React from "react";
import { At, Backdrop, Beat, C, DossierCard, FONT_BODY, FONT_COMIC, Hl, MascotAnchor, PanelSvg, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { NguyenHoangBridge, ThuanAnBridge } from "../../../legacy/tap3/art";
import { BEATS as B } from "../beats";

/** S1 (ep08-s01-hook): Hai năm liền 2025–2026 Huế có hai cây cầu lớn: hàng lọng vàng trên sông Hương & cầu vắt ngang cửa biển. */
export const Ep08S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 08 · MỞ ĐẦU"
    badge="2025 · 2026"
    titleSize={82}
    title={
      <>
        HAI NĂM LIỀN, HUẾ THÊM
        <br />
        <Hl>2 CÂY CẦU LỚN!</Hl>
      </>
    }
  >
    <Backdrop gid="e08s1" variant="day" horizon={740} boat={{ x: 185, y: 1120, s: 0.78 }} clouds={[{ x: 46, y: 240, s: 0.75 }, { x: 740, y: 240, s: 0.76 }]} reflections={[{ x: 492, w: 840 }]} />

    <Beat at={B.s1_years} fx="left">
      <At x={24} y={24} rotate={-1}>
        <DossierCard w={420} title="2025 · SÔNG HƯƠNG" attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>CẦU ???</div>
          <Beat inline at={B.s1_long} fx="pop">
            <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.terracotta }}>Vòm vàng &amp; hàng lọng vàng rực rỡ</div>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_sea} fx="right">
      <At x={480} y={24} rotate={1}>
        <DossierCard w={404} title="2026 · CỬA BIỂN" tabColor={C.goldSoft} attach={["pin"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 34, fontWeight: 800, color: C.indigo }}>CẦU ???</div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 20, fontWeight: 800, color: C.terracotta }}>Dây văng vắt ngang cửa biển!</div>
        </DossierCard>
      </At>
    </Beat>

    <PanelSvg>
      <NguyenHoangBridge x={-12} y={400} s={1.12} />
      <ThuanAnBridge x={-12} y={660} s={1.12} piers={14} />
    </PanelSvg>

    <Beat at={B.s1_song} fx="left">
      <At x={36} y={370} rotate={-1}>
        <Tag size={22} color={C.goldSoft}>
          SÔNG HƯƠNG · LỌNG VÀNG
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s1_sea} fx="right">
      <At x={580} y={650} rotate={1}>
        <Tag size={22} color={C.silverLight}>
          VƯỢT CỬA BIỂN
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_q} fx="slam" origin={[230, 960]}>
      <At x={52} y={880}>
        <Stamp id="e08s1-st" text="TÊN CHI?" color="red" size={44} rotate={-8} />
      </At>
    </Beat>

    <Beat at={B.s1_ask} fx="rise">
      <MascotAnchor id="e08s1-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} flip />
    </Beat>
    <Beat at={B.s1_q} fx="pop" origin={[700, 1080]}>
      <At x={460} y={1026}>
        <SpeechBubble id="e08s1-bub" w={256} tail="right" size={24}>
          Bạn biết tên 2 cầu chưa?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);

