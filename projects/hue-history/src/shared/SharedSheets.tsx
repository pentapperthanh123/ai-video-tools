import React from "react";
import { AbsoluteFill } from "remotion";
import {
  BridgeSection,
  C,
  DossierCard,
  EiffelTower,
  FONT_BODY,
  FONT_COMIC,
  Field,
  HuongRiverMap,
  MASCOT_POSES,
  Mascot,
  type MascotPose,
  NotEqual,
  PaperBackground,
  Polaroid,
  STAMPS,
  SpeechBubble,
  Stamp,
  Tag,
  TimelineStrip,
  TruongTienBridge,
} from ".";

const POSE_VI: Record<MascotPose, string> = {
  neutral: "neutral · đứng chào",
  surprised: "surprised · ngạc nhiên",
  magnifying_glass: "magnifying_glass · soi kính lúp",
  pointing: "pointing · chỉ tay",
  reading_archive: "reading_archive · lật hồ sơ",
  shrug_question: "shrug_question · nhún vai hỏi",
};

/** Mascot turnaround sheet (1920x1080) — locked reference for every episode. */
export const MascotTurnaroundSheet: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT_BODY }}>
    <PaperBackground />
    <div style={{ position: "absolute", left: 60, top: 40, fontSize: 54, fontWeight: 900, color: C.indigo }}>
      LINH VẬT “MÈO MỆ” · TURNAROUND SHEET (KHÓA TẠO HÌNH)
    </div>
    <div style={{ position: "absolute", left: 60, top: 112, fontSize: 26, fontWeight: 700, color: C.indigoSoft }}>
      Nón lá có quai · áo dài ngũ thân tím than #2B2D42 (cổ đứng, vạt chéo, 5 khuy đồng #C89B3C, xẻ tà) · quần trắng · đuôi cong · viền 5px #1E1E1E
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 200, display: "flex", justifyContent: "space-between" }}>
      {MASCOT_POSES.map((p) => (
        <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 300 }}>
          <div style={{ height: 600, display: "flex", alignItems: "flex-end" }}>
            <Mascot pose={p} height={520} folderLabel="1897" />
          </div>
          <div style={{ marginTop: 26, fontSize: 24, fontWeight: 800, color: C.ink, textAlign: "center" }}>{POSE_VI[p]}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

/** Single pose on transparent background (480x640) for PNG export. */
export const MascotPoseStill: React.FC<{ readonly pose: MascotPose }> = ({ pose }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 10 }}>
    <Mascot pose={pose} height={600} folderLabel="HỒ SƠ" />
  </AbsoluteFill>
);

/** Kit sheet: stamps, dossier, polaroid, arrows, bubble, timeline, bridge, section, Eiffel, map. 1920x1080 x2 */
export const PropsKitSheet: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: FONT_BODY }}>
    <PaperBackground />
    <div style={{ position: "absolute", left: 60, top: 36, fontSize: 50, fontWeight: 900, color: C.indigo }}>BỘ ĐẠO CỤ DÙNG CHUNG · SERIES SÔNG HƯƠNG</div>
    <div style={{ position: "absolute", left: 60, top: 120, width: 1100, display: "flex", flexWrap: "wrap", gap: 28 }}>
      {Object.values(STAMPS).map((t, i) => (
        <Stamp key={t} id={`kit-st${i}`} text={t} size={44} rotate={i % 2 ? 6 : -6} color={t === "TRÚNG THẦU" || t === "CHÍNH CHỦ" ? "green" : t === "BẢO VẬT QUỐC GIA" ? "gold" : "red"} />
      ))}
    </div>
    <div style={{ position: "absolute", left: 60, top: 460 }}>
      <DossierCard w={420} title="HỒ SƠ 1897" attach={["clip"]}>
        <Field k="Trúng thầu">Schneider & Letellier</Field>
        <Field k="NĐ 1204" size={24}>5/11/1897</Field>
      </DossierCard>
    </div>
    <div style={{ position: "absolute", left: 540, top: 470 }}>
      <DossierCard w={360} attach={["pin", "tapeCorners"]} bg="#FFF6E0" shadow={C.terracotta}>
        <Field>Thẻ ghim + băng dính góc</Field>
      </DossierCard>
    </div>
    <div style={{ position: "absolute", left: 960, top: 450 }}>
      <Polaroid w={300} h={220} caption="Polaroid minh họa" credit="illustrated_reconstruction" kind="illustrated_reconstruction">
        <svg width="268" height="220" viewBox="0 0 268 220">
          <rect width="268" height="220" fill={C.riverLight} />
          <g transform="translate(0 60)">
            <TruongTienBridge width={268} id="kit-pol" />
          </g>
        </svg>
      </Polaroid>
    </div>
    <div style={{ position: "absolute", left: 60, top: 760, display: "flex", gap: 40, alignItems: "center" }}>
      <SpeechBubble w={360} tail="bottom-left">Trật lất rồi nghen!</SpeechBubble>
      <NotEqual size={140} />
      <Tag>HỒ SƠ 1937</Tag>
      <div style={{ fontFamily: FONT_COMIC, fontSize: 40, fontWeight: 800 }}>Baloo 2: Ừ, rứa đó nghen!</div>
    </div>
    <div style={{ position: "absolute", left: 60, top: 940 }}>
      <TimelineStrip w={1000} items={[{ year: "1897" }, { year: "1900" }, { year: "1904" }, { year: "1919" }, { year: "1937" }, { year: "2026" }]} active={[4]} />
    </div>
    <div style={{ position: "absolute", right: 40, top: 40 }}>
      <HuongRiverMap width={380} height={640} id="kit-map" labels={["thienMu", "truongTien", "dongBa", "thuanAn"]} showConHenProject showThuanAnBridge />
    </div>
    <div style={{ position: "absolute", left: 60, top: 1090 }}>
      <TruongTienBridge width={1160} id="kit-br" numbers bankLabels crackSpans={[{ span: 4, label: "1968" }]} />
    </div>
    <div style={{ position: "absolute", left: 1250, top: 760 }}>
      <EiffelTower height={460} id="kit-eif" />
    </div>
    <div style={{ position: "absolute", left: 60, top: 1480, display: "flex", gap: 20 }}>
      <BridgeSection variant="1900" width={440} />
      <BridgeSection variant="1939" width={440} />
      <BridgeSection variant="1995" width={440} />
      <BridgeSection variant="2017" width={440} />
    </div>
  </AbsoluteFill>
);
