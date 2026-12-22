import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { POLL_INTERVALS } from "../constants/api";
import type { CatalogData, ContentStage, JobRecord, OverviewData, VideoCategory } from "../types/studio";

export function useOverviewData() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [categories, setCategories] = useState<VideoCategory[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [content, setContent] = useState<ContentStage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      const [ov, cat, cats, jb, ct] = await Promise.all([
        api.getOverview(),
        api.getCatalog(),
        api.getCategories({ pageSize: 100 }),
        api.getJobs({ pageSize: 50 }),
        api.getContent(),
      ]);
      setOverview(ov);
      setCatalog(cat);
      setCategories(cats.allCategories ?? cats.categories);
      setJobs(jb.jobs);
      setContent(ct.stages);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    refreshAll();
    const timer = window.setInterval(async () => {
      try {
        const [jb, ov] = await Promise.all([api.getJobs({ pageSize: 50 }), api.getOverview()]);
        setJobs(jb.jobs);
        setOverview(ov);
      } catch {
        // ignore transient polling failure
      }
    }, POLL_INTERVALS.OVERVIEW_MS);
    return () => window.clearInterval(timer);
  }, [refreshAll]);

  return { overview, catalog, categories, jobs, content, error, refreshAll };
}
