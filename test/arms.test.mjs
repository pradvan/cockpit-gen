// The weapon systems: what the weapons panel's three places say, and the hits the newer ones land.
import test from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import * as K from "../src/index.js";
import { goldens, kept, SIX } from "./golden.mjs";
import fleet from "../src/fleet/all.js";
import capitals from "../src/capitals/all.js";

const { createCockpit, SYSTEMS, WEAPONS, MARK_VARIANTS } = K, NEW = ["plasma", "arc", "flame", "flak", "emp"];
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 7, ship: "cockpit6", ...o }); await c.ready; return c; };
const steps = (c, n) => { for (let k = 0; k < n; k++) c.step(); };
const pic = (c) => Buffer.from(c.canvas.getContext("2d").getImageData(0, 0, c.width, 300).data.buffer);
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n++; return n; };
const onFrame = (c) => { for (let y = 60; y < 200; y++) for (let x = 60; x < 340; x++) if (c.at(x, y) === "frame" && c.at(x - 4, y) === "frame" && c.at(x + 4, y) === "frame" && c.at(x, y + 4) === "frame") return [x, y]; };
const onConsole = (c) => { for (let y = 285; y > 230; y--) for (let x = 120; x < 200; x++) if (c.at(x, y) === "console") return [x, y]; };

test("every cockpit, box and wrapped, is pixel for pixel what it was before any of this", async () => { assert.deepEqual(await goldens(K, [...fleet, ...capitals]), kept()); });

