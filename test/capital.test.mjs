// The capital ships' bridges: HSC-07's is a cockpit like any other, from a pack that says what she is. Her own windows,
// paint and dash; her deck seen through her glass; and no ship of the list is moved by her.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS, KIT, FLEET, FLEET_IDS, COCKPITS, SHIP_TYPES, DASH } from "../src/index.js";
import { KIT_STYLE, PHOS } from "../src/data.js";
import { CAPITALS, CAPITAL_IDS } from "../src/capital.js";
import BRIDGES from "../src/capitals/all.js";
import PACKS from "../src/fleet/all.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const kestrel = BRIDGES.find((p) => p.id === "kestrel");
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const CONTROL_IDS = ["master", "masterGuard", "arm", "armGuard", "selector", "range", "throttle", "stick", "pause", "refit", "repair", ...[0, 1, 2, 3, 4].map((k) => "targetBtn" + k), ...[0, 1, 2, 3, 4].map((k) => "ownBtn" + k)];
const hash = (c, r) => { const d = c.canvas.getContext("2d").getImageData(r.x, r.y, r.w, r.h).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const px = (c, x, y) => Array.from(c.canvas.getContext("2d").getImageData(x, y, 1, 1).data);
const pixels = async (f) => { const im = await loadImage(f), c = createCanvas(im.width, im.height), x = c.getContext("2d"); x.drawImage(im, 0, 0); return Buffer.from(x.getImageData(0, 0, im.width, im.height).data.buffer); };

test("every capital ship has her pack, made from what src/capital.js says she is", () => {
  assert.deepEqual(BRIDGES.map((p) => p.id), CAPITAL_IDS); assert.ok(CAPITAL_IDS.includes("kestrel"));
  for (const p of BRIDGES) { const c = CAPITALS[p.id];
    assert.deepEqual(p.ship, c.ship, p.id); assert.deepEqual(p.paint, c.paint, p.id); assert.deepEqual(p.look, c.look, p.id); assert.deepEqual(p.kit, JSON.parse(JSON.stringify(c.kit)), p.id + ": run npm run embed");
    assert.match(p.art.wide.on, /^data:image\/png;base64,/); assert.match(p.art.wide.off, /^data:image\/png;base64,/);
    assert.ok(fs.existsSync(path.join(ROOT, "masks", p.id + "_wide.png")), p.id + " has her window mask");
    assert.ok(!(p.id in SHIP_TYPES) && !(p.id in COCKPITS) && !FLEET_IDS.includes(p.id), p.id + " is not a ship type, nor one of the list's cockpits");
    assert.ok(!PACKS.some((q) => q.id === p.id), "the fleet's packs are the ship types alone"); }
});

test("every capital ship is the list's: her name, type, length and hull are what the universe list says", async () => {
  const LIST = (await import("../src/universe.mjs")).CAPITALS;
  for (const p of BRIDGES) { const l = LIST[p.id]; assert.ok(l, p.id + " is in the list's CAPITALS");
    assert.equal(p.ship.name, l.name, p.id); assert.equal(p.ship.type, l.type.toUpperCase(), p.id); assert.equal(p.ship.len, l.len, p.id); assert.equal(p.ship.hull, l.hull, p.id); }
});

test("HSC-07: addShip makes her a ship of the kit, with the one paint; the list's ships are as they were", () => {
  const before = Object.keys(SHIPS).filter((k) => k !== "kestrel"), kits = Object.keys(KIT).filter((k) => k !== "kestrel").length;
  assert.equal(addShip(kestrel), "kestrel"); assert.equal(addShip(kestrel), "kestrel", "adding her again is harmless");
  const s = SHIPS.kestrel; assert.deepEqual([s.name, s.type, s.len, s.trim, s.craft, s.ink, s.hull, s.maker], ["HSC-07", "DROP CARRIER", 275, "military", "ship", "#ffb840", "kestrel", null]);
  assert.ok(!FLEET.kestrel); assert.throws(() => addShip(kestrel, { side: "corp" }), /one paint/);
  assert.deepEqual(Object.keys(SHIPS).filter((k) => k !== "kestrel"), before); assert.equal(Object.keys(KIT).filter((k) => k !== "kestrel").length, kits);
  assert.deepEqual(KIT_STYLE.kestrel.H, CAPITALS.kestrel.paint.hull); assert.equal(PHOS.kestrel[3], "#ffb840");
});

test("her bridge builds: her modules, every control and the four screens, inside the box, apart, on no glass; what is overhead is on her frame", async () => {
  addShip(kestrel); const c = await make({ ship: "kestrel", background: "space" }); for (let k = 0; k < 10; k++) c.step();
  const mods = new Set(c.instruments().map((i) => i.module));
  for (const m of ["power_core", "navigation", "scanner", "engine", "cooling", "mining_laser", "cpu", "ownship", "weapon"]) assert.ok(mods.has(m), m);
  const list = c.controls(); assert.deepEqual(list.map((r) => r.id).sort(), CONTROL_IDS.slice().sort());
  for (const r of list) { assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300 && r.w > 0 && r.h > 0, r.id + " inside");
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) assert.notEqual(c.at(x, y), "glass", `${r.id} on glass at ${x},${y}`); }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!overlap(list[i], list[j]), `${list[i].id} overlaps ${list[j].id}`);
  const th = list.find((r) => r.id === "throttle"); assert.equal(th.kind, "lever"); assert.equal(th.notchY.length, 4);
  const scr = c.screenRects(); assert.deepEqual(scr.map((r) => r.id).sort(), ["ownship", "radar", "target", "weapons"]);
  for (const r of scr) { assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300, r.id + " inside"); if (r.id !== "radar" && r.id !== "weapons") assert.deepEqual([r.w, r.h], [68, 46]); }
  for (let i = 0; i < scr.length; i++) for (let j = i + 1; j < scr.length; j++) assert.ok(!overlap(scr[i], scr[j]), `${scr[i].id} on ${scr[j].id}`);
  const pane = c._internals.pane, L = KIT.kestrel;
  for (const s of L) { assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= 400 && s.y + s.h <= 300, s.id + " in the box");
    if (s.mount === "overhead") { let g = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (pane[y * 400 + x] >= 0) g++; assert.ok(g <= s.w * s.h * 0.15, `kestrel ${s.id}: ${g} pixels of it over glass`); } }
  const solid = L.filter((s) => !["console", "plot"].includes(s.kind)); // the console and the plot table are what the rest stand on and in
  for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) assert.ok(!overlap(solid[i], solid[j]), `${solid[i].id} stands on ${solid[j].id}`);
  let glass = 0; for (let i = 0; i < pane.length; i++) if (pane[i] >= 0) glass++;
  assert.ok(glass / pane.length > 0.3, "a third of her box is glass");
  assert.equal(new Set(pane).size - 1, 6, "six lights in her box");
});

