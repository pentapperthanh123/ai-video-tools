import { useCallback, useEffect, useState } from "react";
import type { PaginationMeta } from "../types/studio";

export type PagedResult<T> = {
  items: T[];
  pagination: PaginationMeta;
};

const EMPTY_PAGINATION = (pageSize: number): PaginationMeta => ({
  page: 1,
  pageSize,
  total: 0,
  totalPages: 1,
  hasPrev: false,
  hasNext: false,
});

export function usePagedResource<T>(
  fetcher: (page: number, pageSize: number) => Promise<PagedResult<T>>,
  deps: readonly unknown[],
  defaultPageSize = 12,
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [items, setItems] = useState<T[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(() => EMPTY_PAGINATION(defaultPageSize));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetcher(page, pageSize);
      setItems(res.items);
      setPagination(res.pagination);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  return {
    items,
    pagination,
    loading,
    error,
    page,
    setPage,
    pageSize,
    setPageSize: handlePageSizeChange,
    refresh: load,
  };
}
