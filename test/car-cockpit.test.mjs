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

const CAUTION_WORDS = ["FIRE", "BREACH", "HULL", "AIR", "ENGINE", "WEAPONS", "POLICE", "LOCK"];
/** The readings the approved picture was drawn at: every lamp and caution dark, the needles where car.cjs put them. */
function approved(c) {
  c.set({ energy: 0.8 });
  c.setReadings({ engine: 0.62, fuel: 0.7, cooling: 0.42, heading: 58.5, weapon: 0, lamps: { mining: 0, gun: 0, beam: 0, msl: 0, arm: 0 }, caution: Object.fromEntries(CAUTION_WORDS.map((t) => [t, 0])) });
}
/** Step to a frame where the scanner's sweep is where car.cjs drew it (one turn every 120 frames). */
const toSweep = (c, after = 240) => { while (c._internals.frame % 120 !== 0 || c._internals.frame < after) c.step(); };
const box = (c, x, y, w, h) => c.canvas.getContext("2d").getImageData(x + (c.canvas.width - 400) / 2, y, w, h).data; // box coords
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
const carBox = (c, x, y, w, h) => box(c, x - CAR_X, y, w, h); // the car's own coords

test("at 16:10, at the approved readings, the engine shows exactly the approved car (needles, lamps, screens and all)", async () => {
  const c = await make({ width: 480 }); approved(c); c.setPerf({ lighting: false }); toSweep(c);
  const a = rgba(await overSky(c)), ref = await loadImage("art/car/car.png"), k = createCanvas(480, 300); k.getContext("2d").drawImage(ref, 0, 0);
  const b = rgba(k); let n = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++;
  assert.equal(n, 0, n + " pixels differ from art/car/car.png");
});

test("at 4:3 the view is the car's middle 400 columns", async () => {
  const c = await make({ width: 400 }), w = await make({ width: 480 }); steps(c, 30); steps(w, 30);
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

// ---------- phase 2: power and live instruments ----------
const GAUGE = { rpm: [304, 227], fuel: [341, 227], cooling: [304, 252], power: [341, 252] }; // the car's own coords

test("each needle reads its own value, and only its own gauge moves", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  for (const [key, reading] of [["fuel", { fuel: 0.1 }], ["rpm", { engine: 0.1 }], ["cooling", { cooling: 0.95 }]]) {
    const b = await make({ width: 480 }); approved(b); b.setReadings(reading); toSweep(b);
    for (const [g, [gx, gy]] of Object.entries(GAUGE)) {
      const n = differ(carBox(a, gx - 9, gy - 9, 19, 19), carBox(b, gx - 9, gy - 9, 19, 19));
      if (g === key) assert.ok(n > 4, key + " moved"); else assert.equal(n, 0, g + " stayed while " + key + " moved");
    }
  }
  const p = await make({ width: 480 }); approved(p); p.set({ energy: 0.2 }); toSweep(p);
  assert.ok(differ(carBox(a, 332, 243, 19, 19), carBox(p, 332, 243, 19, 19)) > 4, "PWR reads the core");
});

test("the compass turns to the heading", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const b = await make({ width: 480 }); approved(b); b.setReadings({ heading: 240 }); toSweep(b, 600);
  assert.ok(differ(carBox(a, 130, 196, 32, 32), carBox(b, 130, 196, 32, 32)) > 20);
});

test("lamps light from the readings and the switches, and go dark without power", async () => {
  const LAMP = { mining: [271, 245], gun: [393, 227], beam: [397, 227], msl: [401, 227], arm: [383, 263], pause: [301, 279] };
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const b = await make({ width: 480 }); approved(b); b.setReadings({ lamps: { mining: 1, gun: 1, beam: 2, msl: 1, arm: 1 } }); b.setControls({ pause: 1 }); toSweep(b);
  for (const [k, [x, y]] of Object.entries(LAMP)) assert.ok(differ(carBox(a, x, y, 2, 2), carBox(b, x, y, 2, 2)) > 0, k + " lit");
  const lit = carBox(b, 394, 228, 1, 1), amber = carBox(b, 398, 228, 1, 1); // the bead's glass, beside its glint
  assert.ok(lit[1] > lit[0], "ready is green"); assert.ok(amber[0] > amber[2] + 100, "loading is amber");
  b.set({ power: false }); steps(b, 60);
  const off = await make({ width: 480 }); approved(off); off.set({ power: false }); steps(off, 60);
  b.setControls({ pause: 0 }); off.setControls({ pause: 0 }); steps(b, 10); steps(off, 10);
  for (const [k, [x, y]] of Object.entries(LAMP)) assert.equal(differ(carBox(off, x, y, 2, 2), carBox(b, x, y, 2, 2)), 0, k + " dark without power");
});

