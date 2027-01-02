# Vẽ vật thể bằng Blender

Đọc khi lập bảng `vat_the` và trước khi viết hình khối nào. Mẫu đã làm đúng: ep16 (`assets/src/blender/build_khiem_lang.py`, `src/three/sets/khiemLangModels.ts`, `docs/ep16_khiem_lang_reference_spec.md`).

**Vì sao có luật này:** ep15 và ep16 bản đầu dựng công trình bằng khối hộp, khối trụ viết thẳng trong Three.js. Điện Voi Ré, đấu trường, lăng mộ, kiệu đều sai dáng và trơ, chủ kênh phải yêu cầu vẽ lại cả tập. Lăng vua Tự Đức từng là hộp đá nắp phẳng trong tường tròn, trong khi ảnh thật là nhà đá có mái trên ba bậc, tường vuông lợp ngói.

## Vật nào phải dựng bằng Blender

| Vật | Cách |
| :--- | :--- |
| Công trình, hiện vật, xe thuyền, đồ nghề có tên trong lời, hoặc là thứ người trong cảnh cầm, ngồi, chạm vào | **Blender** |
| Vật bất kỳ chiếm từ khoảng 1/6 chiều cao khung, hoặc lên bìa | **Blender** |
| Đất, nước, trời, rừng cây, nhà xa, khói lửa, giấy tờ có chữ, đám đông | Code |
| Hình đổi liên tục theo `t` (nước dâng, dây kéo, mái ghép dần) | Phần rời dựng bằng Blender, chuyển động viết bằng code |
| Mèo Mệ, người | Giữ `mascot3d.ts`, `folk3d.ts` |

Mô hình đã có trong `assets/public/models/` thì dùng lại, không dựng bản thứ hai. Vẽ bằng code phải ghi `ly_do`.

Khai báo trong `phan_canh.json` (`luat: 3`), `phan_canh.py --check` chặn khi thiếu:

```json
"vat_the": {
  "mộ vua": { "cach": "blender", "mo_hinh": "khiem_lang.glb#KL_Mo", "can_cu": "docs/ep16_khiem_lang_reference_spec.md" },
  "rừng thông": { "cach": "code", "ly_do": "nền xa, lặp nhiều cây" }
}
```

và mỗi cảnh ghi `"vat": ["mộ vua", "rừng thông"]`.

## Sáu bước

1. **Tìm ảnh thật, ít nhất ba góc:** mặt trước, góc chéo, một ảnh cận. Ưu tiên Wikimedia Commons và trang di tích. Ảnh chỉ để đối chiếu, tải về thư mục tạm, không đưa vào repo hay video. Vật đã mất thì tìm ảnh xưa, bản vẽ, hiện vật cùng thời.
2. **Viết đặc tả** `docs/<ep>_<tên>_reference_spec.md` trước khi viết script. Với từng vật: dáng mặt bằng (vuông hay tròn), số tầng, số bậc, số gian, kiểu mái, vật liệu, tỉ lệ rộng trên cao, điểm nhận ra ngay. Ghi link ảnh, và ghi rõ chỗ nào là **ước**. Kích thước ước không được đọc thành số liệu trong lời.
3. **Dựng bằng script** `assets/src/blender/build_<tên>.py`, ra `<tên>.glb`. Không chỉnh tay trong file `.blend`: sửa script rồi chạy lại.
4. **Soi mô hình cạnh ảnh thật**, trước khi viết cảnh:
   `python projects/hue-3d/scripts/soi_mo_hinh.py <tên> --dung --anh PHẦN=<ảnh>`
   Mở từng tờ trong `projects/hue-3d/audit/mo_hinh/<tên>/`, so theo danh sách dưới. Sửa xong soi lại riêng phần đó bằng `--phan`.
5. **Tô màu toon** trong `src/three/sets/<tên>Models.ts`, khai nguồn trong `assets/sources.json`, nạp cùng set rồi đặt vào cảnh.
6. **Soi trong cảnh** bằng `kiem_tap.py <ep> --soi`: màu, nét mực và cỡ chỉ đúng khi nhìn ở đây.

