// The kit: slots on the frame, controls and screens the host can find and move, damage, boot, save and load.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS, KIT, MODULES } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };
const pixels = (c) => c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data;
const hashRect = (c, r) => { const d = c.canvas.getContext("2d").getImageData(r.x, r.y, r.w, r.h).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const SHIP_KEYS = Object.keys(SHIPS);
const CONTROL_IDS = ["master", "masterGuard", "arm", "armGuard", "selector", "range", "throttle", "stick", "pause", "refit", "repair", ...[0, 1, 2, 3, 4].map((k) => "targetBtn" + k), ...[0, 1, 2, 3, 4].map((k) => "ownBtn" + k)];

test("the kit builds and renders for every ship", async () => {
  for (const ship of SHIP_KEYS) {
    const c = await make({ ship, background: "space" }); steps(c, 10);
    const mods = new Set(c.instruments().map((i) => i.module));
    for (const m of ["power_core", "navigation", "scanner", "engine", "cooling", "mining_laser", "cpu", "ownship", "weapon"]) assert.ok(mods.has(m), `${ship} has ${m}`);
    assert.ok(!mods.has("cargo") && !mods.has("beam_weapon"), "no old pods in kit");
  }
  assert.ok(MODULES.includes("ownship"));
});

test("overhead modules hang on the frame, a corner over the glass at most; a strut's stand on it", async () => {
  for (const ship of SHIP_KEYS) {
    const c = await make({ ship }), pane = c._internals.pane;
    for (const s of KIT[ship]) if (/overhead|strut/.test(s.mount) && ship !== "car") { let g = 0, hid = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (pane[y * 400 + x] >= 0) { g++; if (c.at(x, y) === "console") hid++; }
      assert.ok(hid >= g * 0.9, `${ship} ${s.id}: what it covers is not glass to a hit (its cut corners aside): ${hid} of ${g}`);
      assert.ok(g <= s.w * s.h * (s.mount === "overhead" ? 0.15 : 0.7), `${ship} ${s.id}: ${g} pixels of it over glass`);
      if (s.mount !== "overhead") for (let y = s.y; y < s.y + s.h; y++) assert.ok(pane[y * 400 + s.x + (s.w >> 1)] < 0, `${ship} ${s.id} stands on her strut at ${y}`); }
  }
});

test("controls(): every id, inside the cockpit, not overlapping, on no glass", async () => {
  for (const ship of SHIP_KEYS.filter((k) => k !== "car")) { // the car's own: test/car-cockpit.test.mjs
    const c = await make({ ship }), list = c.controls();
    assert.deepEqual(list.map((r) => r.id).sort(), CONTROL_IDS.slice().sort(), ship);
    for (const r of list) {
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300 && r.w > 0 && r.h > 0, `${ship} ${r.id} inside`);
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) assert.notEqual(c.at(x, y), "glass", `${ship} ${r.id} on glass at ${x},${y}`);
    }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!overlap(list[i], list[j]), `${ship} ${list[i].id} overlaps ${list[j].id}`);
    const th = list.find((r) => r.id === "throttle"), sel = list.find((r) => r.id === "selector"), st = list.find((r) => r.id === "stick");
    assert.equal(th.kind, "lever"); assert.equal(th.n, 4); assert.equal(th.notchY.length, 4); assert.ok(th.notchY[0] > th.notchY[3], "STOP at the bottom");
    assert.equal(sel.kind, "knob"); assert.equal(sel.n, 4); assert.equal(list.find((r) => r.id === "range").n, 2);
    assert.equal(st.kind, "stick"); assert.ok(st.cx > st.x && st.cx < st.x + st.w);
  }
});

test("screenRects(): four screens inside the cockpit, apart, on no glass", async () => {
  for (const ship of SHIP_KEYS.filter((k) => k !== "car")) { // the car's own: test/car-cockpit.test.mjs
    const c = await make({ ship }), list = c.screenRects();
    assert.deepEqual(list.map((r) => r.id).sort(), ["ownship", "radar", "target", "weapons"]);
    assert.equal(list.find((r) => r.id === "radar").round, true);
    for (const r of list) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) assert.notEqual(c.at(x, y), "glass", `${ship} ${r.id} at ${x},${y}`);
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!overlap(list[i], list[j]));
  }
});

