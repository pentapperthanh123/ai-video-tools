---
name: genre-comic-hue
description: Genre skill cho project hue-history — dựng ảnh bìa + phân cảnh comic 2D neo-brutalist 9:16 (Remotion + SVG, pack comic-explainer) cho series lịch sử – di sản Huế (micro ep01–ep12 + tập phụ), kèm palette âm thanh riêng của series. Dùng khi audit/sinh lại scene Huế, tìm ảnh tư liệu CC/PD có ghi công, viết prompt ảnh AI theo style anchor, khóa dữ kiện theo tập, chạy QA contact sheet trước/sau. Lõi QA/CLI chung xem video-core-qa; âm thanh 5 bus xem video-audio-5layer.
---


# Genre: Comic Huế (hue-history)

> Skill genre cho project `projects/hue-history/` (theme `neo-brutalist-paper`, pack `comic-explainer`). Lõi chung — CLI, QA, gate, cổng thêm kênh mới — nằm ở skill `video-core-qa`; âm thanh 5 bus ở `video-audio-5layer`. Gộp từ skill cũ `hue-story-illustrator` + phần riêng của `hue-story-audio-designer`.

Bộ quy trình dựng hình cho series **“Chuyện trên đôi bờ Hương Giang”**: 12 tập micro (`ep01`…`ep12`, 45–65 s) và 1 tập phụ (`bonus_dau_thau_eiffel`, 55–65 s). Hình được vẽ bằng **code**. Mỗi bìa hoặc phân cảnh là một `<Still>` Remotion 1080×1920 dùng chung thư viện `projects/hue-history/src/shared/`.

- Mã từng tập: `projects/hue-history/src/episodes/epXX/`. Tập phụ: `projects/hue-history/src/episodes/bonus/`.
- Ảnh render: `projects/hue-history/episodes/<ep>/scenes/cover.png`, `scene_NN.png`.
- Thư viện hình cũ chỉ đọc: `projects/hue-history/src/legacy/tap2..tap4/art.tsx`. Chỉ import thành phần vẽ thuần, **không** import scene cũ vì Beat trong đó canh theo VO dài cũ.

## Chế độ chạy (MODE)

| Mode | Làm gì | Đầu ra |
| :--- | :--- | :--- |
| `audit-all` | Quét kịch bản, `projects/hue-history/episodes/*/script.md`, code `projects/hue-history/src/episodes/*`, `projects/hue-history/assets/public/assets/`, ảnh trong `projects/hue-history/episodes/*/scenes/`. Chấm từng bìa/scene theo [qa_checklist.md](references/qa_checklist.md) và luật micro bên dưới (thời lượng > 75 s là FAIL). | `audit/contact_sheet_BEFORE.png`, `audit/audit_report.md`, `audit/migration_plan.json` |
| `regen-failed` | Chỉ dựng lại scene `qa_fail`/`pending` trong `projects/hue-history/episodes/<ep>/out/regen_state.json` (`render-stills.mjs --project hue-history --only-status pending,qa_fail`). | PNG mới + cập nhật state |
| `regen-all` | Lưu trữ render cũ vào `_archive_before_micro_refactor/<ts>/` rồi dựng lại ep01 → ep12 → bonus. Không dừng sau một ảnh hay một tập mẫu. | Toàn bộ `projects/hue-history/episodes/*/scenes/*.png` + `audit/contact_sheet_AFTER_<ep>.png` |
| `regen-episode --ep epXX` | Dựng lại một tập từ đầu đến cuối (VO → beat → scene → still → video → âm thanh). | `projects/hue-history/episodes/epXX/**` |

## Luật Micro-Episode (bắt buộc)

- **Bố cục khóa** (`SceneLayout`): hộp tiêu đề ~21,9% (nằm trong khung 20–24%), khung minh họa 66,7% (khung 66–70%, tọa độ panel 984×1280), khe hở 2,1% (≤ 3–5%).
  - Vùng an toàn: không đặt chữ quan trọng ở `x > 882` khi `y` nằm trong 280–1000 (thanh nút TikTok). Phần `y > 1000` của panel chỉ để trang trí vì có phụ đề và chú thích.
