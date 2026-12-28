# Pack `three-showcase`

Trình diễn 3D bằng `@remotion/three` + React Three Fiber (`ThreeCanvas`, `useCurrentFrame`).

Trạng thái: **active** (`v1.0.0`) — dùng các dependency đã pin sẵn trong `video/package.json` (`three`, `@remotion/three`, `@react-three/fiber`).

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `TurntableStage` | `stage` | Bàn xoay sản phẩm/mô hình 3D trong `<ThreeCanvas>` |
| `OrbitCamera` | `camera` | Camera quay quanh mục tiêu theo `useCurrentFrame()` (không dùng `useFrame()`) |
| `ModelLoader` | `asset` | Nạp glTF/GLB tĩnh bằng `GLTFLoader` + `delayRender`/`continueRender` |

**Cách dùng:**
```ts
import { TurntableStage, OrbitCamera, ModelLoader } from "@packs/three-showcase";
```

**Quy tắc:**
- Chỉ import từ `core/`.
- Mọi chuyển động 3D điều khiển bởi `useCurrentFrame()`; cấm `useFrame()`.
- Mọi `<Sequence>` bên trong `<ThreeCanvas>` phải truyền `layout="none"`.
