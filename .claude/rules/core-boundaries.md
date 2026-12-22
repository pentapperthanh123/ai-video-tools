---
paths:
  - "core/**"
  - "video/**"
  - "apps/portal/**"
---

# Ranh giới lõi (core / engine host / portal)

1. **`core/` không import ngược:** không import `themes/`, `packs/`, `projects/` (TS: `@themes`, `@packs`, `@projects`, `../projects/…`; Python: `from projects…`, `import packs…`). Kiểm bằng `python scripts/check_boundaries.py` và `python scripts/validate_workspace.py`.
2. **Không dữ kiện kênh trong lõi:** không tên riêng địa danh hay nhân vật, không slug kênh (`hue-*`), không đường dẫn ổ đĩa. Dữ kiện đặt ở `projects/<slug>/data/` hoặc `knowledge/<kb>/`.
3. **Không pixel cứng trong `core/` và `packs/`:** vị trí là tỉ lệ 0–1 của container.
4. **`video/` là engine host:** Remotion pin cứng (không `^`). Project đăng ký qua `video/src/projects.generated.ts`, sinh bằng `python scripts/studio.py build-pack-list`, không sửa tay.
5. **Portal (`apps/portal/`):**
   - Chỉ đọc/ghi qua `server/*.mjs`.
   - Category lấy từ `config/categories.json`; khi ghi phải giữ field lạ như `blueprintPath`.
   - Metadata kênh lấy từ `projects/<slug>/channel.manifest.json` và `channel/resolved.json`, không tự suy luận.
   - Mọi job chạy script phải đi qua `ACTION_DEFS` và kiểm slug bằng `isSafeSlug`.
6. **Contracts:**
   - Đổi `core/contracts/models.py` thì phải chạy `python -m core.contracts.export_schemas` rồi `--check`.
   - Bản TS/Zod tương ứng nằm trong `core/contracts/*.ts`.
7. **Lệnh không được đổi tên:** `pnpm start`, `pnpm portal`, `pnpm studio`, `pnpm portal:build`, `pnpm typecheck`, `pnpm check:all`.
