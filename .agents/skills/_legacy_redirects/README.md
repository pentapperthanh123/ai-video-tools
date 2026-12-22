# Legacy skill redirects

Thư mục này không phải skill (không có `SKILL.md`). Nó ghi lại việc tách skill trong đợt refactor core (`audit/core_refactor_report.md`).

| Skill cũ | Skill mới | Ghi chú |
| :--- | :--- | :--- |
| `hue-story-illustrator` | `genre-comic-hue` | references + scripts đã chuyển sang. Bản sao `layout_logic_qa.py` được thay bằng `core/qa/layout_logic_qa.py` |
| `hue-story-audio-designer` (phần chung) | `video-audio-5layer` | `mix_rules.md` chuyển sang đây |
| `hue-story-audio-designer` (phần Huế) | `genre-comic-hue/references/{audio_hue,sound_palette}.md` | |
| (mới) | `video-core-qa` | CLI, gate, cách thêm kênh mới |

`hue-story-illustrator/SKILL.md` và `hue-story-audio-designer/SKILL.md` được giữ lại dạng stub chuyển hướng, để các prompt hay brief cũ vẫn kích hoạt đúng chỗ.

## Ghi chú: Remotion Agent Skills (tùy chọn)

- `cartoon-3d-short` (mromidev/claude-animated-shorts) cũng là bộ cài ngoài: không sửa tay; luật riêng cho Huế ở `genre-comic-hue/references/cartoon3d_hue.md`.
- Các skill `remotion-*` là bộ cài ngoài (`remotion-dev/skills`), quản lý qua `skills-lock.json`. Muốn cập nhật thì cài lại qua bộ cài, **không sửa tay**.
- Khi cài hoặc cập nhật bộ Remotion Agent Skills chính thức, **không tự ý ghi đè skill tùy biến** của dự án: `genre-comic-hue`, `video-core-qa`, `video-audio-5layer`, `hue-*`, `tiktok-hook-deconstructor`. Nếu bị trùng tên thì giữ bản tùy biến và báo người dùng.
- Luật dự án (`useCurrentFrame`, `ThreeCanvas`, pin version) được ưu tiên hơn hướng dẫn chung của skill ngoài.
