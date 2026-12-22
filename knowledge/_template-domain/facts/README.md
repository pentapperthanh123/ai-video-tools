# Dữ kiện domain (`facts/`)

Mỗi bản ghi trong `facts.json` có dạng `{ "id", "claim", "source", "verified", "notes" }`.

- Không ghi dữ kiện không có nguồn.
- Không nâng mức chắc chắn của nguồn (`khoảng`, `nghe nói`, `tùy ngày`).
- Dữ kiện chỉ dùng cho một tập ghi vào `projects/<channel>/data/facts_lock.json`.
