---
name: repo-hygiene
description: >-
  Dọn artifact của workspace bằng scripts/cleanup_workspace.py: phân loại file trong audit/, quét tham chiếu,
  cách ly (quarantine) log, snapshot, state cũ và bản trùng, khôi phục theo manifest, kiểm tra ngưỡng vệ sinh; kèm quy
  định nơi đặt output QA/contact sheet/DOM dump/log của mọi agent. Dùng khi người dùng muốn dọn rác, dọn audit/, tìm
  file trùng hoặc file mồ côi, khi validate_workspace.py báo WARN [hygiene], hoặc khi cần chọn chỗ ghi kết quả một
  lượt chạy. Không dùng để refactor hay xóa code, không xóa dữ liệu trong content/ hoặc projects/, không sửa
  knowledge/, không gộp thư mục gốc, không gỡ file khỏi lịch sử Git.
---

# Repo Hygiene

Mọi thao tác đi qua `scripts/cleanup_workspace.py`. Không tự `rm`, `mv` hay `git rm` file trong `audit/`.
Phạm vi quét, phân loại, số lượt chạy giữ lại và ngưỡng nằm ở `config/hygiene_rules.json` → `targets[]`.

| Scope | Quét gì | Hành động |
| :--- | :--- | :--- |
| `audit_flat` | mục ngay dưới `audit/` | theo `class_rules` |
| `audit_runs` | `audit/runs/*`, giữ N lượt mới nhất cho mỗi kênh | `archive_zip` |
| `research_raw` | video nguồn của Reference Lab | chỉ báo cáo |
| `python_cache` | `__pycache__`, `.pytest_cache` | `quarantine` |
| `temp_logs` | `*.log`, `*.tmp`, `*.bak` rơi vãi | `quarantine` |
| `test_leftovers` | kênh `_test*` còn sót | chỉ báo cáo |

Thu hẹp phạm vi bằng `--scope <id,…>` và `--channel <slug>` (dùng được với `scan`, `apply`, `check-budget`).

## Quy trình dọn

1. **Quét** (chỉ đọc, ghi plan vào `audit/reports/cleanup_plan_latest.json`):
   ```bash
   pnpm clean:scan
   ```
2. **Đọc kết quả.** Với từng mục `→ quarantine`, mở file ra xem trước khi đồng ý:
   - `REFERENCED`: còn code, rule hoặc skill nhắc tới; công cụ không di chuyển.
   - `GIT_TRACKED`: file đang được Git track. Chỉ thêm `--include-tracked` (ở cả `scan` lẫn `apply`) khi người dùng
     đồng ý, vì `git status` sẽ báo file đó đã xóa.
   - `PINNED`: thư mục có file `.keep`. `PROTECTED`: khớp danh sách `protected`. `SKIPPED_LOCKED`: đang bị chương trình
     khác mở; đóng chương trình đó rồi quét lại.
   - `ORPHAN` không đồng nghĩa với rác. File state còn bước `pending`/`in_progress` là việc dở dang: đặt
     file `.keep` vào thư mục đó, hoặc thêm quy tắc `MANUAL_REVIEW` vào `class_rules`, rồi quét lại.
   - `MANUAL_REVIEW`: báo người dùng, không tự xử lý.
3. **Cách ly.** File được chuyển vào `audit/_quarantine/<YYYY-MM-DD>/`, giữ đường dẫn tương đối, kèm `manifest.json`:
   ```bash
   pnpm clean:quarantine
   ```
   Công cụ quét lại lúc chạy và bỏ qua mục đã đổi nội dung hoặc vừa có tham chiếu mới.
4. **Kiểm tra** `python scripts/validate_workspace.py` và `pnpm typecheck`. Có lỗi thì khôi phục bằng lệnh in ở cuối bước 3:
   ```bash
   python scripts/cleanup_workspace.py restore --manifest audit/_quarantine/<YYYY-MM-DD>/manifest.json
   ```
5. **Xóa vĩnh viễn** chỉ khi người dùng xác nhận rõ trong lượt chat hiện tại. Trước khi hỏi, nêu dung lượng và những mục
   có `tracked_files: 0` (manifest cũ: `gitTracked: 0`), vì chúng không lấy lại được từ Git:
   ```bash
   python scripts/cleanup_workspace.py apply --purge-quarantine-older-than <days> --confirm
   ```

Gom kết quả cũ: `apply --plan <json> --mode archive_zip [--keep-runs N]` nén mục `ARCHIVE_RUN` vào `audit/archive/<ngày>/`,
đọc lại ZIP để so SHA-256, rồi chuyển bản gốc vào quarantine. ZIP có manifest riêng và tự khôi phục được sau khi purge.

## Quy tắc riêng của kênh

Đặt `hygiene.override.json` ở `blueprints/<bp>/` (mọi kênh kế thừa blueprint) hoặc `projects/<kênh>/`:

```json
{
  "schemaVersion": "1.0",
  "protected": ["audit/preview/**"],
  "targets": [{ "id": "temp_logs", "globs": ["audit/dump_*.txt"], "exclude_globs": ["audit/dump_final.txt"] }]
}
```

- Glob tính từ `projects/<kênh>/` và `content/<kênh>/`; không với ra ngoài kênh được.
- `action`, `keep_last_runs`, `max_total_mb`, `require_orphan_check` chỉ được siết chặt hơn. Nới lỏng, khóa lạ hoặc target
  lạ thì công cụ báo lỗi và dừng.
- Override luôn có hiệu lực, kể cả khi không truyền `--channel`.

## Nơi đặt output (áp dụng cho mọi agent, mọi tác vụ)

| Loại | Chỗ đặt |
| :--- | :--- |
| Kết quả một lượt chạy cấp workspace: QA, contact sheet, DOM dump, log, ảnh so sánh | `audit/runs/<YYYY-MM-DD>_<kênh hoặc global>_<task>/` (không commit) |
| Báo cáo cho người đọc | `audit/reports/<slug>.md` |
| QA của một kênh | `projects/<kênh>/audit/` (mặc định của `studio.py qa-*`) |
| File tạm khi làm việc | thư mục tạm của phiên, không đặt trong repo |

- Lấy đường dẫn từ một chỗ, không tự ghép chuỗi:
  ```python
  from studio_paths import get_run_dir, get_quarantine_dir
  out = get_run_dir("layout-qa", channel="<kênh>")
  ```
  ```bash
  python scripts/studio_paths.py run-dir --task layout-qa --channel <kênh>
  ```
- Không ghi file mới ra thẳng root `audit/`. File hệ thống được phép ở đó là các mục `KEEP_ACTIVE` trong `class_rules`.
- Khi chạy script có `--out` hoặc `--out-dir` cho việc cấp workspace, truyền đường dẫn trong `audit/runs/…`.
- Cuối tác vụ: xóa kênh và thư mục `_test_*` do chính mình tạo, rồi chạy `pnpm clean:check`.
