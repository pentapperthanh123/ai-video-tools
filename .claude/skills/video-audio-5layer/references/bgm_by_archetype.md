# Chọn nhạc nền (BGM) theo loại video / Pack

Bảng quy chuẩn chung dùng kèm [video-audio-5layer](../SKILL.md) (5-bus pipeline, sidechain ducking theo VO, 2-pass `loudnorm`). Với kênh có palette riêng (ví dụ `hue-3d`, `hue-history`), xem thêm `references/sound_palette.md` của skill genre.

## 1. Bảng ánh xạ theo 9 Pack

| Pack / Archetype | Tâm trạng & Nhịp | BPM gợi ý | Nhạc cụ / Phong cách | Mức BGM trước duck | `bgm_drop_before_ms` | Từ khóa Freesound CC0 |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **`cartoon-3d-story`** | Tò mò, duyên dáng, có nhịp bước | 98–118 | Pizzicato, ukulele/guitar acoustic, marimba, bộ gõ gỗ nhẹ | −22 LUFS | 200 ms | `playful pizzicato acoustic groove` |
| **`comic-explainer`** | Hóm hỉnh, kể chuyện nhanh, lật mở | 100–116 | Plucked strings, upright bass, shaker, bell accent | −22 LUFS | 200 ms | `quirky explainer pluck rhythm` |
| **`data-charts`** | Sáng, rõ ràng, tiến về phía trước | 108–124 | Pluck synth sạch, kick nhẹ đều, marimba điện tử | −23 LUFS | 150 ms | `clean corporate pulse minimal` |
| **`map-story`** | Khám phá, hành trình, mở không gian | 95–112 | Acoustic guitar fingerstyle, cajon/shaker, pad thoáng | −22 LUFS | 180 ms | `travel acoustic guitar journey` |
| **`code-walkthrough`** | Tập trung, hiện đại, gọn gàng | 88–104 | Lo-fi synth mềm, Rhodes/electric piano, hi-hat khẽ | −24 LUFS | 120 ms | `soft lofi tech coding beat` |
| **`three-showcase`** | Cao cấp, điện ảnh, nhấn chiều sâu | 85–110 | Cinematic pulse, soft strings, bass ấm, metallic chime | −21 LUFS | 220 ms | `cinematic showcase minimal pulse` |
| **`kinetic-captions`** | Năng lượng cao, giữ chân 0–3s | 116–128 | Beat gõ rõ, bass gọn, hợp âm sáng cắt nhịp theo từ | −21 LUFS | 150 ms | `upbeat modern rhythmic background` |
| **`transitions-kit`** | Chuyển động nhanh, dứt khoát | 115–128 | Whoosh-friendly beat, riser ngắn, stinger kết | −21 LUFS | 180 ms | `energetic transition beat riser` |
| **`audio-visualizer`** | Động lực âm thanh rõ, tách dải | 110–126 | Bass punch gọn, hi-hat sắc, synth arp vừa phải | −20 LUFS | 200 ms | `electronic pulse beat clean` |

## 2. Quy tắc giữ nhạc nền "bắt tai" mà không át giọng đọc

1. **Không để BGM quá chìm:** đặt mức gốc quanh **`−24` đến `−20 LUFS`** (trước khi sidechain VO nén xuống thêm ~6–8 dB khi nói). Tránh mức `−30 LUFS` khiến nhạc mất hẳn nhịp trên loa điện thoại.
2. **EQ vừa phải:** chỉ cắt nhẹ dưới `120–150 Hz` (`−4` đến `−6 dB`) và giảm rất nhẹ vùng giọng `250–700 Hz` (`−2` đến `−3 dB`), giữ được độ ấm và nhịp gõ (không cắt `−12 / −9 dB` làm nhạc nghe mỏng dính).
3. **Đổi nhịp / đổi bài theo cao trào:** với video > 45s, ưu tiên đổi track tại ranh giới chương khi chuyển sang biến cố (vd: bão/căng thẳng) hoặc kết ấm, tránh lặp đúng 1 đoạn ambient đều đều suốt cả tập.
4. **Hẫng nhạc đúng điểm rơi (`bgm_drop_before_ms`):** ngắt hoặc hạ sâu BGM `150–250 ms` trước cú đóng dấu / reveal / câu chốt để tăng lực nhấn.
5. **Bản quyền:** mọi file nhạc tải về hoặc import thêm cần ghi nguồn/giấy phép vào `projects/<slug>/assets/audio/sources_audio.json`.
