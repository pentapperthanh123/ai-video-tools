// EP22 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Hai tà áo kéo co giữa Ngọ Môn và Tháp Rùa
  { id: "s1", scene: "ep22-c1-s1", set: "khung22SanKhau", light: "day", at: [0, 3, 0], from: [13.4, -10, 7], to: [11.6, 4, 6], show: ["rope"], meo: { pose: "shrug_question", x: 540 } },
  // Phủ chúa ở Phú Xuân, chiếu mở, người đổi áo
  { id: "s2", scene: "ep22-c2-s2", set: "khung22PhuXuan", light: "day", at: [0, 5, -4], from: [38, -18, 10], to: [31, -4, 9], cast: (a, b) => [nguoi(111, a, b, [0, 0, 5], { mode: "order", scale: 1.4 }), nguoi(113, a, b, [-3.4, 0, 6.4], { scale: 1.3 })] },
  // Năm mảnh vải bay lại ráp thành áo
  { id: "s3", scene: "ep22-c2-s3", set: "khung22NamThan", light: "golden", at: [0, 2.6, 0], from: [9, 14, 7], to: [7.6, -8, 6], show: ["panels"], meo: { pose: "pointing", x: 230 } },
  // Chợ quê Bắc Bộ, váy bị gạch chéo, người che mặt cười
  { id: "s4", scene: "ep22-c2-s4", set: "khung22Cho", light: "day", at: [0, 3.2, 0], from: [22, -16, 11], to: [18, 0, 10], cast: (a, b) => [nguoi(118, a, b, [-2, 0, 3], { expr: "shock", scale: 1.2 }), nguoi(1, a, b, [0.4, 0, 3.6], { expr: "laugh", scale: 1.2 }), nguoi(3, a, b, [2.6, 0, 3], { scale: 1.2 })] },
  // Phố Hà Nội 193x, kéo cắt vải, dáng áo ôm lại
  { id: "s5", scene: "ep22-c3-s5", set: "khung22Pho", light: "golden", at: [0, 3, 0], from: [13, 16, 7], to: [10, 2, 6], meo: { pose: "pointing", x: 280 } },
  // Dòng thời gian dài, đầu bên trái mờ sương
  { id: "s6", scene: "ep22-c4-s6", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, -6, 8], to: [7, 6, 12], fov: 52, meo: { pose: "reading_archive", x: 270, floor: 1 } },
  // Hai lớp áo chồng khít lên nhau
  { id: "s7", scene: "ep22-c5-s7", set: "khung22SanKhau", light: "golden", at: [0, 3, 0], from: [11, 8, 6], to: [14, -6, 8], meo: { pose: "pointing", x: 540 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
