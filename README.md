# cockpit-gen

**Pixel-art spaceship cockpits that take damage the moment you are hit.** Four hand-tuned cockpits, drawn entirely by
code: glass that cracks, crazes and blows out, fires that char the frame, oil on the canopy, sparking instruments,
ceiling wires that drop, smoke that fills the cabin, a console of real switches and screens that boots from cold,
and a repair rig that welds it all back together. One file, no dependencies, drop it over any 2D game.

![The DE-32 in a fight](docs/fight.gif)

## Why this exists

I have been building these cockpits for years. They started life as the view out of a space game I have been
working on for a long time, and every time I came back to them I made them a little better: proper window
shapes, then damage you can see the instant it lands, then fire and smoke and oil, instruments that break one by
one, a full kit of switches, screens and lamps, power that boots up from cold and dark, a crew that mends what
breaks. Slowly it grew into an engine of its own.

Now I want other people to have it. Use it in your game, take it apart, tell me what is missing, and help me keep
improving it. Issues, ideas and pull requests are all welcome (see [Contributing](#contributing)).

## See it

**Four ships, four cockpits.** Each one is drawn from its ship's own palette and frame style: the copper PC-17 patrol
craft, the blue DE-32 destroyer escort with its hex panes, the FF-37 frigate, and the brass PG-27 patrol gunboat.
The names are navy-style designations: the type's letters and her length in metres (`SHIPS[k].type` spells it out).

![The four cockpits](docs/ships.png)

**Damage builds up where it lands.** Clean, a few laser hits, a hard fight with a wrecked radar and a burning engine,
then a blown pane with the cabin venting and the hull nearly gone.

![Damage building up on one cockpit](docs/damage.png)

**Cold and dark to lit.** Power on runs a boot sequence: a lamp test across the panel, screens rolling in behind a
bright line, needles sweeping full scale and back.

![Power from cold](docs/power.png)

**The crew at work.** Guns flash from mounts measured on each ship's own frame, debris scuffs the glass, broken
instruments get brackets and mend bars, and the repair rig rides a rail along the top of the frame to weld them.
Under a quarter hull the edge of your sight pulses red.

![Guns, the repair rig and mend bars](docs/crew.png)

**Boarding.** The bay: your pilot stands at a terminal with his back to you, and each pick slides a ship in, side on
in her own colours. The bay goes on around her: an operator in the control room, crew on the gallery, a welder at her
leg with sparks, two crew talking, one going through the crates, a deck tug crossing, a hoist swinging, steam now and
then, lamp light laid on flat with dust turning in it. Board her and he walks to the lift, which carries him up to her
door while the view pushes in. Her door opens on her own picture, its own way: the PC-17's plug sinks and slides aft,
the DE-32's blast leaves part, the FF-37's iris turns open, the PG-27's double leaves swing in. Her cabin light spills
out, he steps in with his back to you, the door shuts on him and her engines light. It goes dark, and you wake in her
cockpit. The game draws the people (`createEntry({ person })`); without it the bay is empty.

![The four ships at the dock](docs/dock.png)

![Four doors opening](docs/doors.png)

**A space car, in pieces.** Not every ship is a warship. The retro space car is a 1950s and 60s classic: seafoam
paint, chrome trim with a row of rivets down each pillar, a thick ivory wheel and a brushed steel instrument panel. It
started as a pencil sketch on graph paper (perspective points, a rough layout, a finer one, then every module drawn as
a cut-out to move around), and the code follows the same steps. It is 480x300, the sketch's own 16:10 frame. Its
window mask is drawn by code, the trim and rivets are painted from that mask's distance field as the ships' frames
are, and every module is its own transparent layer: backdrop, frame, dash, gauges (engine, fuel, cooling, power),
the scanner with its LONG and SHORT keys, sun visors, rear-view mirror and wheel (`art/car/`, each piece's box in
`pieces.json`). The view outside is `art/car/sky.png`, a game's own sky.

![The space car](docs/car.png)

![From graph paper to pixels](docs/car-stages.png)

`node car.cjs --mask` draws the windows; `python prep.py out && node car.cjs out` draws the pieces, the finished
cockpit and the six paper-to-pixel stages into `out/car/` (4x copies in `out/car/4x/`). The car is art only for now:
the damage engine still drives the four ships.

Every picture here is rendered by the engine itself: `node scripts/showcase.mjs` makes them again.

## Try it

```
git clone <this repo>
cd cockpit-gen
npm install
npm run bundle
```

Then open `playground.html` straight from disk, or try it online at https://pradvan.github.io/cockpit-gen/. Pick a ship, pick a weapon, click the view to fire there. The rows
of buttons spill fluids, start fires, repair, save and load, fire the guns, send the rig and board a ship from the dock; a
click on a switch throws it.

## Use it in a game

Copy `bundle/cockpit.mjs` (an ES module) or `bundle/cockpit.js` (a plain script that sets `window.CockpitGen`)
into your game, with `bundle/cockpit.d.ts` for types. That one file holds the engine, every ship's glass map and all
its art. Your game does not need to depend on this repo.

```js
import { createCockpit } from "./cockpit.mjs";

const cockpit = createCockpit({ ship: "cockpit6", seed: 1234 });
await cockpit.ready;

// every frame: advance by real time, then draw the 400x300 canvas over your game (scale with nearest neighbour)
cockpit.update(dtMs);
ctx.imageSmoothingEnabled = false;
ctx.drawImage(cockpit.canvas, 0, 0, 800, 600);

// your game owns the numbers
cockpit.set({ hull: 0.42, energy: 0.8, power: true });
cockpit.setReadings({ engine: 0.6, weapon: 0.3, heading: 270 });
cockpit.setModules({ weapon: "destroyed", cargo: null }); // null = not fitted
cockpit.setDown([1, 0]); // which way is down in the cabin: wires, sparks, debris and drips follow it (nothing = upright)

// and the damage
cockpit.hitFrom("missile", Math.atan2(dy, dx)); // or cockpit.hit("bullet", x, y)
cockpit.hit("chip", x, y); cockpit.hit("scrape", x, y, angle); // light knocks: a pit, a scratch along angle
cockpit.hit("bullet", x, y, angle, { variant: "glance" }); // every mark has several looks (MARK_VARIANTS); omit it and the seed picks
cockpit.moduleHit("engine", { variant: "gob" }); // oil, coolant and hydraulic bursts too (FLUID_VARIANTS)
cockpit.fire({ module: "engine" }); // burns its module's fuel: oil (black smoke), electric (blue arcs), chemical (green)
cockpit.hitInstrument("weapon");
cockpit.on("instrument", (e) => console.log(e.module, e.condition));
cockpit.on("crack", (e) => playSound("creak")); // a pane starts to go: cracks race across it, it blows e.seconds later
cockpit.on("blowout", (e) => playSound("bang", e.force)); // glass and bigger chunks fly out, the air roars out

// save it with your game: plain JSON
const saved = cockpit.save(); await cockpit.load(saved);
```

How it behaves:

- **You own time.** `update(dt)` runs whole 60 Hz frames. There is no `requestAnimationFrame`, `Math.random` or
  clock inside, so the same seed and the same calls give the same pixels. Good for replays, tests and netcode.
- **The glass is see-through.** Intact glass is transparent, so whatever your game draws behind the canvas shows
  through it. `background: "space"` draws a placeholder starfield for demos.
- **Your game decides.** By default the game sets the hull and the engine only shows it; `ownHull: true` lets hits
  lower it by themselves. `ownFires: false` hands fires to your game: `fire({ module })` and `extinguish(id)`.
- **Room for your keys.** `foot: false` leaves off the console's foot strip (the chrome, brass or hazard trim along the
  bottom edge), for a game that puts its own keys there.
- **Accessible.** `motion: "reduced"` turns off the hit kick, the edge flash and pulse, recoil and every shake.
- **Saves are small.** A badly hurt cockpit saves to about 30 KB of JSON: marks and instrument damage are stored as
  seeds and redrawn, fluid layers are run-length encoded.
- **Fast.** In Node with node-canvas (software rendering), a frame costs about 0.4 ms clean and 2 ms heavily
  damaged. `test/perf.test.mjs` fails if it creeps past the budget. See [Performance](#performance) for phones.
- **Runs in Node too.** Pass `env: { createCanvas, createImageData, loadImage }` from the `canvas` package.

The whole API, with a comment on every call, is in [`src/index.d.ts`](src/index.d.ts).

### The instruments

Every cockpit carries its instruments in slots round the ship's frame, drawn in the frame's own style: a guarded POWER MASTER, a CAUTION panel, NAV, a round RADAR with its range knob, a yaw stick, a
throttle lever with four notches, two multi-function displays with bezel buttons, and a WEAPONS panel with a guarded
MASTER ARM. `controls()` gives you their hit areas, `setControls()` animates them, and `setScreens()` lets you paint
your own pictures onto every screen.

```js
cockpit.setScreens({ radar(ctx, w, h, info) { /* your radar, at the screen's own size */ } });
cockpit.setControls({ masterGuard: 1, master: 1, throttle: 2, selector: 1 });
cockpit.set({ power: true }); // runs the boot sequence; cockpit.booting is true meanwhile
```

### Guns, crew and the rig

```js
cockpit.recoil(3);                 // your own guns shake the seat (cockpit.jolt is this frame's offset)
cockpit.muzzle(0);                 // the left gun fires
const { guns, nose } = cockpit.mounts(); // start your tracers and beams here
cockpit.emitter(true);             // the emitter under the nose
cockpit.scuff(x, y);               // debris ticks off the canopy
cockpit.hurt(16);                  // a red flash round the edge
cockpit.setWork([{ module: "engine", t: 2, need: 5, live: true }], { brackets: true }); // mend bars and the welder
cockpit.rig({ x, y, spark: 6 });   // the repair rig works at (x, y); rig(null) puts it away
```

### The end of the ship

```js
cockpit.annihilate();                       // one of five deaths, picked from the seed
cockpit.annihilate({ kind: "chain", x, y }); // or ask: core, chain, shear, impact, hulk
cockpit.on("explosion", (e) => playSound("boom", e.size)); // explosion, pop, ring, eject, pelt, burst, breach, powerdown, breakup, dark: your sounds
cockpit.on("gone", () => showRespawn());    // full black; reset() brings the cockpit back
```

She does not always go the same way. **core**: everything inside fails at once, a white-out, and the cockpit bursts
into small bits. **chain**: blasts walk down her hull toward you, her parts tear off ahead, debris pelts the glass and
the panes go one by one before she breaks up. **shear**: she snaps and rolls, big slabs peel away, and the cockpit splits
into a few big pieces. **impact**: one huge hit from a side. **hulk**: she dies but holds together, the power fails, the
lights stutter out and a dead cockpit rolls slowly into the dark. In every one her own plates, girders, guns, nose,
engine pod and dish are thrown out ahead of you in her colours, and when she blows, everything that was behind you
(tanks, crates, the engine block, radiator fins, pipes, hull ribs, the reactor core) tears past and away ahead. A
blinding flash builds and holds while the cockpit comes apart, then the pieces are hurled out of the fireball. When she
tumbles the cockpit holds still and the world outside turns: `cockpit.roll` tells a game how far to turn its own. It
ends in the same dithered fade to black as boarding.

No two explosions are the same. Each one is a recipe played over time: a white flash, the fireball, secondary pops
thrown out from it, flame tongues, shock rings (single, double, tilted or a ring of dust), sparks, and smoke in the colour
of what burned (black for fuel and oil, white vapour from the reactor, pale from electrics, green-grey from chemicals)
that billows out and thins away. Every fireball is painted at its own size on the pixel grid, in several shapes, flipped
and turned. The debris is thrown by the blast nearest it and kicked again by every later one; not all of it goes far:
some of the wreck stays round you, turning slowly, as a dead ship hangs where she died, while more of her keeps going
up among the pieces until the fade. Reduced motion skips the roll, the flash and the flying pieces
and dissolves instead.

A game that draws its own world behind the glass can make her end happen there instead:

```js
cockpit.annihilate({ kind: "shear", outside: false });
cockpit.on("eject", (e) => throwInMyWorld(e.part));   // her parts: yours to throw, with your own physics
cockpit.on("explosion", (e) => { if (e.outside) blastInMyWorld(e.size); });
```

A game on the ground passes `down: () => [x, y]`, the screen direction of the ground (it is asked every frame, so a view
that rolls can turn it): the cockpit's pieces are thrown by the blasts, then fall that way and out of the view, and no
wreck field hangs in the air.

With `outside: false` the engine draws none of her parts, the things from behind you, the blasts on her hull or the
debris flying at the glass, and she does not roll (`cockpit.roll` stays 0): your camera falls the way your world says.
Everything inside the cockpit plays as before (her lines bursting, the panes, the flash, the break-up or the hulk, the
fade, "gone"), and every event still comes: `explosion` with `outside: true`, `eject` with the part, `pelt` (its mark
is still left on the glass).

### Heavy hits blow up

A missile, a ram, a module blown and an instrument destroyed blast with the same explosion kit as the end of the ship:
a missile on a pane blows up just outside the glass, one on the frame or the console inside; a module pops in its own
colour (engine oil, reactor white-blue, hydraulics green); a destroyed instrument crackles. Bullets, lasers, chips and
scrapes stay sparks and marks. At most six at once, one every eight frames, none in a death (it has its own). Each
raises `blast` {x, y, recipe, flavour, size, outside} for a sound. `hitBlasts: false` turns them off.

A game can put its own: `cockpit.blast("burst", x, y, { R: 24, flav: "fuel", outside: true })`. For its own world, the
kit itself is exported: `createBlasts`, `FLAVOURS`, `RECIPE_NAMES`, `RADII`. `node scripts/hit-sheet.mjs out.png` shows
each heavy hit before and after.

### Boarding and pop-out monitors

```js
const entry = createEntry({ ship: "cockpit6", person: drawPerson }); // the bay, the lift, her door, dark, the cockpit
// drawPerson(ctx, who, x, soles, { facing: "front"|"back"|"left"|"right", walk: 0..1 | null, act, bob }): "pilot" or "crew0".. (about 16 px tall)
entry.on("vent", () => playSound("hiss"));        // select, board, step, lift, unlock, vent, move, open, inside, shut, engines, dark, aboard: your sounds
canvas.onclick = (e) => entry.press(x, y);        // arrows, BOARD or her door; while boarding a tap skips to the fade
if (entry.step(dt) === "aboard") startGame(entry.ship); // the view is black: start behind it
if (entry.covers) entry.draw(ctx, { best: 1200 });
else { drawGame(ctx); entry.draw(ctx); }           // the cockpit fades up out of the dark

// your own ship art at the dock: a 400x300 picture, her door, and (optional) a glass mask, lamps and engines
createEntry({ ship: "cockpit6", art: (k) => ({ canvas: myDockPicture(k), door: { x: 140, y: 120, w: 14, h: 22 }, kind: "plug" }) });
// engines: false keeps her engines cold once boarded (a game that starts cold and dark)

// the same bay after boarding, as scenes a game cuts to (each covers the view until its "sceneEnd"):
entry.board({ short: true });                      // the short cut for a pilot who has seen the film ("alive": she wakes to him)
entry.play("wake");                                // engines, clamps, hover, gearUp: she lifts off her skids (short: 1.2 s)
entry.play("depart");                              // burn, away: full burn and she is gone to the right
entry.play("arrive", { hull: 0.4, short: false }); // inbound, gearDown, touchdown, spool, then the pilot comes out by her door and
                                                   // the lift and walks to the terminal: "home", and it is the dock again. hull < 1: she
                                                   // comes home scorched, holed and smoking (until reset(), a pick or board())
// art(k).flight: her picture with the gear up (same placement), for the scenes. entry.skip() ends a scene with all it owes.

const pop = createPopout({ ship: "cockpit6" }); // a monitor that swings in on arms, in the ship's colours
pop.draw(ctx, { x, y, w, h, from: "left", open: 0.7, content });
```

### Performance

The cockpit is 400x300 and is meant to stay that size. What a host does with it decides most of the cost on a phone:

- **Stretch it with CSS, do not scale it with `drawImage`.** Put `cockpit.canvas` in the page (or draw it 1:1 onto your
  own 400x300 game canvas) and size that canvas with CSS and `image-rendering: pixelated`. The browser scales it off the
  main thread for nothing. Scaling it yourself onto a canvas of the screen's device pixels costs the frame about 6 ms on
  a mid-range phone, more than the cockpit itself.
- **Draw only when a frame ran.** `update(dt)` returns how many 60 Hz frames it ran. On a 120 Hz screen every other
  call returns 0 and the canvas has not changed: skip your own drawing of it then.
- **A slow frame does not snowball.** When the host falls behind, `update(dt)` catches up to 4 frames, and only the
  last one is drawn.
- **The moments that happen once are spread over frames.** The fireball she goes up in is painted a quarter of a
  frame a tick while she fails, the glass left in a blown pane is worked out while the pane is still giving way, and
  her door for boarding is opened on a small patch of her picture each frame, never the whole view.
- **See its share of your frame.** `cockpit.setPerf({ stats: true })`, then read `cockpit.stats` after `update()`:
  the ms of the last frame and of each part (`step`, `cabin`, `instruments`, `light`, `effects`).
  `setPerf({ cache: false })` turns the kept pictures off to compare (the pixels are the same either way), and
  `setPerf({ lighting: false })` leaves out the cabin light.

`scripts/perf/lab.cjs` measures the bundle in real Chromium as a slowed phone: frame times, canvas calls a frame, a
CPU profile, garbage a frame, the start, and (`once`) every frame of a scene that plays once, such as the end of the
ship or boarding, with what ran in its worst frames. It needs Playwright, which is not a dependency of this repo: point
`PLAYWRIGHT` at one (`PLAYWRIGHT=/path/to/node_modules/playwright node scripts/perf/lab.cjs bench all 4`). On that
profile (a 4 times slower processor) a clean cockpit costs about 2 ms a frame and a badly damaged, burning one about
8 ms. `test/picture.test.mjs` holds every pixel while the engine is made cheaper: scenes are played for a few hundred
frames and their fingerprints must match the ones on record, with the kept pictures on and off.

## One list with the other kits

The four ships are not only this kit's: [ship-gen](https://github.com/pradvan/ship-gen) draws the same four from
outside, and both take what each ship is from [universe-gen](https://github.com/pradvan/universe-gen), one small file
every kit of the family carries a copy of (`src/universe.mjs`, stamped in `src/UNIVERSE-VERSION`). A test holds the
tables here to it, so the PC-17 is the same 17.7 m patrol craft with a plug door in every kit and every game.

`SHIPS[k]` carries what the list says of her: `name`, `type`, `trim`, `hull` (her id in ship-gen), `len`,
`family`, `glass`, `door`, `ink` (the colour of her instruments) and `maker`. `DOCK_PLACE` names the dock in
the list's atlas (the Hangar Bay). The list itself is exported too: `UNIVERSE`, `FACTIONS`, `PLACES`,
`shipOf("FF-37")`, `factionId("merc")`, `whereIs("hangar")`.

## How the art is made

Nothing here is a hand-painted sprite sheet. `cockpits.cjs` draws every cockpit at 400x300 from a distance field of
its window shapes: a fixed palette per ship, ordered (Bayer) dither, light from the top left, bevels, outlines, cast
shadows, hex bolts or rivets, then scales 4x with nearest neighbour. The engine paints damage, fire, fluids,
instruments and the kit the same way at run time.

```
npm install
pip install -r requirements.txt
npm run build      # masks -> distance field -> cockpit art -> embedded bundle
npm test           # a fresh build must reproduce art/ pixel for pixel, then the engine tests and the perf budget
```

The source is in `src/`: `engine.js` (the cockpit), `kit.js` (the instruments), `extras.js` (guns, crew, rig),
`entry.js`, `bay.js` and `door.js` (boarding), `popout.js`, `data.js` (every table: ships, palettes, slots, weapons). `src/assets.js` is generated.

## Roadmap

- **New window shapes** drawn entirely in code.
- More ships, and a way to define your own.

Ideas beyond these are welcome: open an issue.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: run `npm test` before a pull request, keep the pixel style (fixed
palettes, dither, no smoothing), and keep the engine free of clocks and randomness it does not own.

## Licence

[MIT](LICENSE). Use it in anything, free or commercial; keep the copyright notice.
