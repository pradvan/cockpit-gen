// Frame cost budget, measured headless in Node (node-canvas, software). Measured:
// clean 1.9 ms, damaged 4.0 ms, dark 2.5 ms. The budgets leave room for a busy machine;
// a change that blows them has put a full-screen pass back into every frame.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
async function msPerFrame(prep, layout = "classic") {
  const c = createCockpit({ env, seed: 42, ship: "cockpit6", ownHull: true, layout }); await c.ready; prep(c);
  for (let k = 0; k < 60; k++) c.step();
  let best = Infinity;
  for (let run = 0; run < 3; run++) { const t0 = performance.now(); for (let k = 0; k < 100; k++) c.step(); best = Math.min(best, (performance.now() - t0) / 100); }
  return best;
}
const BUDGET = { clean: 3, damaged: 6.5, dark: 4 };

const beat = (c) => { for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["collision", 300, 60], ["bullet", 40, 200]]) c.hit(t, x, y); c.moduleHit("engine"); c.fire(); c.set({ hull: 0.4 }); };
for (const layout of ["classic", "kit"]) test(`frame cost stays inside the budget (${layout} layout)`, async () => {
  const got = {
    clean: await msPerFrame(() => {}, layout),
    damaged: await msPerFrame((c) => { beat(c); if (layout === "kit") { c.setModules({ scanner: "malfunctioning", cpu: "destroyed", weapon: "malfunctioning" }); c.hitInstrument("ownship"); } }, layout),
    dark: await msPerFrame((c) => c.set({ power: false }), layout),
  };
  console.log(layout, "ms per frame", Object.fromEntries(Object.entries(got).map(([k, v]) => [k, +v.toFixed(2)])));
  for (const k of Object.keys(BUDGET)) assert.ok(got[k] < BUDGET[k], `${layout} ${k}: ${got[k].toFixed(2)} ms over ${BUDGET[k]} ms`);
});
