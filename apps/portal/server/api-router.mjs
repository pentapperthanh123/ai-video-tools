import {
  applyAgentPatchToEpisode,
  getAgentHistory,
  getAgentStatus,
  runEpisodeAgentPrompt,
  syncAntigravityConversation,
} from "./agent-service.mjs";
import { API_ROUTES, CATEGORY_LEVEL, EPISODE_FILTER, HTTP_METHOD, HTTP_STATUS, PAGINATION_DEFAULTS, PUBLISH_FILTER } from "./constants.mjs";
import { getEpisodeFullDetail, patchEpisodeConfig, saveEpisodeFile } from "./episode-service.mjs";
import { buildPublishDraftFromEpisode, exportEpisodeCover, rewritePublishDraftWithOllama } from "./publish-kit-service.mjs";
import { getJobActions, getJobRunner } from "./job-runner.mjs";
import { applyQueryPagination } from "./query.mjs";
import { isSafeSlug, readJsonBody, resolvePackDemo, resolveProjectMedia, sendJson, streamFileWithRange } from "./security.mjs";
import {
  applyVoice,
  cloneVoice,
  deleteVoice,
  getVoiceStatus,
  listVoices,
  speakPreview,
  startVoiceServer,
  stopVoiceServer,
  streamVoiceClip,
  updateVoice,
} from "./voice-service.mjs";
import { checkProvider, publicProviders, saveProviders } from "./llm/index.mjs";
import { directVoice } from "./voice-direction.mjs";
import { saveWatermarkImage } from "./watermark-service.mjs";
import { listProjectBgmTracks, resolveBgmFile, saveBgmUpload } from "./bgm-service.mjs";
import {
  collectDescendantCategoryIds,
  getCatalog,
  getCategories,
  getContentPipeline,
  getEnrichedCategories,
  getProjectSummary,
  getStudioConfig,
  listChannels,
  listReferenceRefs,
  resolveRefContactSheet,
  listProjects,
  patchProjectConfig,
  saveCategories,
  wouldCreateCategoryCycle,
} from "./workspace.mjs";

const matchRoute = (pathname, pattern) => {
  const rx = new RegExp(`^${pattern}$`);
  return rx.exec(pathname);
};

const matchPublishFilter = (ep, publishFilter) => {
  if (!publishFilter || publishFilter === PUBLISH_FILTER.ALL) return true;
  const p = ep.publishKit?.platforms;
  if (!p) {
    return publishFilter !== PUBLISH_FILTER.UNPINNED;
  }
  if (publishFilter === PUBLISH_FILTER.UNPUBLISHED_ANY) {
    return p.yt.status !== "published" || p.tt.status !== "published" || p.fb.status !== "published";
  }
  if (publishFilter === PUBLISH_FILTER.TODO_YT) return p.yt.status !== "published";
  if (publishFilter === PUBLISH_FILTER.TODO_TT) return p.tt.status !== "published";
  if (publishFilter === PUBLISH_FILTER.TODO_FB) return p.fb.status !== "published";
  if (publishFilter === PUBLISH_FILTER.UNPINNED) {
    return (
      (p.yt.status === "published" && !p.yt.pinned_done) ||
      (p.tt.status === "published" && !p.tt.pinned_done) ||
      (p.fb.status === "published" && !p.fb.pinned_done)
    );
  }
  return true;
};

/** Trang web khác không được dùng trình duyệt của người dùng để ra lệnh cho nhóm API này. */
const isCrossSite = (req) => {
  const origin = req.headers.origin;
  if (!origin) return false;
  try {
    return new URL(origin).host !== req.headers.host;
  } catch {
    return true;
  }
};