test("a dash of her own: the helm, the drive board, the damage control board, the plot table and the comms set; no ship type's is hers", () => {
  addShip(kestrel); const L = KIT.kestrel, st = KIT_STYLE.kestrel, has = (id) => L.filter((s) => s.id === id);
  for (const part of ["console", "target", "ownship", "radar", "range", "stick", "switches", "throttle", "cooling", "mining", "weapons", "caution", "power", "nav", "comms", "plot"]) assert.equal(has(part).length, 1, "one " + part);
  assert.equal(st.steer, "helm"); assert.equal(st.throttle, "drives"); assert.equal(has("caution")[0].look, "decks"); assert.equal(has("radar")[0].look, "port");
  const plot = has("plot")[0], radar = has("radar")[0]; assert.ok(radar.x > plot.x && radar.x + radar.w < plot.x + plot.w && radar.y > plot.y, "the scope stands in the plot table");
  const places = (id) => JSON.stringify(KIT[id].map((s) => [s.id, s.x, s.y, s.w, s.h]));
  for (const id of [...FLEET_IDS, "cockpit1", "cockpit4", "cockpit5", "cockpit6"]) { assert.notEqual(places(id), places("kestrel"), id); assert.notDeepEqual(KIT_STYLE[id].H, st.H, id + " her paint"); assert.notEqual(KIT_STYLE[id].throttle, "drives"); assert.ok(!KIT[id].some((s) => s.look === "decks" || s.kind === "comms" || s.kind === "plot"), id); }
  assert.deepEqual([DASH.decks(2).w, DASH.decks(2).h, DASH.decks(2).mount], [103, 45, "overhead"]); assert.equal(DASH.comms(205).kind, "comms"); assert.equal(DASH.plot(204, 100, 40).kind, "plot");
});

