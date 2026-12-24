import React from "react";

type SegmentedProps = {
  label: string;
  value: string;
  options: Array<{ value: string; label: string; count?: number }>;
  onChange: (value: string) => void;
};

/** Nhóm nút chọn một, thấy hết lựa chọn mà không phải mở danh sách. */
export const Segmented: React.FC<SegmentedProps> = ({ label, value, options, onChange }) => (
  <div className="segmented" role="group" aria-label={label}>
    {options.map((o) => (
      <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
        {o.label}
        {o.count !== undefined ? <span className="segmented-count">{o.count}</span> : null}
      </button>
    ))}
  </div>
);
