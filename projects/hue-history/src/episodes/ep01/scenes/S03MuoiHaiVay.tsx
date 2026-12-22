import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { ArchGlow, ArchRow, ArchTruss, NumBadge, OBL, oblBackApex, oblFrontApex } from "../art";
import { BEATS as B } from "../beats";

const Eq: React.FC<{ readonly id: string; readonly children: React.ReactNode; readonly bg?: string; readonly color?: string; readonly size?: number }> = ({
  id,
  children,
  bg = C.paperCard,
  color = C.indigo,
  size = 68,
}) => (
  <div
    data-layer-type="ui_card"
    data-id={id}
    style={{
      display: "inline-block",
      background: bg,
      color,
      border: `5px solid ${C.ink}`,
      borderRadius: 16,
      boxShadow: `8px 8px 0 ${C.ink}`,
      padding: "2px 24px 8px",
      fontWeight: 900,
      fontSize: size,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

/** VO 20–32,5 s — vày (biến âm của "vì") = vòng thép vành lược 2 bên hông cầu; mỗi nhịp 2 vày → 6 × 2 = 12 vày. */
export const Ep01S03MuoiHaiVay: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · 12 VÀY"
    badge="2 BÊN HÔNG CẦU"
    titleSize={88}
    title={
      <>
        CÒN <Hl>12 VÀY</Hl>
        <br />
        NẰM Ở ĐÂU?
      </>
    }
  >
    <RiverBridgeScene
      gid="e01s3"
      perspective="oblique"
      bridgeType="truong_tien_oblique"
      boat={{ x: 185, y: 1036, s: 0.78 }}
      clouds={[{ x: 754, y: 192, s: 0.82 }]}
      reflections={[{ x: 492, w: 860 }]}
    />

    {/* term card */}
    <Beat at={B.s3_vay} fx="left">
      <At x={34} y={32} rotate={-1.5}>
        <DossierCard id="e01s3-term" w={470} title="THUẬT NGỮ" attach={["clip"]} padding="12px 22px 16px">
          <Field size={64} color={C.terracotta}>
            VÀY
          </Field>
          <Beat inline at={B.s3_vi} fx="fade">
            <Field size={30}>← biến âm của chữ “vì”</Field>
          </Beat>
        </DossierCard>
      </At>
    </Beat>

    {/* the comb-like steel arch */}
    <Beat at={B.s3_comb} fx="fade">
      <PanelSvg>
        <ArchGlow n={5} />
        <ArchTruss x={OBL.x0 + 4 * OBL.Ls} deck={OBL.yF} />
        <DashedArrow from={[620, 108]} to={[oblFrontApex(5)[0] - 6, oblFrontApex(5)[1] - 14]} bend={-22} color={C.gold} />
      </PanelSvg>
      <At x={534} y={50}>
        <Tag id="e01s3-comb" color={C.goldSoft} size={26}>
          VÒNG THÉP VÀNH LƯỢC
        </Tag>
      </At>
    </Beat>

    {/* 1 span = 2 vày (front + back) */}
    <Beat at={B.s3_two} fx="pop" origin={[150, 290]}>
      <PanelSvg>
        <DashedArrow from={[110, 316]} to={[OBL.x0 + OBL.Ls * 0.35, OBL.yF - OBL.Hs * 0.8]} bend={16} color={C.terracotta} />
        <DashedArrow from={[190, 316]} to={[OBL.x0 + OBL.dx + OBL.Ls * 0.45, OBL.yF + OBL.dy - OBL.Hs * 0.8]} bend={-12} color={C.indigo} />
      </PanelSvg>
      <At x={34} y={256}>
        <Tag id="e01s3-two" size={28}>
          1 NHỊP = 2 VÀY
        </Tag>
      </At>
    </Beat>

    {/* front row 1–6 (terracotta), back row 7–12 (indigo) */}
    <Beat at={B.s3_front} fx="fade">
      <PanelSvg>
        <ArchRow row="front" />
      </PanelSvg>
    </Beat>
    <PanelSvg>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const [x, y] = oblFrontApex(n);
        return (
          <BeatG key={`f${n}`} at={B.s3_front + (n - 1) * 0.08} fx="pop" origin={[x, y + 66]}>
            <NumBadge x={x} y={y + 66} n={n} r={24} fill={C.terracotta} color={C.paper} />
          </BeatG>
        );
      })}
    </PanelSvg>
    <Beat at={B.s3_back} fx="fade">
      <PanelSvg>
        <ArchRow row="back" />
      </PanelSvg>
    </Beat>
    <PanelSvg>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const [x, y] = oblBackApex(n);
        return (
          <BeatG key={`b${n}`} at={B.s3_back + (n - 1) * 0.08} fx="pop" origin={[x, y - 34]}>
            <NumBadge x={x} y={y - 34} n={n + 6} r={24} fill={C.indigo} color={C.paper} />
          </BeatG>
        );
      })}
    </PanelSvg>

    {/* 6 × 2 = 12 */}
    <Beat at={B.s3_mult} fx="left">
      <At x={44} y={880} rotate={-2}>
        <Eq id="e01s3-mult">6 × 2</Eq>
      </At>
    </Beat>
    <Beat at={B.s3_12} fx="slam" origin={[490, 920]}>
      <At x={312} y={872} rotate={2}>
        <Eq id="e01s3-12" bg={C.gold} color={C.ink}>
          = 12 VÀY
        </Eq>
      </At>
    </Beat>

    {/* Mascot bust anchored flush at bottom stage edge */}
    <Beat at={B.s3_two + 0.3} fx="rise">
      <MascotAnchor id="e01s3-mascot" anchorMode="bottom_bust" dockY={1280} x={696} pose="magnifying_glass" height={305} flip pointerTarget={[oblFrontApex(5)[0], oblFrontApex(5)[1]]} />
    </Beat>
  </SceneLayout>
);
