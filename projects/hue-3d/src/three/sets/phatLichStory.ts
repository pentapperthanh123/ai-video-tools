// EP14 (lễ phát lịch ở Ngọ Môn): toàn bộ nhân vật, thú và đạo cụ theo từng phân cảnh trong ep14/phan_canh.json.
// Mốc lời trong `m` khớp 1-1 với ep14/vo.json (108.7s). Bút lông gắn khớp bàn tay qua IK `at` (không nổi lơ lửng).
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, figure, flat, glow, lam, rod } from "../kit";
import { clamp01, lerp, ramp, smoother, type FolkExpr, type V3 } from "../spec";
import { makeElephant, makeHorse } from "./phatLichBeasts";
import { paintColumn, paintHan } from "./phatLichHan";
import { cloneBanSocProp } from "./phatLich";
import { C, clothTable, makeBell, makeBook, makeChest, makeDrum, makeFlags, makeLitter, makeOpenBook, pageTex, parasol, TAU } from "./phatLichKit";
import { Person, type Pose, type Role } from "./phatLichPeople";

export type Place = "cong" | "kham" | "lang" | "phong" | "sach";
export type PhatLichParams = {
  readonly at?: Place;
  readonly act?: string;
  readonly m?: Readonly<Record<string, number>>;
  readonly lanes?: number;
  readonly openBack?: boolean;
};

const PI = Math.PI;
const DECK = 5.84;
const COUNT: Record<Role, number> = { van: 9, vo: 8, linh: 8, dan: 14, khach: 6, vua: 1, tho: 3 };
const hop = (t: number, at: number, d = 0.45) => {
  const u = (t - at) / d;
  return u <= 0 || u >= 1 ? 0 : Math.sin(PI * u);
};

const memorialTex = () =>
  ctex("plMemorial", 768, 1024, (g) => {
    g.fillStyle = "#fbeecb";
    g.fillRect(0, 0, 768, 1024);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 16;
    g.strokeRect(28, 28, 712, 968);
    // Real Han calligraphy columns (right to left): 成泰元年 · 吏部 · 奏罪
    paintColumn(g, "成泰元年", 540, 88, 118, "#2b2228");
    paintColumn(g, "吏部", 330, 120, 126, "#2b2228");
    paintColumn(g, "奏罪", 125, 160, 134, "#c5342b");
    g.strokeStyle = "#b9a27a";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(70, 620);
    g.lineTo(698, 620);
    g.stroke();
  });

const memorial1849Tex = () =>
  ctex("plMem1849", 768, 1024, (g) => {
    g.fillStyle = "#fbeecb";
    g.fillRect(0, 0, 768, 1024);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 16;
    g.strokeRect(28, 28, 712, 968);
    paintColumn(g, "嗣德", 550, 96, 128, "#2b2228");
    paintColumn(g, "七月", 345, 120, 120, "#c5342b");
    paintColumn(g, "八月", 155, 120, 120, "#c5342b");
    paintHan(g, "罪", 310, 640, 160, "#c5342b");
  });

const sheetTex = () =>
  ctex("plDraftSheet", 768, 576, (g) => {
    g.fillStyle = "#fff6e0";
    g.fillRect(0, 0, 768, 576);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 6;
    g.strokeRect(24, 24, 720, 528);
    g.strokeStyle = "#d96a5a";
    g.lineWidth = 2.5;
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(24 + (i * 720) / 6, 24);
      g.lineTo(24 + (i * 720) / 6, 552);
      g.stroke();
    }
    for (let j = 1; j < 4; j++) {
      g.beginPath();
      g.moveTo(24, 24 + (j * 528) / 4);
      g.lineTo(744, 24 + (j * 528) / 4);
      g.stroke();
    }
    // Real delicate Han calligraphy columns pre-painted across the draft sheet (revealed progressively as scholar writes!)
    const cols = ["正月大", "初一吉", "初二吉", "初三凶", "初四吉", "初五吉"];
    cols.forEach((txt, ci) => {
      const cx = 640 - ci * 120;
      paintColumn(g, txt, cx, 52, 86, "#241c22", 1.75);
    });
  });

const memorialGeneralTex = () =>
  ctex("plMemGeneral", 768, 1024, (g) => {
    g.fillStyle = "#fbeecb";
    g.fillRect(0, 0, 768, 1024);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 16;
    g.strokeRect(28, 28, 712, 968);
    // General court law memorial (no 1889 date!): 欽天監 · 曆 · 奏罪
    paintColumn(g, "欽天監", 540, 120, 118, "#2b2228");
    paintHan(g, "lich", 300, 180, 150, "#2b2228");
    paintColumn(g, "奏罪", 115, 160, 134, "#c5342b");
    g.strokeStyle = "#b9a27a";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(70, 650);
    g.lineTo(698, 650);
    g.stroke();
  });

const lich1945Tex = () =>
  ctex("plLich1945", 512, 620, (g) => {
    g.fillStyle = "#fff5dc";
    g.fillRect(0, 0, 512, 620);
    g.fillStyle = "#b82a24";
    g.fillRect(0, 0, 512, 130);
    g.strokeStyle = "#e8b430";
    g.lineWidth = 10;
    g.strokeRect(14, 14, 484, 592);
    g.fillStyle = "#ffe699";
    g.font = "900 44px sans-serif";
    g.textAlign = "center";
    g.fillText("TRIỀU NGUYỄN", 256, 62);
    g.font = "700 26px sans-serif";
    g.fillText("LỄ BAN SÓC CUỐI CÙNG", 256, 106);
    g.fillStyle = "#c5342b";
    g.font = "900 148px sans-serif";
    g.fillText("1945", 256, 305);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(54, 345);
    g.lineTo(458, 345);
    g.stroke();
    paintHan(g, "lich", 190, 385, 132, "#241c22");
    g.fillStyle = "#6b4a30";
    g.font = "700 28px sans-serif";
    g.fillText("THÁNG CHẠP · ÂM LỊCH", 256, 566);
  });

const phoneScreenTex = () =>
  ctex("plPhoneScreen", 512, 1024, (g) => {
    g.fillStyle = "#f4f8ff";
    g.fillRect(0, 0, 512, 1024);
    g.fillStyle = "#174a9c";
    g.fillRect(0, 0, 512, 220);
    g.fillStyle = "#ffffff";
    g.font = "800 32px sans-serif";
    g.textAlign = "center";
    g.fillText("LỊCH HÔM NAY", 256, 98);
    g.fillStyle = "#ffd23f";
    g.font = "900 72px sans-serif";
    g.fillText("MỒNG 1", 256, 182);
    // Lunar/Solar pill banner
    g.fillStyle = "#e3eeff";
    g.fillRect(36, 248, 440, 62);
    g.fillStyle = "#174a9c";
    g.font = "800 26px sans-serif";
    g.fillText("ÂM LỊCH · DƯƠNG LỊCH", 256, 288);
    // Calendar month card
    g.fillStyle = "#ffffff";
    g.fillRect(32, 336, 448, 560);
    g.strokeStyle = "#c8d6ec";
    g.lineWidth = 4;
    g.strokeRect(32, 336, 448, 560);
    // Weekday headers
    const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    g.font = "800 22px sans-serif";
    days.forEach((d, c) => {
      g.fillStyle = c === 6 ? "#c5342b" : "#4b5a78";
      g.fillText(d, 64 + c * 64, 378);
    });
    // Grid cells + highlighted "1" cell
    let num = 1;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const cx = 64 + c * 64;
        const cy = 445 + r * 88;
        if (r === 0 && c === 0) {
          g.fillStyle = "#c5342b";
          g.beginPath();
          g.arc(cx, cy - 8, 28, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#fff6e0";
          g.font = "900 30px sans-serif";
          g.fillText("1", cx, cy + 3);
        } else if (num <= 30) {
          g.fillStyle = c === 6 ? "#c5342b" : "#242c3d";
          g.font = "700 26px sans-serif";
          g.fillText(String(num), cx, cy + 2);
        }
        num++;
      }
    }
    // Bottom royal gold reminder bar
    g.fillStyle = "#f5c93f";
    g.fillRect(36, 920, 440, 68);
    g.fillStyle = "#241c22";
    g.font = "800 25px sans-serif";
    g.fillText("NGÀY TỐT · ĐẦU NĂM MỚI", 256, 963);
  });

