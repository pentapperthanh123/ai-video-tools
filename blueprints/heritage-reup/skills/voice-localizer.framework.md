# Framework: Voice Localizer (tổng quát)

Đưa VO, caption và bình luận về giọng địa phương **{{REGION}}** tự nhiên, theo 3 mức, giữ rõ nghĩa và giữ nguyên dữ kiện. Luôn chạy cùng `humanizer-vi` (`conversational.md`, `social-writing.md`).

Giá trị của kênh: `Level {{VOICE_LEVEL}}`, xưng hô `{{PRONOUNS}}`. Tài liệu giọng của kho domain: `{{DIALECT_DOCS}}`.

## Quy trình

1. **Mức giọng & vai nói:**
   - Mặc định Level 2 (địa phương nhẹ, dễ nghe toàn quốc), trừ khi brief chọn Level 1 (phổ thông ấm áp) hoặc Level 3 (địa phương đậm).
   - Chốt một cặp xưng hô xuyên suốt.
2. **Gọt bằng `humanizer-vi`:** tháo câu dài, bỏ sáo ngữ AI, giữ tiểu từ cuối câu tự nhiên, không xóa tiểu từ vùng miền.
3. **Điểm xuyết từ địa phương có kiểm soát:**
   - Chọn từ trong lexicon của kho domain đúng sắc thái.
   - Tối đa 1–2 dấu ấn mỗi cụm 2–3 câu.
4. **Đọc thành tiếng:**
   - Mỗi câu VO phải trôi trong một hơi.
   - Người nghe vùng khác nghe một lần phải hiểu.
   - Đối chiếu lại số, tên, địa chỉ, giá, phủ định sau khi đổi giọng.

## Anti-goals

- Không biến văn bản nghiêm túc (sự cố, trích dẫn lịch sử) thành giọng đùa.
- Không nhồi hoặc ghép bừa phương ngữ, không chế giễu giọng địa phương.
- Không thêm CTA rập khuôn ở cuối.
- Kho domain không có tài liệu giọng (`dialectSource: none`) thì giữ Level 1 và không tự chế từ địa phương.
