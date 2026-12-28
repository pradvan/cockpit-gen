// The wrapped layout (layout "wrap"), the cabin both layouts share, and the cockpit sizes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, cockpitSize, COCKPIT_SIZES, SHIPS, FLEET_IDS, MODULES, COCKPIT_CUTS, DASH } from "../src/index.js";
import { WRAP_DASH } from "../src/wrap-dash.js";
import { SHIP_DATA } from "../src/assets.js";
import kestrel from "../src/capitals/kestrel.js";
import fleet from "../src/fleet/all.js";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
addShip(kestrel); fleet.forEach((p) => addShip(p));
const make = async (o) => { const c = createCockpit({ env, seed: 7, ship: "cockpit6", ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); return c; };
const shot = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data;
const hurt = (c) => { c.hit("missile", 200, 120); c.hitInstrument("cpu"); c.moduleHit("engine"); return steps(c, 40); };
const IDS = Object.keys(WRAP_DASH), WIDTHS = [400, 480, 536, 704, 720];

test("both layouts are one cabin: the same windows, her instruments elsewhere", async () => {
  const b = await make({ width: 536 }), w = await make({ width: 536, layout: "wrap" }); assert.equal(b.layout, "box"); assert.equal(w.layout, "wrap");
  assert.deepEqual(b._internals.pane, w._internals.pane); assert.notDeepEqual(b.controls(), w.controls()); assert.ok(!("layout" in b.save()), "a box save does not name it");
  const car = await make({ ship: "car", layout: "wrap" }); assert.equal(car.layout, "box"); assert.ok(!("cabin" in car.save()), "the car's windows are the ones she had");
});

test("a save from before these windows: each instrument's damage comes along, the marks on the glass that was do not", async () => {
  const c = hurt(await make({ width: 536 })); c.blowout(0, { now: true }); steps(c, 3); const now = JSON.parse(JSON.stringify(c.save())), old = { ...now }; assert.equal(now.cabin, 2); delete old.cabin;
  const lv = (q) => q.instruments().map((i) => i.module + i.level).sort();
  const same = await make({ width: 536 }); await same.load(now); assert.deepEqual(same.state.blown, [0]); assert.ok(same.state.marks > 0);
  const n = await make({ width: 536 }); await n.load(old); assert.deepEqual(lv(n), lv(c)); assert.equal(n.hull, c.hull); assert.deepEqual(n.state.blown, []); assert.equal(n.state.marks, 0); steps(n, 3);
  const car = await make({ ship: "car" }); car.hit("bullet", 200, 100); steps(car, 2); const back = await make({ ship: "car" }); await back.load(car.save()); assert.equal(back.state.marks, car.state.marks, "the car keeps hers");
});

test("a pack from before these windows still flies, in the box", async () => {
  const tug = SHIP_DATA.tug, { cabin, ...old } = tug; assert.equal(cabin, 2);
  try { SHIP_DATA.tug = old; assert.equal((await make({ ship: "tug", layout: "wrap" })).layout, "box"); } finally { SHIP_DATA.tug = tug; }
});

for (const ship of IDS) for (const width of WIDTHS) test(`${ship} at ${width}: every instrument and control of the box is there, in view and in no other's way`, async () => {
  const box = await make({ ship }), c = await make({ ship, width, layout: "wrap" }), OX = c.box.x;
  const names = (l, k) => l.map((e) => e[k]).sort();
  assert.deepEqual(names(c.instruments(), "module"), names(box.instruments(), "module"));
  assert.deepEqual(names(c.controls(), "id"), names(box.controls(), "id"));
  assert.deepEqual(names(c.screenRects(), "id"), names(box.screenRects(), "id"));
  for (const i of c.instruments()) assert.equal(c.at(i.x, i.y), "console", i.module + " " + i.x + "," + i.y);
  const rects = [...c.controls(), ...c.screenRects()];
  for (const r of rects) assert.ok(r.x >= -OX && r.x + r.w <= 400 + OX && r.y >= 0 && r.y + (r.slope || 0) * r.w + r.h <= 301, r.id + " in view: " + JSON.stringify(r));
  const ctl = c.controls().filter((r) => !/Guard|Btn/.test(r.id)); // a guard lies over its switch
  for (const a of ctl) for (const b of ctl) if (a.id < b.id) assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, a.id + " over " + b.id);
});

