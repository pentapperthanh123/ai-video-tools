// EP14 (bản khung): một hàng cho mỗi đoạn lời. from / to: [khoảng cách m, góc quanh °, góc cao °].
import { nguoi } from "../../three/actors";
import { type Row, storyboard } from "../../three/storyboard";
import { TIMING } from "./timing";
import { SPOKEN } from "./ui";

const ROWS: readonly Row[] = [
  // Ngọ Môn chiều, câu nói hiện từng chữ rồi bị đóng dấu hỏi
  { id: "s1", scene: "ep14-c1-s1", set: "khungNgoMon", light: "golden", at: [0, 12, 8], from: [78, -20, 8], to: [66, -8, 7], meo: { pose: "surprised", x: 250 } },
  // Đám đông trước Ngọ Môn, tờ chiếu mở ra
  { id: "s2", scene: "ep14-c1-s2", set: "khungNgoMon", light: "golden", at: [0, 9, 14], from: [88, 26, 14], to: [74, 8, 12], show: ["crowd"] },
  // Kính lúp chạy dọc bản chiếu in, không dòng nào sáng
  { id: "s3", scene: "ep14-c2-s3", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8, -8, 8], to: [6.6, 4, 12], fov: 52, meo: { pose: "magnifying_glass", x: 270, floor: 1 } },
  // Bóng ba người trong phái đoàn, một người bước lên
  { id: "s4", scene: "ep14-c2-s4", set: "khungNgoMon", light: "golden", at: [0, 9, 16], from: [60, -14, 10], to: [52, -4, 9], cast: (a, b) => [nguoi(2, a, b, [-2.4, 0, 34], { scale: 3 }), nguoi(4, a, b, [2.2, 0, 34.6], { scale: 3 })] },
  // Lịch lật ngược từ 30 về 17
  { id: "s5", scene: "ep14-c3-s5", set: "archive", light: "day", at: [-0.5, 2.6, 0], from: [8.4, 10, 8], to: [7.2, 0, 8], fov: 52, meo: { pose: "shrug_question", x: 270, floor: 1 } },
  // Tờ chiếu 17/8 bay ra, câu nói sáng lên; tờ 25/8 xếp cạnh
  { id: "s6", scene: "ep14-c3-s6", set: "archive", light: "golden", at: [0.2, 2.4, 0], from: [7.4, 6, 18], to: [5.8, -4, 24], fov: 52 },
  // Hai lớp giấy, câu nói bị cắt từ tờ này dán sang tờ kia
  { id: "s7", scene: "ep14-c4-s7", set: "khungNgoMon", light: "golden", at: [0, 12, 8], from: [84, 24, 10], to: [70, 12, 9], meo: { pose: "neutral", x: 250 } },
  // Lùi máy, Ngọ Môn hiện nay
  { id: "s8", scene: "ep14-c5-s8", set: "khungNgoMon", light: "day", at: [0, 13, 8], from: [70, -6, 8], to: [92, 4, 12], meo: { pose: "pointing", x: 250 } },
];

export const SHOTS = storyboard(TIMING.scenes, SPOKEN, ROWS);
export const COVER_SHOT = SHOTS[0];
