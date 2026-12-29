# Antigravity Instructions — `huecuatui`

Áp dụng toàn bộ quy tắc trong [AGENTS.md](AGENTS.md).

## Riêng cho Antigravity

- Skill tự phát hiện từ `.agents/skills/`. Luôn chạy `load-context` (AGENTS.md, mục 0) trước và chỉ đọc `SKILL.md`, `references/` của skill có trong kết quả. Bảng "dùng khi" của từng skill: [docs/skills.md](docs/skills.md).
- Antigravity không tự nạp `.claude/rules/`: mở các file rule mà `load-context` liệt kê.
- Antigravity không có file ignore trong repo. Chặn secret bằng Settings > Permissions > File access rules > File reads > Deny, thêm đường dẫn tuyệt đối của `.env` và `config/llm_providers.local.json`.
- Máy chạy Windows (PowerShell 5.1); script hỗ trợ chạy bằng `python` hoặc `pnpm`.
- Khi xuất kịch bản, dùng bảng hoặc khối thời lượng rõ (`[00-03s]`, `[03-15s]`…), tách `[VISUAL]`, `[TEXT]`, `[VO]` để đội dựng đọc trực tiếp.
