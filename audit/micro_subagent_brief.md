# Micro-episode build brief (subagents)

Repo: `F:\huecuatui` (Windows, Git Bash; run commands from the repo root unless noted). Remotion project in `video/` (1080×1920, 30 fps).
Series: “Chuyện trên đôi bờ Hương Giang”, channel “Huế Của Tui”. **ep01 is the finished reference: mirror its structure.**

## Read first

- `CLAUDE.md`, `AGENTS.md`, `.claude/rules/*.md`: Huế voice, fact safety, script format, Remotion rules.
- Reference episode, data: `episodes/ep01/` (`vo.json`, `beats_spec.json`, `beat_sheet.md`, `audio_cue_sheet.json`, `script.md`, `pinned_comment.md`, `asset_plan.json`).
- Reference episode, code: `video/src/episodes/ep01/` (`index.ts`, `art.tsx`, `Cover.tsx`, `scenes/*.tsx`, `beats.ts`, `timing.ts`).
- Reference episode, render: `audit/contact_sheet_AFTER_ep01.png`.
- Shared kit (`video/src/shared/index.ts`):
  - Layout: `SceneLayout`, `Hl`, `Tint`, `At`, `PanelSvg`.
  - Scenery: `Backdrop` (variants: day, dusk, night, storm, sepia).
  - Characters: `Mascot` (6 poses: neutral, surprised, magnifying_glass, pointing, reading_archive, shrug_question).
  - Info props: `Stamp` + `STAMPS`, `DossierCard` + `Field`, `Tag`, `SpeechBubble`, `DashedArrow`, `TimelineStrip`, `NotEqual`, `Polaroid`, `Icons.tsx`.
  - Reveal: `Beat`, `BeatG`, `useReveal`.
  - Heritage: `TruongTienBridge` (props: missingSpans, collapsedSpans, highlightSpans, balconies, walkways, numbers, bankLabels, paint silver|grey|lamxam|rust, flatDeckSpans), `BridgeSection` (1900/1939/1995/2017), `HuongRiverMap`, `EiffelTower`.
  - Colours and fonts: `tokens.ts` (`C`, `FONT_BODY` Be Vietnam Pro, `FONT_COMIC` Baloo 2). Never hard-code other colours.
- **Legacy art library** (read-only): `video/src/legacy/tap2|tap3|tap4/art.tsx` and `tap3/ui.tsx`.
  - Contents: PhuXuanBridge, MoiSticker, PontoonBridge, BachHoRailSegment, DaVienRoadBridge, KeVanWoodBridge, ThaoLongElevation, SaltFreshCut, NguyenHoangBridge, ThuanAnBridge, PhuocDuyenTower, OctagonPlan, HuongNguyenGhost, DharmaWheel, DaiHongChung, SteleTurtle, NineCharSeal, AustinA95, CurseRibbon, LegendOldLady, ConcreteSign, SteelFrameSign, MintFurnace, HalfHexBalcony, StormPhotoReconstruction, SeaMine, Bomb, …
  - Import only pure drawing components. **Never import legacy scene files**: they contain Beats timed to the old long VO.
  - Check every label baked into a legacy drawing against the locked facts. If a label is wrong, copy the component into your own `art.tsx` and fix it there.
- Roadmap: `t_ng_h_p_series_ng_n_45_60s_ch_t_t_p_1_m_i.md` §3.
- Old long scripts (background only; the locked facts in your task override them): `k_ch_b_n_t_p_2_*.md`, `k_ch_b_n_t_p_3_*.md`, `k_ch_b_n_t_p_4_*.md`, `t_ng_h_p_gi_i_thi_u_4_t_p_u_series_s_ng_h_ng.md`.

## Ownership: several agents run at the same time

- **Create or edit ONLY:**
  - `episodes/<ep>/**` and `video/src/episodes/<ep>/**` for your episodes;
  - your `audit/contact_sheet_AFTER_<ep>.png`;
  - the files the scripts generate for you: `video/public/subtitles/<ep>.srt`, `video/public/audio/<ep>-master.mp3`.
- **Never edit:**
  - `video/src/shared/**`, `video/src/episodes/registry.tsx`, `video/src/episodes/types.ts`, `video/src/compositions/**`, `video/src/Root.tsx`, `video/src/legacy/**`;
  - `scripts/**`, `.agents/**`, `.claude/**`, `shared/**`;
  - other episodes, and other `audit/` files.
- If the shared kit lacks something, write a local component in your episode's `art.tsx`. If a shared script has a bug that blocks you, work around it locally and report it.
- The Remotion bundle compiles **every** episode. Always write complete, type-correct files, one whole file per write.
- If tsc or a render fails because of **another** episode's file, wait about 60 s and retry, up to 5 times. Never touch their files.
- Do not kill node or chrome processes: the user's Remotion Studio is running.

