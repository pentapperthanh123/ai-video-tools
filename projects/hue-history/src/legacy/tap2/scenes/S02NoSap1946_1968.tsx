import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  ExplosionIcon,
  FONT_BODY,
  FONT_COMIC,
  Field,
  Hl,
  Mascot,
  PanelSvg,
  Sampan,
  SceneLayout,
  SpeechBubble,
  Stamp,
  Tag,
  TruongTienBridge,
} from "../../../shared";
import { Bomb, FlareBurst, MusicStaff, PontoonBridge, SeaMine, bridgeGeo } from "../art";

/**
 * VO 00:50–01:28 — 20/12/1946 (2h30) công binh Lê Vừa · Trần Bòn, 3 thủy lôi Nhật từ biển Lăng Cô → 500 kg,
 * chặn quân Pháp từ bờ nam; 1948 cầu tạm, 1953 SAEE tái thiết. Mùng 3 Tết Mậu Thân 1968, K14 – Hồ Thanh Tốp,
 * 10 quả bom · 1 tấn → 23h trụ 3 vỡ, nhịp 4 sập; đò ngang + cầu phao; Trầm Tử Thiêng; khuyết 1 cặp vài 27 năm.
 * North half = spans 4–6 (right). Span 4 sits between piers T3 and T4.
 */
const BR = { x: 22, y: 372, w: 940 };
const g = bridgeGeo(BR.x, BR.y, BR.w);

