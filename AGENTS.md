# Project Rules — Huế Của Tui (`huecuatui`)

Workspace sản xuất và bản địa hóa (reup/remix có chọn lọc) nội dung video ngắn (TikTok, Reels, Shorts) và bài đăng địa phương về **Huế**.

File này là bản gốc của quy tắc cho mọi AI agent. Cấu trúc, lệnh và giải thích chi tiết nằm ở [docs/README.md](docs/README.md).

## 0. Nạp ngữ cảnh theo kênh (bắt buộc trước mọi tác vụ kênh)

```bash
python scripts/channel_ctl.py load-context --channel <id> --task <research|script|visual|audio|qa|3d>
```

Lệnh trả về **đúng** danh sách skill, `INDEX.md` của kho tri thức, framework, rules và file data của kênh cho tác vụ đó.

- Chỉ kích hoạt skill có trong danh sách. Dòng `→ đọc <module>/REFERENCE.md` cho biết cần đọc tài liệu con nào của skill router.
- Skill mở rộng một framework thì đọc framework trước, rồi đọc skill.
- Skill domain (`hue-*`, `genre-comic-hue`) chỉ hợp lệ khi kênh mount kho `vn-hue-heritage`.
- Kênh đang chạy: `hue-3d`. `_core_sandbox` để thử lõi. `hue-history`, `_smoke_test` đã lưu trữ ở `channels/_archived/`, chỉ dùng làm nguồn clone.

## 1. Quy trình nội dung

Item nằm ở `content/<kênh>/<stage>/<YYYY-MM-DD>_<slug-khong-dau>/`, tạo bằng `python scripts/new_content.py --channel <id> --slug <slug>`. Thư mục phẳng `content/0X_*` chỉ giữ cho item cũ.

1. **`01_inbox/`**: nhận link, transcript, video thô; ghi nguồn tham khảo và mục tiêu video.
2. **`02_research/`**: có video mẫu thì đo nhịp bằng `video-reference-deconstructor`, bóc hook và cấu trúc bằng `tiktok-hook-deconstructor`.
3. **`03_scripts/`**: chuyển thể bằng `hue-reup-adapter`, chỉnh giọng bằng `hue-voice-localizer` + `humanizer-vi`.
4. **`04_ready/`**: soát địa danh, số liệu, chính tả bằng `style-guide-vi` + `grammar-checker-vi` (nguồn tiếng nước ngoài thì thêm `translationese-cleaner-vi`) trước khi thu âm và dựng. `item.json` ghi `targetProject` để chuyển sang `projects/<kênh>/episodes/`.

## 2. Reup sạch & bảo toàn dữ kiện

- **Không sao chép nguyên văn:** chỉ học cấu trúc hook, nhịp chuyển cảnh, cách đặt vấn đề và bố cục kể chuyện. Lời thoại, chữ trên hình và góc tiếp cận phải viết mới cho bối cảnh Huế.
- **Không bịa dữ kiện thực địa:** không tự đặt tên quán, địa chỉ, số nhà, giá bán, giờ mở cửa hay chi tiết trải nghiệm ("hôm qua mình mới ghé") nếu không có trong brief hoặc tài liệu nguồn. Thiếu thì ghi `[CẦN XÁC MINH]`.
- **Giữ nguyên mức chắc chắn:** không biến thông tin ước chừng (`khoảng`, `nghe nói`, `tùy ngày`) thành khẳng định (`chắc chắn`, `ngon nhất Huế`, `rẻ nhất`).

## 3. Giọng văn local Huế

- Kết hợp `humanizer-vi` (`conversational.md`, `social-writing.md`) với `hue-voice-localizer`.
- Mặc định **Level 2 (Huế nhẹ dễ nghe toàn quốc)**: gần gũi, mộc mạc, điểm xuyết tự nhiên (`ni`, `rứa`, `nghen`, `nha`, `dễ thương chi mô`, `ghé thử`), không nhồi phương ngữ làm khán giả ngoài miền Trung khó nghe.
- **Ngoại lệ `hue-3d`:** lời đọc dùng từ toàn dân, không dùng `chi, ni, rứa, mô`; từ địa phương chỉ giữ khi nó là nội dung đang kể (skill `hue-3d-short`, mục 3).
- Tránh văn phong AI sáo rỗng: không mở đầu kiểu *"Trong video hôm nay, chúng ta sẽ cùng khám phá..."*, không kết kiểu *"Hãy để lại bình luận bên dưới nhé!"*, không rải liên từ văn viết (`ngoài ra`, `bên cạnh đó`, `nhìn chung`) trong lời đọc.

## 4. Dựng video bằng code (Remotion & Three.js)

- **Khung mặc định:** thiết kế tọa độ `1080x1920`, `30fps` (`60fps` chỉ khi cảnh 3D chuyển động nhanh cần mượt); **candidate render xuất mặc định `720p` (`720x1280`, `--scale 2/3`, CRF `18`)** — chỉ xuất `1080p` (`--scale 1`) khi có yêu cầu riêng.
- **Remotion:** `remotion-best-practices` là router; đọc tài liệu con khớp việc: `remotion-markup` (và `3d.md` khi có 3D), `remotion-captions`, `remotion-maps`, `remotion-render`. Kỹ thuật Three.js: router `threejs`.
- **Three.js trong Remotion:**
  - Bọc cảnh bằng `<ThreeCanvas width={width} height={height}>`, không dùng `<Canvas>` của React Three Fiber.
  - Mọi chuyển động (camera, mesh, shader, ánh sáng) lấy từ `useCurrentFrame()`. **Cấm** `useFrame()` và animation tự chạy: render đa luồng sẽ giật, nháy.
  - Mọi `<Sequence>` trong `<ThreeCanvas>` phải có `layout="none"`.
