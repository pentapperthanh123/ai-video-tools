# Brief chung: dựng tập 3D cho `projects/hue-3d`

Bạn dựng lại một hoặc vài tập của series lịch sử Huế (bản 2D đã phát hành ở `projects/hue-history`) theo phong cách
"nhân vật 2D phẳng trong thế giới 3D toon" (three.js trong Remotion). Engine, bối cảnh cầu Trường Tiền và tập mẫu
ep01 đã chạy tốt. Việc của bạn: dựng bối cảnh (set) còn thiếu và viết file tập.

## Đọc trước (theo thứ tự)
1. `.agents/skills/genre-comic-hue/references/cartoon3d_hue.md`: luật Huế và **"Bài học từ bản thử ep01"** (bắt buộc).
2. `projects/hue-3d/src/episodes/ep01/index.ts`: **tập mẫu**. Bắt chước cấu trúc: shots, overlays, CHIPS, cover.
3. `projects/hue-3d/src/three/spec.ts` (ShotSpec, ActorSpec, FxSpec, CamKey, `orbit()`), `src/overlay/Overlays.tsx` (các loại chữ: card, stamp, big, tag, quote, mark), `src/three/sets/types.ts`, `src/three/kit.ts` (Batch, box, beam, rod, lam, flat, metal, metalOwn, glow, quadUp, at, rng), `src/three/sets/truongTien.ts` (mẫu một set đầy đủ có params động).
4. Với **mỗi tập** được giao, đọc ở bản 2D `projects/hue-history`:
   - `src/episodes/<ep>/index.ts`, `beats.ts` (mốc giây của từng beat, có chú thích nội dung), `timing.ts`, `Cover.tsx`, `scenes/*.tsx` (chữ trên màn hình);
   - `episodes/<thư mục tập>/vo.json` (lời đọc), `data/facts_lock.json` (dữ kiện khóa của tập), `data/era_rules.json`.
   Thư mục tập: ep01..ep12 trùng tên; tập phụ là `bonus_dau_thau_eiffel`.

## Luật bắt buộc
- **Dữ kiện:** chữ trên màn hình dùng lại đúng câu chữ, con số, tên người, năm tháng của bản 2D, cũng như facts_lock. Không thêm dữ kiện mới. Giữ nguyên các mốc `[CẦN XÁC MINH]` / "MINH HỌA" mà bản 2D có. Giữ nguyên chữ chỉ mức chắc chắn ("khoảng", "~", "theo…").
- **Hình công trình thật:** nếu không chắc một chi tiết hình dáng (số trụ, kiểu vòm, màu…), dựng dạng chung chung và thêm tag "MINH HỌA", như bản 2D đã làm. Không vẽ chân dung giống người thật; người trong cảnh là nhân vật thẻ (Mèo Mệ hoặc `folk`).
- **Chữ tiếng Việt chỉ nằm ở lớp overlay HTML**, không bao giờ trong hình học 3D hay texture. Biển tên, bia, sách trong 3D để trống; chữ trên đó đặt bằng overlay `mark`.
- **Luật Remotion/three:** chuyển động chỉ là hàm của `t` (spec), không `useFrame`, không `Math.random()` (dùng `rng(seed)` của kit), không thời gian thực.
- **Bố cục 9:16:**
  - Mỗi shot khoảng 2,5–6 s, trung bình 2 shot mỗi cảnh, mỗi shot một chuyển động camera rõ.
  - Linh vật Mèo Mệ xuất hiện ít nhất 2 shot mỗi tập, đặt gần trục nhìn.
  - Chữ không nằm trong vùng phụ đề (y > 0,83) và thanh nút bên phải (x > 0,86 khi y 0,46–0,83).
  - Overlay không che chủ thể.
  - Beat trong `beats.ts` là mốc cho overlay hoặc chuyển động: thẻ bật đúng mốc, tô sáng / hiệu ứng trùng mốc.
- **Set mới:**
  - Dựng bằng hình khối procedural (kit.ts, `THREE.*Geometry`, texture của `engine/paint.ts`). Không tải model hay ảnh ngoài.
  - Gom geometry bằng `Batch` để ít draw call.
  - Tham số động qua `params(t)`.
  - Nước dùng `ctx.water(geometry)`, đồi chân trời dùng `ctx.hills(...)`.
  - Toon-scale được phép (ví dụ cầu 400 m dựng thành ~240 m) miễn tỉ lệ dễ đọc. Con số thật luôn nằm ở overlay.

## Quyền sửa file (rất quan trọng: 5 agent chạy song song)
- **Chỉ sửa đúng các file được giao** (file tập `projects/hue-3d/src/episodes/<ep>/index.ts` và module set được giao trong `projects/hue-3d/src/three/sets/`). Có thể tạo file phụ **mới** trong thư mục tập hoặc `sets/<tên-set-của-bạn>-*.ts`.
- **Không sửa:** `spec.ts`, `world.ts`, `cast.ts`, `kit.ts`, `Stage3D.tsx`, `Overlays.tsx`, `engine/*`, `sets/index.ts`, `sets/types.ts`, `episodes/registry.ts`, `episodes/make.tsx`, các set của agent khác, mọi thứ trong `projects/hue-history`, `core/`, `video/`. Cần tính năng engine mới thì tự làm trong module set của mình (set `update` điều khiển được mọi thứ thuộc set), hoặc ghi vào báo cáo.
- **Không chạy** `npm install`, không render cả video (lead sẽ render), không commit git.

## Luôn giữ code biên dịch được
Các agent khác bundle cùng mã nguồn, nên một lỗi cú pháp của bạn làm hỏng preview của họ.
- Viết trọn file trong một lần.
- Sau mỗi thay đổi chạy `cd video && npx tsc --noEmit -p .` và sửa ngay mọi lỗi **trong file của bạn**. Lỗi ở file người khác thì bỏ qua và chạy lại sau.

## Xem trước và lặp
```
cd video
node scripts/golden-frames.mjs --entry src/index.ts --public ../projects/hue-3d/assets/public \
  --composition <H3D-…> --frames <danh sách> --out ../projects/hue-3d/audit/preview/<ep>_vN
cd .. && python projects/hue-3d/scripts/contact_sheet.py projects/hue-3d/audit/preview/<ep>_vN projects/hue-3d/audit/preview/<ep>_vN_sheet.png 6 300
```
- Khung video = 45 (intro 1,5 s) + t × 30, với t là giây thân tập. Composition id = `H3D-` + `name` của bản 2D (đã có trong stub).
- Cover là still `<ep>-3d-cover`. Render bằng `--composition <ep>-3d-cover --frames 0`.
- Mỗi lần render mất khoảng 30 s bundle + 3 s/khung. Hãy render **1 khung mỗi shot** (và khung bìa), xem bằng Read, rồi sửa camera hoặc bố cục cho tới khi đạt cả 4 điều kiện:
  - nhân vật nét, chủ thể đầy khung;
  - không gì bị cắt dở;
  - camera không nằm trong vật thể;
  - chữ không đè chủ thể.
- Cần ít nhất 2 vòng xem.

## Báo cáo cuối (ngắn)
- Các set đã dựng và mức độ chi tiết.
- Danh sách shot của từng tập.
- Mọi chỗ còn nghi ngờ về dữ kiện hoặc hình dáng (và cách đã xử lý: MINH HỌA hay CẦN XÁC MINH).
- Đường dẫn contact sheet cuối.
- Lệnh tsc có sạch không.
