# Changelog

What changed in cockpit-gen, newest first. A game takes a copy of `bundle/` (never a dependency): read the entry for
the version you copy before you swap it in.

## 0.3.1 (2026-12-14)

- A hit on a pane that is already giving way drew every mark again. Measuring 0.3.0 for its news post showed it: a
  hundred hits still cost more the longer the fight. Now such a hit draws only its own mark, and a hundred hits cost
  the same at 750 marks as at 40 (in Node: 293 ms before 0.3.0, 169 ms in 0.3.0, 18 ms now). The same pixels.

## 0.3.0 (2026-12-14)

A code review of the whole kit, and what it found. Nothing in a game's normal use looks different, except the end of
the ship (see Changed).

### Fixed: bad input can no longer break the cockpit
- `blowout(p)` and a save that names a pane the view does not have are ignored. Before, the cockpit threw on every
  frame until a repair.
- `update(dt)` ignores a dt that is 0, negative or not a number. Before, one `NaN` stopped the clock for good.
- Names every object has (`"constructor"`, `"toString"`, `"__proto__"`) are no longer taken for a ship, weapon, fluid,
  fuel, control or event. `on()` takes a function.
- `set({ hull, energy })`, `shake()`, `setControls()` and `setReadings()` ignore numbers that are not numbers. Before,
  one `NaN` reading left a needle or the nav ball broken for the rest of the run.
- `rig()` takes only a finite point and keeps the torch on the view. `rig({ x: Infinity })` hung the page.
- `hit(type, x, y)` needs both x and y to aim; with only one it comes from the angle, as with neither.
- `setModules({ m: "unknown" })` fits the module as it is. Before, an unknown condition mended it.
- Reduced motion: the end of the ship sends `dark`, once, as the full one does.

### Fixed: `load()` checks a save before it changes anything
- An unknown version or ship, or a layer it cannot read, throws and leaves the cockpit exactly as it was. Before, a bad
  save wiped the damage and left the cockpit half loaded.
- What it does not know (a mark from a newer version, a pane this view lacks) is dropped; numbers are made numbers.
- Every list in a save is capped, so no save can hang the page or fill its memory.
- `load()` still throws at once (it does not reject its promise).

### Fixed: costs that grew over a long fight
- With a pane blown out or giving way, every hit used to draw every mark again: the hundredth hundred hits cost several
  times the first. A new mark is now drawn on top of the marks as they stand (the same pixels).
- A destroyed instrument keeps the holes of its last 48 hits; the console's own holes are packed to one entry a pixel;
  drips that have stopped leave the list. Saves stay small.

### Pop-out monitors
- `createPopout({ width })`: on a wide cockpit pass `cockpit.width`. The arms reach the view's edges and a monitor may
  sit in a wing; x and y are canvas pixels. Without it, 400 as before.
- `draw(ctx, { ..., frame })`: the host's frame count paces the power lamp. Without it the lamp counts `draw()` calls
  as before, so two monitors blink twice as fast.
- A fractional size draws as the whole size (it dropped every other row); the cache keeps the last 24 casings.

### Changed: the end of the ship
- Both guns can be torn off now, the one on the side she broke first. Before, only one ever went, and always the
  left. The ends look different from the first gun on, for the same seed.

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
