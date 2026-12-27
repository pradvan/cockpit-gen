# Changelog

What changed in cockpit-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.5.0 (2026-12-26)

- **A cockpit that wraps round you**: `createCockpit({ layout: "wrap" })`. Seen from the seat, the windows turn away to the
  sides, the frames thicken as they come near, and the instruments stand across the whole view, the outer ones turned toward
  you. Each shape of screen has a dash laid out for it. All four cockpit ships, the fifteen types and HSC-07
  have one, each a pack for the new `addWrap()`: `bundle/wraps/<ship>.mjs` (`bundle/wraps.js` has them all for a plain
  script, `window.CockpitGenWraps`). A ship whose pack was not added comes as she always has; `cockpit.layout` says which.
- **Seven big ships have a bridge** in it: FF-37, the destroyer, the tanker, the bulker, the frigate, the cruiser and HSC-07.
  A hall of glass with stations and seats under the windows, each her own shape.
- **Cockpit sizes**: `cockpitSize("tug")` is `"light"`. Five of them: `car`, `light` (under 20 m),
  `medium` (under 30 m), `heavy` (under 100 m), `capital`; the big types are
  `capital` whatever their length. `COCKPIT_SIZES` has their limits and the sort of room each is.
- **HSC-07's glass is clear**: her pack no longer paints her roof deck and turrets outside her windows. What is out there is
  the game's to draw. (A pack of your own may still carry `art.wide.out`.)
- **The glass from outside matches the new windows**: `CUTS` is cut from the wrapped cockpits now, and `COCKPIT_CUTS` has the
  same for the four cockpit ships and the carrier. Take ship-gen 0.10.0 with this one: it draws them.
- **Nothing else you have changes.** Without `layout: "wrap"` every other picture, number, control and save is as it was. In a wrapped
  cockpit instruments and controls may sit in the wings (x < 0, x >= 400), and a turned screen's `screenRects()` entry has a
  `slope`. A save goes from one layout to the other: each instrument's damage comes along, marks on the glass do not.

## 0.4.3 (2026-12-24)

- **The shared list at version 18: doors between places and the carrier's round.** `src/universe.mjs` is the new
  copy, and `bundle/cockpit.js` and `bundle/cockpit.mjs` carry it. The list now holds the doors between places
  (`UNIVERSE.DOORWAYS`, `UNIVERSE.VIEWS`), and the carrier Kestrel is a place of her own, of kind `ship`, that sails
  a round between the worlds. The typings know the new kind. Nothing else changes: every cockpit's art, dash and
  numbers are the same, and the ship packs are the same bytes.

## 0.4.2 (2026-12-23)

- **A carrier's bridge**: HSC-07, the 275 m drop carrier of Hardstep, has a cockpit: `bundle/ships/kestrel.mjs`, added
  with `addShip()` like any pack (ship key `"kestrel"`; `bundle/capitals.js` for a plain script,
  `window.CockpitGenCapitals`). A glass box on her island: seven tall lights in the box, navy-grey steel, amber ink,
  and her own roof deck and forward main turrets seen through the port lights. She is a capital ship, not a ship type:
  one paint, no side, and she is not in `bundle/fleet`.
- **A bridge's dash**, for her and for a cockpit of your own (`DASH`): `decks(y)`, the caution panel as a damage
  control board with four decks down its side and a lamp for each (`setReadings({ lamps: { deck0 .. deck3 } })`);
  `comms(y)`, a speaker, a handset and a lamp (`lamps.comms`); `plot(y, w, h)`, the edge of a plot table to stand a
  scope in; and `look.throttle: "drives"`, the engine telegraph with a board of four drives beside it
  (`setReadings({ drives: [..] })`, or each follows the engine).
- A pack that comes as wide art alone may carry `art.wide.out`, what the ship shows of herself through her glass: the
  4:3 view now cuts it to the box as it cuts the cabin.
- Nothing else changes: every other ship's art, dash and numbers are the same, and the shared list is at version 15,
  where she stands as a capital ship: a test holds her name, type, length and hull to it.

## 0.4.1 (2026-12-23)

- **A cockpit of your own**: `addShip()` takes a pack that says what she is (`ship`, `paint`, `kit`, `look`), so a game
  can add cockpits for craft that are not on the shared list, made with the same tools: `python prep.py --mask` makes
  any wide mask's field, `cockpits.cjs` lends `cabin()` beside `use`, `draw`, `save` and `glassMap`, and `DASH` (new
  export) is the set of builders the ship types' dashes are laid out with. README: "A cockpit of your own".
- Nothing else changes: the same art, the same ships, the same numbers.

## 0.4.0 (2026-12-22)

Every ship her own cockpit: fifteen new ones, one for each ship type, and the four cockpit ships no longer share a dash.

