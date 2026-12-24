# Project Rules — Huế Của Tui (`huecuatui`)

Workspace sản xuất và bản địa hóa (reup/remix có chọn lọc) nội dung video ngắn (TikTok, Reels, Shorts) và bài đăng địa phương về **Huế**.

## 0. Nạp ngữ cảnh theo kênh (bắt buộc trước mọi tác vụ kênh)

Trước khi bắt đầu một tác vụ của một kênh, chạy:

```bash
python scripts/channel_ctl.py load-context --channel <id> --task <research|script|visual|audio|qa|3d>
```

Lệnh trả về **đúng** danh sách skill, `INDEX.md` của kho tri thức, framework, rules và file data JSON của kênh đó cho tác vụ đó.

- Chỉ kích hoạt skill có trong danh sách; không nạp cả 40 skill.
- Skill domain (`hue-*`, `genre-comic-hue`) chỉ hợp lệ khi kênh mount kho `vn-hue-heritage`.
- Tạo kênh mới: `channel_ctl.py new` / `clone` (xem `blueprints/README.md`).
- Sau khi sửa blueprint, knowledge hay manifest, chạy `python scripts/channel_ctl.py doctor`.
- Kênh hiện có:
  - `hue-3d` (active);
  - `hue-history`, `_smoke_test` (lưu trữ ở `channels/_archived/`, chỉ dùng làm nguồn clone).

## 1. Quy trình sản xuất nội dung (4 bước)

Thư mục stage nằm dưới `content/<channel>/` (tạo bằng `python scripts/new_content.py --channel <id> --slug <slug>`; thư mục phẳng `content/0X_*` cũ vẫn giữ cho tập đã có). Item ở `04_ready/` mang `targetProject` để chuyển thẳng sang `projects/<channel>/episodes/`.

1. **`content/01_inbox/`**: Nhận link/transcript/video thô, ghi chú nguồn tham khảo và mục tiêu video.
2. **`content/02_research/`**: Có file video mẫu thì chạy `video-reference-deconstructor` (`python -m core.analyzer.deconstruct_ref`) để đo nhịp/cắt cảnh. Dùng skill `tiktok-hook-deconstructor` bóc tách hook 0–3s, cấu trúc nhịp dựng, góc quay, tension và cách kết của mẫu tham khảo (ví dụ `@dao.quanh.da.nang`, `@hoangkubi1`).
3. **`content/03_scripts/`**: Dùng `hue-reup-adapter` để chuyển thể sang bối cảnh Huế, sau đó dùng `hue-voice-localizer` kết hợp `humanizer-vi` để chỉnh giọng nói tự nhiên.
4. **`content/04_ready/`**: Rà chuẩn viết hoa/địa danh/số liệu với `style-guide-vi` và `grammar-checker-vi` (dùng thêm `translationese-cleaner-vi` nếu nguồn gốc là tiếng Anh/nước ngoài) trước khi thu âm và dựng.

## 2. Nguyên tắc Reup Sạch & Bảo toàn Dữ kiện

- **Không sao chép nguyên văn (Zero verbatim copy)**: Chỉ học cấu trúc hook, nhịp chuyển cảnh, cách đặt vấn đề và bố cục kể chuyện từ kênh tham khảo. Toàn bộ lời thoại, text-on-screen và góc tiếp cận phải viết mới cho bối cảnh Huế.
- **Không bịa dữ kiện thực địa**: Tuyệt đối không tự bịa tên quán, địa chỉ, số nhà, giá bán, giờ mở cửa, hay chi tiết trải nghiệm ("hôm qua mình mới ghé") nếu không có trong brief hoặc tài liệu nguồn do người dùng cung cấp. Nếu thiếu, đánh dấu rõ `[CẦN XÁC MINH]`.
- **Giữ nguyên ranh giới chắc chắn**: Không biến thông tin ước chừng (`khoảng`, `nghe nói`, `tùy ngày`) thành khẳng định tuyệt đối (`chắc chắn`, `ngon nhất Huế`, `rẻ nhất`).

## 3. Nguyên tắc Giọng Văn Local Huế

- Kết hợp `humanizer-vi` (`conversational.md`, `social-writing.md`) với `hue-voice-localizer`.
- Mặc định chọn **Level 2 (Huế nhẹ dễ nghe toàn quốc)**: giọng kể gần gũi, mộc mạc, điểm xuyết tự nhiên (`ni`, `rứa`, `nghen`, `nha`, `dễ thương chi mô`, `ghé thử`) nhưng không nhồi phương ngữ dày đặc làm khán giả ngoài miền Trung khó nghe.
- Tránh tuyệt đối văn phong AI sáo rỗng: không mở đầu kiểu *"Trong video hôm nay, chúng ta sẽ cùng khám phá..."*, không kết ép kiểu *"Hãy để lại bình luận bên dưới nhé!"*, không rải liên từ văn viết (`ngoài ra`, `bên cạnh đó`, `nhìn chung`) trong lời đọc voice-over.

## 4. Sản xuất Video Code với Remotion & Three.js

Khi dựng video motion graphics / bản đồ / cảnh 3D (ví dụ diễn họa lịch sử Cầu Trường Tiền, bản đồ Huế, kinetic captions) thay vì chỉ xuất kịch bản chữ:

