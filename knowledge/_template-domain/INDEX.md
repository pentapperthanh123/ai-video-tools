# Mẫu kho tri thức domain (`_template-domain`)

Khung sạch để tạo kho cho một tỉnh hoặc chủ đề mới. **Không** chứa dữ kiện thật. Kênh mount trực tiếp mẫu này sẽ chỉ nhận placeholder, phù hợp cho kênh thử nghiệm.

## Tạo kho mới từ mẫu

1. Chép thư mục: `knowledge/_template-domain/` → `knowledge/<vung-hoac-chu-de>/`.
2. Sửa `knowledge.json`: đặt `id` trùng tên thư mục, điền `title`, `region`, và `owners` (kênh được quyền ghi).
3. Điền dần các file dưới đây **chỉ từ nguồn người dùng cung cấp**:

| File | Nội dung cần điền |
| :--- | :--- |
| [glossary.md](glossary.md) | Chuẩn viết hoa địa danh, món, thuật ngữ địa phương |
| [content-pillars.md](content-pillars.md) | 3–5 trụ cột nội dung và đối tượng người xem |
| [voice-notes.md](voice-notes.md) | Mức giọng, tiểu từ địa phương được dùng, giới hạn mật độ |
| [entities.json](entities.json) | Bản có cấu trúc của glossary |
| [pronunciation_dict.json](pronunciation_dict.json) | Cách đọc chữ viết tắt, tên riêng cho TTS |
| [facts/README.md](facts/README.md), [facts/facts.json](facts/facts.json) | Dữ kiện đã kiểm chứng dùng chung nhiều tập |

4. Mount vào kênh: `python scripts/channel_ctl.py new --id <slug> --blueprint <bp> --knowledge <kb-moi>,shared-production`.
5. Kiểm tra: `python scripts/channel_ctl.py doctor`.
