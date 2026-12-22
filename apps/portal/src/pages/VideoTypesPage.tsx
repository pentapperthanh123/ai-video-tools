import React from "react";
import { CollapsibleSection } from "../components/CollapsibleSection";
import { PackStatusBadge } from "../components/StatusBadge";
import type { CatalogData } from "../types/studio";

export const VideoTypesPage: React.FC<{ catalog: CatalogData }> = ({ catalog }) => {
  return (
    <>
      <CollapsibleSection
        sectionKey="types:packs"
        title={`Packs — Archetype sinh video (${catalog.packs.length})`}
        subtitle="Mỗi pack là một loại template video độc lập, không hardcode dữ kiện của kênh"
      >
        <div className="grid-3">
          {catalog.packs.map((pack) => (
            <div key={pack.id} className="stack" style={{ padding: 12, background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
              <div className="row-between">
                <div className="mono" style={{ fontWeight: 700 }}>
                  {pack.id}
                </div>
                <PackStatusBadge status={pack.status} />
              </div>
              <div className="small muted">{pack.description || "Pack stub sẵn sàng để mở rộng loại video mới."}</div>
              <div className="mono small subtle">
                v{pack.version} · {pack.components.length} components
              </div>
              {pack.components.length > 0 ? (
                <div className="tag-row">
                  {pack.components.map((c) => (
                    <span key={c.name} className="badge badge-neutral mono">
                      {c.name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        sectionKey="types:themes"
        title={`Themes — Hệ token giao diện (${catalog.themes.length})`}
        subtitle="Token màu sắc, font tiếng Việt và độ dày nét tách biệt khỏi logic render"
      >
        <div className="grid-2">
          {catalog.themes.map((theme) => (
            <div key={theme.id} className="stack" style={{ padding: 12, background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
              <div className="row-between">
                <div className="mono" style={{ fontWeight: 700 }}>
                  {theme.id}
                </div>
                <span className="small subtle mono">{theme.file}</span>
              </div>
              <div className="swatch-row">
                {theme.swatches.map((s) => (
                  <div key={s.token} className="swatch">
                    <span className="swatch-box" style={{ background: s.value }} />
                    <span className="mono">{s.token}</span>
                    <span className="subtle mono">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        sectionKey="types:profiles"
        title={`Platform Profiles (${catalog.profiles.length})`}
        subtitle="Độ phân giải, thời lượng, mục tiêu âm lượng LUFS và vùng an toàn theo nền tảng"
      >
        <div className="grid-3">
          {catalog.profiles.map((prof) => {
            const [aw, ah] = prof.aspect_ratio;
            const maxH = 120;
            const frameW = aw >= ah ? 120 : Math.round((maxH * aw) / ah);
            const frameH = aw >= ah ? Math.round((120 * ah) / aw) : maxH;
            const zoneEntries = Object.entries(prof.safe_zones_ratio).filter(
              (entry): entry is [string, [number, number, number, number]] => Array.isArray(entry[1]),
            );

            return (
              <div key={prof.id} className="stack" style={{ padding: 12, background: "var(--bg-layout)", border: "1px solid var(--border-color)" }}>
                <div>
                  <div className="mono" style={{ fontWeight: 700 }}>
                    {prof.id}
                  </div>
                  <div className="small muted">{prof.label}</div>
                </div>
                <div style={{ padding: "8px 0" }}>
                  <div className="safe-zone-frame" style={{ width: frameW, height: frameH }}>
                    {zoneEntries.map(([name, [x0, y0, x1, y1]]) => (
                      <div
                        key={name}
                        className="safe-zone-box"
                        title={name}
                        style={{
                          left: `${x0 * 100}%`,
                          top: `${y0 * 100}%`,
                          width: `${(x1 - x0) * 100}%`,
                          height: `${(y1 - y0) * 100}%`,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mono small muted">
                  {prof.min_resolution[0]}×{prof.min_resolution[1]} ({aw}:{ah}) · {prof.duration_sec.min}–{prof.duration_sec.max}s
                </div>
                <div className="mono small subtle">
                  LUFS: {prof.audio.integrated_lufs_target} (±{prof.audio.lufs_tolerance}) · TP ≤ {prof.audio.max_true_peak_dbtp} dBTP
                </div>
              </div>
            );
          })}
        </div>
      </CollapsibleSection>
    </>
  );
};
