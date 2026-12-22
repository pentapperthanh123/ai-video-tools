import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Hl,
  Mascot,
  PanelSvg,
  Polaroid,
  SceneLayout,
  SpeechBubble,
  Tag,
} from "../../../shared";
import { ChoDinhBridge, MapChip, MoiSticker, MuralStrip, PhuXuanBridge, SaltFreshCut, ThaoLongElevation, Wrench } from "../art";
import { Line, NB } from "../ui";

/** VO 02:28–03:10 — ⑤ Phú Xuân, ⑥ Trường Tiền (lướt) → ⑦ Chợ Dinh (2000–2003, 9 nhịp, bích họa) → ⑧ cầu – đập Thảo Long (15 khoang, âu thuyền, đại tu ~349 tỷ). */
const EX = 18;
const EY = 568;
const ES = 0.78;

export const Ep03S04TrungTamHaLuu: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HỒI 4"
    badge="TRUNG TÂM → HẠ LƯU"
    titleSize={80}
    title={
      <>
        <NB n={7} /> CHỢ DINH &
        <br />
        <Hl>
          <span style={{ fontSize: 60 }}>
            <NB n={8} bg={C.indigo} />
            CẦU – ĐẬP THẢO LONG
          </span>
        </Hl>
      </>
    }
  >
    <Backdrop gid="e3s4" horizon={990} boat={{ x: 520, y: 1160, s: 0.75 }} clouds={[{ x: 600, y: 210, s: 0.5 }]} />

    {/* ⑤ + ⑥ quick thumbnails */}
    <At x={14} y={22}>
      <Polaroid w={262} h={112} caption="Phú Xuân" kind="illustrated_reconstruction" rotate={-3}>
        <svg width="230" height="112" viewBox="0 0 230 112">
          <rect width="230" height="112" fill="#E3D3B4" />
          <rect y="74" width="230" height="38" fill={C.river} />
          <PhuXuanBridge x={-6} y={14} s={0.3} w={800} spans={6} lamps={false} />
          <MoiSticker x={190} y={34} s={0.32} />
        </svg>
      </Polaroid>
    </At>
    <At x={292} y={26}>
      <Polaroid
        w={282}
        h={112}
        src="assets/archive/truong_tien_2019_panorama.jpg"
        caption="Trường Tiền (2019)"
        credit="Ảnh: Supanut Arunoprayote · CC BY 4.0 · Wikimedia Commons"
        kind="archival_photo"
        rotate={2}
      />
    </At>
    <At x={598} y={26} rotate={1}>
      <DossierCard w={282} title="LƯỚT NHANH" attach={["pin"]} padding="8px 12px">
        <Line size={18}>
          <NB n={5} size={1.2} /> Phú Xuân · 1970
        </Line>
        <Line size={18}>
          <NB n={6} size={1.2} /> Trường Tiền · 1899–1900
        </Line>
        <Line size={17} color={C.indigoSoft} weight={700}>
          126 tuổi · đã kể ở Tập 1 & 2
        </Line>
      </DossierCard>
    </At>

    {/* ⑦ Chợ Dinh */}
    <At x={14} y={238} rotate={-1}>
      <Tag size={22} color={C.goldSoft}>
        <NB n={7} size={1.2} /> CẦU CHỢ DINH · 2000–2003
      </Tag>
    </At>
    <At x={448} y={240} rotate={1}>
      <Tag size={20}>9 nhịp · ~400 m × 14 m</Tag>
    </At>
    <PanelSvg>
      <ChoDinhBridge x={40} y={286} s={0.92} w={880} />
      <MuralStrip x={148} y={412} s={0.74} />
      <MapChip x={20} y={430} text="Đường bích họa" size={19} fill={C.goldSoft} />
      <DashedArrow from={[90, 446]} to={[150, 468]} bend={-10} color={C.terracotta} width={4} />
    </PanelSvg>

    {/* ⑧ Thảo Long */}
    <At x={14} y={522} rotate={-1}>
      <Tag size={22} color={C.goldSoft}>
        <NB n={8} size={1.2} bg={C.indigo} /> CẦU – ĐẬP THẢO LONG · 8/2001–6/2006
      </Tag>
    </At>
    <PanelSvg>
      <ThaoLongElevation x={EX} y={EY} s={ES} />
      <MapChip x={EX + 560 * ES} y={EY + 54 * ES + 8} text="đường 10 m · 2 làn" size={17} anchor="middle" />
      <MapChip x={EX + 330 * ES} y={EY + 196 * ES} text="15 khoang cống · 31,5 m/cửa" size={18} anchor="middle" fill={C.paperCard} />
      <MapChip x={EX + 800 * ES} y={EY + 262 * ES} text="âu thuyền" size={17} anchor="middle" />
      <MapChip x={EX + 200 * ES} y={EY + 306 * ES} text="nước mặn phía biển" size={17} anchor="middle" fill={C.terracottaSoft} />
    </PanelSvg>

    {/* bottom row: fresh/salt cut + repair card */}
    <PanelSvg>
      <SaltFreshCut x={14} y={842} s={0.64} />
    </PanelSvg>
    <At x={296} y={838} rotate={1}>
      <DossierCard w={400} title="2026–2027 · ĐẠI TU" tabColor={C.terracottaSoft} attach={["pin"]} padding="6px 14px 8px" shadow={C.terracotta}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Line size={26} weight={900}>
            ~349 tỷ đồng
          </Line>
          <svg width="110" height="44" viewBox="-4 -4 118 48">
            <Wrench x={0} y={0} />
          </svg>
        </div>
        <Line size={16} color={C.indigoSoft} weight={700}>
          phường Hóa Châu · từng giữ danh hiệu lớn nhất Việt Nam & Đông Nam Á
        </Line>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={724} y={776}>
      <Mascot pose="magnifying_glass" height={236} flip />
    </At>
    <At x={676} y={606}>
      <SpeechBubble w={196} tail="bottom-right" size={22}>
        Cầu mà kiêm đập luôn nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