test("the caution tiles light amber and red, red blinking", async () => {
  const c = await make({ width: 480 }); approved(c); c.setReadings({ caution: { FIRE: 1, LOCK: 2 } }); steps(c, 64);
  const fire = carBox(c, 190, 10, 1, 1); assert.ok(fire[0] > 200 && fire[1] > 120 && fire[2] < 120, "FIRE amber");
  const seen = new Set(); for (let k = 0; k < 40; k++) { c.step(); seen.add(carBox(c, 268, 20, 1, 1)[0] > 150); }
  assert.equal(seen.size, 2, "LOCK blinks red");
});

test("power on boots the instruments in order; power off darkens them", async () => {
  const c = await make({ width: 480 }); approved(c); toSweep(c);
  const tube = () => carBox(c, 230, 205, 30, 20), lit = tube();
  const unlit = (d) => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 5 && d[i + 1] === 12 && d[i + 2] === 6) n++; return n; }; // car.cjs's dark tube
  c.set({ power: false }); steps(c, 80);
  const dark = tube(); assert.ok(differ(lit, dark) > 300, "the scanner goes dark");
  c.set({ power: true }); steps(c, 6); // the cabin lights come up over a few frames; the scanner boots later
  assert.ok(unlit(tube()) > 500, "on, not yet booted: the tube is dark glass");
  const cau = c._internals.INST.find((i) => i.slot === "caution"), rad = c._internals.INST.find((i) => i.slot === "radar");
  assert.ok(cau.ord < rad.ord, "the cautions come up before the scanner");
  steps(c, 240); assert.ok(unlit(tube()) < 20, "booted");
});

test("a broken screen snows, a destroyed one goes dark; a destroyed gauge's needle rests", async () => {
  const c = await make({ width: 480 }), radar = c.instruments().find((i) => i.module === "scanner");
  approved(c); toSweep(c); const clean = carBox(c, 230, 205, 30, 20);
  const k = c._internals.INST.find((i) => i.slot === "radar"); k.dmg = 2; steps(c, 4);
  const dead = carBox(c, 230, 205, 30, 20); assert.ok(differ(clean, dead) > 300, "destroyed: no picture");
  const px = [...carBox(c, 245, 230, 1, 1)]; assert.ok(px[1] < 30, "a dark tube");
  assert.ok(radar);
  const g = await make({ width: 480 }); approved(g); toSweep(g); const before = carBox(g, 332, 218, 19, 19);
  g._internals.INST.find((i) => i.slot === "fuel").dmg = 2; steps(g, 120);
  assert.ok(differ(before, carBox(g, 332, 218, 19, 19)) > 4, "the fuel needle fell to rest");
});

test("the car's screens: inside the box, on their faces, and a game's painters get their sizes", async () => {
  const seen = {}; const paint = (id) => (x, w, h, info) => { seen[id] = [w, h, info.id]; x.fillStyle = "#ff00ff"; x.fillRect(0, 0, w, h); };
  const c = await make({ width: 480, screens: { radar: paint("radar"), target: paint("target"), ownship: paint("ownship"), weapons: paint("weapons") } }); steps(c, 4);
  const rects = c.screenRects(); assert.deepEqual(rects.map((r) => r.id).sort(), ["ownship", "radar", "target", "weapons"]);
  const SOLID = c._internals.SOLID, W = c.canvas.width, ox = (W - 400) / 2;
  for (const r of rects) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300, r.id + " in the box");
    assert.deepEqual(seen[r.id].slice(0, 2), [r.w, r.h], r.id + " painted at its size");
    const cx = r.x + (r.w >> 1), cy = r.y + (r.h >> 1); assert.equal(SOLID[cy * W + cx + ox], 2, r.id + " on its face");
    const p = box(c, cx, cy, 1, 1); assert.deepEqual([p[0], p[1], p[2]], [255, 0, 255], r.id + " shows the game's picture");
  }
});

test("a beaten car's instruments save and load", async () => {
  const c = await make({ width: 480 }); approved(c); c.hit("missile", 264, 227); c.hit("missile", 201, 219); steps(c, 10);
  const s = c.save(), d = await make({ width: 480 }); d.load(s); approved(d); steps(d, 4);
  assert.deepEqual(d.state.instruments, c.state.instruments);
  assert.ok(c.state.instruments.some((i) => i.level > 0));
});

