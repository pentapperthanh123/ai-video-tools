import React from "react";
import { At, Beat, C, CitationBadge, DashedArrow, DossierCard, FONT_COMIC, Field, Hl, MascotAnchor, PanelSvg, RiverBridgeScene, SceneLayout, Tag } from "../../../shared";
import { BEATS as B } from "../beats";

/** VO 32,5–47 s — câu hát "6 vài 12 nhịp" vs thực tế "12 vày 6 nhịp": dân gian đảo chữ cho thuận vần (TS. Trần Đức Anh Sơn); dị bản "sáu nhịp". */
export const Ep01S04DaoChu: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · ĐẢO CHỮ"
    badge="THUẬN TAI"
    titleSize={84}
    title={
      <>
        VẬY SAO CÂU HÁT
        <br />
        <Hl>ĐẢO CHỮ?</Hl>
      </>
    }
  >
    <RiverBridgeScene
      gid="e01s4"
      variant="sepia"
      bridgeTopY={548}
      tall
      boat={{ x: 210, y: 1038, s: 0.78 }}
      clouds={[
        { x: 648, y: 376, s: 0.85 },
        { x: 760, y: 468, s: 0.72 },
      ]}
      reflections={[{ x: 492, w: 900 }]}
      bridgeProps={{ paint: "silver", balconies: false, walkways: true }}
    />

    <Beat at={B.s4_q} fx="left">
      <At x={28} y={24} rotate={-1}>
        <DossierCard id="e01s4-c1" w={440} title="CÂU HÁT" attach={["tape"]} padding="12px 18px 14px">
          <Field size={44}>6 VÀI · 12 NHỊP</Field>
          <Field size={22} color={C.indigoSoft}>
            (“vài” là biến âm của “vày”)
          </Field>
        </DossierCard>
      </At>
    </Beat>

    <Beat at={B.s4_ts} fx="right">
      <At x={534} y={22} rotate={1}>
        <CitationBadge
          id="e01s4-ts"
          entityId="tran_duc_anh_son"
          tabLabel="THEO NGHIÊN CỨU"
          width={404}
          highlightNote="Đảo chữ cho thuận vần (vài / vày)"
        />
      </At>
    </Beat>

    <Beat at={B.s4_truth} fx="left">
      <At x={28} y={238} rotate={1}>
        <DossierCard id="e01s4-c2" w={440} title="THỰC TẾ" tabColor={C.goldSoft} attach={["clip"]} padding="12px 18px 16px">
          <Field size={44} color={C.terracotta}>
            12 VÀY · 6 NHỊP
          </Field>
        </DossierCard>
      </At>
    </Beat>

    {/* the swap arrows cleanly bridging the gap between left cards & citation column */}
    <Beat at={B.s4_swap} fx="fade">
      <PanelSvg>
        <DashedArrow from={[476, 106]} to={[476, 316]} bend={-28} color={C.terracotta} width={5} />
        <DashedArrow from={[476, 296]} to={[476, 130]} bend={28} color={C.indigo} width={5} />
      </PanelSvg>
    </Beat>

    <Beat at={B.s4_rhyme} fx="pop" origin={[710, 295]}>
      <At x={538} y={272} rotate={-1}>
        <Tag id="e01s4-rhyme" color={C.goldSoft} size={23}>
          THUẬN TAI · DỄ BẮT VẦN
        </Tag>
      </At>
    </Beat>

    <Beat at={B.s4_variant} fx="rise">
      <At x={28} y={442} rotate={-0.5}>
        <DossierCard id="e01s4-var" w={610} title="DỊ BẢN" tabColor={C.silver} attach={["tape"]} padding="10px 22px 14px">
          <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: 36, lineHeight: 1.15 }}>
            “Cầu Trường Tiền sáu nhịp…”
          </div>
        </DossierCard>
      </At>
    </Beat>

    {/* Mascot bust reading archive anchored flush at bottom stage edge */}
    <Beat at={B.s4_ts} fx="rise">
      <MascotAnchor id="e01s4-mascot" anchorMode="bottom_bust" dockY={1280} x={696} pose="reading_archive" folderLabel="HỒ SƠ" height={300} flip pointerTarget={[300, 320]} />
    </Beat>
  </SceneLayout>
);
