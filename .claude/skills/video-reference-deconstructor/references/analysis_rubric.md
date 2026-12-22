# Rubric điền `ref_blueprint.json`

Mỗi trường ghi **mẫu cấu trúc**, không ghi nội dung. Câu kiểm tra nhanh: "Một kênh khác chủ đề có dùng được trường này mà không lộ nguồn không?"

## 1. `hook_pattern` (0–3 s)

| Trường | Cách điền | Ví dụ tốt | Ví dụ sai |
|---|---|---|---|
| `type` | một nhãn kebab | `question-paradox`, `counter-expectation`, `number-promise`, `cold-open-action`, `before-after`, `pain-point` | "hỏi về cây cầu" |
| `visual_verb` | hình làm gì | `reveal + count`, `zoom-in`, `split-compare` | mô tả cảnh cụ thể |
| `text_on_screen` | khuôn có slot | `[CON SỐ A] ≠ [CON SỐ B]?` | chép chữ trên màn hình |
| `first_cut_ms` | lấy `timeline.shots[1].startMs` | `1500` | |
| `promise` | điều người xem sẽ biết, viết tổng quát | "vì sao hai cách đếm cho hai kết quả" | câu thoại gốc |

## 2. `beat_roles[]`

- Vai trò: `hook | setup | context | reveal | proof | turn | escalation | payoff | cta | outro`.
- `startMs`/`endMs` bám ranh giới shot. `shotIndexes` liệt kê shot thuộc beat.
- `note`: cơ chế, không nội dung (ví dụ "nhân vật thứ hai phản bác + thẻ trích nguồn").
- Thường có 4–8 beat cho video 30–75 s.

## 3. `shot_archetypes[]` (mỗi shot)

- `archetype`: `wide-establish`, `host-point`, `host-reaction`, `structure-closeup`, `texture-closeup`, `diagram-overlay`, `text-card-over-wide`, `quote-card-over-wide`, `b-roll`, `montage`, `end-card`…
- `camera`: `static | push-in | pull-out | pan | tilt | orbit | dolly | handheld | zoom-cut | unknown`. So khung A/M/Z trên contact sheet.
- `text`: `none | caption | title | label | list | number | quote-card`.
- `motion` và `palette` do máy đo. Không sửa.

## 4. `layout_zones`

- Tọa độ `[x0, y0, x1, y1]`, tỉ lệ 0–1 của khung (không dùng pixel). Đo trên khung M của 2–3 shot đại diện.
- `safeZoneProfile`: id profile trong `config/qa_profiles.json`.

## 5. `text_density` và `audio_dynamics`

- `onScreenTextShare`: tỉ lệ shot có chữ (ngoài phụ đề).
- `wordsPerSecond`: máy đo từ transcript. Nếu `missing` thì để `null`.
- `voDucking`: BGM có hạ khi có lời không.
- `musicDropMs`: các mốc nhạc tắt/hụt (nghe kèm `silencesBeforeCutsMs`).
- `sfxPerMin`: ước lượng từ `onsetsMs` + nghe lại.

## 6. `derived_rules[]`

- 3–8 luật đo được, có con số. Ví dụ: "Cắt đầu tiên trước 1,6 s", "Shot trung vị ~3,4 s; phần trích nguồn giữ 4–8 s".
- Không ghi luật cảm tính ("hấp dẫn", "viral").

## 7. `retention`

- `strong`/`weak`: các đoạn giữ chân tốt/yếu, kèm `why` mang tính cơ chế. Agent dùng để sửa nhịp khi áp dụng.

## 8. `cleanRoom`

- `forbiddenTerms`: tên kênh/người tạo, handle, thương hiệu, tên người, địa danh, tên tác phẩm của nguồn. Ghi cả biến thể có dấu và không dấu nếu cần (bộ chặn đã bỏ dấu khi so).
- Chỉ đặt ba cờ `true` sau khi đọc lại toàn bộ trường chữ.
- `promote_ref.py` chặn trùng ≥ 5 từ liên tiếp với transcript, nên viết lại bằng lời của mình.

## 9. Khi thiếu dữ liệu

| Tình huống | Cách xử lý |
|---|---|
| `transcript_status: "missing"` | Để `wordsPerSecond: null`. Tầng text làm theo mô tả của người dùng (quy trình của `tiktok-hook-deconstructor`). |
| Không có beat grid (chưa cài librosa) | Dựa vào `onsetsMs` + `bpm` ước lượng. Ghi chú trong `audio_dynamics.notes`. |
| `scdet` bắt sai cắt (cảnh chuyển mờ dần, flash) | Chạy lại với `--scene-threshold` (thấp hơn = nhạy hơn) hoặc `--min-shot-ms`. |
