---
name: test-ref-skill
description: >-
  Áp dụng khuôn cấu trúc video ngắn đo từ 1 video tham chiếu: hook
  question-paradox, 14.7 cut/phút, shot trung vị 3.4s, khung 9:16. Dùng khi lên
  dàn ý, chia beat, đặt nhịp cắt, bố cục chữ và cue âm thanh cho tập mới theo
  đúng nhịp này. Không dùng để chép lời thoại, tên riêng, hình ảnh hay footage
  của video gốc; không thay thế skill giọng vùng miền, skill kiểm chứng dữ kiện
  hay video-reference-deconstructor (bước phân tích).
---

# test-ref-skill

Khuôn cấu trúc sinh tự động bởi `core/analyzer/promote_ref.py` (scope `shared`) từ phân tích clean-room. Chỉ chứa số đo và vai trò; nội dung phải viết mới cho kênh đích.

## Khi nào dùng / không dùng

- **Dùng:** chia beat, đặt nhịp cắt, chọn archetype shot, đặt vùng chữ và cue âm thanh cho một tập mới có cùng kiểu hook.
- **Không dùng:** viết lời thoại thay biên kịch, tái tạo hình/âm của video gốc, hay khẳng định dữ kiện. Dữ kiện chưa có nguồn ghi `[CẦN XÁC MINH]`.

## Số đo chuẩn

| Chỉ số | Giá trị |
|---|---|
| Thời lượng | 57.1s |
| Cut/phút | 14.7 (xu hướng: decelerating) |
| Shot trung vị | 3.40s |
| Cắt trong 0–3 s | 1 |
| Mật độ lời | 3.14 từ/s |
| Loudness | -16.3 LUFS (đích thật lấy theo profile trong `config/qa_profiles.json`) |

## Chuỗi beat

Hook → Đặt vấn đề → Hé lộ → Chứng minh → Xoay chiều → Kết / mở tập sau

Bảng beat theo % thời lượng, archetype từng shot và vùng bố cục: [references/blueprint_pattern.md](references/blueprint_pattern.md). Số đo máy đọc được: [references/timing_metrics.json](references/timing_metrics.json).

## Luật rút ra

1. Cắt đầu tiên trước 1,6 s; câu hỏi nghịch lý xuất hiện trên màn hình trước 3 s.
2. Shot trung vị ~3,4 s; hook và phần đếm cắt nhanh (1,4–2,6 s), phần trích nguồn giữ 4–8 s.
3. Mỗi lần cắt đi kèm một whoosh hoặc stamp; câu trả lời số học hiện thành thẻ chữ lớn.
4. Kết bằng thẻ hẹn tập sau đặt câu hỏi mới, không kêu gọi bình luận.

## Quy trình áp dụng

1. Nạp ngữ cảnh kênh đích: `python scripts/channel_ctl.py load-context --channel <id> --task script`.
2. Quy đổi % beat sang giây theo thời lượng tập mới; giữ thứ tự vai trò, đổi nội dung.
3. Sinh khung tập: `python -m core.analyzer.promote_ref --ref <ref_dir> to-project --mode new-episode --target-channel <id>` (hoặc tự viết theo bảng).
4. Viết lời mới cho từng slot. Kiểm giọng bằng skill giọng của kênh. Dữ kiện chưa có nguồn: `[CẦN XÁC MINH]`.
5. Dựng, rồi QA bằng `video-core-qa` / `video-audio-5layer`.

## Clean-room

- Skill này không chứa câu thoại, tên người/kênh/thương hiệu, khung hình hay media của nguồn (đã qua gate `forbiddenTerms` + trùng 5 từ với transcript + đường dẫn media).
- Nguồn gốc ghi trong `origin.lock.json` cạnh SKILL.md (mã băm, không có nội dung).
