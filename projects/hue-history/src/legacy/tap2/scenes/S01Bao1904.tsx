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
  HuongRiverMap,
  Mascot,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Stamp,
  StormIcon,
  Tag,
  Tape,
} from "../../../shared";
import { CementMixer, LooseTruss, StormPhotoReconstruction, WindSwirl } from "../art";

/**
 * VO 00:14–00:50 — giai thoại Thành Thái / Khâm sứ J. Auvergne (TRUYỀN MIỆNG); 11/9/1904 bão Giáp Thìn
 * (Đại Nam Thực Lục: ngập Cấm thành, cột cờ Kỳ Đài gãy); 4 vài: 1 tại chỗ, 2 trước chợ Đông Ba, 1 trôi ~3 km tới Bãi Dâu
 * (Phan Văn Dật); vợ chồng Pannier chụp ảnh; 1906 Daydé et Pillé (cầu Long Biên) làm lại 4 vài + mặt bê tông.
 */

// map frame (panel coords) and its view (map coords) — same aspect ratio, so no letterboxing
const MF = { x: 20, y: 318, w: 540, h: 500 };
const VIEW: [number, number, number, number] = [316, 478, 200, 200 * ((MF.h - 10) / (MF.w - 10))];
const K = (MF.w - 10) / VIEW[2];
const m2p = (mx: number, my: number): [number, number] => [MF.x + 5 + (mx - VIEW[0]) * K, MF.y + 5 + (my - VIEW[1]) * K];

const SPOT_BRIDGE: [number, number] = [372, 530];
const SPOT_DONGBA: [number, number] = [388, 562];
const SPOT_BAIDAU: [number, number] = [444, 641];

