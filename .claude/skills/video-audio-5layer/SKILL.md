---
name: video-audio-5layer
description: Pipeline âm thanh 5 bus dùng chung cho mọi project của studio (VO + Hero Impact + Micro-SFX/UI + Ambience + BGM), chạy bằng core/audio và profile trong config/qa_profiles.json. Dùng khi lập cue sheet theo beat lời đọc, tổng hợp SFX bằng DSP, tải CC0 Freesound/đăng ký Mixkit, sinh AI SFX ElevenLabs có cache, trộn FFmpeg sidechain ducking + loudnorm 2-pass theo đích LUFS/TP của profile, hoặc chạy Audio QA. Phần palette/beds riêng của từng kênh nằm trong skill genre (ví dụ genre-comic-hue).
---

# Video Audio 5-Layer (core)

Skill chung, không gắn kênh nào. Mọi đường dẫn dữ liệu đều **tương đối theo project**: `projects/<slug>/…`. Lựa chọn âm sắc cụ thể (BGM nào, ambience nào) thuộc skill genre của kênh, ví dụ [genre-comic-hue/references/audio_hue.md](../genre-comic-hue/references/audio_hue.md).

## Vị trí dữ liệu

| Thứ | Đường dẫn |
| :--- | :--- |
| Mã trộn / QA / TTS / DSP | `core/audio/{build_audio_mix, audio_qa_check, make_episode_vo, tts_common, retime_cues_from_beats, fetch_cc_sfx, generate_ai_sfx, dsp}.py` |
| Đích loudness theo nền tảng | `config/qa_profiles.json` → `profiles.<id>.audio` (`integrated_lufs_target`, `lufs_tolerance`, `max_true_peak_dbtp`) |
| Dữ liệu tập | `projects/<slug>/episodes/<ep>/{vo.json, beats.json, audio_cue_sheet.json, out/}` |
| Thư viện âm của project | `projects/<slug>/assets/audio/library/{ui_sfx,impact_sfx,ambience,bgm}/` |
| Ghi công nguồn | `projects/<slug>/assets/audio/sources_audio.json` |
| Cue intro/outro | `projects/<slug>/assets/audio/intro_outro_cues.json` (độ dài lấy từ `intro_sec`/`outro_sec` trong `project.config.json`) |
| Master phát trong video | `projects/<slug>/assets/public/audio/<ep>-master.mp3` (composition phát từ frame 0) |

Đích hiện tại: `tiktok_9x16` −16 ± 1 LUFS; `reels_9x16` và `youtube_16x9` −14 LUFS; TP ≤ −1,5 dBTP. Đổi đích thì sửa profile, **không** sửa code.

## 5 bus

| Bus | Vai trò | Quy chuẩn chung |
| :--- | :--- | :--- |
| 1 · VO | Lời đọc (`out/<ep>_vo.wav`) | 48 kHz stereo, highpass 80 Hz, nén nhẹ |
| 2 · Hero | 1 khoảnh khắc chính mỗi tập, 3–4 lớp | Một cue mang `bgm_drop_before_ms` 150–250 |
| 3 · UI | Thẻ trượt, highlight, đếm số | Pan theo tọa độ x **tỉ lệ** 0–1 của phần tử, round-robin, pitch jitter nhẹ |
| 4 · Ambience | Bed không gian | Fade 0,5–1,5 s, khoảng −17 đến −22 dB |
| 5 · BGM | Nhạc nền | Duck bằng sidechain theo VO |

Chi tiết luật trộn và định dạng cue sheet: [mix_rules.md](references/mix_rules.md).

## Quy trình (mọi project)

1. **VO + phụ đề + mốc từng từ:** `python scripts/make_episode_vo.py --project <slug> --ep <ep>`. Giọng lấy từ `tts_voice` của project.
2. **Thư viện âm:**
   - DSP offline: `python -m core.audio.dsp …` (primitive chung) hoặc script synth riêng trong `projects/<slug>/scripts/`.
   - CC0: `python scripts/fetch_cc_sfx.py --project <slug>`, cần `FREESOUND_API_KEY` trong `.env`. Query mặc định: `projects/<slug>/assets/audio/cc0_queries.json`.
   - AI SFX: `python scripts/generate_ai_sfx.py --project <slug> [--dry-run]`, cần `ELEVENLABS_API_KEY`. Prompt mặc định: `projects/<slug>/assets/audio/ai_sfx_recommended.json`. Có cache theo hash; nếu không có key, script copy bản DSP `fallback`.
3. **Cue sheet:** viết `audio_cue_sheet.json`. Cue canh theo `beat` + `offset_s` (lấy từ `beats.json`), không chia theo tỉ lệ cảnh. Muốn canh lại cue thì chạy `python scripts/retime_cues_from_beats.py --project <slug> --episode <ep>`.
4. **Trộn:** `python scripts/studio.py mix --project <slug> --ep <ep>`. Chuỗi xử lý là sidechaincompress rồi amix rồi loudnorm 2-pass, theo đích của `default_profile`.
5. **QA:** `python scripts/studio.py qa-audio --project <slug> --ep <ep>`. Các check gồm:
   - LUFS nằm trong đích ± dung sai, TP đạt;
   - không clip;
   - không im lặng > 1,2 s;
   - VO cao hơn bed ≥ 12 dB;
   - độ dài khớp video.

   Check nào False thì sửa cue sheet rồi trộn lại, tối đa 3 vòng.

## Bất biến

- API key chỉ đọc từ `.env` ở gốc studio. Không ghi key vào code hay config.
- Mỗi tập chỉ ghi vào thư mục của chính nó và file master `<ep>` của nó.
- Asset nào tải về hoặc sinh ra cũng phải ghi `license`, `author`, `url`, `used_in_scene`, `duration_s` vào `sources_audio.json`.
- Windows: FFmpeg dùng `-f null -`, không dùng `/dev/null`.
- Một master chỉ đạt đích của **một** profile. Muốn xuất sang profile có đích LUFS khác thì phải trộn lại với profile đó.
