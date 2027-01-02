# Antigravity Instructions — `huecuatui`

Áp dụng toàn bộ quy tắc trong [AGENTS.md](AGENTS.md).

## Riêng cho Antigravity

- Skill tự phát hiện từ `.agents/skills/`. Luôn chạy `load-context` (AGENTS.md, mục 0) trước và chỉ đọc `SKILL.md`, `references/` của skill có trong kết quả. Bảng "dùng khi" của từng skill: [docs/skills.md](docs/skills.md).
- Antigravity không tự nạp `.claude/rules/`: mở các file rule mà `load-context` liệt kê.
- Antigravity không có file ignore trong repo. Chặn secret bằng Settings > Permissions > File access rules > File reads > Deny, thêm đường dẫn tuyệt đối của `.env` và `config/llm_providers.local.json`.
- Máy chạy Windows (PowerShell 5.1); script hỗ trợ chạy bằng `python` hoặc `pnpm`.
- Khi xuất kịch bản, dùng bảng hoặc khối thời lượng rõ (`[00-03s]`, `[03-15s]`…), tách `[VISUAL]`, `[TEXT]`, `[VO]` để đội dựng đọc trực tiếp.

## Làm một tập `hue-3d`

Đọc `.agents/skills/hue-3d-short/SKILL.md` trước khi sửa file nào của tập, kể cả khi người dùng không gọi tên skill. `K` = `python projects/hue-3d/scripts/kiem_tap.py <ep>`, chạy từ gốc repo.

1. **Lời đọc:** đối chiếu nguồn, `tools/build_vo.py --check`. **Dừng ở điểm duyệt A**, gửi lời đọc và nguồn. Chưa được duyệt thì không thu giọng.
2. **Dựng:** lập `phan_canh.json`, `phan_canh.py <ep> --check` đạt, **vẽ vật chính bằng Blender theo ảnh thật** (`references/ve-blender.md`, soi bằng `scripts/soi_mo_hinh.py`), rồi mới viết cảnh. Đọc `references/loi-thuong-gap.md` trước khi dựng.
3. **Soi:** `K`, rồi `K --soi`. Mở xem từng ảnh `out/soi/to_*.jpg`, gom lỗi sửa một lượt. Chỉ `--dat` cảnh đã xem ảnh, ghi đúng điều nhìn thấy.
4. **Dừng ở điểm duyệt B**, gửi link video xem thử `out/<ep>_preview.mp4` (`K --soi` tự tạo, có tiếng; không đặt tên khác) rồi tới ảnh nháp. Lỗi nhìn thấy được thì sửa trước khi gửi. Chưa được duyệt thì không chạy `K --ra`.
5. **Ra bản cuối:** chỉ dùng `K --ra`. Không gọi thẳng `studio.py render` hay `package_episode.py` để vượt phép kiểm đang báo lỗi.

- **Dừng nghĩa là kết thúc lượt và chờ người dùng nhắn lại.** Kế hoạch hay artifact được tự động chấp nhận không tính là đã duyệt A hoặc B.
- Sửa tập đã giao thì theo ngoại lệ ở mục 0 của skill.
- Claude Code cũng sửa repo này. Trước khi sửa một tập, chạy `git status`; thấy file của tập đang đổi mà không phải do mình thì hỏi người dùng. Không ghi đè, không hoàn tác thay đổi đó.
- Sửa skill thì sửa ở `.agents/skills/`, rồi chạy `python scripts/validate_workspace.py --sync`.
