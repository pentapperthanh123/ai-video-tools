# Video QA Report — `ep03_final_candidate.mp4`

- **Target Video:** [ep03_final_candidate.mp4](file:///F:/huecuatui/episodes/ep03/out/ep03_final_candidate.mp4) (`123.09 MB`, `57.033 s`)
- **Platform Profile:** `tiktok_micro` ([qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json))
- **Overall Verdict:** **`READY`** (`0` technical defects, `7/7` scenes PASS `layout_logic_qa.py`, 41 decoded frames verified visually)

## 1. Thông số kỹ thuật (`qa_metrics.json` & `audio_qa_report.json`)

| Hạng mục | Đo thực tế | Ngưỡng (`tiktok_micro`) | Trạng thái |
|---|---|---|---|
| Container / Video | `mp4` · `h264` · `1080×1920` (9:16) | `1080×1920`, `h264` | `PASS` |
| Frame Rate / VFR | `30.0 fps` (`avg_fps = 30.0`, `is_vfr = false`) | `[30, 60]` CFR | `PASS` |
| Thời lượng | `57.033 s` (`52.51 s` VO + `4.5 s` intro/outro) | `40.0–70.0 s` | `PASS` |
| Bitrate / Size | `17,848.6 kbps` · `123.09 MB` | `1,500–25,000 kbps` · `≤ 287.0 MB` | `PASS` |
| Audio Stream | `aac` · stereo · `48000 Hz` · `247.9 kbps` | `aac` · `2 ch` · `48000 Hz` · `≥ 128 kbps` | `PASS` |
| Loudness / Peak (MP4) | `-16.0 LUFS` · `LRA 3.4 LU` · `-1.5 dBTP` | `-16.0 ± 1.0 LUFS` · `≤ -1.5 dBTP` | `PASS` |
| Master Audio Mix QA | `-16.0 LUFS` · `-1.5 dBTP` · `avg_vo_to_bed = 24.58 dB` · `38` cues | `passed: true` | `PASS` |
| Dò lỗi tự động | `0` decode · `0` black · `0` freeze · `0` silence · `0` blank transitions | `0` | `PASS` |

## 2. Soi trực quan & Đồng bộ nội dung
- [contact_sheet_frames.png](file:///F:/huecuatui/audit/video_qa/ep03_final_candidate/contact_sheet_frames.png) · [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep03_final_candidate/safe_zone_overlay.png): Các mặt cắt ngang (`1900`, `1939`, `2017`) và mặt bằng `HalfHexBalcony` (`1,25 m`) hiển thị sắc nét trên nền giấy kẻ kỹ thuật, đồng bộ beat lời đọc `6 m`, `4,5 m`, `0,75 m`, `1,95 m`, `5,6 m`, `10 bao lơn`, bên dưới giữ nguyên mặt đứng cầu nối liền 2 bờ sông và phụ đề trong vùng an toàn đáy.
- **`MANUAL_REVIEW`:** Nghe trực tiếp sắc thái giọng `edge-tts` qua hệ số kích thước (`1,95 m`, `1,25 m`) và xem thử trên app TikTok/Reels di động trước khi đăng.