test("the list: nineteen systems, each with a name, a light, a word that fits the panel and a hit that exists", () => {
  assert.equal(Object.keys(SYSTEMS).length, 19);
  for (const [id, s] of Object.entries(SYSTEMS)) { assert.match(s.label, /^[A-Z0-9]{2,4}$/, id); assert.ok(s.name, id); assert.equal(s.colours.length, 3); for (const c of s.colours) assert.match(c, /^#[0-9a-f]{6}$/, id); assert.ok(WEAPONS[s.hit], id + " lands as " + s.hit); assert.match(s.family, /^(ballistic|energy|missile|charge)$/); }
  assert.equal(new Set(Object.values(SYSTEMS).map((s) => s.label)).size, 19, "no two read the same"); for (const t of NEW) assert.ok(Object.values(SYSTEMS).some((s) => s.hit === t), t);
  assert.deepEqual(Object.keys(WEAPONS), [...SIX, ...NEW]);
});

test("the panel says what is fitted, and its own words again with null", async () => {
  for (const ship of ["cockpit1", "cockpit6", "cockpit4", "cockpit5"]) for (const layout of ["box", "wrap"]) {
    const o = { ship, layout, width: layout === "wrap" ? 536 : 400 }, a = await make(o), b = await make(o); a.setReadings({ weapon: 0.5 }); b.setReadings({ weapon: 0.5, arms: ["plasma", "arc", "longrack"] }); steps(a, 5); steps(b, 5);
    const n = differ(pic(a), pic(b)); assert.ok(n > 20 && n < 700, `${ship} ${layout}: only the words changed (${n})`);
    b.setReadings({ arms: null }); steps(a, 4); steps(b, 4); assert.equal(differ(pic(a), pic(b)), 0, `${ship} ${layout}: back as it was`);
  }
});

test("naming them rolls no dice and mends nothing; a screen of the game's own is told; the next ship says it too", async () => {
  const run = async (arms) => { const c = await make({ ownHull: true }); c.hitInstrument("weapon"); c.hitInstrument("engine"); steps(c, 10); if (arms) c.setReadings({ arms }); steps(c, 20); c.hit("missile", 200, 100); steps(c, 20); return c; };
  const a = await run(null), b = await run(["rail", null, "my gun"]); assert.deepEqual(b.save(), a.save()); assert.deepEqual(b.state, a.state);
  const c = await make(); let info = null; c.setScreens({ weapons: (x, w, h, i) => { info = i; } }); steps(c, 2); assert.equal(info.arms, undefined);
  const given = { arms: ["RAIL", "", "my gun!"] }; c.setReadings(given); steps(c, 2); assert.deepEqual(info.arms, ["RAIL", "BEAM", "MYGU"]); assert.deepEqual(given, { arms: ["RAIL", "", "my gun!"] }, "the host's own object is left alone");
  c.setReadings({ weapon: 0.2 }); c.setShip("cockpit1"); await c.ready; steps(c, 2); assert.deepEqual(info.arms, ["RAIL", "BEAM", "MYGU"]);
  for (const odd of [[], [null, null, null], "plasma", 7, [{}, NaN, undefined], ["__proto__", "constructor"]]) { c.setReadings({ arms: odd }); steps(c, 1); } c.setReadings({ arms: [] }); steps(c, 4); assert.equal(info.arms, undefined);
});

test("plasma, arc, flame and flak mark the glass and the plate, each look its own, and come back from a save", async () => {
  for (const where of ["glass", "frame"]) for (const t of ["plasma", "arc", "flame", "flak"]) { const seen = new Set();
    for (const [v] of MARK_VARIANTS[where][t]) { const c = await make(), clean = await make(), [x, y] = where === "glass" ? [200, 110] : onFrame(c); c.hit(t, x, y, 0.5, { variant: v });
      const d = await make(); await d.load(JSON.parse(JSON.stringify(c.save()))); steps(c, 400); steps(d, 3); steps(clean, 3); const n = differ(pic(d), pic(clean)); assert.ok(n > 25, `${where} ${t} ${v}: ${n}`); seen.add(pic(d).toString("base64"));
      const m = d.save().marks.at(-1); assert.deepEqual([m.type, m.v, !!m.onFrame], [t, v, where === "frame"]); assert.ok(!("glow" in m) && !("lick" in m), "a save holds no drawing"); }
    assert.equal(seen.size, MARK_VARIANTS[where][t].length, where + " " + t); }
});

test("plasma glows magenta and cools, fire licks for a while, an arc makes the lights stutter (not in reduced motion)", async () => {
  const count = (c, f) => { const d = pic(c); let n = 0; for (let y = 60; y < 160; y++) for (let x = 140; x < 260; x++) { const i = (y * c.width + x) * 4; if (d[i + 3] > 200 && f(d[i], d[i + 1], d[i + 2])) n++; } return n; };
  const magenta = (r, g, b) => r === 0xeb && g === 0x78 && b === 0xff, fire = (r, g, b) => r === 0xff && g === 0x96 && b === 0x32;
  const p = await make(); p.hit("plasma", 200, 110); steps(p, 5); assert.ok(count(p, magenta) > 20); steps(p, 300); assert.equal(count(p, magenta), 0);
  const f = await make(); f.hit("flame", 200, 110); steps(f, 20); assert.ok(count(f, fire) > 8); steps(f, 200); assert.equal(count(f, fire), 0);
  const stutter = async (motion) => { const c = await make({ motion }), [x, y] = onConsole(c); c.hit("arc", 200, 110); let low = 1e9, high = 0; for (let k = 0; k < 50; k++) { c.step(); const q = c.canvas.getContext("2d").getImageData(x - 60, y - 20, 120, 20).data; let s = 0; for (let i = 0; i < q.length; i += 4) s += q[i] + q[i + 1] + q[i + 2]; low = Math.min(low, s); high = Math.max(high, s); } return low / high; };
  assert.ok((await stutter("full")) < 0.75); assert.ok((await stutter("reduced")) > 0.75);
});

test("a flame breaks no instrument and soots the console; flak peppers it", async () => {
  const f = await make(), i = f.instruments().find((q) => q.module === "engine") || f.instruments()[0]; for (let k = 0; k < 6; k++) f.hit("flame", i.x, i.y); assert.ok(f.instruments().every((q) => q.level === 0)); assert.equal(f.state.marks, 0); assert.ok(f.save().conFx.length > 0);
  const g = await make(), [x, y] = onConsole(g); g.hit("flak", x, y); assert.ok(g.save().conFx.length > 0);
});

test("an EMP leaves no mark: the lights go out, come back by themselves, and the game's switch is not touched", async () => {
  const c = await make({ ownHull: true }), ev = []; c.on("emp", (e) => ev.push(e)); steps(c, 20); const lit = pic(c), before = c.save();
  c.hit("emp", 150, 120); assert.deepEqual(ev, [{ x: 150, y: 120, seconds: 1.4 }]); steps(c, 50); assert.ok(differ(pic(c), lit) > 20000, "dark");
  const s = c.save(); assert.equal(s.power, true); assert.equal(s.hull, 1); assert.deepEqual(s.marks, before.marks); assert.deepEqual(s.inst, before.inst); assert.deepEqual(s.conFx, before.conFx);
  steps(c, 36); assert.ok(c.booting); steps(c, 70); assert.ok(!c.booting); assert.equal(c.state.marks, 0);
  c.set({ power: false }); steps(c, 40); c.hit("emp"); assert.equal(ev.length, 1, "nothing to put out"); steps(c, 120); assert.ok(!c.booting, "and she stays off"); c.set({ power: true }); steps(c, 2); assert.ok(c.booting);
  steps(c, 200); c.hit("emp"); steps(c, 5); c.reset(); steps(c, 20); assert.ok(!c.booting); c.hit("emp"); await c.load(before); steps(c, 100); assert.ok(!c.booting, "a load is lit");
  c.hit("emp"); c.annihilate(); steps(c, 30);
});

test("a hit from a side, a hit anywhere and a storm of all of them hold together", async () => {
  const c = await make({ ownHull: true, width: 536, layout: "wrap" }); let n = 0; for (let k = 0; k < 120; k++) { const t = NEW[k % 5]; if (k % 3) c.hit(t); else c.hitFrom(t, k); steps(c, 2); n++; } assert.equal(n, 120); assert.ok(c.state.hull < 1); const d = await make({ width: 536, layout: "wrap" }); await d.load(c.save()); steps(d, 3);
});
