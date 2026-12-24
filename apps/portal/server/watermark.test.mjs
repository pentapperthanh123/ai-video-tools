/** node --test apps/portal/server (pnpm portal:test) */
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import test from "node:test";
import { cleanWatermark, saveWatermarkImage } from "./watermark-service.mjs";

test("chỉ giữ trường biết trước, làm tròn vị trí, gọn khoảng trắng", () => {
  assert.deepEqual(cleanWatermark({ enabled: true, text: "  Huế   Của Tui ", x: 0.87654, la: 1 }), { enabled: true, text: "Huế Của Tui", x: 0.877 });
  assert.deepEqual(cleanWatermark({ enabled: false }), { enabled: false });
  assert.equal(cleanWatermark(null), null);
});

test("từ chối giá trị sai", () => {
  for (const bad of [{ x: 1.2 }, { opacity: 0 }, { scale: "to" }, { kind: "video" }, { color: "red" }, { text: "a".repeat(61) }, { image: "../../.env" }, { image: "brand/../x.png" }, { image: "brand/x.svg" }, []]) {
    assert.throws(() => cleanWatermark(bad), (e) => e.status === 400, JSON.stringify(bad));
  }
});

test("tải logo: từ chối file không phải ảnh, file quá lớn và kênh không có", async () => {
  await assert.rejects(saveWatermarkImage("hue-3d", Readable.from([Buffer.from("<svg onload=alert(1)>")])), /PNG, JPG/);
  await assert.rejects(saveWatermarkImage("hue-3d", Readable.from([Buffer.alloc(2 * 1024 * 1024 + 1)])), (e) => e.status === 413);
  await assert.rejects(saveWatermarkImage("khong-co", Readable.from([])), (e) => e.status === 404);
});
