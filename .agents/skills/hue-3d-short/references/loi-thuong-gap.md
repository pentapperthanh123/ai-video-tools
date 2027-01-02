# Lỗi thường gặp và cách soi trước khi giao

Đọc trước khi viết cảnh và đọc lại khi soi dải ảnh của `kiem_tap.py --soi`. Mỗi lỗi dưới đây chủ kênh đã phải nhắc ít nhất một lần ở ep01–ep16. Để lọt lại lỗi đã có trong danh mục là lỗi của người dựng.

## Ba luật gốc

1. **Người trong cảnh phải diễn thật việc trong lời.** Vật trôi, máy quay lượn, nhân vật đứng yên cầm đồ nghề không tính là diễn. Lỗi này tốn nhiều vòng sửa nhất: viết, gảy bàn tính (ep14), cầm sào đẩy hổ, chèo thuyền (ep15), vua cầm hương (ep09).
2. **Người dùng chỉ một lỗi thì sửa cả loại.** Nhận góp ý "động tác chèo" thì rà mọi cảnh có người cầm đồ nghề trong tập, không chỉ cảnh được chụp. Sửa xong mới render một lần.
3. **Chỉ nói "đạt" khi đã thấy.** Ảnh rời không thấy được nhấp nháy và động tác giả; phải xem các khung liền nhau. Báo rõ phần nào chưa soi.

## Soi từng cảnh (theo thứ tự này, trên dải ảnh)

Che dòng chữ vàng, nhìn ảnh, tự trả lời rồi mới so với dòng "Phải thấy":

1. **Ai đang làm gì?** So ba khung liền nhau ở mốc `◄ việc`: tay, chân, đồ nghề có đổi tư thế không.
2. **Tay có chạm đồ vật không?** Nhìn đúng đầu ngón tay và đầu dụng cụ.
3. **Đúng lúc chưa?** Khung đầu cảnh không được có sẵn vật chưa nhắc tới; việc không được xong trước lời hoặc bắt đầu sau lời.
4. **Khung có trọn không?** Không cắt mặt, cắt tay đang làm việc, cắt vật chính.
5. **Chữ có che gì không?** Không đè mặt, đầu vật chính, hay chữ khác; không kẹt lại từ cảnh trước.
6. **Hình khối có vô lý không?** Lún, lơ lửng, xuyên nhau, thiếu bộ phận, sai tỉ lệ người.

Ghi kết quả bằng điều nhìn thấy (`--dat "chua=bốn lính chồm tới rồi ngả lui, mái chèo quạt ra sau"`). Không tả được động tác nghĩa là cảnh chưa đạt.

## Danh mục

"Máy" nghĩa là `kiem_tap.py` tự bắt được. "Mắt" nghĩa là phải nhìn dải ảnh.