- **Mỗi khung:** 1–2 con số chính, 8–12 từ khóa.
  - Tiêu đề scene là câu hỏi hoặc hook (≤ 6–7 chữ, `<Hl>` cho từ khóa) và không lộ đáp án mà VO chỉ nói về sau.
  - Số liệu kiểm chứng dài đưa vào `projects/hue-history/episodes/<ep>/pinned_comment.md`.
- **Không vẽ dải năm (timeline) thừa mốc:** chỉ vẽ khi lời đọc đi qua đúng các mốc đó, và chỉ những mốc được đọc.
- **5 lớp chiều sâu** ở mọi scene:
  1. L1 trời và skyline;
  2. L2 sông và nền đất;
  3. L3 chủ thể;
  4. L4 thẻ, nhãn, số;
  5. L5 linh vật và mộc.
  Không có pill trôi nổi: mọi Tag hay mũi tên phải chỉ vào một bộ phận thật của hình.
- **3D → toon/cel + viền mực:** cảnh vốn là 3D phải vẽ lại thành 2D SVG, đổ bóng phẳng 2–3 tông, viền `#1E1E1E`, xuất theo lớp PNG nếu cần ghép ngoài. Ví dụ: `ObliqueBridge` góc 3/4 trong `projects/hue-history/src/episodes/ep01/art.tsx`.
- **Bảng màu và font cố định** (`projects/hue-history/src/shared/tokens.ts`):
  - Màu: `#F5EFE6 · #1E1E1E · #2B2D42 · #9E3323 · #C89B3C · #AEB6BF · #4D7C8A` cùng các tông phái sinh trong `C`.
  - Font: Be Vietnam Pro (nhãn, tiêu đề) và Baloo 2 (bong bóng thoại, ca dao). Montserrat ExtraBold chỉ dùng cho số hiển thị lớn khi đã nạp vào tokens.
- **Linh vật Mèo Mệ:** 6 tư thế (neutral, surprised, magnifying_glass, pointing, reading_archive, shrug_question). Bản PNG nền trong suốt nằm ở `projects/hue-history/assets/mascot/`. Mỗi scene tối đa 1 linh vật.
- **Intro/outro tự động:** `projects/hue-history/src/shared/IntroOutro.tsx`, thông số trong `projects/hue-history/project.config.json` (`intro_sec` 1,5 s, `outro_sec` 3,0 s; outro trỏ bình luận ghim và mồi tập kế). Mỗi tập **không** tự vẽ intro/outro.

## Nguồn hình A/B/C

| Nguồn | Khi nào | Công cụ |
| :--- | :--- | :--- |
| **A: vector/SVG** (mặc định) | Mọi chủ thể có thể dựng lại | `projects/hue-history/src/shared/heritage/*`, `art.tsx` của tập |
| **B: ảnh tư liệu CC/PD** | Khi có ảnh hợp lệ (PD/CC0/CC BY/CC BY-SA, cạnh ngắn ≥ 800 px) | `scripts/fetch_archive_assets.py search/fetch --providers commons,openverse[,gallica]` → `projects/hue-history/assets/sources.json`; làm thẻ ảnh bằng `scripts/stylize_photo_card.py` hoặc `Polaroid` |
| **C: ảnh AI** | Chỉ cho nền hoặc chi tiết không có chữ | Prompt theo style anchor bên dưới, ghi `ai_prompts.json` |

- Gallica/BnF: ảnh cổ thường là public domain nhưng BnF thu phí khi dùng thương mại. Ứng viên Gallica luôn `ok=false`; chỉ tải khi pick có `"bnf_reuse_ok": true`. Từ máy chạy script, SRU của Gallica có thể trả 403: tìm tay trên gallica.bnf.fr rồi điền `ark` vào picks.
- **Style anchor AI (cố định, dán nguyên văn):** `2D flat editorial comic illustration, clean bold dark ink outlines (#1E1E1E), warm cream paper texture (#F5EFE6), Hue Vietnam heritage palette (#2B2D42, #9E3323, #C89B3C, #4D7C8A, #AEB6BF), subtle halftone shading, rich architectural details, no baked-in text, no watermark, vertical composition`
- **Cấm giao chữ, số, biển tên tiếng Việt cho model tạo ảnh.** Toàn bộ chữ phải render ở lớp SVG/HTML/Canvas.

