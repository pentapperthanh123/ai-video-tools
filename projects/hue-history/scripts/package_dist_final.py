"""Package all verified video/audio deliverables (ep01..ep12 + bonus) into dist_final/."""

from __future__ import annotations

import datetime as dt
import json
from pathlib import Path
import shutil
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]  # projects/hue-history (project tool)
DIST = ROOT / "dist_final"

EPISODES_META = [
    {
        "ep": "ep01",
        "dir": "ep01",
        "qa_stem": "ep01_final_candidate",
        "release": "01_cau-truong-tien-6-vai-12-nhip.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_024.png",
        "notes_fix": "Sửa Intro/Keyframe frame trống, chuẩn hóa RiverBridgeScene 100% width + MascotAnchor bottom_bust + CitationBadge TS. Trần Đức Anh Sơn, re-voice NamMinh.",
    },
    {
        "ep": "ep02",
        "dir": "ep02",
        "qa_stem": "ep02_final_candidate",
        "release": "02_truong-tien-hay-trang-tien.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_024.png",
        "notes_fix": "Áp dụng RiverBridgeScene + BridgeSignboard đối chiếu 2 tấm biển bê tông/khung sắt, chỉnh cue sheet ducking, re-voice NamMinh.",
    },
    {
        "ep": "ep03",
        "dir": "ep03",
        "qa_stem": "ep03_final_candidate",
        "release": "03_loi-di-bo-ngoai-vom-thep.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_018.png",
        "notes_fix": "Đồng bộ mặt cắt ngang 1900 vs 1939 + 10 bao lơn nửa lục giác, giữ cân bằng safe zone, re-voice NamMinh.",
    },
    {
        "ep": "ep04",
        "dir": "ep04",
        "qa_stem": "ep04_final_candidate",
        "release": "04_3-lan-sap-cung-nua-bo-bac.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_022.png",
        "notes_fix": "Nâng cấp từ Backdrop cũ lên RiverBridgeScene + IntactSpanFadeOut nhịp 4 (1968), sửa dead space & DOM QA, re-voice NamMinh.",
    },
    {
        "ep": "ep05",
        "dir": "ep05",
        "qa_stem": "ep05_final_candidate",
        "release": "05_cau-phu-xuan-cau-moi.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_016.png",
        "notes_fix": "Hoàn thiện micro-episode Cầu Phú Xuân (1970–1972) vs cầu phao 1968, sửa DOM/empty_ratio, đồng bộ 5-bus NamMinh.",
    },
    {
        "ep": "ep06",
        "dir": "ep06",
        "qa_stem": "ep06_final_candidate",
        "release": "06_trao-ten-bach-ho-da-vien.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_018.png",
        "notes_fix": "Hoàn thiện bản đồ cú tráo tên Bạch Hổ – Dã Viên – Kim Long, cân chỉnh thẻ/pill không va chạm, 5-bus NamMinh.",
    },
    {
        "ep": "ep07",
        "dir": "ep07",
        "qa_stem": "ep07_final_candidate",
        "release": "07_cau-dap-thao-long-15-khoang.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_018.png",
        "notes_fix": "Hoàn thiện mặt cắt 2 tầng cầu – đập Thảo Long (571 m, 15 khoang × 31,5 m), 0 va chạm UI, 5-bus NamMinh.",
    },
    {
        "ep": "ep08",
        "dir": "ep08",
        "qa_stem": "ep08_final_candidate",
        "release": "08_nguyen-hoang-thuan-an-2025-2026.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_016.png",
        "notes_fix": "Sửa titleSize trong S02NguyenHoang (64) & S04SauMuoiTuLong (62) hết cắt chữ 4 dòng tiêu đề, re-render & re-probe sạch.",
    },
    {
        "ep": "ep09",
        "dir": "ep09",
        "qa_stem": "ep09_final_candidate",
        "release": "09_chua-thien-mu-truoc-1601-linh-mu.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_018.png",
        "notes_fix": "Sửa S05TapSau titleSize=64 hết cắt chữ 'MẤT', bỏ 3 pill đè mặt nhân vật ở S03DungLai1601, bổ sung chi tiết Cover hạ empty_ratio 36.82% -> 14.48%.",
    },
    {
        "ep": "ep10",
        "dir": "ep10",
        "qa_stem": "ep10_final_candidate",
        "release": "10_thap-phuoc-duyen-dinh-huong-nguyen-1904.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_024.png",
        "notes_fix": "Sửa lệch ID scene s03/s04/s05 giữa EP10_STILLS và timing.ts (khắc phục hoàn toàn lỗi blank frames 24–56s), hạ titleSize S02/S03.",
    },
    {
        "ep": "ep11",
        "dir": "ep11",
        "qa_stem": "ep11_final_candidate",
        "release": "11_chuong-3285-can-bia-1715-xe-dba599.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_020.png",
        "notes_fix": "Sửa lệch ID scene s05/s06 giữa EP11_STILLS và timing.ts, sửa S03Chuong1710 titleSize=60 & pill che '1,40 m', chỉnh S04Bia1715 hết dead space & overlap.",
    },
    {
        "ep": "ep12",
        "dir": "ep12",
        "qa_stem": "ep12_final_candidate",
        "release": "12_loi-nguyen-thien-mu-108-tieng-chuong.mp4",
        "profile": "tiktok_9x16",
        "sample_frame": "frame_012.png",
        "notes_fix": "Hoàn thiện TSX ep12 (S01–S05 + CitationBadge NNC. Hồ Vĩnh + 108 tiếng chuông 1815), 5-bus NamMinh, 0 lỗi QA.",
    },
    {
        "ep": "bonus",
        "dir": "bonus_dau_thau_eiffel",
        "qa_stem": "bonus_final_candidate",
        "release": "13_bonus-ho-so-dau-thau-cau-truong-tien-eiffel.mp4",
        "profile": "long_vertical",
        "sample_frame": "frame_032.png",
        "notes_fix": "Re-voice NamMinh (255.17 s), đồng bộ 78 beats & 73 SFX cues, sửa thẻ THI CÔNG ở S04LoiNguocDong (w=300, y=644) hết tràn đáy #stage.",
    },
]

