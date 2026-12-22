import React from "react";
import {
  At,
  Backdrop,
  BalanceScale,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  HuongRiverMap,
  Mascot,
  NewsClipping,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TruongTienBridge,
} from "../../../shared";
import { ConcreteSign, SteelFrameSign, bridgeGeo } from "../art";

/**
 * VO 03:10–03:25 — Tuổi Trẻ 7/2026: xóa chữ "Tràng Tiền" trên hai khung thép chưa nằm trong danh mục sửa chữa;
 * bảng bê tông "Trường Tiền" vs khung sắt "Tràng Tiền"; câu hỏi cho khán giả; Tập 3: "Cầu Mới" hơn 50 tuổi + cầu vượt sông, vượt biển 2026.
 */
const BR = { x: 22, y: 520, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);

export const Ep02S06ChotTap3: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · CHỐT"
    badge="7/2026 · BIỂN CHƯA GỠ"
    titleSize={86}
    title={
      <>
        BẠN QUEN GỌI
        <br />
        <Hl>TÊN NÀO?</Hl>
      </>
    }
  >
    <Backdrop gid="e2s6" variant="dusk" horizon={g.water + 8} reflections={[{ x: 480, w: 760 }]} boat={{ x: 640, y: 1150, s: 0.75 }} clouds={[]} />

    {/* split background halves */}
    <PanelSvg>
      <path d="M0 0 L470 0 L420 330 L0 330 Z" fill={C.paperShade} opacity="0.75" />
      <path d="M484 0 L984 0 L984 330 L434 330 Z" fill={C.silverLight} opacity="0.75" />
      <path d="M477 -4 L427 334" stroke={C.ink} strokeWidth="12" />
      <path d="M477 -4 L427 334" stroke={C.gold} strokeWidth="6" />
    </PanelSvg>

    {/* L4: the two boards side by side */}
    <PanelSvg>
      <ConcreteSign x={14} y={40} s={1.0} text="TRƯỜNG TIỀN" size={40} />
      <SteelFrameSign x={486} y={22} s={0.9} text="TRÀNG TIỀN" size={48} />
    </PanelSvg>
    <At x={40} y={236}>
      <Tag size={22} color={C.goldSoft} rotate={-2}>
        Trái: bảng bê tông
      </Tag>
    </At>
    <At x={510} y={236}>
      <Tag size={22} color={C.paperCard} rotate={2}>
        Phải: khung sắt hai đầu cầu
      </Tag>
    </At>

    {/* newspaper note */}
    <PanelSvg>
      <NewsClipping x={500} y={312} w={380} h={196} masthead="TUỔI TRẺ · 18/7/2026" rotate={2} />
    </PanelSvg>
    <At x={522} y={372} w={340} rotate={2}>
      <div style={{ fontFamily: FONT_BODY, lineHeight: 1.16 }}>
        <div style={{ fontSize: 17, fontWeight: 800, color: C.indigoSoft }}>Đại diện ban quản lý dự án:</div>
        <span style={{ fontSize: 22, fontWeight: 800, background: "#F6D56E", padding: "0 4px", boxDecorationBreak: "clone" }}>
          xóa chữ “Tràng Tiền” trên hai khung thép chưa nằm trong danh mục sửa chữa lần này
        </span>
      </div>
    </At>
    <At x={680} y={470}>
      <Stamp id="e2s6-cg" text="CHƯA GỠ" size={38} rotate={-10} />
    </At>

    {/* L5: mascot weighs both names */}
    <At x={190} y={330}>
      <Mascot pose="shrug_question" height={250} />
    </At>
    <At x={10} y={346}>
      <SpeechBubble w={196} tail="right" size={23}>
        Tháo hay giữ, rứa hè?
      </SpeechBubble>
    </At>
    <PanelSvg>
      <DashedArrow from={[860, 500]} to={[g.pier(6) + 6, g.deck - 52]} bend={-30} color={C.terracotta} width={4} />
    </PanelSvg>

    {/* L3: the bridge today — silver, both portals */}
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s6-br" paint="silver" balconies walkways lights />
    </At>
    <PanelSvg>
      <SteelFrameSign x={g.pier(0) - 44} y={g.deck - 50} s={0.2} text="TRÀNG TIỀN" size={50} />
      <SteelFrameSign x={g.pier(6) - 44} y={g.deck - 50} s={0.2} text="TRÀNG TIỀN" size={50} />
    </PanelSvg>

    {/* comment prompt + balance */}
    <PanelSvg>
      <BalanceScale x={650} y={g.bottom + 4} s={0.95} left="TRƯỜNG" right="TRÀNG" tilt={-6} />
    </PanelSvg>
    <At x={622} y={g.bottom + 178}>
      <Tag size={20} color={C.goldSoft}>Bình luận: bạn chọn bên nào?</Tag>
    </At>

    {/* next episode preview */}
    <At x={14} y={g.bottom + 22} rotate={-1}>
      <DossierCard w={580} title="TẬP SAU · TẬP 3" tabColor={C.gold} attach={["pin"]} padding="8px 12px 10px 196px" shadow={C.terracotta}>
        <Field size={24} color={C.indigo}>
          Vì sao “Cầu Mới” hơn 50 tuổi vẫn là Mới?
        </Field>
        <Field size={17} color={C.indigoSoft}>
          + làn sóng cầu vượt sông, vượt biển tới 2026
        </Field>
        <Field size={19} color={C.terracotta}>
          Cầu Mới & 8 cây cầu sông Hương
        </Field>
      </DossierCard>
    </At>
    <At x={36} y={g.bottom + 64}>
      <div style={{ border: `4px solid ${C.ink}`, borderRadius: 10, overflow: "hidden", width: 150, height: 150 }}>
        <HuongRiverMap width={142} height={142} id="e2s6-map" view={[150, 300, 420, 420]} bridges="all" showBanks={false} />
      </div>
    </At>
  </SceneLayout>
);
