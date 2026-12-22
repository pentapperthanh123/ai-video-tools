# Quy ước hook & cấu trúc video ngắn (dùng chung)

Tổng quát hóa từ skill `tiktok-hook-deconstructor` và `.claude/rules/tiktok-script-format.md`. Không gắn địa phương.

## 4 lớp cấu trúc cần bóc

| Lớp | Mốc | Cần ghi |
| :--- | :--- | :--- |
| Hook | 0–3 s | Loại hook (tò mò địa điểm, ngược kỳ vọng, giá/bất ngờ, nỗi đau, câu mở trực diện), text trên màn hình, hành động hình mở đầu |
| Body beats | 3 s → trước kết | Số beat, thời lượng ước lượng từng beat, kiểu chuyển cảnh (hành động, câu hỏi nối, âm thanh) |
| Retention anchor | Rải trong thân | Chi tiết tạo tin cậy: số liệu có nguồn, cận cảnh thật, so sánh trước–sau |
| Ending | 2–5 s cuối | Kết lửng, chốt nhận xét, hoặc CTA mềm. Không tự thêm CTA nếu nguồn không có |

## Slot trung tính

Viết blueprint bằng slot thay thế được, không giữ chữ của video gốc:

- `[BỐI CẢNH]`, `[ĐỐI TƯỢNG/MÓN/CÔNG TRÌNH]`, `[CHI TIẾT ĐẮT]`, `[SỐ LIỆU CÓ NGUỒN]`, `[CÚ NGOẶT]`.

## Bất biến

1. **Zero verbatim copy:** chỉ học nhịp, loại hook và bố cục. Lời thoại, text-on-screen và góc tiếp cận viết mới.
2. **Không bịa dữ kiện:** thiếu tên, địa chỉ, giá, giờ hay trải nghiệm thì đặt `[CẦN XÁC MINH: …]`.
3. **Giữ ranh giới chắc chắn:** `khoảng`, `nghe nói`, `tùy ngày` không được nâng thành `chắc chắn`, `nhất`, `rẻ nhất`.
4. **Không mở/kết sáo rỗng:** không "Trong video hôm nay…", không "Hãy để lại bình luận bên dưới nhé!".
5. **Kịch bản xuất theo khối thời lượng:** `[00-03s]`, `[03-15s]`, … tách `[VISUAL]`, `[TEXT]`, `[VO]`.
