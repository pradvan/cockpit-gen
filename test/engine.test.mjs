// The engine run headless in Node through node-canvas: every ship, determinism, power, modules, damage rules, the bundle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, MODULES, SHIPS } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const pixels = (c) => c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data;
const hash = (d) => { let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
function beatUp(c) { // the same fixed run of damage
  for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["collision", 300, 60], ["bullet", 40, 200], ["missile", 200, 270], ["bullet", 30, 260]]) { c.hit(t, x, y); c.update(50); }
  c.moduleHit("engine"); c.moduleHit("reactor"); c.fire(); for (let k = 0; k < 120; k++) c.step();
}

test("every ship builds, takes a beating and renders", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship, background: "space", ownHull: true });
    beatUp(c);
    assert.ok(c.state.hull < 1, ship + " hull dropped");
    assert.ok(c.state.marks > 0, ship + " has marks");
    assert.ok(c.state.instruments.some((i) => i.level > 0), ship + " an instrument is damaged");
  }
});

test("same seed and same calls give the same pixels", async () => {
  const a = await make({ ship: "cockpit4", ownHull: true }), b = await make({ ship: "cockpit4", ownHull: true });
  beatUp(a); beatUp(b);
  assert.equal(hash(pixels(a)), hash(pixels(b)));
  const c = await make({ ship: "cockpit4", ownHull: true, seed: 7 }); beatUp(c);
  assert.notEqual(hash(pixels(a)), hash(pixels(c)));
});

test("update runs fixed 60 Hz frames and caps a long gap", async () => {
  const c = await make();
  assert.equal(c.update(1000 / 60), 1);
  assert.equal(c.update(50), 3);
  assert.equal(c.update(5000), 4);
});

test("power needs the switch, energy and a working core", async () => {
  const c = await make({ ship: "cockpit1" });
  for (let k = 0; k < 60; k++) c.step();
  assert.equal(c.online, true);
  c.set({ power: false }); for (let k = 0; k < 60; k++) c.step();
  assert.equal(c.online, false);
  c.set({ power: true, energy: 0 }); assert.equal(c.online, false);
  c.set({ energy: 1 }); c.setModules({ power_core: "destroyed" }); assert.equal(c.online, false);
  c.setModules({ power_core: "new" }); assert.equal(c.online, true);
  c.setModules({ power_core: null }); assert.equal(c.online, false);
});

test("module conditions drive the instruments and survive refits", async () => {
  const c = await make({ ship: "cockpit6", modules: { scanner: "new", cpu: "malfunctioning", power_core: "new", engine: "destroyed", weapon: "new" } });
  const lv = (m) => c.state.instruments.find((i) => i.module === m)?.level;
  assert.deepEqual(c.state.fitted.sort(), ["cpu", "engine", "power_core", "scanner", "weapon"]);
  assert.equal(lv("cpu"), 1); assert.equal(lv("engine"), 2); assert.equal(lv("scanner"), 0);
  assert.equal(lv("cargo"), undefined);
  const fx = JSON.stringify(c._internals.INST.find((i) => i.mod === "engine" && i.t === "gauge").fx);
  c.setModules({ cargo: "new" }); c.setModules({ cargo: null });
  assert.equal(JSON.stringify(c._internals.INST.find((i) => i.mod === "engine" && i.t === "gauge").fx), fx, "damage kept through a refit");
  c.setModules({ engine: "new" }); assert.equal(lv("engine"), 0);
});

test("the game hears instruments break from hits, not from its own condition changes", async () => {
  const c = await make({ ship: "cockpit1" }), heard = [];
  c.on("instrument", (e) => heard.push(e));
  c.setModules({ weapon: "destroyed" });
  assert.equal(heard.length, 0);
  const g = c._internals.INST.find((i) => i.mod === "power_core");
  c.hit("missile", g.cx, g.cy);
  assert.ok(heard.some((e) => e.module === "power_core" && e.level >= 1));
});

test("instrument cracks stay inside their own glass", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship });
    for (const i of c._internals.INST) if (i.t !== "switches") {
      c.hit("missile", i.cx, i.cy);
      const inside = c._internals.glassOf(i);
      for (const [x, y, col] of i.fx || []) if (col === "#e8f0fa") assert.ok(inside(x, y), `${ship} ${i.t} crack at ${x},${y}`);
    }
  }
});

test("hanging wires never come out of a pod or lamp strip", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship });
    for (let x = 10; x < 390; x += 7) { const a = c._internals.ceilingAnchor(x); if (a) assert.equal(c._internals.podOver(a[0]), false, `${ship} anchor at ${a[0]}`); }
  }
});

test("transparent glass lets the game show through; space fills it", async () => {
  const t = await make({ ship: "cockpit5" }), s = await make({ ship: "cockpit5", background: "space" });
  t.step(); s.step();
  const pane = t._internals.pane, solid = t._internals.SOLID, tp = pixels(t), sp = pixels(s);
  let clear = 0, glass = 0;
  for (let j = 0; j < 400 * 300; j++) if (pane[j] >= 0 && !solid[j]) { glass++; if (tp[j * 4 + 3] === 0) clear++; }
  assert.ok(clear / glass > 0.9, `transparent: ${clear}/${glass} glass pixels clear`);
  let opaque = 0; for (let j = 0; j < 400 * 300; j++) if (pane[j] >= 0 && sp[j * 4 + 3] === 255) opaque++;
  assert.ok(opaque / glass > 0.99, "space fills the glass");
});

