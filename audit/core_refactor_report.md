# Báo cáo refactor core — Video Studio đa thể loại

Ngày: 2026-12-18 · Checkpoint: `audit/core_refactor_state.json` (P0–P7) · Snapshot gốc: `_archive_before_core_refactor/20261218-213000/`

Kết quả: studio tách thành **Core + Themes + Packs + Projects + Split Skills**. Series Huế chạy từ `projects/hue-history/`. Kênh mới chỉ cần theme, pack và `projects/<slug>/`, không sửa `core/`. Có 3 tỉ lệ khung qua profile: 9:16, 16:9 và 1:1.

## 1. Bảng gate P7

| # | Gate | Kết quả | Bằng chứng |
| :- | :--- | :--- | :--- |
| 1 | Ranh giới import (`check_boundaries.py`) | **PASS**: 0 import ngược, 0 tên riêng, 0 đường dẫn ổ đĩa, 0 pixel canvas trong `core/ themes/ packs/` | `audit/gates/gate1_boundaries.txt` |
| 2a | Version pin | **PASS**: 8 gói `remotion` + `@remotion/*` cùng bản `4.0.550`, không có `^`. Gói ngoài Remotion (three, R3F, roughjs, perfect-freehand) cũng đã pin | `audit/gates/gate2_versions_types_fonts.txt` |
| 2b | Type check `tsc --noEmit` | **PASS**: sạch | như trên |
| 2c | Font tiếng Việt (`verify-fonts.mjs`) | **PASS**: 6 font theme đều có subset `vietnamese` và đủ weight khai báo; không gọi `loadFont()` không tham số | như trên |
| 2d | Render chữ Việt "Đỗ Trường Tiền — 6 vài, 12 nhịp; ộ ẵ ệ ủ" | **PASS** (đã soi bằng mắt): dấu chồng đúng ở serif và sans, không ra ô vuông | `projects/_smoke_test/episodes/smoke01/scenes/scene_01.png` |
| 2e | Schema config / project / qa_rules | **PASS** | `python -m core.contracts.export_schemas --check` |
| 3 | Golden regression Huế ep01 | **PASS**: stills, DOM geometry, audio trùng tuyệt đối. 56 khung video render PNG từ **mã trước refactor** và **mã hiện tại** cũng trùng bit (52/56 ngay lượt đầu; 4 khung còn lại trùng 4/4 khi render lại, vì lệch ở lượt đầu là nhiễu của Chrome, có cả khi render cùng một mã hai lần) | xem §5; `audit/refactor_golden_after/golden_frames_ep01*.json`; `audit/refactor_before_after_hue.png` |
| 4 | `_smoke_test` 16:9: qa-layout + qa-video | **PASS**: layout 2/2, 0 critical; video 1920×1080 h264 30 fps 5,01 s, −14,2 LUFS, −5,3 dBTP, `technical_defects: []` | `audit/gates/gate4_multi_aspect.txt` |
| 4+ | Đa tỉ lệ: biến thể 1:1 (`square_1x1`) | **PASS**: 1080×1080, `technical_defects: []`. Đã soi contact sheet | `projects/_smoke_test/audit/video_qa/smoke01_final_candidate_square_1x1/` |
| 4+ | Đa tỉ lệ: biến thể 9:16 (`tiktok_9x16`) | Layout dựng đúng. QA video báo **2 CRITICAL đúng như dự kiến**: thời lượng 5 s nằm ngoài [40, 70] s; master −14,2 LUFS lệch đích −16 ± 1 vì chỉ trộn cho 16:9. Biến thể này chỉ chứng minh layout chuyển tỉ lệ được, **không** phải bản phát hành TikTok | như trên |
| 5 | CLI end-to-end | **PASS**: 10/10 lệnh exit 0 (xem §7) | `audit/gates/gate5_cli_e2e.txt` |
| 6 | Báo cáo này | **DONE** | |

Không có gate nào BLOCKED hay MANUAL_REVIEW. Hai mục MANUAL_REVIEW của bản trước đã xử lý ở đợt sửa (§11): khung video ep01 nay có bằng chứng trùng bit; `CitationBadge` của pack co chữ theo số dòng ước tính nên vừa thẻ ở cả 16:9 và 1:1 (đã soi bằng mắt).

## 2. Cây thư mục mới (rút gọn)

