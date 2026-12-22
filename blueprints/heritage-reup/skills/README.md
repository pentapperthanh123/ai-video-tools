# Framework skill của blueprint `heritage-reup`

Các file `*.framework.md` ở đây **không phải skill cài đặt**: không có `SKILL.md`, agent không tự phát hiện. Chúng là khung quy trình tổng quát, rút từ hai skill Huế và đã thay mọi từ khóa địa phương bằng placeholder:

| Framework | Rút từ | Placeholder lấy giá trị từ |
| :--- | :--- | :--- |
| [reup-adapter.framework.md](reup-adapter.framework.md) | `hue-reup-adapter` | Kho domain được mount (`INDEX.md`, `contentPillars`, glossary) |
| [voice-localizer.framework.md](voice-localizer.framework.md) | `hue-voice-localizer` | Phần `voice` của kênh + `voice.*` trong `knowledge.json` của kho domain |

Kênh nào mount `vn-hue-heritage` thì vẫn dùng skill gốc `hue-reup-adapter` / `hue-voice-localizer`, vì kho đó khai báo hai skill này. Kênh vùng khác dùng framework này cùng kho domain của mình.

Muốn tùy biến cho một kênh, dùng `channel_ctl.py clone … --parts categorySkills:fork` hoặc `voice:fork`. Bản sao nằm trong `projects/<channel>/channel/forks/`, không sửa file ở đây.
