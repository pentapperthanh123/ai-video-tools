# Mở rộng `core/`

Dành cho người (hoặc agent) thêm loại hình, giọng đọc hoặc dạng kịch bản mới mà không sửa lõi.

Lõi chỉ biết **hợp đồng** (`core/contracts/`) và **chỗ cắm** (`core/engine/registry.ts`, bản Python ở `core/contracts/extensions.py`). Pack, theme, nhà cung cấp giọng tự đăng ký vào. `core/` không import `themes/`, `packs/`, `projects/`; kiểm bằng `python scripts/check_boundaries.py` và `python core/qa/boundary_check.py`.

Một video là một `RenderJob` (JSON ở `projects/<kênh>/jobs/`), dựng bởi composition chung `studio-render`:

```bash
python scripts/studio.py pipeline --project <kênh> --job projects/<kênh>/jobs/<job>.json --dry-run
```

Dữ liệu lạ đặt trong `extensions["<pack>.<khóa>"]`. Lõi giữ nguyên và không đọc.

## (a) Thêm loại hình mới (footage, game, cảnh 3D dựng sẵn)

1. Tạo `packs/<tên>/`. Trong `pack.contract.ts` khai báo `status: "active"`, `capabilities`, `layerKinds` và `layers`:
   ```ts
   layers: [{ id: "footage.plate", layerKind: "external_plate", payloadSchema, component }]
   ```
2. `component` nhận `{ payload, layer, ctx }`. Kích thước lấy từ `ctx.box`, màu và font lấy từ `ctx.theme`, `ctx.fonts`. Chuyển động chỉ dựa vào `useCurrentFrame()`.
3. Chạy `python scripts/studio.py build-pack-list`. Host (`video/src/extensions.ts`) tự đăng ký layer của pack `active`; bước `validate` dùng đúng registry đó.
4. Trong job: `{ "id": "clip", "kind": "external_plate", "payload": {…}, "requires": ["external_media"] }`.

Kiểu payload mẫu cho footage: `core/engine/adapters/external_media.stub.ts`. Kho file ngoài thư mục public thì đăng ký `assetStores` và dùng URI `store:<kho>/<khóa>`. Layer chưa đăng ký hiện ô đỏ khi dựng thử, và là lỗi khi `strict: true`.

## (b) Thêm giọng đọc hoặc lip-sync

**Giọng đọc** (dùng được ngay): viết lớp con của `TtsProvider` (`core/audio/tts_adapter.py`), rồi gọi tên trong job:

```json
"cast": [
  { "id": "me", "voice": { "provider": "plugin:<module>:<Class>", "voiceId": "…" } },
  { "id": "con", "voice": { "provider": "edge_draft", "tempo": 1.1 } }
]
```

- Khóa API đọc bằng `self.secrets.require("TEN_KHOA")` từ `projects/<kênh>/.env` (Git đã bỏ qua). Không ghi khóa ra log.
- Nhiều nhân vật: mỗi `turn` có `speakerId` riêng, nói chồng dùng `overlapMs`. Provider phải khai báo `multi_voice`.
- Không có API thì chạy `--mock-tts`: giọng giả, đúng độ dài ước lượng.

**Lip-sync** (mới có hợp đồng): `MouthCue[]` nằm trong `turn.mouthCues`; `mouthAt()` ở `core/engine/adapters/lipsync.stub.ts` trả hình miệng tại một thời điểm. Còn thiếu hai việc:
- một bước Python chạy sau `run_audio_stage()` trong `core/jobs/pipeline.py` để điền `mouthCues`;
- `LayerRenderContext` chưa đưa `turns` tới layer, nên bước đó phải chép cue vào `payload` của nhân vật.

## (c) Thêm dạng kịch bản mới (webdrama, phỏng vấn, danh sách…)

`beat.beatRole`, `cameraIntent.*`, `cast[].role` là chuỗi mở nên không cần sửa schema.

