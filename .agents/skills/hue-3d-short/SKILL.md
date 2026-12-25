---
name: hue-3d-short
description: Quy trình hợp nhất có chọn lọc cho video 3D toon series Huế (project hue-3d, Remotion + Three.js, 9:16). Kết hợp phần kỹ thuật từ cartoon-3d-short, nhóm threejs-* lõi cho hình khối procedural, remotion-markup/captions/render, nhân vật Mèo Mệ 3D, lời đọc tiếng Việt toàn dân và âm thanh 5-bus 3D; loại bỏ các luật xung đột (English-only, bỏ phụ đề, foley giấy 2D, Kenney CC0). Dùng cho task visual, 3d, audio, qa của kênh 3D Huế.
---

# Hue 3D Short (hue-3d)

Skill điều phối riêng cho kênh `hue-3d` (Remotion + `@remotion/three`, `1080×1920 @ 30fps`, `packs: []` với engine 3D nằm trong `projects/hue-3d/src/three/`). Khi quy tắc của `cartoon-3d-short` (English-only, 2K, mix +3 dB, `bridge-stills.mjs`) hoặc `genre-comic-hue` (2D SVG, foley giấy) khác với tài liệu này, **tài liệu này thắng**. Mặc định `hue-3d` **tắt phụ đề đáy** (`show_subtitles: false`, `srtPath: ""`, không vẽ `<Captions />`), chỉ dùng chữ/thẻ lớn trên hình để tránh trùng nội dung và đè UI TikTok.

## 1. Kiến trúc dựng hình kết hợp (3D Stage + 2D Poster Sheet)

- **Lớp 3D (`src/three/Stage3D.tsx`, `world.ts`, `sets/*.ts`):**
  - Bắt buộc `<ThreeCanvas width={width} height={height}>`; mọi chuyển động lấy từ `useCurrentFrame()` (cấm `useFrame()`), mọi `<Sequence>` trong canvas truyền `layout="none"`.
  - Chuỗi hậu kỳ (`EffectComposer multisampling={4}`): `InkPass` → `LensBlur` → `BloomEffect` (emissive HDR) → `ToneMappingMode.NEUTRAL` → `GradeEffect`. Sky, mây và viền mực của nhân vật thuộc layer `NOINK`.
  - Cầu, sông, đô thị sinh procedural bằng code (`src/three/sets/` + `engine/paint.ts`). Model ngoài duy nhất là Mèo Mệ (`assets/public/models/meo_me.glb`, nạp trong `three/mascot3d.ts`; cách dựng ở `projects/hue-3d/docs/MEO_ME_3D_PIPELINE.md`). Nguồn gốc ghi ở `assets/sources.json`.
- **Lớp 2D trên hình (`src/episodes/<ep>/ui.tsx`, `chapter*.tsx`):**
  - Đặt trong `<Sheet u={width / REF_W}>` (tọa độ chuẩn 1080 px, chữ mặc định `FONT_BODY`) bọc ngoài bởi tỷ lệ nghịch `steady` để triệt tiêu zoom chuyển cảnh của engine, giúp nhãn, thẻ ca dao và nhân vật giữ đúng vị trí.
  - Mặc định **không gắn subtitle đáy**; vẫn giữ file `.srt` để Portal/tool âm thanh tham chiếu thời lượng và bật lại khi cần.
  - Vùng an toàn TikTok: tránh vùng đáy `y > 0.83` (chừa chỗ cho UI mô tả nền tảng) và cột nút phải `x > 0.86` trong khoảng `y = 0.46–0.83`. Tựa chương trên thanh đầu khung tối đa khoảng 21 ký tự.
  - Không in dòng nguồn lên hình. Nguồn nằm ở `sources.facts.json` và `dist_final/sources.json`.
- **Mở và kết:** không intro, không outro, không thẻ hay câu mời xem tập khác. `project.config.json` đặt `intro_sec: 0`, `outro_sec: 0`, `end_fade_sec: 0.6`. Tập kết ngay sau câu chốt nội dung, không đọc lại tóm tắt. Từ ep03: `vo.json` đặt `tail_sec: 0.7`, `index.ts` đặt `endFade: false`, thẻ chữ cuối ở lại tới khung cuối và shot cuối kéo tới `C5.end + 1` để camera còn chuyển động. Ep01, ep02 giữ `tail_sec: 1.2` và hình tắt dần 0,6 s.

## 2. Luật thị giác & không gian bắt buộc (từ bài học EP01)

