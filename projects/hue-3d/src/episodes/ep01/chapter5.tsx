// EP01 · chương 5: cùng một cây cầu, hai tấm biển. Chữ trên hai tấm biển 3D được dán bằng phép chiếu bốn góc.
import React from "react";
import { ShotSpec, V3 } from "../../three/spec";
import { INK } from "../../tokens";
import { BEATS as B } from "./beats";
import { BOARD_A, BOARD_B, BOARD_FACE } from "./set";
import { shotOf } from "./shots";
import { box, CH, display, drift, GOLD, Ink, PAPER, Pill, pj, pop, Put, ramp, RED, sayAt, Stamp, useT, W, win } from "./ui";

/** CSS matrix that carries a w x h box onto four sheet points (top-left, top-right, bottom-right, bottom-left) */
const quadMatrix = (w: number, h: number, p: readonly { x: number; y: number }[]): string | null => {
  const [p0, p1, p2, p3] = p;
  const dx1 = p1.x - p2.x, dx2 = p3.x - p2.x, dx3 = p0.x - p1.x + p2.x - p3.x, dy1 = p1.y - p2.y, dy2 = p3.y - p2.y, dy3 = p0.y - p1.y + p2.y - p3.y;
  const det = dx1 * dy2 - dx2 * dy1;
  if (det > -1) return null; // edge-on or seen from behind (y points down, so a board facing us has a negative determinant)
  const g = (dx3 * dy2 - dx2 * dy3) / det, k = (dx1 * dy3 - dx3 * dy1) / det;
  const m = [(p1.x - p0.x + g * p1.x) / w, (p1.y - p0.y + g * p1.y) / w, 0, g / w, (p3.x - p0.x + k * p3.x) / h, (p3.y - p0.y + k * p3.y) / h, 0, k / h, 0, 0, 1, 0, p0.x, p0.y, 0, 1];
  return `matrix3d(${m.map((v) => v.toFixed(9)).join(",")})`;
};

const U = 100; // text pixels per metre of board
const BoardText: React.FC<{ shot: ShotSpec; face: readonly V3[]; w: number; h: number; name: string; at: number; color: string; stone: boolean }> = ({ shot, face, w, h, name, at, color, stone }) => {
  const t = useT();
  if (t < shot.a || t >= shot.b) return null;
  const p = face.map((q) => pj(shot, t, q));
  if (p.some((q) => q.x < -W * 4 || q.x > W * 5)) return null;
  const m = quadMatrix(w * U, h * U, p);
  if (!m) return null;
  const hot = ramp(t, at - 0.05, 0.16), glow = t >= at ? Math.exp(-(t - at) / 0.5) : 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w * U, height: h * U, transformOrigin: "0 0", transform: m, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxSizing: "border-box",
      border: stone ? undefined : `7px solid ${PAPER}`, borderRadius: stone ? 0 : 12 }}>
      <div style={{ ...display(54, color), letterSpacing: 14, marginBottom: -10 }}>CẦU</div>
      <div style={{ ...display(stone ? 91 : 104, hot > 0 ? GOLD : color), textShadow: `0 0 ${10 + 50 * glow}px rgba(255,200,80,${0.25 * hot + 0.75 * glow})`, letterSpacing: 1 }}>{name}</div>
    </div>
  );
};

const Plate: React.FC<{ name: string; kind: "stone" | "road"; size?: number }> = ({ name, kind, size = 84 }) => (
  <div style={{ ...box(kind === "stone" ? "#6d6459" : "#1c55a8", PAPER, "16px 34px 2px"), outline: `5px solid ${kind === "stone" ? "#c9c0b1" : PAPER}`, outlineOffset: -17 }}>
    <span style={{ ...display(size, PAPER), padding: "0 8px" }}>{name}</span>
  </div>
);

