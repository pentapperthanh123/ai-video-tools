# Báo cáo nâng cấp `huecuatui`: Blueprints + Knowledge + Channel Manifest + Path-Scoped Context

Ngày: 2026-12-22 · Kiểm toán đầu vào: [huecuatui_gap_audit.md](huecuatui_gap_audit.md)

## Kết quả kiểm chứng (Giai đoạn 5)

| Lệnh | Kết quả |
| :--- | :--- |
| `python scripts/channel_ctl.py clone --from hue-history --to _test_clone_dn --parts visualTheme:extend,categorySkills:extend,voice:fork --knowledge _template-domain` | OK |
| `python scripts/channel_ctl.py new --id _test_new_3d --blueprint 3d-showcase` | OK |
| `python scripts/channel_ctl.py doctor` (5 kênh) | **PASSED: 0 lỗi, 0 cảnh báo** |
| `python scripts/validate_workspace.py --sync` | OK (41 skill đồng bộ; core boundary, locks, channel doctor PASS) |
| `pnpm portal:build` | OK (built in 4.80s) |
| `pnpm typecheck` | OK (video + portal) |
| `pnpm check:all` | OK (boundaries, versions, schemas gồm cả manifest mới, fonts, typecheck, workspace). Chạy lại sau lần sửa cuối, vẫn OK |

### Mỗi kênh nạp đúng skill & kho riêng (`load-context`)

Số skill trả về theo kênh × tác vụ (trên tổng 40 skill đã cài):

| Kênh | research | script | visual | audio | qa | 3d | Skill domain Huế (mọi task) | Kho tri thức |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- | :--- |
| `hue-history` (lưu trữ) | 1 | 6 | 7 | 2 | 6 | 3 | genre-comic-hue, hue-reup-adapter, hue-voice-localizer | vn-hue-heritage, shared-production |
| `hue-3d` | 0 | 6 | 7 | 3 | 7 | 17 | genre-comic-hue, hue-reup-adapter, hue-voice-localizer | vn-hue-heritage, shared-production |
| `_smoke_test` (lưu trữ) | 0 | 4 | 5 | 1 | 5 | 3 | — | shared-production |
| `_test_clone_dn` | 1 | 4 | 6 | 1 | 5 | 3 | — | _template-domain |
| `_test_new_3d` | 0 | 4 | 6 | 2 | 6 | 17 | — | shared-production |

- Skill Huế chỉ xuất hiện ở hai kênh mount `vn-hue-heritage`.
- `_test_clone_dn` clone từ `hue-history` nhưng không nhận skill, rule (`hue-local-voice.md`, `channel-hue-history.md`) hay tài liệu giọng nào của Huế. Tài liệu giọng của nó là `knowledge/_template-domain/voice-notes.md`, framework voice là bản fork tại `projects/_test_clone_dn/channel/forks/voice/voice-localizer.framework.md`.
- Nhóm `threejs-*` cùng rule `threejs-only.md` chỉ được trả về cho task `3d` của hai kênh blueprint `3d-showcase`.

Trích `load-context --task script` cho `hue-3d` và `_test_clone_dn`:

```text
# load-context channel=hue-3d task=script blueprint=3d-showcase category=hue-cua-tui status=active
skills (6 cho task / 27 của kênh / 40 đã cài):
  - grammar-checker-vi, hue-reup-adapter, hue-voice-localizer, humanizer-vi, style-guide-vi, translationese-cleaner-vi
knowledge: knowledge/vn-hue-heritage/INDEX.md, knowledge/shared-production/INDEX.md
voice: .agents/skills/hue-voice-localizer/references/{voice-levels,hue-lexicon}.md, hue-reup-adapter/references/hue-context-guide.md
rules: reup-fact-safety.md, tiktok-script-format.md, hue-local-voice.md
data: projects/hue-3d/channel/resolved.json, projects/hue-3d/data/{facts_lock,entities}.json, content/hue-3d/03_scripts/

# load-context channel=_test_clone_dn task=script blueprint=heritage-reup category=history-heritage status=draft
skills (4 cho task / 12 của kênh / 40 đã cài):
  - grammar-checker-vi, humanizer-vi, style-guide-vi, translationese-cleaner-vi
knowledge: knowledge/_template-domain/INDEX.md
voice: knowledge/_template-domain/voice-notes.md, knowledge/_template-domain/content-pillars.md
frameworks: blueprints/heritage-reup/skills/reup-adapter.framework.md, projects/_test_clone_dn/channel/forks/voice/voice-localizer.framework.md
rules: reup-fact-safety.md, tiktok-script-format.md
```

