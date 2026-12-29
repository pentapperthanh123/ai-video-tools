# Huế Của Tui (`huecuatui`)

Workspace sản xuất video ngắn (TikTok, Reels, Shorts) về Huế: từ ý tưởng, kịch bản, giọng đọc tới dựng hình bằng code (Remotion + Three.js), QA và đóng gói. Một lõi dùng chung phục vụ nhiều kênh; kênh đang chạy là [`hue-3d`](projects/hue-3d/README.md).

## Bắt đầu nhanh

```powershell
pnpm install                # cài dependency cho cả workspace
pnpm start                  # Portal quản lý + Remotion Studio, kênh mặc định
pnpm check:all              # chạy mọi kiểm tra trước khi commit
```

| Muốn làm | Lệnh |
| :--- | :--- |
| Chỉ mở Portal (http://127.0.0.1:4173) | `pnpm portal` |
| Chỉ mở Remotion Studio của một kênh | `pnpm studio -- hue-3d` |
| Chạy máy chủ giọng đọc | `pnpm voice` |
| Tạo item nội dung mới | `python scripts/new_content.py --channel hue-3d --slug <slug>` |
| Render, trộn tiếng, QA một tập | `python scripts/studio.py <render\|mix\|qa-video\|qa-audio> --project hue-3d --ep <ep>` |

Cần Node (`^18.18`, `^20.9` hoặc `>=21.1`), pnpm 9 trở lên, Python và FFmpeg trong `PATH`.

## Thư mục chính

| Thư mục | Chứa gì |
| :--- | :--- |
| `projects/` | Mã, dữ liệu, tài sản của từng kênh |
| `content/` | Ý tưởng, nghiên cứu, kịch bản trước khi dựng |
| `core/`, `themes/`, `packs/` | Lõi dùng chung, giao diện, loại hình video |
| `video/` | Engine host Remotion |
| `apps/` | Portal quản lý và máy chủ giọng đọc |
| `blueprints/`, `knowledge/` | Preset theo loại kênh và kho tri thức |
| `scripts/`, `config/` | Lệnh cấp workspace và cấu hình |
| `docs/` | Tài liệu |

## Tài liệu

Mục lục đầy đủ: [docs/README.md](docs/README.md). Hay dùng nhất:

- [Kiến trúc và chỗ đặt file](docs/architecture.md)
- [Quy trình nội dung và Reference Lab](docs/content-pipeline.md)
- [Danh sách skill](docs/skills.md)
- [Các lệnh trong `scripts/`](scripts/README.md)

AI agent đọc [AGENTS.md](AGENTS.md) trước khi làm việc.
