// Boarding (src/entry.js): the dock, each ship's door, the walk in, the fade into the cockpit.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCanvas } from "canvas";
import { createEntry, ENTRY, ENTRY_BUTTONS, ENTRY_TIMES, DOOR_EVENTS } from "../src/index.js";

const env = { createCanvas }, SHIPS = Object.keys(ENTRY);
const hashOf = (e, info = {}) => { const c = createCanvas(400, 300), x = c.getContext("2d"); e.draw(x, info); const d = x.getImageData(0, 0, 400, 300).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h >>> 0; };
const tap = (e, r) => e.press(r.x + r.w / 2, r.y + r.h / 2);
const run = (e, secs, dt = 1 / 60) => { const out = []; for (let t = 0; t < secs; t += dt) { const r = e.step(dt); if (r) out.push(r); } return out; };

test("the dock: each ship side on looks her own, the arrows cycle through all four and wrap", () => {
  const hashes = SHIPS.map((ship) => hashOf(createEntry({ env, ship })));
  assert.equal(new Set(hashes).size, SHIPS.length, "four different ships");
  const e = createEntry({ env, ship: SHIPS[0] }), seen = [], picked = []; e.on("select", (v) => picked.push(v.ship));
  for (let i = 0; i < SHIPS.length; i++) { seen.push(e.ship); assert.equal(tap(e, ENTRY_BUTTONS.next), "next"); run(e, ENTRY_TIMES.slide + 0.05); }
  assert.deepEqual(seen, SHIPS); assert.equal(e.ship, SHIPS[0], "wraps round"); assert.equal(picked.length, SHIPS.length);
  assert.equal(tap(e, ENTRY_BUTTONS.prev), "prev"); assert.equal(e.ship, SHIPS[SHIPS.length - 1]);
  assert.equal(e.press(200, 60), null, "the hangar wall does nothing");
});

test("BOARD (or a tap on her door) starts boarding; the best score shows under her name", () => {
  const e = createEntry({ env, ship: "cockpit6" }); assert.notEqual(hashOf(e, { best: 1445 }), hashOf(e, {}));
  assert.equal(tap(e, ENTRY_BUTTONS.board), "board"); assert.notEqual(e.stage, "dock"); assert.equal(tap(e, ENTRY_BUTTONS.next), "skip", "no picking once aboard");
  const f = createEntry({ env, ship: "cockpit1" }), d = f.door; assert.equal(f.press(d.x + 3, d.y + 3), "board");
});

test("reduced motion: BOARD fades straight to the cockpit, and aboard fires once", () => {
  const e = createEntry({ env, ship: "cockpit4", motion: "reduced" }), seen = []; for (const ev of ["doors", "inside"]) e.on(ev, () => seen.push(ev));
  e.board(); assert.equal(e.stage, "dark"); const got = run(e, 3); assert.deepEqual(got, ["aboard"]); assert.equal(e.stage, "done"); assert.deepEqual(seen, []);
  e.reset(); assert.equal(e.stage, "dock"); assert.equal(e.covers, true);
});

test("each ship's door opens its own way on her own picture: its events in order, he steps in, it shuts, her engines light; the four doors look different", () => {
  const mid = [];
  for (const ship of SHIPS) {
    const e = createEntry({ env, ship }), heard = []; for (const ev of ["lift", "doors", "unlock", "vent", "move", "open", "inside", "shut", "engines", "dark"]) e.on(ev, () => heard.push(ev));
    e.board(); let f = 0; while (e.stage === "approach" && f++ < 900) e.step(1 / 60); assert.equal(e.stage, "doors"); run(e, 0.5 + 1.1 * 0.6); mid.push(hashOf(e)); run(e, 8);
    assert.deepEqual(heard, ["lift", "doors", "unlock", "vent", "move", "open", "inside", "shut", "engines", "dark"], ship + " " + ENTRY[ship].door);
    assert.ok(e.stage === "dark" || e.stage === "awake" || e.stage === "done", ship + ": " + e.stage);
  }
  assert.equal(new Set(mid).size, SHIPS.length, "four different doors half open");
});