// ---------- phase 3: the controls and the car's own functions ----------
const CAR_CONTROLS = ["arm", "armGuard", "lamp", "master", "masterGuard", "pause", "range", "refit", "repair", "selector", "stick", "throttle", "visorL", "visorR", "wipe"];

test("the car's controls: all there, in the box, on the console, apart (the wheel aside)", async () => {
  const c = await make({ width: 480 }), cs = c.controls();
  assert.deepEqual(cs.map((r) => r.id).sort(), CAR_CONTROLS);
  for (const r of cs) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300 && r.w > 0 && r.h > 0, r.id + " in the box");
    assert.equal(c.at(r.x + (r.w >> 1), r.y + (r.h >> 1)), "console", r.id + " is not on the glass");
  }
  const small = cs.filter((r) => r.id !== "stick");
  for (const a of small) for (const b of small) if (a !== b) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, a.id + " and " + b.id + " overlap");
  const lever = cs.find((r) => r.id === "throttle"); assert.equal(lever.notch.length, 4);
  assert.deepEqual(c.getControls().masterGuard, 1, "she comes with her key in"); assert.equal(c.getControls().throttle, 1); assert.equal(c.getControls().selector, 0);
  assert.deepEqual([c.getControls().visorL, c.getControls().visorR], [1, 1], "her visors down, as drawn");
});

test("a visor folds up on its own side and leaves the other as drawn", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const b = await make({ width: 480 }); approved(b); b.setControls({ visorL: 0 }); toSweep(b);
  assert.ok(differ(carBox(a, 40, 0, 150, 50), carBox(b, 40, 0, 150, 50)) > 500, "the driver's folded up");
  assert.equal(differ(carBox(a, 290, 0, 150, 60), carBox(b, 290, 0, 150, 60)), 0, "the passenger's as drawn");
});

test("each control moves its own part", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const set = { master: 0, masterGuard: 0, wipe: 1, lamp: 1, pause: 1, refit: 1, repair: 1, selector: 2, arm: 1, armGuard: 1, throttle: 3, stick: 1, visorL: 0, visorR: 0 };
  for (const r of a.controls()) {
    if (!(r.id in set)) continue;
    const b = await make({ width: 480 }); approved(b); b.setControls({ [r.id]: set[r.id], ...(r.id === "arm" ? { armGuard: 1 } : {}) }); toSweep(b);
    assert.ok(differ(box(a, r.x, r.y, r.w, r.h), box(b, r.x, r.y, r.w, r.h)) > 0, r.id + " moved");
  }
});

test("the wheel turns 60 degrees each way, and the lever's red letter follows it", async () => {
  const shots = [];
  for (const stick of [-1, 0, 1]) { const c = await make({ width: 480 }); approved(c); c.setControls({ stick }); toSweep(c); shots.push(carBox(c, 73, 165, 150, 136)); }
  assert.ok(differ(shots[0], shots[1]) > 400 && differ(shots[2], shots[1]) > 400 && differ(shots[0], shots[2]) > 400);
  const g = await make({ width: 480 }); approved(g); g.setControls({ throttle: 3, stick: 0 }); toSweep(g);
  const F = carBox(g, 183, 243, 3, 5), S = carBox(g, 173, 243, 3, 5), red = (d) => { for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 1] < 80) return true; return false; };
  assert.ok(red(F) && !red(S), "F is red, S is not");
});

test("the wipers run with power, park, and take the scuffs under their sweep (not the door's)", async () => {
  const inArc = [130, 160], onDoor = [-20, 150];
  const run = async (scuffs, wipe) => { const c = await make({ width: 480 }); approved(c); toSweep(c); let wiped = 0; c.on("wipe", () => wiped++);
    for (const [x, y] of scuffs) assert.ok(c.scuff(x, y)); if (wipe) c.setControls({ wipe: 1 }); steps(c, 2); c.setControls({ wipe: 0 }); steps(c, 76); return { c, wiped }; }; // one sweep, then park
  const A = await run([inArc, onDoor], true), C = await run([inArc, onDoor], false), N = await run([], true);
  const at = (c, [x, y]) => box(c, x - 2, y - 2, 5, 5);
  assert.equal(A.wiped, 1, "one sweep, then park");
  assert.ok(differ(at(C.c, inArc), at(N.c, inArc)) > 0, "a scuff shows where the blade goes");
  assert.equal(differ(at(A.c, inArc), at(N.c, inArc)), 0, "the blade took it");
  assert.equal(differ(at(A.c, onDoor), at(C.c, onDoor)), 0, "the door's scuff is not touched");
  const off = await make({ width: 480 }); approved(off); toSweep(off); off.set({ power: false }); off.setControls({ wipe: 1 }); steps(off, 30);
  const still = await make({ width: 480 }); approved(still); toSweep(still); still.set({ power: false }); steps(still, 30);
  assert.equal(differ(carBox(off, 140, 100, 200, 110), carBox(still, 140, 100, 200, 110)), 0, "no power, no wipers");
});

