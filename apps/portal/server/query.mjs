/**
 * Common backend filter, sort & pagination helper for list endpoints.
 */

export const parsePaginationParams = (searchParams, defaults = {}) => {
  const defaultSize = defaults.pageSize ?? 20;
  const maxSize = defaults.maxPageSize ?? 100;
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const rawSize = Number.parseInt(searchParams.get("pageSize") ?? String(defaultSize), 10);

  const pageSize = Number.isFinite(rawSize) && rawSize > 0 ? Math.min(rawSize, maxSize) : defaultSize;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const sortBy = (searchParams.get("sortBy") ?? "").trim();
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";

  return { page, pageSize, q, sortBy, sortDir };
};

export const applyQueryPagination = (items, searchParams, options = {}) => {
  const { page, pageSize, q, sortBy, sortDir } = parsePaginationParams(searchParams, options);
  const searchFields = options.searchFields ?? [];
  const predicates = options.predicates ?? [];

  let filtered = Array.isArray(items) ? [...items] : [];

  if (q && searchFields.length > 0) {
    filtered = filtered.filter((item) =>
      searchFields.some((getter) => {
        const val = typeof getter === "function" ? getter(item) : item?.[getter];
        if (Array.isArray(val)) return val.some((v) => String(v).toLowerCase().includes(q));
        return String(val ?? "").toLowerCase().includes(q);
      }),
    );
  }

  for (const pred of predicates) {
    if (typeof pred === "function") {
      filtered = filtered.filter(pred);
    }
  }

  if (sortBy && options.sortFields?.[sortBy]) {
    const getter = options.sortFields[sortBy];
    const dir = sortDir === "asc" ? 1 : -1;
    filtered.sort((a, b) => {
      const va = getter(a);
      const vb = getter(b);
      if (va === vb) return 0;
      if (va === null || va === undefined) return 1;
      if (vb === null || vb === undefined) return -1;
      return (va > vb ? 1 : -1) * dir;
    });
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  return {
    items: paged,
    pagination: {
      page: safePage,
      pageSize,
      total,
      totalPages,
      hasPrev: safePage > 1,
      hasNext: safePage < totalPages,
    },
  };
};
