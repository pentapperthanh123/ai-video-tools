---
name: video-reference-deconstructor
description: >-
  Mổ xẻ một video tham chiếu (file .mp4 hoặc URL chỉ lấy phụ đề) thành số đo
  khách quan và khuôn cấu trúc clean-room: cắt cảnh, nhịp, hook, beat, archetype
  shot, bố cục chữ, loudness, khoảng lặng, onset. Sau đó nhân bản thành Skill,
  Blueprint hoặc khung Project/Episode bằng core/analyzer. Dùng cho mọi kênh và
  danh mục khi có video mẫu cần học nhịp dựng. Không dùng để tải lại, chép lời
  thoại, cắt footage hay ảnh của nguồn; không viết kịch bản hoàn chỉnh (dùng
  skill script của kênh); nếu chỉ có transcript chữ thì dùng tầng text
  tiktok-hook-deconstructor.
---

# Video Reference Deconstructor

Bước **research** dùng chung mọi kênh. Máy đo phần khách quan, agent điền phần ngữ nghĩa, rồi một lệnh nhân bản ra tài sản tái sử dụng. Chỉ giữ **cấu trúc**: thời gian, vai trò, archetype, bố cục, động học âm thanh. Câu chữ, tên riêng, hình và tiếng của nguồn không đi ra khỏi thư mục ref.

```
content/<channel>/02_research/<ref_id>/
  raw/                         media nguồn (gitignore, không bao giờ promote)
  frames/ contact_sheet_ref.png   khung đầu/giữa/cuối mỗi shot (gitignore)
  transcript_timed.json        lời gốc có timestamp (gitignore, chỉ để đo + chặn trùng)
  ref_metrics.json             số đo đầy đủ
  ref_blueprint.template.json  máy điền phần đo, phần ngữ nghĩa để trống
  ref_blueprint.json           bản agent đã điền, status=complete (schema: core/analyzer/schemas/ref_blueprint.schema.json)
```

## Quy trình 4 bước

1. **Chạy deconstruct** (CPU, không cần GPU):

   ```bash
   python -m core.analyzer.deconstruct_ref --input <file.mp4> --channel <id> --ref-id <slug> [--subs <file.srt>] [--usage own|licensed|reference-only]
   ```

   - URL: thêm `--confirm-rights`. Lệnh chỉ lấy phụ đề và metadata (yt-dlp), không tải video. Đặt file bạn có quyền dùng vào `raw/` rồi chạy lại với `--input`.
   - Thiếu thư viện tùy chọn thì chạy fallback, ghi rõ trong `ref_metrics.json → analyzer`:
     - PySceneDetect → FFmpeg `scdet`;
     - OpenCV → numpy frame-diff;
     - librosa → numpy energy-flux (không có beat grid);
     - faster-whisper (cpu, int8) → `transcript_status: "missing"`.
2. **Soi và điền blueprint:**
   - Mở `contact_sheet_ref.png`, `ref_metrics.json` và `transcript_timed.json`.
   - Chép `ref_blueprint.template.json` thành `ref_blueprint.json`, rồi điền theo [references/analysis_rubric.md](references/analysis_rubric.md):
     - `hook_pattern`, `beat_roles[]`, `shot_archetypes[].archetype/camera/text`;
     - `layout_zones` (tỉ lệ 0–1), `text_density`, `audio_dynamics`;
     - `suggested_packs`, `suggested_blueprint`, `derived_rules[]`, `retention`.
   - Nếu chỉ có lời thoại, dùng quy trình 4 lớp của `tiktok-hook-deconstructor` làm tầng text, nhưng chỉ ghi **mẫu** (`[CON SỐ] + dấu hỏi`), không ghi câu gốc.
3. **Clean-room check:**
   - Liệt kê `cleanRoom.forbiddenTerms`: tên kênh/người tạo, thương hiệu, người, địa danh của nguồn.
   - Viết lại mọi ghi chú bằng lời của mình.
   - Đặt `verbatimRemoved`, `properNounsRemoved`, `noSourceMedia` = true rồi `status: "complete"`.
   - `promote_ref.py` tự chặn khi có forbiddenTerm, khi trùng ≥ 5 từ liên tiếp với transcript, hoặc khi có đường dẫn media/URL/handle. Khi bị chặn, nó không ghi gì.
4. **Nhân bản rồi validate:**

   ```bash
   python -m core.analyzer.promote_ref --ref <dir> to-skill --name <kebab-name> --scope shared|blueprint:<id>|channel:<id> [--merge-with <skill>]
   python -m core.analyzer.promote_ref --ref <dir> to-blueprint --id <category-slug> [--base <blueprint>]
   python -m core.analyzer.promote_ref --ref <dir> to-project --id <slug> --mode new-channel [--blueprint <id>]
   python -m core.analyzer.promote_ref --ref <dir> to-project --mode new-episode --target-channel <id> [--ep epNN] [--register]
   python scripts/validate_workspace.py --sync
   python scripts/channel_ctl.py doctor
   ```

   - Thêm `--dry-run` để xem kế hoạch trước khi ghi.
   - Tên skill phải theo chuẩn Agent Skills `^[a-z0-9]+(-[a-z0-9]+)*$`.
   - Nguồn gốc ghi trong `origin.lock.json` cạnh tài sản sinh ra (chỉ mã băm), tách khỏi `skills-lock.json`.

## Đầu ra của `to-project`

- `script.md`: slot theo beat, có ngân sách từ, `[VO — VIẾT MỚI]` và `[CẦN XÁC MINH]`.
- `scene_manifest.json`: `timeline[].from/dur` (frame) khớp đúng các cắt của ref; `asset` để trống.
- `beats.json`: key `bNN_<role>` + `cutNN`, dùng được cho retime cue.
- `audio_cue_sheet.json`: hợp lệ `AudioCueSheetModel`. Mỗi lần cắt có một whoosh, mỗi beat có một hero hit, khoảng lặng trước cắt thành `bgm_drop_before_ms`; asset để trống.
- `ref_origin.json`.

## Không làm

- Không commit `raw/`, `frames/`, contact sheet hay transcript của nguồn bên thứ ba (đã có trong `.gitignore`).
- Không đưa câu thoại, tên riêng hay khung hình của nguồn vào `SKILL.md`, `blueprints/` hay `projects/`.
- Không bịa dữ kiện cho kênh đích. Thứ được nhân bản là nhịp, không phải nội dung.
