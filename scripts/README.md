# `scripts/` — lệnh cấp workspace

Chỉ đặt ở đây lệnh dùng chung cho nhiều kênh. Script của một kênh đặt ở `projects/<kênh>/scripts/`. Chạy từ root.

## Dùng hằng ngày

| Lệnh | Việc |
| :--- | :--- |
| `studio.py` | Một cửa cho render, trộn tiếng, QA và pipeline job (`--help` để xem lệnh con) |
| `channel_ctl.py` | Tạo, clone, đồng bộ kênh; nạp ngữ cảnh (`load-context`); kiểm tra (`doctor`) |
| `new_content.py` | Tạo item nội dung mới |
| `start-all.mjs` | `pnpm start`: Portal + Remotion Studio |
| `voice.mjs`, `voice_samples.py` | `pnpm voice`: máy chủ giọng đọc; tạo mẫu nghe cho Portal |

## Kiểm tra

| Lệnh | Việc |
| :--- | :--- |
| `validate_workspace.py` | Skill, rule, link tài liệu, cấu trúc root, ranh giới lõi, lock, kênh. `--sync` chép skill sang `.claude/` |
| `check_boundaries.py` | Import một chiều, không ghi cứng địa danh hay pixel trong lõi |
| `check_versions.py` | Mọi gói Remotion ghim cùng một phiên bản |
| `export_zod_schemas.mjs`, `validate_job.mjs` | Schema từ Zod; kiểm một RenderJob |
| `test_core_seams.mjs`, `tests/` | Test của lõi và của script |
| `golden_frames_compare.py`, `golden_regression.py` | So khung hình với bản chuẩn |

## Bảo trì

| Lệnh | Việc |
| :--- | :--- |
| `cleanup_workspace.py` | Quét, cách ly, khôi phục artifact (skill `repo-hygiene`) |
| `studio_paths.py` | Nơi duy nhất quyết định chỗ ghi kết quả chạy |
| `bundle_skills.py` | Gói lại skill Three.js và Remotion sau khi cập nhật |

## Lệnh cũ, giữ để tương thích

Các file này chỉ gọi sang mã thật trong `core/`. Mã mới thì gọi `studio.py` hoặc `core/` trực tiếp.

- `core/audio/`: `audio_qa_check.py`, `build_audio_mix.py`, `fetch_cc_sfx.py`, `generate_ai_sfx.py`, `make_episode_vo.py`, `retime_cues_from_beats.py`, `_tts_common.py`.
- `core/qa/`: `layout_logic_qa.py`, `video_qa_probe.py`.
