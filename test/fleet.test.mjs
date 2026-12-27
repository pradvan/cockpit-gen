// The ship types' cockpits: a pack each, added with addShip(); each her own dash; another side's repaint of the same cockpit.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS, KIT, FLEET, FLEET_IDS, CUTS, SHIP_TYPES, TYPE_COCKPITS, cabinPaint, DASH } from "../src/index.js";
import { KIT_STYLE, FLEET_LOOK } from "../src/data.js";
import PACKS from "../src/fleet/all.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const pack = (id) => PACKS.find((p) => p.id === id);
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const CONTROL_IDS = ["master", "masterGuard", "arm", "armGuard", "selector", "range", "throttle", "stick", "pause", "refit", "repair", ...[0, 1, 2, 3, 4].map((k) => "targetBtn" + k), ...[0, 1, 2, 3, 4].map((k) => "ownBtn" + k)];
const shot = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data;

test("every ship type has a pack, and the kit knows her as the list does", () => {
  assert.deepEqual(PACKS.map((p) => p.id), Object.keys(SHIP_TYPES)); assert.deepEqual(FLEET_IDS, Object.keys(SHIP_TYPES)); assert.deepEqual(Object.keys(FLEET), Object.keys(SHIP_TYPES));
  for (const [id, f] of Object.entries(FLEET)) { const t = SHIP_TYPES[id], c = TYPE_COCKPITS[id];
    assert.deepEqual([f.craft, f.name, f.len, f.maker, f.trim, f.ink, f.after, f.hull], ["ship", t.name, t.len, t.maker, c.trim, c.ink, c.after, id], id);
    assert.ok(fs.existsSync(new URL(`../masks/${id}_wide.png`, import.meta.url)), id + " has her window mask"); }
});

test("addShip: her id, harmless twice, and she is a ship of the kit from then on; what is not a pack is refused", () => {
  for (const p of PACKS) { assert.equal(addShip(p), p.id); assert.equal(addShip(p), p.id); assert.equal(SHIPS[p.id].after, FLEET[p.id].after); }
  assert.throws(() => addShip({ id: "tug" }), /not a ship pack/); assert.throws(() => addShip(null), /not a ship pack/); assert.throws(() => addShip({ id: "cockpit1", data: {}, art: {} }), /not a ship pack/);
  assert.throws(() => addShip(pack("tug"), { side: "nobody" }), /unknown side/);
  assert.throws(() => createCockpit({ env, ship: "tug@cult" }), /unknown ship/, "a repaint is a ship only once it is added");
});

test("every type's cockpit builds: her modules, every control and the four screens, inside the box, apart, on no glass", async () => {
  for (const id of FLEET_IDS) { addShip(pack(id));
    const c = await make({ ship: id, background: "space" }); for (let k = 0; k < 10; k++) c.step();
    const mods = new Set(c.instruments().map((i) => i.module));
    for (const m of ["power_core", "navigation", "scanner", "engine", "cooling", "mining_laser", "cpu", "ownship", "weapon"]) assert.ok(mods.has(m), `${id} has ${m}`);
    const list = c.controls(); assert.deepEqual(list.map((r) => r.id).sort(), CONTROL_IDS.slice().sort(), id);
    for (const r of list) { assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300 && r.w > 0 && r.h > 0, `${id} ${r.id} inside`);
      for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) assert.notEqual(c.at(x, y), "glass", `${id} ${r.id} on glass at ${x},${y}`); }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) assert.ok(!overlap(list[i], list[j]), `${id} ${list[i].id} overlaps ${list[j].id}`);
    const th = list.find((r) => r.id === "throttle"), st = list.find((r) => r.id === "stick");
    assert.equal(th.kind, "lever"); assert.equal(th.notchY.length, 4); for (let k = 1; k < 4; k++) assert.ok(th.notchY[k] < th.notchY[k - 1], id + " the throttle rises from STOP");
    assert.equal(st.kind, "stick"); assert.ok(st.cx > st.x && st.cx < st.x + st.w, id);
    const scr = c.screenRects(); assert.deepEqual(scr.map((r) => r.id).sort(), ["ownship", "radar", "target", "weapons"], id); assert.equal(scr.find((r) => r.id === "radar").round, true);
    for (const r of scr) { assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= 400 && r.y + r.h <= 300, `${id} ${r.id} inside`); if (r.id !== "radar" && r.id !== "weapons") assert.deepEqual([r.w, r.h], [68, 46], id + " a monitor is the size the games draw for"); }
    for (let i = 0; i < scr.length; i++) for (let j = i + 1; j < scr.length; j++) assert.ok(!overlap(scr[i], scr[j]), `${id} ${scr[i].id} on ${scr[j].id}`);
    const pane = c._internals.pane;
    for (const s of KIT[id]) if (s.mount === "overhead") { let g = 0; for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (pane[y * 400 + x] >= 0) g++; assert.ok(g <= s.w * s.h * 0.15, `${id} ${s.id}: ${g} pixels of it over glass`); }
  }
});

