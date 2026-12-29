# Kiến trúc workspace

## Các lớp

```text
projects/<kênh>/  ──dùng──▶  packs/  themes/  ──dùng──▶  core/
       │                                                  ▲
       └──────────── đăng ký vào ──▶  video/  ────────────┘
```

- `core/` không import ngược `themes/`, `packs/`, `projects/`, và không chứa địa danh hay dữ kiện của kênh nào. Kiểm bằng `pnpm check:boundaries`.
- `video/` là nơi duy nhất cài và ghim phiên bản Remotion. Kênh được đăng ký qua file sinh tự động `video/src/projects.generated.ts` (`python scripts/studio.py build-pack-list`).

## Cây thư mục

```text
├── AGENTS.md, CLAUDE.md, GEMINI.md   Quy tắc cho AI agent (AGENTS.md là bản gốc)
├── .agents/skills/, .claude/skills/  Skill, hai bản giống hệt nhau
├── .claude/rules/                    Rule theo phạm vi thư mục
├── apps/
│   ├── portal/                       Portal quản lý (React + Vite + API + hàng đợi render)
│   └── voice/                        Máy chủ giọng đọc VieNeu-TTS (môi trường Python riêng)
├── blueprints/<id>/                  Preset theo loại kênh; _shared/ chứa registry skill
├── knowledge/<kho>/                  Kho tri thức: glossary, thực thể, dữ kiện
├── channels/_archived/               Manifest của kênh đã gỡ khỏi projects/
├── config/                           Cấu hình studio, profile QA, danh mục video, luật vệ sinh
├── content/<kênh>/01_…04_            Item nội dung trước khi dựng
├── core/                             Contracts, engine, layout, caption, audio, QA, watermark
├── packs/<id>/                       Loại hình video (comic, bản đồ, biểu đồ, 3D…)
├── themes/                           Token màu, font, bo góc
├── projects/<kênh>/                  Mã, dữ liệu, tài sản, tập của kênh
├── references/                       Hồ sơ kênh tham khảo
├── scripts/                          Lệnh cấp workspace
├── video/                            Engine host Remotion
└── audit/                            Báo cáo và kết quả chạy
```

## Đặt file ở đâu

| Loại file | Chỗ đặt |
| :--- | :--- |
| Ý tưởng, transcript, kịch bản | `content/<kênh>/<stage>/<YYYY-MM-DD>_<slug>/` |
| Mã hình của một tập | `projects/<kênh>/src/episodes/<ep>/` |
| Lời đọc, mốc, cue âm thanh, bản render của tập | `projects/<kênh>/episodes/<ep>/` |
| Ảnh, âm thanh, model nạp lúc render | `projects/<kênh>/assets/public/` (nạp bằng `staticFile()`) |
| File nguồn của tài sản, script Blender | `projects/<kênh>/assets/src/` |
| Dữ kiện khóa, thực thể, luật QA của kênh | `projects/<kênh>/data/` |
| Script chỉ một kênh dùng | `projects/<kênh>/scripts/` |
| Tài liệu của một kênh | `projects/<kênh>/docs/` |
| QA, ảnh xem trước của một kênh | `projects/<kênh>/audit/` |
| Kết quả một lượt chạy cấp workspace, thử nghiệm | `audit/runs/<YYYY-MM-DD>_<kênh\|global>_<việc>/` (không commit) |
| Báo cáo cho người đọc | `audit/reports/` |
| File tạm | thư mục tạm của hệ thống, không đặt trong repo |

Không tạo thư mục mới ở root. `validate_workspace.py` cảnh báo khi có mục lạ.

## Kênh, blueprint, kho tri thức

```text
config/categories.json ──blueprintPath──▶ blueprints/<bp>/blueprint.json
                                              │ 7 part mặc định + content-templates/ + skills/*.framework.md
                                              ▼
knowledge/<kho>/knowledge.json ─mount ro|rw─▶ projects/<kênh>/channel.manifest.json
                                                 │ mỗi part: link | extend | fork
                                                 ├── channel/overrides/<part>.json   (extend)
                                                 ├── channel/forks/<part>.json       (fork)
                                                 ├── channel/resolved.json           (sinh bởi sync)
                                                 └── origin.lock.json                (SHA-256 của nguồn)
```

| Kênh | Trạng thái | Blueprint | Kho tri thức |
| :--- | :--- | :--- | :--- |
| `hue-3d` | active | `3d-showcase` | `vn-hue-heritage` (rw), `shared-production` (ro) |
| `_core_sandbox` | thử lõi, job mẫu | `generic-explainer` | `shared-production` (ro) |
| `hue-history` | lưu trữ | `heritage-reup` | `vn-hue-heritage` (ro), `shared-production` (ro) |
| `_smoke_test` | lưu trữ | `generic-explainer` | `shared-production` (ro) |

Kênh lưu trữ chỉ còn manifest ở `channels/_archived/`, dùng làm nguồn `clone`.

```powershell
python scripts/channel_ctl.py list
python scripts/channel_ctl.py load-context --channel hue-3d --task script
python scripts/channel_ctl.py new   --id <slug> --blueprint generic-explainer --knowledge shared-production
python scripts/channel_ctl.py clone --from hue-history --to <slug> --parts visualTheme:extend,voice:fork --knowledge <kho>
python scripts/channel_ctl.py doctor
```

Chế độ của part và gói skill: [blueprints/README.md](../blueprints/README.md).

## Hai cách dựng video

**Theo tập** (`hue-3d`): mỗi tập có mã riêng ở `src/episodes/<ep>/`, chạy bằng `studio.py … --ep <ep>`.

**Theo job:** một video là một file `projects/<kênh>/jobs/<job>.json`, không cần viết composition. Mẫu ở `projects/_core_sandbox/jobs/`.

```powershell
python scripts/studio.py list
python scripts/studio.py pipeline --project _core_sandbox --job projects/_core_sandbox/jobs/test_a_tiktok.json --mock-tts --dry-run
```

Kết quả ở `projects/<kênh>/out/<job>/`. Bỏ `--mock-tts` để dùng giọng khai báo trong job. Thêm loại hình hoặc giọng mới: [core/EXTENDING.md](../core/EXTENDING.md).