1. Đặt framework ở `knowledge/<kho>/`, rồi mount qua blueprint hoặc `channel.manifest.json` (part `scriptFramework`).
2. Viết job theo framework. Phần dùng chung để ở `_base.json`, biến thể dùng `"extends": "_base.json"`. Khi kế thừa, object gộp sâu còn **mảng bị thay cả mảng**.
3. Bố cục khác nhau theo khung hình: `scene.orientationVariants` (`portrait`, `landscape`, `square`).
4. Điều không được đổi giữa các cảnh (màu áo, đạo cụ): `projects/<kênh>/data/continuity.json`, kiểm ở bước `qa-layout`.

Kịch bản cũ (`vo.json`, cue sheet) được nâng cấp trong bộ nhớ bởi `core/contracts/normalize.ts`; file gốc giữ nguyên.

## Chỗ đã chừa sẵn, chưa xây

| Việc | Đã có | Còn thiếu, cần lưu ý |
| :--- | :--- | :--- |
| Xuất `.otio` | `job.final.json` có đủ mốc thời gian | Trình xuất. Chữ và hình vẽ phải render thành clip trong suốt. Xem skill `remotion-best-practices` (`remotion-render/opentimeline.md`) |
| Overlay trong suốt | `render-job.mjs` dùng renderer API | Đang cố định H.264. Preset cần thêm: WebM `vp8`/`vp9` + ảnh PNG + `yuva420p`; ProRes `4444` + ảnh PNG + `yuva444p10le` |
| Content Matrix (cắt một video thành nhiều bản) | `beat.standalone`, `chapterTitle`, `extractableHook`, `extends` | Bộ sinh job con |
| Đa ngôn ngữ | Cảnh tự giãn theo lời đọc; stem `me_no_vo.wav` | Cue dùng mốc tuyệt đối (`atMs`): lời dài hơn thì phải canh lại cue và trộn lại. Chỉ ghép thẳng `me_no_vo.wav` khi mốc cảnh không đổi |
| Hook Lab (nhiều hook, chung thân video) | `combineChunks()` của `@remotion/renderer` 4.0.550 | API này giả định mọi đoạn dài `framesPerChunk` khi cắt tiếng. Nên ghép hình không tiếng rồi gắn master đã trộn cho từng hook |
| Ghi chú duyệt | Mốc `scene.id`, `layer.id` ổn định | File `projects/<kênh>/out/<job>/review_notes.json` (mẫu dưới) và màn hình trên Portal |
| Kiểm trước khi đăng | Bước `validate` chặn `[CẦN XÁC MINH]` và asset thiếu `license` | Nhãn nội dung AI (AIGC): chưa có field; đề xuất `extensions["core.aigcLabel"]` |
| Golden snapshot | Chụp lại cho ảnh trùng từng byte trên cùng máy; `geometry.json` so được bằng số | Lệnh so sánh cho job. Khác máy hoặc khác bản Chrome thì so `geometry.json`, đừng so byte |
| Tìm kiếm, thư viện | JSON là nguồn gốc; ghi file nguyên tử (`core/io/atomic_store.py`) | Chỉ mục SQLite (WAL) dựng lại được từ JSON; FTS5 với `trigram remove_diacritics 1` (SQLite ≥ 3.45). Tokenizer không đổi `đ` thành `d`: thêm cột đã thay `đ→d` |
| Render ở máy khác | Slot `renderTargets`, `render.lock.json` ghi hash đầu vào | `lan_worker` và `cloud` là stub, gọi sẽ báo lỗi |
| Học từ video mẫu | `core/analyzer/` xuất blueprint clean-room | Chưa sinh thẳng `RenderJob`; chỉ chép nhịp và cấu trúc, không chép lời hay footage |

Slot `transitions`, `sfxProviders`, `stages`: registry nhận đăng ký, nhưng `studio-render` và pipeline chưa gọi tới.

```json
{ "schemaVersion": "1.0", "jobId": "…", "videoSha256": "…",
  "notes": [{ "id": "n1", "atMs": 4200, "sceneId": "s2", "layerId": "title", "severity": "must_fix", "text": "…", "status": "open" }] }
```

## Kiểm tra sau khi mở rộng

```bash
pnpm test:core        # hợp đồng, registry, âm thanh, job, ranh giới
pnpm check:all        # các gate chung của studio
```

Đổi `core/contracts/models.py` thì chạy `python -m core.contracts.export_schemas`; đổi `extensions.ts` hoặc `render.ts` thì chạy `node scripts/export_zod_schemas.mjs`.
