---
name: video-core-qa
description: Lõi studio video đa thể loại (Core + Themes + Packs + Projects) — CLI scripts/studio.py, contracts, QA layout/video/audio theo profile 9:16/16:9/1:1, kiểm tra ranh giới import, version pin, font tiếng Việt, golden regression và quy trình thêm kênh mới không sửa core/. Dùng khi tạo project/kênh mới, render hoặc QA bất kỳ project nào, thêm profile/theme/pack, hoặc chạy các gate trước khi phát hành.
---

# Video Core QA

## Kiến trúc

| Tầng | Thư mục | Luật |
| :--- | :--- | :--- |
| Core | `core/{contracts,engine,layout,fonts,captions,transitions,audio,qa}` | **Không** import `themes/`, `packs/`, `projects/`. Không tên riêng, không pixel cứng. |
| Theme | `themes/*.ts` | Chỉ token (màu, font, bo góc…), không logic. |
| Pack | `packs/<id>/` | Chỉ import `@core`. Vị trí dùng tỉ lệ 0.0→1.0. Không hardcode địa danh hay dữ kiện lịch sử. Pack stub chỉ có `README.md` và `pack.contract.ts`. |
| Project | `projects/<slug>/` | `project.config.json`, `data/`, `assets/`, `episodes/`, `src/`, `dist_final/`. Mọi dữ kiện của kênh nằm ở đây. |
| Engine host | `video/` | `node_modules`, Remotion pin cứng. Alias `@core/@themes/@packs/@projects`. Rspack tắt (lý do ghi trong `remotion.config.ts`). |

Cấu hình chung: `config/studio.config.json` (`default_project`, `default_concurrency`) và `config/qa_profiles.json` (profile `tiktok_9x16`, `reels_9x16`, `youtube_16x9`, `square_1x1`, `long_vertical`, cùng alias).

## CLI

```bash
python scripts/studio.py audit            --project <slug>
python scripts/studio.py build-pack-list                  # sinh video/src/{projects,packs}.generated.ts
python scripts/studio.py check-boundaries
python scripts/studio.py render-stills    --project <slug> [--ep <ep>]
python scripts/studio.py render           --project <slug> --ep <ep> [--profile <id>] [--concurrency N]
python scripts/studio.py qa-layout        --project <slug> --ep <ep> [--profile <id>]
python scripts/studio.py qa-video         --project <slug> --ep <ep> [--profile <id>]
python scripts/studio.py mix | qa-audio   --project <slug> --ep <ep> [--profile <id>]
python scripts/studio.py benchmark        --project <slug> --composition <id> --concurrencies "2,4,6"
```

### Video theo job (`studio-render`, không cần viết composition)

Một video là một file `projects/<slug>/jobs/<job>.json` (`RenderJob`). Đầu ra ở `projects/<slug>/out/<job-id>/`, Git bỏ qua.

```bash
python scripts/studio.py list                                                   # project và job hiện có
python scripts/studio.py validate --project <slug> --job <job.json>             # schema, layer, safe zone, [CẦN XÁC MINH], license
python scripts/studio.py stills   --project <slug> --job <job.json> [--frames 0,45]
python scripts/studio.py qa       --project <slug> --job <job.json>             # layout, audio, video trên đầu ra đã có
python scripts/studio.py pipeline --project <slug> --job <job.json> [--dry-run] [--mock-tts [tone|silent]] [--stems]
```

`pipeline` chạy `validate → audio → stills → qa-layout → render → qa-audio → qa-video → lock`. Kết quả từng bước ghi vào `status.json`; `render.lock.json` giữ SHA-256 của job, theme, pack, asset và đầu ra. `--mock-tts` chỉ để thử: bản có giọng giả không được phát hành.

Thêm loại layer, giọng đọc hoặc dạng kịch bản: đọc `core/EXTENDING.md`.

## Gate trước khi phát hành

