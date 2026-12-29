# Framework skill của blueprint `3d-showcase`

| File / nhóm | Vai trò |
| :--- | :--- |
| [3d-scene.framework.md](3d-scene.framework.md) | Khung quy trình, luật cứng và bài học góc máy/ánh sáng/hình khối cho cảnh 3D trong Remotion (không phải skill cài đặt) |
| `threejs` (router; 13 tài liệu con từ `CloudAI-X/threejs-skills`) | Kỹ thuật Three.js. Không sửa file con (nguồn ghi ở `threejs/upstream.json`) |
| `cartoon-3d-short` (bộ cài ngoài) | Phong cách 2D-in-3D toon. Luật thay thế theo vùng nằm ở kho domain hoặc skill domain |
| `.claude/rules/threejs-only.md` | Rule path-scoped cho `projects/hue-3d/**` và `packs/*three*/**` |

`load-context --task 3d` chỉ trả về nhóm này cho kênh có blueprint `3d-showcase` (hoặc kênh khác thêm gói `threejs` qua `categorySkills:extend`).
