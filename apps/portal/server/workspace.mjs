import fs from "node:fs";
import path from "node:path";
import { writeJsonAtomic as writeJson } from "./atomic-write.mjs";
import { STUDIO_ROOT, isSafeSlug } from "./security.mjs";
import { cleanWatermark } from "./watermark-service.mjs";
import { normalizePublishKit } from "./publish-kit-service.mjs";

const readJson = (p, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};

const toPosix = (p) => p.replaceAll("\\", "/");

export const getStudioConfig = () => readJson(path.join(STUDIO_ROOT, "config", "studio.config.json"), {});

export const getQaProfiles = () => readJson(path.join(STUDIO_ROOT, "config", "qa_profiles.json"), { profiles: {}, aliases: {} });

export const getCategoriesPath = () => path.join(STUDIO_ROOT, "config", "categories.json");

export const getCategories = () => {
  const data = readJson(getCategoriesPath(), { schema_version: "1.0", categories: [] });
  const list = Array.isArray(data?.categories) ? data.categories.map((c) => ({ ...c, parent_id: c.parent_id ?? null })) : [];
  list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(a.label).localeCompare(String(b.label)));
  return list;
};

/** Recursively collect category id + all descendant category ids (cycle-safe). */
export const collectDescendantCategoryIds = (categories, rootId) => {
  const result = new Set([rootId]);
  const childrenByParent = new Map();
  for (const c of categories) {
    const pid = c.parent_id ?? null;
    if (!pid) continue;
    if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
    childrenByParent.get(pid).push(c.id);
  }
  const queue = [rootId];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const childId of childrenByParent.get(cur) ?? []) {
      if (!result.has(childId)) {
        result.add(childId);
        queue.push(childId);
      }
    }
  }
  return result;
};

/** Build enriched categories with recursive projectCount, directProjectCount, childCount, depth, and path. */
export const getEnrichedCategories = (projects = listProjects()) => {
  const categories = getCategories();
  const byId = new Map(categories.map((c) => [c.id, c]));

  const depthOf = (cat) => {
    let depth = 0;
    let cur = cat;
    const seen = new Set([cat.id]);
    while (cur.parent_id && byId.has(cur.parent_id) && !seen.has(cur.parent_id)) {
      seen.add(cur.parent_id);
      cur = byId.get(cur.parent_id);
      depth++;
    }
    return depth;
  };

  const enriched = categories.map((c) => {
    const subtreeIds = collectDescendantCategoryIds(categories, c.id);
    const directProjectCount = projects.filter((p) => p.category === c.id).length;
    const recursiveProjectCount = projects.filter((p) => p.category && subtreeIds.has(p.category)).length;
    const childrenIds = categories.filter((x) => x.parent_id === c.id).map((x) => x.id);
    return {
      ...c,
      depth: depthOf(c),
      childrenIds,
      directProjectCount,
      projectCount: recursiveProjectCount,
    };
  });

  // Order in DFS tree traversal so parent is immediately followed by its children
  const validIds = new Set(enriched.map((c) => c.id));
  const childrenMap = new Map();
  for (const c of enriched) {
    const pid = c.parent_id && validIds.has(c.parent_id) ? c.parent_id : null;
    if (!childrenMap.has(pid)) childrenMap.set(pid, []);
    childrenMap.get(pid).push(c);
  }
  const ordered = [];
  const walk = (pid) => {
    for (const node of childrenMap.get(pid) ?? []) {
      ordered.push(node);
      walk(node.id);
    }
  };
  walk(null);
  return ordered;
};

export const wouldCreateCategoryCycle = (categories, catId, nextParentId) => {
  if (!nextParentId) return false;
  if (nextParentId === catId) return true;
  const byId = new Map(categories.map((c) => [c.id, c]));
  let cur = nextParentId;
  const seen = new Set([catId]);
  while (cur && byId.has(cur)) {
    if (seen.has(cur)) return true;
    seen.add(cur);
    cur = byId.get(cur).parent_id ?? null;
  }
  return false;
};

export const saveCategories = (categories) => {
  writeJson(getCategoriesPath(), {
    schema_version: "1.0",
    categories,
  });
};

