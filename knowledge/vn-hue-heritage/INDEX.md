# Kho tri thức `vn-hue-heritage`

Tri thức domain cho các kênh về **Huế**: chính tả địa danh và món ăn, thực thể có cấu trúc, dữ kiện đã kiểm chứng, và chỉ dẫn tới bộ giọng địa phương. Kênh nào không mount kho này thì **không** được dùng các skill `hue-*` hay `genre-comic-hue` (`channel_ctl.py doctor` sẽ báo lỗi).

- **Quyền ghi (`owners`):** `hue-3d`. Kênh khác chỉ mount `ro`.
- **Alias cũ:** `references/hue-places-glossary.md` có trạng thái `deprecated_alias`. Bản gốc vẫn giữ để tương thích ngược; bản canonical là [places-glossary.md](places-glossary.md), chép nguyên văn và có SHA-256 trong `knowledge.json`.

| File | Dùng khi | Nội dung |
| :--- | :--- | :--- |
| [places-glossary.md](places-glossary.md) | `script`, `qa` | Chuẩn viết hoa địa danh, món ăn, thuật ngữ không gian (`kiệt`, `o`, `mệ`) |
| [entities.json](entities.json) | `research`, `script`, `visual` | Cùng dữ liệu glossary nhưng dạng có cấu trúc (`place`, `dish`, `term`). Không thêm dữ kiện ngoài glossary |
| [pronunciation_dict.json](pronunciation_dict.json) | `script`, `audio` | Chữ viết tắt → cách đọc đầy đủ cho TTS (`TS.` → "tiến sĩ"). Phụ đề không đổi |
| [facts/README.md](facts/README.md) | `research`, `script` | Quy ước ghi dữ kiện đã kiểm chứng ở cấp domain |
| [facts/facts.json](facts/facts.json) | `script`, `qa` | Dữ kiện domain đã kiểm chứng (hiện trống, chờ nguồn) |

## Chỉ dẫn ngoài kho (không chép lại)

| Nguồn | Vai trò |
| :--- | :--- |
| `.agents/skills/hue-reup-adapter/references/hue-context-guide.md` | 5 trụ cột nội dung Huế, lưu ý văn hóa |
| `.agents/skills/hue-voice-localizer/references/voice-levels.md` | Level 1/2/3 |
| `.agents/skills/hue-voice-localizer/references/hue-lexicon.md` | Từ vựng Huế theo sắc thái |
| `.agents/skills/genre-comic-hue/references/cartoon3d_hue.md` | Luật thay thế cho cảnh 3D Huế |
| `.agents/skills/hue-3d-short/SKILL.md` | Quy trình hợp nhất cho video 3D toon Huế (`hue-3d`, tách khỏi `genre-comic-hue` 2D) |

Dữ kiện khóa **theo tập** (claim, nguồn, `verified`) vẫn nằm trong `projects/<channel>/data/facts_lock.json` của từng kênh. Kho này chỉ chứa dữ kiện dùng chung nhiều tập hoặc nhiều kênh.
