# QA Checklist: 7 tiêu chí PASS / WARN / FAIL

Chấm từng ảnh bìa và scene, ghi vào `audit/audit_matrix.json` (`criteria.<key> = {verdict, note}`). Một tiêu chí FAIL thì cả scene FAIL. Có WARN mà không có FAIL thì scene WARN.

| # | Key | Tiêu chí | PASS | WARN | FAIL |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `layout` | Bố cục và khoảng chết | Khung tiêu đề ~22%, panel ~67%, khe ≤40 px; `layout_gap_check` gap ≤5%; không chữ trong vùng ray phải/caption | gap 5–8%, hoặc 1 chi tiết phụ lấn vùng an toàn | gap >8%; tiêu đề >2 dòng tràn; chữ quan trọng trong vùng an toàn |
| 2 | `detail` | Độ giàu chi tiết | Chủ thể có giằng/vành lược, nước có sóng và phản chiếu, kè có đá/cây | Một lớp còn trơn | Low-poly trơn, vòm không giằng, nước phẳng, bờ hình hộp |
| 3 | `layers` | Đủ 5 lớp hình | Nền + trung cảnh + chủ thể + đạo cụ thông tin + linh vật/bong bóng | Thiếu bong bóng hoặc 1 đạo cụ | Thiếu ≥1 lớp; nhãn trôi lơ lửng |
| 4 | `vo_coverage` | Phủ VO | Mọi tên riêng, năm, số liệu, phép so sánh trong VO có hình/nhãn | Thiếu 1 thuật ngữ phụ | Thiếu chủ thể so sánh (vd. bìa Tập 1 thiếu Eiffel hoặc `≠`) |
| 5 | `facts` | Đúng lịch sử | Khớp kịch bản + hồ sơ kiểm chứng; chỗ thiếu ghi `[CẦN XÁC MINH]` | Làm tròn hợp lý nhưng chưa ghi "khoảng" | Vi phạm fact lock bên dưới |
| 6 | `sources` | Nguồn ảnh hợp lệ | Ảnh B có credit + bản ghi `sources.json`; hình dựng lại gắn nhãn | Credit thiếu năm/link | Ảnh không rõ giấy phép; hình vẽ chú thích như ảnh thật |
| 7 | `typography` | Chữ Việt và đồng bộ series | Be Vietnam Pro/Baloo 2, dấu đủ, không chồng chữ; kicker/badge/khung đúng mẫu | 1 chỗ chữ hơi sát | Rời dấu, chữ bị cắt/chồng, font lạ, lệch bảng màu |

## Soi bằng mắt (mỗi PNG)

- [ ] Không chữ nào chồng lên chữ hoặc bị đạo cụ che (kẹp, ghim, băng dính, mộc, linh vật).
- [ ] Không chữ bị cắt mép khung/thẻ; dấu tiếng Việt đủ (ổ, ữ, ặ, ề…).
- [ ] Mộc không che số liệu chính.
- [ ] Mũi tên chỉ đúng vật, không cắt ngang chữ.
- [ ] Bong bóng thoại ngắn (≤ 8 từ), giọng Huế nhẹ, không che chủ thể.
- [ ] Polaroid ảnh thật có credit; hình dựng lại có nhãn "DỰNG LẠI".

### Luật micro & 7 Nhóm Luật Hình Học / Trích Dẫn Linh Động (FAIL ngay nếu vi phạm)

