// Pure tables: what a cockpit is made of. A game that copies the engine may change these.

import { COCKPITS as LIST, COCKPIT_PAINT, SHIP_TYPES, TYPE_COCKPITS, FACTIONS as SIDES, cabinPaint, upper } from "./universe.mjs";

/** Module types a ship can fit, in the order the CPU status screen lists them. */
export const MODULES = ["scanner", "cpu", "power_core", "engine", "weapon", "cooling", "mining_laser", "navigation", "cargo", "beam_weapon", "ownship"];
export const MODULE_LABELS = { scanner: "Scanner", cpu: "CPU", power_core: "Power", engine: "Engine", weapon: "Weapon", cooling: "Cooling", mining_laser: "Mining", navigation: "Nav", cargo: "Cargo", beam_weapon: "Beam", ownship: "Own ship" };

/** A module's condition sets its instrument's damage level: 0 works, 1 malfunctions, 2 is destroyed. */
export const CONDITIONS = { new: 0, refurbished: 0, malfunctioning: 1, destroyed: 2 };

/**
 * The cockpits that have art: the shared list's cockpits, four ships and the space car (src/universe.mjs, a copy of
 * universe-gen's bundle, which the ship and avatar kits carry too). craft: "ship" or "car". name: her designation (the
 * type's letters and her length in metres); type spells it out; trim: this cockpit's fit; hull: her hull's id in
 * ship-gen (null for the car); len: metres; family, glass,
 * door: her lines, canopy and airlock; grade: how strong her glass is (GLASS_GRADES); ink: the colour of her instruments; maker: whose lines she has.
 */
export const SHIPS = Object.fromEntries(Object.entries(LIST).map(([k, c]) => [k, { craft: c.craft, name: c.name, type: upper(c.type), trim: c.trim, hull: c.hull, len: c.len, family: c.family, glass: c.glass, grade: c.grade, door: c.door, ink: c.ink, maker: c.maker }]));

/**
 * The ship types, each with a cockpit of her own: as SHIPS has a cockpit, and after, the working vehicle her cockpit is
 * taken from. Her art comes in a pack (addShip), and she is in SHIPS once added.
 */
export const FLEET = Object.fromEntries(Object.entries(SHIP_TYPES).map(([k, t]) => { const c = TYPE_COCKPITS[k], m = SIDES[t.maker];
  return [k, { craft: "ship", name: t.name, type: upper(t.name), trim: c.trim, hull: k, len: t.len, family: m.family, glass: m.glass, grade: t.grade, door: m.door, ink: c.ink, maker: t.maker, after: c.after }]; }));

/** Screen phosphors (5 steps, dark to light). */
export const PHOS = {
  green: ["#061006", "#0e2612", "#1b4d24", "#35a85a", "#9cf5ae"], amber: ["#100a02", "#2a1a04", "#5a3808", "#e09a28", "#ffe0a0"],
  red: ["#100404", "#2a0808", "#5a1010", "#e04030", "#ffb0a0"], warm: ["#0c0a08", "#24201a", "#4a4234", "#d8c8a0", "#fff4dc"],
};

/** A phosphor in an ink of its own (a ship type's screens glow in hers). */
export function phosOf(ink) {
  const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixh = (a, b, t) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
  return [mixh(ink, "#000000", 0.94), mixh(ink, "#000000", 0.84), mixh(ink, "#000000", 0.66), ink, mixh(ink, "#ffffff", 0.6)];
}
for (const k in FLEET) PHOS[k] = phosOf(FLEET[k].ink);

/** Lamp colours: [unlit lens, lit, hot centre]. */
export const LAMP = { g: ["#0f2414", "#3cdc64", "#c8ffd4"], a: ["#2a1c06", "#ffb030", "#fff0c0"], r: ["#2a0a08", "#ff3a2a", "#ffd0c8"], b: ["#0a1430", "#4a8cff", "#d0e0ff"] };

/** Our own gun muzzles and the cutter's nose emitter per ship, when the measured ones (the lowest open glass either side) will not do. */
export const MOUNTS = {};

/** What each kind of hit does: hull lost when the cockpit owns its hull, weight against the pane, shake. */
export const WEAPONS = { bullet: { dmg: 0.03, w: 1, shake: 2 }, laser: { dmg: 0.04, w: 1, shake: 2 }, missile: { dmg: 0.1, w: 3, shake: 7 }, collision: { dmg: 0.06, w: 2, shake: 5 },
  // light knocks (a crate, a glancing pass): a pit or a scratch, a small kick, never breaks an instrument; many still craze a pane
  chip: { dmg: 0.006, w: 0.3, shake: 1 }, scrape: { dmg: 0.004, w: 0.25, shake: 1 },
  // what the newer weapon systems leave: molten plasma, an arc branching over it, soot and fire, a peppering; an EMP marks nothing and puts the lights out
  plasma: { dmg: 0.06, w: 1.6, shake: 3 }, arc: { dmg: 0.035, w: 0.6, shake: 2 }, flame: { dmg: 0.03, w: 0.5, shake: 1 }, flak: { dmg: 0.06, w: 1.5, shake: 4 }, emp: { dmg: 0, w: 0, shake: 1 } };
