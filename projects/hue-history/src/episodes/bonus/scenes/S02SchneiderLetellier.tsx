import React from "react";
import {
  At,
  Backdrop,
  Beat,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  FONT_COMIC,
  Field,
  Hl,
  MascotAnchor,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tint,
  TruongTienBridge,
} from "../../../shared";
import { CanalSketch, PlugIcon, WaterTower } from "../art";
import { BEATS as B } from "../beats";

/**
 * VO 00:40–01:12 — Công báo 5/11/1897 (NĐ 1204) · Schneider & Letellier · 723.826,50 fr ·
 * Schneider: cầu Alexandre III, 28 cầu ở VN → Schneider Electric · Letellier: kênh Panama, nước Yên Phụ ·
 * 5/1899 → cuối 1900, tên gốc cầu Thành Thái · 6 nhịp × 66,66 m · rộng 6 m (4,5 + 0,75 × 2).
 */
const WidthBar: React.FC = () => {
  const seg: ReadonlyArray<[string, number, string]> = [
    ["0,75", 0.75, C.goldSoft],
    ["4,5 m lòng xe", 4.5, C.silverLight],
    ["0,75", 0.75, C.goldSoft],
  ];
  const scale = 72;
  let x = 0;
  return (
    <svg width={6 * scale + 8} height={86} viewBox={`-4 0 ${6 * scale + 8} 86`}>
      {seg.map(([label, m, fill]) => {
        const w = m * scale;
        const g = (
          <g key={`${label}-${x}`}>
            <rect x={x} y={8} width={w} height={40} fill={fill} stroke={C.ink} strokeWidth={4} />
            <text x={x + w / 2} y={36} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={m > 1 ? 22 : 17} fill={C.ink}>
              {label}
            </text>
          </g>
        );
        x += w;
        return g;
      })}
      <path d={`M0 62 L${6 * scale} 62 M0 54 L0 70 M${6 * scale} 54 L${6 * scale} 70`} stroke={C.terracotta} strokeWidth={4} />
      <rect x={6 * scale / 2 - 70} y={58} width={140} height={28} rx={6} fill={C.terracotta} stroke={C.ink} strokeWidth={3} />
      <text x={6 * scale / 2} y={79} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={21} fill={C.paper}>
        TỔNG 6 m
      </text>
    </svg>
  );
};

