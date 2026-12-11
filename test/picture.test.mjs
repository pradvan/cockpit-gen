// The look is held while the engine is made cheaper: each scene below is played for a few hundred frames and a
// fingerprint of the pixels (every 10th frame) is compared with the one on record, once with the engine's kept
// pictures on and once with them off (setPerf({ cache: false })). A change that moves one pixel in one of those
// frames fails here. After a deliberate change of look: GOLDEN=write node --test test/picture.test.mjs prints the table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createEntry } from "../src/index.js";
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
  core: { n: 380, at: (n, c) => { if (n === 30) c.annihilate("core"); } },
  chain: { n: 450, at: (n, c) => { if (n === 30) c.annihilate("chain"); } },
  shear_space_cockpit1: { n: 410, o: { ship: "cockpit1", background: "space" }, at: (n, c) => { if (n === 30) c.annihilate("shear"); } },
  impact_cockpit4: { n: 330, o: { ship: "cockpit4" }, setup: beat, at: (n, c) => { if (n === 30) c.annihilate("impact"); } },
  hulk_cockpit5: { n: 460, o: { ship: "cockpit5", background: "space" }, at: (n, c) => { if (n === 30) c.annihilate("hulk"); } },
  twice: { n: 600, at: (n, c) => { if (n === 20) c.annihilate("impact"); if (n === 200) { c.reset(); } if (n === 230) c.annihilate("core"); } }, // a second end in the same page
  saved: { n: 120, setup: (c) => { hurt(c); for (let k = 0; k < 40; k++) c.step(); return c.load(c.save()); } },
  uneven: { n: 200, setup: hurt, dt: [16.7, 33.4, 50, 8, 70, 16.7, 25] }, // the host's frames are uneven: update() catches up
};
const GOLDEN = {
  clean: "cfc1b5101c66af7f",
  clean_space_cockpit1: "b0aecbc5d15a53da",
  damaged: "b97a6237043e3fc9",
  dark: "cc23c617bdda6b6e",
  fire: "b85adf3790b9b53a",
  heavy: "50fd9d6914d2bb0b",
  zerog: "52239b1e2c4cb429",
  fight: "93a06ab5209e7095",
  fight_cockpit4: "56dc0b80123f2b16",
  blowout: "bd6c729aba61b863",
  core: "b81118524e1c204d",
  chain: "377795b87a9959a9",
  shear_space_cockpit1: "7c54bae3b4aeb090",
  impact_cockpit4: "5ede58b57dd436a7",
  hulk_cockpit5: "48990b8a395da7db",
  twice: "5df77f28d5904482",
  saved: "381206f819a04588",
  uneven: "f9aca287e3b944de",
  board_cockpit1: "67670cf961b54ea3", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
  board_cockpit6: "f9d4d06b5d9c68ea", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
  board_cockpit4: "4af3632b96ca1e00", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
  board_cockpit5: "6898d7f094da4196", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
  board_at_once: "c04ffa3718d4a58c", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
  board_shaken: "2e966924e2c78d35", // re-recorded: boarding cut beat by beat (wide, 2x along the deck and up the lift, 3x on her door, wide as she wakes to him), looked at on the sheets
};

// Boarding: the dock, then aboard through her door (one ship for each kind of door), drawn over a 400x300 view.
const BOARD = { board_cockpit1: { ship: "cockpit1", at: 40 }, board_cockpit6: { ship: "cockpit6", at: 40 }, board_cockpit4: { ship: "cockpit4", at: 40 }, board_cockpit5: { ship: "cockpit5", at: 40 }, board_at_once: { ship: "cockpit4", at: 0 }, board_shaken: { ship: "cockpit6", at: 12, shift: [3, 2] } };
function boarding(name, cache) {
  const person = (c, who, px, soles, pose) => { c.fillStyle = who === "pilot" ? "#d8a070" : "#7a8aa0"; c.fillRect(px - 2, soles - 14 + (pose.bob || 0), 5, 14); c.fillStyle = pose.facing === "back" ? "#402010" : "#f0c8a0"; c.fillRect(px - 2, soles - 16, 5, 3); if (pose.walk != null) c.fillRect(px + (pose.walk < 0.5 ? -2 : 1), soles - 2, 2, 2); }; // a stand-in for the game's people
  const b = BOARD[name], e = createEntry({ env, ship: b.ship, person }), cv = createCanvas(400, 300), x = cv.getContext("2d"), h = createHash("sha1");
  if (!cache && e.setPerf) e.setPerf({ cache: false });
  for (let n = 0; n < 600; n++) { // the whole of it: the dock, the walk, the lift, her door, the dark, waking
    if (n === b.at) e.board();
    e.step(1 / 60); x.fillStyle = "#123"; x.fillRect(0, 0, 400, 300);
    if (b.shift) { x.save(); x.translate(b.shift[0], b.shift[1]); e.draw(x); x.restore(); } else e.draw(x);
    if (n % 10 === 0) h.update(x.getImageData(0, 0, 400, 300).data);
  }
  return h.digest("hex").slice(0, 16);
}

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
  test("print the fingerprints", async () => { for (const k of Object.keys(SCENES)) console.log(`  ${k}: "${await fingerprint(k, true)}",`); for (const k of Object.keys(BOARD)) console.log(`  ${k}: "${boarding(k, true)}",`); });
} else {
  for (const name of Object.keys(SCENES)) test(`the picture is the one on record: ${name}`, async () => {
    assert.equal(await fingerprint(name, true), GOLDEN[name], "kept pictures on");
    assert.equal(await fingerprint(name, false), GOLDEN[name], "kept pictures off");
  });
  for (const name of Object.keys(BOARD)) test(`boarding is the one on record: ${name}`, () => {
    assert.equal(boarding(name, true), GOLDEN[name], "kept pictures on");
    assert.equal(boarding(name, false), GOLDEN[name], "kept pictures off");
  });
  test("hyp() is Math.hypot to the last bit", () => {
    let r = 7; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) | 0; return (r >>> 8) / 16777216; };
    for (let k = 0; k < 200000; k++) { const a = (rnd() - 0.5) * (k % 3 ? 400 : 4), b = (rnd() - 0.5) * (k % 5 ? 300 : 3); assert.equal(hyp(a, b), Math.hypot(a, b)); }
    for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { assert.equal(hyp(i, j), Math.hypot(i, j)); assert.equal(hyp(i + 0.5, j - 0.5), Math.hypot(i + 0.5, j - 0.5)); assert.equal(hyp(i / 4, j / 4 - 0.3), Math.hypot(i / 4, j / 4 - 0.3)); }
  });
}
