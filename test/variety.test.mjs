// Damage variety: every named look of every mark, fluid burst and fuel draws, can be asked for by name, comes back the
// same from the same seed and from a save, and the old calls (no options, old saves) still work.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, MARK_VARIANTS, FLUID_VARIANTS, FUELS, MODULE_FUEL } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ship: "cockpit6", ownFires: false, ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };
const hash = (c) => { const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const GLASS = [200, 110], FRAME = [120, 40];

test("every glass and frame look can be asked for, and each one draws its own pixels", async () => {
  const base = await make(); steps(base, 3); const clean = hash(base);
  for (const where of ["glass", "frame"]) {
    const [x, y] = where === "glass" ? GLASS : FRAME; assert.equal(base.at(x, y), where);
    for (const [w, list] of Object.entries(MARK_VARIANTS[where])) {
      const seen = new Set();
      for (const [v] of list) {
        const c = await make(); c.hit(w, x, y, 1, { variant: v }); steps(c, 3);
        const m = c._internals.S.marks.find((q) => q.type === w); assert.equal(m.v, v, `${where} ${w} ${v} kept`);
        const h = hash(c); assert.notEqual(h, clean, `${where} ${w} ${v} drew`); seen.add(h);
      }
      assert.equal(seen.size, list.length, `${where} ${w}: every look differs`);
    }
  }
});

test("a mark picks its look from its seed: same seed same look, and seeds spread over the looks", async () => {
  const looks = new Set();
  for (let s = 0; s < 24; s++) { const c = await make({ seed: s }); c.hit("bullet", ...GLASS); const a = hash((steps(c, 2), c));
    const d = await make({ seed: s }); d.hit("bullet", ...GLASS); steps(d, 2); assert.equal(hash(d), a); looks.add(a); }
  assert.ok(looks.size > 12, "different seeds, different holes");
});

test("every fluid look draws, oil runs crawl and coolant runs are quick", async () => {
  for (const [kind, list] of Object.entries(FLUID_VARIANTS)) for (const [v] of list) {
    const c = await make(); c.moduleHit(kind, { variant: v }); steps(c, 2);
    assert.ok(c._internals.S.drips.length || hash(c) !== hash((await make())), `${kind} ${v}`);
    const kinds = new Set(c._internals.S.drips.map((d) => d.k || "plain"));
    if (kind === "engine") assert.ok(kinds.has("oil") || v === "spray", `engine ${v} runs are oil`);
    if (kind === "reactor") assert.deepEqual([...kinds].filter((k) => k !== "thin" && k !== "oil"), [], "coolant runs are thin");
  }
  const o = await make(); o.moduleHit("engine", { variant: "gob" }); const oil = o._internals.S.drips.filter((d) => d.k === "oil");
  const r = await make(); r.moduleHit("reactor", { variant: "beads" }); const thin = r._internals.S.drips.filter((d) => d.k === "thin");
  assert.ok(oil.length && thin.length);
  const avg = (l) => l.reduce((a, d) => a + d.speed, 0) / l.length; assert.ok(avg(oil) < avg(thin) / 3, "oil is viscous next to coolant");
});

test("fires burn their module's fuel, or the one asked for; the fuel survives a save", async () => {
  const c = await make();
  const e = c.fire({ module: "engine" }), w = c.fire({ module: "weapon" }), k = c.fire({ module: "cooling", fuel: "oil" }), plain = c.fire(150, 280), chem = c.fire(250, 280, 0.6, "chemical");
  const fuel = (id) => c._internals.S.fires.find((f) => f.id === id).fuel;
  assert.deepEqual([fuel(e), fuel(w), fuel(k), fuel(plain), fuel(chem)], [MODULE_FUEL.engine, MODULE_FUEL.weapon, "oil", "classic", "chemical"]);
  for (const f of Object.values(FUELS)) assert.equal(f.pal.length, FUELS.classic.pal.length);
  steps(c, 30); const s = c.save(); const d = await make({ seed: 9 }); await d.load(s);
  assert.deepEqual(d.save().fires, s.fires); assert.deepEqual(d.save(), s, "load then save gives the same save");
});

test("old calls and old saves still work", async () => {
  const c = await make(); c.hit("missile"); c.hitFrom("collision", 0); c.moduleHit("engine"); c.moduleHit("leak"); c.fire(); steps(c, 20);
  const s = c.save(); // a save from before the looks: no v on marks, no fuel on fires
  for (const m of s.marks) delete m.v; for (const f of s.fires) { delete f.fuel; delete f.w; }
  s.fires.push({ id: 99, mod: "engine", x: 100, y: 280, i: 0.5, ph: 1, air: 1 });
  const d = await make({ seed: 3 }); await d.load(s); steps(d, 20);
  assert.equal(d._internals.S.fires.at(-1).fuel, "oil", "an old engine fire burns oil");
  const a = await make({ seed: 3 }); await a.load(s); steps(a, 20); assert.equal(hash(a), hash(d), "an old save runs on the same twice");
});

test("the dropped curtain oil look still works when asked for (it sprays), and electric fires crackle with arcs", async () => {
  const a = await make({ seed: 5 }); a.moduleHit("engine", { variant: "curtain" }); steps(a, 2);
  const b = await make({ seed: 5 }); b.moduleHit("engine", { variant: "spray" }); steps(b, 2); assert.equal(hash(a), hash(b));
  assert.ok(!FLUID_VARIANTS.engine.some(([v]) => v === "curtain"));
  const c = await make(); c.fire(200, 280, 0.8, "electric"); let arcs = 0; for (let k = 0; k < 240; k++) { c.step(); arcs += c._internals.S.arcs.filter((x) => x.up).length ? 1 : 0; }
  assert.ok(arcs > 20, "arcs run up through the flames often");
  const d = await make(); d.fire(200, 280, 0.8, "classic"); steps(d, 240); assert.equal(d._internals.S.arcs.length, 0, "a classic fire has none");
});
