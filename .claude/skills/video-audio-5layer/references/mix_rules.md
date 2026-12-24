# Quy chuẩn Phối trộn 5 Bus & Mastering (`Mix Rules`)

## 1. Kiến trúc 5 Bus tách biệt

1. **Bus 1 — VO (Voiceover):**
   - Chuẩn hóa đầu vào: `aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo` (nếu nguồn mono thì nhân đôi sạch sang stereo).
   - Chuỗi xử lý: `highpass=f=80` → nén nhẹ `acompressor=threshold=-20dB:ratio=2.5:attack=10:release=120:makeup=2dB`.
   - Ngưỡng ưu tiên: VO luôn dẫn đường, rõ chữ trên loa điện thoại.
2. **Bus 2 — Hero Impact SFX:**
   - Cho phép xếp chồng tối đa 3–4 lớp bổ trợ tần số (high `paper_rattle`, mid `stamp_slam`, sub `60-90 Hz`).
   - Không để 2 cue Hero độc lập có peak `> -12 dBFS` đè cùng một mốc `±60ms` gây chói.
   - Hỗ trợ `"bgm_drop_before_ms": 150..250`: tự động giảm gain Bus 5 xuống `-18 dB` ngay trước impact rồi phục hồi mượt.
3. **Bus 3 — Micro-SFX & Foley UI:**
   - Pan stereo dựa trên tọa độ `x` (`0..1080`): `pan = clamp((x / 540.0) - 1.0, -0.75, 0.75)` (giữ trong `±0.75` để nghe tự nhiên cả bằng tai nghe lẫn loa mono điện thoại).
   - Áp dụng round-robin / lệch pitch/gain nhỏ (`±3–6%`) cho chuỗi lặp như `timeline_tick`, `dossier_tap`, `rivet_hammer`.
4. **Bus 4 — Ambience:**
   - Mức nền dịu (`-32` đến `-26 dB` dưới VO), có `afade=t=in` / `afade=t=out` từ `0.5–1.5 s` giữa các đoạn chuyển không gian.
5. **Bus 5 — BGM:**
   - Mức gốc trước ducking khoảng `-16` đến `-12 dB` dưới VO, lọc bớt vùng giọng nói (`equalizer=f=2200:t=q:w=1.2:g=-2.5`).

## 2. Auto-ducking bằng FFmpeg `sidechaincompress`

- Bắt buộc chuyển toàn bộ bus về chuẩn thống nhất trước khi trộn:
  `aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo`
- Tách tín hiệu VO làm 2 nhánh: `[vo]asplit=2[sc][vox]`.
- Trộn `[bus4_amb]` + `[bus5_bgm]` thành `[music_amb]`, rồi đưa `[music_amb][sc]` qua:
  `sidechaincompress=threshold=0.03:ratio=8:attack=15:release=550:makeup=1`
- Sau đó mới `amix=inputs=4:duration=first:normalize=0` gồm `[vox]`, `[ducked_music_amb]`, `[bus2_hero]`, `[bus3_ui]`.

## 3. Mastering 2-Pass `loudnorm`

- **TikTok / Reels / Shorts (mặc định):** `I=-16`, `TP=-1.0`, `LRA=11`.
- **YouTube (`--platform youtube`):** `I=-14`, `TP=-1.0`, `LRA=11`.
- Luôn chạy Pass 1 đo thông số JSON (`print_format=json`), rồi Pass 2 áp đúng `measured_I`, `measured_TP`, `measured_LRA`, `measured_thresh`, `offset` (`linear=true` khi hợp lệ).


## 4. Cue sheet micro-episode (tham chiếu beat, có intro/outro)

Dùng `projects/hue-history/episodes/<ep>/audio_cue_sheet.json`. Mẫu: `projects/hue-history/episodes/ep01/audio_cue_sheet.json`.