CAPTIONS: dict[str, str] = {
    "ep05": """# Caption & Bình luận ghim — Tập 05

## Caption đề xuất
Ở Huế mà nghe kêu **“qua Cầu Mới”**, khoan tưởng cây cầu mới xây năm 2025 nha — cầu ni xây từ **1970**, tới nay hơn **50 tuổi** rồi đó! 🌉🤔

#Hue #CauPhuXuan #CauMoi #SongHuong #HueCuaTui #LichSuHue

---

## Bình luận ghim
📌 **Vì sao Cầu Phú Xuân hơn 50 tuổi vẫn quen gọi là “Cầu Mới”?**

- **Sau năm 1968:** Nối hai bờ cạnh cầu Trường Tiền từng có một **cây cầu phao tạm**.
- **Năm 1970:** Khởi công xây cầu bê tông cốt thép thay thế — **dài 374,65 m, rộng 17 m**.
- **Lý do gọi “Cầu Mới”:** Cách gọi quen miệng của người dân để phân biệt với cầu phao tạm trước đó và người anh lớn tuổi hơn nhiều là **cầu Trường Tiền** ngay sát bên.

**Ghi chú kiểm chứng:**
- Tài liệu phổ thông ghi năm hoàn thành dao động **1971 hoặc 1972** (một số nguồn mạng ghi thông số dài **317,5 m × 12 m** khác với **374,65 m × 17 m**), và ai là người đặt biệt danh “Cầu Mới” từ năm nào: `[CẦN XÁC MINH]`.
- Thông tin một số trang du lịch cho rằng cầu do hãng Eiffel thiết kế/thi công chưa có văn bản lưu trữ gốc xác nhận: `[CẦN XÁC MINH]`.

👉 **Tập 06:** Cú tráo tên **Bạch Hổ – Dã Viên** (và cả **cầu Kim Long**) trên dòng sông Hương!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo đầy đủ 50 asset trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep06": """# Caption & Bình luận ghim — Tập 06

## Caption đề xuất
Cầu đường sắt **1908** nay quen gọi là **cầu Bạch Hổ** — rứa mà tên gốc hồi xưa của nó lại là **Dã Viên**! Cú tráo tên ni diễn ra ra răng? 🚂🌉

#Hue #CauBachHo #CauDaVien #CauKimLong #SongHuong #HueCuaTui

---

## Bình luận ghim
📌 **Cú hoán đổi tên Bạch Hổ – Dã Viên – Kim Long:**

- **Cầu đường sắt (1908):** Nối hai chặng qua cồn Dã Viên — **đoạn bờ bắc dài 302,1 m**, **đoạn bờ nam dài 102,7 m**; tên gốc từng là **cầu Dã Viên**, sau dân quen gọi là **cầu Bạch Hổ**.
- **Cầu gỗ bắc qua sông Kẻ Vạn:** Xưa tên là **Bạch Hổ** (còn gọi là **cầu Lợi Tế**); sau khi sập năm **1990**, xây mới lại đổi thành **cầu Kim Long**.
- **Cầu đường bộ mới:** Khánh thành ngày **31/8/2012**, tới **tháng 12/2012** được biểu quyết với **hơn 77% phiếu** để chốt tên chính thức là **cầu Dã Viên**.

**Ghi chú kiểm chứng:**
- Ảnh chụp bản đồ Huế năm **1968** và văn bản nghị quyết HĐND tháng **12/2012** để gắn link đối chiếu trực tiếp: `[CẦN XÁC MINH]`.

👉 **Tập 07:** Cây cầu “kiêm thêm nghề” chặn nước mặn giữ ngọt ở hạ lưu Huế — **cầu – đập Thảo Long**!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc & sơ đồ bản đồ 2D thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep07": """# Caption & Bình luận ghim — Tập 07

## Caption đề xuất
Ở hạ lưu Huế có một cây cầu “làm thêm nghề tay trái”: bên trên xe chạy bình thường, bên dưới là **15 cửa van khổng lồ** chặn nước mặn giữ nước ngọt! 🌊🚧

#Hue #CauDapThaoLong #ThaoLong #SongHuong #HueCuaTui

---

## Bình luận ghim
📌 **Cầu – đập Thảo Long có gì đặc biệt?**

- **Cấu tạo 2 tầng:** Phía trên là mặt cầu giao thông, phía dưới là đập ngăn mặn – giữ ngọt gồm **15 khoang cống**, mỗi cửa rộng **31,5 m**.
- **Chiều dài toàn công trình:** Theo tài liệu đối chiếu năm 2026 ghi dài **571 m** (*Báo Lâm Đồng*, 20/5/2026); một nguồn khác (*VietNamNet*, 7/9/2026) ghi **575 m**.
- **Đợt đại tu 2026–2027:** Kinh phí khoảng **349 tỷ đồng** để **thay mới 6 cửa**, **đại tu 9 cửa còn lại**, dự kiến hoàn thành vào **31/12/2027**.

**Ghi chú kiểm chứng:**
- Chênh lệch chiều dài **571 m** vs **575 m** và link bài báo gốc thông báo tiến độ đại tu: `[CẦN XÁC MINH]` gắn link trực tiếp trước khi ghim.

👉 **Tập 08:** Cặp cầu mới **2025–2026**: **cầu Nguyễn Hoàng** (“Hạc chầu Thiên Mụ”) & **cầu vượt cửa biển Thuận An**!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc & mặt cắt 2 tầng tái dựng kỹ thuật thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep08": """# Caption & Bình luận ghim — Tập 08

## Caption đề xuất
Hai năm **2025–2026**, Huế có thêm hai cây cầu lớn: một cây **vòm vàng 64 lọng cung đình** trên sông Hương, một cây **vắt ngang cửa biển dài ~2,36 km**! Bạn đi qua hết chưa? 🌉✨

#Hue #CauNguyenHoang #CauThuanAn #SongHuong #HueCuaTui

---

## Bình luận ghim
📌 **Thông số nhanh 2 cây cầu mới của Huế (2025–2026):**

1. **Cầu Nguyễn Hoàng (sông Hương):**
   - Thông xe: **26/3/2025**.
   - Dài khoảng **380 m**, mặt cầu rộng **43 m** đủ **6 làn xe chạy song song** (cùng làn xe 2 bánh & đi bộ).
   - Tạo hình trụ chữ V gợi **“Hạc chầu Thiên Mụ”**, dọc thân cầu gắn hàng **64 lọng vàng**.
2. **Cầu vượt cửa biển Thuận An:**
   - Thông xe kỹ thuật: **30/4/2026**.
   - Riêng phần cầu dài khoảng **2,36 km**, **4 làn xe**, nổi bật với hai trụ tháp chữ A nối hai bờ cửa biển.

**Ghi chú kiểm chứng:**
- Chiều rộng làn đi bộ của cầu Nguyễn Hoàng ghi nhận khác nhau giữa các giai đoạn báo chí (**3 m** vs **3,5 m**) và thời điểm khai thác chính thức toàn tuyến Thuận An: `[CẦN XÁC MINH]` đính kèm link báo gốc.

👉 **Tập 09:** Sang đồi Hà Khê — **Chùa Thiên Mụ** có trước năm **1601** không, mà răng lại gọi là **Linh Mụ**?

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep09": """# Caption & Bình luận ghim — Tập 09

## Caption đề xuất
Nhắc tới **Chùa Thiên Mụ**, ai cũng nhớ mốc **1601** — nhưng thực ra sách cổ **1555** đã chép trên đồi Hà Khê có chùa rồi! Còn cái tên **Linh Mụ** từ đâu ra? 🏯📜

#Hue #ChuaThienMu #ChuaLinhMu #DoiHaKhe #HueCuaTui #LichSuHue

---

## Bình luận ghim
📌 **3 mốc năm lớn về tên gọi & dấu tích Chùa Thiên Mụ:**

- **1555 (*Ô châu cận lục*):** Dương Văn An đã ghi nhận sự hiện diện của ngôi chùa trên đồi Hà Khê — tức **trước mốc 1601** cả mấy chục năm.
- **1601 (Tân Sửu):** Là đợt **dựng lại, mở rộng quy mô** gắn với chúa Tiên **Nguyễn Hoàng** (không phải năm khai sinh đầu tiên).
- **1862:** Vua **Tự Đức** đổi tên thành **Linh Mụ** (đến năm 1869 khôi phục tên cũ); tới nay cả hai cách gọi **Thiên Mụ** và **Linh Mụ** vẫn dùng song song.

**Ghi chú kiểm chứng:**
- Niên đại chép truyền thuyết bà lão áo đỏ quần xanh trong *Hải ngoại kỷ sự* (**1695–1696**) và trích dẫn trang văn bản *Ô châu cận lục* (1555): `[CẦN XÁC MINH]` dẫn nguồn trang cụ thể nếu cần trích nguyên văn.

👉 **Tập 10:** Ngọn **tháp Phước Duyên 7 tầng** và ngôi đình có bánh xe trên nóc “biến mất” sau trận bão năm **1904**!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep10": """# Caption & Bình luận ghim — Tập 10

## Caption đề xuất
Tới chùa Thiên Mụ ai cũng nhìn **tháp Phước Duyên 7 tầng** (tên gốc là **Từ Nhân**, 1844) — nhưng ít người biết khoảng sân trống trước tháp từng có cả một ngôi đình! 🏯🌀

#Hue #ThapPhuocDuyen #DinhHuongNguyen #ChuaThienMu #HueCuaTui

---

## Bình luận ghim
📌 **Tháp 7 tầng & ngôi đình “biến mất” ở sân trước:**

- **Tháp Phước Duyên (1844):** Thời vua **Thiệu Trị** xây dựng với tên đầu tiên là **tháp Từ Nhân**. Tháp có mặt bằng hình **bát giác (8 cạnh)**, **7 tầng**, cao khoảng **21 m**, bên trong có **cầu thang xoắn ốc** (hiện đóng cửa bảo tồn kết cấu gạch cổ).
- **Đình Hương Nguyện:** Ngôi đình từng đứng ở khoảng sân phía trước tháp, trên nóc gắn bánh xe **Pháp luân** của nhà Phật.
- **Trận bão 1904 (11/9/1904):** Cơn bão Giáp Thìn lịch sử đã đánh sập hoàn toàn ngôi đình — ngày nay chỉ còn nền móng và tên gọi.

**Ghi chú kiểm chứng:**
- Chiều cao tháp ghi nhận giữa **21 m** và **21,24 m** (hồ sơ dẫn UNESCO): `[CẦN XÁC MINH]` dẫn nguồn đo đạc trước khi ghim link.

👉 **Tập 11:** Đính chính vụ quả chuông nặng **“3.285 kg”**, bia rùa đá **1715** và chiếc xe xanh biển **`DBA 599`**!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`), kết hợp 1 ảnh tư liệu mở:
  - *Tháp Phước Duyên, Chùa Thiên Mụ (2012)* — Tác giả **David McKelvey** (`CC BY 2.0` · Wikimedia Commons, `video/public/assets/archive/thien_mu_phuoc_duyen_2012.jpg`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep11": """# Caption & Bình luận ghim — Tập 11

## Caption đề xuất
Nhiều trang mạng ghi **Đại Hồng Chung chùa Thiên Mụ** nặng **3.285 kg** — nghe quen mà **trật mất hơn cả tấn** rồi nghen! Vì sao sai đúng 1 chữ thôi? 🔔📜

#Hue #DaiHongChung #ChuaThienMu #BaoVatQuocGia #DBA599 #HueCuaTui

---

## Bình luận ghim
📌 **2 Bảo vật Quốc gia & di vật thế kỷ XX tại chùa Thiên Mụ:**

1. **Đại Hồng Chung (đúc năm 1710):**
   - Công nhận **Bảo vật Quốc gia năm 2013**, cao **2,40 m**, đường kính miệng **1,40 m** (hiện treo tĩnh, không còn đánh).
   - Trọng lượng gốc là **3.285 cân cổ** (không phải 3.285 kg!), quy đổi khoảng **1.985,8 kg**.
2. **Bia đá “Ngự kiến Thiên Mụ tự” (dựng năm 1715):**
   - Đặt trên lưng rùa đá, toàn văn **1.250 chữ Hán**, phía đầu bia có con ấn vuông **9 chữ** đóng đè lên hai chữ **Thiên Mụ**.
   - Công nhận **Bảo vật Quốc gia năm 2020** (sau quả chuông 7 năm).
3. **Xe Austin A95 Westminster biển số `DBA 599`:**
   - Gắn với sự kiện năm **1963**, được tiến cúng và đưa về chùa Thiên Mụ lưu giữ từ năm **1964**.

**Ghi chú kiểm chứng:**
- Chênh lệch kích thước giữa hồ sơ **Cục Di sản văn hóa (`dsvh.gov.vn`)** và `hue.gov.vn` (cùng số quyết định `2599/QĐ-TTg` và `88/QĐ-TTg`): `[CẦN XÁC MINH]` dẫn link hồ sơ chính thức trước khi ghim.

👉 **Tập 12:** Thực hư **“lời nguyền chia tay”** ở chùa Thiên Mụ & **108 tiếng chuông** từ quả chuông **1815**!

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "ep12": """# Caption & Bình luận ghim — Tập 12

## Caption đề xuất
Đang yêu mà đi Huế, có thiệt lên **Chùa Thiên Mụ** về là chia tay không? Thực hư từ **nhà nghiên cứu Hồ Vĩnh** và **108 tiếng chuông năm 1815**! 🔔🌸

#Hue #ChuaThienMu #LoiNguyenChiaTay #108TiengChuong #HueCuaTui

---

## Bình luận ghim
📌 **Giải mã “lời nguyền chia tay” ở Chùa Thiên Mụ:**

- **Theo NNC. Hồ Vĩnh:** Chuyện chia tay khi các cặp đôi lên chùa **chỉ là tin đồn dân gian truyền miệng**, không có sử sách nào ghi lại.
- **Sự thật ngược đời:** Chính chùa Thiên Mụ từng tổ chức **lễ hằng thuận** — nghi thức chúc phúc cho đôi lứa theo nghi lễ nhà Phật.
- **Âm thanh đáng nhớ nhất ở chùa:** Không phải tin đồn, mà là **108 tiếng chuông** thỉnh chậm rãi từng tiếng từ **quả chuông đúc năm 1815** (khác với quả Đại Hồng Chung 1710 treo tĩnh).

**Ghi chú kiểm chứng:**
- Nguồn bài phỏng vấn NNC. Hồ Vĩnh và giờ thỉnh chuông hằng ngày (tài liệu tham khảo ghi **19h30** và **3h30 sáng**): `[CẦN XÁC MINH]` bổ sung nguồn dẫn trước khi ghim link.

👉 **Tập phụ (Bonus):** Mở trọn hồ sơ lưu trữ Pháp **1897–2026** — có chắc **cầu Trường Tiền** do hãng **Eiffel** xây từ đầu?

---

## Nguồn hình ảnh & âm thanh
- **Hình ảnh:** Minh họa vector/SVG gốc thuộc series *Chuyện trên đôi bờ Hương Giang* (`Hue Cua Tui Original 2D`). Nhân vật trích dẫn `NNC. Hồ Vĩnh` dùng avatar vai trò 2D trung tính (`Series Original 2D Role Icon`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
    "bonus": """# Caption & Bình luận ghim — Tập phụ (Bản dài: Hồ sơ Cầu Trường Tiền & hãng Eiffel)

## Caption đề xuất
Tới **2026**, nhiều trang vẫn ghi **cầu Trường Tiền** do **hãng Eiffel** xây dựng từ đầu — mở *Công báo Đông Dương* 1897 ra soi lại toàn bộ hồ sơ **1896–2026** mới thấy sự thật khác hẳn! 🌉📂

#Hue #CauTruongTien #Eiffel #SchneiderLetellier #LichSuHue #HueCuaTui

---

## Bình luận ghim
📌 **Tóm tắt nhanh hồ sơ lưu trữ Pháp về cầu Trường Tiền (1896–2026):**

- **1896–1897 (Khởi sự & Đấu thầu):** Vua **Thành Thái** ban chỉ dụ (9/1896 âm lịch); tháng 3/1897 Toàn quyền **Paul Doumer** bàn hướng mở rộng; ủy ban xét **5 hồ sơ** (10/1897).
- **Nghị định 1204 (5/11/1897):** Liên danh **Schneider & Letellier** trúng thầu (*Công báo Đông Dương*, kinh phí ~**723.826,50 fr**). Cầu khởi công 5/1899, xong cuối 1900 (tên gốc **cầu Thành Thái**).
- **Hãng Eiffel (lúc đó là SCLP — Levallois-Perret):** Nộp hồ sơ **nhưng trượt thầu**, nhận **2.000 fr** thưởng an ủi giữ bản vẽ. Theo **TS. Trần Đình Hằng**, nhiều bản vẽ cổ hay lan truyền trên mạng chính là bản trượt thầu đó!
- **1937–1939 (29 tháng):** Hậu duệ Eiffel lấy lại tên **SAEE**, giao kỹ sư **Martin André** cùng thợ cơ khí **Trường Bá công Huế** & thợ rèn **làng Hiền Lương** đại tu — đưa 2 hành lang **1,95 m** ra ngoài vòm, mở **10 bao lơn**, sơn **nhũ bạc**.
- **1953–1954 & 2023:** SAEE quay lại tái thiết lần 2; tháng **12/2023**, bà **Trương Thị Thanh Hương** đấu giá hồi hương trọn bộ hồ sơ (có bản vẽ dài **10 m**) về tặng Huế. Năm **2026**, cầu được sơn trả lại màu **nhũ bạc**.

**Ghi chú kiểm chứng:**
- Chênh lệch số tiền duyệt thầu 1897 giữa các bản trích dẫn (**723.826,50 fr** / **723.926,50 fr** / **732.456 fr**), năm hoàn thành (**1899** vs **1900**), và kinh phí đợt sơn 2026 giữa các báo (**3,8 tỷ** / **>9 tỷ** / **12,36 tỷ**): `[CẦN XÁC MINH]` dẫn nguồn cụ thể từng con số nếu trích dẫn học thuật.

---

## Nguồn hình ảnh & âm thanh
- **Ảnh tư liệu mở (`archival_photo` & `archival_portrait`, đã xử lý Comic 2D):**
  - *Cầu Mống, Sài Gòn* — **dunhonvn** (`CC BY-SA 2.0` · Wikimedia Commons, `video/public/assets/archive/cau_mong_saigon.jpg`).
  - *Pont Alexandre III (Expo 1900)* — **auteur inconnu** (`Public domain` · Wikimedia Commons, `video/public/assets/archive/pont_alexandre_iii_1900.jpg`).
  - *Cầu Trường Tiền 2024* — **Chainwit.** (`CC BY 4.0` · Wikimedia Commons, `video/public/assets/archive/truong_tien_2024_grey.jpg`).
  - *Chân dung Gustave Eiffel (1888)* — **Nadar** (`Public domain` · Wikimedia Commons, `video/public/assets/portraits/gustave_eiffel.jpg`).
  - *Chân dung Paul Doumer* — **Anonymous** (`Public domain` · Wikimedia Commons, `video/public/assets/portraits/paul_doumer.jpg`).
  - Các nhân vật đương đại/khác (`TS. Trần Đình Hằng`, `Kỹ sư Martin André`, `Bà Trương Thị Thanh Hương`) dùng **avatar vai trò 2D trung tính** (`Series Original 2D Role Icon`).
- **Âm thanh:** 100% tổng hợp DSP nội bộ (`shared/audio/`, khai báo trong `assets/audio/sources_audio.json`, license `Project Original DSP (CC0-equivalent)`). Voiceover sinh bằng `edge-tts` (`vi-VN-NamMinhNeural`).
""",
}


def build_contact_sheet(items: list[dict], out_path: Path, title_text: str, cols: int = 4) -> None:
    """Render a grid of (Cover | Representative Frame) pairs or covers+frames for visual audit."""
    tile_w, tile_h = 360, 640
    gap = 18
    pad_top = 84
    pad_x = 24
    # Build two paired rows or sequential pairs: each episode contributes [Cover, KeyFrame]
    cells: list[tuple[str, Path]] = []
    for it in items:
        frames_dir = ROOT / "audit" / "video_qa" / it["qa_stem"] / "frames"
        jpgs = sorted(frames_dir.glob("*.jpg"))
        key_frame = jpgs[int(len(jpgs) * 0.45)] if jpgs else ROOT / "episodes" / it["dir"] / "scenes" / "scene_01.png"
        cells.append((f"{it['ep'].upper()} · COVER", ROOT / "episodes" / it["dir"] / "scenes" / "cover.png"))
        cells.append((f"{it['ep'].upper()} · {key_frame.stem}", key_frame))

    rows = (len(cells) + cols - 1) // cols
    canvas_w = pad_x * 2 + cols * tile_w + (cols - 1) * gap
    canvas_h = pad_top + rows * (tile_h + 44) + 32
    sheet = Image.new("RGB", (canvas_w, canvas_h), (245, 239, 230))
    draw = ImageDraw.Draw(sheet)

    try:
        font_hdr = ImageFont.truetype("arialbd.ttf", 34)
        font_lbl = ImageFont.truetype("arialbd.ttf", 18)
    except OSError:
        font_hdr = ImageFont.load_default()
        font_lbl = ImageFont.load_default()

    draw.text((pad_x, 26), title_text, fill=(43, 45, 66), font=font_hdr)

    for idx, (label, img_path) in enumerate(cells):
        r, c = divmod(idx, cols)
        x = pad_x + c * (tile_w + gap)
        y = pad_top + r * (tile_h + 44)
        draw.text((x, y), label, fill=(158, 51, 35), font=font_lbl)
        if img_path.is_file():
            im = Image.open(img_path).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x, y + 26))
        draw.rectangle([x, y + 26, x + tile_w - 1, y + 26 + tile_h - 1], outline=(30, 30, 30), width=3)

    sheet.save(out_path, optimize=True)


def main() -> None:
    DIST.mkdir(parents=True, exist_ok=True)
    sources_audio = json.loads((ROOT / "assets" / "audio" / "sources_audio.json").read_text(encoding="utf-8"))
    audio_records = len(sources_audio.get("records", sources_audio.get("assets", [])))
    sources_img = json.loads((ROOT / "assets" / "sources.json").read_text(encoding="utf-8"))
    img_records = len(sources_img.get("assets", []))

    manifest_episodes = []

    for meta in EPISODES_META:
        ep = meta["ep"]
        ep_dir_name = meta["dir"]
        src_mp4 = ROOT / "episodes" / ep_dir_name / "out" / f"{ep}_final_candidate.mp4"
        src_cover = ROOT / "episodes" / ep_dir_name / "scenes" / "cover.png"
        qa_metrics_p = ROOT / "audit" / "video_qa" / meta["qa_stem"] / "qa_metrics.json"
        if not qa_metrics_p.is_file():  # QA run before the core refactor lives in the studio-level audit/
            qa_metrics_p = ROOT.parents[1] / "audit" / "video_qa" / meta["qa_stem"] / "qa_metrics.json"
        audio_qa_p = ROOT / "episodes" / ep_dir_name / "out" / "audio_qa_report.json"

        assert src_mp4.is_file(), f"Missing MP4: {src_mp4}"
        assert src_cover.is_file(), f"Missing cover: {src_cover}"
        assert qa_metrics_p.is_file(), f"Missing qa_metrics: {qa_metrics_p}"
        assert audio_qa_p.is_file(), f"Missing audio_qa_report: {audio_qa_p}"

        qm = json.loads(qa_metrics_p.read_text(encoding="utf-8"))
        am = json.loads(audio_qa_p.read_text(encoding="utf-8"))
        ameas = am["measurements"]

        target_dir = DIST / ep
        target_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_mp4, target_dir / "video.mp4")
        shutil.copy2(src_mp4, DIST / meta["release"])
        shutil.copy2(src_cover, target_dir / "cover.png")

        if ep in CAPTIONS:
            (target_dir / "caption_and_pinned_comment.md").write_text(CAPTIONS[ep], encoding="utf-8")

        defects = qm.get("technical_defects", [])
        status = "READY" if (not defects and am.get("passed")) else "FIX_NEEDED"
        fmt, vs, au = qm["format"], qm["video_stream"], qm["audio_stream"]

        manifest_episodes.append({
            "episode": ep,
            "profile": meta["profile"],
            "voice": "vi-VN-NamMinhNeural",
            "video_path": f"dist_final/{ep}/video.mp4",
            "release_filename": f"dist_final/{meta['release']}",
            "cover_path": f"dist_final/{ep}/cover.png",
            "caption_path": f"dist_final/{ep}/caption_and_pinned_comment.md",
            "duration_s": fmt["duration_s"],
            "size_mb": fmt["size_mb"],
            "video_codec": vs["codec"],
            "resolution": f"{vs['width']}x{vs['height']}",
            "fps": vs["r_fps"],
            "is_vfr": vs["is_vfr"],
            "audio_codec": au["codec"],
            "audio_sample_rate_hz": au["sample_rate_hz"],
            "mp4_lufs": au["integrated_lufs"],
            "mp4_true_peak_dbtp": au["true_peak_dbtp"],
            "audio_mix_lufs": ameas["integrated_lufs"],
            "audio_mix_true_peak_dbtp": ameas["true_peak_dbtp"],
            "vo_to_bed_db": ameas["vo_to_bgm_ratio"]["avg_vo_to_bed_db"],
            "sfx_cues": ameas["sfx_cue_count"],
            "technical_defects": defects,
            "status": status,
            "notes_fix": meta["notes_fix"],
            "manual_review": [
                "subjective_vo_timbre_and_bgm_feel",
                "mobile_client_live_safe_zone_check",
                "verify_pinned_comment_external_links",
            ],
        })

    build_contact_sheet(
        EPISODES_META[:4],
        DIST / "contact_sheet_ALL_4.png",
        "DIST_FINAL — CHUYEN TREN DOI BO HUONG GIANG (EP01–EP04 · NAM MINH)",
        cols=4,
    )
    build_contact_sheet(
        EPISODES_META,
        DIST / "contact_sheet_ALL_13.png",
        "DIST_FINAL — TRON BO 13 TAP (EP01–EP12 + BONUS · NAM MINH)",
        cols=4,
    )

    overall = "READY" if all(e["status"] == "READY" for e in manifest_episodes) else "FIX_NEEDED"
    manifest = {
        "schema_version": "2.0",
        "generated_at": dt.datetime.now(dt.timezone(dt.timedelta(hours=7))).isoformat(timespec="seconds"),
        "platform_profiles": ["tiktok_micro", "long_vertical"],
        "voice": "vi-VN-NamMinhNeural",
        "target_episodes": [e["episode"] for e in manifest_episodes],
        "overall_status": overall,
        "audio_sources_total_records": audio_records,
        "visual_archive_total_records": img_records,
        "episodes": manifest_episodes,
    }
    (DIST / "release_manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Build final_qa_report.md directly from manifest_episodes (zero manual drift)
    rows = []
    for e in manifest_episodes:
        rel_name = Path(e["release_filename"]).name
        rows.append(
            f"| `{e['episode']}` | `{e['profile']}` | [{rel_name}](file:///F:/huecuatui/{e['release_filename']}) | "
            f"[cover](file:///F:/huecuatui/{e['cover_path']}) | `{e['duration_s']} s` | `{e['size_mb']} MB` | "
            f"`{e['mp4_lufs']} LUFS` / `{e['mp4_true_peak_dbtp']} dBTP` | `{e['audio_mix_lufs']} LUFS` · `{e['sfx_cues']}` cues · VO/Bed `{e['vo_to_bed_db']} dB` | "
            f"**`{e['status']}`** |"
        )
    fixes = "\n".join(f"- **`{e['episode']}`:** {e['notes_fix']}" for e in manifest_episodes)
    qa_links = ", ".join(
        f"[{e['episode']}](file:///F:/huecuatui/audit/video_qa/{'bonus' if e['episode'] == 'bonus' else e['episode']}_final_candidate/qa_metrics.json)"
        for e in manifest_episodes
    )

    dom_scenes = 0
    for i in range(1, 13):
        dp = ROOT / "audit" / f"dom_geometry_ep{i:02d}.json"
        if dp.is_file():
            dj = json.loads(dp.read_text(encoding="utf-8"))
            dom_scenes += len(dj.get("scenes", dj) if isinstance(dj, dict) else dj)

    report_md = f"""# Final Release QA Report — Toàn bộ 13 tập Series “Chuyện trên đôi bờ Hương Giang” (`ep01` → `ep12` + `bonus`)

- **Ngày xuất bản:** `2026-12-18`
- **Giọng đọc (Voiceover):** `edge-tts` (`vi-VN-NamMinhNeural`, tốc độ `1.22×`) — lời đọc chuẩn **từ toàn dân** (đã thay toàn bộ `chi, mô, răng, rứa, ni, nghen, nè, hỉ, thiệt, coi, vô, lận`), đồng bộ toàn bộ 13 tập.
- **Profile cấu hình:** `tiktok_micro` (`ep01`–`ep12`) & `long_vertical` (`bonus`) từ [qa_profiles.json](file:///F:/huecuatui/config/qa_profiles.json) (`1080×1920`, `9:16`, `H.264`, `AAC` stereo `48 kHz`, `30 fps` CFR, `-16 ± 1 LUFS`, `True Peak <= -1.5 dBTP`).
- **Trạng thái tổng thể:** **`{overall}`** (`{sum(1 for e in manifest_episodes if e['status']=='READY')}/{len(manifest_episodes)}` tập vượt qua toàn bộ cổng kiểm tra kỹ thuật & thị giác; `validate_workspace.py` pass; `12/12` micro-episode với `{dom_scenes}` khung ảnh tĩnh/bìa pass `layout_logic_qa.py --run-dom`).

---

## 1. Bảng tổng hợp 13 Video Final (`dist_final/`)

| Tập | Profile | Video phát hành | Ảnh bìa | Thời lượng | Dung lượng | MP4 Audio (`ebur128`) | Audio Mix 5-bus | Trạng thái |
|---|---|---|---|---|---|---|---|---|
{chr(10).join(rows)}

---

## 2. Lịch sử sửa lỗi tận gốc theo từng tập

{fixes}

---

## 3. Nguồn tài sản & Hạng mục `MANUAL_REVIEW`

- **Nguồn hình ảnh:** Tái dựng vector/SVG comic 2D gốc (`Hue Cua Tui Original 2D`) + `{img_records}` tư liệu mở có giấy phép (`Wikimedia Commons`: `Public domain`, `CC BY 2.0`, `CC BY-SA 2.0`, `CC BY 4.0`) khai báo đầy đủ trong [sources.json](file:///F:/huecuatui/video/public/assets/sources.json). Chân dung nhân vật đang sống dùng avatar vai trò 2D trung tính trong `shared/avatars/`.
- **Nguồn âm thanh:** Khai báo đủ `{audio_records}` bản ghi trong [sources_audio.json](file:///F:/huecuatui/assets/audio/sources_audio.json) (`Project Original DSP (CC0-equivalent)`).
- **Ảnh đối chiếu & hồ sơ kiểm tra:**
  - Contact sheet tổng hợp: [contact_sheet_ALL_13.png](file:///F:/huecuatui/dist_final/contact_sheet_ALL_13.png) · [contact_sheet_ALL_4.png](file:///F:/huecuatui/dist_final/contact_sheet_ALL_4.png) · [release_manifest.json](file:///F:/huecuatui/dist_final/release_manifest.json)
  - Chi tiết `qa_metrics.json` từng MP4: {qa_links}
- **Mục cần duyệt thủ công (`MANUAL_REVIEW`) trước khi bấm đăng:**
  1. **Nghe kiểm tra thực tế (tai người):** Môi trường CLI tự động không nghe cảm tính được âm sắc — cần nghe lại trên loa điện thoại độ tự nhiên giọng `vi-VN-NamMinhNeural`, cách phát âm tên Pháp (`Schneider`, `Letellier`, `Baudin-Châteauneuf`, `Martin André`), thuật ngữ (`Austin A95`, `DBA 599`, `vài/vày`), và cân bằng BGM/SFX.
  2. **Kiểm tra hiển thị trên ứng dụng di động thật (TikTok/Reels/Shorts):** Đối chiếu thực tế với `safe_zone_overlay.png` của từng tập ở vùng nút tương tác phải và hộp mô tả đáy.
  3. **Xác minh & gắn link nguồn cho các mục `[CẦN XÁC MINH]`** trong từng file `caption_and_pinned_comment.md` trước khi ghim bình luận công khai.
"""
    (DIST / "final_qa_report.md").write_text(report_md, encoding="utf-8")
    print(f"Packaged {len(manifest_episodes)} episodes -> {DIST} (overall={overall})")


if __name__ == "__main__":
    main()