- Video > 70 s (thân + intro/outro), hoặc VO ngoài khung 45–65 s (tập phụ: 55–65 s).
- Có khung > 2 con số chính hoặc > 12 từ khóa; có dải năm vẽ mốc mà lời đọc không nhắc.
- **1. Liên kết kết cấu (`span_support`):** Mọi vật thể nối liền/vượt qua/chống đỡ (cầu, đường, dây cáp, bờ kè...) phải bám vững hai đầu (`left_abutment <= 0`, `right_abutment_end >= container_w`, tỷ lệ chiều rộng `= 1,0` trên container, chồng mí ≥ 2 px), xóa mọi mảng bờ kè/địa hình bị cắt cụt tách rời.
- **2. Trọng lực & điểm tựa (`gravity_surface`):** Mọi nhân vật/vật thể nguyên hình phải đặt trên bề mặt chịu lực hợp lệ kèm bóng tiếp xúc; nhân vật dẫn chuyện không có nền đứng vật lý phải dùng `<MascotAnchor anchorMode="bottom_bust" | "card_peek" />` (cấm thả lơ lửng giữa trời hoặc đứng trên mặt nước nếu không có phương tiện nổi).
- **3. Tỷ lệ & phối cảnh (`scale_group`):** Các chi tiết cùng tầng Z phải giữ tỷ lệ thực tế hài hòa (đèn, cây, trụ, xe, người); tiền cảnh lớn hơn hậu cảnh, hậu cảnh nhạt hơn & nét mảnh hơn.
- **4. Logic địa lý, thời đại & góc nhìn (`excluded_landmarks`):** Kiểm chứng bối cảnh/địa danh không xuất hiện sai chỗ hay sai thời đại từ góc nhìn của cảnh (tách qua metadata `horizonLandmarks` & `excludedLandmarks`, không hardcode tên tập/địa danh trong code dùng chung).
- **5. Độ giàu ngữ cảnh & cân bằng (`empty_ratio`):** Tỷ lệ khoảng trống chết không vượt quá `15%` diện tích panel thực tế (`<= 0,15`); chiều cao vùng minh họa chủ thể chính với cảnh công trình bắc qua sông đạt `>= 28%` chiều cao panel (`0,28 * container_h`); giữ nhất quán khung bố cục qua mọi cảnh.
- **6. Va chạm UI, minh họa sát chữ, chính tả & Trích dẫn (`allowed_overlaps`, `safe_zone`, `text_overflow`, `citations`):**
  - Cấm va chạm bbox giữa nhân vật, thẻ chữ, pill, mây nền (trừ quan hệ `parent_id` / `card_peek` hợp lệ); mọi phần tử UI không vượt tràn mép panel, không xâm lấn vùng an toàn đáy (`bottom 10%`, `y + h <= 0,90 * container_h`) và ray nút tương tác.
  - Khái niệm cụ thể (biển tên, văn bản, vật liệu, vết nứt) phải có hình minh họa sát nghĩa thay vì pill trơn. Thống nhất chính tả/chú thích dị bản (`vài / vày`) và vệt highlight không cắt dấu thanh.
  - **Thẻ trích dẫn cá nhân (`CitationBadge` + `projects/hue-history/data/entities.json`):** Mọi thẻ dẫn nguồn người thật/nhân vật lịch sử bắt buộc có đủ: avatar (`archival_portrait` có giấy phép mở & đúng người, hoặc `RoleAvatar` 2D trung tính trong `shared/avatars/` — cấm giả lập mặt người còn sống), `full_name` khớp `entities.json`, và `role_subtitle` (4–9 từ). Fail ngay nếu mắc `citation_missing_identity`, `entity_name_mismatch`, hoặc `unlicensed_or_wrong_subject_avatar`.
- **7. Nhất quán & Mô-đun:** Mọi chuẩn hóa nằm ở component gốc (`shared/`) và kiểm tự động bằng `python core/qa/layout_logic_qa.py --ep <ep> --run-dom --out audit/spatial_qa_report.json` (tuyệt đối không hardcode `if ep == ...` trong kiểm thử).
- Sai dữ kiện khóa bên dưới.

## Fact lock micro (ep01–ep12 + tập phụ)

