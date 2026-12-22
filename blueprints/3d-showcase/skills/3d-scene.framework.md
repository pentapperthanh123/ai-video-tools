# Framework: Cảnh 3D trong Remotion (tổng quát)

Khung cho kênh dựng cảnh 3D bằng `@remotion/three`. Không nạp toàn bộ các skill 3D/2D cùng lúc: mặc định chỉ dùng nhóm `threejs-*` lõi cho hình khối procedural + `cartoon-3d-short` làm tham chiếu look (bản Huế dùng skill hợp nhất `hue-3d-short` từ kho `vn-hue-heritage`). Nếu kênh có nạp file `.glb`/`.gltf`, animation xương hoặc tương tác chuột mới `extend` thêm `threejs-loaders`, `threejs-asset-pipeline`, `threejs-animation`, `threejs-interaction`.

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
