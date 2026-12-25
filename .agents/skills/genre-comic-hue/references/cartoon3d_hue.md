# Dùng `cartoon-3d-short` cho series Huế

Skill ngoài `cartoon-3d-short` (nguồn `mromidev/claude-animated-shorts`, MIT, quản lý qua `skills-lock.json`, **không sửa tay**) dựng short kiểu "nhân vật 2D trong thế giới 3D" bằng three.js trong Remotion. File này ghi các luật của dự án Huế **thay thế** cho "User rules" của tác giả skill. Khi hai bên khác nhau, luật ở đây thắng.

## Khi nào dùng

- Chỉ dùng khi người dùng muốn một tập, hoặc một bản thử, theo phong cách 3D toon. Mặc định của series vẫn là comic 2D (`genre-comic-hue`, pack `comic-explainer`).
- Làm bản thử trên **một tập** trước, rồi so với bản 2D hiện có. Không đổi phong cách cả series khi chưa có quyết định của người dùng.

## Luật thay thế (bắt buộc)

| Skill gốc nói | Dự án Huế dùng |
| :--- | :--- |
| English only, giọng đều | Tiếng Việt, từ toàn dân (chủ kênh chốt 12/2026: không đọc “chi, ni, rứa, mô”), biên tập bằng `humanizer-vi`. Lời đọc lấy từ `vo.json` của tập |
| No captions or labels | Không gắn phụ đề đáy, nhưng có chữ và thẻ lớn trên hình. Chữ render ở lớp HTML/SVG, không nướng vào texture 3D. File SRT vẫn sinh kèm từ cùng mốc chữ |
| Jokes are researched real facts | Chỉ dùng dữ kiện trong `data/facts_lock.json` hoặc tài liệu nguồn của người dùng. Thiếu thì ghi `[CẦN XÁC MINH]`. Giữ nguyên từ chỉ độ chắc chắn và cách ghi nguồn ("theo lời kể…") |
| Mix music +3 dB / SFX −6 dB, −14 LUFS | Pipeline `video-audio-5layer`: `studio.py mix` / `qa-audio`, đích theo profile (`tiktok_9x16` −16 ± 1 LUFS, TP −1,5) |
| Final 2K 1440×2560 `--scale 1.3333` | Mặc định 1080×1920, 30 fps theo profile. 2K chỉ khi người dùng yêu cầu |
| Không intro/outro | Giống skill gốc: không intro, không outro, không mời xem tập khác. Từ ep03: sau chữ cuối có 0,7 s cho tiếng tắt dần (`tail_sec`), hình giữ sáng tới hết (`endFade: false`). Ep01, ep02: 1,2 s, hình tối dần trong 0,6 s cuối (`end_fade_sec`) |
| `npx remotion render` + mux tay | `python scripts/studio.py render` rồi `qa-video`. QA khung bằng `short_qa.py` của skill chỉ là bổ sung |
| Opus max verifier mỗi vòng | Tùy chọn. Bắt buộc là gate của `video-core-qa` (layout, video, audio, chữ tiếng Việt) |

## Project `hue-3d` (đã dựng)

Bản 3D của series nằm ở `projects/hue-3d/`. Bản 2D `hue-history` đã lưu trữ và gỡ khỏi repo (xem lại ở commit `79ef9ba`). Bản 3D tự giữ VO, SRT, `facts_lock`, `entities` và `era_rules` trong `projects/hue-3d/`.

| Phần | File |
|---|---|
| Engine port từ template (MIT) | `src/three/engine/` (ink, lensblur, grade, shade, cardshade, paint, lights + preset `storm`/`night`, toon + nón lá/`hueFolk`) |
| Hợp đồng dữ liệu thuần (camera, shot, chiếu điểm) | `src/three/spec.ts` |
| Thế giới (trời, nắng, bóng, sương, đồi) | `src/three/world.ts` |
| Mặt sông (phản chiếu thật + sóng, màu theo ánh sáng trong `LOOK.*.water`; set chỉ gọi `ctx.water(geo)`, không vẽ vệt phản chiếu giả) | `src/three/engine/water.ts` |
| Nhân vật 3D: Mèo Mệ (`assets/public/models/meo_me.glb`), người Huế, thợ, lính; diều Huế để Mèo Mệ cưỡi trên sông | `src/three/mascot3d.ts`, `folk3d.ts`, `kite.ts`; `cast.ts` đọc khai báo `cast` của shot |
| Bối cảnh, mỗi địa danh một module, nạp lười | `src/three/sets/*.ts` + `sets/index.ts` |
| Canvas + hậu kỳ + lớp chữ | `src/three/Stage3D.tsx`, `src/overlay/Overlays.tsx` |
| Tập | `src/episodes/<ep>/index.ts` → `makeEpisode3D` (một still thân tập dài bằng VO, nhiều shot cắt bên trong) |