### Negative test (đã chạy trên kênh test, sau đó khôi phục)

| # | Tình huống | Kết quả |
| :- | :--- | :--- |
| N1 | Sửa tay `knowledge/_template-domain/glossary.md` (kênh mount `ro`) | `diff` báo `ĐÃ SỬA (ro) … glossary.md`; `sync` **dừng**, liệt kê file và người có quyền ghi |
| N2 | Sửa tay `channel/resolved.json` | `sync` **dừng** ("đã bị sửa tay … dùng --force") |
| N3 | Mount `projects/hue-3d/knowledge/…` vào `_test_new_3d` | `doctor` ERROR "trỏ nhầm vào kho riêng của kênh khác" |
| N4 | `categorySkills` extend thêm `hue-reup-adapter` vào `_test_clone_dn` | `doctor` ERROR "TRỘN CHÉO: … không mount kho 'vn-hue-heritage'" |
| N5 | `new … --knowledge vn-hue-heritage:rw` khi không nằm trong `owners` | Bị từ chối, không để lại thư mục |
| — | File `core/` tạm import `projects` (Python) và `@packs` (TS) | `validate_workspace.py` báo cả hai `[core-boundary]` |

Sau khi khôi phục: `doctor` PASS, `diff` khớp lock toàn bộ.

## Điểm lệch so với brief (đã chốt với người dùng)

1. **`hue-history` và `_smoke_test` không còn trong working tree.** Hai thư mục này đã bị xóa trước phiên làm việc (chưa commit), còn `default_project` đã đổi sang `hue-3d`.
   - Theo lựa chọn của bạn, tôi **không khôi phục**. Manifest lưu trữ đặt ở `channels/_archived/{hue-history,_smoke_test}/` (`status: archived`, `archivedFrom: git:79ef9ba:…`).
   - Lệnh clone từ `hue-history` vẫn chạy được, vì mọi part (theme, skill, voice, knowledge) nằm ngoài `projects/`.
2. **`video-core-qa` và `video-audio-5layer` đã có sẵn**, nên tôi bổ sung thay vì tạo mới:
   - `video-core-qa`: thêm `references/spatial-physics-qa.md` (mã lỗi QA không gian/vật lý, mặt nước, safe zone, `ffprobe`/FFmpeg detector). Mục "Thêm kênh mới" chuyển sang dùng `channel_ctl.py`, vì `_smoke_test` không còn.
   - Engine DOM thật dùng Chromium qua `openBrowser` của Remotion cùng Shapely, **không phải Playwright**. Tài liệu ghi đúng như vậy. Phản chiếu nước **chưa** được engine tự động kiểm, nên ghi thành checklist kiểm tay.
   - `video-audio-5layer`: đã đủ `aformat` → `asplit=2[sc][vox]` → `sidechaincompress` → loudnorm 2-pass theo `qa_profiles.json`. Chỉ thêm ánh xạ tên bus `VO/Hero SFX/UI Foley/Ambience/BGM` với part `audioPalette`.
3. **Vị trí schema:** để theo quy ước sẵn có của repo, schema nằm ở `core/contracts/schema/channel_manifest.schema.json` (cùng `origin_lock.schema.json`), không ở `core/contracts/`. Bản Zod nằm ở `core/contracts/channel.ts`.

## Đã làm theo giai đoạn

### Giai đoạn 1: `knowledge/`, `blueprints/`, `categories.json`

- **`knowledge/shared-production/`:** `INDEX.md`, chỉ mục kênh tham khảo (trỏ về `references/channels/`, không chép), quy ước hook, quy ước giấy phép ảnh/âm thanh.
- **`knowledge/vn-hue-heritage/`:**
  - `places-glossary.md` là **bản chép nguyên văn**, SHA-256 `79fe4d9a…` khớp bản gốc.
  - `entities.json` gồm 35 thực thể (17 địa danh, 16 món, 2 thuật ngữ), chỉ lấy từ glossary.
  - `facts/` trống, chờ nguồn.
  - `knowledge.json` có `owners: ["hue-3d"]`, cung cấp skill domain, và đánh dấu `references/hue-places-glossary.md` là `deprecated_alias`. Bản gốc không bị sửa.