export const Ep02S02NoSap1946_1968: React.FC = () => (
  <SceneLayout
    kicker="TẬP 02 · HỒI 2"
    badge="20/12/1946 · TẾT MẬU THÂN 1968"
    titleSize={84}
    title={
      <>
        <span style={{ fontSize: 72 }}>NỔ SẬP 1946 & 1968</span>
        <br />
        <Hl bg={C.terracotta} color={C.paperCard}>
          CÙNG NỬA BỜ BẮC
        </Hl>
      </>
    }
  >
    <Backdrop gid="e2s2" variant="night" horizon={g.water + 8} reflections={[{ x: 300, w: 420, color: C.goldSoft }]} boat={false} clouds={[{ x: 380, y: 330, s: 0.7 }]} />

    {/* L4: 1946 dossier */}
    <At x={14} y={22} rotate={-1}>
      <DossierCard w={470} title="LẦN 2 · 20/12/1946" tabColor={C.goldSoft} attach={["clip"]} padding="8px 14px 10px 16px">
        <Field size={22} color={C.terracotta}>
          2h30 rạng sáng · thủy lôi 500 kg
        </Field>
        <Field size={18}>Công binh: Lê Vừa, Trần Bòn</Field>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}>
          <svg width="300" height="66" viewBox="0 0 300 66">
            <rect x="2" y="2" width="296" height="62" rx="10" fill="#EFE5CF" stroke={C.ink} strokeWidth="3" />
            <path d="M18 50 C80 56 120 20 180 30 C220 36 250 16 284 14" fill="none" stroke={C.river} strokeWidth="6" strokeLinecap="round" opacity="0.6" />
            <circle cx="24" cy="46" r="8" fill={C.river} stroke={C.ink} strokeWidth="3" />
            <circle cx="276" cy="18" r="8" fill={C.terracotta} stroke={C.ink} strokeWidth="3" />
            <text x="40" y="26" fontFamily={FONT_BODY} fontWeight={900} fontSize="17" fill={C.ink}>Biển Lăng Cô</text>
            <text x="266" y="52" textAnchor="end" fontFamily={FONT_BODY} fontWeight={900} fontSize="17" fill={C.ink}>Huế</text>
            <DashedArrow from={[34, 44]} to={[262, 24]} bend={12} color={C.terracotta} width={3.5} dash="8 6" />
          </svg>
          <svg width="74" height="80" viewBox="0 0 124 144">
            <SeaMine x={0} y={0} />
          </svg>
        </div>
        <Field size={18}>3 thủy lôi Nhật · chặn quân Pháp từ bờ nam</Field>
        <Field size={18} color={C.indigo}>
          1948: cầu tạm → 1953–1954: SAEE (hậu duệ Eiffel)
        </Field>
        <Field size={15} color={C.indigoSoft}>
          Sập 2 hay 3 nhịp phía bắc: các nguồn ghi khác nhau
        </Field>
      </DossierCard>
    </At>

    {/* L4: 1968 dossier */}
    <At x={500} y={30} rotate={1.5}>
      <DossierCard w={372} title="LẦN 3 · TẾT 1968" tabColor={C.terracottaSoft} attach={["pin"]} padding="8px 14px" shadow={C.terracotta}>
        <Field size={21} color={C.terracotta}>
          Mùng 3 Tết Mậu Thân · 23h
        </Field>
        <Field size={18}>Đặc công K14 · thiếu úy Hồ Thanh Tốp</Field>
        <Field size={18}>10 quả bom · 1 tấn gài vào nhịp 4</Field>
        <svg width="330" height="46" viewBox="0 0 520 72">
          <Bomb x={30} y={10} />
          <Bomb x={200} y={10} rotate={4} />
          <Bomb x={370} y={10} rotate={-4} />
        </svg>
        <Field size={23} color={C.terracotta}>
          Trụ 3 vỡ · Nhịp 4 sập
        </Field>
        <Field size={15} color={C.indigoSoft}>
          Có bài ghi đêm 7/2/1968
        </Field>
      </DossierCard>
    </At>

    {/* L3: bridge — span 4 down, pier T3 broken, north half marked */}
    <PanelSvg>
      <FlareBurst x={g.spanC(5) - 60} y={g.archTop - 170} s={0.85} />
    </PanelSvg>
    <At x={BR.x} y={BR.y}>
      <TruongTienBridge width={BR.w} id="e2s2-br" paint="silver" collapsedSpans={[4]} highlightSpans={[5, 6]} numbers balconies walkways />
    </At>
    <PanelSvg>
      <ExplosionIcon x={g.pier(3) - 40} y={g.deck - 62} s={0.4} />
      <path d={`M${g.pier(3) - 8} ${g.deck + 14} l10 10 l-10 10 l12 10`} fill="none" stroke={C.terracotta} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {/* bracket: north half spans 4–6 */}
      <path d={`M${g.spanL(4) + 4} ${g.archTop - 22} L${g.spanL(4) + 4} ${g.archTop - 40} L${g.spanR(6) - 4} ${g.archTop - 40} L${g.spanR(6) - 4} ${g.archTop - 22}`} fill="none" stroke={C.goldSoft} strokeWidth="6" strokeLinejoin="round" />
      <DashedArrow from={[640, 344]} to={[g.spanC(4) - 10, g.deck + 6]} bend={30} color={C.terracotta} width={4} />
    </PanelSvg>
    <At x={g.spanL(4) + 80} y={g.archTop - 82}>
      <Tag size={20} color={C.goldSoft}>NỬA BỜ BẮC</Tag>
    </At>
    <At x={g.spanL(1) - 6} y={g.archTop - 64}>
      <Tag size={20} color={C.paperCard}>BỜ NAM</Tag>
    </At>

    {/* lower-left: divided city — ferry + pontoon + song */}
    <At x={30} y={g.bottom + 8}>
      <Stamp id="e2s2-st" text="HUẾ BỊ CHIA CẮT" size={30} rotate={-3} color="gold" />
    </At>
    <PanelSvg>
      <PontoonBridge x={30} y={g.bottom + 92} w={420} />
      <Sampan x={130} y={g.bottom + 236} s={0.62} />
      <MusicStaff x={240} y={g.bottom + 180} w={250} />
    </PanelSvg>
    <At x={300} y={g.bottom + 62}>
      <Tag size={19} color={C.paperCard}>Cầu phao tạm</Tag>
    </At>
    <At x={40} y={g.bottom + 150}>
      <Tag size={19} color={C.paperCard}>Đò ngang</Tag>
    </At>
    <At x={30} y={g.bottom + 254} w={470}>
      <div style={{ fontFamily: FONT_COMIC, fontWeight: 800, fontSize: 23, lineHeight: 1.1, color: C.paperCard, background: "rgba(43,45,66,0.9)", border: `3px solid ${C.ink}`, borderRadius: 10, padding: "4px 10px" }}>
        “Cầu thân ái đêm nay gãy một nhịp rồi…”
        <div style={{ fontFamily: FONT_BODY, fontSize: 15, fontWeight: 700, color: C.goldSoft }}>— nhạc sĩ Trầm Tử Thiêng</div>
      </div>
    </At>

    {/* lower-right: 27 years with one pair of trusses missing */}
    <At x={500} y={g.bottom + 16} rotate={-1}>
      <DossierCard w={380} title="1968 → 1995" tabColor={C.gold} attach={["tape"]} padding="8px 12px">
        <div style={{ height: 100, marginTop: -4 }}>
          <TruongTienBridge width={350} id="e2s2-mini" paint="silver" flatDeckSpans={[4]} highlightSpans={[4]} balconies={false} walkways={false} />
        </div>
        <Field size={20}>1 năm sau: vá tạm dầm sắt (chỉ còn 5 cặp vòm)</Field>
        <Field size={22} color={C.terracotta}>
          Khuyết 1 cặp vài: 27 năm
        </Field>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={760} y={g.bottom + 214}>
      <Mascot pose="reading_archive" height={190} folderLabel="1968" />
    </At>
    <At x={530} y={g.bottom + 252}>
      <SpeechBubble w={220} tail="right" size={24}>
        Ba lần đều bờ bắc nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
