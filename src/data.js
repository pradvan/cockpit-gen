// Pure tables: what a cockpit is made of. A game that copies the engine may change these.

/** Module types a ship can fit, in the order the CPU status screen lists them. */
export const MODULES = ["scanner", "cpu", "power_core", "engine", "weapon", "cooling", "mining_laser", "navigation", "cargo", "beam_weapon", "ownship"];
export const MODULE_LABELS = { scanner: "Scanner", cpu: "CPU", power_core: "Power", engine: "Engine", weapon: "Weapon", cooling: "Cooling", mining_laser: "Mining", navigation: "Nav", cargo: "Cargo", beam_weapon: "Beam", ownship: "Own ship" };

/** A module's condition sets its instrument's damage level: 0 works, 1 malfunctions, 2 is destroyed. */
export const CONDITIONS = { new: 0, refurbished: 0, malfunctioning: 1, destroyed: 2 };

/** The cockpits that have art. name is a display name only. */
export const SHIPS = { cockpit1: { name: "Civix" }, cockpit6: { name: "Takoma" }, cockpit4: { name: "Silvrado" }, cockpit5: { name: "Aurum" } };

/** The console's trim stripe, matching each ship's frame colour. */
export const TRIM = { cockpit1: "#9f5f4d", cockpit6: "#5c6d91", cockpit4: "#816962", cockpit5: "#d4ac48" };

/** Housing colour ramps (7 steps, dark to light) and screen phosphors (5 steps). */
export const RAMP = {
  gunmetal: ["#07080a", "#101218", "#191c23", "#242831", "#323743", "#474d5b", "#68707f"], olive: ["#0a0b09", "#13150f", "#1c1f18", "#272b21", "#353a2d", "#4a5040", "#6c735e"],
  charcoal: ["#070707", "#0e0e10", "#161618", "#1f1f22", "#2a2a2e", "#3c3c42", "#58585f"], walnut: ["#0a0706", "#140e0b", "#1f1610", "#2b1f17", "#3a2a1f", "#52402f", "#76604a"],
};
export const PHOS = {
  green: ["#061006", "#0e2612", "#1b4d24", "#35a85a", "#9cf5ae"], amber: ["#100a02", "#2a1a04", "#5a3808", "#e09a28", "#ffe0a0"],
  red: ["#100404", "#2a0808", "#5a1010", "#e04030", "#ffb0a0"], warm: ["#0c0a08", "#24201a", "#4a4234", "#d8c8a0", "#fff4dc"],
};

/**
 * One instrument style per ship; its feel follows the ship's role.
 * con: the centre console (top-front corners x0/x1 at y top, foot corners bx0/bx1, top face back to y back; rake pulls
 * the top face in, chamfer cuts the top corners, curve bows the top edge down at the ends).
 * lay: power [x,y,r], engine/weapon [x,y,r], their switch rows [x,y], cooling [x,y,h], mining [x,y].
 */
