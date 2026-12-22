# Pack `map-story` (STUB)

Bản đồ kể chuyện: đường đi, ghim địa điểm, zoom theo VO.

Trạng thái hiện tại là **stub**: pack mới có hợp đồng (`pack.contract.ts`) và README này, chưa có component chạy được và chưa cài dependency nặng nào. `PackRegistry.require()` sẽ từ chối các pack đang ở trạng thái stub.

| Thành phần dự kiến | Lớp QA | Mô tả |
|---|---|---|
| `RouteLine` | `route` | Đường đi vẽ dần theo frame |
| `PinMarker` | `ui_pill` | Ghim địa điểm + nhãn |
| `MapFrame` | `stage` | Khung bản đồ tile tĩnh/vector |

**Dependency dự kiến** (chỉ cài khi bắt tay làm pack; pin đúng version, không dùng `^`):
- @remotion/maps (chưa cài)
- mapbox-gl hoặc maplibre-gl (chưa cài)

**Quy tắc** (giống mọi pack):
- Chỉ import từ `core/`.
- Không chứa tên riêng hay dữ kiện.
- Vị trí tính theo tỉ lệ 0..1, màu và font lấy từ theme.
- Chuyển động tính từ `useCurrentFrame()`.

Skill tham khảo: `remotion-maps`.
