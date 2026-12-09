// Heavy hits blast with the explosion kit; small hits stay sparks and marks; deaths keep their own blasts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createBlasts, FLAVOURS, RECIPE_NAMES, RADII } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 5, ship: "cockpit6", ...o }); await c.ready; const ev = []; c.on("blast", (e) => ev.push(e)); return { c, ev }; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };

test("the kit is public: createBlasts, its flavours, recipes and sizes", () => {
  assert.equal(typeof createBlasts, "function"); assert.ok(FLAVOURS.fuel && FLAVOURS.reactor); assert.ok(RECIPE_NAMES.includes("burst")); assert.ok(RADII.includes(24));
});

test("a missile blasts: outside the glass on a pane, inside on the frame; the event says where", async () => {
  const { c, ev } = await make(); steps(c, 10);
  c.hit("missile", 250, 110, 2.4); assert.equal(ev.length, 1); assert.equal(ev[0].outside, true); assert.equal(ev[0].recipe, "burst");
  steps(c, 10); c.hit("missile", 200, 285); assert.equal(ev.length, 2); assert.equal(ev[1].outside, false, "on the console: inside");
  assert.ok(c.blasts >= 1); steps(c, 400); assert.equal(c.blasts, 0, "and they burn out");
});

test("small hits stay small: bullets, lasers, chips and scrapes make no blast", async () => {
  const { c, ev } = await make();
  for (const [k, t] of ["bullet", "laser", "chip", "scrape"].entries()) { c.hit(t, 100 + k * 40, 100); steps(c, 10); }
  assert.equal(ev.length, 0); assert.equal(c.blasts, 0);
});

test("a module blown pops in its own colour; a destroyed instrument crackles", async () => {
  const { c, ev } = await make(); c.moduleHit("reactor"); assert.equal(ev[0].flavour, "reactor");
  steps(c, 10); c.moduleHit("engine"); assert.equal(ev[1].flavour, "oil");
  steps(c, 10); c.moduleHit("leak"); assert.equal(ev.length, 2, "a slow leak is no blast");
  c.hitInstrument("engine"); steps(c, 10); c.hitInstrument("engine"); assert.equal(ev.at(-1).recipe, "crackle");
});

test("a hail of missiles is capped and spaced", async () => {
  const { c, ev } = await make(); let most = 0;
  for (let k = 0; k < 120; k++) { c.hit("missile", 60 + (k * 37) % 300, 60 + (k * 23) % 150); c.step(); most = Math.max(most, c.blasts); }
  assert.ok(most <= 6, "at most six at once: " + most); assert.ok(ev.length <= 120 / 8 + 1, "one every eight frames: " + ev.length);
});

test("a death has its own blasts: hits in it make none of the hit kit's, and it clears the hit kit", async () => {
  const { c, ev } = await make(); c.hit("missile", 250, 110); assert.equal(c.blasts, 1);
  c.annihilate("chain"); assert.equal(c.blasts, 0); const n = ev.length;
  steps(c, 200); assert.equal(ev.length, n, "no hit blasts while she dies"); assert.equal(c.blast("pop", 200, 150), false);
  c.reset(); assert.equal(c.blast("pop", 200, 150, { R: 16, flav: "chemical", outside: true }), true); assert.equal(c.blasts, 1);
});

test("hitBlasts: false turns them off; blast() still works for the game", async () => {
  const { c, ev } = await make({ hitBlasts: false }); c.hit("missile", 250, 110); c.moduleHit("reactor"); assert.equal(ev.length, 0); assert.equal(c.blasts, 0);
  assert.equal(c.blast("burst", 200, 100, { R: 24 }), true); steps(c, 2); assert.equal(c.blasts, 1);
});

test("the hit kit draws no engine dice: with it off or on, the cockpit's own story is the same", async () => {
  const run = async (on) => { const { c } = await make({ hitBlasts: on }); const out = []; c.on("instrument", (e) => out.push(e.module + e.level)); c.on("wires", () => out.push("w"));
    for (let k = 0; k < 40; k++) { c.hit(["missile", "collision", "bullet"][k % 3], 30 + k * 9, 40 + (k * 13) % 220); c.moduleHit(["engine", "reactor"][k % 2]); c.step(); } return out.join(","); };
  assert.equal(await run(true), await run(false));
});
