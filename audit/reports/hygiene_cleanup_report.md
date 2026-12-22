# Báo cáo vệ sinh workspace — 2026-12-22

> **Cập nhật cùng ngày, sau khi được duyệt:** 23 file (17 mục, 23,5 MB) đã khôi phục về `audit/`. Khu cách ly không còn file nào ngoài `manifest.json`. Hai kênh thử `_test_clone_dn`, `_test_new_3d` đã xóa. Trong `audit/video_qa/`, 969 khung hình và ảnh phủ đã bỏ theo dõi khỏi Git (vẫn còn trên đĩa): [video_qa_classification.md](video_qa_classification.md). `references/` để nguyên, xử lý ở commit riêng.

Lượt dọn đầu tiên đã chuyển 17 mục trong `audit/` vào `audit/_quarantine/2026-12-22/`. Cả 23 file đều đang được Git theo dõi, trái với quy tắc hiện tại (không chuyển file tracked nếu thiếu `--include-tracked`), nên đã được trả về chỗ cũ.

## 1. Từng cách ly, nay đã khôi phục

| Mục | Dung lượng | Lý do |
|---|---|---|
| `before_ep01_stills/` (7 ảnh) | 20,8 MB | Ảnh trước khi sửa |
| `before_after_logic_fix.png` | 2,7 MB | Ảnh so sánh của đợt sửa đã xong |
| `benchmark_smoke.log`, `ep04_attribution_fix.log` | 85 KB | Log tạm. `core_refactor_report.md` có nhắc tên `benchmark_smoke.log`; số liệu đã nằm trong báo cáo đó |
| `spatial_audit_BEFORE.json` | 10 KB | Số đo trước khi sửa |
| `jobs_fix_wave2..10.json` (9 file) | 14 KB | Job render một lần, mọi đường dẫn trỏ tới `f:\huecuatui` |
| `regen_state_ep01_logic.json`, `pipeline_state.json` | 3 KB | State cũ, mọi bước đều `done` |
| `archive_timestamp.txt` | 17 byte | Mốc của `_archive_before_micro_refactor/`, thư mục không còn trong workspace |

## 2. Giữ lại vì còn được tham chiếu

| Mục | Nơi đang dùng |
|---|---|
| `portal_jobs.json`, `agent_prompts/` | `apps/portal/server/job-runner.mjs:8`, `agent-service.mjs:9` |
| `pack_list.json` | `scripts/studio.py:145` |
| `refactor_moves.json` | `scripts/migrate_hue_history.py:24`, `scripts/rollback_core_refactor.py:23` |
| `core_refactor_state.json` | `scripts/_refactor_state.py:5` |
| `regen_state.json` | `AGENTS.md:49`, skill `genre-comic-hue` |
| `audit_report.md`, `migration_plan.json`, `micro_subagent_brief.md`, `contact_sheet_BEFORE.png`, `contact_sheet_AFTER_ep01..04.png` | skill `genre-comic-hue` |
| `before_after_pairs.json`, `asset_manifest_report.json` | script trong `genre-comic-hue/scripts/` |
| `audio_qa_report.json` | tài liệu của `genre-comic-hue` và `video-audio-5layer` |
| `core_refactor_report.md` | `_legacy_redirects/README.md` |
| `dom_geometry_*.json`, `spatial_qa_*.json` (27 file) | `core/qa/layout_logic_qa.py:496-497` dùng mẫu tên này, xem mục 5 |
| `gates/`, `refactor_golden_after/` | Không có code đọc. Giữ vì là bằng chứng và golden baseline, dẫn trong `core_refactor_report.md` |

Hai điểm khác với danh sách gợi ý ban đầu:

- `contact_sheet_AFTER_ep01.png` và `contact_sheet_ep01_AFTER.png` **không phải bản trùng**. Khác SHA-256 và khác hình: bản sau có trụ cầu cao, thẻ trích dẫn có ảnh đại diện và mèo ở mép dưới khung.
- Trong `audit/` có 65 nhóm file trùng byte (thừa 184 MB). 56 nhóm nằm trong `refactor_golden_after/`, nơi ảnh trước và sau **phải** trùng nhau thì phép so mới đạt; 8 nhóm là khung hình trích từ video trong `video_qa/`. Ở root chỉ có một cặp: `spatial_qa_report.json` = `spatial_qa_ep08.json`.

## 3. Kết quả cũ, chưa di chuyển (`ARCHIVE_RUN`)

17 mục, 4,0 MB, không có tham chiếu. Theo quy tắc mới chúng chia làm ba nhóm:

| Nhóm | Mục | Công cụ xử lý |
|---|---|---|
| Chưa track Git (3) | `huecuatui_gap_audit.md`, `huecuatui_upgrade_report.md`, `ref_deconstructor_report.md` | Nén được ngay |
| Đang track Git (13) | 9 `*_beat_sheet.md`, `contact_sheet_ep01_AFTER.png`, `micro_status.md`, `refactor_before_after_hue.png`, `refactor_inventory.json` | Cần `--include-tracked` |
| Được bảo vệ (1) | `ref_lab_sample/` | Giữ, vì bên trong có `SKILL.md` mẫu |