```json
{ "episode": "ep01", "total_duration_s": "auto",
  "bus1_vo": {"asset": "projects/hue-history/episodes/ep01/out/ep01_vo.wav", "start_s": 0.0, "gain_db": 0.0},
  "bus2_hero_sfx": [{"id": "hero12_slam", "beat": "s3_12", "offset_s": 0.0, "asset": "projects/hue-history/assets/audio/library/impact_sfx/rubber_stamp_slam.wav",
                     "x": 540, "gain_db": -4, "bgm_drop_before_ms": 200, "bgm_drop_db": -22, "group": "hero_12"}],
  "bus3_ui_sfx": [{"id": "s2_tick_1", "beat": "s2_n1", "offset_s": -0.05, "assets": ["…/count_pop_01.wav", "…/count_pop_02.wav"],
                   "x": 187, "gain_db": -10, "pitch_jitter": 0.8, "gain_jitter_db": 1.0}],
  "bus4_ambience": [{"id": "amb", "asset": "projects/hue-history/assets/audio/library/ambience/song_huong_soft_loop.wav", "start_s": 0, "end_s": "auto", "gain_db": -17, "fade_in_s": 0.8, "fade_out_s": 1.5}],
  "bus5_bgm": [{"id": "bgm", "asset": "projects/hue-history/assets/audio/library/bgm/bgm_investigative_hue.wav", "start_s": 0, "end_s": "auto", "gain_db": -10.5, "fade_in_s": 0.5, "fade_out_s": 1.4}] }
```

- **Thời điểm** = `beats.json[beat]` (giây tính từ đầu VO) + `offset_s`. Nếu không dùng beat thì ghi `time_s`. Trước khi trộn, mixer cộng thêm độ dài intro (`projects/hue-history/src/shared/series.json`).
  - Tiếng trượt/whoosh đặt sớm −0,15 đến −0,25 s; mộc và nổ đặt đúng mốc.
- **`anchor`**: `"vo"` (mặc định), `"intro"` (0 = đầu video) hoặc `"outro"` (0 = đầu outro). Cue intro/outro dùng chung nằm ở `projects/hue-history/assets/audio/intro_outro_cues.json` và được nối tự động. Đặt `"intro_outro": "none"` trong cue sheet để bỏ qua.
- **`assets: [...]`**: round-robin, mixer xoay vòng theo thứ tự cue. **`pitch_jitter`** tính bằng **semitone**: 0,6–1,0 st ≈ ±3,5–6%. **`gain_jitter_db`** khoảng 1 dB.
- **Bed** có `end_s: "auto"` thì kéo dài hết video, kể cả outro.
- Thứ tự: `build_audio_mix.py --episode <ep>` ghi `out/<ep>_cues_resolved.json` và `out/<ep>_master.wav`, rồi copy thành `projects/hue-history/assets/public/audio/<ep>-master.mp3` (tập phụ: `bonus-master.mp3`). Video phát master này từ frame 0.

## 5. Audio QA (bắt buộc, `audio_qa_check.py --episode <ep>`)

| Check | Ngưỡng |
|---|---|
| `lufs_in_target_range` | −17 … −15 LUFS (TikTok). YouTube: `--platform youtube`, −15 … −13 |
| `true_peak_safe` | ≤ −1,0 dBTP |
| `no_clipping` | 0 mẫu ≥ 0,999 |
| `no_unintended_dead_air` | không có đoạn im > 1,2 s |
| `max_2_loud_sfx_stacked` / `no_loud_sfx_collisions` | tối đa 2 tiếng > −12 dBFS chồng trong 0,3 s |
| `vo_to_bgm_ducking_ok` | VO cao hơn bed ≥ 12 dB (mục tiêu 12–16 dB) |
| `duration_matches_video` | lệch ≤ 0,15 s so với intro + VO + outro |
| `micro_length_ok` | ep* ≤ `duration_sec.max` của profile trong `config/qa_profiles.json` (`tiktok_9x16`: 90 s) |

Báo cáo từng tập nằm ở `projects/hue-history/episodes/<ep>/out/audio_qa_report.json`. Báo cáo gộp nằm ở `audit/audio_qa_report.json` (kèm bảng BEFORE/AFTER: số cue, LUFS, peak).
