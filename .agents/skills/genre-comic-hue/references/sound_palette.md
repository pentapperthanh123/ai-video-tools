# Bảng màu Âm thanh Xứ Huế (`Hue Sound Palette`)

## 1. Lớp không gian địa phương (Bus 4 — Ambience)

| Token | Mô tả cảm giác | Dùng cho bối cảnh |
| --- | --- | --- |
| `song_huong_soft_loop` | Sóng nước sông Hương vỗ nhẹ mạn thuyền, gió thoảng dịu | Mở đầu, cảnh cầu Trường Tiền, cảnh 2026 |
| `archive_room_air` | Không gian phòng lưu trữ giấy tờ cũ yên ắng, ấm | Mở đầu, đọc hồ sơ 1897, 1937, 2023 |
| `hue_rain_light_loop` | Mưa phùn xứ Huế rơi đều trên mái ngói, xa xăm | Các hồi trầm lắng hoặc mùa mưa |
| `temple_bell_1815_tail` | Chuông đồng chùa cổ ngân sâu (108 tiếng — Tập 03/04) | Di sản, lăng tẩm, đền chùa Huế |

## 2. Lớp nhạc nền kể chuyện (Bus 5 — BGM)

| Token | Tâm trạng & Nhạc cụ | Mục tiêu sử dụng |
| --- | --- | --- |
| `bgm_investigative_hue` | Nhịp gảy đàn tranh ngũ cung nhẹ + pizzicato điều tra bí ẩn | Hook Mở đầu, Hồi 1, Hồi 3 (lật hồ sơ) |
| `bgm_warm_heritage` | Nhã nhạc / đàn bầu - đàn tranh ấm áp, trang trọng vừa phải | Hồi 2, Hồi 4 (quét nhũ bạc), Hồi 5 & Kết |
| `bgm_tension_storm` | Trống hội trầm xa + chuỗi căng nhẹ cho biến cố lịch sử | Bão 1904, đánh sập 1946, các hồi cao trào |

## 3. Lớp điểm nhấn anh hùng (Bus 2 — Hero Impact SFX)

- **Cú đập dấu mộc lịch sử (`TRẬT LẤT!`, `LOẠI`, `TRÚNG THẦU`):**
  - Chồng 4 lớp: `whoosh_in` → `rubber_stamp_slam` + `stamp_sub_thump` (60–90 Hz) + `paper_rattle_short`.
  - Bật `"bgm_drop_before_ms": 200` để hẫng nhẹ BGM tạo điểm rơi đắt giá.
- **Biến cố lịch sử & Kỹ thuật (Tập 01–04):**
  - Bão năm Thìn 1904: `storm_1904_rumble` + gió rít nhẹ.
  - Đại trùng tu 1937–1939 & đinh rivê 1995: `rivet_hammer_hit` (round-robin 3 biến thể) + `cross_section_whoosh`.
  - Đánh sập bờ bắc 1946: `distant_boom_1946` + `sub_thump_soft`.
  - Còi tàu Bạch Hổ / Cửa van Thảo Long (Tập 02–04): `bach_ho_train_horn_distant`, `thao_long_sluice_gate`.

## 4. Lớp Micro-SFX & UI Motion (Bus 3)

- `timeline_tick_01`..`06`: 6 nốt gõ gỗ/đồng nhẹ tăng dần pitch theo tiến trình năm.
- `timeline_active_chime`: Chuông sáng báo ô mốc năm active (`2026`, `1937`, ...).
- `paper_card_slide`: Giấy bìa hồ sơ trượt gọn vào khung.
- `highlighter_marker_swipe`: Tiếng bút dạ quét trên mặt giấy.
- `mascot_pop` + `glass_glint`: Tiếng bật nảy dễ thương của linh vật + ánh kính lúp lóe.
- `archival_folder_flip`: Lật tập hồ sơ chuyển hồi.
- `blueprint_unroll` / `quill_scroll_open`: Cuộn bản vẽ `10 m` hoặc chỉ dụ mở ra.
- `paintbrush_silver_swish`: Chổi sơn quét màu nhũ bạc.


## 5. Bản đồ tâm trạng theo tập (micro)

| Tập | BGM | Ambience | Ghi chú |
|---|---|---|---|
| ep01–ep03, ep05–ep08 | `bgm_investigative_hue` (khoảng −10,5 dB) | `song_huong_soft_loop` (khoảng −17 dB), thêm `archive_room_air` (khoảng −22 dB) ở cảnh hồ sơ | Tò mò, điều tra |
| ep04 | `bgm_investigative_hue` → `bgm_tension_storm` ở cảnh sập | `hue_rain_light_loop` | `storm_1904_rumble` vào mốc 1904, `distant_boom_1946` vào mốc 1946 |
| ep09–ep12 | `bgm_warm_heritage` | `temple_bell_1815_tail` ở mốc có chuông | Tĩnh, chuông chùa. ep12 kết bằng 108 tiếng chuông, không chồng quá 2 tiếng lớn |

## 6. Họ âm thanh round-robin

- `timeline_tick_01..06`: tick gỗ, cao độ tăng dần (820 → 1380 Hz), dùng cho dải năm hoặc đếm nhanh.
- `count_pop_01..06`: tiếng pop đếm số theo ngũ cung C5 D5 E5 G5 A5 C6 (tăng dần), dùng khi số 1→6 bật lên. Script tổng hợp gốc đã gỡ cùng project, đọc lại bằng `git show 79ef9ba:projects/hue-history/scripts/synth_ui_sfx.py`.
- `dossier_tap_01..03`, `rivet_hammer_hit_01..03`, `paintbrush_silver_swish_01..02`.
- Âm intro/outro dùng chung: `whoosh_in` + `rubber_stamp_slam` + `stamp_sub_thump` (mộc TẬP 0X), `mascot_pop`, `paper_card_slide`, `outro_pop`, `glass_glint`.
