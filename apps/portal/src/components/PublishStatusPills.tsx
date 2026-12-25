import React, { useEffect, useState } from "react";
import { api } from "../api/client";
import { DEFAULT_PUBLISH_KIT, PUBLISH_PLATFORM_META, PUBLISH_STATUS_CYCLE, PUBLISH_STATUS_OPTIONS } from "../constants/studio";
import type { PublishKitConfig, PublishPlatformKey, PublishStatus } from "../types/studio";

type PublishStatusPillsProps = {
  projectSlug: string;
  epId: string;
  epShort: string;
  publishKit?: PublishKitConfig;
  onUpdated?: (nextKit: PublishKitConfig) => void;
  onToast: (msg: string) => void;
};

const STATUS_LABEL_MAP: Record<PublishStatus, string> = Object.fromEntries(
  PUBLISH_STATUS_OPTIONS.map((o) => [o.value, o.label]),
) as Record<PublishStatus, string>;

export const PublishStatusPills: React.FC<PublishStatusPillsProps> = ({
  projectSlug,
  epId,
  epShort,
  publishKit,
  onUpdated,
  onToast,
}) => {
  const [localPlatforms, setLocalPlatforms] = useState(() => ({
    yt: { ...DEFAULT_PUBLISH_KIT.platforms.yt, ...(publishKit?.platforms?.yt ?? {}) },
    tt: { ...DEFAULT_PUBLISH_KIT.platforms.tt, ...(publishKit?.platforms?.tt ?? {}) },
    fb: { ...DEFAULT_PUBLISH_KIT.platforms.fb, ...(publishKit?.platforms?.fb ?? {}) },
  }));
  const [busyKey, setBusyKey] = useState<PublishPlatformKey | null>(null);

  useEffect(() => {
    setLocalPlatforms({
      yt: { ...DEFAULT_PUBLISH_KIT.platforms.yt, ...(publishKit?.platforms?.yt ?? {}) },
      tt: { ...DEFAULT_PUBLISH_KIT.platforms.tt, ...(publishKit?.platforms?.tt ?? {}) },
      fb: { ...DEFAULT_PUBLISH_KIT.platforms.fb, ...(publishKit?.platforms?.fb ?? {}) },
    });
  }, [publishKit]);

  const handleCycle = async (e: React.MouseEvent, key: PublishPlatformKey, label: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!projectSlug || busyKey) return;

    const current = localPlatforms[key];
    const nextStatus = PUBLISH_STATUS_CYCLE[current.status] ?? "todo";

    // Optimistic UI update
    const prevPlatforms = localPlatforms;
    setLocalPlatforms((prev) => ({
      ...prev,
      [key]: { ...prev[key], status: nextStatus },
    }));
    setBusyKey(key);

    try {
      const res = await api.patchEpisodeConfig(projectSlug, epId, {
        publish_kit: {
          platforms: {
            [key]: { status: nextStatus },
          },
        },
      });
      if (res.override?.publish_kit) {
        onUpdated?.(res.override.publish_kit);
      }
      onToast(`${epShort.toUpperCase()} · ${label}: ${STATUS_LABEL_MAP[nextStatus]}`);
    } catch (err) {
      setLocalPlatforms(prevPlatforms);
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="pub-pill-strip" onClick={(e) => e.stopPropagation()}>
      {PUBLISH_PLATFORM_META.map((plat) => {
        const st = localPlatforms[plat.key];
        const statusLabel = STATUS_LABEL_MAP[st.status] ?? st.status;
        const unpinnedAfterPublish = st.status === "published" && !st.pinned_done;
        const pinDetail =
          st.status === "published"
            ? st.pinned_done
              ? " • Đã ghim nguồn"
              : " • Chưa ghim nguồn"
            : st.status === "scheduled" && st.scheduled_at
              ? ` (${st.scheduled_at})`
              : "";
        const tooltip = `${plat.label}: ${statusLabel}${pinDetail} — Bấm để đổi trạng thái`;

        return (
          <button
            key={plat.key}
            type="button"
            className={`pub-pill pub-pill-${st.status}`}
            disabled={busyKey === plat.key}
            title={tooltip}
            aria-label={tooltip}
            onClick={(e) => void handleCycle(e, plat.key, plat.label)}
          >
            <span>{plat.short}</span>
            {unpinnedAfterPublish ? <span className="pub-unpinned-dot" aria-hidden="true" /> : null}
          </button>
        );
      })}
    </div>
  );
};
