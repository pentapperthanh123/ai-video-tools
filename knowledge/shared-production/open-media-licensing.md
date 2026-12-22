# Quy ước nguồn mở cho ảnh & âm thanh (dùng chung)

Tổng quát hóa từ `genre-comic-hue/references/image_sourcing_rules.md` và skill `video-audio-5layer`. Đường dẫn luôn tương đối theo project: `projects/<channel>/…`.

## Ảnh

| Nguồn | Mô tả | Nhãn `kind` |
| :--- | :--- | :--- |
| A · Vector/SVG | Vẽ bằng code trong `projects/<channel>/src/` | `illustrated_reconstruction` |
| B · Ảnh tư liệu | Public Domain, CC0, CC BY, CC BY-SA có giấy phép rõ | `archival_photo` |
| C · Ảnh AI | Chỉ làm nền hoặc minh họa không chứa chữ | `illustrated_reconstruction` |

- **Chấp nhận:** `Public domain`, `CC0`, `CC BY x.x`, `CC BY-SA x.x`.
- **Từ chối:** NC, ND, "fair use", không rõ giấy phép, ảnh báo chí, ảnh mạng xã hội, ảnh có watermark hoặc logo.
- Không có ảnh hợp lệ thì dùng A hoặc C. Không bao giờ chú thích hình vẽ như ảnh thật.
- Ghi vào `projects/<channel>/assets/sources.json`, mỗi ảnh B một bản ghi gồm:
  `id, kind, source, url, local_path, author, year, license, license_url, attribution_text, used_in_scene`.
  Ảnh bị loại ghi vào mục `rejected` kèm lý do.

## Âm thanh

- **Nguồn:**
  - CC0 (Freesound, cần `FREESOUND_API_KEY`);
  - Mixkit (đăng ký thủ công);
  - DSP tự tổng hợp;
  - AI SFX (ElevenLabs, cần `ELEVENLABS_API_KEY`, có cache theo hash).
- Mọi asset tải về hoặc sinh ra phải ghi vào `projects/<channel>/assets/audio/sources_audio.json` các trường `license`, `author`, `url`, `used_in_scene`, `duration_s`.
- API key chỉ đọc từ `.env` ở gốc studio, không ghi vào code hay config.

## Request ra ngoài

User-Agent dùng tên client chung chung. Không đưa tên, email hay tên dự án của người dùng vào request.
