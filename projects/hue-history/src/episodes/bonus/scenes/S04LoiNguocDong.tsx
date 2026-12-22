import React from "react";
import {
  At,
  Backdrop,
  Beat,
  BridgeSection,
  C,
  CitationBadge,
  Craftsman,
  DossierCard,
  FONT_BODY,
  FONT_COMIC,
  Field,
  Hl,
  MascotAnchor,
  PaintBrush,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Tag,
  TimelineStrip,
  TruongTienBridge,
} from "../../../shared";
import { BEATS as B } from "../beats";

/**
 * VO 01:43–02:26 — 1904 bão Giáp Thìn (Daydé et Pillé vá) · 1919 Clémenceau · 1923 Eiffel mất · 1937 SCLP → SAEE ·
 * 2 lớp xi măng cốt sắt → nặng, gỉ · VP 14 Rheinart (Ngô Quyền) · KS Martin André · Trường Bá công Huế · làng rèn Hiền Lương ·
 * 20/6/1937–29/11/1939 (29 tháng) · cầu tạm · xe 5,6 m · gờ 0,3 m × 2 · đi bộ 1,95 m × 2 ngoài vòm · trụ +0,6 m → 10 bao lơn ·
 * nắn đều 6 nhịp · 2 lớp lót đỏ + 2 lớp nhũ bạc · hơn 6/10 tiền xây cầu mới.
 */
const DimChip: React.FC<{ readonly k: string; readonly v: string; readonly color?: string }> = ({ k, v, color = C.indigo }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "baseline",
      gap: 6,
      background: C.paper,
      border: `3px solid ${C.ink}`,
      borderRadius: 8,
      padding: "2px 10px",
      boxShadow: `3px 3px 0 ${C.ink}`,
      fontFamily: FONT_BODY,
    }}
  >
    <span style={{ fontSize: 17, fontWeight: 800, color: C.indigoSoft }}>{k}</span>
    <span style={{ fontSize: 24, fontWeight: 900, color }}>{v}</span>
  </div>
);

