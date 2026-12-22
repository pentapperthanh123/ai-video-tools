import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, SpeechBubble, Stamp, Tag } from "../../../shared";
import { HitMark, MAIN, NorthZone, ZoneBracket } from "../art";
import { BEATS as B } from "../beats";

const XChip: React.FC = () => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 60,
      height: 60,
      marginLeft: 10,
      borderRadius: 12,
      background: C.paperCard,
      border: `4px solid ${C.ink}`,
      boxShadow: `4px 4px 0 ${C.ink}`,
      color: C.terracotta,
      fontSize: 42,
      fontWeight: 900,
      lineHeight: 1,
    }}
  >
    ✕
  </span>
);

/** VO hook — cầu Trường Tiền sập 3 lần, lần nào cũng rơi vào cùng một nửa: phía bờ bắc. Trùng hợp? */
export const Ep04S01Hook: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · MỞ BÀI"
    badge="CẦU TRƯỜNG TIỀN"
    titleSize={88}
    title={
      <>
        3 LẦN SẬP
        <br />
        <Hl>CÙNG MỘT NỬA?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s1"
      variant="day"
      bridgeTopY={MAIN.y}
      tall
      boat={{ x: 220, y: 1060, s: 0.78 }}
      clouds={[{ x: 640, y: 44, s: 0.85 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
      bridgeUnderlay={
        <BeatG at={B.s1_nua} fx="fade">
          <NorthZone g={MAIN} />
        </BeatG>
      }
      bridgeOverlay={
        <>
          {[496, 656, 816].map((x, i) => (
            <BeatG key={x} at={B.s1_nua + i * 0.15} fx="pop" origin={[x, MAIN.archTop + 34]}>
              <HitMark x={x} y={MAIN.archTop + 34} s={0.9} />
            </BeatG>
          ))}
          <BeatG at={B.s1_bac} fx="drop">
            <ZoneBracket g={MAIN} label="PHÍA BỜ BẮC" />
          </BeatG>
        </>
      }
    />

    <Beat at={B.s1_bridge} fx="rise">
      <PanelSvg>
        <DashedArrow from={[170, 916]} to={[MAIN.spanC(1), MAIN.deck + 8]} bend={-16} color={C.indigo} width={4} />
      </PanelSvg>
      <At x={34} y={912}>
        <Tag id="e04s1-br" size={28}>
          CẦU TRƯỜNG TIỀN
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s1_ba} fx="left">
      <At x={34} y={36} rotate={-1.5}>
        <DossierCard id="e04s1-card" w={470} title="HỒ SƠ SẬP CẦU" attach={["tape"]} padding="14px 22px 18px">
          <div style={{ display: "flex", alignItems: "center", fontWeight: 900, fontSize: 54, color: C.terracotta, letterSpacing: 1 }}>
            SẬP
            <XChip />
            <XChip />
            <XChip />
          </div>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s1_dac} fx="slam" origin={[260, 420]}>
      <At x={40} y={362}>
        <Stamp id="e04s1-st" text="CÓ CHI ĐẶC BIỆT?" size={50} rotate={-5} />
      </At>
    </Beat>

    <Beat at={B.s1_q} fx="rise">
      <MascotAnchor id="e04s1-mascot" anchorMode="bottom_bust" dockY={1280} x={694} pose="shrug_question" height={310} flip pointerTarget={[640, MAIN.archTop + 34]} />
      <At x={408} y={1020}>
        <SpeechBubble id="e04s1-bub" w={262} tail="right" size={38}>
          Trùng hợp?
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
