import React from "react";
import { AudioBusMeter, BeatPulse, WaveformBar } from "@packs/audio-visualizer";
import { DARK_TECH } from "@themes/dark-tech";
import { DemoCanvas, DemoFooter, DemoHeader } from "./shared";

export const PackDemoAudioVisualizer: React.FC = () => {
  return (
    <DemoCanvas background={DARK_TECH.palette.canvas}>
      <DemoHeader
        packId="audio-visualizer"
        subtitle="Sóng âm · vòng nhịp BPM · thanh đo 5 bus (dark-tech)"
        accent={DARK_TECH.palette.accent}
        dark
      />

      <div
        style={{
          position: "absolute",
          top: 290,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 58,
        }}
      >
        <BeatPulse bpm={120} label="5-BUS" size={230} theme={DARK_TECH} />

        <div
          style={{
            width: "100%",
            background: DARK_TECH.palette.surface,
            border: `3px solid ${DARK_TECH.palette.surfaceShade}`,
            borderRadius: 20,
            padding: "36px 28px",
          }}
        >
          <WaveformBar bars={26} height={160} gap={10} theme={DARK_TECH} />
        </div>

        <div
          style={{
            width: "100%",
            background: DARK_TECH.palette.surface,
            border: `3px solid ${DARK_TECH.palette.surfaceShade}`,
            borderRadius: 20,
            padding: "36px 32px",
          }}
        >
          <AudioBusMeter theme={DARK_TECH} />
        </div>
      </div>

      <DemoFooter components={["WaveformBar", "BeatPulse", "AudioBusMeter"]} dark />
    </DemoCanvas>
  );
};