- **Fifteen ship types, each with a cockpit of her own**: `shuttle`, `courier`, `tug`, `fighter`, `cutter`,
  `interceptor`, `hauler`, `gunship`, `freighter`, `corvette`, `destroyer`, `tanker`, `bulker`, `frigate`, `cruiser`.
  Each is cut like a working vehicle (a minibus, a harbour tug, a cargo plane, a battleship's bridge) and has her own
  dash: what she is steered with, her throttle, her switches, her screens' housings, and where each stands.
- **They come in packs, not in the engine's file**: `bundle/ships/<type>.mjs` (about 65 KB each) or all of them in
  `bundle/fleet.mjs` / `bundle/fleet.js`. `addShip(pack)` returns the ship key for `createCockpit({ ship })` and
  `setShip()`. `bundle/cockpit.mjs` is no heavier than before, and a game that adds no pack sees no new ship.
- **Another side's repaint**: `addShip(pack, { side })` gives the same cockpit in that side's plating and trim, as
  `"<type>@<side>"`.
- **A game that copies this version: the four cockpit ships' dashes have changed.** The PC-17, DE-32, FF-37 and PG-27
  keep their windows and paint, but each now has her own instruments in her own places (the DE-32 a yoke and a thrust
  quadrant, the FF-37 a cyclic, the PG-27 a helm). The ids are the same, the rectangles are not: a game that reads
  `controls()` and `screenRects()` needs no change, one that kept their numbers must read them again. The DE-32's
  grille is gone. The space car is as she was.
- `CUTS`: each type's cockpit glass from outside, cut from the same window shapes, for a kit that draws the ship.
  New exports beside it: `FLEET`, `FLEET_IDS`, and from the shared list `SHIP_PAINT`, `TYPE_COCKPITS`, `cabinPaint`,
  `paintId`. The shared list at version 14.
- The end of the ship on the ground: a piece is thrown, then only falls, so none is left hanging when she goes dark.

## 0.3.3 (2026-12-14)

- Each cockpit's paint comes from the shared list: the art builder and the instruments read the hull, frame, steel and
  hazard ramps and the dial face from `COCKPIT_PAINT` (exported), the colours ship-gen and avatar-gen paint the same
  ships in. The art rebuilds pixel for pixel.
- The shared list at version 6: the space car's `hull` is `"hardtop"`, her hull in ship-gen, which draws her from outside now.
- Building the art from source needs Node 20.19 or later.

## 0.3.2 (2026-12-14)

- The shared list at version 4: each cockpit says its `craft`, `"ship"` or `"car"` (also on `SHIPS`), and
  `SHIP_COCKPITS` lists the four ships. `SHIP_IDS` is the fifteen types and those four: the space car is not a ship,
  so a game that builds a ship for every id no longer meets it. The car's `hull` is `null`. Nothing is drawn differently.

## 0.3.1 (2026-12-14)

- Hits on a pane that is giving way now draw only their own mark, so a hundred hits cost the same at 750 marks as at
  40 (in Node: 293 ms in 0.2.0, 169 ms in 0.3.0, 18 ms now). The same pixels.

## 0.3.0 (2026-12-14)

Tougher and faster: nothing a game sends can break the cockpit, long fights cost no more per hit, pop-out monitors
fit wide screens, and her end throws both guns. Nothing in a game's normal use looks different, except the end of
the ship.

### Nothing a game sends can break the cockpit
- `blowout(p)` and a save that names a pane the view does not have are ignored.
- `update(dt)` ignores a dt that is 0, negative or not a number.
- Names every object has (`"constructor"`, `"toString"`, `"__proto__"`) are no longer taken for a ship, weapon, fluid,
  fuel, control or event. `on()` takes a function.
- `set({ hull, energy })`, `shake()`, `setControls()` and `setReadings()` ignore numbers that are not numbers.
- `rig()` takes only a finite point and keeps the torch on the view.
- `hit(type, x, y)` needs both x and y to aim; with only one it comes from the angle, as with neither.
- `setModules({ m: "unknown" })` fits the module as it is.
- Reduced motion: the end of the ship sends `dark`, once, as the full one does.

### `load()` checks a save before it changes anything
- An unknown version or ship, or a layer it cannot read, throws and leaves the cockpit exactly as it was.
- What it does not know (a mark from a newer version, a pane this view lacks) is dropped; numbers are made numbers.
- Every list in a save is capped, so no save can hang the page or fill its memory.
- `load()` still throws at once (it does not reject its promise).

### The same cost per hit all fight long
- With a pane blown out, a new mark is drawn on top of the marks as they stand (the same pixels), not all of them again.
- A destroyed instrument keeps the holes of its last 48 hits; the console's own holes are packed to one entry a pixel;
  drips that have stopped leave the list. Saves stay small.

### Pop-out monitors
- `createPopout({ width })`: on a wide cockpit pass `cockpit.width`. The arms reach the view's edges and a monitor may
  sit in a wing; x and y are canvas pixels. Without it, 400 as before.
- `draw(ctx, { ..., frame })`: the host's frame count paces the power lamp. Without it the lamp counts `draw()` calls
  as before, so two monitors blink twice as fast.
- A fractional size draws as the whole size (it dropped every other row); the cache keeps the last 24 casings.

### The end of the ship: both guns fly
- Both guns can be torn off now, the one on the side she broke first goes first. The ends look different from the first gun on, for the same seed.

### The lab and the build
- The lab's Load says when a save cannot be read and refreshes the Panel tab; changing the screen shape keeps your
  last click.
- The perf lab takes only a relative `.js` path in `?bundle=`.
- `npm run build` refreshes the space car's art too; the Python libraries are pinned to the versions the pixel
  goldens were made with; the sheet scripts write into `out/`; a checkout path with a space in it works.
- The shared universe list is at version 3.

## 0.2.0 (2026-12-11)

- The space car (`ship: "car"`, the HC-5 Hardtop Cruiser): a 1950s cockpit drawn from a pencil sketch, with power,
  damage, instruments, wipers, visors and her own controls.
- Wide cockpits: `createCockpit({ width })` from 400 (4:3) to 720; the wings beside the box carry on the ship's glass
  and frame, or `wings: "shut"` puts armour shutters over them.
- The kit drops boarding: docks, boarding and scenes are each game's own.
- The lab redone (cockpit cards, a status strip, Damage, Systems, Crew and Panel tabs).
- `setDown()`: which way is down in the cabin.

## 0.1.0 (2026-12-07)

The first public version: four cockpit ships that take damage as you are hit (marks, crazing, blowouts, fluids, fire,
smoke, wires, broken instruments), a switch-and-screen console, the repair rig, pop-out monitors, heavy-hit blasts,
the end of the ship (`annihilate()`), save and load, and the lab.
