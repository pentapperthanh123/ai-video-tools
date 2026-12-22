# Phân loại `audit/video_qa/` — 2026-12-22

**Đã duyệt và thực hiện ngày 2026-12-22, chưa commit.** 969 file đã bỏ theo dõi, `.gitignore` đã thêm bốn mẫu bên dưới. Cả 1.002 file vẫn nằm trên đĩa và khớp SHA-256 trước và sau.

Thư mục có 1.002 file, 532,5 MB (508 MiB), ban đầu tất cả đều được Git theo dõi. Kết quả: giữ 33 file (73,2 MB), bỏ theo dõi 969 file (459,3 MB).

## Phân loại

| Nhóm | File | Dung lượng | Đề xuất | Lý do |
| :--- | ---: | ---: | :--- | :--- |
| `*/qa_metrics.json` | 14 | 0,02 MB | **Giữ** | Số đo của từng bản dựng |
| `*/qa_report.md` | 5 | 0,02 MB | **Giữ** | Kết luận viết tay của `ep01`–`ep04` và `ep01_preview` |
| `*/contact_sheet_frames.png` | 14 | 73,2 MB | **Giữ** | Bằng chứng hình gọn nhất: một ảnh gồm mọi khung của lần đo cuối, có mốc thời gian |
| `*/frames/*.jpg` | 955 | 440,4 MB | **Bỏ theo dõi** | Khung trích từ video, bản thu nhỏ đã có trên contact sheet. 503 khung là của các bản dựng cũ còn sót lại, không khớp `qa_metrics.json` |
| `*/safe_zone_overlay.png` | 14 | 19,0 MB | **Bỏ theo dõi** | 6 khung có sẵn, phủ thêm dải màu theo `config/qa_profiles.json` |

Danh sách 969 đường dẫn: [video_qa_untrack_list.txt](video_qa_untrack_list.txt).

## Theo từng bản dựng

"Khung cũ" là số file trong `frames/` nhiều hơn số khung mà `qa_metrics.json` ghi nhận.

| Bản dựng | Khung | Khung cũ | `frames/` | Contact sheet (giữ) | Overlay | `qa_report.md` |
| :--- | ---: | ---: | ---: | ---: | ---: | :---: |
| `bonus_final_candidate` | 55 | 7 | 25,7 MB | 8,0 MB | 1,6 MB | — |
| `ep01_preview` | 41 | 0 | 23,2 MB | 6,5 MB | 1,1 MB | có |
| `ep01_final_candidate` | 103 | 71 | 51,7 MB | 5,2 MB | 1,4 MB | có |
| `ep02_final_candidate` | 104 | 72 | 49,5 MB | 5,2 MB | 1,3 MB | có |
| `ep03_final_candidate` | 95 | 65 | 47,1 MB | 4,8 MB | 1,4 MB | có |
| `ep04_final_candidate` | 95 | 63 | 43,2 MB | 5,1 MB | 1,3 MB | có |
| `ep05_final_candidate` | 59 | 31 | 26,4 MB | 4,5 MB | 1,4 MB | — |
| `ep06_final_candidate` | 67 | 36 | 30,7 MB | 5,2 MB | 1,4 MB | — |
| `ep07_final_candidate` | 66 | 36 | 28,6 MB | 4,6 MB | 1,3 MB | — |
| `ep08_final_candidate` | 69 | 40 | 32,9 MB | 4,8 MB | 1,4 MB | — |
| `ep09_final_candidate` | 62 | 33 | 27,7 MB | 4,7 MB | 1,3 MB | — |
| `ep10_final_candidate` | 70 | 40 | 22,7 MB | 4,9 MB | 1,4 MB | — |
| `ep11_final_candidate` | 36 | 4 | 16,5 MB | 5,3 MB | 1,4 MB | — |
| `ep12_final_candidate` | 33 | 5 | 14,5 MB | 4,5 MB | 1,3 MB | — |

## Cần biết

1. **Kho Git không nhỏ lại.** Commit `79ef9ba` đã có trên `origin/main`. Bỏ theo dõi chỉ làm nhẹ các bản checkout sau này; `.git` vẫn khoảng 1,2 GB. Muốn nhỏ thật phải viết lại lịch sử và force-push, là một quyết định riêng.
2. **Máy khác sẽ mất file khi pull.** `git rm --cached` giữ file trên máy này, nhưng nơi khác pull commit đó về thì Git xóa 969 file khỏi thư mục làm việc.
3. **Không trích lại được khung.** Video MP4 gốc không có trong repo. Bản đã commit vẫn lấy được bằng `git show 79ef9ba:<đường dẫn>`, miễn là lịch sử không bị viết lại.
4. **10 khung (4,6 MB) được `qa_report.md` của `ep01` và `ep01_preview` dẫn link.** Các link này vốn đã hỏng vì trỏ tới `F:\huecuatui`. Muốn đưa lại vào Git thì dùng `git add -f <đường dẫn>`.
5. **Đừng chạy `git clean -X` hay `git clean -x`.** 969 file này giờ thuộc diện bị bỏ qua, nên hai lệnh đó sẽ xóa chúng khỏi đĩa.
6. **`qa_report.md` của `ep01`–`ep04` mô tả bản dựng cũ.** Ví dụ `ep01` ghi 61,2 giây, còn `qa_metrics.json` đo 55,2 giây. Tôi không sửa nội dung cũ.

## Các bước đã chạy

1. Thêm vào `.gitignore`:

   ```gitignore
   # Video QA: khung hình trích từ video
   audit/video_qa/*/frames/
   audit/video_qa/*/safe_zone_overlay.png
   ```

2. Bỏ theo dõi, file vẫn nằm trên đĩa:

   ```bash
   git rm --cached -q --pathspec-from-file=audit/reports/video_qa_untrack_list.txt
   ```

3. Kiểm tra: lệnh dưới phải in ra 33.

   ```bash
   git ls-files audit/video_qa | wc -l
   ```

Hoàn tác trước khi commit: `git restore --staged audit/video_qa`.

Đã thử hai mẫu `.gitignore` bằng `git ls-files -ci` (chỉ đọc): khớp đúng 969 file, không khớp file nào ngoài `audit/video_qa/`.

## Chặn từ nguồn

Mã hiện tại ghi QA vào `projects/<kênh>/audit/video_qa/`, không còn ghi vào `audit/video_qa/`. Nếu chỉ chặn thư mục cũ thì khung hình của lần QA sau vẫn sẽ vào Git. Vì vậy `.gitignore` có thêm:

```gitignore
projects/*/audit/video_qa/*/frames/
projects/*/audit/video_qa/*/safe_zone_overlay.png
```

Trong working tree, hai mẫu này chạm tới 65 file đang được theo dõi của `hue-3d` ep01 (15,8 MB). Chúng vẫn được theo dõi; muốn bỏ thì cần duyệt riêng.
