---
name: hue-voice-localizer
description: >-
  Chỉnh sửa lời thoại (voice-over), caption và bình luận tiếng Việt sang giọng
  nói local Huế tự nhiên theo 3 mức độ, giữ sự rõ ràng và bảo toàn dữ kiện. Dùng
  sau khi có bản nháp kịch bản và phối hợp trực tiếp với humanizer-vi (đặc biệt
  conversational.md và social-writing.md).
  Chỉ dùng cho kênh mount kho tri thức vn-hue-heritage. Không dùng cho
  kênh vùng khác (dùng framework voice-localizer.framework.md + voice của
  kho domain), không dùng cho văn bản pháp lý/kỹ thuật hay để soát lỗi
  chính tả thuần (dùng grammar-checker-vi).
---

# Hue Voice Localizer

Mở rộng framework chung cho giọng Huế. **Đọc trước** [voice-localizer.framework.md](../../../blueprints/heritage-reup/skills/voice-localizer.framework.md): quy trình 4 bước, bước đọc thành tiếng và anti-goals nằm ở đó. File này chỉ ghi giá trị và luật riêng của Huế; khi khác nhau thì file này thắng.

## Giá trị cho placeholder

| Placeholder | Giá trị |
| :--- | :--- |
| `{{REGION}}` | Huế |
| `{{VOICE_LEVEL}}` | Mặc định **Level 2 (Huế nhẹ dễ nghe toàn quốc)**; Level 1 (Phổ thông ấm áp) hoặc Level 3 (Huế đậm) khi người dùng chọn |
| `{{PRONOUNS}}` | Một cặp hợp nhân vật dẫn: `mình – mọi người`, `tui – mấy bạn`, `em – anh chị` |
| `{{DIALECT_DOCS}}` | [voice-levels.md](references/voice-levels.md), [hue-lexicon.md](references/hue-lexicon.md) |

## Phần riêng của Huế

1. **Chọn từ:** tra [hue-lexicon.md](references/hue-lexicon.md) theo sắc thái (hỏi nhẹ, nhấn mức độ, rủ rê, cảm thán).
2. **Không nhồi:** tránh dồn `mô, tê, răng, rứa` trong cùng một câu, nghe như diễn kịch. Không ghép bừa kiểu `"rứa mô răng"`.
3. **Đọc thử:** người nghe ở Hà Nội hay TP.HCM nghe một lần phải hiểu ngay.
4. **Kênh `hue-3d`:** lời đọc dùng từ toàn dân, không dùng `chi, ni, rứa, mô`, theo mục 3 của skill `hue-3d-short`. Luật của kênh thắng Level 2 mặc định.
