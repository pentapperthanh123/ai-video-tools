import React from "react";
import { RevealProvider } from "@core/layout/Reveal";
import { loadThemeFonts } from "@core/fonts";
import { BarRace, CounterStat, LineReveal } from "@packs/data-charts";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const T = NEO_BRUTALIST_PAPER;
const fonts = loadThemeFonts(T.typography);

export const PackDemoDataCharts: React.FC = () => {
  return (
    <RevealProvider offsetSec={0}>
      <DemoCanvas background={T.palette.canvas}>
        <DemoHeader
          packId="data-charts"
          subtitle="Số đếm · biểu đồ thanh ngang · đường tiến trình theo VO"
          accent={T.palette.accent}
        />

        <div
          style={{
            position: "absolute",
            top: 280,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            gap: 54,
          }}
        >
          {/* Counter card — fixed 2-column grid so counters never jump horizontally */}
          <div
            style={{
              background: T.palette.surface,
              border: `5px solid ${T.palette.ink}`,
              borderRadius: 20,
              padding: "36px 28px",
              boxShadow: `10px 10px 0 ${T.palette.ink}`,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              alignItems: "center",
              minHeight: 190,
            }}
          >
            <CounterStat
              id="demo-cnt-1"
              theme={T}
              label="Lượt xem demo"
              value={125400}
              sep="."
              size={84}
              color={T.palette.secondary}
              at={1.8}
              dur={1.4}
            />
            <CounterStat
              id="demo-cnt-2"
              theme={T}
              label="Độ giữ chân"
              value={78}
              unit="%"
              size={84}
              color={T.palette.primary}
              at={2.1}
              dur={1.2}
            />
          </div>

          {/* BarRace */}
          <div
            style={{
              background: T.palette.surface,
              border: `5px solid ${T.palette.ink}`,
              borderRadius: 20,
              padding: "34px 36px 24px",
              boxShadow: `10px 10px 0 ${T.palette.ink}`,
              minHeight: 360,
            }}
          >
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 38, color: T.palette.ink, marginBottom: 24 }}>
              So sánh tốc độ giữ chân
            </div>
            <BarRace
              id="demo-bars"
              theme={T}
              size={34}
              max={100}
              dur={0.85}
              rows={[
                { id: "r1", label: "Hook số liệu", value: 92, text: "92%", color: T.palette.secondary, at: 0.7, strong: true },
                { id: "r2", label: "Kể chuyện 3D", value: 78, text: "78%", color: T.palette.primary, at: 1.3 },
                { id: "r3", label: "Bản đồ động", value: 66, text: "66%", color: T.palette.water ?? "#4D7C8A", at: 1.9 },
                { id: "r4", label: "Văn bản tĩnh", value: 38, text: "38%", color: T.palette.surfaceShade, at: 2.5 },
              ]}
            />
          </div>

          {/* LineReveal — fixed minHeight so card never pops/resizes */}
          <div
            style={{
              background: T.palette.surface,
              border: `5px solid ${T.palette.ink}`,
              borderRadius: 20,
              padding: "30px 28px 18px",
              boxShadow: `10px 10px 0 ${T.palette.ink}`,
              minHeight: 370,
            }}
          >
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 36, color: T.palette.ink, marginBottom: 16 }}>
              Tăng trưởng theo quý
            </div>
            <LineReveal
              id="demo-line"
              theme={T}
              w={900}
              h={260}
              size={30}
              at={2.0}
              dur={1.5}
              points={[
                { id: "q1", x: 1, y: 18, label: "Q1", sub: "18K", at: 2.1, below: true },
                { id: "q2", x: 2, y: 42, label: "Q2", sub: "42K", at: 2.6, below: true },
                { id: "q3", x: 3, y: 65, label: "Q3", sub: "65K", at: 3.1 },
                { id: "q4", x: 4, y: 96, label: "Q4", sub: "96K", at: 3.6, color: T.palette.secondary },
              ]}
            />
          </div>
        </div>

        <DemoFooter components={["CounterStat", "BarRace", "LineReveal"]} />
      </DemoCanvas>
    </RevealProvider>
  );
};
