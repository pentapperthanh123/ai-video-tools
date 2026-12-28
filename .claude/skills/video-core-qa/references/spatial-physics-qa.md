# Luật không gian / vật lý / safe zone (QA lõi, không gắn kênh)

Mọi ngưỡng là **tỉ lệ 0–1** của panel/canvas. Không có tên địa danh hay pixel cứng trong `core/qa/`. Ngưỡng theo domain nằm ở `projects/<slug>/data/qa_rules.json`; safe zone theo nền tảng nằm ở `config/qa_profiles.json` → `profiles.<id>.safe_zones_ratio`.

## 0. Quy trình Fail-fast (tránh render đi render lại)

Luôn kiểm rẻ trước, render đắt sau:

1. **Projection / Framing (chỉ cảnh 3D):** kiểm bounding box chiếu 3D→2D ở frame đầu, giữa, cuối và góc cực trị của `OrbitCamera` (ví dụ `projects/hue-3d/scripts/qa_shots_proj.mjs`).
2. **Keyframe still tại trạng thái đầy (100% reveal):** trích 1–3 frame đại diện khi chữ/biểu đồ/card/pin đã hiện hết; soi safe zone, tràn mép, tương phản chữ, ánh sáng 3D.
3. **Layout QA (`qa-layout` / `job_layout_qa.py`):** bắt đè chữ, tràn khung, thiếu điểm tựa trước khi xuất MP4.
4. **Render MP4** (`studio.py render` hoặc `render-pack-demos.mjs`).
5. **Hậu kiểm video & chuyển động:** `qa-video`, `frame_visual_qa.py` (phơi sáng/bệt đen/cháy sáng/độ mượt), `qa-audio`.

Không nhảy thẳng sang bước 4 khi chưa kiểm ít nhất bước 2.

## 1. Engine thật trong repo

| Bước | Công cụ | File |
| :--- | :--- | :--- |
| Lấy bbox DOM từng phần tử ở frame mẫu | Chromium qua `openBrowser` của Remotion (Puppeteer). Repo **không** dùng Playwright; nếu sau này thay bằng Playwright thì giữ nguyên định dạng `dom_geometry_<ep>.json` | `core/qa/layout_logic_qa.py --run-dom` |
| Va chạm / chồng lấn hình học | Shapely `box` + `STRtree` | `core/qa/layout_logic_qa.py` |
| Thông số luồng, thời lượng, fps, codec | `ffprobe -show_streams -show_format` | `core/qa/video_qa_probe.py` |
| Khung đen / đứng hình / im lặng / loudness | FFmpeg `blackdetect`, `freezedetect`, `silencedetect`, `ebur128=peak=true` với `-f null -` | `core/qa/video_qa_probe.py` |
| Contact sheet + overlay safe zone | Pillow trên frame đã giải mã | `core/qa/video_qa_probe.py` |
| Phơi sáng, bệt đen/cháy sáng, tương phản biên & freeze/jerk | `numpy` + `Pillow` + `ffmpeg` (không cần Shapely) | `core/qa/frame_visual_qa.py` |
| Chiếu bbox 3D→2D (riêng kênh `hue-3d`) | `esbuild` + `three` (chưa tổng quát hóa sang `core/qa/`) | `projects/hue-3d/scripts/qa_shots_proj.mjs` |
| Độ mượt motion riêng kênh `hue-3d` | `numpy` + `ffmpeg` rawvideo | `projects/hue-3d/scripts/motion_qa.py` |

Lệnh:

```bash
python scripts/studio.py qa-layout --project <slug> --ep <ep> [--profile <id>]
python scripts/studio.py qa-video  --project <slug> --ep <ep> [--profile <id>]
python core/qa/frame_visual_qa.py <video-or-frame> [--out report.json]
```

## 2. Luật và mã lỗi