- **`knowledge/_template-domain/`:** khung sạch gồm glossary, content-pillars, voice-notes, entities, facts.
- **`blueprints/{heritage-reup,3d-showcase,generic-explainer}/`:** mỗi blueprint có `blueprint.json` (7 part mặc định), `content-templates/` và `skills/*.framework.md`. Framework tổng quát hóa từ `hue-reup-adapter`/`hue-voice-localizer` không có từ khóa Huế: mọi thứ địa phương đi qua placeholder và kho domain.
- **`blueprints/_shared/context-registry.json`:** gắn 40 skill và 7 rule với 6 tác vụ.
- **`config/categories.json`:** thêm `blueprintPath` cho cả 7 category, giữ nguyên mọi field cũ. Model Pydantic có field tùy chọn tương ứng.

### Giai đoạn 2: schema & `scripts/channel_ctl.py`

- **Model:** `ChannelManifest`, `OriginLock` (Pydantic, `extra="forbid"`) trong `core/contracts/models.py`, kèm schema export và bản Zod. `export_schemas --check` giờ validate cả manifest và lock.
- **Lệnh:** `new`, `clone`, `adopt` (gắn manifest cho kênh có sẵn hoặc lưu trữ), `sync`, `diff`, `load-context`, `doctor`, `list`, `remove` (chỉ kênh `draft`).
- **Chế độ part:**
  - `link`: không tạo file;
  - `extend`: tạo `channel/overrides/<part>.json` (deep-merge, list hỗ trợ `$append`/`$remove`/`$replace`);
  - `fork`: tạo `channel/forks/<part>.json` và chép file framework được tham chiếu.
  - Không bao giờ chép thư mục skill, nên `skills-lock.json` không bị ảnh hưởng.
- **Skill domain đến từ kho tri thức, không từ blueprint.** Kênh không mount `vn-hue-heritage` thì không thể nhận skill Huế. `doctor` báo lỗi nếu ai cố thêm tay.
- **Manifest đã gắn:**
  - `hue-3d`: blueprint `3d-showcase`, `packs:extend` với override `{"packs": []}` cho khớp `project.config.json`; knowledge `vn-hue-heritage` (rw) + `shared-production` (ro).
  - `hue-history`, `_smoke_test`: manifest lưu trữ.

### Giai đoạn 3: rules & skills

- **Rule mới có `paths:`:** `core-boundaries.md`, `channel-hue-history.md`, `threejs-only.md`.
- **Thu hẹp `hue-local-voice.md`** từ `content/**` xuống còn content/project Huế (`content/0*/**`, `content/hue-*/**`, `references/**`, `knowledge/vn-hue-heritage/**`, `projects/hue-*/**`). `tiktok-script-format.md` thêm `content/*/03_scripts|04_ready/**`.
- **`AGENTS.md` (mục 0) và `GEMINI.md`** có bước bắt buộc chạy `channel_ctl.py load-context`.
- **Negative trigger** cho `tiktok-hook-deconstructor`, `hue-reup-adapter`, `hue-voice-localizer`. Description dài 526–560 ký tự, nội dung nghiệp vụ giữ nguyên. Đã `--sync` sang `.claude/skills/`.

### Giai đoạn 4: kết nối

- **`scripts/new_content.py`:**
  - thêm `--channel` (mặc định `default_project` = `hue-3d`), template lấy từ blueprint, tạo `content/<channel>/01_inbox/<date>_<slug>/` kèm `item.json` (`targetProject`, `targetEpisodesDir`);
  - từ chối kênh lưu trữ;
  - `--legacy-flat` giữ đúng hành vi cũ.
- **`scripts/validate_workspace.py`:** `--sync` như cũ. Thêm import boundary của `core/` (TS **và Python**, vốn trước đây chưa được kiểm), toàn vẹn `skills-lock.json` ↔ `origin.lock.json`, `channel_ctl doctor`, và 3 rule mới vào danh sách bắt buộc. Có `--skip-channels` khi cần.
- **Portal:**
  - `GET /api/channels`;
  - project summary có `channel` (blueprint, knowledge + access, mode từng part);
  - badge trên trang Projects và ProjectDetail, nút "Sync kênh" / "Diff lock", nút `channels` (doctor) trên Dashboard;
  - Content pipeline quét thêm `content/<channel>/<stage>/` và hiện kênh + `targetProject`;
  - category POST/PUT nhận `blueprintPath`;
  - job `channel-new`/`channel-clone` chạy được qua API (`POST /api/jobs` + `channelArgs`, kiểm bằng regex, truyền dạng argv, không qua shell).
  - **TODO:** form UI cho new/clone.