- Composition `H3D-…`, still `<ep>-3d-cover` / `<ep>-3d-body`. Render bằng `python scripts/studio.py render --project hue-3d --ep <ep>`. Xem nhanh từng khung: `video/scripts/golden-frames.mjs --composition H3D-… --frames …` rồi chạy `projects/hue-3d/scripts/contact_sheet.py`.
- Lõi studio: mọi composition và still mang `defaultProps.project`. `render-videos.mjs` và `render-stills.mjs` lọc theo project, vì hai project dùng chung id tập.
- Không dùng model Kenney: mọi hình khối và texture đều sinh bằng code, trừ Mèo Mệ dựng bằng Blender (`assets/src/blender/`). Nguồn gốc ghi ở `assets/sources.json`.

## Bài học từ bản thử ep01 (bắt buộc giữ)

1. **Lấy nét vào nhân vật.** `focusAt()` mặc định lấy nét vào nhân vật đầu tiên đang hiện trong shot; `ShotSpec.focus` để ghi đè. Nếu lấy nét vào điểm camera nhìn tới (cây cầu ở xa), linh vật ở tiền cảnh bị nhòe (người dùng đã báo lỗi này).
2. **Bóng đổ cố định theo shot.** Hộp bóng đổ tính một lần cho cả đường camera của shot. Nếu bám theo camera từng khung, mép bóng sẽ "bò" và nhấp nháy.
3. **Camera ease sin** (`camEase`): chuyển động đều hơn smootherstep. Shot nên có 1 chuyển động rõ (đẩy vào, lùi ra hoặc lia) giữa 2 key.
4. **Khung 9:16 hẹp ngang** (góc nhìn ngang khoảng 23° ở fov 40). Muốn thấy cả cầu dài thì đặt camera chéo, dọc theo trục cầu: các nhịp lùi dần vào chiều sâu. Đặt nhân vật gần trục nhìn, không quá ~0,6 nửa bề ngang khung.
5. Không đặt camera trong hàng cây ven sông hay trong mố cầu; luôn xem khung PNG trước khi render cả tập.
6. Chữ trên màn hình nằm ngoài vùng phụ đề (y > 0,83) và thanh nút TikTok (x > 0,86, y 0,46–0,83).
7. QA độ mượt: `python projects/hue-3d/scripts/motion_qa.py <mp4>`. FREEZE (khung lặp giữa chuyển động) là không đạt; JERK chỉ để tham khảo vì cả nhịp bật thẻ chữ cũng bị đếm vào.
8. Xem trước trong Remotion Studio không chạy kịp thời gian thực với cảnh 3D nặng, nên hình sẽ giật. Đánh giá độ mượt trên file mp4 đã render.
9. **Âm thanh riêng cho bản 3D.** Không dùng lại foley giấy của bản 2D (trượt thẻ, bút dạ, lật hồ sơ, giấy rung). Mỗi tập 3D có `projects/hue-3d/episodes/<ep>/audio_cue_sheet.json` riêng: tiếng bật nhãn mềm cho nhãn/thẻ, tiếng gió nhẹ dưới mỗi cú cắt camera, nền âm theo ánh sáng (đêm: sông + côn trùng; ngày: sông + chim; hoàng hôn: gió). Âm tự tổng hợp nằm ở `projects/hue-3d/assets/audio/library/` (`scripts/synth_3d_sfx.py`). Trộn bằng `studio.py mix --project hue-3d --ep <ep>`.
10. **Đèn đổi màu ban đêm chỉ là hình ảnh.** Cầu đổi màu từng nhịp (`lights: "rainbow"`, `litSpans`) dùng để minh họa đếm nhịp. Không ghi năm lắp đặt hay thông số hệ thống chiếu sáng khi chưa có nguồn: `[CẦN XÁC MINH]`.
11. **Trục thế giới và vị trí bờ bắc.** `+x` = bắc, `+y` = lên, nên `+z` = **đông**. Sông Hương chảy về `+z` (tây → đông), thượng nguồn là `-z`. Kỳ Đài và Phu Văn Lâu nằm ở bờ bắc, phía **tây** (thượng nguồn, `-z`) của đầu cầu bắc; khoảng cách đã được thu ngắn để lọt khung. Góc nhìn chuẩn là đứng phía bờ nam nhìn qua sông: cầu ở tiền cảnh, hai công trình nằm phía trên cầu trong khung, lệch về bên trái. Đặt sai phía (ở hạ lưu, hoặc dưới cầu trong khung) là lỗi người dùng đã báo. Lá cờ trên Kỳ Đài là cờ hiện nay, nên chỉ dùng trong cảnh hiện tại (theo `era_rules.json`).
12. **Kết tập ở câu chốt của chính nó.** Không thẻ, không lời “tập sau”. Cú máy cuối chạy tới `CHAPTERS.<chương cuối>.end + 1` để hình không đứng lại trong lúc tiếng tắt dần.
13. **Linh vật phải nói và cử động, không đứng như tượng.** `src/three/mascot3d.ts` lái bộ xương và khuôn mặt của Mèo Mệ: miệng nhép theo từng chữ của lời đọc (`talk`, lấy từ `vo_timing.json`), đầu ngoái về ống kính khi máy ở cao hay thấp, tư thế (`pose`) đổi theo câu. Mỗi khi đổi tư thế thì kèm tiếng vải sột soạt. Không dùng lại thẻ ảnh phẳng của bản 2D.
14. Không gắn nhãn tên lên công trình (Kỳ Đài, Phu Văn Lâu…) nếu người dùng không yêu cầu; để hình tự nói. Cũng không in dòng nguồn lên hình.
15. **Nhân vật có hai tông màu riêng** (`LOOK.<ánh sáng>.figure` trong `engine/lights.ts`). Nếu dùng chung tông với cảnh, lúc hoàng hôn và ban đêm mèo trắng thành một mảng xanh phẳng, không đọc được mặt.
16. **Cảnh bay trên sông thì nhân vật cưỡi diều** (`flyWith` trong `spec.ts`): khai báo chỗ và cỡ trên khung, nên thời lượng shot đổi mà nhân vật không trôi xuống dưới thẻ chữ.