test("every ship but the car has a wrapped cockpit, and a side's colours carry over", async () => {
  assert.deepEqual([...IDS].sort(), ["cockpit1", "cockpit4", "cockpit5", "cockpit6", "kestrel", ...FLEET_IDS].sort());
  const key = addShip(fleet.find((p) => p.id === "tug"), { side: "police" }), a = steps(await make({ ship: key, layout: "wrap" }), 3), b = steps(await make({ ship: "tug", layout: "wrap" }), 3);
  assert.equal(a.layout, "wrap"); assert.notDeepEqual(shot(a), shot(b));
});

test("the cabins are built as they are kept: the windows from their corners, the picture from the windows, both halves alike", async () => {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-gen-wrap-")), two = ["interceptor", "cruiser"];
  const px = async (f) => { const im = await loadImage(f), c = createCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0); return Buffer.from(x.getImageData(0, 0, im.width, im.height).data.buffer); };
  for (const id of IDS) { const m = await px(path.join(ROOT, "masks", id + "_wrap.png")); for (let y = 0; y < 300; y += 7) for (let x = 0; x < 360; x += 3) assert.equal(m[(y * 720 + x) * 4], m[(y * 720 + 719 - x) * 4], id + " " + x + "," + y); }
  fs.mkdirSync(path.join(out, "wrap"));
  for (const id of two) execFileSync("python", [path.join(ROOT, "prep.py"), "--mask", path.join(ROOT, "masks", id + "_wrap.png"), path.join(out, "wrap", id + "_field.json")], { stdio: "pipe" });
  execFileSync("node", [path.join(ROOT, "wraps.cjs"), out, two.join(",")], { stdio: "pipe" });
  for (const id of two) for (const s of ["_on.png", "_off.png"]) assert.equal(Buffer.compare(await px(path.join(out, "wrap", id + s)), await px(path.join(ROOT, "art", "wrap", id + s))), 0, id + s);
});

test("the glass from outside is cut from these windows", () => {
  const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), out = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-gen-cuts-")); fs.mkdirSync(path.join(out, "src"));
  execFileSync("python", [path.join(ROOT, "cuts.py"), out], { stdio: "pipe" });
  assert.equal(fs.readFileSync(path.join(out, "src", "cuts.js"), "utf8"), fs.readFileSync(path.join(ROOT, "src", "cuts.js"), "utf8").replace(/\r\n/g, "\n"));
  assert.deepEqual(Object.keys(COCKPIT_CUTS).concat(FLEET_IDS).sort(), [...IDS].sort());
});

test("nothing of the ship herself is painted outside the glass", async () => {
  for (const ship of IDS) { const c = steps(await make({ ship, width: 720, layout: "wrap", grade: "laminated" /* thick glass has an edge of its own */ }), 3), d = shot(c); let glass = 0;
    for (let y = 0; y < 300; y += 2) for (let x = -160; x < 560; x += 2) if (c.at(x, y) === "glass") { glass++; assert.ok(d[(y * 720 + x + 160) * 4 + 3] < 64, ship + " " + x + "," + y); } assert.ok(glass > 10000); }
});

test("a game's painter fills a turned screen, corner to corner", async () => {
  const c = await make({ width: 536, layout: "wrap", screens: { target: (x, w, h) => { x.fillStyle = "#ff00ff"; x.fillRect(0, 0, w, h); } } }); c.setPerf({ lighting: false }); steps(c, 4);
  const r = c.screenRects().find((s) => s.id === "target"), d = shot(c); assert.ok(r.slope < 0, "the left hand screen rises to the right");
  for (const [x, y] of [[20, 2], [2, r.h - 4], [r.w - 3, 3], [r.w - 3, r.h - 4]]) { const o = (Math.round(r.y + r.slope * x + y) * c.width + c.box.x + r.x + x) * 4; assert.deepEqual([...d.slice(o, o + 3)], [255, 0, 255], x + "," + y); }
});