/**
 * The weapon systems a game can fit, by id: name, family, its light (heart, body, edge), label (what the weapons panel
 * prints for it, four letters at most) and hit (which hit it is when it strikes this cockpit).
 */
const sys = (name, family, colours, label, hit) => ({ name, family, colours, label, hit });
export const SYSTEMS = {
  blaster: sys("Blaster", "energy", ["#fffbe0", "#ffb030", "#b8361a"], "BLST", "laser"),
  scattergun: sys("Scattergun", "ballistic", ["#fff6d8", "#ffc85a", "#a8541e"], "SCAT", "flak"),
  rotary: sys("Rotary Gun", "ballistic", ["#fffbe6", "#ffdc82", "#a8702a"], "ROT", "bullet"),
  autocannon: sys("Autocannon", "ballistic", ["#fff8e0", "#ffc86e", "#a85a1e"], "AUTO", "bullet"),
  flak: sys("Flak Gun", "ballistic", ["#fff4d0", "#ffbe64", "#8a4a22"], "FLAK", "flak"),
  rail: sys("Rail Gun", "ballistic", ["#ffffff", "#bee1ff", "#4a7ac0"], "RAIL", "bullet"),
  mortar: sys("Mortar", "ballistic", ["#fff0c8", "#ffb45a", "#96421a"], "MORT", "missile"),
  laser: sys("Laser", "energy", ["#ffe6dc", "#ff503c", "#96201c"], "LAS", "laser"),
  pulse: sys("Pulse Laser", "energy", ["#e6ffe6", "#6eff82", "#1e8a3c"], "PULS", "laser"),
  heavylaser: sys("Heavy Laser", "energy", ["#fffad7", "#ffc846", "#b0681a"], "HLAS", "laser"),
  arc: sys("Arc Cannon", "energy", ["#f0f8ff", "#78beff", "#2c5cc0"], "ARC", "arc"),
  plasma: sys("Plasma Cannon", "energy", ["#ffe1ff", "#eb78ff", "#7a28b4"], "PLAS", "plasma"),
  flamer: sys("Flamer", "energy", ["#fff2b0", "#ff9632", "#b03414"], "FLAM", "flame"),
  swarm: sys("Swarm Rack", "missile", ["#fff2cc", "#ffaa5a", "#a04a20"], "SWRM", "missile"),
  shortrack: sys("Short Rack", "missile", ["#fff2cc", "#ff8c50", "#9a3a20"], "SRM", "missile"),
  longrack: sys("Long Rack", "missile", ["#fff2cc", "#ffc86e", "#9a5a20"], "LRM", "missile"),
  rockets: sys("Rockets", "missile", ["#fff0c0", "#ffbe64", "#a84a1a"], "RKT", "missile"),
  mine: sys("Mine", "charge", ["#f6ffd8", "#c8ff3d", "#5a7a1a"], "MINE", "missile"),
  emp: sys("EMP", "charge", ["#f4ecff", "#b48bff", "#5a3aa8"], "EMP", "emp"),
};

/** Which share of a grade's `takes` each kind of hit is (GLASS_GRADES, the shared list): a round, a beam, a warhead, a collision, a light knock. */
export const TAKES = { bullet: "shot", laser: "beam", missile: "blast", collision: "ram", chip: "knock", scrape: "knock", plasma: "beam", arc: "beam", flame: "beam", flak: "blast", emp: "knock" };
/**
 * How each grade of glass looks. edge: the lines of its thickness along the frame, outermost first ([r, g, b, a], a pixel
 * each); tint: over the whole pane; shard: how much of a blown pane is
 * left in its frame (1: laminated); split: how many long cracks a cracked pane has; craze: a crazed one's frosted film
 * (fifths of its pixels), how dense its web is and how long its cracks run ([least, more]).
 */
export const GLASS_LOOK = {
  plain: { edge: [], tint: null, shard: 0.7, split: 3, craze: { film: 0, web: 0.5, len: [30, 50] } },
  laminated: { edge: [], tint: null, shard: 1, split: 2, craze: { film: 1, web: 1, len: [10, 25] } },
  armoured: { edge: [[10, 24, 26, 200], [150, 198, 188, 96]], tint: null, shard: 1.4, split: 2, craze: { film: 1, web: 1.3, len: [8, 20] } },
  bulletproof: { edge: [[8, 18, 20, 225], [146, 196, 182, 120], [14, 40, 38, 140], [120, 178, 162, 70]], tint: [70, 130, 110, 14], shard: 1.9, split: 2, craze: { film: 2, web: 1.6, len: [6, 14] } },
};

/**
 * The looks each kind of mark can take, with their weights. A mark picks one from its own seed (so a save regrows it the
 * same); hit(type, x, y, angle, { variant }) asks for one by name. Frame bullets split: 45% glancing
 * (gouge, ricochet, dimple), 35% clean holes (hole, burst), 20% a hole with wires.
 */