## Quy trình một tập micro (`regen-episode`)

Tập mẫu hoàn chỉnh: `projects/hue-history/episodes/ep01/` + `projects/hue-history/src/episodes/ep01/`. Brief cho agent song song: `audit/micro_subagent_brief.md`.

1. **Kịch bản → `projects/hue-history/episodes/<ep>/vo.json`:** 4–6 cảnh, 140–200 tiếng, giọng Huế Level 2, chỉ dùng dữ kiện khóa.
2. **VO + phụ đề + mốc từng từ:** `python scripts/make_episode_vo.py --project hue-history --ep <ep>` (edge-tts `vi-VN-HoaiMyNeural`, tempo qua ffmpeg atempo).
   - Sinh `out/<ep>_vo.wav`, `out/<ep>.srt`, `out/vo_timing.json`, `projects/hue-history/assets/public/subtitles/<ep>.srt`, `projects/hue-history/src/episodes/<ep>/timing.ts`.
3. **Beat sheet chính xác theo từ:**
   ```bash
   python -I .agents/skills/genre-comic-hue/scripts/beat_sheet_from_srt.py --timing projects/hue-history/episodes/<ep>/out/vo_timing.json \
     --spec projects/hue-history/episodes/<ep>/beats_spec.json --ep <ep> --ts projects/hue-history/src/episodes/<ep>/beats.ts \
     --md projects/hue-history/episodes/<ep>/beat_sheet.md --json projects/hue-history/episodes/<ep>/beats.json
   ```
4. **Dựng scene:**
   - Tạo `art.tsx`, `Cover.tsx`, `scenes/SNN*.tsx`, `index.ts` (`EpisodeDef` gồm `stills`, `videoId`, `timeline: timelineFromTiming(TIMING)`, `voiceoverSrc`, `srtPath`).
   - Import `timelineFromTiming` từ `../types`, **không** từ `../registry` (import vòng làm vỡ bundle).
5. **Render ảnh tĩnh + Automated Geometry QA + soi:**
   - Chạy `python scripts/studio.py render-stills --project hue-history --ep <ep>`.
   - Bắt buộc chạy cổng kiểm định hình học tự động:
     `python core/qa/layout_logic_qa.py --ep <ep> --run-dom --out audit/spatial_qa_report.json`
     (Kiểm tra đủ 7 luật bất biến: cầu 100% width `x<=0..>=984`, `MascotAnchor`, zero overlap giữa mascot/UI/mây/caption, dead-space <= 15%, chiều cao cầu >= 28% stage, không gắn sai Tháp Phước Duyên cạnh Cầu Trường Tiền. Script FAIL build nếu còn lỗi `CRITICAL`).
   - Mở từng PNG để soi, chạy `layout_gap_check.py`, rồi tạo contact sheet `audit/contact_sheet_AFTER_<ep>.png`.
6. **Soi khung video:** `npx remotion still src/index.ts <videoId> out.png --frame=N`, với frame = (1,5 + t_VO) × 30. Soi ít nhất 1 khung intro và 1 khung outro.
7. **Âm thanh:** dùng skill `video-audio-5layer` + [audio_hue.md](references/audio_hue.md) (cue theo beat → `studio.py mix` → `studio.py qa-audio`).
8. **MP4:** `npx remotion render src/index.ts <videoId> ../episodes/<ep>/out/<ep>_preview.mp4 --gl=angle --crf=20`.
9. **State:** ghi `projects/hue-history/episodes/<ep>/out/regen_state.json`. Lỗi QA (hình, dữ kiện, âm thanh, > 70 s) đánh `qa_fail`, sửa tối đa 3 vòng.

## Quy trình cũ (bản dài, tham khảo)

