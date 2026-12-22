# Pack `comic-explainer`

Bộ thành phần kể chuyện kiểu comic giải thích. Pack chỉ phụ thuộc vào `core/` và **không** chứa địa danh, tên người hay dữ kiện lịch sử. Mọi chữ và dữ liệu (entity, nhãn mốc thời gian, landmark id) do project truyền vào qua props.

| Thành phần | Lớp QA (`data-layer-type`) | Ghi chú |
|---|---|---|
| `ComicCard` | `ui_card` | Viền Rough.js với `seed` cố định, nên kết quả tất định giữa các frame và luồng render. |
| `DistressedStamp` | `ui_pill` | Viền mực vẽ tay bằng perfect-freehand. Hiện kiểu `slam` đúng beat VO (`at`). |
| `CitationBadge` | `ui_card` | Nhận `EntityRecord` từ `data/entities.json` của project. Gắn các thuộc tính `data-citation-*` để QA đối chiếu. |
| `SpanConnector` | `span_connector` | Kết cấu nối hai mép (cầu, cáp…). Phát các thuộc tính abutment và height cho QA `span_support`. |
| `GroundedActor` | `actor` | Đặt chân nhân vật hoặc đạo cụ lên một đường bề mặt (QA `gravity_surface`). |
| `SkyBand` | `sky_bg` / `cloud` / `horizon` | Mây luôn nằm trên dải chân trời. Landmark id là dữ liệu của project. |
| `TimelineStrip` | `timeline` / `ui_pill` | Các mốc hiện theo VO. |
| `PaperTexture`, `RoleAvatar` | — | Texture có seed. Icon vai trò trung tính. |

**Quy tắc**
- Vị trí và kích thước đều là tỉ lệ `0.0 → 1.0` của container (panel nếu có, nếu không thì composition).
- Màu, nét viền, bo góc và font lấy từ theme (`ThemeTokens`). Font được nạp qua `core/fonts`.
- Mọi chuyển động tính từ `useCurrentFrame()` (qua `useReveal`). Không dùng CSS transition, không dùng `Math.random`.
- Phụ thuộc được pin chính xác trong `video/package.json`: `roughjs@4.6.6`, `perfect-freehand@1.2.3`.
