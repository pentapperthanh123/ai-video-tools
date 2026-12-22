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

Chuyển thể cấu trúc nội dung thành kịch bản quay/dựng mang bản sắc Huế, đảm bảo không sao chép câu chữ nguồn và không bịa dữ kiện thực địa.

## Quy trình

1. **Đọc Brief & Blueprint nguồn:** Xác định trụ cột nội dung Huế (Ẩm thực hẻm, Cà phê/Góc chill, Di sản/Kể chuyện, Đời sống mùa mưa-nắng, Mẹo đi Huế) và đối tượng người xem (người Huế tại chỗ, sinh viên/người sống ở Huế, hay khách du lịch). Tham khảo [hue-context-guide.md](references/hue-context-guide.md).
2. **Kiểm tra biên bản dữ kiện (Fact Gate):**
   - Liệt kê các thông tin thực địa có trong brief: tên quán, đường/phường, giá, giờ mở bán, trải nghiệm thật.
   - Tuyệt đối không tự điền quán ăn, số nhà, giá tiền hoặc chi tiết trải nghiệm không có trong brief hay `references/hue-places-glossary.md`. Mọi chỗ thiếu phải đặt placeholder `[CẦN XÁC MINH: ...]` để người sản xuất điền sau khi khảo sát thực tế.
3. **Thiết kế lại Hook & Góc nhìn Huế:**
   - Giữ cơ chế tò mò/nhịp của blueprint gốc, nhưng viết mới hoàn toàn theo ngữ cảnh Huế.
   - Tránh mở bài công thức kiểu *"Chào mừng mọi người đến với Huế mộng mơ"* hoặc *"Top 5 quán ngon nhất Huế"*.
4. **Lập bảng Kịch bản 4 cột:**
   - Metadata: Chủ đề, Blueprint tham khảo, Thời lượng, Mức giọng (`Level 1/2/3`), Danh sách `[CẦN XÁC MINH]`.
   - Bảng Beat: `Mốc thời gian` | `Visual / B-roll` | `Text on screen` | `Voice-over (VO)`.
   - Giữ mỗi câu `[VO]` ngắn 8–18 từ để đọc tự nhiên trong 1 hơi.
5. **Chuyển bước chuẩn hóa giọng & kiểm lỗi:**
   - Đẩy phần `[VO]` và `Caption` qua `hue-voice-localizer` + `humanizer-vi` để gọt giọng tự nhiên.
   - Kiểm tra tên địa danh, món ăn và chính tả bằng `style-guide-vi` + `grammar-checker-vi` (nếu nguồn gốc tiếng Anh, chạy qua `translationese-cleaner-vi` trước).

## Anti-goals

- Không copy nguyên văn câu hook hay lời bình từ kênh tham khảo.
- Không bịa đánh giá cảm quan (*"ngon xuất sắc", "đông nghẹt khách"*) khi chưa có dữ liệu kiểm chứng.
- Không biến nội dung đời thường thành lời quảng cáo rập khuôn nếu brief không phải bài PR/booking.
