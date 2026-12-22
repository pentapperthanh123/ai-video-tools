# Final Release QA Report — Toàn bộ 13 tập Series “Chuyện trên đôi bờ Hương Giang” (`ep01` → `ep12` + `bonus`)

- **Ngày xuất bản:** `2026-12-18`
- **Giọng đọc (Voiceover):** `edge-tts` (`vi-VN-NamMinhNeural`, tốc độ `1.22×`) — lời đọc chuẩn **từ toàn dân** (đã thay toàn bộ `chi, mô, răng, rứa, ni, nghen, nè, hỉ, thiệt, coi, vô, lận`), đồng bộ toàn bộ 13 tập.
- **Profile cấu hình:** `tiktok_micro` (`ep01`–`ep12`) & `long_vertical` (`bonus`) từ [qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json) (`1080×1920`, `9:16`, `H.264`, `AAC` stereo `48 kHz`, `30 fps` CFR, `-16 ± 1 LUFS`, `True Peak <= -1.5 dBTP`).
- **Trạng thái tổng thể:** **`READY`** (`13/13` tập vượt qua toàn bộ cổng kiểm tra kỹ thuật & thị giác; `validate_workspace.py` pass; `12/12` micro-episode với `26` khung ảnh tĩnh/bìa pass `layout_logic_qa.py --run-dom`).

---

## 1. Bảng tổng hợp 13 Video Final (`dist_final/`)