## Đặt code (project mới khác)

- Không chép template vào `video/src/`. Dùng `projects/hue-3d/src/three/` làm mẫu. Pack `three-showcase` còn là stub; gate cấm số pixel 1080/1920 trong `packs/`.
- `bridge-stills.mjs` của skill hardcode đường Chrome và `BridgeShort`, không dùng được. Thay bằng `video/scripts/golden-frames.mjs`.
- Luật three.js: dùng `<ThreeCanvas>`, chuyển động chỉ lấy từ `useCurrentFrame()`, không dùng `useFrame()`, `<Sequence layout="none">` trong canvas.
- Phụ thuộc đã pin: `postprocessing@6.39.6`, `@react-three/postprocessing@3.2.2` (tương thích `three 0.187.0` / R3F `9.8.2`).

## Bối cảnh Huế: đọc kỹ trước khi dựng

- Kiến trúc, cầu, sông phải khớp dữ kiện khóa, ví dụ cầu Trường Tiền **6 nhịp, 12 vài**. Gotcha "readability" của skill gốc (cờ, biển hiệu, lan can) cũng áp dụng: cờ và biểu tượng phải đúng thời kỳ theo `data/era_rules.json`. Không tự thêm cờ hay biểu tượng chính trị khi nguồn không ghi.
- Nhân vật lịch sử có thật: không vẽ chân dung "giống thật" khi không có nguồn. Dùng nhân vật vai trò (role) và ghi rõ là minh họa.

## Tư liệu tham chiếu của skill

`references/frames/` và `references/sheets/` của skill là khung hình cắt từ kênh khác, **chỉ để học phong cách**:

- không đưa vào `assets/public/`, video hay ảnh bìa;
- không đăng, gửi hay commit (đã chặn trong `.gitignore`);
- không chép kịch bản, nhân vật, khung quay.

Số đo trong `references/reports/` (ink, màu, DOF, camera) dùng làm mục tiêu kỹ thuật.
