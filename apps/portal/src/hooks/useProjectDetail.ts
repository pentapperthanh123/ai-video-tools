import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import type { ProjectDetail } from "../types/studio";

export function useProjectDetail(slug: string, onError: (msg: string) => void) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { project: detail } = await api.getProject(slug);
      setProject(detail);
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [slug, onError]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateProject = useCallback(
    async (patch: Record<string, unknown>) => {
      const { project: updated } = await api.patchProject(slug, patch);
      setProject(updated);
      return updated;
    },
    [slug],
  );

  return { project, loading, refresh, updateProject };
}