const CHANNEL_PART_NAMES = ["coreSkills", "categorySkills", "visualTheme", "packs", "voice", "audioPalette", "qaRules"];

/** Channel metadata from <root>/channel.manifest.json + channel/resolved.json (written by scripts/channel_ctl.py). */
const readChannelInfoAt = (root) => {
  const manifest = readJson(path.join(root, "channel.manifest.json"), null);
  if (!manifest) return null;
  const resolved = readJson(path.join(root, "channel", "resolved.json"), null);
  const parts = manifest.parts ?? {};
  return {
    channelId: manifest.channelId,
    status: manifest.status ?? "active",
    blueprint: manifest.extendsBlueprint ?? null,
    category: manifest.category ?? null,
    contentRoot: manifest.contentRoot ?? null,
    clonedFrom: manifest.clonedFrom ?? null,
    archivedFrom: manifest.archivedFrom ?? null,
    root: toPosix(path.relative(STUDIO_ROOT, root)),
    modes: Object.fromEntries(CHANNEL_PART_NAMES.map((n) => [n, parts[n]?.mode ?? "link"])),
    sources: Object.fromEntries(CHANNEL_PART_NAMES.map((n) => [n, parts[n]?.source ?? null])),
    knowledge: Array.isArray(parts.knowledge)
      ? parts.knowledge.map((k) => ({ id: k.id, access: k.access ?? "ro", mode: k.mode ?? "link", path: k.path }))
      : [],
    skills: Array.isArray(resolved?.skills) ? resolved.skills : [],
    hasLock: fs.existsSync(path.join(root, "origin.lock.json")),
    hasResolved: Boolean(resolved),
  };
};

export const readChannelInfo = (slug) => (isSafeSlug(slug) ? readChannelInfoAt(path.join(STUDIO_ROOT, "projects", slug)) : null);

/** Every channel manifest: active ones under projects/ and archived ones under channels/_archived/. */
export const listChannels = () => {
  const out = [];
  for (const base of [path.join(STUDIO_ROOT, "projects"), path.join(STUDIO_ROOT, "channels", "_archived")]) {
    if (!fs.existsSync(base)) continue;
    for (const d of fs.readdirSync(base, { withFileTypes: true })) {
      if (!d.isDirectory()) continue;
      const info = readChannelInfoAt(path.join(base, d.name));
      if (info) out.push(info);
    }
  }
  return out.sort((a, b) => a.channelId.localeCompare(b.channelId));
};

export const listProjectSlugs = () => {
  const projectsDir = path.join(STUDIO_ROOT, "projects");
  if (!fs.existsSync(projectsDir)) return [];
  return fs
    .readdirSync(projectsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(projectsDir, d.name, "project.config.json")))
    .map((d) => d.name)
    .sort();
};

const scanVideosInDir = (projectDir, dir, scope) => {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (ext !== ".mp4" && ext !== ".mov" && ext !== ".webm") continue;
    const full = path.join(dir, entry.name);
    const stat = fs.statSync(full);
    const rel = toPosix(path.relative(projectDir, full));
    results.push({
      name: entry.name,
      relPath: rel,
      scope,
      sizeBytes: stat.size,
      modifiedAt: stat.mtime.toISOString(),
    });
  }
  return results.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
};