- **`hue-3d`, vật thể:** công trình, hiện vật, đồ nghề nhìn rõ trong cảnh phải dựng bằng Blender theo ảnh thật, không ghép khối hộp trong Three.js. Cách làm: `hue-3d-short/references/ve-blender.md`.
- **`hue-3d`, hai điểm duyệt bắt buộc:** dừng chờ người dùng duyệt (A) lời đọc trước khi thu giọng, (B) video xem thử và ảnh bản nháp trước khi render. Cách gửi và ngoại lệ: skill `hue-3d-short`, mục 0.
- **Render, QA, thêm kênh:** `video-core-qa`. Kênh mới nằm trong `projects/<slug>/`, không sửa `core/`.
- **Âm thanh 5 lớp:** `video-audio-5layer` cho mọi tập (VO + Hero Impact + Micro-SFX + Ambience + BGM, `48000 Hz`, đích loudness theo `config/qa_profiles.json`), rồi kiểm bằng `python scripts/studio.py qa-audio --project <slug> --ep <ep>`. Bảng âm sắc Huế: `genre-comic-hue/references/audio_hue.md`; riêng `hue-3d` không dùng foley giấy 2D.
- **Giọng đọc:** engine `vieneu` chạy trên máy (`pnpm voice`, trang **Giọng đọc** của Portal). Chỉ clone giọng khi chủ giọng đồng ý; không commit `apps/voice/data/`. Tập có `tools/build_vo.py` riêng thì sinh giọng bằng script đó.
- **Watermark:** khai báo `watermark` trong `project.config.json` (cả kênh) hoặc `episode_overrides.<tập>.watermark` (`{"enabled": false}` là tắt), hoặc chỉnh trong Portal. `core/watermark/` vẽ lúc render, không đóng lại bằng FFmpeg. Kênh mới bật bằng `watermark: watermarkFromConfig(project)` trong `src/index.tsx`.

## 5. Đặt file

- Bảng đầy đủ "loại file → chỗ đặt": [docs/architecture.md](docs/architecture.md#đặt-file-ở-đâu). Không tạo thư mục mới ở root.
- Script, tài liệu, ảnh xem trước của một kênh nằm trong `projects/<kênh>/` (`scripts/`, `docs/`, `audit/`), không đặt ở `scripts/` hay `docs/` của root.
- Kết quả một lượt chạy cấp workspace ghi vào `audit/runs/<YYYY-MM-DD>_<kênh|global>_<task>/` (lấy bằng `get_run_dir()` trong `scripts/studio_paths.py`), báo cáo vào `audit/reports/`. Không ghi thẳng ra root `audit/`. File tạm để ngoài repo.
- Không ghi cứng đường dẫn ổ đĩa trong mã; tính từ vị trí file.
- Kế thừa giữa kênh, blueprint và kho tri thức dùng manifest + khóa SHA-256, không dùng symlink. `origin.lock.json` tách hẳn khỏi `skills-lock.json`.
- **Secret:** không mở, in hay chép nội dung `.env`, `.env.*`, `config/*.local.json`, file khóa hoặc cookie, kể cả qua lệnh shell hay script. Cần biết có biến nào thì xem `.env.example` và `config/llm_providers.example.json`. Thêm loại secret mới thì khai báo ở cả `.gitignore` và `permissions.deny` trong `.claude/settings.json`.
- Dọn dẹp bằng skill `repo-hygiene`, không tự xóa file trong `audit/`.

## 6. Skill

- Danh sách, nguồn và tên cũ: [docs/skills.md](docs/skills.md). Cách nhóm thành gói: [blueprints/README.md](blueprints/README.md#gói-skill-skillpacks).
- Không sửa tay skill cài ngoài (xem cột *Nguồn* trong `docs/skills.md`). Tùy biến cho Huế đặt trong skill `hue-*`, `tiktok-hook-deconstructor` hoặc `references/` của chúng.
- Skill domain chỉ giữ phần khác framework chung; sửa quy trình chung thì sửa ở `blueprints/<bp>/skills/`.
- Mỗi skill thuộc đúng một gói trong `blueprints/_shared/context-registry.json`.
- Sửa ở `.agents/skills/`, rồi chạy `python scripts/validate_workspace.py --sync` để chép sang `.claude/skills/`. Cập nhật Three.js hoặc Remotion bằng `npx skills` xong thì chạy `python scripts/bundle_skills.py`.

## 7. Kiểm tra trước khi báo xong

| Đã sửa | Chạy |
| :--- | :--- |
| Skill, rule, tài liệu, cấu trúc thư mục | `python scripts/validate_workspace.py` |
| Blueprint, knowledge, manifest | `python scripts/channel_ctl.py sync --channel <id>`, rồi `doctor` |
| `core/`, `packs/`, `themes/`, `video/` | `pnpm check:all` và `pnpm test:core` |
| Một tập `hue-3d` | `python projects/hue-3d/scripts/kiem_tap.py <ep> --soi`, xem ảnh, `--dat`, rồi `--ra` (skill `hue-3d-short`, mục 4) |
| Một tập kênh khác | QA theo skill của kênh |