export const MARK_VARIANTS = {
  glass: {
    bullet: [["star", 3], ["punch", 2], ["glance", 2], ["burst", 1], ["spall", 2]],
    laser: [["spot", 3], ["slash", 3], ["pulse", 2]],
    missile: [["web", 3], ["bullseye", 2], ["frost", 2]],
    collision: [["run", 3], ["gouge", 2], ["edge", 2], ["fork", 2]],
    plasma: [["splash", 3], ["run", 2], ["trench", 2]],
    arc: [["tree", 3], ["star", 2], ["crawl", 2]],
    flame: [["plume", 3], ["licks", 2], ["wash", 2]],
    flak: [["spray", 3], ["swath", 2], ["close", 2]],
  },
  frame: {
    bullet: [["gouge", 20], ["ricochet", 15], ["dimple", 10], ["hole", 20], ["burst", 15], ["wired", 20]],
    laser: [["scorch", 3], ["gash", 3], ["blister", 2]],
    missile: [["torn", 3], ["petals", 2], ["panel", 2]],
    collision: [["dent", 3], ["buckle", 2], ["crumple", 2]],
    plasma: [["splash", 3], ["run", 2], ["trench", 2]],
    arc: [["tree", 3], ["star", 2], ["crawl", 2]],
    flame: [["plume", 3], ["licks", 2], ["wash", 2]],
    flak: [["spray", 3], ["swath", 2], ["close", 2]],
  },
};

/** The looks each module burst can take (moduleHit(kind, { variant })). The leak stays one slow drip. */
export const FLUID_VARIANTS = {
  engine: [["spray", 3], ["gob", 3], ["spatter", 2]],
  reactor: [["mist", 2], ["jet", 2], ["beads", 1]],
  hydraulics: [["spatter", 2], ["jet", 2], ["mist", 2]],
};

/** A colour ramp of n steps through the given stops (index 0 stays empty, like FIREPAL). */
const ramp = (stops, n) => {
  const hex = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16)), c = stops.map(hex), out = [""];
  for (let k = 1; k < n; k++) { const t = ((k - 1) / (n - 2)) * (c.length - 1), a = Math.min(c.length - 2, Math.floor(t)), f = t - a;
    out.push("#" + c[a].map((v, j) => Math.round(v + (c[a + 1][j] - v) * f).toString(16).padStart(2, "0")).join("")); }
  return out;
};

export const FIREPAL = ["","#2a0c08", "#3e1008", "#56160a", "#6e1c0a", "#88240c", "#a02e0e", "#b83c10", "#cc4c12", "#dc5e16", "#e8721c", "#f08624", "#f69a2e", "#faae3a", "#fcc24c", "#fdd464", "#fee484", "#fff2aa", "#fffad8"];
/**
 * What burns. pal: the flame ramp by heat (19 steps), smoke: its puff tone (0 black, 1 grey, 2 pale), arcs: it crackles
 * with blue sparks. A module fire takes its module's fuel (MODULE_FUEL); fire() with no module burns "plain".
 */
export const FUELS = {
  plain: { pal: FIREPAL, smoke: 1 },
  oil: { pal: ramp(["#1c0604", "#4a0e06", "#7a1a08", "#a82c0a", "#cc4410", "#e45e14", "#f07a1c", "#f89428", "#fcae3a", "#fec458"], 19), smoke: 0 },
  electric: { pal: ramp(["#14125a", "#2a3ab8", "#4a74f8", "#7aa8ff", "#b0d0ff", "#e0eeff", "#ffffff", "#ffffff"], 19), smoke: 2, arcs: true },
  chemical: { pal: ramp(["#06140e", "#0c2a18", "#16461e", "#2a6a1c", "#58901c", "#8ab424", "#c0d43c", "#e8ec7c", "#f8fcc0", "#ffffff"], 19), smoke: 2 },
};
export const MODULE_FUEL = { engine: "oil", cooling: "chemical", power_core: "electric", cpu: "electric", scanner: "electric", weapon: "electric", beam_weapon: "electric", navigation: "electric", mining_laser: "electric", ownship: "electric" };

/** Engine oil: core, body, glint, film (the leak keeps these four), then the bursts' amber rim where it is thin, highlight, lighter body. Coolant tints (pick one per burst) and hydraulic red. */
export const OILC = [[18, 13, 9, 235], [40, 30, 18, 215], [140, 126, 100, 230], [30, 22, 14, 90], [116, 72, 26, 215], [222, 194, 140, 235], [60, 42, 22, 228]];
export const COOLANT = [{ mist: [120, 235, 205], bead: [90, 210, 180], hi: [215, 255, 240], film: [70, 190, 160] }, { mist: [120, 196, 255], bead: [80, 160, 235], hi: [220, 240, 255], film: [60, 130, 210] }];
export const HYD = { core: [104, 10, 10, 240], body: [150, 22, 20, 228], rim: [196, 48, 36, 215], hi: [240, 140, 124, 235], mist: [176, 34, 28] };
export const STEEL = [[22, 22, 26, 255], [48, 48, 54, 255], [92, 92, 100, 255], [150, 150, 160, 255], [205, 205, 214, 255]];
export const WIRE = ["#d23a2a", "#e8c030", "#3a7ad8", "#3aa856", "#e8e8e8"];

