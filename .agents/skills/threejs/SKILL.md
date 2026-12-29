---
name: threejs
description: >-
  Router cho 13 tài liệu Three.js (WebGL, WebGPU, TSL): scene, camera, renderer,
  React Three Fiber, geometry, material, ánh sáng và bóng đổ, texture, shader
  GLSL, hậu kỳ (bloom, DOF, AO), hiệu năng, animation, nạp và nén model glTF/GLB,
  raycasting và điều khiển camera. Dùng khi dựng hoặc sửa cảnh 3D, vật liệu, ánh
  sáng, shader, hiệu ứng, hoặc khi cảnh 3D chậm. Không dùng cho luật riêng của
  Remotion (xem remotion-best-practices) hay look toon (xem cartoon-3d-short).
---

# Three.js

Chọn đúng tài liệu rồi chỉ đọc file đó; không đọc cả bộ. Trong các file con, tên như `threejs-geometry` chỉ thư mục cùng tên ở đây.

**Khi dựng trong Remotion, luật dự án thắng ví dụ trong tài liệu:** bọc cảnh bằng `<ThreeCanvas>`, chuyển động chỉ lấy từ `useCurrentFrame()`, cấm `useFrame()` và mọi vòng lặp tự chạy.

## Lõi

| Việc cần làm | Đọc |
| :--- | :--- |
| Scene, camera, renderer, tone mapping, transform, dọn bộ nhớ | [threejs-fundamentals](threejs-fundamentals/REFERENCE.md) |
| Viết scene bằng React Three Fiber, drei | [threejs-react-three-fiber](threejs-react-three-fiber/REFERENCE.md) |
| Hình khối, chữ 3D, buffer, gộp, instancing, batching | [threejs-geometry](threejs-geometry/REFERENCE.md) |
| Vật liệu PBR, toon, unlit, blending, stencil | [threejs-materials](threejs-materials/REFERENCE.md) |
| Đèn, bóng đổ, shadow acne, HDR environment | [threejs-lighting](threejs-lighting/REFERENCE.md) |
| Shader GLSL, uniform, mở rộng vật liệu có sẵn, TSL | [threejs-shaders](threejs-shaders/REFERENCE.md) |
| Texture, color space, UV, canvas texture, render target | [threejs-textures](threejs-textures/REFERENCE.md) |
| Bloom, DOF, AO, grade, hiệu ứng toàn màn hình | [threejs-postprocessing](threejs-postprocessing/REFERENCE.md) |
| Cảnh chậm, giật, tốn bộ nhớ; draw call, LOD | [threejs-performance](threejs-performance/REFERENCE.md) |

## Chỉ khi cần

| Việc cần làm | Đọc |
| :--- | :--- |
| Animation xương, keyframe, morph target | [threejs-animation](threejs-animation/REFERENCE.md) |
| Nạp glTF/GLB, Draco, KTX2, cache, clone | [threejs-loaders](threejs-loaders/REFERENCE.md) |
| Nén và kiểm tra model bằng gltf-transform | [threejs-asset-pipeline](threejs-asset-pipeline/REFERENCE.md) |
| Raycasting, kéo thả, điều khiển camera (web tương tác) | [threejs-interaction](threejs-interaction/REFERENCE.md) |

Các file con lấy nguyên văn từ `CloudAI-X/threejs-skills` (nguồn và mã băm ở `upstream.json`): không sửa tay. Cập nhật bằng cách cài lại bản mới rồi chạy `python scripts/bundle_skills.py`.
