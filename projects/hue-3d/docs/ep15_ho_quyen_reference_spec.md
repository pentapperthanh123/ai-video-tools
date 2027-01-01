# Đặc tả hình dựng theo ảnh thật: Hổ Quyền và điện Voi Ré (EP15)

Mô hình: `assets/src/blender/build_ho_quyen.py` → `assets/public/models/ho_quyen.glb`, `dien_voi_re.glb`. Ảnh báo chỉ dùng để đối chiếu hình dáng, không đưa vào repo hay vào video. Kích thước không có trong nguồn chữ là ước theo ảnh.

## 1. Hổ Quyền

| Chi tiết | Cách dựng | Căn cứ |
| :--- | :--- | :--- |
| Lòng sân | Đường kính 44 m | Nguồn chữ |
| Hai vòng tường | Tường trong cao 5,9 m, tường ngoài 4,75 m, mặt tường hơi nghiêng, ở giữa là lối đi lát gạch | Nguồn chữ, ảnh |
| Lan can lối đi | Hoa gạch hở, trụ vuông cách đều | Ảnh |
| Khán đài vua | Phía bắc, cao hơn lối đi, nền gạch Bát Tràng, bậc lên 24 cấp | Nguồn chữ, ảnh |
| Biển chữ 虎圈 | Gắn ở mặt ngoài khán đài, **không nằm trên cổng voi** | Ảnh |
| Năm chuồng hổ | Đối diện khán đài, hai cửa ngoài cùng lớn, ba cửa giữa là vòm thấp; cánh gỗ trượt dọc, kéo bằng dây từ giàn gỗ trên mặt tường | Nguồn chữ, ảnh |
| Cổng voi | Vòm cuốn giữa hai trụ vuông, trán cong lợp ngói ống vàng, thông suốt qua tường | Ảnh |

Ảnh: [VTC News](https://vtcnews.vn/ben-trong-dau-truong-manh-thu-doc-nhat-vo-nhi-con-ton-tai-o-viet-nam-co-gi-ar558749.html), [VietNamNet](https://vietnamnet.vn/can-canh-di-tich-ho-quyen-dau-truong-la-ma-noi-tieng-cua-viet-nam-2052113.html), [Đại Đoàn Kết](https://daidoanket.vn/anh-dau-truong-200-tuoi-tung-dien-ra-nhung-tran-chien-sinh-tu-giua-voi-va-ho-10229499.html), [VnExpress](https://e.vnexpress.net/news/news/roman-style-gladiator-arena-under-restoration-in-hue-4423067.html), [Local Vietnam](https://localvietnam.com/hue/ho-quyen-tiger-arena/).

## 2. Điện Voi Ré

- Bố cục trước → sau: tam quan, bình phong, hai miếu Tượng nhỏ đối xứng, chính điện; hai nhà phối hai bên.
- Chính điện: tường vàng, cửa gỗ bức bàn, mái ngói đỏ, bờ nóc gắn rồng và sành sứ.
- Miếu Tượng: nhà vuông nhỏ mở vòm bốn mặt, trong có tượng voi đá và đồ thờ.

Ảnh: [VietNamNet](https://vietnamnet.vn/en/vietnam-s-unique-shrine-honors-four-war-elephants-with-admiral-titles-2567608.html), [VietBao](https://vietbao.vn/ngoi-dien-doc-nhat-viet-nam-tho-4-voi-chien-mang-tuoc-hieu-do-doc-609274.html), [Báo Văn Hóa](https://baovanhoa.vn/van-hoa/hien-trang-xuong-cap-tai-di-tich-dien-voi-re-noi-tho-voi-chien-trieu-nguyen-217290.html), [Mia](https://mia.vn/cam-nang-du-lich/di-tich-dien-voi-re-hue-17098), [Hue Smile Travel](https://huesmiletravel.com/the-voi-re-temple).

## 3. Người điều khiển voi

- **Ở Huế:** quản tượng áo sẫm, khăn quấn, ngồi trên cổ voi trần, không bành, không vải phủ (theo bưu thiếp Pháp đầu thế kỷ 20 chụp trong Hổ Quyền).
- **Ở Sài Gòn năm 1822:** voi đeo bành trống, quản tượng ngồi cổ (Finlayson, Crawfurd).
- **Voi rước của vua:** giữ vải phủ và bành; đây là hình minh họa.

## 4. Lưu ý khi sửa mô hình

Khối khoét của phép boolean phải cùng hệ trục với bức tường (`done(turn=False)`). Sai trục thì cổng và chuồng bị gạch bịt kín mà Blender không báo lỗi; kiểm bằng cách bắn tia qua cổng (góc 216°) và qua năm chuồng.
