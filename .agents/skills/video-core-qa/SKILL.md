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

## Gate trước khi phát hành

| Gate | Lệnh | PASS khi |
| :--- | :--- | :--- |
| Ranh giới | `python scripts/check_boundaries.py` | 0 vi phạm: không có import ngược, tên riêng hay pixel cứng trong core/packs |
| Version | `python scripts/check_versions.py` | `remotion` và mọi `@remotion/*` cùng một bản chính xác, không có `^` |
| Type | `npx tsc --noEmit -p video/tsconfig.json` | sạch |
| Schema | `python -m core.contracts.export_schemas --check` | mọi config, project và qa_rules hợp lệ |
| Font | `node video/scripts/verify-fonts.mjs` | mọi font của theme có subset `vietnamese` và đủ weight khai báo |
| Layout | `studio.py qa-layout` | 0 `CRITICAL` |
| Video | `studio.py qa-video` | `technical_defects` rỗng theo đúng profile |
| Audio | `studio.py qa-audio` | mọi check True |
| Golden | `python scripts/golden_regression.py` | so với golden. Lưu ý: render Chrome không bit-identical giữa hai lần chạy (sàn nhiễu khoảng 38 dB PSNR), nên khác biệt ở mức đó là MANUAL_REVIEW, không phải FAIL |

Không bịa PASS. Gate nào không chạy được thì ghi BLOCKED kèm lý do.

## Thêm kênh mới (3 bước, không sửa `core/`)

1. **Theme:** chọn theme có sẵn trong `themes/` hoặc thêm `themes/<id>.ts` (chỉ token), rồi đăng ký vào `themes/index.ts`. Font phải có trong registry của `core/fonts` và có subset cần dùng.
2. **Pack:** chọn pack active (`comic-explainer`), hoặc hiện thực một pack stub. Pack chỉ import `@core`.
3. **Project:** copy `projects/_smoke_test/` thành `projects/<slug>/`, rồi sửa:
   - `project.config.json`: theme, packs, `default_profile`, `episode_ids`;
   - `data/` và `assets/`;
   - `src/index.tsx` (export `StudioProject`).

   Sau đó chạy `python scripts/studio.py build-pack-list`, rồi chạy các gate.

## Luật kỹ thuật bắt buộc

- Mọi chuyển động lấy từ `useCurrentFrame()`. Không dùng CSS transition/animation. Không dùng `useFrame()` của R3F. `<Sequence layout="none">` khi nằm trong `<ThreeCanvas>`.
- Font chỉ nạp qua `core/fonts` với weight và subset tường minh. Không gọi `loadFont()` không tham số.
- Tránh blur và drop-shadow nặng. Chọn concurrency bằng benchmark (máy hiện tại 8 lõi: mặc định 4).
- Python: pathlib, UTF-8 tường minh, FFmpeg `-f null -`, không dùng shell pipe.
- Chỉ chạy `npx remotion render` khi người dùng yêu cầu xuất video, hoặc khi gate cần.
