import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "../types/studio";

type PaginationBarProps = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  itemLabel?: string;
};

export const PaginationBar: React.FC<PaginationBarProps> = ({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 12, 20, 50],
  itemLabel = "mục",
}) => {
  const { page, pageSize, total, totalPages, hasPrev, hasNext } = pagination;
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="pagination-bar">
      <div className="mono small">
        Hiển thị <b>{start}–{end}</b> / <b>{total}</b> {itemLabel}
      </div>
      <div className="pagination-controls">
        {onPageSizeChange ? (
          <select
            className="select filter-select"
            style={{ minWidth: 96 }}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Số mục mỗi trang"
          >
            {pageSizeOptions.map((n) => (
              <option key={n} value={n}>
                {n} / trang
              </option>
            ))}
          </select>
        ) : null}
        <button type="button" className="btn btn-sm" disabled={!hasPrev} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={13} /> Trước
        </button>
        <span className="mono small" style={{ padding: "0 4px" }}>
          {page} / {totalPages}
        </span>
        <button type="button" className="btn btn-sm" disabled={!hasNext} onClick={() => onPageChange(page + 1)}>
          Sau <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
};