1. **Audit.** Render trạng thái hiện tại, rồi chạy `layout_gap_check.py` và `render_contact_sheet.py --groups … --status …`. Mở từng PNG để soi bằng mắt; script chỉ đo khoảng trống.
2. **Lưu trữ.** Chuyển render cũ vào thư mục lưu trữ có timestamp, kèm README. **Không** xóa kịch bản gốc hay ảnh nguồn hợp lệ.
3. **Kế hoạch tài sản.** Mỗi tập có `asset_plan.json`. Mỗi scene liệt kê các phần tử hình, gắn `source` (A/B/C) và nhãn độ tin cậy (`archival_photo` | `illustrated_reconstruction`).
4. **Render có checkpoint.** Chạy `node scripts/render-stills.mjs --project hue-history --ep <ep> --state <state.json>`, hoặc `--id <still-id>` cho một ảnh.
5. **Báo cáo.** Dựng contact sheet BEFORE/AFTER và `before_after_comparison.png` (`render_contact_sheet.py --pairs`), chạy `asset_manifest_check.py`.

## Hiện dần theo lời đọc trong video (VO-synced reveal)

Ảnh tĩnh chứa nhiều thông tin. Trong video, **không** cho mọi thứ hiện ngay khung đầu của cảnh: phần tử nào được lời đọc nhắc tới thì hiện đúng lúc đó (nguyên tắc tiếp giáp thời gian / báo hiệu / phân đoạn). Ảnh tĩnh vẫn hiện đầy đủ. Ví dụ mẫu: tập 1, xem `audit/ep01_reveal_analysis.md`.

1. **Beat spec.** Viết `projects/hue-history/episodes/<ep>/beats_spec.json`, gồm danh sách `{key, scene, phrase, what}`.
   - `phrase` là cụm từ có trong VO của đúng cảnh đó.
   - Thêm `after` khi cụm từ lặp lại, `shift` để lệch giây, `t`/`rel` để cố định thời điểm.
   - Tập micro dùng `--timing vo_timing.json`: khớp từng từ, chính xác tới mốc của TTS. Bản dài cũ dùng `--srt`: nội suy theo ký tự, sai số khoảng ±0,3 s.
2. **Sinh beat sheet.**
   ```bash
   python -I .agents/skills/genre-comic-hue/scripts/beat_sheet_from_srt.py --srt projects/hue-history/assets/public/subtitles/<file>.srt \
     --spec projects/hue-history/episodes/tap_1/beats_spec.json --scenes video/src/compositions/EpisodeVideo.tsx --ep ep01 \
     --ts projects/hue-history/src/episodes/ep01/beats.ts --json projects/hue-history/episodes/tap_1/beats.json --md audit/ep01_beat_sheet.md
   ```
3. **Bọc phần tử.** `import { BEATS as B } from "../beats"`.
   - `<Beat at={B.x} fx="left">…</Beat>` là một lớp phủ toàn panel nên giữ nguyên tọa độ `<At>`/`<PanelSvg>`.
   - `<Beat inline …>` dùng cho một dòng bên trong `DossierCard`; nó giữ chỗ bằng `visibility:hidden` nên bố cục không nhảy.
   - Mỗi mục của `TimelineStrip` nhận `at`. Hiệu ứng tự viết dùng `useReveal()`, ví dụ cọ quét nhũ bạc trong `ep01/scenes/S05TaiThiet2026.tsx`.
   - Hiệu ứng: thẻ dùng `left/right/drop/rise`; mộc và vụ nổ dùng `slam` (chạm đúng chữ); thước, cuộn và mặt cắt dùng `wipe`; bong bóng dùng `pop`.
   - Phần nền (`Backdrop`) và chủ thể chính (cầu) để hiện sẵn.
4. **Camera (tùy chọn).** Thêm `camera: [{ at, zoom, cx, cy }, …]` vào `StillDef` trong `epXX/index.ts` (tọa độ khung 1080×1920). Dùng cho cảnh dày chữ, ví dụ S04 tập 1 phóng 1,22× vào mặt cắt.
5. **Chỉnh tay khi cần đọc kịp.** Nếu mốc rơi sát lúc cắt cảnh (còn dưới khoảng 1,5 s), cho phần tử hiện sớm hơn ở cụm từ dẫn vào.
6. **Kiểm tra.**
   - Chạy `npx tsc --noEmit`.
   - Render khung video trước và sau từng mốc bằng `node scripts/render-stills.mjs --project hue-history --jobs jobs.json`, với `{ "id": "Tap1-…", "frame": N, "out": … }`, rồi gom contact sheet để soi.
   - Render lại ảnh tĩnh để chắc vẫn đầy đủ.