Nén cả hai nhóm đầu vào `audit/archive/<ngày>/` (bản gốc chuyển sang quarantine, không xóa):

```bash
python scripts/cleanup_workspace.py scan --scope audit_flat --include-tracked
python scripts/cleanup_workspace.py apply --plan audit/reports/cleanup_plan_latest.json --mode archive_zip --include-tracked
```

## 4. Cần bạn quyết định (`MANUAL_REVIEW`)

| Mục | Dung lượng | Tình trạng |
|---|---|---|
| `video_qa/` | 507,9 MB | QA video của 14 bản dựng `hue-history`. Code hiện ghi vào `projects/<kênh>/audit/video_qa/`, không đọc bản ở root. Mã nguồn kênh này đã gỡ khỏi working tree, nên đây là bộ bằng chứng QA duy nhất còn thấy ngoài Git. Thư mục `frames/` lẫn khung của các lần dựng cũ (xem ghi chú dưới bảng) |
| `cartoon3d_rebuild_state.json`, `cartoon3d_agent_brief.md` | 9 KB | Không có tham chiếu, nhưng là checkpoint của việc **chưa xong**: P2 và P3 còn `in_progress`, P4 còn 12 tập `pending`. Nên chuyển sang `projects/hue-3d/audit/` |
| `projects/_test_clone_dn`, `projects/_test_new_3d` và hai thư mục cùng tên trong `content/` | nhỏ | Đã xóa ngày 2026-12-22 sau khi được duyệt |
| `content/hue-3d/02_research/_test-ref-ep01` | khoảng 74 MB | Mẫu của Reference Lab; phần nặng (`raw/`) không commit |

**Khung hình cũ trong `video_qa/`:** các thư mục `frames/` có nhiều hơn số khung ghi trong `qa_metrics.json` tổng cộng 503 file, vì `video_qa_probe.py` không dọn khung của lần chạy trước (nay đã sửa cho các lần chạy sau). Ví dụ `ep10` còn 6 khung trắng trơn, có khung ở giây 56 trong khi video dài 51,7 s. Đừng dùng các khung này để kết luận về bản cuối.

**File nặng đã commit trong `audit/`:** 1.221 file, 923,9 MB (PNG 503 MB, JPG 420 MB), chủ yếu là `video_qa/` 507,9 MB và `refactor_golden_after/` 380,1 MB. Kho `.git` hiện 1,15 GB. `git rm --cached` chỉ ngăn file đi tiếp vào các commit sau; muốn `.git` nhỏ lại phải viết lại lịch sử. Tôi chưa chạy lệnh nào trong hai việc này.

**File rác khác trong repo:** không có `*.tmp`, `*.bak`, `*.part`, `.pytest_cache/`. Có vài `__pycache__/` (Git đã bỏ qua) và `projects/hue-3d/audit/render_ep01.log`.

## 4b. Hợp đồng thư mục song song (đề xuất, chưa áp dụng)

Bốn thư mục giữ nguyên vị trí ở lượt này.

| Dữ liệu | Nguồn sự thật | Vai trò của thư mục còn lại |
|---|---|---|
| Kênh đang chạy: mã, dữ liệu, manifest | `projects/<kênh>/` | `channels/` không được chứa kênh này |
| Kênh đã gỡ mã nguồn | `channels/_archived/<kênh>/` | Chỉ manifest, lock và overrides, dùng làm nguồn clone. Đưa kênh trở lại `projects/` thì gỡ bản ở đây |
| Kiến thức vùng, giọng, công thức dùng chung | `knowledge/<kho>/` | `references/` không nhận file mới |
| Hồ sơ kênh tham khảo | Hiện tại `references/channels/`; đích đến `knowledge/shared-production/channels/` | Kho `shared-production` đang trỏ sang `references/` |

Hiện trạng:

- `channels/` và `projects/` không có kênh nào trùng nhau. `channel_ctl.py`, Portal và `export_schemas.py` đọc cả hai nơi.
- `references/hue-places-glossary.md` trùng byte với `knowledge/vn-hue-heritage/places-glossary.md`. Kho tri thức đã ghi bản cũ là `deprecated_alias`, nhưng `.claude/rules/reup-fact-safety.md` và skill `hue-reup-adapter` vẫn trỏ vào bản cũ.

Cách ghi alias vào `config/studio.config.json`:

```json
"path_aliases": {
  "references/hue-places-glossary.md": "knowledge/vn-hue-heritage/places-glossary.md",
  "references/channels": "knowledge/shared-production/channels"
}
```

- Khóa là đường dẫn cũ, giá trị là nguồn sự thật. Alias chỉ dùng để đọc; mọi chỗ ghi phải dùng đường dẫn mới.
- `StudioConfig` không cấm khóa lạ, nên thêm khối này không làm gãy `export_schemas --check`.
- Tôi **chưa ghi** khối này vào file cấu hình: chưa có code nào đọc nó, và dòng thứ hai trỏ tới thư mục chưa tồn tại.

Thứ tự áp dụng khi bạn đồng ý:

