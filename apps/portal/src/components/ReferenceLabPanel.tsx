import React, { useCallback, useEffect, useState } from "react";
import { FlaskConical, RefreshCw } from "lucide-react";
import { api, formatTime, type EnqueueJobPayload } from "../api/client";
import type { JobRecord, ReferenceRef } from "../types/studio";

const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_RE = /^[a-z0-9_-]+$/;

const fmtNum = (v: number | null, digits = 1, unit = "") => (v === null || v === undefined ? "—" : `${v.toFixed(digits)}${unit}`);

type Props = { onEnqueueJob: (payload: EnqueueJobPayload) => Promise<JobRecord | null> };

/** Reference Lab: lists content/<channel>/02_research/<refId>/ analyzed by core/analyzer/deconstruct_ref.py. */
export const ReferenceLabPanel: React.FC<Props> = ({ onEnqueueJob }) => {
  const [refs, setRefs] = useState<ReferenceRef[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [skillName, setSkillName] = useState<Record<string, string>>({});
  const [target, setTarget] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const { refs: list } = await api.getRefs();
      setRefs(list);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const keyOf = (r: ReferenceRef) => `${r.channel}/${r.refId}`;

  return (
    <div className="card stack" style={{ marginTop: 16, gap: 12 }}>
      <div className="row-between">
        <div className="row" style={{ gap: 8 }}>
          <FlaskConical size={15} />
          <div>
            <div style={{ fontWeight: 700 }}>Reference Lab</div>
            <div className="subtle small">
              <code className="mono">python -m core.analyzer.deconstruct_ref</code> → điền <code className="mono">ref_blueprint.json</code> → nhân bản.
            </div>
          </div>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => void load()}>
          <RefreshCw size={13} /> Tải lại
        </button>
      </div>
      {error ? <div className="alert alert-danger">{error}</div> : null}
      {refs.length === 0 ? (
        <div className="subtle small">Chưa có ref nào (cần ref_metrics.json trong content/&lt;channel&gt;/02_research/&lt;ref_id&gt;/).</div>
      ) : (
        <div className="grid-3">
          {refs.map((r) => {
            const k = keyOf(r);
            const name = skillName[k] ?? "";
            const tgt = target[k] ?? r.channel;
            const complete = r.status === "complete";
            return (
              <div key={k} className="kanban-item stack" style={{ gap: 8 }}>
                {r.hasContactSheet ? (
                  <a href={api.refContactSheetUrl(r.channel, r.refId)} target="_blank" rel="noreferrer">
                    <img
                      src={api.refContactSheetUrl(r.channel, r.refId)}
                      alt={`contact sheet ${r.refId}`}
                      style={{ width: "100%", maxHeight: 220, objectFit: "cover", objectPosition: "top", borderRadius: 6 }}
                    />
                  </a>
                ) : null}
                <div className="mono small" style={{ fontWeight: 700, wordBreak: "break-word" }}>
                  {r.refId}
                </div>
                <div className="row-wrap" style={{ gap: 4 }}>
                  <span className="badge badge-accent">{r.channel}</span>
                  <span className={`badge ${complete ? "badge-success" : "badge-neutral"}`}>{r.status}</span>
                  {r.hookType ? <span className="badge badge-info">{r.hookType}</span> : null}
                </div>
                <div className="small mono">
                  {r.aspectRatio ?? "?"} · {fmtNum(r.durationMs !== null ? r.durationMs / 1000 : null, 1, "s")} · {r.shotCount} shot ·{" "}
                  {fmtNum(r.cutsPerMin, 1)} cut/phút · {fmtNum(r.integratedLufs, 1, " LUFS")}
                </div>
                <div className="subtle small">
                  {r.pacingTrend ?? "—"} · {r.beatCount} beat · {formatTime(r.modifiedAt)}
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <input
                    className="input mono"
                    placeholder="ten-skill"
                    value={name}
                    onChange={(e) => setSkillName({ ...skillName, [k]: e.target.value.trim() })}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={!complete || !SKILL_NAME_RE.test(name)}
                    title={complete ? "promote_ref to-skill --scope shared" : "Cần ref_blueprint.json status=complete"}
                    onClick={() =>
                      void onEnqueueJob({ action: "ref-to-skill", refArgs: { channel: r.channel, refId: r.refId, name, scope: "shared" } })
                    }
                  >
                    → Skill
                  </button>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <input
                    className="input mono"
                    placeholder="kênh đích"
                    value={tgt}
                    onChange={(e) => setTarget({ ...target, [k]: e.target.value.trim() })}
                  />
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={!complete || !SLUG_RE.test(tgt)}
                    title={complete ? "promote_ref to-project --mode new-episode (chưa đăng ký episode_ids)" : "Cần ref_blueprint.json status=complete"}
                    onClick={() =>
                      void onEnqueueJob({ action: "ref-to-project", refArgs: { channel: r.channel, refId: r.refId, mode: "new-episode", id: tgt } })
                    }
                  >
                    → Episode
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
