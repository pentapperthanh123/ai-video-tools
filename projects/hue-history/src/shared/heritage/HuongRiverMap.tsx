import React from "react";
import { PaperDefs } from "../Paper";
import { C, FONT_BODY, STROKE } from "../tokens";

/**
 * Bản đồ sông Hương toàn tuyến (schematic, illustrated_reconstruction). viewBox 0 0 600 1000 (portrait).
 * Flow runs TOP (thượng nguồn, ngã ba Tuần) → BOTTOM-RIGHT (cửa biển Thuận An).
 * Facing downstream, the LEFT bank (tả ngạn = BỜ BẮC: Kinh thành, Đông Ba, Thiên Mụ, Kim Long)
 * is on the SCREEN RIGHT; the right bank (hữu ngạn = BỜ NAM) is on the SCREEN LEFT.
 *
 * Zoom: pass `view` = [x, y, w, h] to crop (e.g. PLACES.truongTien centred).
 * 8 bridges in order (ep03 fact lock): Tuần → Nguyễn Hoàng → Dã Viên → Bạch Hổ → Phú Xuân → Trường Tiền → Chợ Dinh → Thảo Long.
 */

export const RIVER_PATH =
  "M70 10 C80 60 120 90 120 130 C120 190 190 210 178 270 C168 320 200 350 240 380 C280 410 300 450 330 480 C356 506 372 530 392 560 C412 592 430 620 452 660 C474 702 470 760 486 810 C500 860 528 900 560 990";

export type PlaceId =
  | "tuan"
  | "thienMu"
  | "nguyenHoang"
  | "daVien"
  | "bachHo"
  | "phuXuan"
  | "truongTien"
  | "dongBa"
  | "conHen"
  | "baiDau"
  | "choDinh"
  | "thaoLong"
  | "thuanAn"
  | "keVan"
  | "kinhThanh"
  | "nguBinh"
  | "benTruongTien";

export const PLACES: Record<PlaceId, { x: number; y: number; label: string; bridge?: number; side?: "left" | "right" }> = {
  tuan: { x: 120, y: 120, label: "Cầu Tuần", bridge: 1 },
  thienMu: { x: 232, y: 262, label: "Chùa Thiên Mụ" },
  nguyenHoang: { x: 208, y: 340, label: "Cầu Nguyễn Hoàng", bridge: 2 },
  daVien: { x: 262, y: 396, label: "Cầu Dã Viên", bridge: 3 },
  bachHo: { x: 284, y: 418, label: "Cầu Bạch Hổ", bridge: 4 },
  phuXuan: { x: 340, y: 490, label: "Cầu Phú Xuân", bridge: 5 },
  truongTien: { x: 372, y: 530, label: "Cầu Trường Tiền", bridge: 6, side: "left" },
  benTruongTien: { x: 384, y: 548, label: "Bến đò Trường Tiền", side: "left" },
  dongBa: { x: 432, y: 548, label: "Chợ Đông Ba", side: "right" },
  conHen: { x: 412, y: 600, label: "Cồn Hến" },
  baiDau: { x: 486, y: 640, label: "Bãi Dâu", side: "right" },
  choDinh: { x: 456, y: 690, label: "Cầu Chợ Dinh", bridge: 7 },
  thaoLong: { x: 482, y: 812, label: "Cầu – đập Thảo Long", bridge: 8 },
  thuanAn: { x: 548, y: 950, label: "Cửa biển Thuận An" },
  keVan: { x: 330, y: 352, label: "Sông Kẻ Vạn" },
  kinhThanh: { x: 430, y: 420, label: "Kinh thành" },
  nguBinh: { x: 230, y: 600, label: "Núi Ngự Bình" },
};

type Props = {
  readonly width: number;
  readonly height: number;
  readonly id: string;
  readonly view?: readonly [number, number, number, number];
  readonly bridges?: "all" | readonly number[]; // bridge numbers (1..8) to pin
  readonly activeBridges?: readonly number[]; // highlighted (gold) pins
  readonly labels?: readonly PlaceId[]; // place labels to print
  readonly showConHenProject?: boolean; // dashed "Bến sông Trăng"
  readonly showThuanAnBridge?: boolean;
  readonly showBanks?: boolean;
  readonly extra?: React.ReactNode; // more svg in map coordinates
};

