// EP18 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Tô bún bốc khói, tấm biển quán bật sáng rồi bị đóng dấu hỏi
  { id: "s1", scene: "ep18-c1-s1", set: "khung18Quan", light: "day", at: [0, 3.4, 0], from: [21, -16, 8], to: [17, -4, 7], meo: { pose: "surprised", x: 250 } },
  // Báo 2016 chồng lên nhau, loa phóng thanh
  { id: "s2", scene: "ep18-c2-s2", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, -8, 8], to: [7, 4, 12], fov: 52, meo: { pose: "reading_archive", x: 270, floor: 1 } },
  // Tách tấm biển làm hai: logo có khóa, tên món không khóa
  { id: "s3", scene: "ep18-c2-s3", set: "khung18Quan", light: "day", at: [0, 3.8, 0], from: [17, 10, 7], to: [14, 0, 7], meo: { pose: "pointing", x: 260, y: 1660 } },
  // Con dấu di sản quốc gia, lịch 27/6/2025
  { id: "s4", scene: "ep18-c3-s4", set: "khung18To", light: "golden", at: [0, 2, 0], from: [11, -16, 24], to: [9, 0, 20], show: ["gio", "bo"] },
  // Bàn họp, gói mì trơn không nhãn
  { id: "s5", scene: "ep18-c3-s5", set: "khung18To", light: "day", at: [1.4, 2, 0], from: [13, 14, 18], to: [11.4, 4, 15], show: ["gio", "bo", "goi"], meo: { pose: "neutral", x: 250 } },
  // Lùi thời gian: gánh bún, cái giò heo hiện trước, lát bò thêm sau
  { id: "s6", scene: "ep18-c4-s6", set: "khung18To", light: "golden", at: [0, 2, 0], from: [9.6, -10, 26], to: [8, 10, 22], show: ["gio"] },
  // Tô bún quay chậm, nhiều tấm biển khắp nơi hiện quanh
  { id: "s7", scene: "ep18-c5-s7", set: "khung18Quan", light: "golden", at: [0, 3.8, 0], from: [16, 8, 8], to: [24, -8, 10], meo: { pose: "pointing", x: 250 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
