import React from "react";
import { At, Beat, BeatG, C, DashedArrow, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag, sideBridgeGeo } from "../../../shared";
import { HopArrow, NumBadge } from "../art";
import { BEATS as B } from "../beats";

const BR_TOP_Y = 440;
const GEO = sideBridgeGeo(BR_TOP_Y, true);
const COUNT_AT = [B.s2_n1, B.s2_n2, B.s2_n3, B.s2_n4, B.s2_n5, B.s2_n6] as const;
const COUNT_Y = Math.round(GEO.water + 72);

/** VO 7,7–20 s — 1 nhịp = khoảng giữa 2 trụ; đếm từ bờ nam qua bờ bắc: 1…6 → đúng 6 nhịp. */
export const Ep01S02DemNhip: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · ĐẾM NHỊP"
    badge="BỜ NAM → BỜ BẮC"
    titleSize={88}
    title={
      <>
        BẠN ĐẾM
        <br />
        <Hl>ĐÚNG RỒI!</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e01s2"
      variant="day"
      bridgeTopY={BR_TOP_Y}
      tall
      boat={false}
      clouds={[{ x: 684, y: 204, s: 0.85 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
      bridgeUnderlay={
        <>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <BeatG key={n} at={COUNT_AT[n - 1]} fx="fade">
              <rect
                x={GEO.pier(n - 1) + 4}
                y={GEO.archTop - 10}
                width={GEO.pier(n) - GEO.pier(n - 1) - 8}
                height={GEO.deck - GEO.archTop + 26}
                rx="10"
                fill={C.goldSoft}
                stroke={C.gold}
                strokeWidth="4"
                opacity="0.85"
              />
            </BeatG>
          ))}
        </>
      }
    />

    {/* "Thiệt ra bạn đếm đúng rồi" */}
    <Beat at={B.s2_ok} fx="slam" origin={[730, 108]}>
      <At x={568} y={40}>
        <Stamp id="e01s2-ok" text="ĐẾM ĐÚNG" color="green" size={56} rotate={6} />
      </At>
    </Beat>

    {/* definition */}
    <Beat at={B.s2_def} fx="left">
      <At x={34} y={34} rotate={-1.5}>
        <DossierCard id="e01s2-def" w={500} title="ĐỊNH NGHĨA" tabColor={C.silver} attach={["clip"]} padding="14px 22px 18px">
          <Field size={56} color={C.terracotta}>
            1 NHỊP
          </Field>
          <Field size={31}>= khoảng cầu giữa 2 trụ</Field>
        </DossierCard>
      </At>
    </Beat>

    {/* the 2 piers of span 1 */}
    <Beat at={B.s2_piers} fx="pop" origin={[136, 370]}>
      <PanelSvg>
        <DashedArrow from={[96, 382]} to={[GEO.pier(0) + 4, GEO.deck - 4]} bend={-16} color={C.terracotta} />
        <DashedArrow from={[176, 382]} to={[GEO.pier(1), GEO.deck - 4]} bend={16} color={C.terracotta} />
      </PanelSvg>
      <At x={58} y={316}>
        <Tag id="e01s2-2tru" color={C.goldSoft} size={28}>
          2 TRỤ
        </Tag>
      </At>
    </Beat>

    {/* banks pointing to left & right stone abutments */}
    <Beat at={B.s2_south} fx="rise">
      <PanelSvg>
        <DashedArrow from={[92, 858]} to={[GEO.pier(0) - 6, GEO.deck + 54]} bend={-18} color={C.indigo} width={4} />
      </PanelSvg>
      <At x={24} y={854}>
        <Tag id="e01s2-nam" size={28}>
          BỜ NAM
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s2_north} fx="rise">
      <PanelSvg>
        <DashedArrow from={[784, 858]} to={[GEO.pier(6) + 6, GEO.deck + 54]} bend={18} color={C.indigo} width={4} />
      </PanelSvg>
      <At x={696} y={854}>
        <Tag id="e01s2-bac" size={28}>
          BỜ BẮC
        </Tag>
      </At>
    </Beat>

    {/* counting 1 → 6 with hop arrows */}
    <PanelSvg>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <BeatG key={n} at={COUNT_AT[n - 1]} fx="pop" origin={[GEO.spanC(n), COUNT_Y]}>
          {n > 1 ? <HopArrow x1={GEO.spanC(n - 1) + 28} x2={GEO.spanC(n) - 32} y={COUNT_Y - 22} /> : null}
          <NumBadge x={GEO.spanC(n)} y={COUNT_Y} n={n} r={34} />
        </BeatG>
      ))}
    </PanelSvg>

    {/* total */}
    <Beat at={B.s2_total} fx="pop" origin={[450, 310]}>
      <At x={274} y={266} rotate={-2}>
        <div
          data-layer-type="ui_card"
          data-id="e01s2-total"
          style={{
            background: C.indigo,
            color: C.paper,
            border: `5px solid ${C.ink}`,
            borderRadius: 16,
            boxShadow: `8px 8px 0 ${C.terracotta}`,
            padding: "6px 28px 10px",
            fontWeight: 900,
            fontSize: 68,
            letterSpacing: 1,
          }}
        >
          = 6 NHỊP
        </div>
      </At>
    </Beat>

    {/* Mascot bust anchored flush at bottom stage edge */}
    <Beat at={B.s2_total + 0.2} fx="rise">
      <MascotAnchor id="e01s2-mascot" anchorMode="bottom_bust" dockY={1280} x={704} pose="pointing" height={300} flip pointerTarget={[GEO.spanC(5), GEO.deck]} />
    </Beat>
  </SceneLayout>
);