const Pin: React.FC<{ readonly x: number; readonly y: number; readonly n: number; readonly active?: boolean }> = ({ x, y, n, active }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0 C-14 -16 -18 -24 -18 -32 A18 18 0 1 1 18 -32 C18 -24 14 -16 0 0 Z" fill={active ? C.gold : C.terracotta} stroke={C.ink} strokeWidth="3.5" strokeLinejoin="round" />
    <circle cx="0" cy="-32" r="11" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
    <text x="0" y="-26" textAnchor="middle" fontFamily={FONT_BODY} fontWeight={900} fontSize="16" fill={C.ink}>
      {n}
    </text>
  </g>
);

/** Short bridge stroke across the river at a place. */
const BridgeMark: React.FC<{ readonly x: number; readonly y: number; readonly angle?: number; readonly color?: string }> = ({ x, y, angle = -40, color = C.indigo }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x="-34" y="-5" width="68" height="10" rx="3" fill={color} stroke={C.ink} strokeWidth="2.5" />
  </g>
);

export const HuongRiverMap: React.FC<Props> = ({
  width,
  height,
  id,
  view = [0, 0, 600, 1000],
  bridges = "all",
  activeBridges = [],
  labels = [],
  showConHenProject = false,
  showThuanAnBridge = false,
  showBanks = true,
  extra,
}) => {
  const bridgeList = bridges === "all" ? [1, 2, 3, 4, 5, 6, 7, 8] : bridges;
  const bridgePlaces = (Object.keys(PLACES) as PlaceId[]).filter((k) => PLACES[k].bridge && bridgeList.includes(PLACES[k].bridge as number));
  return (
    <svg width={width} height={height} viewBox={view.join(" ")} preserveAspectRatio="xMidYMid slice">
      <PaperDefs id={id} />
      <rect x="-200" y="-200" width="1000" height="1400" fill="#EFE5CF" />
      <rect x="-200" y="-200" width="1000" height="1400" fill={`url(#${id}-halftone-lg)`} opacity="0.5" />
      {/* grid */}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={`gx${i}`} x1={i * 60} y1="-200" x2={i * 60} y2="1200" stroke={C.ink} strokeWidth="0.8" opacity="0.12" />
      ))}
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={`gy${i}`} x1="-200" y1={i * 60} x2="800" y2={i * 60} stroke={C.ink} strokeWidth="0.8" opacity="0.12" />
      ))}
      {/* Tam Giang lagoon + sea */}
      <path d="M380 1000 C440 930 520 900 600 880 L600 1000 Z" fill={C.riverLight} stroke={C.ink} strokeWidth="3" />
      <path d="M560 860 L600 840 L600 1000 L580 1000 Z" fill={C.river} />
      {/* Kinh thành (north bank → screen right) */}
      <g opacity="0.9">
        <path d="M352 330 L500 300 L540 452 L392 482 Z" fill="#E2D3B6" stroke={C.ink} strokeWidth="3" />
        <path d="M352 330 L500 300 L540 452 L392 482 Z" fill={`url(#${id}-hatch)`} opacity="0.35" />
        {[[352, 330], [500, 300], [540, 452], [392, 482]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 10} l10 10 l-10 10 l-10 -10 Z`} fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
        ))}
        <rect x="430" y="372" width="34" height="34" fill={C.gold} stroke={C.ink} strokeWidth="2.5" transform="rotate(-11 447 389)" />
      </g>
      {/* Ngu Binh hill (south bank → screen left) */}
      <path d="M200 620 C210 590 230 580 250 580 C270 580 286 596 292 620 Z" fill="#9AA98A" stroke={C.ink} strokeWidth="3" />
      {/* Ke Van branch (north bank, leaves near Da Vien) */}
      <path d="M268 380 C292 362 312 352 340 344 C370 336 390 322 420 316" fill="none" stroke={C.ink} strokeWidth="16" strokeLinecap="round" />
      <path d="M268 380 C292 362 312 352 340 344 C370 336 390 322 420 316" fill="none" stroke={C.riverLight} strokeWidth="9" strokeLinecap="round" />
      {/* upstream tributaries meeting at Tuan */}
      <path d="M20 -10 C40 20 60 10 70 10" fill="none" stroke={C.ink} strokeWidth="20" strokeLinecap="round" />
      <path d="M20 -10 C40 20 60 10 70 10" fill="none" stroke={C.river} strokeWidth="12" strokeLinecap="round" />
      <path d="M130 -20 C110 0 90 0 70 10" fill="none" stroke={C.ink} strokeWidth="20" strokeLinecap="round" />
      <path d="M130 -20 C110 0 90 0 70 10" fill="none" stroke={C.river} strokeWidth="12" strokeLinecap="round" />
      {/* main river */}
      <path d={RIVER_PATH} fill="none" stroke={C.ink} strokeWidth="50" strokeLinecap="round" />
      <path d={RIVER_PATH} fill="none" stroke={C.river} strokeWidth="40" strokeLinecap="round" />
      <path d={RIVER_PATH} fill="none" stroke={C.riverLight} strokeWidth="6" strokeDasharray="10 22" strokeLinecap="round" opacity="0.9" />
      {/* islets */}
      <ellipse cx="274" cy="408" rx="26" ry="10" transform="rotate(38 274 408)" fill="#B6C49A" stroke={C.ink} strokeWidth="3" />
      <ellipse cx="410" cy="598" rx="16" ry="8" transform="rotate(55 410 598)" fill="#B6C49A" stroke={C.ink} strokeWidth="3" />
      {/* bridges as strokes */}
      {bridgePlaces.map((k) => (
        <BridgeMark key={k} x={PLACES[k].x} y={PLACES[k].y} color={activeBridges.includes(PLACES[k].bridge as number) ? C.gold : C.indigo} />
      ))}
      {showThuanAnBridge ? <BridgeMark x={540} y={930} angle={-62} color={C.gold} /> : null}
      {showConHenProject ? (
        <path d="M380 576 L440 620" stroke={C.gold} strokeWidth="8" strokeDasharray="10 7" strokeLinecap="round" />
      ) : null}
      {/* Thien Mu marker (7-tier) */}
      <g transform={`translate(${PLACES.thienMu.x + 26} ${PLACES.thienMu.y - 6})`}>
        {Array.from({ length: 7 }).map((_, i) => (
          <rect key={i} x={-7 + i * 0.8} y={-i * 5} width={14 - i * 1.6} height="5" fill={C.terracottaSoft} stroke={C.ink} strokeWidth="1.3" />
        ))}
      </g>
      {/* bank labels */}
      {showBanks ? (
        <g fontFamily={FONT_BODY} fontWeight={900} fontSize="16" fill={C.indigoSoft} letterSpacing="1">
          <text x="176" y="150" transform="rotate(60 176 150)">BỜ BẮC (TẢ NGẠN)</text>
          <text x="40" y="200" transform="rotate(60 40 200)">BỜ NAM (HỮU NGẠN)</text>
        </g>
      ) : null}
      {/* compass */}
      <g transform="translate(560 60)">
        <circle r="24" fill={C.paperCard} stroke={C.ink} strokeWidth="3" />
        <path d="M0 -20 L7 0 L0 20 L-7 0 Z" fill={C.terracotta} stroke={C.ink} strokeWidth="2" transform="rotate(20)" />
        <text x="10" y="-28" fontFamily={FONT_BODY} fontWeight={900} fontSize="15" fill={C.ink}>B</text>
      </g>
      {extra}
      {/* pins */}
      {bridgePlaces.map((k) => (
        <Pin key={`p${k}`} x={PLACES[k].x} y={PLACES[k].y} n={PLACES[k].bridge as number} active={activeBridges.includes(PLACES[k].bridge as number)} />
      ))}
      {/* labels */}
      {labels.map((k) => {
        const p = PLACES[k];
        const right = p.side ? p.side === "right" : p.x < 330;
        const tw = p.label.length * 9.4 + 18;
        const lx = right ? p.x + 22 : p.x - 22 - tw;
        return (
          <g key={`lb${k}`}>
            <rect x={lx} y={p.y - 18} width={tw} height="28" rx="6" fill={C.paperCard} stroke={C.ink} strokeWidth="2.5" />
            <text x={lx + tw / 2} y={p.y + 2} textAnchor="middle" fontFamily={FONT_BODY} fontWeight={800} fontSize="16" fill={C.ink}>
              {p.label}
            </text>
          </g>
        );
      })}
      <rect x={view[0]} y={view[1]} width={view[2]} height={view[3]} fill="none" stroke={C.ink} strokeWidth={STROKE.thin} opacity="0" />
    </svg>
  );
};
