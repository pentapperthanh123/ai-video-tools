# Âm thanh series Huế (chi tiết genre)

> Pipeline chung (5 bus, cue sheet, lệnh) nằm ở skill `video-audio-5layer`. File này giữ phần riêng của series Huế: palette, beds, quy ước từng tập. Nội dung chuyển từ skill cũ `hue-story-audio-designer`.

## Bối cảnh series

Thiết kế âm thanh mô-đun cho video dọc 9:16 (`1080×1920`, `30fps`).

- Dữ liệu từng tập: `projects/hue-history/episodes/<ep>/` (`ep01`…`ep12`, `bonus_dau_thau_eiffel`).
- Thư viện dùng chung: `projects/hue-history/assets/audio/library/{ui_sfx,impact_sfx,ambience,bgm}/`.
- Nguồn gốc mọi asset: `projects/hue-history/assets/audio/sources_audio.json`.
- Tập mẫu hoàn chỉnh: `projects/hue-history/episodes/ep01/audio_cue_sheet.json` (61 cue SFX; QA sau refactor: −16,0 LUFS, −1,5 dBTP theo profile `tiktok_9x16`).

## 5 bus — lựa chọn riêng của series Huế

| Bus | Nội dung | Quy chuẩn |
|---|---|---|
| 1 · VO | `projects/hue-history/episodes/<ep>/out/<ep>_vo.wav` (từ `scripts/make_episode_vo.py`) | 48 kHz fltp stereo, `highpass=f=80`, nén nhẹ `acompressor` (ratio 2,5) |
| 2 · Hero | 1 khoảnh khắc chính mỗi tập: 3–4 lớp (whoosh −0,2 s → slam + sub-thump → chime/giấy) | Một cue mang `bgm_drop_before_ms` 150–250 (+ `bgm_drop_db`) |
| 3 · UI | Thẻ trượt, highlight, tick/pop đếm số, mascot pop… | Pan theo `x` của phần tử (0–1080). Round-robin `assets`. `pitch_jitter` 0,6–1,0 semitone (±3–6%) |
| 4 · Ambience | Sông Hương, phòng lưu trữ, mưa, chuông chùa | Fade 0,5–1,5 s, khoảng −17 đến −22 dB |
| 5 · BGM | Tò mò (`bgm_investigative_hue`) cho ep01–08; tĩnh, chuông (`bgm_warm_heritage`) cho ep09–12 | Bị VO duck bằng sidechain, khoảng −10,5 dB |

Thời điểm cue **lấy theo beat của lời đọc** (`projects/hue-history/episodes/<ep>/beats.json`, sinh bởi `beat_sheet_from_srt.py --timing`), không chia theo tỉ lệ cảnh. Intro 1,5 s và outro 3,0 s (`intro_sec`/`outro_sec` trong `projects/hue-history/project.config.json`) được mixer tự cộng; âm intro/outro dùng chung nằm ở `projects/hue-history/assets/audio/intro_outro_cues.json`.

## Quy trình

1. **Thư viện âm thanh.**
   - **Nguồn A (DSP offline, luôn có):** `synth_ui_sfx.py` dựng toàn bộ thư viện (đã gỡ cùng project, đọc lại bằng `git show 79ef9ba:projects/hue-history/scripts/synth_ui_sfx.py`). `--only count_pop` chỉ ghi những file có tiền tố đó, không đụng file khác.
   - **Nguồn B (CC0 / Mixkit):**
     - Freesound: cần `FREESOUND_API_KEY` trong `.env`. Chạy `python scripts/fetch_cc_sfx.py --project hue-history [--queries projects/hue-history/episodes/<ep>/cc_queries.json]`; script lọc `license:"Creative Commons 0"`.
     - Mixkit: không có API, tải tay trên mixkit.co rồi đăng ký bằng `python scripts/fetch_cc_sfx.py mixkit --id … --file … --url … --used-in …` (Mixkit Sound Effects Free License).
   - **Nguồn C (AI SFX, tùy chọn):** `python scripts/generate_ai_sfx.py --project hue-history [--prompts projects/hue-history/episodes/<ep>/ai_sfx.json] [--dry-run]`.
     - Gọi `POST https://api.elevenlabs.io/v1/sound-generation` với `text`, `model_id`, `duration_seconds` 0,5–30, `prompt_influence` (mặc định 0,3), `loop`.
     - Model: `eleven_text_to_sound_v3`, hoặc `eleven_text_to_sound_v2` khi `loop: true`.
     - Cache theo hash `projects/hue-history/assets/audio/cache/<id>_<sha16>.wav`. Không có key hoặc API lỗi thì copy bản DSP `fallback`.
