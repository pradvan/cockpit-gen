// The kit against the shared list (src/universe.mjs, a copy of universe-gen's bundle): the same cockpits (four ships and
// the car) by id, craft, designation, type, trim and door. Change one here and this fails.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as U from "../src/universe.mjs";
import * as K from "../src/index.js";
import { KIT_STYLE, KIT } from "../src/data.js";

test("the copy is the one its stamp names", () => {
  const stamp = fs.readFileSync(new URL("../src/UNIVERSE-VERSION", import.meta.url), "utf8").trim().split(/\s+/);
  assert.equal(Number(stamp[0]), U.VERSION, "UNIVERSE-VERSION's first word is the copy's VERSION");
  assert.match(stamp[1], /^[0-9a-f]{7,40}$/, "then the commit it was copied at");
  assert.equal(K.UNIVERSE_VERSION, U.VERSION);
  assert.equal(K.UNIVERSE, U.UNIVERSE);
});

test("the cockpits: the list's ids in its order, each with the list's designation, type, hull, lines, glass, door and ink", () => {
  assert.deepEqual(Object.keys(K.SHIPS), Object.keys(U.COCKPITS));
  for (const [k, c] of Object.entries(U.COCKPITS)) {
    assert.deepEqual(K.SHIPS[k], { craft: c.craft, name: c.name, type: U.upper(c.type), trim: c.trim, hull: c.hull, len: c.len, family: c.family, glass: c.glass, grade: c.grade, door: c.door, ink: c.ink, maker: c.maker });
  }
});

test("every table keyed by cockpit has the list's cockpits and its ship types, and no other", () => {
  const ids = [...Object.keys(U.COCKPITS), ...Object.keys(U.SHIP_TYPES)].sort();
  for (const [name, table] of Object.entries({ KIT_STYLE, KIT })) assert.deepEqual(Object.keys(table).sort(), ids, name);
});

test("what is painted agrees with the list: each cockpit's trim, and her hazard stripes for her end", () => {
  for (const [k, c] of Object.entries(U.COCKPITS)) {
    assert.equal(KIT_STYLE[k].name, c.trim, k + " trim");
    assert.equal(KIT_STYLE[k].haz.length, 3, k + " hazard stripes");
  }
  assert.deepEqual([...new Set(Object.values(KIT_STYLE).map((s) => s.name))].sort(), [...U.TRIMS].sort());
});

test("each cockpit is painted in the list's colours: hull, frame, steel, hazard stripes and dial face", () => {
  for (const [k, p] of Object.entries(U.COCKPIT_PAINT)) {
    const s = KIT_STYLE[k];
    assert.deepEqual([s.H, s.FR, s.S, s.haz, s.face], [p.hull, p.frame, p.steel, p.accent, p.face], k);
  }
  assert.equal(K.COCKPIT_PAINT, U.COCKPIT_PAINT);
});

test("the list rides along", () => {
  assert.equal(K.PLACES, U.PLACES); assert.equal(K.FACTIONS, U.FACTIONS); assert.equal(K.COCKPITS, U.COCKPITS); assert.deepEqual(K.SHIP_IDS, U.SHIP_IDS); assert.deepEqual(K.SHIP_COCKPITS, U.SHIP_COCKPITS); assert.ok(!K.SHIP_IDS.includes("car"));
  assert.equal(K.factionId("merc"), "independent"); assert.equal(K.shipOf("civix").id, "cockpit1"); assert.deepEqual(K.whereIs("hangar"), ["hangar", "freeport", "lane"]);
});

test("the windows a ship kit cuts her glass from are these: the fingerprint of the cuts is the one ship-gen's tests hold too", async () => {
  const { createHash } = await import("node:crypto"), C = await import("../src/cuts.js");
  assert.equal(createHash("sha1").update(JSON.stringify([C.CUTS, C.COCKPIT_CUTS])).digest("hex").slice(0, 16), "36bccf6a12d069c4", "copy src/cuts.js to ship-gen, and change this in both");
});
