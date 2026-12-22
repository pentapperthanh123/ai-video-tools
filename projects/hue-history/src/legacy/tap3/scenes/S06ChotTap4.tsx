import React from "react";
import {
  At,
  Backdrop,
  C,
  DossierCard,
  Hl,
  HuongRiverMap,
  Mascot,
  SceneLayout,
  SpeechBubble,
} from "../../../shared";
import { MapChip } from "../art";
import { Line, NB } from "../ui";

/** VO 03:48–04:08 — bản đồ tổng hợp 8 cầu + Thuận An / Cồn Hến; câu hỏi cho người xem; mồi Tập 4 (Chùa Thiên Mụ). */
const ORDER: ReadonlyArray<string> = ["Tuần (+ Tuần 2)", "Nguyễn Hoàng", "Dã Viên", "Bạch Hổ (sắt)", "Phú Xuân · Cầu Mới", "Trường Tiền", "Chợ Dinh", "Thảo Long"];

export const Ep03S06ChotTap4: React.FC = () => (
  <SceneLayout
    kicker="TẬP 03 · CHỐT"
    badge="LƯU LẠI BẢN ĐỒ NI!"
    titleSize={84}
    title={
      <>
        BẢN ĐỒ <Hl>8 CẦU</Hl>
        <br />
        SÔNG HƯƠNG <span style={{ fontSize: 60 }}>(2026)</span>
      </>
    }
  >
    <Backdrop gid="e3s6" horizon={1000} boat={{ x: 600, y: 1150, s: 0.75 }} clouds={[{ x: 640, y: 300, s: 0.55 }]} />

    {/* L1b + L3: full summary map */}
    <At x={14} y={18} rotate={-1}>
      <DossierCard w={566} title="TỪ THƯỢNG NGUỒN VỀ BIỂN" attach={["pin"]} padding="7px">
        <div style={{ borderRadius: 8, overflow: "hidden", border: `3px solid ${C.ink}` }}>
          <HuongRiverMap
            width={544}
            height={907}
            id="e3s6-map"
            bridges="all"
            activeBridges={[1, 2, 3, 4, 5, 6, 7, 8]}
            showConHenProject
            showThuanAnBridge
            showBanks={false}
            extra={
              <g>
                <MapChip x={146} y={130} text="Tuần (+ Tuần 2)" />
                <MapChip x={182} y={352} text="Nguyễn Hoàng" anchor="end" />
                <MapChip x={236} y={402} text="Dã Viên" anchor="end" />
                <MapChip x={262} y={446} text="Bạch Hổ (sắt)" anchor="end" />
                <MapChip x={318} y={500} text="Phú Xuân" anchor="end" fill={C.goldSoft} />
                <MapChip x={350} y={548} text="Trường Tiền" anchor="end" />
                <MapChip x={388} y={612} text="Cồn Hến (dự án)" anchor="end" size={19} fill={C.silverLight} />
                <MapChip x={430} y={702} text="Chợ Dinh" anchor="end" />
                <MapChip x={456} y={822} text="Thảo Long" anchor="end" />
                <MapChip x={522} y={962} text="Thuận An 2026" anchor="end" size={19} fill={C.silverLight} />
              </g>
            }
          />
        </div>
      </DossierCard>
    </At>

    {/* L4: ordered list */}
    <At x={598} y={20} rotate={1}>
      <DossierCard w={282} title="THỨ TỰ 8 CẦU" attach={["clip"]} padding="8px 12px" shadow={C.terracotta}>
        {ORDER.map((name, i) => (
          <Line key={name} size={19}>
            <NB n={i + 1} size={1.15} bg={C.gold} color={C.ink} />
            {name}
          </Line>
        ))}
        <Line size={15} color={C.indigoSoft} weight={700}>
          + Thuận An (biển), Cồn Hến (dự án)
        </Line>
      </DossierCard>
    </At>
    <At x={604} y={378} rotate={-1}>
      <DossierCard w={270} attach={["tape"]} padding="14px 12px 8px" bg={C.goldSoft} shadow={C.indigo}>
        <Line size={21} weight={900}>
          Bạn nghĩ tới cầu nào đầu tiên?
        </Line>
      </DossierCard>
    </At>
    <At x={604} y={480} rotate={1.5}>
      <DossierCard w={274} title="TẬP 4" tabColor={C.terracottaSoft} attach={["pin"]} padding="8px 12px">
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <svg width="46" height="76" viewBox="0 0 46 76">
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={4 + i * 2} y={64 - i * 9} width={38 - i * 4} height="9" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="2" />
            ))}
            <rect x="20" y="0" width="6" height="8" fill={C.gold} stroke={C.ink} strokeWidth="1.5" />
          </svg>
          <div>
            <Line size={21} weight={900}>
              Chùa Thiên Mụ
            </Line>
            <Line size={17} color={C.indigoSoft}>
              Sử thật hay lời đồn?
            </Line>
            <Line size={15} color={C.terracotta} weight={700}>
              đồi Hà Khê
            </Line>
          </div>
        </div>
      </DossierCard>
    </At>
    <At x={600} y={652} rotate={-1}>
      <DossierCard w={270} attach={["tape"]} padding="20px 12px 8px" bg="#F3EAD6">
        <Line size={15} color={C.indigoSoft} weight={700}>
          * Chưa kể cầu đi bộ gỗ lim & cầu Bán Nguyệt: nằm dọc bờ, không bắc ngang sông.
        </Line>
      </DossierCard>
    </At>

    {/* L5 */}
    <At x={700} y={840}>
      <Mascot pose="neutral" height={200} />
    </At>
    <At x={594} y={770}>
      <SpeechBubble w={200} tail="bottom-right" size={22}>
        Hẹn Tập 4 nghen!
      </SpeechBubble>
    </At>
  </SceneLayout>
);
