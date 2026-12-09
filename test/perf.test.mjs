// Frame cost budget, measured headless in Node (node-canvas, software). Measured:
// clean 0.4 ms, damaged 1.9 ms, dark 0.2 ms. The budgets leave room for a busy machine;
// a change that blows them has put a full-screen pass back into every frame.
// (scripts/perf/lab.cjs measures the same scenes in a real browser as a slowed phone.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
async function msPerFrame(prep) {
  const c = createCockpit({ env, seed: 42, ship: "cockpit6", ownHull: true }); await c.ready; prep(c);
  for (let k = 0; k < 60; k++) c.step();
  let best = Infinity;
  for (let run = 0; run < 3; run++) { const t0 = performance.now(); for (let k = 0; k < 100; k++) c.step(); best = Math.min(best, (performance.now() - t0) / 100); }
  return best;
}
const BUDGET = { clean: 1.5, damaged: 4, dark: 1 };

const beat = (c) => { for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["collision", 300, 60], ["bullet", 40, 200]]) c.hit(t, x, y); c.moduleHit("engine"); c.fire(); c.set({ hull: 0.4 }); };
test("frame cost stays inside the budget", async () => {
  const got = {
    clean: await msPerFrame(() => {}),
    damaged: await msPerFrame((c) => { beat(c); c.setModules({ scanner: "malfunctioning", cpu: "destroyed", weapon: "malfunctioning" }); c.hitInstrument("ownship"); }),
    dark: await msPerFrame((c) => c.set({ power: false })),
  };
  console.log("ms per frame", Object.fromEntries(Object.entries(got).map(([k, v]) => [k, +v.toFixed(2)])));
  for (const k of Object.keys(BUDGET)) assert.ok(got[k] < BUDGET[k], `${k}: ${got[k].toFixed(2)} ms over ${BUDGET[k]} ms`);
});

// Time depends on the machine; the number of calls does not. The damage on the instruments is a kept picture, and a
// flame is one small picture: a damaged, burning cockpit sends the canvas a fifth of the single pixels it would
// without them. A change that draws a pixel a call again every frame shows here.
test("a damaged cockpit stays inside its count of canvas calls", async () => {
  const count = async (cache) => {
    const c = createCockpit({ env, seed: 42, ship: "cockpit6", ownHull: true }); await c.ready; c.setPerf({ cache });
    beat(c); c.setModules({ scanner: "malfunctioning", cpu: "destroyed", weapon: "malfunctioning" }); c.hitInstrument("ownship");
    const x = c.canvas.getContext("2d"), n = { fillRect: 0, drawImage: 0 };
    for (const m of Object.keys(n)) { const o = x[m]; x[m] = function () { n[m]++; return o.apply(this, arguments); }; }
    for (let k = 0; k < 60; k++) c.step(); n.fillRect = n.drawImage = 0; for (let k = 0; k < 120; k++) c.step();
    return { fillRect: Math.round(n.fillRect / 120), drawImage: Math.round(n.drawImage / 120) };
  };
  const kept = await count(true), plain = await count(false);
  console.log("canvas calls a frame, damaged", { kept, plain });
  assert.ok(kept.fillRect < 850, `${kept.fillRect} fillRect a frame (measured 694)`);
  assert.ok(kept.drawImage < 110, `${kept.drawImage} drawImage a frame (measured 81)`);
  assert.ok(kept.fillRect * 3 < plain.fillRect, `the kept pictures save little: ${kept.fillRect} against ${plain.fillRect}`);
});

// The end of the ship: one heavy frame where the cockpit is cut into pieces (about 20-30 ms headless), the rest light.
test("annihilation stays light, its worst frame bounded", async () => {
  const out = {};
  for (const kind of ["core", "chain", "shear", "impact", "hulk"]) {
    const c = createCockpit({ env, seed: 3, ship: "cockpit6" }); await c.ready; for (let k = 0; k < 10; k++) c.step();
    c.annihilate({ kind }); let sum = 0, worst = 0, n = 0;
    for (; n < 480 && c.annihilation.stage !== "gone"; n++) { const t0 = performance.now(); c.step(); const d = performance.now() - t0; sum += d; worst = Math.max(worst, d); }
    out[kind] = [+(sum / n).toFixed(2), +worst.toFixed(1)];
  }
  console.log("annihilation ms [avg, worst]", out);
  for (const [k, [avg, worst]] of Object.entries(out)) { assert.ok(avg < 9, `${k}: ${avg} ms a frame`); assert.ok(worst < 60, `${k}: worst frame ${worst} ms`); }
});

// The moments that happen once. What they cost in ms depends on the machine; how the work is spread does not.
// (scripts/perf/lab.cjs once <scene> times every frame of them in a real browser.)
test("the big fireballs she goes up in are painted ahead, a piece a frame, before she ignites", async () => {
  const made = [], fresh = { ...env, createCanvas: (w, h) => { if (w === h && w >= 97) made.push([n, w]); return createCanvas(w, h); } }; let n = 0; // its own canvas maker: nothing painted by an earlier cockpit
  const c = createCockpit({ env: fresh, seed: 3, ship: "cockpit6" }); await c.ready; for (let k = 0; k < 10; k++) c.step();
  c.annihilate({ kind: "chain" });
  for (; n < 420 && c.annihilation.stage !== "gone"; n++) c.step();
  const perTick = new Map(); for (const [t] of made) perTick.set(t, (perTick.get(t) || 0) + 1);
  const most = Math.max(...perTick.values());
  assert.ok(most <= 2, `${most} big fireball frames begun in one frame`);
  const big = made.filter(([, w]) => w === 129); // R 64: the fire she goes up in
  assert.ok(big.length >= 32, `both shapes of the biggest fireball, every frame: ${big.length}`);
  assert.ok(big.slice(0, 32).every(([t]) => t < 174), "all begun before she ignites (2.9 s): " + big[31][0]);
});
test("the end of the ship makes no full-size picture a frame", async () => {
  let full = 0; const counted = { ...env, createImageData: (w, h) => { if (w === 400 && h === 300) full++; return new ImageData(w, h); } };
  const c = createCockpit({ env: counted, seed: 3, ship: "cockpit6" }); await c.ready; for (let k = 0; k < 10; k++) c.step();
  c.annihilate({ kind: "core" }); full = 0; // every pane blows and the cabin fills with smoke
  for (let n = 0; n < 480 && c.annihilation.stage !== "gone"; n++) c.step();
  assert.ok(full <= 2, `${full} pictures of 400x300 made while she ended (one for the holes in the glass, one for the smoke)`);
});
test("her door is painted over many frames, whenever we board", async () => {
  const { createEntry } = await import("../src/index.js");
  for (const at of [0, 20, 90]) for (const ship of ["cockpit1", "cockpit6", "cockpit4", "cockpit5"]) {
    let made = 0; const counted = { createCanvas: (w, h) => { if (w === 400 && h === 300) made++; return createCanvas(w, h); } };
    const e = createEntry({ env: counted, ship }), x = createCanvas(400, 300).getContext("2d"); let worst = 0;
    for (let n = 0; n < 200; n++) { if (n === at) e.board(); const was = made; e.step(1 / 60); e.draw(x); if (n > 0) worst = Math.max(worst, made - was); }
    assert.ok(worst <= 3, `${ship}, boarding at frame ${at}: ${worst} pictures of 400x300 made in one frame`);
  }
});
