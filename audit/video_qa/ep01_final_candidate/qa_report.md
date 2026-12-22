# Video QA Report — `ep01_final_candidate.mp4`

- **Target Video:** [ep01_final_candidate.mp4](file:///F:/huecuatui/episodes/ep01/out/ep01_final_candidate.mp4) (`128.81 MB`, `61.184 s`)
- **Platform Profile:** `tiktok_micro` ([qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json))
- **Overall Verdict:** **`READY`** (đã vượt toàn bộ cổng kiểm tra kỹ thuật `ffprobe`/`ffmpeg`/`ebur128`, kiểm định hình học 6/6 cảnh và soi trực quan 41 frame; giữ các mục chủ quan `MANUAL_REVIEW` như nghe trực tiếp VO/nhạc và xem thử trên app di động)

## 1. Kết quả đo kỹ thuật (`qa_metrics.json` & `audio_qa_report.json`)

| Hạng mục | Đo thực tế | Ngưỡng (`tiktok_micro`) | Trạng thái |
|---|---|---|---|
| Container / Video | `mp4` · `h264` · `1080×1920` (9:16) | `1080×1920`, `h264` | `PASS` |
| Frame Rate | `30.0 fps` (`avg_fps = 30.0`, `is_vfr = false`) | `[30, 60]` CFR | `PASS` |
| Thời lượng | `61.184 s` | `40.0–70.0 s` | `PASS` |
| Bitrate / Size | `17,340.7 kbps` · `128.81 MB` | `1,500–25,000 kbps` · `≤ 287.0 MB` | `PASS` |
| Audio Stream | `aac` · stereo · `48000 Hz` · `317.4 kbps` | `aac` · `2 ch` · `48000 Hz` · `≥ 128 kbps` | `PASS` |
| Loudness / Peak (MP4) | `-16.3 LUFS` · `LRA 2.6 LU` · `-1.8 dBTP` | `-16.0 ± 1.0 LUFS` · `≤ -1.5 dBTP` | `PASS` |
| Master Audio Mix QA | `-16.0 LUFS` · `-1.5 dBTP` · `avg_vo_to_bed = 24.82 dB` · `61` cues | `passed: true` | `PASS` |
| Dò lỗi tự động | `0` decode errors · `0` black · `0` freeze · `0` silence · `0` uniform blank frames | `0` | `PASS` |

## 2. Đối chiếu Trước / Sau lỗi đã sửa từ gốc

- **Sửa chuyển cảnh nền kem `#F5EFE6`:** Đã xử lý tại [IntroOutro.tsx](file:///F:/huecuatui/video/src/shared/IntroOutro.tsx) và [EpisodeVideo.tsx](file:///F:/huecuatui/video/src/compositions/EpisodeVideo.tsx). Frame `00:00.00` ([f_00_00.00s.jpg](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/frames/f_00_00.00s.jpg)) hiện logo + tên series ngay lập tức; `00:01.50` ([f_02_01.50s.jpg](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/frames/f_02_01.50s.jpg)) vào thẳng cảnh 1 không chớp kem; `00:34.00` chuyển cảnh rõ nét.
- **Sửa không gian, `CitationBadge` & UI:** Cầu 100% full-width nối 2 bờ không cụt; bỏ Tháp Phước Duyên sau cầu Trường Tiền; mascot neo `bottom_bust` chuẩn trọng lực; thẻ trích dẫn `TS. Trần Đức Anh Sơn` tại `00:42.00` ([f_29_42.00s.jpg](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/frames/f_29_42.00s.jpg)) có đầy đủ role avatar + `role_subtitle`; vệt highlight `xi-moong`/`con`/`tròn` và cặp biển `ConcreteSign` / `SteelFrameSign` tại `00:58.00` ([f_38_58.00s.jpg](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/frames/f_38_58.00s.jpg)) sắc nét không va chạm.

## 3. Hồ sơ & `MANUAL_REVIEW`
- Contact sheet 41 frame: [contact_sheet_frames.png](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/contact_sheet_frames.png)
- Safe zone overlay: [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/safe_zone_overlay.png)
- **`MANUAL_REVIEW`:** Nghe trực tiếp sắc thái giọng `edge-tts`, cảm xúc ngắt câu ở nhịp Huế và xem thử trên ứng dụng TikTok/Reels di động thực tế trước khi đăng.

