---
paths:
  - "video/**"
---

# Quy tắc dựng Video bằng Remotion & Three.js

1. **Định dạng đầu ra TikTok / Reels / Shorts:**
   - Mặc định `width={1080}`, `height={1920}`, `fps={30}` (nâng `60` chỉ khi cảnh 3D hoặc kinetic text yêu cầu).
   - Đặt tài sản tĩnh (ảnh, audio voice-over, font, file `.glb`/`.gltf`) trong `video/public/` và nạp bằng `staticFile()`.
2. **Tuân thủ Remotion Markup (`remotion-markup`):**
   - Dùng `useCurrentFrame()` và `interpolate()` / `spring()` (tính theo `fps` từ `useVideoConfig()`).
   - Không dùng CSS `transition` / `animation` hoặc class animation của Tailwind vì không đồng bộ với renderer theo từng frame.
   - Đặt `useCurrentFrame()` ở component con nhỏ nhất cần đọc frame để tránh re-render toàn scene.
3. **Bắt buộc cho 3D Three.js trong Remotion (`@remotion/three` + `threejs-react-three-fiber`):**
   - Bọc scene 3D bằng `<ThreeCanvas width={width} height={height}>` kèm ánh sáng (`ambientLight`, `directionalLight`, v.v.).
   - **Cấm dùng `useFrame()`** của `@react-three/fiber`; toàn bộ chuyển động mesh, camera, shader uniform hoặc timeline phải tính từ `useCurrentFrame()`.
   - Mọi `<Sequence>` bên trong `<ThreeCanvas>` phải khai báo `layout="none"`.
4. **Quy trình kiểm tra:**
   - Xem trước bằng `npx remotion studio` trước khi render.
   - Chỉ chạy `npx remotion render` khi người dùng yêu cầu xuất file video.
