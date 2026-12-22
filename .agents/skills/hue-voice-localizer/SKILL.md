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

Bản địa hóa nhịp nói và lớp từ địa phương Huế cho kịch bản video ngắn và bài mạng xã hội, giữ tiêu chuẩn tự nhiên và bảo toàn dữ kiện của `humanizer-vi`.

## Quy trình

1. **Xác định mức giọng & vai nói:**
   - Mặc định dùng **Level 2 (Huế nhẹ dễ nghe toàn quốc)** trừ khi người dùng chọn **Level 1 (Phổ thông ấm áp)** hoặc **Level 3 (Huế đậm)**. Xem chi tiết tại [voice-levels.md](references/voice-levels.md).
   - Chốt cố định 1 cặp xưng hô xuyên suốt (`mình – mọi người`, `tui – mấy bạn`, `em – anh chị`) phù hợp nhân vật dẫn.
2. **Đọc phối hợp với `humanizer-vi`:**
   - Áp dụng quy tắc kịch bản nói (`conversational.md`) và mạng xã hội (`social-writing.md`) của `humanizer-vi`: tháo câu dài, bỏ sáo ngữ AI, giữ nhịp bồi cuối câu tự nhiên, không xóa tiểu từ vùng miền.
3. **Điểm xuyết từ ngữ Huế có kiểm soát:**
   - Tra [hue-lexicon.md](references/hue-lexicon.md) để chọn từ đúng sắc thái (hỏi nhẹ, nhấn mức độ, rủ rê, cảm thán).
   - Chỉ đặt 1–2 dấu ấn Huế trong một cụm 2–3 câu; tránh nhồi dày đặc `mô, tê, răng, rứa` trong cùng một câu làm nghe như diễn kịch.
4. **Kiểm tra đọc thành tiếng (Read-aloud check):**
   - Đọc thử toàn bộ phần `[VO]`: mỗi câu có trôi trong một hơi không? Người nghe ở Hà Nội hay TP.HCM nghe một lần có hiểu ngay không?
   - Đối chiếu lại các con số, tên quán, địa chỉ, giá tiền và phủ định để chắc chắn không bị lệch nghĩa sau khi đổi giọng.

## Anti-goals

- Không tự biến văn bản nghiêm túc (thông báo sự cố, trích dẫn lịch sử trang trọng) thành giọng đùa cợt.
- Không nhồi phương ngữ gượng gạo hoặc giả giọng sai ngữ cảnh (`"rứa mô răng"` ghép bừa).
- Không tự thêm lời kêu gọi tương tác rập khuôn ở cuối video.
