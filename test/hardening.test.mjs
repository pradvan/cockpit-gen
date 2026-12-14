// Bad input from a host or a save: the cockpit refuses it or cleans it, and keeps running.
// (Each case here once threw every frame, hung the page or grew without end.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createPopout } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const pixels = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data;
const hash = (d) => { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const runs = (c, n = 30) => { for (let k = 0; k < n; k++) c.step(); };
function hurt(c) { for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["bullet", 40, 200]]) c.hit(t, x, y); c.moduleHit("engine"); c.fire(200, 250); runs(c, 40); }

test("a pane the view does not have is ignored, by blowout() and by a save", async () => {
  const c = await make(); hurt(c);
  assert.doesNotThrow(() => c.blowout(99, { now: true }));
  assert.doesNotThrow(() => c.blowout(99));
  assert.doesNotThrow(() => c.blowout(-3, { now: true }));
  assert.doesNotThrow(() => c.blowout(1.5, { now: true }));
  assert.doesNotThrow(() => runs(c));
  assert.deepEqual(c.state.blown, []);
  c.blowout("0", { now: true }); runs(c, 2); // a number given as a string is that number
  assert.deepEqual(c.state.blown, [0]);
  c.blowout(0, { now: true }); assert.deepEqual(c.state.blown, [0], "the same pane twice is still one pane");
  const s = c.save(), d = await make();
  assert.doesNotThrow(() => d.load({ ...s, blown: [0, 99, "x"], crazed: [99], hits: { 99: 4, 0: 1 }, failing: [{ p: 99, x: 1, y: 1, seed: 1, t: 0 }] }));
  assert.doesNotThrow(() => runs(d));
  assert.deepEqual(d.state.blown, [0]);
});

test("one bad dt does not stop the clock", async () => {
  const c = await make();
  for (const dt of [NaN, -1e6, 0, Infinity * 0, "x", null]) assert.equal(c.update(dt), 0);
  assert.equal(c.update(1000 / 60), 1, "the next good frame runs");
  assert.equal(c.update(1000), 4, "a long gap still runs at most four");
});

test("names every object inherits are not ships, weapons, fluids, fuels, controls or events", async () => {
  const c = await make({ ship: "cockpit4" }); hurt(c);
  const marks = c.state.marks, s = c.save();
  for (const k of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
    assert.throws(() => c.setShip(k), /unknown ship/);
    assert.throws(() => c.load({ ...s, ship: k }), /unknown ship/);
    assert.doesNotThrow(() => c.hit(k, 200, 120));
    assert.doesNotThrow(() => c.moduleHit(k));
    assert.doesNotThrow(() => c.fire(200, 250, 0.5, k));
    assert.doesNotThrow(() => c.fire({ module: k }));
    assert.doesNotThrow(() => c.setControls({ [k]: 1 }));
    assert.doesNotThrow(() => c.on(k, () => {}));
    assert.doesNotThrow(() => c.setModules({ engine: k }));
  }
  assert.equal(c.ship, "cockpit4", "a refused ship leaves the one there");
  assert.ok(c.state.marks >= marks);
  assert.doesNotThrow(() => runs(c, 60));
  assert.throws(() => c.on("blowout", "not a function"), TypeError);
});

test("a save that cannot be read changes nothing; one with things it does not know loads the rest", async () => {
  const c = await make(); hurt(c);
  const before = c.save(), was = hash(pixels(c));
  for (const bad of [null, {}, { v: 2 }, { ...before, ship: "nope" }, { ...before, layers: { fluid: { pal: [0, 1], runs: "!!not base64!!" } } }, { ...before, layers: { burn: { pal: "x", runs: "" } } }])
    assert.throws(() => c.load(bad));
  assert.deepEqual(c.save(), before, "a failed load leaves the damage as it was");
  c.update(0); assert.equal(hash(pixels(c)), was);
  // a save from a newer version of the kit: a mark it has no picture for, fields it does not know, some missing
  const odd = { ...before, marks: [...before.marks, { type: "plasma", x: 100, y: 100, p: 0, seed: 1, onFrame: false }, { type: "bullet", x: NaN, y: 3 }], hull: NaN, air: "x", extra: 1 };
  delete odd.drops; delete odd.conFx; delete odd.inst;
  const d = await make();
  assert.doesNotThrow(() => d.load(odd));
  assert.equal(d.state.marks, before.marks.length);
  assert.equal(d.hull, 1); assert.equal(d.state.air, 1);
  assert.doesNotThrow(() => { d.repairAll(); runs(d); });
});

