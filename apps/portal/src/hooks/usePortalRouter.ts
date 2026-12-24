import { useCallback, useEffect, useState } from "react";
import { ROUTES, ROUTE_PATHS } from "../constants/routes";
import type { RouteKey } from "../types/studio";

export type PortalLocation = {
  route: RouteKey;
  categoryId: string | null;
  projectSlug: string | null;
  episodeId: string | null;
};

export const parsePathname = (pathname: string): PortalLocation => {
  const clean = pathname.replace(/\/+$/, "") || "/";

  if (clean === "/") {
    return { route: ROUTES.DASHBOARD, categoryId: null, projectSlug: null, episodeId: null };
  }
  if (clean === ROUTE_PATHS.CATEGORIES) {
    return { route: ROUTES.CATEGORIES, categoryId: null, projectSlug: null, episodeId: null };
  }
  const catMatch = /^\/categories\/([^/]+)$/.exec(clean);
  if (catMatch) {
    return { route: ROUTES.CATEGORY_DETAIL, categoryId: decodeURIComponent(catMatch[1]), projectSlug: null, episodeId: null };
  }
  if (clean === ROUTE_PATHS.PROJECTS) {
    return { route: ROUTES.PROJECTS, categoryId: null, projectSlug: null, episodeId: null };
  }
  const epMatch = /^\/projects\/([^/]+)\/episodes\/([^/]+)$/.exec(clean);
  if (epMatch) {
    return {
      route: ROUTES.EPISODE_DETAIL,
      categoryId: null,
      projectSlug: decodeURIComponent(epMatch[1]),
      episodeId: decodeURIComponent(epMatch[2]),
    };
  }
  const projMatch = /^\/projects\/([^/]+)$/.exec(clean);
  if (projMatch) {
    return { route: ROUTES.PROJECT_DETAIL, categoryId: null, projectSlug: decodeURIComponent(projMatch[1]), episodeId: null };
  }
  if (clean === ROUTE_PATHS.VIDEO_TYPES) {
    return { route: ROUTES.VIDEO_TYPES, categoryId: null, projectSlug: null, episodeId: null };
  }
  if (clean === ROUTE_PATHS.VOICES) {
    return { route: ROUTES.VOICES, categoryId: null, projectSlug: null, episodeId: null };
  }
  if (clean === ROUTE_PATHS.JOBS) {
    return { route: ROUTES.JOBS, categoryId: null, projectSlug: null, episodeId: null };
  }
  if (clean === ROUTE_PATHS.CONTENT) {
    return { route: ROUTES.CONTENT, categoryId: null, projectSlug: null, episodeId: null };
  }

  return { route: ROUTES.DASHBOARD, categoryId: null, projectSlug: null, episodeId: null };
};

export const buildPathForLocation = (loc: PortalLocation): string => {
  switch (loc.route) {
    case ROUTES.CATEGORIES:
      return ROUTE_PATHS.CATEGORIES;
    case ROUTES.CATEGORY_DETAIL:
      return loc.categoryId ? `${ROUTE_PATHS.CATEGORIES}/${encodeURIComponent(loc.categoryId)}` : ROUTE_PATHS.CATEGORIES;
    case ROUTES.PROJECTS:
      return ROUTE_PATHS.PROJECTS;
    case ROUTES.PROJECT_DETAIL:
      return loc.projectSlug ? `${ROUTE_PATHS.PROJECTS}/${encodeURIComponent(loc.projectSlug)}` : ROUTE_PATHS.PROJECTS;
    case ROUTES.EPISODE_DETAIL:
      return loc.projectSlug && loc.episodeId
        ? `${ROUTE_PATHS.PROJECTS}/${encodeURIComponent(loc.projectSlug)}/episodes/${encodeURIComponent(loc.episodeId)}`
        : ROUTE_PATHS.PROJECTS;
    case ROUTES.VIDEO_TYPES:
      return ROUTE_PATHS.VIDEO_TYPES;
    case ROUTES.VOICES:
      return ROUTE_PATHS.VOICES;
    case ROUTES.JOBS:
      return ROUTE_PATHS.JOBS;
    case ROUTES.CONTENT:
      return ROUTE_PATHS.CONTENT;
    case ROUTES.DASHBOARD:
    default:
      return ROUTE_PATHS.DASHBOARD;
  }
};

export function usePortalRouter() {
  const [location, setLocation] = useState<PortalLocation>(() => parsePathname(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setLocation(parsePathname(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigateTo = useCallback((next: PortalLocation) => {
    const nextPath = buildPathForLocation(next);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, "", nextPath);
    }
    setLocation(next);
  }, []);

  const navigateRoute = useCallback(
    (route: RouteKey) => {
      navigateTo({
        route,
        categoryId: null,
        projectSlug: null,
        episodeId: null,
      });
    },
    [navigateTo],
  );

  const openCategory = useCallback(
    (categoryId: string) => {
      navigateTo({ route: ROUTES.CATEGORY_DETAIL, categoryId, projectSlug: null, episodeId: null });
    },
    [navigateTo],
  );

  const openProject = useCallback(
    (projectSlug: string) => {
      navigateTo({ route: ROUTES.PROJECT_DETAIL, categoryId: null, projectSlug, episodeId: null });
    },
    [navigateTo],
  );

  const openEpisode = useCallback(
    (projectSlug: string, episodeId: string) => {
      navigateTo({ route: ROUTES.EPISODE_DETAIL, categoryId: null, projectSlug, episodeId });
    },
    [navigateTo],
  );

  return { location, navigateRoute, openCategory, openProject, openEpisode };
}

export function useUrlSearchParam(key: string, defaultValue: string) {
  const [value, setValue] = useState<string>(() => {
    const sp = new URLSearchParams(window.location.search);
    return sp.get(key) || defaultValue;
  });

  const update = useCallback(
    (next: string) => {
      setValue(next);
      const url = new URL(window.location.href);
      if (next === defaultValue || !next) {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, next);
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}`);
    },
    [key, defaultValue],
  );

  return [value, update] as const;
}
