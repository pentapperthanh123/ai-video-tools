# Image Sourcing Rules

Mọi phần tử hình trong `asset_plan.json` phải thuộc **một** trong 3 nguồn và mang **một** nhãn độ tin cậy.

| Nguồn | Mô tả | Nhãn mặc định |
| :--- | :--- | :--- |
| **A: Vector/SVG** | Vẽ bằng code (`shared/`, `projects/hue-history/episodes/epXX/art.tsx`). Ưu tiên số 1. | `illustrated_reconstruction` |
| **B: Ảnh tư liệu** | Ảnh Public Domain / CC0 / CC BY / CC BY-SA (Wikimedia Commons, thư viện số có giấy phép rõ). | `archival_photo` |
| **C: Ảnh AI** | Sinh theo [ai_image_prompt_template.md](ai_image_prompt_template.md), chỉ dùng làm nền hoặc minh họa không chứa chữ. | `illustrated_reconstruction` |

## Quy tắc cứng

1. **Không có ảnh CC/PD hợp lệ thì tuyệt đối không lấy ảnh có bản quyền.** Thay bằng vector (A) hoặc AI (C), gắn nhãn `illustrated_reconstruction`.
2. Giấy phép chấp nhận: `Public domain`, `CC0`, `CC BY x.x`, `CC BY-SA x.x`. Từ chối NC, ND, "fair use", không rõ giấy phép, ảnh báo chí, ảnh mạng xã hội.
3. Cạnh ngắn ≥ 800 px khi dùng làm ảnh chính. Ảnh nhỏ hơn chỉ dùng trong polaroid nhỏ, và ghi chú ở `notes`.
4. Từ chối ảnh có watermark, logo, chữ đè lên.
5. Xem tận mắt nội dung trước khi dùng. Tên file Commons có thể sai: ví dụ `Chùa Thiên Mụ - Huế (2024) - img 06.jpg` thực chất chụp sông, đã bị loại.
6. Polaroid ảnh tư liệu **bắt buộc** có dòng `credit` ngắn (`Tác giả · Giấy phép`). Thẻ "ẢNH TƯ LIỆU / TƯ LIỆU" tự hiện.
7. Minh họa dựng lại (không phải ảnh thật) dùng `kind="illustrated_reconstruction"`, thẻ sẽ hiện "MINH HỌA DỰNG LẠI / DỰNG LẠI". Không bao giờ chú thích hình vẽ như thể đó là ảnh thật.

## Ghi `projects/hue-history/assets/sources.json`

Mỗi ảnh B một bản ghi:

```json
{
  "id": "truong_tien_2024_grey",
  "kind": "archival_photo",
  "source": "wikimedia_commons",
  "file_title": "File:….jpg",
  "url": "https://commons.wikimedia.org/wiki/File:….jpg",
  "download_url": "https://upload.wikimedia.org/…",
  "local_path": "assets/archive/truong_tien_2024_grey.jpg",
  "author": "Chainwit.",
  "year": "2024",
  "license": "CC BY 4.0",
  "license_url": "https://creativecommons.org/licenses/by/4.0",
  "attribution_text": "Ảnh: Chainwit. · CC BY 4.0 · Wikimedia Commons",
  "used_in_scene": ["ep01-s05-tai-thiet-2026"]
}
```

Ảnh bị loại vẫn ghi vào mục `rejected` kèm lý do để lần sau không tải lại.

## Công cụ

```bash
# 1) tìm ứng viên (tôn trọng rate limit, có backoff khi 429)
python -I .agents/skills/genre-comic-hue/scripts/fetch_archive_assets.py search --spec audit/sourcing/asset_requests.json --out audit/sourcing/asset_candidates.json
# 2) xem ứng viên, chọn file → picks.json; tải + ghi sources.json
python -I .agents/skills/genre-comic-hue/scripts/fetch_archive_assets.py fetch --picks audit/sourcing/picks.json --dest projects/hue-history/assets/public/assets/archive --sources projects/hue-history/assets/sources.json
# 3) kiểm chéo
python -I .agents/skills/genre-comic-hue/scripts/asset_manifest_check.py
```

User-Agent dùng tên client chung chung. Không đưa tên, email hay dự án của người dùng vào request.