test("damage lands on the turned instruments, inside their glass, and mends", async () => {
  const c = steps(await make({ width: 536, layout: "wrap" }), 2), I = c._internals;
  c.hitInstrument("ownship"); c.hitInstrument("ownship"); steps(c, 5);
  const i = I.INST.find((q) => q.mod === "ownship"); assert.equal(i.dmg, 2); assert.ok(i.fx.length > 40);
  assert.ok(i.fx.every(([x, y]) => I.consoleAt(Math.round(x), Math.round(y))), "every pixel of it on the console");
  c.repairAll(); assert.equal(c.instruments().find((q) => q.module === "ownship").level, 0);
});

test("the controls move on the panel, the power goes out, an unfitted module leaves a plate", async () => {
  const c = steps(await make({ ship: "kestrel", width: 536, layout: "wrap" }), 200); c.setPerf({ lighting: false });
  const patch = (id) => { const r = c.controls().find((q) => q.id === id); return [...c.canvas.getContext("2d").getImageData(r.x + c.box.x, r.y, r.w, r.h).data].join(); };
  for (const [id, v] of [["range", 1], ["throttle", 3], ["selector", 0], ["stick", 1]]) { const was = patch(id); c.setControls({ [id]: v }); steps(c, 40); assert.notEqual(patch(id), was, id); }
  const light = () => shot(c).reduce((a, v, i) => (i % 4 === 3 ? a : a + v), 0), lit = light(); // colour only: the alpha stays
  c.set({ power: false }); steps(c, 60); assert.ok(light() < lit * 0.7, "dark: " + light() / lit);
  c.setModules({ navigation: null }); assert.ok(!c.instruments().some((q) => q.module === "navigation")); steps(c, 2);
});

test("a save goes to another width, and to the other layout with the instruments' damage", async () => {
  const c = steps(await make({ width: 536, layout: "wrap" }), 2); hurt(c); c.blowout(0, { now: true }); c.hitInstrument("cpu"); steps(c, 4); const s = JSON.parse(JSON.stringify(c.save())), lv = (q) => q.instruments().map((i) => i.module + i.level).sort();
  assert.equal(s.layout, "wrap");
  const same = await make({ width: 536, layout: "wrap" }); await same.load(s); assert.deepEqual(JSON.parse(JSON.stringify(same.save())), s);
  for (const o of [{ width: 704, layout: "wrap" }, { width: 400, layout: "wrap" }, { width: 536 }, {}]) { const n = await make(o); await n.load(s); assert.deepEqual(lv(n), lv(c), JSON.stringify(o)); assert.equal(n.hull, c.hull); if (o.layout) assert.ok(n.state.blown.includes(0)); else assert.equal(n.state.marks, 0); steps(n, 3); }
  const back = await make({ width: 536, layout: "wrap" }); await back.load(hurt(await make({ width: 536 })).save()); steps(back, 3); assert.equal(back.state.marks, 0);
});

test("the end of the ship plays out, and a side of the view can be shuttered", async () => {
  for (const ship of IDS) { const c = await make({ ship, width: 536, layout: "wrap", wings: "shut" }); assert.notEqual(c.at(-40, 130), "glass"); let gone = false; c.on("gone", () => { gone = true; }); c.annihilate({ kind: "chain" }); steps(c, 480); assert.ok(gone, ship); c.reset(); steps(c, 2); }
});