export const STYLES = {
  cockpit1: { con: { x0: 128, x1: 271, top: 248, back: 243, rake: 8, bx0: 120, bx1: 279 },
    lay: { power: [200, 273, 19], engine: [152, 263, 10], engineSw: [143, 285], weapon: [248, 263, 10], weaponSw: [240, 285], cooling: [171, 254, 38], mining: [228, 256] },
    name: "civilian", mon: "rake", gm: "gunmetal", ph: "amber", gauge: "round", ring: 2, bezel: ["#eef2f6", "#9aa2ae", "#3e444e"], face: "#0a0a08", tick: ["#ffe0a8", "#a07a40", "#ff4a3a"], needle: ["#ffffff", "#8a8478"], sw: "flick", tipLit: "#ffd070", foot: "chrome", hi: "#ffb030" },
  cockpit6: { con: { x0: 122, x1: 277, top: 238, back: 233, rake: 0, bx0: 122, bx1: 277 },
    lay: { power: [200, 258, 20], engine: [150, 264, 13], engineSw: [178, 289], weapon: [250, 264, 13], weaponSw: [200, 289], cooling: [171, 250, 40], mining: [228, 252] },
    name: "utility", mon: "box", gm: "olive", ph: "green", gauge: "square", ring: 1, bezel: ["#8a9078", "#5a604c", "#1a1c16"], face: "#0a0c0a", tick: ["#d8f0dc", "#6aa878", "#ff4a3a"], needle: ["#ffe8a0", "#6a6250"], sw: "rocker", tipLit: "#3cdc64", foot: "hazard", rivets: true, hi: "#3cdc64" },
  cockpit4: { con: { x0: 140, x1: 259, top: 246, back: 239, rake: 11, bx0: 124, bx1: 275, chamfer: 9 },
    lay: { power: [200, 274, 16], engine: [161, 263, 9], engineSw: [147, 288], weapon: [239, 263, 9], weaponSw: [233, 288], cooling: [178, 258, 34], mining: [221, 258] },
    name: "military", mon: "hood", gm: "charcoal", ph: "red", gauge: "round", ring: 1, bezel: ["#58585f", "#3c3c42", "#070707"], face: "#080606", tick: ["#ff7060", "#8a2a20", "#ffd0a0"], needle: ["#ff9070", "#5a3a30"], sw: "covered", tipLit: "#ff6040", foot: "red", hood: true, hi: "#ff5040" },
  cockpit5: { con: { x0: 116, x1: 283, top: 250, back: 244, rake: 6, bx0: 112, bx1: 287, curve: 8 },
    lay: { power: [200, 272, 18], engine: [150, 268, 11], engineSw: [141, 290], weapon: [250, 268, 11], weaponSw: [242, 290], cooling: [174, 256, 36], mining: [224, 258] },
    name: "luxury", mon: "tv", gm: "walnut", ph: "warm", gauge: "round", ring: 2, bezel: ["#f6dc90", "#c09a48", "#5a3e14"], face: "#d8ccaa", tick: ["#1a1410", "#5a4a38", "#b02010"], needle: ["#1a1410", "#1a1410"], sw: "flick", tipLit: "#ffe0a0", foot: "brass", printed: true, hi: "#ffd890" },
};

/**
 * Side monitor shapes: four corners each (left monitor, outer edge first); the right monitor is the mirror.
 * face / scr: top-outer, top-inner, bottom-inner, bottom-outer. top: the lit top face. side: the inner side face, if it shows.
 */
export const MON_STYLES = {
  turn: { label: "Turned in", face: [[2, 216], [100, 234], [100, 300], [2, 300]], scr: [[8, 224], [93, 238], [93, 286], [8, 290]], top: [[2, 216], [100, 234], [104, 230], [8, 210]], side: [[100, 234], [104, 230], [104, 300], [100, 300]] },
  rake: { label: "Raked back", face: [[9, 222], [93, 222], [100, 300], [2, 300]], scr: [[15, 229], [87, 229], [92, 289], [10, 289]], top: [[9, 222], [93, 222], [90, 217], [12, 217]] },
  box: { label: "Flat box", face: [[2, 224], [94, 224], [94, 300], [2, 300]], scr: [[9, 231], [87, 231], [87, 291], [9, 291]], top: [[2, 224], [94, 224], [100, 218], [8, 218]], side: [[94, 224], [100, 218], [100, 300], [94, 300]] },
  tv: { label: "Rounded", face: [[9, 222], [93, 222], [100, 300], [2, 300]], scr: [[15, 229], [87, 229], [92, 289], [10, 289]], top: [[9, 222], [93, 222], [90, 217], [12, 217]], round: true },
  hood: { label: "Hooded", face: [[4, 226], [96, 226], [100, 300], [2, 300]], scr: [[12, 236], [88, 236], [91, 290], [9, 290]], top: [[4, 226], [96, 226], [93, 216], [7, 216]], hood: true },
};

