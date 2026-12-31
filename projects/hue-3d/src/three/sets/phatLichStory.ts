// EP14 (lễ phát lịch ở Ngọ Môn): toàn bộ nhân vật, thú và đạo cụ theo từng phân cảnh trong ep14/phan_canh.json.
// Mốc lời trong `m` khớp 1-1 với ep14/vo.json (108.7s). Bút lông gắn khớp bàn tay qua IK `at` (không nổi lơ lửng).
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, figure, flat, glow, lam, rod } from "../kit";
import { clamp01, lerp, ramp, smoother, type FolkExpr, type V3 } from "../spec";
import { makeElephant, makeHorse } from "./phatLichBeasts";
import { paintColumn, paintHan } from "./phatLichHan";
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
  ctex("plDraftSheet", 512, 384, (g) => {
    g.fillStyle = "#fff6e0";
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = "#d95b4e";
    g.lineWidth = 4;
    g.strokeRect(20, 20, 472, 344);
    g.lineWidth = 2;
    for (let i = 1; i < 6; i++) {
      g.beginPath();
      g.moveTo(20 + (i * 472) / 6, 20);
      g.lineTo(20 + (i * 472) / 6, 364);
      g.stroke();
    }
    for (let j = 1; j < 4; j++) {
      g.beginPath();
      g.moveTo(20, 20 + (j * 344) / 4);
      g.lineTo(492, 20 + (j * 344) / 4);
      g.stroke();
    }
  });

