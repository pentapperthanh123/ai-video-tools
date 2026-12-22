# legacy/ — mã cảnh của 3 tập dài cũ (trước micro refactor 2026-12-18)

- `tap2/` = Tập 2 dài cũ (3 lần gãy sập + biển Tràng Tiền), `tap3/` = Tập 3 dài (Cầu Mới + 8 cầu), `tap4/` = Tập 4 dài (chùa Thiên Mụ).
- **Không đăng ký** trong `episodes/registry.tsx` nên không hiện trong Studio. Giữ lại làm thư viện hình vẽ: các tập micro mới import trực tiếp, ví dụ `import { ... } from "../../../legacy/tap2/art"`.
- Ảnh render cũ nằm ở `_archive_before_micro_refactor/<timestamp>/renders/`.
