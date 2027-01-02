---
name: hue-3d-short
description: Quy trình hợp nhất có chọn lọc cho video 3D toon series Huế (project hue-3d, Remotion + Three.js, 9:16). Kết hợp phần kỹ thuật từ cartoon-3d-short, skill threejs cho hình khối procedural, remotion-best-practices, nhân vật Mèo Mệ 3D, lời đọc tiếng Việt toàn dân và âm thanh 5-bus 3D; loại bỏ các luật xung đột (English-only, bỏ phụ đề, foley giấy 2D, Kenney CC0). Phân cảnh phải diễn đúng việc trong lời đọc, không quay vòng quanh công trình. Công trình, hiện vật, đồ nghề dựng bằng Blender theo ảnh thật. Dùng cho task visual, 3d, audio, qa của kênh 3D Huế, kể cả khi vẽ lại hoặc render lại một tập.
---

# Hue 3D Short (hue-3d)

Skill điều phối riêng cho kênh `hue-3d` (Remotion + `@remotion/three`, hệ tọa độ `1080×1920 @ 30fps`, **candidate render mặc định `720p` / `720×1280` với `scale = 2/3`**, `packs: []` với engine 3D nằm trong `projects/hue-3d/src/three/`). Skill này **mở rộng** framework chung `3d-scene.framework.md` và chỉ giữ phần riêng của kênh. Khi quy tắc của `cartoon-3d-short` (English-only, 2K, mix +3 dB, `bridge-stills.mjs`) hoặc `genre-comic-hue` (2D SVG, foley giấy) khác với tài liệu này, **tài liệu này thắng**. Mặc định `hue-3d` **tắt phụ đề đáy** (`show_subtitles: false`, `srtPath: ""`, không vẽ `<Captions />`), chỉ dùng chữ/thẻ lớn trên hình để tránh trùng nội dung và đè UI TikTok.

## 0. Phân cảnh theo lời (làm trước khi viết `shots.ts`)

**Bắt buộc đọc [phan-canh-theo-loi.md](references/phan-canh-theo-loi.md)** khi dựng mới, vẽ lại hoặc render lại hình của một tập. Tóm tắt:

- Mỗi cụm lời có **một việc nhìn thấy được**, có người khi lời có người; động từ trong lời là động từ trên hình. Đổi góc quay quanh cùng một công trình không tính là cảnh mới.
- Phân tích từng cụm lời rồi chọn kiểu diễn phù hợp (15 kiểu, ví dụ đo đếm, biến đổi, va chạm, bên trong, đông và vắng).
- Hình cắt theo cụm từ (`say()`), cảnh thường dài 2–3,5 giây, hai cảnh liền nhau phải khác hẳn nhau.
- Thử: tắt tiếng, che chữ mà vẫn đoán được câu đang kể gì. Không đạt thì vẽ lại, chưa render.

**Quy trình bắt buộc** khi người dùng bảo dựng, vẽ lại, nâng cấp hay render lại một tập, dù họ không nhắc tới phân cảnh:

1. **Phân tích:** `python projects/hue-3d/scripts/phan_canh.py <ep> --init`, chọn kiểu và điền việc cho từng cụm. Tập đã có `phan_canh.json` thì rà lại bảng cũ.
2. **Chặn:** chạy `--check` tới khi ĐẠT.
3. **Vẽ vật thể bằng Blender** theo [ve-blender.md](references/ve-blender.md): ảnh thật → đặc tả → script → `soi_mo_hinh.py` cạnh ảnh thật. Mô hình chưa giống thì chưa dựng cảnh.
4. **Dựng cảnh:** viết người và việc ở `<địa danh>Story.ts`, `shots.ts` theo đúng `id` trong bảng, rồi `chapters.tsx`.
5. **Soi:** `kiem_tap.py <ep> --soi`, xem từng tờ ảnh theo [loi-thuong-gap.md](references/loi-thuong-gap.md); vật sai dáng thì về bước 3, cảnh sai thì về bước 4, việc không rõ thì về bước 1.
6. **Tiếng, bìa, render, QA:** theo mục 4. Chưa soi đạt mọi cảnh thì chưa render, chưa giao.
7. **Báo:** số cảnh, các ngoại lệ, chỗ hình chưa bám được lời. Ngoài hai điểm duyệt dưới đây, chỉ dừng hỏi giữa chừng khi thiếu dữ kiện hoặc phải đổi lời đọc.

