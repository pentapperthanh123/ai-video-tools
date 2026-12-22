# Pack `code-walkthrough` (STUB)

Giải thích code: khối code highlight, con trỏ dòng, diff.

Trạng thái hiện tại là **stub**: pack mới có hợp đồng (`pack.contract.ts`) và README này, chưa có component chạy được và chưa cài dependency nặng nào. `PackRegistry.require()` sẽ từ chối các pack đang ở trạng thái stub.

| Thành phần dự kiến | Lớp QA | Mô tả |
|---|---|---|
| `CodeBlock` | `ui_card` | Khối code có highlight |
| `LineFocus` | `ui_pill` | Làm nổi dòng |
| `DiffView` | `ui_card` | So sánh trước/sau |

**Dependency dự kiến** (chỉ cài khi bắt tay làm pack; pin đúng version, không dùng `^`):
- shiki (chưa cài)

**Quy tắc** (giống mọi pack):
- Chỉ import từ `core/`.
- Không chứa tên riêng hay dữ kiện.
- Vị trí tính theo tỉ lệ 0..1, màu và font lấy từ theme.
- Chuyển động tính từ `useCurrentFrame()`.
