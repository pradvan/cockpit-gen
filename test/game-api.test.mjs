// What a game needs from the engine : host-owned fires, instrument hits,
// reduced motion, shake, repair stages, and a hull that only breaks things on the way down.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };

test("ownFires false: the engine never starts a fire by itself", async () => {
  const c = await make({ ship: "cockpit1", ownFires: false });
  for (let k = 0; k < 40; k++) { c.moduleHit("engine"); c.moduleHit("reactor"); c.moduleHit("hydraulics"); }
  c.set({ hull: 0.05 }); steps(c, 1200); // under 10% consoles blow, which used to light fires
  assert.equal(c.state.fires, 0);
  const d = await make({ ship: "cockpit1" }); // the default still does
  for (let k = 0; k < 40; k++) d.moduleHit("engine");
  assert.ok(d.state.fires > 0);
});

test("fire at a module's instrument returns an id; extinguish by id, by module, or all", async () => {
  const c = await make({ ship: "cockpit6", ownFires: false });
  const eng = c.instruments().find((i) => i.module === "engine" && i.type === "throttle");
  const a = c.fire({ module: "engine", intensity: 0.6 }), b = c.fire({ module: "engine" }), w = c.fire({ module: "weapon" });
  assert.equal(new Set([a, b, w]).size, 3);
  const f = c._internals.S.fires.find((x) => x.id === a);
  assert.equal(f.mod, "engine"); assert.equal(f.x, eng.x); assert.ok(Math.abs(f.y - eng.y) <= 10, "fire sits at the throttle");
  assert.equal(c.extinguish(b), 1); assert.equal(c.state.fires, 2);
  assert.ok(c._internals.P.some((p) => p.k === "foam"), "foam puff");
  assert.equal(c.extinguish("engine"), 1); assert.equal(c.extinguish("engine"), 0);
  c.fire({ module: "cargo" }); // not fitted: by the console instead
  assert.equal(c.extinguish(), 2); assert.equal(c.state.fires, 0);
  const pos = c.fire(120, 280, 0.4); assert.equal(typeof pos, "number");
});

test("fires keep their id and module through save and load", async () => {
  const a = await make({ ship: "cockpit1", ownFires: false });
  a.fire({ module: "engine" }); const id = a.fire({ module: "weapon" });
  const b = await make({ seed: 3, ownFires: false }); await b.load(JSON.parse(JSON.stringify(a.save())));
  assert.equal(b.extinguish("weapon"), 1);
  assert.ok(b.fire({ module: "scanner" }) > id, "new ids continue after the saved ones");
});

test("instruments() lists the fitted instruments and hitInstrument breaks one of them", async () => {
  const c = await make({ ship: "cockpit1", modules: { scanner: "new", cpu: "new", power_core: "new", engine: "new", weapon: "new" } }), heard = [];
  const list = c.instruments();
  assert.deepEqual([...new Set(list.map((i) => i.module))].sort(), ["cpu", "engine", "power_core", "scanner", "weapon"]);
  assert.ok(list.every((i) => i.level === 0 && i.x >= 0 && i.x < 400 && i.y >= 0 && i.y < 300));
  c.on("instrument", (e) => heard.push(e));
  assert.equal(c.hitInstrument("weapon"), true);
  assert.deepEqual(heard, [{ module: "weapon", level: 1, condition: "malfunctioning" }]);
  assert.equal(c.instruments().find((i) => i.module === "weapon").level, 1);
  c.hitInstrument("weapon"); assert.equal(c.instruments().find((i) => i.module === "weapon").level, 2);
  assert.equal(c.hitInstrument("weapon"), true, "a destroyed instrument still takes hits"); assert.equal(heard.length, 2);
  assert.equal(c.hitInstrument("cargo"), false, "nothing fitted");
  assert.equal(c.hitInstrument("scanner", "gauge"), false, "no such instrument type");
});

test("reduced motion: no kick, no edge flash, no shake", async () => {
  const full = await make({ ship: "cockpit4" }), calm = await make({ ship: "cockpit4", motion: "reduced" });
  full.hitFrom("missile", 0); calm.hitFrom("missile", 0);
  assert.ok(full._internals.kick && full._internals.flash);
  assert.equal(calm._internals.kick, null); assert.equal(calm._internals.flash, null);
  calm.shake(20); assert.equal(calm._internals.S.shake, 0);
  full.shake(20); assert.equal(full._internals.S.shake, 20);
  assert.equal(calm.motion, "reduced"); full.setMotion("reduced"); assert.equal(full._internals.kick, null); assert.equal(full.motion, "reduced");
  // a blowout's shake is not drawn either: the frame stays exactly where a still cockpit draws it
  const still = await make({ ship: "cockpit1", motion: "reduced" }), blown = await make({ ship: "cockpit1", motion: "reduced" });
  blown.blowout(); steps(still, 2); steps(blown, 2);
  const at = (c) => { const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data; let n = 0; const pane = c._internals.pane; for (let j = 0; j < 400 * 300; j++) if (pane[j] < 0 && c._internals.SOLID[j] === 0 && d[j * 4 + 3] === 255) n++; return n; };
  assert.ok(Math.abs(at(still) - at(blown)) < 400, "frame pixels did not move");
});

