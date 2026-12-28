# Pack `code-walkthrough`

Giải thích code: khối code highlight (`CodeBlock`), con trỏ/pill làm nổi dòng (`LineFocus`), và so sánh diff (`DiffView`).

Trạng thái: **active** (`v1.0.0`) — không cần cài thêm dependency ngoài (dùng tokenizer TypeScript đồng bộ theo frame).

| Thành phần | Lớp QA | Mô tả |
|---|---|---|
| `CodeBlock` | `ui_card` | Khối code có tô màu cú pháp, số dòng, highlight dòng, hiệu ứng gõ chữ |
| `LineFocus` | `ui_pill` | Pill/con trỏ làm nổi dòng hoặc hàm đang được VO giải thích |
| `DiffView` | `ui_card` | So sánh code trước/sau (`remove` / `add` / `context`) hiện dần theo frame |

**Cách dùng:**
```ts
import { CodeBlock, LineFocus, DiffView } from "@packs/code-walkthrough";
```

**Quy tắc:**
- Chỉ import từ `core/`.
- Không chứa tên riêng hay dữ kiện.
- Màu và font lấy từ `ThemeTokens`.
- Chuyển động tính từ `useCurrentFrame()`.
