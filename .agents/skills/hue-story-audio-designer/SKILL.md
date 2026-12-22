---
name: hue-story-audio-designer
description: >-
  Thiết kế và phối trộn âm thanh đa lớp (5-bus sound design: VO, Hero Impact
  SFX, Micro-SFX/UI, Ambience, BGM) cho series video ngắn 9:16 kể chuyện lịch sử,
  di sản, lễ hội xứ Huế (micro-episode ep01–ep12 + tập phụ, có intro/outro).
  Dùng khi kiểm toán âm thanh, tổng hợp UI/foley SFX bằng Python DSP, tải CC0 từ
  Freesound, đăng ký file Mixkit, sinh AI SFX ElevenLabs có cache, lập cue sheet
  theo beat lời đọc, trộn FFmpeg sidechain ducking + 2-pass loudnorm (-16 LUFS)
  hoặc chạy Audio QA.
---

# hue-story-audio-designer → chuyển hướng

Skill này đã được tách trong đợt refactor core (xem `.agents/skills/_legacy_redirects/README.md`). Hãy đọc:

1. **`video-audio-5layer`** ([SKILL.md](../video-audio-5layer/SKILL.md)): pipeline 5 bus chung, lệnh `studio.py mix` / `qa-audio`, đích LUFS/TP theo profile.
2. **`genre-comic-hue`**: [references/audio_hue.md](../genre-comic-hue/references/audio_hue.md) và [references/sound_palette.md](../genre-comic-hue/references/sound_palette.md) cho palette và beds riêng của series Huế.

Đường dẫn mới: thư viện âm ở `projects/hue-history/assets/audio/library/`, ghi công ở `projects/hue-history/assets/audio/sources_audio.json`, master ở `projects/hue-history/assets/public/audio/<ep>-master.mp3`.