7. **Âm thanh theo mốc.** Gắn cue vào mốc trong `projects/hue-history/episodes/<tap>/sfx_beat_map.json`, rồi chạy `python scripts/retime_cues_from_beats.py --project hue-history --episode <tap>` → `build_audio_mix.py` → `audio_qa_check.py` (xem skill `video-audio-5layer` và [audio_hue.md](references/audio_hue.md)).

## Hard Stop / Resume (bắt buộc)

- Mỗi tập có state riêng `projects/hue-history/episodes/<ep>/out/regen_state.json` (để nhiều agent chạy song song không ghi đè nhau). Cuối đợt, gộp lại thành `audit/regen_state.json`. Script render tự ghi khi có `--state`:
  ```json
  { "updated_at": "2026-12-18T11:10:00Z",
    "scenes": { "ep02-s03-bien-1995": { "ep": "ep02", "file": "projects/hue-history/episodes/ep02/scenes/scene_03.png",
                "status": "done", "rendered_at": "…", "qa_round": 1, "qa_note": "" } } }
  ```
  `status` ∈ `pending | done | qa_fail | fixed`. Script render ghi `pending → done` (hoặc `qa_fail` kèm `RENDER_ERROR`). Sau khi soi bằng mắt, người dựng cập nhật `qa_round`, `qa_note`, và đặt `fixed` (sửa xong) hoặc `qa_fail` (còn lỗi).
- Khi bị ngắt (hết context, lỗi, người dùng dừng): đọc lại `regen_state.json`, **bỏ qua** mục `done`/`fixed`, làm tiếp `pending`/`qa_fail`. Không render lại từ đầu.
- Không coi việc là xong khi mới sửa một ảnh mẫu. Chỉ dừng khi mọi mục là `done`/`fixed` hoặc là `qa_fail` có ghi lý do blocker.

## Khóa dữ kiện (Fact Lock)

