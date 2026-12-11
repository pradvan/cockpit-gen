// The space car is deterministic like the ships: a fresh build reproduces the committed pieces pixel for pixel.
// Needs python with requirements.txt installed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { loadImage, createCanvas } = require("canvas");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1")), "..");
const out = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-car-"));
const pixels = async (f) => { const im = await loadImage(f), c = createCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; };
const PIECES = ["backdrop", "hood", "fenders", "mirrors", "wipers", "frame", "frame_off", "dash", "controls", "pod", "gauges", "screen", "visors", "mirror", "caution", "scopes", "weapons", "shifter", "wheel", "car"];

test("a fresh build reproduces the committed car pieces", async () => {
  execFileSync("python", [path.join(ROOT, "prep.py"), out], { stdio: "pipe" });
  execFileSync("node", [path.join(ROOT, "car.cjs"), out], { stdio: "pipe" });
  for (const n of PIECES) {
    const a = await pixels(path.join(out, "car", n + ".png")), b = await pixels(path.join(ROOT, "art", "car", n + ".png"));
    assert.ok(Buffer.compare(Buffer.from(a.buffer), Buffer.from(b.buffer)) === 0, n + " differs");
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, "car", "pieces.json"))), JSON.parse(fs.readFileSync(path.join(ROOT, "art", "car", "pieces.json"))));
  // and the car as the engine's cockpit (car-live.cjs): its art, its outside layer, its glass maps
  for (const n of ["on", "off", "out", "wide_on", "wide_off", "wide_out", "front_on", "front_off", "live_on", "live_off", "lid_on", "lid_off"]) {
    const a = await pixels(path.join(out, "car", "engine", n + ".png")), b = await pixels(path.join(ROOT, "art", "car", "engine", n + ".png"));
    assert.ok(Buffer.compare(Buffer.from(a.buffer), Buffer.from(b.buffer)) === 0, "engine " + n + " differs");
  }
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, "car", "engine", "data.json"))), JSON.parse(fs.readFileSync(path.join(ROOT, "art", "car", "engine", "data.json"))));
});

test("the car mask is drawn by code and matches the committed one", async () => {
  const before = await pixels(path.join(ROOT, "masks", "car_glass.png"));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-carmask-"));
  fs.cpSync(path.join(ROOT, "car.cjs"), path.join(tmp, "car.cjs"));
  execFileSync("node", [path.join(tmp, "car.cjs"), "--mask"], { stdio: "pipe", env: { ...process.env, NODE_PATH: path.join(ROOT, "node_modules") } });
  const after = await pixels(path.join(tmp, "masks", "car_glass.png"));
  assert.ok(Buffer.compare(Buffer.from(before.buffer), Buffer.from(after.buffer)) === 0);
});

test("pieces are separate: the glass is clear and every module sits on its own transparent layer", async () => {
  const frame = await pixels(path.join(ROOT, "art", "car", "frame.png"));
  const at = (d, x, y) => d[(y * 480 + x) * 4 + 3];
  assert.equal(at(frame, 241, 112), 0, "windshield centre is glass");
  assert.equal(at(frame, 20, 120), 0, "left side window is glass");
  assert.equal(at(frame, 460, 120), 0, "right door glass is glass");
  assert.notEqual(at(frame, 49, 140), 0, "the left A-pillar is one solid strip");
  const boxes = JSON.parse(fs.readFileSync(path.join(ROOT, "art", "car", "pieces.json"))).boxes;
  for (const n of ["wipers", "controls", "pod", "gauges", "screen", "visors", "mirror", "caution", "scopes", "weapons", "shifter", "wheel"]) {
    const d = await pixels(path.join(ROOT, "art", "car", n + ".png"));
    assert.equal(at(d, 0, 0), 0, n + " is transparent outside the part");
    assert.ok(boxes[n].w < 480 && boxes[n].h < 300, n + " is a piece, not a full picture");
  }
  const hood = await pixels(path.join(ROOT, "art", "car", "hood.png"));
  assert.equal(at(hood, 241, 150), 0, "the hood is clear above its crest");
  assert.equal(at(hood, 241, 230), 255, "the hood is solid below it");
  const wheel = await pixels(path.join(ROOT, "art", "car", "wheel.png"));
  assert.equal(at(wheel, 148, 233), 255, "wheel hub");
});
