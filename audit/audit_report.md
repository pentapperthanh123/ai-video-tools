# Báo cáo kiểm toán trước khi chuyển sang Micro-Episode: 2026-12-18

Bản lưu trữ: `_archive_before_micro_refactor/20261218-101035/`. Ảnh BEFORE: [contact_sheet_BEFORE.png](contact_sheet_BEFORE.png) (40 ảnh: 4 tập × [bìa + 7 cảnh] + bộ dùng chung). Kế hoạch chuyển đổi: [migration_plan.json](migration_plan.json). Các báo cáo cũ (audit-all 17/12, final report của đợt FULL_REBUILD) nằm trong `audit_prev/` của bản lưu trữ.

## 1. Thời lượng: cả 4 tập dài đều vượt 75 s

| Tập cũ | Chủ đề | Thời lượng | So với chuẩn micro (45–65 s, tối đa 75 s) | Hướng xử lý |
|---|---|---|---|---|
| tap_1 | Có chắc cầu Trường Tiền do hãng Eiffel xây từ đầu? | 186,6 s | gấp khoảng 2,5 lần | Thành tập phụ `bonus_dau_thau_eiffel`, cắt micro 55–65 s |
| tap_2 | 3 lần gãy sập & biển tên Tràng Tiền | khoảng 205 s | gấp khoảng 2,7 lần | Tách thành ep02, ep03, ep04 |
| tap_3 | Cầu Mới Phú Xuân & 8 cây cầu | khoảng 248 s | gấp khoảng 3,3 lần | Tách thành ep05 đến ep08 |
| tap_4 | Chùa Thiên Mụ: 4 lớp chuyện & lời nguyền | khoảng 252 s | gấp khoảng 3,4 lần | Tách thành ep09 đến ep12 |

Mỗi tập cũ nhồi 5 hồi và 15–25 con số vào một video. Theo nguyên tắc micro (một câu hỏi mỗi tập, 1–2 con số mỗi khung, 8–12 từ khóa), số liệu phụ chuyển xuống `pinned_comment.md`.

## 2. Lỗi hình ảnh còn tồn tại ở bản dài (đã sửa một phần ở đợt FULL_REBUILD 17/12)

- **Quá tải thông tin trên một khung.** Các cảnh tap_1 S02/S04 có 10–14 thẻ và 5–8 con số cùng lúc. Bản 17/12 đã thêm hiện dần theo lời đọc (`Reveal`), nhưng ảnh tĩnh vẫn chật.
- **Dòng thời gian thừa mốc.** Vài cảnh có dải năm dài hơn những mốc mà lời đọc nhắc tới. Quy tắc mới: chỉ vẽ dải năm khi lời đọc đi qua đúng các mốc đó.
- **Ảnh 3D cũ** (MeshStandardMaterial, không viền mực, thiếu giằng chéo vành lược) đã thay bằng 2D SVG từ 17/12. Quy tắc toon/cel + viền mực ghi vào skill.
- **Mã cảnh tap_2–4** chỉ dựng trên ảnh tĩnh, chưa có timeline video, VO hay phụ đề. Mã được giữ làm thư viện hình `video/src/legacy/tap2..tap4` (không đăng ký composition).

## 3. Sai và lệch dữ kiện so với bảng khóa micro

| Vị trí | Nội dung cũ | Bảng khóa | Xử lý |
|---|---|---|---|
| Nhiều nguồn mạng (tap_4 có ghi chú) | Đại Hồng Chung “nặng 3.285 kg” | **3.285 cân ≈ 1.985,8 kg** | ep11 dùng làm cú lật, có mộc sửa lỗi |
| Bia “Ngự kiến Thiên Mụ tự” | Có nơi ghi QĐ năm 2013 | **QĐ 88/QĐ-TTg ngày 15/01/2020** | ep11 ghi đúng |
| tap_2 hồi 1 | Bão 1904 “đánh trôi 4 vày”, có chỗ quy ra số nhịp | Giữ đúng “**4 vài**”, không quy đổi ra nhịp | ep04 |
| tap_2 ghi chú | Hướng đánh số “trụ số 3 / nhịp số 4” (1968) | Chưa rõ đếm từ bờ nào | ep04 ghi `[CẦN XÁC MINH]` trong bình luận ghim |
| tap_3 bảng ⑤ | Cầu Phú Xuân “khởi công 1970, xong 1971/1972” | **xây 1970**, 374,65 m × 17 m | ep05 chỉ dùng mốc 1970 |
| tap_2 | Câu ca dao chép “xi-mon” | Bảng khóa dùng “**xi-moong**” | ep01 dùng xi-moong, ghi “xi-mon” là dị bản trong bình luận ghim |
| tap_1 | Kể sâu chuyện đấu thầu Eiffel trong mạch cầu Trường Tiền | ep03 chỉ nhắc Eiffel **1 câu** | Đấu thầu dồn sang tập phụ |

## 4. Âm thanh

| Tập cũ | Trạng thái trước micro | Thiếu |
|---|---|---|
| tap_1 | Master 5 lớp: −16,0 LUFS, −1,0 dBTP, 65 cue SFX (bản 17/12). VO gTTS gốc 44,1 kHz mono đã chuẩn hóa | Không có intro/outro. VO là giọng TTS thô 186 s |
| tap_2–tap_4 | Chưa có VO, chưa trộn | Thiếu toàn bộ 5 lớp; chỉ có `audio_cue_sheet.template.json` |

Bản micro thêm:
- VO edge-tts 48 kHz có mốc từng từ.
- Cue SFX tham chiếu beat (`beat` + `offset_s`).
- Âm intro/outro dùng chung.
- QA mới: clipping, chồng tối đa 2 tiếng lớn, khớp độ dài video, ≤ 75 s.

## 5. Giấy phép và nguồn ảnh

- `video/public/assets/sources.json` liệt kê ảnh tư liệu CC/PD (đợt 17/12). Bản micro **không dùng ảnh tư liệu nào**: toàn bộ minh họa là vector dựng lại (nguồn C), nên không phát sinh nghĩa vụ ghi công mới.
- Thư viện âm thanh trong `shared/audio/` do DSP tự tổng hợp (không cần giấy phép). Chưa tải SFX Freesound/ElevenLabs vì chưa có API key.
- Ảnh `image_a457c4.png`, `image_a52545.png` mà brief nhắc tới **không có trong workspace**.

## 6. Kết luận

Cả 4 tập dài đều đánh **FAIL** theo chuẩn micro: vượt 75 s, quá tải số liệu, tap_2–4 chưa có âm thanh. Dữ liệu và kịch bản gốc được giữ nguyên. Ảnh render, bản trộn và preview cũ đã chuyển vào thư mục lưu trữ. Dựng lại theo [migration_plan.json](migration_plan.json): ep01 → ep12 → bonus.