test("her controls move what is drawn: the stick, the throttle and a switch, on every type", async () => {
  const hash = (c, r) => { const d = c.canvas.getContext("2d").getImageData(r.x, r.y, r.w, r.h).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
  for (const id of FLEET_IDS) { addShip(pack(id)); const c = await make({ ship: id });
    for (const [key, a, b] of [["stick", -1, 1], ["throttle", 0, 3], ["refit", 0, 1]]) { const r = c.controls().find((q) => q.id === key);
      c.setControls({ [key]: a }); for (let k = 0; k < 40; k++) c.step(); const h0 = hash(c, r);
      c.setControls({ [key]: b }); for (let k = 0; k < 40; k++) c.step(); assert.notEqual(hash(c, r), h0, `${id}: ${key} moved`); } }
});

test("no two types share a dash: where things stand and what they are fitted with", () => {
  const places = new Set(FLEET_IDS.map((id) => JSON.stringify(KIT[id].map((s) => [s.id, s.x, s.y, s.w, s.h])))); assert.equal(places.size, FLEET_IDS.length);
  const looks = new Set(FLEET_IDS.map((id) => { const s = KIT_STYLE[id]; return [s.steer || "stick", s.throttle || "slot", s.toggle || "bat", s.body, s.name, KIT[id].find((q) => q.id === "target").look || "keys", KIT[id].find((q) => q.id === "radar").look || "", KIT[id].some((q) => q.mount === "overhead")].join(); }));
  assert.equal(looks.size, FLEET_IDS.length, "each her own fittings");
  for (const id of FLEET_IDS) { assert.ok(FLEET_LOOK[id], id); for (const part of ["console", "target", "ownship", "radar", "range", "stick", "switches", "throttle", "cooling", "mining", "weapons", "caution", "power", "nav"]) assert.equal(KIT[id].filter((s) => s.id === part).length, 1, `${id} has one ${part}`); }
});

test("the box is the middle of her wide art, and the wide cockpit shows her wings", async () => {
  addShip(pack("freighter")); const box = await make({ ship: "freighter" }), wide = await make({ ship: "freighter", width: 720 });
  assert.equal(wide.width, 720); for (let k = 0; k < 5; k++) { box.step(); wide.step(); } const a = shot(box), b = shot(wide); let same = 0, n = 0;
  for (let y = 0; y < 200; y += 3) for (let x = 0; x < 400; x += 3) { n++; const i = (y * 400 + x) * 4, j = (y * 720 + 160 + x) * 4; if (a[i] === b[j] && a[i + 1] === b[j + 1] && a[i + 2] === b[j + 2]) same++; }
  assert.ok(same / n > 0.97, "the box inside the wide view: " + (same / n).toFixed(3));
  assert.equal(wide.at(8, 150) !== null, true); assert.equal(box.canvas.width, 400);
});

test("another side flies the same cockpit in its own paint: the same glass and dash, other colours", async () => {
  const key = addShip(pack("tug"), { side: "nomads" }); assert.equal(key, "tug@nomads"); assert.equal(addShip(pack("tug"), { side: "nomads" }), key); assert.equal(addShip(pack("tug"), { side: "pirates" }), "tug");
  assert.equal(SHIPS[key].paint, "nomads"); assert.equal(SHIPS.tug.paint, "pirates"); assert.equal(KIT[key], KIT.tug);
  assert.deepEqual(KIT_STYLE[key].FR, cabinPaint("tug", "nomads").frame); assert.notDeepEqual(KIT_STYLE[key].FR, KIT_STYLE.tug.FR);
  assert.equal(addShip(pack("cutter")), "cutter"); assert.equal(SHIPS.cutter.paint, "police"); assert.equal(addShip(pack("cutter"), { side: "corp" }), "cutter", "the police fly her for Corp");
  assert.equal(addShip(pack("cutter"), { side: "cult" }), "cutter@cult"); assert.equal(addShip(pack("tug"), { side: "merc" }), "tug@independent"); assert.equal(addShip(pack("tug"), { side: "police" }), "tug@police");
  const own = await make({ ship: "tug" }), theirs = await make({ ship: key }); assert.deepEqual(theirs.controls(), own.controls());
  assert.deepEqual(Array.from(theirs._internals.pane), Array.from(own._internals.pane));
  for (let k = 0; k < 5; k++) { own.step(); theirs.step(); }
  const a = shot(own), b = shot(theirs), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), has = (d, cols) => { const set = new Set(cols.map((h) => hex(h).join())); let n = 0; for (let i = 0; i < 400 * 200 * 4; i += 4) if (set.has(d[i] + "," + d[i + 1] + "," + d[i + 2])) n++; return n; };
  assert.ok(has(a, cabinPaint("tug").frame) > 3000 && has(b, cabinPaint("tug", "nomads").frame) > 3000, "each wears her side's plating on her frames");
  assert.ok(has(b, cabinPaint("tug").frame.slice(2)) < 60, "none of her maker's is left");
});

