// The end of the ship: five deaths, her parts thrown out ahead, the cockpit in pieces (or not), and the fade to black.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, ANNIHILATIONS } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const EVENTS = ["annihilate", "explosion", "eject", "pelt", "breach", "powerdown", "breakup", "dark", "gone"];
const make = async (o = {}) => { const c = createCockpit({ env, seed: 11, ship: "cockpit6", ...o }); await c.ready; return c; };
function play(c, o, frames = 480) {
  const ev = []; for (const e of EVENTS) c.on(e, (d) => ev.push([e, d, c._internals.frame]));
  const kind = c.annihilate(o); for (let k = 0; k < frames && c.annihilation.stage !== "gone"; k++) c.step(); c.step();
  return { kind, ev, names: ev.map((e) => e[0]) };
}
const black = (c) => { const d = c.canvas.getContext("2d").getImageData(0, 0, 400, 300).data; for (let i = 0; i < d.length; i += 4) if (d[i] || d[i + 1] || d[i + 2] || d[i + 3] !== 255) return false; return true; };

test("every death plays to full black: annihilate first, gone last, the cockpit in pieces unless she is a hulk", async () => {
  for (const kind of ANNIHILATIONS) {
    const c = await make(), { names, ev } = play(c, { kind });
    assert.equal(names[0], "annihilate", kind); assert.equal(names[names.length - 1], "gone", kind);
    assert.equal(ev[0][1].kind, kind);
    assert.ok(names.includes("dark") && names.indexOf("dark") < names.indexOf("gone"), kind + ": dark before gone");
    assert.ok(names.filter((n) => n === "eject").length >= 3, kind + ": her parts are thrown out ahead");
    if (kind === "hulk") { assert.ok(!names.includes("breakup"), "a hulk stays whole"); assert.ok(names.includes("powerdown")); assert.equal(c.online, false, "and dark"); }
    else { const b = ev.find((e) => e[0] === "breakup"); assert.ok(b && b[1].pieces >= 3, kind + ": pieces " + (b && b[1].pieces)); assert.ok(names.includes("breach"), kind + ": the glass goes"); }
    assert.equal(c.annihilation.stage, "gone"); assert.ok(black(c), kind + ": the view is black");
    const secs = ev[ev.length - 1][2] - ev[0][2]; assert.ok(secs >= 270 && secs <= 440, kind + " lasted " + secs + " frames"); // every death runs 2 s and more past what it was
  }
});

test("the pieces fly away from the blast and her parts shrink away ahead", async () => {
  const c = await make(); c.annihilate({ kind: "impact", x: 60, y: 150 });
  for (let k = 0; k < 10; k++) c.step();
  const parts = c._internals.AN_parts(), z0 = parts.map((p) => p.z);
  for (let k = 0; k < 25; k++) c.step();
  assert.ok(parts.some((p, i) => p.z > z0[i] + 0.3), "parts thrown out ahead go further away");
  const P = c._internals.AN_pieces(); assert.ok(P && P.length >= 3, "in pieces");
  const x0 = P.map((p) => p.x); for (let k = 0; k < 10; k++) c.step();
  const right = P.filter((p, i) => p.x > x0[i]).length; assert.ok(right > P.length * 0.6, "blown away from a hit on the left: " + right + "/" + P.length);
});

test("chain: debris thrown back at the glass marks it before the glass goes", async () => {
  const c = await make({ seed: 5 }), { ev } = play(c, { kind: "chain" });
  const pelts = ev.filter((e) => e[0] === "pelt"), breach = ev.find((e) => e[0] === "breach");
  assert.ok(pelts.length >= 1, "pelted"); assert.ok(pelts[0][2] < breach[2], "before the breach");
});

test("the same seed and the same calls give the same pixels", async () => {
  const shot = async () => { const c = await make({ seed: 99 }); c.annihilate({ kind: "shear" }); for (let k = 0; k < 110; k++) c.step(); return c.canvas.toBuffer("raw"); };
  assert.ok((await shot()).equals(await shot()));
});

test("left to the seed, she does not always go the same way", async () => {
  const seen = new Set(); for (let s = 1; s <= 16; s++) { const c = await make({ seed: s }); seen.add(c.annihilate()); }
  assert.ok(seen.size >= 4, [...seen].join(","));
});

