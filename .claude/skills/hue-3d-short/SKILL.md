---
name: hue-3d-short
description: Quy trình hợp nhất có chọn lọc cho video 3D toon series Huế (project hue-3d, Remotion + Three.js, 9:16). Kết hợp phần kỹ thuật từ cartoon-3d-short, nhóm threejs-* lõi cho hình khối procedural, remotion-markup/captions/render, giọng Huế Level 2, và âm thanh 5-bus 3D; loại bỏ các luật xung đột (English-only, bỏ phụ đề, foley giấy 2D, Kenney CC0). Dùng cho task visual, 3d, audio, qa của kênh 3D Huế.
---

# Hue 3D Short (hue-3d)

Skill điều phối riêng cho kênh `hue-3d` (Remotion + `@remotion/three`, `1080×1920 @ 30fps`, `packs: []` với engine 3D nằm trong `projects/hue-3d/src/three/`). Khi quy tắc của `cartoon-3d-short` (English-only, 2K, mix +3 dB, `bridge-stills.mjs`) hoặc `genre-comic-hue` (2D SVG, foley giấy) khác với tài liệu này, **tài liệu này thắng**. Mặc định `hue-3d` **tắt phụ đề đáy** (`show_subtitles: false`, `srtPath: ""`, không vẽ `<Captions />`), chỉ dùng chữ/thẻ lớn trên hình để tránh trùng nội dung và đè UI TikTok.

## 1. Kiến trúc dựng hình kết hợp (3D Stage + 2D Poster Sheet)

- **Lớp 3D (`src/three/Stage3D.tsx`, `world.ts`, `sets/*.ts`):**
  - Bắt buộc `<ThreeCanvas width={width} height={height}>`; mọi chuyển động lấy từ `useCurrentFrame()` (cấm `useFrame()`), mọi `<Sequence>` trong canvas truyền `layout="none"`.
  - Chuỗi hậu kỳ (`EffectComposer multisampling={4}`): `InkPass` → `LensBlur` → `BloomEffect` (emissive HDR) → `ToneMappingMode.NEUTRAL` → `GradeEffect`. Sky, mây và billboard nhân vật thuộc layer `NOINK`.
  - **Không** dùng `threejs-loaders`, `threejs-asset-pipeline` hay `threejs-interaction` vì hình khối cầu/sông/đô thị được sinh procedural bằng code (`src/three/sets/` + `engine/paint.ts`). Nguồn gốc ghi ở `assets/sources.json`.
- **Lớp 2D trên hình (`src/episodes/<ep>/ui.tsx`, `chapter*.tsx`):**
  - Đặt trong `<Sheet u={width / REF_W}>` (tọa độ chuẩn 1080 px) bọc ngoài bởi tỷ lệ nghịch `steady` để triệt tiêu zoom chuyển cảnh của engine, giúp nhãn, thẻ ca dao và nhân vật giữ đúng vị trí.
  - Mặc định **không gắn subtitle đáy** (`srtPath: ""`, `show_subtitles: false`, không render `<Captions />`); vẫn giữ file `.srt` để Portal/tool âm thanh tham chiếu thời lượng và bật lại khi cần.
  - Vùng an toàn TikTok: tránh vùng đáy `y > 0.83` (chừa chỗ cho UI mô tả nền tảng) và cột nút phải `x > 0.86` trong khoảng `y = 0.46–0.83`.
- **Intro / Outro:** Giữ `ChannelIntro3D` (`1.5 s`) và `ChannelOutro3D` (`3.0 s`) trong `src/shared/IntroOutro3D.tsx`; tập mới không tự vẽ đè.

## 2. Luật thị giác & không gian bắt buộc (từ bài học EP01)

1. **Lấy nét vào nhân vật:** `focusAt()` ưu tiên linh vật đang hiện trong shot; ghi đè bằng `ShotSpec.focus` khi cần khóa vào chi tiết cầu.
2. **Bóng đổ & mặt trời cố định theo shot:** Tính hộp bóng đổ một lần cho đường camera của shot; không bám camera từng khung để tránh răng cưa/nhấp nháy.
3. **Chuyển động mượt (`camEase`):** Dùng ease sin; mỗi shot có chuyển động rõ (đẩy vào, lùi ra hoặc lia), không giữ tĩnh ≥ 4 frame để tránh lỗi `FREEZE` khi QA.
4. **Khung dọc 9:16 (góc ngang ~23° ở FOV 40):** Đặt camera chéo dọc trục cầu để các nhịp lùi vào chiều sâu; nhân vật cách tâm không quá `~0.6` nửa bề ngang.
5. **Trục thế giới Huế:** `+x` = Bắc, `+y` = Lên, `+z` = Đông (sông Hương chảy tây → đông, thượng nguồn `-z`). Kỳ Đài và Phu Văn Lâu nằm ở bờ bắc phía `-z` (góc trên bên trái khi đứng từ bờ nam nhìn sang).
6. **Linh vật di chuyển mượt, không nhảy lên (`src/three/puppet.ts`, `cast.ts`, `MascotFrame`):** Miệng nhép theo từng chữ trong `vo_timing.json` (`talk`), đầu nghiêng nhẹ quanh cổ, tay/thân đổi tư thế theo câu. Khi chuyển nhịp hoặc trong cảnh 3D (`walkTo`), cho nhân vật lướt/bước ngang mượt (`camEase` + lắc vai nhẹ), **cấm** dùng `translateY` bật lên hay `hopAt` nhảy dọc khi đổi tư thế.
7. **Khóa dữ kiện & thời kỳ:** Chỉ dùng số liệu trong `data/facts_lock.json` và cờ/kiến trúc đúng mốc trong `data/era_rules.json`. Không gắn nhãn tên công trình nếu kịch bản không gọi tên.

