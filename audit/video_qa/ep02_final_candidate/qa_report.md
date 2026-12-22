# Video QA Report — `ep02_final_candidate.mp4`

- **Target Video:** [ep02_final_candidate.mp4](file:///F:/huecuatui/episodes/ep02/out/ep02_final_candidate.mp4) (`112.46 MB`, `60.374 s`)
- **Platform Profile:** `tiktok_micro` ([qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json))
- **Overall Verdict:** **`READY`** (`0` technical defects, `6/6` scenes PASS `layout_logic_qa.py`, 45 decoded frames verified visually)

## 1. Thông số kỹ thuật (`qa_metrics.json` & `audio_qa_report.json`)

| Hạng mục | Đo thực tế | Ngưỡng (`tiktok_micro`) | Trạng thái |
|---|---|---|---|
| Container / Video | `mp4` · `h264` · `1080×1920` (9:16) | `1080×1920`, `h264` | `PASS` |
| Frame Rate / VFR | `30.0 fps` (`avg_fps = 30.0`, `is_vfr = false`) | `[30, 60]` CFR | `PASS` |
| Thời lượng | `60.374 s` (`55.874 s` VO + `4.5 s` intro/outro) | `40.0–70.0 s` | `PASS` |
| Bitrate / Size | `15,370.9 kbps` · `112.46 MB` | `1,500–25,000 kbps` · `≤ 287.0 MB` | `PASS` |
| Audio Stream | `aac` · stereo · `48000 Hz` · `249.0 kbps` | `aac` · `2 ch` · `48000 Hz` · `≥ 128 kbps` | `PASS` |
| Loudness / Peak (MP4) | `-15.9 LUFS` · `LRA 2.6 LU` · `-1.6 dBTP` | `-16.0 ± 1.0 LUFS` · `≤ -1.5 dBTP` | `PASS` |
| Master Audio Mix QA | `-15.9 LUFS` · `-1.6 dBTP` · `avg_vo_to_bed = 24.74 dB` · `45` cues | `passed: true` | `PASS` |
| Dò lỗi tự động | `0` decode · `0` black · `0` freeze · `0` silence · `0` blank transitions | `0` | `PASS` |

## 2. Soi trực quan & Đồng bộ nội dung
- [contact_sheet_frames.png](file:///F:/huecuatui/audit/video_qa/ep02_final_candidate/contact_sheet_frames.png) · [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep02_final_candidate/safe_zone_overlay.png): Không có frame trắng kem, tiêu đề tất cả 5 cảnh và outro gọn 2–3 dòng trong hộp trên, chữ tiếng Việt rõ dấu, cặp biển `TRƯỜNG TIỀN` (bê tông) vs `TRÀNG TIỀN` (khung sắt) hiển thị tách bạch ở S01/S03/S05, vệt nhũ bạc quét sáng ở S04 đúng nhịp camera zoom.
- **`MANUAL_REVIEW`:** Nghe trực tiếp giọng `edge-tts` phát âm các mốc năm/địa danh và xem thử trên app TikTok/Reels di động thực tế trước khi đăng.