test("shake sets the shake and eases off", async () => {
  const c = await make();
  c.shake(10); assert.equal(c._internals.S.shake, 10); c.shake(4); assert.equal(c._internals.S.shake, 10, "a smaller shake does not cut a bigger one short");
  steps(c, 10); assert.equal(c._internals.S.shake, 0);
});

test("the hull breaks things only on the way down", async () => {
  const c = await make({ ship: "cockpit1" }), heard = []; c.on("instrument", (e) => heard.push(e)); c.on("wires", (e) => heard.push(e));
  c.set({ hull: 0.2 }); const down = heard.length; assert.ok(down >= 2, "crossing 50% and 25% dropped wires and broke instruments");
  c.set({ hull: 0.9 }); c.set({ hull: 1 }); assert.equal(heard.length, down, "repairing the hull breaks nothing");
  c.set({ hull: 0.45 }); assert.ok(heard.length > down, "falling past 50% again does");
});

test("repairStages runs that many stages and stops when nothing is left", async () => {
  const c = await make({ ship: "cockpit1", ownHull: true });
  c.hit("missile", 200, 120); c.fire(); c.moduleHit("engine");
  assert.equal(c.repairStages(1), 1); assert.equal(c.state.fires, 0, "fires go first");
  const left = c.repairStages(40); assert.ok(left >= 1 && left < 40); assert.equal(c.state.damaged, false);
  assert.equal(c.repairStages(3), 0);
});

test("hanging wire bundles stop at six (each one costs frame time)", async () => {
  const c = await make();
  for (let i = 0; i < 20; i++) c.dropWires();
  assert.ok(c.state.wires <= 6, `wires ${c.state.wires}`);
  assert.ok(c.state.wires >= 4);
  c.repairAll();
  assert.equal(c.state.wires, 0);
  c.dropWires();
  assert.equal(c.state.wires, 1);
});

// ---------- light knocks: chip and scrape ----------
import { WEAPONS } from "../src/data.js";
const deepGlass = (c, r = 14) => { // a point with glass all round it, so a mark there stays whole
  const pane = c._internals.pane, g = (x, y) => pane[y * 400 + x] >= 0;
  for (let y = 40; y < 260; y += 3) for (let x = 40; x < 360; x += 3) { let ok = true; for (let dy = -r; dy <= r && ok; dy += 2) for (let dx = -r; dx <= r && ok; dx += 2) ok = g(x + dx, y + dy); if (ok) return [x, y, pane[y * 400 + x]]; }
  throw new Error("no deep glass");
};
const region = (c, x, y, r) => c.canvas.getContext("2d").getImageData(x - r, y - r, r * 2 + 1, r * 2 + 1).data;
const changed = (a, b, r) => { const out = []; for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2] || a[k + 3] !== b[k + 3]) out.push([(k / 4) % (r * 2 + 1) - r, Math.floor(k / 4 / (r * 2 + 1)) - r]); return out; };

test("WEAPONS has chip and scrape as light knocks", () => {
  assert.deepEqual(WEAPONS.chip, { dmg: 0.006, w: 0.3, shake: 1 });
  assert.deepEqual(WEAPONS.scrape, { dmg: 0.004, w: 0.25, shake: 1 });
});

test("a chip leaves a small mark on the glass", async () => {
  const c = await make({ ship: "cockpit6", motion: "reduced", background: "space" }); steps(c, 5);
  const [x, y] = deepGlass(c), before = region(c, x, y, 8);
  c.hit("chip", x, y); steps(c, 60); // the sparks are gone by then
  assert.equal(c.state.marks, 1);
  const d = changed(before, region(c, x, y, 8), 8);
  assert.ok(d.length >= 3 && d.length <= 30, `chip changed ${d.length} pixels`);
  assert.ok(d.every(([dx, dy]) => Math.abs(dx) <= 6 && Math.abs(dy) <= 6), "the chip stays small");
});

