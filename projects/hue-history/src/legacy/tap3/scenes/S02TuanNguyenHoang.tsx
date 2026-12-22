import React from "react";
import {
  At,
  Backdrop,
  C,
  DashedArrow,
  DossierCard,
  Field,
  Hl,
  HuongRiverMap,
  Mascot,
  PanelSvg,
  SceneLayout,
  SpeechBubble,
  Tag,
} from "../../../shared";
import { DimV, MapChip, NHSection, NguyenHoangBridge } from "../art";
import { Line, NB } from "../ui";

/** VO 00:50–01:40 — từ thượng nguồn: ① cầu Tuần (2003) & Tuần 2 (2022) → ② cầu Nguyễn Hoàng (26/3/2025). */
export const Ep03S02TuanNguyenHoang: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · HỒI 2"
    badge="THƯỢNG NGUỒN"
    titleSize={84}
    title={
      <>
        <NB n={1} /> CẦU TUẦN &
        <br />
        <Hl>
          <NB n={2} bg={C.indigo} />
          NGUYỄN HOÀNG
        </Hl>
      </>
    }
  >
    <Backdrop gid="e3s2" horizon={746} boat={false} clouds={[{ x: 420, y: 380, s: 0.55 }]} />

    {/* L1b: upstream map crop */}
    <At x={18} y={22} rotate={-1.5}>
      <DossierCard w={340} title="THƯỢNG NGUỒN" attach={["pin"]} padding="7px">
        <div style={{ borderRadius: 8, overflow: "hidden", border: `3px solid ${C.ink}` }}>
          <HuongRiverMap
            width={318}
            height={400}
            id="e3s2-map"
            view={[0, 40, 360, 453]}
            bridges={[1, 2]}
            activeBridges={[2]}
            showBanks={false}
            extra={
              <g>
                <g transform="translate(128 152) rotate(-40)">
                  <rect x="-34" y="-5" width="68" height="10" rx="3" fill={C.indigoSoft} stroke={C.ink} strokeWidth="2.5" />
                </g>
                <MapChip x={150} y={140} text="Tuần & Tuần 2" />
                <MapChip x={250} y={226} text="chùa Thiên Mụ" anchor="middle" />
                <MapChip x={188} y={392} text="Nguyễn Hoàng" anchor="end" fill={C.goldSoft} />
              </g>
            }
          />
        </div>
      </DossierCard>
    </At>

    {/* L4: dossier for bridge 2 + tags for bridge 1 */}
    <At x={392} y={20} rotate={1}>
      <DossierCard w={488} title="MỐC 2 · CẦU NGUYỄN HOÀNG" attach={["clip"]} padding="10px 18px">
        <Field k="Thông xe kỹ thuật" size={28}>
          26/3/2025
        </Field>
        <Field k="Vốn" size={28}>
          hơn 2.280 tỷ đồng
        </Field>
        <Field size={26}>Dài ~380 m · rộng 43 m · 5 nhịp</Field>
        <Line size={18} color={C.indigoSoft} weight={700}>
          Dịp 50 năm giải phóng TP Huế & 500 năm ngày sinh chúa Nguyễn Hoàng
        </Line>
      </DossierCard>
    </At>
    <At x={384} y={296} rotate={-1}>
      <Tag size={20} color={C.goldSoft}>Mốc 1: Cầu Tuần (2003) · Tuần 2 (2022)</Tag>
    </At>
    <At x={404} y={350} rotate={-1}>
      <Tag size={17}>Tuần: tuyến tránh QL1 · hơn 300 m · 4 làn</Tag>
    </At>
    <At x={404} y={398} rotate={-1}>
      <Tag size={17}>Tuần 2: cao tốc Cam Lộ – La Sơn</Tag>
    </At>

    {/* L3: hero elevation */}
    <PanelSvg>
      <NguyenHoangBridge x={30} y={452} s={1} />
      <DimV x={480} y1={540} y2={676} label="vòm vàng > 20 m" size={22} />
    </PanelSvg>
    <At x={26} y={524} rotate={-2}>
      <DossierCard w={236} attach={["tape"]} padding="8px 12px" shadow={C.terracotta}>
        <Line size={22}>Trụ chữ V</Line>
        <Line size={19} color={C.terracotta}>“Hạc chầu Thiên Mụ”</Line>
      </DossierCard>
    </At>
    <At x={594} y={448} rotate={2}>
      <Tag size={22} color={C.gold}>64 lọng cung đình</Tag>
    </At>
    <PanelSvg>
      <DashedArrow from={[150, 622]} to={[206, 728]} bend={-24} color={C.terracotta} />
      <DashedArrow from={[760, 494]} to={[814, 636]} bend={-20} color={C.gold} />
    </PanelSvg>

    {/* cross-section 43 m */}
    <At x={18} y={782}>
      <DossierCard w={640} title="MẶT CẮT NGANG" attach={["pin"]} padding="4px 8px 6px">
        <svg width="620" height="166" viewBox="0 0 620 166">
          <NHSection x={-14} y={2} s={0.9} />
        </svg>
        <Line size={17} color={C.indigoSoft} weight={700}>
          + 4 nhánh cong rẽ xuống công viên hai bờ
        </Line>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={700} y={800}>
      <Mascot pose="pointing" height={240} flip />
    </At>
    <At x={650} y={698}>
      <SpeechBubble w={230} tail="bottom-right" size={26}>
        Đẹp chi lạ rứa hè!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
