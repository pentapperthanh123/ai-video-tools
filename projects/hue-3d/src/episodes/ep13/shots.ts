// EP13 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Cận tay ngai sơn son thếp vàng, vết nứt chạy, 14 mảnh tách ra lơ lửng
  { id: "s1", scene: "ep13-c1-s1", set: "khung13Dien", light: "golden", at: [-0.8, 3.4, -0.6], from: [8, -18, 10], to: [6.6, -28, 8], show: ["shards"] },
  // Đồng hồ và lịch lật tới trưa 24/5/2025; bóng người (không rõ mặt) bước qua dây chắn
  { id: "s2", scene: "ep13-c1-s2", set: "khung13Dien", light: "day", at: [0, 3.2, 0], from: [15, 12, 10], to: [12.5, 2, 9], show: ["arm", "rope"], cast: (a, b) => [nguoi(1, a, b, [-3.4, 0, 5.6], { walkTo: [-1.6, 0, 4], expr: "neutral" })] },
  // Ngai xoay chậm, nhãn bảo vật quốc gia hiện lên
  { id: "s3", scene: "ep13-c2-s3", set: "khung13Dien", light: "golden", at: [0, 2.4, 0], from: [12, 24, 8], to: [10.5, -10, 8], show: ["arm"], meo: { pose: "pointing", x: 250, floor: 0.5 } },
  // Tờ báo mở ra, dấu hỏi lớn bên dây chắn mỏng
  { id: "s4", scene: "ep13-c2-s4", set: "khung13Dien", light: "day", at: [0, 2.6, 0], from: [16, -14, 12], to: [14, -4, 10], show: ["rope", "shards"], meo: { pose: "shrug_question", x: 280, y: 1560 } },
  // Tách đôi khung: ngai thật vào thùng về bảo tàng, bản sao đặt vào điện
  { id: "s5", scene: "ep13-c3-s5", set: "khung13Dien", light: "golden", at: [0, 2.4, 0], from: [14, 0, 9], to: [11, 14, 8], show: ["arm", "rope"], meo: { pose: "surprised", x: 250, floor: 0.5 } },
  // Bàn thợ: mảnh gỗ ghép lại, quét sơn, thếp vàng
  { id: "s6", scene: "ep13-c4-s6", set: "khung13Xuong", light: "day", at: [0, 2.2, 0], from: [8.6, -16, 16], to: [7, 12, 20] },
  // Cửa điện mở, ngai thật vào chỗ cũ, nắng rọi
  { id: "s7", scene: "ep13-c4-s7", set: "khung13Dien", light: "day", at: [0, 3.8, 0], from: [15, -16, 9], to: [12.6, 0, 8], show: ["arm", "rope"] },
  // Đẩy máy sát tay ngai, một đường sáng mảnh hiện dọc chỗ ghép
  { id: "s8", scene: "ep13-c5-s8", set: "khung13Dien", light: "golden", at: [-0.9, 3.2, -0.8], from: [8, -30, 10], to: [5.6, -42, 8], show: ["arm", "seam"] },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