1. Chuyển 2 hồ sơ kênh sang `knowledge/shared-production/channels/`, sửa `knowledge.json`.
2. Ghi `path_aliases`; cho `channel_ctl.py doctor` kiểm tra đích của alias có tồn tại.
3. Đổi đường dẫn trong rule và 2 skill (`hue-reup-adapter`, `tiktok-hook-deconstructor`).
4. Khi quét không còn tham chiếu, cách ly `references/`.

## 5. TODO: nơi còn ghi hoặc hướng dẫn ghi ra root `audit/`

| Nơi | File | Việc cần làm |
|---|---|---|
| `scripts/studio.py:145` | `pack_list.json` | File hệ thống, đã cho phép trong `rootAllow` |
| `job-runner.mjs:8`, `agent-service.mjs:9` | `portal_jobs.json`, `agent_prompts/` | Trạng thái Portal; nên chuyển sang `audit/state/` khi sửa Portal |
| `genre-comic-hue/scripts/asset_manifest_check.py:94` | `asset_manifest_report.json` | Mặc định `--out` ghi ra `audit/` theo thư mục đang đứng; đổi sang `audit/runs/…` |
| Ví dụ lệnh trong `genre-comic-hue` (`render_contact_sheet.py`, `beat_sheet_from_srt.py`, `layout_gap_check.py`, `fetch_archive_assets.py`, `SKILL.md`) | contact sheet, beat sheet, layout | Sửa ví dụ sang `audit/runs/<YYYY-MM-DD_slug>/` |

`layout_logic_qa.py`, `video_qa_probe.py` và `inspect-geometry.mjs` **không** ghi ra root: mặc định của chúng là `projects/<kênh>/audit/`. Các `dom_geometry_*` và `spatial_qa_*` ở root có từ trước khi tách project. Công cụ vẫn giữ chúng vì trùng mẫu tên; sau khi bạn đồng ý có thể gom vào `audit/archive/`.

## 6. Công cụ

**`scripts/cleanup_workspace.py`** đọc phạm vi quét từ `config/hygiene_rules.json` → `targets[]`: `audit_flat`, `audit_runs`, `research_raw`, `python_cache`, `temp_logs`, `test_leftovers`.

| Cần làm | Lệnh |
|---|---|
| Quét tất cả | `pnpm clean:scan` |
| Quét hẹp | `python scripts/cleanup_workspace.py scan --scope audit_runs,temp_logs --channel hue-3d` |
| Cách ly theo plan | `pnpm clean:quarantine` |
| Nén lượt chạy cũ | `python scripts/cleanup_workspace.py apply --plan <json> --mode archive_zip --keep-runs 3` |
| Kiểm tra ngưỡng | `pnpm clean:check` |

Các lớp chặn, override của kênh không tắt được:

- `PINNED`: có file `.keep` trong mục đó, bên dưới, hoặc ở thư mục cha.
- `PROTECTED`: khớp `protected` (mã nguồn, manifest, lock, `.env`, `knowledge/`, dữ liệu và tài sản của kênh).
- `REFERENCED`: code, rule, skill hoặc file kênh còn nhắc tới.
- `GIT_TRACKED`: cần `--include-tracked` ở cả `scan` lẫn `apply`. Không đọc được Git thì công cụ dừng, không đoán.
- `SKIPPED_LOCKED`: file đang bị chương trình khác giữ (WinError 5, 32, 33); công cụ ghi lại và chạy tiếp.

Ba lựa chọn thiết kế nên biết:

- `archive_zip` không xóa bản gốc: ZIP được đọc lại để so SHA-256, rồi bản gốc sang quarantine. Chỉ purge kèm `--confirm` mới xóa.
- `keep_last_runs` tính riêng cho từng kênh; các lượt `global` là một nhóm.
- Glob trong override chỉ tính từ `projects/<kênh>/` và `content/<kênh>/`, và luôn có hiệu lực kể cả khi không truyền `--channel`.

**`scripts/studio_paths.py`** là nơi duy nhất quyết định đường dẫn output: `get_run_dir(task, channel)`, `get_quarantine_dir()`, `get_archive_dir()`, `get_reports_dir()`.

Ngoài ra: skill `repo-hygiene` (`.agents/` và `.claude/`), quy định output trong `AGENTS.md` mục 5, các dòng mới trong `.gitignore` (dòng cũ giữ nguyên), `validate_workspace.py` in `WARN [hygiene]` mà không làm gãy build.

## 7. Kiểm chứng

| Lệnh | Kết quả |
|---|---|
| `python -m unittest scripts.tests.test_cleanup_workspace` | 16/16 đạt, gồm: khôi phục, khôi phục từ ZIP sau khi purge, file bị khóa trên Windows, file tracked, `.keep`, override cố nới lỏng, đường dẫn độc hại |
| `python scripts/validate_workspace.py --sync` | exit 0, 2 cảnh báo vệ sinh |
| `pnpm typecheck` | exit 0 |
| `pnpm check:all` | exit 0 |

Chưa di chuyển thêm file nào bằng bản công cụ mới; trên repo thật tôi chỉ chạy `scan`, `check-budget` và `apply --dry-run`. `skills-lock.json` không đổi.