/** Lamp colours: [unlit lens, lit, hot centre]. */
export const LAMP = { g: ["#0f2414", "#3cdc64", "#c8ffd4"], a: ["#2a1c06", "#ffb030", "#fff0c0"], r: ["#2a0a08", "#ff3a2a", "#ffd0c8"], b: ["#0a1430", "#4a8cff", "#d0e0ff"] };

/** The overhead lamp strip [x, y, w, h] and the strut warning lamps [x, y, "v"|"h"] per ship. */
export const OVERHEAD = { cockpit1: [150, 1, 100, 9], cockpit6: [146, 2, 108, 10], cockpit4: [150, 0, 100, 11], cockpit5: [150, 0, 100, 10] };
export const STRUTS = { cockpit1: [[57, 112, "v"], [343, 112, "v"]], cockpit5: [[76, 132, "v"], [324, 132, "v"]], cockpit6: [[22, 120, "h"], [354, 120, "h"]] };

/** Our own gun muzzles and the cutter's nose emitter per ship, when the measured ones (the lowest open glass either side) will not do. */
export const MOUNTS = {};

/** What each kind of hit does: hull lost when the cockpit owns its hull, weight against the pane, shake. */
export const WEAPONS = { bullet: { dmg: 0.03, w: 1, shake: 2 }, laser: { dmg: 0.04, w: 1, shake: 2 }, missile: { dmg: 0.1, w: 3, shake: 7 }, collision: { dmg: 0.06, w: 2, shake: 5 },
  // light knocks (a crate, a glancing pass): a pit or a scratch, a small kick, never breaks an instrument; many still craze a pane
  chip: { dmg: 0.006, w: 0.3, shake: 1 }, scrape: { dmg: 0.004, w: 0.25, shake: 1 } };

