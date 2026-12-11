// The space car as a cockpit: createCockpit({ ship: "car" }) shows exactly the approved car and takes damage like the ships.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS, KIT } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ship: "car", ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };
const rgba = (cv, w = cv.width) => cv.getContext("2d").getImageData(0, 0, w, cv.height).data;
const CAR_X = 40; // box x = the car's x - 40: at 16:10 (480) the view is the whole car

/** The view over the car's own sky, as the approved picture was stacked. */
async function overSky(c) {
  const sky = await loadImage("art/car/sky.png"), w = c.canvas.width, k = createCanvas(w, 300), x = k.getContext("2d");
  x.drawImage(sky, (w - 480) / 2, 0); x.drawImage(c.canvas, 0, 0); return k;
}

test("the car is a cockpit of the list: HC-5, Hardtop Cruiser", () => {
  assert.equal(SHIPS.car.name, "HC-5"); assert.equal(SHIPS.car.type, "HARDTOP CRUISER");
  assert.ok(KIT.car.every((s) => s.kind.startsWith("car-")));
});

test("at 16:10 the engine shows exactly the approved car", async () => {
  const c = await make({ width: 480 }); steps(c, 3);
  const a = rgba(await overSky(c)), ref = await loadImage("art/car/car.png"), k = createCanvas(480, 300); k.getContext("2d").drawImage(ref, 0, 0);
  const b = rgba(k); let n = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
  assert.equal(n, 0, n + " pixels differ from art/car/car.png");
});

test("at 4:3 the view is the car's middle 400 columns", async () => {
  const c = await make({ width: 400 }), w = await make({ width: 480 }); steps(c, 3); steps(w, 3);
  const a = rgba(c.canvas), b = w.canvas.getContext("2d").getImageData(CAR_X, 0, 400, 300).data;
  let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  assert.equal(n, 0);
});

test("three panes: the windshield and both door windows; what stands in front of the glass is console, as a ship's kit is", async () => {
  const c = await make({ width: 480 }), pane = c._internals.pane;
  assert.equal(Math.max(...new Set(pane)) + 1, 3);
  assert.equal(c.at(241 - CAR_X, 120), "glass", "the windshield"); assert.equal(c.at(20 - CAR_X, 150), "glass", "the left door"); assert.equal(c.at(462 - CAR_X, 150), "glass", "the right door");
  for (const [x, y, what] of [[235, 62, "the mirror"], [113, 30, "a visor"], [57, 158, "a scope"], [148, 172, "the wheel's rim"]]) assert.equal(c.at(x - CAR_X, y), "console", what);
});

test("a blown windshield leaves the hood and the mirror; a crack shows over the hood", async () => {
  const c = await make({ width: 480 }); steps(c, 3);
  const hood = [241 - CAR_X, 190], mirror = [235 - CAR_X, 62];
  const px = (x, y) => [...c.canvas.getContext("2d").getImageData(x + CAR_X, y, 1, 1).data].join();
  const hood0 = px(...hood), mirror0 = px(...mirror);
  c.hit("missile", 241 - CAR_X, 190); steps(c, 2);
  let marked = false; const d = c.canvas.getContext("2d").getImageData(170 + CAR_X, 170, 60, 30).data, w = await make({ width: 480 }); steps(w, 3);
  const d0 = w.canvas.getContext("2d").getImageData(170 + CAR_X, 170, 60, 30).data; for (let i = 0; i < d.length; i++) if (d[i] !== d0[i]) marked = true;
  assert.ok(marked, "the hit marks the glass over the hood");
  const b = await make({ width: 480 }); steps(b, 3); b.blowout(0, { now: true }); steps(b, 300);
  assert.ok(b.state.blown.includes(0));
  const q = (x, y) => [...b.canvas.getContext("2d").getImageData(x + CAR_X, y, 1, 1).data];
  assert.equal(q(...mirror).join(), mirror0, "the mirror stays"); assert.equal(q(...hood)[3], 255, "the hood is still there");
  assert.notEqual(hood0, undefined);
});

test("every module has an instrument, and a missile on each breaks it", async () => {
  const c = await make({ width: 480 }), mods = new Set(c.instruments().map((i) => i.module));
  for (const m of ["power_core", "navigation", "scanner", "engine", "cooling", "mining_laser", "cpu", "ownship", "weapon"]) assert.ok(mods.has(m), m);
  for (const i of c.instruments()) {
    const d = await make({ width: 480 }); d.hit("missile", i.x, i.y); steps(d, 2);
    assert.ok(d.instruments().find((q) => q.module === i.module && q.x === i.x && q.y === i.y).level > 0, `${i.module} at ${i.x},${i.y}`);
  }
});

test("a beaten car saves and loads at another width", async () => {
  const c = await make({ width: 480 });
  c.hit("missile", 100, 120); c.hit("bullet", 300, 80); c.hit("missile", 264, 227); c.fire(100, 280, 0.8, "oil"); steps(c, 40);
  const s = c.save(), d = await make({ width: 704 }); d.load(s); steps(d, 2);
  assert.equal(d.state.marks, c.state.marks); assert.deepEqual(d.state.instruments, c.state.instruments);
});

test("every end runs to black", async () => {
  for (const kind of ["core", "chain", "shear", "impact", "hulk"]) {
    const c = await make({ width: 480 }); let gone = false; c.on("gone", () => (gone = true));
    c.annihilate(kind); for (let k = 0; k < 900 && !gone; k++) c.step();
    assert.ok(gone, kind);
  }
});

test("past 16:10 the doors carry on: the car's own columns stay as drawn, the wing glass is the doors' own", async () => {
  const w = await make({ width: 480 }); steps(w, 3); const a = rgba(w.canvas);
  for (const width of [536, 648, 704]) {
    const c = await make({ width }); steps(c, 3);
    const b = c.canvas.getContext("2d").getImageData((width - 480) / 2, 0, 480, 300).data;
    let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
    assert.equal(n, 0, `${width}: the car's middle 480 columns`);
    const pane = c._internals.pane, edge = (width - 400) / 2, pv = (x, y) => pane[y * width + x + edge];
    assert.equal(pv(-56, 150), pv(-44, 150), `${width}: the left wing's glass is the left door's`);
    assert.equal(pv(455, 150), pv(443, 150), `${width}: the right wing's glass is the right door's`);
    assert.ok(pv(-56, 150) >= 0 && pv(-56, 30) < 0 && pv(-56, 280) < 0, `${width}: glass between roof and door card`);
  }
});