**Hai điểm duyệt mặc định** (người dùng chốt ngày 02/01/2027). Tới mỗi điểm thì dừng hẳn, gửi phần cần xem và chờ người dùng trả lời; không tự coi im lặng là đồng ý.

| Điểm | Dừng lúc nào | Gửi gì |
| :--- | :--- | :--- |
| **A. Lời đọc** | Đã đối chiếu nguồn và `build_vo.py --check` đạt, **trước khi thu giọng** | Toàn bộ lời đọc theo chương, thời lượng ước tính, nguồn của từng dữ kiện chính, mục còn `[CẦN XÁC MINH]` |
| **B. Bản nháp** | Đã tự soi, sửa hết lỗi thấy được và `--dat` mọi cảnh, **trước `kiem_tap.py <ep> --ra`** | **Video xem thử `out/<ep>_preview.mp4`** (link đặt đầu tiên, nói rõ 6 hình/giây nên hơi giật, bản cuối 30), link các tờ `to_*.jpg`, số cảnh, chỗ còn phân vân. Chỗ phân vân nào là lỗi nhìn thấy được thì sửa trước khi gửi, không đẩy sang người dùng |

**Tên và chỗ đặt cố định** (trong `projects/hue-3d/episodes/<ep>/`), không đặt tên khác, không thêm hậu tố như `_720p`, `_v2`. `kiem_tap.py` báo lỗi khi có video sai tên.

| File | Chỗ đặt | Lệnh tạo |
| :--- | :--- | :--- |
| Video xem thử | `out/<ep>_preview.mp4` | `kiem_tap.py <ep> --soi` |
| Ảnh soi | `out/soi/to_*.jpg`, `out/soi/sua_*.jpg` | `kiem_tap.py <ep> --soi` |
| Bản render | `out/<ep>_final_candidate.mp4` | `kiem_tap.py <ep> --ra` |
| Thành phẩm | `dist_final/<ep>_final.mp4`, `cover.png`, `caption.md` | `kiem_tap.py <ep> --ra` |

Áp dụng điểm duyệt:

- Tập mới hoặc dựng lại cả tập: dừng ở cả A và B.
- Sửa một tập đã giao: dừng ở A nếu đổi lời đọc; chỉ dừng ở B nếu thêm cảnh mới hoặc dựng lại từ 5 cảnh trở lên. Sửa nhỏ thì làm thẳng tới bản cuối.
- Người dùng góp ý ở điểm nào thì sửa xong gửi lại đúng điểm đó.
- Bỏ qua điểm duyệt khi người dùng nói rõ, ví dụ "làm thẳng tới bản cuối"; chỉ áp dụng cho tập đang làm.

## 1. Kiến trúc dựng hình kết hợp (3D Stage + 2D Poster Sheet)