test("boarding ends dark, aboard fires once, then the cockpit fades up; a tap skips to the fade", () => {
  for (const ship of SHIPS) {
    const e = createEntry({ env, ship }); e.board(); let aboard = 0, t = 0;
    for (; t < 14 && e.stage !== "done"; t += 1 / 60) { if (e.step(1 / 60) === "aboard") { aboard++; assert.equal(e.covers, false, "the game shows from here"); } if (Math.round(t * 60) % 6 === 0) hashOf(e); }
    assert.equal(aboard, 1, ship); assert.ok(t > 6 && t < 12, ship + " took " + t.toFixed(2));
  }
  const e = createEntry({ env, ship: "cockpit6" }); e.board(); run(e, 1.2); assert.equal(e.stage, "approach"); assert.equal(e.press(10, 10), "skip"); assert.equal(e.stage, "dark");
  const got = run(e, ENTRY_TIMES.dark + 0.05); assert.deepEqual(got, ["aboard"], "under 1.5 s from the tap to the cockpit");
  // during the fade up, black thins out over what the game drew
  const c = createCanvas(400, 300), x = c.getContext("2d"), lit = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, 400, 300); e.draw(x); const d = x.getImageData(0, 0, 400, 300).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] > 128; return n; };
  const a = lit(); run(e, ENTRY_TIMES.awake / 2); const b = lit(); run(e, ENTRY_TIMES.awake); const f = lit(); assert.ok(a < b && b < f && f === 120000, [a, b, f].join(" "));
});

test("boarding draws inside its frame budget: 4 ms a frame on average, no frame over 25 ms (node-canvas)", () => {
  for (const ship of SHIPS) { const e = createEntry({ env, ship }), c = createCanvas(400, 300), x = c.getContext("2d"); e.draw(x); e.board(); for (let i = 0; i < 400; i++) { e.step(1 / 60); e.draw(x); } } // warm the JIT
  const e = createEntry({ env, ship: "cockpit4" }), c = createCanvas(400, 300), x = c.getContext("2d");
  for (let i = 0; i < 120; i++) { e.step(1 / 60); e.draw(x); } // the dock shows first: her door is built while she sits there
  e.board(); let n = 0, worst = 0; const t0 = performance.now();
  while (e.stage !== "done") { const f0 = performance.now(); e.step(1 / 60); e.draw(x); n++; worst = Math.max(worst, performance.now() - f0); }
  const ms = (performance.now() - t0) / n; console.log("boarding ms per frame", ms.toFixed(2), "worst", worst.toFixed(1)); assert.ok(ms < 4, ms.toFixed(2)); assert.ok(worst < 25, "worst " + worst.toFixed(1));
});

test("the pilot: back to us at the terminal, side on to walk to the lift and ride it up to her sill, back to step through her door; crew drawn too; no person, no people", () => {
  for (const ship of SHIPS) {
    const calls = [], person = (c, who, x, y, pose) => calls.push({ who, x, y, ...pose }), e = createEntry({ env, ship, person }), d = e.door, pilot = () => calls.filter((q) => q.who === "pilot").pop();
    calls.length = 0; hashOf(e); const p0 = pilot(); assert.equal(p0.facing, "back", "at the terminal"); assert.ok(calls.some((q) => q.who.startsWith("crew")), "the bay has crew");
    e.board(); run(e, 1.0); calls.length = 0; hashOf(e); const p1 = pilot(); assert.ok(p1.walk != null && (p1.facing === "right" || p1.facing === "left"), "side on, walking"); assert.ok(p1.x > p0.x);
    let f = 0; while (e.stage === "approach" && f++ < 900) e.step(1 / 60); calls.length = 0; hashOf(e); const p2 = pilot(); assert.equal(p2.y, d.y + d.h, ship + ": the lift is at her sill, so he stands on it, not on air");
    let seen = null; for (let i = 0; i < 400 && e.stage === "doors"; i++) { e.step(1 / 60); calls.length = 0; hashOf(e); const p = pilot(); if (p && p.facing === "back") { seen = p; break; } }
    assert.ok(seen && Math.abs(seen.x - (d.x + d.w / 2)) <= 1, ship + ": his back to us at her door");
  }
  const e = createEntry({ env, ship: "cockpit1" }); e.board(); run(e, 12); assert.ok(e.stage === "awake" || e.stage === "done", "no person hook: boarding still runs");
});

