# Dữ kiện domain (`facts/`)

`facts.json` chỉ chứa dữ kiện **đã có nguồn**, dùng lại được cho nhiều tập hoặc nhiều kênh Huế.

## Mỗi bản ghi

```json
{
  "id": "slug_khong_dau",
  "claim": "Phát biểu ngắn, giữ nguyên ranh giới chắc chắn của nguồn (khoảng / theo … / dị bản)",
  "source": "Tài liệu, URL hoặc đường dẫn file nguồn do người dùng cung cấp",
  "verified": true,
  "notes": "Dị bản, phạm vi áp dụng"
}
```

## Luật

1. Không thêm dữ kiện không có nguồn. Thiếu nguồn thì không ghi ở đây; trong kịch bản đặt `[CẦN XÁC MINH: …]`.
2. Không nâng `khoảng`, `nghe nói`, `tùy ngày` thành khẳng định.
3. Dữ kiện chỉ dùng cho một tập ghi vào `projects/<channel>/data/facts_lock.json`, không ghi ở đây.
4. Chỉ kênh có quyền ghi (`owners` trong `knowledge.json`) được sửa file này. Kênh khác mount `ro`, và `channel_ctl.py sync` của kênh đó sẽ báo khi kho thay đổi.