test("her controls and her readings move what is drawn: the helm, the telegraph and the drive board, a switch, the deck lamps, the comms lamp", async () => {
  addShip(kestrel); const c = await make({ ship: "kestrel" }), slot = (id) => KIT.kestrel.find((s) => s.id === id), run = (n = 40) => { for (let k = 0; k < n; k++) c.step(); };
  for (const [key, a, b] of [["stick", -1, 1], ["throttle", 0, 3], ["refit", 0, 1]]) { const r = c.controls().find((q) => q.id === key);
    c.setControls({ [key]: a }); run(); const h0 = hash(c, r); c.setControls({ [key]: b }); run(); assert.notEqual(hash(c, r), h0, key + " moved"); }
  const board = slot("throttle"), bars = { x: board.x + 45, y: board.y + 5, w: 13, h: board.h - 20 };
  c.setControls({ throttle: 0 }); run(80); const idle = hash(c, bars); c.setControls({ throttle: 3 }); run(80); const full = hash(c, bars); assert.notEqual(full, idle, "her drives rise with the telegraph");
  c.setReadings({ drives: [1, 0, 0.5, 0.2] }); run(4); const own = hash(c, bars); assert.notEqual(own, full, "each drive can be given its own"); c.setReadings({ drives: null }); run(4); assert.equal(hash(c, bars), full);
  const dc = slot("caution"), decks = { x: dc.x + 3, y: dc.y + 3, w: 38, h: 40 }, lit = hash(c, decks);
  c.setReadings({ lamps: { deck2: 2 } }); run(4); const amber = hash(c, decks); assert.notEqual(amber, lit, "a deck's lamp goes amber"); c.setReadings({ lamps: { deck2: 0 } }); run(4); assert.notEqual(hash(c, decks), amber); assert.notEqual(hash(c, decks), lit);
  const cm = slot("comms"), h1 = hash(c, cm); c.setReadings({ lamps: { comms: 0 } }); run(4); assert.notEqual(hash(c, cm), h1, "the comms lamp");
  c.setReadings({ caution: { FIRE: 1, HULL: 1 } }); run(4); const tiles = { x: dc.x + 42, y: dc.y + 2, w: 60, h: 42 }, t0 = hash(c, tiles); c.setReadings({ caution: { FIRE: 0, HULL: 0 } }); run(4); assert.notEqual(hash(c, tiles), t0, "the board's tiles are the caution panel");
});

test("her glass is clear: nothing of the ship herself is painted outside it, and the box is the middle of the wide picture", async () => {
  addShip(kestrel); assert.ok(!kestrel.art.wide.out);
  const box = await make({ ship: "kestrel", grade: "laminated" }), wide = await make({ ship: "kestrel", width: 720, grade: "laminated" }); /* thick glass has an edge of its own */ for (let k = 0; k < 5; k++) { box.step(); wide.step(); }
  assert.equal(box.canvas.width, 400); assert.equal(wide.width, 720);
  let glass = 0; for (let y = 60; y < 196; y += 2) for (let x = 14; x < 390; x += 2) { const a = px(box, x, y); if (box.at(x, y) === "glass") { glass++; assert.ok(a[3] < 64, x + "," + y); } assert.equal(a.join(), px(wide, x + 160, y).join(), x + "," + y); }
  assert.ok(glass > 5000);
});