```text
config/
├── qa_profiles.json
└── studio.config.json
core/
├── audio/
│   ├── audio_qa_check.py
│   ├── build_audio_mix.py
│   ├── dsp.py
│   ├── fetch_cc_sfx.py
│   ├── generate_ai_sfx.py
│   ├── make_episode_vo.py
│   ├── retime_cues_from_beats.py
│   └── tts_common.py
├── captions/
│   ├── CaptionTrack.tsx
│   └── index.ts
├── contracts/
│   ├── audio.ts
│   ├── caption.ts
│   ├── entity.ts
│   ├── export_schemas.py
│   ├── index.ts
│   ├── layout.ts
│   ├── models.py
│   ├── project.ts
│   └── theme.ts
├── engine/
│   ├── PackRegistry.ts
│   ├── StudioComposition.tsx
│   ├── StudioRoot.tsx
│   ├── camera.ts
│   ├── index.ts
│   ├── profiles.ts
│   └── types.ts
├── fonts/
│   └── index.ts
├── layout/
│   ├── Reveal.tsx
│   ├── SceneLayoutShell.tsx
│   ├── index.ts
│   ├── qa.ts
│   └── regions.ts
├── qa/
│   ├── layout_logic_qa.py
│   └── video_qa_probe.py
├── transitions/
│   └── index.ts
├── index.ts
└── paths.py
themes/
├── editorial-light.ts
├── index.ts
└── neo-brutalist-paper.ts
packs/
├── code-walkthrough/
│   ├── README.md
│   └── pack.contract.ts
├── comic-explainer/
│   ├── CitationBadge.tsx
│   ├── ComicCard.tsx
│   ├── DistressedStamp.tsx
│   ├── GroundedActor.tsx
│   ├── PaperTexture.tsx
│   ├── README.md
│   ├── RoleAvatar.tsx
│   ├── SkyBand.tsx
│   ├── SpanConnector.tsx
│   ├── TimelineStrip.tsx
│   ├── geometry.ts
│   ├── index.ts
│   └── pack.contract.ts
├── data-charts/
│   ├── README.md
│   └── pack.contract.ts
├── map-story/
│   ├── README.md
│   └── pack.contract.ts
└── three-showcase/
    ├── README.md
    └── pack.contract.ts
projects/
├── _smoke_test/
│   ├── assets/
│   ├── audit/
│   ├── data/
│   ├── episodes/
│   ├── src/
│   └── project.config.json
└── hue-history/
    ├── assets/
    ├── audit/
    ├── data/
    ├── dist_final/
    ├── episodes/
    ├── scripts/
    ├── src/
    └── project.config.json
```

Engine host: `video/` (`node_modules`, `remotion.config.ts`, `src/Root.tsx`, `src/*.generated.ts`, `scripts/*.mjs`). Skill: `.agents/skills/{video-core-qa, video-audio-5layer, genre-comic-hue, _legacy_redirects}`, đồng bộ sang `.claude/skills/`.

## 3. Bảng ánh xạ cũ → mới

### 3a. Di chuyển file (17 + 1 lệnh `rename`, không copy, không xóa; nhật ký ở `audit/refactor_moves.json`)

| Cũ | Mới |
| :--- | :--- |
| `video/src/episodes` | `projects/hue-history/src/episodes` |
| `video/src/shared` | `projects/hue-history/src/shared` |
| `video/src/legacy` | `projects/hue-history/src/legacy` |
| `video/src/compositions` | `projects/hue-history/src/_replaced_by_core/compositions` (đã thay bằng `core/engine/StudioComposition.tsx`) |
| `video/public` | `projects/hue-history/assets/public` |
| `shared/audio` | `projects/hue-history/assets/audio/library` |
| `shared/mascot` | `projects/hue-history/assets/mascot` |
| `shared/data/entities.json` (bản đầy đủ hơn) | `projects/hue-history/data/entities.json` |
| `video/src/shared/data/entities.json` (bản trùng) | `projects/hue-history/src/_replaced_by_core/entities.video-src-copy.json` |
| `assets/audio/{sources_audio.json, ai_sfx_prompts.json, cc0_manifest.json, cache}` | `projects/hue-history/assets/audio/…` |
| `shared/audio/intro_outro_cues.json` | `projects/hue-history/assets/audio/intro_outro_cues.json` |
| `video/public/assets/sources.json` | `projects/hue-history/assets/sources.json` |
| `episodes/` | `projects/hue-history/episodes/` |
| `projects/hue-history/src/episodes/bonus/asset_plan.json` (bản trùng byte với `asset_plan.long.json`, id cũ `ep01-*`) | `projects/hue-history/src/_replaced_by_core/bonus.asset_plan.long-duplicate.json` (đợt sửa) |
| `dist_final/` | `projects/hue-history/dist_final/` |