## 3. Âm thanh 5 lớp riêng cho 3D (không dùng foley giấy 2D)

- Không tái sử dụng bộ tiếng trượt giấy/bút dạ của series comic 2D.
- Dùng `episodes/<ep>/tools/build_cues.py` và thư viện `assets/audio/library/` (tiếng bật nhãn mềm `label_pop_soft`, gió lướt cắt cảnh `cam_glide`/`whoosh`, tiếng búa tán đinh, sông/chim/côn trùng theo ánh sáng ngày–đêm–hoàng hôn).
- **Chọn tiếng theo vật trong hình:** đèn bật dùng tiếng "phụp" êm (`light_on`), thép đặt xuống dùng `span_set`, đá và bê tông dùng `concrete_thud`. Chữ hiện ra thì không kèm tiếng. Không dùng chuông, bíp, tíc tắc khi đếm. Con dấu chỉ dành cho 2–3 câu chốt của tập.
- **Nhạc nền một mạch:** dùng một bản nhạc hoặc các bản cùng tác giả, cùng giọng; ghép bằng `tools/build_score.py` (ghim vạch nhịp vào mốc chương), không nối nhiều bản không liên quan. Nguồn CC0 phải có trong `assets/audio/sources_audio.json`.
- **Từ tập 02, dùng phần chung trong `projects/hue-3d/scripts/`:** `episode_vo.py` (đọc lời, mốc, phụ đề), `episode_sound.py` (tổng hợp tiếng, ghép nhạc, bảng cue tự hạ tiếng đè lời đọc), `make_cover.py <ep>`, `package_episode.py <ep> [--check]`. `tools/` của tập chỉ khai báo tiếng, nhạc và mốc riêng; lấy `episodes/ep02/tools/` làm mẫu. Tập 01 giữ bản riêng vì đã khóa.
- Trộn chuẩn 5-bus bằng `python scripts/studio.py mix --project hue-3d --ep <ep>` (sidechain ducking + 2-pass loudnorm đạt `-16 ± 1 LUFS`, `TP <= -1.5 dBTP` cho `tiktok_9x16`).

## 4. Pipeline đồng bộ tránh lệch bản render

Bất kỳ lúc nào sửa lời đọc `episodes/<ep>/vo.json` hoặc thời lượng/shot trong `src/episodes/<ep>/`:

1. **VO + Timing + Beats:** chạy `python projects/hue-3d/episodes/<ep>/tools/build_vo.py` để đồng bộ `out/vo_timing.json`, `out/<ep>.srt`, `src/episodes/<ep>/timing.ts`, `src/episodes/<ep>/beats.ts`.
2. **Audio Mix:** chạy `build_cues.py` rồi `python scripts/studio.py mix --project hue-3d --ep <ep>` để cập nhật `assets/public/audio/<ep>-master.mp3` khớp đúng `durationSec` mới (tránh lỗi MP4 phát nhạc cũ ngắn hơn video mới).
3. **Soi khung trước render:** chạy `node video/scripts/golden-frames.mjs` + `python projects/hue-3d/scripts/contact_sheet.py` kiểm tra vị trí camera, chữ, linh vật.
4. **Render & QA khép kín:**
   - `python scripts/studio.py render --project hue-3d --ep <ep>`
   - `python projects/hue-3d/scripts/motion_qa.py <mp4>` (FREEZE = FAIL; JERK chỉ tham khảo khi có nhịp bật thẻ chữ)
   - `python scripts/studio.py qa-video --project hue-3d --ep <ep>`
   - `python scripts/studio.py qa-audio --project hue-3d --ep <ep>`

Chi tiết tham số look (luma, ink px, DOF, grade) xem [cartoon3d_hue.md](../genre-comic-hue/references/cartoon3d_hue.md) và `cartoon-3d-short`.

