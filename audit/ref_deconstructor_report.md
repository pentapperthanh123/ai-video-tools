# Reference Video Deconstructor — báo cáo triển khai

Ngày: 2026-12-22. Phạm vi: module mổ xẻ video tham chiếu + đóng gói kép (Skill/Blueprint ↔ Project/Episode), clean-room, chạy CPU trên Windows.

## 1. File đã thêm / sửa

| Loại | File |
|---|---|
| Mới | `core/analyzer/deconstruct_ref.py`: probe, cắt cảnh, nhịp, motion/palette từng shot, contact sheet, ebur128, silencedetect, onset/beat, transcript |
| Mới | `core/analyzer/promote_ref.py`: `to-skill`, `to-blueprint`, `to-project` + gate clean-room + `--dry-run` |
| Mới | `core/analyzer/ref_models.py`, `core/analyzer/schemas/ref_blueprint.schema.json`: hợp đồng `RefBlueprint` (template → complete) |
| Mới | `.agents/skills/video-reference-deconstructor/` (`SKILL.md` + `references/analysis_rubric.md`), đồng bộ sang `.claude/skills/` |
| Mới | `apps/portal/src/components/ReferenceLabPanel.tsx` |
| Sửa | `apps/portal/server/{workspace,api-router,job-runner}.mjs`: `GET /api/refs`, `GET /api/refs/:ch/:ref/contact-sheet`, job `ref-to-skill` / `ref-to-project` (argv đã kiểm, không qua shell) |
| Sửa | `apps/portal/src/{types/studio.ts, api/client.ts, constants/api.ts, App.tsx, pages/ContentPipelinePage.tsx}` |
| Sửa | `scripts/validate_workspace.py`: `--sync` đồng bộ **mọi** skill không nằm trong `skills-lock.json` (trước đây là danh sách cứng); thêm `video-reference-deconstructor` vào danh sách bắt buộc |
| Sửa | `core/contracts/export_schemas.py`: `--check` kiểm thêm `ref_blueprint.schema.json` (bản lỗi thời) và mọi `content/*/02_research/*/ref_blueprint*.json` |
| Sửa | `blueprints/{heritage-reup,3d-showcase,generic-explainer}/blueprint.json`: thêm skill vào `coreSkills`; `blueprints/_shared/context-registry.json` (task `research`); `channel_ctl sync --channel all` đã chạy |
| Sửa | `.gitignore`: `**/02_research/*/raw/`, `frames/`, `contact_sheet_ref.png`, `transcript_timed.json` |
| Sửa | `README.md` (mục *Reference Lab*), `CLAUDE.md`, `AGENTS.md` (bước 2) |

Không đổi:
- `skills-lock.json` và các lệnh `pnpm`;
- dữ liệu `projects/hue-3d/` (ngoài `channel/resolved.json` + `origin.lock.json` do `sync`);
- `content/` và `references/` sẵn có.

`projects/hue-history/` không còn trong working tree. Đây là trạng thái đã chốt ở lượt trước (manifest lưu trữ ở `channels/_archived/`).

## 2. Chạy thử deconstruct

**Input:** trong workspace không có sẵn file `.mp4` nào. Tôi render tập `hue-3d ep01`, nội dung của repo, ra thư mục scratchpad ngoài repo (57,07 s, 1080×1920, 74 MB). Không tải gì từ bên ngoài.

```text
python -m core.analyzer.deconstruct_ref --input <scratchpad>/ep01_final_candidate.mp4 --channel hue-3d --ref-id _test-ref-ep01 \
       --subs projects/hue-3d/assets/public/subtitles/ep01.srt --usage own --lang vi
[1/6] probe source.mp4 · [2/6] scene detection · [3/6] per-shot motion/palette (15 shots)
[4/6] frames + contact sheet · [5/6] audio · [6/6] transcript
OK → content/hue-3d/02_research/_test-ref-ep01/   (15,9 s trên CPU)
```

Fallback ghi trong `ref_metrics.json → analyzer` (máy này chưa cài PySceneDetect, OpenCV, librosa, faster-whisper):