test("a hostile save cannot hang the page or fill its memory", async () => {
  const c = await make(); hurt(c); c.setModules({ engine: "destroyed" }); const s = c.save(), key = Object.keys(s.inst)[0];
  assert.ok(key, "a destroyed instrument in the save");
  const big = (n, f) => Array.from({ length: n }, (_, k) => f(k));
  const evil = { ...s,
    marks: big(50000, (k) => ({ type: "bullet", x: 10 + (k % 380), y: 10 + (k % 280), p: 0, seed: k, onFrame: false })),
    drips: big(50000, () => ({ x: 100, y: 10, len: 1e9, cur: 0, speed: 1e9, c: [1, 2, 3, 255], wide: true, scr: false })),
    fires: big(5000, () => ({ x: 200, y: 250, i: 1e9, fuel: "constructor" })),
    drops: big(100, () => ({ x: 100, y0: 5, cur: 0, swing: 7, wires: big(1000, () => ({ len: 1e9, col: "#fff", dx: 0, ph: 0, sway: 1e9 })) })),
    conFx: big(200000, (k) => [k % 400, 280, "#000"]),
    inst: { [key]: { dmg: 2, ph: 1, again: big(100000, (k) => [k, k, 1, k]), hist: big(10000, () => [1, 1, 2]) } } };
  const t0 = Date.now(); c.load(evil); runs(c, 10);
  assert.ok(Date.now() - t0 < 20000, "loads and runs in reasonable time (" + (Date.now() - t0) + " ms)");
  const S = c._internals.S;
  assert.ok(S.marks.length <= 5000); assert.ok(S.drips.length <= 600); assert.ok(S.fires.length <= 48); assert.ok(S.drops.length <= 6);
  assert.ok(S.drops.every((d) => d.wires.length <= 8));
  assert.ok(S.drips.every((d) => d.len <= 300 && d.speed <= 4));
  assert.ok(S.fires.every((f) => f.i <= 1 && f.fuel === "plain"));
  assert.ok(c._internals.INST.every((i) => !i.again || i.again.length <= 48));
});

test("a save loaded back is the same save", async () => {
  for (const width of [400, 640]) {
    const c = await make({ width }); hurt(c); c.blowout(null, { now: true }); runs(c, 10);
    const s = JSON.parse(JSON.stringify(c.save())), d = await make({ width }); d.load(s);
    assert.deepEqual(JSON.parse(JSON.stringify(d.save())), s);
  }
});

test("a destroyed instrument and the console keep a bounded record of the hits they take", async () => {
  const c = await make({ ship: "cockpit6" });
  c.setModules({ engine: "destroyed" });
  const inst = c._internals.INST.find((i) => i.mod === "engine" && i.dmg === 2);
  for (let k = 0; k < 400; k++) c.hit("bullet", inst.cx, inst.cy);
  assert.ok(inst.again.length <= 48, "again: " + inst.again.length);
  let spot = null; for (let y = 299; y > 150 && !spot; y--) for (let x = 0; x < 400; x++) if (c.at(x, y) === "console" && !c._internals.INST.some((i) => Math.hypot(i.cx - x, i.cy - y) < i.rad + 25)) { spot = [x, y]; break; }
  assert.ok(spot, "a bare piece of console");
  for (let k = 0; k < 2000; k++) c.hit("bullet", spot[0] + (k % 7) - 3, spot[1]);
  assert.ok(c._internals.S.conFx.length <= 6200, "conFx: " + c._internals.S.conFx.length);
  assert.ok(JSON.stringify(c.save()).length < 400000);
});

