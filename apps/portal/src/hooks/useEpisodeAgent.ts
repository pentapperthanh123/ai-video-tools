import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import type { AgentPromptEntry, AgentProviderInfo, EpisodeFullDetail } from "../types/studio";

export function useEpisodeAgent(
  projectSlug: string,
  epId: string,
  initialHistory: AgentPromptEntry[],
  onEpisodeUpdated: (next: EpisodeFullDetail) => void,
  onToast: (msg: string) => void,
  onConversationCompleted?: () => void,
) {
  const [providers, setProviders] = useState<AgentProviderInfo[]>([]);
  const [history, setHistory] = useState<AgentPromptEntry[]>(initialHistory);
  const [sending, setSending] = useState(false);
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    setHistory(initialHistory);
  }, [initialHistory]);

  useEffect(() => {
    api
      .getAgentStatus()
      .then((res) => setProviders(res.providers))
      .catch(() => setProviders([]));
  }, []);

  // Poll any running Antigravity conversation entries (including live transcript steps)
  useEffect(() => {
    const running = history.filter((h) => h.status === "running" && h.conversationId);
    if (running.length === 0) return;

    const timer = window.setInterval(async () => {
      let anyJustCompleted = false;
      for (const item of running) {
        if (!item.conversationId) continue;
        try {
          const { conversation } = await api.getAgentConversation(item.conversationId, projectSlug, epId);
          const isIdle = conversation.runState === "RUN_STATE_IDLE";
          if (isIdle) anyJustCompleted = true;
          setHistory((prev) =>
            prev.map((h) =>
              h.id === item.id
                ? {
                    ...h,
                    runState: conversation.runState,
                    status: isIdle ? "completed" : "running",
                    progress: conversation.progress ?? h.progress,
                    reply: conversation.reply || (conversation.progress?.currentFocus && !isIdle ? `Đang xử lý: ${conversation.progress.currentFocus}` : h.reply),
                  }
                : h,
            ),
          );
        } catch {
          // ignore transient poll error
        }
      }
      if (anyJustCompleted) {
        onConversationCompleted?.();
        onToast("Antigravity Agent đã hoàn tất chỉnh sửa tập video");
      }
    }, 2000);

    return () => window.clearInterval(timer);
  }, [history, projectSlug, epId, onConversationCompleted, onToast]);

  const sendPrompt = useCallback(
    async (prompt: string, provider: string, model?: string) => {
      setSending(true);
      try {
        const { entry } = await api.sendEpisodeAgentPrompt({ projectSlug, epId, prompt, provider, model });
        setHistory((prev) => [entry, ...prev]);
        if (entry.error) {
          onToast(`Agent lỗi: ${entry.error}`);
        } else {
          onToast(entry.status === "running" ? "Antigravity Agent đang xử lý trên tập này..." : "Đã nhận phản hồi từ Agent");
        }
        return entry;
      } catch (err) {
        onToast(err instanceof Error ? err.message : String(err));
        return null;
      } finally {
        setSending(false);
      }
    },
    [projectSlug, epId, onToast],
  );

  const applyPatch = useCallback(
    async (entryId: string, patch: Record<string, unknown>) => {
      setApplyingId(entryId);
      try {
        const updated = await api.applyAgentPatch({ projectSlug, epId, patch });
        onEpisodeUpdated(updated);
        onToast("Đã áp dụng đề xuất của Agent vào tập video");
        return updated;
      } catch (err) {
        onToast(err instanceof Error ? err.message : String(err));
        return null;
      } finally {
        setApplyingId(null);
      }
    },
    [projectSlug, epId, onEpisodeUpdated, onToast],
  );

  return { providers, history, sending, applyingId, sendPrompt, applyPatch };
}