| Tập | Dữ kiện khóa (chỉ được dùng đúng như sau) |
|---|---|
| ep01 | 6 nhịp (khoảng giữa 2 trụ) × 2 bên = 12 vài/vày (biến âm từ *vì*). TS. Trần Đức Anh Sơn: dân gian đảo chữ cho thuận vần. Dị bản “sáu nhịp”. “Xi-moong” vần “con/tròn”. Vẽ đủ 6 vòm có giằng chéo, đếm 1→6, tách 3/4 thành 6 × 2 = 12 |
| ep02 | Tên Trường Tiền theo xưởng đúc tiền năm 1776 ở bờ bắc (quân Trịnh phá súng đồng của chúa Nguyễn, đúc Cảnh Hưng Thuận Bảo, 22/2–30/6 âm lịch, chừng 3 vạn quan; Phủ biên tạp lục). 場錢 đọc Trường Tiền hay Tràng Tiền đều được. Hiện có biển bê tông bên phải ghi “Trường Tiền” và bảng sắt nhỏ bên trái ghi “Tràng Tiền” (gắn trong đợt sửa 1991–1995, xong 19/5/1995); vì sao chọn chữ “Tràng” thì chưa có tài liệu [CẦN XÁC MINH]. Đợt sửa 2026 khởi công 1/6/2026 (150 ngày, cấm xe 21h–5h), trả màu nhũ bạc gốc. Theo Tuổi Trẻ 18/7/2026, việc bỏ tên “Tràng Tiền” không nằm trong hạng mục đợt này |
| ep03 | Thiết kế 1900 rộng 6 m (lòng 4,5 m + 2 × 0,75 m trong vòm). Đại tu 1937–1939 (29 tháng): lòng 5,6 m, 2 lối đi 1,95 m dời ra ngoài vòm, thêm bao lơn. Bao lơn cắt năm 1995, phục hồi từ 8/2017 dạng nửa lục giác rộng 1,25 m, hoa văn thời Bảo Đại. Eiffel chỉ 1 câu |
| ep04 | 3 lần sập đều ở 4 nhịp tả ngạn (bờ bắc): bão Giáp Thìn 11/9/1904 (cuốn 4 vài, không quy ra nhịp); bom mìn 1946; Tết Mậu Thân 1968, 23h, trụ số 3 bị phá, nhịp số 4 sập — phải ghi "theo lời kể nhân chứng (báo Tuổi Trẻ)"; hình chỉ minh họa vị trí, không khẳng định chiều đánh số trụ (FAIL nếu khẳng định) |
| ep05 | Cầu Phú Xuân xây 1970, dài 374,65 m, rộng 17 m; sau 1968 có cầu phao tạm; sticker vàng `MỚI` |
| ep06 | Cầu đường bộ Dã Viên: thông xe 31/8/2012, chốt tên 12/2012 (>77% phiếu), dài 542,5 m, rộng 24,5 m, 5 nhịp, 6 vọng lâu. Cầu sắt Bạch Hổ (1908): đoạn bắc 302,1 m, đoạn nam 102,7 m; tên gốc là Dã Viên. Cầu gỗ Bạch Hổ (Lợi Tế) trên sông Kẻ Vạn sập năm 1990, làm lại thành cầu Kim Long |
| ep07 | Thảo Long: 15 khoang cống, mỗi cửa 31,5 m; cầu dài 571 m; đại tu khoảng 349 tỷ (6 cửa mới, 9 cửa đại tu), xong 31/12/2027 |
| ep08 | Cầu Nguyễn Hoàng: thông xe 26/3/2025, khoảng 380 m, rộng 43 m, 6 làn, 64 lọng vàng. Cầu vượt cửa biển Thuận An: khoảng 2,36 km, 4 làn, thông xe kỹ thuật 30/4/2026 |
| ep09 | *Ô châu cận lục* (1555) đã chép chùa, tức có trước 1558; 1601 là dựng lại. 1862 Tự Đức đổi thành Linh Mụ (2 tên cùng tồn tại) |
| ep10 | Tháp Phước Duyên: 1844 (tên đầu Từ Nhân), 7 tầng bát giác, cao 21 m, cầu thang xoắn. Đình Hương Nguyện (Pháp luân trên mái) sập trong bão 1904 |
| ep11 | Đại Hồng Chung (1710), QĐ 2599/QĐ-TTg (30/12/2013): cao 240 cm, miệng 140 cm, **3.285 cân ≈ 1.985,8 kg** (không phải 3.285 kg). Bia “Ngự kiến Thiên Mụ tự” (1715), **QĐ 88/QĐ-TTg (15/01/2020)**: 3,89 × 1,68 × 0,25 m, rùa 2,24 m, 1.250 chữ Hán, ấn 9 chữ đóng đè lên chữ “Thiên Mụ”. Xe Austin A95 Westminster xanh nhạt, biển `DBA 599` (1963, đưa về Huế 1964) |
| ep12 | “Lời nguyền chia tay” chỉ là tin đồn dân gian (NNC Hồ Vĩnh; chùa từng tổ chức lễ hằng thuận). Kết bằng 108 tiếng chuông của quả chuông 1815 (không phải Đại Hồng Chung) |
| bonus | Chỉ dữ kiện có trong kịch bản `k_ch_b_n_t_p_1_*.md`; cắt 55–65 s |

