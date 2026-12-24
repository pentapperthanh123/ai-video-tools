# Huế Của Tui (`huecuatui`) — Workspace Sản xuất Content Reup Huế

Cấu trúc dự án được thiết kế tương thích song song cho **Antigravity** (`.agents/`, `GEMINI.md`, `AGENTS.md`) và **Claude Code** (`.claude/`, `CLAUDE.md`), tích hợp bộ kỹ năng biên tập tiếng Việt tự nhiên từ [`longhang2004/vietnamese-humanizer`](https://github.com/longhang2004/vietnamese-humanizer).

## 1. Cấu trúc thư mục

```text
huecuatui/
├── AGENTS.md                         # Quy tắc chung cho mọi AI agent
├── GEMINI.md                         # Hướng dẫn riêng cho Antigravity
├── CLAUDE.md                         # Hướng dẫn riêng cho Claude Code (import @AGENTS.md)
├── skills-lock.json                  # Khóa phiên bản skills cài từ nguồn ngoài (npx skills)
├── .agents/
│   └── skills/                       # Skills cho Antigravity (42 skills + _legacy_redirects)
├── .claude/
│   ├── rules/                        # Rules theo phạm vi thư mục (frontmatter paths:)
│   └── skills/                       # Skills cho Claude Code (đồng bộ với .agents/skills)
├── blueprints/                       # Preset theo danh mục (heritage-reup, 3d-showcase, generic-explainer)
│   └── _shared/context-registry.json #   skill/rule ↔ tác vụ, dùng bởi channel_ctl load-context
├── knowledge/                        # Kho tri thức có manifest (shared-production, vn-hue-heritage, _template-domain)
├── channels/_archived/               # Manifest của kênh đã gỡ khỏi projects/ (hue-history, _smoke_test)
├── content/
│   ├── <channel>/0{1..4}_*/          # Pipeline nội dung theo kênh (new_content.py --channel)
│   ├── 01_inbox/_template/           # Mẫu cũ (new_content.py --legacy-flat)
│   └── 04_ready/                     # Item phẳng cũ (giữ nguyên)
├── references/                       # Bản gốc (tương thích ngược); glossary đã có bản canonical trong knowledge/
├── scripts/
│   ├── channel_ctl.py                # new / clone / adopt / sync / diff / load-context / doctor / list / remove
│   ├── new_content.py                # Tạo item content/<channel>/01_inbox/YYYY-MM-DD_<slug>/ (+ item.json)
│   └── validate_workspace.py         # Skills parity + core boundary + locks + channel doctor
├── config/
│   ├── studio.config.json            # Cấu hình studio chung (default_project, concurrency)
│   ├── qa_profiles.json              # Profile đa nền tảng (9:16, 16:9, 1:1, LUFS, safe zone)
│   └── categories.json               # Danh mục video (+ blueprintPath) cho Portal
├── apps/
│   ├── portal/                       # Studio Management Portal (React + Vite + API + Render Queue)
│   └── voice/                        # Máy chủ giọng đọc VieNeu-TTS: nghe thử, clone giọng (Python riêng, xem README trong đó)
├── core/                             # Lõi dùng chung (contracts, engine, layout, fonts, captions, audio, qa)
├── themes/                           # Token giao diện (màu, font, bo góc)
├── packs/                            # Archetype / loại template video (comic-explainer, map-story, data-charts...)
├── projects/                         # Dữ liệu & scene từng kênh (hiện có: hue-3d) + channel.manifest.json
└── video/                            # Engine host Remotion (composition entry, render scripts, Remotion Studio)
```

## 2. Khởi chạy nhanh với `pnpm` workspace

Toàn bộ workspace dùng **pnpm** (khai báo trong `pnpm-workspace.yaml` gồm `video` và `apps/*`):

```powershell
# Cài đặt toàn bộ dependencies tại workspace root
pnpm install

# Chạy toàn bộ (Portal quản lý + Remotion Studio) bằng 1 lệnh
pnpm start                  # mặc định project trong config/studio.config.json
pnpm start -- hue-3d        # hoặc chỉ định project khác

# Hoặc chạy riêng Portal / Remotion Studio
pnpm portal                 # chỉ mở Portal (http://127.0.0.1:4173)
pnpm studio -- hue-3d       # chỉ mở Remotion Studio cho hue-3d
pnpm voice                  # chỉ mở máy chủ giọng đọc (hoặc bật ở trang Giọng đọc trong Portal)

# Build & kiểm tra
pnpm portal:build
pnpm typecheck
pnpm check:all
```

## 3. Kênh, Blueprint & Kho tri thức

```text
config/categories.json ──blueprintPath──▶ blueprints/<bp>/blueprint.json
                                              │ parts mặc định (7 part) + content-templates/ + skills/*.framework.md
                                              ▼
knowledge/<kb>/knowledge.json ──mount ro|rw──▶ projects/<channel>/channel.manifest.json
   (INDEX.md, glossary, entities,                │ mỗi part: link | extend | fork
    facts/, skill domain cung cấp)               ├── channel/overrides/<part>.json   (extend)
                                                 ├── channel/forks/<part>.json       (fork)
                                                 ├── channel/resolved.json           (sinh bởi sync)
                                                 └── origin.lock.json                (sha256 nguồn; tách khỏi skills-lock.json)

content/<channel>/01_inbox → 02_research → 03_scripts → 04_ready/<item>/item.json
                                                              │ targetProject / targetEpisodesDir
                                                              ▼
                                                 projects/<channel>/episodes/<ep>/
```

| Kênh | Trạng thái | Blueprint | Kho tri thức |
| :--- | :--- | :--- | :--- |
| `hue-3d` | active (`projects/hue-3d/`) | `3d-showcase` (packs: extend) | `vn-hue-heritage` (rw), `shared-production` (ro) |
| `hue-history` | lưu trữ (`channels/_archived/`) | `heritage-reup` | `vn-hue-heritage` (ro), `shared-production` (ro) |
| `_smoke_test` | lưu trữ (`channels/_archived/`) | `generic-explainer` | `shared-production` (ro) |

```powershell
# Nạp đúng ngữ cảnh trước khi làm một tác vụ kênh
python scripts/channel_ctl.py load-context --channel hue-3d --task script

# Tạo kênh mới / custom clone / kiểm tra
python scripts/channel_ctl.py new   --id <slug> --blueprint generic-explainer --knowledge shared-production
python scripts/channel_ctl.py clone --from hue-history --to <slug> --parts visualTheme:extend,voice:fork --knowledge <kb>
python scripts/channel_ctl.py doctor
```

Chi tiết: [blueprints/README.md](blueprints/README.md), [knowledge/README.md](knowledge/README.md).

### Dựng video theo job

Một video là một file `projects/<kênh>/jobs/<job>.json`; không cần viết composition riêng. Mẫu chạy được: `projects/_core_sandbox/jobs/`.

```powershell
python scripts/studio.py list
python scripts/studio.py pipeline --project _core_sandbox --job projects/_core_sandbox/jobs/test_a_tiktok.json --mock-tts --dry-run
python scripts/studio.py pipeline --project _core_sandbox --job projects/_core_sandbox/jobs/test_a_tiktok.json --mock-tts --stems
```

Kết quả nằm ở `projects/<kênh>/out/<job>/`. Bỏ `--mock-tts` để dùng giọng khai báo trong job. Thêm loại hình, giọng đọc hoặc dạng kịch bản mới: [core/EXTENDING.md](core/EXTENDING.md).

## 4. Bộ 42 Skills đang kích hoạt

`python scripts/channel_ctl.py load-context` chỉ trả về tập con của kênh × tác vụ; không nạp cả bộ cùng lúc.

### Bộ viết tiếng Việt tự nhiên (`vietnamese-humanizer` — 4 skills)
- `humanizer-vi`: Gọt văn sáo/máy móc, bảo toàn dữ kiện và giọng người nói.
- `style-guide-vi`: Chuẩn hóa viết hoa, số, giờ, đơn vị, xưng hô.
- `grammar-checker-vi`: Soát chính tả, dấu câu, khoảng trắng, lỗi kết hợp từ.
- `translationese-cleaner-vi`: Khử văn dịch Anh–Việt khi chuyển thể nguồn ngoại.

### Bộ sản xuất & bản địa hóa Huế (Custom)
- `tiktok-hook-deconstructor`: Bóc tách hook 0–3s, nhịp dựng và slot cấu trúc từ video mẫu (research, blueprint `heritage-reup`).
- `hue-reup-adapter`, `hue-voice-localizer`, `genre-comic-hue`: skill domain, chỉ hợp lệ khi kênh mount `vn-hue-heritage`.
- `hue-story-illustrator`, `hue-story-audio-designer`: stub chuyển hướng (xem `.agents/skills/_legacy_redirects/`).

### Lõi studio (Custom)
- `video-core-qa`: CLI, gate, QA không gian/vật lý/safe zone (`references/spatial-physics-qa.md`), quy trình thêm kênh bằng `channel_ctl.py`.
- `video-audio-5layer`: 5 bus `VO` / `Hero SFX` / `UI Foley` / `Ambience` / `BGM`, sidechain ducking và loudnorm 2-pass theo `config/qa_profiles.json`.
- `video-reference-deconstructor`: mổ xẻ video tham chiếu (mọi kênh) và nhân bản thành Skill/Blueprint/Episode. Xem mục *Reference Lab*.
- `repo-hygiene`: dọn artifact theo `config/hygiene_rules.json` (`pnpm clean:scan` → `pnpm clean:quarantine` → `pnpm clean:check`; thu hẹp bằng `--scope`, `--channel`), khôi phục được theo manifest; quy định nơi đặt output của mọi agent.

### Bộ 3D Three.js (`CloudAI-X/threejs-skills` — 13 skills) + `cartoon-3d-short`
- `threejs-fundamentals`, `threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-animation`, `threejs-shaders`, `threejs-textures`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-postprocessing`, `threejs-interaction`, `threejs-performance`.

### Bộ dựng video Remotion (`remotion-dev/skills` — 14 skills)
- `remotion-best-practices` (router), `remotion-create`, `remotion-markup` (bao gồm `3d.md` tích hợp Three.js), `remotion-studio`, `remotion-render`, `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-interactivity`, `remotion-multimedia`, `remotion-docs`, `remotion-license`, `remotion-saas`, `remotion-upgrade`.

## Reference Lab: mổ xẻ video tham chiếu, nhân bản cấu trúc

Học **nhịp** của một video mẫu (cắt cảnh, hook, beat, bố cục chữ, loudness, khoảng lặng) mà không mang theo lời, tên riêng hay hình của nguồn. Skill: `video-reference-deconstructor`. Mã: `core/analyzer/`.

```powershell
# 1. Đo (CPU). Thiếu PySceneDetect/OpenCV/librosa/faster-whisper thì tự fallback sang FFmpeg scdet / numpy, ghi rõ trong ref_metrics.json
python -m core.analyzer.deconstruct_ref --input <video.mp4> --channel <id> --ref-id <slug> [--subs <file.srt>]
#    -> content/<id>/02_research/<slug>/ : ref_metrics.json, contact_sheet_ref.png, transcript_timed.json, ref_blueprint.template.json, raw/
# 2. Agent soi contact sheet, điền ref_blueprint.json (status=complete, cleanRoom.*=true)
# 3. Nhân bản (gate clean-room tự chặn forbiddenTerms, trùng >= 5 từ với transcript, đường dẫn media/URL)
python -m core.analyzer.promote_ref --ref content/<id>/02_research/<slug> to-skill --name <kebab-name> --scope shared
python -m core.analyzer.promote_ref --ref content/<id>/02_research/<slug> to-blueprint --id <category-slug>
python -m core.analyzer.promote_ref --ref content/<id>/02_research/<slug> to-project --mode new-episode --target-channel <id>
python scripts/validate_workspace.py --sync
```

- `raw/`, `frames/`, `contact_sheet_ref.png` và `transcript_timed.json` trong `02_research` đã có trong `.gitignore`.
- Nguồn gốc ghi bằng `origin.lock.json` (mã băm), tách khỏi `skills-lock.json`.
- Portal: trang **Content pipeline → Reference Lab** liệt kê ref (contact sheet, cut/phút, thời lượng, LUFS), có nút → Skill / → Episode (job `ref-to-skill`, `ref-to-project`).
- Schema: `core/analyzer/schemas/ref_blueprint.schema.json` (`python -m core.analyzer.ref_models --export | --check`).

## 5. Quy trình bắt đầu nhanh

1. **Nạp mẫu tham khảo thật (khuyến nghị làm trước):** Dán 3–5 transcript/link video từ `@dao.quanh.da.nang` và `@hoangkubi1` vào các file trong `references/channels/` để agent trích xuất công thức hook sát thực tế.
2. **Tạo item nội dung mới cho kênh:**
   ```powershell
   python scripts/new_content.py --channel hue-3d --slug "bun-bo-hem-kim-long"
   # bỏ --channel = default_project; --legacy-flat = ghi vào content/01_inbox/ như cũ
   ```
3. **Chạy pipeline với Antigravity hoặc Claude Code:**
   - Chạy `python scripts/channel_ctl.py load-context --channel hue-3d --task research` để biết skill/rule cần dùng.
   - Dán transcript/ý tưởng vào `content/hue-3d/01_inbox/YYYY-MM-DD_bun-bo-hem-kim-long/`.
   - Khi item tới `04_ready/`, dựng tập trong `targetEpisodesDir` ghi ở `item.json` (`projects/hue-3d/episodes/`).
4. **Kiểm tra cấu trúc & đồng bộ skills sau khi chỉnh sửa:**
   ```powershell
   python scripts/validate_workspace.py --sync
   ```
