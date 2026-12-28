// Her glass: four grades from plain to bulletproof (the shared list's GLASS_GRADES), each through the same four stages (GLASS_STAGES).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS, FLEET, GLASS_GRADES, GLASS_STAGES, gradeOf, WEAPONS } from "../src/index.js";
import { GLASS_LOOK, TAKES } from "../src/data.js";
import tug from "../src/fleet/tug.js";
import gunship from "../src/fleet/gunship.js";
import kestrel from "../src/capitals/kestrel.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, IDS = Object.keys(GLASS_GRADES);
const make = async (o) => { const c = createCockpit({ env, seed: 1, ship: "cockpit1", hitBlasts: false, ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); return c; };
const print = (c) => createHash("sha1").update(c.canvas.getContext("2d").getImageData(0, 0, c.canvas.width, 300).data).digest("hex");
const mid = (c) => c.glass().panes.reduce((a, b) => (Math.hypot(b.x - 200, b.y - 110) < Math.hypot(a.x - 200, a.y - 110) ? b : a));
/** Hits of one kind on the middle pane until it gives way, or max; and the stages it went through. */
const until = async (grade, type, max = 120) => { const c = await make({ grade }), p = mid(c), seen = []; c.on("glass", (e) => seen.push(e)); let n = 0;
  while (n < max && !c.state.cracking.length) { c.hit(type, p.x + (n % 9) * 3 - 12, p.y + (n % 5) * 2); n++; } return { c, p, n, seen }; };

test("every hit has a share, every grade a look, and each ship the grade the list gives her", async () => {
  assert.deepEqual(Object.keys(TAKES).sort(), Object.keys(WEAPONS).sort()); assert.deepEqual(Object.keys(GLASS_LOOK), IDS); assert.equal(GLASS_STAGES.length, 4);
  for (const g of IDS) for (const k of Object.values(TAKES)) assert.equal(typeof GLASS_GRADES[g].takes[k], "number", g + " " + k);
  addShip(tug); addShip(gunship); addShip(kestrel); const cult = addShip(gunship, { side: "cult" });
  for (const ship of ["cockpit1", "cockpit6", "cockpit4", "cockpit5", "car", "tug", "gunship", "kestrel"]) assert.equal((await make({ ship })).glass().grade, gradeOf(ship), ship);
  assert.equal((await make({ ship: cult })).glass().grade, gradeOf("gunship"), "whoever flies her");
  for (const id in FLEET) assert.equal(FLEET[id].grade, gradeOf(id)); assert.equal(SHIPS.cockpit4.grade, "bulletproof");
});

test("each grade takes more than the one before; laminated is what every pane was", async () => {
  for (const type of ["bullet", "laser", "missile", "collision"]) { const n = []; for (const g of IDS) n.push((await until(g, type)).n); assert.ok(n.every((v, i) => !i || v > n[i - 1]), type + " " + n); }
  assert.equal((await until("laminated", "bullet")).n, 18);
});

test("a pane goes whole, cracked, crazed, gone, and says so once each", async () => {
  for (const g of IDS) { const { c, p, seen } = await until(g, "missile"); assert.deepEqual(seen.map((e) => [e.pane, e.stage, e.grade]), [[p.pane, 1, g], [p.pane, 2, g]], g);
    assert.equal(c.glass().panes[p.pane].stage, 2); steps(c, 40); assert.deepEqual([c.glass().panes[p.pane].stage, c.glass().panes[p.pane].left], [3, 0], g); }
});

test("bulletproof: no number of bullets or knocks wears it, though each leaves a mark; armoured shrugs off knocks", async () => {
  const c = await make({ grade: "bulletproof" }), p = mid(c), clean = print(steps(c, 1)); for (let k = 0; k < 500; k++) c.hit(["bullet", "chip", "scrape"][k % 3], p.x + (k % 40) - 20, p.y + (k % 11) - 5);
  steps(c, 120); assert.ok(c.glass().panes.every((q) => q.stage === 0 && q.left === 1)); assert.deepEqual([c.state.crazed, c.state.blown, c.state.cracking], [[], [], []]); assert.ok(c.state.marks >= 500); assert.notEqual(print(c), clean);
  c.blowout(p.pane, { now: true }); assert.equal(c.glass().panes[p.pane].stage, 3, "blowout() is the game's word, and holds for any grade");
  const a = await make({ grade: "armoured" }); for (let k = 0; k < 200; k++) a.hit("chip", p.x, p.y); assert.equal(a.glass().panes[p.pane].left, 1);
});

test("a pane caught giving way holds: a bullet on it afterwards does not set bulletproof glass off again", async () => {
  const { c, p } = await until("bulletproof", "missile"); c.repair(); for (let k = 0; k < 6 && c.state.cracking.length; k++) c.repair(); assert.deepEqual(c.state.cracking, []); c.hit("bullet", p.x, p.y); assert.deepEqual(c.state.cracking, []);
});

test("mending takes a pane back through its stages to as good as new", async () => {
  const { c, p } = await until("laminated", "missile", 5), at = () => c.glass().panes[p.pane]; assert.equal(at().stage, 2); const seen = [2];
  for (let k = 0; k < 60 && c.state.damaged; k++) { c.repair(); if (at().stage !== seen.at(-1)) seen.push(at().stage); }
  assert.deepEqual(seen, [2, 1, 0]); assert.equal(at().left, 1, "nothing it took is remembered"); assert.equal(c.state.damaged, false);
});

test("the look: thick glass shows its edge, thin glass is as it was, and every grade's damage is its own", async () => {
  const whole = [], hurt = []; for (const g of IDS) { const c = await make({ ship: "cockpit6", grade: g }); whole.push(print(steps(c, 5))); const p = mid(c); for (let k = 0; k < 60 && c.glass().panes[p.pane].stage < 2; k++) c.hit("missile", p.x, p.y); hurt.push(print(steps(c, 3))); }
  assert.equal(whole[0], whole[1]); assert.equal(new Set(whole).size, 3); assert.equal(new Set(hurt).size, 4);
  const c = await make({ ship: "cockpit6", grade: "bulletproof", width: 536, layout: "wrap" }), d = await make({ ship: "cockpit6", grade: "bulletproof", width: 536, layout: "wrap" }); d.setPerf({ cache: false }); assert.equal(print(steps(c, 3)), print(steps(d, 3)));
});

test("setGrade fits other glass, a save keeps it and grows the same picture; a save from before has the ship's own", async () => {
  const a = await make({ ship: "cockpit6" }), p = mid(a); assert.equal(a.save().grade, undefined); a.setGrade("bulletproof"); assert.equal(a.glass().grade, "bulletproof");
  for (let k = 0; k < 8; k++) a.hit("missile", p.x + k, p.y); const left = a.glass().panes[p.pane].left; assert.ok(left > 0 && left < 1); steps(a, 200);
  const b = await make({ ship: "cockpit1" }); await b.load(JSON.parse(JSON.stringify(a.save()))); assert.deepEqual(b.glass(), a.glass()); a.step(); b.step(); const pane = (c) => [...c.canvas.getContext("2d").getImageData(p.x - 40, p.y - 25, 80, 50).data].join(); assert.equal(pane(b), pane(a));
  a.setGrade("plain"); assert.ok(Math.abs(a.glass().panes[p.pane].left - left) < 1e-9, "the same share of it is left"); a.setGrade(null); assert.equal(a.glass().grade, "armoured");
  const old = (await make({ ship: "cockpit6" })).save(); const c = await make({ ship: "cockpit6" }); await c.load({ ...old, grade: "constructor" }); assert.equal(c.glass().grade, "armoured");
  assert.throws(() => a.setGrade("diamond"), /no grade/); assert.throws(() => createCockpit({ env, grade: "toString" }), /no grade/);
});

test("a cockpit of your own may say her grade", () => {
  assert.equal(SHIPS.kestrel.grade, "bulletproof"); assert.throws(() => addShip({ ...kestrel, id: "mine", ship: { ...kestrel.ship, grade: "diamond" } }), /no grade/);
});
