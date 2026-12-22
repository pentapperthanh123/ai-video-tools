# Video QA Report — `ep04_final_candidate.mp4`

- **Target Video:** [ep04_final_candidate.mp4](file:///F:/huecuatui/episodes/ep04/out/ep04_final_candidate.mp4) (`126.91 MB`, `63.107 s`)
- **Platform Profile:** `tiktok_micro` ([qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json))
- **Overall Verdict:** **`READY`** (`0` technical defects, `7/7` scenes PASS `layout_logic_qa.py`, 44 decoded frames verified visually)

## 1. Thông số kỹ thuật (`qa_metrics.json` & `audio_qa_report.json`)

| Hạng mục | Đo thực tế | Ngưỡng (`tiktok_micro`) | Trạng thái |
|---|---|---|---|
| Container / Video | `mp4` · `h264` · `1080×1920` (9:16) | `1080×1920`, `h264` | `PASS` |
| Frame Rate / VFR | `30.0 fps` (`avg_fps = 30.0`, `is_vfr = false`) | `[30, 60]` CFR | `PASS` |
| Thời lượng | `63.107 s` (`58.607 s` VO + `4.5 s` intro/outro) | `40.0–70.0 s` | `PASS` |
| Bitrate / Size | `16,617.0 kbps` · `126.91 MB` | `1,500–25,000 kbps` · `≤ 287.0 MB` | `PASS` |
| Audio Stream | `aac` · stereo · `48000 Hz` · `246.9 kbps` | `aac` · `2 ch` · `48000 Hz` · `≥ 128 kbps` | `PASS` |
| Loudness / Peak (MP4) | `-16.0 LUFS` · `LRA 2.8 LU` · `-1.5 dBTP` | `-16.0 ± 1.0 LUFS` · `≤ -1.5 dBTP` | `PASS` |
| Master Audio Mix QA | `-16.0 LUFS` · `-1.5 dBTP` · `avg_vo_to_bed = 25.88 dB` · `46` cues | `passed: true` | `PASS` |
| Dò lỗi tự động | `0` decode · `0` black · `0` freeze · `0` silence · `0` blank transitions | `0` | `PASS` |

## 2. Soi trực quan & Đồng bộ nội dung
- [contact_sheet_frames.png](file:///F:/huecuatui/audit/video_qa/ep04_final_candidate/contact_sheet_frames.png) · [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep04_final_candidate/safe_zone_overlay.png): Quy ước bờ nam (trái) → bờ bắc (phải) rõ ràng xuyên suốt; `4 vài` năm 1904 rơi xuống nước giữ đúng thuật ngữ *vài*; hiệu ứng sập nhịp 4 tại `00:42.99` khớp `hero_68` (`bgm_drop_before_ms: 200` + `distant_boom_1946` + `rubber_stamp_slam`); mồi Tập 05 *Cầu Mới* sạch sẽ và đúng safe zone.
- **`MANUAL_REVIEW`:** Nghe trực tiếp tiếng bão/nổ (`storm_1904_rumble`, `distant_boom_1946`) kèm VO và xem thử trên app TikTok/Reels di động trước khi đăng.