```json
"sceneDetect": "ffmpeg-scdet(threshold=10.0)",
"motion": "numpy-framediff",
"onsets": "numpy-energy-flux (librosa chưa cài: không có beat grid)",
"transcript": "sidecar-subs",
"optional": {"scenedetect": false, "cv2": false, "librosa": false, "faster_whisper": false, "yt_dlp": true}
```

Khi không có `--subs` và không có faster-whisper, `transcript_timed.json` ghi `transcript_status: "missing"` kèm hướng dẫn. Đã chạy thử trường hợp này ngày 2026-12-22 trên video của `_core_sandbox`: exit 0, đủ 4 file đầu ra.

Số đo chính:

| Chỉ số | Giá trị |
|---|---|
| Khung | 1080×1920, 9:16, 30 fps, profile đoán `long_vertical` |
| Shot | 15; cut/phút 14,72; trung vị 3,4 s; ngắn nhất 1,4 s; dài nhất 8,37 s; cắt đầu 1,5 s; xu hướng `decelerating` |
| Loudness | −16,3 LUFS, TP −1,7 dBTP, LRA 2,5 LU (đúng đích TikTok −16) |
| Onset / BPM | 94 onset; BPM ước lượng 104,2; 0 khoảng lặng trước cắt (BGM liên tục) |
| Lời | 31 đoạn phụ đề; 3,14 từ/s; lời phủ 77,5 % thời lượng |

**Độ chính xác cắt cảnh:**
- *Đính chính 2026-12-22:* bản trước ghi "khớp đúng 15 scene của tập" nhưng chưa hề đối chiếu. Kết quả đối chiếu với mốc shot trong `projects/hue-3d/src/episodes/ep01/index.ts`:
  - Tập có 6 cảnh, chia thành 14 shot; cộng intro và outro là 16 đoạn. `scdet` tìm ra 15.
  - 15 điểm bắt đầu tìm được đều là điểm thật: 14 điểm lệch tối đa 0,03 s, một điểm (`s3b3`) trễ 0,15 s.
  - Bỏ sót 1 điểm: `s2b` ở 10,14 s, chuyển góc máy trong cùng bối cảnh nên hình thay đổi ít. Tính đủ thì nhịp là 15,8 cut/phút, không phải 14,72.
- Kiểm tra này chỉ cho thấy ngưỡng 10 hợp với chuyển cảnh cắt cứng. Video có chuyển cảnh mờ dần có thể cần chỉnh `--scene-threshold`.

Contact sheet mẫu (bản thu nhỏ, nội dung của repo):

![contact sheet](ref_lab_sample/contact_sheet_ref.jpg)

## 3. Điền `ref_blueprint.json` rồi nhân bản

Bản điền mẫu: [ref_lab_sample/ref_blueprint.json](ref_lab_sample/ref_blueprint.json).
- Hook `question-paradox`, 6 beat (hook → setup → reveal → proof → turn → outro), archetype cho 15 shot.
- 4 `derived_rules`.
- `forbiddenTerms` gồm 7 tên riêng của tập.

### 3.1 `to-skill`

Tên `_test-ref-skill` theo đề bài **bị từ chối có chủ đích**:
- Chuẩn Agent Skills chỉ cho `^[a-z0-9]+(-[a-z0-9]+)*$`.
- `validate_workspace` bỏ qua thư mục bắt đầu bằng `_`.

Vì vậy tôi kiểm thử với `test-ref-skill`.

```text
$ python -m core.analyzer.promote_ref --ref content/hue-3d/02_research/_test-ref-ep01 to-skill --name _test-ref-skill --scope shared
Lỗi: --name '_test-ref-skill' không hợp lệ theo chuẩn Agent Skills: chỉ a-z, 0-9 và '-', ... (exit 2)

$ python -m core.analyzer.promote_ref --ref content/hue-3d/02_research/_test-ref-ep01 to-skill --name test-ref-skill --scope shared
to-skill → .agents/skills/test-ref-skill/  (56 dòng SKILL.md, 1 ref)
  + SKILL.md
  + references/blueprint_pattern.md
  + references/timing_metrics.json
  + references/refs/_test-ref-ep01.pattern.json
  + origin.lock.json
  ~ blueprints/_shared/context-registry.json (+skills.test-ref-skill)
  validate_workspace --sync: OK
```

