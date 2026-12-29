// EP16 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Bửu Thành ban đêm, máy trượt qua cổng đóng kín
  { id: "s1", scene: "ep16-c1-s1", set: "khung16BuuThanh", light: "night", at: [0, 5, 6], from: [46, -14, 10], to: [36, -4, 9], meo: { pose: "neutral", x: 330 } },
  // Đoàn đuốc đi vào rừng, tắt dần từng ngọn
  { id: "s2", scene: "ep16-c1-s2", set: "khung16BuuThanh", light: "night", at: [22, 3, 14], from: [30, 30, 12], to: [34, 46, 14], show: ["torch"] },
  // Trang sử lật nhanh, ô bằng chứng để trống
  { id: "s3", scene: "ep16-c2-s3", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, -6, 8], to: [6.8, 6, 12], fov: 52, meo: { pose: "magnifying_glass", x: 270, floor: 1 } },
  // Hồ sen, nhà tạ, nhà vua ngồi đọc sách
  { id: "s4", scene: "ep16-c3-s4", set: "khung16Ho", light: "golden", at: [-9, 5, -4], from: [44, 22, 12], to: [36, 8, 10], meo: { pose: "pointing", x: 250, floor: 0.3 } },
  // Công trường, chày giã vôi giơ lên
  { id: "s5", scene: "ep16-c3-s5", set: "khung16CongTruong", light: "day", at: [0, 3.4, 2], from: [26, -20, 12], to: [21, -6, 11], cast: (a, b) => [nguoi(101, a, b, [-1.4, 0, 6.6], { mode: "work" }), nguoi(103, a, b, [1.6, 0, 6.8], { mode: "work" }), nguoi(100, a, b, [3.8, 0, 6.2], { mode: "work" })] },
  // Chày vôi hóa thành bóng người khiêng, mờ dần
  { id: "s6", scene: "ep16-c3-s6", set: "khung16CongTruong", light: "golden", at: [0, 3.4, 2], from: [24, 18, 11], to: [20, 6, 10], meo: { pose: "shrug_question", x: 260 } },
  // Bản đồ lăng, dấu hỏi rơi rải rác
  { id: "s7", scene: "ep16-c4-s7", set: "khung16BuuThanh", light: "day", at: [0, 2, 4], from: [52, 10, 34], to: [44, -6, 28] },
  // Lùi khỏi Bửu Thành lúc rạng sáng
  { id: "s8", scene: "ep16-c5-s8", set: "khung16BuuThanh", light: "golden", at: [0, 5, 6], from: [38, 8, 9], to: [50, 16, 13], meo: { pose: "shrug_question", x: 250 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
