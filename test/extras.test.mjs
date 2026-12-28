// The crew parts (src/extras.js): wear, the red edge, recoil, scuffs, mounts, mend bars, the rig.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (o = {}) => { const c = createCockpit({ env, seed: 42, ...o }); await c.ready; return c; };
const pixel = (c, x, y) => [...c.canvas.getContext("2d").getImageData(x, y, 1, 1).data];
const hex = (p) => "#" + p.slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("");
const edgeRed = (c) => { const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 3).data; for (let i = 0; i < d.length; i += 4) if (d[i] === 255 && d[i + 1] === 42 && d[i + 2] === 26) return true; return false; };

test("broken instruments throw off sparks and smoke unless wear is off", async () => {
  const hashOf = (c) => { const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
  const run = async (wear) => { const c = await make({ ship: "cockpit6", wear }); c.setModules({ scanner: "destroyed", engine: "malfunctioning" }); for (let k = 0; k < 120; k++) c.step(); return hashOf(c); };
  assert.notEqual(await run(true), await run(false));
});

test("the edge pulses red under a quarter hull, flashes on hurt(), and neither in reduced motion", async () => {
  const c = await make({ ship: "cockpit1" });
  c.set({ hull: 0.3 }); let seen = false; for (let k = 0; k < 70; k++) { c.step(); seen ||= edgeRed(c); } assert.equal(seen, false, "no pulse at 30%");
  c.hurt(16); c.step(); assert.ok(edgeRed(c), "hurt flashes the edge");
  for (let k = 0; k < 20; k++) c.step(); assert.equal(edgeRed(c), false, "the flash dies away");
  c.set({ hull: 0.2 }); seen = false; for (let k = 0; k < 70; k++) { c.step(); seen ||= edgeRed(c); } assert.ok(seen, "pulses under 25%");
  c.setMotion("reduced"); seen = false; c.hurt(16); for (let k = 0; k < 70; k++) { c.step(); seen ||= edgeRed(c); } assert.equal(seen, false, "reduced motion: no edge");
});

test("recoil jolts the cockpit and settles; reduced motion keeps it still", async () => {
  const c = await make();
  c.recoil(6); let moved = false; for (let k = 0; k < 5; k++) { c.step(); const [x, y] = c.jolt; moved ||= x !== 0 || y !== 0; }
  assert.ok(moved, "it shook");
  for (let k = 0; k < 40; k++) c.step(); assert.deepEqual(c.jolt, [0, 0], "it settled");
  c.setMotion("reduced"); c.recoil(6); for (let k = 0; k < 5; k++) { c.step(); assert.deepEqual(c.jolt, [0, 0]); }
});

test("a scuff marks the glass, then fades; the frame takes none", async () => {
  const a = await make({ ship: "cockpit6" }), b = await make({ ship: "cockpit6" });
  assert.equal(a.scuff(2, 2), false, "the corner is frame");
  let heard = 0; a.on("scuff", () => heard++);
  assert.equal(a.scuff(200, 120), true); assert.equal(heard, 1);
  a.step(); b.step(); assert.notDeepEqual(pixel(a, 200, 120), pixel(b, 200, 120), "marked");
  for (let k = 0; k < 260; k++) { a.step(); b.step(); }
  assert.deepEqual(pixel(a, 200, 120), pixel(b, 200, 120), "faded");
});

test("gun mounts and the nose emitter sit on open glass on every ship", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship }), m = c.mounts();
    for (const p of [...m.guns, m.nose]) assert.equal(c.at(p.x, p.y), "glass", `${ship} ${JSON.stringify(p)}`);
    assert.ok(m.guns[0].x < 200 && m.guns[1].x > 200, `${ship}: a gun each side`);
    c.muzzle(0); c.step(); const lit = [0, 1, 2, 3, 4, 5, 6].some((dy) => pixel(c, m.guns[0].x, m.guns[0].y - dy).slice(0, 3).every((v) => v > 180)); // thick glass has an edge over its lowest rows: the flash shows above it
    assert.ok(lit, `${ship}: the left muzzle flashes`);
  }
});

test("mend bars sit on their instrument inside the view, bright while live", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship });
    for (const i0 of c.instruments()) {
      const i = c.instruments().find((q) => q.module === i0.module); // work on a module is done at its first instrument (the car's engine has three)
      c.setWork([{ module: i.module, t: 1, need: 1, live: false }]); c.step();
      let found = null; const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data;
      for (let y = 0; y < 300 && !found; y++) for (let x = 0; x < 400; x++) { const o = (y * 400 + x) * 4; if (d[o] === 0x3d && d[o + 1] === 0x8a && d[o + 2] === 0x55) { found = [x, y]; break; } }
      assert.ok(found, `${ship} ${i.module}: a bar is drawn`);
      assert.ok(Math.abs(found[0] + 12 - i.x) <= 26 && Math.abs(found[1] - i.y) < 60, `${ship} ${i.module}: bar ${found} near ${i.x},${i.y}`);
    }
  }
});

test("the rig works at every instrument on every ship (its torch is drawn at the work), and stows", async () => {
  for (const ship of Object.keys(SHIPS)) {
    const c = await make({ ship });
    for (const i of c.instruments()) {
      c.rig({ x: i.x, y: i.y, spark: 0 }); c.step();
      assert.ok(["#8ac0ff", "#3a7aff"].includes(hex(pixel(c, i.x - 1, i.y - 2))), `${ship} ${i.module}: the pilot flame is at the work`);
    }
    c.rig({ x: 200, y: 200, stowed: true }); c.step();
    assert.ok(!["#8ac0ff", "#3a7aff"].includes(hex(pixel(c, 199, 198))), `${ship}: stowed, no flame`);
  }
});