1. **Lấy nét vào nhân vật:** `focusAt()` ưu tiên nhân vật đầu tiên đang hiện trong shot; ghi đè bằng `ShotSpec.focus` khi cần khóa vào chi tiết cầu.
2. **Bóng đổ & mặt trời cố định theo shot:** Tính hộp bóng đổ một lần cho đường camera của shot; không bám camera từng khung để tránh răng cưa/nhấp nháy.
3. **Chuyển động mượt (`camEase`):** Dùng ease sin; mỗi shot có chuyển động rõ (đẩy vào, lùi ra hoặc lia), không giữ tĩnh ≥ 4 frame để tránh lỗi `FREEZE` khi QA.
4. **Khung dọc 9:16 (góc ngang ~23° ở FOV 40):** Đặt camera chéo dọc trục cầu để các nhịp lùi vào chiều sâu; nhân vật cách tâm không quá `~0.6` nửa bề ngang.
5. **Trục thế giới Huế:** `+x` = Bắc, `+y` = Lên, `+z` = Đông (sông Hương chảy tây → đông, thượng nguồn `-z`). Kỳ Đài và Phu Văn Lâu nằm ở bờ bắc phía `-z` (góc trên bên trái khi đứng từ bờ nam nhìn sang).
6. **Nhân vật là 3D ở mọi tập, không dùng thẻ ảnh phẳng** (Mèo Mệ `three/mascot3d.ts`, người `three/folk3d.ts`), khai báo trong `cast` của từng shot (`src/episodes/<ep>/shots.ts`): `{ kind: "mascot", pos, h, yaw | turn, pose, talk: SPOKEN }`.
   - `pos` là chỗ đặt chân. Lấy cao độ từ set (`MINT.Y`, mặt cầu, mặt bàn), không gõ ước chừng để khỏi lún hay lơ lửng.
   - Miệng nhép theo từng chữ của `vo_timing.json` (`talk`). Đổi `pose` theo câu. Đi lại bằng `walkTo` (mượt theo `camEase`), **cấm** bật lên hay nhảy dọc khi đổi tư thế.
   - Shot bay trên sông không có chỗ đứng: cho Mèo Mệ cưỡi diều Huế bằng `flyWith(cam, { pose, talk, h, at, px, turn, lamp })`. `at` và `px` là chỗ và cỡ trên khung 1080 × 1920, nên nhân vật giữ nguyên chỗ dù thời lượng shot đổi.
   - Thẻ chữ không che mặt, chân không rơi vào vùng UI đáy, camera không để nhân vật nhỏ hơn khoảng 1/6 chiều cao khung khi đang nói.
7. **Ánh sáng riêng cho nhân vật:** hai tông `LOOK.<ánh sáng>.figure` (`three/engine/lights.ts`) giữ mặt nhân vật sáng và ấm khi ngược nắng, ban đêm và trong bão. Vật liệu trên người nhân vật tạo bằng `figure()` (`three/kit.ts`), không dùng `flat()` hay `lam()`.
8. **Khóa dữ kiện & thời kỳ:** Chỉ dùng số liệu trong `data/facts_lock.json` và cờ/kiến trúc đúng mốc trong `data/era_rules.json`. Không gắn nhãn tên công trình nếu kịch bản không gọi tên.

