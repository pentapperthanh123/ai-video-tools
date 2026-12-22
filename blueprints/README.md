# `blueprints/` — preset theo danh mục

Mỗi blueprint là bộ mặc định cho một **loại kênh**. `config/categories.json` trỏ mỗi category tới một blueprint qua `blueprintPath`. Kênh khai báo blueprint mình kế thừa trong `projects/<id>/channel.manifest.json` (`extendsBlueprint`).

| Blueprint | Category | Mặc định |
| :--- | :--- | :--- |
| [heritage-reup](heritage-reup/blueprint.json) | `history-heritage`, `hue-cua-tui`, `map-travel` | comic 2D, `neo-brutalist-paper`, pack `comic-explainer`, `tiktok_9x16` |
| [3d-showcase](3d-showcase/blueprint.json) | `animation-3d`, `hue-cua-tui` | 3D toon, nhóm `threejs-*` + `cartoon-3d-short`, `tiktok_9x16` |
| [generic-explainer](generic-explainer/blueprint.json) | `explainer-data`, `code-tech`, `internal-qa` | `editorial-light`, `youtube_16x9`, chỉ skill lõi + Remotion + bộ `*-vi` |

## Cấu trúc

```text
blueprints/<id>/
  blueprint.json        # id, categories, defaults, parts (payload mặc định của 8 part), defaultKnowledge
  content-templates/    # template cho scripts/new_content.py (placeholder {{…}})
  skills/               # *.framework.md — khung quy trình tổng quát, KHÔNG phải skill cài đặt
blueprints/_shared/context-registry.json   # skill/rule ↔ task, dùng bởi channel_ctl load-context & doctor
```

## 8 part của một kênh

`coreSkills`, `categorySkills`, `visualTheme`, `packs`, `voice`, `audioPalette`, `qaRules`, `knowledge[]`. Mỗi part chọn một chế độ:

| Chế độ | Ý nghĩa | File trong kênh |
| :--- | :--- | :--- |
| `link` | Đọc trực tiếp nguồn, nguồn đổi thì kênh đổi theo | không có (chỉ hash trong `origin.lock.json`) |
| `extend` | Nguồn + lớp override của kênh (deep-merge; list hỗ trợ `$append` / `$remove`) | `channel/overrides/<part>.json` |
| `fork` | Chép payload (và các file framework được tham chiếu) về kênh, sau đó tách khỏi nguồn | `channel/forks/<part>.json` (+ `channel/forks/<part>/…`) |

Skill domain (`hue-*`, `genre-comic-hue`) **không** nằm trong blueprint. Chúng đến từ kho tri thức domain mà kênh mount (`knowledge/<kb>/knowledge.json` → `skills`).

Lệnh: xem `python scripts/channel_ctl.py --help`.
