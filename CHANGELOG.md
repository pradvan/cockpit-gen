# Changelog

What changed in cockpit-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.9.0 (2027-01-02)

- **The weapons panel says what is fitted.** `setReadings({ arms: ["plasma", "laser", "shortrack"] })` names the selector's first
  three places: a weapon system's id, or a word of up to four letters; `null` is the panel's own word (GUN, BEAM, MSL). A screen of
  the game's own gets them as `info.arms`. The space car's words are painted on her set and stay.
- **Five new hits**, `hit("plasma")` and so on: **plasma** (molten and magenta, it splashes and runs), **arc** (electricity branches
  over the glass or the plate and the lights stutter; not in reduced motion), **flame** (soot, with fire licking at it; it breaks no
  instrument), **flak** (a peppering) and **emp** (no mark: lights and instruments go out for 1.4 seconds and she boots again, event
  `emp`). The first four have three looks each on the glass and three on the frame (`MARK_VARIANTS`), and are saved like any mark.
- **`SYSTEMS`** is new: nineteen weapon systems with a name, the colours of their light, the panel's word and the hit each one lands.
- Nothing that was there changed: every cockpit, picture and roll is the same without the new options (`test/golden.json` holds all
  of them). A save with one of the new marks loads in an older copy without that mark.

## 0.8.3 (2027-01-01)

- The explosions (`src/blast.js`) now come from the effects kit all my games share, so one improvement reaches every game. Every
  picture, event and call is as it was.

## 0.8.2 (2026-12-29)

- How far a crack has run is worked out with `Math.pow` and not with `**`, so a host that puts its own maths in place (to play
  a flight again in another engine) is asked for it. The picture is the same.

## 0.8.1 (2026-12-29)

- **`scuff()`** rolls none of the cockpit's dice: it is called from a host's drawing, and drawing must not change what comes
  next. Which of the scuffs shows goes by where it lands.

## 0.8.0 (2026-12-29)

- **`fresh(seed)`** starts a cockpit again as if nothing had come before: undamaged, its dice, its frame count and its controls
  from the start. The same seed, then the same calls and `step()`s, give the same cockpit to the end, so a flight can be played
  again from a record of it. Nothing else changes.

## 0.7.1 (2026-12-28)

- **A game may say how big a ship's damage is drawn.** `createCockpit({ damageSize: { cockpit4: "light" } })` draws it as on
  another size of cockpit, for a game that flies a frigate's cockpit as a fighter's. Left out, nothing changes.

## 0.7.0 (2026-12-28)

**Damage is drawn to fit the room.** Marks, cracks, crazing, wires, spills, fires, sparks, smoke and blasts were one size in
every cockpit, so on a bridge a bullet hole was as wide as a crew chair. They now go by the size of the cockpit and by how
far off the damaged part stands.

- **`COCKPIT_SIZES[size].damage`** is `[far, near]`: far for the windows, the frame, the ceiling and the crew's stations, near for
  your own console. Car and light `[1, 1]`, medium `[0.9, 1]`, heavy `[0.8, 1]`, capital `[0.5, 0.75]`. `damageScale(ship)` reads it.
- **Small cockpits are the same to the pixel** (PC-17, the shuttle, courier, tug, fighter, cutter, interceptor, the car, and a cockpit
  of your own that gives no size). Medium and bigger ones change where they are damaged, so picture records of those need
  making again.
- **Only the drawing changes.** What a pane takes, what a hit breaks, the events and the saves are as they were; an older save
  opens with its marks drawn the new size.
- `node scripts/scale-sheet.mjs` draws the same damage in a cockpit of each size.

## 0.6.0 (2026-12-28)

**Glass comes in four grades**, `plain`, `laminated`, `armoured` and `bulletproof`, and every ship has one (`SHIPS[k].grade`,
from the shared list, version 21). Ships change with this: read the table before you swap the bundle in.

- **What each takes** on a pane of the PC-17 (bullets, lasers, missiles, collisions): plain 11, 11, 4, 6; laminated 18, 18, 6, 9,
  which is what every pane took before; armoured 50, 50, 14, 25, and light knocks only mark it; bulletproof is never worn by
  bullets or knocks, and takes 21 missiles. `GLASS_GRADES` has the numbers.