const parseEpisodeSrcMeta = (srcDir, short) => {
  const indexPath = path.join(srcDir, "index.ts");
  const indexTsxPath = path.join(srcDir, "index.tsx");
  const timingPath = path.join(srcDir, "timing.ts");
  let title = null;
  let compName = null;
  let isStub = false;
  let durationSec = null;

  const entry = fs.existsSync(indexPath) ? indexPath : fs.existsSync(indexTsxPath) ? indexTsxPath : null;
  if (entry) {
    const txt = fs.readFileSync(entry, "utf8");
    const firstLines = txt.split(/\r?\n/).slice(0, 6).join("\n");
    isStub = /\bSTUB\b/i.test(firstLines);
    // Match inside makeEpisode3D(...) / export const EP... block first so overlay card titles don't shadow episode title
    const exportIdx = txt.lastIndexOf("makeEpisode");
    const slice = exportIdx >= 0 ? txt.slice(exportIdx) : txt;
    const titleMatch = /title:\s*"([^"]+)"/.exec(slice);
    if (titleMatch) title = titleMatch[1];
    const nameMatch = /name:\s*"([^"]+)"/.exec(slice);
    if (nameMatch) compName = nameMatch[1];
  }

  if (fs.existsSync(timingPath)) {
    const ttxt = fs.readFileSync(timingPath, "utf8");
    const durMatch = /durationSec:\s*([0-9]+(?:\.[0-9]+)?)/.exec(ttxt);
    if (durMatch) durationSec = Number.parseFloat(durMatch[1]);
  }

  return { title, compName: compName ?? short, isStub, durationSec };
};

const collectEpisodePreviews = (projectDir, cfg, epDir, short) => {
  const scenesDir = path.join(epDir, "scenes");
  const auditDir = path.join(projectDir, cfg.paths?.audit ?? "audit");
  const sceneFiles = fs.existsSync(scenesDir)
    ? fs
        .readdirSync(scenesDir)
        .filter((f) => f.toLowerCase().endsWith(".png"))
        .sort()
    : [];

  const scenePreviews = sceneFiles.map((f) => toPosix(path.relative(projectDir, path.join(scenesDir, f))));

  // Collect fallback preview frames / review sheets from audit/ when scenes/ has no renders yet (e.g. 3D episodes)
  const auditPreviews = [];
  if (fs.existsSync(auditDir)) {
    const previewRoot = path.join(auditDir, "preview");
    if (fs.existsSync(previewRoot)) {
      const subDirs = fs
        .readdirSync(previewRoot, { withFileTypes: true })
        .filter((d) => d.isDirectory() && d.name.startsWith(`${short}_`))
        .sort((a, b) => {
          const na = Number.parseInt(/\d+$/.exec(a.name)?.[0] ?? "0", 10);
          const nb = Number.parseInt(/\d+$/.exec(b.name)?.[0] ?? "0", 10);
          return nb - na || b.name.localeCompare(a.name);
        });
      for (const sd of subDirs) {
        const frames = fs
          .readdirSync(path.join(previewRoot, sd.name))
          .filter((f) => /\.(png|jpg|jpeg|webp)$/i.test(f))
          .sort();
        for (const f of frames) {
          auditPreviews.push(toPosix(path.relative(projectDir, path.join(previewRoot, sd.name, f))));
        }
        if (auditPreviews.length >= 16) break;
      }
      const sheets = fs
        .readdirSync(previewRoot)
        .filter((f) => f.startsWith(`${short}_`) && f.endsWith(".png"))
        .sort()
        .reverse();
      if (sheets.length > 0) {
        auditPreviews.push(toPosix(path.relative(projectDir, path.join(previewRoot, sheets[0]))));
      }
    }

    const reviewSheet = path.join(auditDir, `review_${short}_final_sheet.png`);
    if (fs.existsSync(reviewSheet)) {
      auditPreviews.unshift(toPosix(path.relative(projectDir, reviewSheet)));
    }
  }

  // Pick best single thumbnail: cover.png -> 3d-cover.png -> first scene png -> middle frame from latest audit preview -> review sheet
  const coverPriority = ["cover.png", "3d-cover.png", "cover_3d.png"];
  let thumbnailRelPath = null;
  for (const name of coverPriority) {
    if (sceneFiles.includes(name)) {
      thumbnailRelPath = toPosix(path.relative(projectDir, path.join(scenesDir, name)));
      break;
    }
  }
  if (!thumbnailRelPath && scenePreviews.length > 0) {
    thumbnailRelPath = scenePreviews[0];
  }
  if (!thumbnailRelPath && auditPreviews.length > 0) {
    const frameOnly = auditPreviews.filter((p) => !p.endsWith("_sheet.png"));
    thumbnailRelPath = frameOnly.length > 0 ? frameOnly[Math.floor(frameOnly.length / 2)] : auditPreviews[0];
  }

  const previewImages = [...new Set([...scenePreviews, ...auditPreviews])].slice(0, 20);
  return { scenesCount: sceneFiles.length, thumbnailRelPath, previewImages };
};

