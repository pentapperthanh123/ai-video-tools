# Kho tri thức `shared-production`

Tri thức sản xuất **không gắn địa phương hay chủ đề nào**. Mọi kênh mount kho này ở chế độ `ro`. Muốn thêm luật riêng cho một vùng thì đặt vào kho domain của vùng đó (ví dụ `knowledge/vn-hue-heritage/`), không sửa kho này.

| File | Dùng khi | Nội dung |
| :--- | :--- | :--- |
| [reference-channels.md](reference-channels.md) | `research` | Danh mục kênh tham khảo cấu trúc, trỏ tới hồ sơ gốc ở `references/channels/` |
| [hook-conventions.md](hook-conventions.md) | `research`, `script` | Quy ước bóc hook 0–3 s, beat, retention anchor, cách kết, không chép nguyên văn |
| [open-media-licensing.md](open-media-licensing.md) | `visual`, `audio`, `qa` | Giấy phép ảnh/âm thanh chấp nhận được, trường ghi công bắt buộc |

Nguồn số liệu kỹ thuật (LUFS, true peak, safe zone, thời lượng) **không** chép vào đây. Đọc trực tiếp `config/qa_profiles.json`.

## Không thuộc kho này

- Địa danh, món ăn, nhân vật, mốc lịch sử: thuộc kho domain.
- Phương ngữ, mức giọng: thuộc phần `voice` của kênh và kho domain.
- Dữ kiện khóa theo tập: thuộc `projects/<channel>/data/facts_lock.json`.
