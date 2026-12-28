import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, FolderPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../api/client";
import { FilterBar } from "../components/FilterBar";
import { Modal } from "../components/Modal";
import { PaginationBar } from "../components/PaginationBar";
import { PAGE_SIZE_OPTIONS } from "../constants/api";
import { CATEGORY_LEVEL_OPTIONS } from "../constants/studio";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePagedResource } from "../hooks/usePagedResource";
import type { CatalogData, VideoCategory } from "../types/studio";

type CategoriesPageProps = {
  categories: VideoCategory[];
  catalog: CatalogData;
  onOpenCategory: (id: string) => void;
  onChanged: () => void;
  onToast: (msg: string) => void;
};

type FormState = {
  id: string;
  parent_id: string;
  label: string;
  description: string;
  color: string;
  icon: string;
  default_profile: string;
  default_theme: string;
  default_packs: string[];
  order: number;
};

const emptyForm = (): FormState => ({
  id: "",
  parent_id: "",
  label: "",
  description: "",
  color: "#3b82f6",
  icon: "folder",
  default_profile: "tiktok_9x16",
  default_theme: "editorial-light",
  default_packs: ["comic-explainer"],
  order: 10,
});

const collectSubtreeIds = (categories: VideoCategory[], rootId: string): Set<string> => {
  const res = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of categories) {
      if (c.parent_id && res.has(c.parent_id) && !res.has(c.id)) {
        res.add(c.id);
        changed = true;
      }
    }
  }
  return res;
};

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ categories, catalog, onOpenCategory, onChanged, onToast }) => {
  const [query, setQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [profileFilter, setProfileFilter] = useState("all");
  const [themeFilter, setThemeFilter] = useState("all");
  const debouncedQuery = useDebouncedValue(query, 220);

  const [editing, setEditing] = useState<FormState | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem("portal_expanded_categories");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const toggleExpand = (catId: string) => {
    setExpanded((prev) => {
      const next = { ...prev, [catId]: !prev[catId] };
      try {
        localStorage.setItem("portal_expanded_categories", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const hasActiveFilters = Boolean(debouncedQuery) || levelFilter !== "all" || profileFilter !== "all" || themeFilter !== "all";

  const {
    items: pagedCategories,
    pagination,
    setPage,
    setPageSize,
    refresh: refreshPaged,
  } = usePagedResource(
    async (page, pageSize) => {
      const res = await api.getCategories({
        q: debouncedQuery,
        level: levelFilter,
        profile: profileFilter,
        theme: themeFilter,
        page,
        pageSize,
      });
      return {
        items: res.categories,
        pagination: res.pagination ?? { page: 1, pageSize, total: res.categories.length, totalPages: 1, hasPrev: false, hasNext: false },
      };
    },
    [debouncedQuery, levelFilter, profileFilter, themeFilter, categories.length],
    20,
  );

  const childrenMap = useMemo(() => {
    const map = new Map<string | null, VideoCategory[]>();
    const ids = new Set(pagedCategories.map((c) => c.id));
    for (const c of pagedCategories) {
      const pid = c.parent_id && ids.has(c.parent_id) ? c.parent_id : null;
      if (!map.has(pid)) map.set(pid, []);
      map.get(pid)!.push(c);
    }
    return map;
  }, [pagedCategories]);

  const openNew = (parent?: VideoCategory) => {
    setIsNew(true);
    setError(null);
    const siblings = categories.filter((c) => (c.parent_id ?? null) === (parent?.id ?? null));
    setEditing({
      ...emptyForm(),
      parent_id: parent?.id ?? "",
      color: parent?.color ?? "#3b82f6",
      default_profile: parent?.default_profile ?? "tiktok_9x16",
      default_theme: parent?.default_theme ?? "editorial-light",
      default_packs: parent ? [...parent.default_packs] : ["comic-explainer"],
      order: siblings.length + 1,
    });
  };

  const openEdit = (cat: VideoCategory) => {
    setIsNew(false);
    setError(null);
    setEditing({
      id: cat.id,
      parent_id: cat.parent_id ?? "",
      label: cat.label,
      description: cat.description,
      color: cat.color,
      icon: cat.icon,
      default_profile: cat.default_profile,
      default_theme: cat.default_theme,
      default_packs: [...cat.default_packs],
      order: cat.order,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const payload = { ...editing, parent_id: editing.parent_id || null };
      if (isNew) {
        await api.createCategory(payload);
        onToast(`Đã tạo danh mục "${editing.label}"`);
      } else {
        await api.updateCategory(editing.id, payload);
        onToast(`Đã cập nhật danh mục "${editing.label}"`);
      }
      setEditing(null);
      onChanged();
      refreshPaged();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: VideoCategory) => {
    if (!window.confirm(`Xóa danh mục "${cat.label}" (${cat.id})?`)) return;
    try {
      await api.deleteCategory(cat.id);
      onToast(`Đã xóa danh mục "${cat.label}"`);
      onChanged();
      refreshPaged();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    }
  };

  const togglePack = (packId: string) => {
    if (!editing) return;
    const has = editing.default_packs.includes(packId);
    setEditing({
      ...editing,
      default_packs: has ? editing.default_packs.filter((p) => p !== packId) : [...editing.default_packs, packId],
    });
  };

  const invalidParentIds = useMemo(() => {
    if (!editing || isNew) return new Set<string>();
    return collectSubtreeIds(categories, editing.id);
  }, [editing, isNew, categories]);

  const renderNode = (cat: VideoCategory, depth: number, hasChildren: boolean, isExpanded: boolean) => {
    const blockDelete = (cat.projectCount ?? 0) > 0 || (cat.childrenIds?.length ?? 0) > 0;
    return (
      <div
        className="card"
        style={{
          marginLeft: depth * 18,
          padding: "8px 11px",
          cursor: "pointer",
          borderLeft: depth > 0 ? `3px solid ${cat.color}` : undefined,
        }}
        onClick={() => onOpenCategory(cat.id)}
      >
        <div className="row-between" style={{ gap: 10, flexWrap: "wrap" }}>
          <div className="row" style={{ minWidth: 0, flex: "1 1 260px" }}>
            {!hasActiveFilters ? (
              hasChildren ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: "0 4px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(cat.id);
                  }}
                  title={isExpanded ? "Thu gọn" : "Mở nhánh con"}
                >
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              ) : (
                <span style={{ width: 20, display: "inline-block" }} />
              )
            ) : null}
            <span className="dot" style={{ width: 9, height: 9, background: cat.color }} />
            <div style={{ minWidth: 0 }}>
              <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontWeight: 700, fontSize: 13.5 }}>{cat.label}</span>
                <span className="mono small subtle">{cat.id}</span>
                {(cat.childrenIds?.length ?? 0) > 0 ? <span className="badge badge-info">{cat.childrenIds!.length} con</span> : null}
                <span className="badge badge-neutral">{cat.projectCount ?? 0} dự án</span>
              </div>
              {cat.description ? <div className="muted small">{cat.description}</div> : null}
            </div>
          </div>

          <div className="row-wrap" style={{ gap: 5 }} onClick={(e) => e.stopPropagation()}>
            <span className="badge badge-info">{cat.default_profile}</span>
            <span className="badge badge-neutral">{cat.default_theme}</span>
            {cat.default_packs.map((pack) => (
              <span key={pack} className="badge badge-accent">
                {pack}
              </span>
            ))}
            <button type="button" className="btn btn-sm" onClick={() => openNew(cat)} title="Thêm danh mục con">
              <FolderPlus size={12} /> + Con
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => onOpenCategory(cat.id)}>
              Chi tiết
            </button>
            <button type="button" className="btn btn-sm" onClick={() => openEdit(cat)}>
              <Pencil size={12} />
            </button>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              disabled={blockDelete}
              title={blockDelete ? "Đang có nhánh con hoặc dự án" : "Xóa danh mục"}
              onClick={() => handleDelete(cat)}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderTree = (parentId: string | null, depth: number): React.ReactNode => {
    const nodes = childrenMap.get(parentId) ?? [];
    return nodes.map((cat) => {
      const children = childrenMap.get(cat.id) ?? [];
      const hasChildren = children.length > 0;
      const isExpanded = Boolean(expanded[cat.id]);
      return (
        <div key={cat.id} className="stack" style={{ gap: 5 }}>
          {renderNode(cat, depth, hasChildren, isExpanded)}
          {hasChildren && isExpanded ? renderTree(cat.id, depth + 1) : null}
        </div>
      );
    });
  };

  return (
    <div className="list-page-shell">
      <div className="list-page-filter">
        <FilterBar
          searchValue={query}
          onSearchChange={setQuery}
          searchPlaceholder="Tìm danh mục, id, mô tả..."
          filters={[
            {
              key: "level",
              value: levelFilter,
              onChange: setLevelFilter,
              options: CATEGORY_LEVEL_OPTIONS,
            },
            {
              key: "profile",
              value: profileFilter,
              onChange: setProfileFilter,
              options: [{ value: "all", label: "Mọi profile" }, ...catalog.profiles.map((p) => ({ value: p.id, label: p.id }))],
            },
            {
              key: "theme",
              value: themeFilter,
              onChange: setThemeFilter,
              options: [{ value: "all", label: "Mọi theme" }, ...catalog.themes.map((t) => ({ value: t.id, label: t.id }))],
            },
          ]}
          onReset={() => {
            setQuery("");
            setLevelFilter("all");
            setProfileFilter("all");
            setThemeFilter("all");
          }}
          rightSlot={
            <button type="button" className="btn btn-sm btn-primary" onClick={() => openNew()}>
              <Plus size={14} /> Thêm danh mục
            </button>
          }
        />
      </div>

      <div className="list-page-scroll">
        {pagedCategories.length === 0 ? (
          <div className="card empty-state">Không tìm thấy danh mục nào khớp bộ lọc.</div>
        ) : hasActiveFilters ? (
          <div className="stack" style={{ gap: 5 }}>
            {pagedCategories.map((cat) => (
              <React.Fragment key={cat.id}>{renderNode(cat, cat.depth ?? 0, false, false)}</React.Fragment>
            ))}
          </div>
        ) : (
          <div className="stack" style={{ gap: 5 }}>
            {renderTree(null, 0)}
          </div>
        )}
      </div>

      <div className="list-page-footer">
        <PaginationBar
          pagination={pagination}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          pageSizeOptions={[...PAGE_SIZE_OPTIONS.CATEGORIES]}
          itemLabel="danh mục"
        />
      </div>

      {editing ? (
        <Modal title={isNew ? "Tạo danh mục video mới" : `Chỉnh sửa danh mục: ${editing.id}`} onClose={() => setEditing(null)}>
          <form className="stack" onSubmit={handleSave} style={{ gap: 10 }}>
            {error ? <div className="alert alert-danger">{error}</div> : null}

            <label className="field">
              <span className="field-label">Danh mục cha (để trống = danh mục gốc)</span>
              <select className="select" value={editing.parent_id} onChange={(e) => setEditing({ ...editing, parent_id: e.target.value })}>
                <option value="">— Danh mục gốc (Root) —</option>
                {categories
                  .filter((c) => !invalidParentIds.has(c.id))
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {"— ".repeat(c.depth ?? 0)}
                      {c.label} ({c.id})
                    </option>
                  ))}
              </select>
            </label>

            <div className="grid-2">
              <label className="field">
                <span className="field-label">ID (slug không dấu)</span>
                <input
                  className="input mono"
                  value={editing.id}
                  disabled={!isNew}
                  placeholder="hue-am-thuc"
                  onChange={(e) => setEditing({ ...editing, id: e.target.value.toLowerCase().trim() })}
                  required
                />
              </label>
              <label className="field">
                <span className="field-label">Tên hiển thị</span>
                <input
                  className="input"
                  value={editing.label}
                  placeholder="Huế Ẩm Thực"
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  required
                />
              </label>
            </div>

            <label className="field">
              <span className="field-label">Mô tả</span>
              <textarea className="textarea" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </label>

            <div className="grid-2">
              <label className="field">
                <span className="field-label">Profile mặc định</span>
                <select className="select" value={editing.default_profile} onChange={(e) => setEditing({ ...editing, default_profile: e.target.value })}>
                  {catalog.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Theme mặc định</span>
                <select className="select" value={editing.default_theme} onChange={(e) => setEditing({ ...editing, default_theme: e.target.value })}>
                  {catalog.themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid-2">
              <label className="field">
                <span className="field-label">Màu nhận diện</span>
                <div className="row">
                  <input
                    type="color"
                    value={editing.color}
                    onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                    style={{ width: 38, height: 32, padding: 2, background: "var(--bg-layout)", border: "1px solid var(--border-strong)" }}
                  />
                  <input className="input mono" value={editing.color} onChange={(e) => setEditing({ ...editing, color: e.target.value })} />
                </div>
              </label>
              <label className="field">
                <span className="field-label">Thứ tự hiển thị</span>
                <input type="number" className="input mono" value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) })} />
              </label>
            </div>

            <div className="field">
              <span className="field-label">Pack mặc định</span>
              <div className="row-wrap">
                {catalog.packs.map((pack) => {
                  const active = editing.default_packs.includes(pack.id);
                  return (
                    <button key={pack.id} type="button" className={`btn btn-sm ${active ? "btn-primary" : ""}`} onClick={() => togglePack(pack.id)}>
                      {pack.id} {pack.status !== "active" ? `(${pack.status})` : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="row" style={{ justifyContent: "flex-end", marginTop: 4 }}>
              <button type="button" className="btn" onClick={() => setEditing(null)}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Đang lưu..." : isNew ? "Tạo danh mục" : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </Modal>
      ) : null}
    </div>
  );
};