const inspectEpisode = (projectDir, cfg, epDirName, distVideos) => {
  const paths = cfg.paths ?? {};
  const episodesRoot = path.join(projectDir, paths.episodes ?? "episodes");
  const publicRoot = path.join(projectDir, paths.public ?? "assets/public");
  const srcRoot = path.join(projectDir, paths.src ?? "src");

  const short = cfg.episode_aliases?.[epDirName] ?? epDirName;
  const override = cfg.episode_overrides?.[epDirName] ?? null;
  const epDir = path.join(episodesRoot, epDirName);
  const srcDir = path.join(srcRoot, "episodes", short);
  const outDir = path.join(epDir, "out");
  const cueSheetFile = override?.cue_sheet ?? "audio_cue_sheet.json";

  const srcMeta = parseEpisodeSrcMeta(srcDir, short);
  const { scenesCount, thumbnailRelPath, previewImages } = collectEpisodePreviews(projectDir, cfg, epDir, short);

  const epOutVideos = scanVideosInDir(projectDir, outDir, "episode");
  const epDistVideos = scanVideosInDir(projectDir, path.join(epDir, "dist_final"), "dist_final");
  const matchingDist = distVideos.filter(
    (v) => v.name.startsWith(`${short}_`) || v.name.startsWith(`${short}-`) || v.name.startsWith(`${epDirName}_`) || v.name.startsWith(`${epDirName}-`),
  );
  const seenRels = new Set();
  const videos = [...epOutVideos, ...epDistVideos, ...matchingDist].filter((v) => {
    if (seenRels.has(v.relPath)) return false;
    seenRels.add(v.relPath);
    return true;
  });

  const masterMp3 = path.join(publicRoot, "audio", `${short}-master.mp3`);
  const srtFile = path.join(publicRoot, "subtitles", `${short}.srt`);

  const hasDataDir = fs.existsSync(epDir);
  const hasSrcDir = fs.existsSync(srcDir);
  const hasCueSheet = fs.existsSync(path.join(epDir, cueSheetFile));
  const hasMasterMp3 = fs.existsSync(masterMp3);
  const hasSrt = fs.existsSync(srtFile);
  const readinessScore = [hasDataDir, hasSrcDir, previewImages.length > 0, hasCueSheet, hasMasterMp3, hasSrt, videos.length > 0].filter(Boolean).length;

  return {
    id: epDirName,
    short,
    title: srcMeta.title ?? epDirName,
    description: String(override?.description ?? "").trim(),
    compName: srcMeta.compName,
    isStub: srcMeta.isStub,
    durationSec: srcMeta.durationSec !== null ? Number((srcMeta.durationSec + (cfg.intro_sec ?? 0) + (cfg.outro_sec ?? 0)).toFixed(1)) : null,
    hasDataDir,
    hasSrcDir,
    scenesCount,
    thumbnailRelPath,
    coverRelPath: thumbnailRelPath,
    previewImages,
    scenePreviews: previewImages.slice(0, 6),
    cueSheetFile,
    hasCueSheet,
    hasMasterMp3,
    hasSrt,
    qaProfile: override?.qa_profile ?? cfg.default_profile,
    overrideNote: override?.note ?? null,
    hashtags: Array.isArray(override?.hashtags) ? override.hashtags.map((t) => String(t).trim().replace(/^#+/, "")).filter(Boolean) : [],
    publishKit: normalizePublishKit(override?.publish_kit),
    videos,
    readinessPct: Math.round((readinessScore / 7) * 100),
  };
};

export const getProjectSummary = (slug, includeEpisodes = false) => {
  if (!isSafeSlug(slug)) return null;
  const projectDir = path.join(STUDIO_ROOT, "projects", slug);
  const cfgPath = path.join(projectDir, "project.config.json");
  if (!fs.existsSync(cfgPath)) return null;
  const cfg = readJson(cfgPath);
  if (!cfg) return null;

  const epIds = Array.isArray(cfg.episode_ids) ? cfg.episode_ids : [];
  const distDir = path.join(projectDir, cfg.paths?.dist ?? "dist_final");
  const distVideos = scanVideosInDir(projectDir, distDir, "dist_final");
  const episodes = epIds.map((id) => inspectEpisode(projectDir, cfg, id, distVideos));
  const auditDir = path.join(projectDir, cfg.paths?.audit ?? "audit");
  const studioAudit = readJson(path.join(auditDir, "studio_audit.json"), null);

  const renderedEpisodes = episodes.filter((e) => e.videos.length > 0).length;
  const readyAudioEpisodes = episodes.filter((e) => e.hasMasterMp3).length;
  const readySubsEpisodes = episodes.filter((e) => e.hasSrt).length;

  return {
    id: cfg.id ?? slug,
    slug,
    title: cfg.title ?? slug,
    seriesTitle: cfg.series_title ?? null,
    channelTitle: cfg.channel_title ?? null,
    language: cfg.language ?? "vi",
    category: cfg.category ?? null,
    videoType: cfg.video_type ?? null,
    status: cfg.status ?? "active",
    tags: Array.isArray(cfg.tags) ? cfg.tags : [],
    theme: cfg.theme,
    packs: Array.isArray(cfg.packs) ? cfg.packs : [],
    defaultProfile: cfg.default_profile,
    profiles: Array.isArray(cfg.profiles) ? cfg.profiles : [cfg.default_profile],
    introSec: cfg.intro_sec ?? 0,
    outroSec: cfg.outro_sec ?? 0,
    ttsVoice: cfg.tts_voice ?? null,
    subtitle: cfg.subtitle ?? null,
    watermark: cfg.watermark ?? null,
    channel: readChannelInfo(slug),
    stats: {
      totalEpisodes: episodes.length,
      renderedEpisodes,
      distVideos: distVideos.length,
      readyAudioEpisodes,
      readySubsEpisodes,
      auditProblems: studioAudit?.problems?.length ?? null,
    },
    ...(includeEpisodes ? { episodes, distVideos, config: cfg, studioAudit } : {}),
  };
};

export const listProjects = () => listProjectSlugs().map((slug) => getProjectSummary(slug, false)).filter(Boolean);

const ALLOWED_PATCH_FIELDS = new Set([
  "title",
  "series_title",
  "channel_title",
  "category",
  "video_type",
  "status",
  "tags",
  "theme",
  "default_profile",
  "profiles",
  "tts_voice",
  "subtitle",
  "watermark",
]);

export const patchProjectConfig = (slug, patch) => {
  if (!isSafeSlug(slug)) return { error: "Invalid project slug", status: 400 };
  const projectDir = path.join(STUDIO_ROOT, "projects", slug);
  const cfgPath = path.join(projectDir, "project.config.json");
  if (!fs.existsSync(cfgPath)) return { error: `Project '${slug}' not found`, status: 404 };
  const cfg = readJson(cfgPath);
  if (!cfg) return { error: "Failed to read project.config.json", status: 500 };

  const validStatuses = new Set(["active", "draft", "archived", "template"]);
  const next = { ...cfg };

  for (const [key, value] of Object.entries(patch ?? {})) {
    if (!ALLOWED_PATCH_FIELDS.has(key)) continue;
    if (key === "status" && !validStatuses.has(value)) {
      return { error: `Invalid status '${value}'`, status: 400 };
    }
    if (key === "watermark") {
      const watermark = cleanWatermark(value);
      if (watermark) next.watermark = watermark;
      else delete next.watermark;
      continue;
    }
    if (key === "tags") {
      if (!Array.isArray(value)) return { error: "tags must be an array", status: 400 };
      next.tags = value.map((v) => String(v).trim()).filter(Boolean).slice(0, 20);
      continue;
    }
    if (key === "profiles") {
      if (!Array.isArray(value) || value.length === 0) return { error: "profiles must be a non-empty array", status: 400 };
      next.profiles = value.map((v) => String(v).trim()).filter(Boolean);
      continue;
    }
    if (key === "category") {
      next.category = value ? String(value).trim() : null;
      continue;
    }
    if (key === "video_type") {
      next.video_type = value ? String(value).trim() : null;
      continue;
    }
    next[key] = value;
  }

  writeJson(cfgPath, next);
  return { data: getProjectSummary(slug, true) };
};

const parsePackContract = (packDir) => {
  const contractPath = path.join(packDir, "pack.contract.ts");
  if (!fs.existsSync(contractPath)) return null;
  const txt = fs.readFileSync(contractPath, "utf8");
  const idMatch = /id:\s*"([^"]+)"/.exec(txt);
  const versionMatch = /version:\s*"([^"]+)"/.exec(txt);
  const statusMatch = /status:\s*"([^"]+)"/.exec(txt);
  const descMatch = /description:\s*"([^"]+)"/.exec(txt);
  const compMatches = [...txt.matchAll(/\{\s*name:\s*"([^"]+)"\s*,\s*layer:\s*"([^"]+)"\s*,\s*description:\s*"([^"]*)"/g)];
  const readmePath = path.join(packDir, "README.md");

  return {
    id: idMatch?.[1] ?? path.basename(packDir),
    version: versionMatch?.[1] ?? "0.0.0",
    status: statusMatch?.[1] ?? "unknown",
    description: descMatch?.[1] ?? "",
    hasReadme: fs.existsSync(readmePath),
    hasDemo: fs.existsSync(path.join(path.dirname(readmePath), "demo.mp4")),
    components: compMatches.map((m) => ({ name: m[1], layer: m[2], description: m[3] })),
  };
};