- **Lớp 3D (`src/three/Stage3D.tsx`, `world.ts`, `sets/*.ts`):**
  - Bắt buộc `<ThreeCanvas width={width} height={height}>`; mọi chuyển động lấy từ `useCurrentFrame()` (cấm `useFrame()`), mọi `<Sequence>` trong canvas truyền `layout="none"`.
  - Chuỗi hậu kỳ (`EffectComposer multisampling={4}`): `InkPass` → `LensBlur` → `BloomEffect` (emissive HDR) → `ToneMappingMode.NEUTRAL` → `GradeEffect`. Sky, mây và viền mực của nhân vật thuộc layer `NOINK`.
  - **Vật chính dựng bằng Blender, không ghép khối hộp trong Three.js** ([ve-blender.md](references/ve-blender.md)). Code chỉ lo đất, nước, trời, cây, nhà xa và chuyển động (`src/three/sets/` + `engine/paint.ts`); cầu của các tập cũ giữ nguyên. Model `.glb` ở `assets/public/models/` (Mèo Mệ, tháp Phước Duyên, tam quan, đình Hương Nguyện, bàn sách, đạo cụ) dựng bằng Blender, script ở `assets/src/blender/`; riêng `dien_dia_tang.glb` chưa có script trong repo. Mèo Mệ nạp trong `three/mascot3d.ts`, cách dựng ở `projects/hue-3d/docs/MEO_ME_3D_PIPELINE.md`. Nguồn gốc ghi ở `assets/sources.json`.
- **Lớp 2D trên hình (`src/episodes/<ep>/ui.tsx`, `chapter*.tsx`):**
  - Đặt trong `<Sheet u={width / REF_W}>` (tọa độ chuẩn 1080 px, chữ mặc định `FONT_BODY`) bọc ngoài bởi tỷ lệ nghịch `steady` để triệt tiêu zoom chuyển cảnh của engine, giúp nhãn, thẻ ca dao và nhân vật giữ đúng vị trí.
  - Mặc định **không gắn subtitle đáy**; vẫn giữ file `.srt` để Portal/tool âm thanh tham chiếu thời lượng và bật lại khi cần.
  - Vùng an toàn TikTok: tránh vùng đáy `y > 0.83` (chừa chỗ cho UI mô tả nền tảng) và cột nút phải `x > 0.86` trong khoảng `y = 0.46–0.83`. Tựa chương trên thanh đầu khung tối đa khoảng 21 ký tự.
  - Không in dòng nguồn lên hình. Nguồn nằm ở `sources.facts.json` và `dist_final/sources.json`.
- **Mở và kết:** không intro, không outro, không thẻ hay câu mời xem tập khác. `project.config.json` đặt `intro_sec: 0`, `outro_sec: 0`, `end_fade_sec: 0.6`. Tập kết ngay sau câu chốt nội dung, không đọc lại tóm tắt. Từ ep03: `vo.json` đặt `tail_sec: 0.7`, `index.ts` đặt `endFade: false`, thẻ chữ cuối ở lại tới khung cuối và shot cuối kéo tới `C5.end + 1` để camera còn chuyển động. Ep01, ep02 giữ `tail_sec: 1.2` và hình tắt dần 0,6 s.

## 2. Luật thị giác & không gian riêng của kênh

Luật chung (lấy nét, bóng đổ, camera, khung 9:16, z-fighting, nhãn phối cảnh, che khuất) nằm ở [3d-scene.framework.md](../../../blueprints/3d-showcase/skills/3d-scene.framework.md): **đọc file đó trước**. Dưới đây chỉ có tên hàm và luật riêng của `hue-3d`.

