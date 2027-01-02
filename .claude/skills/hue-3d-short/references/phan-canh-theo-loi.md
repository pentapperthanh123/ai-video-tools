# Phân cảnh theo lời đọc

Đọc trước khi viết hoặc sửa `shots.ts`, kể cả khi chỉ "vẽ lại" hay "render lại" một tập đã có. Mẫu đã làm đúng: ep13 (`src/episodes/ep13/shots.ts`, `chapters.tsx`, `src/three/sets/hoThuyTienStory.ts`).

**Vì sao có luật này:** bản ep13 trước đó có khoảng 14/21 cảnh chỉ là con rồng quay từ góc khác. Lời kể tiền đổ vào, khách bỏ đi, đổi chủ, dân tiếc, còn hình không có người và không có việc gì xảy ra. Chủ kênh chê chán và không bám lời.

## Luật chính

**Tắt tiếng và che chữ, người xem vẫn phải đoán được câu đang kể chuyện gì.** Không đoán được thì vẽ lại cảnh đó, không chữa bằng cách thêm chữ.

1. **Mỗi cụm lời có một việc.** Việc là thứ thay đổi trong lúc cảnh chạy: rơi, mọc lên, vỡ, đóng lại, đông lên, vắng đi, trao tay, leo, đi tới. Vật đứng yên cho camera lượn quanh không phải là việc.
2. **Động từ trong lời là động từ trên hình.** "Đổ 70 tỷ" thì tiền rơi xuống; "khách thưa dần" thì ghế trống dần; "đổi chủ" thì hai người trao giấy; "đóng cửa" thì cổng sập.
3. **Hình cắt theo cụm từ.** Mốc cắt và mốc việc lấy từ chữ được đọc (`say("cụm chữ")`), cắt ngay trước chữ đầu khoảng 0,07 giây. Không chia đều theo giây, không gõ số giây cứng. Cụm từ lặp lại trong bài thì truyền số thứ tự: `say("cụm chữ", 1)` là lần thứ hai.
4. **Đỉnh của việc rơi đúng chữ chính.** Kính vỡ đúng chữ "vỡ vụn", quả tạ chạm nhà đúng chữ "dỡ".
5. **Có người khi lời có người.** Khách, thợ, chủ cũ, chủ mới, phóng viên, người dân, kiểm lâm… phải có mặt, làm đúng việc của mình và có nét mặt hợp câu.
6. **Con số phải đo hoặc đếm được trên vật thật:** thước chạy dọc thân, ghế lấp đầy, từng con được đánh số.

## Phong phú

- Một cảnh thường dài 2–3,5 giây. Cảnh quá 5 giây phải có việc thứ hai xảy ra bên trong.
- Hai cảnh liền nhau phải khác nhau ít nhất hai trong bốn thứ: nơi chốn, cỡ cảnh (toàn, trung, cận), nhân vật, ánh sáng hoặc thời kỳ.
- Cảnh chỉ khoe công trình chiếm nhiều nhất khoảng 1/5 số cảnh: thường là cảnh mở, bản đồ vị trí, cảnh kết.
- Cả tập cần ít nhất một lần mỗi loại: nhìn vào bên trong (mở mái, cắt lớp) hoặc cận vật thể, đám đông, một việc bất ngờ hay hài, một so sánh trước và sau.
- Lật trạng thái để kể thời gian: cùng một góc máy, lúc đông rồi lúc vắng, lúc mới rồi lúc hoang.
- Câu hỏi cuối tập cũng phải thành hình, ví dụ màn chia đôi hai lựa chọn.
- **Ngoại lệ:** cảnh tưởng niệm hoặc cần lặng thì được giữ lâu và ít việc, nhưng ghi rõ lý do trong bảng.

Phong phú không có nghĩa là bịa. Việc minh họa phải suy ra được từ lời đọc và `sources.facts.json`. Không vẽ thêm sự kiện, nhân vật có tên, logo hay chữ trên báo mà nguồn không có. Tiền rơi, bong bóng lời của con rồng là ẩn dụ thấy ngay là đùa nên dùng được. Người có thật dính vào việc xấu thì vẽ chung chung, không rõ mặt.

## Cách làm

**Bước 1: phân tích lời và lập bảng, trước khi viết mã.**

