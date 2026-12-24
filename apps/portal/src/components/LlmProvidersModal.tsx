import React, { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { api } from "../api/client";
import type { LlmKeyCheck, LlmProvider, LlmProvidersData } from "../types/studio";
import { Modal } from "./Modal";

type Draft = Omit<LlmProvider, "keys" | "usable"> & { keys: Array<LlmProvider["keys"][number] & { index: number }>; newKeys: string };

const toDrafts = (data: LlmProvidersData): Draft[] => data.providers.map(({ usable: _usable, keys, ...p }) => ({ ...p, keys: keys.map((k, index) => ({ ...k, index })), newKeys: "" }));
const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

export const LlmProvidersModal: React.FC<{ onClose: () => void; onSaved?: (data: LlmProvidersData) => void }> = ({ onClose, onSaved }) => {
  const [data, setData] = useState<LlmProvidersData | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [checks, setChecks] = useState<Record<string, LlmKeyCheck[]>>({});

  const load = (next: LlmProvidersData) => {
    setData(next);
    setDrafts(toDrafts(next));
    setDirty(false);
  };
  useEffect(() => {
    api.getLlmProviders().then(load, (err) => setError(message(err)));
  }, []);

  const patch = (id: string, part: Partial<Draft>) => {
    setDirty(true);
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, ...part } : d)));
  };
  const typeOf = (type: string) => data?.types.find((t) => t.type === type);

  const add = () => {
    const t = data?.types[0];
    if (!t) return;
    setDirty(true);
    setDrafts((prev) => [...prev, { id: `ai-${Date.now().toString(36)}`, name: t.label, type: t.type, ...t.preset, enabled: true, priority: prev.length + 1, keys: [], newKeys: "" }]);
  };

  const save = async () => {
    setBusy("save");
    setError(null);
    try {
      const next = await api.saveLlmProviders(drafts.map(({ keys, newKeys, ...d }) => ({ ...d, keep: keys.map((k) => k.index), add: newKeys.split(/\s+/).filter(Boolean) })));
      load(next);
      setChecks({});
      onSaved?.(next);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(null);
    }
  };

  const check = async (id: string) => {
    setBusy(id);
    setError(null);
    try {
      const { results } = await api.checkLlmProvider(id);
      setChecks((prev) => ({ ...prev, [id]: results }));
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(null);
    }
  };

  const close = () => {
    if (!dirty || window.confirm("Bỏ các thay đổi chưa lưu?")) onClose();
  };

  return (
    <Modal title="AI & API key" wide onClose={close}>
      <div className="stack" style={{ gap: 12 }}>
        <span className="small muted">
          Nơi có số ưu tiên nhỏ hơn được hỏi trước. Mỗi nơi dùng lần lượt các key; key hết lượt thì tạm nghỉ, hết key thì sang nơi kế tiếp. Key chỉ lưu trên máy này, không lên Git. Lời thoại sẽ được gửi tới nơi bạn bật.
        </span>
        {drafts.map((d) => {
          const type = typeOf(d.type);
          return (
            <section key={d.id} className="llm-provider" aria-label={d.name}>
              <div className="row-between">
                <label className="row" style={{ fontWeight: 600 }}>
                  <input type="checkbox" checked={d.enabled} onChange={(e) => patch(d.id, { enabled: e.target.checked })} /> {d.name || "Chưa đặt tên"}
                </label>
                <div className="row" style={{ gap: 6 }}>
                  <button type="button" className="btn btn-sm" disabled={dirty || busy !== null} title={dirty ? "Lưu trước rồi kiểm tra" : "Gọi thử từng key"} onClick={() => check(d.id)}>
                    {busy === d.id ? "Đang kiểm tra…" : "Kiểm tra"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    aria-label={`Xóa ${d.name}`}
                    title="Xóa"
                    onClick={() => {
                      setDirty(true);
                      setDrafts((prev) => prev.filter((x) => x.id !== d.id));
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <div className="llm-provider-grid">
                <label className="field">
                  <span className="field-label">Tên</span>
                  <input className="input" value={d.name} maxLength={60} onChange={(e) => patch(d.id, { name: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Loại</span>
                  <select
                    className="select"
                    value={d.type}
                    onChange={(e) => {
                      const t = typeOf(e.target.value);
                      if (t) patch(d.id, { type: t.type, ...t.preset, ...(d.name === type?.label ? { name: t.label } : {}) });
                    }}
                  >
                    {data?.types.map((t) => (
                      <option key={t.type} value={t.type}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Model</span>
                  <input className="input mono" value={d.model} placeholder="mã model" onChange={(e) => patch(d.id, { model: e.target.value })} />
                </label>
                <label className="field">
                  <span className="field-label">Ưu tiên</span>
                  <input type="number" className="input mono" min={1} max={99} value={d.priority} onChange={(e) => patch(d.id, { priority: Number(e.target.value) || 1 })} />
                </label>
              </div>
              <label className="field">
                <span className="field-label">Base URL</span>
                <input className="input mono" value={d.base_url} placeholder="https://…/v1" onChange={(e) => patch(d.id, { base_url: e.target.value })} />
              </label>
              {type?.needsKey ? (
                <div className="field">
                  <span className="field-label">API key ({d.keys.length})</span>
                  {d.keys.length > 0 ? (
                    <div className="row-wrap">
                      {d.keys.map((k) => (
                        <span key={k.index} className={`badge ${k.coolingSec > 0 ? "badge-warning" : "badge-neutral"} mono`}>
                          {k.masked}
                          {k.coolingSec > 0 ? ` nghỉ ${Math.ceil(k.coolingSec / 60)} phút` : ""}
                          <button type="button" className="llm-key-remove" aria-label={`Bỏ key ${k.masked}`} onClick={() => patch(d.id, { keys: d.keys.filter((x) => x.index !== k.index) })}>
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <textarea className="textarea mono" rows={2} value={d.newKeys} spellCheck={false} autoComplete="off" placeholder="Dán key mới, mỗi dòng một key" aria-label={`Key mới của ${d.name}`} onChange={(e) => patch(d.id, { newKeys: e.target.value })} />
                </div>
              ) : null}
              {checks[d.id]?.map((r, i) => (
                <div key={i} className={`alert ${r.ok ? "alert-success" : "alert-danger"}`}>
                  {r.masked ? <span className="mono">{r.masked}: </span> : null}
                  {r.message}
                </div>
              ))}
            </section>
          );
        })}
        {error ? <div className="alert alert-danger">{error}</div> : null}
        <div className="row-between">
          <button type="button" className="btn btn-sm" disabled={!data} onClick={add}>
            <Plus size={12} /> Thêm nơi khác
          </button>
          <div className="row">
            <button type="button" className="btn btn-sm" onClick={close}>
              Đóng
            </button>
            <button type="button" className="btn btn-sm btn-primary" disabled={!dirty || busy !== null} onClick={save}>
              {busy === "save" ? "Đang lưu…" : "Lưu"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