| Lỗi | Đã gặp | Bắt bằng | Cách làm đúng ngay từ đầu |
| :--- | :--- | :--- | :--- |
| **Động tác giả**: cầm đồ nghề mà đứng yên | ep09 cầm hương, ep14 viết và bàn tính, ep15 chèo | Mắt (khung liền nhau); máy chỉ nhắc khi cả cảnh gần như đứng | Ghi `dong_tac` trong bảng trước. Một chu kỳ có ba phần: lấy đà, chạm, thu về. Thân nghiêng theo tay |
| **Tay không chạm đồ vật** | ep14 bút lơ lửng, ep15 sào | Mắt | Đặt điểm chạm trên vật trước, rồi kéo tay tới điểm đó (khuỷu hoặc trụ nối vai với điểm chạm). Không xoay tay ước chừng |
| **Tay rời ống áo, đồ nghề rời tay** | ep16 vua viết, quan gạch bảng, thợ đục bia | Mắt (khung lúc tay vươn xa nhất) | Điểm chạm cách vai không quá 0,49 m. Xa hơn thì dời người, kê bục, hoặc làm dụng cụ dài hơn |
| **Cảnh cắt vào giữa câu** | ep16 nói "vua mất" mà hình còn ở cảnh trước | Mắt (so khung đầu với lời) | Cắt ở đầu câu hoặc đầu cụm (`say()` của chữ đầu tiên), không cắt ở từ khóa. Từ khóa là mốc của việc bên trong cảnh |
| **Hình tượng trưng thay cho việc thật** | ep16 "vua mất" chỉ có ngai trống, "không có con" chỉ có ghế trống | Mắt (che chữ, tắt tiếng) | Diễn đúng việc: vua nằm trên giường, nến tắt, người mặc tang cúi lạy; vua đứng bên nôi trống |
| **Người quỳ cứng như ván** | ep16 thợ quỳ xin | Mắt | Ẩn chân thẳng, thêm đùi và ống chân gập (`foldedLegs` trong `khiemLangStory.ts`) |
| **Mặt xám, màu tím trong nhà** | ep16 bảy cảnh trong điện | Mắt | Nhà không đổ bóng khi máy quay ở trong hiên (`OPEN_HOUSE` trong `khiemLang.ts`), người và đồ vật vẫn đổ bóng |
| **Đầu nhìn từ sau như mất mặt** | ep16 đám thợ, lính, vua viết | Mắt (mọi cảnh có người quay lưng) | Thêm tóc gáy bo tròn (`person()` trong `khiemLangStory.ts`). Việc chính diễn ngang khung, người quay mặt về ống kính 30–40 độ (`turn`, `yaw`) |
| **Áo dài phồng, hở eo khi cúi** | ep16 vua viết, hai quan cúi | Mắt (khung cúi sâu nhất) | Cắt thân áo ở eo, thêm khối hông trong vạt áo (`person()`). Người ngồi sập thì thu vạt lên mặt sập |
| **Đồ nghề xuyên qua người** | ep16 chày vôi, đòn gánh ngang cổ | Mắt (khung chạy, khung vung) | Cầm ở cuối cán để phần dài nằm phía trước; chạy thì cầm chéo trước ngực. Đòn gánh tì vai phía ống kính, cong xuống hai đầu |
| **Chi tiết trang trí đọc nhầm thành thứ khác** | ep16 hai lá vàng trên mũ vua thành tai thỏ, hoa văn sau mũ thành mặt cười | Mắt (thu nhỏ bằng cỡ điện thoại) | Bỏ chi tiết dễ hiểu nhầm dù hiện vật có thật; ghi lý do trong script Blender |
| **Vật giữ cỡ của cảnh trước** | ep16 tảng đá to gấp rưỡi ở cảnh sau | Mắt (so cỡ với người cầm) | Mỗi cảnh đặt lại cả vị trí, góc và cỡ (`show()`) |
| **Cảnh khác lọt vào nền** | ep16 đống vôi công trường hiện sau cửa thành | Mắt (nhìn qua cửa, vòm) | Đặt tấm nền tối sau mọi cửa mở |
| **Vật dài chĩa ngang từ người** | ep16 chày lúc thua | Mắt | Vật buông thì rơi xuống đất, không để nằm ngang trước bụng |
| **Máy quay che mất việc** | ep15 vua quay lưng che cây sào | Mắt | Đặt máy chéo phía tay làm việc; điểm chạm nằm giữa khung |
| **Tiếng lệch động tác** | ep15 hai tiếng nước cho năm nhịp chèo | Mắt và tai | Một nhịp hình một tiếng, cùng một chu kỳ, cùng mốc `C.said()` |
| **Việc lan theo hàng mà có chỗ trái thứ tự** | ep16 đuốc hàng đầu còn cháy khi các hàng sau đã tắt | Mắt (ba khung giữa đợt lan) | Mốc của mỗi phần tử tính từ số hàng, độ lệch trong hàng nhỏ hơn bước giữa hai hàng; không chừa ngoại lệ cho phần tử ở gần ống kính |
| **Đám đông vẽ kém hơn nhân vật chính** | ep16 200 phu thân dẹt, bóng cây loang như áo rằn ri | Mắt (phóng to hàng gần nhất) | Nhân bản từ chính `Person` của tập (`bake()` và `herd()` trong `khiemLangStory.ts`), đám đông không nhận bóng đổ |
| **Đặt người thật vào nơi họ không có mặt** | ep16 Nguyễn Hữu Bài chặn trước điện, trong khi sử ghi ông không dự việc đào | Tra nguồn | Mỗi cảnh có nhân vật lịch sử: ghi nguồn nói họ ở đó, làm việc đó; ai trực tiếp làm, ai đứng coi cũng phải có nguồn |
| **Nhấp nháy, lóe** | ep04 mút cầu, ep09 tủ sách, ep15 tường sau Mèo Mệ và cảnh kết | Máy (`--ra`) | Hai mặt phẳng không được trùng chỗ: lệch từ 0,006 trở lên, nhìn từ xa thì lệch hơn; `near` của máy quay không đặt quá nhỏ |
| **Vật hiện trước lời** | ep04 lòng cầu đổi màu sớm, ep10 thang có sẵn | Mắt (khung đầu) | Ẩn tới đúng mốc `say()`; cảnh mới không dùng lại trạng thái cuối của cảnh khác |
| **Chữ che nhân vật, chữ chồng chữ** | ep04 "Treo ngoài sông", ep15 | Máy (tràn, vùng an toàn), mắt (che mặt) | Chữ lớn ở dải `y` 250–420; nhân vật và việc nằm dưới dải đó |
| **Cắt người khỏi khung** | ep10 chụp ảnh không trọn hai người | Máy (Mèo Mệ), mắt (người khác) | Kiểm khung ở đầu, giữa và cuối đường máy |
| **Đường đi xuyên vật** | ep10 lối chỉ đường đâm qua nhà | Mắt | Đường đi có điểm vòng, chừa khoảng trống quanh vật |
| **Sai tỉ lệ hoặc hình người** | ep09 bà lão và vua, ep14 voi | Mắt | Người lớn cùng cỡ với nhau; con vật so với người đứng cạnh; xem cả mặt trước, sau gáy, bên hông |
| **Vật thể sai dáng, trơ như khối hộp** | ep15 điện Voi Ré, đấu trường; ep16 lăng mộ, kiệu, ghế | Máy (`phan_canh`: bảng `vat_the`), mắt (`soi_mo_hinh.py` cạnh ảnh thật) | Dựng bằng Blender theo ảnh, theo [ve-blender.md](ve-blender.md), trước khi viết cảnh |
| **Đường cong gãy khúc** | ep16 hoa văn lưng ghế, chân quỳ | Mắt (ô cận của `soi_mo_hinh.py`) | `bend()` trong `khoi_chung.py` |
| **Bản đồ, sa bàn lệch với công trình** | ep16 Bửu Thành vẽ tròn trên sa bàn, vuông ngoài cảnh | Mắt | Đổi dáng công trình thì sửa luôn mọi bản đồ, sa bàn, bìa |
| **Thiếu bộ phận** | ep04 cột cờ không cờ, ep15 gáy trọc | Mắt | Nhìn vật từ đúng hướng máy quay của cảnh, không chỉ từ trước |
| **Lún, lơ lửng, z lệch** | ep15 chân voi, mái thuyền | Mắt | Lấy cao độ từ set, không gõ ước chừng |
| **Mờ, tối, ám cam** | ep11 cầu thang mờ | Máy (quá tối, quá sáng), mắt | Lấy nét vào việc; cần đúng màu thì dùng `day` |
| **Cảnh giống nhau, chỉ khoe công trình** | ep13 rồng quay vòng | Máy (`phan_canh`), mắt | Theo [phan-canh-theo-loi.md](phan-canh-theo-loi.md) |
| **Người, nơi chốn không rõ vì sao có mặt** | ep15 "sao có 2 người Anh xem trận ở Sài Gòn?", "người cưỡi voi có thật không?" | Máy (`nguon`) | Mỗi cảnh có `nguon`. Lời chuyển sang nơi khác hoặc thời khác thì có nhãn nơi và năm ngay khung đầu |
| **Tên riêng, số, thời điểm sai** | ep14 đoạn cuối | Tra nguồn | Tin trong ngày phải tra lại đúng ngày giao |
| **Từ địa phương trong lời đọc** | ep04, ep11 "răng", "rứa" | Máy (`qa_ui_chapters`) | Viết từ toàn dân |
| **Nghèo tiếng, thiếu nhạc nền** | ep01, ep15 | Tai, `qa-audio` | Mỗi `viec` có một tiếng; con vật chính có nhiều tiếng khác nhau; luôn chạy `build_score.py` (trừ chế độ `custom`) |
| **Lời quá ngắn, kết thiếu dữ liệu** | ep04, ep14, ep15 | Người dùng | Chốt độ dài và dàn ý với người dùng trước khi dựng |

## Khi người dùng gửi góp ý

1. Gọi tên loại lỗi theo bảng trên, rồi tìm mọi cảnh cùng loại trong tập.
2. Sửa hết, `--soi --canh` các cảnh đã sửa, xem dải ảnh.
3. `--soi` cả tập (cảnh không đổi hình tự giữ kết quả), rồi `--ra` đúng một lần.
4. Lỗi chưa có trong bảng thì thêm một dòng vào bảng này trong cùng lượt. Máy bắt được thì thêm phép kiểm vào `kiem_tap.py` hoặc `phan_canh.py`, và thử nó trên một tập đã có lỗi đó.
