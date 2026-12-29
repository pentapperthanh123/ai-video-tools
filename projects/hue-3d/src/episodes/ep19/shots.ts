// EP19 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Mảnh chén vỡ bay lên, ghép thành con rồng
  { id: "s1", scene: "ep19-c1-s1", set: "khung19Cung", light: "golden", at: [0, 5.4, -5], from: [14, -12, 6], to: [11.4, 4, 5], show: ["dragon"] },
  // Lịch chạy 1920 → 1925 → 1931, lăng dựng dần
  { id: "s2", scene: "ep19-c1-s2", set: "khung19Lang", light: "day", at: [0, 18, -26], from: [92, -26, 12], to: [78, -10, 12] },
  // Đồng tiền chảy vào móng, con số 30% có dấu hỏi
  { id: "s3", scene: "ep19-c2-s3", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, 6, 8], to: [7, -6, 12], fov: 52, meo: { pose: "magnifying_glass", x: 270, floor: 1 } },
  // Tàu chở sắt thép cập bến, thùng sứ mở nắp
  { id: "s4", scene: "ep19-c2-s4", set: "khung19Ben", light: "day", at: [0, 5, 6], from: [48, 20, 16], to: [40, 6, 14], cast: (a, b) => [nguoi(101, a, b, [2, 1.6, 21], { mode: "work", scale: 1.6 }), nguoi(103, a, b, [-3, 1.6, 21], { walkTo: [1, 1.6, 21], scale: 1.6 })] },
  // Bàn tay thợ gắn từng mảnh lên tường
  { id: "s5", scene: "ep19-c3-s5", set: "khung19Cung", light: "golden", at: [2, 5.6, -6], from: [9, 14, 4], to: [7, -6, 3], show: ["dragon"] },
  // Tách đôi khung: bên chê, bên khen
  { id: "s6", scene: "ep19-c4-s6", set: "khung19Lang", light: "storm", at: [0, 18, -26], from: [84, 24, 12], to: [74, 12, 11], meo: { pose: "shrug_question", x: 250, y: 1540, floor: 3 } },
  // Hàng khách dài trước bậc thềm
  { id: "s7", scene: "ep19-c4-s7", set: "khung19Lang", light: "day", at: [0, 10, 0], from: [56, -22, 10], to: [46, -8, 9], show: ["queue"] },
  // Máy lướt từ ngai vua sang bàn tay thợ vô danh
  { id: "s8", scene: "ep19-c5-s8", set: "khung19Cung", light: "golden", at: [0, 5, -4], from: [11, 10, 6], to: [14, -4, 6], show: ["dragon"] },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
