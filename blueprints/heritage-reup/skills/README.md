# Framework skill của blueprint `heritage-reup`

Các file `*.framework.md` ở đây **không phải skill cài đặt**: không có `SKILL.md`, agent không tự phát hiện. Chúng là khung quy trình tổng quát, dùng placeholder thay cho mọi từ khóa địa phương. Skill domain **mở rộng** chúng (`extends` trong `context-registry.json`) và chỉ giữ phần khác:

| Framework | Skill mở rộng | Placeholder lấy giá trị từ |
| :--- | :--- | :--- |
| [reup-adapter.framework.md](reup-adapter.framework.md) | `hue-reup-adapter` | Kho domain được mount (`INDEX.md`, `contentPillars`, glossary) |
| [voice-localizer.framework.md](voice-localizer.framework.md) | `hue-voice-localizer` | Phần `voice` của kênh + `voice.*` trong `knowledge.json` của kho domain |

Kênh nào mount `vn-hue-heritage` thì đọc framework rồi đọc skill Huế tương ứng; `load-context` trả về cả hai. Kênh vùng khác dùng framework cùng kho domain của mình. Sửa quy trình chung thì sửa ở đây, không chép vào skill domain.

Muốn tùy biến cho một kênh, dùng `channel_ctl.py clone … --parts categorySkills:fork` hoặc `voice:fork`. Bản sao nằm trong `projects/<channel>/channel/forks/`, không sửa file ở đây.