Kiểm tra `SKILL.md` (bản chụp: [ref_lab_sample/test-ref-skill/](ref_lab_sample/test-ref-skill/SKILL.md)):
- 56 dòng (< 500). Frontmatter `name` + `description` dạng `>-`, 441 ký tự (< 1024), có negative trigger ("Không dùng để chép lời thoại…").
- Không có câu thoại, tên riêng hay đường dẫn media.

Kiểm tra `origin.lock.json`:
- `kind: ref-skill`;
- `refs[]` có `refBlueprintSha256`, `sourceSha256`, `usage`;
- `files{}` là SHA-256 của từng file;
- không có key `skills`/`computedHash`, tức là tách khỏi `skills-lock.json` (check `[locks]` PASS).

**Gate clean-room, kiểm thử âm** (trên bản sao ở scratchpad). Bản sao được chèn một câu phụ đề gốc, một tên riêng và `frames/…` vào blueprint. Kết quả: lệnh bị chặn, không ghi gì:

```text
Lỗi: Clean-room FAIL — không ghi gì:
  - hook_pattern.promise: chứa forbiddenTerm 'Trường Tiền'
  - hook_pattern.promise: chứa đường dẫn/URL/handle 'frames/'
  - derived_rules[4]: trùng ≥5 từ liên tiếp với transcript gốc ('ban dem dung roi day…')
  - SKILL.md: trùng ≥5 từ liên tiếp với transcript gốc (…)
  - blueprint_pattern.md: chứa forbiddenTerm 'Trường Tiền'
  - blueprint_pattern.md: chứa đường dẫn/URL/handle 'frames/'
```

### 3.2 `to-project --mode new-channel`

```text
$ python -m core.analyzer.promote_ref --ref content/hue-3d/02_research/_test-ref-ep01 to-project --id _test-ref-project --mode new-channel
to-project (new-channel) → projects/_test-ref-project/episodes/ep01/  [channel_ctl new --blueprint 3d-showcase]
  + script.md  + scene_manifest.json  + beats.json  + audio_cue_sheet.json  + ref_origin.json
Đã tạo kênh '_test-ref-project' tại projects/_test-ref-project/  (blueprint=3d-showcase, status=draft, 25 skill hiệu lực)
  ~ projects/_test-ref-project/project.config.json (+episode_ids ep01)
```

Đối chiếu khung với timeline của ref (bằng script):

| Kiểm tra | Kết quả |
|---|---|
| `scene_manifest.timeline[].from/dur` (frame @30) = `round(shot.startMs/endMs × fps)` cho cả 15 shot, liền mạch không hở | ✅ |
| `durationInFrames` | 1712 = 57 067 ms × 30 ✅ |
| `bus3_ui_sfx[].time_s` = 14 mốc cắt | ✅ |
| `bus2_hero_sfx` | 5 cue trỏ đúng key `bNN_<role>` trong `beats.json`; `t` = `beat_roles[].startMs` ✅ |
| Asset và VO | để trống (`asset: null`) ✅ |
| `AudioCueSheetModel.model_validate` | OK ✅ |
| `script.md` | slot theo beat, ngân sách từ (3,14 từ/s), `[VO — VIẾT MỚI]`, `[CẦN XÁC MINH]` ✅ |

Bản chụp: [ref_lab_sample/_test-ref-project_ep01/](ref_lab_sample/_test-ref-project_ep01/script.md).

### 3.3 `to-blueprint` (thêm)

`to-blueprint --id test-ref-bp` (base `3d-showcase`):
- tạo `blueprint.json`, `skills/test-ref-bp.framework.md`, `content-templates/ref-pattern-brief.md`, `origin.lock.json`;
- thêm category vào `categories.json`;
- `channel_ctl doctor` PASS.

Tạo thử kênh từ blueprint đó: `load-context --task script` trả về cả framework gốc lẫn framework ref.

Sau đó tôi xóa blueprint/kênh thử và khôi phục `categories.json` + `context-registry.json` từ bản sao lưu (byte-identical).

## 4. Portal

