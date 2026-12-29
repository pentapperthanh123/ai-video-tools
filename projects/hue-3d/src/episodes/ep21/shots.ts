// EP21 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Rừng thông, cổng rêu, hàng mộ nhỏ dần
  { id: "s1", scene: "ep21-c1-s1", set: "khung21KhuMo", light: "golden", at: [0, 3.6, -3], from: [34, -20, 13], to: [27, -6, 12], show: ["empty"] },
  // Hành lang cung, bóng người bưng khay đi qua
  { id: "s2", scene: "ep21-c2-s2", set: "khung21Cung", light: "golden", at: [0, 3.2, -4], from: [14, -6, 7], to: [11, 4, 6], cast: (a, b) => [nguoi(113, a, b, [-1.4, 0, -7], { walkTo: [-1, 0, -1.5] })] },
  // Thảo am nhỏ lớn dần thành chùa, tay đặt túi tiền
  { id: "s3", scene: "ep21-c3-s3", set: "khung21ThaoAm", light: "day", at: [0, 3, 0], from: [22, 18, 11], to: [18, 4, 10], show: ["hut"], meo: { pose: "neutral", x: 250 }, cast: (a, b) => [nguoi(113, a, b, [1.8, 0, 5], {}), nguoi(116, a, b, [3.4, 0, 4.6], {})] },
  // Biển chùa khắc chữ
  { id: "s4", scene: "ep21-c3-s4", set: "khung21ThaoAm", light: "golden", at: [0, 4, -8], from: [34, -12, 10], to: [27, 0, 9], show: ["pagoda"] },
  // Máy đẩy sát tấm bia, chữ hiện từng dòng
  { id: "s5", scene: "ep21-c4-s5", set: "khung21KhuMo", light: "golden", at: [0, 2.4, 1.6], from: [9, -14, 9], to: [6.6, 0, 7] },
  // Toàn cảnh ba bậc mộ
  { id: "s6", scene: "ep21-c4-s6", set: "khung21KhuMo", light: "day", at: [0, 2, -7], from: [46, 14, 34], to: [40, -4, 30], show: ["empty"] },
  // Rằm, khói hương, bóng nhà sư
  { id: "s7", scene: "ep21-c5-s7", set: "khung21KhuMo", light: "night", at: [0, 3, -2], from: [26, 16, 11], to: [22, 6, 10], show: ["empty", "incense"], cast: (a, b) => [nguoi(116, a, b, [2.4, 0, 8], { mode: "pray", yaw: 3.1, scale: 1.2 })] },
  // Hoàng hôn trên hàng bia
  { id: "s8", scene: "ep21-c5-s8", set: "khung21KhuMo", light: "golden", at: [0, 3.6, -3], from: [29, -12, 12], to: [34, -18, 14], show: ["empty", "incense"], meo: { pose: "neutral", x: 260, y: 1680 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
