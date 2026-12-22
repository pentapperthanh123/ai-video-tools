---
name: tiktok-hook-deconstructor
description: >-
  Bóc tách cấu trúc hook 0-3 giây, nhịp dựng, bố cục kể chuyện và visual cues từ
  video, link hoặc transcript TikTok tham khảo (như @dao.quanh.da.nang,
  @hoangkubi1) thành blueprint tái sử dụng không đạo văn. Dùng khi nhận mẫu
  video nguồn để phân tích trước khi chuyển thể sang nội dung Huế.
  Phạm vi: bước research của kênh blueprint heritage-reup (category
  history-heritage, hue-cua-tui, map-travel). Không dùng để viết kịch bản
  hoàn chỉnh, dựng cảnh 3D/Remotion, thiết kế âm thanh, hay cho kênh
  explainer/code; kiểm tra kênh bằng channel_ctl.py load-context.
---

# TikTok Hook Deconstructor

Phân tích cơ chế giữ chân người xem của video nguồn để trích xuất **khung cấu trúc (blueprint)**, tuyệt đối không sao chép lời thoại hay bịa dữ liệu kênh chưa có trong input.

## Quy trình

1. **Kiểm tra dữ liệu đầu vào:** Xác định nguồn người dùng cung cấp (transcript, mô tả cảnh quay, link, hoặc ghi chú nội dung). Nếu chỉ có URL/handle mà không đọc được nội dung chi tiết, yêu cầu người dùng dán transcript hoặc mô tả sơ 5–10 giây đầu thay vì suy đoán nội dung video.
2. **Bóc tách 4 lớp cấu trúc:**
   - **Hook (0–3s):** Loại hook (tò mò địa điểm, ngược kỳ vọng, giá rẻ/bất ngờ, nỗi đau đi chơi/ăn uống, câu mở hội thoại trực diện), câu chữ trên màn hình (`Text-on-screen`), hành động hình ảnh mở đầu.
   - **Nhịp thân bài (Body Beats):** Số lượng beat chính, thời lượng ước lượng mỗi beat, cách chuyển cảnh (hành động tay/bước đi/câu hỏi nối/âm thanh).
   - **Điểm giữ chân (Retention Anchor):** Chi tiết tạo tin cậy (giá thực tế, góc hẻm, phản ứng thật, so sánh trước–sau).
   - **Cách kết (Ending):** Kết lửng đời thường, chốt nhận xét ngắn, hay CTA mềm (không tự bịa CTA nếu nguồn không có).
3. **Trích xuất Blueprint trung tính:** Viết lại cấu trúc dưới dạng các slot có thể thay thế (`[BỐI CẢNH ĐỊA PHƯƠNG]`, `[MÓN/GÓC NHÌN]`, `[CHI TIẾT ĐẮT]`), tách hoàn toàn khỏi chữ nghĩa của video gốc.
4. **Đối chiếu kênh tham khảo:** Khi phân tích mẫu thuộc style địa phương hoặc kể chuyện nhanh, tham khảo thêm [channel-patterns.md](references/channel-patterns.md) và cập nhật mẫu mới vào `references/channels/` nếu người dùng yêu cầu lưu hồ sơ kênh.

## Đầu ra

Xuất bản phân tích gồm:
- Tóm tắt công thức giữ chân (2–3 dòng).
- Bảng `Beat Blueprint` (`Mốc thời gian` | `Vai trò beat` | `Cơ chế hình ảnh` | `Slot lời thoại mẫu`).
- Danh sách 2–3 góc chuyển thể gợi ý sang bối cảnh Huế (chuyển tiếp sang skill `hue-reup-adapter`).