const Versus: React.FC = () => {
  const t = useT(), a = B.c5_ten, end = CH.c5.end + 1.2, card = B.c5_tap2 - 0.04;
  if (t < a || t >= end) return null;
  const s1 = pop(t, a, 13, 180), s2 = pop(t, a + 0.12, 13, 180), up = ramp(t, card - 0.05, 0.4);
  return (
    <>
      <Put x={360 - 420 * (1 - s1)} y={372 - 26 * up} r={-3 + drift(t, 0.7, 2.9)} s={1 - 0.14 * up}><Plate name="TRƯỜNG TIỀN" kind="stone" /></Put>
      <Put x={712 + 460 * (1 - s2)} y={604 - 84 * up} r={3 + drift(t, 0.7, 2.9, 2)} s={1 - 0.14 * up}><Plate name="TRÀNG TIỀN" kind="road" /></Put>
      <Put x={W / 2} y={488 - 56 * up} s={pop(t, a + 0.3, 9, 230) * (1 + drift(t, 0.05, 0.9))} style={{ width: 118, height: 118, borderRadius: 99, background: GOLD, border: `7px solid ${INK}`, boxShadow: `6px 7px 0 ${INK}`, ...display(104, INK), textAlign: "center", lineHeight: "112px", boxSizing: "border-box" }}>≠</Put>
      <Stamp x={W / 2} y={842} at={sayAt("ep01-c5-tap-2", "nào mới là")} until={card + 0.05} size={84} r={-4}>TÊN NÀO LÀ TÊN GỐC?</Stamp>
      {t >= card ? (
        <Put x={W / 2} y={846} s={(1.5 - 0.5 * pop(t, card, 12, 200)) * (1 + drift(t, 0.012, 1.4))} o={win(t, card, end, 0.06)} r={-2 + drift(t, 0.6, 2.3)}>
          <div style={{ ...box(PAPER, INK, "26px 60px 20px"), borderWidth: 9, textAlign: "center", boxShadow: `14px 16px 0 ${INK}` }}>
            <Ink size={208} color={RED}>TẬP 02</Ink>
            <div style={{ ...display(55, INK), marginTop: 16 }}>Trường Tiền hay Tràng Tiền?</div>
          </div>
        </Put>
      ) : null}
    </>
  );
};

export const Chapter5: React.FC = () => {
  const t = useT();
  if (t < CH.c5.start - 0.05) return null;
  const not = sayAt("ep01-c5-tap-2", "vẫn chưa hết");
  return (
    <>
      <Stamp x={W / 2} y={430} at={not} until={B.c5_mot_cau - 0.05} size={134} r={-6}>CHƯA HẾT!</Stamp>
      <Put x={W / 2} y={420} s={pop(t, B.c5_mot_cau, 12, 210)} o={win(t, B.c5_mot_cau, B.c5_hai_bien - 0.03)} r={-2 + drift(t, 0.6, 2.2)}><Ink size={138}>1 CÂY CẦU</Ink></Put>
      <Put x={W / 2} y={408} s={pop(t, B.c5_hai_bien, 12, 210)} o={win(t, B.c5_hai_bien, B.c5_truong - 0.02)} r={2 + drift(t, 0.6, 2.2)}><Ink size={138} color={GOLD}>2 TẤM BIỂN</Ink></Put>
      <BoardText shot={shotOf("c5b")} face={BOARD_FACE.a} w={BOARD_A.w} h={BOARD_A.h} name="TRƯỜNG TIỀN" at={B.c5_truong} color="#f3e3c0" stone />
      <BoardText shot={shotOf("c5c")} face={BOARD_FACE.b} w={BOARD_B.w} h={BOARD_B.h} name="TRÀNG TIỀN" at={B.c5_trang} color="#ffffff" stone={false} />
      <Pill x={W / 2} y={350} at={B.c5_truong} until={B.c5_trang - 0.1} size={52} bg="#c9c0b1" fg={INK} r={-2}>Tấm biển thứ nhất</Pill>
      <Pill x={W / 2} y={350} at={B.c5_trang - 0.1} until={B.c5_ten} size={52} bg="#1c55a8" fg={PAPER} r={2}>Tấm biển thứ hai</Pill>
      <Versus />
    </>
  );
};
