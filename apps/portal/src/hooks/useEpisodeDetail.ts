import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import type { EpisodeFileType } from "../constants/studio";
import type { EpisodeFullDetail } from "../types/studio";

export function useEpisodeDetail(projectSlug: string, epId: string, onToast: (msg: string) => void) {
  const [detail, setDetail] = useState<EpisodeFullDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getEpisodeDetail(projectSlug, epId);
      setDetail(data);
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [projectSlug, epId, onToast]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveConfig = useCallback(
    async (patch: Record<string, unknown>) => {
      setSaving(true);
      try {
        const updated = await api.patchEpisodeConfig(projectSlug, epId, patch);
        setDetail((prev) => ({ ...updated, agentHistory: prev?.agentHistory ?? updated.agentHistory ?? [] }));
        onToast("Đã lưu tùy chỉnh riêng của tập video");
        return updated;
      } catch (err) {
        onToast(err instanceof Error ? err.message : String(err));
        return null;
      } finally {
        setSaving(false);
      }
    },
    [projectSlug, epId, onToast],
  );

  const saveFile = useCallback(
    async (fileType: EpisodeFileType, content: string) => {
      setSaving(true);
      try {
        const updated = await api.saveEpisodeFile(projectSlug, epId, fileType, content);
        setDetail((prev) => ({ ...updated, agentHistory: prev?.agentHistory ?? updated.agentHistory ?? [] }));
        onToast(`Đã lưu file (${fileType})`);
        return updated;
      } catch (err) {
        onToast(err instanceof Error ? err.message : String(err));
        return null;
      } finally {
        setSaving(false);
      }
    },
    [projectSlug, epId, onToast],
  );

  return { detail, setDetail, loading, saving, refresh, saveConfig, saveFile };
}
