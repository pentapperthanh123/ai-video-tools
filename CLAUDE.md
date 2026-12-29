# Claude Code Instructions — `huecuatui`

@AGENTS.md

## Riêng cho Claude Code

- Rule trong `.claude/rules/` tự nạp theo `paths:` khi chạm tới file khớp. `load-context` cũng liệt kê rule cần cho tác vụ.
- Skill đọc từ `.claude/skills/`, là bản chép của `.agents/skills/`. Luôn sửa ở `.agents/skills/` rồi chạy `python scripts/validate_workspace.py --sync`.
