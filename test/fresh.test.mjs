// fresh(seed): a cockpit starts again as if nothing had come before, so the same calls and steps give the same cockpit: a
// flight can be played again from a record of it. What is only drawn (screens, readings, the kept pictures, the light) moves no dice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, ...o }); await c.ready; return c; };
const dice = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** A rough time of it: hits, fires, broken instruments, power on and off, the rig, repairs; the state every 60 frames. */
function rough(c, seed, frames, end) {
  const r = dice(seed), out = [], T = ["bullet", "laser", "missile", "collision", "chip", "scrape"], xs = c.width - 400;
  for (let f = 0; f < frames; f++) {
    if (r() < 0.05) c.hit(T[(r() * T.length) | 0], (r() * c.width - xs / 2) | 0, (r() * 300) | 0, r() * 6.28);
    if (r() < 0.004) c.fire({ module: "engine", intensity: r() }); if (r() < 0.004) c.moduleHit(["engine", "reactor", "hydraulics"][(r() * 3) | 0]);
    if (r() < 0.004) c.set({ power: r() < 0.7 }); if (r() < 0.01) c.set({ hull: 0.05 + r() }); if (r() < 0.01) c.setControls({ throttle: (r() * 4) | 0, masterGuard: r() < 0.5 ? 1 : 0, stick: r() * 2 - 1 });
    if (r() < 0.006) c.extinguish(); if (r() < 0.004) c.repair(); if (r() < 0.004) c.shake(r() * 14); if (r() < 0.01) c.muzzle(r() < 0.5 ? 0 : 1);
    c.step(); if (f % 60 === 59) { const s = c.save(); out.push(JSON.stringify([s.rng, s.hull, s.air, s.smoke, s.hits, s.blown, s.crazed, s.fires, s.inst, s.damaged, s.marks.length, s.drips.length, c._internals.P.length, c.instruments()])); }
  }
  if (end) { c.annihilate({ kind: "chain" }); for (let f = 0; f < 500; f++) c.step(); out.push(c.save().rng); }
  return out;
}

for (const [ship, width, layout] of [["cockpit6", 400, "box"], ["cockpit4", 640, "wrap"]]) test("fresh: two cockpits with different pasts are one from the same seed (" + ship + ", " + width + ")", async () => {
  const a = await make({ ship, width, layout, seed: 1 }), b = await make({ ship, width, layout, seed: 2 });
  rough(a, 5, 400); b.setPerf({ cache: false, lighting: false }); b.setReadings({ cargo: [1, 0.5, 0, 0], fuel: 0.2 }); rough(b, 6, 250, true);
  a.fresh(77); b.fresh(77); assert.deepEqual(rough(b, 9, 700, true), rough(a, 9, 700, true));
  a.fresh(77); b.fresh(78); assert.notDeepEqual(rough(b, 9, 120), rough(a, 9, 120), "another seed is another cockpit");
});
test("fresh: whole, powered, nothing in hand", async () => {
  const c = await make({ ship: "cockpit6", seed: 3 }); c.set({ power: false }); c.setWork([{ module: "engine", t: 1, need: 2, live: true }]); c.rig({ x: 100, y: 100, spark: 3 }); rough(c, 4, 200); c.fresh(5);
  assert.equal(c.state.hull, 1); assert.equal(c.online, true); assert.equal(c.state.fires, 0); assert.ok(c.instruments().every((i) => !i.level)); assert.equal(c._internals.frame, 0);
});
test("a scuff is the host's drawing: it rolls none of the cockpit's dice", async () => {
  const c = await make({ ship: "cockpit6", seed: 3 }); c.fresh(5); const was = c.save().rng; let on = 0; for (let x = 60; x < 340; x += 20) if (c.scuff(x, 90)) on++;
  assert.ok(on > 3); assert.equal(c.save().rng, was);
});
