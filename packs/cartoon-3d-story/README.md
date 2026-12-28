# Pack `cartoon-3d-story`

Kể chuyện hoạt hình phong cách **nhân vật 2D viền mực trong thế giới 3D toon** (`<ThreeCanvas>` + `useCurrentFrame()`).

Trạng thái: **active** (`v1.0.0`).

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `ToonStage3D` | `stage` | Sân khấu 3D toon với trời sáng, đồi xa, đất phẳng, dải sông tuỳ chọn |
| `CartoonActorCard` | `actor` | Nhân vật 2D bean-head vẽ bằng `CanvasTexture` + bóng đổ tiếp đất + nhún nhẹ theo frame |
| `StoryCameraRig` | `camera` | Camera lướt mượt từ góc A sang góc B theo `useCurrentFrame()` |

**Cách dùng:**
```ts
import { ToonStage3D, CartoonActorCard, StoryCameraRig } from "@packs/cartoon-3d-story";
```
