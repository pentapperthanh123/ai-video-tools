---
paths:
  - "projects/hue-history/**"
  - "content/hue-history/**"
  - "channels/_archived/hue-history/**"
---

# Kênh `hue-history` (đang lưu trữ)

- **Trạng thái:** `projects/hue-history/` đã gỡ khỏi working tree (còn trong git `79ef9ba`). Manifest lưu trữ nằm ở `channels/_archived/hue-history/channel.manifest.json`.
- **Dùng làm nguồn clone:** `python scripts/channel_ctl.py clone --from hue-history --to <slug> --parts …`. Nội dung tập (episodes, assets) **không** được clone.
- **Ngữ cảnh:**
  - blueprint `heritage-reup`, category `hue-cua-tui`;
  - kho `vn-hue-heritage` (ro) + `shared-production` (ro);
  - skill domain `genre-comic-hue`, `hue-reup-adapter`, `hue-voice-localizer`.
  - Nạp gọn bằng `python scripts/channel_ctl.py load-context --channel hue-history --task <task>`.
- **Khôi phục project:** `git restore --source 79ef9ba -- projects/hue-history`. Chỉ làm khi người dùng yêu cầu. Sau đó chạy `channel_ctl.py doctor`.
- **Dữ kiện:**
  - Dữ kiện khóa theo tập thuộc `facts_lock.json` của project.
  - Chính tả địa danh theo `knowledge/vn-hue-heritage/places-glossary.md`.
  - Không bịa mốc lịch sử; thiếu nguồn thì đặt `[CẦN XÁC MINH]`.