export const Ep01S02SchneiderLetellier: React.FC = () => (
  <SceneLayout
    kicker="TẬP 01 · HỒI 2"
    badge="1897–1900"
    titleSize={80}
    title={
      <>
        “CHA ĐẺ” THẬT:
        <br />
        <Hl>
          <span style={{ fontSize: 64 }}>SCHNEIDER & LETELLIER</span>
        </Hl>
      </>
    }
  >
    <Backdrop gid="e1s2" variant="day" horizon={790} reflections={[{ x: 490, w: 760 }]} boat={{ x: 120, y: 1150, s: 0.75, flip: true }} />

    {/* L4: Bulletin officiel 11/1897 (reconstructed page) + TRÚNG THẦU */}
    <Beat at={B.s02_gazette} fx="drop">
    <At x={22} y={18} w={430} rotate={-2}>
      <div
        style={{
          background: "#EFE2C4",
          border: `5px solid ${C.ink}`,
          borderRadius: 10,
          boxShadow: `8px 8px 0 ${C.ink}`,
          padding: "12px 18px 16px",
          fontFamily: FONT_BODY,
        }}
      >
        <div style={{ borderBottom: `3px double ${C.ink}`, paddingBottom: 6, textAlign: "center" }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.indigoSoft, letterSpacing: 1 }}>CÔNG BÁO ĐÔNG DƯƠNG</div>
          <div style={{ fontSize: 26, fontWeight: 900, color: C.ink, letterSpacing: 0.5 }}>BULLETIN OFFICIEL</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.ink }}>11/1897 · trang minh họa dựng lại</div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, color: C.terracotta, marginTop: 10 }}>NĐ 1204 · 5/11/1897</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: C.ink, marginTop: 4 }}>Dự án cầu sắt Huế — trúng thầu:</div>
        <Beat inline at={B.s02_winner - 0.3} fx="fade">
          <div style={{ marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 900, color: C.ink, background: "#F6D56E", padding: "0 6px" }}>SCHNEIDER & LETELLIER</span>
          </div>
        </Beat>
        <Beat inline at={B.s02_cost} fx="fade">
          <div style={{ fontSize: 22, fontWeight: 800, color: C.indigo, marginTop: 8 }}>Kinh phí duyệt: 723.826,50 fr</div>
        </Beat>
        {[0, 1].map((i) => (
          <div key={i} style={{ height: 8, background: C.paperShade, borderRadius: 4, marginTop: 8, width: i ? "62%" : "88%" }} />
        ))}
      </div>
    </At>
    </Beat>

    {/* L4: Schneider card — photo, "28 cầu", plug arrive as the VO lists them */}
    <Beat at={B.s02_schneider} fx="right">
    <At x={476} y={18} rotate={1.5}>
      <DossierCard w={404} title="HÃNG SCHNEIDER" attach={["clip"]} padding="10px 14px">
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <Beat inline at={B.s02_alex} fx="pop">
          <Polaroid
            w={150}
            h={110}
            src="assets/archive/pont_alexandre_iii_1900.jpg"
            caption="Alexandre III"
            credit="Khuyết danh · PD"
            rotate={-3}
          />
          </Beat>
          <div style={{ fontFamily: FONT_BODY, flex: 1 }}>
            <Beat inline at={B.s02_alex} fx="fade">
              <div style={{ fontSize: 20, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}>Hãng làm cầu Alexandre III ở Paris</div>
            </Beat>
            <Beat inline at={B.s02_28} fx="fade">
              <div style={{ fontSize: 20, fontWeight: 800, color: C.terracotta, lineHeight: 1.15, marginTop: 6 }}>28 cây cầu ở Việt Nam cuối TK XIX</div>
            </Beat>
          </div>
        </div>
        <Beat inline at={B.s02_electric} fx="fade">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
          <svg width={54} height={54} viewBox="0 0 120 120">
            <PlugIcon x={0} y={0} />
          </svg>
          <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.indigo }}>→ tiền thân Schneider Electric</div>
        </div>
        </Beat>
      </DossierCard>
    </At>
    </Beat>

    {/* L4: Letellier card */}
    <Beat at={B.s02_letellier} fx="right">
    <At x={476} y={400} rotate={-1}>
      <DossierCard w={404} title="HÃNG LETELLIER" attach={["pin"]} padding="8px 14px" shadow={C.river}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <svg width={96} height={108} viewBox="0 0 180 205">
            <WaterTower x={0} y={0} />
          </svg>
          <div style={{ fontFamily: FONT_BODY, width: 250 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.ink, lineHeight: 1.15, paddingRight: 30 }}>Hệ thống nước Yên Phụ (Hà Nội)</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <svg width={92} height={44} viewBox="0 20 200 60">
                <CanalSketch x={0} y={0} />
              </svg>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.ink }}>Kênh đào Panama</div>
            </div>
          </div>
        </div>
      </DossierCard>
    </At>
    </Beat>

    {/* L4: timeline card: 5/1899 → cuối 1900, cầu Thành Thái */}
    <Beat at={B.s02_build} fx="left">
    <At x={28} y={372} rotate={1}>
      <DossierCard w={404} attach={["tape"]} padding="12px 16px">
        <Field k="5/1899" size={22}>
          khởi công (theo hồ sơ Paul Doumer)
        </Field>
        <Field k="cuối 1900" size={22}>
          khánh thành
        </Field>
        <Beat inline at={B.s02_name} fx="pop">
          <div style={{ fontFamily: FONT_COMIC, fontSize: 30, fontWeight: 800, color: C.indigo, marginTop: 4 }}>
            Tên gốc: <Tint color={C.terracotta}>CẦU THÀNH THÁI</Tint>
          </div>
        </Beat>
      </DossierCard>
    </At>
    </Beat>

    {/* L3: the 1900 bridge — narrow, no outside walkways, no balconies */}
    <At x={0} y={586}>
      <TruongTienBridge width={984} id="e1s2-br" paint="grey" balconies={false} walkways={false} numbers />
    </At>
    <Beat at={B.s02_span} fx="wipe" box={[60, 620, 160, 80]}>
    <PanelSvg>
      {/* span length dimension over span 1 */}
      <path d="M69 676 L210 676 M69 664 L69 688 M210 664 L210 688" stroke={C.terracotta} strokeWidth={4} />
      <rect x={84} y={630} width={112} height={34} rx={6} fill={C.paperCard} stroke={C.ink} strokeWidth={3} />
      <text x={140} y={655} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize={21} fill={C.terracotta}>
        66,66 m
      </text>
    </PanelSvg>
    </Beat>
    <Beat at={B.s02_name + 0.3} fx="wipe" box={[290, 540, 140, 170]}>
      <PanelSvg>
        <DashedArrow from={[300, 548]} to={[420, 700]} bend={-30} color={C.terracotta} />
      </PanelSvg>
    </Beat>

    {/* L4: width dimension card — on "lòng xe với hai lề cộng lại" (≈1,5 s before "6 mét") */}
    <Beat at={B.s02_width - 1.5} fx="left">
    <At x={24} y={832} rotate={-1}>
      <DossierCard w={540} title="CẦU THÀNH THÁI · 1900" attach={["clip"]} padding="10px 14px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 22, fontWeight: 900, color: C.ink, marginBottom: 4 }}>6 nhịp thép × 66,66 m</div>
        <WidthBar />
      </DossierCard>
    </At>
    </Beat>

    {/* L5: mascot */}
    <Beat at={B.s02_mascot} fx="rise">
      <MascotAnchor id="b-s02-mascot" anchorMode="bottom_bust" dockY={1280} x={752} pose="surprised" height={280} />
    </Beat>
    <Beat at={B.s02_width - 0.2} fx="pop" origin={[740, 1080]}>
    <At x={570} y={1036}>
      <SpeechBubble w={172} tail="right" size={22}>
        Chật dữ hè, có 6 mét!
      </SpeechBubble>
    </At>
    </Beat>
    <Beat at={B.s02_winner} fx="slam" origin={[320, 290]}>
    <At x={108} y={254}>
      <Stamp id="e1s2-st" text="TRÚNG THẦU" color="green" size={38} rotate={-8} />
    </At>
    </Beat>
  </SceneLayout>
);
