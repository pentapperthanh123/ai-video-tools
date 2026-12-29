# Pack `map-story`

Bản đồ kể chuyện: đường đi, ghim địa điểm, zoom theo VO. Bản đồ vẽ bằng SVG từ tọa độ do project truyền vào, không dùng tile, không gọi mạng, không cần dependency nào thêm.

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `MapFrame` | `stage` | Biển, đất liền (`land`), sông (`rivers`). Truyền `view` đã nội suy bằng `mixView` để lia và zoom. |
| `RouteLine` | `route` | Đường đi vẽ dần từ `at` trong `dur` giây. `head` là vật đi ở đầu đường (mặc định là mũi tên). |
| `PinMarker` | `ui_pill` | Ghim + nhãn, rơi xuống đúng tiếng `at`. |

**Quy tắc**
- Tọa độ luôn là `[kinh độ, vĩ độ]`. Đường bờ vẽ tay chỉ để minh họa thì ghi rõ trên hình.
- `RouteLine` và `PinMarker` phải nằm trong `<MapFrame>`.
- Chỉ import từ `core/`. Không chứa tên riêng hay dữ kiện.
- Kích thước tính theo tỉ lệ của khung chứa; màu và font lấy từ theme.
- Chuyển động tính từ `useCurrentFrame()` (qua `useReveal`), nên cần `<RevealProvider>` để hiện theo lời đọc.

Đang dùng ở: `projects/hue-3d/src/episodes/ep09/`. Cần tile bản đồ thật thì xem `remotion-maps/REFERENCE.md` trong skill `remotion-best-practices`.