const parseThemeMeta = (filePath) => {
  const txt = fs.readFileSync(filePath, "utf8");
  const idMatch = /id:\s*"([^"]+)"/.exec(txt);
  const nameMatch = /(?:label|name|description):\s*"([^"]+)"/.exec(txt);
  const colors = [...txt.matchAll(/(canvas|surface|ink|accent|gold|indigo|paper|primary|secondary|border):\s*"(#[0-9a-fA-F]{3,8})"/g)].map((m) => ({
    token: m[1],
    value: m[2],
  }));
  const seen = new Set();
  const swatches = colors.filter((c) => {
    if (seen.has(c.token)) return false;
    seen.add(c.token);
    return true;
  });
  return {
    id: idMatch?.[1] ?? path.basename(filePath, ".ts"),
    file: path.basename(filePath),
    label: nameMatch?.[1] ?? path.basename(filePath, ".ts"),
    swatches: swatches.slice(0, 8),
  };
};

export const getCatalog = () => {
  const packsDir = path.join(STUDIO_ROOT, "packs");
  const packs = fs.existsSync(packsDir)
    ? fs
        .readdirSync(packsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => parsePackContract(path.join(packsDir, d.name)))
        .filter(Boolean)
        .sort((a, b) => (a.status === "active" ? -1 : 1) - (b.status === "active" ? -1 : 1) || a.id.localeCompare(b.id))
    : [];

  const themesDir = path.join(STUDIO_ROOT, "themes");
  const themes = fs.existsSync(themesDir)
    ? fs
        .readdirSync(themesDir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.endsWith(".ts") && d.name !== "index.ts")
        .map((d) => parseThemeMeta(path.join(themesDir, d.name)))
        .sort((a, b) => a.id.localeCompare(b.id))
    : [];

  const profilesData = getQaProfiles();
  const profiles = Object.entries(profilesData.profiles ?? {}).map(([id, spec]) => ({
    id,
    ...spec,
  }));

  const categories = getEnrichedCategories();
  return { categories, packs, themes, profiles, profileAliases: profilesData.aliases ?? {} };
};