9. **Chữ đi theo lời:** nhãn, con số, dấu nhấn chỉ hiện đúng lúc đọc tới từ gọi tên nó, không sớm hơn. Mốc chỉ hình cần thì lấy bằng `say("cụm chữ được đọc")` (`sheet/plus.tsx`), mốc cả tiếng cũng cần thì đặt trong `beats.map.json` hoặc xuất `T_*` ở `counts.ts`.
10. **Nắng và góc máy (soi ảnh thử nhiều lần mới rút ra):** Mèo Mệ đội nón nên để `|sunAz|` 130–150 và `sunEl` 20–28, nắng cao hơn thì mặt chìm trong bóng nón. `golden` nhuộm cam mọi thứ: cảnh cần thấy đúng màu (sách, xe, mặt tiền) thì dùng `day`. Tư thế `pointing` duỗi tay về bên phải khung, nên Mèo Mệ đứng trái, vật được chỉ ở bên phải. Nửa bề ngang khung ≈ khoảng cách × tan(fov/2) × 0,5625: tính trước để không ai bị cắt nửa người.
11. **Đồ dùng chung từ ep05:** `sheet/plus.tsx` (`Big`, `Tag`, `Card`, `NameBoard`, `Bars`, `Bubble`, `Way`…), `three/props.ts` (cây, ghe, tàu, xe chạy, đèn lồng), `three/actors.ts` (`meoWith`, `nguoi`). `Stamp` dài quá khoảng 13 ký tự thì cỡ chữ không quá 92, nếu không sẽ xuống dòng.
12. **Bài học dựng cận cảnh & nhãn phối cảnh (từ EP07):**
    - **Không dùng model traffic tầm xa (`bikeGeo`, `carGeo`) cho shot cận cảnh:** phải dựng hero model riêng (khớp cổ–vai–khuỷu–gối nối liền, không để đầu/tay rời hay khối hộp thô). Sọc/viền trên mũ hoặc thân xe dùng `TorusGeometry` hoặc tách bán kính rõ để không z-fighting. Canh góc máy tránh cột đèn/cột biển báo cắt dọc đỉnh đầu nhân vật vào thẻ chữ.
    - **Tách lớp tránh z-fighting trên mô hình mặt cắt:** các lớp `ExtrudeGeometry`/`box` chồng nhau (đất, cát, bê tông, mặt nước) **phải** lệch `x0`/`y`/`z` tối thiểu `0.01–0.02 m` thay vì cùng nằm tại `x = 0`.
    - **Nhãn đếm theo phối cảnh 3D (như `BayNumbers`):** chiếu vị trí trực tiếp từ tọa độ 3D của từng khoang/mốc (không trộn tọa độ chiếu với độ lệch pixel cố định); cỡ nút và độ dày viền co giãn mượt theo bề rộng khoang chiếu trên màn hình, căn giữa bằng flex; pop-in ngắn với `s` bắt đầu từ `~0.7` để số mới bật ra không bị nhỏ bất thường cạnh số trước.
    - **Thứ tự chiều sâu / che khuất (occlusion):** vật ở phía trước (gần camera hơn) **phải** hiển thị trước, không được để vật phía sau đè lên (kiểm tra `depthWrite`, `renderOrder`, thứ tự vẽ transparent/2D overlay và độ lệch `x`/`y`/`z` giữa các lớp).
    - **Giữ Mèo Mệ & chữ trong khung:** rút ngắn `to` của Mèo Mệ trước khi camera lia/kéo xa (tránh `MASCOT_OFFSCREEN`), giữ `<Big>` gọn trong vùng an toàn `1004 px` ngang.

## 3. Lời đọc và âm thanh 5 lớp riêng cho 3D (không dùng foley giấy 2D)

- **Lời đọc:** giọng Hải Đăng (`hai-dang`, engine `vieneu`), dùng từ toàn dân (`gì, này, vậy, đâu`), không dùng `chi, ni, rứa, mô`. Từ địa phương chỉ giữ khi nó là nội dung đang kể (ca dao, "vài", tên gọi cũ). Trong `vo.json`, `spokenText` là chữ để máy đọc (số, năm, chữ viết tắt viết thành lời), `displayText` là chữ chuẩn để hiển thị. Sửa lời xong phải nghe lại bằng Whisper các tên riêng, số và năm.
- Không tái sử dụng bộ tiếng trượt giấy/bút dạ của series comic 2D.
- Dùng `episodes/<ep>/tools/build_cues.py` và thư viện `assets/audio/library/` (tiếng bật nhãn mềm `label_pop_soft`, gió lướt cắt cảnh `cam_glide`/`whoosh`, tiếng búa tán đinh, sông/chim/côn trùng theo ánh sáng ngày–đêm–hoàng hôn).
- **Chọn tiếng theo vật trong hình:** đèn bật dùng tiếng "phụp" êm (`light_on`), thép đặt xuống dùng `span_set`, đá và bê tông dùng `concrete_thud`. Chữ hiện ra thì không kèm tiếng. Không dùng chuông, bíp, tíc tắc khi đếm. Con dấu chỉ dành cho 2–3 câu chốt của tập.
- Tiếng vật thật từ ep05 nằm ở `scripts/foley.py` (gỗ, nước, thép gãy, chuông đồng, lửa lò, ô tô, bước chân); tập chỉ gọi hàm trong `tools/synth_sfx.py`. Trong `build_cues.py`, `C.said("cụm chữ được đọc")` trả về giây của cụm đó. Cảnh tưởng niệm (ep11, năm 1963) không đặt tiếng nhấn.
- **Nhạc nền theo kế hoạch cả series:** `projects/hue-3d/scripts/series_music.py` giữ danh sách bản nhạc (`TRACKS`) và kế hoạch từng tập theo chương (`PLAN`); `tools/build_score.py` của tập chỉ gọi `score(EP.name)` để ra `sfx/score.wav` + `sfx/score.json`. Mốc nhạc lấy từ lời đọc, nên sửa lời xong chỉ cần chạy lại. Đổi bản tối đa một lần mỗi tập, ở ranh giới chương. Hợp âm kết rơi đúng lúc dứt chữ cuối. Chỉ dùng nhạc CC0 hoặc CC BY có ghi công, khai báo trong `assets/audio/sources_audio.json`.
- Phần chung nằm trong `projects/hue-3d/scripts/`: `episode_vo.py` (đọc lời, mốc, phụ đề), `episode_sound.py` (tổng hợp tiếng, ghép nhạc, bảng cue tự hạ tiếng đè lời đọc), `make_cover.py <ep> [ep…]`, `package_episode.py <ep> [--check]`. `tools/` của tập chỉ khai báo tiếng và mốc riêng; lấy `episodes/ep02/tools/` làm mẫu.
- Trộn chuẩn 5-bus bằng `python scripts/studio.py mix --project hue-3d --ep <ep>` (sidechain ducking + 2-pass loudnorm đạt `-16 ± 1 LUFS`, `TP <= -1.5 dBTP` cho `tiktok_9x16`).

