// EP14 (lễ phát lịch ở Ngọ Môn): toàn bộ nhân vật, thú và đạo cụ theo từng phân cảnh trong ep14/phan_canh.json.
// Mốc lời trong `m` lấy từ ep14/vo.json qua shots.ts. Vật đang được cầm, viết, gảy, đóng, trao thì vật đặt trước, tay giải IK vào đúng vật đó.
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, figure, flat, glow, lam, rod } from "../kit";
import { clamp01, lerp, ramp, smoother, type FolkExpr, type V3 } from "../spec";
import { FONT_BODY, FONT_DISPLAY } from "../../tokens";
import { makeElephant, makeHorse } from "./phatLichBeasts";
import { paintColumn, paintHan } from "./phatLichHan";
import { cloneBanSocProp } from "./phatLich";
import { C, clothTable, makeAbacus, makeBell, makeBook, makeChest, makeDrum, makeFlags, makeLitter, makeOpenBook, pageTex, parasol, standard, TAU } from "./phatLichKit";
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

/** the draft calendar: six columns of three characters, read from the right of the writer; draw(n) inks the first n characters, the last one partly */
const DRAFT = { W: 768, H: 576, w: 0.76, h: 0.58, size: 116, cols: ["正月大", "初一吉", "初二吉", "初三凶"] } as const;
const draftCell = (i: number) => ({ x: 592 - Math.floor(i / 3) * 176, y: 52 + (i % 3) * 164 });
let draftSheet: { readonly tex: THREE.CanvasTexture; readonly draw: (n: number) => void } | null = null;
const getDraft = () => {
  if (draftSheet) return draftSheet;
  const { W, H, size, cols } = DRAFT, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!, tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = -1;
  const draw = (n: number) => {
    const q = Math.round(n * 50) / 50;
    if (q === last) return;
    last = q;
    g.fillStyle = "#f0e2c2"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#c5342b"; g.lineWidth = 7; g.strokeRect(22, 22, W - 44, H - 44);
    g.strokeStyle = "#dd8a78"; g.lineWidth = 3;
    for (let i = 1; i < 4; i++) { const x = 30 + i * 176; g.beginPath(); g.moveTo(x, 22); g.lineTo(x, H - 22); g.stroke(); }
    for (let i = 0; i < Math.min(12, Math.ceil(q)); i++) {
      const c = draftCell(i), k = clamp01((q - i) / 0.8);
      g.save(); g.beginPath(); g.rect(c.x - 6, c.y - 6, size + 12, (size + 8) * k); g.clip();
      paintHan(g, cols[Math.floor(i / 3)][i % 3], c.x, c.y, size, "#241c22");
      g.restore();
    }
    tex.needsUpdate = true;
  };
  draw(0);
  return (draftSheet = { tex, draw });
};
/** where the brush is on the sheet (canvas px) after n characters, and how far it is off the paper */
const draftTip = (n: number) => {
  const i = Math.min(11, Math.floor(n)), f = n - i, c = draftCell(i), d = draftCell(Math.min(11, i + 1)), k = clamp01(f / 0.8), go = smoother(clamp01((f - 0.8) / 0.2));
  const x = c.x + 58 + 38 * Math.sin(k * 5 * Math.PI), y = c.y + 116 * k;
  return { x: lerp(x, d.x + 58, go), y: lerp(y, d.y, go), off: f > 0.8 ? 0.03 * Math.sin(Math.PI * go) : 0 };
};

const sealTex = () =>
  ctex("plSealMark", 256, 256, (g) => {
    g.fillStyle = "#c5342b"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#f6c93b"; g.lineWidth = 12; g.strokeRect(22, 22, 212, 212);
    paintHan(g, "lich", 44, 44, 168, "#f6c93b");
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
    g.font = `800 44px ${FONT_DISPLAY}`;
    g.textAlign = "center";
    g.fillText("TRIỀU NGUYỄN", 256, 62);
    g.font = `800 26px ${FONT_BODY}`;
    g.fillText("LỄ BAN SÓC CUỐI CÙNG", 256, 106);
    g.fillStyle = "#c5342b";
    g.font = `800 148px ${FONT_DISPLAY}`;
    g.fillText("1945", 256, 305);
    g.strokeStyle = "#c5342b";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(54, 345);
    g.lineTo(458, 345);
    g.stroke();
    paintHan(g, "lich", 190, 385, 132, "#241c22");
    g.fillStyle = "#6b4a30";
    g.font = `800 28px ${FONT_BODY}`;
    g.fillText("THÁNG CHẠP · ÂM LỊCH", 256, 566);
  });

const moonEclipseTex = () =>
  ctex("plMoonEclipse", 512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    // Dark midnight-indigo lunar body with subtle maria patches & warm eclipsed rim glow
    const grad = g.createRadialGradient(296, 256, 36, 256, 256, 248);
    grad.addColorStop(0, "#1c223b");
    grad.addColorStop(0.75, "#15192e");
    grad.addColorStop(0.95, "#232844");
    grad.addColorStop(1, "#ffbe55");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(256, 256, 248, 0, Math.PI * 2);
    g.fill();
    // Subtle dark lunar craters/maria so it reads visually as the Moon, not a flat black disc
    g.fillStyle = "rgba(11, 13, 24, 0.45)";
    for (const [cx, cy, rx, ry] of [
      [180, 175, 58, 42],
      [310, 190, 44, 52],
      [215, 315, 68, 38],
      [335, 305, 32, 28],
    ]) {
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0.35, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "#f5b84c";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(256, 256, 245, -Math.PI * 0.45, Math.PI * 0.45);
    g.stroke();
  });