| Mã | Luật | Ngưỡng / dữ liệu |
| :--- | :--- | :--- |
| `span_support_floating_end` | Cấu trúc bắc qua (cầu, dầm, dây) phải chạm cả hai bờ theo tỉ lệ | `span_min_height_ratio`, `boundary_tol_ratio` |
| `gravity_invalid_anchor` | Nhân vật phải có `anchor_mode` hợp lệ (đứng đất, trên phương tiện, bay có lý do) | layer `actor` |
| `gravity_water_standing` | **Mặt nước:** chân nhân vật (`foot_y`) không được nằm dưới đường nước (`river_y`) nếu không có phương tiện (thuyền, đò). Không khai báo đường nước thì dùng đường chân trời khi `water_fallback_to_horizon: true` | `qa_rules.json` |
| `cloud_below_horizon` | Mây không được chạm xuống dải chân trời | `horizon_y` của layer `horizon` |
| `ui_overlap` / `cloud_ui_collision` | UI không đè nhau hoặc đè mây ngoài `allowed_overlaps` (STRtree) | `layer_aliases` |
| `safe_zone_violation` | UI không lấn vào dải caption đáy | `caption_safe_zone_ratio` |
| `ui_horizontal_overflow`, `text_overflow` | Không tràn panel, không cắt chữ | bbox DOM |
| `excluded_landmark` | Công trình bị loại theo luật domain không được xuất hiện trên dải chân trời | `excluded_landmark_rules` |
| `citation_identity` | Ảnh tư liệu phải có credit hợp lệ | `allowed_license_regex`, `plain_citation_hint_regex` |
| `empty_ratio` | Panel không trống quá ngưỡng | `max_empty_ratio` |

### Job `studio-render` (`core/qa/job_layout_qa.py`)

Đo trên hộp DOM thật của từng khung (`geometry.json`), không cần Shapely. Tự chạy trong `studio.py stills --job` và `pipeline`.

| Mã | Luật | Khai báo trong job |
| :--- | :--- | :--- |
| `safe_zone` | Phần tử `plane: "chrome"` nằm trọn trong safe zone của profile | `profile.ref` |
| `text_overflow`, `text_clipped` | Chữ phải vừa khung | — |
| `text_overlap` | Hai khối chữ không chồng nhau quá 2% | quan hệ cha con khai báo bằng `parentId` |
| `support_missing`, `no_contact` | Vật đứng trên mặt đỡ phải chạm mặt đỡ (dung sai 1% chiều cao khung) | `anchorMode: "ground"`, `parentId` |
| `continuity` | Màu áo, đạo cụ… giữ nguyên giữa các cảnh | `projects/<slug>/data/continuity.json` |
| `layer_error` | Layer chưa đăng ký hoặc payload sai | — |
| `reflection`, `axis_180`, `text_straddle` | Máy không kết luận được: `MANUAL_REVIEW`, xem ảnh trong `stills/` | layer tự gắn `data-waterline-y` trên DOM; `cameraIntent.axisGroup` |

`continuity.json` có dạng `{"entities": {"<layer id>": {"payload": {"fill": "accent"}, "scenes": ["s1", "s3"]}}}`. Bỏ `scenes` thì áp dụng cho mọi cảnh có layer đó.

## 3. Chất lượng hiển thị, tương phản & phơi sáng

Các lỗi thẩm mỹ/kỹ thuật sau **không** bị bắt bởi va chạm DOM nên phải kiểm trên keyframe hoặc bằng `core/qa/frame_visual_qa.py`:

| Hạng mục | Ngưỡng khuyến nghị | Lưu ý |
| :--- | :--- | :--- |
| **Độ tương phản chữ (Readability)** | Chữ thường ≥ `4.5:1`, chữ lớn/tiêu đề ≥ `3.0:1` so với nền ngay dưới nó | Tránh đặt chữ xám/tối trực tiếp lên nền nước, nền tối hoặc ảnh nhiễu; dùng pill/thẻ hoặc viền bóng nhẹ |
| **Cỡ chữ tối thiểu (9:16 mobile)** | Tiêu đề ≥ `2.8%` chiều cao khung, thân bài/code ≥ `1.4%`, nhãn phụ ≥ `1.1%` | Kiểm tại `540×960` hoặc thu nhỏ contact sheet xem vẫn đọc được không |
| **Biên an toàn 4 cạnh** | Nội dung chính cách mép trái/phải ≥ `4–5%`, trên ≥ `4%`, tránh dải chrome/caption của profile | Khung dọc `9:16` dễ cắt mép hơn khung ngang `16:9` |
| **Phơi sáng / Tách nền (`frame_visual_qa.py`)** | `mean_luma` không quá tối (cảnh sáng) / không bệt đen (`crushed_black_pct` thấp với cảnh không chủ đích tối); `clipped_white_pct` ≤ `5%` | Cảnh 3D nền tối cần rim light / emissive nhẹ để chủ thể không chìm vào nền |
| **Độ mượt chuyển động (`motion_qa`)** | `0` `FREEZE` (frame trùng giữa 2 frame đang chuyển động); `JERK` xem tay vì có thể là pop-in có chủ đích | Chuyển động 3D bắt buộc tính từ `useCurrentFrame()`, cấm `useFrame()` |

## 4. Phản chiếu nước (kiểm tay, engine chưa tự động)

Engine hiện **chưa** đo phản chiếu. Khi cảnh có mặt nước, ghi vào checklist QA và kiểm trên contact sheet:

1. Bóng phản chiếu nằm **dưới** đường nước, lật theo trục dọc. Không phản chiếu vật nằm sau công trình che khuất.
2. Màu và độ sáng của bóng tối hơn vật thật; không sắc nét hơn vật thật.
3. Nhân vật đứng trên bờ hoặc phương tiện có bóng tương ứng. Không có bóng "lơ lửng" khi vật đã ra khỏi khung.
4. Cảnh 3D: phản chiếu (planar/SSR) phải tính theo `useCurrentFrame()`, không theo thời gian thực.

Muốn tự động hóa thì thêm check mới vào `core/qa/layout_logic_qa.py`, với ngưỡng lấy từ `qa_rules.json`. Không hardcode theo kênh.

## 5. Checklist nhanh theo từng Pack

Áp dụng ở **trạng thái 100% animation (frame gần cuối cảnh)**:

- **`comic-explainer`:** kiểm va chạm `ComicCard` / `DistressedStamp` / `TimelineStrip`, biên Rough.js không cắt chữ, đủ margin trên nền giấy.
- **`data-charts`:** kiểm `BarRace` khi thanh đạt 100% (nhãn trong/ngoài thanh không tràn), `LineReveal` (nhãn `Q1..Qn` trên/dưới không đè điểm hoặc đè nhau), `CounterStat` không bị xuống dòng khi số có dấu phân cách.
- **`map-story`:** kiểm ở cả đầu và cuối `mixView` zoom/pan — tất cả `PinMarker` và nhãn đi kèm còn nằm trong khung, không đè nhau, chữ tiêu đề nổi rõ trên màu biển/đất.
- **`code-walkthrough`:** dòng code dài nhất không tràn/cắt ngang phải, `highlightLines` khớp đúng đoạn VO đang nói, `DiffView` phân biệt rõ `+`/`-` ở độ phân giải điện thoại, `fontSize` đọc được ngay cả khi thu nhỏ.
- **`three-showcase`:** kiểm framing toàn bộ chủ thể (bàn xoay, vòng, khối phụ) ở `9:16` không bị cắt mép trái/phải tại góc cực trị của `OrbitCamera`; có ánh sáng tách chủ thể khỏi `backgroundColor`; `ModelLoader` chờ tải xong qua `delayRender`/`continueRender`.

## 6. Safe zone theo nền tảng

- `qa-video` vẽ `safe_zone_overlay.png` từ `profiles.<id>.safe_zones_ratio` (tỉ lệ `[x0, y0, x1, y1]`).
- Caption, CTA và text quan trọng không được nằm trong vùng chrome của nền tảng.
- Đổi nền tảng thì đổi profile, không sửa code.