- **`README.md`:** sửa lỗi đánh số trùng `## 2.`, thêm sơ đồ blueprints/knowledge/manifest, và đường nối `04_ready` → `projects/<channel>/episodes/`.

### Sửa ngoài kế hoạch (cần thiết)

- **`scripts/studio.py build-pack-list`** trước đây import **mọi** project có `project.config.json`, kể cả kênh draft chưa có `src/`. Nếu chạy lệnh này (ví dụ bấm "Cập nhật registry" trên Portal) khi đang có kênh do `channel_ctl new` tạo ra, `video/src/projects.generated.ts` sẽ import module không tồn tại. Giờ lệnh chỉ lấy project có `src/index.ts(x)`, đúng như comment trong file vốn mô tả. Output sinh lại giống hệt từng byte so với trước.

## Còn tồn tại / chưa làm

- **Shim gãy:** `scripts/{synth_ui_sfx,package_dist_final,generate_voiceover,aggregate_micro_audit}.py` trỏ vào `projects/hue-history/scripts/` đã bị xóa. Chưa sửa vì ngoài phạm vi.
- **Kênh `hue-3d`, task `research` trả về 0 skill**, vì `3d-showcase` không có `tiktok-hook-deconstructor`. Nếu cần, chạy `channel_ctl.py` cho `hue-3d` với `categorySkills:extend` + `{"skills":{"$append":["tiktok-hook-deconstructor"]}}`.
- **Content cũ chưa di trú:** item phẳng cũ (`content/04_ready/2026-12-17_tap-1-cau-truong-tien`) giữ nguyên chỗ cũ, hiện trên Portal với nhãn `legacy`. Chưa chuyển sang `content/<channel>/`.
- **Phản chiếu nước** mới là checklist kiểm tay, chưa có check tự động.
- **File không do tôi tạo:** `projects/hue-3d/assets/audio/cc0_manifest.json` xuất hiện untracked trong phiên (ghi lúc 13:56, trước mọi lệnh `channel_ctl`). Tôi để nguyên.

## Kênh test

Hai kênh thử `_test_clone_dn` và `_test_new_3d` (trong `projects/` và `content/`) đã xóa ngày 2026-12-22 sau khi được duyệt. Các kết quả nhắc tới chúng ở trên là của lần chạy trước khi xóa.

## 3 lệnh CLI mẫu để tạo kênh mới

```powershell
# 1) Kênh explainer mới từ blueprint (kho dùng chung, Level 1)
python scripts/channel_ctl.py new --id kien-thuc-nhanh --blueprint generic-explainer --knowledge shared-production

# 2) Kênh reup tỉnh mới: tạo kho domain từ mẫu, rồi clone chọn lọc từ hue-history
#    (chép knowledge/_template-domain/ → knowledge/vn-da-nang/, sửa knowledge.json: id, owners=["da-nang-reup"])
python scripts/channel_ctl.py clone --from hue-history --to da-nang-reup --category map-travel --parts visualTheme:extend,categorySkills:extend,voice:fork --knowledge vn-da-nang:rw,shared-production

# 3) Kênh 3D mới cho Huế (mount kho Huế ở chế độ chỉ đọc; packs ở chế độ extend để override sau)
python scripts/channel_ctl.py new --id hue-3d-shorts --blueprint 3d-showcase --category hue-cua-tui --knowledge vn-hue-heritage:ro,shared-production --parts packs:extend
#    rồi sửa projects/hue-3d-shorts/channel/overrides/packs.json, chạy: python scripts/channel_ctl.py sync --channel hue-3d-shorts
```

Mẫu 1 và 3 đã chạy thử, doctor PASS, rồi được xóa. Mẫu 2 cần tạo kho `knowledge/vn-da-nang/` trước.

Sau mỗi lệnh, chạy `python scripts/channel_ctl.py doctor`, rồi `python scripts/new_content.py --channel <id> --slug <slug>` để bắt đầu nội dung.
