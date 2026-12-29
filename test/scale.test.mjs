// Damage is drawn at the size things are in that cockpit (COCKPIT_SIZES, damage): small on a bridge, as ever in a small ship.
import test from "node:test";
import assert from "node:assert/strict";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS, COCKPIT_SIZES, cockpitSize, damageScale } from "../src/index.js";
import PACKS from "../src/fleet/all.js";
import BRIDGES from "../src/capitals/all.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const make = async (id, o = {}) => { const ship = SHIPS[id] ? id : addShip([...PACKS, ...BRIDGES].find((p) => p.id === id)); const c = createCockpit({ env, seed: 9, ship, layout: "wrap", width: 528, wear: false, ownFires: false, grade: "laminated", motion: "reduced", ...o }); await c.ready; c.step(); return c; };
const shot = (c) => c.canvas.getContext("2d").getImageData(0, 0, c.canvas.width, 300).data;
/** The box round every pixel that differs between two pictures, inside rows y0 to y1: [wide, high, how many]. */
const changed = (a, b, y0 = 0, y1 = 300) => { let x0 = 1e9, x1 = -1, t = 1e9, u = -1, n = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < 528; x++) { const i = (y * 528 + x) * 4; if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) < 40) continue; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < t) t = y; if (y > u) u = y; } return [x1 - x0 + 1, u - t + 1, n]; };
/** A point with nothing but that kind for r pixels round it. */
const spot = (c, kind, r, y0, y1) => { for (let y = y0; y < y1; y += 2) for (let x = 40; x < 360; x += 2) { let ok = true; for (let a = 0; a < 6.28 && ok; a += 0.4) for (const d of [r / 2, r]) if (c.at(x + Math.cos(a) * d, y + Math.sin(a) * d) !== kind) { ok = false; break; } if (ok && c.at(x, y) === kind) return [x, y]; } throw new Error("no " + kind); };

test("every size says how big damage is drawn: whole in a small cockpit, never bigger as the room grows, nearer things never smaller than far ones", () => {
  const S = Object.values(COCKPIT_SIZES); assert.deepEqual(COCKPIT_SIZES.light.damage, [1, 1]); assert.deepEqual(COCKPIT_SIZES.car.damage, [1, 1]);
  S.slice(1).forEach((s, i) => { for (const k of [0, 1]) assert.ok(s.damage[k] <= S[i].damage[k]); });
  for (const s of S) assert.ok(s.damage[0] > 0 && s.damage[0] <= s.damage[1] && s.damage[1] <= 1);
  assert.deepEqual(damageScale("cruiser"), COCKPIT_SIZES.capital.damage);
  assert.deepEqual(damageScale("one of your own"), [1, 1], "a cockpit whose size cannot be told is a small one");
});

test("the same hit, the same seed: its mark on a bridge's window is about half of the one in a fighter", async () => {
  const span = async (id, type) => { let sum = 0; for (let k = 0; k < 5; k++) { const c = await make(id, { seed: 20 + k }), [x, y] = spot(c, "glass", 14, 40, 200), a = Uint8ClampedArray.from(shot(c)); c.hit(type, x, y, 1); for (let i = 0; i < 90; i++) c.step(); const b = shot(c), B = changed(a, b, 0, 215); sum += B[2]; } return sum; };
  assert.equal(cockpitSize("fighter"), "light"); assert.equal(cockpitSize("cruiser"), "capital");
  for (const type of ["bullet", "laser"]) { const small = await span("fighter", type), big = await span("cruiser", type); assert.ok(big > 0, type + " still leaves a mark"); assert.ok(big < small * 0.75, `${type}: ${big} px on the bridge, ${small} in the fighter`); }
});

test("a game may ask for another size of damage for a ship: that ship only, and only a size there is", async () => {
  const marks = async (id, o) => { const c = await make(id, o), d = await make(id, o), [x, y] = spot(c, "glass", 14, 40, 200); c.hit("laser", x, y, 1); for (let i = 0; i < 60; i++) { c.step(); d.step(); } return changed(shot(d), shot(c), 0, 200)[2]; };
  const own = await marks("cockpit4"), full = await marks("cockpit4", { damageSize: { cockpit4: "light" } }); assert.ok(full > own * 1.5, `${full} against ${own}`);
  assert.equal(await marks("cockpit4", { damageSize: { cruiser: "light" } }), own, "another ship's setting changes nothing here");
  assert.throws(() => createCockpit({ env, damageSize: { cockpit4: "huge" } }), /no size of cockpit/);
});

test("wires fallen from a bridge's ceiling hang half as far", async () => {
  const len = async (id) => { const c = await make(id); c.set({ hull: 0.6 }); c.set({ hull: 0.45 }); const d = JSON.parse(JSON.stringify(c.save())).drops; return Math.max(...d.flatMap((q) => q.wires.map((w) => w.len))); };
  const a = await len("fighter"), b = await len("cruiser"); assert.ok(Math.abs(b / a - COCKPIT_SIZES.capital.damage[0]) < 1e-6, `${b} of ${a}`);
});

test("a spill on a bridge still reaches the window, and stops at the frame", async () => {
  for (const id of ["cruiser", "kestrel"]) for (const [kind, vs] of [["engine", ["spray", "gob", "spatter"]], ["reactor", ["mist", "jet", "beads"]], ["hydraulics", ["spatter", "jet", "mist"]]]) for (const variant of vs) {
    const c = await make(id, { seed: 31 }); c.moduleHit(kind, { variant }); for (let i = 0; i < 60; i++) c.step();
    assert.ok(JSON.parse(JSON.stringify(c.save())).layers.fluid, `${id}: ${kind} ${variant} left nothing on the glass`);
  }
});

test("a save opens as it was, marks, melted glass and wires with it", async () => {
  const c = await make("cruiser"), [x, y] = spot(c, "glass", 12, 40, 200); c.hit("laser", x, y, 1); c.hit("bullet", x + 6, y, 1); const [fx, fy] = spot(c, "frame", 5, 185, 225); c.hit("missile", fx, fy, 1);
  for (let i = 0; i < 400; i++) c.step(); const s = JSON.parse(JSON.stringify(c.save())), d = await make("cruiser"); d.load(s); await d.ready; const again = JSON.parse(JSON.stringify(d.save()));
  assert.deepEqual(again.marks.map((m) => [m.type, m.x, m.y, m.seed]), s.marks.map((m) => [m.type, m.x, m.y, m.seed]));
  const far = (q) => { for (const m of q.marks) for (const w of m.wires || []) assert.ok(w.len <= 15.01, "loose wires on the frame are drawn small once, not again and again: " + w.len); }; far(s); far(again);
});
