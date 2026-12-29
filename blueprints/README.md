# `blueprints/` — preset theo danh mục

Mỗi blueprint là bộ mặc định cho một **loại kênh**. `config/categories.json` trỏ mỗi category tới một blueprint qua `blueprintPath`. Kênh khai báo blueprint mình kế thừa trong `projects/<id>/channel.manifest.json` (`extendsBlueprint`).

| Blueprint | Category | Mặc định |
| :--- | :--- | :--- |
| [heritage-reup](heritage-reup/blueprint.json) | `history-heritage`, `hue-cua-tui`, `map-travel` | comic 2D, `neo-brutalist-paper`, pack `comic-explainer`, `tiktok_9x16` |
| [3d-showcase](3d-showcase/blueprint.json) | `animation-3d`, `hue-cua-tui` | 3D toon, `threejs` + `cartoon-3d-short`, `tiktok_9x16` |
| [generic-explainer](generic-explainer/blueprint.json) | `explainer-data`, `code-tech`, `internal-qa` | `editorial-light`, `youtube_16x9`, chỉ skill lõi + Remotion + bộ `*-vi` |

## Cấu trúc

```text
blueprints/<id>/
  blueprint.json        # id, categories, defaults, parts (payload mặc định của 8 part), defaultKnowledge
  content-templates/    # template cho scripts/new_content.py (placeholder {{…}})
  skills/               # *.framework.md — khung quy trình tổng quát, KHÔNG phải skill cài đặt
blueprints/_shared/context-registry.json   # gói skill, skill/rule ↔ task, dùng bởi channel_ctl load-context & doctor
```

## Gói skill (`skillPacks`)

Thư mục `.agents/skills/` và `.claude/skills/` phải để phẳng vì công cụ chỉ đọc `<tên>/SKILL.md`, và `SKILL.md` không có trường kế thừa. Việc nhóm và kế thừa vì vậy khai báo trong `_shared/context-registry.json`:

| Gói | Nội dung | Cấp cho kênh qua |
| :--- | :--- | :--- |
| `core` | render, QA, âm thanh 5 bus, mổ xẻ video mẫu | mọi blueprint |
| `research` | bóc tách hook | `heritage-reup`, `3d-showcase` |
| `editorial-vi` | biên tập tiếng Việt | mọi blueprint |
| `remotion` | `remotion-best-practices` (router, 13 tài liệu con) | mọi blueprint |
| `threejs` | `threejs` (router, 13 tài liệu con), `cartoon-3d-short` | `3d-showcase` |
| `hue` | skill domain Huế | kho `vn-hue-heritage` |
| `workspace` | dọn dẹp, xem video | không cấp, gọi trực tiếp khi cần |

- **Dùng gói:** `"skillPacks": ["remotion", "editorial-vi"]` trong part của blueprint hoặc trong `knowledge.json`.
- **Thêm, bớt lẻ:** `"skills": ["watch"]` để thêm, `"skills": {"$remove": ["…"]}` để bớt.
- **Kênh thêm gói:** `"skillPacks": ["threejs"]` trong `channel/overrides/categorySkills.json` (part ở chế độ `extend`).
- **Router và tài liệu con:** họ skill lớn gói vào một thư mục, file con là `<skill>/<module>/REFERENCE.md`. `modules` trong registry cho biết tác vụ nào đọc file con nào. Gói lại sau khi cập nhật: `python scripts/bundle_skills.py`.
- **Kế thừa:** skill domain ghi `"extends": ["blueprints/…/x.framework.md"]`. `load-context` trả framework kèm theo skill; `SKILL.md` phải dẫn tới framework và chỉ giữ phần khác.
- **Kiểm tra:** `channel_ctl.py doctor` báo lỗi khi gói không tồn tại, skill không thuộc gói nào hoặc thuộc hai gói, hay `extends` gãy.

## 8 part của một kênh

`coreSkills`, `categorySkills`, `visualTheme`, `packs`, `voice`, `audioPalette`, `qaRules`, `knowledge[]`. Mỗi part chọn một chế độ:

| Chế độ | Ý nghĩa | File trong kênh |
| :--- | :--- | :--- |
| `link` | Đọc trực tiếp nguồn, nguồn đổi thì kênh đổi theo | không có (chỉ hash trong `origin.lock.json`) |
| `extend` | Nguồn + lớp override của kênh (deep-merge; list hỗ trợ `$append` / `$remove`) | `channel/overrides/<part>.json` |
| `fork` | Chép payload (và các file framework được tham chiếu) về kênh, sau đó tách khỏi nguồn | `channel/forks/<part>.json` (+ `channel/forks/<part>/…`) |

Skill domain (gói `hue`) **không** nằm trong blueprint. Chúng đến từ kho tri thức domain mà kênh mount (`knowledge/<kb>/knowledge.json` → `skillPacks`).

Lệnh: xem `python scripts/channel_ctl.py --help`.
