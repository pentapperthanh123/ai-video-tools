# Báo cáo nâng cấp `core/` — 2026-12-22

Lõi dựng được video từ một file JSON, đủ ba khung 9:16, 16:9, 1:1, không cần viết composition riêng. Ba job mẫu qua đủ 8 bước. Tập cũ của `hue-3d` render ra ảnh trùng từng byte với lõi trước nâng cấp. Không cài thêm gói nào, `skills-lock.json` không đổi.

Hiện trạng trước khi sửa: [core_upgrade_audit.md](core_upgrade_audit.md). Log: `audit/runs/2026-12-22_global_core-upgrade/`.

## Kết quả kiểm tra

| Kiểm tra | Kết quả |
| :--- | :--- |
| **Test A** `test_a_tiktok`: 1080×1920, 30 fps, theme `neo-brutalist-paper` | 8/8 PASS, −16,0 LUFS |
| **Test B** `test_b_youtube`: 1920×1080, 60 fps, theme `editorial-light` | 8/8 PASS, −14,0 LUFS, cảnh báo `low_bitrate` |
| **Test C** `test_c_square`: 1080×1080, 30 fps, theme viết ngay trong job | 8/8 PASS, −14,0 LUFS, cảnh báo `low_bitrate` |
| Test âm bản trên trình duyệt (`negative_layout`) | Bắt đủ 4 lỗi cài sẵn: layer lạ, vật lơ lửng, chữ tràn hộp, chữ đè chữ |
| Test âm bản trong unit test | Chặn: sai schema, tràn safe zone, còn `[CẦN XÁC MINH]`, thiếu license, thiếu năng lực `multi_voice` |
| Ghi file đồng thời | Python: 6 tiến trình × 25 lần, không mất bản ghi. Portal: 4 tiến trình × 60 lần, không có lần đọc nào gặp file dở |
| Kênh tạm `new`, `clone`, `load-context`, `diff`, `doctor` | Đạt; đã xóa hai kênh tạm sau khi thử |
| `hue-3d` ep01, lõi cũ so với lõi mới | 4 khung trùng từng byte |
| API của Portal (13 đường dẫn, chỉ đọc) | Đều trả 200 |
| `validate_workspace.py --sync`, `pnpm test:core`, `pnpm typecheck`, `pnpm portal:build`, `pnpm check:all` | exit 0 |
| `studio.py audit --project hue-3d` | **exit 1**: 12 tập chưa có thư mục dữ liệu (`ep02`–`ep12`, `bonus`). Danh sách này đã có trong báo cáo ở commit gốc |

Test A dài 11,3 giây, dưới mức tối thiểu của profile TikTok (25 giây; lúc chạy test là 40 giây). Job khai báo chấp nhận riêng lỗi này (`core.qaAccept`), nên PASS ở đây không có nghĩa là độ dài đạt chuẩn đăng.

**Benchmark** (job C, một lần chạy mỗi mức): 15,3 giây với concurrency 2; 9,1 giây với 4; 7,6 giây với 6. Tôi giữ mặc định 4, vì một lần chạy trên clip 11 giây chưa đủ để đổi.

## Chưa kiểm được

- **Giọng thật:** cả ba job dùng giọng giả (`--mock-tts`). Chưa chạy `edge_draft` hay TTS có khóa API trong luồng này.
- **`qa-layout --ep`:** `BLOCKED` vì thiếu Shapely. Job mới không cần thư viện này.
- **`hue-history`, `_smoke_test`:** đã bị xóa khỏi working tree trước đợt này nên không render lại được.
- **Giao diện Portal:** chưa mở bằng trình duyệt sau khi sửa cách ghi file.
- **Phản chiếu nước, luật 180°, chữ vắt qua mép hình:** máy chỉ đánh dấu `MANUAL_REVIEW`.
- **Mạng:** render cần tải font từ Google Fonts. Từng có một lần quá hạn 28 giây; đã thêm thử lại và nâng hạn lên 90 giây.

## Lệnh dùng ngay

