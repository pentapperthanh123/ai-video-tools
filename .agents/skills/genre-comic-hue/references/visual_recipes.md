# Visual Recipes: 6 công thức scene

Mỗi công thức dùng component trong `projects/hue-history/src/shared/`. Ví dụ mẫu đã render: `projects/hue-history/src/episodes/ep01/`.

## 1. `cover_split_myth`: bìa "đồn vs thật"

- **Dùng cho:** ảnh bìa có câu hỏi đính chính (Tập 1: Eiffel ≠ Trường Tiền).
- **Bố cục:** nền chia chéo. Nửa trên-trái là "tin đồn" (sepia, `clipPath` tam giác), nửa dưới-phải là "sự thật" (màu đầy đủ). Viền vàng chạy theo đường chéo.
- **Thành phần:** chủ thể đồn (`EiffelTower`), chủ thể thật (`TruongTienBridge` có `balconies walkways`), `<NotEqual>` ở giữa, 1–2 `DossierCard` chứng cứ có `DashedArrow` chỉ vào chủ thể, `Stamp` (`KHÔNG PHẢI GỐC!`), linh vật `magnifying_glass` và một câu hỏi.
- **Mẫu:** `ep01/Cover.tsx`.

## 2. `cross_section_slider`: mặt cắt trước/sau

- **Dùng cho:** so kích thước qua các thời kỳ (1900 ↔ 1939, 1995 ↔ 2017).
- **Bố cục:** một `DossierCard` rộng ~866 px chứa `BridgeSection` thời kỳ cũ (nhỏ, ~300 px), tay kéo slider và `BridgeSection` thời kỳ mới (lớn, ~480 px).
- **Bắt buộc:** chữ kích thước trong SVG nhỏ, nên lặp lại số liệu chính bằng các `DimChip` lớn bên dưới (`Lòng xe 5,6 m`, `Gờ 0,3 m × 2`, `Đi bộ NGOÀI vòm 1,95 m × 2`, `10 bao lơn`).
- **Mẫu:** `ep01/scenes/S04LoiNguocDong.tsx`.

## 3. `map_zoom_hue`: bản đồ Huế phóng to

- **Dùng cho:** vị trí (bến đò, 8 cây cầu, vài trôi tới Bãi Dâu, trục chùa).
- **Thành phần:** `HuongRiverMap` có `view=[x,y,w,h]` để crop, `labels`, `bridges` / `activeBridges` (số 1–8 theo thứ tự khoá), `extra` (SVG cùng toạ độ map). Bản đồ đặt trong `DossierCard` có `tapeCorners`.
- **Quy ước:** bờ Bắc (tả ngạn) nằm bên phải màn hình, bờ Nam bên trái. Thứ tự cầu từ thượng nguồn ra biển: Tuần → Nguyễn Hoàng → Dã Viên → Bạch Hổ → Phú Xuân → Trường Tiền → Chợ Dinh → Thảo Long.
- **Mẫu:** `ep01/scenes/S01DauThau1897.tsx` (ô bản đồ), tập 3.

## 4. `timeline_strip`: dải mốc thời gian

- **Dùng cho:** chuỗi 3–6 mốc (1904 → 1919 → 1923 → 1937).
- **Thành phần:** `TimelineStrip` (`items` gồm `{year, label}`, `active`) đặt trong `DossierCard` không kẹp. Thêm icon (`StormIcon`, `WhiteFlower`, `NamePlate`) nếu còn chỗ.
- **Lưu ý:** label tối đa 2 dòng. Strip có label cao khoảng `size × 4.4`.

## 5. `archive_collage`: cắt dán hồ sơ

- **Dùng cho:** đấu thầu, công báo, báo chí, mạng xã hội, hồ sơ hồi hương.
- **Thành phần:** `NewsClipping`, `BrowserCard`, `OpenBook`, `Scroll`, `Blueprint`, `ArchiveFolder`, `Phone`, `Polaroid` (ảnh tư liệu kèm credit), `Stamp` (`TRÚNG THẦU`, `LOẠI`, `TRẬT LẤT!`). Ít nhất 1 mũi tên đứt nối chứng cứ với kết luận.
- **Lưu ý:** trang tư liệu không có ảnh thật thì ghi rõ "trang minh họa dựng lại".
- **Mẫu:** `ep01/scenes/S00Hook.tsx`, `S02SchneiderLetellier.tsx`, `S03EiffelRotThau.tsx`.

## 6. `vs_comparison_card`: thẻ đối chiếu A vs B

- **Dùng cho:** 2 khái niệm hay bị nhầm (biển `TRƯỜNG TIỀN` bê tông vs `TRÀNG TIỀN` khung sắt; chuông 1710 vs chuông 1815; Bạch Hổ đường sắt vs Dã Viên đường bộ; `3.285 cân ≠ 3.285 kg`).
- **Bố cục:** 2 `DossierCard` đặt cạnh nhau, tab khác màu (xanh = đúng, đất nung = nhầm), ở giữa đặt `NotEqual` hoặc `BalanceScale`. Mỗi thẻ có minh họa riêng và 1 dòng kết luận.
- **Mẫu:** `ep01/scenes/S06Chot.tsx`.

## Checklist ráp scene

1. `SceneLayout` gồm `kicker="TẬP 0X · …"`, `badge`, `title` 2 dòng.
2. `Backdrop` có `gid` duy nhất; chỉnh `horizon` khớp mặt nước của chủ thể.
3. Chủ thể (lớp 3) chiếm phần lớn panel.
4. Đạo cụ thông tin (lớp 4) phủ đủ thuật ngữ trong VO.
5. Linh vật + bong bóng (lớp 5) không che chữ.
6. Render, soi bằng mắt, chạy `layout_gap_check.py`.
7. Bọc từng đạo cụ lớp 4–5 bằng `<Beat at={B.…}>` theo beat sheet để video hiện dần theo lời đọc (xem mục “Hiện dần theo lời đọc” trong SKILL.md). Thứ tự hiện phải theo lời đọc chứ không theo vị trí trên ảnh. Mộc và kết luận luôn hiện cuối cùng, đúng chữ.
