import React from "react";
import { RotateCcw, Search } from "lucide-react";

export type FilterOption = {
  value: string;
  label: string;
};

export type FilterControl = {
  key: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
};

type FilterBarProps = {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: FilterControl[];
  onReset?: () => void;
  hasActiveFilters?: boolean;
  rightSlot?: React.ReactNode;
};

export const FilterBar: React.FC<FilterBarProps> = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Tìm kiếm...",
  filters = [],
  onReset,
  hasActiveFilters,
  rightSlot,
}) => {
  const showReset = hasActiveFilters ?? (Boolean(searchValue) || filters.some((f) => f.value !== "all" && f.value !== ""));

  return (
    <div className="filter-toolbar">
      <div className="filter-toolbar-left">
        <div className="filter-search">
          <Search size={13} className="filter-search-icon" />
          <input
            className="input"
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        {filters.map((f) => (
          <select
            key={f.key}
            className="select filter-select"
            aria-label={f.ariaLabel ?? f.key}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
          >
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
        {showReset && onReset ? (
          <button type="button" className="btn btn-sm btn-ghost" onClick={onReset} title="Xóa bộ lọc">
            <RotateCcw size={12} /> Xóa lọc
          </button>
        ) : null}
      </div>
      {rightSlot ? <div className="filter-toolbar-right">{rightSlot}</div> : null}
    </div>
  );
};
