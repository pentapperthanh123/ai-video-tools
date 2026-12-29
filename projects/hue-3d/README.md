# Kênh `hue-3d`

Series **Chuyện trên đôi bờ Hương Giang**, bản hoạt hình 3D: 12 tập chính (`ep01`–`ep12`) và một tập phụ (`bonus_dau_thau_eiffel`, mã ngắn `bonus`). Khung dọc 1080×1920, 30 fps.

Luật dựng hình, lời đọc, âm thanh và thứ tự lệnh nằm ở skill [`hue-3d-short`](../../.agents/skills/hue-3d-short/SKILL.md). Đọc nó trước khi sửa một tập.

| Đường dẫn | Chứa gì |
| :--- | :--- |
| `project.config.json` | Cấu hình kênh và ghi đè theo tập |
| `channel.manifest.json`, `channel/`, `origin.lock.json` | Kế thừa blueprint; `resolved.json` và lock do `channel_ctl.py sync` sinh |
| `data/` | Dữ kiện khóa, thực thể, mốc thời kỳ, luật QA |
| `src/episodes/<ep>/` | Mã hình của tập |
| `src/three/`, `src/sheet/` | Engine 3D và lớp chữ dùng chung |
| `episodes/<ep>/` | Lời đọc, mốc, cue, bản render, gói thành phẩm |
| `assets/public/` | Model, âm thanh, bìa, phụ đề nạp lúc render |
| `assets/src/blender/` | File `.blend` và script dựng model; `ep11/` là bộ script Tháp Phước Duyên |
| `scripts/` | Công cụ riêng của kênh |
| `docs/` | Tài liệu riêng của kênh |
| `audit/` | QA và ảnh xem trước |

## Script của kênh

| Script | Việc |
| :--- | :--- |
| `episode_vo.py`, `episode_sound.py` | Phần chung cho lời đọc và âm thanh của tập |
| `foley.py`, `synth_3d_sfx.py`, `series_music.py` | Tiếng động, SFX tổng hợp, nhạc nền theo kế hoạch series |
| `make_cover.py`, `package_episode.py` | Render bìa; đóng gói `dist_final/` |
| `qa_ui_chapters.py`, `qa_shots_proj.mjs`, `qa_3d_sets.mjs`, `motion_qa.py` | QA chữ, khung hình, hình khối, độ mượt |
| `contact_sheet.py`, `dump_counts.mjs` | Ghép ảnh xem nhanh; in mốc của tập |

## Tài liệu

- [Quy trình nhân vật Mèo Mệ 3D](docs/MEO_ME_3D_PIPELINE.md)
- [Đặc tả kiến trúc tập 11: Tháp Phước Duyên](docs/ep11_reference_spec.md)