- **Who has what.** Plain: the car, the shuttle, the courier. Laminated: PC-17, the tug, fighter, interceptor, hauler, freighter,
  tanker and bulker. Armoured: DE-32, PG-27, the cutter, corvette, destroyer and frigate. Bulletproof: FF-37, the gunship, the
  cruiser and HSC-07. A cockpit of your own is laminated unless its pack says `ship.grade`.
- **To keep the old strength everywhere**, pass `grade: "laminated"`.
- **Four stages, one more than before**: whole, cracked (new: long cracks across the pane at a quarter of what it takes), crazed,
  gone. The new event `glass` says when a pane is cracked or crazed, and `cockpit.glass()` how each one stands.
- **`setGrade()`** fits other glass while the game runs, for an upgrade; a save keeps it.
- **Each grade has its look**: the layers of thick glass along the frame, lead flattened on bulletproof, big clear pieces in
  crazed plain glass, more left in the frame the thicker it was. Whole plain and laminated glass is drawn as it always was.
- **Mended glass is as good as new.** A pane whose marks were all repaired used to remember what it had taken, and went sooner.
- Old saves load. `blowout()` and `annihilate()` take any grade.

## 0.5.2 (2026-12-28)

Nothing changes for a game: every picture and call is as it was in 0.5.1.

- The shared list is at version 20 (ships have decks and modules). A test holds the window cuts to the ones ship-gen draws a
  ship's glass from, so the inside and the outside of a cockpit stay the same windows.

## 0.5.1 (2026-12-27)

Nothing changes for a game that does not ask for it: every picture, call and pack is as it was in 0.5.0.

- **A cockpit of your own can wrap.** A custom pack for `addShip()` may bring `wrapped: { data, art, kit: [{ from, kit }] }`:
  her windows seen from the seat, their art, and a dash for each shape of view. `layout: "wrap"` then shows them, and
  `layout: "box"` still shows the cabin she always had. A pack without it stays in the box, as before.
- **The window builders are let out** (`wraps.cjs`: `windows`, `grid`, `span`, `neg`, `mask`, `shell`), so a game can cut its own
  wrapped cabins and paint them with `shell.cjs`.

## 0.5.0 (2026-12-26)

The cockpits look different after this one. The calls are the same: nothing is removed and nothing is renamed.

- **Every cockpit but the car's is redrawn, seen from the seat.** The windows turn away to the sides in true proportion on
  a wide screen, and the cabin is one structure: a thin frame between each two panes, each ship's fastened her own way, and
  ribs that run on over your head. This is the art in `bundle/cockpit.*` and in every pack of `bundle/ships/`: take both.
- **Seven big ships have a bridge**: FF-37, the destroyer, the tanker, the bulker, the frigate, the cruiser and HSC-07. A
  wall of glass with stations and seats under the windows, each her own shape.
- **Instruments across the whole view**: `createCockpit({ layout: "wrap" })` stands them from edge to edge, the outer ones
  turned toward you, with a dash laid out for each shape of screen. They may then sit at x < 0 and x >= 400, and a turned
  screen's `screenRects()` entry has a `slope`. Without it they stand in the 4:3 middle as before. `cockpit.layout` says
  which it is; the car and a cockpit of your own are always `"box"`.
- **In the box the instruments are where they were**, but for these: PC-17's power and navigation dials moved onto her new
  struts, and the freighter's warnings and range switch moved up between her other overhead panels.
- **Pane numbers are new**, as the windows are. If your game names a pane by its number (`blowout(3)`), look again.
- **Old saves load.** One from before these windows brings the hull, the fires and each instrument's damage; the marks on
  the old glass are left behind. The same goes for a save taken from one layout to the other. A save now has `cabin`.
- **Overhead panels may cover a corner of the glass** (15% of the panel at most); a hit there is on the panel.
- **Cockpit sizes**: `cockpitSize("tug")` is `"light"`. Five of them: `car`, `light` (under 20 m), `medium` (under 30 m),
  `heavy` (under 100 m) and `capital`; the big types are `capital` whatever their length. `COCKPIT_SIZES` has their limits
  and the sort of room each is.
- **HSC-07's glass is clear**: her pack no longer paints her roof deck and turrets outside her windows. What is out there is
  the game's to draw. (A pack of your own may still carry `art.wide.out`.)
- **The glass from outside matches**: `CUTS` is cut from the new windows, and `COCKPIT_CUTS` has the same for the four
  cockpit ships and the carrier. Take ship-gen 0.10.0 with this one: it draws them.
- **A smaller file**: `bundle/cockpit.mjs` is 0.93 MB, from 1.16.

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
