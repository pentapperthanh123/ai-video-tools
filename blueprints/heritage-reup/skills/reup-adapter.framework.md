# Framework: Reup Adapter (tổng quát)

Chuyển thể blueprint, transcript hoặc ý tưởng video ngắn từ nguồn khác thành kịch bản bản địa hóa cho **{{REGION}}**, không chép câu chữ nguồn và không bịa dữ kiện thực địa.

Đầu vào bắt buộc: `brief.md` của item, kết quả `tiktok-hook-deconstructor` (nếu có), và kho domain `{{KNOWLEDGE_INDEX}}`.

## Quy trình

1. **Brief & trụ cột:** xác định trụ cột nội dung và đối tượng người xem theo `{{CONTENT_PILLARS}}` của kho domain.
2. **Fact Gate:**
   - Liệt kê dữ kiện thực địa có trong brief: tên địa điểm, đường/phường, giá, giờ mở, trải nghiệm thật.
   - Không tự điền gì ngoài brief hoặc glossary của kho domain. Chỗ thiếu đặt `[CẦN XÁC MINH: …]`.
3. **Hook & góc nhìn:**
   - Giữ cơ chế tò mò và nhịp của blueprint nguồn, viết mới hoàn toàn theo bối cảnh {{REGION}}.
   - Tránh mở bài công thức ("Chào mừng mọi người đến với…", "Top 5 … nhất").
4. **Bảng kịch bản 4 cột:**
   - Metadata: chủ đề, blueprint tham khảo, thời lượng, mức giọng `Level {{VOICE_LEVEL}}`, danh sách `[CẦN XÁC MINH]`.
   - Bảng beat: `Mốc thời gian | Visual / B-roll | Text on screen | Voice-over`.
   - Mỗi câu VO 8–18 từ.
5. **Chuyển bước:**
   - VO và caption qua framework `voice-localizer` + `humanizer-vi`.
   - Chính tả, viết hoa theo glossary của kho domain + `style-guide-vi` + `grammar-checker-vi`.
   - Nguồn tiếng Anh thì chạy `translationese-cleaner-vi` trước.

## Anti-goals

- Không copy nguyên văn hook hay lời bình của kênh tham khảo.
- Không bịa đánh giá cảm quan ("ngon xuất sắc", "đông nghẹt") khi chưa có dữ liệu.
- Không biến nội dung đời thường thành quảng cáo nếu brief không phải bài PR.
