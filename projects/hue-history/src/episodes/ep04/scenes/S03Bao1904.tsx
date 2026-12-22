import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, StormIcon, Tag } from "../../../shared";
import { LooseTruss, WindSwirl } from "../../../legacy/tap2/art";
import { MAIN, RainVeil, ZoneBracket } from "../art";
import { BEATS as B } from "../beats";

/** 4 loose "vài" carried off by the 1904 storm — positioned strictly in river foreground above bottom 10% safe zone (y <= 1120). */
const VAI: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: 356, y: 840, r: 14 },
  { x: 478, y: 874, r: -18 },
  { x: 598, y: 844, r: 24 },
  { x: 716, y: 878, r: -10 },
];

/** VO — lần 1: bão Giáp Thìn, 11/9/1904, cuốn trôi "4 vài" cầu, ngay phía bờ bắc. */
export const Ep04S03Bao1904: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒ SƠ"
    badge="LẦN 1 / 3"
    titleSize={88}
    title={
      <>
        LẦN 1:
        <br />
        <Hl>BÃO GIÁP THÌN</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s3"
      variant="storm"
      bridgeTopY={MAIN.y}
      tall
      boat={false}
      clouds={[{ x: 640, y: 34, s: 0.95 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "grey", walkways: true }}
      bridgeUnderlay={
        <BeatG at={B.s3_bao} fx="fade">
          <RainVeil g={MAIN} />
        </BeatG>
      }
      bridgeOverlay={
        <>
          <BeatG at={B.s3_bao} fx="drop">
            <StormIcon x={620} y={320} s={1.04} />
            <WindSwirl x={240} y={450} s={0.92} />
          </BeatG>
          {VAI.map((v, i) => (
            <BeatG key={i} at={B.s3_cuon + i * 0.16} fx="drop">
              <LooseTruss x={v.x} y={v.y} s={1.02} rotate={v.r} />
            </BeatG>
          ))}
          <BeatG at={B.s3_cuon} fx="fade">
            <DashedArrow from={[MAIN.spanC(4), MAIN.water - 8]} to={[560, 840]} bend={-18} color={C.paperCard} width={4} head={false} />
          </BeatG>
          <BeatG at={B.s3_bac} fx="drop">
            <ZoneBracket g={MAIN} label="NGAY PHÍA BỜ BẮC" />
          </BeatG>
        </>
      }
    />

    <Beat at={B.s3_lan} fx="left">
      <At x={34} y={36} rotate={-1.5}>
        <DossierCard id="e04s3-card" w={470} title="LẦN 1" attach={["tape"]} padding="12px 22px 16px">
          <Beat inline at={B.s3_bao} fx="fade">
            <Field size={44} color={C.indigo}>
              BÃO GIÁP THÌN
            </Field>
          </Beat>
          <Beat inline at={B.s3_ngay} fx="pop">
            <Field size={56} color={C.terracotta}>
              11/9/1904
            </Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s3_vai} fx="pop" origin={[200, 960]}>
      <At x={38} y={916} rotate={-1.5}>
        <Tag id="e04s3-vai" size={30} color={C.goldSoft}>
          4 VÀI BỊ CUỐN TRÔI
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s3_cuon} fx="rise">
      <MascotAnchor id="e04s3-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="surprised" height={300} flip />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);
