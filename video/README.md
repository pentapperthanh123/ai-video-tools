# `video/` — engine host Remotion

Nơi duy nhất cài và ghim phiên bản Remotion. Thư mục này không chứa mã của kênh: mã nằm ở `core/`, `packs/`, `themes/`, `projects/<kênh>/src/`, và được nạp qua `scripts/studio-env.mjs`.

| Đường dẫn | Vai trò |
| :--- | :--- |
| `src/index.ts`, `src/Root.tsx` | Entry và danh sách composition |
| `src/projects.generated.ts`, `src/packs.generated.ts` | Sinh bằng `python scripts/studio.py build-pack-list`, không sửa tay |
| `src/pack-demos/` | Composition demo của từng pack |
| `scripts/render-*.mjs` | Render still, video, job, demo pack (thường gọi qua `studio.py`) |
| `scripts/golden-frames.mjs` | Xuất khung PNG để soi hoặc so sánh |
| `scripts/inspect-geometry.mjs` | Đo hình học DOM cho QA layout |
| `scripts/verify-fonts.mjs` | Kiểm font tiếng Việt (`pnpm check:fonts`) |

```powershell
pnpm studio -- hue-3d       # mở Remotion Studio, chạy từ root
pnpm video:typecheck
```

- Mỗi kênh có thư mục public riêng (`projects/<kênh>/assets/public/`); không có `video/public/`. Chọn kênh bằng `--project` hoặc biến `STUDIO_PROJECT`.
- Mọi gói `remotion`, `@remotion/*` ghim cùng một phiên bản chính xác, kiểm bằng `pnpm check:versions`.
