// EP20 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Chín nòng súng xếp hàng, mũ tướng quân rơi xuống từng khẩu
  { id: "s1", scene: "ep20-c1-s1", set: "khung20Sung", light: "golden", at: [0, 3, 1], from: [34, -34, 12], to: [24, -22, 10], meo: { pose: "surprised", x: 800 } },
  // Binh khí đồng đổ vào lò, chảy thành chín dòng
  { id: "s2", scene: "ep20-c2-s2", set: "khung20Lo", light: "golden", at: [0, 2.6, 0], from: [21, -14, 16], to: [17, 4, 14], cast: (a, b) => [nguoi(100, a, b, [-3.4, 0, 1], { mode: "work" }), nguoi(102, a, b, [3.2, 0, 0.6], { mode: "work" })] },
  // Tên từng khẩu sáng lên, cân so với voi
  { id: "s3", scene: "ep20-c2-s3", set: "khung20Sung", light: "day", at: [-4, 3, 1], from: [26, 30, 12], to: [22, 14, 11] },
  // Bàn thờ, người qua đường bỏ nón cúi chào
  { id: "s4", scene: "ep20-c3-s4", set: "khung20Sung", light: "golden", at: [0, 3.2, 3], from: [22, -12, 11], to: [17, 0, 10], show: ["altar", "shed"], cast: (a, b) => [nguoi(113, a, b, [-1.7, 0, 9.2], { mode: "pray", yaw: 2.8 }), nguoi(3, a, b, [1.8, 0, 9.4], { mode: "pray", yaw: 3.4 })] },
  // Ngựa kéo không nhúc nhích; lá thư mở ra; súng rùng mình lăn bánh
  { id: "s5", scene: "ep20-c4-s5", set: "khung20Sung", light: "day", at: [0, 3, 2], from: [20, 20, 10], to: [16, 8, 9], meo: { pose: "surprised", x: 250 }, cast: (a, b) => [nguoi(112, a, b, [2.2, 0, 7.4], { mode: "order", yaw: 2.4 })] },
  // Lửa trong thành, tay đóng thùng súng; nồi nấu đồng chờ sẵn
  { id: "s6", scene: "ep20-c5-s6", set: "khungNgoMon", light: "night", at: [0, 9, 8], from: [92, -22, 12], to: [78, -8, 10], show: ["fire"] },
  // Chín khẩu dưới nắng, bóng hai lá cờ lướt qua
  { id: "s7", scene: "ep20-c5-s7", set: "khung20Sung", light: "golden", at: [0, 3, 1], from: [24, -16, 10], to: [38, -30, 14], meo: { pose: "neutral", x: 430 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
