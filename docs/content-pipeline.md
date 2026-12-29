# Quy trình nội dung

Mỗi item đi qua 4 stage trong `content/<kênh>/`, rồi sang `projects/<kênh>/episodes/<ep>/` để dựng.

| Stage | Việc | Skill chính |
| :--- | :--- | :--- |
| `01_inbox` | Nhận link, transcript, ý tưởng; ghi nguồn và mục tiêu | |
| `02_research` | Đo nhịp video mẫu, bóc hook, đối chiếu dữ kiện | `video-reference-deconstructor`, `tiktok-hook-deconstructor` |
| `03_scripts` | Chuyển thể sang bối cảnh Huế, chỉnh giọng nói | `hue-reup-adapter`, `hue-voice-localizer`, `humanizer-vi` |
| `04_ready` | Soát chính tả, địa danh, số liệu; chốt để thu âm | `style-guide-vi`, `grammar-checker-vi` |

## Làm một item mới

1. Tạo item từ template của blueprint:
   ```powershell
   python scripts/new_content.py --channel hue-3d --slug "bun-bo-hem-kim-long"
   ```
   Bỏ `--channel` thì dùng `default_project` trong `config/studio.config.json`.
2. Dán transcript hoặc ý tưởng vào `content/hue-3d/01_inbox/<YYYY-MM-DD>_<slug>/`.
3. Trước mỗi bước, nạp ngữ cảnh: `python scripts/channel_ctl.py load-context --channel hue-3d --task <research|script|…>`.
4. Khi item tới `04_ready/`, dựng tập trong `targetEpisodesDir` ghi ở `item.json`.

Mẫu của kênh tham khảo dán vào [references/channels/](../references/channels/dao-quanh-da-nang.md); có mẫu thật thì phần bóc hook mới sát.

Các thư mục phẳng `content/01_inbox` … `content/04_ready` là bản cũ, giữ cho item đã có (`new_content.py --legacy-flat`). Item mới luôn đặt theo kênh.

## Reference Lab: học nhịp từ video mẫu

Đo **cấu trúc** của video mẫu (cắt cảnh, hook, beat, bố cục chữ, loudness, khoảng lặng), không mang theo lời, tên riêng hay hình của nguồn. Mã ở `core/analyzer/`.

1. **Đo** (chạy bằng CPU). Thiếu PySceneDetect, OpenCV, librosa hoặc faster-whisper thì tự chuyển sang FFmpeg/numpy và ghi rõ trong `ref_metrics.json`:
   ```powershell
   python -m core.analyzer.deconstruct_ref --input <video.mp4> --channel <kênh> --ref-id <slug> [--subs <file.srt>]
   ```
   Kết quả ở `content/<kênh>/02_research/<slug>/`.
2. **Điền** `ref_blueprint.json` từ file template sau khi soi contact sheet (`status=complete`, `cleanRoom.*=true`).
3. **Nhân bản** thành skill, blueprint hoặc khung tập:
   ```powershell
   python -m core.analyzer.promote_ref --ref content/<kênh>/02_research/<slug> to-skill --name <tên> --scope shared
   python -m core.analyzer.promote_ref --ref content/<kênh>/02_research/<slug> to-blueprint --id <slug>
   python -m core.analyzer.promote_ref --ref content/<kênh>/02_research/<slug> to-project --mode new-episode --target-channel <kênh>
   ```
   Lệnh tự chặn từ cấm, đoạn trùng từ 5 từ trở lên với transcript, và đường dẫn media.

- Media nguồn (`raw/`, `frames/`, `contact_sheet_ref.png`, `transcript_timed.json`) không commit.
- Portal: **Content pipeline → Reference Lab** liệt kê ref và có nút tạo Skill hoặc Episode.
- Schema: `core/analyzer/schemas/ref_blueprint.schema.json` (`python -m core.analyzer.ref_models --check`).
