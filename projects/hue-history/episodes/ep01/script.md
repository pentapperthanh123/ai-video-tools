# Tập 01 — “6 vài 12 nhịp — đếm đâu ra?”

- **Series:** Chuyện trên đôi bờ Hương Giang · kênh Huế Của Tui
- **Định dạng:** micro-episode 9:16, intro 1,5 s + thân 56,7 s + outro 3,0 s = **61,2 s**
- **VO:** 177 tiếng · edge-tts `vi-VN-HoaiMyNeural` · tempo 1,12 (nguồn: `vo.json` → `scripts/make_episode_vo.py`)
- **Giọng:** Huế Level 2 (`rứa`, `thiệt`, `nha`, `vậy đó`)
- **Dữ kiện khóa:** 6 nhịp (khoảng giữa 2 trụ) × 2 vày/bên = 12 vày; *vày/vài* biến âm từ *vì*; TS. Trần Đức Anh Sơn: dân gian đảo chữ cho thuận vần; dị bản “sáu nhịp”; “xi-moong” đọc trại cho ăn vần *con/tròn*.

## Lời đọc + khung hình

| # | Cảnh (still id) | Thời gian VO | Lời đọc | Chữ trên khung (≤ 12 từ khóa) | Hình chính |
|---|---|---|---|---|---|
| 1 | `ep01-s01-hook` | 0,0–7,7 s | Ai cũng thuộc câu: cầu Trường Tiền sáu vài, mười hai nhịp. Rứa mà nhìn lên cầu, sao chỉ đếm được đúng sáu nhịp? | CA DAO · “…sáu vài, mười hai nhịp” · 1–6 · **CHỈ THẤY 6?** | Mặt đứng 6 vòm (vẽ đủ giằng chéo, 2 dàn trước/sau); số 1→6 bật trên vòm; linh vật nhún vai |
| 2 | `ep01-s02-dem-nhip` | 7,7–20,0 s | Thiệt ra bạn đếm đúng rồi. Một nhịp là khoảng cầu bắc giữa hai trụ. Đếm từ bờ nam qua bờ bắc: một, hai, ba, bốn, năm, sáu. Đúng sáu khoảng. | ĐẾM ĐÚNG · 1 NHỊP = khoảng cầu giữa 2 trụ · 2 TRỤ · BỜ NAM · BỜ BẮC · 1→6 · **= 6 NHỊP** | Mũi tên chỉ 2 trụ nhịp 1; từng nhịp tô vàng + số 1→6 có mũi tên đếm; camera đẩy vào cầu khi đếm |
| 3 | `ep01-s03-12-vay` | 20,0–32,5 s | Còn vày, biến âm của chữ vì, là mỗi vòng thép hình vành lược ở hai bên hông cầu. Mỗi nhịp có hai vày, một bên trước, một bên sau. Sáu nhịp nhân hai, thành ra đúng mười hai vày! | VÀY ← biến âm của chữ “vì” · VÒNG THÉP VÀNH LƯỢC · 1 NHỊP = 2 VÀY · 1–12 · 6 × 2 · **= 12 VÀY** | Góc 3/4: hàng vày trước (đỏ gạch, 1–6) + hàng sau (tím than, 7–12) |
| 4 | `ep01-s04-dao-chu` | 32,5–47,0 s | Vậy sao câu hát lại thành sáu vài, mười hai nhịp? Theo tiến sĩ Trần Đức Anh Sơn, dân gian biết rõ là mười hai vày, sáu nhịp, nhưng cố tình đảo chữ cho thuận tai, dễ bắt vần. Có dị bản còn hát gọn: cầu Trường Tiền sáu nhịp. | CÂU HÁT: 6 VÀI · 12 NHỊP · THEO TS. Trần Đức Anh Sơn · THỰC TẾ: 12 VÀY · 6 NHỊP · THUẬN TAI · DỄ BẮT VẦN · DỊ BẢN | 2 thẻ đổi chỗ bằng mũi tên chéo; linh vật đọc hồ sơ |
| 5 | `ep01-s05-xi-moong` | 47,0–56,7 s | Hệt như câu đúc lại xi-moong, đọc trại để ăn vần với chữ con, chữ tròn vậy đó! Tập sau, mình soi vụ hai tấm biển Trường Tiền và Tràng Tiền nha! | CA DAO “…đúc lại xi-moong…” · đọc trại: xi-măng → xi-moong · xi-moong / con / tròn · TẬP SAU · TRƯỜNG TIỀN ≠ TRÀNG TIỀN | Gạch chân vần -on; mồi Tập 2 bằng 2 biển tên; cầu lúc hoàng hôn |

Intro (1,5 s) và outro (3,0 s) dựng tự động bởi `video/src/shared/IntroOutro.tsx` (thông số trong `video/src/shared/series.json`); outro trỏ bình luận ghim và mồi TẬP 02.

## Sản phẩm

- Ảnh: `scenes/cover.png`, `scenes/scene_01.png` … `scene_05.png` (render: `cd video && node scripts/render-stills.mjs --ep ep01`)
- Beat sheet: `beats_spec.json` → `beats.json` / `beat_sheet.md` / `video/src/episodes/ep01/beats.ts` (38 beat, khớp từng từ VO)
- Âm thanh: `audio_cue_sheet.json` → `out/ep01_master.wav` + `video/public/audio/ep01-master.mp3` (−16,0 LUFS, −1,0 dBTP), QA `out/audio_qa_report.json`
- Video: composition `EP01-6-Vai-12-Nhip` → `out/ep01_preview.mp4`