export const Ep02S01Bao1904: React.FC = () => {
  const pb = m2p(...SPOT_BRIDGE);
  const pd = m2p(...SPOT_DONGBA);
  const pz = m2p(...SPOT_BAIDAU);
  const pDongBaBank = m2p(432, 548);
  const pBaiDauBank = m2p(486, 640);
  return (
    <SceneLayout
      kicker="TẬP 02 · HỒI 1"
      badge="BÃO GIÁP THÌN"
      titleSize={84}
      title={
        <>
          11/9/1904: BÃO
          <br />
          <Hl>CUỐN 4 VÀI CẦU</Hl>
        </>
      }
    >
      <Backdrop gid="e2s1" variant="storm" horizon={1010} boat={{ x: 600, y: 1160, s: 0.75 }} clouds={[{ x: 560, y: 250, s: 0.9 }, { x: 760, y: 560, s: 0.7 }]} />

      {/* L4 top-left: folklore (labelled as folklore) */}
      <At x={16} y={22} rotate={-1.5}>
        <DossierCard w={530} title="GIAI THOẠI DÂN GIAN" tabColor={C.goldSoft} attach={["clip"]} padding="10px 16px">
          <div style={{ fontFamily: FONT_BODY, lineHeight: 1.18 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.indigoSoft }}>Vua Thành Thái hỏi:</div>
            <div style={{ fontSize: 25, fontWeight: 800 }}>“Cầu có chắc không?”</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: C.indigoSoft, marginTop: 6 }}>Khâm sứ J. Auvergne đáp:</div>
            <div style={{ fontSize: 25, fontWeight: 800 }}>“Khi nào cầu này gãy thì Pháp sẽ trả lại nước An Nam.”</div>
          </div>
        </DossierCard>
      </At>

      {/* L4 top-right: Đại Nam Thực Lục */}
      <At x={550} y={30} rotate={2}>
        <DossierCard w={330} title="ĐẠI NAM THỰC LỤC" tabColor={C.silver} attach={[]} padding="10px 14px" shadow={C.terracotta}>
          <Field size={24} color={C.terracotta}>
            11/9/1904
          </Field>
          <Field size={22}>Bão Giáp Thìn</Field>
          <Field size={20} color={C.indigoSoft}>
            · Nước ngập cả Cấm thành
          </Field>
          <Field size={20} color={C.indigoSoft}>
            · Cột cờ Kỳ Đài gãy ngang
          </Field>
        </DossierCard>
        <Tape w={100} rotate={-6} style={{ left: 190, bottom: -30 }} />
      </At>

      <At x={250} y={204}>
        <Stamp id="e2s1-tm" text="TRUYỀN MIỆNG" size={34} rotate={-6} />
      </At>

      {/* L3: map — 4 trusses flung to 3 spots */}
      <At x={MF.x} y={MF.y} w={MF.w} h={MF.h}>
        <div style={{ position: "absolute", inset: 0, border: `5px solid ${C.ink}`, borderRadius: 14, overflow: "hidden", boxShadow: `8px 8px 0 ${C.indigo}` }}>
          <HuongRiverMap
            width={MF.w - 10}
            height={MF.h - 10}
            id="e2s1-map"
            view={VIEW}
            bridges={[]}
            labels={[]}
            showBanks={false}
            extra={
              <g>
                <g transform={`translate(${SPOT_BRIDGE[0]} ${SPOT_BRIDGE[1]}) rotate(-40)`}>
                  <rect x="-24" y="-4" width="48" height="8" rx="2" fill={C.indigo} stroke={C.ink} strokeWidth="1.6" />
                </g>
                <LooseTruss x={SPOT_BRIDGE[0] - 8} y={SPOT_BRIDGE[1] + 4} s={0.3} rotate={12} />
                <LooseTruss x={SPOT_DONGBA[0] - 12} y={SPOT_DONGBA[1] - 6} s={0.3} rotate={-20} />
                <LooseTruss x={SPOT_DONGBA[0] - 2} y={SPOT_DONGBA[1] + 4} s={0.3} rotate={28} />
                <LooseTruss x={SPOT_BAIDAU[0] - 10} y={SPOT_BAIDAU[1] - 4} s={0.3} rotate={-12} />
              </g>
            }
          />
        </div>
      </At>
      <PanelSvg>
        <WindSwirl x={MF.x + 300} y={MF.y + 300} s={0.8} />
        <StormIcon x={MF.x + 370} y={MF.y + 14} s={0.72} />
        {/* bank markers */}
        <circle cx={pDongBaBank[0]} cy={pDongBaBank[1]} r="11" fill={C.gold} stroke={C.ink} strokeWidth="4" />
        <circle cx={pBaiDauBank[0]} cy={pBaiDauBank[1]} r="11" fill={C.gold} stroke={C.ink} strokeWidth="4" />
        {/* drift paths */}
        <DashedArrow from={[pb[0] + 8, pb[1] + 14]} to={[pd[0] - 6, pd[1] - 10]} bend={-20} color={C.terracotta} width={4} />
        <DashedArrow from={[pd[0] + 14, pd[1] + 24]} to={[pz[0] - 10, pz[1] - 14]} bend={-30} color={C.terracotta} width={4} />
      </PanelSvg>
      <At x={pb[0] + 60} y={pb[1] - 40}>
        <Tag size={21} color={C.paperCard} rotate={-2}>
          1 vài: rớt tại chỗ
        </Tag>
      </At>
      <At x={pDongBaBank[0] - 50} y={pDongBaBank[1] + 40}>
        <Tag size={21} color={C.goldSoft} rotate={-1}>
          2 vài: trước
          <br />
          chợ Đông Ba
        </Tag>
      </At>
      <At x={MF.x + 14} y={pz[1] - 100}>
        <Tag size={21} color={C.paperCard} rotate={1}>
          1 vài: trôi ~3 km
          <br />
          tới Bãi Dâu
        </Tag>
      </At>
      <PanelSvg>
        <DashedArrow from={[MF.x + 110, MF.y + 52]} to={[pb[0] - 18, pb[1] - 14]} bend={-14} color={C.indigo} width={3.5} dash="8 6" />
        <DashedArrow from={[pb[0] + 66, pb[1] - 18]} to={[pb[0] + 14, pb[1] + 4]} bend={10} color={C.ink} width={3.5} dash="8 6" />
        <DashedArrow from={[pDongBaBank[0] - 44, pDongBaBank[1] + 76]} to={[pd[0] + 20, pd[1] + 6]} bend={-10} color={C.ink} width={3.5} dash="8 6" />
        <DashedArrow from={[MF.x + 190, pz[1] - 30]} to={[pz[0] - 22, pz[1] + 2]} bend={14} color={C.ink} width={3.5} dash="8 6" />
      </PanelSvg>
      <At x={MF.x + 14} y={MF.y + MF.h - 52}>
        <Tag size={18} color={C.silverLight}>
          Theo học giả Phan Văn Dật
        </Tag>
      </At>
      <At x={MF.x + 16} y={MF.y + 18}>
        <div style={{ fontFamily: FONT_BODY, fontSize: 17, fontWeight: 900, color: C.indigo, background: C.paperCard, border: `2.5px solid ${C.ink}`, borderRadius: 6, padding: "1px 6px" }}>Cầu Trường Tiền</div>
      </At>

      {/* L4 right: illustrated reconstruction of the Pannier photo */}
      <At x={596} y={330}>
        <Polaroid w={276} h={180} caption="Vợ chồng Pannier chụp, 1904" credit="Minh họa · không phải ảnh gốc" kind="illustrated_reconstruction" rotate={3}>
          <StormPhotoReconstruction w={244} h={180} />
        </Polaroid>
      </At>
      <At x={590} y={652} rotate={-1.5}>
        <DossierCard w={290} attach={["pin"]} padding="10px 14px">
          <div style={{ fontSize: 19, fontWeight: 800, color: C.indigoSoft }}>Khâm sứ chống chế:</div>
          <div style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.15 }}>“Cầu gãy do bão dữ, đâu phải do tay người!”</div>
        </DossierCard>
      </At>

      {/* L4 bottom: 1906 rebuild */}
      <At x={16} y={838} rotate={-0.5}>
        <DossierCard w={640} title="1906 · SỬA LẠI" attach={["pin"]} padding="10px 16px 10px 230px" shadow={C.terracotta}>
          <Field size={25}>Daydé et Pillé</Field>
          <Field size={19} color={C.indigoSoft}>
            (bên xây cầu Long Biên) · 4 vài mới + đúc mặt cầu bê tông
          </Field>
          <div style={{ fontSize: 22, fontWeight: 800, fontStyle: "italic", color: C.terracotta, marginTop: 2 }}>“Cầu Trường Tiền đúc lại xi-mon”</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.indigoSoft }}>Có nguồn ghi mốc đúc bê tông là 1905</div>
        </DossierCard>
      </At>
      <PanelSvg>
        <CementMixer x={60} y={882} s={0.78} />
      </PanelSvg>

      {/* L5 */}
      <At x={708} y={826}>
        <Mascot pose="shrug_question" height={220} />
      </At>
      <At x={650} y={748}>
        <SpeechBubble w={230} tail="bottom-right" size={26}>
          Hứa chi mà hớ rứa!
        </SpeechBubble>
      </At>
    </SceneLayout>
  );
};
