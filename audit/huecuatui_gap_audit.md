# Kiểm toán khoảng trống `huecuatui` (Giai đoạn 0)

Ngày: 2026-12-22 · Phạm vi: đọc trực tiếp repo tại working tree hiện tại (nhánh `main`, HEAD `79ef9ba` + thay đổi chưa commit).

## 0. Trạng thái thực tế khác với giả định của brief

| Giả định trong brief | Thực tế trong working tree | Quyết định (đã hỏi người dùng) |
| :--- | :--- | :--- |
| Có 3 project `hue-history`, `hue-3d`, `_smoke_test` | Chỉ còn `projects/hue-3d/`. `projects/hue-history/` (873 file) và `projects/_smoke_test/` (51 file) đã bị xóa khỏi working tree, chưa commit; vẫn còn trong HEAD | **Giữ nguyên việc xóa.** Manifest của 2 kênh này đặt ở `channels/_archived/<id>/channel.manifest.json` (`status: archived`). Không tái tạo thư mục `projects/hue-history/` |
| `default_project = hue-history` | `config/studio.config.json` → `"default_project": "hue-3d"` | Giữ nguyên |
| Cần tạo mới `video-core-qa`, `video-audio-5layer` | Hai skill đã tồn tại trong `.agents/skills/` và `.claude/skills/`, đã nằm trong `CUSTOM_SKILLS` của `validate_workspace.py` | Bổ sung thay vì tạo lại (xem báo cáo nâng cấp) |
| 34 skills | 41 thư mục trong `.agents/skills/`, gồm 40 skill + `_legacy_redirects` | Ghi nhận |

Baseline trước khi sửa: `pnpm check:all` → **PASS** (boundaries, versions, schemas, fonts, typecheck video + portal, validate_workspace).

## 1. Chỗ đang hardcode `hue` / `hue-history`

### Mã chạy (ảnh hưởng hành vi)

| File | Nội dung | Mức độ |
| :--- | :--- | :--- |
| `scripts/synth_ui_sfx.py`, `scripts/package_dist_final.py`, `scripts/generate_voiceover.py`, `scripts/aggregate_micro_audit.py` | Shim `runpy.run_path("projects/hue-history/scripts/...")` | **Gãy** từ khi `projects/hue-history/` bị xóa. Chưa sửa ở lượt này (ngoài phạm vi, ghi vào báo cáo) |
| `scripts/migrate_hue_history.py` | Script di trú một lần, 19 chỗ `hue-history` | Lịch sử, không chạy lại |
| `apps/portal/server/workspace.mjs:504` | Nhãn stage `"Kịch bản Huế"` trong content pipeline | Chỉ là nhãn UI |
| `apps/portal/src/pages/DashboardPage.tsx:25` | `categories.find((c) => c.id === "hue-cua-tui")` làm category nổi bật | Có fallback `rootCategories[0]` |
| `apps/portal/src/constants/studio.ts:120` | Gợi ý prompt "kiểu Huế nhẹ" | Chỉ là text gợi ý |
| `scripts/new_content.py` | Docstring "Hue content", luôn ghi vào `content/01_inbox/` phẳng, không biết kênh nào | Gộp mọi kênh vào một inbox |
| `content/01_inbox/_template/brief.md` | Trụ cột, giọng, kênh tham khảo đều cố định cho Huế | Template không dùng lại được cho kênh khác |

### Tài liệu & rules (ảnh hưởng ngữ cảnh agent)

