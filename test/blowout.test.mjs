// A pane giving way: it cracks first (cracks racing out from where it broke), then blows out with bigger pieces among the grit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ownHull: true, ...o }); await c.ready; return c; };
const glassPixels = (c) => c._internals.S.failing.reduce((a, f) => a + f.drawn, 0); // crack pixels drawn so far

test("shooting a pane out: it cracks first, then blows out about 0.43 s later", async () => {
  const c = await make({ ship: "cockpit1" }), ev = [];
  c.on("crack", (e) => ev.push(["crack", e, c._internals.frame])); c.on("blowout", (e) => ev.push(["blowout", e, c._internals.frame]));
  for (let k = 0; k < 60 && !ev.length; k++) c.hit("bullet", 200, 110);
  assert.equal(ev.length, 1, "a crack, no blowout yet"); assert.equal(ev[0][0], "crack");
  const { pane, x, y, seconds } = ev[0][1];
  assert.ok(pane >= 0 && seconds > 0.3 && seconds < 0.6, JSON.stringify(ev[0][1]));
  assert.ok(Math.hypot(x - 200, y - 110) < 2, "the cracks start where it broke");
  assert.deepEqual(c.state.cracking, [pane]); assert.deepEqual(c.state.blown, []);
  c.hit("bullet", 200, 110); assert.equal(ev.length, 1, "more hits while it goes do not start it again");
  let last = 0, grew = 0;
  for (let k = 0; k < 60 && ev.length < 2; k++) { c.step(); const n = glassPixels(c); if (n > last) grew++; if (c.state.cracking.length) last = n; }
  assert.ok(grew >= 8, "the cracks spread over many frames, not at once: " + grew);
  assert.equal(ev[1][0], "blowout"); assert.equal(ev[1][1].pane, pane);
  const frames = ev[1][2] - ev[0][2]; assert.ok(frames >= 20 && frames <= 30, "blew " + frames + " frames after the crack");
  assert.deepEqual(c.state.cracking, []); assert.deepEqual(c.state.blown, [pane]);
});

test("the cracks reach right across the pane before it goes", async () => {
  const c = await make({ ship: "cockpit6" });
  c.blowout(0); const f = c._internals.S.failing[0];
  for (let k = 0; k < 18; k++) c.step();
  assert.equal(f.drawn, f.pts.length, "every crack drawn well before the blowout");
  const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]);
  assert.ok(Math.max(...xs) - Math.min(...xs) > 150 && Math.max(...ys) - Math.min(...ys) > 60, "they span the windshield");
  assert.ok(f.pts.every(([x, y]) => c._internals.pane[y * 400 + x] === 0), "and stay on its glass");
});

test("a blowout throws bigger chunks among the grit, which tumble and shrink away", async () => {
  const c = await make({ ship: "cockpit4" });
  c.blowout(undefined, { now: true }); assert.equal(c.state.blown.length, 1, "now: no cracking first");
  const P = c._internals.P, chunks = P.filter((p) => p.k === "chunk"), shards = P.filter((p) => p.k === "shard");
  assert.ok(chunks.length >= 5 && chunks.filter((p) => p.s >= 4).length >= 2, "plates and mid pieces: " + chunks.length);
  assert.ok(shards.length > chunks.length * 5, "still mostly grit");
  const a0 = chunks[0].a; for (let k = 0; k < 10; k++) c.step();
  assert.notEqual(chunks[0].a, a0, "they turn");
  for (let k = 0; k < 400; k++) c.step();
  assert.equal(c._internals.P.filter((p) => p.k === "chunk").length, 0, "and are gone");
});

test("a pane cracking is saved and comes back cracking; a repair in time holds it", async () => {
  const a = await make({ ship: "cockpit5" }); a.blowout(0); for (let k = 0; k < 8; k++) a.step();
  const s = JSON.parse(JSON.stringify(a.save()));
  const b = await make({ ship: "cockpit5" }); await b.load(s);
  assert.deepEqual(b.state.cracking, [0]);
  assert.equal(b._internals.S.failing[0].drawn, a._internals.S.failing[0].drawn, "the same cracks, as far along");
  const blown = []; b.on("blowout", (e) => blown.push(e.pane)); for (let k = 0; k < 40; k++) b.step();
  assert.deepEqual(blown, [0], "and it still goes");
  const c = await make({ ship: "cockpit5" }); c.blowout(0); c.step(); c.repair();
  for (let k = 0; k < 60; k++) c.step();
  assert.deepEqual(c.state.blown, [], "repaired while cracking: it holds"); assert.deepEqual(c.state.cracking, []);
});

test("a cockpit with no air left: the pane still cracks, then pops out softly", async () => {
  const c = await make({ ship: "cockpit1" }), force = [];
  c.on("blowout", (e) => force.push(e.force));
  c.blowout(); for (let k = 0; k < 400; k++) c.step();
  c.blowout(); for (let k = 0; k < 40; k++) c.step();
  assert.equal(force.length, 2); assert.ok(force[0] > 0.9 && force[1] < 0.1, JSON.stringify(force));
});