test("LAMP pulled lights the headlamps (with power); a lamps event says so", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const b = await make({ width: 480 }); approved(b); const seen = []; b.on("lamps", (d) => seen.push(d.on)); b.setControls({ lamp: 1 }); toSweep(b);
  assert.ok(differ(carBox(a, 150, 110, 180, 60), carBox(b, 150, 110, 180, 60)) > 100, "beams ahead");
  b.setControls({ lamp: 0 }); steps(b, 10); assert.deepEqual(seen, [true, false]);
});

test("a ship keeps the car's controls and shows nothing for them", async () => {
  const mk = async () => { const c = createCockpit({ env, seed: 42, ship: "cockpit1" }); await c.ready; return c; };
  const a = await mk(), b = await mk(); b.setControls({ wipe: 1, lamp: 1, visorL: 1, visorR: 1 }); steps(a, 60); steps(b, 60);
  assert.equal(differ(rgba(a.canvas), rgba(b.canvas)), 0);
  assert.equal(b.getControls().visorL, 1);
});

// ---------- from the code review ----------
test("power off darkens the cabin, not the parked wipers outside with the hood", async () => {
  const run = async (on) => { const c = await make({ width: 480 }); steps(c, 30); if (!on) c.set({ power: false }); steps(c, 60); return c; };
  const a = await run(true), b = await run(false), A = box(a, 91, 150, 266, 60), B = box(b, 91, 150, 266, 60);
  let n = 0, m = 0;
  for (let i = 0; i < A.length; i += 4) { const x = 91 + ((i / 4) % 266), y = 150 + ((i / 4 / 266) | 0); if (a.at(x, y) !== "glass") continue; m++; if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) n++; }
  assert.ok(m > 3000); assert.equal(n, 0);
});

test("the host's controls survive load() and setShip to the same car; the car's defaults do not follow to a ship", async () => {
  const c = await make({ width: 480 }); c.setControls({ throttle: 3, selector: 2, wipe: 1 }); steps(c, 10);
  const s = c.save(); c.load(s); await c.ready; assert.equal(c.getControls().throttle, 3); assert.equal(c.getControls().selector, 2);
  await c.setShip("car"); assert.equal(c.getControls().throttle, 3);
  await c.setShip("cockpit1"); const g = c.getControls();
  assert.deepEqual([g.masterGuard, g.selector, g.throttle, g.wipe], [0, 3, 0, 0], "a ship's own defaults");
  const fresh = createCockpit({ env, seed: 42, ship: "cockpit1" }); await fresh.ready; steps(fresh, 40); steps(c, 40);
  for (const r of fresh.controls()) if (["masterGuard", "master", "selector", "throttle", "arm", "armGuard"].includes(r.id))
    assert.equal(differ(box(c, r.x, r.y, r.w, r.h), box(fresh, r.x, r.y, r.w, r.h)), 0, r.id + " as if she had never been a car");
  await c.setShip("car"); assert.deepEqual([c.getControls().masterGuard, c.getControls().selector, c.getControls().throttle], [1, 0, 1], "back in the car: the key in, at S, on GUN");
});

test("a car with no lid still draws her wheel, lever and visors", async () => {
  const a = await make({ width: 480 }); approved(a); toSweep(a);
  const img = async (u) => loadImage(u), src = (await import("../src/assets.js")).ART.car;
  const images = { car: { on: await img(src.on), off: await img(src.off), out: await img(src.out), wide: null, front: { on: await img(src.front.on), off: await img(src.front.off), live: { on: await img(src.front.live.on) } } } };
  const b = await make({ width: 480, images }); approved(b); toSweep(b);
  const wheel = (c) => carBox(c, 73, 165, 150, 130), plain = (c) => { const d = wheel(c); let ivory = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 190 && d[i + 2] > 150) ivory++; return ivory; };
  assert.ok(plain(b) > 500, "the ivory rim is there"); assert.ok(differ(wheel(a), wheel(b)) < 200);
});
