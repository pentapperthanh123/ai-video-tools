# Claude Code Instructions — `huecuatui`

@AGENTS.md

## Quy tắc & Skills cho Claude Code

- Quy tắc chi tiết theo từng mảng nằm trong `.claude/rules/`:
  - `.claude/rules/hue-local-voice.md`
  - `.claude/rules/reup-fact-safety.md`
  - `.claude/rules/tiktok-script-format.md`
  - `.claude/rules/remotion-threejs-video.md`
- Skills nằm trong `.claude/skills/` (đồng bộ với `.agents/skills/`):
  - Custom skills dự án: `tiktok-hook-deconstructor`, `hue-reup-adapter`, `hue-voice-localizer`, `genre-comic-hue`, `video-core-qa`, `video-audio-5layer`, `video-reference-deconstructor`, `repo-hygiene` (`hue-story-illustrator`, `hue-story-audio-designer` giờ chỉ là stub chuyển hướng; xem `.agents/skills/_legacy_redirects/README.md`)
  - Bộ biên tập tiếng Việt (`vietnamese-humanizer`): `humanizer-vi`, `style-guide-vi`, `grammar-checker-vi`, `translationese-cleaner-vi`
  - Bộ 3D Three.js (`CloudAI-X/threejs-skills`): 13 skills `threejs-*` (`threejs-fundamentals`, `threejs-react-three-fiber`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-animation`, `threejs-shaders`, `threejs-textures`, `threejs-loaders`, `threejs-asset-pipeline`, `threejs-postprocessing`, `threejs-interaction`, `threejs-performance`)
  - Short hoạt hình 3D toon (`mromidev/claude-animated-shorts`): `cartoon-3d-short` (luật thay thế cho Huế ở `genre-comic-hue/references/cartoon3d_hue.md`)
  - Bộ dựng video Remotion (`remotion-dev/skills`): 14 skills `remotion-*` (`remotion-best-practices`, `remotion-create`, `remotion-markup`, `remotion-studio`, `remotion-render`, `remotion-captions`, `remotion-maps`, `remotion-elements`, `remotion-interactivity`, `remotion-multimedia`, `remotion-docs`, `remotion-license`, `remotion-saas`, `remotion-upgrade`)
- Khi chỉnh sửa skill tự tạo, luôn cập nhật đồng bộ cả `.agents/skills/` và `.claude/skills/` rồi chạy `python scripts/validate_workspace.py`.