| Thành phần | Kết quả |
|---|---|
| `GET /api/refs` | Liệt kê `_test-ref-ep01`: complete, question-paradox, 15 shot, 14,72 cut/phút, −16,3 LUFS |
| `GET /api/refs/hue-3d/_test-ref-ep01/contact-sheet` | 200 `image/png` |
| Job `ref-to-skill` với `name: "_bad"` | 400 ("refArgs.name phải theo chuẩn Agent Skills") |
| Job `ref-to-project` (`new-episode`, `dryRun`) | `succeeded`, exit 0, log in kế hoạch `→ projects/hue-3d/episodes/ep02/` và không ghi gì |

Kiểm trên server tạm ở cổng 4199, server đã tắt sau khi kiểm.

UI: thẻ **Reference Lab** dưới bảng Content pipeline. Thẻ gồm:
- ảnh contact sheet;
- số đo;
- nút → Skill (scope `shared`) và → Episode (`new-episode`, chưa đăng ký `episode_ids`).

Nút bị khóa khi ref chưa `complete`.

## 5. Kết quả các lệnh kiểm tra (sau khi dọn)

| Lệnh | Kết quả |
|---|---|
| `python scripts/validate_workspace.py --sync` | OK: 42 skill đồng bộ; core boundary, locks, channel doctor PASS |
| `python scripts/channel_ctl.py doctor` | PASSED: 0 lỗi, 0 cảnh báo (5 kênh, 3 blueprint, 3 kho) |
| `python scripts/check_boundaries.py` | PASSED (`core/analyzer` không có tên riêng, pixel cứng hay import ngược) |
| `python -m core.contracts.export_schemas --check` | OK, gồm `ref_blueprint.json` + template |
| `pnpm check:all` | exit 0 (chạy hai lần: trước và sau khi dọn) |
| `pnpm portal:build` | OK (chỉ `vite build`; kiểm kiểu là `pnpm portal:typecheck`) |

## 6. Dọn dẹp

| Mục | Trạng thái |
|---|---|
| `.agents/skills/test-ref-skill` + `.claude/skills/test-ref-skill` + entry registry | **Đã dọn**: skill thử làm nhiễu danh sách skill của agent. Bản chụp ở `audit/ref_lab_sample/test-ref-skill/` |
| `projects/_test-ref-project/` + `content/_test-ref-project/` | **Đã dọn** (`channel_ctl remove`). Bản chụp tập ở `audit/ref_lab_sample/_test-ref-project_ep01/` |
| `blueprints/test-ref-bp`, kênh `_test_bp_chan` | **Đã dọn**; config khôi phục từ bản sao lưu |
| `content/hue-3d/02_research/_test-ref-ep01/` | **Giữ** làm ref mẫu cho Portal. `raw/` (74 MB), `frames/`, contact sheet, transcript đều nằm trong `.gitignore`; chỉ JSON được theo dõi |
| `projects/_test_clone_dn`, `projects/_test_new_3d` (từ lượt trước) | **Đã xóa** ngày 2026-12-22 sau khi được duyệt |

## 7. Giới hạn đã biết

- `scdet` phù hợp với cắt cứng. Chuyển cảnh mờ dần hoặc flash cần chỉnh `--scene-threshold`/`--min-shot-ms`, hoặc cài PySceneDetect.
- Thiếu librosa thì không có beat grid (`beatsMs: []`); BPM chỉ là ước lượng từ tự tương quan.
- URL chỉ lấy phụ đề và metadata, cần `--confirm-rights`. Video phải do người dùng đặt vào `raw/`.
- File `audio_cue_sheet.json` thật của `hue-3d` dùng key `episode_id`, khác `AudioCueSheetModel.episode`. Vì vậy `export_schemas --check` **không** quét cue sheet của project (chỉ quét ref). Đây là độ lệch có sẵn giữa model và dữ liệu, không do lượt này gây ra.

## Chưa thử (bổ sung 2026-12-22)

- Đầu vào là URL (`yt-dlp`, `--confirm-rights`).
- `--merge-with` và các phạm vi `blueprint:` / `channel:` khi nhân bản.
- Lệnh `new-episode` ghi vào một kênh thật.
- Màn hình ReferenceLab trên trình duyệt; mới kiểm API và bản build.
