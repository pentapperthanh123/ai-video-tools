import React from "react";
import { CaptionShowcase, HighlightCue, TitleCard } from "@packs/kinetic-captions";
import { NEO_BRUTALIST_PAPER } from "@themes/neo-brutalist-paper";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

const T = NEO_BRUTALIST_PAPER;

export const PackDemoKineticCaptions: React.FC = () => {
  return (
    <DemoCanvas background={T.palette.canvas}>
      <DemoHeader
        packId="kinetic-captions"
        subtitle="Phụ đề động · thẻ tiêu đề · từ khóa nhấn mạnh"
        accent={T.palette.accent}
      />

      <div
        style={{
          position: "absolute",
          top: 280,
          left: 52,
          right: 52,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 54,
        }}
      >
        <TitleCard
          kicker="INTRO TITLE"
          title="Kể chuyện cuốn hút"
          subtitle="Mọi chuyển động đồng bộ từng khung hình"
          startFrame={0}
          theme={T}
        />

        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
          <HighlightCue text="HOOK 0–3s" startFrame={22} color={T.palette.secondary} theme={T} />
          <HighlightCue text="TỪ KHÓA" startFrame={42} color={T.palette.primary} theme={T} />
          <HighlightCue text="CTA CUỐI" startFrame={62} color="#2F6B45" theme={T} />
        </div>

        <CaptionShowcase
          label="pill_classic"
          effect="pill_classic"
          text="Phụ đề pill chạy từng chữ rõ nét"
          startFrame={10}
          durationFrames={65}
          fontSize={40}
          theme={T}
        />

        <CaptionShowcase
          label="capcut_box_word"
          effect="capcut_box_word"
          text="Làm nổi từng từ khóa đang đọc"
          startFrame={45}
          durationFrames={75}
          fontSize={42}
          theme={T}
        />

        <CaptionShowcase
          label="karaoke_fill"
          effect="karaoke_fill"
          text="Kiểu karaoke tương phản cao cho mobile"
          startFrame={80}
          durationFrames={75}
          fontSize={40}
          theme={T}
        />
      </div>

      <DemoFooter components={["CaptionShowcase", "TitleCard", "HighlightCue"]} />
    </DemoCanvas>
  );
};