const CONTENT_STAGE_KEYS = new Set(["01_inbox", "02_research", "03_scripts", "04_ready"]);

const scanStageDir = (dir, channel) => {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.name !== ".gitkeep" && d.name !== "_template")
    .map((d) => {
      const full = path.join(dir, d.name);
      const stat = fs.statSync(full);
      const files = d.isDirectory() ? fs.readdirSync(full).filter((f) => !f.startsWith(".")) : [d.name];
      const item = d.isDirectory() ? readJson(path.join(full, "item.json"), null) : null;
      return {
        name: d.name,
        isDirectory: d.isDirectory(),
        files,
        modifiedAt: stat.mtime.toISOString(),
        channel,
        targetProject: item?.targetProject ?? null,
      };
    });
};

/** Content stages: legacy flat content/<stage>/ (channel=null) + per-channel content/<channel>/<stage>/. */
export const getContentPipeline = () => {
  const stages = [
    { key: "01_inbox", label: "Inbox / Brief thô" },
    { key: "02_research", label: "Research & Hook" },
    { key: "03_scripts", label: "Kịch bản" },
    { key: "04_ready", label: "Sẵn sàng sản xuất" },
  ];
  const contentDir = path.join(STUDIO_ROOT, "content");
  const channelDirs = fs.existsSync(contentDir)
    ? fs
        .readdirSync(contentDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !CONTENT_STAGE_KEYS.has(d.name) && isSafeSlug(d.name))
        .map((d) => d.name)
    : [];
  return stages.map((stage) => {
    const items = [
      ...scanStageDir(path.join(contentDir, stage.key), null),
      ...channelDirs.flatMap((ch) => scanStageDir(path.join(contentDir, ch, stage.key), ch)),
    ].sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
    return { ...stage, items };
  });
};