Sửa 32 chuỗi đường dẫn trong JSON (`shared/audio/` → `assets/audio/library/`, `video/public/` → `assets/public/`). Bản gốc nằm trong snapshot.

### 3b. Mã chuyển vào core / theme / pack

| Cũ | Mới |
| :--- | :--- |
| `video/src/Root.tsx`, `compositions/EpisodeVideo.tsx` | `core/engine/{StudioRoot, StudioComposition, PackRegistry, camera, profiles, types}` |
| `shared/Reveal.tsx` | `core/layout/Reveal.tsx` (không còn hình học cứng; bản cũ ở project chỉ re-export) |
| `shared/SceneLayout.tsx` (khung) | `core/layout/{SceneLayoutShell, regions, qa}` |
| `shared/SrtSubtitleOverlay.tsx` | `core/captions/CaptionTrack.tsx` |
| Nạp font rải rác | `core/fonts/index.ts` (một module, weight và subset tường minh) |
| `shared/tokens.ts` (màu, font) | `themes/neo-brutalist-paper.ts`; `tokens.ts` của project lấy giá trị từ theme và profile |
| `scripts/{build_audio_mix, audio_qa_check, make_episode_vo, _tts_common, fetch_cc_sfx, generate_ai_sfx, retime_cues_from_beats}.py` | `core/audio/*` (+ `dsp.py`); `scripts/*.py` giữ lại dạng shim |
| `scripts/{layout_logic_qa, video_qa_probe}.py` | `core/qa/*` (shim giữ lại) |
| `scripts/{synth_ui_sfx, package_dist_final, aggregate_micro_audit}.py` | `projects/hue-history/scripts/` (catalog riêng của Huế) |
| `series.json` | `projects/hue-history/project.config.json` |
| Thành phần comic chung | `packs/comic-explainer/{SpanConnector, GroundedActor, CitationBadge, ComicCard, DistressedStamp, SkyBand, TimelineStrip, PaperTexture, RoleAvatar}` |
| skill `hue-story-illustrator`, `hue-story-audio-designer` | `genre-comic-hue`, `video-audio-5layer`, `video-core-qa` (bản cũ thành stub chuyển hướng) |

## 4. Hardcode đã gỡ

| Hardcode | Nay nằm ở |
| :--- | :--- |
| Tên riêng hoặc địa danh Huế trong mã dùng chung (QA, mixer, help string) | `projects/hue-history/data/*` và `project.config.json`; `check_boundaries.py` chặn tái phạm |
| Pixel canvas `1080/1920/984/1280` trong core/packs | tỉ lệ 0..1 + `layout_regions` của profile; boundary check chặn literal |
| `series.json` (tên series, kênh, intro/outro) | `project.config.json` (`series_title`, `channel_title`, `intro_sec`, `outro_sec`) |
| Map `PUBLIC_NAME` / `VIDEO_DIR` trong script render | `episode_ids` + `episode_aliases` (`bonus_dau_thau_eiffel` → `bonus`) |
| Profile key `tiktok_micro`; lỗi tra alias (mixer rơi về giá trị mặc định) | `config/qa_profiles.json` + `aliases`, tra qua `core.paths.profile()` |
| Đích loudness `-16/-14`, TP cứng trong mixer/QA | `profiles.<id>.audio`; mixer và QA nhận `--profile` |
| Mặc định `bridge_type="truong_tien"`, màu giấy RGB, regex PNG chỉ đúng tên Huế, dùng đường chân trời làm mặt nước | `projects/<slug>/data/qa_rules.json` (`layer_aliases`, `background_rgb`, `excluded_landmark_rules`, `water_fallback_to_horizon`) |
| Giọng TTS `vi-VN-HoaiMyNeural` | `tts_voice` của project |
| Query CC0 và prompt AI SFX mặc định | `projects/<slug>/assets/audio/{cc0_queries, ai_sfx_recommended}.json` |
| SIZE cứng trong `inspect-geometry.mjs` | lấy từ project hoặc profile |
| `--concurrency` không có mặc định | `config/studio.config.json` → `default_concurrency: 4` (chọn bằng benchmark, §6) |
| API key | chỉ đọc từ `.env` ở gốc studio; không có key nào trong mã hay config |

