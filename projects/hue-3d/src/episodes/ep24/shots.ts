// EP24 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Xóm tối, từng mâm cúng sáng lên dọc đường
  { id: "s1", scene: "ep24-c1-s1", set: "khung24Xom", light: "night", at: [0, 2.6, -2], from: [22, -8, 14], to: [17, 0, 11], show: ["tables"] },
  // Kinh thành đêm, ánh lửa sau tường
  { id: "s2", scene: "ep24-c2-s2", set: "khungNgoMon", light: "night", at: [0, 9, 6], from: [96, -20, 12], to: [82, -8, 10], show: ["fire"] },
  // Con số chập chờn rồi mờ đi
  { id: "s3", scene: "ep24-c2-s3", set: "khungNgoMon", light: "storm", at: [0, 10, 6], from: [86, 18, 10], to: [78, 10, 9] },
  // Tờ lịch âm 23/5
  { id: "s4", scene: "ep24-c3-s4", set: "khung24Xom", light: "night", at: [0, 2.6, -2], from: [17, 10, 12], to: [14, 2, 11], show: ["tables"], meo: { pose: "neutral", x: 300 } },
  // Máy lướt chậm trên mâm: cháo, cơm nắm, muối, thùng nước, nồi chè
  { id: "s5", scene: "ep24-c4-s5", set: "khung24Mam", light: "night", at: [0, 1.5, 0], from: [7.6, -20, 18], to: [6, 0, 16] },
  // Đống củi bén lửa, hơi nước bốc lên từ những bóng mờ
  { id: "s6", scene: "ep24-c4-s6", set: "khung24Mam", light: "night", at: [0, 1.6, 2.4], from: [10, 16, 12], to: [8, 4, 10], show: ["fire"] },
  // Đàn Âm Hồn, hương khói
  { id: "s7", scene: "ep24-c5-s7", set: "khung24Dan", light: "golden", at: [0, 4, -3], from: [26, -16, 10], to: [21, -2, 9], meo: { pose: "pointing", x: 330 } },
  // Lửa cháy thấp dần, bàn tay thêm củi
  { id: "s8", scene: "ep24-c5-s8", set: "khung24Xom", light: "night", at: [0, 2, 2], from: [13, -6, 11], to: [18, 4, 13], show: ["tables", "fire"], cast: (a, b) => [nguoi(3, a, b, [1.5, 0, 4.2], { mode: "work", yaw: -1.2 }), nguoi(110, a, b, [-1.6, 0, 3.6], { mode: "pray", yaw: 1 })] },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
