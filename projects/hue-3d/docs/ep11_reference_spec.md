# Hồ sơ Đặc tả Kiến trúc & Nâng cấp 3D — Tập 11: Tháp Phước Duyên (Chùa Thiên Mụ, Huế)

Tài liệu đối chiếu tư liệu kiến trúc thực tế của **Tháp Phước Duyên** (Chùa Thiên Mụ / Linh Mụ, đồi Hà Khê, TP. Huế — xây dựng năm 1844–1845 đời vua Thiệu Trị) với 3 khung hình draft hiện tại của series **Huế Của Tui (`hue-3d`)** trước khi dựng lại toàn bộ vật thể 3D bằng Blender 5.3.1 (`projects/hue-3d/assets/src/blender/ep11/`).

---

## 1. Thông số kiến trúc thực tế đã kiểm chứng

| Hạng mục | Dữ kiện thực tế (đối chiếu tư liệu) | Nguồn tham chiếu |
| :--- | :--- | :--- |
| **Niên đại & tên gọi** | Khởi công năm **1844** (Giáp Thìn) với tên *Tháp Từ Nhân*; hoàn thành năm **1845** (Ất Tỵ) đổi thành **Phước Duyên Bửu Tháp**. | Bảo tàng Lịch sử Quốc gia (`baotanglichsuquocgia.vn`), Bảo tàng Lịch sử (`baotanglichsu.vn`) |
| **Chiều cao tổng thể** | ~**21 – 22,26 m**: đế/móng cao **1,16 m** (hoặc ~1,5 m khi tính bậc tam cấp hiện trường), thân 7 tầng **19,8 m**, bình Cam Lồ **1,30 m**. Trong chuỗi `hue-3d`, giữ tỉ lệ tương thích với vỏ `thap_phuoc_duyen.glb` (`~22,9 m` từ chân đế tới đỉnh bình Cam Lồ) để khớp khung hình `ep09–ep12`. | `baotanglichsuquocgia.vn` |
| **Mặt bằng & tỷ lệ** | **Bát giác (8 mặt)** cân phân, kiểu **thượng thu hạ thách** (tầng dưới lớn, thuôn dần đều lên tầng 7). | `baotanglichsu.vn`, `chuahue.vn` |
| **Chân đế** | Bó vỉa **đá Thanh** (đá xanh Thanh Hóa) giật nhiều cấp, bậc tam cấp đá Thanh ở mặt chính diện hướng Nam (nhìn ra sông Hương), thành bậc vát cạnh có trụ đầu bậc. | `baotanglichsuquocgia.vn`, `phattuvietnam.net` |
| **Tường thân tháp** | Gạch mộc / gạch Bát Tràng vữa hồng đặc trưng Huế; **8 góc có 8 trụ / gờ chỉ vữa trắng** phân tầng rõ ràng; đai phào chỉ trắng chân tầng và cổ diêm. | `baotanglichsu.vn`, `dulichvietnam.com.vn` |
| **Mặt chính diện (hướng Nam)** | Tầng trệt: **cửa cuốn vòm sâu** (tường dày) dẫn vào cầu thang; tầng 2–7: **ô khám thờ cuốn vòm** đặt tượng Phật nhìn ra ngoài; phía trên cửa có **hoành phi khung pháp lam** (nổi bật bảng *"Phước Duyên Bảo Tháp"* ở tầng 4 và *"Tự Tại Thiên"* / hoành phi theo tầng). | `baotanglichsu.vn`, `free.fr` (Phanxipăng) |
| **7 hoa văn cửa sổ tròn theo tầng** | Trổ trên các mặt bên (ý nghĩa *viên nguyệt tướng*), khung tròn đắp nổi + song cửa hoa văn riêng từng tầng + kính phản xạ nhẹ:<br>• **Tầng 1 (trệt):** Chữ **Thọ**<br>• **Tầng 2:** **Hoa thị 6 cánh**<br>• **Tầng 3:** **Hồi văn chữ Vạn**<br>• **Tầng 4:** **Hoa thị 4 cánh 4 gạch**<br>• **Tầng 5:** **Hoa thị 4 cánh**<br>• **Tầng 6:** **Chữ Thọ đơn**<br>• **Tầng 7:** **Chữ Vạn** | Ký sự *Leo tháp Phước Duyên* (Phanxipăng / `free.fr`), `baotanglichsuquocgia.vn` |
| **Hệ 7 tầng mái & Pháp lam** | Mái cong lợp **ngói lưu ly** (ống ngói thanh lưu ly / hoàng lưu ly rõ từng dải ống & ngói câu đầu/diềm mái, không phẳng trơn); tại **8 góc đao mỗi tầng mái** gắn **giao cù (cù lao) hình ngọn lửa bằng pháp lam** nhiều sắc độ (xanh lam – xanh lục – vàng – đỏ son). | `baotanglichsu.vn`, `free.fr` |
| **Chóp đỉnh tầng 7** | **Bình Cam Lồ** đồng phủ men pháp lam (đế đài sen, thân bầu eo cân đối, cổ thắt, chóp nhọn thanh thoát). | `baotanglichsu.vn`, `free.fr` |
| **Cầu thang nội thất (Tầng 1 → 6)** | **Cầu thang xây gạch cuốn xoắn trôn ốc đi ngược chiều kim đồng hồ** (rẽ phải khi bước vào), kết cấu bậc xây đặc ốp mặt gỗ/đá mòn tự nhiên, chạy phía sau/bên bệ thờ và có **lan can gỗ chắc chắn** quanh ô thông tầng ở sàn tầng 6. **Dừng hẳn ở sàn tầng 6.** | `phattuvietnam.net`, `wordpress.com` (Phanxipăng) |
| **Ô cửa sập & Thang rời (Tầng 6 → 7)** | Trên trần tầng 6 / sàn tầng 7 có **ô cửa sập hình vuông** viền khung gỗ lim & nẹp/bản lề/chốt khóa đồng cổ. **Thang gỗ lim rời 8 bậc** (cao ~2 m, tách thành object riêng `Ladder_6_7`) bắc từ sàn tầng 6 lên tầng 7. | `phattuvietnam.net`, `phattue.org` |
| **Quá Khứ Thất Phật (7 tầng)** | Theo văn bia *Ngự chế Thiên Mụ tự Phước Duyên bửu tháp bi* (1846), 7 tầng thờ 7 vị Phật từ dưới lên trên: **T1 Tỳ Bà Thi**, **T2 Thi Khí**, **T3 Tỳ Xá Phù**, **T4 Câu Lưu Tôn**, **T5 Câu Na Hàm Mâu Ni**, **T6 Ca Diếp**, **T7 Đức Bổn Sư Thích Ca Mâu Ni**. *(Lưu ý: mỗi tượng dựng distinct với tỉ lệ thu nhỏ dần theo tầng và 7 thế tay bắt ấn mudra khác nhau: Thiền định, Xúc địa, Vô úy, Thí nguyện, Chuyển pháp luân, Thuyết pháp, Cam lồ/Hợp chưởng.)* | `baotanglichsu.vn`, `free.fr` |
| **Bệ thờ, trần & đèn** | Bệ thờ **đá Thanh** chạm chỉ nổi + **đài sen nhiều lớp cánh** sơn son thếp vàng; hệ **xà/rui gỗ lim** có đầu kèo/mộng rõ khối; 2 **đèn lồng tròn treo** mỗi tầng có dây treo, chụp đồng nhỏ và nguồn sáng ấm hắt lên tường vôi & tượng Phật. | `baotanglichsu.vn`, yêu cầu kỹ thuật Tập 11 |
| **Khuôn viên đồi Hà Khê** | Sân lát **gạch Bát Tràng / đá Thanh** có mạch vữa rõ; công trình phụ cận đúng trục cảnh quan (hai nhà bia lục giác / tứ giác hai bên + **Đình Hương Nguyện / Tam Quan** mái hoàng lưu ly, cột gỗ sơn son, tường vôi hồng, cửa vòm, bình phong/bia đá), tường bao cổ kính và cụm **cây thông / tán xanh nhiều khối stylized** bên bờ sông Hương. | `projects/hue-3d/src/three/sets/thienMu.ts`, tư liệu chùa Thiên Mụ |