## 5. Golden regression Huế ep01 (gate 3)

So bản golden (trước refactor, trong snapshot) với bản render lại từ cấu trúc mới:

| Hạng mục | Kết quả |
| :--- | :--- |
| 6 stills (cover + 5 scene) | trùng pixel tuyệt đối (mean 0, max 0) |
| DOM geometry 6 scene | trùng (số phần tử và bbox) |
| Layout QA qua `core/qa` | 6/6 PASS, 0 critical |
| Audio | PCM trùng tuyệt đối (5 300 224 mẫu, max diff 0); −16,2 LUFS / −1,8 dBTP ở cả hai bản. QA audio qua core: −16,0 LUFS, mọi check True |
| Video 1656 khung, 55,211 s, 1080×1920 30 fps | 55 khung lấy mẫu: PSNR min 37,82 dB, trung bình 42,72 dB; pixel lệch > 16 tối đa 0,3173 % (tệ nhất ở t = 14 s, 18 s, 37 s) |
| Sàn nhiễu (render 2 lần cùng mã, khung 400–459) | **không** bit-identical: max diff 63, PSNR 38,79 dB |

**So khung không qua mã hóa video** (`video/scripts/golden-frames.mjs` + `scripts/golden_frames_compare.py`): bundle thẳng mã trong snapshot (`_archive_before_core_refactor/.../source_snapshot/video/src`) và mã hiện tại, render 56 khung (mỗi 30 khung) của `EP01-6-Vai-12-Nhip` ra PNG rồi so từng pixel:

| Lượt | Kết quả |
| :--- | :--- |
| Lượt 1, trước ↔ sau | 52/56 trùng bit; 4 khung (150, 960, 1140, 1320) lệch tối đa 1–2 mức trên < 0,06 % pixel |
| Render lại 4 khung đó, trước ↔ sau | **4/4 trùng bit** |
| Cùng một mã, render 2 lần | cũng lệch 1–2 mức ở chính các khung đó, nên đây là nhiễu của Chrome, không phải khác biệt mã |

Kết luận: mã mới render ra **đúng các khung như mã cũ** → **PASS**. Độ lệch PSNR ở MP4 (bảng trên) đến từ mã hóa H.264 và nhiễu Chrome.

Phép so trên chạy **sau** mọi thay đổi của đợt sửa, kể cả `CaptionTrack` tính theo cạnh ngắn, nên cũng xác nhận phụ đề Huế không đổi pixel. Ảnh so sánh: `audit/refactor_before_after_hue.png`. Số liệu: `audit/refactor_golden_after/golden_regression_ep01.json`.


## 6. Benchmark CPU (`npx remotion benchmark`, 8 lõi, SMOKE-Demo 150 khung, h264, 1 lượt)

| concurrency | 2 | 4 | 6 | 8 |
| :--- | ---: | ---: | ---: | ---: |
| thời gian (s) | 21,87 | 19,99 | **19,38** | 24,87 |

Khuyến nghị: mặc định **4** (`default_concurrency`). Mức 6 chỉ nhanh hơn 3 % nhưng không chừa lõi cho máy. Mức 8 chậm hơn vì tranh CPU. Chỉ chạy 1 lượt mỗi mức, nên sai số chưa đo. Log: `audit/benchmark_smoke.log`.

## 7. CLI end-to-end (gate 5, bản đã lọc thanh tiến trình)

