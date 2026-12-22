import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  FONT_BODY,
  Field,
  Hl,
  Mascot,
  PanelSvg,
  PaperDefs,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  StormIcon,
  Tag,
  TruongTienBridge,
} from "../../../shared";
import { HuongNguyenGhost, OctagonPlan, PhuocDuyenTower, TempleYard } from "../art";

/**
 * VO 01:02–01:44 — tháp Phước Duyên: ý tưởng Minh Mạng, 1844 Thiệu Trị xây mừng "bát thọ" bà nội, tên gốc Từ Nhân;
 * cao 21 m (UNESCO: 21,24 m), 7 tầng bát giác, thang xoắn ốc lên tầng cao nhất (xưa đặt tượng Phật vàng), nay đóng bảo tồn;
 * đình Hương Nguyện (Pháp luân quay theo gió) sập hoàn toàn trong bão Giáp Thìn 11/9/1904 (cùng trận thổi bay 4 vài cầu Trường Tiền – Tập 2).
 */
export const Ep04S02ThapPhuocDuyen: React.FC = () => (
  <SceneLayout
    kicker="TẬP 04 · HỒI 2"
    badge="1844 · 1904 · 2026"
    titleSize={80}
    title={
      <>
        LỚP 2: <Hl>THÁP 7 TẦNG</Hl>
        <br />
        <span style={{ fontSize: 66 }}>& đình biến mất năm 1904</span>
      </>
    }
  >
    <Backdrop gid="e4s2" horizon={990} reflections={[{ x: 300, w: 260 }]} boat={{ x: 640, y: 1180, s: 0.7 }} clouds={[{ x: 470, y: 330, s: 0.55 }]} />
    <PanelSvg>
      <PaperDefs id="e4s2y" />
      <TempleYard y={930} h={60} gid="e4s2y" />
      {/* hero: longitudinal cut-away */}
      <PhuocDuyenTower x={290} y={944} s={1.12} gid="e4s2-t" cutaway tierNumbers />
      {/* empty forecourt today + ghost pavilion */}
      <HuongNguyenGhost x={752} y={944} s={0.74} />
    </PanelSvg>

    {/* archival close-up of the tiers */}
    <At x={18} y={22}>
      <Polaroid
        w={210}
        h={128}
        src="assets/archive/thien_mu_phuoc_duyen_2012.jpg"
        caption="Tháp, 2012"
        credit="Ảnh: David McKelvey · CC BY 2.0 · Wikimedia Commons"
        kind="archival_photo"
        rotate={-4}
      />
    </At>

    {/* fact card */}
    <At x={470} y={18} rotate={1}>
      <DossierCard w={410} title="THÁP PHƯỚC DUYÊN" attach={["clip"]} padding="10px 16px">
        <Field k="1844" size={23}>
          vua Thiệu Trị xây
        </Field>
        <Field size={17} color={C.indigoSoft}>
          mừng lễ “bát thọ” bà nội · ý tưởng từ vua Minh Mạng
        </Field>
        <Field k="Tên gốc" size={22}>
          Từ Nhân → <span style={{ color: C.terracotta }}>Phước Duyên</span>
        </Field>
        <Field k="Cao" size={23}>
          21 m
        </Field>
        <Field size={17} color={C.indigoSoft}>
          hồ sơ UNESCO dẫn lại: 21,24 m
        </Field>
      </DossierCard>
    </At>

    {/* call-outs on the section */}
    <PanelSvg>
      <OctagonPlan x={84} y={330} s={0.9} />
      <DashedArrow from={[130, 330]} to={[200, 420]} bend={-20} color={C.indigo} />
      <DashedArrow from={[90, 590]} to={[268, 600]} bend={16} color={C.gold} />
      <DashedArrow from={[96, 820]} to={[258, 852]} bend={10} color={C.terracotta} />
      <DashedArrow from={[340, 300]} to={[302, 340]} bend={6} color={C.gold} />
    </PanelSvg>
    <At x={26} y={390} w={150}>
      <Tag size={18}>7 tầng bát giác</Tag>
    </At>
    <At x={12} y={536} w={170}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 19, fontWeight: 900, background: C.goldSoft, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "4px 8px", lineHeight: 1.12 }}>
        Thang xoắn ốc lên tầng 7
      </div>
    </At>
    <At x={12} y={754} w={170}>
      <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 900, color: C.paper, background: C.terracotta, border: `3px solid ${C.ink}`, borderRadius: 10, padding: "4px 8px", lineHeight: 1.12 }}>
        2026: đóng cửa, bảo tồn gạch cổ
      </div>
    </At>
    <At x={330} y={268} rotate={-2}>
      <Tag size={16} color={C.goldSoft}>xưa đặt tượng Phật vàng</Tag>
    </At>

    {/* storm 1904 + mini Trường Tiền (Tập 2) */}
    <PanelSvg>
      <StormIcon x={640} y={432} s={0.74} label="1904" />
    </PanelSvg>
    <At x={490} y={318} rotate={-2}>
      <DossierCard w={270} attach={["tape"]} padding="6px 10px" shadow={C.silverDark}>
        <TruongTienBridge width={244} id="e4s2-br" paint="grey" collapsedSpans={[5, 6]} balconies={false} walkways={false} />
        <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 800, color: C.indigoSoft, textAlign: "center" }}>Tập 2: cùng trận bão, cầu trôi 4 vài</div>
      </DossierCard>
    </At>
    <At x={700} y={570} rotate={3}>
      <DossierCard w={180} attach={["pin"]} padding="6px 10px" shadow={C.terracotta}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 18, fontWeight: 900, lineHeight: 1.1 }}>Đình Hương Nguyện</div>
        <div style={{ fontFamily: FONT_BODY, fontSize: 16, fontWeight: 700, color: C.indigoSoft, lineHeight: 1.1 }}>1844 · Pháp luân quay theo gió</div>
      </DossierCard>
    </At>
    <At x={560} y={878} rotate={-4}>
      <Stamp id="e4s2-st" text="SẬP 11/9/1904" size={30} rotate={-4} />
    </At>

    {/* mascot */}
    <At x={486} y={728}>
      <Mascot pose="magnifying_glass" height={196} />
    </At>
    <At x={470} y={600}>
      <SpeechBubble w={206} tail="bottom-left" size={21}>
        Sân trống ni từng có đình nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