/** /api/voice/*: trả false nếu không khớp route nào. Lỗi có `status` được router đổi thành mã HTTP tương ứng. */
const handleVoiceRoute = async (req, res, method, pathname) => {
  if (method !== HTTP_METHOD.GET && method !== HTTP_METHOD.HEAD && isCrossSite(req)) {
    return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
  }
  const ok = (data, status = HTTP_STATUS.OK) => sendJson(res, status, data);
  const result = (r) => (r.error ? sendJson(res, r.status ?? HTTP_STATUS.BAD_REQUEST, { error: r.error }) : ok(r.data));
  const post = method === HTTP_METHOD.POST;
  if (method === HTTP_METHOD.GET && pathname === API_ROUTES.VOICE_STATUS) return ok(await getVoiceStatus());
  if (post && pathname === API_ROUTES.VOICE_START) return result(await startVoiceServer());
  if (post && pathname === API_ROUTES.VOICE_STOP) return ok(await stopVoiceServer());
  if (post && pathname === API_ROUTES.VOICE_APPLY) return result(await applyVoice(await readJsonBody(req)));
  if (post && pathname === API_ROUTES.VOICE_SPEECH) {
    await speakPreview(req, res, await readJsonBody(req));
    return true;
  }
  if (post && pathname === API_ROUTES.VOICE_DIRECT) return result(await directVoice(await readJsonBody(req)));
  if (method === HTTP_METHOD.GET && pathname === API_ROUTES.VOICES) return ok(await listVoices());
  if (post && pathname === API_ROUTES.VOICES) return ok(await cloneVoice(req), HTTP_STATUS.CREATED);
  let m = matchRoute(pathname, API_ROUTES.VOICE_CLIP);
  if (m && (method === HTTP_METHOD.GET || method === HTTP_METHOD.HEAD)) {
    await streamVoiceClip(req, res, m[1], m[2]);
    return true;
  }
  m = matchRoute(pathname, API_ROUTES.VOICE_BY_ID);
  if (m && method === HTTP_METHOD.PATCH) return ok(await updateVoice(m[1], await readJsonBody(req)));
  if (m && method === HTTP_METHOD.DELETE) return ok(await deleteVoice(m[1]));
  return false;
};

