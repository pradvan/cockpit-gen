# cockpit-gen

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A pixel art procedural generator for spaceship cockpits that take damage the moment you are hit.** Nineteen ship cockpits, a carrier's bridge and a retro space car, every one with her own windows and her own dash, hand-crafted pixel by pixel and drawn by code: glass that cracks, crazes and blows out, fires that char the frame, oil on the canopy, instruments that fail one by one, a console of real switches and screens that boots from cold, a repair rig that welds it back, and five ways for the ship to end. One file, no dependencies, drop it over any 2D game.

![A cockpit in a fight: guns firing, lasers and missiles landing on the glass, the radar lost, the engine on fire](docs/fight.gif)

**[Try it in your browser](https://radvangames.com/tools/cockpit-gen/lab?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme)**: the cockpit-gen lab, no install. Pick a ship, shoot her glass, set her on fire, blow her up.

**Use it**: copy [`bundle/cockpit.mjs`](bundle/cockpit.mjs) into your game. One file with the art in it, nothing to install, MIT.

```js
import { createCockpit } from "./cockpit.mjs";
const cockpit = createCockpit({ ship: "cockpit6", seed: 1234 });
await cockpit.ready;                      // then every frame: cockpit.update(dtMs), and draw cockpit.canvas over your game
cockpit.hitFrom("missile", Math.PI / 4);  // and she takes it where it lands
```

[![Watch the film: a cockpit is blown apart, runs backwards until she is whole, boots from cold, then nineteen ships, a space car and the bridge of a 275 m carrier under fire](docs/video/launch.jpg)](https://youtu.be/bQJHNc9Rbkg)

Every cockpit in that film is drawn by the kit itself.

One of my open-source pixel art kits: [avatar-gen](https://github.com/pradvan/avatar-gen) makes the people who fly these, [ship-gen](https://github.com/pradvan/ship-gen) draws the same ships from outside and [item-gen](https://github.com/pradvan/item-gen) the guns and gear the crew carry. All of them are on [radvangames.com/tools](https://radvangames.com/tools?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme). Or [play the games made with it](#games-made-with-cockpit-gen).

## Five cockpits

Four warships and a car, each drawn from its own palette and frame style: the copper PC-17 patrol craft, the blue DE-32 destroyer escort with its braced bow window, the FF-37 frigate, the brass PG-27 patrol gunboat, and the HC-5 Hardtop Cruiser, a retro space car. The names are navy-style designations: the type's letters and her length in metres (`SHIPS[k].type` spells it out).

![Each cockpit in turn, lit and flying: the PC-17, the DE-32, the FF-37, the PG-27 and the space car](docs/roll.gif)

![The four ship cockpits](docs/ships.png)

The glass is see-through. The engine draws the cockpit and what happens to it; your game draws its own world behind it.

## Fifteen ship types, each her own cockpit

Every ship type of the fleet has a cockpit of her own, from the 8 m shuttle to the 42 m cruiser, and each is cut like a working vehicle you know: the shuttle is a minibus, the tug a harbour tug with arched windows, the hauler a cab-over truck, the gunship an attack helicopter, the freighter a cargo plane, the destroyer a high speed train, the bulker a combine harvester, the cruiser a battleship's bridge.

![The fifteen ship types, each in her own cockpit](docs/fleet.png)

No two share a dash. Each has what her kind is steered with (a wheel, a yoke, a ship's helm, a cyclic, a side stick), her own throttle (a lever in a slot, a thrust quadrant, an engine telegraph), her own switches and her own housings for the screens, laid out for her windows: a ship with a roof carries instruments overhead, a canopy ship keeps them all in the dash. They take damage, boot from cold, go wide and come apart like the rest.

**The same cockpit, whoever flies her.** A ship's cockpit is her type's, and a side that did not build her repaints it: the same windows and dash in that side's plating and trim.

![One cockpit flown by four sides: the freighter and the tug, each repainted](docs/sides.png)

**The same windows from outside.** `CUTS` is each type's glass as seen from outside, and `COCKPIT_CUTS` the same for the four cockpit ships and the carrier, cut from the very window shapes her cockpit is painted from, so a ship drawn by [ship-gen](https://github.com/pradvan/ship-gen) shows the canopy you sit in.

## A carrier's bridge

Not every cockpit is a canopy. HSC-07 is the 275 m drop carrier of Hardstep (a mech arena), too big to be a ship type, and what she has is a bridge: a glass box at the top of the island on her starboard roof, out over her side. Tall lights under a transom rail, a station and a seat at each, navy-grey steel, amber ink. Her glass is clear all round: what is out there, her own hull with it, is the game's to draw.

![HSC-07's bridge, in the box and wide](docs/kestrel.png)

Her dash is a bridge's. The helm and the plot table stand in the middle with the scope set in the table, the engine telegraph has a board of her four drives beside it, the comms set is at the left hand, and overhead the caution panel is a damage control board with her four decks down its side, a lamp for each.

## Damage where it lands

A hit leaves its mark the instant it lands, where it landed: bullet pits, laser burns, cracks that spread from pane to pane, scuffs from debris. Modules burst in their own fluid (engine oil, coolant, hydraulics) and it runs down the canopy. Fires burn their module's fuel and char the frame, smoke fills the cabin, instruments spark and go dark one by one, and under a quarter hull the edge of your sight pulses red.

![One cockpit clean, after a few laser hits, after a hard fight, and with a pane blown out](docs/damage.png)

## Glass that gives way

A heavy hit blows up on the glass. A pane that has had enough cracks all the way across, then blows out: glass and bigger chunks fly, the air roars out, and the ceiling wires drop.

![A missile bursts on the glass, cracks race across the pane, and it blows out](docs/blowout.gif)

**From a car's window to bulletproof.** Glass comes in four grades, and every ship has the one that suits her: `plain` in the car, the shuttle and the courier, `laminated` in the working ships, `armoured` in the patrol ships, `bulletproof` in the gunship, the cruiser, the FF-37 and the carrier. All of it goes the same way, whole, cracked, crazed, gone, but not as fast: about 11 bullets on one pane for plain, 18 for laminated, 50 for armoured. Bulletproof stops every round and wears the flattened lead; it takes some twenty missiles on one pane to bring it down. Thick glass shows its layers where it meets the frame.

![The four grades of glass, each whole, cracked, crazed and gone](docs/glass.png)

**Damage that fits the ship.** In a fighter the glass is an arm's length away and a hole is big. On a cruiser's bridge the windows stand far off, so the same hole, crack, fire or fallen wire is drawn smaller, and she feels as big as she is. The kit does it from the ship's size; [the numbers](#cockpit-sizes) are yours to set for a cockpit you make.

![The same bullets, beams and missiles in a fighter and on a cruiser's bridge: the marks on the bridge are about half the size](docs/rooms.gif)

## Cold and dark to lit

Every cockpit carries a full console in its frame's own style: a guarded POWER MASTER, a CAUTION panel, NAV, a round RADAR, a yaw stick, a throttle with four notches, two multi-function displays and a WEAPONS panel with a guarded MASTER ARM. Lift the guard, throw the switch, and she boots: a lamp test across the panel, screens rolling in behind a bright line, needles sweeping full scale and back. Your game can paint its own pictures on every screen.

![The guard lifts, the master switch is thrown, and the cockpit boots from dark](docs/boot.gif)

![Power from cold: dark, the lamp test, lit](docs/power.png)

## A crew that mends

Guns flash from mounts measured on each ship's own frame. Broken instruments get brackets and mend bars, and the repair rig rides a rail along the top of the frame to weld them.

![The repair rig welds a broken radar while the mend bars fill](docs/repair.gif)

![Guns, the repair rig and mend bars](docs/crew.png)

## The end of the ship

She does not always go the same way. There are five deaths (core, chain, shear, impact, hulk), and no two explosions are the same: her own plates, girders and guns are thrown out ahead of you in her colours, the panes go one by one, and the cockpit comes apart.

![The end of a ship: blasts walk down her hull, the panes go, and the cockpit breaks up into a field of wreckage](docs/end.gif)

## Wide screens

On a 16:9 monitor, a phone on its side or a 21:9 screen the cockpit fills the width: the 4:3 box stays as it is in the middle and the windows carry on past it on both sides, turning away round your seat. Hits, cracks, fire light, smoke and the ship's end all reach the true edges.

![The four cockpits at 21:9](docs/wide.png)

## A space car

Not every ship is a warship. The HC-5 is a 1950s and 60s classic: seafoam paint, chrome trim, a thick ivory wheel and a brushed steel dash. She has a key, a column gear lever, wipers that clear the scuffs they pass, headlamps and sun visors, and she takes damage like the ships do.

![Driving the space car: key, power, the lever, the wheel, wipers and lamps, the visors, a hit](docs/car.gif)

![The space car](docs/car.png)

She started as a pencil sketch on graph paper, and the code follows the same steps the paper did.

![From graph paper to pixels](docs/car-stages.png)

[![Pencil to pixels: how I draw a game cockpit](docs/video/pencil-to-pixels.jpg)](https://youtu.be/up4gjG9H3jw)

The whole run, from the blank page to the engine, is a [video](https://youtu.be/up4gjG9H3jw), and every one of its 60 steps is in [the news post](https://multipirates.com/news/pencil-to-pixels-retro-space-car?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme).

## Games made with cockpit-gen

These are my own games, and every one runs on this kit. Play one to see what it does in a real game.

| Game | What cockpit-gen does in it | Play |
|---|---|---|
| **[MultiPirates](https://multipirates.com/canopy-down?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme)** | The cockpit you fly the whole game from | Free, in the browser |
| **[Hardstep](https://radvangames.com/hardstep?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme)** | The walkers' cockpits, glass and damage | Early access, in the browser |
| **[Crush Depth: Unknown](https://radvangames.com/crush-depth?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme)** | Its own copy of the engine, turned into the inside of a WW2 submarine | Out now, in the browser |
| **[Long Haul](https://multipirates.com/long-haul?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme)** | The cockpit you trade, mine and fight from | Coming |

More games of mine: [Scrapship](https://multipirates.com/scrapship?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) (a multiplayer space battle), [Deckfire](https://multipirates.com/deckfire/about?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) (a top-down multiplayer shooter), [Tidewar](https://multipirates.com/tidewar/about?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) (a multiplayer strategy game: take the map) and [Landfall](https://multipirates.com/landfall?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) (a strategy game of squads and islands, coming). All of them are on [radvangames.com/games](https://radvangames.com/games?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme).

### See it in the games

This is the engine behind the cockpits in my [MultiPirates](https://multipirates.com/?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) games. Here it is in [MultiPirates](https://multipirates.com/canopy-down?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme), the free game you travel the universe in, from the pilot's seat: the same glass, fires, blowouts and ship's end you get from this repo, with the game drawing its own world behind the glass.

| | | |
|---|---|---|
| [![Making progress on my pixel chaos engine](docs/video/chaos-engine.jpg)](https://youtu.be/xzgldsycZOQ) | [![Glass blowouts](docs/video/blowouts.jpg)](https://youtu.be/0D6kLAgERrs) | [![Rapid unscheduled disassembly](docs/video/deaths.jpg)](https://youtu.be/bB0wBfx56lo) |
| The chaos engine | Glass blowouts | Rapid unscheduled disassembly |

Five seconds in each: MultiPirates the game, Hardstep (a mech arena), and the space car coming apart.

| | | |
|---|---|---|
| ![MultiPirates: chasing a ship down from the cockpit](docs/clip-canopy-down.gif) | ![Hardstep: a mech cockpit, the glass cracked, under laser fire](docs/clip-hardstep.gif) | ![The retro space car cockpit coming apart](docs/clip-space-car.gif) |
| MultiPirates | Hardstep | The space car |

## Why this exists

I have been building these cockpits for about two years. They started life as the view out of the space games I
make at [Rad Van Games](https://radvangames.com/tools/cockpit-gen?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme), and they still are, and every time I came back to them I made them a little better: proper window
shapes, then damage you can see the instant it lands, then fire and smoke and oil, instruments that break one by
one, a full kit of switches, screens and lamps, power that boots up from cold and dark, a crew that mends what
breaks. Slowly it grew into an engine of its own. Every palette, frame shape and rule in it is hand-crafted, pixel by
pixel; the code only draws from them. I make it myself, and Claude helps me build it faster.

Now I want other people to have it. Use it in your game, take it apart, tell me what is missing, and help me keep
improving it. Issues, ideas and pull requests are all welcome (see [Contributing](#contributing)).

Every picture and GIF above the games is rendered by the engine itself: `npm run showcase` makes them again, and `node scripts/film.mjs video <dir>` renders the same scenes as videos.

## Try it

```
git clone https://github.com/pradvan/cockpit-gen.git
cd cockpit-gen
```

Then open `playground.html` (the cockpit-gen lab) straight from disk: the bundle is in the repo, so there is nothing to
install. (`npm install` and `npm run bundle` are for changing `src/`: see [Contributing](#contributing).) Or [try it online](https://radvangames.com/tools/cockpit-gen/lab?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme). Pick a cockpit on the left, pick a weapon under the view and click her glass or
frame to fire there; a click on a switch throws it. The tabs on the right do the rest: **Damage** (hit looks, blowouts,
module bursts, fires, hull, her end), **Systems** (power, energy, what is fitted and how each module stands, save and
load), **Crew** (guns, the cutter, the repair rig) and **Panel** (every switch and caution lamp). The strip over the view
reads her state as it changes. Keys: `1`-`9`, `0` and `-` weapon, `R` repair, `B` blow out, `F` fire, `G` guns, `M` mend.

![The cockpit-gen lab: the bridge of the carrier HSC-07 on the stage, a missile bursting on her glass, every cockpit of the fleet listed on the left](docs/lab.jpg)

## Use it in a game

Copy `bundle/cockpit.mjs` (an ES module) or `bundle/cockpit.js` (a plain script that sets `window.CockpitGen`)
into your game, with `bundle/cockpit.d.ts` for types. That one file holds the engine and the five cockpits above, glass maps and art. The fifteen ship types come in packs
of their own ([below](#the-ship-types)), so a game carries only the ships it flies. Your game does not need to depend on this repo. When you swap in a newer copy, read
[CHANGELOG.md](CHANGELOG.md) first: it says what changed for a game.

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
cockpit.setReadings({ arms: ["plasma", "laser", "shortrack"] }); // what the weapons panel says is fitted
cockpit.setModules({ weapon: "destroyed", cargo: null }); // null = not fitted
cockpit.setDown([1, 0]); // which way is down in the cabin: wires, sparks, debris and drips follow it (nothing = upright)

// and the damage
cockpit.hitFrom("missile", Math.atan2(dy, dx)); // or cockpit.hit("bullet", x, y)
cockpit.hit("chip", x, y); cockpit.hit("scrape", x, y, angle); // light knocks: a pit, a scratch along angle
cockpit.hit("bullet", x, y, angle, { variant: "glance" }); // every mark has several looks (MARK_VARIANTS); omit it and the seed picks
cockpit.hit("plasma", x, y); // or "arc", "flame", "flak", "emp": what the newer weapons leave
cockpit.moduleHit("engine", { variant: "gob" }); // oil, coolant and hydraulic bursts too (FLUID_VARIANTS)
cockpit.fire({ module: "engine" }); // burns its module's fuel: oil (black smoke), electric (blue arcs), chemical (green)
cockpit.hitInstrument("weapon");
cockpit.on("instrument", (e) => console.log(e.module, e.condition));
cockpit.setGrade("bulletproof"); // better glass, as an upgrade: plain, laminated, armoured, bulletproof (null: the ship's own)
cockpit.on("glass", (e) => playSound("tick", e.stage)); // a pane reached its next stage: 1 cracked, 2 crazed; cockpit.glass() has them all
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

### The ship types

Each ship type's cockpit is a pack: `bundle/ships/<type>.mjs` (about 65 KB), or all fifteen in `bundle/fleet.mjs`
(1 MB; `bundle/fleet.js` for a plain script, `window.CockpitGenFleet`). Copy the ones your game flies and add each
with `addShip()`: it returns the ship key to make her with.

```js
import { createCockpit, addShip } from "./cockpit.mjs";
import hauler from "./ships/hauler.mjs";

const cockpit = createCockpit({ ship: addShip(hauler) });            // "hauler", as her maker paints her
await cockpit.ready;

await cockpit.setShip(addShip(hauler, { side: "pirates" }));         // "hauler@pirates": the same cockpit, repainted
```

The types are `shuttle`, `courier`, `tug`, `fighter`, `cutter`, `interceptor`, `hauler`, `gunship`, `freighter`,
`corvette`, `destroyer`, `tanker`, `bulker`, `frigate` and `cruiser` (`FLEET_IDS`; `FLEET[type]` says what each is, and
`after` names the vehicle she is cut like). `side` is a faction's id (`settlers`, `corp`, `pirates`, `cult`, `nomads`,
`independent`) or `police`; a side that built her, or no side, gets her as built. Everything else is the same API: a
type's cockpit has the same controls and screens by the same ids as any other ship, each where her own dash has it, so
read `controls()` and `screenRects()` and do not keep the numbers of another ship.

### A capital ship's bridge

A capital ship is not a ship type and has no side to repaint her: her bridge is a pack that says what she is, added
like any other. `bundle/ships/kestrel.mjs` is HSC-07's (about 70 KB; `bundle/capitals.js` has the bridges for a plain
script, `window.CockpitGenCapitals`).

```js
import { createCockpit, addShip } from "./cockpit.mjs";
import kestrel from "./ships/kestrel.mjs";

const bridge = createCockpit({ ship: addShip(kestrel) });            // "kestrel"
await bridge.ready;
bridge.setReadings({ lamps: { deck2: 2, comms: 1 }, drives: [1, 0.6, 0.6, 0] });   // her hangar deck in trouble, the outrigger drive out
```

She has every control and screen a ship has, by the same ids. Two things are her own: the lamps `deck0` to `deck3`
on the damage control board (bridge, crew, hangar and supply deck: 1 green, 2 amber, 0 dark) and `comms` on the comms
set; and `drives`, how hard each of her four drives is run (left out, each follows the engine).

### A cockpit of your own

A game with craft that are not on the list (a walker, a submarine, a crane) can make its own cockpits with the same
tools and hand them to the same `addShip()`. Draw her windows as a wide mask (720x300, white is glass, the 4:3 box in
columns 160 to 559; `fleet.py` shows how the types' are drawn), then:

```
python prep.py --mask my_wide.png field.json      # the mask's field: distance, normal and pane of every pixel
```

```js
const K = require("./cockpits.cjs");               // the frame painter
const ship = K.cabin("rig", paint, [8, 6, 0.3], 4242); // paint { hull, frame, steel }: seven colours each, dark to light
K.use(ship, field);                                   // field: the JSON prep.py wrote
K.save(K.draw(ship, true), "rig_wide_on.png", { scale: 1 }); K.save(K.draw(ship, false), "rig_wide_off.png", { scale: 1 });
const data = { ...K.glassMap(field, K.OX, K.BOX), wide: K.glassMap(field, 0, K.WIDE) };
```

The pack is those two pictures as data URIs, the glass maps, and what she is:

```js
import { createCockpit, addShip, DASH as D } from "./cockpit.mjs";

const rig = addShip({
  id: "rig", data, art: { wide: { on, off } },
  ship: { name: "Rig", ink: "#40e0a0", trim: "utility" },          // trim: civilian, utility, military or luxury
  paint: { hull, frame, steel, accent },                             // accent: three colours, her hazard stripes
  look: { steer: "yoke", toggle: "rocker" },                         // as a ship type's own fittings
  kit: [D.one(86, D.console(238, 228, 62)), D.one(139, D.caution(2)), ...D.row(4, D.power(4), D.nav(4)),
    ...D.row(7, D.target(238, "tab"), D.weapons(228, true), D.throttle(228, 22, 70), [D.radar(218, 64, "port"), D.switches(282)],
      D.stick(232, 26, 66), [D.range(236), D.mining(273)], D.cooling(244), D.ownship(238, "tab"))],
});
const cockpit = createCockpit({ ship: rig });
```

`DASH` is what the ship types' own dashes are built with: a part per instrument (each takes its y first), `row()` to
stand them side by side and `one()` to place one. She has every instrument a ship has, each where you put it; keep
the ones overhead on her frame, a corner over her glass at most. She is damaged, repaired, saved and ended like any other ship. She
has the one paint: `addShip(pack, { side })` is for the list's types. A bridge's parts are there too: `D.decks(y)`,
`D.comms(y)`, `D.plot(y, w, h)` and `look.throttle: "drives"`. For `layout: "wrap"` she can bring a second cabin,
`wrapped: { data, art, kit: [{ from: 400, kit }, { from: 620, kit }] }`: windows seen from the seat (cut them with
`wraps.cjs`'s `windows()` and `grid()`, paint them with `shell.cjs`) and a dash for each shape of view, where a part may
stand at x < 0 or x >= 400 and take a `slope` toward the seat. And `art.wide.out`, if you give one, is a third picture
(720x300) of what she shows of herself through her glass.

### The space car

**A space car, in pieces.** Not every ship is a warship. The retro space car is a 1950s and 60s classic: seafoam
paint, chrome trim with a row of rivets down each pillar, a thick ivory wheel and a brushed steel instrument panel. It
started as a pencil sketch on graph paper (perspective points, a rough layout, a finer one, then every module drawn as
a cut-out to move around), and the code follows the same steps. It is 480x300, the sketch's own 16:10 frame. Its
window mask is drawn by code, the trim and rivets are painted from that mask's distance field as the ships' frames
are, and every module is its own transparent layer: backdrop, the hood, fender tubes, side mirrors and wipers seen through the glass, frame, dash, the small controls (toggle switches for power and the wipers, the lamp's pull knob, the key in its switch), a big hooded dial behind the wheel (the navigation compass), gauges (engine, fuel, cooling, power),
the scanner with its LONG and SHORT keys, sun visors, rear-view mirror, a column gear lever and the wheel. It carries what the ships' kits carry, in its own dress: the eight cautions as a tell-tale bar overhead between the visors, the target and own-ship screens as two round tubes clamped to the A-pillars, the weapons set where a '51 has its radio, PAUSE, REFIT and REPAIR in the switch row along the foot of the panel, the mining lamp on the scanner and the throttle's four notches by the column (`art/car/`, each piece's box in
`pieces.json`). The view outside is `art/car/sky.png`, a game's own sky.

`node car.cjs --mask` draws the windows; `python prep.py out && node car.cjs out` draws the pieces, the finished
cockpit and the six paper-to-pixel stages into `out/car/` (4x copies in `out/car/4x/`).

**The space car is a cockpit too.** `createCockpit({ ship: "car", width: 480 })` gives you the HC-5 Hardtop Cruiser
with power, damage and instruments as the ships have them. Her home is 16:10: at 480 you see all of her exactly as
drawn; at 4:3 you see her middle 400 columns; wider than 16:10 her doors carry on outward. Her needles, lamps,
caution tiles and the four screens (scanner, the two pillar scopes, the weapons slot) live, boot and break like a
ship's, and a game's screen painters get her screen sizes. Her controls are the kit's, in her dress:

| Control | On the car |
|---|---|
| `masterGuard` | the key (she comes with it in, turned on) |
| `master` | the POWER toggle |
| `throttle` | the column gear lever; the red letter on the 0 S C F plate follows it |
| `stick` | the wheel, 60 degrees each way |
| `range` | the LONG and SHORT keys |
| `selector`, `arm`, `armGuard` | the weapons set: the knob, the ARM toggle under its red guard |
| `pause`, `refit`, `repair` | the toggles in the switch row, with their lamps |
| `wipe` | the wipers: they sweep (with power) and clear the scuffs they pass; event `wipe` |
| `lamp` | the LAMP knob pulled: the headlamps' beams ahead; event `lamps` |
| `visorL`, `visorR` | the sun visors: 1 down (as she is drawn, how she comes), 0 folded up to the roof |

Readings add `fuel` (the FUEL gauge) and `lamps.mining` (the MINE lamp). `getControls()` says where the controls are.
Other cockpits keep the car's controls and show nothing for them.

![The space car alive: lit, her controls thrown, hit, and dark](docs/car-live.png)

`car.cjs` draws every moving part of her at every position (`car-live.cjs` cuts them into rows of frames), so at the
readings she was drawn at she is the same picture to the pixel; a test holds that.

### Wide screens

A cockpit is 300 tall and 400 to 720 wide. Ask for the width when you make it; everything else stays in box
coordinates, so a game written for 4:3 keeps every number it has.

```js
import { createCockpit, viewWidth } from "./cockpit.mjs";

let cockpit = createCockpit({ ship: "cockpit6", width: viewWidth(innerWidth, innerHeight) }); // 400 (4:3) .. 720, steps of 8
canvas.width = cockpit.width * 2; canvas.height = 600; // the game's canvas, as wide as the cockpit

// draw your world cockpit.width wide (the wing glass shows it), then the cockpit over it
ctx.drawImage(cockpit.canvas, 0, 0, canvas.width, canvas.height);

// every x the cockpit takes and gives is a box x: the box starts at cockpit.box.x on its canvas, the wings are x < 0 and x >= 400
const boxX = (canvasX / 2) - cockpit.box.x;
cockpit.hit("bullet", boxX, canvasY / 2);

// the window changed shape: a new cockpit that wide, with the old one's save (marks, fires, panes come along)
const w = viewWidth(innerWidth, innerHeight);
if (w !== cockpit.width) { const s = cockpit.save(); cockpit = createCockpit({ ship: s.ship, width: w }); await cockpit.load(s); }
```

- **The console stays in the box.** `controls()`, `instruments()`, `screenRects()` and `mounts()` are where they were.
- **Pane numbers stay.** A pane keeps its number at every width; wing panes come after the box's.
- **A world that is dear to draw wide:** `wings: "shut"` closes armour shutters over every pane outside the box, so the
  game draws its world no wider than 4:3 and the wings are wall.
- **Upright phones** and screens narrower than 4:3 get the 4:3 box, as before.

### Wrapped round you

By default the instruments stand in the 4:3 middle, however wide the view. `layout: "wrap"` stands them across the whole
view, the outer ones turned toward you. The cabin and its windows are the same.

![Ten of them at 16:9: small ships, then the big ones with a bridge](docs/wrapped.png)

Every ship but the car has it. Her cabin is painted as one structure: a thin frame between each two panes, put together
each ship's own way (rivets, hex bolts, flush screws or a plain weld), and ribs that run on over your head. The small
ships close in round one seat. The big ones, FF-37, the destroyer, the tanker, the bulker, the frigate, the cruiser and
HSC-07, have a bridge: a wall of glass with stations under the windows.

```js
import { createCockpit, viewWidth } from "./cockpit.mjs";

const cockpit = createCockpit({ ship: "cockpit6", layout: "wrap", width: viewWidth(innerWidth, innerHeight) });
cockpit.layout; // "wrap", or "box" for the car and for a cockpit of your own that brings no `wrapped` cabin
```

- **Instruments may stand in the wings**, so read their places from `controls()`, `instruments()` and `screenRects()` for
  the width you made; do not keep numbers from the box. A turned screen has a `slope`; your painter still draws it upright.
- **Everything else is the same**: hits, fires, repairs, power, saves and the end of the ship.
- A ship type and HSC-07 need their ship pack (`addShip`), as for the box. A side's colours (`tug@police`) carry over.

### Cockpit sizes

`cockpitSize(ship)` tells how big a ship's cockpit is; `COCKPIT_SIZES` has the table. It goes by her length, but a big
working ship or warship is flown from a bridge whatever her length, so she is `capital`.

| Size | Ships | Room | Which |
|---|---|---|---|
| `car` | under 7 m | cabin | the space car |
| `light` | 7 to 20 m | canopy | PC-17, shuttle, courier, tug, fighter, cutter, interceptor |
| `medium` | 20 to 30 m | cockpit | PG-27, hauler, gunship, freighter, corvette |
| `heavy` | 30 to 100 m | flight deck | DE-32 |
| `capital` | 100 m and up, and the big types | bridge | FF-37, destroyer, tanker, bulker, frigate, cruiser, HSC-07 |

**Damage is drawn to fit the room.** On a bridge the windows, the ceiling and the crew's stations stand well away from
you, so a bullet hole, a crack, a fallen wire, a spill or a fire there is smaller than in a fighter; your own console is
nearer, so what breaks on it is bigger than that. `COCKPIT_SIZES[size].damage` is `[far, near]`, and `damageScale(ship)`
reads it for a ship: `[1, 1]` for `car` and `light`, `[0.9, 1]` for `medium`, `[0.8, 1]` for `heavy`, `[0.5, 0.75]` for
`capital`. Only the drawing changes: a hit counts for as much as ever. A cockpit of your own takes it from `ship.size` (or
`ship.len`) in its pack. If your game flies a cockpit as another kind of ship, a frigate's as a fighter's, say so:
`createCockpit({ damageSize: { cockpit4: "light" } })`.

![The same bullet, beam and missile hits in a fighter, a DE-32 and a cruiser's bridge](docs/scale.png)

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

![Four ways she goes: core, chain, shear, impact](docs/end.png)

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
ends in a dithered fade to black.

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

![A missile on the glass, the pane giving way, the pane gone](docs/hits.png)

A missile, a ram, a module blown and an instrument destroyed blast with the same explosion kit as the end of the ship:
a missile on a pane blows up just outside the glass, one on the frame or the console inside; a module pops in its own
colour (engine oil, reactor white-blue, hydraulics green); a destroyed instrument crackles. Bullets, lasers, chips and
scrapes stay sparks and marks. At most six at once, one every eight frames, none in a death (it has its own). Each
raises `blast` {x, y, recipe, flavour, size, outside} for a sound. `hitBlasts: false` turns them off.

A game can put its own: `cockpit.blast("burst", x, y, { R: 24, flav: "fuel", outside: true })`. For its own world, the
kit itself is exported: `createBlasts`, `FLAVOURS`, `RECIPE_NAMES`, `RADII`. `node scripts/hit-sheet.mjs out.png` shows
each heavy hit before and after.

### More weapons

![Plasma, an arc, a flame and flak on the glass and the frame, the lights out after an EMP, and the weapons panel with other names on it](docs/arms.png)

Beside bullets, lasers and missiles a cockpit can take five newer hits:

| Hit | What it leaves |
| --- | --- |
| `plasma` | a molten, magenta splash that runs down the glass and cools |
| `arc` | electricity branching over the glass or the plate, in white veins that stay; the lights stutter (not in reduced motion) |
| `flame` | soot, with fire licking at it for a while; on the console it blackens and breaks nothing |
| `flak` | a peppering of small pits, and a small burst |
| `emp` | no mark and no harm: lights and instruments go out for 1.4 seconds, then she boots again. Raises `emp` {x, y, seconds} |

An EMP does not touch your own power switch (`set({ power })`), and a cockpit that is off already shows only its ring. The
rest have three looks each on the glass and on the frame, by `variant` or from the seed.

The weapons panel can say what is fitted: `setReadings({ arms: ["autocannon", "plasma", "longrack"] })` names the first three
places of its selector, `null` gives a place its own word back. A place takes a system's id from `SYSTEMS` or a word of up to
four letters. `SYSTEMS` lists nineteen of them: `{ name, family, colours, label, hit }`, so what strikes her is one
line, `cockpit.hit(SYSTEMS.rail.hit, x, y)`. The space car's words are painted on, hers stay. `node scripts/arms-sheet.mjs out.png
variants` shows every look.

### Pop-out monitors

```js
const pop = createPopout({ ship: "cockpit6", width: cockpit.width }); // a monitor that swings in on arms, in the ship's colours
pop.draw(ctx, { x, y, w, h, from: "left", open: 0.7, content, frame }); // x, y in canvas pixels; frame paces its power lamp
```

![A monitor swung in from the side and one folded down from the frame](docs/monitors.png)

### Before the cockpit: docks, boarding and scenes are the game's

The kit draws the cockpit and what is in it, nothing outside: a dock, a boarding film, a launch or a landing is the
game's own picture. Hand over by power: start her cold (`set({ power: false })`), cut to the cockpit behind the game's
own fade, then `set({ power: true })` (`quick: true` for the short boot) and she wakes. `SHIPS[k]` says what kind of
door and glass each ship has, so a game's scene can match her.

### Performance

The cockpit is 300 tall (400 wide at 4:3, up to 720 on a wide screen) and is meant to stay that size. What a host does
with it decides most of the cost on a phone:

- **Stretch it with CSS, do not scale it with `drawImage`.** Put `cockpit.canvas` in the page (or draw it 1:1 onto your
  own game canvas of the same size) and size that canvas with CSS and `image-rendering: pixelated`. The browser scales it off the
  main thread for nothing. Scaling it yourself onto a canvas of the screen's device pixels costs the frame about 6 ms on
  a mid-range phone, more than the cockpit itself.
- **Draw only when a frame ran.** `update(dt)` returns how many 60 Hz frames it ran. On a 120 Hz screen every other
  call returns 0 and the canvas has not changed: skip your own drawing of it then.
- **A slow frame does not snowball.** When the host falls behind, `update(dt)` catches up to 4 frames, and only the
  last one is drawn.
- **The moments that happen once are spread over frames.** The fireball she goes up in is painted a quarter of a
  frame a tick while she fails, and the glass left in a blown pane is worked out while the pane is still giving way.
- **See its share of your frame.** `cockpit.setPerf({ stats: true })`, then read `cockpit.stats` after `update()`:
  the ms of the last frame and of each part (`step`, `cabin`, `instruments`, `light`, `effects`).
  `setPerf({ cache: false })` turns the kept pictures off to compare (the pixels are the same either way), and
  `setPerf({ lighting: false })` leaves out the cabin light.

`scripts/perf/lab.cjs` measures the bundle in real Chromium as a slowed phone: frame times, canvas calls a frame, a
CPU profile, garbage a frame, the start, and (`once`) every frame of a scene that plays once, such as the end of the
ship or a blowout, with what ran in its worst frames. It needs Playwright, which is not a dependency of this repo: point
`PLAYWRIGHT` at one (`PLAYWRIGHT=/path/to/node_modules/playwright node scripts/perf/lab.cjs bench all 4`). On that
profile (a 4 times slower processor) a clean cockpit costs about 2 ms a frame and a badly damaged, burning one about
8 ms. `test/picture.test.mjs` holds every pixel while the engine is made cheaper: scenes are played for a few hundred
frames and their fingerprints must match the ones on record, with the kept pictures on and off.

## One list with the other kits

The ships are not only this kit's: [ship-gen](https://github.com/pradvan/ship-gen) draws the same ships from
outside (the fifteen types, the four cockpit ships and the carrier), and both take what each ship is from the MultiPirates universe: one small list, kept
in a private repo, that every kit of the family carries a copy of (`src/universe.mjs`, stamped in `src/UNIVERSE-VERSION`). A test holds the
tables here to it, so the PC-17 is the same 17.7 m patrol craft with a plug door in every kit and every game.

`SHIPS[k]` carries what the list says of her: `name`, `type`, `trim`, `hull` (her id in ship-gen), `len`,
`family`, `glass`, `door`, `ink` (the colour of her instruments) and `maker`. The list itself is exported too: `UNIVERSE`, `FACTIONS`, `PLACES`,
`shipOf("FF-37")`, `factionId("merc")`, `whereIs("hangar")`.

## How the art is made

Nothing here is a hand-painted sprite sheet. `cockpits.cjs` draws every cockpit at 720x300 (the wide cockpit) from a
distance field of its window shapes: a fixed palette per ship, ordered (Bayer) dither, light from the top left, bevels,
outlines, cast shadows, glare streaks at the angle each pane sits. The 4:3 cockpit is the middle 400 columns.
`wraps.cjs` has every ship's windows as corner lists and says how her frames are fastened, `shell.cjs` paints the cabin
round them (beams, ribs, the shelf or the bridge), and `cuts.py` lays the same windows (`masks/<ship>_wrap.png`) along a
hull as her glass from outside (`src/cuts.js`). The first cabins, the ones before 0.5.0, are kept in the repo with what
drew them (`wings.py`, `fleet.py`, `capital.cjs`, `art/`; `npm run build:first`); the engine does not use them. The engine paints damage, fire, fluids, instruments and the kit the same way at run
time, and each ship's dash is a table in `src/data.js`: what stands where, and what she is fitted with.

```
npm install
pip install -r requirements.txt
npm run build      # windows -> distance field -> cockpit art -> embedded bundle
npm test           # a fresh build must reproduce art/ pixel for pixel, then the engine tests and the perf budget
```

The source is in `src/`: `engine.js` (the cockpit), `kit.js` (the instruments), `extras.js` (guns, crew, rig),
`annihilate.js` and `palette.js` (the ship's end), `blast.js` (the explosion kit), `popout.js` (the monitors),
`data.js` (every table: ships, palettes, slots, weapons) and `util.js`. `src/assets.js` is generated, and
`src/universe.mjs` is a copy of the shared list: neither is edited here. `car.cjs` and `car-live.cjs` draw the space car.

## Roadmap

What comes next follows what my games need.
Ideas are welcome: open an issue.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). In short: run `npm test` before a pull request, keep the pixel style (fixed
palettes, dither, no smoothing), and keep the engine free of clocks and randomness it does not own.

## If you use it

It is free, for any game or app, free or paid. If cockpit-gen ends up in yours, I would love a shout-out and a link back: in your credits, on your game's page or in its README. Any of these is perfect:

```
Cockpit by cockpit-gen (https://github.com/pradvan/cockpit-gen), by Philip Radvan, Rad Van Games (https://radvangames.com)
```

The licence does not make you do it (it only asks you to keep the copyright notice), but it helps other game makers find the kit, and it helps me keep working on it.

And please show me what you make. Open an issue with a screenshot, or tag [@aiwithphil](https://x.com/aiwithphil) on X. Seeing these in other people's games is the best part of giving them away.

## Who makes this

<img src="docs/philip-radvan.jpg" width="96" height="96" alt="Philip Radvan" align="left">

I'm Philip Radvan. [Rad Van Games](https://radvangames.com/?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) is my game studio, and [MultiPirates](https://multipirates.com/?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme) is the universe most of my games share. I make cockpit-gen for my own games and give it away. More about me, and how to reach me: [radvangames.com/about](https://radvangames.com/about?utm_source=github&utm_medium=referral&utm_campaign=cockpit-gen-readme).

<br clear="left">

## Licence

[MIT](LICENSE), by Philip Radvan. Use it in anything, free or commercial; keep the copyright notice.
