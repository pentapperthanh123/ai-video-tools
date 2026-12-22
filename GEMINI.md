# Antigravity Instructions — `huecuatui`

Áp dụng toàn bộ quy tắc gốc trong [AGENTS.md](AGENTS.md).

## Cách sử dụng Skills trong Antigravity

- **Bước 0 (bắt buộc cho tác vụ kênh):** chạy `python scripts/channel_ctl.py load-context --channel <id> --task <research|script|visual|audio|qa|3d>`, rồi chỉ kích hoạt skill, rules và `INDEX.md` có trong kết quả. Danh sách dưới đây là gợi ý chung; khi hai bên khác nhau thì kết quả `load-context` thắng.

- Skills được tự động phát hiện từ `.agents/skills/`. Chỉ nạp đầy đủ nội dung `SKILL.md` và `references/` khi tác vụ khớp đúng nhu cầu để tiết kiệm ngữ cảnh:
  - Phân tích video/transcript mẫu (`@dao.quanh.da.nang`, `@hoangkubi1`, v.v.) → kích hoạt `tiktok-hook-deconstructor`.
  - Lên ý tưởng hoặc viết kịch bản chuyển thể về Huế → kích hoạt `hue-reup-adapter`.
  - Chỉnh lời thoại/caption sang giọng nói Huế tự nhiên → kích hoạt `hue-voice-localizer` + `humanizer-vi`.
  - Soát chính tả, viết hoa tên đường/món ăn Huế, đơn vị/giá cả → kích hoạt `style-guide-vi` + `grammar-checker-vi`.
  - Dịch/chuyển thể nội dung từ nguồn tiếng Anh → kích hoạt `translationese-cleaner-vi`.
  - Dựng video bằng code, animation 2D, bản đồ, phụ đề → kích hoạt `remotion-best-practices` (router tới `remotion-markup`, `remotion-captions`, `remotion-maps`, `remotion-studio`, `remotion-render`).
  - Thiết kế & phối trộn âm thanh đa lớp 5-bus, DSP SFX, FFmpeg ducking, Audio QA → kích hoạt `video-audio-5layer` (Huế: thêm `genre-comic-hue`).
  - Dựng/QA ảnh comic Huế → `genre-comic-hue`; render, QA, gate, thêm kênh mới → `video-core-qa`.
  - Dựng cảnh 3D, mô hình, vật liệu, ánh sáng, shader → kích hoạt các skill `threejs-*` phù hợp (`threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-shaders`, `threejs-postprocessing`).

## Môi trường & Công cụ

- OS: Windows (PowerShell 5.1). Chạy script hỗ trợ bằng Python (`python scripts/new_content.py --channel <id> --slug <slug>`, `python scripts/channel_ctl.py doctor`, `python scripts/validate_workspace.py`).
- Khi xuất kịch bản, luôn dùng bảng hoặc khối thời lượng rõ (`[00-03s]`, `[03-15s]`, ...) tách bạch `[VISUAL]`, `[TEXT]`, và `[VO]` để đội dựng đọc trực tiếp.