## Pipeline per episode

1. **Script → `episodes/<ep>/vo.json`**
   - Schema as in ep01: `ep`, `voice` "vi-VN-HoaiMyNeural", `tempo` 1.0–1.15, `gap_sec` 0.45, `lead_in_sec` 0.3, `tail_sec` 0.9, `scenes` `[{id:"<ep>-sNN-<slug>", text}]`.
   - Size: 4–6 scenes, 140–200 syllables, body VO 45–65 s (the script warns otherwise; adjust text or tempo).
   - Scene 1 = the hook question. The last scene ends with a one-sentence teaser of the next episode (titles are in the stubs `video/src/episodes/epXX/index.ts`).
   - Voice: Huế Level 2, conversational.
     - Sprinkle `ni / rứa / răng / mô / nghen / nha / thiệt` naturally, at most one per sentence.
     - No AI clichés: "Trong video hôm nay…", "Hãy để lại bình luận…", "ngoài ra", "bên cạnh đó", "nhìn chung".
   - Numbers in VO text:
     - Years as digits ("1904").
     - Write numbers with decimals or units in words so TTS reads them right ("ba trăm bảy mươi tư phẩy sáu lăm mét"). On-screen text uses digits.
   - VO says only locked facts. Keep hedges: "khoảng", "theo …", "tương truyền", "dân gian", "tin đồn".
2. **VO:** `python scripts/make_episode_vo.py --ep <ep>`.
   - Writes `episodes/<ep>/out/{<ep>_vo.wav, <ep>.srt, vo_timing.json}`, `video/public/subtitles/<ep>.srt` and `video/src/episodes/<ep>/timing.ts`.
   - edge-tts sometimes fails (NoAudioReceived). The script retries; if it still fails, wait 30–60 s and re-run (a per-scene cache keeps finished scenes).
3. **Beats:** write `episodes/<ep>/beats_spec.json` like ep01.
   - Keys like `s2_xxx`. Each phrase must be words from that scene's VO. Aim for 5–10 beats per scene.
   - Then run:
     `python -I .agents/skills/hue-story-illustrator/scripts/beat_sheet_from_srt.py --timing episodes/<ep>/out/vo_timing.json --spec episodes/<ep>/beats_spec.json --ep <ep> --ts video/src/episodes/<ep>/beats.ts --md episodes/<ep>/beat_sheet.md --json episodes/<ep>/beats.json`
   - It must print `0 errors`.
4. **Visuals** in `video/src/episodes/<ep>/`: `art.tsx`, `Cover.tsx`, `scenes/SNN<Name>.tsx` (one per VO scene), and `index.ts`.
   - `index.ts` exports `export const EPxx: EpisodeDef`:
     - keep the exact constant name, and keep `name` and `title` from the stub;
     - `stills`: `<ep>-cover` first, then the scene ids in vo.json order;
     - `videoId`: the stub's `name`;
     - `timeline: timelineFromTiming(TIMING)`;
     - `voiceoverSrc: "audio/<ep>-master.mp3"`, `srtPath: "subtitles/<ep>.srt"`.
   - **Import `timelineFromTiming` from `"../types"`**, never from `"../registry"` (circular import, bundle crash). Type-only imports may come from either.
   - Layout rules:
     - Every scene uses `<SceneLayout kicker="TẬP NN · …" badge=… title=…>`. The title box is fixed (top 21.9%); children use panel coordinates 984×1280.
     - Title = the scene's hook or question (≤ 6–7 words, `<Hl>` for the key word). It must not reveal a number or answer that the VO only gives later in that scene.
     - 5 depth layers in every scene: L1 sky/skyline, L2 river/ground, L3 hero subject, L4 cards/labels/numbers, L5 mascot/stamp.
     - No floating pills: every tag or arrow points at a real part of the drawing.
     - Per frame: 1–2 key numbers and 8–12 keywords. Long verification details go to `pinned_comment.md`.
     - No timeline strip unless the VO itself walks through those milestones, and then only the milestones the VO says.
     - Safe zones (panel coords): no key text at x>882 for y 280–1000. y>1000 is decorative only (captions and TikTok UI). Keep text within x 30–950.
     - Full Vietnamese diacritics. All text is SVG or HTML; no text inside generated images.
     - No empty area larger than about 5% of the panel. Balance the composition.
   - Progressive reveal:
     - Wrap every info element in `<Beat at={B.key} fx=…>` (`<BeatG>` inside an svg, `<Beat inline>` inside a card) so it appears when the VO says it.
     - The backdrop and hero drawing stay visible from the start.
     - Optional `camera` keys on a StillDef give a push-in (see ep01 S02; frame coordinates).
   - Mascot: at most one per scene, with a pose that fits the beat.
   - Image sources:
     - No AI image generation in this pass (source C = vector reconstruction).
     - No copyrighted photos.
     - Archival images only if they are already in `video/public/assets/` and listed in `video/public/assets/sources.json` with a licence; show them in a `Polaroid` with `credit`.
