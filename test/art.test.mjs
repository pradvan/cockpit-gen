// The generator is deterministic: a fresh build must reproduce the committed art pixel for pixel,
// and the lab's glass map must match the masks. Needs python with requirements.txt installed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { loadImage, createCanvas } = require("canvas");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-gen-"));
const pixels = async (f) => { const im = await loadImage(f), c = createCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0); return Buffer.from(x.getImageData(0, 0, im.width, im.height).data.buffer); };

test("a fresh build reproduces the committed art", async () => {
  execFileSync("python", [path.join(ROOT, "prep.py"), out], { stdio: "pipe" });
  execFileSync("node", [path.join(ROOT, "cockpits.cjs"), out], { stdio: "pipe" });
  const files = fs.readdirSync(path.join(ROOT, "art")).filter((f) => f.endsWith(".png"));
  assert.equal(files.length, 32); // 4 ships x (on, off, wide on, wide off, cracks x2, oils x2)
  for (const f of files) assert.ok(Buffer.compare(await pixels(path.join(out, f)), await pixels(path.join(ROOT, "art", f))) === 0, f + " differs");
});

test("the lab's glass map matches the build", () => {
  const norm = (s) => s.replace(/^\/\/.*\n/, "");
  assert.equal(norm(fs.readFileSync(path.join(out, "cockpit-data.js"), "utf8")), norm(fs.readFileSync(path.join(ROOT, "cockpit-data.js"), "utf8")));
});

test("every cockpit has glass panes in the lab data", () => {
  globalThis.window = {}; eval(fs.readFileSync(path.join(ROOT, "cockpit-data.js"), "utf8"));
  for (const k of ["cockpit1", "cockpit4", "cockpit5", "cockpit6"]) {
    const d = window.COCKPIT_DATA[k]; assert.ok(d.panes.length >= 1, k);
    const total = d.rle.split(",").reduce((a, r) => a + Number(r.split(":")[1]), 0); assert.equal(total, 400 * 300, k);
  }
});
