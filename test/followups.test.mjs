// After the review: marks with a pane open, the pop-out monitors on a wide view and their lamp, both guns in the end.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createPopout } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const pixels = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data;
const hash = (d) => { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const KINDS = ["bullet", "laser", "missile", "collision", "chip", "scrape"];

test("with a pane open, a new mark gives the same picture as drawing every mark again", async () => {
  for (const width of [400, 640]) {
    const run = async (cache) => {
      const c = await make({ width, ship: "cockpit4" }); c.setPerf({ cache });
      c.blowout(0, { now: true }); for (let k = 0; k < 40; k++) c.step();
      const r = mulberry(7);
      for (let k = 0; k < 90; k++) { c.hit(KINDS[k % 6], c.box.x * 0 + 20 + r() * 360, 10 + r() * 230); if (k === 30) c.blowout(null); if (k % 3 === 0) c.step(); }
      for (let k = 0; k < 40; k++) c.step();
      return hash(pixels(c));
    };
    assert.equal(await run(true), await run(false), "width " + width);
  }
});

test("hits on a pane that is already giving way: the same picture as drawing every mark again", async () => {
  const run = async (cache) => {
    const c = await make({ ship: "cockpit6" }); c.setPerf({ cache });
    const r = mulberry(11); // no frame between the hits: the pane hit past its limit stays giving way, and each hit lands on it
    for (let k = 0; k < 160; k++) c.hit("bullet", 150 + r() * 100, 90 + r() * 80);
    const going = c.save().failing.length; for (let k = 0; k < 20; k++) c.step();
    return [going, hash(pixels(c))];
  };
  const on = await run(true), off = await run(false);
  assert.ok(on[0] > 0, "a pane is giving way"); assert.deepEqual(on, off);
});

test("with a pane open, a hit costs the same however many marks there are", async () => {
  const c = await make({ ship: "cockpit6" }); c.blowout(0, { now: true }); c.step();
  const r = mulberry(3), shoot = (n) => { const t = performance.now(); for (let k = 0; k < n; k++) c.hit("bullet", 40 + r() * 320, 20 + r() * 200); return performance.now() - t; };
  shoot(300); const early = shoot(100); shoot(900); const late = shoot(100);
  assert.ok(c.state.marks > 400, "marks: " + c.state.marks);
  assert.ok(late < early * 1.5 + 20, `100 hits took ${early.toFixed(0)} ms early, ${late.toFixed(0)} ms with ${c.state.marks} marks`);
});

test("pop-out on a wide view: arms reach the view's edges; at 400 it draws as before", () => {
  const draw = (o, m) => { const p = createPopout({ env, ship: "cockpit6", ...o }), c = createCanvas(o.width || 400, 300), x = c.getContext("2d"); p.draw(x, { y: 60, w: 120, h: 90, open: 1, ...m }); return x.getImageData(0, 0, c.width, 300).data; };
  const opaque = (d, w, x) => { let n = 0; for (let y = 0; y < 300; y++) if (d[(y * w + x) * 4 + 3]) n++; return n; };
  assert.equal(hash(draw({}, { x: 40, from: "left" })), hash(draw({ width: 400 }, { x: 40, from: "left" })));
  const right = draw({ width: 640 }, { x: 420, from: "right" });
  assert.ok(opaque(right, 640, 639) > 0, "the right arms run to the right edge of a 640 view");
  assert.ok(opaque(right, 640, 450) > 0 && opaque(right, 640, 600) > 0, "the casing in the wing, and its arms across it");
  const top = draw({ width: 640 }, { x: 500, from: "top" });
  assert.ok(opaque(top, 640, 560) > 0, "a monitor in the wing is drawn, not clipped at 400");
});

test("pop-out lamp: blinks by the host's frame when given, so two monitors keep the same pace", () => {
  const lamp = (frames, perFrame) => { const p = createPopout({ env }), c = createCanvas(400, 300), x = c.getContext("2d"), seen = [];
    for (let f = 0; f < frames; f++) { for (let k = 0; k < perFrame; k++) p.draw(x, { x: 40, y: 60, w: 120, h: 90, from: "left", open: 1, frame: f }); seen.push(x.getImageData(40 + 120 - 10 + 1, 60 + 90 + 1, 1, 1).data[1]); }
    return seen.join(","); };
  assert.equal(lamp(80, 1), lamp(80, 2));
});

test("the end of the ship can throw both guns, the one on her side first", async () => {
  let both = 0, firstOnSide = 0, any = 0;
  for (let s = 1; s <= 24; s++) {
    const c = await make({ seed: s }); const x = s % 2 ? 80 : 320; c.annihilate({ kind: "chain", x, y: 150 });
    const guns = c.mounts().guns, side = Math.sign(x - 200), thrown = [];
    for (let k = 0; k < 600 && c.annihilation.stage !== "gone"; k++) { c.step(); for (const p of c._internals.AN_parts()) if (p.type === "gun" && !p.seen) { p.seen = true; thrown.push({ X: p.X }); } } // where it was torn from
    if (!thrown.length) continue; any++;
    if (thrown.length >= 2) both++;
    const g0 = thrown[0]; if (Math.sign(g0.X) === side || Math.sign(g0.X) === 0) firstOnSide++;
    assert.ok(thrown.length <= guns.length, "a gun goes once");
  }
  assert.ok(any >= 6, "guns go in many deaths: " + any);
  assert.ok(both >= 1, "both guns go in some deaths: " + both);
  assert.equal(firstOnSide, any, "the first gun is always the one on her side");
});

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