5. **Type check:** `cd video && npx tsc --noEmit -p .` must be clean.
6. **Stills:** `cd video && node scripts/render-stills.mjs --ep <ep>` writes `episodes/<ep>/scenes/cover.png, scene_01.png, …`.
   - **Open every PNG with the Read tool and fix**: overlaps, text over art, clipped or wrapped labels, empty zones, wrong facts, missing diacritics, unsafe-zone text.
   - Then run `python .agents/skills/hue-story-illustrator/scripts/layout_gap_check.py episodes/<ep>/scenes/*.png`.
   - Contact sheet: `python .agents/skills/hue-story-illustrator/scripts/render_contact_sheet.py --input episodes/<ep>/scenes --out audit/contact_sheet_AFTER_<ep>.png --title "<ep> — <title> (AFTER)"`.
7. **Video frames:**
   - Check 3–4 frames, including one intro and one outro:
     `cd video && npx remotion still src/index.ts <videoId> <scratchdir>/<ep>_fNNN.png --frame=NNN --gl=angle --log=error`
   - frame = round((1.5 + t_vo) × 30). The intro is the first 45 frames; the outro is the last 90. Both are added automatically by `EpisodeVideo`.
   - Use your session scratchpad for these frames, not the repo.
8. **Audio:** write `episodes/<ep>/audio_cue_sheet.json` with the same schema as ep01.
   - Cues reference beats: `{"beat": key, "offset_s": …}`. `bus1_vo` asset = `episodes/<ep>/out/<ep>_vo.wav`. Beds use `end_s: "auto"`.
   - Use only files that exist under `shared/audio/{ui_sfx,impact_sfx,ambience,bgm}/`.
   - One hero moment per episode: 3–4 layered hits, one with `bgm_drop_before_ms` 150–250 and `bgm_drop_db`.
   - UI cues on card and label beats:
     - pan `x` = element x on screen (0–1080);
     - round-robin `assets` lists for repeated ticks;
     - `pitch_jitter` 0.6–1.0, `gain_jitter_db` 1.0;
     - avoid more than 2 loud hits within 0.3 s.
   - BGM mood:
     - ep02–ep08 are curious: `bgm_investigative_hue` around −10.5 dB + `song_huong_soft_loop` around −17 dB.
     - ep04 may add `bgm_tension_storm`, `storm_1904_rumble` and `distant_boom_1946` on the collapse beats.
     - ep09–ep12 are calm: `bgm_warm_heritage` + `temple_bell_1815_tail` where a bell fits.
   - Intro and outro cues are appended automatically (`shared/audio/intro_outro_cues.json`).
   - Run `python scripts/build_audio_mix.py --episode <ep>` and then `python scripts/audio_qa_check.py --episode <ep>`.
   - Every check must be True: LUFS −17..−15, TP ≤ −1, no clipping, no dead air >1.2 s, ≤2 loud SFX stacked, VO-to-bed ≥12 dB, duration matches video, ≤75 s. Iterate on the cue sheet until it passes.
9. **Docs:**
   - `episodes/<ep>/script.md`: a table like ep01's.
   - `pinned_comment.md`: the locked facts in fuller form. Anything else is marked `[CẦN XÁC MINH]`. No invented URLs.
   - `asset_plan.json`: 5 layers per scene and the asset kinds.
10. **State:** write `episodes/<ep>/out/regen_state.json`:
    `{"episode", "status": "done"|"qa_fail", "rounds", "duration_s", "syllables", "scenes": {id: {"status", "issues": []}}, "audio_qa": {"lufs", "tp", "pass"}, "mp4": path|null}`.
    - Any QA failure (visual, fact, audio, >70 s): fix and redo, at most 3 rounds.
11. **MP4, last:** `cd video && npx remotion render src/index.ts <videoId> ../episodes/<ep>/out/<ep>_preview.mp4 --gl=angle --crf=20 --concurrency=2 --log=error`.

## Final message (your caller sees only this)

For each episode, report:
- duration (body and total), syllables, scenes, beat count;
- audio QA (LUFS, TP, pass);
- stills status and issues fixed;
- issues left;
- MP4 path;
- `[CẦN XÁC MINH]` items;
- shared-code bugs found.

Keep it compact.