| Tập | Profile | Video phát hành | Ảnh bìa | Thời lượng | Dung lượng | MP4 Audio (`ebur128`) | Audio Mix 5-bus | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| `ep01` | `tiktok_9x16` | [01_cau-truong-tien-6-vai-12-nhip.mp4](file:///F:/huecuatui/dist_final/01_cau-truong-tien-6-vai-12-nhip.mp4) | [cover](file:///F:/huecuatui/dist_final/ep01/cover.png) | `55.211 s` | `135.89 MB` | `-16.3 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `67` cues · VO/Bed `18.46 dB` | **`READY`** |
| `ep02` | `tiktok_9x16` | [02_truong-tien-hay-trang-tien.mp4](file:///F:/huecuatui/dist_final/02_truong-tien-hay-trang-tien.mp4) | [cover](file:///F:/huecuatui/dist_final/ep02/cover.png) | `55.104 s` | `122.56 MB` | `-16.3 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `48` cues · VO/Bed `18.71 dB` | **`READY`** |
| `ep03` | `tiktok_9x16` | [03_loi-di-bo-ngoai-vom-thep.mp4](file:///F:/huecuatui/dist_final/03_loi-di-bo-ngoai-vom-thep.mp4) | [cover](file:///F:/huecuatui/dist_final/ep03/cover.png) | `51.968 s` | `133.03 MB` | `-16.3 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `41` cues · VO/Bed `18.88 dB` | **`READY`** |
| `ep04` | `tiktok_9x16` | [04_3-lan-sap-cung-nua-bo-bac.mp4](file:///F:/huecuatui/dist_final/04_3-lan-sap-cung-nua-bo-bac.mp4) | [cover](file:///F:/huecuatui/dist_final/ep04/cover.png) | `55.979 s` | `135.52 MB` | `-16.2 LUFS` / `-1.6 dBTP` | `-16.0 LUFS` · `49` cues · VO/Bed `19.51 dB` | **`READY`** |
| `ep05` | `tiktok_9x16` | [05_cau-phu-xuan-cau-moi.mp4](file:///F:/huecuatui/dist_final/05_cau-phu-xuan-cau-moi.mp4) | [cover](file:///F:/huecuatui/dist_final/ep05/cover.png) | `48.277 s` | `117.54 MB` | `-16.3 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `42` cues · VO/Bed `23.61 dB` | **`READY`** |
| `ep06` | `tiktok_9x16` | [06_trao-ten-bach-ho-da-vien.mp4](file:///F:/huecuatui/dist_final/06_trao-ten-bach-ho-da-vien.mp4) | [cover](file:///F:/huecuatui/dist_final/ep06/cover.png) | `54.272 s` | `130.16 MB` | `-16.2 LUFS` / `-1.8 dBTP` | `-16.0 LUFS` · `47` cues · VO/Bed `23.55 dB` | **`READY`** |
| `ep07` | `tiktok_9x16` | [07_cau-dap-thao-long-15-khoang.mp4](file:///F:/huecuatui/dist_final/07_cau-dap-thao-long-15-khoang.mp4) | [cover](file:///F:/huecuatui/dist_final/ep07/cover.png) | `51.477 s` | `123.11 MB` | `-16.3 LUFS` / `-1.8 dBTP` | `-16.0 LUFS` · `42` cues · VO/Bed `23.82 dB` | **`READY`** |
| `ep08` | `tiktok_9x16` | [08_nguyen-hoang-thuan-an-2025-2026.mp4](file:///F:/huecuatui/dist_final/08_nguyen-hoang-thuan-an-2025-2026.mp4) | [cover](file:///F:/huecuatui/dist_final/ep08/cover.png) | `49.387 s` | `134.44 MB` | `-16.3 LUFS` / `-1.8 dBTP` | `-16.0 LUFS` · `36` cues · VO/Bed `22.0 dB` | **`READY`** |
| `ep09` | `tiktok_9x16` | [09_chua-thien-mu-truoc-1601-linh-mu.mp4](file:///F:/huecuatui/dist_final/09_chua-thien-mu-truoc-1601-linh-mu.mp4) | [cover](file:///F:/huecuatui/dist_final/ep09/cover.png) | `49.344 s` | `114.63 MB` | `-16.2 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `31` cues · VO/Bed `23.51 dB` | **`READY`** |
| `ep10` | `tiktok_9x16` | [10_thap-phuoc-duyen-dinh-huong-nguyen-1904.mp4](file:///F:/huecuatui/dist_final/10_thap-phuoc-duyen-dinh-huong-nguyen-1904.mp4) | [cover](file:///F:/huecuatui/dist_final/ep10/cover.png) | `51.733 s` | `119.75 MB` | `-16.2 LUFS` / `-1.9 dBTP` | `-16.0 LUFS` · `39` cues · VO/Bed `23.93 dB` | **`READY`** |
| `ep11` | `tiktok_9x16` | [11_chuong-3285-can-bia-1715-xe-dba599.mp4](file:///F:/huecuatui/dist_final/11_chuong-3285-can-bia-1715-xe-dba599.mp4) | [cover](file:///F:/huecuatui/dist_final/ep11/cover.png) | `55.509 s` | `136.04 MB` | `-16.3 LUFS` / `-1.6 dBTP` | `-16.0 LUFS` · `42` cues · VO/Bed `23.36 dB` | **`READY`** |
| `ep12` | `tiktok_9x16` | [12_loi-nguyen-thien-mu-108-tieng-chuong.mp4](file:///F:/huecuatui/dist_final/12_loi-nguyen-thien-mu-108-tieng-chuong.mp4) | [cover](file:///F:/huecuatui/dist_final/ep12/cover.png) | `47.573 s` | `111.69 MB` | `-16.2 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `41` cues · VO/Bed `23.07 dB` | **`READY`** |
| `bonus` | `long_vertical` | [13_bonus-ho-so-dau-thau-cau-truong-tien-eiffel.mp4](file:///F:/huecuatui/dist_final/13_bonus-ho-so-dau-thau-cau-truong-tien-eiffel.mp4) | [cover](file:///F:/huecuatui/dist_final/bonus/cover.png) | `220.544 s` | `295.81 MB` | `-16.2 LUFS` / `-1.7 dBTP` | `-16.0 LUFS` · `73` cues · VO/Bed `23.46 dB` | **`READY`** |

---

## 2. Lịch sử sửa lỗi tận gốc theo từng tập

- **`ep01`:** Sửa Intro/Keyframe frame trống, chuẩn hóa RiverBridgeScene 100% width + MascotAnchor bottom_bust + CitationBadge TS. Trần Đức Anh Sơn, re-voice NamMinh.
- **`ep02`:** Áp dụng RiverBridgeScene + BridgeSignboard đối chiếu 2 tấm biển bê tông/khung sắt, chỉnh cue sheet ducking, re-voice NamMinh.
- **`ep03`:** Đồng bộ mặt cắt ngang 1900 vs 1939 + 10 bao lơn nửa lục giác, giữ cân bằng safe zone, re-voice NamMinh.
- **`ep04`:** Nâng cấp từ Backdrop cũ lên RiverBridgeScene + IntactSpanFadeOut nhịp 4 (1968), sửa dead space & DOM QA, re-voice NamMinh.
- **`ep05`:** Hoàn thiện micro-episode Cầu Phú Xuân (1970–1972) vs cầu phao 1968, sửa DOM/empty_ratio, đồng bộ 5-bus NamMinh.
- **`ep06`:** Hoàn thiện bản đồ cú tráo tên Bạch Hổ – Dã Viên – Kim Long, cân chỉnh thẻ/pill không va chạm, 5-bus NamMinh.
- **`ep07`:** Hoàn thiện mặt cắt 2 tầng cầu – đập Thảo Long (571 m, 15 khoang × 31,5 m), 0 va chạm UI, 5-bus NamMinh.
- **`ep08`:** Sửa titleSize trong S02NguyenHoang (64) & S04SauMuoiTuLong (62) hết cắt chữ 4 dòng tiêu đề, re-render & re-probe sạch.
- **`ep09`:** Sửa S05TapSau titleSize=64 hết cắt chữ 'MẤT', bỏ 3 pill đè mặt nhân vật ở S03DungLai1601, bổ sung chi tiết Cover hạ empty_ratio 36.82% -> 14.48%.
- **`ep10`:** Sửa lệch ID scene s03/s04/s05 giữa EP10_STILLS và timing.ts (khắc phục hoàn toàn lỗi blank frames 24–56s), hạ titleSize S02/S03.
- **`ep11`:** Sửa lệch ID scene s05/s06 giữa EP11_STILLS và timing.ts, sửa S03Chuong1710 titleSize=60 & pill che '1,40 m', chỉnh S04Bia1715 hết dead space & overlap.
- **`ep12`:** Hoàn thiện TSX ep12 (S01–S05 + CitationBadge NNC. Hồ Vĩnh + 108 tiếng chuông 1815), 5-bus NamMinh, 0 lỗi QA.
- **`bonus`:** Re-voice NamMinh (255.17 s), đồng bộ 78 beats & 73 SFX cues, sửa thẻ THI CÔNG ở S04LoiNguocDong (w=300, y=644) hết tràn đáy #stage.

---

## 3. Nguồn tài sản & Hạng mục `MANUAL_REVIEW`

- **Nguồn hình ảnh:** Tái dựng vector/SVG comic 2D gốc (`Hue Cua Tui Original 2D`) + `9` tư liệu mở có giấy phép (`Wikimedia Commons`: `Public domain`, `CC BY 2.0`, `CC BY-SA 2.0`, `CC BY 4.0`) khai báo đầy đủ trong [sources.json](file:///F:/huecuatui/video/public/assets/sources.json). Chân dung nhân vật đang sống dùng avatar vai trò 2D trung tính trong `shared/avatars/`.
- **Nguồn âm thanh:** Khai báo đủ `52` bản ghi trong [sources_audio.json](file:///F:/huecuatui/assets/audio/sources_audio.json) (`Project Original DSP (CC0-equivalent)`).
- **Ảnh đối chiếu & hồ sơ kiểm tra:**
  - Contact sheet tổng hợp: [contact_sheet_ALL_13.png](file:///F:/huecuatui/dist_final/contact_sheet_ALL_13.png) · [contact_sheet_ALL_4.png](file:///F:/huecuatui/dist_final/contact_sheet_ALL_4.png) · [release_manifest.json](file:///F:/huecuatui/dist_final/release_manifest.json)
  - Chi tiết `qa_metrics.json` từng MP4: [ep01](file:///F:/huecuatui/audit/video_qa/ep01_final_candidate/qa_metrics.json), [ep02](file:///F:/huecuatui/audit/video_qa/ep02_final_candidate/qa_metrics.json), [ep03](file:///F:/huecuatui/audit/video_qa/ep03_final_candidate/qa_metrics.json), [ep04](file:///F:/huecuatui/audit/video_qa/ep04_final_candidate/qa_metrics.json), [ep05](file:///F:/huecuatui/audit/video_qa/ep05_final_candidate/qa_metrics.json), [ep06](file:///F:/huecuatui/audit/video_qa/ep06_final_candidate/qa_metrics.json), [ep07](file:///F:/huecuatui/audit/video_qa/ep07_final_candidate/qa_metrics.json), [ep08](file:///F:/huecuatui/audit/video_qa/ep08_final_candidate/qa_metrics.json), [ep09](file:///F:/huecuatui/audit/video_qa/ep09_final_candidate/qa_metrics.json), [ep10](file:///F:/huecuatui/audit/video_qa/ep10_final_candidate/qa_metrics.json), [ep11](file:///F:/huecuatui/audit/video_qa/ep11_final_candidate/qa_metrics.json), [ep12](file:///F:/huecuatui/audit/video_qa/ep12_final_candidate/qa_metrics.json), [bonus](file:///F:/huecuatui/audit/video_qa/bonus_final_candidate/qa_metrics.json)
- **Mục cần duyệt thủ công (`MANUAL_REVIEW`) trước khi bấm đăng:**
  1. **Nghe kiểm tra thực tế (tai người):** Môi trường CLI tự động không nghe cảm tính được âm sắc — cần nghe lại trên loa điện thoại độ tự nhiên giọng `vi-VN-NamMinhNeural`, cách phát âm tên Pháp (`Schneider`, `Letellier`, `Baudin-Châteauneuf`, `Martin André`), thuật ngữ (`Austin A95`, `DBA 599`, `vài/vày`), và cân bằng BGM/SFX.
  2. **Kiểm tra hiển thị trên ứng dụng di động thật (TikTok/Reels/Shorts):** Đối chiếu thực tế với `safe_zone_overlay.png` của từng tập ở vùng nút tương tác phải và hộp mô tả đáy.
  3. **Xác minh & gắn link nguồn cho các mục `[CẦN XÁC MINH]`** trong từng file `caption_and_pinned_comment.md` trước khi ghim bình luận công khai.