test("a scrape runs along the angle given", async () => {
  for (const [a, along] of [[0, 0], [Math.PI / 2, 1]]) {
    const c = await make({ ship: "cockpit6", motion: "reduced", background: "space" }); steps(c, 5);
    const [x, y] = deepGlass(c), before = region(c, x, y, 10);
    c.hit("scrape", x, y, a); steps(c, 60);
    const d = changed(before, region(c, x, y, 10), 10), span = (i) => Math.max(...d.map((p) => p[i])) - Math.min(...d.map((p) => p[i]));
    assert.ok(d.length >= 5, `scrape changed ${d.length} pixels`);
    assert.ok(span(along) >= 5 && span(along) > span(1 - along) * 2, `along ${span(along)} across ${span(1 - along)}`);
    const s = JSON.parse(JSON.stringify(c.save())); assert.equal(s.marks[0].a, a, "the angle is saved");
    const b = await make({ seed: 9 }); await b.load(s); assert.deepEqual(b.save().marks, s.marks);
  }
});

test("ten chips on one pane neither craze nor blow it", async () => {
  const c = await make({ ship: "cockpit1", ownHull: true });
  const [x, y, p] = deepGlass(c);
  for (let k = 0; k < 10; k++) c.hit("chip", x + (k % 5) * 3 - 6, y + ((k / 5) | 0) * 3);
  assert.deepEqual(c.state.crazed, []); assert.deepEqual(c.state.blown, []);
  assert.equal(c.state.marks, 10); assert.equal(c.state.wires, 0);
  assert.ok(Math.abs(c.state.hull - (1 - 10 * 0.006)) < 1e-9, "the hull takes the light damage");
  for (let k = 0; k < 40 && !c.state.crazed.length; k++) c.hit("chip", x, y + 6); // but enough of them still craze it
  assert.deepEqual(c.state.crazed, [p]);
});

test("chips and scrapes on the frame or the console break no instrument", async () => {
  for (const ship of ["cockpit1", "cockpit4", "cockpit5", "cockpit6"]) {
    const c = await make({ ship }); let broke = 0; c.on("instrument", () => broke++);
    for (const i of c.instruments()) for (const [dx, dy] of [[0, 0], [3, 2], [-4, -3]]) { c.hit("chip", i.x + dx, i.y + dy); c.hit("scrape", i.x + dx, i.y + dy, 0.5); }
    for (let k = 0; k < 40; k++) { c.hitFrom("chip", k * 0.4); c.hitFrom("scrape", k * 0.4 + 0.2); }
    assert.equal(broke, 0, ship); assert.ok(c.state.instruments.every((i) => i.level === 0), ship);
    assert.equal(c.state.wires, 0, ship);
  }
});
test("foot: false leaves the console's foot strip off; the default draws it", async () => {
  for (const ship of ["cockpit1", "cockpit6"]) {
    const on = await make({ ship }), off = await make({ ship, foot: false });
    on.step(); off.step();
    const row = (c) => c.canvas.getContext("2d").getImageData(92, 296, 216, 3).data; // the console's foot, where her instruments leave it showing
    const a = row(on), b = row(off);
    let differ = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) differ++;
    assert.ok(differ >= 24, `${ship}: the strip is gone (${differ} of 648 pixels changed)`);
    // nothing else moves: the rows above the strip are the same
    const above = (c) => c.canvas.getContext("2d").getImageData(0, 200, 400, 90).data;
    assert.deepEqual(above(off), above(on), `${ship}: only the strip changes`);
  }
});

test("setDown: upright changes nothing; on her side the wires hang, and the sparks fall, toward the ground", async () => {
  const run = async (down) => { const c = await make({ ship: "cockpit1" }); if (down) c.setDown(down); for (let i = 0; i < 4; i++) c.dropWires(120 + i * 50); for (let k = 0; k < 90; k++) c.step(); return c; };
  const px = (c) => c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data, same = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const up = await run(null), up2 = await run([0, 5]), side = await run([1, 0]);
  assert.ok(same(px(up), px(up2)), "upright: the same pixels as never calling it"); assert.deepEqual(up2.down, [0, 1]); assert.deepEqual(side.down, [1, 0]);
  // where the picture changed: upright the wires hang below the ceiling; on her side they lie along it, out to the right
  const a = px(up), b = px(side); let n = 0, low = 0; for (let y = 0; y < 300; y++) for (let x = 0; x < 400; x++) { const o = (y * 400 + x) * 4; if (a[o] !== b[o] || a[o + 1] !== b[o + 1] || a[o + 2] !== b[o + 2]) { n++; if (y > 40) low++; } }
  assert.ok(n > 150, "the wires moved: " + n + " pixels"); assert.ok(low > 40, "upright they reached down the glass: " + low);
  side.setDown(null); assert.deepEqual(side.down, [0, 1]); side.setDown([0, -1]); assert.deepEqual(side.down, [0, -1], "on her roof");
});