```text
===== $ python scripts/studio.py audit --project _smoke_test
project _smoke_test: theme=editorial-light packs=['comic-explainer'] default_profile=youtube_16x9
episode | short | data_dir | src_dir | scenes_png | cue_sheet | master_mp3 | srt | final_mp4
smoke01 | smoke01 | True | False | 2 | True | True | True | True
problems: 0
-> audit/studio_audit.json
===== EXIT 0
===== $ python scripts/studio.py audit --project hue-history
project hue-history: theme=neo-brutalist-paper packs=['comic-explainer'] default_profile=tiktok_9x16
episode | short | data_dir | src_dir | scenes_png | cue_sheet | master_mp3 | srt | final_mp4
ep01 | ep01 | True | True | 6 | True | True | True | True
ep02 | ep02 | True | True | 6 | True | True | True | True
ep03 | ep03 | True | True | 7 | True | True | True | True
ep04 | ep04 | True | True | 7 | True | True | True | True
ep05 | ep05 | True | True | 6 | True | True | True | True
ep06 | ep06 | True | True | 6 | True | True | True | True
ep07 | ep07 | True | True | 7 | True | True | True | True
ep08 | ep08 | True | True | 7 | True | True | True | True
ep09 | ep09 | True | True | 6 | True | True | True | True
ep10 | ep10 | True | True | 6 | True | True | True | True
ep11 | ep11 | True | True | 7 | True | True | True | True
ep12 | ep12 | True | True | 6 | True | True | True | True
bonus_dau_thau_eiffel | bonus | True | True | 8 | False | True | True | True
problems: 0
-> audit/studio_audit.json
===== EXIT 0
===== $ python scripts/studio.py build-pack-list
projects (2): _smoke_test, hue-history
  pack code-walkthrough   stub
  pack comic-explainer    active
  pack data-charts        stub
  pack map-story          stub
  pack three-showcase     stub
-> video/src/projects.generated.ts, video/src/packs.generated.ts, audit/pack_list.json
===== EXIT 0
===== $ python scripts/studio.py check-boundaries
$ C:\Users\ADMIN\AppData\Local\Programs\Python\Python312\python.exe F:\huecuatui\scripts\check_boundaries.py  (cwd=.)
BOUNDARY CHECK PASSED: core/, themes/, packs/ have 0 reverse imports, 0 domain hardcodes, 0 drive paths, 0 canvas-pixel literals.
===== EXIT 0
===== $ python scripts/studio.py mix --project _smoke_test --ep smoke01
$ C:\Users\ADMIN\AppData\Local\Programs\Python\Python312\python.exe F:\huecuatui\core\audio\build_audio_mix.py --project _smoke_test --episode smoke01  (cwd=.)
Da mix xong smoke01 (profile youtube_16x9): LUFS=-13.88, TP=-4.82 dBTP -> episodes\smoke01\out\smoke01_master.wav
===== EXIT 0
===== $ python scripts/studio.py qa-audio --project _smoke_test --ep smoke01
$ C:\Users\ADMIN\AppData\Local\Programs\Python\Python312\python.exe F:\huecuatui\core\audio\audio_qa_check.py --project _smoke_test --episode smoke01  (cwd=.)
{
  "episode": "smoke01",
  "platform": null,
  "project": "_smoke_test",
  "profile": "youtube_16x9",
  "master_file": "episodes\\smoke01\\out\\smoke01_master.wav",
  "measurements": {
    "integrated_lufs": -13.9,
    "lra_lu": 0.4,
    "true_peak_dbtp": -4.8,
    "dead_air_spans": [],
    "loud_sfx_collisions": [],
    "vo_to_bgm_ratio": {
      "active_vo_windows": 46,
      "avg_vo_rms_dbfs": -12.28,
      "avg_ducked_bed_rms_dbfs": -51.37,
      "avg_vo_to_bed_db": 39.09,
      "min_vo_to_bed_db": 30.52
    },
    "clipped_samples": 0,
    "loud_sfx_stacks_over_2": [],
    "duration_s": 5.0,
    "expected_duration_s": 5.0,
    "sfx_cue_count": 4
  },
  "checks": {
    "lufs_in_target_range": true,
    "true_peak_safe": true,
    "no_unintended_dead_air": true,
    "no_loud_sfx_collisions": true,
    "vo_to_bgm_ducking_ok": true,
    "no_clipping": true,
    "max_2_loud_sfx_stacked": true,
    "duration_matches_video": true,
    "micro_length_ok": true
  },
  "passed": true
}
===== EXIT 0
===== $ python scripts/studio.py render-stills --project _smoke_test
$ D:\ProgramFiles\node.EXE scripts/render-stills.mjs --project _smoke_test  (cwd=video)
Rendering 2 still(s)...
OK  smoke01-s01-layout -> F:\huecuatui\projects\_smoke_test\episodes\smoke01\scenes\scene_01.png (2.2s)
OK  smoke01-s02-citation -> F:\huecuatui\projects\_smoke_test\episodes\smoke01\scenes\scene_02.png (2.4s)
===== EXIT 0
===== $ python scripts/studio.py qa-layout --project _smoke_test --ep smoke01
$ C:\Users\ADMIN\AppData\Local\Programs\Python\Python312\python.exe F:\huecuatui\core\qa\layout_logic_qa.py --project _smoke_test --ep smoke01 --run-dom  (cwd=.)
Inspected 2 scenes -> F:\huecuatui\projects\_smoke_test\audit\dom_geometry_smoke01.json
ALL PASS (2/2 scenes, 0 critical violations).
===== EXIT 0
===== $ python scripts/studio.py render --project _smoke_test --ep smoke01
$ D:\ProgramFiles\node.EXE scripts/render-videos.mjs --project _smoke_test --ep smoke01 --profile youtube_16x9  (cwd=video)
===== EXIT 0
===== $ python scripts/studio.py qa-video --project _smoke_test --ep smoke01
$ C:\Users\ADMIN\AppData\Local\Programs\Python\Python312\python.exe F:\huecuatui\core\qa\video_qa_probe.py F:\huecuatui\projects\_smoke_test\episodes\smoke01\out\smoke01_final_candidate.mp4 --project _smoke_test --profile youtube_16x9 --beats F:\huecuatui\projects\_smoke_test\episodes\smoke01\beats.json --cues F:\huecuatui\projects\_smoke_test\episodes\smoke01\out\smoke01_cues_resolved.json  (cwd=.)
Probed smoke01_final_candidate.mp4: 1920x1080 h264 30.0fps (avg 30.0) 5.01s 1.99MB
Audio: aac 2ch 48000Hz 189.4kbps LUFS=-14.2 TP=-5.3 dBTP
Black=0 Freeze=0 Silence=0 Extracted=8 frames
Metrics -> F:\huecuatui\projects\_smoke_test\audit\video_qa\smoke01_final_candidate\qa_metrics.json
===== EXIT 0
```