| File | Vấn đề |
| :--- | :--- |
| `.claude/rules/hue-local-voice.md` | `paths: content/**, references/**`: giọng Huế áp cho mọi content, kể cả kênh không phải Huế |
| `.claude/rules/reup-fact-safety.md` | Nguyên tắc chung nhưng ví dụ và glossary gắn Huế |
| `.claude/rules/tiktok-script-format.md` | `paths` chỉ khớp `content/03_scripts/**` phẳng, không khớp `content/<channel>/03_scripts/` |
| `AGENTS.md`, `GEMINI.md` | Toàn bộ quy trình viết cho Huế, chưa có bước nạp ngữ cảnh theo kênh |
| 3 custom skill Huế | `description` không có negative trigger, nên có thể kích hoạt cho kênh khác |
| `.agents/skills/video-core-qa/SKILL.md` | "Thêm kênh mới: copy `projects/_smoke_test/`", nhưng thư mục đó không còn |
| `scripts/validate_workspace.py` | Thông điệp `huecuatui`; `CUSTOM_SKILLS` cố định tên skill Huế (chấp nhận được) |
| `video/scripts/*.mjs` | Ví dụ trong comment dùng `hue-history` (vô hại) |

### Dữ liệu tri thức

- `references/hue-places-glossary.md` và `references/channels/*.md` nằm phẳng, không có manifest. Không có cách khai báo kênh nào được đọc kho nào.
- Dữ kiện khóa (`facts_lock.json`) và nhân vật (`entities.json`) nằm trong từng project. `hue-3d` mang chú thích "copy từ hue-history".

## 2. `core/` có import ngược sang `themes/`, `packs/`, `projects/` không?

**Không.**

- `python scripts/check_boundaries.py` → `BOUNDARY CHECK PASSED` (0 import ngược, 0 hardcode tên riêng, 0 đường dẫn ổ đĩa, 0 pixel cứng).
- Grep bổ sung cho import Python (`from projects …`, `import packs …`): 0 kết quả. Regex của `check_boundaries.py` chỉ bắt import có dấu nháy (TS/JS), nên chưa bao phủ import Python. Đã bổ sung trong `validate_workspace.py` (Giai đoạn 4).
- `core/paths.py` đọc dữ liệu `projects/<slug>/…` qua đường dẫn từ `config/studio.config.json`. Đây là truy cập dữ liệu, không phải import mã, nên hợp lệ.

## 3. `apps/portal/` lấy danh sách category/project từ đâu?

| Dữ liệu | Nguồn | Mã |
| :--- | :--- | :--- |
| Category | `config/categories.json` (đọc/ghi, giữ field lạ nhờ spread `...c` / `...cur`) | `server/workspace.mjs` `getCategories()` / `saveCategories()`; `server/api-router.mjs` POST/PUT `/api/categories` |
| Project | Quét `projects/*/project.config.json` | `server/workspace.mjs` `listProjectSlugs()` → `getProjectSummary()` |
| Liên kết project ↔ category | Field `category` trong `project.config.json` | `getEnrichedCategories()` |
| Pack/Theme | Quét `packs/*/pack.contract.ts`, `themes/*.ts` (regex) | `getCatalog()` |
| Content pipeline | Quét phẳng `content/{01_inbox,…,04_ready}/` | `getContentPipeline()` |
| Job | `ACTION_DEFS` cố định → `python scripts/studio.py …` | `server/job-runner.mjs` |

Hệ quả:

- POST tạo category mới không nhận `blueprintPath`. PUT giữ nguyên field cũ.
- Portal chưa có khái niệm blueprint, knowledge hay channel manifest.
- Content pipeline không phân biệt kênh.

## 4. Khoảng trống cần lấp (→ Giai đoạn 1–4)

1. Chưa có tầng `blueprints/` (preset theo danh mục) và `knowledge/` (kho tri thức có manifest).
2. Chưa có channel manifest nên không khai báo được kênh dùng theme/skill/voice/knowledge nào, theo chế độ `link/extend/fork`.
3. Chưa có lock nguồn gốc (`origin.lock.json`) tách khỏi `skills-lock.json`.
4. Agent không có cách nạp gọn đúng skill/rule/knowledge theo kênh × tác vụ, nên 40 skill được mô tả cùng lúc.
5. `new_content.py` và content pipeline chưa phân kênh, chưa nối `04_ready` sang `projects/<channel>/episodes/`.
6. `validate_workspace.py` chưa kiểm import Python của `core/`, chưa kiểm manifest/lock.