test("cockpit sizes: every ship has one, the big ships a bridge, the rest by their length", () => {
  const S = Object.keys(COCKPIT_SIZES); assert.deepEqual(S, ["car", "light", "medium", "heavy", "capital"]);
  S.slice(1).forEach((k, i) => assert.equal(COCKPIT_SIZES[k].from, COCKPIT_SIZES[S[i]].to, k + " starts where the last ends"));
  const want = { car: "car", cockpit1: "light", cockpit6: "heavy", cockpit4: "capital", cockpit5: "medium", shuttle: "light", courier: "light", tug: "light", fighter: "light", cutter: "light", interceptor: "light",
    hauler: "medium", gunship: "medium", freighter: "medium", corvette: "medium", destroyer: "capital", tanker: "capital", bulker: "capital", frigate: "capital", cruiser: "capital", kestrel: "capital" };
  for (const k of [...Object.keys(SHIPS).filter((s) => !s.includes("@")), ...FLEET_IDS]) assert.equal(cockpitSize(k), want[k], k);
  assert.equal(cockpitSize("tug@police"), "light"); assert.equal(cockpitSize(20), "medium"); assert.equal(cockpitSize(19.9), "light"); assert.equal(cockpitSize(275), "capital");
  for (const bad of ["nothing", null, undefined, 0, -3, NaN, "constructor"]) assert.equal(cockpitSize(bad), null, String(bad));
  assert.ok(MODULES.length);
});

// last: her ships are on the list from here on
test("a cockpit of the host's own can bring a wrapped cabin: its windows, art and dashes in that layout, the box's as ever", async () => {
  const tug = fleet.find((p) => p.id === "tug"), cut = fleet.find((p) => p.id === "cutter"), paint = { hull: Array(7).fill("#445566"), frame: Array(7).fill("#667788"), steel: Array(7).fill("#8899aa"), accent: Array(3).fill("#ffaa20") };
  const D = DASH, dash = (x) => [{ ...D.console(238, 228, 62), x: 86 }, { ...D.throttle(228, 22, 70), x }, { ...D.radar(218, 64), x: 160 }];
  const pack = { id: "rig2", data: tug.data, art: tug.art, ship: { name: "Rig Two", ink: "#40e0a0" }, paint, kit: dash(240) };
  assert.throws(() => addShip({ ...pack, id: "rig3", wrapped: { data: cut.data } }), /wrapped cabin needs/);
  assert.equal(addShip({ ...pack, id: "rig3" }), "rig3"); const plain = await make({ ship: "rig3", layout: "wrap", width: 536 }); assert.equal(plain.layout, "box", "without one she stays in the box");
  assert.equal(addShip({ ...pack, wrapped: { data: cut.data, art: cut.art, kit: [{ from: 400, kit: dash(-40) }, { from: 620, kit: dash(-120) }] } }), "rig2");
  const at = (c) => c.controls().find((s) => s.id === "throttle").x, box = await make({ ship: "rig2" }), wide = await make({ ship: "rig2", layout: "wrap", width: 536 }), ultra = await make({ ship: "rig2", layout: "wrap", width: 720 });
  assert.deepEqual([box.layout, wide.layout, ultra.layout], ["box", "wrap", "wrap"]); assert.deepEqual([at(box), at(wide), at(ultra)], [242, -38, -118]);
  const like = await make({ ship: "rig3" }); assert.deepEqual(shot(steps(box, 30)), shot(steps(like, 30)), "the box is the cabin she has without it");
  const glass = (c) => { let n = 0; for (let x = c.box ? -c.box.x : 0; x < 400; x += 4) for (let y = 0; y < 200; y += 4) n += c.at(x, y) === "glass" ? 1 : 0; return n; }; assert.notEqual(glass(wide), glass(await make({ ship: "rig3", width: 536 })), "other windows");
  wide.hit(150, 100, 1); const s = wide.save(); assert.equal(s.layout, "wrap"); assert.equal(s.ship, "rig2"); await ultra.load(s); assert.equal(ultra.ship, "rig2"); await box.load(s); assert.equal(box.layout, "box"); assert.equal(at(box), 242);
});
