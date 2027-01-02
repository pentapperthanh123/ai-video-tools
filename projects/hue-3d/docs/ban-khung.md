# Bản khung của một tập

Bản khung là tập đã có lời đọc, danh sách cảnh, góc máy và chữ trên hình, nhưng cảnh còn là khối thô và chưa thu giọng. ep16–ep24 đang ở trạng thái này. ep25 (Kinh thành Huế) đã dựng xong, chưa đăng.

Xem trong Studio: `pnpm studio:hue-3d`, chọn `H3D-EP16-…` tới `H3D-EP24-…`. Khung hình nào cũng có nhãn "BẢN KHUNG".

## File của một tập khung

| File | Nội dung |
| :--- | :--- |
| `episodes/epNN/vo.json` | Lời đọc, phụ đề, cách đọc từng câu |
| `episodes/epNN/beats.map.json` | Chữ nào hiện đúng tiếng đọc nào |
| `episodes/epNN/sources.facts.json` | Nguồn và mục còn phải xác minh |
| `episodes/epNN/out/` | Mốc giờ **ước tính** (`"estimated": true`) và SRT |
| `src/episodes/epNN/shots.ts` | Mỗi đoạn lời một hàng: cảnh, ánh sáng, góc máy, Mèo Mệ. Chỉ để giữ chỗ: khi dựng thật phải chia lại theo từng cụm lời ([phan-canh-theo-loi.md](../../../.agents/skills/hue-3d-short/references/phan-canh-theo-loi.md)) |
| `src/episodes/epNN/texts.ts` | Chữ trên hình |
| `src/episodes/epNN/set.ts` | Khối thô giữ chỗ cho cảnh |

Phần dùng chung: `src/episodes/draft.tsx`, `src/three/storyboard.ts`, `src/three/sets/blockout.ts`.

## Sửa bản khung

1. Sửa `vo.json` hoặc `beats.map.json`.
2. Chạy `python projects/hue-3d/episodes/epNN/tools/build_vo.py --check`.
3. Chạy `python projects/hue-3d/scripts/draft_timing.py epNN` để tính lại mốc. Lệnh dừng nếu tập đã có mốc của giọng thật.

Không sửa tay `timing.ts` và `beats.ts`.

## Đưa vào sản xuất

1. Đối chiếu các mục `[CẦN XÁC MINH]` trong `brief.md`, đổi `status` trong `sources.facts.json`, rồi khóa vào `data/facts_lock.json`.
2. Gửi lời đọc cho người dùng duyệt (điểm duyệt A của skill `hue-3d-short`), rồi thu giọng bằng `tools/build_vo.py`. Lệnh ghi mốc thật đè lên mốc ước tính.
3. Khai `voiceoverSrc` theo `makeEpisode3D` và dựng tiếng (`build_cues.py`, `build_score.py`).
4. Lập và kiểm bảng phân cảnh: `python projects/hue-3d/scripts/phan_canh.py epNN --init`, điền, rồi `--check`.
5. Thay từng khối trong `set.ts` bằng cảnh dựng theo ảnh hoặc bản vẽ đã đối chiếu.
6. Viết `Body.tsx`, `Cover.tsx`, `chapters.tsx` riêng như ep11, rồi bỏ `makeDraft` khỏi `index.ts`. Nhãn "BẢN KHUNG" mất theo.
7. Soi bản nháp, gửi người dùng duyệt (điểm duyệt B), rồi render và QA theo skill `hue-3d-short`.

Khi render cả kênh, luôn chỉ rõ tập bằng `--ep`. Không có `--ep` thì các tập khung cũng bị render.