export const buildPhatLichStory = (st: Record<Place, THREE.Group>, hall = false) => {
  const people = Object.fromEntries(
    (Object.keys(COUNT) as Role[]).map((r) => [
      r,
      Array.from({ length: hall ? (r === "van" || r === "vo" ? 6 : 0) : COUNT[r] }, (_, i) => new Person(r, i)),
    ]),
  ) as Record<Role, Person[]>;
  const all = Object.values(people).flat();
  const any = new THREE.Group();
  for (const q of all) any.add(q.f.group);
  st.cong.add(any);

  const add = <T extends THREE.Object3D>(o: T, to: THREE.Object3D = any): T => {
    to.add(o);
    o.visible = false;
    return o;
  };
  const solid = (fn: (b: Batch) => void, to?: THREE.Object3D) => {
    const g = new THREE.Group();
    const b = new Batch();
    fn(b);
    b.build(g);
    return add(g, to);
  };

  const H = hall
    ? null
    : (() => {
        // Master-grade Blender hero props (`ban_soc_props.glb`) with graceful procedural fallbacks
        const chest = (() => {
          const bodyMesh = cloneBanSocProp("BS_HomLichBody");
          const lidMesh = cloneBanSocProp("BS_HomLichLid");
          if (bodyMesh && lidMesh) {
            const group = new THREE.Group();
            group.add(bodyMesh);
            lidMesh.position.set(0, 0.85, -0.51);
            group.add(lidMesh);
            const shine = new THREE.Mesh(
              new THREE.PlaneGeometry(1.48, 0.84).rotateX(-PI / 2).translate(0, 0.62, 0),
              glow("#ffd45a", 1.5),
            );
            group.add(shine);
            return {
              group,
              h: 0.85,
              d: 1.02,
              open: (k: number) => {
                lidMesh.rotation.x = -1.9 * k;
                shine.visible = k > 0.03;
              },
            };
          }
          return makeChest(1.7);
        })();
        const litter = cloneBanSocProp("BS_KieuVua") ?? makeLitter();
        const ele = makeElephant();
        const horse = makeHorse();
        const drum = (() => {
          const m = cloneBanSocProp("BS_TrongLau");
          if (m) {
            const group = new THREE.Group();
            group.add(m);
            return { group, skin: m };
          }
          return makeDrum();
        })();
        const bell = (() => {
          const frame = cloneBanSocProp("BS_ChuongFrame");
          const body = cloneBanSocProp("BS_ChuongBody");
          if (frame && body) {
            const group = new THREE.Group();
            group.add(frame);
            body.position.set(0, 2.72, 0); // exact suspension hook pivot — frame stays ROCK SOLID!
            group.add(body);
            return { group, bell: body };
          }
          return makeBell();
        })();
        const open = makeOpenBook();
        const flags = makeFlags([
          [-6.6, 0, 13, 1],
          [6.6, 0, 13, 1],
          [-6.6, 0, 20, 1],
          [6.6, 0, 20, 1],
          [-6.6, 0, 27, 1],
          [6.6, 0, 27, 1],
        ]);
        for (const g of [chest.group, litter, ele.group, horse.group, drum.group, bell.group, flags.group, open.group]) add(g);

        const anVangTable = (() => {
          const m = cloneBanSocProp("BS_AnVang");
          if (m) return add(m);
          return solid((b) => clothTable(b, 2.5, 0.95, 1.25));
        })();
        const woodblockProp = (() => {
          const m = cloneBanSocProp("BS_VanKhacGo");
          if (m) return add(m);
          return solid((b) => {
            b.add(boxC(0, 0.03, 0, 0.84, 0.06, 0.62), flat("#a34328")).add(boxC(0, 0.065, 0, 0.74, 0.015, 0.52), flat("#7a281d"));
          });
        })();
        const sealProp = (() => {
          const m = cloneBanSocProp("BS_ConDauVua");
          if (m) return add(m);
          return solid((b) => {
            b.add(boxC(0, 0.035, 0, 0.18, 0.07, 0.18), flat("#c5342b"))
              .add(rod([0, 0.07, 0], [0, 0.16, 0], 0.036, 10), flat(C.gold))
              .add(new THREE.SphereGeometry(0.055, 12, 10).translate(0, 0.19, 0), flat(C.gold));
          });
        })();
        const ingotsTrayProp = (() => {
          const m = cloneBanSocProp("BS_NgoiBac1842");
          if (m) return add(m);
          return solid((b) => {
            b.add(boxC(0, 0.05, 0, 1.2, 0.08, 0.65), flat("#c5342b"));
            for (const ix of [-0.36, 0, 0.36]) b.add(boxC(ix, 0.14, 0, 0.28, 0.12, 0.18), flat("#e2e9f2"));
          });
        })();
        const phoneProp = (() => {
          const g = new THREE.Group();
          const m = cloneBanSocProp("BS_SmartphoneHand");
          if (m) {
            g.add(m);
          } else {
            const b = new Batch();
            b.add(boxC(0, 1.05, 0, 1.04, 2.02, 0.1), flat("#242630")).build(g);
          }
          const scr = new THREE.Mesh(
            new THREE.PlaneGeometry(0.92, 1.84),
            lam("pl:phone", () => ({ map: phoneScreenTex(), emissive: "#5a8de0", emissiveIntensity: 0.22 }), 0.9),
          );
          scr.position.set(0, 1.05, 0.068);
          scr.name = "phoneScreen";
          g.add(scr);
          return add(g);
        })();
        const block1945Prop = (() => {
          const g = new THREE.Group();
          const m = cloneBanSocProp("BS_Lich1945Stand");
          if (m) {
            g.add(m);
          } else {
            const b = new Batch();
            b.add(boxC(0, 0, 0, 1.72, 2.24, 0.14), flat("#c5342b")).build(g);
          }
          const face = new THREE.Mesh(
            new THREE.PlaneGeometry(1.36, 1.60),
            lam("pl:lich1945", () => ({ map: lich1945Tex() }), 0.9),
          );
          face.position.set(0, -0.14, 0.156);
          g.add(face);
          return add(g);
        })();

        const giayVangStackProp = (() => {
          const m = cloneBanSocProp("BS_GiayVangStack");
          if (m) return add(m);
          return solid((b) => b.add(boxC(0, 0.05, 0, 0.5, 0.09, 0.66), figure("#f5c230")));
        })();
        const hopSonTrienProp = (() => {
          const m = cloneBanSocProp("BS_HopSonTrien");
          if (m) return add(m);
          return solid((b) => b.add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 16).translate(0, 0.03, 0), flat("#c5342b")));
        })();
        const lichDongQuyenProp = (() => {
          const m = cloneBanSocProp("BS_LichDongQuyen");
          if (m) return add(m);
          return solid((b) => b.add(boxC(0, 0.2, 0, 0.45, 0.38, 0.6), figure("#f5c230")));
        })();
        const chieuPhatProp = (() => {
          const m = cloneBanSocProp("BS_ChieuPhat");
          if (m) return add(m);
          return solid((b) => b.add(boxC(0, 0.02, 0, 1.45, 0.03, 1.95), flat("#dfb458")));
        })();
        const comicBurstProp = (() => {
          const g = new THREE.Group();
          const sh = new THREE.Shape();
          const spikes = 10;
          for (let i = 0; i < spikes * 2; i++) {
            const r = i % 2 === 0 ? 0.44 : 0.18;
            const a = (i / (spikes * 2)) * TAU;
            if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          sh.closePath();
          const outer = new THREE.Mesh(new THREE.ShapeGeometry(sh), glow("#ff5a2a", 1.8));
          const inner = new THREE.Mesh(new THREE.ShapeGeometry(sh).scale(0.58, 0.58, 1), glow("#ffe66b", 2.0));
          inner.position.z = 0.02;
          outer.layers.set(3);
          inner.layers.set(3);
          g.add(outer, inner);
          return add(g);
        })();
        const deskProp = (() => {
          const g = new THREE.Group();
          const b = new Batch();
          for (const [x, z] of [
            [0, 0.62],
            [-2.35, -0.9],
            [1.95, 0.48],
          ] as const) {
            b.add(boxC(x, 0.78, z, 1.75, 0.09, 0.95), flat("#8a4a2a")).add(boxC(x, 0.6, z + 0.42, 1.65, 0.2, 0.05), flat("#a8322a"));
            for (const u of [-0.78, 0.78])
              for (const w of [-0.38, 0.38]) b.add(rod([x + u, 0, z + w], [x + u, 0.76, z + w], 0.05, 6), flat("#7a4327"));
            const sz = z - 0.72;
            b.add(boxC(x, 0.46, sz, 0.56, 0.06, 0.42), flat("#7a4327"));
            for (const u of [-0.22, 0.22])
              for (const w of [-0.15, 0.15]) b.add(rod([x + u, 0, sz + w], [x + u, 0.45, sz + w], 0.036, 6), flat("#5f331d"));
          }
          b.build(g);
          // Mount authentic Blender Slate Inkstone + Celadon Brush Pot on each desk (replaces ugly cyan plastic cup!)
          for (const [x, z] of [
            [0, 0.62],
            [-2.35, -0.9],
            [1.95, 0.48],
          ] as const) {
            const set = cloneBanSocProp("BS_NghienMucOngBut");
            if (set) {
              set.position.set(x, 0.825, z - 0.05);
              g.add(set);
            }
          }
          return add(g);
        })();

        return {
          chest,
          litter,
          ele,
          horse,
          drum,
          bell,
          flags,
          open,
          table: anVangTable,
          small: solid((b) => {
            clothTable(b, 1.7, 0.95, 0.95);
            b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 16).translate(0, 1.1, 0), flat(C.bronze));
          }),
          villageTable: solid((b) => {
            b.add(boxC(0, 0.78, 0, 2.1, 0.1, 1.25), flat("#8a542f"));
            for (const x of [-0.9, 0.9]) for (const z of [-0.5, 0.5]) b.add(rod([x, 0, z], [x, 0.76, z], 0.06, 8), flat("#6b3f22"));
          }),
          books: Array.from({ length: 30 }, () => add(makeBook(1))),
          shades: solid((b) => {
            for (const x of [-1.25, 1.25]) parasol(b, x, 0, 3.0, 0.85, C.yellow);
          }),
          follow: solid((b) => {
            parasol(b, -0.95, 0, 3.7, 0.95, C.yellow);
            parasol(b, 0.95, 0, 3.7, 0.95, "#e2453c");
          }),
          throne: solid((b) => {
            b.add(boxC(0, 0.3, 0, 2.6, 0.6, 2.0), flat("#c5342b"))
              .add(boxC(0, 0.62, 0, 2.7, 0.08, 2.1), flat(C.gold))
              .add(boxC(0, 0.95, -0.1, 1.05, 0.6, 0.7), flat("#d9982c"))
              .add(boxC(0, 1.42, -0.46, 1.15, 0.62, 0.12), flat("#c5342b"))
              .add(boxC(0, 1.76, -0.46, 1.25, 0.1, 0.16), flat(C.gold));
            for (const s of [-1, 1]) b.add(boxC(s * 0.56, 1.3, -0.08, 0.12, 0.3, 0.72), flat(C.gold));
          }),
          desk: deskProp,
          sheet: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.58).rotateX(-PI / 2), lam("pl:sheet", () => ({ map: sheetTex() }), 0.85));
            m.receiveShadow = true;
            return add(m);
          })(),
          // Blank paper mask tiles covering unread calligraphy columns, lifted one-by-one as the scholar writes!
          inkMask: Array.from({ length: 18 }, (_, i) => {
            const col = Math.floor(i / 3);
            const row = i % 3;
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.165).rotateX(-PI / 2), flat("#fff6e0"));
            m.position.set(0.28 - col * 0.115, 0.834, 0.45 + row * 0.17);
            return add(m);
          }),
          woodblock: woodblockProp,
          printedSheets: Array.from({ length: 4 }, () => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(0.68, 0.52).rotateX(-PI / 2),
              lam("pl:prsheet", () => ({ map: pageTex(1), side: THREE.DoubleSide }), 0.85),
            );
            m.castShadow = true;
            return add(m);
          }),
          giayVangStack: giayVangStackProp,
          hopSonTrien: hopSonTrienProp,
          lichDongQuyen: lichDongQuyenProp,
          chieuPhat: chieuPhatProp,
          comicBurst: comicBurstProp,
          // Thin drifting golden sheets for Tháng 9 animation + crimson stamp mark for Tháng 10!
          yellowCovers: Array.from({ length: 4 }, () => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.62).rotateX(-PI / 2), lam("pl:ycover", () => ({ color: "#f6c93b", side: THREE.DoubleSide }), 0.85));
            m.castShadow = true;
            return add(m);
          }),
          redSealMark: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18).rotateX(-PI / 2), flat("#c5342b"));
            return add(m);
          })(),
          seal: sealProp,
          ingotsTray: ingotsTrayProp,
          memorialGeneral: solid((b) => {
            b.add(new THREE.PlaneGeometry(2.5, 3.2).translate(0, 2.75, 0), lam("pl:memGeneral", () => ({ map: memorialGeneralTex(), side: THREE.DoubleSide }), 0.9))
              .add(rod([-1.42, 4.38, 0], [1.42, 4.38, 0], 0.08, 10), flat("#a8322a"))
              .add(rod([-1.34, 1.12, 0], [1.34, 1.12, 0], 0.08, 10), flat("#a8322a"));
            for (const s of [-1, 1])
              b.add(rod([s * 1.56, 0, -0.12], [s * 1.56, 4.65, -0.12], 0.08, 10), flat("#7a231f")).add(
                new THREE.SphereGeometry(0.13, 10, 8).translate(s * 1.42, 4.38, 0),
                flat(C.gold),
              );
          }),
          memorial: solid((b) => {
            b.add(new THREE.PlaneGeometry(2.5, 3.15).translate(0, 2.65, 0), lam("pl:memorial", () => ({ map: memorialTex(), side: THREE.DoubleSide }), 0.9))
              .add(rod([-1.42, 4.24, 0], [1.42, 4.24, 0], 0.08, 10), flat("#a8322a"))
              .add(rod([-1.34, 1.06, 0], [1.34, 1.06, 0], 0.08, 10), flat("#a8322a"));
            for (const s of [-1, 1])
              b.add(rod([s * 1.56, 0, -0.12], [s * 1.56, 4.55, -0.12], 0.08, 10), flat("#7a231f")).add(
                new THREE.SphereGeometry(0.13, 10, 8).translate(s * 1.42, 4.24, 0),
                flat(C.gold),
              );
          }),
          memorial1849: solid((b) => {
            b.add(new THREE.PlaneGeometry(2.35, 2.95).translate(0, 2.45, 0), lam("pl:mem1849", () => ({ map: memorial1849Tex(), side: THREE.DoubleSide }), 0.9))
              .add(rod([-1.32, 3.94, 0], [1.32, 3.94, 0], 0.08, 10), flat("#a8322a"))
              .add(rod([-1.24, 0.96, 0], [1.24, 0.96, 0], 0.08, 10), flat("#a8322a"));
          }),
          tally: Array.from({ length: 11 }, (_, i) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.82, 0.05), flat("#d8281f"));
            m.position.set(-1.0 + i * 0.2, 2.15, 0.04);
            m.rotation.z = -0.06 + 0.05 * Math.sin(i * 2.1);
            return add(m);
          }),
          inkRing: (() => {
            const m = new THREE.Mesh(
              new THREE.TorusGeometry(0.42, 0.068, 12, 36).rotateX(-PI / 2),
              flat("#181216"),
            );
            return add(m);
          })(),
          eclipseSun: (() => {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(new THREE.CircleGeometry(1.65, 44), glow("#ffd23f", 1.8)));
            return add(g);
          })(),
          eclipseMoon: (() => {
            const m = new THREE.Mesh(new THREE.CircleGeometry(1.62, 44), flat("#161520"));
            return add(m);
          })(),
          phone: phoneProp,
          block: block1945Prop,
          leaves: Array.from({ length: 7 }, () => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(1.32, 1.56, 6, 6),
              lam("pl:leaf1945", () => ({ map: lich1945Tex(), side: THREE.DoubleSide }), 0.85),
            );
            m.castShadow = true;
            return add(m);
          }),
          cams: Array.from({ length: 3 }, () =>
            solid((b) => {
              b.add(boxC(0, 0, 0, 0.16, 0.3, 0.025), figure("#241c22", 0)).add(boxC(0, 0, -0.016, 0.14, 0.27, 0.004), glow("#9ad0ff", 1.1));
            }),
          ),
          ropeway: solid((b) => {
            for (const z of [2, 4.4, 6.8, 9.2])
              b.add(rod([0, 0, z], [0, 1.05, z], 0.06, 8), flat("#a8322a")).add(new THREE.SphereGeometry(0.1, 8, 8).translate(0, 1.1, z), flat(C.gold));
            for (const z of [2, 4.4, 6.8]) {
              b.add(rod([0, 0.95, z], [0, 0.78, z + 1.2], 0.035, 6), flat("#e2453c")).add(
                rod([0, 0.78, z + 1.2], [0, 0.95, z + 2.4], 0.035, 6),
                flat("#e2453c"),
              );
            }
          }),
          hats: Array.from({ length: 2 }, () => {
            const g = new THREE.Group();
            const h = new Person("van", 0).hat;
            h.position.set(0, -0.2, 0);
            g.add(h);
            return add(g);
          }),
          rays: (() => {
            const g = new THREE.Group();
            const m = new THREE.MeshBasicMaterial({ color: "#ffd23c", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide });
            for (let i = 0; i < 9; i++) {
              const a = -1.15 + (i * 2.3) / 8;
              const sh = new THREE.Shape();
              sh.moveTo(-0.05, 0);
              sh.lineTo(0.05, 0);
              sh.lineTo(0.42, 5.5);
              sh.lineTo(-0.42, 5.5);
              sh.closePath();
              const q = new THREE.Mesh(new THREE.ShapeGeometry(sh).rotateZ(-a), m);
              q.layers.set(3);
              g.add(q);
            }
            return add(g);
          })(),
        };
      })();

  const props = H
    ? [
        H.chest.group, H.litter, H.ele.group, H.horse.group, H.drum.group, H.bell.group, H.flags.group, H.open.group,
        H.table, H.small, H.villageTable, ...H.books, H.shades, H.follow, H.throne, H.desk, H.sheet, ...H.inkMask, H.woodblock,
        ...H.printedSheets, H.giayVangStack, H.hopSonTrien, H.lichDongQuyen, H.chieuPhat, H.comicBurst, ...H.yellowCovers,
        H.redSealMark, H.seal, H.ingotsTray, H.memorialGeneral, H.memorial, H.memorial1849, ...H.tally,
        H.inkRing, H.eclipseSun, H.eclipseMoon, H.phone, H.block, ...H.leaves, ...H.cams, H.ropeway, ...H.hats, H.rays,
      ]
    : [];

  const show = (o: THREE.Object3D, x: number, y: number, z: number, yaw = 0, s = 1) => {
    o.visible = true;
    o.position.set(x, y, z);
    o.rotation.set(0, yaw, 0);
    o.scale.setScalar(s);
    return o;
  };
  let T = 0;
  const P = (r: Role, i: number, p: V3, o: Omit<Pose, "p"> = {}) => people[r][i]?.put(T, { p, ...o });
  const go = (r: Role, i: number, a: V3, b: V3, t0: number, t1: number, yaw: number, o: Omit<Pose, "p" | "yaw" | "walk"> = {}) => {
    const k = clamp01((T - t0) / (t1 - t0));
    const mv = k > 0 && k < 1;
    P(r, i, [lerp(a[0], b[0], k), a[1], lerp(a[2], b[2], k)], {
      yaw: mv ? Math.atan2(b[0] - a[0], b[2] - a[2]) : k <= 0 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : yaw,
      walk: mv,
      ...o,
    });
  };
  const ranks = (z0: number, rows: number, yaw: number, o: (i: number) => Omit<Pose, "p" | "yaw"> = () => ({}), dx = 2.5, gap = 1.7) => {
    for (let i = 0; i < 8; i++) {
      const c = i % 2;
      const r = Math.floor(i / 2);
      if (r >= rows) break;
      // Screen LEFT (-X) = Quan Văn (blue, round cap); Screen RIGHT (+X) = Quan Võ (red, square cap)
      P("van", i, [-dx - c * 1.35, 0, z0 + r * gap], { yaw, ...o(i) });
      P("vo", i, [dx + c * 1.35, 0, z0 + r * gap], { yaw, ...o(i + 1) });
    }
  };
  const guards = (z: number) => {
    P("linh", 6, [-2.35, 0, z], { hands: "spear", expr: "stern" });
    P("linh", 7, [2.35, 0, z], { hands: "spear", expr: "stern" });
  };
  const chestAt = (x: number, z: number, k: number, y = 0.95) => {
    if (!H) return;
    show(H.table, x, y - 0.95, z);
    show(H.chest.group, x, y + 0.1, z);
    H.chest.open(k);
  };

  const ACT: Record<string, (t: number, m: Readonly<Record<string, number>>) => void> = {
    mo_hom: (t, m) => {
      if (!H) return;
      const o = ramp(t, m.open, 0.55);
      chestAt(0, 8, o);
      show(H.flags.group, 0, 0, -2);
      if (o > 0.05) {
        show(H.rays, 0, 1.5, 7.7);
        H.rays.scale.setScalar(0.3 + 0.7 * o);
      }
      H.books.slice(0, 11).forEach((b, i) => {
        const u = clamp01((t - m.fly - i * 0.055 + 0.25) / 1.25);
        if (u <= 0) return;
        const a = (i / 11) * TAU + 0.4;
        const e = smoother(u);
        show(
          b,
          Math.cos(a) * (0.5 + 1.25 * e),
          1.7 + 2.35 * Math.sin(e * 1.85) + Math.sin(a) * 0.75 * e + 0.05 * Math.sin(t * 3 + i),
          8 + 1.6 * e + 0.5 * Math.sin(a * 2),
        );
        b.rotation.set(lerp(0.2, 1.25, e) + 0.12 * Math.sin(t * 2.4 + i), Math.sin(a) * 0.3, Math.cos(a) * -0.35);
        b.scale.setScalar(0.5 + 0.75 * e);
      });
      guards(3.2);
    },

    vua_ban: (t, m) => {
      if (!H) return;
      P("vua", 0, [0.0, DECK + 0.12, -1.75], { yaw: 0, hands: "hot", k: 0, expr: "neutral", s: 1.08 });
      show(H.shades, 0, DECK, -2.0);
      const bow = (i: number) => 0.62 * ramp(t, m.vua - 0.35 + (i % 4) * 0.05, 0.4);
      ranks(20.5, 4, PI, (i) => ({ bow: bow(i), expr: "neutral", s: 1.25 }), 2.9, 2.3);
      chestAt(0, 19, 1);
      show(H.flags.group, 0, 0, 10);
    },

    day_ngo_mon: (t) => {
      if (!H) return;
      ranks(5, 4, PI, () => ({}), 2.5, 1.9);
      chestAt(0, 3.4, 0);
      show(H.flags.group, 0, 0, -9).scale.x = 0.8;
      show(H.shades, 0, DECK, -2.2);
      show(H.throne, 0, DECK, -2.4);
      void t;
    },

    canh_bao_luat: (t, m) => {
      if (!H) return;
      const k = ramp(t, m.sai, 0.35);
      const isRoi = t >= m.roi - 0.65;
      show(H.memorialGeneral, 0, -0.58, 5.2);
      if (!isRoi) {
        // Phase 1 ("Lịch mà sai, người làm lịch phải nhận tội"): mandarin kneels offering rolled royal scroll (`BS_ToSoDang`)!
        P("van", 0, [-0.55, 0, 6.95], { yaw: 0.2, kneel: k, bow: 0.38 * k, expr: k > 0.3 ? "shock" : "nervous", hands: "scroll", k });
        P("vo", 0, [0.75, 0, 6.85], { yaw: -0.25, expr: "nervous", hands: "cap" });
        for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 1.75, 0, 6.2], { hands: "spear", expr: "stern" });
      } else {
        // Phase 2 ("Buổi lễ mà lộn xộn, quan bị đề nghị phạt roi"): heavy two-handed wooden trượng (`BS_GayTruong`)!
        const ph = Math.max(0, t - (m.roi - 0.55));
        const cyc = (ph * 2.3) % 1;
        const swing = cyc < 0.45 ? smoother(cyc / 0.45) : 1 - smoother((cyc - 0.45) / 0.55);
        const hit = cyc > 0.36 && cyc < 0.58;
        show(H.chieuPhat, 0.35, 0.01, 7.1, 0, 0.9);
        P("van", 0, [-1.45, 0, 7.0], { yaw: 0.5, kneel: 1, bow: 0.35, expr: "shock", hands: "scroll", k: 1 });
        P("vo", 0, [0.45, hit ? 0.05 : 0, 7.1], { yaw: PI / 2, kneel: 1, bow: 0.72 + (hit ? 0.12 : 0), expr: "shock", hands: "mouth" });
        P("linh", 0, [-0.46, 0, 7.15], { yaw: PI / 2, hands: "whip", k: swing, noSpear: true, expr: "stern" });
        P("linh", 1, [1.85, 0, 6.2], { yaw: -0.25, hands: "spear", expr: "stern" });
        if (hit) {
          const br = show(H.comicBurst, 0.32, 0.85, 7.55, 0, 0.9 + 0.25 * Math.sin(cyc * PI * 4));
          br.rotation.z = ph * 3;
        }
      }
    },

    // c2: Tháng Hai Khâm Thiên Giám NGỒI viết lịch (chữ Hán thật hiện dần, bút nghiêng tự nhiên không đâm cằm!)
    tinh_lich_t2: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      show(H.sheet, 0, 0.832, 0.62);
      const u = clamp01((t - m.a) / 3.8);
      const n = u * 18;
      // Lift blank mask tiles progressively to reveal real calligraphic Han characters underneath!
      H.inkMask.forEach((q, i) => {
        q.visible = i >= n;
      });
      const idx = Math.min(17, Math.floor(n));
      const tip = H.inkMask[idx].position;
      P("van", 1, [0, 0, -0.02], {
        sit: 0.9,
        bow: 0.14,
        look: 0.32,
        yaw: 0,
        hands: "write",
        at: [tip.x + 0.015 * Math.sin(t * 14), 0.84, tip.z + 0.02],
        at2: [0.30, 0.85, 0.68],
        expr: "neutral",
      });
      P("van", 0, [-2.35, 0, -1.55], { sit: 0.9, bow: 0.14, look: 0.32, yaw: 0, hands: "write", at: [0, 0.84, 0.54], at2: [0.24, 0.85, 0.7], expr: "neutral" });
    },

    khac_van_go: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      show(H.woodblock, 0.0, 0.825, 0.62);
      const carve = Math.abs(Math.sin((t - m.a) * 6.5));
      P("tho", 0, [0.0, 0, 0.02], {
        sit: 0.85,
        bow: 0.14,
        look: 0.22,
        yaw: 0,
        hands: "carve",
        k: carve,
        at: [0.04 * Math.sin(t * 3), 0.87, 0.54],
        expr: "neutral",
      });
      const lift = clamp01((t - m.motTo) / 1.4);
      P("tho", 1, [1.85, 0, -0.08], {
        sit: 0.85,
        bow: 0.08,
        look: 0.26,
        yaw: -0.15,
        hands: "reach",
        at: [-0.22, 0.94 + 0.22 * lift, 0.46],
        at2: [0.22, 0.94 + 0.22 * lift, 0.46],
        expr: "grin",
      });
      H.printedSheets.forEach((sMesh, i) => {
        const k = clamp01((lift - i * 0.2) * 1.6);
        show(sMesh, 1.95, 0.85 + k * (0.42 + i * 0.1), 0.48 + k * 0.12);
        sMesh.rotation.set(-PI / 2 + 0.28 * k, 0, 0.08 * (i - 1));
      });
    },

    dong_bia_dong_dau: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      const ph = clamp01((t - m.t9) / 1.0);
      const isT10 = t >= m.t10 - 0.25;
      const stp = ramp(t, m.t10, 0.45);
      // Blender fanned golden-yellow handmade dó paper stack (`BS_GiayVangStack` — NEVER a yellow brick!)
      show(H.giayVangStack, 0.0, 0.825, 0.62, 0.04, 0.96);
      // Thin single golden sheets flutter gently onto the stack during Tháng 9!
      if (!isT10) {
        H.yellowCovers.forEach((c, i) => {
          const u = clamp01((ph - i * 0.16) * 1.9);
          if (u <= 0 || u >= 1) return;
          show(c, lerp(-0.38 + i * 0.10, 0.0, u), lerp(1.38, 0.96, u), lerp(0.54, 0.62, u), (1 - u) * 0.35);
          c.rotation.x = (1 - u) * 0.22;
        });
        // Hands placed cleanly BESIDE the paper stack (zero sleeve clipping into stack!)
        P("van", 2, [0.0, 0, 0.02], { sit: 0.85, bow: 0.12, look: 0.32, yaw: 0, hands: "reach", at: [-0.30, 0.96, 0.56], at2: [0.30, 0.96, 0.56], expr: "grin" });
      } else {
        // Tháng 10: Open vermilion ink pad (`BS_HopSonTrien`) + Dragon Seal (`BS_ConDauVua`) stamping crisp crimson mark + Stitched Books (`BS_LichDongQuyen`)!
        show(H.hopSonTrien, -0.52, 0.825, 0.58, 0.2, 0.95);
        const sealY = 0.96 + 0.26 * (1 - stp);
        show(H.seal, 0.02, sealY, 0.62, 0, 1.05);
        if (stp > 0.72) show(H.redSealMark, 0.02, 0.958, 0.62);
        P("van", 2, [0.0, 0, 0.02], { sit: 0.85, bow: 0.12, look: 0.30, yaw: 0, hands: "reach", at: [-0.02, sealY + 0.22, 0.58], at2: [0.30, 0.94, 0.54], expr: "neutral" });
        // Thread-stitched bound calendar stack appears cleanly on the right desk!
        const bScale = clamp01(ramp(t, m.t10 + 0.1, 0.55));
        if (bScale > 0.05) show(H.lichDongQuyen, 1.68, 0.825, 0.52, -0.15, 0.95 * bScale);
      }
    },

    in_1809_bac_nam: (t, m) => {
      if (!H) return;
      show(H.table, -1.6, 0, 0.8);
      show(H.small, 1.65, 0, 0.8);
      const kB = ramp(t, m.bac - 0.1, 0.85);
      const kN = ramp(t, m.nam - 0.1, 0.85);
      const nB = Math.round(20 * kB);
      const nN = Math.round(10 * kN);
      for (let i = 0; i < nB; i++) show(H.books[i], -1.6 + (i % 2 ? 0.32 : -0.32), 0.96 + Math.floor(i / 2) * 0.105, 0.8, 0.03 * i, 0.92);
      for (let i = 0; i < nN; i++) show(H.books[20 + i], 1.65 + (i % 2 ? 0.24 : -0.24), 0.96 + Math.floor(i / 2) * 0.105, 0.8, -0.03 * i, 0.92);
      P("van", 0, [-2.9, 0, 0.75], { yaw: 1.0, hands: "point", k: 0.7, expr: "grin" });
      P("vo", 0, [2.85, 0, 0.75], { yaw: -1.0, hands: "hold", book: true, expr: "neutral" });
    },

    // c3: Tháng đủ/thiếu, ngày tốt/xấu -> Nông dân ở sân làng quê + vòng mực đen -> 1842 thưởng nén bạc vs 1849 sai tháng 7-8
    thang_du_thieu: (t, m) => {
      if (!H) return;
      show(H.open.group, 0, 0, 0.4, 0);
      const pg = clamp01((t - m.a) / 1.8) * 2.2;
      H.open.pose(1, pg);
    },

    nha_nong_vong_muc: (t, m) => {
      if (!H) return;
      const uRing = ramp(t, m.camHat - 0.1, 0.45);
      show(H.villageTable, 0.15, 0, 1.45);
      const bk = show(H.open.group, -0.05, 0.86, 1.45, 0.12, 0.46);
      bk.rotation.x = 0.26; // tilt calendar cleanly toward camera so pages + ink ring read clearly!
      H.open.pose(1, 1.0);
      if (uRing > 0.01) {
        const ring = show(H.inkRing, 0.25, 1.05, 1.56, 0.12, 0.28 + 0.52 * uRing);
        ring.rotation.set(0.26, 0.12, 0);
      }
      // Villagers standing naturally ON village yard ground around the wooden table!
      P("dan", 0, [1.55, 0, 1.85], { yaw: -0.78, look: 0.22, hands: "hold", book: true, expr: "relief" });
      P("dan", 1, [-0.55, 0, 0.35], { yaw: 0.18, look: 0.26, hands: "point", k: 0.7, expr: "grin" });
      P("dan", 2, [0.85, 0, 0.35], { yaw: -0.28, look: 0.26, hands: "hold", book: true, expr: "neutral" });
    },

    thuong_1842_sai_1849: (t, m) => {
      if (!H) return;
      const is1849 = t >= m.y1849 - 0.1;
      if (!is1849) {
        const g = ramp(t, m.thuong - 0.2, 0.45);
        show(H.table, 0, 0, 0.65);
        show(H.ingotsTray, 0, 0.96 + 0.22 * (1 - g) + 0.05 * hop(t, m.thuong), 0.65, 0, 1.15);
        P("tho", 0, [-1.55, 0, 0.75], { yaw: 0.45, mode: "cheer", expr: "laugh", hands: "up", k: g });
        P("tho", 1, [1.55, 0, 0.75], { yaw: -0.45, mode: "cheer", expr: "laugh", hands: "up", k: g });
      } else {
        show(H.memorial1849, 0, -0.68, 0.2);
        // Mandarin clearly holds rolled royal apology scroll (`BS_ToSoDang`) up in BOTH hands ("dâng sớ nhận tội")!
        P("van", 0, [-0.65, 0, 1.8], { yaw: 0.25, kneel: 1, bow: 0.38, expr: "shock", hands: "scroll", k: 1 });
        P("van", 1, [1.15, 0, 1.9], { yaw: -0.35, expr: "nervous", hands: "cap" });
      }
    },

    nam_loi: () => {
      for (const s of [-1, 1]) {
        P("linh", s > 0 ? 0 : 1, [s * 2.45, 0, 1.0], { hands: "spear", expr: "stern" });
        P("linh", s > 0 ? 2 : 3, [s * 6.7, 0, 1.0], { hands: "spear", expr: "stern" });
      }
    },

    bi_chan: (t, m) => {
      const k = ramp(t, m.chan, 0.2);
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 1.55 - 0.31, 0, 1.6], { hands: "spear", k: -s * 0.78 * k, expr: "stern", yaw: 0 });
      for (const s of [-1, 1]) P("linh", s > 0 ? 2 : 3, [s * 3.0, 0, 0.8], { hands: "spear", expr: k > 0.5 ? "laugh" : "neutral" });
    },

    kieu_vua: (t, m) => {
      if (!H) return;
      const z = lerp(-3.4, 6.8, clamp01((t - m.a) / 1.5));
      const y = 0.04 * Math.abs(Math.sin(t * 7));
      show(H.litter, 0, y, z);
      // Bearers positioned neatly INSIDE/UNDER the padded shoulder wraps at y=1.32m, x=+/-0.76m (ZERO chest-stabbing!)
      for (const [i, x, q] of [
        [0, -0.58, 2.15],
        [1, 0.58, 2.15],
        [2, -0.58, -2.15],
        [3, 0.58, -2.15],
      ] as const) {
        P("linh", i, [x, 0, z + q], { walk: true, hands: "pole", k: x < 0 ? 0 : 1, noSpear: true, expr: "neutral", s: 1.0 });
      }
      show(H.follow, 0, y, z - 1.7);
      P("tho", 0, [-0.95, 0, z - 1.95], { walk: true, hands: "pole", k: 1 });
      P("tho", 1, [0.95, 0, z - 1.95], { walk: true, hands: "pole", k: 0 });
      for (const s of [-1, 1]) {
        P("linh", s > 0 ? 4 : 5, [s * 2.45, 0, 2.2], { hands: "spear", expr: "stern" });
        P(s < 0 ? "van" : "vo", 0, [s * 3.0, 0, 4.4], { yaw: -s * 1.2, bow: 0.55 });
      }
    },

    quan_hai_ben: (t, m) => {
      for (let i = 0; i < 5; i++) {
        const z = (z0: number) => z0 + 2.5 * (t - m.a) - i * 1.5;
        const zv = z(2.4);
        const zq = z(2.0);
        const in2 = (q: number) => 4.7 - 2.7 * smoother(clamp01(q / 3.6));
        // Screen LEFT (-X) = Quan Văn (blue); Screen RIGHT (+X) = Quan Võ (red)
        P("van", i, [-in2(zv), 0, zv], { walk: true, hands: "hold", expr: i % 2 ? "grin" : "neutral" });
        P("vo", i, [in2(zq), 0, zq], { walk: true, expr: "stern" });
      }
    },

    voi_ngua: (t, m) => {
      if (!H) return;
      const go2 = (at: number, v: number, x0 = 11.4) => x0 - Math.max(0, t - at) * v;
      // Keep elephant & horse STRICTLY inside Hữu Dịch Môn arch (ARCH_Z=5.2, open z in [4.0..6.4]) until x < 8.4 — ZERO wall clipping!
      for (let i = 0; i < 3; i++) P("linh", i, [go2(m.a - 1.0, 2.6, 10.6) - i * 1.25, 0, 8.6 - (i % 2) * 0.85], { yaw: -PI / 2 + 0.12, walk: true, hands: "spear", expr: "stern" });
      const ex = go2(m.a - 0.55, 2.6, 9.2);
      show(H.ele.group, ex, 0, 4.9, -PI / 2 + 0.12 * smoother(clamp01((8.0 - ex) / 3)));
      H.ele.pose(t, true);
      const hx = go2(m.a - 0.15, 3.2, 11.6);
      const hz = 5.3 + 1.15 * smoother(clamp01((8.3 - hx) / 2.6));
      show(H.horse.group, hx, 0, hz, -PI / 2 + 0.16 * smoother(clamp01((8.3 - hx) / 2.6)));
      H.horse.pose(t, true);
      P("tho", 0, [ex - 2.2, 0, 4.1], { yaw: -PI / 2 + 0.2, walk: true });
    },

    mong_mot: (t, m) => {
      if (!H) return;
      for (let i = 0; i < 8; i++)
        for (const s of [-1, 1]) {
          const x = s * (2.4 + (i % 2) * 1.5);
          const z = 4.2 + Math.floor(i / 2) * 2.0;
          // s < 0 (screen LEFT) = Quan Văn; s > 0 (screen RIGHT) = Quan Võ
          go(s < 0 ? "van" : "vo", i, [x + s * 2.4, 0, z + 5.2], [x, 0, z], m.a - 0.9 + (i % 4) * 0.08, m.a + 1.05 + (i % 4) * 0.08, PI);
        }
      chestAt(0, 2.6, 0);
      show(H.flags.group, 0, 0, 2);
      show(H.throne, 0, DECK, -2.4);
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 2.0, 0, 1.0], { hands: "spear" });
    },

    chuong_trong: (t, m) => {
      if (!H) return;
      const ph = Math.max(0, t - m.a);
      const beat = (ph * 3.4) % 1;
      const hit = t < m.a ? 0 : beat < 0.35 ? smoother(beat / 0.35) : 1 - smoother((beat - 0.35) / 0.65);
      const jolt = t < m.a ? 0 : Math.exp(-((beat - 0.35 + 1) % 1) * 7);
      show(H.drum.group, 0.98, DECK, -2.7, 0.42);
      H.drum.skin.scale.set(1 + 0.05 * jolt, 1 + 0.05 * jolt, 1 - 0.04 * jolt);
      H.drum.skin.position.x = 0.03 * jolt * Math.sin(t * 60);
      P("linh", 0, [1.98, DECK, -1.35], { yaw: -PI / 2 - 0.5, hands: "beat", k: hit, noHat: false, noSpear: true });
      show(H.bell.group, -1.12, DECK, -2.8, -0.3);
      H.bell.bell.rotation.x = 0.2 * Math.sin(ph * 5.2) * (t < m.a ? 0 : 1);
      H.bell.bell.rotation.z = 0.1 * Math.sin(ph * 5.2 + 1) * (t < m.a ? 0 : 1);
      P("tho", 0, [-2.0, DECK, -1.5], { yaw: PI / 2 + 0.5, hands: "beat", k: clamp01(0.5 + 0.5 * Math.sin(ph * 5.2)) });
    },

    vua_ngoi: (t, m) => {
      if (!H) return;
      const k = smoother(clamp01((t - m.a + 0.1) / 0.55));
      const sit = ramp(t, m.a + 0.35, 0.35);
      show(H.throne, 0, DECK, -1.9);
      show(H.shades, 0, DECK + 0.2, -1.9);
      P("vua", 0, [0, DECK + 0.82 - 0.06 * sit, lerp(-3.1, -1.94, k)], {
        yaw: 0,
        walk: k > 0.02 && k < 0.98,
        sit,
        hands: sit > 0.35 ? "hot" : undefined,
        expr: "neutral",
      });
      for (let i = 0; i < 4; i++) {
        P("van", i, [-1.05 - (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
        P("vo", i, [1.05 + (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
      }
    },

    dai_than_nam_lay: (t, m) => {
      if (!H) return;
      chestAt(0, 4.2, 1);
      show(H.flags.group, 0, 0, -4);
      const qk = ramp(t, m.quy, 0.45);
      // High minister kneels forward asking for the calendar
      P("van", 0, [0, 0, 7.2], { yaw: PI, kneel: qk, bow: 0.45 * qk, hands: "beg", k: qk, expr: "neutral" });
      // Court behind performs 5 rhythmic kowtows synchronized with "lạy năm lạy"
      const phase = Math.max(0, t - m.lay);
      const bob = t >= m.lay ? 0.5 + 0.5 * Math.sin(phase * 4.5 * PI) : 0;
      for (let i = 1; i < 5; i++) {
        P("van", i, [-1.4 - (i % 2) * 1.15, 0, 8.8 + Math.floor(i / 2) * 1.4], { yaw: PI, kneel: 1, bow: 0.22 + 0.48 * bob });
        P("vo", i, [1.4 + (i % 2) * 1.15, 0, 8.8 + Math.floor(i / 2) * 1.4], { yaw: PI, kneel: 1, bow: 0.22 + 0.48 * bob });
      }
    },

    chia_theo_bac: (t, m) => {
      if (!H) return;
      // In Ngọ Môn courtyard, tighter horizontal spacing so BOTH people & tables fit cleanly inside 9:16!
      show(H.table, -1.35, 0, 5.2, 0, 0.85);
      const k25 = ramp(t, m.b25 - 0.15, 0.7);
      const count = Math.round(25 * k25);
      for (let i = 0; i < count; i++) {
        const col = i % 3;
        const layer = Math.floor(i / 3);
        show(H.books[i], -1.72 + col * 0.37, 0.84 + layer * 0.105, 5.2 + (col === 1 ? 0.18 : 0), 0.05 * col, 0.86);
      }
      P("van", 0, [-2.2, 0, 6.2], { yaw: 0.75, hands: "hold", book: true, expr: "grin" });
      show(H.villageTable, 1.35, 0, 5.2, 0, 0.85);
      if (t >= m.b25 + 0.35) show(H.books[26], 1.35, 0.72, 5.2, 0.12, 1.35);
      P("dan", 0, [2.15, 0, 6.2], { yaw: -0.75, hands: t >= m.b1 - 0.15 ? "up" : "hold", k: ramp(t, m.b1 - 0.15, 0.4), book: t >= m.b1 - 0.15, expr: "laugh" });
      show(H.flags.group, 0, 0, -5);
    },

    thai_hoa: (t, m) => {
      for (let i = 0; i < 6; i++) {
        const r = Math.floor(i / 2);
        const c = i % 2;
        const bow = 0.6 * ramp(t, m.a + r * 0.12, 0.45);
        P("van", i, [-0.85 - c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
        P("vo", i, [0.85 + c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
      }
    },

    doi_ra: (t, m) => {
      if (!H) return;
      const u = clamp01((t - m.a) / (m.dat - m.a));
      const z = lerp(-4.4, 8.2, u);
      const xz = (q: number) => lerp(4.7, 0, smoother(clamp01((q - 1.2) / 6.2)));
      const x = xz(z);
      const yaw = Math.atan2(xz(z + 0.3) - x, 0.3);
      const down = ramp(t, m.dat - 0.1, 0.28);
      const y = lerp(0.42 + 0.04 * Math.abs(Math.sin(t * 8)), 0, down);
      const face = yaw * (1 - down);
      const c = Math.cos(face);
      const s = Math.sin(face);
      const W2 = (dx: number, dz: number): V3 => [x + dx * c + dz * s, 0, z - dx * s + dz * c];
      H.table.visible = H.chest.group.visible = true;
      for (const [o, h, sc] of [
        [H.table, y, 0.82],
        [H.chest.group, y + 0.86, 0.82],
      ] as const) {
        o.position.set(x, h, z);
        o.rotation.set(0, face, 0);
        o.scale.setScalar(sc);
      }
      H.chest.open(0);
      (
        [
          [-1.25, 0.62],
          [1.25, 0.62],
          [-1.25, -0.62],
          [1.25, -0.62],
        ] as const
      ).forEach(([a, q], i) => P("linh", i, W2(a * (1 + 0.15 * down), q), { yaw: face, walk: u < 1, noSpear: true, hands: down > 0.8 ? undefined : "give", k: 0, expr: down > 0.8 ? "relief" : "neutral" }));
      P("van", 0, W2(-0.7, 2.6 - 1.0 * down), { yaw: face - 0.5 * down, walk: u < 1, hands: "hold", expr: "neutral" });
      P("vo", 0, W2(0.7, 2.6 - 1.0 * down), { yaw: face + 0.5 * down, walk: u < 1, expr: "neutral" });
      show(H.flags.group, 0, 0, 3);
    },

    trieu_dinh: (t, m) => {
      if (!H) return;
      show(H.ropeway, 0, 0, 0);
      for (let i = 0; i < 4; i++) {
        P(i % 2 ? "vo" : "van", i, [-0.75 - (i % 2) * 0.95, 0, 7.6 - Math.floor(i / 2) * 1.5], { yaw: 0.12, hands: "hold", book: true, expr: "grin" });
        const tip = 0.13 * smoother(clamp01((t - m.a - 0.5) / 0.4));
        P("dan", [0, 1, 2, 3][i], [0.8 + (i % 2) * 0.95, tip * (i % 2 ? 1 : 0.4), 7.6 - Math.floor(i / 2) * 1.5], { yaw: -0.75, expr: "nervous", mode: "stand" });
      }
      P("dan", 4, [2.3, 0, 4.6], { yaw: -0.6, expr: "nervous" });
      P("van", 4, [-2.2, 0, 4.6], { yaw: 0.2, hands: "hold", book: true, expr: "grin" });
    },

    ca_dan: (t, m) => {
      if (!H) return;
      for (let i = 0; i < 13; i++) {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const x = -2.35 + c * 1.55 + (r % 2) * 0.5;
        const z = 9.4 - r * 1.55;
        const got = m.a + 0.1 + ((i * 7) % 13) * 0.045;
        const k = clamp01((t - got + 0.42) / 0.42);
        const up = ramp(t, got - 0.4, 0.3);
        P("dan", i, [x, 0.12 * hop(t, got, 0.4), z], { yaw: 0.12 * Math.sin(i * 2.3), hands: "up", k: up, book: k >= 1, expr: k > 0.6 ? "laugh" : "relief" });
        if (k > 0 && k < 1) show(H.books[i], lerp(0, x, k), lerp(4.6, 2.0, k) + 1.3 * Math.sin(PI * k), lerp(1.5, z + 0.2, k)).rotation.set(1.2 + k * 2, k * 4, 0);
      }
      show(H.flags.group, 0, 0, -9);
    },

    // c7: 1879 Nhật thực dời từ mồng 1 sang mồng 2
    nhat_thuc_1879: (t, m) => {
      if (!H) return;
      const e = ramp(t, m.nhatThuc - 0.25, 1.35);
      const shift = ramp(t, m.mongHai - 0.15, 0.55);
      // Raised high into clear sky well above Lầu Ngũ Phụng finial!
      show(H.eclipseSun, 0, 17.6, -2.5);
      show(H.eclipseMoon, lerp(-3.1, 0.0, e), 17.6, -2.40);
      P("van", 0, [-1.5, 0, 6.2], { yaw: 0.25, hands: "point", k: 0.85, look: -0.5, expr: "shock" });
      P("vo", 0, [1.6, 0, 6.4], { yaw: -0.25, hands: "hold", book: true, expr: "nervous" });
      chestAt(shift * 1.6, 4.6, 0);
      show(H.flags.group, 0, 0, -6);
    },

    linh_1889: (t, m) => {
      if (!H) return;
      const hit = m.va;
      const fly = clamp01((t - hit) / 0.95);
      const shock: FolkExpr = "shock";
      const X = [-2.3, -0.75, 0.75, 2.3];
      X.forEach((x, i) => {
        const near = i === 1 || i === 2;
        const d = near ? (i === 1 ? -0.42 : 0.42) * ramp(t, hit, 0.2) : 0;
        const sway = t > hit ? 0.1 * Math.sin((t - hit) * 11 + i) * Math.exp(-(t - hit) * 1.4) : 0;
        P(i % 2 ? "vo" : "van", i, [x + d, 0, 6.4], {
          hands: near && t > hit ? "cap" : "hold",
          book: !(near && t > hit),
          expr: t > hit ? shock : t > m.di + 0.1 ? "nervous" : "neutral",
          tilt: near ? (i === 1 ? 0.2 : -0.2) * hop(t, hit, 0.7) + sway : sway,
          noHat: i === 2 && t > hit,
        });
      });
      for (let i = 0; i < 3; i++) P(i % 2 ? "van" : "vo", i + 4, [-1.6 + i * 1.6, 0, 4.7], { expr: t > hit ? shock : "neutral" });
      const run = (i: number, a: V3, b: V3, t0: number, t1: number) =>
        go("linh", i, a, b, t0, t1, 0, { hands: "spear", expr: t > hit ? "nervous" : "grin", k: 0.12 * Math.sin(t * 9 + i) });
      run(0, [-5.4, 0, 8.3], [0.05, 0, 6.9], m.di - 0.55, hit);
      run(1, [5.2, 0, 8.9], [-1.2, 0, 8.1], m.di - 0.3, hit + 1.0);
      run(2, [-4.6, 0, 5.5], [3.6, 0, 5.5], m.di - 0.2, hit + 1.1);
      run(4, [-3.6, 0, 3.3], [3.4, 0, 3.3], m.nam - 0.4, hit);
      run(3, [4.8, 0, 7.3], [1.7, 0, 7.5], m.di - 0.1, hit + 0.1);
      if (fly > 0) {
        const h = show(H.hats[0], 1.2 + fly * 0.9, 1.75 + 1.7 * Math.sin(PI * fly * 0.85) - fly * 0.5, 6.5 + fly * 1.0);
        h.rotation.set(fly * 5, fly * 3, fly * 4);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const v = clamp01(fly * (0.85 + 0.06 * i));
          show(H.books[i], Math.cos(a) * 1.9 * v, Math.max(0.03, 1.2 + 2.6 * v - 4.1 * v * v), 6.9 + (0.6 + Math.sin(a) * 1.0) * v, a + v * 5).rotation.set(
            v * 7,
            v * 5,
            a,
          );
        }
      }
      show(H.flags.group, 0, 0, -8);
    },

    muoi_mot: (t, m) => {
      if (!H) return;
      show(H.memorial, 0, -0.68, 5.4);
      H.tally.forEach((q, i) => {
        const k = ramp(t, m.dem + i * 0.075, 0.12);
        q.visible = k > 0;
        q.position.set(-1.0 + i * 0.2, 1.48, 5.46);
        q.scale.set(1, k, 1);
      });
      // Two-handed heavy wooden court trượng (`BS_GayTruong`) discipline synchronized to 11 red tally marks!
      const ph = Math.max(0, t - (m.dem - 0.25));
      const cyc = (ph * 3.0) % 1;
      const swing = t >= m.dem - 0.25 ? (cyc < 0.42 ? smoother(cyc / 0.42) : 1 - smoother((cyc - 0.42) / 0.58)) : 0;
      const hit = t >= m.dem - 0.25 && cyc > 0.34 && cyc < 0.55;
      show(H.chieuPhat, 0.0, 0.01, 7.2, 0, 0.95);
      P("van", 0, [0.15, hit ? 0.05 : 0, 7.2], { yaw: PI / 2, kneel: 1, bow: 0.72 + (hit ? 0.12 : 0), expr: "shock", hands: "mouth" });
      P("linh", 0, [-0.80, 0, 7.25], { yaw: PI / 2, hands: "whip", k: swing, noSpear: true, expr: "stern" });
      P("vo", 0, [1.38, 0, 7.15], { yaw: -0.35, kneel: 1, bow: 0.22, expr: "shock", hands: "cap" });
      P("linh", 1, [2.25, 0, 5.8], { yaw: -0.25, hands: "spear", expr: "stern" });
      if (hit) {
        const br = show(H.comicBurst, 0.0, 0.88, 7.65, 0, 0.95 + 0.25 * Math.sin(cyc * PI * 4));
        br.rotation.z = ph * 4;
      }
    },

    dien_thoai: (t, m) => {
      if (!H) return;
      const on = t >= m.mo - 0.15;
      const ph = show(H.phone, 0.65, 1.08, -0.75, -0.08);
      ph.rotation.x = -0.08;
      const scr = ph.getObjectByName("phoneScreen");
      if (scr) scr.visible = on;
      show(H.block, -3.4, 2.22, -2.42);
      // Printed 1945 calendar leaves flutter down gracefully after 1945 is spoken!
      H.leaves.forEach((l, i) => {
        const u = clamp01((t - (m.dauNam + 1.0) - i * 0.22) / 0.95);
        if (u <= 0 || u >= 1) return;
        l.visible = true;
        l.position.set(-3.4 + 0.9 * u * (1 + 0.3 * i) * (i % 2 ? 1 : 0.4), 2.1 + 0.4 * Math.sin(PI * u) - 3.0 * u * u, -2.18 + 0.004 * (7 - i) + 1.9 * u);
        l.rotation.set(-1.9 * u, 0.5 * u * (i % 2 ? 1 : -1), 0.9 * u * (i % 2 ? 1 : -1));
      });
    },

    tai_hien: (t, m) => {
      if (!H) return;
      const k = ramp(t, m.a, 0.5);
      chestAt(0, 5.0, 1);
      show(H.flags.group, 0, 0, -7);
      P("van", 0, [-0.75, 0, 6.9], { yaw: PI / 2 - 0.45, hands: "give", k: 1, book: k < 0.5, expr: "grin" });
      P("khach", 1, [0.75, 0, 7.1], { yaw: -PI / 2 + 0.55, hands: k > 0.5 ? "up" : "give", k: k > 0.5 ? ramp(t, m.a + 0.35, 0.35) : 1, book: k >= 0.5, expr: "laugh" });
      P("vo", 0, [-1.9, 0, 5.6], { hands: "hold", book: true, expr: "grin", yaw: 0.3 });
      P("vo", 1, [1.9, 0, 5.2], { hands: "hold", book: true, expr: "grin", yaw: -0.3 });
      (
        [
          [2, -2.0, 9.0, 2.4],
          [0, 2.3, 8.8, -2.5],
          [3, 2.0, 6.6, -1.2],
        ] as const
      ).forEach(([v, x, z, yaw], i) => {
        P("khach", v, [x, 0, z], { yaw, hands: "up", k: 0.35, expr: "grin" });
        show(H.cams[i], x + Math.sin(yaw) * 0.32, 1.38, z + Math.cos(yaw) * 0.32, yaw);
      });
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 3.1, 0, 3.6], { hands: "spear" });
    },

    nhan_lich: (t, m) => {
      if (!H) return;
      const k = ramp(t, m.a, 0.8);
      P("van", 0, [0.1, 0, 8], { hands: "give", k: 1, bow: 0.12 * k, expr: "grin" });
      const b = show(H.books[0], 0.1, 0.98, 8.52 + 0.55 * k, 0, 0.95 + 0.12 * k);
      b.rotation.set(1.05 + 0.05 * Math.sin(t * 2), 0, 0);
      for (const s of [-1, 1]) P(s > 0 ? "vo" : "van", s > 0 ? 1 : 2, [s * 1.5 + 0.1, 0, 5.6], { hands: "hold", book: true, expr: "grin" });
      show(H.flags.group, 0, 0, -8);
    },

    lat_trang: (t, m) => {
      if (!H) return;
      show(H.open.group, 0.0, 0, 0.4, 0);
      const n = clamp01((t - m.lat) / 1.5) * 4.0;
      H.open.pose(ramp(t, m.lat - 0.62, 0.5), n);
    },
  };

  return {
    update: (t: number, q: PhatLichParams) => {
      T = t;
      for (const p of all) p.f.group.visible = false;
      for (const o of props) o.visible = false;
      const home = st[q.at ?? "cong"];
      if (any.parent !== home) home.add(any);
      if (H) H.flags.wave(t);
      ACT[q.act ?? ""]?.(t, q.m ?? {});
    },
  };
};
void TAU;