1. **Lấy nét:** `focusAt()` đã làm theo luật chung; ghi đè bằng `ShotSpec.focus` khi cần khóa vào chi tiết cầu.
2. **Bóng đổ, mặt trời:** `world.ts` tính theo từng shot.
3. **Camera:** ease sin là `camEase`.
4. **Khung dọc:** với cầu, đặt camera chéo dọc trục cầu để các nhịp lùi vào chiều sâu.
5. **Trục thế giới Huế:** `+x` = Bắc, `+y` = Lên, `+z` = Đông (sông Hương chảy tây → đông, thượng nguồn `-z`). Kỳ Đài và Phu Văn Lâu nằm ở bờ bắc phía `-z` (góc trên bên trái khi đứng từ bờ nam nhìn sang).
6. **Nhân vật là 3D ở mọi tập, không dùng thẻ ảnh phẳng** (Mèo Mệ `three/mascot3d.ts`, người `three/folk3d.ts`), khai báo trong `cast` của từng shot (`src/episodes/<ep>/shots.ts`): `{ kind: "mascot", pos, h, yaw | turn, pose, talk: SPOKEN }`.
   - `pos` là chỗ đặt chân. Lấy cao độ từ set (`MINT.Y`, mặt cầu, mặt bàn), không gõ ước chừng để khỏi lún hay lơ lửng.
   - Miệng nhép theo từng chữ của `vo_timing.json` (`talk`). Đổi `pose` theo câu. Đi lại bằng `walkTo` (mượt theo `camEase`), **cấm** bật lên hay nhảy dọc khi đổi tư thế.
   - Shot bay trên sông không có chỗ đứng: cho Mèo Mệ cưỡi diều Huế bằng `flyWith(cam, { pose, talk, h, at, px, turn, lamp })`. `at` và `px` là chỗ và cỡ trên khung 1080 × 1920, nên nhân vật giữ nguyên chỗ dù thời lượng shot đổi.
   - Thẻ chữ không che mặt, chân không rơi vào vùng UI đáy, camera không để nhân vật nhỏ hơn khoảng 1/6 chiều cao khung khi đang nói.
7. **Ánh sáng riêng cho nhân vật:** hai tông `LOOK.<ánh sáng>.figure` (`three/engine/lights.ts`) giữ mặt nhân vật sáng và ấm khi ngược nắng, ban đêm và trong bão. Vật liệu trên người nhân vật tạo bằng `figure()` (`three/kit.ts`), không dùng `flat()` hay `lam()`.
8. **Khóa dữ kiện & thời kỳ:** Chỉ dùng số liệu trong `data/facts_lock.json` và cờ/kiến trúc đúng mốc trong `data/era_rules.json`. Không gắn nhãn tên công trình nếu kịch bản không gọi tên.

9. **Chữ đi theo lời:** mốc chỉ hình cần thì lấy bằng `say("cụm chữ được đọc")` (`sheet/plus.tsx`), mốc cả tiếng cũng cần thì đặt trong `beats.map.json` hoặc xuất `T_*` ở `counts.ts`.
10. **Nắng và góc máy (soi ảnh thử nhiều lần mới rút ra):** Mèo Mệ đội nón nên để `|sunAz|` 130–150 và `sunEl` 20–28, nắng cao hơn thì mặt chìm trong bóng nón. `golden` nhuộm cam mọi thứ: cảnh cần thấy đúng màu (sách, xe, mặt tiền) thì dùng `day`. Tư thế `pointing` duỗi tay về bên phải khung, nên Mèo Mệ đứng trái, vật được chỉ ở bên phải.
11. **Đồ dùng chung từ ep05:** `sheet/plus.tsx` (`Big`, `Tag`, `Card`, `NameBoard`, `Bars`, `Bubble`, `Way`…), `three/props.ts` (cây, ghe, tàu, xe chạy, đèn lồng), `three/actors.ts` (`meoWith`, `nguoi`). `Stamp` dài quá khoảng 13 ký tự thì cỡ chữ không quá 92, nếu không sẽ xuống dòng.
12. **Cận cảnh & nhãn phối cảnh (từ EP07):** model tầm xa không dùng cho cận cảnh là `bikeGeo`, `carGeo`. Mẫu nhãn đếm chiếu từ tọa độ 3D là `BayNumbers`. Rút ngắn `to` của Mèo Mệ trước khi camera lia/kéo xa (tránh `MASCOT_OFFSCREEN`), giữ `<Big>` gọn trong vùng an toàn `1004 px` ngang.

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

