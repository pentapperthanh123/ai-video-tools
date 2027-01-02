// EP16 (Khiêm Lăng / Lăng Tự Đức): 4 isolated spatial zones in one set so every scene stays watertight and clean:
// 1. BUU (0, 0, 0): đồi thông, Bửu Thành, mộ đá có nắp trượt, đường thông, tường la thành.
// 2. KC (-65, 0, 0): Khiêm Cung Môn (biển tên đổi được), Điện Hòa Khiêm (nền gạch cạy được), Bi Đình (bia 4m), Minh Khiêm Đường, Lương Khiêm, Hồ Lưu Khiêm & Xung Khiêm Tạ, Tiểu Khiêm Trì.
// 3. CT (65, 0, 0): Công trường Vạn Niên Cơ, bảng tiến độ 6->3 năm, mặt cắt Toại đạo - Huyền cung, cửa thành Ngọ Môn đóng sập.
// 4. TL (0, 0, 80): Bàn tư liệu / Đại Nam thực lục / bản đồ Khâm sứ Pháp / Tạp chí Sông Hương (mặt bàn y = 1.0).
import * as THREE from "three";
import { ctex } from "../engine/paint";
import { Batch, boxC, flat, lam, rng, rod } from "../kit";
import { grove, tree } from "../props";
import { clamp01, lerp, smoother, type SetParams, type V3 } from "../spec";
import { FONT_DISPLAY } from "../../tokens";
import { makeFlags } from "./phatLichKit";
import { loadBanSocPropsModel } from "./phatLich";
import { KL_MAT, khiemLangPart, loadKhiemLangModel, TERRA_ROOF } from "./khiemLangModels";
import type { SetCtx, SetDef, SetInstance } from "./types";
import { buildKhiemLangStory, type KhiemLangParams } from "./khiemLangStory";

export const KL = {
  BUU: { x: 0, z: 0, terraceY: 0.6, tombTop: 2.76, gateZ: 12.2, stepZ: 14.8 },
  PINE_PATH: [-24, 0, 14] as V3,
  PINE_SLOPE: [24, 0, 14] as V3,
  LA_THANH: [18, 0, 0] as V3,
  KC: {
    x: -65,
    hoaKhiemZ: -18,
    hoaKhiemY: 0.6,
    courtZ: -10,
    courtY: 0.25,
    gateZ: -2,
    biDinh: [-45, 0, -12] as V3,
    minhKhiem: [-82, 0, -14] as V3,
    luongKhiem: [-76, 0, -28] as V3,
    lakeZ: 16,
    xungKhiem: [-65, 0.65, 14] as V3,
    tieuKhiem: [-65, 0, 38] as V3,
  },
  CT: {
    x: 65,
    siteZ: 0,
    boardPos: [56, 0, 6] as V3,
    toaiDao: [65, 0, -28] as V3,
    ngoMon: [65, 0, 28] as V3,
  },
  TL: { x: 0, y: 1.0, z: 80 },
  SITE: [-112, 0, 50] as V3,
} as const;

const signTex = (id: string, text: string, bg: string, fg: string) =>
  ctex(id, 512, 192, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 192);
    g.strokeStyle = "#f2bd35";
    g.lineWidth = 10;
    g.strokeRect(10, 10, 492, 172);
    g.fillStyle = fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `800 66px ${FONT_DISPLAY}`;
    g.fillText(text, 256, 98);
  });

const steleTex = () =>
  ctex("klStele", 512, 1024, (g, r) => {
    g.fillStyle = "#5c646d";
    g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = "#8a929a";
    g.lineWidth = 12;
    g.strokeRect(20, 20, 472, 984);
    g.fillStyle = "#ecd08a";
    g.textAlign = "center";
    g.font = `800 44px ${FONT_DISPLAY}`;
    g.fillText("KHIÊM CUNG KÝ", 256, 110);
    g.fillStyle = "#cfd6dc";
    for (let col = 0; col < 10; col++) {
      const x = 68 + col * 41;
      for (let row = 0; row < 20; row++) {
        if (r() > 0.15) for (let q = 0; q < 4; q++) g.fillRect(x + r() * 5, 160 + row * 38 + q * 6, 10 + r() * 12, 2.6), g.fillRect(x + 4 + r() * 13, 160 + row * 38, 2.6, 20);
      }
    }
  });