## So với ảnh thật

Theo thứ tự, sai ở trên thì sửa trước:

1. **Dáng tổng thể:** nheo mắt nhìn bóng đen của vật, có nhận ra không? Tỉ lệ rộng trên cao có khớp?
2. **Số lượng đếm được:** tầng mái, gian, cột, bậc, cửa.
3. **Kết nối:** cột có chân và đầu, mái có diềm và bờ nóc, tường có chân và mũ, chân ghế chạm đất. Vật không được dính lơ lửng vào nhau.
4. **Chi tiết nhận dạng:** rồng, chữ thọ, chấn song, ô hoa. Ba chi tiết đúng chỗ hơn ba mươi chi tiết rải đều.
5. **Mặt sau và bên hông** nếu máy quay có đi qua.

## Kỹ thuật

Lấy khối có sẵn từ `assets/src/blender/khoi_chung.py`:

| Cần | Hàm |
| :--- | :--- |
| Hộp vát cạnh, khối kéo, khối tiện, ống, cầu | `Part.box / prism / lathe / tube / ball` |
| Mái cong, ngói úp đầu tường, rồng mây | `hip_roof`, `coping`, `curl` |
| Cột, xà chạm, con kê, cửa bức bàn, lan can | `column`, `beam`, `bracket`, `leaves`, `rail`, `lattice` |
| Tường đá xếp, cửa vòm, bậc thềm, chữ thọ | `ashlar`, `arch_wall`, `steps`, `tho` |
| Đường uốn mềm cho rồng, chân quỳ, dây, hoa văn | `bend` (ống uốn mềm), `muot` (chỉ lấy điểm) |

```python
sys.path.insert(0, str(Path(__file__).resolve().parent))
from khoi_chung import *

def kieu(root):
    p = Part("XX_Kieu")                       # một phần, một gốc tọa độ ở chân vật
    p.box(0, 0.5, 0, 1, 0.1, 2, "XX_Red", None, 0.02)
    p.done(root)

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    reset(); top = empty("TenMoHinh"); kieu(top); save("ten_mo_hinh")
```

- **Trục và đơn vị:** mét, y lên, mặt tiền quay ra `+z`. Gốc đặt ở chân vật, giữa vật.
- **Tách phần theo chuyển động:** vật nào phải mở, trượt, nâng trong cảnh thì là một phần riêng (`KL_Mo` và `KL_MoMai`, hai cánh cổng).
- **Cạnh vát 0,01–0,03 m** cho vật cận. Cạnh sắc tuyệt đối làm nét mực cứng và trông như khối hộp.
- **Đường cong** phải qua `bend`, `muot` hoặc có từ 8 điểm trở lên. Chân quỳ và hoa văn lưng ghế ep16 bản đầu nối ba bốn điểm nên lên hình gãy thành chữ V.
- **Hai mặt khác màu lệch nhau từ 0,006 m**, nhìn từ xa thì lệch hơn, nếu không sẽ nhấp nháy.
- **Khe và rãnh phải sâu thật** (từ 0,03 m), không vẽ bằng nét mảnh: nét mảnh đứt đoạn khi ở xa.
- **Vật liệu chỉ mang tên** (`XX_Stone`, `XX_Gold`), màu gán trong TypeScript. Tên chưa có màu thì phải báo lỗi, không lặng lẽ ra xám.
- **Sơn son thếp vàng trong bóng râm ngả tím:** dùng cách `warm()` của `khiemLangModels.ts` (thêm chút phát sáng cùng tông).
- **Chi tiết theo cỡ trên khung:** vật cận 10.000–60.000 tam giác, vật nền dưới 5.000. Cả tập nên dưới 600.000 tam giác và 30 MB. Trên mức đó thì bớt mặt khuất, giảm số cạnh của ống nhỏ trước.
- **Không sửa script của tập đã giao** để lấy thêm khối; thêm khối mới vào `khoi_chung.py`.

Không tìm thấy Blender thì đặt biến môi trường `BLENDER_EXE`. Máy không có Blender thì báo người dùng, không âm thầm quay về vẽ bằng code.
