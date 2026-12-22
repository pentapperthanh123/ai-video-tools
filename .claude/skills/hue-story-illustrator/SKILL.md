---
name: hue-story-illustrator
description: >-
  Kiểm toán, lên kế hoạch tài sản hình ảnh và dựng lại toàn bộ ảnh bìa + phân
  cảnh 9:16 (1080x1920) phong cách neo-brutalist comic 2D cho series video
  ngắn lịch sử – di sản Huế (Remotion + SVG), chế độ Micro-Episode 45–65 s
  (ep01–ep12 + tập phụ). Dùng khi cần audit ảnh/scene
  (khoảng chết, thiếu chi tiết, thiếu 5 lớp hình, sai dữ kiện), sinh lại ảnh
  hỏng hoặc cả series, tìm ảnh tư liệu CC/PD có ghi công, viết prompt ảnh AI
  theo style anchor cố định, và chạy QA contact sheet trước/sau.
---

# hue-story-illustrator → chuyển hướng

Skill này đã được tách trong đợt refactor core (xem `.agents/skills/_legacy_redirects/README.md`). Không còn nội dung ở đây. Hãy đọc:

1. **`genre-comic-hue`** ([SKILL.md](../genre-comic-hue/SKILL.md)): toàn bộ quy trình dựng hình Huế (MODE audit/regen, luật micro, nguồn A/B/C, fact lock, references, scripts).
2. **`video-core-qa`** ([SKILL.md](../video-core-qa/SKILL.md)): CLI `scripts/studio.py`, QA layout/video, gate.

Đường dẫn mới: mã tập ở `projects/hue-history/src/episodes/`, ảnh render ở `projects/hue-history/episodes/<ep>/scenes/`, ghi công ảnh ở `projects/hue-history/assets/sources.json`, QA layout ở `core/qa/layout_logic_qa.py`.
