# Pack `three-showcase` (STUB)

Trình diễn 3D bằng @remotion/three + React Three Fiber (ThreeCanvas, useCurrentFrame).

Trạng thái hiện tại là **stub**: pack mới có hợp đồng (`pack.contract.ts`) và README này, chưa có component chạy được và chưa cài dependency nặng nào. `PackRegistry.require()` sẽ từ chối các pack đang ở trạng thái stub.

| Thành phần dự kiến | Lớp QA | Mô tả |
|---|---|---|
| `TurntableStage` | `stage` | Bàn xoay sản phẩm/mô hình |
| `OrbitCamera` | `camera` | Camera quay theo frame |
| `ModelLoader` | `asset` | Nạp glTF/GLB tĩnh |

**Dependency dự kiến** (chỉ cài khi bắt tay làm pack; pin đúng version, không dùng `^`):
- (không cần thêm)

**Quy tắc** (giống mọi pack):
- Chỉ import từ `core/`.
- Không chứa tên riêng hay dữ kiện.
- Vị trí tính theo tỉ lệ 0..1, màu và font lấy từ theme.
- Chuyển động tính từ `useCurrentFrame()`.

Skill tham khảo: `threejs-react-three-fiber`.