test("her glass from outside is cut from the same windows: the port half of each, one frame for the whole fleet", () => {
  assert.deepEqual(Object.keys(CUTS), FLEET_IDS); const frames = new Set();
  for (const [id, c] of Object.entries(CUTS)) { frames.add([c.w, c.h, c.sill].join()); const rows = c.rows.split("/").map((r) => r.replace(/(\d+)(.)/g, (_, n, ch) => ch.repeat(+n)));
    assert.equal(rows.length, c.h, id); for (const r of rows) { assert.equal(r.length, c.w, id); assert.match(r, /^[.a-z]+$/); }
    const seen = new Set(rows.join("").replace(/\./g, "")); assert.deepEqual([...seen].sort(), [...seen].sort().map((_, i) => String.fromCharCode(97 + i)), id + ": panes lettered from a, none missing"); }
  assert.equal(frames.size, 1);
});

test("a cockpit of the host's own: a pack with its ship, paint and dash is a ship like any other; it has the one paint and no other ship's id", async () => {
  const tug = PACKS.find((p) => p.id === "tug"), D = DASH, paint = { ...cabinPaint("tug"), face: "#101010" };
  const kit = [D.one(86, D.console(238, 228, 62)), D.one(139, D.caution(2)),
    ...D.row(7, D.target(238, "tab"), D.weapons(228, true), D.throttle(228, 22, 70), [D.radar(218, 64, "port"), D.switches(282)], D.stick(232, 26, 66), [D.range(236), D.mining(273)], D.cooling(244), D.ownship(238, "tab")),
    ...D.row(4, D.power(4), D.nav(4))];
  const pack = { id: "rig", data: tug.data, art: tug.art, ship: { name: "Rig", ink: "#40e0a0", trim: "utility", after: "Drilling rig" }, paint, kit, look: { steer: "yoke", toggle: "rocker" } };
  assert.equal(addShip(pack), "rig"); assert.equal(addShip(pack), "rig", "adding her again is harmless");
  assert.equal(SHIPS.rig.name, "Rig"); assert.equal(SHIPS.rig.craft, "ship"); assert.equal(SHIPS.rig.ink, "#40e0a0"); assert.equal(KIT.rig, kit); assert.ok(!FLEET.rig, "she is not one of the list's types");
  assert.throws(() => addShip(pack, { side: "pirates" }), /one paint/);
  assert.throws(() => addShip({ ...pack, art: { ...tug.art } }), /already/, "another pack under her id");
  assert.throws(() => addShip({ ...pack, id: "tug" }), /already/); assert.throws(() => addShip({ ...pack, id: "cockpit1" }), /already/);
  assert.throws(() => addShip({ ...pack, id: "rig2", kit: null }), /not a ship pack/); assert.throws(() => addShip({ ...pack, id: "rig2", ship: { name: "Rig" } }), /not a ship pack/);
  assert.throws(() => addShip({ ...pack, id: "rig2", paint: { ...paint, frame: paint.frame.slice(0, 3) } }), /seven frame/);
  const c = createCockpit({ ship: "rig", seed: 5, env }); await c.ready; c.set({ power: true, hull: 1 }); for (let i = 0; i < 40; i++) c.update(16);
  const ids = c.controls().map((q) => q.id); for (const id of ["throttle", "stick", "range", "pause"]) assert.ok(ids.some((q) => q === id || q.startsWith(id)), "her " + id + " is a control");
  for (const k of ["radar", "target", "ownship"]) assert.ok(c.screenRects().some((r) => r.id === k), "her " + k + " screen");
  const lit = (cv) => { const d = cv.getContext("2d").getImageData(0, 0, 400, 300).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
  assert.ok(lit(c.canvas) > 30000, "she is drawn");
  for (let k = 0; k < 6; k++) c.hit("missile", 200, 120); for (let i = 0; i < 30; i++) c.update(16); assert.ok(c.state.marks > 0 || c.state.blown.length || c.state.cracking.length, "a hit lands on her as on any ship");
  await c.setShip("cockpit1"); await c.setShip("rig"); assert.equal(c.ship, "rig");
});
