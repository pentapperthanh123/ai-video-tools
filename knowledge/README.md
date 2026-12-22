# `knowledge/` — kho tri thức

| Kho | Loại | Quyền ghi | Nội dung |
| :--- | :--- | :--- | :--- |
| [shared-production](shared-production/INDEX.md) | `shared` | (không ai, chỉ studio) | Kênh tham khảo, quy ước hook, giấy phép ảnh/âm thanh |
| [vn-hue-heritage](vn-hue-heritage/INDEX.md) | `domain` | `hue-3d` | Glossary Huế (bản sao có kiểm chứng), thực thể có cấu trúc, dữ kiện domain, chỉ dẫn giọng Huế; cung cấp skill `hue-reup-adapter`, `hue-voice-localizer`, `genre-comic-hue` |
| [_template-domain](_template-domain/INDEX.md) | `template` | (không ai) | Khung sạch cho tỉnh/chủ đề mới |

## Luật

- Mỗi kho có `knowledge.json` gồm: `id`, `kind`, `owners`, `tasks`, `skills`, `voice`, `files`, `externalRefs`, `provenance`, `aliases`. `channel_ctl.py doctor` kiểm tra mọi đường dẫn trong file này.
- Kênh mount kho qua `channel.manifest.json` → `parts.knowledge[]` với `access: "ro" | "rw"`. Chỉ kênh trong `owners` được mount `rw`.
- Kho riêng của một kênh đặt ở `projects/<channel>/knowledge/<kb>/`. Kênh khác **không** được trỏ vào đó (doctor báo lỗi).
- `references/` giữ nguyên để tương thích ngược. Các file đã có bản canonical ở đây được đánh dấu `deprecated_alias` trong `aliases` của kho tương ứng.