2. **Cue sheet:** viết `projects/hue-history/episodes/<ep>/audio_cue_sheet.json` theo [mix_rules.md §4](../../video-audio-5layer/references/mix_rules.md). Chọn âm theo [sound_palette.md](sound_palette.md).
   - Cue dùng `beat` + `offset_s`, hoặc `time_s`.
   - `anchor` nhận `vo` | `intro` | `outro`.
   - Bed dùng `end_s: "auto"`.
3. **Trộn:** `python scripts/studio.py mix --project hue-history --ep <ep>` (hoặc `python scripts/build_audio_mix.py --project hue-history --episode <ep>`.
   - Chuỗi trộn: aformat → `asplit=2[sc][vox]` → `sidechaincompress=threshold=0.03:ratio=6:attack=15:release=550` trên bus nhạc + ambience → amix → `loudnorm` 2-pass, đích I/TP lấy từ profile trong `config/qa_profiles.json` (tiktok −16 LUFS, reels/youtube −14, TP −1,5).
   - Đầu ra: `out/<ep>_cues_resolved.json`, `out/<ep>_master.wav`, và `projects/hue-history/assets/public/audio/<ep>-master.mp3` mà composition video phát từ frame 0.
4. **QA:** `python scripts/studio.py qa-audio --project hue-history --ep <ep>`.
   - Ngưỡng ([mix_rules.md §5](../../video-audio-5layer/references/mix_rules.md)): LUFS = đích ± dung sai của profile, TP ≤ −1,5, không clipping, không im lặng > 1,2 s, tối đa 2 tiếng lớn (> −12 dBFS) chồng nhau, VO cao hơn bed ≥ 12 dB, độ dài khớp video, ≤ 75 s.
   - Báo cáo `projects/hue-history/episodes/<ep>/out/audio_qa_report.json`, gộp vào `audit/audio_qa_report.json` cuối đợt.
   - Check nào False thì sửa cue sheet (gain, giãn cue, bớt lớp) rồi trộn lại, tối đa 3 vòng.

Bản dài cũ (tập phụ): `projects/hue-history/episodes/bonus_dau_thau_eiffel/sfx_beat_map.json` + `python scripts/retime_cues_from_beats.py --project hue-history --episode <dir>` vẫn dùng được để canh lại cue theo beat.

## Quy tắc bảo toàn mô-đun

- Mỗi tập chỉ ghi vào `projects/hue-history/episodes/<ep>/` và `projects/hue-history/assets/public/audio/<ep>-master.mp3`. Không ghi đè file của tập khác.
- Không hardcode API key (`ELEVENLABS_API_KEY`, `FREESOUND_API_KEY`); chỉ đọc từ biến môi trường hoặc `.env`.
- Mọi asset tải hoặc sinh ra phải ghi nguồn gốc (`license`, `author`, `url`, `used_in_scene`, `duration_s`) vào `projects/hue-history/assets/audio/sources_audio.json`.
- Thư viện `projects/hue-history/assets/audio/library/` dùng chung cho mọi tập: thêm file mới bằng `--only`, không dựng lại cả thư viện khi đang có tập khác trộn.