test("the game can draw its own monitor pictures", async () => {
  const c = await make({ ship: "cockpit1" }); let seen = null;
  c.setScreens({ scanner(ctx, w, h, info) { seen = { w, h, info }; ctx.fillStyle = "#ff00ff"; ctx.fillRect(0, 0, w, h); } });
  c.step();
  assert.equal(seen.w, 88); assert.equal(seen.h, 56); assert.equal(seen.info.hull, 1);
  const d = pixels(c), i = (260 * 400 + 50) * 4; // middle of the left monitor
  assert.ok(d[i] > 150 && d[i + 1] < 80 && d[i + 2] > 150, "magenta on the scanner screen");
});

test("a blowout empties the air and repairAll clears everything", async () => {
  const c = await make({ ship: "cockpit1", ownHull: true }), blown = [];
  c.on("blowout", (e) => blown.push(e));
  c.blowout(); for (let k = 0; k < 600; k++) c.step();
  assert.equal(blown.length, 1); assert.ok(c.state.air < 0.05);
  beatUp(c); c.repairAll();
  assert.equal(c.state.damaged, false); assert.equal(c.state.air, 1);
});

test("the bundle exposes the same API", async () => {
  const m = await import("../bundle/cockpit.mjs");
  assert.deepEqual(m.MODULES, MODULES);
  const c = m.createCockpit({ env, seed: 1 }); await c.ready; c.hit("bullet"); c.update(100);
  assert.ok(c.state.marks >= 0);
});

test("save is plain JSON and load brings the same damage back, on any cockpit", async () => {
  const a = await make({ ship: "cockpit6", ownHull: true, modules: { scanner: "new", cpu: "new", power_core: "new", engine: "new", weapon: "new", cargo: "new" } });
  beatUp(a); a.blowout(); a.setModules({ cargo: null }); for (let k = 0; k < 30; k++) a.step(); // the cargo pod's damage waits in storage
  const s = JSON.parse(JSON.stringify(a.save()));
  assert.ok(JSON.stringify(s).length < 40000, "save size " + JSON.stringify(s).length);
  const b = await make({ ship: "cockpit1", seed: 99 }); await b.load(s);
  assert.equal(b.ship, "cockpit6");
  assert.deepEqual(b.save(), s, "load then save gives the same save");
  assert.equal(b.state.blown.length, 1); assert.equal(b.hull, a.hull);
  b.setModules({ cargo: "new" });
  assert.ok(b.state.instruments.find((i) => i.module === "cargo") !== undefined);
});

test("two loads of one save run on identically", async () => {
  const a = await make({ ship: "cockpit5", ownHull: true }); beatUp(a);
  const s = a.save(), b = await make({ seed: 1 }), c = await make({ seed: 2 });
  await b.load(s); await c.load(s);
  for (let k = 0; k < 90; k++) { b.step(); c.step(); }
  assert.equal(hash(pixels(b)), hash(pixels(c)));
});

test("saving does not disturb the running cockpit", async () => {
  const a = await make({ ship: "cockpit4", ownHull: true }), b = await make({ ship: "cockpit4", ownHull: true });
  beatUp(a); beatUp(b); a.save();
  for (let k = 0; k < 60; k++) { a.step(); b.step(); }
  assert.equal(hash(pixels(a)), hash(pixels(b)));
});

test("an unknown save version is refused", async () => {
  const c = await make();
  assert.throws(() => c.load({ v: 99 }), /save version/);
});

test("a restored instrument looks exactly as it did, later hits included", async () => {
  const a = await make({ ship: "cockpit1" }), mon = () => a._internals.INST.find((i) => i.t === "monitor" && i.mod === "scanner");
  const m = mon(); a.hit("missile", m.cx, m.cy); a.hit("missile", m.cx, m.cy); a.hit("bullet", m.cx - 10, m.cy + 5); // destroyed, then hit again
  assert.equal(mon().dmg, 2); assert.ok(mon().again.length >= 1);
  const b = await make({ ship: "cockpit6" }); await b.load(JSON.parse(JSON.stringify(a.save())));
  const bm = b._internals.INST.find((i) => i.t === "monitor" && i.mod === "scanner");
  assert.deepEqual(bm.fx, mon().fx);
});

test("Aurum (cockpit5): a windshield, two wings and two skylights; each pane cracks, blows and is reglazed on its own", async () => {
  const c = await make({ ship: "cockpit5", ownHull: true }), I = c._internals, centres = { main: [200, 120], wingL: [36, 150], wingR: [364, 150], skyL: [42, 40], skyR: [358, 40] };
  const ids = Object.fromEntries(Object.entries(centres).map(([k, [x, y]]) => [k, I.pane[y * 400 + x]]));
  assert.equal(ids.main, 0, "the windshield is pane 0"); assert.equal(new Set(Object.values(ids)).size, 5, "five separate panes: " + JSON.stringify(ids));
  assert.ok(Object.values(ids).every((p) => p >= 0)); assert.ok(I.pane[132 * 400 + 76] < 0 && I.pane[132 * 400 + 324] < 0, "the strut lamps sit on the mullions, not on glass");
  for (let x = 4; x < 100; x += 4) for (let y = 216; y < 300; y += 4) assert.ok(I.pane[y * 400 + x] < 0 && I.pane[y * 400 + 399 - x] < 0, "no glass behind the side monitors at " + x + "," + y);
  const blown = []; c.on("blowout", (e) => blown.push(e.pane));
  for (let k = 0; k < 40 && !blown.includes(ids.skyL); k++) { c.hit("bullet", 42, 40); c.update(50); }
  assert.deepEqual(blown, [ids.skyL], "shooting the skylight blows the skylight and nothing else");
  assert.equal(c.at(42, 40), "glass", "a blown pane is still an opening the game sees through");
  for (let k = 0; k < 60; k++) c.step(); for (let k = 0; k < 6; k++) c.repairStages(1);
  assert.equal(c.state.blown.length, 0, "reglazed");
});
