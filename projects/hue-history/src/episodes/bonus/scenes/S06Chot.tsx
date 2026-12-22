import React from "react";
import {
  At,
  Beat,
  C,
  Craftsman,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  FONT_COMIC,
  Hl,
  MascotAnchor,
  PanelSvg,
  RiverBridgeScene,
  SceneLayout,
  SpeechBubble,
  Tag,
} from "../../../shared";
import { NamePlate } from "../art";
import { BEATS as B } from "../beats";

/**
 * VO 02:48–03:00 — Schneider & Letellier khai sinh · hậu duệ Eiffel "thay áo" · thợ Huế dựng lại ·
 * câu hỏi bình luận · mồi Tập 2: 3 lần gãy sập & biển "TRÀNG TIỀN" (1995 → 2026 chưa gỡ).
 */
export const Ep01S06Chot: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · CHỐT"
    badge="TÓM GỌN"
    titleSize={86}
    title={
      <>
        AI XÂY CẦU?
        <br />
        <Hl>3 ĐỘI</Hl> CÓ CÔNG
      </>
    }
  >
    <RiverBridgeScene
      gid="e1s6"
      variant="dusk"
      bridgeTopY={350}
      tall
      bridgeProps={{ paint: "silver", balconies: true, walkways: true, lights: true }}
      reflections={[
        { x: 260, w: 460, color: C.silverLight },
        { x: 640, w: 720, color: C.goldSoft },
      ]}
      boat={{ x: 290, y: 1090, s: 0.95 }}
      birds
      clouds={[
        { x: 18, y: 215, s: 0.85 },
        { x: 740, y: 220, s: 0.88 },
      ]}
    />

    {/* L4: two clean dossier cards + grounded Huế craftsman frame linking them */}
    <Beat at={B.s06_born} fx="left">
    <At x={16} y={24} rotate={-1.5}>
      <DossierCard w={332} title="KHAI SINH" tabColor="#B9CDB4" attach={["clip"]} padding="10px 14px" shadow={C.stampGreen}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>Schneider & Letellier</div>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 28, fontWeight: 800, color: C.stampGreen }}>1897–1900</div>
      </DossierCard>
    </At>
    </Beat>
    <Beat at={B.s06_upgrade} fx="right">
    <At x={548} y={24} rotate={1.5}>
      <DossierCard w={334} title="NÂNG CẤP" attach={["pin"]} padding="10px 14px" shadow={C.gold}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}>SAEE (hậu duệ Eiffel)</div>
        <div style={{ fontFamily: FONT_COMIC, fontSize: 25, fontWeight: 800, color: C.terracotta, lineHeight: 1.1 }}>1937–1939 · 1953–1954</div>
      </DossierCard>
    </At>
    </Beat>
    <Beat at={B.s06_hue} fx="drop">
    <At x={386} y={28}>
      <DossierCard w={122} attach={[]} padding="6px 8px" shadow={C.indigo} bg={C.paperCard}>
        <svg width={94} height={114} viewBox="0 0 104 126" style={{ display: "block", margin: "0 auto" }}>
          <rect x="0" y="108" width="104" height="18" rx="4" fill={C.paperShade} stroke={C.ink} strokeWidth="2.5" />
          <Craftsman x={2} y={4} s={0.78} tool="hammer" shirt="#6E7F8F" />
        </svg>
      </DossierCard>
    </At>
    <PanelSvg>
      <DashedArrow from={[384, 96]} to={[354, 96]} bend={0} color={C.indigo} />
      <DashedArrow from={[512, 96]} to={[544, 96]} bend={0} color={C.indigo} />
    </PanelSvg>
    <At x={286} y={228} rotate={-1}>
      <Tag size={24} color={C.goldSoft}>
        THỢ HUẾ đổ mồ hôi dựng lại
      </Tag>
    </At>
    </Beat>

    {/* L3: bridge rendered full-width via RiverBridgeScene above */}

    {/* L4: Tập 2 preview card */}
    <Beat at={B.s06_ep2} fx="rise">
    <At x={24} y={744} rotate={-1}>
      <DossierCard w={544} title="TẬP 2 · SẮP RA" tabColor={C.terracottaSoft} attach={["tape"]} padding="12px 16px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 24, fontWeight: 900, color: C.ink, lineHeight: 1.15 }}>3 lần gãy sập & vụ biển “TRÀNG TIỀN”</div>
        <Beat inline at={B.s06_signs} fx="pop">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
          <svg width={210} height={50} viewBox="0 0 210 50">
            <NamePlate x={2} y={2} text="TRƯỜNG TIỀN" w={204} size={22} />
          </svg>
          <span style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800, color: C.terracotta }}>hay</span>
          <svg width={210} height={50} viewBox="0 0 210 50">
            <NamePlate x={2} y={2} text="TRÀNG TIỀN" w={204} size={22} color={C.terracotta} />
          </svg>
        </div>
        </Beat>
        <Beat inline at={B.s06_signs + 0.8} fx="fade">
          <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 700, color: C.indigoSoft, marginTop: 8 }}>biển gắn từ 1995, tới 2026 vẫn chưa gỡ</div>
        </Beat>
      </DossierCard>
    </At>
    <At x={24} y={994} rotate={0.5}>
      <Tag size={20} color={C.goldSoft}>
        Hẹn Tập 02 · Biển “Tràng Tiền”
      </Tag>
    </At>
    </Beat>

    {/* L5: mascot bottom-bust anchored at dockY + comment question */}
    <Beat at={B.s06_ask - 0.4} fx="rise">
      <MascotAnchor id="b-s06-mascot" anchorMode="bottom_bust" dockY={1280} x={736} pose="shrug_question" height={300} />
    </Beat>
    <Beat at={B.s06_ask} fx="pop" origin={[730, 1080]}>
      <At x={492} y={1020}>
        <SpeechBubble w={236} tail="right" size={23}>
          Bạn phe mô: Eiffel hay Schneider?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