test("setControls moves what is drawn in each control's rect, with or without power", async () => {
  for (const power of [true, false]) {
    const c = await make({ ship: "cockpit6" }); c.set({ power }); c.setControls({ masterGuard: 1, armGuard: 1 }); steps(c, 30);
    const rects = Object.fromEntries(c.controls().map((r) => [r.id, r]));
    const big = (r) => ({ x: Math.max(0, r.x - 3), y: Math.max(0, r.y - 10), w: r.w + 6, h: r.h + 14 }); // guards and levers move round their hit area
    for (const [id, v] of [["master", 0], ["masterGuard", 0], ["arm", 1], ["armGuard", 0], ["selector", 1], ["range", 1], ["throttle", 3], ["stick", -1], ["pause", 1], ["refit", 1], ["repair", 1]]) {
      const r = id === "stick" || id === "throttle" ? rects[id] : big(rects[id]), before = hashRect(c, r);
      c.setControls({ [id]: v }); steps(c, 14);
      assert.notEqual(hashRect(c, r), before, `${id} drawn (power ${power})`);
    }
  }
});

test("the caution lamps follow setReadings; red blinks", async () => {
  const c = await make({ ship: "cockpit1" }); steps(c, 5);
  const s = c._internals.KB, cau = c._internals.INST.find((i) => i.t === "caution"), r = { x: cau.cx - 58, y: cau.cy - 10, w: 116, h: 20 };
  const off = hashRect(c, r);
  c.setReadings({ caution: { POLICE: 1 } }); steps(c, 2); const amber = hashRect(c, r); assert.notEqual(amber, off);
  c.setReadings({ caution: { LOCK: 2 } }); const seen = new Set(); for (let k = 0; k < 40; k++) { c.step(); seen.add(hashRect(c, r)); }
  assert.ok(seen.size >= 2, "the red lamp blinks"); assert.ok(s);
  c.setReadings({ caution: { POLICE: 0, LOCK: 0 } }); steps(c, 2); assert.equal(hashRect(c, r), off, "and goes out");
});

test("a hit on a kit instrument breaks it and its cracks stay in its own glass", async () => {
  for (const ship of SHIP_KEYS) {
    const c = await make({ ship }), heard = []; c.on("instrument", (e) => heard.push(e));
    for (const i of c._internals.INST) {
      c.hit("missile", i.cx | 0, i.cy | 0);
      assert.ok(i.dmg >= 1, `${ship} ${i.slot} damaged`);
      const inside = c._internals.glassOf(i);
      for (const [x, y, col] of i.fx || []) { if (col === "#e8f0fa") assert.ok(inside(x, y), `${ship} ${i.slot} crack at ${x},${y}`); assert.ok(!/rgba/.test(col), "opaque pixels only"); }
    }
    assert.ok(heard.length > 0);
    steps(c, 20);
    assert.equal(c.hitInstrument("ownship"), true);
  }
});

test("conditions drive kit instruments; a destroyed one is dead; repairs mend them", async () => {
  const c = await make({ ship: "cockpit5" }), lv = (m) => c.instruments().find((i) => i.module === m).level; let calls = 0;
  c.setScreens({ ownship: () => calls++ }); steps(c, 4); assert.ok(calls > 0);
  c.setModules({ scanner: "malfunctioning", ownship: "destroyed" });
  assert.equal(lv("scanner"), 1); assert.equal(lv("ownship"), 2);
  const n = calls; steps(c, 10); assert.equal(calls, n, "a destroyed screen is dead");
  c.setModules({ ownship: null }); assert.equal(c.instruments().some((i) => i.module === "ownship"), false, "unfitted: a blank plate");
  c.setModules({ ownship: "destroyed" }); const fx = JSON.stringify(c._internals.INST.find((i) => i.slot === "ownship").fx);
  c.setModules({ mining_laser: null }); c.setModules({ mining_laser: "new" });
  assert.equal(JSON.stringify(c._internals.INST.find((i) => i.slot === "ownship").fx), fx, "damage kept through a refit");
  c.repairAll(); assert.equal(lv("ownship"), 0); assert.equal(c.state.damaged, false);
});