test("reduced motion: no roll and no flying pieces, it dissolves to black", async () => {
  const c = await make({ motion: "reduced" }), { names, ev } = play(c, { kind: "shear" });
  assert.equal(ev.find((e) => e[0] === "breakup")[1].pieces, 0); assert.ok(names.includes("gone")); assert.ok(black(c));
});

test("reset brings the cockpit back; a second annihilate while one runs does nothing", async () => {
  const c = await make(); assert.equal(c.annihilate("core"), "core"); assert.equal(c.annihilate("hulk"), "core");
  for (let k = 0; k < 480; k++) c.step(); assert.equal(c.annihilation.stage, "gone");
  c.reset(); assert.equal(c.annihilation, null); assert.equal(c.online, true);
  for (let k = 0; k < 5; k++) c.step(); assert.ok(!black(c), "the cockpit is drawn again");
});

test("not all of her goes far: a wreck field stays round us, drifting slowly, while the rest is flung", async () => {
  for (const kind of ["core", "chain", "shear", "impact"]) {
    const c = await make({ seed: 21 }); let seen = null, flung = 0;
    c.on("breakup", () => { flung = c._internals.AN_pieces().filter((p) => p.cls === "fling").length; });
    c.on("dark", () => { seen = c._internals.AN_pieces().filter((p) => p.cls === "stay").map((p) => ({ x: p.x, y: p.y, v: Math.hypot(p.vx, p.vy), age: p.age })); });
    c.annihilate({ kind }); for (let k = 0; k < 480 && !seen; k++) c.step();
    assert.ok(flung >= 1, kind + ": some pieces are flung");
    assert.ok(seen.length >= 1, kind + ": wreck-field pieces still on screen at the fade");
    for (const p of seen) if (p.age > 60) assert.ok(p.v <= 0.6, kind + ": a wreck-field piece drifts slowly: " + p.v.toFixed(2));
  }
});

test("debris is thrown by the blasts: a later blast in the wreck kicks the pieces near it", async () => {
  const c = await make({ seed: 21 }); c.annihilate({ kind: "impact" });
  let kicked = false, before = null;
  for (let k = 0; k < 300 && !kicked; k++) {
    const ps = c._internals.AN_pieces(); if (ps) before = new Map(ps.map((p) => [p, [p.vx, p.vy]]));
    c.step();
    const now = c._internals.AN_pieces(); if (!now || !before) continue;
    for (const p of now) { const b = before.get(p); if (b && p.cls === "stay" && Math.hypot(p.vx - b[0], p.vy - b[1]) > 0.2) kicked = true; }
  }
  assert.ok(kicked, "some wreck-field piece was kicked by an after-blast");
});

test("as she tumbles the cockpit holds still: only the world outside turns", async () => {
  const c = await make({ background: "space" }); for (let k = 0; k < 5; k++) c.step();
  const frameRow = () => { const d = c.canvas.getContext("2d").getImageData(0, 285, 400, 10).data; return Buffer.from(d); }; // the console foot
  c.set({ power: false }); for (let k = 0; k < 60; k++) c.step(); const before = frameRow();
  c.annihilate({ kind: "hulk" }); for (let k = 0; k < 120; k++) c.step();
  assert.ok(Math.abs(c.roll) > 0.05, "she has tumbled: " + c.roll);
  const after = frameRow(); let same = 0; for (let i = 0; i < after.length; i += 4) if (Math.abs(after[i] - before[i]) < 40) same++;
  assert.ok(same > (after.length / 4) * 0.6, "the console is where it was: " + same);
});

test("her lines burst behind the console as she fails: fluid on the glass", async () => {
  for (const kind of ["core", "chain", "shear", "impact", "hulk"]) {
    const c = await make({ seed: 8 }), got = []; c.on("burst", (e) => got.push(e.kind));
    c.annihilate({ kind }); for (let k = 0; k < 300 && c.annihilation.stage !== "gone"; k++) c.step();
    assert.ok(got.length >= 3, kind + ": " + got.join(","));
    assert.ok(got.every((k) => ["engine", "reactor", "hydraulics", "leak"].includes(k)));
  }
});

