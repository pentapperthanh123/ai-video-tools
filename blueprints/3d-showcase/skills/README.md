# Framework skill của blueprint `3d-showcase`

| File / nhóm | Vai trò |
| :--- | :--- |
| [3d-scene.framework.md](3d-scene.framework.md) | Khung quy trình + luật cứng cho cảnh 3D trong Remotion (không phải skill cài đặt) |
| `threejs-*` (13 skill, bộ cài ngoài `CloudAI-X/threejs-skills`) | Kỹ thuật Three.js. Chỉ `link`, không sửa (khóa trong `skills-lock.json`) |
| `cartoon-3d-short` (bộ cài ngoài) | Phong cách 2D-in-3D toon. Luật thay thế theo vùng nằm ở kho domain hoặc skill domain |
| `.claude/rules/threejs-only.md` | Rule path-scoped cho `projects/hue-3d/**` và `packs/*three*/**` |

`load-context --task 3d` chỉ trả về nhóm này cho kênh có blueprint `3d-showcase` (hoặc kênh khác có thêm skill `threejs-*` qua `categorySkills:extend`).
