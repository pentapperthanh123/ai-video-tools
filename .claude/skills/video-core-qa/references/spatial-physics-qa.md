# Luật không gian / vật lý / safe zone (QA lõi, không gắn kênh)

Mọi ngưỡng là **tỉ lệ 0–1** của panel/canvas. Không có tên địa danh hay pixel cứng trong `core/qa/`. Ngưỡng theo domain nằm ở `projects/<slug>/data/qa_rules.json`; safe zone theo nền tảng nằm ở `config/qa_profiles.json` → `profiles.<id>.safe_zones_ratio`.

## 1. Engine thật trong repo

| Bước | Công cụ | File |
| :--- | :--- | :--- |
| Lấy bbox DOM từng phần tử ở frame mẫu | Chromium qua `openBrowser` của Remotion (Puppeteer). Repo **không** dùng Playwright; nếu sau này thay bằng Playwright thì giữ nguyên định dạng `dom_geometry_<ep>.json` | `core/qa/layout_logic_qa.py --run-dom` |
| Va chạm / chồng lấn hình học | Shapely `box` + `STRtree` | `core/qa/layout_logic_qa.py` |
| Thông số luồng, thời lượng, fps, codec | `ffprobe -show_streams -show_format` | `core/qa/video_qa_probe.py` |
| Khung đen / đứng hình / im lặng / loudness | FFmpeg `blackdetect`, `freezedetect`, `silencedetect`, `ebur128=peak=true` với `-f null -` | `core/qa/video_qa_probe.py` |
| Contact sheet + overlay safe zone | Pillow trên frame đã giải mã | `core/qa/video_qa_probe.py` |

Lệnh:

```bash
python scripts/studio.py qa-layout --project <slug> --ep <ep> [--profile <id>]
python scripts/studio.py qa-video  --project <slug> --ep <ep> [--profile <id>]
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

## 3. Phản chiếu nước (kiểm tay, engine chưa tự động)

Engine hiện **chưa** đo phản chiếu. Khi cảnh có mặt nước, ghi vào checklist QA và kiểm trên contact sheet:

1. Bóng phản chiếu nằm **dưới** đường nước, lật theo trục dọc. Không phản chiếu vật nằm sau công trình che khuất.
2. Màu và độ sáng của bóng tối hơn vật thật; không sắc nét hơn vật thật.
3. Nhân vật đứng trên bờ hoặc phương tiện có bóng tương ứng. Không có bóng "lơ lửng" khi vật đã ra khỏi khung.
4. Cảnh 3D: phản chiếu (planar/SSR) phải tính theo `useCurrentFrame()`, không theo thời gian thực.

Muốn tự động hóa thì thêm check mới vào `core/qa/layout_logic_qa.py`, với ngưỡng lấy từ `qa_rules.json`. Không hardcode theo kênh.

## 4. Safe zone theo nền tảng

- `qa-video` vẽ `safe_zone_overlay.png` từ `profiles.<id>.safe_zones_ratio` (tỉ lệ `[x0, y0, x1, y1]`).
- Caption, CTA và text quan trọng không được nằm trong vùng chrome của nền tảng.
- Đổi nền tảng thì đổi profile, không sửa code.