---

## 2. Đối chiếu 3 ảnh draft hiện tại & hạng mục thay thế/nâng cấp

Các khung hình draft cũ (`audit/runs/2026-12-28_hue-3d_ep11-blender-cut/strip.png` & `projects/hue-3d/episodes/ep11/scenes/3d-cover.png`) đang tồn tại các điểm cần nâng cấp toàn diện:

| Góc tham chiếu | Nhược điểm của bản draft hiện tại | Nâng cấp bắt buộc trong bản Blender mới (`projects/hue-3d/assets/src/blender/ep11/`) |
| :--- | :--- | :--- |
| **01. Toàn cảnh mặt cắt 7 tầng (ban ngày)** | • Cầu thang vẫn là khung bậc gỗ hở mỏng, chưa phải **cầu thang xây gạch cuốn đặc ngược chiều kim đồng hồ**.<br>• Mái cắt vẫn là phiến phẳng trơn, thiếu **dải ống ngói lưu ly** và **giao cù ngọn lửa pháp lam**.<br>• 7 tượng Phật gần giống nhau (copy 1 mẫu), bệ thờ là khối đỏ đơn giản.<br>• Nền gạch sân mờ phẳng, cây phía sau là hình khối tròn/nón đơn điệu. | • Xây mới **cầu thang gạch cuốn đặc xoắn ngược chiều kim đồng hồ** (T1→T6) có bậc ốp gỗ/đá mòn + lan can bảo vệ lỗ sàn T6.<br>• Dựng rõ từng dải **ống ngói lưu ly + diềm ngói + giao cù pháp lam** ở 8 góc mái.<br>• Dựng **7 tượng Quá Khứ Thất Phật khác biệt rõ** (7 mudra + tỉ lệ thu nhỏ) trên **bệ đá Thanh + đài sen nhiều cánh**.<br>• Nâng cấp **sân gạch Bát Tràng/đá Thanh có mạch vữa**, **Nhà Bia + Đình/Tam Quan chi tiết**, và **cụm cây thông stylized nhiều tầng tán**. |
| **02. Cận cảnh tầng 6–7 (hoàng hôn)** | • Ô cửa sập giữa T6–T7 chỉ là tấm tối phẳng, thiếu khung gỗ/bản lề/chốt khóa đồng.<br>• Đèn lồng tròn treo còn đơn giản, thiếu chụp đồng và nguồn sáng ấm thực sự hắt lên tường vôi.<br>• Bình Cam Lồ trên đỉnh chưa có độ thanh thoát cổ điển & sắc men pháp lam.<br>• Xà trần chỉ là 3 thanh hộp đơn. | • Dựng **ô cửa sập vuông** có khung gỗ lim, bản lề đồng, chốt khóa.<br>• Nâng cấp **thang gỗ lim 8 bậc (`Ladder_6_7`)** tỉ lệ ~2 m chuẩn mộng chốt.<br>• Dựng **hệ xà/rui gỗ lim có đầu kèo/mộng**, **đèn lồng có dây treo + chụp đồng + point light ấm** hắt ánh cam lên tường vôi & tượng Phật.<br>• Tạc lại **Bình Cam Lồ men pháp lam** chuẩn tỉ lệ triều Nguyễn.<br>• Ánh sáng hoàng hôn cam–tím có rim light + AO khe sâu. |
| **03. Ngoại cảnh chính diện góc ngước** | • Các cửa sổ tròn mặt bên chỉ là lỗ đen trơn, **không có 7 hoa văn song cửa riêng từng tầng** và không có kính.<br>• Mặt chính diện thiếu **hoành phi *"Phước Duyên Bảo Tháp"*** ở tầng 4 và hoành phi tầng.<br>• 8 góc mái thiếu **giao cù ngọn lửa pháp lam**, mái chưa lộ rõ ống ngói lưu ly.<br>• Đế đá Thanh còn trơn, chưa có vát cạnh (bevel), chỉ khắc chìm & rêu nhẹ. | • Đắp nổi **cửa vòm sâu có chiều dày tường** + **hoành phi *"Phước Duyên Bảo Tháp"*** tầng 4 & hoành phi các tầng.<br>• Dựng đúng **7 hoa văn song cửa tròn riêng biệt cho 7 tầng** + kính phản xạ nhẹ.<br>• Dựng đầy đủ **ống ngói lưu ly**, **diềm câu đầu**, **giao cù pháp lam 8 góc**, **bình Cam Lồ**.<br>• Vát cạnh (bevel) **đế đá Thanh**, chỉ khắc chìm và rêu chân đế; dựng **Đình Hương Nguyện / hai Nhà Bia & Tam Quan** phía sau đúng trục. |