// ---------- the instruments: modules in slots round the cockpit ----------

/**
 * Each ship's own colour ramps (dark to light), from the shared list's COCKPIT_PAINT as cockpits.cjs paints the frame:
 * hull H, frame FR, steel S. The kit housings are painted from these so they match the frame. body / bez / bolt name the ramp used for
 * housing faces, bezels and fasteners; paint is the label paint; face / tick / needle the dial; guard the power guard's
 * stripes; arm the master arm guard [dark, mid, light]; ph the screen phosphor; hood: screens wear a sun hood; haz the
 * hazard stripes [dark, mid, light] (debris when she dies).
 */
/** The shared list's paint for a cockpit in this kit's keys: H hull, FR frame, S steel, haz the hazard stripes, face the dials. */
const paintOf = (id) => { const p = COCKPIT_PAINT[id]; return { H: p.hull, FR: p.frame, S: p.steel, haz: p.accent, face: p.face }; };
export const KIT_STYLE = {
  cockpit1: { ...paintOf("cockpit1"), name: "civilian", toggle: "rocker", bolt: "rivet", paint: "#ffc070", ph: "amber", tick: "#ffd8a0", red: "#ff4a3a", needle: "#ffffff", guard: ["#f0b828", "#201810"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "a",
    body: "S", bez: "S", knob: "H" },
  cockpit6: { ...paintOf("cockpit6"), name: "utility", steer: "yoke", throttle: "quad", bolt: "hex", rivets: true, paint: "#d8f0dc", ph: "green", tick: "#c8f0d0", red: "#ff4a3a", needle: "#ffe8a0", guard: ["#e8b020", "#14161c"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "g",
    body: "S", bez: "FR", knob: "H" },
  cockpit4: { ...paintOf("cockpit4"), name: "military", steer: "cyclic", toggle: "push", bolt: "hex", hood: true, paint: "#e8dcd0", ph: "red", tick: "#ff8070", red: "#ffd0a0", needle: "#ff9070", guard: ["#e89a20", "#0b090a"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "r",
    body: "M", bez: "FR", knob: "H" },
  cockpit5: { ...paintOf("cockpit5"), name: "luxury", steer: "helm", toggle: "rocker", bolt: "hex", paint: "#f4dc90", ph: "warm", printed: true, tick: "#1a1410", red: "#b02010", needle: "#1a1410", guard: ["#f4dc90", "#1a1410"], arm: ["#5a0c08", "#a82218", "#e86048"], lamp: "a",
    body: "FR", bez: "S", knob: "FR" },
  car: { ...paintOf("car"), name: "civilian", bolt: "rivet", paint: "#f8f2e2", ph: "green", tick: "#e8dec4", red: "#e2503e", needle: "#c02428", guard: ["#c02428", "#2a0808"], arm: ["#5c1012", "#c02428", "#e2503e"], lamp: "g",
    body: "S", bez: "FR", knob: "FR" },
};

/** What a trim's fittings are, whoever painted the cabin. */
const TRIM = {
  civilian: { bolt: "rivet", paint: "#ffc070", tick: "#ffd8a0", red: "#ff4a3a", needle: "#ffffff", guard: ["#f0b828", "#201810"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "a", body: "S", bez: "S", knob: "H" },
  utility: { bolt: "hex", rivets: true, paint: "#d8f0dc", tick: "#c8f0d0", red: "#ff4a3a", needle: "#ffe8a0", guard: ["#e8b020", "#14161c"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "g", body: "S", bez: "FR", knob: "H" },
  military: { bolt: "hex", hood: true, paint: "#e8dcd0", tick: "#ff8070", red: "#ffd0a0", needle: "#ff9070", guard: ["#e89a20", "#0b090a"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "r", body: "M", bez: "FR", knob: "H" },
  luxury: { bolt: "hex", paint: "#f4dc90", printed: true, tick: "#1a1410", red: "#b02010", needle: "#1a1410", guard: ["#f4dc90", "#1a1410"], arm: ["#5a0c08", "#a82218", "#e86048"], lamp: "a", body: "FR", bez: "S", knob: "FR" },
};
/** A ship type's kit style when paint (a side's id, or "police") flies her: the list's cabin paint, her trim's fittings, her own ink and looks. */
export function fleetStyle(k, paint) {
  const p = cabinPaint(k, paint), f = FLEET[k];
  return { H: p.hull, FR: p.frame, S: p.steel, haz: p.accent, face: f.trim === "luxury" ? "#d8ccaa" : p.face, name: f.trim, ...TRIM[f.trim], ph: k, ...(f.trim === "luxury" ? {} : { tick: PHOS[k][4], needle: PHOS[k][4] }), ...(FLEET_LOOK[k] || {}) };
}
/** What tells one type's fittings from another's of her trim. */
export const FLEET_LOOK = {};
/**
 * The kit style of a cockpit that is not on the list (addShip with a pack that has its own ship): paint { hull, frame,
 * steel, accent, face? } as the list's cabin paint has them (ramps dark to light: 7, 7, 7, and 3 for the accent), her
 * trim's fittings, ph (her phosphor's key) and look (as FLEET_LOOK has for a type).
 */
export function customStyle(paint, trim, ph, look) {
  const T = TRIM[trim] || TRIM.utility, lux = trim === "luxury";
  return { H: paint.hull, FR: paint.frame, S: paint.steel, haz: paint.accent, face: lux ? "#d8ccaa" : paint.face || "#0a0c0a", name: TRIM[trim] ? trim : "utility", ...T, ph, ...(lux ? {} : { tick: PHOS[ph][4], needle: PHOS[ph][4] }), ...(look || {}) };
}

/** The caution panel's lamps, in grid order (two rows of four). */
export const CAUTIONS = ["FIRE", "BREACH", "HULL", "AIR", "ENGINE", "WEAPONS", "POLICE", "LOCK"];

/**
 * The kit slots per ship: where each module sits, measured from the glass masks so that overhead and strut modules sit
 * on the frame (the console, the radar and the corner monitors stand in front of the lower glass). kind picks the
 * drawing; v = the narrow upright version; mod = the module that feeds it (null = a
 * part of the ship). Every ship has the same parts (a target monitor, a console with what she is steered with, a range knob, a radar, a switch
 * bank, a throttle, an own-ship monitor), each in a place and a housing of her own: the ships are further down.
 */
export const KIT = {
  // The space car draws its own instruments (car.cjs); these are where they sit, in box x (the car's x - 40), and the
  // face each one shows: c = centre, r = a round face's radius, f = a square face [x, y, w, h].
  car: [
    { id: "caution", mod: null, kind: "car-caution", x: 141, y: 3, w: 112, h: 23, mount: "overhead", f: [149, 5, 95, 17] },
    { id: "target", mod: "cpu", kind: "car-scope", x: 3, y: 144, w: 29, h: 29, mount: "pillar-l", c: [17, 158], r: 11 },
    { id: "ownship", mod: "ownship", kind: "car-scope", x: 371, y: 144, w: 29, h: 29, mount: "pillar-r", c: [385, 158], r: 11 },
    { id: "nav", mod: "navigation", kind: "car-dial", x: 84, y: 190, w: 45, h: 45, mount: "dash", c: [106, 212], r: 17 },
    { id: "radar", mod: "scanner", kind: "car-scanner", x: 167, y: 189, w: 77, h: 81, mount: "dash", f: [173, 197, 65, 45] },
    { id: "range", mod: "scanner", kind: "car-keys", x: 190, y: 253, w: 46, h: 9, mount: "dash" },
    { id: "mining", mod: "mining_laser", kind: "car-lamp", x: 228, y: 242, w: 7, h: 7, mount: "dash", c: [231, 245], r: 2 },
    { id: "rpm", mod: "engine", kind: "car-gauge", x: 255, y: 218, w: 19, h: 19, mount: "dash", c: [264, 227], r: 7 },
    { id: "fuel", mod: "engine", kind: "car-gauge", x: 292, y: 218, w: 19, h: 19, mount: "dash", c: [301, 227], r: 7 },
    { id: "cooling", mod: "cooling", kind: "car-gauge", x: 255, y: 243, w: 19, h: 19, mount: "dash", c: [264, 252], r: 7 },
    { id: "power", mod: "power_core", kind: "car-gauge", x: 292, y: 243, w: 19, h: 19, mount: "dash", c: [301, 252], r: 7 },
    { id: "weapons", mod: "weapon", kind: "car-weapons", x: 327, y: 222, w: 39, h: 51, mount: "dash", f: [331, 226, 19, 6] },
    { id: "stick", mod: null, kind: "car-wheel", x: 33, y: 165, w: 151, h: 135, mount: "column", c: [108, 233] },
    { id: "throttle", mod: "engine", kind: "car-lever", x: 105, y: 197, w: 64, h: 52, mount: "column", c: [132, 222] },
    { id: "switches", mod: null, kind: "car-switches", x: 145, y: 266, w: 168, h: 32, mount: "dash" }],
};

// ---------- the ship types' own instruments ----------
// Each type's dash is her own: what she is steered with, her throttle, her switches, how her screens are housed, and
// where each thing stands. The top of a canopy ship is all glass, so her instruments are in her dash (a shelf from y 206
// and a row under it); a ship with a roof carries some of them overhead, on the frame.
const part = (id, mod, kind, w, h, y, more) => ({ id, mod, kind, w, h, y, mount: y + h <= 110 ? "overhead" : "console", ...more });
const G = {
  console: (y, w, h, n = "") => part("console" + n, null, "console", w, h, y), // n: another desk beside the first ("-l")
  target: (y, look, flip) => part("target", "cpu", "mfd", look === "side" ? 93 : 82, look === "side" ? 58 : look === "tab" ? 62 : 74, y, look ? { look, flip: !!flip } : null),
  ownship: (y, look, flip) => part("ownship", "ownship", "mfd", look === "side" ? 93 : 82, look === "side" ? 58 : look === "tab" ? 62 : 74, y, look ? { look, flip: !!flip } : null),
  radar: (y, d, look) => part("radar", "scanner", "radar", d, d, y, look ? { look } : null),
  range: (y) => part("range", "scanner", "range", 26, 34, y), mining: (y) => part("mining", "mining_laser", "mining", 24, 24, y),
  stick: (y, w, h) => part("stick", null, "stick", w, h, y), throttle: (y, w, h) => part("throttle", "engine", "throttle", w, h, y),
  cooling: (y, h = 52) => part("cooling", "cooling", "cooling", 12, h, y),
  weapons: (y, v) => part("weapons", "weapon", "weapons", v ? 48 : 92, v ? 72 : 40, y, v ? { v: true } : null),
  caution: (y, cols = 4) => part("caution", null, "caution", cols === 4 ? 121 : cols === 2 ? 63 : 237, cols === 4 ? 25 : cols === 2 ? 45 : 15, y, cols === 4 ? null : { cols }),
  power: (y, v) => part("power", "power_core", "power", v ? 30 : 40, v ? 52 : 28, y, v ? { v: true } : null),
  nav: (y, v) => part("nav", "navigation", "nav", v ? 30 : 44, v ? 42 : 28, y, v ? { v: true } : null),
  switches: (y, v) => part("switches", null, "switchbank", v ? 46 : 80, v ? 54 : 18, y, v ? { v: true } : null),
  // a big ship's bridge: the caution panel as a damage control board (her four decks beside the tiles), a comms set, the edge of a plot table
  decks: (y) => part("caution", null, "caution", 103, 45, y, { cols: 2, look: "decks" }),
  comms: (y) => part("comms", null, "comms", 54, 30, y), plot: (y, w, h) => part("plot", null, "plot", w, h, y),
};
/** Stand parts in a row from x, a pixel apart: a number is a wider gap, a list is a column. */
const row = (x, ...items) => { const out = [];
  for (const it of items) { if (typeof it === "number") { x += it; continue; } const col = Array.isArray(it) ? it : [it], w = Math.max(...col.map((c) => c.w));
    for (const c of col) out.push({ ...c, x: x + ((w - c.w) >> 1) }); x += w + 1; }
  return out; };
const one = (x, p) => ({ ...p, x });
/**
 * The dash builders, for a host that lays out a cockpit of its own: a part per instrument (console, target, ownship,
 * radar, range, mining, stick, throttle, cooling, weapons, caution, power, nav, switches, and a bridge's decks, comms and
 * plot: each takes its y first, as the ships below use them), row(x, ...parts) to stand them side by side and one(x, part) to place one.
 */
export const DASH = { ...G, row, one, part };

/** What tells one type's fittings from another's of her trim: steer, throttle, toggle (see kit.js), soft (rounder housings), and any of a style's own keys. */
Object.assign(FLEET_LOOK, {
  shuttle: { steer: "wheel", toggle: "rocker", soft: 2, body: "FR", bez: "S", knob: "H", face: "#e8e0c8", printed: true, tick: "#1a1410", needle: "#b02010" },
  courier: { steer: "yoke", throttle: "quad", rivets: true },
  tug: { steer: "helm", throttle: "telegraph", soft: 1, body: "FR", bez: "FR", face: "#e8dcc0", printed: true, tick: "#1a1410", needle: "#1a1410" },
  fighter: { soft: -1 },
  cutter: { steer: "cyclic", toggle: "push", body: "S", bez: "S" },
  interceptor: { steer: "side", throttle: "quad", toggle: "push", soft: -2 },
  hauler: { steer: "wheel", toggle: "rocker", body: "FR", bez: "S", face: "#e8e0c8", printed: true, tick: "#1a1410", needle: "#b02010" },
  gunship: { steer: "cyclic", soft: -2 },
  freighter: { steer: "yoke", throttle: "quad", body: "S" },
  corvette: { steer: "helm", throttle: "quad", toggle: "push", body: "FR", bez: "S" },
  destroyer: { steer: "side", toggle: "push", soft: 2, body: "S", bez: "S", hood: false },
  tanker: { steer: "helm", throttle: "telegraph", toggle: "rocker", body: "FR", face: "#e8dcc0", printed: true, tick: "#1a1410", needle: "#1a1410" },
  bulker: { steer: "wheel", toggle: "rocker", soft: 3, body: "FR", bez: "S", knob: "H" },
  frigate: { steer: "yoke", throttle: "quad", toggle: "push" },
  cruiser: { steer: "helm", throttle: "telegraph", soft: -2 },
});
for (const k in FLEET) KIT_STYLE[k] = fleetStyle(k);

Object.assign(KIT, {
  // PC-17: her dials on the struts between the round windows; a porthole scope, the stick at the right hand of it
  cockpit1: [one(139, G.caution(3)),
    { id: "power", mod: "power_core", kind: "power", v: true, x: 67, y: 100, w: 30, h: 52, mount: "strut-l" },
    { id: "nav", mod: "navigation", kind: "nav", v: true, x: 302, y: 105, w: 30, h: 42, mount: "strut-r" },
    one(86, G.console(238, 228, 62)), { id: "plinth", mod: null, kind: "panel", x: 164, y: 212, w: 76, h: 30, mount: "console" },
    ...row(7, G.target(238, "tab"), G.weapons(228, true), G.throttle(228, 22, 70), [G.radar(218, 64, "port"), G.switches(282)], G.stick(232, 26, 66), [G.range(236), G.mining(273)], G.cooling(244), G.ownship(238, "tab"))],
  // DE-32: a yoke and a thrust quadrant, screens with their keys down the side, the weapons panel overhead
  cockpit6: [...row(30, G.power(4), 3, G.nav(4)), one(139, G.caution(4)), one(265, G.weapons(3, false)), one(86, G.console(238, 228, 62)),
    ...row(3, G.target(240, "side", true), [G.range(236), G.mining(273)], G.stick(239, 54, 60), [G.radar(206, 76), G.switches(282)], G.throttle(228, 30, 70), G.cooling(244), G.ownship(240, "side"))],
  // FF-37: a cyclic at the right of a hooded scope, the weapons panel at the left hand
  cockpit4: [...row(96, G.power(3), 2, G.caution(3), 2, G.nav(3)), one(86, G.console(238, 228, 62)),
    ...row(7, G.target(226), G.weapons(228, true), G.throttle(228, 22, 70), [G.radar(206, 76, "hood"), G.switches(282)], G.stick(232, 26, 66), [G.range(236), G.mining(273)], G.cooling(244), G.ownship(226))],
  // PG-27: a helm, the range switch up with her dials, brass round everything
  cockpit5: [...row(83, G.range(4), G.power(8), G.caution(8), G.nav(8)), one(86, G.console(238, 228, 62)),
    ...row(1, G.target(226), [G.mining(224), G.cooling(250, 48)], G.throttle(228, 22, 70), [G.radar(206, 76), G.switches(282)], G.stick(238, 54, 60), G.weapons(228, true), G.ownship(226))],
  // a minibus: the wheel at the left, the dials on a shelf over it, the screens along the dash
  shuttle: [one(2, G.console(234, 396, 66)),
    ...row(4, G.power(206), G.nav(206), 40, G.caution(207), 6, G.switches(212)),
    ...row(2, G.stick(239, 58, 60), G.throttle(238, 22, 62), G.cooling(244), [G.range(238), G.mining(274)], G.radar(240, 56), G.target(238, "tab"), G.ownship(238, "tab"), G.weapons(228, true))],
  // a bush plane: a yoke, a thrust quadrant on the pedestal, two dials up in the corners of the roof
  courier: [one(30, G.power(5)), one(326, G.nav(5)), one(50, G.console(234, 300, 66)),
    ...row(140, G.caution(207), 4, G.switches(212)),
    ...row(2, G.weapons(228, true), G.target(238, "tab"), G.stick(239, 54, 60), G.radar(242, 52), G.throttle(238, 30, 62), [G.range(238), G.mining(274)], G.cooling(244), G.ownship(238, "tab"))],
  // a harbour tug: the helm and the engine telegraph in the middle, a hooded scope, a band of instruments over the arches
  tug: [...row(4, G.range(2), G.power(4), G.mining(6)), one(139, G.caution(2)), ...row(270, G.nav(4), G.switches(9)), one(86, G.console(236, 228, 64)),
    ...row(2, G.target(226), G.cooling(244), G.throttle(234, 44, 64), G.stick(238, 62, 62), G.radar(238, 60, "hood"), G.weapons(228, true), G.ownship(226))],
  // a birdcage fighter: the stick between her knees, the scope a porthole bolted to the desk
  fighter: [one(86, G.console(234, 228, 66)),
    ...row(2, G.power(206), G.nav(206), G.mining(208), 4, G.caution(207), 4, G.switches(212)),
    ...row(8, G.target(238, "tab"), 4, G.throttle(236, 22, 64), G.cooling(244), 6, G.radar(238, 62, "port"), 6, G.stick(234, 26, 66), G.range(238), 6, G.ownship(238, "tab"), G.weapons(228, true))],
  // a police helicopter: a narrow pedestal between the chin windows, two dials up in the corners of the roof
  cutter: [one(4, G.power(4)), one(352, G.nav(4)), one(58, G.console(234, 284, 66)), ...row(76, G.caution(207), 6, G.switches(211)),
    one(2, G.weapons(228, true)), ...row(60, G.target(238, "tab"), G.throttle(236, 22, 64), G.stick(234, 26, 66), G.radar(240, 56), G.ownship(238, "tab")), ...row(340, [G.range(238), G.mining(274)], G.cooling(244))],
  // a jet: a short stick at the right hand, the throttles at the left of it, screens with their keys down the side
  interceptor: [one(50, G.console(236, 300, 64)),
    ...row(52, G.power(206), G.nav(206), 8, G.caution(207), 4, G.switches(212)),
    ...row(2, G.weapons(228, true), G.target(242, "side", true), G.radar(238, 62), G.ownship(242, "side"), G.throttle(238, 30, 62), [G.range(238), G.mining(274)], G.cooling(244), G.stick(250, 22, 50))],
  // a cab-over truck: a deep shelf with the weapons panel on it, the wheel, and the right corner left clear for the kerb window
  hauler: [one(2, G.console(234, 352, 66)),
    ...row(4, G.weapons(195, false), G.power(204), G.caution(200), G.nav(204)), one(308, G.switches(196)),
    ...row(2, G.target(238, "tab"), G.stick(239, 58, 60), G.throttle(236, 22, 64), G.cooling(244), [G.range(238), G.mining(274)], G.radar(238, 62), G.ownship(238, "tab"))],
  // an attack helicopter: the cyclic, a hooded scope, the weapons panel at the left hand
  gunship: [one(86, G.console(236, 228, 64)),
    ...row(54, G.caution(207), 3, G.power(206), G.nav(206), 3, G.switches(212), G.mining(208)),
    ...row(2, G.weapons(228, true), G.target(238, "tab"), 4, G.cooling(244), G.stick(234, 26, 66), 6, G.radar(238, 62, "hood"), 6, G.throttle(236, 22, 64), G.range(238), 4, G.ownship(238, "tab"))],
  // a cargo plane: the scope on a pedestal that stands up between the knee windows, dials and warnings in the corners of the roof
  freighter: [one(6, G.power(6)), one(50, G.mining(8)), one(139, G.caution(7)), one(318, G.range(3)), one(348, G.nav(6)), one(86, G.console(236, 228, 64)),
    one(160, G.radar(168, 76)), one(156, G.switches(250)),
    ...row(2, G.target(226), G.stick(239, 54, 60), G.cooling(244)), ...row(237, G.throttle(228, 30, 70), G.weapons(228, true), G.ownship(226))],
  // a patrol boat: everything that is not steering is in the deckhead over the windows
  corvette: [...row(4, G.weapons(6, false), G.power(8), 4, G.caution(6), 4, G.nav(8), G.switches(12)), one(86, G.console(236, 228, 64)),
    ...row(2, G.target(226), G.cooling(244), [G.range(236), G.mining(272)], G.throttle(228, 30, 70), G.stick(240, 56, 58), G.radar(224, 76)), one(316, G.ownship(226))],
  // a high speed train: one long desk, the controller at the right hand, the warnings in a strip over the windshield
  destroyer: [one(82, G.caution(6, 8)), one(3, G.console(203, 96, 60, "-l")), one(307, G.console(206, 90, 60, "-r")), one(2, G.console(236, 396, 64)), ...row(8, G.power(208), G.nav(208)), one(312, G.switches(212)),
    ...row(6, G.target(242, "side", true), G.throttle(236, 22, 64), G.cooling(244), G.radar(238, 62), G.stick(250, 22, 50), [G.range(238), G.mining(274)], G.weapons(228, true), G.ownship(242, "side"))],
  // a supertanker: the helm and the telegraph, a small hooded scope, the rest in the deckhead
  tanker: [...row(4, G.range(3), G.mining(6), G.power(6)), one(139, G.caution(6)), ...row(266, G.nav(6), G.switches(11)), one(98, G.console(236, 220, 64)),
    ...row(2, G.cooling(244), G.target(226), G.weapons(228, true), G.throttle(234, 44, 64), G.stick(238, 62, 62), G.radar(242, 54, "hood"), G.ownship(226))],
  // a combine harvester: the wheel and the throttle at the left, the screens round a porthole scope, the warnings in a strip over the glass
  bulker: [one(30, G.caution(4, 8)), one(300, G.switches(3)), one(2, G.console(202, 74, 60, "-l")), one(296, G.console(202, 52, 60, "-r")), one(2, G.console(234, 396, 66)), one(4, G.power(206)), one(48, G.mining(208)), one(300, G.nav(206)),
    ...row(2, G.stick(239, 58, 60), G.throttle(238, 22, 62), G.target(238, "tab"), G.radar(240, 56, "port"), G.ownship(238, "tab"), G.range(238), G.cooling(244), G.weapons(228, true))],
  // an airliner: the yoke, the thrust levers on the pedestal, a glareshield row over the windshield
  frigate: [...row(96, G.power(4), 2, G.caution(4), 2, G.nav(4), 2, G.switches(8)), one(96, G.console(236, 200, 64)), one(2, G.console(193, 96, 60, "-l")), one(4, G.weapons(196, false)),
    ...row(2, G.target(242, "side", true), G.stick(239, 54, 60), G.radar(226, 72), G.throttle(228, 30, 70), [G.range(236), G.mining(272)], G.cooling(244), G.ownship(242, "side"))],
  // a battleship: an armoured desk, the helm, the telegraph and a hooded scope, the warnings in a strip in the deckhead
  cruiser: [one(82, G.caution(4, 8)), one(0, G.console(202, 115, 60, "-l")), one(300, G.console(202, 100, 60, "-r")), one(86, G.console(236, 228, 64)), ...row(2, G.power(206), G.nav(206), G.mining(208)), one(316, G.switches(212)),
    ...row(1, G.target(238, "tab"), G.throttle(234, 44, 64), G.stick(238, 58, 60), G.radar(244, 52, "hood"), [G.range(206), G.cooling(246, 50)], G.weapons(228, true), G.ownship(238, "tab"))],
});
