# Video QA Report — `ep01_preview.mp4`

- **Target Video:** [ep01_preview.mp4](file:///F:/huecuatui/episodes/ep01/out/ep01_preview.mp4) (`105,952,963 bytes` / `101.04 MB`, encoded `2026-12-18 10:59`)
- **Mode:** `CHECK_ONLY` (giữ nguyên `.mp4` gốc, không ghi đè hoặc re-render)
- **Platform Profile:** `tiktok_micro` từ [qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json)
- **Overall Verdict:** **`FIX_NEEDED`** (thông số container/encoding/loudness đạt chuẩn, **nhưng** file `.mp4` hiện tại được render từ mã cũ trước đợt sửa bố cục & `CitationBadge` lúc `13:01–13:02`, cộng thêm lỗi frame chuyển cảnh trắng kem `#F5EFE6` mà `blackdetect` không tự bắt được)

---

## 1. Giai đoạn 1 — Thông số kỹ thuật file & Dò lỗi tự động (`ffprobe` + `ffmpeg`)

Số liệu đo trực tiếp trên stream nén bằng [video_qa_probe.py](file:///F:/huecuatui/scripts/video_qa_probe.py) → [qa_metrics.json](file:///F:/huecuatui/audit/video_qa/ep01_preview/qa_metrics.json), đối chiếu với [audio_qa_report.json](file:///F:/huecuatui/episodes/ep01/out/audio_qa_report.json):

| Hạng mục | Giá trị đo thực tế | Ngưỡng profile (`tiktok_micro`) | Trạng thái |
|---|---|---|---|
| Container / Video Codec | `mov,mp4,m4a,3gp,3g2,mj2` · `h264` | `mp4` · `h264` | `PASS` |
| Độ phân giải / Tỉ lệ khung | `1080×1920` (9:16) | `≥ 1080×1920` (sai số `±0.015`) | `PASS` |
| Frame rate / VFR | `r_fps = 30.0` · `avg_fps = 30.0` · `is_vfr = false` | `[30, 60]` CFR (`allow_vfr: false`) | `PASS` |
| Thời lượng | `61.184 s` (kịch bản: `1.5 + 56.66 + 3.0 = 61.16 s`) | `40.0–70.0 s` | `PASS` |
| Dung lượng / Video Bitrate | `101.04 MB` · `13,532.2 kbps` | `≤ 287.0 MB` · `1,500–25,000 kbps` | `PASS` |
| Audio Stream | `aac` · stereo (`2 ch`) · `48000 Hz` · `317.4 kbps` | `aac` · `2 ch` · `48000 Hz` · `≥ 128 kbps` | `PASS` |
| Loudness & True Peak (MP4) | `-16.3 LUFS` · `LRA 2.7 LU` · `-1.3 dBTP` | `-16.0 ± 1.0 LUFS` · `≤ -1.0 dBTP` | `PASS` |
| Master Audio Mix QA | `-16.0 LUFS` · `-1.0 dBTP` · `avg_vo_to_bed = 24.82 dB` · `0` clipping | — | `PASS` |
| Giải mã đủ frame (`ffmpeg -v error`) | `0` lỗi giải mã | `0` lỗi | `PASS` |
| `blackdetect` (`d=0.1, pix_th=0.1`) | `0` đoạn đen | `0` đoạn | `PASS` (xem mục 2: lỗi frame kem `#F5EFE6` không rơi vào dải đen) |
| `freezedetect` (`n=-60dB, d=2.0`) | `0` đoạn đứng hình ≥ `2.0 s` | `0` đoạn | `PASS` |
| `silencedetect` (`n=-40dB, d=0.5`) | `0` đoạn lặng ≥ `0.5 s` | `0` đoạn | `PASS` |

---

## 2. Giai đoạn 2 — Soi trực quan trên 41 khung hình trích xuất từ `.mp4`

Ảnh kiểm tra: [contact_sheet_frames.png](file:///F:/huecuatui/audit/video_qa/ep01_preview/contact_sheet_frames.png) · [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep01_preview/safe_zone_overlay.png) · 41 frame trong [frames/](file:///F:/huecuatui/audit/video_qa/ep01_preview/frames).

| Nhóm tiêu chí | Trạng thái | Tóm tắt quan sát trực tiếp trên frame `.mp4` |
|---|---|---|
| 1. Chất lượng nén & hiển thị chữ | `FAIL` | Đường nét & font nhìn rõ ở 1080×1920, không banding nặng; tuy nhiên tại `55.83s` (`f_37_55.83s.jpg`) vệt highlight vàng dưới `xi-moong` / `con` / `tròn` bị lệch trái chữ cái đầu (`m`, `c`, `tr`). |
| 2. Bố cục, Safe Zone & nhịp hình | `FAIL` | (a) Xuất hiện khung nền kem `#F5EFE6` trống trơn lúc `00.00s` (`f_00_00.00s.jpg`) và `01.50s` (`f_02_01.50s.jpg`), cộng thêm frame chuyển cảnh mờ nhạt tại `34.00s` (`f_24_34.00s.jpg`). (b) Khoảng trống bầu trời/nước trơn lớn ở S01 (`02.94s`), S04 (`42.00s`), S05 (`55.83s–58.00s`). (c) Khối bờ kè gạch tiền cảnh + đèn đường chui vào vùng `bottom_caption_bar` (`0.83..1.00`) ngay sau thanh SRT phụ đề (`07.84s`, `14.80s`, `42.00s`, `58.00s`). |
| 3. Logic không gian, vật lý & tỷ lệ | `FAIL` | `ep01_preview.mp4` vẫn chứa cầu cụt 2 đầu giữa sông (S01–S05 & Outro), tháp Phước Duyên đặt sát sau cầu Trường Tiền (S01–S05), mascot lơ lửng giữa trời (`32.39s` S03, `42.00s` S04) hoặc đứng thẳng trên mặt sóng (`58.00s` S05), bờ kè cắt đôi góc dưới và cột đèn to sai tỷ lệ (`14.80s`, `42.00s`, `58.00s`). |
| 4. Va chạm UI & chỉ hướng | `FAIL` | Mây nền bị cắt/lấp ló sau card & mộc (`02.94s`, `14.80s`, `32.39s`, `58.00s`); pill `TRÀNG TIỀN` cắt ngang vành nón mascot (`58.00s`); nút pill phẳng thay cho biển tên minh họa ở S05 (`58.00s`). |
| 5. Danh tính trích dẫn & nguồn tư liệu | `FAIL` | Tại `42.00s` (`f_29_42.00s.jpg`, S04), nhãn trích dẫn chỉ ghi `THEO: TS. Trần Đức Anh Sơn` dạng pill trơn — **thiếu avatar + `role_subtitle`**. (Đối chiếu [scene_04.png](file:///F:/huecuatui/episodes/ep01/scenes/scene_04.png) lúc `13:02` đã có `CitationBadge` đầy đủ kèm `scholar_researcher` role icon, xác nhận `.mp4` đang là bản render cũ). |
| 6. Tính đồng bộ series | `WARN` | Bảng màu giấy `#F5EFE6`, viền mực và kiểu font đồng nhất giữa các cảnh trong `.mp4`, nhưng bản `.mp4` hiện tại chưa đồng bộ với bộ still mới trong [episodes/ep01/scenes/](file:///F:/huecuatui/episodes/ep01/scenes). |

---

## 3. Giai đoạn 3 — Nội dung, Phụ đề, Nhịp kể & Đồng bộ Âm thanh – Hình ảnh

1. **Khớp lời đọc – phụ đề – kịch bản – dữ liệu:**
   - [ep01.srt](file:///F:/huecuatui/episodes/ep01/out/ep01.srt) (`39` dòng cue từ `00:00:00,412` → `00:00:55,760`, nối sau `INTRO_SEC = 1.5 s`) khớp lời đọc trong [script.md](file:///F:/huecuatui/episodes/ep01/script.md) và các mốc dữ kiện chính (`6 nhịp`, `12 vày`, `TS. Trần Đức Anh Sơn`, `xi-moong` / `con` / `tròn`).
   - Dữ kiện kiểm chứng chưa khép kín đã được đánh dấu `[CẦN XÁC MINH]` minh bạch trong [pinned_comment.md](file:///F:/huecuatui/episodes/ep01/pinned_comment.md) (nguyên văn câu ca dao chứa `con/tròn` và bài báo/link dẫn ý kiến TS. Trần Đức Anh Sơn).
   - Ở `S04` trong `.mp4` (`42.00s`), thẻ chỉ ghi `THEO: TS. Trần Đức Anh Sơn` thiếu giải thích vai trò/biến âm *vài/vày* cạnh đó (đã bổ sung trên bản TSX mới ở `scene_04.png`).
2. **Nhịp kể & Hook 3 giây đầu:**
   - Trong `.mp4`: `00:00.00` (`f_00_00.00s.jpg`) và `00:01.50` (`f_02_01.50s.jpg`) đều là khung giấy kem trống; đến `00:02.94` (`f_04_02.94s.jpg`) cảnh Hook 1 mới vào đầy đủ thẻ ca dao & cầu. Điều này làm mất lực kéo ở **frame đầu (0.0s)** và tạo một cú chớp nền trống ngay thời điểm giao `Intro → S01` (`1.50s`).
3. **Đồng bộ cue âm thanh & nguồn gốc (`sources_audio.json`, `sources.json`):**
   - [ep01_cues_resolved.json](file:///F:/huecuatui/episodes/ep01/out/ep01_cues_resolved.json) cộng đúng độ trễ `intro_sec = 1.5 s` vào toàn bộ timestamp từ [beats.ts](file:///F:/huecuatui/video/src/episodes/ep01/beats.ts) (ví dụ `s1_six = 6.34s` → `s1_stamp = 7.84s`; `s3_12 = 30.86s` → `hero12_slam = 32.36s` kèm `bgm_drop_before_ms: 200`; `s5_sign2 = 55.01s` → `s5_sign2 = 56.26s`), khớp hoàn toàn cấu trúc `<Sequence name="Body" from={INTRO_FRAMES}>` trong [EpisodeVideo.tsx](file:///F:/huecuatui/video/src/compositions/EpisodeVideo.tsx).
   - `audio_qa_report.json` ghi nhận `sfx_cue_count = 61`, `dead_air_spans = []`, `loud_sfx_collisions = []`, `min_vo_to_bed_db = 5.09 dB`, `avg_vo_to_bed_db = 24.82 dB`.
   - [sources_audio.json](file:///F:/huecuatui/assets/audio/sources_audio.json) khai báo đủ `50` asset (toàn bộ `bus1`–`bus5` là file Python DSP nội bộ gán `"Project Original DSP (CC0-equivalent)"`, không dùng file ngoài thiếu giấy phép). Tập `01` vẽ vector/SVG hoàn toàn nên không dùng ảnh ngoài từ [sources.json](file:///F:/huecuatui/video/public/assets/sources.json).

---

## 4. Bảng lỗi theo Timestamp (`ep01_preview.mp4`)

| Timestamp | Phân cảnh | Nhóm lỗi | Mức độ | Mô tả cụ thể trên frame `.mp4` | Nguyên nhân gốc | Cách sửa |
|---|---|---|---|---|---|---|
| `00:00.00` | `Intro` (`f_00_00.00s.jpg`) | Pacing / Hook đầu | `WARN` | Frame đầu tiên toàn bộ là giấy kem `#F5EFE6` trống | `ChannelIntro` trong [IntroOutro.tsx](file:///F:/huecuatui/video/src/shared/IntroOutro.tsx) đặt `logo`/`name`/`card` xuất phát từ `spring = 0` tại frame 0 | Khởi tạo logo/nền ở `scale >= 0.85, opacity = 1` ngay frame 0 để tạo thumbnail tức thì |
| `00:01.50` | `Intro → S01` (`f_02_01.50s.jpg`) | Chuyển cảnh trống | `CRITICAL` | Xuất hiện frame kem `#F5EFE6` trống trơn ngay lúc vào thân bài | `ChannelIntro` fade-out về `0` ở cuối `45f`, cùng lúc `KeyframeScene` ở [EpisodeVideo.tsx](file:///F:/huecuatui/video/src/compositions/EpisodeVideo.tsx) mở từ `enter = 0` → `opacity = 0` (`blackdetect` bỏ sót vì màu sáng) | Gỡ hoặc chồng lấn fade (`opacity` không rơi cùng lúc về `0`), bỏ `opacity: 0` ở frame 0 của `KeyframeScene` |
| `00:02.94–00:32.39` | `S01–S03` (`f_04`, `f_07`, `f_11`, `f_19`, `f_23`) | Kiến trúc / Trọng lực / UI | `CRITICAL` | Cầu Trường Tiền cụt 2 đầu giữa sông; tháp Phước Duyên đứng sau cầu; bờ kè tách đôi + cột đèn cắt vào `bottom_caption_bar`; mây đè thẻ; mascot bay giữa trời ở S03 (`32.39s`) | `.mp4` được render trước khi refactor `RiverBridgeScene`, `MascotAnchor`, `SkyLayer` | **Chạy lại render `.mp4`** từ bản TSX hiện tại (`render-episode`) |
| `00:34.00` | `S03 → S04` (`f_24_34.00s.jpg`) | Chuyển cảnh mờ | `WARN` | Khung hình bị mờ nhạt/washed-out khi chuyển giữa 2 cảnh | `KeyframeScene` fade `out` 8 frame cuối về `0` trước khi cảnh kế tiếp vào hết `spring` | Dùng cross-dissolve chồng `6–8f` hoặc cắt dứt khoát thay vì tụt opacity xuống nền kem |
| `00:42.00` | `S04` (`f_29_42.00s.jpg`) | Danh tính trích dẫn & Bố cục | `CRITICAL` | Chỉ hiện `THEO: TS. Trần Đức Anh Sơn` không có avatar + chức danh; mascot đứng trôi trên trời; tab `THỰC TẾ` lệch kết cấu; cầu cụt + tháp Phước Duyên | `.mp4` là bản render cũ trước khi thêm `CitationBadge` (`entities.json`) và sửa `S04DaoChu.tsx` | **Render lại `.mp4`** (bản still mới [scene_04.png](file:///F:/huecuatui/episodes/ep01/scenes/scene_04.png) đã khắc phục đầy đủ) |
| `00:55.83–00:58.00` | `S05` (`f_37`, `f_38`) | Highlight / Mascot / Biển tên | `CRITICAL` | Highlight vàng lệch trên `xi-moong`/`con`/`tròn`; mascot đứng trên mặt sóng và bị pill `TRÀNG TIỀN` cắt nón; 2 biển tên chỉ là nút pill phẳng | `.mp4` là bản render cũ trước đợt sửa `S05XiMoong.tsx` & `BridgeSignboard` | **Render lại `.mp4`** từ code TSX mới + kiểm tra lại vị trí `<mark>` sau encode |

---

## 5. Hạng mục cần kiểm tra thủ công (`MANUAL_REVIEW`)

- **Nghe trực tiếp sắc thái giọng đọc & nhạc nền (`MANUAL_REVIEW`):** Các tool đo khách quan (`ebur128`, `silencedetect`, `avg_vo_to_bed_db`) xác nhận không clipping và ducking tách bạch, nhưng không đánh giá được độ tự nhiên của âm sắc giọng AI `edge-tts`, cảm xúc ngắt câu ở từng nhịp Huế, hay độ hợp tai của vòng BGM DSP ngoài đời thực.
- **Xem thử trên app TikTok/Reels di động thật (`MANUAL_REVIEW`):** [safe_zone_overlay.png](file:///F:/huecuatui/audit/video_qa/ep01_preview/safe_zone_overlay.png) mô phỏng vùng che chuẩn từ tỷ lệ cấu hình, nhưng vẫn cần soi trên máy thật (iOS/Android khác nhau tỷ lệ màn hình 19.5:9 vs 16:9) trước khi đăng chính thức.

---

## 6. Kết luận & Khuyến nghị

- **Nhãn tổng thể:** **`FIX_NEEDED`** cho [ep01_preview.mp4](file:///F:/huecuatui/episodes/ep01/out/ep01_preview.mp4).
- **Lý do chính:** Phần code giao diện & still `ep01` (`13:01–13:02`) **đã sửa** xong các lỗi không gian, cầu full-width, mascot & `CitationBadge`, nhưng file `.mp4` xuất ra lúc `10:59` chưa được render lại, đồng thời phát hiện thêm **lỗi chuyển cảnh nền kem `#F5EFE6` ở `00:00.00`, `00:01.50` và `00:34.00`** trong [IntroOutro.tsx](file:///F:/huecuatui/video/src/shared/IntroOutro.tsx) & [EpisodeVideo.tsx](file:///F:/huecuatui/video/src/compositions/EpisodeVideo.tsx).
- **Lưu ý file khác trong repo:** [Tap1-CauTruongTien.mp4](file:///F:/huecuatui/video/out/Tap1-CauTruongTien.mp4) (`325,367,386 bytes`, timestamp `12/18/2026 12:0...`) là bản build cũ, không phải bản micro-episode 61s hiện hành.
- **Bước tiếp theo nếu bật `CHECK_AND_FIX`:** Sửa 2 chỗ fade-to-cream ở `ChannelIntro` / `KeyframeScene`, render lại `ep01_preview.mp4` từ TSX mới nhất, rồi chạy lại `scripts/video_qa_probe.py` để xác nhận pass 100% và xuất ảnh đối chiếu Trước/Sau.