- **Remotion làm khung dựng chính:** Ưu tiên kích hoạt `remotion-best-practices` làm router, đọc `remotion-markup` (và `3d.md` khi có cảnh 3D), `remotion-captions` cho phụ đề chạy theo voice-over, `remotion-maps` cho bản đồ di chuyển.
- **Dựng hình comic 2D & QA ảnh (series Huế):** Kích hoạt `genre-comic-hue` khi audit/sinh lại ảnh bìa và phân cảnh (thư viện `projects/hue-history/src/shared/`, tập trong `projects/hue-history/src/episodes/epXX/`, render `python scripts/studio.py render-stills --project hue-history --ep epXX`, checkpoint `audit/regen_state.json`, ảnh tư liệu ghi công trong `projects/hue-history/assets/sources.json`).
- **Thiết kế âm thanh 5 lớp:** Kích hoạt `video-audio-5layer` (phần riêng của Huế ở `genre-comic-hue/references/audio_hue.md`) cho mọi tập video để xây dựng VO + Hero Impact + Micro-SFX + Ambience + BGM (`48000 Hz`, sidechain ducking, đích LUFS/TP theo profile trong `config/qa_profiles.json`: `-16 LUFS` TikTok / `-14 LUFS` Reels-YouTube), rồi hậu kiểm bằng `python scripts/studio.py qa-audio --project <slug> --ep <ep>`.
- **Studio đa kênh (Core + Themes + Packs + Projects):** Kích hoạt `video-core-qa` khi render/QA bất kỳ project nào, thêm kênh mới (`projects/<slug>/`, không sửa `core/`), hoặc chạy các gate (ranh giới import, version, font tiếng Việt, golden regression).
- **Quy chuẩn TikTok/Reels/Shorts:** Mặc định composition dọc `1080x1920`, `30fps` (hoặc `60fps` nếu cảnh 3D chuyển động nhanh cần mượt).
- **Quy tắc bắt buộc khi nhúng Three.js vào Remotion (`@remotion/three`):**
  - Bọc cảnh 3D trong `<ThreeCanvas width={width} height={height}>`, không dùng `<Canvas>` mặc định của React Three Fiber khi render bằng Remotion.
  - Mọi chuyển động 3D (camera, mesh, shader, ánh sáng) **phải** điều khiển bởi `useCurrentFrame()` của Remotion; **cấm** dùng `useFrame()` của `@react-three/fiber` hoặc animation tự chạy để tránh giật/nháy khung hình khi render đa luồng.
  - Mọi `<Sequence>` đặt bên trong `<ThreeCanvas>` phải truyền `layout="none"`.
- `video/` là engine host (Remotion pin cứng, `node_modules`, entry `video/src/index.ts`). Mã dùng chung nằm ở `core/`, `themes/`, `packs/`; mã và dữ liệu từng kênh nằm ở `projects/<slug>/` (tài sản tĩnh của project ở `projects/<slug>/assets/public/`, nạp bằng `staticFile()`).
- Quản lý đa loại/danh mục video dùng **pnpm workspace** (`pnpm-workspace.yaml`): cài tại root bằng `pnpm install`. UI quản trị đặt ở `apps/portal/` (`pnpm portal` / `pnpm portal:build`), danh mục video khai báo tại `config/categories.json`.
- **Watermark:** khai báo ở `watermark` trong `project.config.json` (cả kênh) và `episode_overrides.<tập>.watermark` (riêng tập, `{"enabled": false}` là tắt); chỉnh bằng Portal (trang kênh, tab **Watermark** của tập). `core/watermark/` vẽ dấu lúc render, không đóng lại bằng FFmpeg. Kênh mới bật bằng `watermark: watermarkFromConfig(project)` trong `src/index.tsx`.
- **Giọng đọc:** engine chạy trên máy là `vieneu` (`apps/voice/`, chạy bằng `pnpm voice`, trang **Giọng đọc** của Portal), thay cho `viet-tts` đã gỡ. Chỉ clone giọng khi chủ giọng đồng ý; không commit `apps/voice/data/`. Tập có `tools/build_vo.py` riêng phải sinh giọng bằng script đó.

## 5. Quy ước File & Thư mục

- `blueprints/<id>/` là preset theo danh mục (`config/categories.json` → `blueprintPath`). `knowledge/<kb>/` là kho tri thức có `knowledge.json`. `projects/<id>/channel.manifest.json` + `origin.lock.json` khai báo part `link/extend/fork` của kênh. Không dùng OS symlink: dùng manifest + SHA-256 lock. `origin.lock.json` tách hoàn toàn khỏi `skills-lock.json`.

- Mỗi dự án video đặt tên thư mục theo chuẩn `YYYY-MM-DD_<slug-khong-dau>/`.
- **Output của agent:** kết quả một lượt chạy cấp workspace (QA, contact sheet, DOM dump, log) ghi vào `audit/runs/<YYYY-MM-DD>_<kênh|global>_<task>/` (lấy bằng `get_run_dir()` trong `scripts/studio_paths.py`); báo cáo ghi vào `audit/reports/`; QA của kênh ghi vào `projects/<kênh>/audit/`. Không ghi file mới ra thẳng root `audit/`. Dọn dẹp bằng skill `repo-hygiene`.
- Không chỉnh sửa trực tiếp các file trong `.agents/skills/` thuộc bộ cài ngoài (`humanizer-vi`, `style-guide-vi`, `grammar-checker-vi`, `translationese-cleaner-vi`, `threejs-*`, `remotion-*`, `cartoon-3d-short`, được quản lý qua `skills-lock.json`); mọi tùy biến riêng cho Huế đặt trong `hue-reup-adapter`, `hue-voice-localizer`, `tiktok-hook-deconstructor` hoặc thư mục `references/`.
- Khi tạo hoặc sửa custom skill trong `.agents/skills/`, đồng bộ bản tương ứng sang `.claude/skills/` và chạy `python scripts/validate_workspace.py`.