test("a broken instrument keeps the cracks it took before: destroying it draws over them, a save keeps both", async () => {
  const c = await make({ ship: "cockpit6" }), t = () => c._internals.INST.find((i) => i.slot === "target"), mod = t().mod;
  c.hitInstrument(mod, t().t); assert.equal(t().dmg, 1);
  const cracked = t().fx.slice(); assert.ok(cracked.length > 0, "malfunctioning shows cracks");
  c.hitInstrument(mod, t().t); assert.equal(t().dmg, 2);
  assert.ok(t().fx.length > cracked.length, "destroyed adds its own damage");
  assert.deepEqual(t().fx.slice(0, cracked.length), cracked, "the earlier cracks are still there, under the new damage");
  const saved = JSON.parse(JSON.stringify(c.save())), b = createCockpit({ env, seed: 1 }); await b.ready; await b.load(saved);
  assert.deepEqual(b._internals.INST.find((i) => i.slot === "target").fx, t().fx, "both steps come back from the save");
  c.setModules({ [mod]: "malfunctioning" }); assert.deepEqual(t().fx, cracked, "mended to malfunctioning: back to the first cracks");
  c.repairAll(); assert.equal(t().hist, null);
});

test("power on runs the boot sequence; quick is shorter; power off goes dark", async () => {
  const c = await make({ ship: "cockpit4" }); steps(c, 5);
  assert.equal(c.booting, false);
  c.set({ power: false }); steps(c, 40); assert.equal(c.online, false);
  const radar = c.screenRects().find((r) => r.id === "radar"), darkRadar = hashRect(c, radar);
  c.set({ power: true }); c.step(); assert.equal(c.booting, true);
  steps(c, 100); assert.equal(c.booting, true); assert.notEqual(hashRect(c, radar), darkRadar, "the radar rolled in");
  steps(c, 90); assert.equal(c.booting, false);
  c.set({ power: false }); steps(c, 10); c.set({ power: true, quick: true }); c.step(); assert.equal(c.booting, true);
  steps(c, 62); assert.equal(c.booting, false);
});

test("the game's own screen painters draw 1:1 at the screen's size", async () => {
  const c = await make({ ship: "cockpit1" }), seen = {};
  const paint = (col) => (ctx, w, h, info) => { seen[info.id] = [w, h]; ctx.fillStyle = col; ctx.fillRect(0, 0, w, h); };
  c.setScreens({ radar: paint("#ff00ff"), target: paint("#00ffff"), ownship: paint("#ffff00"), weapons: paint("#ff8800") }); steps(c, 3);
  const d = pixels(c);
  for (const r of c.screenRects()) {
    assert.deepEqual(seen[r.id], [r.w, r.h]);
    const o = ((r.y + (r.h >> 1)) * 400 + r.x + (r.w >> 1)) * 4; assert.ok(d[o] + d[o + 1] + d[o + 2] > 300, r.id + " painted");
  }
  const rr = c.screenRects().find((r) => r.id === "radar"), o = (rr.y * 400 + rr.x) * 4; assert.ok(!(d[o] > 200 && d[o + 2] > 200 && d[o + 1] < 50), "the radar's corners are masked off");
});

test("save and load: damage by slot", async () => {
  const a = await make({ ship: "cockpit6", ownHull: true });
  const t = a._internals.INST.find((i) => i.slot === "target"); a.hit("missile", t.cx | 0, t.cy | 0); a.hit("missile", t.cx | 0, t.cy | 0); a.hit("bullet", (t.cx | 0) - 10, t.cy | 0);
  a.hitInstrument("weapon"); a.hit("missile", 200, 120); steps(a, 30);
  const saved = JSON.parse(JSON.stringify(a.save()));
  assert.ok(Object.keys(saved.inst).every((k) => k.startsWith("kit:")), Object.keys(saved.inst).join());
  const b = createCockpit({ env, seed: 1 }); await b.ready; await b.load(saved);
  for (const i of a._internals.INST) { const j = b._internals.INST.find((q) => q.slot === i.slot); assert.equal(j.dmg, i.dmg, i.slot); assert.deepEqual(j.fx, i.fx, i.slot); }
});

test("labels rename the printed keys and change nothing else", async () => {
  const a = await make(), b = await make({ labels: { refit: "DOCK", mine: "SCOOP" } }); steps(a, 2); steps(b, 2);
  const r = a.controls().find((q) => q.id === "refit"); assert.deepEqual(b.controls().find((q) => q.id === "refit"), r);
  assert.notEqual(hashRect(a, r), hashRect(b, r), "the REFIT key reads DOCK");
  const p = a.controls().find((q) => q.id === "pause"); assert.equal(hashRect(a, p), hashRect(b, p), "the PAUSE key is untouched");
});