---

## 3. Kiến trúc thư mục & Quy ước Collection trong Blender

- **File tổng hợp:** `projects/hue-3d/assets/src/blender/ep11_thap_phuoc_duyen_master.blend`
- **Các script modular (`projects/hue-3d/assets/src/blender/ep11/`):**
  1. `setup_toon_shaders.py`: vật liệu Cel-Shading (`Shader to RGB` → `ColorRamp` nhiều nấc + `Ambient Occlusion` + Rim Light) + viền mực theo khoảng cách camera (Line Art / Inverted Hull).
  2. `build_pagoda_exterior.py`: Collection `01_Pagoda_Exterior` (đế đá Thanh, 7 tầng bát giác, 7 hoa văn cửa sổ tròn, hoành phi tầng 4, mái ngói lưu ly + giao cù pháp lam, bình Cam Lồ).
  3. `build_pagoda_interior.py`: Collection `02_Pagoda_Interior_Cutaway` (vỏ mặt cắt 5 mặt sau dày 2 lớp, cầu thang gạch cuốn xoắn ngược chiều kim đồng hồ T1→T6, lan can lỗ sàn T6, ô cửa sập khung gỗ/đồng, thang gỗ lim 8 bậc `Ladder_6_7`, hệ xà/rui gỗ lim, đèn lồng + đèn ấm).
  4. `build_buddhas_and_props.py`: Collection `03_Buddhas_And_Props` (7 bệ đá Thanh + đài sen nhiều cánh + 7 tượng Quá Khứ Thất Phật distinct 7 mudra + lư hương, chân nến, vách hậu tầng 7).
  5. `build_environment.py`: Collection `04_Environment_ThienMu` (sân gạch Bát Tràng/đá Thanh, 2 Nhà Bia, Đình Hương Nguyện / Tam Quan, tường bao cổ, cụm cây thông & tán cây stylized bên sông Hương).
  6. `render_ep11.py`: ghép 4 Collection + thiết lập camera/ánh sáng ban ngày & hoàng hôn + xuất 3 ảnh kiểm chứng `1080x1920` vào `projects/hue-3d/audit/preview/ep11_blender/` (`01_cutaway_full_daylight.png`, `02_tier6_7_sunset_closeup.png`, `03_exterior_front_lowangle.png`) và xuất bản GLB cập nhật cho `hue-3d`.