export const Ep01S04LoiNguocDong: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · HỒI 4"
    badge="1937–1939"
    titleSize={82}
    title={
      <>
        HẬU DUỆ EIFFEL
        <br />
        <Hl>“THAY ÁO”</Hl> CẦU
      </>
    }
  >
    <Backdrop gid="e1s4" variant="day" horizon={850} reflections={[{ x: 300, w: 560 }]} boat={{ x: 240, y: 1150, s: 0.7 }} />

    {/* L4: timeline 1904 → 1937 */}
    <Beat at={B.s04_timeline} fx="drop">
    <At x={16} y={8}>
      <DossierCard w={866} attach={[]} padding="2px 10px 6px">
        <TimelineStrip
          w={840}
          size={26}
          active={[3]}
          items={[
            { year: "1904", label: "Bão Giáp Thìn · Daydé et Pillé vá", at: B.s04_1904 },
            { year: "1919", label: "đổi tên cầu Clémenceau", at: B.s04_1919 },
            { year: "1923", label: "Gustave Eiffel mất", at: B.s04_1923 },
            { year: "1937", label: "SCLP → SAEE", at: B.s04_1937 },
          ]}
        />
      </DossierCard>
    </At>
    </Beat>

    {/* L3/L4: cross-section slider 1900 → 1939 */}
    <Beat at={B.s04_heavy} fx="rise">
    <At x={16} y={148}>
      <DossierCard w={866} title="MẶT CẮT NGANG · KÉO 1900 → 1939" attach={["clip"]} padding="6px 12px 10px" shadow={C.river}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
          <div style={{ width: 288 }}>
            <BridgeSection variant="1900" width={274} showTitle={false} />
            <div style={{ fontFamily: FONT_COMIC, fontSize: 24, fontWeight: 800, color: C.indigoSoft, lineHeight: 1 }}>1900</div>
            <div style={{ margin: "3px 0" }}>
              <DimChip k="Rộng" v="6 m TRONG vòm" />
            </div>
            <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 700, color: C.ink, lineHeight: 1.12 }}>đi bộ chen trong vòm · về sau đắp thêm 2 lớp xi măng cốt sắt → nặng, gỉ</div>
          </div>
          {/* slider + 1939 section: wipe in on "kéo 1900 → 1939" */}
          <Beat inline at={B.s04_section} fx="fade">
          <div style={{ width: 32, paddingTop: 64 }}>
            <svg width={32} height={120} viewBox="0 0 40 120">
              <rect x="16" y="0" width="8" height="120" rx="4" fill={C.paperShade} stroke={C.ink} strokeWidth="2.5" />
              <rect x="4" y="44" width="32" height="32" rx="7" fill={C.gold} stroke={C.ink} strokeWidth="4" />
              <path d="M14 60 L26 60 M21 54 L27 60 L21 66" stroke={C.ink} strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          </Beat>
          <Beat inline at={B.s04_section + 0.3} fx="wipe" wipeSec={1.0}>
          <div style={{ width: 444, position: "relative" }}>
            <BridgeSection variant="1939" width={444} showTitle={false} />
            <div style={{ position: "absolute", left: 4, top: 0, fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta }}>1939</div>
          </div>
          </Beat>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
          <Beat inline at={B.s04_lane} fx="pop">
            <DimChip k="Lòng xe" v="5,6 m" color={C.stampGreen} />
          </Beat>
          <Beat inline at={B.s04_curb} fx="pop">
            <DimChip k="Gờ chắn" v="0,3 m × 2" />
          </Beat>
          <Beat inline at={B.s04_walk} fx="pop">
            <DimChip k="Đi bộ NGOÀI vòm" v="1,95 m × 2" color={C.terracotta} />
          </Beat>
          <Beat inline at={B.s04_balcony} fx="pop">
            <DimChip k="5 trụ nới" v="+0,6 m/bên → 10 bao lơn" />
          </Beat>
        </div>
      </DossierCard>
    </At>
    </Beat>

    {/* L3: elevation under repair — scaffold, craftsmen, silver brush */}
    <At x={0} y={674}>
      <TruongTienBridge width={616} id="e1s4-br" paint="silver" balconies walkways scaffold={[2, 3, 4, 5]} />
    </At>
    <Beat at={B.s04_workers} fx="drop">
      <PanelSvg>
        <Craftsman x={150} y={700} s={0.55} tool="hammer" shirt="#6E7F8F" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s04_workers + 0.65} fx="drop">
      <PanelSvg>
        <Craftsman x={330} y={700} s={0.55} tool="wrench" shirt="#7E6A55" />
      </PanelSvg>
    </Beat>
    <Beat at={B.s04_paint} fx="drop">
      <PanelSvg>
        <PaintBrush x={500} y={704} s={0.6} rotate={-28} paint={C.silver} />
      </PanelSvg>
    </Beat>
    {/* temporary walkway plank (cầu tạm) */}
    <Beat at={B.s04_temp} fx="wipe" box={[20, 830, 572, 60]} wipeSec={0.6}>
      <PanelSvg>
        <rect x="20" y="836" width="572" height="9" fill="#A88457" stroke={C.ink} strokeWidth="3" />
      </PanelSvg>
      <At x={30} y={858} rotate={-1}>
        <Tag size={19} color={C.goldSoft}>
          cầu tạm cho dân đi · nắn đều 6 nhịp
        </Tag>
      </At>
    </Beat>

    {/* L4: works dossier */}
    <Beat at={B.s04_office} fx="right">
    <At x={588} y={644} rotate={1}>
      <DossierCard w={300} title="THI CÔNG" attach={["pin"]} padding="6px 12px" shadow={C.terracotta}>
        <Beat inline at={B.s04_29 - 0.6} fx="fade">
          <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 800, color: C.ink }}>20/6/1937 – 29/11/1939</div>
        </Beat>
        <Beat inline at={B.s04_29} fx="pop">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.terracotta, lineHeight: 1 }}>29 THÁNG</div>
        </Beat>
        <Field size={16}>VP: 14 Rheinart (nay Ngô Quyền)</Field>
        <Beat inline at={B.s04_andre} fx="fade">
          <div style={{ marginTop: 4 }}>
            <CitationBadge id="b-s04-andre" entityId="martin_andre" tabLabel="" attach={[]} width={262} bg={C.paper} />
          </div>
        </Beat>
      </DossierCard>
    </At>
    </Beat>

    {/* L4: craftsmen + paint card */}
    <Beat at={B.s04_workers + 0.3} fx="rise">
    <At x={22} y={918} rotate={0.5}>
      <DossierCard w={524} attach={["pin"]} padding="8px 30px 8px 14px">
        <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.indigo, lineHeight: 1.2 }}>
          Thợ cơ khí Trường Bá công Huế + thợ rèn làng Hiền Lương
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0 8px", fontFamily: FONT_BODY, fontSize: 19, fontWeight: 800, color: C.ink, lineHeight: 1.2, marginTop: 2 }}>
          <Beat inline at={B.s04_paint} fx="fade">
            2 lớp lót đỏ + <span style={{ background: C.silverLight, padding: "0 4px", border: `2px solid ${C.ink}` }}>2 lớp nhũ bạc</span> ·
          </Beat>
          <Beat inline at={B.s04_cost} fx="pop">
            tốn hơn 6/10 tiền xây cầu mới
          </Beat>
        </div>
      </DossierCard>
    </At>
    </Beat>

    {/* L5: mascot */}
    <Beat at={B.s04_mascot} fx="rise">
      <MascotAnchor id="b-s04-mascot" anchorMode="bottom_bust" dockY={1280} x={748} pose="pointing" height={280} flip />
    </Beat>
    <Beat at={B.s04_mascot + 0.3} fx="pop" origin={[740, 1080]}>
      <At x={556} y={1044}>
        <SpeechBubble w={174} tail="right" size={21}>
          Bung cánh rồi nè!
        </SpeechBubble>
      </At>
    </Beat>
  </SceneLayout>
);