const phoneScreenTex = () =>
  ctex("plPhoneScreen", 512, 1024, (g) => {
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    };
    g.fillStyle = "#dfe8f6";
    g.fillRect(0, 0, 512, 1024);
    // Top royal-blue header
    g.fillStyle = "#174a9c";
    g.fillRect(0, 0, 512, 232);
    // Status bar time & Dynamic Island pill cleanly aligned
    g.fillStyle = "#0b1120";
    rr(186, 22, 140, 30, 15);
    g.fill();
    g.fillStyle = "#dbeafe";
    g.font = `800 22px ${FONT_BODY}`;
    g.textAlign = "left";
    g.fillText("9:41", 34, 44);
    g.fillStyle = "#ffffff";
    g.font = `800 30px ${FONT_BODY}`;
    g.textAlign = "center";
    g.fillText("LỊCH HÔM NAY", 256, 104);
    g.fillStyle = "#ffd23f";
    g.font = `800 72px ${FONT_DISPLAY}`;
    g.fillText("MỒNG 1", 256, 188);
    // Lunar/Solar rounded badge
    g.fillStyle = "#e1edff";
    rr(34, 254, 444, 60, 18);
    g.fill();
    g.fillStyle = "#174a9c";
    g.font = `800 25px ${FONT_BODY}`;
    g.fillText("ÂM LỊCH · DƯƠNG LỊCH", 256, 293);
    // Rounded calendar card
    g.fillStyle = "#ffffff";
    rr(34, 336, 444, 548, 24);
    g.fill();
    g.strokeStyle = "#cbd8ef";
    g.lineWidth = 4;
    rr(34, 336, 444, 548, 24);
    g.stroke();
    // Weekday headers
    const days = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    g.font = `800 22px ${FONT_BODY}`;
    days.forEach((d, c) => {
      g.fillStyle = c === 6 ? "#c5342b" : "#4b5a78";
      g.fillText(d, 68 + c * 62.5, 382);
    });
    // Grid cells + glowing Mồng 1 badge
    let num = 1;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 7; c++) {
        const cx = 68 + c * 62.5;
        const cy = 448 + r * 86;
        if (r === 0 && c === 0) {
          g.fillStyle = "#c5342b";
          g.beginPath();
          g.arc(cx, cy - 8, 27, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = "#fff6e0";
          g.font = `800 30px ${FONT_BODY}`;
          g.fillText("1", cx, cy + 3);
        } else if (num <= 30) {
          g.fillStyle = c === 6 ? "#c5342b" : "#242c3d";
          g.font = `800 26px ${FONT_BODY}`;
          g.fillText(String(num), cx, cy + 2);
        }
        num++;
      }
    }
    // Bottom royal gold rounded reminder bar
    g.fillStyle = "#f5c93f";
    rr(34, 908, 444, 72, 20);
    g.fill();
    g.fillStyle = "#241c22";
    g.font = `800 25px ${FONT_BODY}`;
    g.fillText("NGÀY TỐT · ĐẦU NĂM MỚI", 256, 952);
  });