/** The size of the picture a game draws for a monitor (it is then mapped onto the angled glass). */
export const SCREEN_W = 88, SCREEN_H = 56;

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
  },
  frame: {
    bullet: [["gouge", 20], ["ricochet", 15], ["dimple", 10], ["hole", 20], ["burst", 15], ["wired", 20]],
    laser: [["scorch", 3], ["gash", 3], ["blister", 2]],
    missile: [["torn", 3], ["petals", 2], ["panel", 2]],
    collision: [["dent", 3], ["buckle", 2], ["crumple", 2]],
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
 * with blue sparks. A module fire takes its module's fuel (MODULE_FUEL); fire() with no module burns "classic".
 */
export const FUELS = {
  classic: { pal: FIREPAL, smoke: 1 },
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

// ---------- the kit layout (createCockpit({ layout: "kit" })) ----------

/**
 * Each ship's own colour ramps (dark to light), the same ones cockpits.cjs paints the frame with: hull H, frame FR,
 * steel S. The kit housings are painted from these so they match the frame. body / bez / bolt name the ramp used for
 * housing faces, bezels and fasteners; paint is the label paint; face / tick / needle the dial; guard the power guard's
 * stripes; arm the master arm guard [dark, mid, light]; ph the screen phosphor; hood: screens wear a sun hood.
 */
export const KIT_STYLE = {
  cockpit1: { name: "civilian", bolt: "rivet", paint: "#ffc070", ph: "amber", face: "#0c0a0b", tick: "#ffd8a0", red: "#ff4a3a", needle: "#ffffff", guard: ["#f0b828", "#201810"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "a",
    H: ["#0a0706", "#140e0c", "#1e1512", "#2a1d19", "#382722", "#48332c", "#5e443a"], FR: ["#13080d", "#2e1510", "#47221a", "#79463b", "#9f5f4d", "#c49186", "#ecc8b8"],
    S: ["#120f10", "#221d1f", "#3a3336", "#5b5256", "#7a7173", "#9c9596", "#d4cfd0"], body: "S", bez: "S", knob: "H" },
  cockpit6: { name: "utility", bolt: "hex", rivets: true, paint: "#d8f0dc", ph: "green", face: "#0a0c0a", tick: "#c8f0d0", red: "#ff4a3a", needle: "#ffe8a0", guard: ["#e8b020", "#14161c"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "g",
    H: ["#06070b", "#0d0f15", "#14171f", "#1c202b", "#262b38", "#323848", "#434a5e"], FR: ["#0b0d14", "#1e2638", "#34405a", "#4a5a7c", "#5c6d91", "#8494b6", "#c4cfe6"],
    S: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"], body: "S", bez: "FR", knob: "H" },
  cockpit4: { name: "military", bolt: "hex", hood: true, paint: "#e8dcd0", ph: "red", face: "#080606", tick: "#ff8070", red: "#ffd0a0", needle: "#ff9070", guard: ["#e89a20", "#0b090a"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "r",
    H: ["#050506", "#0b090a", "#111112", "#191a1b", "#212121", "#2c2a29", "#3a3634"], FR: ["#0b090a", "#2a201c", "#56443b", "#6f5951", "#816962", "#98857b", "#c9b9ad"],
    S: ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#585858", "#716865", "#9a9290"], body: "M", bez: "FR", knob: "H" },
  cockpit5: { name: "luxury", bolt: "hex", paint: "#f4dc90", ph: "warm", face: "#d8ccaa", printed: true, tick: "#1a1410", red: "#b02010", needle: "#1a1410", guard: ["#f4dc90", "#1a1410"], arm: ["#5a0c08", "#a82218", "#e86048"], lamp: "a",
    H: ["#05060a", "#0a0c13", "#10131c", "#171b26", "#1f2532", "#2a3140", "#384154"], FR: ["#0a0c10", "#1c2228", "#2e3842", "#46525e", "#5e6c78", "#8a98a4", "#cfd8de"],
    S: ["#140f06", "#2c210c", "#4e3a14", "#7a5a1e", "#a8822c", "#d4ac48", "#f4dc90"], body: "FR", bez: "S", knob: "FR" },
};

/** The caution panel's lamps, in grid order (two rows of four). */
export const CAUTIONS = ["FIRE", "BREACH", "HULL", "AIR", "ENGINE", "WEAPONS", "POLICE", "LOCK"];

/**
 * The kit slots per ship: where each module sits, measured from the glass masks so that overhead and strut modules sit
 * on the frame (the console, the radar and the corner monitors stand in front of the lower glass like the classic
 * console does). kind picks the drawing; v = the narrow upright version; mod = the module that feeds it (null = a
 * part of the ship). Every ship shares the bottom row: target monitor, console with stick, range knob, radar, switch
 * bank, throttle, own-ship monitor.
 */
const BOTTOM = (wing) => [
  { id: "console", mod: null, kind: "console", x: 86, y: 238, w: 228, h: 62, mount: "console" },
  { id: "target", mod: "cpu", kind: "mfd", x: 2, y: 226, w: 82, h: 74, mount: "corner-l" },
  { id: "ownship", mod: "ownship", kind: "mfd", x: 316, y: 226, w: 82, h: 74, mount: "corner-r" },
  { id: "radar", mod: "scanner", kind: "radar", x: 160, y: 206, w: 80, h: 76, mount: "console" },
  { id: "range", mod: "scanner", kind: "range", x: 132, y: 236, w: 26, h: 34, mount: "console" },
  { id: "stick", mod: null, kind: "stick", x: 104, y: 232, w: 26, h: 66, mount: "console" },
  { id: "switches", mod: null, kind: "switchbank", x: 160, y: 282, w: 80, h: 18, mount: "console" },
  { id: "throttle", mod: "engine", kind: "throttle", x: 244, y: 228, w: 22, h: 70, mount: "console" },
  { id: "cooling", mod: "cooling", kind: "cooling", x: 89, y: 244, w: 12, h: 52, mount: "console" },
  { id: "mining", mod: "mining_laser", kind: "mining", x: 133, y: 273, w: 24, h: 24, mount: "console" },
  ...(wing ? [{ id: "weapons", mod: "weapon", kind: "weapons", v: true, x: 266, y: 228, w: 48, h: 72, mount: "console" }] : [{ id: "grille", mod: null, kind: "grille", x: 271, y: 246, w: 41, h: 50, mount: "console" }]),
];
export const KIT = {
  cockpit1: [
    { id: "caution", mod: null, kind: "caution", x: 139, y: 3, w: 121, h: 25, mount: "overhead" },
    { id: "power", mod: "power_core", kind: "power", v: true, x: 47, y: 112, w: 30, h: 52, mount: "strut-l" },
    { id: "nav", mod: "navigation", kind: "nav", v: true, x: 324, y: 116, w: 30, h: 42, mount: "strut-r" },
    ...BOTTOM(true)],
  cockpit6: [
    { id: "power", mod: "power_core", kind: "power", x: 30, y: 4, w: 40, h: 28, mount: "overhead" },
    { id: "nav", mod: "navigation", kind: "nav", x: 74, y: 4, w: 44, h: 28, mount: "overhead" },
    { id: "caution", mod: null, kind: "caution", x: 139, y: 4, w: 121, h: 25, mount: "overhead" },
    { id: "weapons", mod: "weapon", kind: "weapons", x: 265, y: 3, w: 92, h: 40, mount: "overhead" },
    ...BOTTOM(false)],
  cockpit4: [
    { id: "power", mod: "power_core", kind: "power", x: 96, y: 3, w: 40, h: 28, mount: "overhead" },
    { id: "caution", mod: null, kind: "caution", x: 139, y: 3, w: 121, h: 25, mount: "overhead" },
    { id: "nav", mod: "navigation", kind: "nav", x: 263, y: 3, w: 42, h: 28, mount: "overhead" },
    ...BOTTOM(true)],
  cockpit5: [
    { id: "power", mod: "power_core", kind: "power", x: 82, y: 8, w: 40, h: 28, mount: "overhead" },
    { id: "caution", mod: null, kind: "caution", x: 139, y: 8, w: 121, h: 25, mount: "overhead" },
    { id: "nav", mod: "navigation", kind: "nav", x: 278, y: 8, w: 44, h: 28, mount: "overhead" },
    ...BOTTOM(true)],
};

/**
 * Boarding (src/entry.js): each ship seen side on at the dock and the way in. Her outline runs tail (u 0) to nose
 * (u 1) as top and bottom edges [u, y]; panes are her canopy glass in [u, v] (v 0 at her top edge, 1 at her bottom);
 * door is how her airlock opens ("plug" pushes in and slides aside, "blast" twin toothed leaves, "iris" blades,
 * "double" two leaves that swing inward); light is the colour of her corridor lamps; haz her warning stripes.
 */
export const ENTRY = {
  cockpit1: { door: "plug", light: "#ffb060", lamps: "wall", haz: ["#1a0e08", "#c8782c", "#f0b070"], bay: "BOARDING 1",
    spine: { u: [0.25, 0.53], h: 8, aft: 8, fore: 12, round: true, vents: 5 }, intake: { u: 0.87, v: 0.72, len: 30, h: 9 },
    top: [[0, 112], [0.06, 96], [0.3, 86], [0.62, 84], [0.8, 92], [0.92, 108], [1, 132]], bot: [[0, 158], [0.08, 172], [0.7, 176], [0.88, 168], [0.97, 152], [1, 140]],
    panes: [[[0.8, 0.1], [0.9, 0.18], [0.96, 0.44], [0.82, 0.46]], [[0.72, 0.12], [0.77, 0.11], [0.77, 0.4], [0.72, 0.4]]],
    parts: [{ c: "FR", p: [[0.03, 0.05], [0.09, -0.42], [0.17, -0.42], [0.21, 0.02]] }] },
  cockpit6: { door: "blast", light: "#cfe6ff", lamps: "strip", haz: ["#1a1206", "#d89a1c", "#f2c040"], bay: "AIRLOCK 2",
    spine: { u: [0.07, 0.27], h: 8, aft: 3, fore: 3, vents: 6 }, intake: { u: 0.85, v: 0.74, len: 32, h: 10 },
    top: [[0, 96], [0.03, 84], [0.72, 82], [0.82, 86], [0.95, 104], [1, 118]], bot: [[0, 182], [0.86, 182], [0.95, 170], [1, 150]],
    panes: [[[0.8, 0.08], [0.86, 0.08], [0.88, 0.24], [0.86, 0.4], [0.8, 0.4], [0.78, 0.24]], [[0.89, 0.14], [0.93, 0.2], [0.95, 0.34], [0.93, 0.46], [0.89, 0.42], [0.9, 0.28]], [[0.68, 0.16], [0.73, 0.16], [0.73, 0.38], [0.68, 0.38]]],
    parts: [{ c: "S", p: [[0.06, 0.96], [0.5, 0.96], [0.48, 1.3], [0.08, 1.3]] }, { c: "S", p: [[0.29, 0.02], [0.3, -0.55], [0.315, -0.55], [0.325, 0.02]] }, { c: "S", p: [[0.5, 0.02], [0.52, -0.12], [0.66, -0.12], [0.68, 0.02]] }] },
  cockpit4: { door: "iris", light: "#ff5a40", lamps: "work", haz: ["#140606", "#b8281c", "#e85040"], bay: "HATCH 7",
    spine: { u: [0.08, 0.28], h: 8, aft: 22, fore: 2, vents: 4 }, intake: { u: 0.8, v: 0.66, len: 30, h: 9 },
    top: [[0, 108], [0.1, 98], [0.55, 96], [0.7, 100], [0.97, 138], [1, 142]], bot: [[0, 176], [0.55, 182], [0.9, 160], [1, 148]],
    panes: [[[0.74, 0.1], [0.92, 0.36], [0.92, 0.44], [0.74, 0.32]], [[0.66, 0.08], [0.72, 0.08], [0.72, 0.18], [0.66, 0.18]]],
    parts: [{ c: "H", p: [[0.28, 0.02], [0.31, -0.3], [0.46, -0.3], [0.49, 0.02]] }, { c: "S", p: [[0.44, -0.2], [0.66, -0.22], [0.66, -0.16], [0.44, -0.12]] }, { c: "H", armour: true, p: [[0, 0.72], [1, 0.72], [1, 1.02], [0, 1.02]] }] },
  cockpit5: { door: "double", light: "#ffd890", lamps: "sconce", haz: ["#140f06", "#a8822c", "#f4dc90"], bay: "SALON",
    spine: { u: [0.24, 0.5], h: 6, aft: 14, fore: 18, round: true, vents: 3 }, intake: { u: 0.88, v: 0.66, len: 26, h: 7 },
    top: [[0, 124], [0.1, 112], [0.6, 106], [0.82, 110], [1, 136]], bot: [[0, 150], [0.2, 160], [0.78, 158], [1, 140]],
    panes: [[[0.84, 0.08], [0.93, 0.14], [0.98, 0.44], [0.86, 0.46]], [[0.56, 0.04], [0.62, 0.04], [0.62, 0.14], [0.56, 0.14]], [[0.65, 0.04], [0.71, 0.04], [0.71, 0.14], [0.65, 0.14]], [[0.74, 0.05], [0.79, 0.06], [0.79, 0.16], [0.74, 0.16]]],
    parts: [{ c: "FR", p: [[0.0, 0.1], [0.05, -1.0], [0.13, -1.0], [0.2, 0.05]] }, { c: "S", p: [[0.3, 0.8], [0.56, 0.8], [0.44, 1.9], [0.22, 1.9]] }] },
};