## 4. Pipeline đồng bộ tránh lệch bản render

Bất kỳ lúc nào sửa lời đọc `episodes/<ep>/vo.json` hoặc thời lượng/shot trong `src/episodes/<ep>/`, chạy lần lượt (thư mục tập phụ là `bonus_dau_thau_eiffel`, mã ngắn là `bonus`):

1. **VO + Timing + Beats:** `python projects/hue-3d/episodes/<ep>/tools/build_vo.py` (kiểm trước bằng `--check`; cần `pnpm voice` đang chạy) để đồng bộ `out/vo_timing.json`, `assets/public/subtitles/<ep>.srt`, `src/episodes/<ep>/timing.ts`, `src/episodes/<ep>/beats.ts`.
2. **Âm thanh:** `tools/synth_sfx.py` (khi đổi tiếng) → `tools/build_score.py` → `tools/build_cues.py` → `python scripts/studio.py mix --project hue-3d --ep <ep>` → `python scripts/studio.py qa-audio --project hue-3d --ep <ep>`. Bỏ bước này thì MP4 phát tiếng cũ, lệch thời lượng.
3. **Soi khung trước render:** `node video/scripts/golden-frames.mjs` + `python projects/hue-3d/scripts/contact_sheet.py` kiểm tra vị trí camera, chữ, nhân vật; `python projects/hue-3d/scripts/qa_ui_chapters.py --ep <ep>` kiểm tràn chữ/safe-zone và `node --experimental-strip-types projects/hue-3d/scripts/qa_shots_proj.mjs --ep <ep>` kiểm `MASCOT_OFFSCREEN`. Khi sửa cảnh 3D hoặc nhãn động, render still ngay đúng giây có hiệu ứng/cận cảnh để soi z-fighting và phối cảnh.
4. **Bìa:** `python projects/hue-3d/scripts/make_cover.py <ep>` (bìa cũng là khung hình đầu của video, nên làm trước khi render).
5. **Render & QA khép kín:**
   - `python scripts/studio.py render --project hue-3d --ep <ep>` (tự ghép tiếng từ `out/<ep>_master.wav` bằng `core/audio/remux_master.py`, đỉnh không vượt trần sau khi nén AAC)
   - `python projects/hue-3d/scripts/motion_qa.py <mp4>` (FREEZE = FAIL; JERK chỉ tham khảo khi có nhịp bật thẻ chữ)
   - `python scripts/studio.py qa-video --project hue-3d --ep <ep>`
   - Xem 5 giây cuối: không còn lời, chữ hay hình mời xem tập khác; tiếng tắt êm; hình không đứng.
6. **Đóng gói:** `python projects/hue-3d/scripts/package_episode.py <ep>` rồi `--check`.

Sửa mã dùng chung (`src/three/`, `src/sheet/`, `core/engine/`) thì mọi tập phải render lại; `package_episode.py` tự báo tập nào có bản render cũ hơn mã.

Chi tiết tham số look (luma, ink px, DOF, grade) xem [cartoon3d_hue.md](../genre-comic-hue/references/cartoon3d_hue.md) và `cartoon-3d-short`.