test("outside: false: nothing of hers is drawn outside and she does not roll, but every event still comes", async () => {
  for (const kind of ANNIHILATIONS) {
    const c = await make({ seed: 5 }), ev = []; for (const e of EVENTS) c.on(e, (d) => ev.push([e, d]));
    let rolled = 0, parts = 0; c.annihilate({ kind, outside: false }); assert.equal(c.annihilation.outside, false);
    for (let k = 0; k < 480 && c.annihilation.stage !== "gone"; k++) { c.step(); rolled = Math.max(rolled, Math.abs(c.roll)); parts = Math.max(parts, c._internals.AN_parts().length); }
    const names = ev.map((e) => e[0]);
    assert.equal(rolled, 0, kind + ": no roll"); assert.equal(parts, 0, kind + ": no parts drawn");
    assert.ok(names.filter((n) => n === "eject").length >= 3, kind + ": eject still comes");
    assert.ok(ev.every((e) => e[0] !== "eject" || (typeof e[1].part === "string" && e[1].x >= 0 && e[1].x <= 400)), kind + ": with its part");
    assert.ok(ev.some((e) => e[0] === "explosion" && e[1].outside === true), kind + ": blasts on her hull still come");
    assert.equal(names[names.length - 1], "gone"); assert.ok(black(c), kind + ": black at the end");
    if (kind !== "hulk") assert.ok(ev.find((e) => e[0] === "breakup")[1].pieces >= 3, kind + ": the cockpit still breaks up");
  }
});

test("outside: false: the chain's pelts still mark the glass, and the glass outside the cockpit stays the game's", async () => {
  const c = await make({ seed: 5 }), pelts = []; c.on("pelt", (e) => pelts.push(e));
  c.annihilate({ kind: "chain", outside: false });
  for (let k = 0; k < 480 && c.annihilation.stage !== "gone"; k++) c.step();
  assert.ok(pelts.length >= 1, "pelted");
  // the same death with her outside drawn paints far more of the view during the meltdown than without it
  const ink = async (outside) => { const d = await make({ seed: 9 }); d.annihilate({ kind: "chain", outside }); let n = 0;
    for (let k = 0; k < 100; k++) { d.step(); const px = d.canvas.getContext("2d").getImageData(0, 0, 400, 200).data; for (let i = 3; i < px.length; i += 4) if (px[i]) n++; } return n; };
  const own = await ink(true), game = await ink(false);
  assert.ok(game < own, "less of the view is painted: " + game + " < " + own);
});

test("outside: false is the same pixels for the same seed and calls", async () => {
  const shot = async () => { const c = await make({ seed: 99 }); c.annihilate({ kind: "impact", outside: false }); for (let k = 0; k < 60; k++) c.step(); return c.canvas.toBuffer("raw"); };
  assert.ok((await shot()).equals(await shot()));
});

test("on the ground (down): every piece is thrown, then falls to the ground and out of the view; none hangs in the air", async () => {
  for (const [kind, down] of [["core", [0, 1]], ["chain", [0.98, 0.2]], ["shear", [-0.98, 0.2]], ["impact", [0, 1]]]) {
    const c = await make({ seed: 21 }); let n = 0, left = -1, stays = 0; const fallen = [];
    c.on("breakup", () => { n = c._internals.AN_pieces().length; stays = c._internals.AN_pieces().filter((p) => p.cls === "stay").length; });
    c.annihilate({ kind, outside: false, down: () => down });
    for (let k = 0; k < 480 && c.annihilation.stage !== "gone"; k++) { c.step(); const P = c._internals.AN_pieces(); if (P && n && left < 0 && c.annihilation.stage === "dark") left = P.length; if (P) for (const p of P) if (p.age === 40) fallen.push(p.vx * down[0] + p.vy * down[1]); }
    assert.ok(n >= 3, kind + ": she comes apart: " + n); assert.equal(stays, 0, kind + ": no wreck field on the ground");
    assert.ok(left <= 0, kind + ": every piece has fallen out of the view by the fade: " + left);
    assert.ok(fallen.length && fallen.filter((v) => v > 0).length >= fallen.length * 0.8, kind + ": they are falling toward the ground");
  }
});