export const KHIEM_LANG: SetDef = {
  id: "khiemLang",
  preload: () => Promise.all([loadBanSocPropsModel(), loadKhiemLangModel()]).then(() => undefined), // hands and brush of the writing king
  build: (ctx: SetCtx): SetInstance => {
    const group = new THREE.Group();
    const b = new Batch();

    const stone = flat("#b5ab99");
    const stoneDark = flat("#7a7368");
    const plaster = flat("#d9ccb4");
    const brick = flat("#9e4d3a");
    const wood = flat("#78482a");
    const earth = flat("#9e7a52");

    // ---- Ground & horizon hills (r >= 420 because hill radius w is 160..320)
    b.add(boxC(0, -0.3, 0, 320, 0.6, 280), flat("#78965a"));
    ctx.hills(group, { r: 420, y: -2.0, color: "#587b54", seed: 16 });

    // =========================================================================
    // ZONE 1: BUU THANH (0, 0, 0) & PINE WOODS
    // =========================================================================
    // everything here is the Blender model: terrace, square wall with tiled coping, bronze gate, and the stone house of the tomb on three steps
    group.add(khiemLangPart("KL_BuuThanh"), khiemLangPart("KL_Mo", [0, 0.62, 0]));
    const tombLid = khiemLangPart("KL_MoMai");
    group.add(tombLid);

    // La thành wall along x = 18 for scene 32 (hai_tram_linh_canh)
    b.add(boxC(18, 1.3, 0, 0.65, 2.6, 36), plaster);
    b.add(boxC(18, 2.68, 0, 0.8, 0.22, 36.2), stoneDark);

    // Pine groves framing Bửu Thành and paths (kept behind sightlines)
    grove(b, [-38, 0, -24], [38, 0, -26], 15, { kinds: ["pine"], s: 1.35, seed: 101 });
    grove(b, [-38, 0, 2], [-32, 0, 20], 5, { kinds: ["pine"], s: 1.2, seed: 102 });
    grove(b, [34, 0, 20], [40, 0, 2], 5, { kinds: ["pine"], s: 1.2, seed: 103 });
    for (const [px, pz, ps] of [[-18, -12, 1.2], [15, -14, 1.3], [-28, 4, 1.15], [29, 4, 1.15]] as const) {
      tree(b, px, 0, pz, { kind: "pine", s: ps, seed: Math.abs(px + pz) });
    }

    for (const [px, pz, ps] of [[-5.5, -14.5, 1.15], [0.5, -16, 1.3], [5.6, -14.8, 1.1], [-10.5, -13, 1.2], [10.2, -13.2, 1.25]] as const) tree(b, px, 0, pz, { kind: "pine", s: ps, seed: Math.abs(px * 3 + pz) });
    for (const [px, pz] of [[-6.5, -3], [6.8, -2.5], [-3.5, -5.5], [3.2, -6], [-8, 3], [8.5, 4]] as const) tree(b, KL.SITE[0] + px * 1.4, 0, KL.SITE[2] + pz * 1.3 - 3, { kind: "pine", s: 1.1, seed: Math.abs(px * 5 + pz) });

    // =========================================================================
    // ZONE 2: KHIEM CUNG (-65, 0, 0)
    // =========================================================================
    const kx = KL.KC.x;
    // Courtyard & terraces
    b.add(boxC(kx, 0.12, -10, 34, 0.25, 18), KL_MAT.flag());
    b.add(boxC(kx - 6.45, 0.3, -18, 9.1, 0.6, 12), stoneDark).add(boxC(kx + 6.45, 0.3, -18, 9.1, 0.6, 12), stoneDark).add(boxC(kx, 0.3, -21.9, 3.8, 0.6, 4.2), stoneDark).add(boxC(kx, 0.3, -14.1, 3.8, 0.6, 4.2), stoneDark);
    // Điện Hòa Khiêm (main hall with removable central floor tiles)
    const hkZ = KL.KC.hoaKhiemZ;
    // Floor around pit
    b.add(boxC(kx - 5.5, 0.62, hkZ, 7, 0.08, 9), KL_MAT.pave());
    b.add(boxC(kx + 5.5, 0.62, hkZ, 7, 0.08, 9), KL_MAT.pave());
    b.add(boxC(kx, 0.62, hkZ - 3.2, 4.2, 0.08, 2.6), KL_MAT.pave());
    b.add(boxC(kx, 0.62, hkZ + 3.2, 4.2, 0.08, 2.6), KL_MAT.pave());
    b.add(boxC(kx, 0.15, hkZ, 3.8, 0.26, 3.6), flat("#5a3e28")); // earth at the bottom of the pit
    for (const s of [-1, 1]) b.add(boxC(kx + s * 1.88, 0.43, hkZ, 0.05, 0.34, 3.6), flat("#7a5636")).add(boxC(kx, 0.43, hkZ + s * 1.78, 3.72, 0.34, 0.05), flat("#7a5636"));
    const hoaKhiemTile = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.08, 3.8), KL_MAT.pave());
    hoaKhiemTile.position.set(kx, 0.62, hkZ);
    hoaKhiemTile.receiveShadow = true;
    group.add(hoaKhiemTile);
    // what the digging throws up: earth on both sides, lifted tiles, stones in the pit
    const spoil = new THREE.Group(), spB = new Batch(), rs = rng(1913);
    for (const s of [-1, 1]) for (const [dx, dz, r0] of [[2.75, 0.5, 0.85], [2.6, -0.9, 0.65], [2.5, 1.45, 0.5]] as const) spB.add(new THREE.ConeGeometry(r0, r0 * 0.85, 14).translate(kx + s * dx, 0.66 + r0 * 0.42, hkZ + dz), flat("#8a6238"));
    for (let i = 0; i < 4; i++) spB.add(boxC(kx - 1.35 + i * 0.03, 0.71 + i * 0.09, hkZ + 2.35, 0.8, 0.08, 0.6), stone);
    for (let i = 0; i < 16; i++) spB.add(new THREE.DodecahedronGeometry(0.06 + rs() * 0.07).translate(kx + (rs() - 0.5) * 3, 0.31, hkZ + (rs() - 0.5) * 3), flat("#a08a6c"));
    spB.build(spoil);
    group.add(spoil);

    group.add(khiemLangPart("KL_HoaKhiem", [kx, 0, hkZ]));

    // Khiêm Cung Môn (2-tier gate at z = -2)
    const kgZ = KL.KC.gateZ;
    group.add(khiemLangPart("KL_KhiemCungMon", [kx, 0, kgZ]));

    // Dynamic gate signboards (Vạn Niên Cơ vs Khiêm Cung)
    const signOld = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.9, 0.12),
      lam("kl:signOld", () => ({ map: signTex("klSignOld", "VẠN NIÊN CƠ", "#3c2b24", "#e5cfa2") })),
    );
    const signNew = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.9, 0.12),
      lam("kl:signNew", () => ({ map: signTex("klSignNew", "KHIÊM CUNG", "#8f241e", "#f6d365") })),
    );
    signOld.position.set(kx, 3.3, kgZ + 1.78);
    signNew.position.set(kx, 3.3, kgZ + 1.78);
    group.add(signOld, signNew);

    // Bi Đình (stele pavilion at [-45, 0, -12])
    const [bx, , bz] = KL.KC.biDinh;
    group.add(khiemLangPart("KL_BiDinh", [bx, 0, bz], TERRA_ROOF), khiemLangPart("KL_Bia", [bx, 0, bz]));
    const pillars = [-8.5, 8.5].map((x) => khiemLangPart("KL_TruBieu", [bx + x, 0, bz - 6]));
    group.add(...pillars);
    b.add(new THREE.PlaneGeometry(1.48, 3.25).translate(bx, 2.85, bz + 0.225), lam("kl:stele", () => ({ map: steleTex() })));

    // Minh Khiêm Đường (Royal Theater at [-82, 0, -14])
    const [mx, , mz] = KL.KC.minhKhiem;
    group.add(khiemLangPart("KL_MinhKhiem", [mx, 0, mz]));
    // King's armchair facing stage (-z)
    { const o = khiemLangPart("KL_Sap", [mx - 0.72, 0.7, mz + 2.45]); o.rotation.y = Math.PI - 0.25; group.add(o); }

    // Hành lang Lương Khiêm at [-76, 0, -28]
    const [lx, , lz] = KL.KC.luongKhiem;
    group.add(khiemLangPart("KL_LuongKhiem", [lx, 0, lz]));

    // Hồ Lưu Khiêm & Xung Khiêm Tạ at (-65, 0, 16)
    const lake = ctx.water(new THREE.PlaneGeometry(34, 22).rotateX(-Math.PI / 2));
    lake.position.set(kx, 0.05, KL.KC.lakeZ);
    group.add(lake);
    const bank = khiemLangPart("KL_BoHo", [kx, 0, KL.KC.lakeZ - 11.4]);
    group.add(bank, khiemLangPart("KL_BoHo", [kx, 0, KL.KC.lakeZ + 11.4]));
    // Lotus pads
    const rLotus = rng(1616);
    for (let i = 0; i < 24; i++) {
      const px = kx - 13 + rLotus() * 26;
      const pz = KL.KC.lakeZ - 7 + rLotus() * 14;
      if (Math.abs(px - kx) < 3.6 && Math.abs(pz - KL.KC.xungKhiem[2]) < 3.6) continue;
      b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 12).translate(px, 0.08, pz), flat(i % 3 ? "#4b8c47" : "#62a354"));
      if (i % 4 === 0) b.add(new THREE.ConeGeometry(0.16, 0.24, 8).translate(px, 0.22, pz), flat("#f08da2"));
    }
    // Xung Khiêm Tạ pavilion on stilts
    const [xx, xy, xz] = KL.KC.xungKhiem;
    group.add(khiemLangPart("KL_XungKhiem", [xx, xy, xz]));
    b.add(boxC(xx, xy + 0.8, xz, 0.6, 0.04, 0.42), flat("#f5ead0"));

    // Tiểu Khiêm Trì crescent pool at (-65, 0, 32)
    const pool = ctx.water(new THREE.CircleGeometry(6.5, 24).rotateX(-Math.PI / 2));
    pool.position.set(KL.KC.tieuKhiem[0], 0.05, KL.KC.tieuKhiem[2]);
    group.add(pool);
    b.add(new THREE.TorusGeometry(6.7, 0.35, 8, 28).rotateX(Math.PI / 2).translate(KL.KC.tieuKhiem[0], 0.2, KL.KC.tieuKhiem[2]), stone);

    // =========================================================================
    // ZONE 3: CONG TRUONG VAN NIEN CO (65, 0, 0)
    // =========================================================================
    const cx = KL.CT.x;
    b.add(boxC(cx, 0.02, 0, 36, 0.08, 42), earth);
    // Unfinished stone wall & bamboo scaffolding
    group.add(khiemLangPart("KL_CongTruong", [cx, 0, 0]));
    b.add(rod([cx - 1.3, 0, -3.9], [cx - 1.3, 3.6, -3.9], 0.09, 8), wood).add(rod([cx + 1.3, 0, -3.9], [cx + 1.3, 3.6, -3.9], 0.09, 8), wood);
    b.add(boxC(cx, 3.2, -3.85, 2.9, 0.95, 0.14), wood).add(new THREE.PlaneGeometry(2.76, 0.84).translate(cx, 3.2, -3.77), lam("kl:siteSign", () => ({ map: signTex("klSiteSign", "VẠN NIÊN CƠ", "#3c2b24", "#e5cfa2") })));
    // Lime mounds
    for (const [lx0, lz0, r0] of [[-5, 3, 1.4], [-4.6, 5.2, 1.0], [5.4, 3.6, 1.5]] as const) {
      b.add(new THREE.ConeGeometry(r0, r0 * 1.05, 16).translate(cx + lx0, r0 * 0.52, lz0), flat("#f4efe2"));
    }
    // Schedule board (6 năm -> 3 năm) at [65, 0, 6]
    const [bxp, , bzp] = KL.CT.boardPos;
    group.add(khiemLangPart("KV_Bang", [bxp, 0, bzp]));

    // Cutaway Toại đạo & Huyền cung at [65, 0, -28]
    const [tx, , tz] = KL.CT.toaiDao;
    // section through the hill and the low trestle of the masons: Blender
    { const o = khiemLangPart("KV_GianGiao", [tx, 0.24, tz + 3.16]); o.scale.set(1.02, 1.14, 1); group.add(khiemLangPart("KV_Ham", [tx, 0, tz + 2.1]), o); }
    b.add(boxC(tx, 0.12, tz + 0.5, 3.0, 0.24, 7.2), stoneDark).add(boxC(tx, 0.03, tz + 4.5, 14, 0.06, 5), earth);
    // Brick vault: whole rings at the back (the front one is laid in khiemLangStory.ts), chamber with the stone bier at the end
    for (let r = 0; r < 8; r++) for (let i = 0; i < 15; i++) {
      const a = ((i + 0.5) / 15) * Math.PI;
      b.add(new THREE.BoxGeometry(0.24, 0.27, 0.62).rotateZ(a).translate(tx + Math.cos(a) * 1.36, 1.3 + Math.sin(a) * 1.16, tz + 1.8 - r * 0.64), (r + i) % 2 ? brick : flat("#b55a44"));
    }
    for (const s of [-1, 1]) b.add(boxC(tx + s * 1.4, 0.72, tz - 0.3, 0.22, 1.18, 5.7), flat("#b5ab99"));
    b.add(boxC(tx, 1.4, tz - 3.2, 3.2, 2.9, 0.2), flat("#3a3034")).add(boxC(tx, 0.5, tz - 2.2, 1.3, 0.55, 1.5), stone).add(boxC(tx, 0.82, tz - 2.2, 1.45, 0.12, 1.65), flat("#d9ccb4"));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.add(boxC(tx + s * 1.9, 0.33 + Math.floor(i / 2) * 0.17, tz + 3.5 + (i % 2) * 0.36, 0.5, 0.15, 0.3), brick);

    // Ngọ Môn gate at [65, 0, 28] (with 2 hinged wooden doors)
    const [nx, , nz] = KL.CT.ngoMon;
    group.add(khiemLangPart("KL_CuaThanh", [nx, 0, nz]));
    const doorL = new THREE.Group();
    doorL.position.set(nx - 2.0, 0, nz + 0.55);
    doorL.add(khiemLangPart("KL_CanhTrai"));
    const doorR = new THREE.Group();
    doorR.position.set(nx + 2.0, 0, nz + 0.55);
    doorR.add(khiemLangPart("KL_CanhPhai"));
    group.add(doorL, doorR);
    // dark yard behind the open doors: without it the building site showed through the arch
    const behind = new THREE.Mesh(new THREE.BoxGeometry(5.4, 5.2, 0.1).translate(nx, 2.6, nz - 2.2), flat("#2c2a44"));
    group.add(behind);

    // =========================================================================
    // ZONE 4: TU LIEU / ARCHIVE DESK (0, 0, 80)
    // =========================================================================
    const tlx = KL.TL.x;
    const tly = KL.TL.y;
    const tlz = KL.TL.z;
    b.add(boxC(tlx, tly - 0.5, tlz, 6.4, 1.0, 3.8), flat("#693b21"));
    b.add(boxC(tlx, tly - 0.02, tlz, 6.6, 0.08, 4.0), KL_MAT.wood());
    b.add(boxC(tlx, 2.4, tlz - 4.6, 24, 11.0, 0.4), flat("#efe2c6")); // backdrop wall
    b.add(boxC(tlx, 0.01, tlz + 1, 24, 0.06, 11), flat("#a8663f")); // floor of the room
    const shelves = khiemLangPart("KV_TuSach", [tlx, 0, tlz - 3.3]), office = khiemLangPart("KV_CuaSo", [tlx, 0, tlz - 3.5]);
    shelves.scale.setScalar(1.2); office.scale.setScalar(1.2);
    group.add(shelves, office);

    // Flags for completed palace scene
    const flags = makeFlags(
      [
        [kx - 6.2, 0.25, kgZ + 3.2, 1],
        [kx + 6.2, 0.25, kgZ + 3.2, 1],
      ],
      4.4,
    );
    group.add(flags.group);

    b.build(group);
    // seen from inside or under the eaves, these houses must not put everybody in their own shadow
    const houses = group.children.filter((o) => /^KL_(LuongKhiem|XungKhiem|HoaKhiem|KhiemCungMon|BiDinh|Bia|MinhKhiem|CuaThanh)$/.test(o.name) || o === doorL || o === doorR);
    const OPEN_HOUSE = /^(xong_1867|doi_ten|cam_chay|vua_mat|khong_co_con|vua_tu_viet|doc_sach|dao_10|mahe|nguyen_huu|bia_vua|khiem_cung_ky|xem_hat)/;
    let open: boolean | null = null;

    const story = buildKhiemLangStory(group);

    const update = (t: number, p: SetParams, cam: THREE.Camera) => {
      const kp = p as KhiemLangParams;
      const m = kp.m ?? {};
      const act = kp.act ?? "";
      let signY = 3.3;

      // Sliding tomb lid for mo_buu_thanh
      if (act === "mo_buu_thanh") {
        const k = smoother(clamp01((t - (m.open ?? 0.2)) / 1.1));
        tombLid.position.set(0, 0.62 + 0.05 * Math.sin(k * Math.PI), -k * 1.95);
      } else {
        tombLid.position.set(0, 0.62, 0);
      }

      if (open !== OPEN_HOUSE.test(act)) {
        open = OPEN_HOUSE.test(act);
        houses.forEach((h) => h.traverse((o) => (o.castShadow = o instanceof THREE.Mesh && !open)));
      }
      houses.forEach((h) => (h.visible = (act !== "vua_mat_1883" && act !== "nguyen_huu_bai") || !/MinhKhiem|HoaKhiem/.test(h.name))); // their eaves hung in front of the lens
      office.visible = act === "kho_bau_phap_thuoc";
      shelves.visible = !office.visible;
      bank.visible = lake.visible = act !== "xong_1867" && act !== "doi_ten_khiem_cung"; // it cut the foot of the picture
      flags.group.visible = act === "xong_1867" || act === "doi_ten_khiem_cung";
      flags.wave(t);
      pillars.forEach((o) => (o.visible = act !== "chon_cho_khac"));

      // Gate signboards for doi_ten_khiem_cung
      if (act === "doi_ten_khiem_cung") {
        const down = smoother(clamp01((t - (m.swap ?? 0.3)) / 0.9)), up = smoother(clamp01((t - (m.swap ?? 0.3) - 0.95) / 1.0));
        signOld.visible = up <= 0;
        signNew.visible = up > 0;
        signOld.position.y = lerp(3.3, 1.12, down);
        signNew.position.y = lerp(1.12, 3.3, up);
        signY = up > 0 ? signNew.position.y : signOld.position.y;
      } else {
        signOld.visible = false;
        signNew.visible = true;
        signNew.position.y = 3.3;
      }

      // Điện Hòa Khiêm floor tile lifted for dao_10_ngay_khong
      if (act === "dao_10_ngay_khong") {
        hoaKhiemTile.visible = false;
        spoil.visible = true;
      } else {
        hoaKhiemTile.visible = true;
        spoil.visible = false;
      }

      // Ngọ Môn gate closing for cam_chay_voi
      if (act === "cam_chay_voi") {
        const k = smoother(clamp01((t - (m.close ?? 1.2)) / 1.1));
        doorL.rotation.y = lerp(1.15, 0, k);
        doorR.rotation.y = lerp(-1.15, 0, k);
      } else {
        doorL.rotation.y = 0;
        doorR.rotation.y = 0;
      }

      story.update(t, { act, m: { ...m, signY } }, cam);
    };

    return { group, fogScale: 1.8, update, shadowKey: () => null };
  },
};

