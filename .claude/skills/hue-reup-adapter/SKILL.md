---
name: hue-reup-adapter
description: >-
  Chuyển thể (reup/remix) blueprint, transcript hoặc ý tưởng video ngắn từ địa
  phương khác hoặc nguồn nước ngoài thành kịch bản video bản địa hóa cho Huế.
  Dùng khi cần viết kịch bản quay dựng về ẩm thực, quán xá, góc chill, văn hóa
  hoặc đời sống ở Huế mà vẫn bảo toàn sự thật và không đạo văn.
  Chỉ dùng cho kênh mount kho tri thức vn-hue-heritage (hue-3d,
  hue-history). Không dùng cho kênh tỉnh/chủ đề khác (dùng framework
  blueprints/heritage-reup/skills/reup-adapter.framework.md + kho domain
  của kênh đó), không dùng cho dựng hình 3D, âm thanh hay QA kỹ thuật.
---

# Hue Reup Adapter

Mở rộng framework chung cho bối cảnh Huế. **Đọc trước** [reup-adapter.framework.md](../../../blueprints/heritage-reup/skills/reup-adapter.framework.md): quy trình 5 bước, Fact Gate, bảng kịch bản 4 cột và anti-goals nằm ở đó. File này chỉ ghi giá trị và luật riêng của Huế; khi khác nhau thì file này thắng.

## Giá trị cho placeholder

| Placeholder | Giá trị |
| :--- | :--- |
| `{{REGION}}` | Huế |
| `{{KNOWLEDGE_INDEX}}` | `knowledge/vn-hue-heritage/INDEX.md` |
| `{{CONTENT_PILLARS}}` | [hue-context-guide.md](references/hue-context-guide.md) |
| `{{VOICE_LEVEL}}` | Theo `voice.level` của kênh và brief (`Level 1/2/3`) |

## Phần riêng của Huế

1. **Trụ cột nội dung:** Ẩm thực hẻm, Cà phê/Góc chill, Di sản/Kể chuyện, Đời sống mùa mưa-nắng, Mẹo đi Huế.
2. **Người xem:** người Huế tại chỗ, sinh viên/người sống ở Huế, hoặc khách du lịch. Chốt một nhóm trước khi viết.
3. **Fact Gate:** ngoài brief, chỉ lấy tên và chính tả từ `knowledge/vn-hue-heritage/places-glossary.md`. Quán ăn, số nhà, giá tiền, trải nghiệm không có nguồn thì đặt `[CẦN XÁC MINH: ...]` để người sản xuất điền sau khi khảo sát.
4. **Mở bài phải tránh:** *"Chào mừng mọi người đến với Huế mộng mơ"*, *"Top 5 quán ngon nhất Huế"*.
5. **Chuyển bước:** VO và caption qua skill `hue-voice-localizer` (thay cho framework `voice-localizer`) + `humanizer-vi`.