export const createPortalApiHandler = () => {
  const runner = getJobRunner();

  return async (req, res, next) => {
    const rawUrl = req.url ?? "/";
    const urlObj = new URL(rawUrl, "http://127.0.0.1");
    const pathname = decodeURIComponent(urlObj.pathname);
    const method = (req.method ?? "GET").toUpperCase();

    if (!pathname.startsWith(API_ROUTES.PREFIX)) {
      if (typeof next === "function") return next();
      return false;
    }

    try {
      // --- Overview
      if (method === HTTP_METHOD.GET && pathname === API_ROUTES.OVERVIEW) {
        const projects = listProjects();
        const catalog = getCatalog();
        const content = getContentPipeline();
        const studioConfig = getStudioConfig();
        return sendJson(res, HTTP_STATUS.OK, {
          studio: studioConfig,
          totals: {
            categories: catalog.categories.length,
            projects: projects.length,
            episodes: projects.reduce((sum, p) => sum + p.stats.totalEpisodes, 0),
            renderedEpisodes: projects.reduce((sum, p) => sum + p.stats.renderedEpisodes, 0),
            distVideos: projects.reduce((sum, p) => sum + p.stats.distVideos, 0),
            activePacks: catalog.packs.filter((p) => p.status === "active").length,
            totalPacks: catalog.packs.length,
            contentItems: content.reduce((sum, s) => sum + s.items.length, 0),
          },
          jobsSummary: runner.summary(),
          recentJobs: runner.listJobs().slice(0, 6),
          categories: getEnrichedCategories(projects),
          projects,
        });
      }

      // --- Catalog
      if (method === HTTP_METHOD.GET && pathname === API_ROUTES.CATALOG) {
        return sendJson(res, HTTP_STATUS.OK, getCatalog());
      }

      // --- Pack demo video streaming (packs/<packId>/demo.mp4)
      let packDemoMatch = matchRoute(pathname, "/api/packs/([a-z0-9_-]+)/demo");
      if (packDemoMatch && (method === HTTP_METHOD.GET || method === HTTP_METHOD.HEAD)) {
        const packId = packDemoMatch[1];
        if (!isSafeSlug(packId)) return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: "Invalid pack id" });
        const demoFile = resolvePackDemo(packId);
        if (!demoFile) return sendJson(res, HTTP_STATUS.NOT_FOUND, { error: `Pack '${packId}' chưa có video demo` });
        return streamFileWithRange(req, res, demoFile);
      }

      // --- Categories CRUD
      if (method === HTTP_METHOD.GET && pathname === API_ROUTES.CATEGORIES) {
        const allCategories = getEnrichedCategories();
        const sp = urlObj.searchParams;
        const parentId = sp.get("parentId");
        const profileFilter = sp.get("profile");
        const themeFilter = sp.get("theme");
        const levelFilter = sp.get("level");

        const result = applyQueryPagination(allCategories, sp, {
          pageSize: PAGINATION_DEFAULTS.CATEGORIES_PAGE_SIZE,
          searchFields: ["id", "label", "description"],
          predicates: [
            parentId ? (c) => (parentId === "__root__" ? !c.parent_id : c.parent_id === parentId) : null,
            profileFilter && profileFilter !== "all" ? (c) => c.default_profile === profileFilter : null,
            themeFilter && themeFilter !== "all" ? (c) => c.default_theme === themeFilter : null,
            levelFilter === CATEGORY_LEVEL.ROOT ? (c) => !c.parent_id : levelFilter === CATEGORY_LEVEL.CHILD ? (c) => Boolean(c.parent_id) : null,
          ],
        });
        return sendJson(res, HTTP_STATUS.OK, {
          categories: result.items,
          allCategories,
          pagination: result.pagination,
        });
      }

      if (method === HTTP_METHOD.POST && pathname === API_ROUTES.CATEGORIES) {
        const body = await readJsonBody(req);
        const id = String(body.id ?? "").trim();
        const label = String(body.label ?? "").trim();
        const parentId = body.parent_id ? String(body.parent_id).trim() : null;
        if (!isSafeSlug(id)) return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: "ID danh mục chỉ gồm chữ thường, số, gạch ngang hoặc gạch dưới" });
        if (!label) return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: "Cần nhập tên danh mục" });
        const list = getCategories();
        if (list.some((c) => c.id === id)) return sendJson(res, HTTP_STATUS.CONFLICT, { error: `Danh mục '${id}' đã tồn tại` });
        if (parentId && !list.some((c) => c.id === parentId)) {
          return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: `Danh mục cha '${parentId}' không tồn tại` });
        }
        const entry = {
          id,
          parent_id: parentId,
          label,
          description: String(body.description ?? "").trim(),
          color: /^#[0-9a-fA-F]{3,8}$/.test(String(body.color ?? "")) ? String(body.color) : "#64748b",
          icon: String(body.icon ?? "folder").trim() || "folder",
          default_profile: String(body.default_profile ?? "tiktok_9x16").trim(),
          default_theme: String(body.default_theme ?? "editorial-light").trim(),
          default_packs: Array.isArray(body.default_packs) ? body.default_packs.map(String).filter(Boolean) : [],
          default_tts_voice: body.default_tts_voice ? String(body.default_tts_voice).trim() : null,
          default_subtitle: body.default_subtitle ?? null,
          order: Number.isFinite(Number(body.order)) ? Number(body.order) : list.length + 1,
          ...(/^blueprints\/[a-z0-9_-]+$/.test(String(body.blueprintPath ?? "")) ? { blueprintPath: String(body.blueprintPath) } : {}),
        };
        list.push(entry);
        saveCategories(list);
        return sendJson(res, HTTP_STATUS.CREATED, { category: entry });
      }

      let m = matchRoute(pathname, API_ROUTES.CATEGORY_BY_ID);
      if (m && method === HTTP_METHOD.PUT) {
        const id = m[1];
        const body = await readJsonBody(req);
        const list = getCategories();
        const idx = list.findIndex((c) => c.id === id);
        if (idx === -1) return sendJson(res, HTTP_STATUS.NOT_FOUND, { error: `Không tìm thấy danh mục '${id}'` });
        const cur = list[idx];
        const nextParentId = body.parent_id !== undefined ? (body.parent_id ? String(body.parent_id).trim() : null) : (cur.parent_id ?? null);
        if (nextParentId && !list.some((c) => c.id === nextParentId)) {
          return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: `Danh mục cha '${nextParentId}' không tồn tại` });
        }
        if (wouldCreateCategoryCycle(list, id, nextParentId)) {
          return sendJson(res, HTTP_STATUS.BAD_REQUEST, { error: "Không thể chọn danh mục con/chính nó làm danh mục cha (tạo vòng lặp)" });
        }
        const updated = {
          ...cur,
          parent_id: nextParentId,
          label: body.label !== undefined ? String(body.label).trim() || cur.label : cur.label,
          description: body.description !== undefined ? String(body.description).trim() : cur.description,
          color: body.color && /^#[0-9a-fA-F]{3,8}$/.test(String(body.color)) ? String(body.color) : cur.color,
          icon: body.icon !== undefined ? String(body.icon).trim() || cur.icon : cur.icon,
          default_profile: body.default_profile !== undefined ? String(body.default_profile).trim() : cur.default_profile,
          default_theme: body.default_theme !== undefined ? String(body.default_theme).trim() : cur.default_theme,
          default_packs: Array.isArray(body.default_packs) ? body.default_packs.map(String).filter(Boolean) : cur.default_packs,
          default_tts_voice: body.default_tts_voice !== undefined ? (body.default_tts_voice ? String(body.default_tts_voice).trim() : null) : cur.default_tts_voice,
          default_subtitle: body.default_subtitle !== undefined ? body.default_subtitle : cur.default_subtitle,
          order: body.order !== undefined && Number.isFinite(Number(body.order)) ? Number(body.order) : cur.order,
          ...(/^blueprints\/[a-z0-9_-]+$/.test(String(body.blueprintPath ?? "")) ? { blueprintPath: String(body.blueprintPath) } : {}),
        };
        list[idx] = updated;
        saveCategories(list);
        return sendJson(res, HTTP_STATUS.OK, { category: updated });
      }

      const mCatEps = matchRoute(pathname, API_ROUTES.CATEGORY_EPISODES);
      if (mCatEps && method === HTTP_METHOD.GET) {
        const id = mCatEps[1];
        const categories = getCategories();
        if (!categories.some((c) => c.id === id)) {
          return sendJson(res, HTTP_STATUS.NOT_FOUND, { error: `Không tìm thấy danh mục '${id}'` });
        }
        const subtreeIds = collectDescendantCategoryIds(categories, id);
        const memberProjects = listProjects().filter((p) => p.category && subtreeIds.has(p.category));
        const allEps = [];
        for (const proj of memberProjects) {
          const detail = getProjectSummary(proj.slug, true);
          if (!detail) continue;
          for (const ep of detail.episodes) {
            allEps.push({
              ...ep,
              projectSlug: detail.slug,
              projectTitle: detail.title,
              categoryId: detail.category,
            });
          }
        }
        const sp = urlObj.searchParams;
        const epFilter = sp.get("filter") ?? EPISODE_FILTER.ALL;
        const publishFilter = sp.get("publishFilter") ?? PUBLISH_FILTER.ALL;
        const projFilter = sp.get("project") ?? "all";
        const result = applyQueryPagination(allEps, sp, {
          pageSize: PAGINATION_DEFAULTS.EPISODES_PAGE_SIZE,
          searchFields: ["id", "short", "title", "description", "compName", "projectSlug"],
          predicates: [
            projFilter !== "all" ? (ep) => ep.projectSlug === projFilter : null,
            epFilter === EPISODE_FILTER.READY ? (ep) => !ep.isStub : null,
            epFilter === EPISODE_FILTER.STUB ? (ep) => ep.isStub : null,
            epFilter === EPISODE_FILTER.HAS_MP4 ? (ep) => ep.videos.length > 0 : null,
            epFilter === EPISODE_FILTER.HAS_PREVIEW ? (ep) => Boolean(ep.thumbnailRelPath) : null,
            Object.values(PUBLISH_FILTER).includes(epFilter) && epFilter !== PUBLISH_FILTER.ALL ? (ep) => matchPublishFilter(ep, epFilter) : null,
            publishFilter !== PUBLISH_FILTER.ALL ? (ep) => matchPublishFilter(ep, publishFilter) : null,
          ],
        });
        return sendJson(res, HTTP_STATUS.OK, { episodes: result.items, pagination: result.pagination });
      }

      const mApply = matchRoute(pathname, API_ROUTES.CATEGORY_APPLY_DEFAULTS);
      if (mApply && method === HTTP_METHOD.POST) {
        const id = mApply[1];
        const categories = getCategories();
        const cat = categories.find((c) => c.id === id);
        if (!cat) return sendJson(res, HTTP_STATUS.NOT_FOUND, { error: `Không tìm thấy danh mục '${id}'` });
        const subtreeIds = collectDescendantCategoryIds(categories, id);
        const projects = listProjects().filter((p) => p.category && subtreeIds.has(p.category));
        const updatedSlugs = [];
        for (const p of projects) {
          const patch = {
            default_profile: cat.default_profile,
            theme: cat.default_theme,
            ...(cat.default_tts_voice ? { tts_voice: cat.default_tts_voice } : {}),
            ...(cat.default_subtitle ? { subtitle: cat.default_subtitle } : {}),
          };
          const resPatch = patchProjectConfig(p.slug, patch);
          if (!resPatch.error) updatedSlugs.push(p.slug);
        }
        return sendJson(res, HTTP_STATUS.OK, { appliedTo: updatedSlugs });
      }

      if (m && method === HTTP_METHOD.DELETE) {
        const id = m[1];
        const list = getCategories();
        const children = list.filter((c) => c.parent_id === id).map((c) => c.label);
        if (children.length > 0) {
          return sendJson(res, HTTP_STATUS.CONFLICT, { error: `Không thể xóa vì còn danh mục con: ${children.join(", ")}` });
        }
        const projects = listProjects();
        const usedBy = projects.filter((p) => p.category === id).map((p) => p.slug);
        if (usedBy.length > 0) {
          return sendJson(res, HTTP_STATUS.CONFLICT, { error: `Danh mục đang được dùng bởi: ${usedBy.join(", ")}` });
        }
        const nextList = list.filter((c) => c.id !== id);
        if (nextList.length === list.length) return sendJson(res, HTTP_STATUS.NOT_FOUND, { error: `Không tìm thấy danh mục '${id}'` });
        saveCategories(nextList);
        return sendJson(res, HTTP_STATUS.OK, { deleted: id });
      }

      const mEpDetail = matchRoute(pathname, API_ROUTES.PROJECT_EPISODE_DETAIL);
      if (mEpDetail && method === HTTP_METHOD.GET) {
        const resEp = getEpisodeFullDetail(mEpDetail[1], mEpDetail[2]);
        if (resEp.error) return sendJson(res, resEp.status ?? HTTP_STATUS.BAD_REQUEST, { error: resEp.error });
        const history = getAgentHistory(resEp.data.project.slug, resEp.data.episode.id);
        return sendJson(res, HTTP_STATUS.OK, { ...resEp.data, agentHistory: history });
      }
      if (mEpDetail && method === HTTP_METHOD.PATCH) {
        const body = await readJsonBody(req);
        const resEp = patchEpisodeConfig(mEpDetail[1], mEpDetail[2], body);
        if (resEp.error) return sendJson(res, resEp.status ?? HTTP_STATUS.BAD_REQUEST, { error: resEp.error });
        return sendJson(res, HTTP_STATUS.OK, resEp.data);
      }

      const mEpFile = matchRoute(pathname, API_ROUTES.PROJECT_EPISODE_FILE);
      if (mEpFile && method === HTTP_METHOD.PUT) {
        const body = await readJsonBody(req, 4 * 1024 * 1024);
        const resFile = saveEpisodeFile(mEpFile[1], mEpFile[2], String(body.fileType ?? ""), body.content);
        if (resFile.error) return sendJson(res, resFile.status ?? HTTP_STATUS.BAD_REQUEST, { error: resFile.error });
        return sendJson(res, HTTP_STATUS.OK, resFile.data);
      }

      const mEpCover = matchRoute(pathname, API_ROUTES.PROJECT_EPISODE_EXPORT_COVER);
      if (mEpCover && method === HTTP_METHOD.POST) {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        const body = await readJsonBody(req);
        const resCover = await exportEpisodeCover(mEpCover[1], mEpCover[2], body);
        if (resCover.error) return sendJson(res, resCover.status ?? HTTP_STATUS.BAD_REQUEST, { error: resCover.error });
        return sendJson(res, HTTP_STATUS.OK, resCover.data);
      }

      const mEpDraft = matchRoute(pathname, API_ROUTES.PROJECT_EPISODE_PUBLISH_DRAFT);
      if (mEpDraft && method === HTTP_METHOD.POST) {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        const resDraft = buildPublishDraftFromEpisode(mEpDraft[1], mEpDraft[2]);
        if (resDraft.error) return sendJson(res, resDraft.status ?? HTTP_STATUS.BAD_REQUEST, { error: resDraft.error });
        return sendJson(res, HTTP_STATUS.OK, resDraft.data);
      }

      const mEpRewrite = matchRoute(pathname, API_ROUTES.PROJECT_EPISODE_PUBLISH_REWRITE);
      if (mEpRewrite && method === HTTP_METHOD.POST) {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        const body = await readJsonBody(req);
        const resRewrite = await rewritePublishDraftWithOllama(mEpRewrite[1], mEpRewrite[2], body);
        if (resRewrite.error) return sendJson(res, resRewrite.status ?? HTTP_STATUS.BAD_REQUEST, { error: resRewrite.error });
        return sendJson(res, HTTP_STATUS.OK, resRewrite.data);
      }

      // --- Giọng đọc (apps/voice)
      if (pathname.startsWith("/api/voice/")) {
        const handled = await handleVoiceRoute(req, res, method, pathname);
        if (handled !== false) return handled;
      }

      const mWatermark = matchRoute(pathname, API_ROUTES.PROJECT_WATERMARK_IMAGE);
      if (mWatermark && method === HTTP_METHOD.POST) {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        return sendJson(res, HTTP_STATUS.CREATED, await saveWatermarkImage(mWatermark[1], req));
      }

      // --- Nhà cung cấp AI và API key (server/llm)
      if (pathname.startsWith("/api/llm/")) {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        if (method === HTTP_METHOD.GET && pathname === API_ROUTES.LLM_PROVIDERS) return sendJson(res, HTTP_STATUS.OK, publicProviders());
        if (method === HTTP_METHOD.PUT && pathname === API_ROUTES.LLM_PROVIDERS) return sendJson(res, HTTP_STATUS.OK, saveProviders((await readJsonBody(req)).providers));
        const mCheck = matchRoute(pathname, API_ROUTES.LLM_PROVIDER_CHECK);
        if (mCheck && method === HTTP_METHOD.POST) return sendJson(res, HTTP_STATUS.OK, await checkProvider(mCheck[1]));
      }

      // --- Agent per-video prompt & capabilities
      if (method === HTTP_METHOD.GET && pathname === API_ROUTES.AGENT_STATUS) {
        return sendJson(res, HTTP_STATUS.OK, await getAgentStatus());
      }
      if (method === HTTP_METHOD.POST && pathname === API_ROUTES.AGENT_PROMPT) {
        const body = await readJsonBody(req);
        const resPrompt = await runEpisodeAgentPrompt({
          projectSlug: String(body.projectSlug ?? ""),
          epId: String(body.epId ?? ""),
          prompt: body.prompt,
          provider: String(body.provider ?? ""),
          model: body.model ? String(body.model) : undefined,
        });
        if (resPrompt.error) return sendJson(res, resPrompt.status ?? HTTP_STATUS.BAD_REQUEST, { error: resPrompt.error });
        return sendJson(res, HTTP_STATUS.OK, { entry: resPrompt.data });
      }
      if (method === HTTP_METHOD.POST && pathname === API_ROUTES.AGENT_APPLY) {
        const body = await readJsonBody(req);
        const resApply = applyAgentPatchToEpisode({
          projectSlug: String(body.projectSlug ?? ""),
          epId: String(body.epId ?? ""),
          patch: body.patch,
        });
        if (resApply.error) return sendJson(res, resApply.status ?? HTTP_STATUS.BAD_REQUEST, { error: resApply.error });
        return sendJson(res, HTTP_STATUS.OK, resApply.data);
      }
      const mAgentConv = matchRoute(pathname, API_ROUTES.AGENT_CONVERSATION);
      if (mAgentConv && method === HTTP_METHOD.GET) {
        const sp = urlObj.searchParams;
        const resConv = await syncAntigravityConversation(mAgentConv[1], sp.get("projectSlug"), sp.get("epId"));
        if (resConv.error) return sendJson(res, resConv.status ?? HTTP_STATUS.BAD_REQUEST, { error: resConv.error });
        return sendJson(res, HTTP_STATUS.OK, { conversation: resConv.data });
      }

      // --- Projects (supports filter, recursive category & pagination)
      if (method === "GET" && pathname === "/api/projects") {
        const sp = urlObj.searchParams;
        const catFilter = sp.get("category");
        const recursive = sp.get("recursive") !== "false";
        const statusFilter = sp.get("status");
        const typeFilter = sp.get("videoType");

        let allowedCats = null;
        if (catFilter && catFilter !== "all") {
          if (recursive) {
            allowedCats = collectDescendantCategoryIds(getCategories(), catFilter);
          } else {
            allowedCats = new Set([catFilter]);
          }
        }

        const result = applyQueryPagination(listProjects(), sp, {
          pageSize: 12,
          searchFields: ["slug", "title", "channelTitle", "seriesTitle", "tags"],
          predicates: [
            allowedCats ? (p) => Boolean(p.category && allowedCats.has(p.category)) : null,
            statusFilter && statusFilter !== "all" ? (p) => p.status === statusFilter : null,
            typeFilter && typeFilter !== "all" ? (p) => (p.videoType ?? "") === typeFilter : null,
          ],
        });
        return sendJson(res, 200, { projects: result.items, pagination: result.pagination });
      }

      let mEp = matchRoute(pathname, "/api/projects/([a-z0-9_-]+)/episodes");
      if (mEp && method === "GET") {
        const detail = getProjectSummary(mEp[1], true);
        if (!detail) return sendJson(res, 404, { error: `Project '${mEp[1]}' không tồn tại` });
        const sp = urlObj.searchParams;
        const epFilter = sp.get("filter") ?? "all";
        const publishFilter = sp.get("publishFilter") ?? PUBLISH_FILTER.ALL;
        const result = applyQueryPagination(detail.episodes, sp, {
          pageSize: 12,
          searchFields: ["id", "short", "title", "description", "compName"],
          predicates: [
            epFilter === "ready" ? (ep) => !ep.isStub : null,
            epFilter === "stub" ? (ep) => ep.isStub : null,
            epFilter === "has_mp4" ? (ep) => ep.videos.length > 0 : null,
            epFilter === "has_preview" ? (ep) => Boolean(ep.thumbnailRelPath) : null,
            publishFilter !== PUBLISH_FILTER.ALL ? (ep) => matchPublishFilter(ep, publishFilter) : null,
          ],
        });
        return sendJson(res, 200, { episodes: result.items, pagination: result.pagination });
      }

      m = matchRoute(pathname, "/api/projects/([a-z0-9_-]+)");
      if (m && method === "GET") {
        const detail = getProjectSummary(m[1], true);
        if (!detail) return sendJson(res, 404, { error: `Project '${m[1]}' không tồn tại` });
        return sendJson(res, 200, { project: detail });
      }
      if (m && method === "PATCH") {
        const body = await readJsonBody(req);
        const result = patchProjectConfig(m[1], body);
        if (result.error) return sendJson(res, result.status ?? 400, { error: result.error });
        return sendJson(res, 200, { project: result.data });
      }

      // --- Channels (channel.manifest.json, incl. archived under channels/_archived/)
      if (method === "GET" && pathname === "/api/channels") {
        return sendJson(res, 200, { channels: listChannels() });
      }

      // --- Reference Lab (core/analyzer outputs under content/<channel>/02_research/<refId>/)
      if (method === "GET" && pathname === "/api/refs") {
        return sendJson(res, 200, { refs: listReferenceRefs() });
      }
      m = matchRoute(pathname, "/api/refs/([a-z0-9_-]+)/([a-z0-9_-]+)/contact-sheet");
      if (m && (method === "GET" || method === "HEAD")) {
        const filePath = resolveRefContactSheet(m[1], m[2]);
        if (!filePath) return sendJson(res, 404, { error: "Contact sheet not found" });
        return streamFileWithRange(req, res, filePath);
      }

      // --- Content pipeline
      if (method === "GET" && pathname === "/api/content") {
        return sendJson(res, 200, { stages: getContentPipeline() });
      }

      // --- Jobs
      if (method === "GET" && pathname === "/api/jobs/actions") {
        return sendJson(res, 200, { actions: getJobActions() });
      }
      if (method === "GET" && pathname === "/api/jobs") {
        const sp = urlObj.searchParams;
        const statusFilter = sp.get("status");
        const actionFilter = sp.get("action");
        const projectFilter = sp.get("project");
        const result = applyQueryPagination(runner.listJobs(), sp, {
          pageSize: 15,
          searchFields: ["id", "action", "label", "project", "ep", "profile"],
          predicates: [
            statusFilter && statusFilter !== "all" ? (j) => j.status === statusFilter : null,
            actionFilter && actionFilter !== "all" ? (j) => j.action === actionFilter : null,
            projectFilter && projectFilter !== "all" ? (j) => (j.project ?? "") === projectFilter : null,
          ],
        });
        return sendJson(res, 200, { jobs: result.items, summary: runner.summary(), pagination: result.pagination });
      }
      if (method === "POST" && pathname === "/api/jobs") {
        const body = await readJsonBody(req);
        const result = runner.enqueue(body);
        if (result.error) return sendJson(res, result.status ?? 400, { error: result.error });
        return sendJson(res, 202, { job: result.data });
      }

      m = matchRoute(pathname, "/api/jobs/([a-zA-Z0-9_-]+)/cancel");
      if (m && method === "POST") {
        const result = runner.cancel(m[1]);
        if (result.error) return sendJson(res, result.status ?? 400, { error: result.error });
        return sendJson(res, 200, { job: result.data });
      }

      m = matchRoute(pathname, "/api/jobs/([a-zA-Z0-9_-]+)");
      if (m && method === "GET") {
        const job = runner.getJob(m[1]);
        if (!job) return sendJson(res, 404, { error: "Không tìm thấy job" });
        return sendJson(res, 200, { job });
      }

      // --- Project BGM library, preview streaming & custom upload
      m = matchRoute(pathname, "/api/projects/([a-z0-9_-]+)/bgm");
      if (m && method === "GET") {
        return sendJson(res, 200, { tracks: listProjectBgmTracks(m[1]) });
      }
      m = matchRoute(pathname, "/api/projects/([a-z0-9_-]+)/bgm/upload");
      if (m && method === "POST") {
        if (isCrossSite(req)) return sendJson(res, 403, { error: "Yêu cầu đến từ trang khác, đã chặn." });
        const rawName = urlObj.searchParams.get("filename") || req.headers["x-filename"] || "custom-bgm.mp3";
        const track = await saveBgmUpload(m[1], req, rawName);
        return sendJson(res, HTTP_STATUS.CREATED, { track });
      }
      m = matchRoute(pathname, "/api/projects/([a-z0-9_-]+)/bgm/file/(.+)");
      if (m && (method === "GET" || method === "HEAD")) {
        const filePath = resolveBgmFile(m[1], m[2]);
        if (!filePath) return sendJson(res, 404, { error: "BGM file not found" });
        return streamFileWithRange(req, res, filePath);
      }

      // --- Safe media streaming
      m = matchRoute(pathname, "/api/media/([a-z0-9_-]+)/(.+)");
      if (m && (method === "GET" || method === "HEAD")) {
        const filePath = resolveProjectMedia(m[1], m[2]);
        if (!filePath) return sendJson(res, 404, { error: "Media file not found" });
        if (urlObj.searchParams.get("download") === "1") {
          const baseName = filePath.replace(/\\/g, "/").split("/").pop() || "download";
          res.setHeader("Content-Disposition", `attachment; filename="${baseName.replace(/[^a-zA-Z0-9._-]/g, "_")}"`);
        }
        return streamFileWithRange(req, res, filePath);
      }

      return sendJson(res, 404, { error: `Unknown API route: ${method} ${pathname}` });
    } catch (err) {
      if (res.headersSent) return res.destroy();
      return sendJson(res, Number.isInteger(err?.status) ? err.status : 500, { error: err instanceof Error ? err.message : String(err) });
    }
  };
};
