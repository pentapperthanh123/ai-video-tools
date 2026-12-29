// EP17 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Cổng gỗ kéo lên, bóng hổ và bóng voi trên tường tròn
  { id: "s1", scene: "ep17-c1-s1", set: "khung17HoQuyen", light: "golden", at: [0, 3.4, 0], from: [30, 18, 14], to: [24, 4, 12], show: ["beasts"] },
  // Cồn Dã Viên, thuyền vua, vệt nước lao tới
  { id: "s2", scene: "ep17-c1-s2", set: "khung17DaVien", light: "day", at: [8, 5, 0], from: [62, -14, 18], to: [50, -2, 15] },
  // Tường gạch mọc lên thành vòng, thước đo 44 m
  { id: "s3", scene: "ep17-c2-s3", set: "khung17HoQuyen", light: "day", at: [0, 3, 0], from: [84, -30, 34], to: [70, -6, 28] },
  // Bóng hổ gầy đi, móng và nanh biến mất bằng nét vẽ
  { id: "s4", scene: "ep17-c3-s4", set: "khung17HoQuyen", light: "storm", at: [3, 2, 4], from: [12, -24, 12], to: [9.6, -10, 10], show: ["tiger"] },
  // Ô nguồn: dấu hỏi
  { id: "s5", scene: "ep17-c3-s5", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, 6, 8], to: [7, -4, 10], fov: 52, meo: { pose: "magnifying_glass", x: 270, floor: 1 } },
  // Khán đài vua, voi đứng trong nắng, hổ trong bóng
  { id: "s6", scene: "ep17-c4-s6", set: "khung17HoQuyen", light: "golden", at: [-2, 3.2, -3], from: [16, -20, 10], to: [13, -34, 9], show: ["elephant"], meo: { pose: "shrug_question", x: 235, y: 1680 } },
  // Tờ lịch 1904, cổng hạ xuống
  { id: "s7", scene: "ep17-c5-s7", set: "khung17HoQuyen", light: "day", at: [0, 4, 0], from: [40, 20, 18], to: [34, 10, 15], show: ["elephant"] },
  // Đấu trường trống, cỏ mọc, máy bay lên
  { id: "s8", scene: "ep17-c5-s8", set: "khung17HoQuyen", light: "golden", at: [0, 3, 0], from: [30, -8, 14], to: [58, -20, 24], meo: { pose: "neutral", x: 480 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