// --- Reference Lab: content/<channel>/02_research/<refId>/ produced by core/analyzer/deconstruct_ref.py
const refDir = (channel, refId) =>
  isSafeSlug(channel) && isSafeSlug(refId) ? path.join(STUDIO_ROOT, "content", channel, "02_research", refId) : null;

export const listReferenceRefs = () => {
  const contentDir = path.join(STUDIO_ROOT, "content");
  if (!fs.existsSync(contentDir)) return [];
  const refs = [];
  for (const ch of fs.readdirSync(contentDir, { withFileTypes: true })) {
    if (!ch.isDirectory() || !isSafeSlug(ch.name)) continue;
    const research = path.join(contentDir, ch.name, "02_research");
    if (!fs.existsSync(research)) continue;
    for (const d of fs.readdirSync(research, { withFileTypes: true })) {
      if (!d.isDirectory() || !isSafeSlug(d.name)) continue;
      const dir = path.join(research, d.name);
      const metrics = readJson(path.join(dir, "ref_metrics.json"));
      if (!metrics) continue;
      const bp = readJson(path.join(dir, "ref_blueprint.json"));
      const sheet = path.join(dir, "contact_sheet_ref.png");
      refs.push({
        channel: ch.name,
        refId: d.name,
        dir: toPosix(path.relative(STUDIO_ROOT, dir)),
        status: bp?.status ?? "template",
        hookType: bp?.hook_pattern?.type ?? null,
        beatCount: Array.isArray(bp?.beat_roles) ? bp.beat_roles.length : 0,
        durationMs: metrics.format?.durationMs ?? null,
        aspectRatio: metrics.format?.aspectRatio ?? null,
        fps: metrics.format?.fps ?? null,
        shotCount: Array.isArray(metrics.shots) ? metrics.shots.length : 0,
        cutsPerMin: metrics.pacing?.cutsPerMin ?? null,
        pacingTrend: metrics.pacing?.pacingTrend ?? null,
        integratedLufs: metrics.audio?.integratedLufs ?? null,
        truePeakDbtp: metrics.audio?.truePeakDbtp ?? null,
        analyzer: metrics.analyzer ?? {},
        hasContactSheet: fs.existsSync(sheet),
        modifiedAt: fs.statSync(path.join(dir, "ref_metrics.json")).mtime.toISOString(),
      });
    }
  }
  return refs.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
};

export const resolveRefContactSheet = (channel, refId) => {
  const dir = refDir(channel, refId);
  if (!dir) return null;
  const file = path.join(dir, "contact_sheet_ref.png");
  return fs.existsSync(file) ? file : null;
};
