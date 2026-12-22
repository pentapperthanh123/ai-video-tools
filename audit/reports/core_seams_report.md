# Seams mở rộng của `core/` — 2026-12-22

Hướng dẫn sử dụng: [core/EXTENDING.md](../../core/EXTENDING.md). Phần việc này nằm trong đợt nâng cấp chung, xem [core_upgrade_report.md](core_upgrade_report.md).

## File thêm

| File | Vai trò |
| :--- | :--- |
| `core/contracts/extensions.ts`, `extensions.py` | Hợp đồng mở: `LayerEnvelope`, `AssetRef`, `CastMember`, `DialogueTurn`, `MouthCue`, `CameraIntent`, `StoryBeat`, năng lực (capability) |
| `core/contracts/normalize.ts` | Nâng cấp dữ liệu cũ trong bộ nhớ |
| `core/engine/registry.ts` | `ExtensionRegistry` (8 loại chỗ cắm), kiểm năng lực, hook cho các bước |
| `core/engine/render-target.ts` | `local_cpu` chạy được; `lan_worker`, `cloud` là stub |
| `core/engine/adapters/external_media.stub.ts`, `lipsync.stub.ts` | Hợp đồng và tài liệu; gọi vào thì báo lỗi rõ ràng |
| `video/src/extensions.ts` | Host gom theme và pack `active` vào một registry, dùng chung cho render và kiểm tra |
| `core/EXTENDING.md` | (a) loại hình mới, (b) giọng và lip-sync, (c) dạng kịch bản mới |
| `core/tests/seams.test.ts`, `test_extensions.py`, `scripts/test_core_seams.mjs` | Test |

## File sửa (chỉ thêm field tùy chọn)

`core/engine/{PackRegistry,types,index}.ts`, `core/contracts/{layout,project,audio,index}.ts`, `core/contracts/models.py`, `core/layout/index.ts`, `core/fonts/index.ts`, `video/src/Root.tsx`.

## Kết quả

| Kiểm tra | Kết quả |
| :--- | :--- |
| `node scripts/test_core_seams.mjs` | 15 test đạt; 35 file `vo.json` và cue sheet cũ đọc được, lời đọc không đổi |
| Pack giả lập | Pack `active` tự đăng ký layer; pack `stub` thì không |
| Render `hue-3d` ep01 bằng lõi cũ và lõi mới | 4 khung (bìa, 200, 900, 1500) trùng từng byte |
| `pnpm typecheck`, `pnpm portal:build`, `pnpm check:all` | exit 0 |
| Gói npm/Python cài thêm | Không có |

Chưa kiểm được: `hue-history` và `_smoke_test` không còn trong working tree nên không render lại; mới đọc thử dữ liệu của chúng từ Git.
