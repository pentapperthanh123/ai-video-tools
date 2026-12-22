# Style Guide: Neo-brutalist Comic 2D "Sông Hương"

Nguồn mã chuẩn: `projects/hue-history/src/shared/tokens.ts`. Không tự đặt màu ngoài bảng; tông phụ (tint) chỉ lấy trong `C.*`.

## 1. Bảng màu cố định

| Vai trò | Token | Hex |
| :--- | :--- | :--- |
| Giấy nền | `C.paper` | `#F5EFE6` |
| Mực viền / chữ | `C.ink` | `#1E1E1E` |
| Chàm (tiêu đề, khung) | `C.indigo` | `#2B2D42` |
| Đất nung (cảnh báo, mộc đỏ) | `C.terracotta` | `#9E3323` |
| Vàng (highlight, Hl) | `C.gold` | `#C89B3C` |
| Bạc (cầu Trường Tiền nhũ bạc) | `C.silver` | `#AEB6BF` |
| Sông | `C.river` | `#4D7C8A` |
| Lam xám 1995 | `C.lamXam` | `#6F8194` |

Tông phụ hợp lệ: `paperDeep, paperCard, paperShade, indigoSoft, terracottaSoft, goldSoft, silverLight, silverDark, riverLight, riverDark, leaf, leafDark, phuong, skin, tape, stampGreen`.

## 2. Nét, bo góc, bóng, chất liệu

- Viền mực 4–6 px (`STROKE.heavy 6 / main 5 / mid 4`), nét chi tiết 1,5–2,5 px.
- Bo góc: thẻ 14–18 px, polaroid 6 px.
- Bóng đổ cứng lệch phải-xuống 6–10 px, không blur (`hardShadow(color, 8)`).
- Hạt giấy và halftone: `PaperDefs` / `GrainOverlay` (filter `feTurbulence` có seed cố định, nên render ra luôn giống nhau).

## 3. Bố cục khung 1080x1920 (bất biến)

| Vùng | Toạ độ (px) | Tỷ lệ |
| :--- | :--- | :--- |
| Lề trên | 0–140 | 7% |
| Khung tiêu đề | y 140–560, x 48–1032 | ~22% |
| Khe hở | 560–600 (40 px) | ~2% (≤3–5%) |
| Panel minh họa chính | y 600–1880, 984x1280 | ~67% |

Dựng bằng `<SceneLayout>`. Con bên trong dùng **toạ độ panel** (0..984 × 0..1280): `<At x y>` cho HTML, `<PanelSvg>` cho SVG.

### Vùng an toàn TikTok (toạ độ panel)

- **Ray nút phải:** x > 882 với y 280–1000. Không đặt chữ hay chi tiết quan trọng ở đây.
- **Vùng caption đáy:** y > 1000. Chỉ để trang trí (nước, kè, ghe, cây phượng, chân linh vật).
- Tiêu đề tối đa 2 dòng, cỡ 80–92 px. Từ khoá đặt trong `<Hl>` (hộp vàng) hoặc `<Tint>`.
- Bật `showSafeZones` trên `SceneLayout` khi cần soát.

## 4. Năm lớp hình & Hệ thống `shared/components/` mô-đun

Dùng hệ thống component tái sử dụng trong `projects/hue-history/src/shared/` (mọi kích thước kiểm theo tỷ lệ tương đối `0.0 → 1.0` của khung render):
- **`<SkyLayer>`**: Nền trời + chim/mây bị khóa strictly trên chân trời + đường chân trời điều khiển qua dữ liệu `horizonLandmarks` & `excludedLandmarks`.
- **`<RiverBridgeScene>`**: Nền cảnh quan + sông + công trình nối bờ 100% `container_w` (`left_abutment <= 0` → `right_abutment_end >= container_w`), hỗ trợ nhiều góc nhìn (`side | oblique`), cột đèn/cây tỷ lệ hợp lý trên vai mố cầu.
- **`<MascotAnchor>`**: Bắt buộc khai báo `anchorMode: "ground" | "bottom_bust" | "card_peek"` kèm mặt phẳng/thẻ neo hợp lệ.
- **`<BridgeSignboard>`**: Minh họa biển hiệu vật liệu thật (`concrete` vs `steel_frame`) thay cho pill trơn.
- **`<CitationBadge>`**: Thẻ trích dẫn nhân vật chuẩn hóa, đọc dữ liệu từ `projects/hue-history/data/entities.json` kèm avatar thật (PD/CC có nguồn kiểm chứng) hoặc `<RoleAvatar>` 2D trung tính trong `shared/avatars/`.

5 lớp chiều sâu chuẩn:
1. **Nền:** `<SkyLayer>`: bầu trời chuyển sắc, mây không chạm vùng UI/chân trời, dải núi/công trình xa theo đúng bối cảnh địa lý & thời đại.
2. **Trung cảnh:** sông có sóng phối cảnh, phản chiếu, thuyền bè, hàng cây và bờ kè nối khít mố công trình. Vùng an toàn đáy (10% dưới cùng `0,90..1,00 * container_h`) đồng nhất sạch sẽ.
3. **Chủ thể (hero):** công trình/đối tượng trung tâm chiếm tỷ trọng rõ nét (`>= 0,28 * container_h` với công trình vắt ngang khung).
4. **Đạo cụ thông tin:** `DossierCard`, `CitationBadge`, `DashedArrow`, `Polaroid`, `Stamp`, `Tag`, `BridgeSignboard`, `TimelineStrip`.
5. **Linh vật + bong bóng thoại:** Mèo Mệ bọc trong `<MascotAnchor>`, giọng Huế nhẹ (Level 2), không che chủ thể hay chữ.

Nhãn **không bao giờ trôi lơ lửng**: phải nằm trên thẻ (có kẹp/ghim/băng dính), là `Tag`, hoặc nối mũi tên tới vật.

## 5. Linh vật "Mèo Mệ"

- Mèo trắng đội nón lá, mặc áo dài ngũ thân màu chàm (cổ đứng, vạt chéo, 5 khuy vàng, xẻ tà), quần trắng, đuôi cong.
- 6 tư thế: `neutral`, `surprised`, `magnifying_glass`, `pointing`, `reading_archive`, `shrug_question`.
- Xem sheet: `renders/shared/mascot_turnaround_sheet.png`; PNG nền trong suốt: `renders/shared/mascot/*.png`.
- Chiều cao trong panel thường 220–300 px. Luôn đặt qua `<MascotAnchor>`: `ground` trên bờ/đường dẫn/thuyền, `bottom_bust` bán thân sát mép đáy/dock, hoặc `card_peek` ló trên thẻ thông tin. Cấm đứng trên mặt nước hoặc lơ lửng giữa trời.

## 6. Kiểu chữ

- `FONT_BODY` = Be Vietnam Pro 500–900: tiêu đề, thẻ, số liệu.
- `FONT_COMIC` = Baloo 2 600–800: bong bóng thoại, số to, chữ nhấn.
- Cấm font không đủ dấu tiếng Việt (bản cũ dùng JetBrains Mono bị rời dấu).
- Số theo chuẩn Việt: `66,66 m`, `723.826,50 fr`, `1.985,8 kg`.

## 7. Cấm

- Khoảng chết > 5% chiều cao khung.
- Khối low-poly trơn: vòm không giằng, nước phẳng một màu, bờ hình hộp.
- Mặt người thật nhận diện được, logo thương hiệu.
- Model AI vẽ chữ, số, nhãn bản đồ, mộc hay biển tên.