1. `python projects/hue-3d/scripts/phan_canh.py <ep> --init` tách lời thành cụm và tạo `episodes/<ep>/phan_canh.json`. Cột `kieu` lúc này chỉ là đoán theo từ khóa.
2. Đọc từng cụm, tự hỏi theo thứ tự: *Ai làm gì? Cái gì thay đổi? Người nghe cần thấy gì để tin câu này?* Rồi chọn lại `kieu` theo bảng dưới và điền các ô còn trống. Được gộp hay tách cụm, miễn là ghép mọi `loi` lại vẫn đúng lời đọc.
3. Với câu khó hoặc câu mở đầu, nghĩ hai ba cách diễn rồi mới chọn: lấy cách có việc rõ nhất và khác cảnh liền trước nhất.
4. `python projects/hue-3d/scripts/phan_canh.py <ep> --check`. Còn dòng LỖI thì chưa viết `shots.ts`, chưa render.

| `kieu` | Dùng khi lời… | Diễn thành |
| :--- | :--- | :--- |
| `do_dem` | nêu kích thước, số lượng | Thước chạy trên vật thật, đánh số từng cái, vật lấp đầy dần |
| `dinh_vi` | nói ở đâu, đây là gì | Bay lùi hoặc bản đồ sống, nhãn mọc lên đúng vật được gọi tên |
| `bien_doi` | kể xây, sửa, lát, mọc, hỏng dần | Tua nhanh: vật mọc lên, từng mảnh lắp vào, rễ bò kín |
| `dong_vang` | nói đông, vắng, khách tới, khách bỏ đi | Đám đông lấp đầy hoặc rút dần trong cùng khung hình |
| `giao_dich` | kể đổi chủ, trao, mua bán, thỏa thuận | Hai bên đối mặt, một vật sang tay |
| `va_cham` | kể vỡ, gãy, đóng, phá | Lấy đà rồi chạm đúng chữ chính, mảnh vỡ và bụi |
| `ben_trong` | nói cấu tạo, điều bị giấu | Mở mái, cắt lớp, đi vào trong |
| `hanh_dong` | có người làm một việc | Người đó làm đúng việc đó, thấy rõ tay chân và đồ nghề |
| `cam_xuc` | nói tiếc, sợ, mừng | Nhóm người đổi nét mặt và dáng, bong bóng lời ngắn |
| `tu_lieu` | dẫn báo, chiếu, sách | Vật thật rơi vào khung, dòng chính được tô, có người phản ứng. Không để hai cảnh tư liệu tĩnh liền nhau |
| `thoi_gian` | nói năm tháng trôi | Giữ góc máy, đổi trời và trạng thái vật, số năm lật |
| `doi_lap` | nói ngược đời, trớ trêu | Đặt hai điều trái nhau vào cùng khung |
| `so_sanh` | hỏi chọn bên nào, xưa và nay | Chia đôi màn hình cùng góc máy, hoặc trước và sau |
| `loi_khuyen` | nói nên, đừng | Mèo Mệ hoặc khách diễn cách đúng và cách sai, kết quả thấy ngay |
| `khoe_canh` | thật sự chỉ cần ngắm | Hạn chế: nhiều nhất 1/5 số cảnh |

Ví dụ một dòng (mẫu cả tập: `episodes/ep13/phan_canh.json`):

```json
{ "id": "tien", "loi": "Năm hai nghìn không trăm linh một, người ta đổ bảy mươi tỷ đồng xây khu vui chơi hiện đại bậc nhất Huế.",
  "kieu": "bien_doi",
  "viec": [{ "luc": "đổ bảy mươi tỷ", "gi": "Tiền rơi như mưa xuống hồ trống" },
           { "luc": "xây khu vui chơi", "gi": "Rồng mọc lên từ mặt nước", "dong_tac": "hai thợ nhún gối, giơ hai tay lên rồi hạ xuống, nhịp 0,6 giây" }],
  "nguoi": ["2 thợ reo mừng"], "noi": "bờ nam", "co": "toan", "anh_sang": "day", "tieng": "ùm nước, nước dâng", "nguon": "s1" }
```

