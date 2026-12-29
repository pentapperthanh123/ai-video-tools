# Skill

`load-context` trả về đúng skill cho kênh và tác vụ; không nạp cả bộ. Cách nhóm thành gói và cấp cho kênh: [blueprints/README.md](../blueprints/README.md#gói-skill-skillpacks).

| Skill | Dùng khi | Nguồn |
| :--- | :--- | :--- |
| `video-core-qa` | Render, QA, chạy gate, thêm kênh mới | dự án |
| `video-audio-5layer` | Thiết kế và trộn 5 lớp âm thanh, QA loudness | dự án |
| `video-reference-deconstructor` | Đo video mẫu, nhân bản cấu trúc | dự án |
| `tiktok-hook-deconstructor` | Bóc hook 0–3 giây và nhịp kể | dự án |
| `hue-reup-adapter` | Viết kịch bản chuyển thể sang Huế | dự án, domain Huế |
| `hue-voice-localizer` | Chỉnh lời theo 3 mức giọng Huế | dự án, domain Huế |
| `hue-3d-short` | Dựng tập 3D của `hue-3d` | dự án, domain Huế |
| `genre-comic-hue` | Dựng comic 2D (series đã lưu trữ), bảng dữ kiện và âm sắc Huế | dự án, domain Huế |
| `repo-hygiene` | Dọn `audit/`, chọn chỗ ghi kết quả | dự án |
| `humanizer-vi` | Gọt văn sáo, máy móc | `longhang2004/vietnamese-humanizer` |
| `style-guide-vi` | Viết hoa, số, đơn vị, xưng hô | như trên |
| `grammar-checker-vi` | Chính tả, dấu câu, kết hợp từ | như trên |
| `translationese-cleaner-vi` | Khử văn dịch Anh–Việt | như trên |
| `remotion-best-practices` | Router Remotion, 13 tài liệu con `remotion-*/REFERENCE.md` | `remotion-dev/skills` |
| `threejs` | Router Three.js, 13 tài liệu con `threejs-*/REFERENCE.md` | `CloudAI-X/threejs-skills` |
| `cartoon-3d-short` | Look toon 3D; luật thay thế cho Huế nằm ở `hue-3d-short` | `mromidev/claude-animated-shorts` |
| `watch` | Xem và hỏi đáp về một video bất kỳ | `oxbshw/watch-skill` |

## Sửa skill của dự án

1. Sửa trong `.agents/skills/<tên>/`.
2. Skill mới thì xếp vào một gói trong `blueprints/_shared/context-registry.json`.
3. Chạy `python scripts/validate_workspace.py --sync` để chép sang `.claude/skills/` và kiểm tra.

## Skill cài ngoài

- Không sửa tay. Nguồn và mã băm ghi ở `skills-lock.json`; riêng Three.js ở `threejs/upstream.json`.
- Cập nhật bằng `npx skills`. Sau khi cập nhật Three.js hoặc Remotion, chạy `python scripts/bundle_skills.py` để gói lại vào một thư mục.
- Trùng tên với skill của dự án thì giữ bản của dự án và báo người dùng.
- Luật dự án (`useCurrentFrame`, `ThreeCanvas`, ghim phiên bản) thắng hướng dẫn chung trong skill ngoài.

## Tên cũ

Tra bảng này khi prompt, brief hay báo cáo cũ nhắc một skill không còn tồn tại.

| Skill cũ | Skill mới | Ghi chú |
| :--- | :--- | :--- |
| `hue-story-illustrator` | `genre-comic-hue` | references + scripts đã chuyển sang. Bản sao `layout_logic_qa.py` được thay bằng `core/qa/layout_logic_qa.py` |
| `hue-story-audio-designer` (phần chung) | `video-audio-5layer` | `mix_rules.md` chuyển sang đây |
| `hue-story-audio-designer` (phần Huế) | `genre-comic-hue/references/{audio_hue,sound_palette}.md` | |
| `threejs-*` (13 skill) | `threejs/<tên cũ>/REFERENCE.md` | gói vào một router, nội dung giữ nguyên |
| `remotion-*` (13 skill, trừ router) | `remotion-best-practices/<tên cũ>/REFERENCE.md` | xóa bản rời vì router đã chứa sẵn |
