import React from "react";
import { Power } from "lucide-react";
import type { VoiceLibraryState } from "../hooks/useVoiceLibrary";

const LABEL: Record<string, { text: string; badge: string }> = {
  off: { text: "Đang tắt", badge: "badge-neutral" },
  starting: { text: "Đang khởi động…", badge: "badge-warning" },
  loading: { text: "Đang nạp mô hình…", badge: "badge-warning" },
  ready: { text: "Sẵn sàng", badge: "badge-success" },
  error: { text: "Lỗi", badge: "badge-danger" },
  conflict: { text: "Trùng cổng", badge: "badge-danger" },
};

type Props = { lib: VoiceLibraryState };

const StateBadge: React.FC<Props> = ({ lib: { status } }) => {
  if (!status) return null;
  const state = LABEL[status.state];
  return <span className={`badge ${state.badge}`}>{state.text}</span>;
};

const PowerButton: React.FC<Props> = ({ lib }) => {
  const { status } = lib;
  return status?.online ? (
    <button type="button" className="btn btn-sm" onClick={lib.stop}>
      <Power size={12} /> Tắt
    </button>
  ) : (
    <button type="button" className="btn btn-sm" disabled={!status || !status.installed || status.state === "starting" || status.state === "conflict"} onClick={lib.start}>
      <Power size={12} /> Bật máy chủ
    </button>
  );
};

/** Công tắc gọn đặt chung hàng với các nút khác. */
export const VoiceServerSwitch: React.FC<Props> = ({ lib }) => (
  <div className="row" style={{ gap: 6 }} title="Máy chủ giọng đọc VieNeu chạy trên máy này, tự tắt sau 30 phút không dùng nếu bật từ đây">
    <StateBadge lib={lib} />
    <PowerButton lib={lib} />
  </div>
);

/** Chỉ hiện khi chưa cài hoặc có lỗi. */
export const VoiceServerNotice: React.FC<Props> = ({ lib }) => {
  const { status } = lib;
  const problem = lib.error ?? status?.error;
  return (
    <>
      {status && !status.installed && !status.online ? (
        <div className="alert alert-info">
          Chưa cài phần giọng đọc. Mở terminal ở thư mục gốc, chạy <span className="mono">pnpm voice:setup</span> một lần (tải khoảng 500 MB).
        </div>
      ) : null}
      {problem ? <div className="alert alert-danger">{problem}</div> : null}
    </>
  );
};

export const VoiceServerBar: React.FC<Props> = ({ lib }) => (
  <div className="stack" style={{ gap: 8 }}>
    <div className="row-between" style={{ padding: "8px 10px", background: "var(--bg-layout)", border: "1px solid var(--border-color)", flexWrap: "wrap" }}>
      <div className="row-wrap">
        <span style={{ fontWeight: 600, fontSize: 12.5 }}>Máy chủ giọng đọc VieNeu</span>
        <StateBadge lib={lib} />
        <span className="small subtle">
          {lib.status?.online ? "Chạy trên máy này, tự tắt sau 30 phút không dùng nếu bật từ đây." : "Mẫu giọng nghe được ngay. Bật máy chủ để đọc thử lời của bạn, clone và sinh giọng."}
        </span>
      </div>
      <PowerButton lib={lib} />
    </div>
    <VoiceServerNotice lib={lib} />
  </div>
);
