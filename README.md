# Huế Của Tui (`huecuatui`) — Workspace Sản xuất Content Reup Huế

Cấu trúc dự án được thiết kế tương thích song song cho **Antigravity** (`.agents/`, `GEMINI.md`, `AGENTS.md`) và **Claude Code** (`.claude/`, `CLAUDE.md`), tích hợp bộ kỹ năng biên tập tiếng Việt tự nhiên từ [`longhang2004/vietnamese-humanizer`](https://github.com/longhang2004/vietnamese-humanizer).

## 1. Cấu trúc thư mục

```text
huecuatui/
├── AGENTS.md                         # Quy tắc chung cho mọi AI agent
├── GEMINI.md                         # Hướng dẫn riêng cho Antigravity
├── CLAUDE.md                         # Hướng dẫn riêng cho Claude Code (import @AGENTS.md)
├── skills-lock.json                  # Khóa phiên bản skills cài từ vietnamese-humanizer
├── .agents/
│   └── skills/                       # Skills cho Antigravity (34 skills)
├── .claude/
│   ├── rules/                        # Rules theo phạm vi thư mục cho Claude Code
│   └── skills/                       # Skills cho Claude Code (đồng bộ với .agents/skills)
├── content/
│   ├── 01_inbox/                     # Brief đầu vào, link/transcript video tham khảo
│   │   └── _template/                # Mẫu brief.md & source_transcript.md
│   ├── 02_research/                  # Bảng bóc tách hook, nhịp dựng, blueprint
│   ├── 03_scripts/                   # Kịch bản nháp & bản chuyển giọng Huế
│   └── 04_ready/                     # Kịch bản chốt, caption, checklist fact-check
├── references/
│   ├── channels/                     # Hồ sơ cấu trúc kênh tham khảo (@dao.quanh.da.nang, @hoangkubi1)
│   └── hue-places-glossary.md        # Từ điển địa danh, món ăn Huế viết đúng chuẩn
├── scripts/
│   ├── new_content.py                # Tạo nhanh thư mục dự án video mới theo ngày
│   └── validate_workspace.py         # Kiểm tra hợp lệ rules, skills và đồng bộ 2 agent
└── video/                            # (Tùy chọn) Thư mục code dựng video Remotion + Three.js
```

## 2. Bộ 34 Skills đang kích hoạt

### Bộ viết tiếng Việt tự nhiên (`vietnamese-humanizer` — 4 skills)
- `humanizer-vi`: Gọt văn sáo/máy móc, bảo toàn dữ kiện và giọng người nói.
- `style-guide-vi`: Chuẩn hóa viết hoa, số, giờ, đơn vị, xưng hô.
- `grammar-checker-vi`: Soát chính tả, dấu câu, khoảng trắng, lỗi kết hợp từ.
- `translationese-cleaner-vi`: Khử văn dịch Anh–Việt khi chuyển thể nguồn ngoại.

### Bộ sản xuất & bản địa hóa Huế (Custom — 3 skills)
- `tiktok-hook-deconstructor`: Bóc tách hook 0–3s, nhịp dựng và slot cấu trúc từ video mẫu.
- `hue-reup-adapter`: Chuyển thể blueprint thành kịch bản bối cảnh Huế, khóa chặt `[CẦN XÁC MINH]` cho dữ kiện thiếu.
- `hue-voice-localizer`: Chỉnh lời thoại (`[VO]`) và caption theo 3 cấp độ giọng Huế (`Level 1 / 2 / 3`).

### Bộ 3D Three.js (`CloudAI-X/threejs-skills` — 13 skills)
- `threejs-fundamentals`, `threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-animation`, `threejs-shaders`, `threejs-textures`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-postprocessing`, `threejs-interaction`, `threejs-performance`.

### Bộ dựng video Remotion (`remotion-dev/skills` — 14 skills)
- `remotion-best-practices` (router), `remotion-create`, `remotion-markup` (bao gồm `3d.md` tích hợp Three.js), `remotion-studio`, `remotion-render`, `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-interactivity`, `remotion-multimedia`, `remotion-docs`, `remotion-license`, `remotion-saas`, `remotion-upgrade`.

## 3. Quy trình bắt đầu nhanh

1. **Nạp mẫu tham khảo thật (khuyến nghị làm trước):** Dán 3–5 transcript/link video từ `@dao.quanh.da.nang` và `@hoangkubi1` vào các file trong `references/channels/` để agent trích xuất công thức hook sát thực tế.
2. **Tạo dự án video mới:**
   ```powershell
   python scripts/new_content.py --slug "bun-bo-hem-kim-long"
   ```
3. **Chạy pipeline với Antigravity hoặc Claude Code:**
   - Dán transcript/ý tưởng vào `content/01_inbox/YYYY-MM-DD_bun-bo-hem-kim-long/`.
   - Yêu cầu agent: *"Phân tích `source_transcript.md`, chuyển thể sang kịch bản Huế Level 2 và chạy qua humanizer-vi + grammar-checker-vi."*
4. **Kiểm tra cấu trúc & đồng bộ skills sau khi chỉnh sửa:**
   ```powershell
   python scripts/validate_workspace.py --sync
   ```
