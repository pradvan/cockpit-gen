// The look is held while the engine is made cheaper: each scene below is played for a few hundred frames and a
// fingerprint of the pixels (every 10th frame) is compared with the one on record, once with the engine's kept
// pictures on and once with them off (setPerf({ cache: false })). A change that moves one pixel in one of those
// frames fails here. After a deliberate change of look: GOLDEN=write node --test test/picture.test.mjs prints the table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";
import { hyp } from "../src/util.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const beat = (c) => { for (const [t, x, y] of [["bullet", 200, 120], ["laser", 120, 90], ["missile", 260, 140], ["collision", 300, 60], ["bullet", 40, 200]]) c.hit(t, x, y); c.moduleHit("engine"); c.fire(); c.set({ hull: 0.4 }); };
const hurt = (c) => { beat(c); c.setModules({ scanner: "malfunctioning", cpu: "destroyed", weapon: "malfunctioning" }); c.hitInstrument("ownship"); };
const KINDS = ["bullet", "laser", "missile", "collision", "chip", "scrape"];
const SCENES = {
  clean: { n: 200 },
  clean_space_cockpit1: { n: 120, o: { ship: "cockpit1", background: "space" } },
  damaged: { n: 240, setup: hurt },
  dark: { n: 120, setup: (c) => c.set({ power: false }), at: (n, c) => { if (n === 60) c.set({ power: true, quick: true }); } }, // off, then the boot
  fire: { n: 240, setup: (c) => { c.set({ hull: 0.6 }); c.fire(90, 280, 0.9); c.fire(200, 285, 0.9, "oil"); c.fire(310, 280, 0.9, "electric"); } },
  heavy: { n: 240, setup: (c) => { hurt(c); for (let k = 0; k < 12; k++) c.hit(KINDS[k % 4], 30 + k * 30, 60 + (k % 5) * 30); for (const k of ["reactor", "hydraulics", "leak"]) c.moduleHit(k); for (let k = 0; k < 6; k++) c.dropWires(40 + k * 60); c.fire(90, 280, 0.9); c.fire(310, 280, 0.9, "oil"); c.set({ hull: 0.2 }); } },
  zerog: { n: 200, setup: (c) => { hurt(c); c.fire(90, 280, 0.9); c.fire(310, 280, 0.9, "oil"); c.set({ hull: 0.08 }); } },
  fight: { n: 600, at: (n, c) => { if (n % 20 === 0) c.hitFrom(KINDS[(n / 20) % 6], (n / 20) * 1.3); if (n % 300 === 150) c.repairAll(); } },
  fight_cockpit4: { n: 400, o: { ship: "cockpit4", background: "space" }, at: (n, c) => { if (n % 12 === 0) c.hit(KINDS[(n / 12) % 6], 20 + (n * 7) % 360, 20 + (n * 5) % 260); if (n === 200) c.hitInstrument("engine"); if (n % 90 === 45) c.repair(); } },
  blowout: { n: 420, setup: beat, at: (n, c) => { if (n === 60) c.blowout(undefined, { now: true }); if (n === 200) c.blowout(); } },
  core: { n: 320, at: (n, c) => { if (n === 30) c.annihilate("core"); } },
  saved: { n: 120, setup: (c) => { hurt(c); for (let k = 0; k < 40; k++) c.step(); return c.load(c.save()); } },
  uneven: { n: 200, setup: hurt, dt: [16.7, 33.4, 50, 8, 70, 16.7, 25] }, // the host's frames are uneven: update() catches up
};
const GOLDEN = {
  clean: "cfc1b5101c66af7f",
  clean_space_cockpit1: "b0aecbc5d15a53da",
  damaged: "4fd236bbb0efcb94",
  dark: "cc23c617bdda6b6e",
  fire: "b85adf3790b9b53a",
  heavy: "1df518b9787b2c80",
  zerog: "467f043871423070",
  fight: "7eacfb071069e935",
  fight_cockpit4: "edb9ac1f7ae65b0e",
  blowout: "bbb1a1b31f6651d8",
  core: "8c11f8310fd132e5",
  saved: "d1eebb0a3709f66d",
  uneven: "c5fb2000be62620a",
};

async function fingerprint(name, cache) {
  const s = SCENES[name], c = createCockpit({ env, seed: 42, ship: "cockpit6", ownHull: true, ...s.o }); await c.ready;
  if (!cache) c.setPerf({ cache: false });
  if (s.setup) await s.setup(c);
  const h = createHash("sha1"), x = c.canvas.getContext("2d");
  for (let n = 0, k = 0; n < s.n; k++) {
    if (s.at) s.at(n, c);
    if (s.dt) n += c.update(s.dt[k % s.dt.length]); else { c.step(); n++; }
    if (k % 10 === 0) h.update(x.getImageData(0, 0, 400, 300).data);
  }
  return h.digest("hex").slice(0, 16);
}

if (process.env.GOLDEN === "write") {
  test("print the fingerprints", async () => { for (const k of Object.keys(SCENES)) console.log(`  ${k}: "${await fingerprint(k, true)}",`); });
} else {
  for (const name of Object.keys(SCENES)) test(`the picture is the one on record: ${name}`, async () => {
    assert.equal(await fingerprint(name, true), GOLDEN[name], "kept pictures on");
    assert.equal(await fingerprint(name, false), GOLDEN[name], "kept pictures off");
  });
  test("hyp() is Math.hypot to the last bit", () => {
    let r = 7; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) | 0; return (r >>> 8) / 16777216; };
    for (let k = 0; k < 200000; k++) { const a = (rnd() - 0.5) * (k % 3 ? 400 : 4), b = (rnd() - 0.5) * (k % 5 ? 300 : 3); assert.equal(hyp(a, b), Math.hypot(a, b)); }
    for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { assert.equal(hyp(i, j), Math.hypot(i, j)); assert.equal(hyp(i + 0.5, j - 0.5), Math.hypot(i + 0.5, j - 0.5)); assert.equal(hyp(i / 4, j / 4 - 0.3), Math.hypot(i / 4, j / 4 - 0.3)); }
  });
}