- `id` trùng với `id` của cảnh trong `shots.ts`; `luc` là cụm chữ nằm trong `loi`, cũng chính là chữ truyền vào `say()` và `C.said()`.
- `dong_tac` (bảng có `"luat": 2`, tức mọi bảng tạo bằng `--init` từ 01/2027): tay chân hay bộ phận nào cử động, chạm vào vật gì, theo nhịp nào. Cảnh có người thì bắt buộc. Viết không ra thì chưa biết cảnh diễn gì, chưa viết mã.
- `nguon`: id nguồn trong `sources.facts.json`, hoặc `"minh họa: lý do"`. Người, nơi chốn, đồ vật đáng ngờ thì tra trước khi vẽ.
- `vat` (bảng có `"luat": 3`): tên các vật nhìn rõ trong cảnh. Mỗi vật khai báo một lần ở `vat_the`: dựng bằng Blender, hoặc bằng code kèm lý do. Cách chọn: [ve-blender.md](ve-blender.md).
- `co`: `toan`, `trung`, `can`. `anh_sang`: `day`, `golden`, `storm`, `night`.
- `ly_do`: chỉ thêm khi cố ý phá luật (cảnh tưởng niệm, cú lùi máy nối cảnh). Máy sẽ bỏ qua phép kiểm cho dòng đó và in lý do ra để người duyệt thấy.
- Máy chỉ kiểm được khung: đủ lời, có việc, có người, không trùng cảnh trước. Hay hoặc dở vẫn phải soi bằng ảnh thử ở bước 3.

**Bước 2: vẽ vật thể, rồi tách hai lớp.** Dựng và soi xong mọi vật `blender` trong `vat_the` trước khi viết cảnh ([ve-blender.md](ve-blender.md)). Bối cảnh nằm ở `three/sets/<địa danh>.ts`; người và việc nằm ở `<địa danh>Story.ts`, mỗi việc là một tham số theo thời gian (`cash`, `wreck`, `visitors`…) và là hàm thuần của `t`. Bản khung (`docs/ban-khung.md`) mỗi đoạn lời một cảnh chỉ để giữ chỗ, không dùng làm phân cảnh thật.

**Bước 3: soi dải ảnh.** `python projects/hue-3d/scripts/kiem_tap.py <ep> --soi` ra mỗi cảnh một hàng ảnh: khung đầu, khung cuối và ba khung liền nhau ở từng mốc việc. Soi theo [loi-thuong-gap.md](loi-thuong-gap.md), nhất là:

- Việc và người có nằm trong khung không. Hay gặp nhất: nhân vật đứng sau lưng ống kính, bị cột hay cây che, bị cắt nửa người.
- Việc có đang xảy ra lúc cảnh hiện không, hay đã xong từ trước.
- Chữ có che mặt, che đầu vật chính hay kẹt lại từ cảnh trước không.
- Xếp mọi ảnh thành một tờ: nếu thấy nhiều ô na ná nhau thì đổi nơi chốn hoặc cỡ cảnh.

**Bước 4: tiếng theo việc.** `build_cues.py` đặt tiếng tại đúng mốc của việc, lấy từ cùng cụm chữ (`C.said("cụm chữ")`). Đổi hình thì phải làm lại bảng tiếng.

## Khi chỉ vẽ lại hình

- Lời đọc và nhạc đã duyệt thì giữ nguyên, trừ khi người dùng yêu cầu đổi.
- `sfx/score.json` ghi `"mode": "custom"` nghĩa là nhạc do người dùng chọn: **không** chạy `tools/build_score.py`, lệnh này ghi đè bản nhạc đó.
- Cảnh cũ không đạt luật trên thì làm lại bảng từ đầu, không chỉ đổi góc máy.
- Đổi chủ đề của một số tập thì đổi luôn mô tả, hashtag, tiêu đề trong `project.config.json`.

## Điều kiện để render

- [ ] `phan_canh.py <ep> --check` ĐẠT; các ngoại lệ `ly_do` đều đáng.
- [ ] `soi_mo_hinh.py <mô hình>`: vật chính đã so cạnh ảnh thật, đúng dáng và đúng số lượng đếm được.
- [ ] `kiem_tap.py <ep> --soi`: đã xem mọi tờ ảnh và ghi `--dat` bằng điều nhìn thấy cho từng cảnh.
- [ ] Không quá 1/5 số cảnh chỉ khoe công trình; không có hai cảnh liền nhau giống nhau.
- [ ] Không cảnh nào quá 5 giây mà chỉ có một việc (trừ ngoại lệ đã ghi).
- [ ] Cả tập dưới 3 phút (`config/qa_profiles.json`, `tiktok_9x16`).
- [ ] Việc trên hình khớp nguồn; điều chưa chắc ghi `[CẦN XÁC MINH]` và không vẽ như sự thật.

Báo kết quả cho người dùng thì nói rõ: số cảnh, cụm lời nào chưa có việc riêng và vì sao.
