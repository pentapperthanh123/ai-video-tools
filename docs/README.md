# Mục lục tài liệu

Mỗi chủ đề có một nơi ghi chính. Chỗ khác chỉ dẫn link, không chép lại.

| Chủ đề | Tài liệu |
| :--- | :--- |
| Kiến trúc, kênh, nơi đặt file | [architecture.md](architecture.md) |
| Quy trình nội dung, Reference Lab | [content-pipeline.md](content-pipeline.md) |
| Skill: danh sách, cài ngoài, tên cũ | [skills.md](skills.md) |
| Gói skill, blueprint, chế độ link/extend/fork | [../blueprints/README.md](../blueprints/README.md) |
| Kho tri thức | [../knowledge/README.md](../knowledge/README.md) |
| Lệnh cấp workspace | [../scripts/README.md](../scripts/README.md) |
| Thêm loại hình, giọng đọc, dạng kịch bản | [../core/EXTENDING.md](../core/EXTENDING.md) |
| Engine host Remotion | [../video/README.md](../video/README.md) |
| Máy chủ giọng đọc | [../apps/voice/README.md](../apps/voice/README.md) |
| Kênh `hue-3d` | [../projects/hue-3d/README.md](../projects/hue-3d/README.md) |
| Quy tắc cho AI agent | [../AGENTS.md](../AGENTS.md), [../CLAUDE.md](../CLAUDE.md), [../GEMINI.md](../GEMINI.md) |

## Quy ước viết tài liệu

- `docs/` chỉ chứa tài liệu cấp workspace. Tài liệu của một kênh đặt ở `projects/<kênh>/docs/`, của một module đặt ở `README.md` trong module đó.
- Tên file mới: chữ thường, không dấu, nối bằng gạch ngang.
- Báo cáo của một đợt việc không phải tài liệu: đặt ở `audit/reports/`.
- Link dùng đường dẫn tương đối. `python scripts/validate_workspace.py` báo lỗi khi link gãy.