```bash
python scripts/studio.py list
python scripts/studio.py validate --project <kênh> --job projects/<kênh>/jobs/<job>.json
python scripts/studio.py audio    --project <kênh> --job projects/<kênh>/jobs/<job>.json --stems
python scripts/studio.py stills   --project <kênh> --job projects/<kênh>/jobs/<job>.json
python scripts/studio.py pipeline --project <kênh> --job projects/<kênh>/jobs/<job>.json --mock-tts --dry-run
python scripts/studio.py pipeline --project <kênh> --job projects/<kênh>/jobs/<job>.json --stems
python scripts/studio.py benchmark --project <kênh> --composition studio-render --props projects/<kênh>/out/<job>/job.final.json --concurrencies 2,4,6
python core/audio/audio_qa_check.py --file <mix.wav> --profile tiktok_9x16
python core/qa/boundary_check.py
pnpm test:core
```

## File chính

```text
core/
  EXTENDING.md                 cách mở rộng, những chỗ đã chừa sẵn
  contracts/                   extensions.ts|py, render.ts, normalize.ts, channel.ts, generated/ (15 JSON Schema)
  engine/                      registry.ts, assets.ts, random.ts, time.ts, render-target.ts, adapters/ (2 stub)
  engine/universal/            composition studio-render: layer có sẵn, timeline, kiểm tra, đo hình học
  jobs/                        build.py (kế thừa, preflight), pipeline.py (8 bước, render.lock.json)
  audio/                       mixer.py, job_audio.py, tts_adapter.py, sfx_adapter.py, budget_ledger.py
  qa/                          job_layout_qa.py, batch_still_capture.py, boundary_check.py
  io/atomic_store.py           ghi nguyên tử, khóa file
  layout/, fonts/              AutoFitText, OrientationLayout, SafeZoneFrame, QaMarker, FontRegistry
  tests/
video/src/extensions.ts        registry của host
video/scripts/render-job.mjs   render job, props luôn đọc từ file
scripts/                       studio.py (lệnh mới), validate_job.mjs, test_core_seams.mjs, export_zod_schemas.mjs
apps/portal/server/atomic-write.mjs
projects/_core_sandbox/        4 job mẫu, ảnh tự sinh (CC0)
knowledge/{vn-hue-heritage,_template-domain}/pronunciation_dict.json
projects/{hue-3d,_core_sandbox}/data/continuity.json   khung rỗng
```

Skill `video-core-qa` và `video-audio-5layer` đã cập nhật ở cả `.agents/` và `.claude/`.

## Phần giữ để tương thích ngược

- Mọi lệnh `studio.py … --ep`, các script ở `scripts/*.py`, và lệnh `pnpm` cũ giữ nguyên tên và cách gọi.
- `StudioComposition` và loại layer cũ không đổi. `studio-render` là composition thêm vào.
- `vo.json`, cue sheet (`episode` hoặc `episode_id`) và job `schemaVersion: "0.x"` được nâng cấp trong bộ nhớ.
- `audio_qa_check.py --episode` giữ nguyên các check cũ, chỉ thêm số đo mono.

## Thư viện tùy chọn (chưa cài, chờ bạn quyết)

```bash
python -m pip install shapely
```

- Chỉ `studio.py qa-layout --ep` (tập kiểu cũ) cần Shapely. Bản sẽ cài là 2.2.0, có sẵn gói cho Python 3.14 trên máy này và chỉ phụ thuộc `numpy` đã có. Tôi mới tra bằng `pip install --dry-run`, chưa cài.
- **Không cần Playwright.** Bản trước của báo cáo này ghi cần cả hai là sai: `qa-layout` đo bằng Chromium của Remotion. `studio.py` cũng đòi nhầm Playwright nên có cài Shapely vẫn bị `BLOCKED`; đã sửa ngày 2026-12-22.
- Cài xong thì chạy `python scripts/studio.py qa-layout --project hue-3d --ep ep01`. Luồng này chưa được chạy thử trên máy này.

## Cập nhật sau khi bạn duyệt (2026-12-22)

- Đã xóa `_test_clone_dn` và `_test_new_3d` ở `projects/` và `content/`. Giữ `_core_sandbox`. `validate_workspace.py --sync` và `channel_ctl.py doctor` đều đạt.
- Độ dài tối thiểu của profile `tiktok_9x16` hạ từ 40 xuống 25 giây (`config/qa_profiles.json`, `duration_sec.min`). Video ngoài khoảng 25–70 giây vẫn bị chặn ở mức `CRITICAL` (`core/qa/video_qa_probe.py:361`).
- 12 tập chưa có thư mục dữ liệu của `hue-3d` giữ nguyên.
