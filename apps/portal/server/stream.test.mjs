/** node --test apps/portal/server (pnpm portal:test) */
import assert from "node:assert/strict";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { streamFileWithRange } from "./security.mjs";

test("trình duyệt ngắt giữa chừng thì file được nhả, để lần render sau ghi đè được", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portal-stream-"));
  const file = path.join(dir, "a.mp4");
  fs.writeFileSync(file, Buffer.alloc(32 * 1024 * 1024));
  const opened = [];
  const realOpen = fs.createReadStream;
  fs.createReadStream = (...args) => {
    const stream = realOpen(...args);
    opened.push(stream);
    return stream;
  };
  const server = http.createServer((req, res) => streamFileWithRange(req, res, file)).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    for (const headers of [{}, { range: "bytes=0-" }]) {
      const req = http.get({ host: "127.0.0.1", port: server.address().port, headers });
      req.on("error", () => {});
      const [res] = await once(req, "response");
      res.on("error", () => {});
      await once(res, "data");
      req.destroy();
      const stream = opened.at(-1);
      if (!stream.closed) {
        await new Promise((resolve) => {
          stream.on("close", resolve);
          setTimeout(resolve, 2000);
        });
      }
      assert.equal(stream.closed, true, JSON.stringify(headers));
    }
    fs.writeFileSync(`${file}.new`, "moi");
    fs.renameSync(`${file}.new`, file);
  } finally {
    fs.createReadStream = realOpen;
    server.closeAllConnections();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