export const buildPhatLichStory = (st: Record<Place, THREE.Group>, hall = false) => {
  const people = Object.fromEntries(
    (Object.keys(COUNT) as Role[]).map((r) => [
      r,
      Array.from({ length: hall ? (r === "van" || r === "vo" ? 6 : r === "vua" ? 1 : 0) : COUNT[r] }, (_, i) => new Person(r, i)),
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
            b.add(boxC(0, 1.38, 0, 1.06, 2.08, 0.1), flat("#242630")).build(g);
          }
          // Smooth rounded-corner ShapeGeometry screen matching bezel curvature cleanly (no sharp rectangular corner poke!)
          const sw = 0.94, sh = 1.94, sr = 0.095;
          const shape = new THREE.Shape();
          shape.moveTo(-sw / 2 + sr, -sh / 2);
          shape.lineTo(sw / 2 - sr, -sh / 2);
          shape.absarc(sw / 2 - sr, -sh / 2 + sr, sr, -PI / 2, 0, false);
          shape.lineTo(sw / 2, sh / 2 - sr);
          shape.absarc(sw / 2 - sr, sh / 2 - sr, sr, 0, PI / 2, false);
          shape.lineTo(-sw / 2 + sr, sh / 2);
          shape.absarc(-sw / 2 + sr, sh / 2 - sr, sr, PI / 2, PI, false);
          shape.lineTo(-sw / 2, -sh / 2 + sr);
          shape.absarc(-sw / 2 + sr, -sh / 2 + sr, sr, PI, PI * 1.5, false);
          const scrGeo = new THREE.ShapeGeometry(shape, 10);
          const pos = scrGeo.getAttribute("position");
          const uv = new Float32Array(pos.count * 2);
          for (let i = 0; i < pos.count; i++) {
            uv[i * 2] = (pos.getX(i) + sw / 2) / sw;
            uv[i * 2 + 1] = (pos.getY(i) + sh / 2) / sh;
          }
          scrGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
          const scr = new THREE.Mesh(
            scrGeo,
            lam("pl:phone", () => ({ map: phoneScreenTex(), emissive: "#5a8de0", emissiveIntensity: 0.05 }), 0.9),
          );
          scr.position.set(0, 1.38, 0.058);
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
            // Flanking fringed royal golden Lộng canopies + crimson standards cleanly forward on veranda (zero cam block!)
            for (const x of [-1.72, 1.72]) parasol(b, x, 0.95, 2.65, 0.78, C.yellow);
            for (const x of [-2.75, 2.75]) {
              parasol(b, x, 0.15, 2.72, 0.76, C.yellow);
              standard(b, x * 0.84, 0.65, 2.25);
            }
          }),
          gateShades: solid((b) => {
            // Symmetrical twin royal yellow Lộng canopies & crimson standards flanking the Án Vàng altar in Ngọ Môn courtyard!
            for (const x of [-1.95, 1.95]) parasol(b, x, 0.0, 3.25, 0.86, C.yellow);
            for (const x of [-2.75, 2.75]) standard(b, x, 0.35, 2.65);
          }),
          follow: solid((b) => {
            parasol(b, -0.95, 0, 3.7, 0.95, C.yellow);
            parasol(b, 0.95, 0, 3.7, 0.95, "#e2453c");
          }),
          throne: (() => {
            const m = cloneBanSocProp("BS_NgaiVang");
            if (m) return add(m);
            return solid((b) => {
              b.add(boxC(0, 0.3, 0, 2.6, 0.6, 2.0), flat("#c5342b"))
                .add(boxC(0, 0.62, 0, 2.7, 0.08, 2.1), flat(C.gold))
                .add(boxC(0, 0.95, -0.1, 1.05, 0.6, 0.7), flat("#d9982c"))
                .add(boxC(0, 1.42, -0.46, 1.15, 0.62, 0.12), flat("#c5342b"))
                .add(boxC(0, 1.76, -0.46, 1.25, 0.1, 0.16), flat(C.gold));
              for (const s of [-1, 1]) b.add(boxC(s * 0.56, 1.3, -0.08, 0.12, 0.3, 0.72), flat(C.gold));
            });
          })(),
          desk: deskProp,
          sheet: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(DRAFT.w, DRAFT.h).rotateX(-PI / 2), lam("pl:sheet", () => ({ map: getDraft().tex }), 0.6));
            m.receiveShadow = false; // the folds of the sleeve only smear the paper
            return add(m);
          })(),
          woodblock: woodblockProp,
          woodblock2: add(cloneBanSocProp("BS_VanKhacGo") ?? new THREE.Group()),
          // the one sheet being peeled off the block: a strip whose free end is bent up (peel())
          printed: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.46, 1, 14), lam("pl:prsheet", () => ({ map: pageTex(1), side: THREE.DoubleSide }), 0.6));
            m.castShadow = true;
            return add(m);
          })(),
          thread: solid((b) => b.add(rod([0, -0.5, 0], [0, 0.5, 0], 0.007, 6), flat("#c5342b"))),
          poles: solid((b) => {
            for (const x of [-1.22, 1.22]) {
              b.add(rod([x, 0.72, -1.25], [x, 0.72, 1.25], 0.05, 10), flat("#6b3a22"));
              for (const z of [-1.25, 1.25]) b.add(new THREE.SphereGeometry(0.075, 10, 8).translate(x, 0.72, z), flat(C.gold));
            }
            for (const z of [-0.42, 0.42]) b.add(rod([-1.22, 0.72, z], [1.22, 0.72, z], 0.04, 8), flat("#6b3a22"));
          }),
          giayVangStack: giayVangStackProp,
          hopSonTrien: hopSonTrienProp,
          lichDongQuyen: lichDongQuyenProp,
          chieuPhat: chieuPhatProp,
          yellowCover: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.54).rotateX(-PI / 2), lam("pl:ycover", () => ({ color: "#f6c93b", side: THREE.DoubleSide }), 0.85));
            m.castShadow = true;
            return add(m);
          })(),
          redSealMark: add(new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16).rotateX(-PI / 2).rotateY(PI), lam("pl:sealMark", () => ({ map: sealTex() }), 0.9))),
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
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.56, 0.05), flat("#d8281f"));
            m.position.set(-1.0 + i * 0.2, 1.22, 0.04);
            m.rotation.z = -0.06 + 0.05 * Math.sin(i * 2.1);
            return add(m);
          }),
          // a brush stroke round one day, lying on the right-hand page of the open book; drawn with drawRange
          inkRing: (() => {
            const N = 72, p: number[] = [], ix: number[] = [];
            for (let i = 0; i <= N; i++) {
              const u = i / N, a = -2.1 - u * TAU * 1.04, w = 0.045 + 0.05 * Math.sin(PI * Math.min(1, u * 1.15)) + 0.008 * Math.sin(u * 31), R = 0.5 + 0.02 * u;
              for (const r of [R - w / 2, R + w / 2]) p.push(Math.cos(a) * r * 1.12, 0, Math.sin(a) * r);
              if (i < N) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
            }
            const g = new THREE.BufferGeometry();
            g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
            return add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#17121a", side: THREE.DoubleSide })), open.group);
          })(),
          eclipseSun: (() => {
            const g = new THREE.Group();
            const outer = new THREE.Mesh(new THREE.RingGeometry(1.66, 2.38, 48), glow("#ff9824", 1.85));
            outer.position.z = -0.04;
            outer.layers.set(3);
            const inner = new THREE.Mesh(new THREE.RingGeometry(1.64, 1.88, 48), glow("#ffd24c", 2.0));
            inner.position.z = -0.02;
            inner.layers.set(3);
            g.add(outer, inner, new THREE.Mesh(new THREE.CircleGeometry(1.68, 48), glow("#ffe46b", 1.95)));
            return add(g);
          })(),
          eclipseMoon: (() => {
            const g = new THREE.Group();
            const rim = new THREE.Mesh(new THREE.RingGeometry(1.63, 1.72, 48), glow("#ffaa38", 1.7));
            rim.position.z = -0.01;
            rim.layers.set(3);
            const disc = new THREE.Mesh(
              new THREE.CircleGeometry(1.66, 48),
              lam("pl:moonEclipse", () => ({ map: moonEclipseTex(), emissive: "#15192e", emissiveIntensity: 0.45 }), 1.0),
            );
            g.add(rim, disc);
            return add(g);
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
          abacus: (() => {
            const a = makeAbacus(cloneBanSocProp("BS_BanTinhFrame"));
            add(a.group);
            return a;
          })(),
        };
      })();

  const props = H
    ? [
        H.chest.group, H.litter, H.ele.group, H.horse.group, H.drum.group, H.bell.group, H.flags.group, H.open.group,
        H.table, H.small, H.villageTable, ...H.books, H.shades, H.gateShades, H.follow, H.throne, H.desk, H.sheet, H.abacus.group, H.woodblock, H.woodblock2,
        H.printed, H.thread, H.poles, H.giayVangStack, H.hopSonTrien, H.lichDongQuyen, H.chieuPhat, H.yellowCover,
        H.redSealMark, H.seal, H.ingotsTray, H.memorialGeneral, H.memorial, H.memorial1849, ...H.tally,
        H.inkRing, H.eclipseSun, H.eclipseMoon, H.phone, H.block, ...H.leaves, ...H.cams, H.ropeway, ...H.hats, H.rays,
      ]
    : [];

  const show = (o: THREE.Object3D, x: number, y: number, z: number, yaw = 0, s = 1) => {
    o.visible = true;
    o.position.set(x, y, z);
    o.rotation.order = "XYZ";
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

  /** a world point in the frame of a person standing at p, turned by yaw */
  const loc = (p: V3, yaw: number, w: V3): V3 => {
    const dx = w[0] - p[0], dz = w[2] - p[2], c = Math.cos(yaw), q = Math.sin(yaw);
    return [dx * c - dz * q, w[1] - p[1], dx * q + dz * c];
  };
  /** both hands of a person on the two sides of the thing at w */
  const grab = (r: Role, i: number, p: V3, yaw: number, w: V3, sp: number, o: Omit<Pose, "p" | "yaw" | "hands" | "at" | "at2"> = {}) => {
    const l = loc(p, yaw, w);
    P(r, i, p, { ...o, yaw, hands: "reach", at: [l[0] - sp, l[1], l[2] + 0.02], at2: [l[0] + sp, l[1], l[2] + 0.02] });
  };
  /** a calendar held at w: cover turned up towards the lens by rx, facing yaw */
  const book = (i: number, w: V3, yaw: number, rx: number, q = 0.9) => {
    if (!H) return;
    const b = show(H.books[i], w[0], w[1], w[2], 0, q);
    b.rotation.order = "YXZ";
    b.rotation.set(rx, yaw, 0);
  };
  /** four guards carry the table with the chest on two poles; lift in metres, 0 = set down */
  const carry = (x: number, z: number, yaw: number, lift: number, walk: boolean, done = 0) => {
    if (!H) return;
    const c = Math.cos(yaw), q = Math.sin(yaw), W = (dx: number, dz: number, y = 0): V3 => [x + dx * c + dz * q, y, z - dx * q + dz * c];
    show(H.table, x, lift, z, yaw, 0.82);
    show(H.chest.group, x, lift + 0.79, z, yaw, 0.82);
    H.chest.open(0);
    show(H.poles, x, lift, z, yaw);
    ([[-1, 0.92], [1, 0.92], [-1, -0.92], [1, -0.92]] as const).forEach(([a, dz], i) => {
      const p = W(a * (1.5 + 0.1 * done), dz), l = loc(p, yaw, W(a * 1.22, dz + 0.1, lift + 0.74));
      P("linh", i, p, { yaw, walk, noSpear: true, bow: 0.3 * (1 - lift / 0.2) * (1 - done), ...(done < 0.5 ? { hands: "reach" as const, ...(a < 0 ? { at2: l } : { at: l }) } : {}), expr: done > 0.5 ? "relief" : "neutral" });
    });
  };
  /** the sheet on the block at (x, y, z), its near edge peeled up by k: returns the middle of that edge */
  const peel = (x: number, y: number, z: number, k: number): V3 => {
    if (!H) return [x, y, z];
    show(H.printed, 0, 0, 0);
    const P0 = H.printed.geometry.getAttribute("position") as THREE.BufferAttribute, n = 14, ds = 0.46 / n, u0 = 1 - 1.15 * k;
    let Y = y + 0.06 * smoother(clamp01((k - 0.7) / 0.3)), Z = z + 0.23;
    for (let j = 0; j <= n; j++) {
      const a = 0.95 * smoother(clamp01((j / n - u0) / 0.75)) * Math.min(1, k * 2);
      if (j) { Y += Math.sin(a) * ds; Z -= Math.cos(a) * ds; }
      P0.setXYZ(j * 2, x + 0.3, Y, Z); P0.setXYZ(j * 2 + 1, x - 0.3, Y, Z);
    }
    P0.needsUpdate = true; H.printed.geometry.computeVertexNormals(); H.printed.geometry.computeBoundingSphere();
    return [x, Y, Z];
  };
  const thread = (a: V3, b: V3) => {
    if (!H) return;
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), L = d.length();
    show(H.thread, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    H.thread.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    H.thread.scale.set(1, L, 1);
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
      show(H.shades, 0, DECK, -1.75);
      const bow = (i: number) => 0.62 * ramp(t, m.vua - 0.35 + (i % 4) * 0.05, 0.4);
      ranks(20.5, 4, PI, (i) => ({ bow: bow(i), expr: "neutral", s: 1.25 }), 2.9, 2.3);
      chestAt(0, 19, 1);
      show(H.gateShades, 0, 0, 19);
      show(H.flags.group, 0, 0, 10);
    },

    day_ngo_mon: (t) => {
      if (!H) return;
      // Grand Đại Triều courtyard formation: 文/武 court ranks + outer ceremonial Lỗ Bộ guards + flags + twin Lộng!
      ranks(6.2, 4, PI, () => ({}), 2.5, 2.2);
      for (let i = 0; i < 4; i++) {
        P("linh", i, [-9.6, 0, 7.5 + i * 2.5], { yaw: PI / 2, hands: "spear", expr: "stern" });
        P("linh", i + 4, [9.6, 0, 7.5 + i * 2.5], { yaw: -PI / 2, hands: "spear", expr: "stern" });
      }
      chestAt(0, 3.4, 0);
      show(H.gateShades, 0, 0, 3.4);
      show(H.flags.group, 0, 0, -6.5).scale.x = 1.45;
      show(H.shades, 0, DECK, -1.70);
      show(H.throne, 0, DECK, -1.90);
      P("vua", 0, [0, DECK + 0.76, -1.94], { yaw: 0, sit: 1, hands: "hot", expr: "neutral" });
      void t;
    },

    canh_bao_luat: (t, m) => {
      if (!H) return;
      const k = ramp(t, m.sai, 0.35);
      show(H.memorialGeneral, 0, -0.58, 5.2);
      if (t < m.roi - 1.2) {
        // "Lịch mà sai, người làm lịch phải nhận tội": the maker of the calendar kneels and offers his memorial
        P("van", 0, [-0.55, 0, 6.95], { yaw: 0.2, kneel: k, bow: 0.38 * k, expr: k > 0.3 ? "shock" : "nervous", hands: "scroll", k });
        P("vo", 0, [0.75, 0, 6.85], { yaw: -0.25, expr: "nervous", hands: "hold", book: true });
        for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 1.75, 0, 6.2], { hands: "spear", expr: "stern" });
      } else {
        // "Buổi lễ mà lộn xộn, quan bị đề nghị phạt roi": the calendars have spilled, he kneels between two upright staffs. Nobody is struck (ep14_lock).
        const q = ramp(t, m.roi - 0.45, 0.35), shake = 0.012 * Math.sin(t * 38) * q;
        show(H.chieuPhat, 0, 0.01, 7.2, 0, 0.95);
        P("vo", 0, [shake, 0, 7.1], { yaw: 0, kneel: lerp(0.5, 1, q), bow: 0.18 + 0.22 * q, expr: "shock", hands: "cap", k: 1 });
        for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * lerp(1.75, 1.18, q), 0, 6.9], { yaw: -s * 0.3, hands: "staff", expr: "stern", walk: q > 0.02 && q < 0.98 });
        ([[-0.62, 8.3, 0.5], [0.15, 8.55, -0.4], [0.85, 8.2, 1.1], [-1.35, 7.95, 2.0], [1.5, 7.8, -0.9]] as const).forEach(([x, z, yaw], i) => show(H.books[i], x, 0.03, z, yaw, 0.72));
      }
    },

    // c2: at Khâm Thiên Giám the scholar writes next year's calendar; the sheet faces him, the ink comes out of the tip of the brush
    tinh_lich_t2: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      const K = 0.74, c: V3 = [-0.02, 0.832, 0.4], n = Math.min(8.9, 1 + Math.max(0, t - m.a) * 2.0), tip = draftTip(n);
      show(H.sheet, c[0], c[1], c[2], PI, K);
      getDraft().draw(n);
      const X = (px: number) => c[0] - (px / DRAFT.W - 0.5) * DRAFT.w * K, Z = (py: number) => c[2] - (py / DRAFT.H - 0.5) * DRAFT.h * K;
      const p: V3 = [0, 0.26, -0.03];
      P("van", 1, p, { sit: 0.9, bow: 0.13, look: 0.1, turn: X(tip.x) * 0.4, hands: "write", at: [X(tip.x), c[1] + 0.003 + tip.off - p[1], Z(tip.y) - p[2]], at2: [0.25, c[1] + 0.002 - p[1], 0.36 - p[2]], expr: "relief" });
    },

    // c2: the sum on the abacus; its lower beads are on his side, each bead moves only under the finger that pushes it
    tinh_ban_tinh: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      const K = 1.05, c: V3 = [-0.02, 0.832, 0.41], p: V3 = [0, 0.26, -0.03];
      show(H.abacus.group, c[0], c[1], c[2], PI, K);
      const f = H.abacus.pose(Math.max(0, t - m.a));
      const at: V3 = [c[0] - f.x * K, c[1] + f.y * K - p[1], c[2] - f.z * K - p[2]];
      P("van", 1, p, { sit: 0.9, bow: 0.13, look: 0.1, turn: at[0] * 0.5, hands: "abacus", at, at2: [0.34, c[1] + 0.004 - p[1], c[2] - 0.02 - p[2]], expr: "relief" });
    },

    // c2: left desk: the chisel is driven by the mallet, blow by blow; right desk: one printed sheet is peeled off its block by both hands
    khac_van_go: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      show(H.woodblock, 0, 0.825, 0.47, PI, 0.9);
      const q = (t - m.khac) / 0.42, n = Math.floor(q), f = q - n, k = f < 0.6 ? 1 - smoother(f / 0.6) : ((f - 0.6) / 0.4) ** 2;
      const row = ((n % 9) + 9) % 9;
      P("tho", 0, [0, 0.1, -0.04], { sit: 0.85, bow: 0.16, look: 0.3, hands: "carve", k, at: [0.16 - 0.028 * row, 0.9 - 0.1 - 0.004 * k, 0.45], expr: "neutral" });
      const X = 1.95, lift = ramp(t, m.motTo, 0.85), grip = ramp(t, m.motTo - 0.3, 0.25), y0 = 0.825 + 0.102;
      show(H.woodblock2, X, 0.825, 0.36, PI, 0.9);
      const e = peel(X, y0, 0.36, lift), p: V3 = [X, 0.1, -0.16], rub = 0.1 * Math.sin(t * 7);
      const hand = (s: number): V3 => [lerp(s * 0.12 + rub, s * 0.27, grip), lerp(y0 + 0.05, e[1], grip) - p[1], lerp(0.3, e[2], grip) - p[2]];
      P("tho", 1, p, { sit: 0.85, bow: 0.18 * (1 - lift), look: 0.26, hands: "reach", at: hand(-1), at2: hand(1), expr: lift > 0.6 ? "grin" : "relief" });
    },

    // c2: a yellow cover is laid by both hands; the seal goes from the ink to the cover, presses on the word and comes off its mark; the binder pulls his thread
    dong_bia_dong_dau: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      const Z = 0.46, top = 0.93, p: V3 = [0, 0.1, -0.04], sealing = t >= m.t10 - 0.1;
      show(H.giayVangStack, 0, 0.825, Z, 0, 0.78);
      show(H.hopSonTrien, -0.5, 0.825, Z, 0.2, 0.9);
      const mark = t >= m.dau;
      const d = smoother(clamp01((t - m.giay + 0.35) / 0.6)), y = lerp(1.16, top, d);
      show(H.yellowCover, 0, y, lerp(Z - 0.06, Z, d));
      if (!sealing) {
        const off = ramp(t, m.giay + 0.3, 0.25), flat1 = 0.06 * Math.sin((t - m.giay) * 9) * off;
        show(H.seal, -0.5, 0.87, Z);
        P("van", 2, p, { sit: 0.85, bow: 0.06 + 0.08 * d, look: 0.1, hands: "reach", at: [-0.2 + 0.06 * off + flat1, y + 0.03 * off - p[1], Z - p[2]], at2: [0.2 - 0.06 * off + flat1, y + 0.03 * off - p[1], Z - p[2]], expr: "relief" });
      } else {
        const a = clamp01((t - m.dau + 0.5) / 0.5), b = clamp01((t - m.dau - 0.16) / 0.45), q = smoother(a) * (1 - smoother(b));
        const sx = lerp(-0.5, 0, q), sy = lerp(0.87, top + 0.002, q) + 0.13 * (Math.sin(PI * clamp01(a)) * (a < 1 ? 1 : 0) + Math.sin(PI * b));
        show(H.seal, sx, sy, Z);
        if (mark) show(H.redSealMark, 0, top + 0.004, Z);
        P("van", 2, p, { sit: 0.85, bow: 0.12, look: 0.1, turn: sx * 0.4, hands: "lay", at: [sx, sy + 0.16 - p[1], Z - p[2]], at2: [0.25, top - p[1], Z - 0.1 - p[2]], expr: mark ? "grin" : "neutral" });
      }
      // the binder at the right-hand desk: left hand on the stack, right hand draws the thread up through the spine
      const X = 1.95, bz = 0.36, by = 0.825 + 0.38 * 0.72, w: V3 = [X, 0.1, -0.16], u = ((t - m.quyen) / 0.8 + 10) % 1, pull = u < 0.6 ? smoother(u / 0.6) : 1 - smoother((u - 0.6) / 0.4);
      show(H.lichDongQuyen, X, 0.825, bz, 0, 0.72);
      const hole: V3 = [X - 0.13, by, bz - 0.02], hand: V3 = [X - 0.24, by + 0.04 + 0.2 * pull, bz - 0.04];
      thread(hole, hand);
      P("tho", 1, w, { sit: 0.85, bow: 0.1, look: 0.1, hands: "lay", at: loc(w, 0, hand), at2: loc(w, 0, [X + 0.1, by, bz]), expr: t > m.quyen ? "grin" : "relief" });
    },

    in_1809_bac_nam: (t, m) => {
      if (!H) return;
      show(H.table, -1.15, 0, 0.8);
      show(H.small, 1.22, 0, 0.8);
      const kB = ramp(t, m.bac - 0.1, 0.85);
      const kN = ramp(t, m.nam - 0.1, 0.85);
      const nB = Math.round(20 * kB);
      const nN = Math.round(10 * kN);
      for (let i = 0; i < nB; i++) show(H.books[i], -1.15 + (i % 2 ? 0.30 : -0.30), 0.96 + Math.floor(i / 2) * 0.105, 0.8, 0.03 * i, 0.90);
      for (let i = 0; i < nN; i++) show(H.books[20 + i], 1.22 + (i % 2 ? 0.24 : -0.24), 0.96 + Math.floor(i / 2) * 0.105, 0.8, -0.03 * i, 0.90);
      P("van", 0, [-2.22, 0, 0.78], { yaw: 0.88, hands: "point", k: 0.7, expr: "grin" });
      P("vo", 0, [2.22, 0, 0.78], { yaw: -0.88, hands: "hold", book: true, expr: "neutral" });
    },

    thang_du_thieu: (t, m) => {
      if (!H) return;
      show(H.open.group, -0.04, 0, 0.4, 0, 0.77);
      H.open.pose(1, smoother(clamp01((t - m.a - 0.1) / 0.8)) + smoother(clamp01((t - m.a - 1.25) / 0.8)));
    },

    nha_nong_vong_muc: (t, m) => {
      if (!H) return;
      const u = clamp01((t - m.khoanh) / (m.vongMuc + 0.4 - m.khoanh)), ban = t > m.camHat + 0.2;
      show(H.villageTable, 0, 0, 1.45);
      const bk = show(H.open.group, 0, 0.88, 1.5, 0, 0.44);
      bk.rotation.x = 0.3; // turned up to the lens
      H.open.pose(1, 1);
      if (u > 0) {
        show(H.inkRing, 1.06, 0.225, 0.1);
        H.inkRing.geometry.setDrawRange(0, Math.floor(72 * smoother(u)) * 6);
      }
      P("dan", 0, [1.02, 0, 0.45], { yaw: -0.5, look: 0.3, expr: ban ? "nervous" : "relief" });
      P("dan", 1, [0.02, 0, 0.3], { look: 0.32, hands: "reach", at: [lerp(-0.25, 0.1, ramp(t, m.khoanh - 0.3, 0.4)), 1.1, 0.46], expr: ban ? "nervous" : "grin" });
      P("dan", 6, [0.52, 0, -0.25], { yaw: -0.1, look: 0.25, expr: ban ? "shock" : "neutral" });
    },

    thuong_1842_sai_1849: (t, m) => {
      if (!H) return;
      if (t < m.y1849 - 0.1) {
        // the mandarin sets the tray of silver down in front of the two carvers, who cheer when it touches the table
        const g = ramp(t, m.thuong, 0.3), d = smoother(clamp01((t - m.thuong + 0.7) / 0.7)), w: V3 = [0, lerp(1.2, 0.965, d), lerp(0.1, 0.3, d)];
        show(H.table, 0, 0, 0.8, 0, 0.95);
        show(H.ingotsTray, w[0], w[1] - 0.03, w[2], 0, 0.72);
        grab("van", 0, [0, 0, -0.28], 0, w, 0.42, { bow: 0.3 * d, look: 0.2 * d, expr: "grin" });
        for (const s of [-1, 1]) P("tho", s < 0 ? 0 : 1, [s * 1.28, 0.06 * hop((t - m.thuong) % 0.6, 0, 0.6) * g, 1.5], { yaw: -s * lerp(1.9, 0.35, g), hands: g > 0.05 ? "up" : undefined, k: g, expr: g > 0.3 ? "laugh" : "nervous" });
      } else {
        show(H.memorial1849, 0, -1.02, 0.2);
        const q = ramp(t, m.dang - 0.5, 0.45);
        P("van", 0, [-0.72, 0, 1.8], { yaw: 0.25, kneel: q, bow: 0.32 * q, expr: "shock", hands: "scroll", k: q });
        P("van", 1, [0.86, 0, 1.7], { yaw: -0.3, kneel: ramp(t, m.dang - 0.3, 0.45), bow: 0.25 * q, expr: "nervous", hands: "hold", book: true });
      }
    },

    nam_loi: () => {
      for (const s of [-1, 1]) {
        P("linh", s > 0 ? 0 : 1, [s * 2.45, 0, 1.0], { hands: "spear", expr: "stern" });
        P("linh", s > 0 ? 2 : 3, [s * 6.7, 0, 1.0], { hands: "spear", expr: "stern" });
      }
    },

    bi_chan: (t, m) => {
      const k = ramp(t, m.chan, 0.2), jar = t > m.chan + 0.2 ? 0.035 * Math.sin((t - m.chan - 0.2) * 45) * Math.exp(-(t - m.chan - 0.2) * 7) : 0;
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 1.18, 0, 1.6 + s * 0.035], { hands: "spear", left: s < 0, k: -s * (0.95 * k + jar), expr: "stern" });
      for (const s of [-1, 1]) P("linh", s > 0 ? 2 : 3, [s * 1.98, 0, 0.35], { hands: "spear", left: s < 0, expr: "stern" });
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
      const ex = go2(m.a - 0.65, 2.55, 8.8);
      show(H.ele.group, ex, 0, 4.85, -PI / 2 + 0.12 * smoother(clamp01((8.0 - ex) / 3)));
      H.ele.pose(t, true);
      const hx = go2(m.a - 0.25, 2.55, 11.4);
      const hz = 5.35 + 1.15 * smoother(clamp01((8.3 - hx) / 2.6));
      show(H.horse.group, hx, 0, hz, -PI / 2 + 0.16 * smoother(clamp01((8.3 - hx) / 2.6)));
      H.horse.pose(t, true);
      P("tho", 0, [ex - 2.2, 0, 4.1], { yaw: -PI / 2 + 0.2, walk: true });
    },

    mong_mot: (t, m) => {
      if (!H) return;
      for (let i = 0; i < 8; i++)
        for (const s of [-1, 1]) {
          const x = s * (1.6 + (i % 2) * 0.92);
          const z = 4.2 + Math.floor(i / 2) * 1.9;
          // s < 0 (screen LEFT) = Quan Văn; s > 0 (screen RIGHT) = Quan Võ
          go(s < 0 ? "van" : "vo", i, [x + s * 1.9, 0, z + 5.2], [x, 0, z], m.a - 0.9 + (i % 4) * 0.08, m.a + 1.05 + (i % 4) * 0.08, PI);
        }
      chestAt(0, 2.0, 0);
      show(H.flags.group, 0, 0, 2);
      show(H.shades, 0, DECK, -1.70);
      show(H.throne, 0, DECK, -1.90);
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 2.0, 0, 0.9], { hands: "spear" });
    },

    // c5: the drummer's sticks land on the skin in turn; the striker drives the log into the rim of the bell, which swings after the blow
    chuong_trong: (t, m) => {
      if (!H) return;
      const DX = 0.95, DZ = -2.7, dy = 0.5, n: V3 = [Math.sin(dy), 0, Math.cos(dy)], tg: V3 = [Math.cos(dy), 0, -Math.sin(dy)];
      const ph = (t - m.a) * 3.4, f = ph - Math.floor(ph), k = 0.5 - 0.5 * Math.cos(TAU * f), jolt = Math.exp(-(((f + 0.5) % 1) % 0.5) * 9);
      show(H.drum.group, DX, DECK, DZ, dy);
      H.drum.skin.scale.set(1, 1, 1 + 0.02 * jolt);
      const skin = (u: number, y: number): V3 => [DX + n[0] * 0.76 + tg[0] * u, DECK + y, DZ + n[2] * 0.76 + tg[2] * u];
      const p: V3 = [DX + n[0] * 1.5 + tg[0] * 0.5, DECK, DZ + n[2] * 1.5 + tg[2] * 0.5], yaw = dy + PI + 0.36;
      P("linh", 0, p, { yaw, hands: "beat", k, at: loc(p, yaw, skin(0.3, 1.5)), at2: loc(p, yaw, skin(-0.02, 1.5)), noSpear: true, bow: 0.06, expr: "stern" });
      const BX = -0.98, BZ = -2.8, phi = -0.62, hit = m.chuong, per = 0.95, c = t - hit, u = ((c % per) + per) % per, kb = u < 0.3 ? 1 - smoother(u / 0.3) : u > per - 0.24 ? ((u - per + 0.24) / 0.24) ** 2 : 0;
      show(H.bell.group, BX, DECK, BZ, 0);
      const sw = c < 0 ? 0 : 0.05 * Math.sin(u * 15) * Math.exp(-u * 2.2);
      H.bell.bell.rotation.set(-sw * Math.cos(phi), 0, sw * Math.sin(phi));
      const R = 0.73 + 1.0;
      P("tho", 0, [BX + Math.sin(phi) * R, DECK, BZ + Math.cos(phi) * R], { yaw: phi + PI, hands: "ram", k: kb, bow: 0.1 * kb, expr: "neutral" });
    },

    vua_ngoi: (t, m) => {
      if (!H) return;
      // Emperor steps cleanly up the side of Lầu Ngũ Phụng dais around the front steps (NEVER clipping through throne backrest!), turns forward & sits onto cushion!
      const u = smoother(clamp01((t - m.a + 0.05) / 1.35));
      const p1 = u < 0.45 ? smoother(u / 0.45) : 1;
      const p2 = u >= 0.45 ? smoother((u - 0.45) / 0.55) : 0;
      const sit = clamp01((u - 0.62) / 0.38);
      const vx = u < 0.45 ? lerp(1.06, 0.28, p1) : lerp(0.28, 0.0, p2);
      const vz = u < 0.45 ? lerp(-1.38, -0.92, p1) : lerp(-0.92, -1.78, p2);
      const vy = DECK + (u < 0.45 ? lerp(0.0, 0.56, p1) : lerp(0.56, 0.80, sit));
      const vyaw = u < 0.45 ? lerp(-0.95, -0.22, p1) : lerp(-0.22, 0.0, p2);
      show(H.throne, 0, DECK, -1.85);
      show(H.shades, 0, DECK, -1.70);
      P("vua", 0, [vx, vy, vz], {
        yaw: vyaw,
        walk: u > 0.02 && sit < 0.15,
        sit,
        hands: sit > 0.35 ? "hot" : undefined,
        expr: "neutral",
      });
      for (let i = 0; i < 4; i++) {
        P("van", i, [-1.05 - (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
        P("vo", i, [1.05 + (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
      }
    },

    // c5: seen from the gate: the minister comes out and kneels, then the whole court bows down to the ground together
    dai_than_nam_lay: (t, m) => {
      if (!H) return;
      show(H.flags.group, 0, 0, 1);
      const qk = ramp(t, m.quy - 0.15, 0.4), out = clamp01((t - m.quy + 0.9) / 0.8), court = ramp(t, m.lay - 0.45, 0.35);
      const ph = Math.max(0, t - m.lay), down = t < m.lay ? 0 : 0.5 - 0.5 * Math.cos(ph * 2.3 * TAU);
      const kow = (q: number): Omit<Pose, "p"> => ({ yaw: PI, kneel: 1, bow: 0.15 + 1.0 * q, look: -0.2 * q, ...(q > 0.02 ? { hands: "reach" as const, at: [-0.2, lerp(0.75, 0.12, q), lerp(0.4, 0.85, q)] as V3, at2: [0.2, lerp(0.75, 0.12, q), lerp(0.4, 0.85, q)] as V3 } : {}) });
      if (t < m.lay - 0.05) P("van", 0, [0, 0, lerp(7.9, 6.9, out)], { yaw: PI, walk: out > 0 && out < 1, kneel: qk, bow: 0.3 * qk, hands: qk > 0.1 ? "beg" : undefined, k: qk, expr: "neutral" });
      else P("van", 0, [0, 0, 6.9], kow(down));
      for (let i = 1; i < 7; i++) {
        const row = Math.floor((i - 1) / 2), x = 0.72 + ((i - 1) % 2) * 0.86, z = 8.3 + row * 1.5;
        for (const s of [-1, 1]) P(s < 0 ? "van" : "vo", i, [s * x, 0, z], court > 0.9 ? kow(down) : { yaw: PI, kneel: court, bow: 0.15 * court });
      }
    },

    // c5: twenty-five calendars for the highest mandarin, exactly one for a village: the villager lifts it from his table
    chia_theo_bac: (t, m) => {
      if (!H) return;
      show(H.table, -1.35, 0, 5.2, 0, 0.85);
      const count = Math.round(25 * ramp(t, m.b25 - 0.15, 0.7));
      for (let i = 0; i < count; i++) {
        const col = i % 3, layer = Math.floor(i / 3);
        show(H.books[i], -1.77 + col * 0.42, 0.83 + layer * 0.09, 5.35, 0.04 * ((i * 7) % 3 - 1), 0.86);
      }
      P("van", 0, [-2.35, 0, 6.15], { yaw: 0.8, hands: t > m.b25 - 0.1 ? "point" : undefined, k: 0.4, expr: "grin" });
      show(H.villageTable, 1.35, 0, 5.3, 0, 0.85);
      const k = smoother(clamp01((t - m.b1 - 0.1) / 0.55)), w: V3 = [1.35, lerp(0.74, 1.08, k), lerp(4.98, 4.94, k)];
      if (t >= m.b1 - 0.75) book(26, w, 0, 1.15 * k, 1.0);
      const reach = t >= m.b1 - 0.25, p: V3 = [1.35, 0, 4.5];
      if (reach) grab("dan", 0, p, 0, [w[0], w[1] + 0.05, w[2]], 0.25, { bow: 0.35 * (1 - k), expr: k > 0.5 ? "laugh" : "relief" });
      else P("dan", 0, p, { look: 0.2, expr: "nervous" });
      show(H.flags.group, 0, 0, -5);
    },

    thai_hoa: (t, m) => {
      // Emperor seated on the Golden Throne inside Điện Thái Hòa receiving the court's audience
      P("vua", 0, [0, 1.82, -0.12], { yaw: 0, sit: 0.62, s: 1.38, look: -0.12, expr: "neutral" });
      for (let i = 0; i < 6; i++) {
        const r = Math.floor(i / 2);
        const c = i % 2;
        const bow = 0.6 * ramp(t, m.a + r * 0.12, 0.45);
        P("van", i, [-0.85 - c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
        P("vo", i, [0.85 + c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
      }
    },

    // c6: four guards carry the chest on two poles from the side door to the axis of the gate and set it down on "ra Ngọ Môn"
    doi_ra: (t, m) => {
      if (!H) return;
      const u = clamp01((t - m.a) / (m.dat - m.a)), z = lerp(1.05, 7.4, u), xz = (q: number) => lerp(4.7, 0, smoother(clamp01((q - 1.3) / 5.0)));
      const x = xz(z), down = ramp(t, m.dat - 0.05, 0.25), yaw = Math.atan2(xz(z + 0.3) - x, 0.3) * (1 - down);
      carry(x, z, yaw, lerp(0.2 + 0.025 * Math.abs(Math.sin(t * 8)), 0, down), u < 1, ramp(t, m.dat + 0.3, 0.25));
      const c = Math.cos(yaw), s = Math.sin(yaw), W2 = (dx: number, dz: number): V3 => [x + dx * c + dz * s, 0, z - dx * s + dz * c];
      const side = lerp(0.55, 1.5, smoother(clamp01((u - 0.6) / 0.38)));
      P("van", 0, W2(-side, 2.0), { yaw: yaw - 0.4 * down, walk: u < 1, hands: "hold", book: true });
      P("vo", 0, W2(side, 2.0), { yaw: yaw + 0.4 * down, walk: u < 1 });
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

    // c7: the moon slides over the sun while the office announces it; the guards move the chest over: the ceremony goes to the 2nd
    nhat_thuc_1879: (t, m) => {
      if (!H) return;
      const e = smoother(clamp01((t - m.bao) / (m.nhatThuc + 0.35 - m.bao))), u = clamp01((t - m.mongHai + 0.55) / 0.95), mv = u > 0 && u < 1;
      show(H.eclipseSun, 0.12, 17.6, -2.5);
      show(H.eclipseMoon, lerp(-4.6, -0.34, e), 17.6, -2.4);
      P("van", 0, [-2.7, 0, 7.2], { yaw: 0.25, hands: "point", k: 0.85, look: -0.5, expr: "shock" });
      P("vo", 0, [-4.1, 0, 6.6], { yaw: 0.35, look: -0.35, hands: "hold", book: true, expr: "nervous" });
      const lift = 0.2 * Math.min(ramp(t, m.mongHai - 0.85, 0.25), 1 - ramp(t, m.mongHai + 0.42, 0.25));
      carry(lerp(-0.3, 1.9, smoother(u)), 5.2, 0, lift, mv);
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
          const a = (i / 6) * TAU + 0.35;
          const v = clamp01(fly * (0.85 + 0.06 * i));
          show(H.books[i], Math.cos(a) * 2.15 * v, Math.max(0.03, 0.85 + 2.2 * v - 3.6 * v * v), 6.2 + Math.sin(a) * 0.8 * v, a + v * 5, 0.62).rotation.set(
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
      show(H.memorial, 0, -0.5, 5.4);
      H.tally.forEach((q, i) => {
        const k = ramp(t, m.dem + i * 0.075, 0.12);
        q.visible = k > 0;
        q.position.set(-1.0 + i * 0.2, 1.46, 5.46);
        q.scale.set(1, k, 1);
      });
      // ep14_lock: eleven strokes are PROPOSED; nobody is beaten
      const sh = (i: number) => 0.01 * Math.sin(t * 36 + i * 2) * ramp(t, m.dem, 0.3), b = ramp(t, m.dem - 0.1, 0.4);
      show(H.chieuPhat, 0.0, 0.01, 7.6, 0, 0.95);
      P("van", 0, [-0.92 + sh(0), 0, 7.6], { yaw: 0.22, kneel: 1, bow: 0.3 + 0.35 * b, expr: "shock", hands: "cap" });
      P("vo", 0, [0 + sh(1), 0, 7.8], { kneel: 1, bow: 0.3 + 0.45 * b, expr: "nervous", hands: "mouth" });
      P("van", 1, [0.92 + sh(2), 0, 7.6], { yaw: -0.22, kneel: 1, bow: 0.3 + 0.35 * b, expr: "shock", hands: "cap" });
      P("linh", 0, [-1.5, 0, 6.5], { yaw: 0.25, left: true, hands: "spear", expr: "stern" });
      P("linh", 1, [1.5, 0, 6.5], { yaw: -0.25, hands: "spear", expr: "stern" });
    },

    dien_thoai: (t, m) => {
      if (!H) return;
      const on = t >= m.mo - 0.15;
      // Sleek smartphone on wooden-gold stand dock planted flush on modern desk surface (y = 1.06)!
      const ph = show(H.phone, 0.65, 1.06, -0.75, -0.05, 0.95);
      ph.rotation.x = -0.05;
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

    // c8: today's ceremony: the mandarin hands a calendar to one visitor, then to the next; a book is always in somebody's hands
    tai_hien: (t, m) => {
      if (!H) return;
      chestAt(0.35, 4.6, 1);
      show(H.gateShades, 0.35, 0, 4.6);
      show(H.flags.group, 0, 0, -7);
      const V0: V3 = [-0.28, 0, 7.0], vy = PI / 2 - 0.35, G: V3 = [0.98, 0, 7.1], gy = -PI / 2 + 0.35;
      const mine: V3 = [V0[0] + Math.sin(vy) * 0.36, 1.05, V0[2] + Math.cos(vy) * 0.36], mid: V3 = [0.35, 1.1, 7.12];
      const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
      // one hand-over at time h: offered, both hold it, the visitor takes it to the chest
      const take = (h: number, bi: number, gi: number, pos: V3, yaw: number, walk: boolean) => {
        const out = smoother(clamp01((t - h + 0.5) / 0.4)), back = smoother(clamp01((t - h - 0.2) / 0.4));
        const chest1: V3 = [pos[0] + Math.sin(yaw) * 0.36, 1.05, pos[2] + Math.cos(yaw) * 0.36], held = t > h - 0.1;
        const w = held && back > 0 ? mix(mid, chest1, back) : mix(mine, mid, out);
        book(bi, w, held ? (Math.abs(yaw) > 1.6 ? yaw : yaw * 0.6) * back : 0, 1.0);
        if (held) grab("khach", gi, pos, yaw, w, 0.24, { walk, bow: 0.12 * (1 - back), expr: "laugh" });
        else P("khach", gi, pos, { yaw, walk, expr: "grin" });
        return { w, mineStill: t < h + 0.12 };
      };
      const h1 = m.trao, h2 = m.sang, leave = clamp01((t - h1 - 1.0) / 1.5), come = clamp01((t - h2 + 2.0) / 1.5);
      const gone: V3 = [1.72, 0, 6.0];
      const A = take(h1, 0, 1, mix(G, gone, leave), leave > 0 && leave < 1 ? 2.3 : lerp(gy, -0.45, leave), leave > 0 && leave < 1);
      let w = A.w, mineStill = A.mineStill;
      if (t > h2 - 2.2) { const B = take(h2, 1, 3, mix([1.45, 0, 10.8], G, come), come < 1 ? -2.78 : lerp(gy, -0.5, ramp(t, h2 + 0.8, 0.5)), come > 0 && come < 1); w = B.w; mineStill = B.mineStill; }
      if (mineStill) grab("van", 0, V0, vy, w, 0.24, { bow: 0.1, expr: "grin" });
      else P("van", 0, V0, { yaw: vy - 0.3, expr: "grin" });
      P("vo", 0, [-1.5, 0, 5.4], { hands: "hold", book: true, expr: "grin", yaw: 0.3 });
      (
        [
          [4, 2.0, 8.2, -2.3],
        ] as const
      ).forEach(([v, x, z, yaw], i) => {
        P("khach", v, [x, 0, z], { yaw, hands: "reach", at: [-0.08, 1.38, 0.34], at2: [0.08, 1.38, 0.34], expr: "grin" });
        show(H.cams[i], x + Math.sin(yaw) * 0.37, 1.42, z + Math.cos(yaw) * 0.37, yaw);
      });
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 2.9 + 0.35, 0, 3.4], { hands: "spear" });
    },

    nhan_lich: (t, m) => {
      if (!H) return;
      const k = ramp(t, m.a - 0.1, 0.8), p: V3 = [0.1, 0, 7.9 + 0.55 * k], w: V3 = [0.1, 0.98 + 0.03 * k, p[2] + lerp(0.34, 0.46, k)];
      book(0, w, 0, 1.0 + 0.04 * Math.sin(t * 2), 1.0);
      grab("van", 0, p, 0, w, 0.25, { walk: k > 0.02 && k < 0.98, bow: 0.14 * k, expr: "grin" });
      for (const s of [-1, 1]) P(s > 0 ? "vo" : "van", s > 0 ? 1 : 2, [s * 1.05 + 0.1, 0, 5.2], { hands: "hold", book: true, expr: "grin" });
      show(H.flags.group, 0, 0, -8);
    },

    lat_trang: (t, m) => {
      if (!H) return;
      show(H.open.group, 0, 0, 0.55, 0, 0.8);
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