test("reduced motion: no stutter on the way into the dark, no blink on the way out; the dark only deepens, then only thins", () => {
  const e = createEntry({ env, ship: "cockpit6", motion: "reduced" }), dark = () => { const c = createCanvas(400, 300), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 400, 300); e.draw(x); const d = x.getImageData(0, 0, 400, 300).data; let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2] < 30; return n; };
  e.board(); let last = -1; while (e.stage === "dark") { const n = dark(); assert.ok(n >= last - 1200, "darker or the same: " + last + " to " + n); last = n; e.step(1 / 60); }
  last = Infinity; while (e.stage === "awake") { const n = dark(); assert.ok(n <= last + 1200, "lighter or the same: " + last + " to " + n); last = n; e.step(1 / 60); }
  assert.equal(e.stage, "done");
});

test("behind her side door is the far wall of her corridor, close (it runs along her, left and right), not a tunnel straight ahead", async () => {
  const { paintVestibule } = await import("../src/door.js");
  for (const ship of Object.keys(ENTRY)) { const L = paintVestibule(ship), lum = (x, y) => { const c = L.get(x, y); return c ? c[0] + c[1] + c[2] : 0; };
    const { paintCorridor } = await import("../src/door.js"), T = paintCorridor(ship), tl = (x, y) => { const c = T.get(x, y); return c ? c[0] + c[1] + c[2] : 0; }; let wall = 0, tun = 0;
    for (let y = 126; y < 166; y += 2) for (let x = 176; x < 224; x += 2) { wall += lum(x, y); tun += tl(x, y); }
    assert.ok(wall > tun * 1.5, ship + ": the middle is lit wall, not the dark far end of a tunnel: " + wall + " vs " + tun); }
});

test("art: a game's own picture of a ship takes her place at the dock, her door and lamps where it says; null keeps the kit's", () => {
  const pic = createCanvas(400, 300), px = pic.getContext("2d"); px.fillStyle = "#c03030"; px.fillRect(60, 120, 280, 60); // a plain red hull
  const door = { x: 150, y: 130, w: 14, h: 22 }, asked = [];
  const art = (k) => { asked.push(k); return k === "cockpit1" ? { canvas: pic, door, tail: [64, 118], nose: [336, 150], belly: [200, 184], engines: [[58, 140]] } : null; };
  const e = createEntry({ env, ship: "cockpit1", art }), c = createCanvas(400, 300), x = c.getContext("2d"); e.draw(x, {});
  assert.deepEqual(e.door, door, "her door is the one the art gave"); const at = (X, Y) => Array.from(x.getImageData(X, Y, 1, 1).data.slice(0, 3));
  assert.deepEqual(at(250, 170), [0xc0, 0x30, 0x30], "the game's picture is drawn"); assert.ok(asked.includes("cockpit1"));
  const plain = createEntry({ env, ship: "cockpit6", art }); assert.deepEqual(plain.door, createEntry({ env, ship: "cockpit6" }).door, "null: the kit's own ship and door");
  assert.equal(hashOf(plain), hashOf(createEntry({ env, ship: "cockpit6" })), "and the kit's own picture");
  tap(e, ENTRY_BUTTONS.board); const r = run(e, 12); assert.ok(r.includes("aboard"), "boarding by the art's door still gets her aboard");
});