## 8. Thêm kênh mới trong 3 bước (không sửa `core/`)

1. **Theme:** dùng theme có sẵn (`editorial-light`, `neo-brutalist-paper`), hoặc thêm `themes/<id>.ts` (chỉ token) rồi đăng ký vào `themes/index.ts`. Font phải có trong registry `core/fonts` và có subset cần dùng (`node video/scripts/verify-fonts.mjs`).
2. **Pack:** khai báo `packs: ["comic-explainer"]`, hoặc hiện thực một pack stub (`map-story`, `data-charts`, `code-walkthrough`, `three-showcase`). Pack chỉ import `@core`; `PackRegistry.require` từ chối pack stub.
3. **Project:** copy `projects/_smoke_test/` thành `projects/<slug>/`, sửa `project.config.json` (theme, packs, `default_profile`, `profiles`, `episode_ids`, `tts_voice`), `data/`, `assets/`, `src/index.tsx`. Sau đó:
   ```bash
   python scripts/studio.py build-pack-list
   python scripts/studio.py audit --project <slug>
   python scripts/studio.py render-stills --project <slug>
   python scripts/studio.py qa-layout --project <slug> --ep <ep>
   ```

## 9. Chỗ lệch so với brief (ghi rõ)

- **Playwright → Remotion `openBrowser` (Chrome):** máy chưa cài Playwright. `inspect-geometry.mjs` đo DOM bằng Chrome của Remotion; kết quả hình học ep01 trùng golden.
- **Rspack tắt** (`Config.setRspack(false)`): ở 4.0.550, đường rspack bỏ qua `overrideWebpackConfig`, làm alias `@core/...` không resolve được trong CLI.
- **Thành phần Huế chưa chuyển sang dùng pack:** `RiverBridgeScene`, `MascotAnchor`, `SkyLayer`, `InfoProps`, `Paper`, `heritage/*`, `IntroOutro` vẫn nằm ở `projects/hue-history/src/shared/` với tên cũ, để giữ golden trùng pixel. Pack `comic-explainer` là bản viết lại tổng quát (smoke test dùng). Muốn chuyển ep01–ep12 sang pack thì cần một đợt QA hình riêng.
- **Thư viện SFX thuộc project** (`assets/audio/library`), không nằm ở `core/audio/library` như kế hoạch inventory, vì là âm sắc riêng của Huế. Core chỉ giữ primitive DSP.
- **Script Node (`render-stills`, `render-videos`, `inspect-geometry`, `verify-fonts`) giữ ở `video/scripts/`**, không chuyển vào `core/engine/`, vì cần `node_modules` của engine host. Các script đều nhận `--project`.
- **TP −1,5 dBTP** giữ cho mọi profile, vì master hiện có đã trộn ở −1,5.
- **Profile `square_1x1` mới**, thêm trong P7 vì brief yêu cầu 1:1. Đã thử trên smoke test; chưa bật cho `hue-history`.

