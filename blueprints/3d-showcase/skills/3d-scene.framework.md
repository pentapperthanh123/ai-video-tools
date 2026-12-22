# Framework: Cảnh 3D trong Remotion (tổng quát)

Khung cho kênh dựng cảnh 3D bằng `@remotion/three`. Chi tiết kỹ thuật lấy từ nhóm skill `threejs-*` và `cartoon-3d-short`. Luật riêng theo vùng (địa danh, nhân vật, cấm kỵ) đến từ kho domain được mount, ví dụ `{{KNOWLEDGE_INDEX}}`.

## Luật bắt buộc

1. Bọc cảnh bằng `<ThreeCanvas width={width} height={height}>`. Không dùng `<Canvas>` của R3F.
2. Mọi chuyển động (camera, mesh, shader, ánh sáng) lấy từ `useCurrentFrame()`. **Cấm** `useFrame()` và animation tự chạy.
3. Mọi `<Sequence>` trong `<ThreeCanvas>` phải có `layout="none"`.
4. Mặc định `1080x1920 @ 30fps`. Chỉ dùng 60fps khi camera chuyển động nhanh cần mượt.
5. Asset tĩnh đặt ở `projects/{{CHANNEL_ID}}/assets/public/`, nạp bằng `staticFile()`. Mã nằm trong `projects/{{CHANNEL_ID}}/src/`. Không sửa `core/`.

## Quy trình một tập

1. Beat sheet và timing từ VO: `projects/{{CHANNEL_ID}}/src/episodes/<ep>/{beats,timing}.ts`.
2. Shot list: set, camera orbit/dolly theo frame, thời lượng từng shot.
3. Dựng set: geometry, materials (toon), lighting. Bake được thì bake.
4. Overlay 2D: caption, thẻ thông tin. Vị trí dùng tỉ lệ 0–1.
5. QA:
   - `python scripts/studio.py render-stills --project {{CHANNEL_ID}} --ep <ep>`;
   - rồi `qa-video` và `qa-audio` theo profile `{{PROFILE}}`.
