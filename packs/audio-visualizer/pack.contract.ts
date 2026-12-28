import type { PackManifest } from "@core/engine/PackRegistry";

/** audio-visualizer: deterministic waveform bars, BPM beat pulse, and 5-bus level meters. Depends on core only. */
export const AUDIO_VISUALIZER: PackManifest = {
  id: "audio-visualizer",
  version: "1.0.0",
  status: "active",
  description: "Trực quan hóa âm thanh: sóng âm Waveform, vòng nhịp BPM và thanh đo 5 bus (VO/SFX/UI/Ambience/BGM).",
  components: [
    { name: "WaveformBar", layer: "chart", description: "Dải cột sóng âm chạy theo frame" },
    { name: "BeatPulse", layer: "ui_pill", description: "Vòng tròn nhịp BPM đập theo frame" },
    { name: "AudioBusMeter", layer: "chart", description: "Thanh đo mức âm lượng 5 bus" },
  ],
};
