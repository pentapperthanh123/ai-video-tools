---
paths:
  - "projects/hue-3d/**"
  - "packs/*three*/**"
  - "content/hue-3d/**"
---

# Kênh / pack 3D (Three.js trong Remotion)

1. Cảnh 3D bọc trong `<ThreeCanvas width={width} height={height}>` (`@remotion/three`). **Không** dùng `<Canvas>` của R3F.
2. Mọi chuyển động (camera, mesh, shader, ánh sáng) lấy từ `useCurrentFrame()`. **Cấm** `useFrame()` của `@react-three/fiber` và mọi animation tự chạy (clock, `requestAnimationFrame`, `AnimationMixer.update(delta)` theo thời gian thực).
3. Mọi `<Sequence>` bên trong `<ThreeCanvas>` phải có `layout="none"`.
4. Thiết kế khung `1080x1920 @ 30fps`, **candidate render mặc định xuất `720p` (`720x1280`, `scale = 2/3`)**. Chỉ dùng 60fps khi camera chuyển động nhanh cần mượt.
5. **Skill được dùng:** chỉ `threejs`, `cartoon-3d-short`, `remotion-best-practices`, cùng skill domain do kho mount cung cấp. Danh sách chính xác theo tác vụ: `python scripts/channel_ctl.py load-context --channel hue-3d --task 3d`.
6. **Luật thay thế cho cảnh Huế:** `.agents/skills/hue-3d-short/references/cartoon3d_hue.md`.
   - Không sửa `cartoon-3d-short` hay `threejs/threejs-*`: đó là nội dung cài ngoài.
7. **Pack `packs/*three*/`:** chỉ import `@core`, không hardcode địa danh, không pixel cứng.
