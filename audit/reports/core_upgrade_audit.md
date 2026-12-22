# Kiểm toán `core/` trước khi nâng cấp — 2026-12-22

Hiện trạng trước khi sửa, và cách xử lý từng điểm. Kết quả sau nâng cấp: [core_upgrade_report.md](core_upgrade_report.md).

## Điểm phải xử lý

| Phát hiện | Vị trí | Xử lý |
| :--- | :--- | :--- |
| Mỗi tập chỉ có một giọng | `projects/*/episodes/*/vo.json` | Hợp đồng mới có `cast[]` và `turns[]`. File cũ được nâng cấp trong bộ nhớ, không sửa trên đĩa |
| Loại layer là danh sách đóng, thêm loại mới phải sửa lõi | `core/contracts/layout.ts:11` | Giữ danh sách cũ, thêm `LayerEnvelope` mở và registry |
| Pack không khai báo được năng lực hay renderer | `core/engine/PackRegistry.ts` | Thêm `capabilities`, `layerKinds`, `layers` (đều tùy chọn) |
| Không có chỗ cắm cho TTS, SFX, kho asset, bước xử lý | toàn `core/` | `core/engine/registry.ts`, `core/contracts/extensions.py`, `core/audio/tts_adapter.py` |
| Không có composition chung; mỗi video phải có mã React riêng | `video/src/Root.tsx` | `studio-render` đọc `RenderJob` JSON |
| Portal ghi `audit/portal_jobs.json` trực tiếp; tắt giữa chừng có thể hỏng file | `apps/portal/server/job-runner.mjs` | Ghi nguyên tử |
| Loudness đo bằng `loudnorm` lệch tới 2 LU với clip vài giây | đo trên bản trộn 6 giây | Mixer mới đo bằng `ebur128` |

## Điểm ghi nhận, chưa sửa

| Phát hiện | Vị trí | Vì sao để lại |
| :--- | :--- | :--- |
| Pan tính theo khung rộng 1080 px (`x_px / 540`) | `core/audio/build_audio_mix.py:82` | Sửa là đổi âm thanh của tập cũ. Job mới dùng `pan` từ −1 đến 1 |
| Bộ trộn của tập vẫn dùng số đo của `loudnorm` | `core/audio/build_audio_mix.py` | Tập dài khoảng một phút, sai số nhỏ; chỉ đáng lo với clip rất ngắn |
| Cue sheet của `hue-3d` ghi `episode_id`, schema đòi `episode` | `core/contracts/models.py` | Lệch từ trước. `normalize.ts` nhận cả hai |
| `switch (fx)` cố định danh sách hiệu ứng | `core/layout/Reveal.tsx:59` | Chỉ phần tập cũ dùng; slot `transitions` đã có trong registry |
| `studio.py render --props` nhận cả chuỗi JSON lẫn file | `scripts/studio.py` | Tham số đi thẳng tới Node, không qua shell. Luồng job chỉ nhận file |
| Thiếu Shapely, OpenCV, PySceneDetect, librosa, faster-whisper | môi trường Python | Yêu cầu là không cài thêm. Thiếu Shapely nên `qa-layout --ep` báo `BLOCKED` |

## Điểm đã ổn

- Remotion và mọi `@remotion/*` cùng bản 4.0.550.
- `core/` không gọi `Math.random()`; chỗ duy nhất có chuỗi này là một dòng chú thích trong `packs/comic-explainer/DistressedStamp.tsx`.
- `core/` không import ngược `themes/`, `packs/`, `projects/`.