Chỉ lấy dữ kiện từ bảng dữ kiện khóa của tập (brief micro, `projects/hue-history/episodes/<ep>/script.md`) và phần "Hồ sơ kiểm chứng" của kịch bản gốc. Chỗ nào thiếu thì ghi `[CẦN XÁC MINH]`. Giữ nguyên các từ chỉ độ chắc chắn ("khoảng", "nhiều tài liệu ghi", "nguồn ghi khác nhau"). Bảng điều kiện FAIL của từng tập nằm ở [qa_checklist.md](references/qa_checklist.md#fact-lock-theo-tập).

## Tệp tham chiếu

- [style_guide.md](references/style_guide.md): bảng màu, nét, bố cục, vùng an toàn, 5 lớp hình, linh vật, kiểu chữ.
- [visual_recipes.md](references/visual_recipes.md): 6 công thức scene và cách ráp chúng bằng thư viện `projects/hue-history/src/shared/`.
- [image_sourcing_rules.md](references/image_sourcing_rules.md): 3 nguồn A/B/C, giấy phép, ghi công, `sources.json`.
- [ai_image_prompt_template.md](references/ai_image_prompt_template.md): style anchor và mẫu prompt; cấm model vẽ chữ.
- [qa_checklist.md](references/qa_checklist.md): 7 tiêu chí PASS/WARN/FAIL và fact lock theo tập.

## Scripts

| Script | Vai trò |
| :--- | :--- |
| `core/qa/layout_logic_qa.py` (chạy: `python scripts/studio.py qa-layout --project hue-history --ep <ep>`) | QA tự động 7 luật không gian/UI (Chromium DOM bbox + raster PNG dead-space <=15%, cầu 100% width, MascotAnchor, zero overlap, landmark Huế); FAIL build nếu có lỗi `CRITICAL`. |
| `scripts/layout_gap_check.py` | Đo dải trống chết, đáy trống, độ phẳng; PASS ≤5%, WARN ≤8%, FAIL >8%. |
| `scripts/render_contact_sheet.py` | Contact sheet (nhóm theo tập, ô MISSING, nhãn trạng thái) và ảnh so sánh trước/sau. |
| `scripts/fetch_archive_assets.py` | Tìm/tải ảnh hợp lệ (PD/CC0/CC BY/CC BY-SA, cạnh ngắn ≥800 px) từ Wikimedia Commons, Openverse và Gallica (Gallica phải có `bnf_reuse_ok`), ghi `sources.json`. |
| `scripts/stylize_photo_card.py` | Biến ảnh tư liệu thành thẻ polaroid halftone/sepia khớp bảng màu (tuỳ chọn; Polaroid trong Remotion đã có sẵn hiệu ứng). |
| `scripts/beat_sheet_from_srt.py` | Từ `beats_spec.json`, sinh mốc thời gian (giây tuyệt đối) cho từng phần tử hình ra `beats.ts`/`beats.json`/bảng `.md`. Có `--timing vo_timing.json` (mốc từng từ, tập micro) hoặc `--srt` (nội suy, bản dài). Script báo lỗi khi không tìm thấy cụm từ hoặc mốc nằm ngoài cảnh. |
| `scripts/make_episode_vo.py` *(gốc repo)* | `vo.json` → VO edge-tts 48 kHz, SRT, `vo_timing.json`, `timing.ts`. |
| `video/scripts/render-stills.mjs` *(gốc repo)* | Bundle 1 lần, render mọi still của một tập vào `projects/hue-history/episodes/<ep>/scenes/` (`--ep`, `--id`, `--only-status`, `--state`, `--jobs`). |
| `projects/hue-history/scripts/derive_asset_plan.py` | Sinh `episodes/<ep>/asset_plan.json` từ code của tập (thành phần vẽ, Polaroid, linh vật, mộc), gắn `derived_from_code: true`. Không ghi đè plan có sẵn trừ khi có `--force`. |
| `scripts/asset_manifest_check.py` | Đối chiếu `asset_plan.json` ↔ `sources.json` ↔ code: ảnh nào thiếu ghi công, file nào không tồn tại, ảnh nào bị dùng mà chưa khai báo. |

## Phong cách 3D toon (tùy chọn)

- [cartoon3d_hue.md](../hue-3d-short/references/cartoon3d_hue.md): cách dùng skill ngoài `cartoon-3d-short` cho tập Huế, gồm các luật thay thế (tiếng Việt, phụ đề, −16 LUFS, intro/outro, khóa dữ kiện), chỗ đặt code và phụ thuộc cần thêm. Chỉ dùng khi người dùng chọn làm bản thử 3D.

## Âm thanh riêng của series

- [audio_hue.md](references/audio_hue.md): palette, beds, intro/outro cue và quy ước từng tập (chuyển từ `hue-story-audio-designer`).
- [sound_palette.md](references/sound_palette.md): bảng âm sắc Huế (chuông, nước, gió, hò…), giấy phép nguồn.

## Dữ liệu project (thay cho hardcode)

| File | Vai trò |
| :--- | :--- |
| `projects/hue-history/project.config.json` | theme, packs, profile, intro/outro, `episode_ids`, alias `bonus`, giọng TTS |
| `projects/hue-history/data/entities.json` | nhân vật/địa danh cho `CitationBadge` |
| `projects/hue-history/data/facts_lock.json` | bảng dữ kiện khóa 13 tập (ep04 còn `[CẦN XÁC MINH]`) |
| `projects/hue-history/data/era_rules.json` | luật thời kỳ (chống lệch niên đại trong hình) |
| `projects/hue-history/data/qa_rules.json` | ngưỡng QA không gian, alias layer, landmark loại trừ |
| `project.config.json` → `episode_overrides` | ngoại lệ từng tập; ví dụ tập phụ đang phát hành bản dài: cue sheet `.long`, QA theo `long_vertical` |
| `projects/hue-history/assets/sources.json` | ghi công ảnh tư liệu |
