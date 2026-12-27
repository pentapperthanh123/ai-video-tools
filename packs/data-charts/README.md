# Pack `data-charts`

Biểu đồ dữ liệu: cột, đường, số đếm, chạy theo VO. Vẽ bằng HTML/SVG, không cần dependency nào thêm.

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `BarRace` | `chart` | Thanh ngang cùng một tỉ lệ, tính từ 0. Mỗi thanh dài ra đúng tiếng `row.at`; con số luôn ghi cạnh thanh. |
| `LineReveal` | `chart` | Đường vẽ dần. Bỏ trống `y` ở mọi điểm thì thành trục thời gian, khoảng cách giữa các mốc đúng tỉ lệ. `span` tô đậm một đoạn. |
| `CounterStat` | `ui_pill` | Số chạy từ `from` tới `value`, dừng đúng tiếng `at`. |

**Quy tắc**
- Chỉ import từ `core/`. Không chứa tên riêng hay dữ kiện: nhãn, số và màu do project truyền vào.
- `size`, `w`, `h` tính theo hệ tọa độ của khung chứa; màu và font lấy từ theme.
- Chuyển động tính từ `useCurrentFrame()` (qua `useReveal`), nên cần `<RevealProvider>` để hiện theo lời đọc.
- Không cắt gốc trục của `BarRace`, không vẽ thanh sai tỉ lệ.

Đang dùng ở: `projects/hue-3d/src/episodes/ep09/`, `ep10/`. Skill tham khảo: `dataviz`.