const phoneScreenTex = () =>
  ctex("plPhoneScreen", 512, 1024, (g) => {
    g.fillStyle = "#eaf2ff";
    g.fillRect(0, 0, 512, 1024);
    g.fillStyle = "#174a9c";
    g.fillRect(0, 0, 512, 150);
    g.fillStyle = "#f6c445";
    g.fillRect(36, 62, 120, 26);
    g.fillStyle = "#ffffff";
    g.fillRect(28, 190, 456, 760);
    g.strokeStyle = "#c8d6ec";
    g.lineWidth = 3;
    for (let r = 0; r < 6; r++) {
      const y = 260 + r * 112;
      g.beginPath();
      g.moveTo(48, y);
      g.lineTo(464, y);
      g.stroke();
    }
    for (let c = 1; c < 7; c++) {
      const x = 48 + (c * 416) / 7;
      g.beginPath();
      g.moveTo(x, 260);
      g.lineTo(x, 820);
      g.stroke();
    }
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
        const chest = makeChest(1.7);
        const litter = makeLitter();
        const ele = makeElephant();
        const horse = makeHorse();
        const drum = makeDrum();
        const bell = makeBell();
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

        return {
          chest,
          litter,
          ele,
          horse,
          drum,
          bell,
          flags,
          open,
          table: solid((b) => clothTable(b, 2.5, 0.95, 1.25)),
          small: solid((b) => {
            clothTable(b, 1.7, 0.95, 0.95);
            b.add(new THREE.CylinderGeometry(0.16, 0.12, 0.26, 16).translate(0, 1.1, 0), flat(C.bronze));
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
          desk: solid((b) => {
            for (const [x, z] of [
              [0, 0.62],
              [-2.35, -0.9],
              [2.25, 0.4],
            ] as const) {
              b.add(boxC(x, 0.78, z, 1.9, 0.09, 0.95), flat("#8a4a2a")).add(boxC(x, 0.6, z + 0.42, 1.8, 0.2, 0.05), flat("#a8322a"));
              for (const u of [-0.85, 0.85])
                for (const w of [-0.38, 0.38]) b.add(rod([x + u, 0, z + w], [x + u, 0.76, z + w], 0.05, 6), flat("#7a4327"));
              b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 16).translate(x - 0.34, 0.85, z - 0.1), flat("#2a2430")).add(
                new THREE.CylinderGeometry(0.09, 0.07, 0.18, 14).translate(x + 0.68, 0.91, z - 0.2),
                flat("#3f8fc8"),
              );
              // Wooden scholar stool behind desk
              const sz = z - 0.72;
              b.add(boxC(x, 0.46, sz, 0.56, 0.06, 0.42), flat("#7a4327"));
              for (const u of [-0.22, 0.22])
                for (const w of [-0.15, 0.15]) b.add(rod([x + u, 0, sz + w], [x + u, 0.45, sz + w], 0.036, 6), flat("#5f331d"));
            }
          }),
          sheet: (() => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.58).rotateX(-PI / 2), lam("pl:sheet", () => ({ map: sheetTex() }), 0.85));
            m.receiveShadow = true;
            return add(m);
          })(),
          ink: Array.from({ length: 24 }, (_, i) => {
            const w = i % 2 ? 0.038 : 0.048;
            const h = i % 3 ? 0.042 : 0.052;
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.005, h), figure("#241c22", 0));
            m.position.set(0.16 - Math.floor(i / 4) * 0.085, 0.836, 0.45 + (i % 4) * 0.1);
            return add(m);
          }),
          // Carved woodblock plate on workshop desk + rising single printed sheets
          woodblock: solid((b) => {
            b.add(boxC(0, 0.03, 0, 0.84, 0.06, 0.62), flat("#a34328")).add(boxC(0, 0.065, 0, 0.74, 0.015, 0.52), flat("#7a281d"));
          }),
          printedSheets: Array.from({ length: 4 }, () => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(0.68, 0.52).rotateX(-PI / 2),
              lam("pl:prsheet", () => ({ map: pageTex(1), side: THREE.DoubleSide }), 0.85),
            );
            m.castShadow = true;
            return add(m);
          }),
          yellowCovers: Array.from({ length: 6 }, () => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.012, 0.62), figure("#f0b72c"));
            m.castShadow = true;
            return add(m);
          }),
          seal: solid((b) => {
            b.add(boxC(0, 0.035, 0, 0.18, 0.07, 0.18), flat("#c5342b"))
              .add(rod([0, 0.07, 0], [0, 0.16, 0], 0.036, 10), flat(C.gold))
              .add(new THREE.SphereGeometry(0.055, 12, 10).translate(0, 0.19, 0), flat(C.gold));
          }),
          ingots: Array.from({ length: 3 }, () =>
            solid((b) => {
              b.add(boxC(0, 0.06, 0, 0.34, 0.12, 0.2), flat("#e2e9f2")).add(boxC(0, 0.13, 0, 0.24, 0.04, 0.14), flat("#f5f8fc"));
            }),
          ),
          memorial: solid((b) => {
            b.add(new THREE.PlaneGeometry(2.7, 3.5).translate(0, 3.0, 0), lam("pl:memorial", () => ({ map: memorialTex(), side: THREE.DoubleSide }), 0.9))
              .add(rod([-1.55, 4.78, 0], [1.55, 4.78, 0], 0.09, 10), flat("#a8322a"))
              .add(rod([-1.45, 1.22, 0], [1.45, 1.22, 0], 0.08, 10), flat("#a8322a"));
            for (const s of [-1, 1])
              b.add(rod([s * 1.7, 0, -0.12], [s * 1.7, 5.1, -0.12], 0.09, 10), flat("#7a231f")).add(
                new THREE.SphereGeometry(0.14, 10, 8).translate(s * 1.55, 4.78, 0),
                flat(C.gold),
              );
          }),
          memorial1849: solid((b) => {
            b.add(new THREE.PlaneGeometry(2.5, 3.2).translate(0, 2.8, 0), lam("pl:mem1849", () => ({ map: memorial1849Tex(), side: THREE.DoubleSide }), 0.9))
              .add(rod([-1.4, 4.4, 0], [1.4, 4.4, 0], 0.08, 10), flat("#a8322a"))
              .add(rod([-1.3, 1.2, 0], [1.3, 1.2, 0], 0.08, 10), flat("#a8322a"));
          }),
          tally: Array.from({ length: 11 }, (_, i) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.86, 0.05), flat("#d8281f"));
            m.position.set(-1.0 + i * 0.2, 2.42, 0.04);
            m.rotation.z = -0.06 + 0.05 * Math.sin(i * 2.1);
            return add(m);
          }),
          inkRing: (() => {
            const m = new THREE.Mesh(
              new THREE.TorusGeometry(0.46, 0.055, 10, 32).rotateX(-PI / 2),
              flat("#1c151a"),
            );
            return add(m);
          })(),
          eclipseSun: (() => {
            const g = new THREE.Group();
            g.add(new THREE.Mesh(new THREE.CircleGeometry(1.45, 40), glow("#ffd23f", 1.7)));
            return add(g);
          })(),
          eclipseMoon: (() => {
            const m = new THREE.Mesh(new THREE.CircleGeometry(1.42, 40), flat("#191822"));
            return add(m);
          })(),
          phone: solid((b) => {
            b.add(boxC(0, 0.98, 0, 1.04, 2.02, 0.1), flat("#242630"))
              .add(boxC(0, 0.98, 0.052, 0.94, 1.9, 0.01), flat("#141720"))
              .add(boxC(0, 1.91, 0.058, 0.24, 0.036, 0.008), flat("#343846"));
          }),
          screen: (() => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(0.92, 1.84),
              lam("pl:phone", () => ({ map: phoneScreenTex(), emissive: "#5a8de0", emissiveIntensity: 0.35 }), 0.9),
            );
            return add(m);
          })(),
          block: solid((b) => {
            b.add(boxC(0, 0, 0, 1.5, 2.0, 0.12), flat("#c5342b"))
              .add(boxC(0, -0.14, 0.13, 1.3, 1.56, 0.16), flat("#fff6e6"))
              .add(boxC(0, 0.76, 0.12, 1.5, 0.26, 0.2), flat(C.gold));
          }),
          leaves: Array.from({ length: 7 }, () => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.54, 6, 6), lam("pl:leaf", () => ({ color: "#fffaf0", side: THREE.DoubleSide }), 0.8));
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
        H.table, H.small, ...H.books, H.shades, H.follow, H.throne, H.desk, H.sheet, ...H.ink, H.woodblock,
        ...H.printedSheets, ...H.yellowCovers, H.seal, ...H.ingots, H.memorial, H.memorial1849, ...H.tally,
        H.inkRing, H.eclipseSun, H.eclipseMoon, H.phone, H.screen, H.block, ...H.leaves, ...H.cams, H.ropeway, ...H.hats, H.rays,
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
      P("van", i, [dx + c * 1.35, 0, z0 + r * gap], { yaw, ...o(i) });
      P("vo", i, [-dx - c * 1.35, 0, z0 + r * gap], { yaw, ...o(i + 1) });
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
      show(H.memorial, 0, 0, 5.2);
      P("van", 0, [-0.55, 0, 6.9], { yaw: 0.2, expr: k > 0.3 ? "shock" : "nervous", hands: k > 0.4 ? "cap" : "hold", book: k <= 0.4, bow: 0.15 });
      P("vo", 0, [0.72, 0, 6.8], { yaw: -0.25, expr: "nervous" });
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 1.62, 0, 6.2], { hands: "spear", k: s * 0.55 * ramp(t, m.roi, 0.25), expr: "stern" });
    },

    // c2: Tháng Hai Khâm Thiên Giám NGỒI viết lịch -> Tháng Năm khắc ván gỗ -> in mỗi lần 1 tờ
    tinh_lich_t2: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      show(H.sheet, 0, 0.832, 0.62);
      const u = clamp01((t - m.a) / 3.8);
      const n = u * 24;
      H.ink.forEach((q, i) => {
        q.visible = i < n;
      });
      const idx = Math.min(23, Math.floor(n));
      const tip = H.ink[idx].position;
      // Seated on wooden stool behind desk, leaning slightly forward and looking down at the brush tip
      P("van", 1, [0, 0, -0.02], {
        sit: 0.9,
        bow: 0.16,
        look: 0.36,
        yaw: 0,
        hands: "write",
        at: [tip.x + 0.01 * Math.sin(t * 14), 0.84, tip.z + 0.02],
        at2: [0.24, 0.85, 0.7],
        expr: "neutral",
      });
      P("van", 0, [-2.35, 0, -1.55], { sit: 0.9, bow: 0.14, look: 0.32, yaw: 0, hands: "write", at: [0, 0.84, 0.54], at2: [0.24, 0.85, 0.7], expr: "neutral" });
    },

    khac_van_go: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      show(H.woodblock, 0.1, 0.835, 0.58);
      const carve = Math.abs(Math.sin((t - m.a) * 6.5));
      P("tho", 0, [0.1, 0, 0.02], {
        sit: 0.85,
        bow: 0.14,
        look: 0.18,
        yaw: 0,
        hands: "carve",
        k: carve,
        at: [0.04 * Math.sin(t * 3), 0.87, 0.52],
        expr: "neutral",
      });
      const lift = clamp01((t - m.motTo) / 1.4);
      P("tho", 1, [2.15, 0, -0.15], {
        sit: 0.85,
        bow: 0.08,
        look: 0.26,
        yaw: 0,
        hands: "reach",
        at: [-0.22, 0.92 + 0.2 * lift, 0.45],
        at2: [0.22, 0.92 + 0.2 * lift, 0.45],
        expr: "grin",
      });
      H.printedSheets.forEach((sMesh, i) => {
        const k = clamp01((lift - i * 0.2) * 1.6);
        show(sMesh, 2.25, 0.85 + k * (0.38 + i * 0.1), 0.4 + k * 0.12);
        sMesh.rotation.set(-PI / 2 + 0.25 * k, 0, 0.08 * (i - 1));
      });
    },

    dong_bia_dong_dau: (t, m) => {
      if (!H) return;
      show(H.desk, 0, 0, 0);
      const ph = clamp01((t - m.t9) / 1.0);
      const stp = ramp(t, m.t10, 0.45);
      // Tháng 9 yellow covers drop neatly on desk
      H.yellowCovers.forEach((c, i) => {
        const u = clamp01((ph - i * 0.12) * 2.2);
        if (u <= 0) return;
        show(c, -0.55, lerp(1.5, 0.835 + i * 0.015, u), 0.62);
      });
      // Tháng 10 royal dragon seal stamps cleanly from above & bound copies sit beside right
      const sealY = 0.92 + 0.28 * (1 - stp);
      show(H.seal, 0.35, sealY, 0.62);
      P("van", 2, [0.35, 0, 0.02], { sit: 0.85, bow: 0.12, look: 0.32, yaw: 0, hands: "reach", at: [-0.02, sealY + 0.19, 0.56], at2: [0.18, 0.87, 0.48], expr: "neutral" });
      for (let i = 0; i < 6; i++) {
        show(H.books[i], 1.65, 0.84 + i * 0.11, 0.42 + (i % 2) * 0.05, 0.06 * i, 0.85);
      }
    },

    in_1809_bac_nam: (t, m) => {
      if (!H) return;
      show(H.table, -1.55, 0, 0.4);
      show(H.small, 1.55, 0, 0.4);
      const kB = ramp(t, m.bac, 0.9);
      const kN = ramp(t, m.nam, 0.9);
      const nB = Math.round(16 * kB);
      const nN = Math.round(10 * kN);
      for (let i = 0; i < nB; i++) show(H.books[i], -1.55 + (i % 2 ? 0.26 : -0.26), 0.98 + Math.floor(i / 2) * 0.115, 0.4, 0.04 * i, 0.95);
      for (let i = 0; i < nN; i++) show(H.books[16 + i], 1.55 + (i % 2 ? 0.22 : -0.22), 0.98 + Math.floor(i / 2) * 0.115, 0.4, -0.04 * i, 0.95);
      P("van", 0, [-2.75, 0, 0.35], { yaw: 1.05, hands: "point", k: 0.7, expr: "grin" });
      P("vo", 0, [2.75, 0, 0.35], { yaw: -1.05, hands: "hold", book: true, expr: "neutral" });
    },

    // c3: Tháng đủ/thiếu, ngày tốt/xấu -> Nông dân + vòng mực đen -> 1842 thưởng vs 1849 sai tháng 7-8
    thang_du_thieu: (t, m) => {
      if (!H) return;
      show(H.open.group, 0, 0, 0.4, 0);
      const pg = clamp01((t - m.a) / 1.8) * 2.2;
      H.open.pose(1, pg);
    },

    nha_nong_vong_muc: (t, m) => {
      if (!H) return;
      const uRing = ramp(t, m.vongMuc - 0.1, 0.6);
      show(H.open.group, -1.5, 0, -0.35, 0, 0.75);
      H.open.pose(1, 1.2);
      if (uRing > 0.01) {
        const ring = show(H.inkRing, -0.85, 0.21, 0.15, 0, 0.3 + 0.75 * uRing);
        ring.rotation.set(0, 0, 0);
      }
      P("dan", 0, [1.05, 0, 1.25], { yaw: -0.65, look: 0.28, hands: "hold", book: true, expr: "relief" });
      P("dan", 1, [2.15, 0, 0.2], { yaw: -0.85, look: 0.28, hands: "point", k: 0.6, expr: "grin" });
      P("dan", 2, [2.5, 0, 1.55], { yaw: -0.95, look: 0.28, hands: "hold", book: true, expr: "neutral" });
    },

    thuong_1842_sai_1849: (t, m) => {
      if (!H) return;
      const is1849 = t >= m.y1849 - 0.1;
      if (!is1849) {
        const g = ramp(t, m.thuong - 0.2, 0.45);
        show(H.small, 0, 0, 0.4);
        H.ingots.forEach((ing, i) => show(ing, (i - 1) * 0.42, 0.98 + 0.25 * (1 - g) + 0.08 * hop(t, m.thuong + i * 0.08), 0.45));
        P("tho", 0, [-1.3, 0, 0.5], { yaw: 0.4, mode: "cheer", expr: "laugh", hands: "up", k: g });
        P("tho", 1, [1.3, 0, 0.5], { yaw: -0.4, mode: "cheer", expr: "laugh" });
      } else {
        show(H.memorial1849, 0, 0, 0.2);
        P("van", 0, [-0.6, 0, 1.8], { yaw: 0.25, kneel: 1, bow: 0.42, expr: "shock", hands: "beg", k: 1 });
        P("van", 1, [1.1, 0, 1.9], { yaw: -0.35, expr: "nervous", hands: "cap" });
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
      const y = 0.05 * Math.abs(Math.sin(t * 7));
      show(H.litter, 0, y, z);
      for (const [i, x, q] of [
        [0, -0.68, 2.35],
        [1, 0.68, 2.35],
        [2, -0.68, -2.35],
        [3, 0.68, -2.35],
      ] as const) {
        P("linh", i, [x, 0, z + q], { walk: true, hands: "pole", k: x > 0 ? 1 : 0, noSpear: true, expr: "neutral", s: 0.92 });
      }
      show(H.follow, 0, y, z - 1.7);
      P("tho", 0, [-0.95, 0, z - 1.95], { walk: true, hands: "pole", k: 1 });
      P("tho", 1, [0.95, 0, z - 1.95], { walk: true, hands: "pole", k: 0 });
      for (const s of [-1, 1]) {
        P("linh", s > 0 ? 4 : 5, [s * 2.3, 0, 2.2], { hands: "spear", expr: "stern" });
        P(s > 0 ? "van" : "vo", 0, [s * 2.9, 0, 4.4], { yaw: -s * 1.2, bow: 0.55 });
      }
    },

    quan_hai_ben: (t, m) => {
      for (let i = 0; i < 5; i++) {
        const z = (z0: number) => z0 + 2.5 * (t - m.a) - i * 1.5;
        const zv = z(2.4);
        const zq = z(2.0);
        const in2 = (q: number) => 4.7 - 2.7 * smoother(clamp01(q / 3.6));
        P("van", i, [in2(zv), 0, zv], { walk: true, hands: "hold", expr: i % 2 ? "grin" : "neutral" });
        P("vo", i, [-in2(zq), 0, zq], { walk: true, expr: "stern" });
      }
    },

    voi_ngua: (t, m) => {
      if (!H) return;
      const go2 = (at: number, v: number, x0 = 11.4) => x0 - Math.max(0, t - at) * v;
      for (let i = 0; i < 3; i++) P("linh", i, [go2(m.a - 1.2, 2.8, 12.2) - i * 1.1, 0, 6.8 - (i % 2) * 1.5], { yaw: -PI / 2 + 0.12, walk: true, hands: "spear", expr: "stern" });
      const ex = go2(m.a - 0.45, 2.8, 10.8);
      show(H.ele.group, ex, 0, 5.2, -PI / 2 + 0.16 * smoother(clamp01((9 - ex) / 3)));
      H.ele.pose(t, true);
      const hx = go2(m.a - 0.1, 4.2, 12.4);
      show(H.horse.group, hx, 0, 7.3 + 0.8 * smoother(clamp01((9.6 - hx) / 3)), -PI / 2 + 0.22);
      H.horse.pose(t, true);
      P("tho", 0, [ex - 2.1, 0, 3.8], { yaw: -PI / 2 + 0.2, walk: true });
    },

    mong_mot: (t, m) => {
      if (!H) return;
      for (let i = 0; i < 8; i++)
        for (const s of [-1, 1]) {
          const x = s * (2.4 + (i % 2) * 1.5);
          const z = 4.2 + Math.floor(i / 2) * 2.0;
          go(s > 0 ? "van" : "vo", i, [x + s * 2.4, 0, z + 5.2], [x, 0, z], m.a - 0.9 + (i % 4) * 0.08, m.a + 1.05 + (i % 4) * 0.08, PI);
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
        P("van", i, [1.05 + (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
        P("vo", i, [-1.05 - (i % 2) * 1.2, 0, 10.2 + Math.floor(i / 2) * 1.3], { yaw: PI, bow: 0.45 });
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
        P("van", i, [1.4 + (i % 2) * 1.15, 0, 8.8 + Math.floor(i / 2) * 1.4], { yaw: PI, kneel: 1, bow: 0.22 + 0.48 * bob });
        P("vo", i, [-1.4 - (i % 2) * 1.15, 0, 8.8 + Math.floor(i / 2) * 1.4], { yaw: PI, kneel: 1, bow: 0.22 + 0.48 * bob });
      }
    },

    chia_theo_bac: (t, m) => {
      if (!H) return;
      // Left: grand mandarin beside 25 stacked books; Right: villager holding 1 single book!
      show(H.table, -1.6, 0, 0.5);
      const k25 = ramp(t, m.b25 - 0.15, 0.7);
      const count = Math.round(25 * k25);
      for (let i = 0; i < count; i++) {
        const col = i % 3;
        const layer = Math.floor(i / 3);
        show(H.books[i], -2.05 + col * 0.46, 0.98 + layer * 0.11, 0.5 + (col === 1 ? 0.2 : 0), 0.05 * col, 0.92);
      }
      P("van", 0, [-2.75, 0, 0.55], { yaw: 1.05, hands: "hold", book: true, expr: "grin" });
      show(H.small, 1.75, 0, 0.5);
      if (t >= m.b1 - 0.1) show(H.books[26], 1.75, 0.98, 0.5, 0, 1.0);
      P("dan", 0, [2.75, 0, 0.55], { yaw: -1.05, hands: "up", k: ramp(t, m.b1, 0.4), book: t >= m.b1, expr: "laugh" });
    },

    thai_hoa: (t, m) => {
      for (let i = 0; i < 6; i++) {
        const r = Math.floor(i / 2);
        const c = i % 2;
        const bow = 0.6 * ramp(t, m.a + r * 0.12, 0.45);
        P("van", i, [0.85 + c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
        P("vo", i, [-0.85 - c * 0.78, 0, 3.9 + r * 1.25], { yaw: PI, bow });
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
      const e = ramp(t, m.nhatThuc - 0.2, 1.4);
      const shift = ramp(t, m.mongHai - 0.15, 0.55);
      show(H.eclipseSun, 0, 14.4, -2.5);
      show(H.eclipseMoon, lerp(-2.7, 0.0, e), 14.4, -2.42);
      P("van", 0, [-1.4, 0, 6.2], { yaw: 0.25, hands: "point", k: 0.85, look: -0.45, expr: "shock" });
      P("vo", 0, [1.5, 0, 6.4], { yaw: -0.25, hands: "hold", book: true, expr: "nervous" });
      chestAt(shift * 1.4, 4.6, 0);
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
      show(H.memorial, 0, 0, 5.4);
      H.tally.forEach((q, i) => {
        const k = ramp(t, m.dem + i * 0.075, 0.12);
        q.visible = k > 0;
        q.position.z = 5.46;
        q.scale.set(1, k, 1);
      });
      const f = t > m.dem;
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.05;
        P(i === 1 ? "van" : "vo", i, [x + (f ? 0.02 * Math.sin(t * 40 + i) : 0), 0, 7.0 + (i === 1 ? 0.35 : 0)], {
          yaw: 0.25 * (1 - i),
          expr: f ? "shock" : "nervous",
          hands: f ? "cap" : undefined,
          bow: f ? 0 : 0.18,
        });
      }
      for (const s of [-1, 1]) P("linh", s > 0 ? 0 : 1, [s * 2.35, 0, 5.6], { hands: "spear", expr: "stern" });
    },

    dien_thoai: (t, m) => {
      if (!H) return;
      const on = t >= m.mo;
      show(H.phone, 0.55, 1.07, -0.75, -0.12).rotation.x = -0.12;
      if (on) {
        const s = show(H.screen, 0.55, 2.04, -0.75, -0.12);
        s.rotation.x = -0.12;
        s.position.set(0.544, 2.043, -0.799);
        H.screen.translateZ(0.062);
      }
      show(H.block, -3.9, 2.75, -2.5);
      // Animated pages tear off toward the end ("những năm nay")
      H.leaves.forEach((l, i) => {
        const u = clamp01((t - m.dauNam - i * 0.17) / 0.95);
        if (u <= 0 || u >= 1) return;
        l.visible = true;
        l.position.set(-3.9 + 0.9 * u * (1 + 0.3 * i) * (i % 2 ? 1 : 0.4), 2.62 + 0.5 * Math.sin(PI * u) - 3.2 * u * u, -2.26 + 0.004 * (7 - i) + 1.9 * u);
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
        show(H.cams[i], x + Math.sin(yaw) * 0.32, 1.62, z + Math.cos(yaw) * 0.32, yaw);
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