1. **VO + Timing + Beats** (tập mới hoặc đổi lời: qua điểm duyệt A ở mục 0 rồi mới thu): `python projects/hue-3d/episodes/<ep>/tools/build_vo.py` (kiểm trước bằng `--check`; cần `pnpm voice` đang chạy) để đồng bộ `out/vo_timing.json`, `assets/public/subtitles/<ep>.srt`, `src/episodes/<ep>/timing.ts`, `src/episodes/<ep>/beats.ts`.
2. **Âm thanh:** `tools/synth_sfx.py` (khi đổi tiếng) → `tools/build_score.py` (bỏ qua nếu `sfx/score.json` ghi `"mode": "custom"`: nhạc do người dùng chọn) → `tools/build_cues.py` → `python scripts/studio.py mix --project hue-3d --ep <ep>` → `python scripts/studio.py qa-audio --project hue-3d --ep <ep>`. Bỏ bước này thì MP4 phát tiếng cũ, lệch thời lượng.
3. **Kiểm và soi trước render** (một công cụ, chạy từ gốc repo; lệnh `K` = `python projects/hue-3d/scripts/kiem_tap.py <ep>`):
   1. `K` — kiểm tĩnh dưới một phút: TypeScript, phân cảnh, chữ và vùng an toàn, Mèo Mệ trong khung, tiếng có mới hơn lời.
   2. `K --soi` — dựng bản nháp nhỏ cả tập (khoảng 2–3 phút), ra video xem thử có tiếng `out/<ep>_preview.mp4` và `out/soi/to_*.jpg`: mỗi cảnh một hàng ảnh, có ba khung liền nhau ở mốc việc. **Mở và xem từng tờ**, theo thứ tự soi trong [loi-thuong-gap.md](references/loi-thuong-gap.md), và qua mục "Điều kiện để render" của [phan-canh-theo-loi.md](references/phan-canh-theo-loi.md).
   3. Gom mọi lỗi của cả tập rồi sửa một lượt. `K --soi --canh a,b` dựng lại riêng cảnh vừa sửa (dưới một phút, ra `sua_*.jpg`).
   4. `K --dat "a=điều nhìn thấy" --dat "b=…"` cho cảnh đạt. Cảnh không đổi hình thì lần `--soi` sau tự giữ kết quả. Cấm ghi đạt khi chưa xem ảnh.
4. **Bìa:** `python projects/hue-3d/scripts/make_cover.py <ep>` (bìa cũng là khung hình đầu của video, nên làm trước khi render).
5. **Render, QA và đóng gói:** `K --soi` cả tập lần cuối, qua điểm duyệt B ở mục 0, rồi `K --ra`. Lệnh này từ chối khi còn cảnh chưa đạt hoặc mã đã đổi sau lần soi; sau đó tự render (`studio.py render`, ghép tiếng từ `out/<ep>_master.wav`), chạy `motion_qa.py`, `qa-video`, `qa-audio`, dò nhấp nháy từng khung, rồi `package_episode.py` và `--check`. Chỉ đóng gói khi mọi phép kiểm đạt. `K --ra --khong-render` chạy lại riêng phần QA trên bản render đang có.
   - Xem 5 giây cuối: không còn lời, chữ hay hình mời xem tập khác; tiếng tắt êm; hình không đứng.
   - `K` báo mã đổi trong lúc dựng nháp nghĩa là có agent khác đang sửa cùng tập: dừng lại và hỏi người dùng.
6. **Nhận góp ý của người dùng:** làm theo mục "Khi người dùng gửi góp ý" trong [loi-thuong-gap.md](references/loi-thuong-gap.md): sửa cả loại lỗi trong toàn tập, render một lần, rồi thêm lỗi mới vào danh mục.

Sửa mã dùng chung (`src/three/`, `src/sheet/`, `core/engine/`) thì mọi tập phải render lại; `package_episode.py` tự báo tập nào có bản render cũ hơn mã.

Chi tiết tham số look (luma, ink px, DOF, grade) xem [cartoon3d_hue.md](references/cartoon3d_hue.md) và `cartoon-3d-short`.