| Gate | Lệnh | PASS khi |
| :--- | :--- | :--- |
| Ranh giới | `python scripts/check_boundaries.py` | 0 vi phạm: không có import ngược, tên riêng hay pixel cứng trong core/packs |
| Tính tất định | `python core/qa/boundary_check.py` | không có `Math.random()`, `Date.now()`, `useFrame()`, `random` không seed, đường dẫn ổ đĩa; đọc import bằng AST nên bổ sung cho `check_boundaries.py` |
| Test lõi | `pnpm test:core` | mọi test đạt |
| Version | `python scripts/check_versions.py` | `remotion` và mọi `@remotion/*` cùng một bản chính xác, không có `^` |
| Type | `npx tsc --noEmit -p video/tsconfig.json` | sạch |
| Schema | `python -m core.contracts.export_schemas --check` | mọi config, project và qa_rules hợp lệ |
| Font | `node video/scripts/verify-fonts.mjs` | mọi font của theme có subset `vietnamese` và đủ weight khai báo |
| Layout (tập) | `studio.py qa-layout --ep` | 0 `CRITICAL`. Cần Shapely; thiếu thì lệnh báo `BLOCKED` (exit 2) |
| Layout (job) | `studio.py stills --job` hoặc `pipeline` | `qa/layout.json` không có `issues`; mục `manual_review` phải có người xem ảnh |
| Video | `studio.py qa-video` | `technical_defects` rỗng theo đúng profile |
| Audio | `studio.py qa-audio` | mọi check True |
| Golden | `python scripts/golden_regression.py` | so với golden. Lưu ý: render Chrome không bit-identical giữa hai lần chạy (sàn nhiễu khoảng 38 dB PSNR), nên khác biệt ở mức đó là MANUAL_REVIEW, không phải FAIL |

Không bịa PASS. Gate nào không chạy được thì ghi `BLOCKED` kèm lý do; điều máy không đo được thì ghi `MANUAL_REVIEW`.

## Thêm kênh mới (không sửa `core/`)

Kênh mới tạo bằng `scripts/channel_ctl.py` (blueprint + knowledge + manifest). `projects/_smoke_test/` không còn trong working tree; manifest lưu trữ của nó ở `channels/_archived/_smoke_test/`.

1. **Tạo hoặc clone:**
   - `python scripts/channel_ctl.py new --id <slug> --blueprint <heritage-reup|3d-showcase|generic-explainer> --knowledge <kb>,shared-production`
   - hoặc `python scripts/channel_ctl.py clone --from <kenh> --to <slug> --parts visualTheme:extend,voice:fork`

   Lệnh sinh `channel.manifest.json`, `origin.lock.json`, `project.config.json` (draft), `data/` và `content/<slug>/`.
2. **Theme / pack:** chỉnh qua part `visualTheme` / `packs` (dùng `extend` để override). Theme mới thì thêm `themes/<id>.ts` (chỉ token) và đăng ký vào `themes/index.ts`. Pack chỉ import `@core`.
3. **Mã render:** thêm `projects/<slug>/src/index.tsx` (export `StudioProject`), rồi chạy `python scripts/studio.py build-pack-list`.
4. **Gate:**
   - `python scripts/channel_ctl.py doctor`
   - `python scripts/validate_workspace.py`
   - `pnpm check:all`

Nạp đúng ngữ cảnh cho tác vụ: `python scripts/channel_ctl.py load-context --channel <slug> --task <research|script|visual|audio|qa|3d>`.

## Luật không gian / vật lý / phản chiếu nước / safe zone

Xem [references/spatial-physics-qa.md](references/spatial-physics-qa.md). Tài liệu này gồm: mã lỗi của `layout_logic_qa.py` (Chromium DOM + Shapely STRtree), detector FFmpeg/`ffprobe` của `video_qa_probe.py`, và checklist phản chiếu nước (kiểm tay).

## Luật kỹ thuật bắt buộc

- Mọi chuyển động lấy từ `useCurrentFrame()`. Không dùng CSS transition/animation. Không dùng `useFrame()` của R3F. `<Sequence layout="none">` khi nằm trong `<ThreeCanvas>`.
- Font chỉ nạp qua `core/fonts` với weight và subset tường minh. Không gọi `loadFont()` không tham số.
- Tránh blur và drop-shadow nặng. Chọn concurrency bằng benchmark (máy hiện tại 8 lõi: mặc định 4).
- Python: pathlib, UTF-8 tường minh, FFmpeg `-f null -`, không dùng shell pipe.
- Chỉ chạy `npx remotion render` khi người dùng yêu cầu xuất video, hoặc khi gate cần.
