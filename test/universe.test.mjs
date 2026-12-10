// The kit against the shared list (src/universe.mjs, a copy of universe-gen's bundle): the same four cockpit ships by
// id, designation, type, trim and door. Change one here and this fails.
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

test("the four cockpit ships: the list's ids in its order, each with the list's designation, type, hull, lines, glass, door and ink", () => {
  assert.deepEqual(Object.keys(K.SHIPS), Object.keys(U.COCKPITS));
  for (const [k, c] of Object.entries(U.COCKPITS)) {
    assert.deepEqual(K.SHIPS[k], { name: c.name, type: U.upper(c.type), trim: c.trim, hull: c.hull, len: c.len, family: c.family, glass: c.glass, door: c.door, ink: c.ink, maker: c.maker });
  }
});

test("every table keyed by cockpit has the list's four and no other", () => {
  const ids = Object.keys(U.COCKPITS).sort();
  for (const [name, table] of Object.entries({ KIT_STYLE, KIT, ENTRY: K.ENTRY })) assert.deepEqual(Object.keys(table).sort(), ids, name);
});

test("what is painted agrees with the list: each cockpit's trim, and the door its airlock opens with", () => {
  for (const [k, c] of Object.entries(U.COCKPITS)) {
    assert.equal(KIT_STYLE[k].name, c.trim, k + " trim");
    assert.equal(K.ENTRY[k].door, c.door, k + " door");
    assert.ok(U.DOORS.includes(K.ENTRY[k].door));
  }
  assert.deepEqual(Object.values(KIT_STYLE).map((s) => s.name).sort(), [...U.TRIMS].sort());
});

test("the dock is a place of the atlas, and the list rides along", () => {
  assert.equal(U.PLACES[K.DOCK_PLACE].kind, "deck");
  assert.equal(U.PLACES[K.DOCK_PLACE].name, "Hangar Bay");
  assert.equal(K.PLACES, U.PLACES); assert.equal(K.FACTIONS, U.FACTIONS); assert.equal(K.COCKPITS, U.COCKPITS); assert.deepEqual(K.SHIP_IDS, U.SHIP_IDS);
  assert.equal(K.factionId("merc"), "independent"); assert.equal(K.shipOf("civix").id, "cockpit1"); assert.deepEqual(K.whereIs(K.DOCK_PLACE), ["hangar", "freeport", "lane"]);
});