## 10. Việc còn tồn (có từ trước, không do refactor)

- `facts_lock.json`: ep04 `verified=false` vì còn `[CẦN XÁC MINH]` (chiều đánh số trụ/nhịp thực tế ngoài hiện trường). Tài liệu nguồn hiện có không ghi điều này. Cần người dùng cung cấp nguồn; không tự điền.
- Tập phụ mới có bản dài (~220 s). Bản micro 55–65 s chưa dựng (cần một đợt sản xuất riêng).
- `asset_manifest_check.py` còn 3 WARN đúng sự thật: ảnh `eiffel_tower_1888_construction`, `truong_tien_2019_panorama` và chân dung Thành Thái đã ghi công nhưng không still nào đang dùng.
- Remotion Studio đang mở (nếu có) phải khởi động lại, vì mã đã rời `video/src/`.

## 11. Đợt sửa sau báo cáo

| Vấn đề | Sửa | Kiểm chứng |
| :--- | :--- | :--- |
| Gate 3 khung video chỉ MANUAL_REVIEW | So khung PNG giữa mã snapshot và mã mới (§5) | 56/56 trùng bit (sau khi tách nhiễu Chrome) → PASS |
| Audit báo tập phụ thiếu cue sheet; QA đo nó theo luật TikTok 40–70 s | `project.config.json` → `episode_overrides.bonus_dau_thau_eiffel = {cue_sheet: audio_cue_sheet.long.json, qa_profile: long_vertical}`; `core.paths` có `cue_sheet_name()`, `qa_profile_id()`; mixer, audio QA, `studio.py audit/qa-video` dùng chúng; schema có `EpisodeOverride` | audit 13/13 `cue_sheet True`; qa-audio −16,0 LUFS PASS; qa-video 220,54 s, −16,2 LUFS, −1,7 dBTP, `technical_defects: []` |
| ep05–ep12 thiếu `asset_plan.json`; checker không đọc schema micro | `projects/hue-history/scripts/derive_asset_plan.py` sinh plan **từ code** (`derived_from_code: true`, không bịa mô tả) cho ep05–ep12 và tập phụ; checker đọc `scenes[].assets[].kind`; luật 2–4 phần tử chỉ áp cho plan dài, plan micro cần ≥ 1 chủ thể (L3); kiểm cả tập phụ qua `episode_aliases` | `asset_manifest_check.py`: 0 FAIL (trước: 12 FAIL) |
| `used_in_scene` trong `sources.json` trỏ id cũ | checker tính cả chân dung dùng gián tiếp qua `<CitationBadge entityId>` → `entities.json`; chỉ tính still có đăng ký (bỏ file legacy không render); chạy `--write-used-in` | 4 mục cập nhật đúng still hiện tại; bản cũ lưu ở `_archive_before_core_refactor/20261218-213000/post_refactor_backups/sources.before_used_in_sync.json` |
| `CitationBadge` (pack) chữ hơi nhỏ ở 16:9 | Hàm `fitNameSize` ước số dòng theo bề rộng cột chữ, tìm cỡ lớn nhất vừa chiều cao (thuần số học, tất định) | soi `scene_02.png` 16:9 và contact sheet 1:1: chữ đầy thẻ, không cắt; qa-layout 2/2 PASS; 16:9 và 1:1 `technical_defects: []` |

## 12. Rollback

```bash
python scripts/rollback_core_refactor.py --dry-run           # xem trước 17 lệnh đảo ngược
python scripts/rollback_core_refactor.py --restore-source    # đảo lại các move + khôi phục mã nguồn và JSON từ snapshot
```

Snapshot đầy đủ (mã, skill, config, JSON, golden ep01, manifest 1132 file media): `_archive_before_core_refactor/20261218-213000/`. Không có dữ liệu gốc nào bị xóa.