## Fact lock theo tập (bản dài cũ)

### Tập 1: Trường Tiền & "hãng Eiffel"
- Cầu **6 nhịp – 12 vài**, có vành lược/giằng dọc-chéo.
- Bìa chia chéo Eiffel vs Trường Tiền, có `≠`.
- Mặt cắt 1900: đi bộ chen trong vòm, rộng 6 m (4,5 + 0,75 × 2). Mặt cắt 1939: xe 5,6 m, gờ 0,3 m × 2, đi bộ 1,95 m × 2 **ngoài vòm**, 10 bao lơn.
- Biển/thẻ `Schneider & Letellier` (1897, trúng thầu) vs `SAEE` (1937–1939, 1953–1954).
- **FAIL nếu:** vòm trơn không giằng; ghi Eiffel trúng thầu 1897; bìa thiếu Eiffel hoặc `≠`; số nhịp ≠ 6.

### Tập 2: 3 lần gãy sập & "Tràng Tiền"
- 1904, 1946, 1968 đều ở **nửa bờ Bắc** (nhịp 4–6 bên phải; 1968 = trụ 3 – nhịp 4).
- Có cả biển `TRƯỜNG TIỀN` (bê tông) và `TRÀNG TIỀN` (khung sắt).
- 10 bao lơn bán lục giác 7 m × 1,25 m. Màu lam xám (1995) → nhũ bạc (2026).
- **FAIL nếu:** vẽ sập ở bờ Nam; thiếu 1 trong 2 biển; vẽ 5 nhịp (trừ trạng thái khuyết nhịp 4 thời 1968–1995 có ghi chú); sai màu bạc 2026.

### Tập 3: Cầu Mới & 8 cây cầu
- Đúng 8 cầu theo thứ tự: Tuần → Nguyễn Hoàng → Dã Viên → Bạch Hổ → Phú Xuân → Trường Tiền → Chợ Dinh → Thảo Long.
- Nguyễn Hoàng: vòm vàng > 20 m, trụ chữ V, 64 lọng. Thảo Long: mặt cắt 2 tầng, 15 khoang cống. Thuận An: 2 tháp chữ A. Cồn Hến: nét đứt "Bến sông Trăng" (tháp 76,2 m).
- **FAIL nếu:** đếm cầu gỗ lim/Bán Nguyệt; sai thứ tự; tráo Bạch Hổ (đường sắt) với Dã Viên (đường bộ).

### Tập 4: Chùa Thiên Mụ
- Trục 7 điểm: bến sông → vườn thông.
- Tháp Phước Duyên **bát giác 7 tầng**, cầu thang xoắn đóng cửa bảo tồn. Đình Hương Nguyện vẽ nét đứt (mất 1904).
- Đại Hồng Chung 1710 (`3.285 cân ≈ 1.985,8 kg ≠ 3.285 kg`, không còn đánh) tách bạch với chuông Gia Long 1815 (108 tiếng).
- Bia 1715 có ấn vuông 9 chữ đóng đè lên `天姥`, công nhận Bảo vật 2020.
- Austin A95 **màu xanh**, biển `DBA 599`.
- **FAIL nếu:** tháp vuông hoặc số tầng ≠ 7; ghi chuông 3.285 kg; bia ghi năm 2013; sai màu xe hoặc biển số.
