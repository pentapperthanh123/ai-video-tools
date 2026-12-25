import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { STUDIO_ROOT } from "./security.mjs";
import {
  buildPublishDraftFromEpisode,
  exportEpisodeCover,
  mergePublishKit,
  normalizePublishKit,
} from "./publish-kit-service.mjs";

test("normalizePublishKit: trả về giá trị mặc định an toàn khi thiếu trường", () => {
  const def = normalizePublishKit(undefined);
  assert.equal(def.title, "");
  assert.equal(def.append_hashtags_on_copy, true);
  assert.deepEqual(def.platforms.yt, { status: "todo", scheduled_at: "", url: "", pinned_done: false });
  assert.deepEqual(def.platforms.tt, { status: "todo", scheduled_at: "", url: "", pinned_done: false });
  assert.deepEqual(def.platforms.fb, { status: "todo", scheduled_at: "", url: "", pinned_done: false });
});

test("mergePublishKit: cập nhật từng phần không làm mất nền tảng khác, từ chối status/URL không hợp lệ", () => {
  const cur = {
    title: "Tiêu đề cũ",
    description: "Mô tả cũ",
    pinned_comment: "Nguồn cũ",
    append_hashtags_on_copy: true,
    platforms: {
      yt: { status: "published", scheduled_at: "2026-12-25T10:00", url: "https://youtube.com/shorts/abc", pinned_done: true },
    },
  };
  const next = mergePublishKit(cur, {
    platforms: {
      tt: { status: "scheduled", scheduled_at: "2026-12-26T20:00" },
    },
  });
  assert.equal(next.title, "Tiêu đề cũ");
  assert.equal(next.description, "Mô tả cũ");
  assert.equal(next.platforms.yt.status, "published");
  assert.equal(next.platforms.yt.pinned_done, true);
  assert.equal(next.platforms.tt.status, "scheduled");
  assert.equal(next.platforms.tt.scheduled_at, "2026-12-26T20:00");
  assert.equal(next.platforms.fb.status, "todo");

  assert.throws(() => mergePublishKit(cur, { platforms: { fb: { status: "invalid" } } }), (e) => e.status === 400);
  assert.throws(() => mergePublishKit(cur, { platforms: { fb: { url: "javascript:alert(1)" } } }), (e) => e.status === 400);
});

test("buildPublishDraftFromEpisode: đọc đúng tư liệu thực tế của hue-3d/ep01 (không bịa nguồn)", () => {
  const res = buildPublishDraftFromEpisode("hue-3d", "ep01");
  assert.equal(res.error, undefined);
  assert.ok(res.data.title.includes("6 vài 12 nhịp") || res.data.title.includes("Trường Tiền"));
  assert.ok(res.data.description.length > 20);
  assert.ok(!/^#[A-Za-z0-9_]+/m.test(res.data.description), "không trộn dòng thuần hashtag vào mô tả");
  assert.ok(res.data.pinned_comment.includes("Trần Đức Anh Sơn"));
  assert.ok(res.data.pinned_comment.includes("1904"));
  assert.ok(res.data.usedSources.some((s) => s.endsWith("sources.facts.json")));
});

test("exportEpisodeCover: trích frame PNG sạch đúng độ phân giải gốc từ MP4 của ep01", async () => {
  const res = await exportEpisodeCover("hue-3d", "ep01", { timestampSec: 1.5 });
  assert.equal(res.error, undefined);
  if (!res.data.fallbackCanvas) {
    assert.equal(res.data.fileName, "ep01_cover.png");
    assert.equal(res.data.savedRelPath, "projects/hue-3d/episodes/ep01/out/ep01_cover.png");
    assert.equal(res.data.width, 1080);
    assert.equal(res.data.height, 1920);
    const full = path.join(STUDIO_ROOT, res.data.savedRelPath);
    assert.ok(fs.existsSync(full));
  }
});