test("a pack of a host's own may still paint something outside its glass (art.wide.out), under the marks, box and wide", async () => {
  const c = createCanvas(720, 300), g = c.getContext("2d"); g.fillStyle = "#123456"; g.fillRect(0, 0, 720, 300);
  const id = addShip({ ...kestrel, id: "own-outside", art: { wide: { ...kestrel.art.wide, out: c.toDataURL() } } });
  for (const width of [400, 720]) { const q = await make({ ship: id, width }); q.step(); let n = 0; for (let y = 70; y < 190; y += 6) for (let x = 20; x < 380; x += 6) if (q.at(x, y) === "glass" && px(q, x + q.box.x, y)[3] === 255) n++; assert.ok(n > 300, width + ": " + n);
    await q.setShip("kestrel"); q.step(); assert.ok(px(q, 300 + q.box.x, 120)[3] < 64, "and takes it with her"); }
});

test("she is damaged, saved, mended and ended like any other ship", async () => {
  addShip(kestrel); const c = await make({ ship: "kestrel", background: "space", ownHull: true });
  for (let k = 0; k < 6; k++) c.hit("missile", 200, 120); c.hit("bullet", 40, 150); c.moduleHit("engine"); c.fire(); for (let i = 0; i < 30; i++) c.step();
  assert.ok(c.state.marks > 0 || c.state.blown.length || c.state.cracking.length, "a hit lands on her");
  const saved = c.save(), again = await make({ ship: "kestrel", background: "space", ownHull: true }); again.load(saved); await again.ready; assert.equal(again.ship, "kestrel"); assert.equal(again.state.marks, c.state.marks);
  c.setModules({ engine: "destroyed", scanner: "malfunctioning" }); for (let i = 0; i < 20; i++) c.step(); c.repairAll(); for (let i = 0; i < 20; i++) c.step();
  c.set({ power: false }); for (let i = 0; i < 30; i++) c.step(); c.set({ power: true }); for (let i = 0; i < 30; i++) c.step();
  c.annihilate("core"); for (let i = 0; i < 420; i++) c.step(); assert.ok(c.annihilation, "her end plays");
});

test("a fresh build reproduces her committed art and glass maps", async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "cockpit-gen-capital-"));
  for (const id of CAPITAL_IDS) { const field = path.join(out, id + ".json");
    execFileSync("python", [path.join(ROOT, "prep.py"), "--mask", path.join(ROOT, "masks", id + "_wide.png"), field], { stdio: "pipe" });
    execFileSync("node", [path.join(ROOT, "capital.cjs"), out, id, field], { stdio: "pipe" });
    for (const s of ["on", "off"]) { const f = id + "_wide_" + s + ".png"; if (!fs.existsSync(path.join(ROOT, "art", "capital", f))) continue;
      assert.ok(Buffer.compare(await pixels(path.join(out, "capital", f)), await pixels(path.join(ROOT, "art", "capital", f))) === 0, f + " differs"); }
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out, "capital-data.json"), "utf8"))[id], JSON.parse(fs.readFileSync(path.join(ROOT, "capital-data.json"), "utf8"))[id], id + " glass map");
    assert.deepEqual(BRIDGES.find((p) => p.id === id).data, { ...JSON.parse(fs.readFileSync(path.join(ROOT, "wrap-data.json"), "utf8"))[id], cabin: 2 }, id + ": run npm run embed"); }
});

// Her picture is held as the ships' are (test/picture.test.mjs): GOLDEN=write node --test test/capital.test.mjs prints it.
const GOLDEN = { clean: "877ca1f85c6d1bf7", hurt: "deb46692560b7c2d" };
test("her picture is the one on record, clean and hurt", async () => {
  addShip(kestrel);
  const play = async (setup) => { const c = await make({ ship: "kestrel", background: "space", seed: 9 }); if (setup) setup(c); const h = createHash("sha256");
    for (let n = 0; n < 160; n++) { c.step(); if (n % 10 === 9) h.update(c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data); } return h.digest("hex").slice(0, 16); };
  const got = { clean: await play(), hurt: await play((c) => { for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["collision", 90, 180]]) c.hit(t, x, y); c.moduleHit("engine"); c.fire(); c.set({ hull: 0.4 }); c.setModules({ scanner: "malfunctioning", engine: "destroyed" }); }) };
  if (process.env.GOLDEN === "write") { console.log("GOLDEN", JSON.stringify(got)); return; }
  assert.deepEqual(got, GOLDEN);
});
