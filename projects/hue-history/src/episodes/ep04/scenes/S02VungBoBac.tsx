import React from "react";
import { At, Beat, BeatG, C, DossierCard, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Stamp, Tag } from "../../../shared";
import { MAIN, NORTH_SPANS, NumBadge, ZoneBracket } from "../art";
import { BEATS as B } from "../beats";

const NUM_Y = MAIN.water + 52;

/** VO — quy ước vẽ: bờ nam trái, bờ bắc phải; 4 nhịp phía bờ bắc (tả ngạn) = vùng cả 3 lần đều trúng. */
export const Ep04S02VungBoBac: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · ĐỊNH VỊ"
    badge="BỜ NAM → BỜ BẮC"
    titleSize={88}
    title={
      <>
        NỬA BỜ BẮC
        <br />
        <Hl>LÀ CHỖ MÔ?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e04s2"
      variant="day"
      bridgeTopY={MAIN.y}
      tall
      boat={false}
      clouds={[{ x: 640, y: 40, s: 0.85 }]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: true, walkways: true }}
      bridgeUnderlay={
        <>
          {NORTH_SPANS.map((n, i) => (
            <BeatG key={n} at={B.s2_bon + i * 0.14} fx="fade">
              <rect x={MAIN.spanL(n) + 4} y={MAIN.archTop - 12} width={MAIN.spanR(n) - MAIN.spanL(n) - 8} height={MAIN.deck - MAIN.archTop + 24} rx="10" fill={C.terracottaSoft} stroke={C.terracotta} strokeWidth="4" opacity="0.6" />
            </BeatG>
          ))}
        </>
      }
      bridgeOverlay={
        <>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <BeatG key={n} at={B.s2_ve + 0.3 + (n - 1) * 0.08} fx="pop" origin={[MAIN.spanC(n), NUM_Y]}>
              <NumBadge x={MAIN.spanC(n)} y={NUM_Y} n={n} r={26} fill={NORTH_SPANS.includes(n as 3 | 4 | 5 | 6) ? C.goldSoft : C.paperCard} />
            </BeatG>
          ))}
          <BeatG at={B.s2_bon + 0.5} fx="drop">
            <ZoneBracket g={MAIN} label="4 NHỊP BỜ BẮC" />
          </BeatG>
        </>
      }
    />

    <Beat at={B.s2_ve} fx="left">
      <At x={34} y={36} rotate={-1.5}>
        <DossierCard id="e04s2-card" w={450} title="CÁCH VẼ CỦA MÌNH" tabColor={C.silver} attach={["clip"]} padding="12px 22px 16px">
          <Field size={44} color={C.indigo}>
            Nhịp 1 → 6
          </Field>
          <Field size={30}>từ trái qua phải</Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s2_nam} fx="rise">
      <At x={34} y={910}>
        <Tag id="e04s2-nam" size={28}>
          ◀ BỜ NAM
        </Tag>
      </At>
    </Beat>
    <Beat at={B.s2_bac} fx="rise">
      <At x={516} y={910}>
        <Tag id="e04s2-bac" size={28} color={C.goldSoft}>
          BỜ BẮC ▶
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_ta} fx="pop" origin={[640, 480]}>
      <At x={542} y={468} rotate={-2}>
        <Tag id="e04s2-ta" size={28} color={C.paperCard}>
          = TẢ NGẠN
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s2_trung} fx="slam" origin={[290, 310]}>
      <At x={34} y={266}>
        <Stamp id="e04s2-st" text="CẢ 3 LẦN ĐỀU TRÚNG" size={44} rotate={-4} />
      </At>
      <MascotAnchor id="e04s2-mascot" anchorMode="bottom_bust" dockY={1280} x={706} pose="pointing" height={305} flip pointerTarget={[580, MAIN.archTop + 20]} />
    </Beat>
    <PanelSvg>{null}</PanelSvg>
  </SceneLayout>
);
