---
paths:
  - "video/**"
  - "packs/**"
  - "projects/*/src/**"
---

# Quy tắc dựng Video bằng Remotion & Three.js

1. **Định dạng đầu ra TikTok / Reels / Shorts:**
   - Hệ tọa độ composition `width={1080}`, `height={1920}`, `fps={30}` (nâng `60` chỉ khi cảnh 3D hoặc kinetic text yêu cầu); **candidate render mặc định xuất `720p` (`720x1280`, `scale = 2/3`)**.
   - Đặt tài sản tĩnh (ảnh, audio voice-over, font, file `.glb`/`.gltf`) trong `projects/<kênh>/assets/public/` và nạp bằng `staticFile()`.
2. **Tuân thủ Remotion Markup (`remotion-best-practices/remotion-markup`):**
   - Dùng `useCurrentFrame()` và `interpolate()` / `spring()` (tính theo `fps` từ `useVideoConfig()`).
   - Không dùng CSS `transition` / `animation` hoặc class animation của Tailwind vì không đồng bộ với renderer theo từng frame.
   - Đặt `useCurrentFrame()` ở component con nhỏ nhất cần đọc frame để tránh re-render toàn scene.
3. **Bắt buộc cho 3D Three.js trong Remotion (`@remotion/three` + `threejs/threejs-react-three-fiber`):**
   - Bọc scene 3D bằng `<ThreeCanvas width={width} height={height}>` kèm ánh sáng (`ambientLight`, `directionalLight`, v.v.).
   - **Cấm dùng `useFrame()`** của `@react-three/fiber`; toàn bộ chuyển động mesh, camera, shader uniform hoặc timeline phải tính từ `useCurrentFrame()`.
   - Mọi `<Sequence>` bên trong `<ThreeCanvas>` phải khai báo `layout="none"`.
4. **Quy trình kiểm tra:**
   - Xem trước bằng `pnpm studio -- <kênh>` trước khi render.
   - Chỉ render video (`python scripts/studio.py render --project <kênh> --ep <ep>`) khi người dùng yêu cầu xuất file.