test("finished drips leave the list (their paint stays)", async () => {
  const c = await make(); c.moduleHit("engine"); c.moduleHit("reactor");
  const n = c._internals.S.drips.length; assert.ok(n > 0);
  runs(c, 3000);
  assert.equal(c._internals.S.drips.length, 0);
  assert.ok(c.state.damaged, "the fluid is still on the glass");
});

test("not-a-number readings, controls, hull, energy and shake are ignored", async () => {
  const a = await make(), b = await make();
  for (const c of [a, b]) { c.setReadings({ roll: 0.1, engine: 0.5, heading: 30 }); c.setControls({ stick: 0.5, throttle: 2 }); c.set({ hull: 0.8, energy: 0.9 }); }
  b.setReadings({ roll: NaN, engine: NaN, heading: Infinity, cargo: [NaN, 0.5] }); a.setReadings({ cargo: [0, 0.5] });
  b.setControls({ stick: "x", throttle: NaN }); b.set({ hull: NaN, energy: NaN }); b.shake(NaN); b.set(undefined);
  runs(a, 90); runs(b, 90);
  assert.equal(b.hull, 0.8);
  assert.equal(b.getControls().stick, 0.5);
  assert.ok(Number.isFinite(b._internals.CA.stick));
  assert.equal(hash(pixels(a)), hash(pixels(b)), "the same picture as a cockpit that never saw them");
});

test("a hit given x without y lands by its angle, not on the top row", async () => {
  const c = await make(); c.hit("bullet", 200, null, Math.PI / 2);
  const m = c._internals.S.marks.at(-1); if (m) assert.ok(Number.isFinite(m.y) && m.y > 0);
  assert.doesNotThrow(() => c.hit("bullet", NaN, NaN));
});

test("the repair rig sent off the view, or to no number, does not hang", async () => {
  const c = await make();
  c.rig({ x: 200, y: 150 }); runs(c, 2);
  const t0 = Date.now();
  c.rig({ x: Infinity, y: 100 }); runs(c, 2);
  c.rig({ x: 1e6, y: -1e6 }); runs(c, 2);
  c.rig({ x: NaN, y: 3 }); runs(c, 2);
  assert.ok(Date.now() - t0 < 2000, "rig frames took " + (Date.now() - t0) + " ms");
});

test("reduced motion: the end still says it went dark, once", async () => {
  for (const kind of ["core", "chain", "shear", "impact", "hulk"]) {
    const c = await make({ motion: "reduced" }); let dark = 0, gone = 0; c.on("dark", () => dark++); c.on("gone", () => gone++);
    c.annihilate({ kind }); for (let k = 0; k < 900 && !gone; k++) c.step();
    assert.equal(gone, 1, kind + " gone"); assert.equal(dark, 1, kind + " dark once");
  }
});

test("pop-out casings: a fractional size draws as the whole size; the cache is bounded; unknown ships keep the default", () => {
  const draw = (w) => { const p = createPopout({ env, ship: "cockpit4" }), c = createCanvas(400, 300), x = c.getContext("2d");
    p.draw(x, { x: 40, y: 40, w, h: 100, from: "left", open: 1 }); let n = 0; const d = x.getImageData(0, 0, 400, 300).data; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
  assert.equal(draw(160.4), draw(160));
  const p = createPopout({ env, ship: "constructor" }), x = createCanvas(400, 300).getContext("2d");
  assert.equal(p.ship, "cockpit6"); p.setShip("toString"); assert.equal(p.ship, "cockpit6");
  for (let w = 20; w < 200; w++) p.draw(x, { x: 10, y: 10, w, h: 50, from: "top", open: 1 });
  assert.doesNotThrow(() => p.draw(x, { x: 10, y: 10, w: NaN, h: 50, open: 1 }));
  assert.doesNotThrow(() => p.draw(x, { x: 10, y: 10, w: 1e7, h: 1e7, open: 1 }));
});
