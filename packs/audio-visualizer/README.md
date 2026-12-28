# Pack `audio-visualizer`

Trực quan hóa âm thanh (deterministic theo `useCurrentFrame()`), minh họa cho pipeline âm thanh 5-bus.

Trạng thái: **active** (`v1.0.0`).

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `WaveformBar` | `chart` | Dải cột sóng âm chuyển động mượt theo frame |
| `BeatPulse` | `ui_pill` | Vòng tròn đập theo nhịp BPM |
| `AudioBusMeter` | `chart` | 5 thanh đo mức âm lượng: VO / Hero SFX / Micro UI / Ambience / BGM |
