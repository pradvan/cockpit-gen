// cockpit-gen (github.com/pradvan/cockpit-gen): copy this file into a game, do not edit it there
var CockpitGen = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.js
  var index_exports = {};
  __export(index_exports, {
    ANNIHILATIONS: () => ANNIHILATIONS,
    CAUTIONS: () => CAUTIONS,
    COCKPITS: () => COCKPITS,
    CONDITIONS: () => CONDITIONS,
    FACTIONS: () => FACTIONS,
    FACTION_ALIAS: () => FACTION_ALIAS,
    FLAVOURS: () => FLAVOURS,
    FLUID_VARIANTS: () => FLUID_VARIANTS,
    FUELS: () => FUELS,
    KIT: () => KIT,
    MARK_VARIANTS: () => MARK_VARIANTS,
    MAX_W: () => MAX_W,
    MODULES: () => MODULES,
    MODULE_FUEL: () => MODULE_FUEL,
    MODULE_LABELS: () => MODULE_LABELS,
    PLACES: () => PLACES,
    RADII: () => RADII,
    RECIPE_NAMES: () => RECIPE_NAMES,
    ROLES: () => ROLES,
    SHIPS: () => SHIPS,
    SHIP_IDS: () => SHIP_IDS,
    SHIP_TYPES: () => SHIP_TYPES,
    UNIVERSE: () => UNIVERSE,
    UNIVERSE_VERSION: () => VERSION,
    WEAPONS: () => WEAPONS,
    createBlasts: () => createBlasts,
    createCockpit: () => createCockpit,
    createPopout: () => createPopout,
    decksIn: () => decksIn,
    factionId: () => factionId,
    factionOf: () => factionOf,
    placesOf: () => placesOf,
    regionOf: () => regionOf,
    shipOf: () => shipOf,
    upper: () => upper,
    viewWidth: () => viewWidth,
    whereIs: () => whereIs
  });

  // src/util.js
  var W = 400;
  var H = 300;
  var MAX_W = 720;
  var W_STEP = 8;
  var snapWidth = (w) => w == null || !(+w > W) ? W : Math.min(MAX_W, Math.round(+w / W_STEP) * W_STEP);
  var viewWidth = (screenW, screenH) => snapWidth(screenH > 0 ? screenW / screenH * H : W);
  var viewOf = (vw) => {
    const OX = (vw - W) / 2;
    return { VW: vw, OX, X0: OX ? -OX : 0, X1: W + OX };
  };
  var mulberry = (a) => () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  var clamp01 = (v) => Math.max(0, Math.min(1, v));
  var hyp = (x, y) => {
    if (x < 0) x = -x;
    if (y < 0) y = -y;
    const max = x > y ? x : y;
    if (max === 0) return 0;
    let n = x / max, sum = n * n, comp = sum - 0 - sum;
    n = y / max;
    const add = n * n - comp, pre = sum + add;
    return Math.sqrt(pre) * max;
  };

  // src/universe.mjs
  var VERSION = 2;
  var FACTIONS = {
    settlers: { name: "Settlers", short: "SET", colour: "#6ecf7a", emblem: "shield and sprout", mark: "leaf", motto: "WE CAME TO BUILD. WE STAY TO KEEP IT.", home: "Settlers Home", family: "round", glass: "bubble", door: "plug" },
    corp: { name: "Corp", short: "CORP", colour: "#3d8fd4", emblem: "hexagon and chevrons", mark: "rank", motto: "EVERY SECTOR IS AN ASSET.", home: "Corp Home", family: "straight", glass: "raked", door: "blast" },
    pirates: { name: "Pirates", short: "PIR", colour: "#c83a48", emblem: "triangle and skull", mark: "sash", motto: "TAKE WHAT FLIES. BURN WHAT DOES NOT.", home: "Pirates Home", family: "round", glass: "bands", door: "iris" },
    cult: { name: "Cult", short: "CULT", colour: "#8a4ec8", emblem: "triangle and eye", mark: "medallion", motto: "THE GATE WATCHES. WE ANSWER.", home: "Cult Home", family: "round", glass: "slit", door: "iris" },
    nomads: { name: "Nomads", short: "NOM", colour: "#d4893a", emblem: "diamond and compass star", mark: "wrap", motto: "NO HOME BUT THE WAY.", home: "Nomads Home", family: "straight", glass: "bomber", door: "blast" },
    independent: { name: "Mercenaries", short: "MERC", colour: "#7a8490", emblem: "square and crossed blades", mark: "patch", motto: "FREEPORT IS OURS. THE REST IS PAY.", home: "Freeport", family: "straight", glass: "plain", door: "double" }
  };
  var FACTION_ALIAS = { merc: "independent", mercenaries: "independent" };
  var LIVERIES = {
    police: { name: "Police", short: "POL", colour: "#1e5aff", base: "corp" }
  };
  var ROLES = { trade: "Merchant", war: "Warship", law: "Patrol" };
  var GLASS = ["bubble", "raked", "plain", "bands", "slit", "bomber", "wrap"];
  var DOORS = ["plug", "blast", "iris", "double", "hinged"];
  var FAMILIES = ["round", "straight"];
  var TRIMS = ["civilian", "utility", "military", "luxury"];
  var ROOMS = {
    bridge: { name: "Bridge", label: "BRIDGE", crewed: true },
    reactor: { name: "Reactor", label: "REACTOR", crewed: false },
    engine: { name: "Engine", label: "ENGINE", crewed: false },
    weapons: { name: "Weapons", label: "GUNS", crewed: true },
    fuel: { name: "Fuel", label: "FUEL", crewed: false },
    cargo: { name: "Cargo", label: "CARGO", crewed: false },
    crew: { name: "Crew", label: "CREW", crewed: true }
  };
  var COCKPITS = {
    cockpit1: { name: "PC-17", type: "Patrol Craft", trim: "civilian", hull: "civix", len: 17.7, family: "round", glass: "bubble", door: "plug", ink: "#ffb030", role: "war", maker: "settlers", field: ["settlers", "independent"] },
    cockpit6: { name: "DE-32", type: "Destroyer Escort", trim: "utility", hull: "takoma", len: 32.3, family: "straight", glass: "bomber", door: "blast", ink: "#3cdc64", role: "war", maker: "nomads", field: ["nomads", "settlers"] },
    cockpit4: { name: "FF-37", type: "Frigate", trim: "military", hull: "silvrado", len: 37.4, family: "round", glass: "bands", door: "iris", ink: "#ff5040", role: "war", maker: "pirates", field: ["pirates", "cult"] },
    cockpit5: { name: "PG-27", type: "Patrol Gunboat", trim: "luxury", hull: "aurum", len: 27.4, family: "straight", glass: "raked", door: "double", ink: "#ffd890", role: "war", maker: "corp", field: ["corp", "independent"] },
    car: { name: "HC-5", type: "Hardtop Cruiser", trim: "civilian", hull: "hardtop", len: 5.4, family: "round", glass: "wrap", door: "hinged", ink: "#22b0a4", role: "trade", maker: "settlers", field: ["settlers", "independent"] }
  };
  var SHIP_TYPES = {
    shuttle: { name: "Shuttle", len: 8, role: "trade", maker: "settlers", field: ["settlers", "independent"] },
    courier: { name: "Courier", len: 10, role: "trade", maker: "nomads", field: ["nomads", "independent"] },
    tug: { name: "Tug", len: 13, role: "trade", maker: "pirates", field: ["pirates", "nomads"] },
    fighter: { name: "Fighter", len: 15, role: "war", maker: "pirates", field: ["pirates", "cult", "corp"] },
    cutter: { name: "Cutter", len: 15, role: "law", maker: "corp", field: ["corp"], livery: "police" },
    interceptor: { name: "Interceptor", len: 19, role: "law", maker: "corp", field: ["corp"], livery: "police" },
    hauler: { name: "Hauler", len: 20, role: "trade", maker: "pirates", field: ["pirates", "nomads", "settlers"] },
    gunship: { name: "Gunship", len: 21, role: "war", maker: "pirates", field: ["pirates", "corp", "cult"] },
    freighter: { name: "Freighter", len: 26, role: "trade", maker: "nomads", field: ["nomads", "settlers"] },
    corvette: { name: "Corvette", len: 27, role: "war", maker: "corp", field: ["corp", "cult"] },
    destroyer: { name: "Destroyer", len: 30, role: "war", maker: "corp", field: ["corp", "cult"] },
    tanker: { name: "Tanker", len: 30, role: "trade", maker: "nomads", field: ["nomads", "corp"] },
    bulker: { name: "Bulker", len: 33, role: "trade", maker: "settlers", field: ["settlers", "nomads"] },
    frigate: { name: "Frigate", len: 35, role: "war", maker: "corp", field: ["corp", "cult"] },
    cruiser: { name: "Cruiser", len: 42, role: "war", maker: "cult", field: ["cult", "corp"] }
  };
  var SHIP_IDS = [...Object.keys(SHIP_TYPES), ...Object.keys(COCKPITS)];
  var PLACE_KINDS = ["region", "station", "planet", "deck"];
  var PLACES = {
    // the regions of space
    deep: { name: "Open Space", kind: "region", in: null, owner: null, about: "Empty space between the lanes." },
    lane: { name: "Shipping Lane", kind: "region", in: null, owner: null, about: "Traffic, advertising boards and the law." },
    belt: { name: "Asteroid Belt", kind: "region", in: null, owner: null, about: "Rock and ore, and the mines cut into it." },
    yard: { name: "Scrapyard", kind: "region", in: null, owner: null, about: "Dead ships waiting for the breakers." },
    depot: { name: "Fuel Depot", kind: "region", in: null, owner: null, about: "Tank farms adrift: one spark sets off the lot." },
    field: { name: "Minefield", kind: "region", in: null, owner: null, about: "Mines left over from an old war." },
    // the station and the planets
    freeport: { name: "Freeport", kind: "station", in: "lane", owner: "independent", about: "The mercenaries' port on the lane, open to anyone who pays the berth." },
    dust: { name: "Dust", kind: "planet", in: null, owner: null, about: "A desert world of ore camps under a hard sun." },
    frost: { name: "Frost", kind: "planet", in: null, owner: null, about: "An ice world: stations in the polar dusk." },
    // the decks: aboard Freeport
    hangar: { name: "Hangar Bay", kind: "deck", in: "freeport", owner: null, about: "Freeport's dock, where every ship is boarded." },
    arrivals: { name: "Arrivals Hall", kind: "deck", in: "freeport", owner: null, about: "Freeport's passenger hall." },
    admin: { name: "Admin Deck", kind: "deck", in: "freeport", owner: null, about: "Freeport's offices, over the long drop." },
    brig: { name: "The Brig", kind: "deck", in: "freeport", owner: null, about: "Freeport's cells." },
    // the decks: out in the regions
    boarding: { name: "Boarding Action", kind: "deck", in: "lane", owner: null, ships: ["cockpit4", "cockpit6"], about: "Two ships alongside in the lane, joined by airlock tubes." },
    shipbreakers: { name: "Shipbreakers", kind: "deck", in: "yard", owner: null, about: "A hulk in the scrapyard, half stripped." },
    tankfarm: { name: "Tank Farm", kind: "deck", in: "depot", owner: null, about: "The tank deck of a fuel depot." },
    rockmine: { name: "Rock Mine", kind: "deck", in: "belt", owner: null, about: "A mine cut into a rock of the belt." },
    // the decks: on the planets
    dustworks: { name: "Dustworks", kind: "deck", in: "dust", owner: null, about: "A mining camp on Dust." },
    icestation: { name: "Ice Station", kind: "deck", in: "frost", owner: null, about: "A station on Frost." }
  };
  var upper = (name) => String(name).toUpperCase();
  function factionId(key) {
    const k = String(key || "").toLowerCase();
    return Object.prototype.hasOwnProperty.call(FACTIONS, k) ? k : Object.prototype.hasOwnProperty.call(FACTION_ALIAS, k) ? FACTION_ALIAS[k] : null;
  }
  function factionOf(key) {
    const id = factionId(key);
    return id ? { id, ...FACTIONS[id] } : null;
  }
  function shipOf(key) {
    const k = String(key || "");
    const low = k.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(SHIP_TYPES, low)) return { id: low, kind: "type", ...SHIP_TYPES[low] };
    for (const id of Object.keys(COCKPITS)) {
      const c = COCKPITS[id];
      if (id === low || c.hull === low || c.name.toLowerCase() === low) return { id, kind: "cockpit", ...c };
    }
    return null;
  }
  var placesOf = (kind) => Object.keys(PLACES).filter((id) => PLACES[id].kind === kind);
  var decksIn = (place) => Object.keys(PLACES).filter((id) => PLACES[id].kind === "deck" && PLACES[id].in === place);
  function whereIs(place) {
    const out = [];
    for (let id = place; id && PLACES[id] && !out.includes(id); id = PLACES[id].in) out.push(id);
    return out;
  }
  function regionOf(place) {
    const id = whereIs(place).find((p) => PLACES[p].kind === "region");
    return id || null;
  }
  var UNIVERSE = { VERSION, FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, SHIP_TYPES, SHIP_IDS, PLACE_KINDS, PLACES };

  // src/data.js
  var MODULES = ["scanner", "cpu", "power_core", "engine", "weapon", "cooling", "mining_laser", "navigation", "cargo", "beam_weapon", "ownship"];
  var MODULE_LABELS = { scanner: "Scanner", cpu: "CPU", power_core: "Power", engine: "Engine", weapon: "Weapon", cooling: "Cooling", mining_laser: "Mining", navigation: "Nav", cargo: "Cargo", beam_weapon: "Beam", ownship: "Own ship" };
  var CONDITIONS = { new: 0, refurbished: 0, malfunctioning: 1, destroyed: 2 };
  var SHIPS = Object.fromEntries(Object.entries(COCKPITS).map(([k, c]) => [k, { name: c.name, type: upper(c.type), trim: c.trim, hull: c.hull, len: c.len, family: c.family, glass: c.glass, door: c.door, ink: c.ink, maker: c.maker }]));
  var PHOS = {
    green: ["#061006", "#0e2612", "#1b4d24", "#35a85a", "#9cf5ae"],
    amber: ["#100a02", "#2a1a04", "#5a3808", "#e09a28", "#ffe0a0"],
    red: ["#100404", "#2a0808", "#5a1010", "#e04030", "#ffb0a0"],
    warm: ["#0c0a08", "#24201a", "#4a4234", "#d8c8a0", "#fff4dc"]
  };
  var LAMP = { g: ["#0f2414", "#3cdc64", "#c8ffd4"], a: ["#2a1c06", "#ffb030", "#fff0c0"], r: ["#2a0a08", "#ff3a2a", "#ffd0c8"], b: ["#0a1430", "#4a8cff", "#d0e0ff"] };
  var MOUNTS = {};
  var WEAPONS = {
    bullet: { dmg: 0.03, w: 1, shake: 2 },
    laser: { dmg: 0.04, w: 1, shake: 2 },
    missile: { dmg: 0.1, w: 3, shake: 7 },
    collision: { dmg: 0.06, w: 2, shake: 5 },
    // light knocks (a crate, a glancing pass): a pit or a scratch, a small kick, never breaks an instrument; many still craze a pane
    chip: { dmg: 6e-3, w: 0.3, shake: 1 },
    scrape: { dmg: 4e-3, w: 0.25, shake: 1 }
  };
  var MARK_VARIANTS = {
    glass: {
      bullet: [["star", 3], ["punch", 2], ["glance", 2], ["burst", 1], ["spall", 2]],
      laser: [["spot", 3], ["slash", 3], ["pulse", 2]],
      missile: [["web", 3], ["bullseye", 2], ["frost", 2]],
      collision: [["run", 3], ["gouge", 2], ["edge", 2], ["fork", 2]]
    },
    frame: {
      bullet: [["gouge", 20], ["ricochet", 15], ["dimple", 10], ["hole", 20], ["burst", 15], ["wired", 20]],
      laser: [["scorch", 3], ["gash", 3], ["blister", 2]],
      missile: [["torn", 3], ["petals", 2], ["panel", 2]],
      collision: [["dent", 3], ["buckle", 2], ["crumple", 2]]
    }
  };
  var FLUID_VARIANTS = {
    engine: [["spray", 3], ["gob", 3], ["spatter", 2]],
    reactor: [["mist", 2], ["jet", 2], ["beads", 1]],
    hydraulics: [["spatter", 2], ["jet", 2], ["mist", 2]]
  };
  var ramp = (stops, n) => {
    const hex3 = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16)), c = stops.map(hex3), out = [""];
    for (let k = 1; k < n; k++) {
      const t = (k - 1) / (n - 2) * (c.length - 1), a = Math.min(c.length - 2, Math.floor(t)), f = t - a;
      out.push("#" + c[a].map((v, j) => Math.round(v + (c[a + 1][j] - v) * f).toString(16).padStart(2, "0")).join(""));
    }
    return out;
  };
  var FIREPAL = ["", "#2a0c08", "#3e1008", "#56160a", "#6e1c0a", "#88240c", "#a02e0e", "#b83c10", "#cc4c12", "#dc5e16", "#e8721c", "#f08624", "#f69a2e", "#faae3a", "#fcc24c", "#fdd464", "#fee484", "#fff2aa", "#fffad8"];
  var FUELS = {
    plain: { pal: FIREPAL, smoke: 1 },
    oil: { pal: ramp(["#1c0604", "#4a0e06", "#7a1a08", "#a82c0a", "#cc4410", "#e45e14", "#f07a1c", "#f89428", "#fcae3a", "#fec458"], 19), smoke: 0 },
    electric: { pal: ramp(["#14125a", "#2a3ab8", "#4a74f8", "#7aa8ff", "#b0d0ff", "#e0eeff", "#ffffff", "#ffffff"], 19), smoke: 2, arcs: true },
    chemical: { pal: ramp(["#06140e", "#0c2a18", "#16461e", "#2a6a1c", "#58901c", "#8ab424", "#c0d43c", "#e8ec7c", "#f8fcc0", "#ffffff"], 19), smoke: 2 }
  };
  var MODULE_FUEL = { engine: "oil", cooling: "chemical", power_core: "electric", cpu: "electric", scanner: "electric", weapon: "electric", beam_weapon: "electric", navigation: "electric", mining_laser: "electric", ownship: "electric" };
  var OILC = [[18, 13, 9, 235], [40, 30, 18, 215], [140, 126, 100, 230], [30, 22, 14, 90], [116, 72, 26, 215], [222, 194, 140, 235], [60, 42, 22, 228]];
  var COOLANT = [{ mist: [120, 235, 205], bead: [90, 210, 180], hi: [215, 255, 240], film: [70, 190, 160] }, { mist: [120, 196, 255], bead: [80, 160, 235], hi: [220, 240, 255], film: [60, 130, 210] }];
  var HYD = { core: [104, 10, 10, 240], body: [150, 22, 20, 228], rim: [196, 48, 36, 215], hi: [240, 140, 124, 235], mist: [176, 34, 28] };
  var STEEL = [[22, 22, 26, 255], [48, 48, 54, 255], [92, 92, 100, 255], [150, 150, 160, 255], [205, 205, 214, 255]];
  var WIRE = ["#d23a2a", "#e8c030", "#3a7ad8", "#3aa856", "#e8e8e8"];
  var KIT_STYLE = {
    cockpit1: {
      name: "civilian",
      haz: ["#1a0e08", "#c8782c", "#f0b070"],
      bolt: "rivet",
      paint: "#ffc070",
      ph: "amber",
      face: "#0c0a0b",
      tick: "#ffd8a0",
      red: "#ff4a3a",
      needle: "#ffffff",
      guard: ["#f0b828", "#201810"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "a",
      H: ["#0a0706", "#140e0c", "#1e1512", "#2a1d19", "#382722", "#48332c", "#5e443a"],
      FR: ["#13080d", "#2e1510", "#47221a", "#79463b", "#9f5f4d", "#c49186", "#ecc8b8"],
      S: ["#120f10", "#221d1f", "#3a3336", "#5b5256", "#7a7173", "#9c9596", "#d4cfd0"],
      body: "S",
      bez: "S",
      knob: "H"
    },
    cockpit6: {
      name: "utility",
      haz: ["#1a1206", "#d89a1c", "#f2c040"],
      bolt: "hex",
      rivets: true,
      paint: "#d8f0dc",
      ph: "green",
      face: "#0a0c0a",
      tick: "#c8f0d0",
      red: "#ff4a3a",
      needle: "#ffe8a0",
      guard: ["#e8b020", "#14161c"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "g",
      H: ["#06070b", "#0d0f15", "#14171f", "#1c202b", "#262b38", "#323848", "#434a5e"],
      FR: ["#0b0d14", "#1e2638", "#34405a", "#4a5a7c", "#5c6d91", "#8494b6", "#c4cfe6"],
      S: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"],
      body: "S",
      bez: "FR",
      knob: "H"
    },
    cockpit4: {
      name: "military",
      haz: ["#140606", "#b8281c", "#e85040"],
      bolt: "hex",
      hood: true,
      paint: "#e8dcd0",
      ph: "red",
      face: "#080606",
      tick: "#ff8070",
      red: "#ffd0a0",
      needle: "#ff9070",
      guard: ["#e89a20", "#0b090a"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "r",
      H: ["#050506", "#0b090a", "#111112", "#191a1b", "#212121", "#2c2a29", "#3a3634"],
      FR: ["#0b090a", "#2a201c", "#56443b", "#6f5951", "#816962", "#98857b", "#c9b9ad"],
      S: ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#585858", "#716865", "#9a9290"],
      body: "M",
      bez: "FR",
      knob: "H"
    },
    cockpit5: {
      name: "luxury",
      haz: ["#140f06", "#a8822c", "#f4dc90"],
      bolt: "hex",
      paint: "#f4dc90",
      ph: "warm",
      face: "#d8ccaa",
      printed: true,
      tick: "#1a1410",
      red: "#b02010",
      needle: "#1a1410",
      guard: ["#f4dc90", "#1a1410"],
      arm: ["#5a0c08", "#a82218", "#e86048"],
      lamp: "a",
      H: ["#05060a", "#0a0c13", "#10131c", "#171b26", "#1f2532", "#2a3140", "#384154"],
      FR: ["#0a0c10", "#1c2228", "#2e3842", "#46525e", "#5e6c78", "#8a98a4", "#cfd8de"],
      S: ["#140f06", "#2c210c", "#4e3a14", "#7a5a1e", "#a8822c", "#d4ac48", "#f4dc90"],
      body: "FR",
      bez: "S",
      knob: "FR"
    },
    car: {
      name: "civilian",
      haz: ["#2a0808", "#c02428", "#ff9480"],
      bolt: "rivet",
      paint: "#f8f2e2",
      ph: "green",
      face: "#050c06",
      tick: "#e8dec4",
      red: "#e2503e",
      needle: "#c02428",
      guard: ["#c02428", "#2a0808"],
      arm: ["#5c1012", "#c02428", "#e2503e"],
      lamp: "g",
      H: ["#071615", "#0d2624", "#163a37", "#20524c", "#2e6c63", "#44897d", "#68aa9b"],
      FR: ["#121418", "#2a2e36", "#4c535e", "#7a828e", "#a6aeb8", "#d2d8de", "#f4f6f8"],
      S: ["#24272c", "#3a3e44", "#52575e", "#6c7178", "#868b92", "#a2a6ac", "#c0c3c7"],
      body: "S",
      bez: "FR",
      knob: "FR"
    }
  };
  var CAUTIONS = ["FIRE", "BREACH", "HULL", "AIR", "ENGINE", "WEAPONS", "POLICE", "LOCK"];
  var BOTTOM = (wing) => [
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
    ...wing ? [{ id: "weapons", mod: "weapon", kind: "weapons", v: true, x: 266, y: 228, w: 48, h: 72, mount: "console" }] : [{ id: "grille", mod: null, kind: "grille", x: 271, y: 246, w: 41, h: 50, mount: "console" }]
  ];
  var KIT = {
    cockpit1: [
      { id: "caution", mod: null, kind: "caution", x: 139, y: 3, w: 121, h: 25, mount: "overhead" },
      { id: "power", mod: "power_core", kind: "power", v: true, x: 47, y: 112, w: 30, h: 52, mount: "strut-l" },
      { id: "nav", mod: "navigation", kind: "nav", v: true, x: 324, y: 116, w: 30, h: 42, mount: "strut-r" },
      ...BOTTOM(true)
    ],
    cockpit6: [
      { id: "power", mod: "power_core", kind: "power", x: 30, y: 4, w: 40, h: 28, mount: "overhead" },
      { id: "nav", mod: "navigation", kind: "nav", x: 74, y: 4, w: 44, h: 28, mount: "overhead" },
      { id: "caution", mod: null, kind: "caution", x: 139, y: 4, w: 121, h: 25, mount: "overhead" },
      { id: "weapons", mod: "weapon", kind: "weapons", x: 265, y: 3, w: 92, h: 40, mount: "overhead" },
      ...BOTTOM(false)
    ],
    cockpit4: [
      { id: "power", mod: "power_core", kind: "power", x: 96, y: 3, w: 40, h: 28, mount: "overhead" },
      { id: "caution", mod: null, kind: "caution", x: 139, y: 3, w: 121, h: 25, mount: "overhead" },
      { id: "nav", mod: "navigation", kind: "nav", x: 263, y: 3, w: 42, h: 28, mount: "overhead" },
      ...BOTTOM(true)
    ],
    cockpit5: [
      { id: "power", mod: "power_core", kind: "power", x: 82, y: 8, w: 40, h: 28, mount: "overhead" },
      { id: "caution", mod: null, kind: "caution", x: 139, y: 8, w: 121, h: 25, mount: "overhead" },
      { id: "nav", mod: "navigation", kind: "nav", x: 278, y: 8, w: 44, h: 28, mount: "overhead" },
      ...BOTTOM(true)
    ],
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
      { id: "switches", mod: null, kind: "car-switches", x: 145, y: 266, w: 168, h: 32, mount: "dash" }
    ]
  };

  // src/assets.js
  var SHIP_DATA = { "cockpit1": { "rle": "-1:27,2:77,-1:189,3:76,-1:57,2:79,-1:187,3:78,-1:55,2:81,-1:185,3:80,-1:53,2:84,-1:181,3:83,-1:51,2:86,-1:179,3:85,-1:49,2:88,-1:177,3:87,-1:46,2:91,-1:174,3:90,-1:44,2:93,-1:172,3:92,-1:42,2:95,-1:170,3:94,-1:40,2:97,-1:168,3:96,-1:38,2:99,-1:167,3:97,-1:36,2:101,-1:166,3:98,-1:34,2:103,-1:165,3:99,-1:32,2:104,-1:165,3:100,-1:31,2:104,-1:165,3:101,-1:29,2:105,-1:165,3:102,-1:27,2:106,-1:165,3:103,-1:26,2:106,-1:165,3:104,-1:24,2:106,-1:166,3:105,-1:22,2:107,-1:167,3:105,-1:21,2:107,-1:167,3:106,-1:19,2:108,-1:167,3:107,-1:17,2:109,-1:168,3:107,-1:16,2:108,-1:169,3:108,-1:14,2:109,-1:170,3:107,-1:13,2:109,-1:172,3:107,-1:12,2:109,-1:173,3:107,-1:10,2:109,-1:174,3:108,-1:8,2:109,-1:176,3:108,-1:7,2:108,-1:178,3:108,-1:5,2:108,-1:181,3:107,-1:3,2:108,-1:183,3:106,-1:2,2:108,-1:185,3:106,-1:1,2:107,-1:187,3:106,2:106,-1:40,0:106,-1:43,3:105,2:105,-1:39,0:110,-1:42,3:104,2:104,-1:39,0:112,-1:43,3:102,2:102,-1:39,0:116,-1:42,3:101,2:101,-1:39,0:119,-1:41,3:100,2:100,-1:38,0:123,-1:40,3:99,2:99,-1:38,0:126,-1:39,3:98,2:98,-1:37,0:130,-1:38,3:97,2:97,-1:37,0:132,-1:38,3:96,2:96,-1:36,0:135,-1:39,3:94,2:94,-1:37,0:137,-1:39,3:93,2:93,-1:36,0:141,-1:38,3:92,2:92,-1:36,0:143,-1:38,3:91,2:91,-1:36,0:145,-1:38,3:87,-1:3,2:90,-1:36,0:147,-1:38,3:83,-1:6,2:89,-1:35,0:150,-1:39,3:79,-1:8,2:88,-1:35,0:153,-1:38,3:75,-1:11,2:86,-1:36,0:155,-1:38,3:71,-1:14,2:85,-1:36,0:157,-1:38,3:67,-1:17,2:84,-1:36,0:159,-1:38,3:64,-1:19,2:83,-1:36,0:161,-1:38,3:60,-1:24,2:80,-1:36,0:164,-1:38,3:55,-1:30,2:76,-1:35,0:167,-1:38,3:51,-1:35,2:73,-1:35,0:169,-1:38,3:48,-1:39,2:69,-1:36,0:171,-1:39,3:43,-1:45,2:65,-1:36,0:173,-1:39,3:39,-1:50,2:62,-1:36,0:175,-1:40,3:34,-1:56,2:58,-1:36,0:177,-1:41,3:29,-1:61,2:55,-1:36,0:179,-1:42,3:25,-1:66,2:51,-1:36,0:181,-1:43,3:20,-1:71,2:48,-1:36,0:183,-1:44,3:15,-1:77,2:43,-1:37,0:185,-1:47,3:8,-1:82,2:40,-1:37,0:187,-1:139,2:35,-1:38,0:189,-1:140,2:31,-1:39,0:191,-1:142,2:26,-1:41,0:192,-1:143,2:22,-1:42,0:194,-1:145,2:16,-1:44,0:196,-1:147,2:11,-1:45,0:197,-1:150,2:5,-1:47,0:199,-1:201,0:200,-1:199,0:202,-1:197,0:204,-1:195,0:205,-1:194,0:207,-1:193,0:208,-1:191,0:210,-1:189,0:211,-1:188,0:213,-1:187,0:214,-1:93,1:4,-1:88,0:216,-1:92,1:8,-1:83,0:218,-1:91,1:12,-1:79,0:218,-1:91,1:16,-1:74,0:220,-1:90,1:21,-1:68,0:222,-1:89,1:25,-1:64,0:223,-1:88,1:29,-1:59,0:224,-1:88,1:33,-1:54,0:226,-1:87,1:34,-1:52,0:227,-1:87,1:35,-1:51,0:228,-1:86,1:36,-1:49,0:229,-1:86,1:37,-1:47,0:231,-1:85,1:37,-1:47,0:231,-1:85,1:38,-1:45,0:233,-1:84,1:39,-1:44,0:233,-1:84,1:40,-1:43,0:234,-1:83,1:40,-1:42,0:235,-1:83,1:41,-1:41,0:236,-1:82,1:41,-1:41,0:236,-1:82,1:42,-1:39,0:238,-1:81,1:42,-1:39,0:238,-1:81,1:43,-1:37,0:240,-1:80,1:43,-1:37,0:240,-1:72,4:8,1:44,-1:36,0:240,-1:64,4:16,1:44,-1:35,0:242,-1:53,4:26,1:44,-1:35,0:242,-1:43,4:36,1:45,-1:34,0:242,-1:40,4:39,1:45,-1:33,0:243,-1:39,4:40,1:46,-1:32,0:243,-1:39,4:40,1:46,-1:31,0:244,-1:38,4:41,1:46,-1:31,0:244,-1:38,4:41,1:47,-1:30,0:244,-1:37,4:42,1:47,-1:30,0:244,-1:37,4:42,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:31,0:242,-1:36,4:44,1:47,-1:31,0:242,-1:36,4:44,1:47,-1:32,0:240,-1:37,4:44,1:47,-1:32,0:240,-1:37,4:44,1:47,-1:33,0:238,-1:38,4:44,1:47,-1:33,0:238,-1:38,4:44,1:47,-1:33,0:237,-1:39,4:44,1:47,-1:34,0:236,-1:39,4:44,1:47,-1:34,0:235,-1:40,4:44,1:47,-1:35,0:234,-1:40,4:44,1:47,-1:35,0:233,-1:41,4:44,1:47,-1:36,0:232,-1:41,4:44,1:47,-1:36,0:231,-1:43,4:43,1:47,-1:37,0:230,-1:43,4:43,1:47,-1:37,0:229,-1:44,4:43,1:47,-1:38,0:227,-1:45,4:43,1:46,-1:39,0:226,-1:46,4:43,1:46,-1:40,0:224,-1:47,4:43,1:45,-1:42,0:222,-1:48,4:43,1:45,-1:43,0:221,-1:49,4:42,1:44,-1:45,0:219,-1:50,4:42,1:44,-1:46,0:217,-1:51,4:42,1:43,-1:48,0:215,-1:53,4:41,1:43,-1:48,0:214,-1:54,4:41,1:42,-1:50,0:212,-1:56,4:40,1:42,-1:51,0:211,-1:56,4:40,1:41,-1:53,0:209,-1:58,4:39,1:40,-1:55,0:207,-1:59,4:39,1:40,-1:56,0:205,-1:61,4:38,1:39,-1:58,0:203,-1:62,4:38,1:39,-1:59,0:201,-1:64,4:37,1:38,-1:61,0:199,-1:67,4:35,1:37,-1:63,0:197,-1:72,4:31,1:36,-1:65,0:195,-1:76,4:28,1:34,-1:68,0:193,-1:81,4:24,1:32,-1:71,0:191,-1:85,4:21,1:29,-1:75,0:189,-1:90,4:17,1:26,-1:79,0:187,-1:95,4:13,1:23,-1:83,0:185,-1:99,4:10,1:20,-1:87,0:183,-1:104,4:6,1:17,-1:91,0:181,-1:108,4:3,1:15,-1:94,0:180,-1:111,1:12,-1:98,0:178,-1:112,1:9,-1:102,0:176,-1:113,1:6,-1:106,0:174,-1:114,1:3,-1:110,0:172,-1:229,0:170,-1:231,0:167,-1:234,0:165,-1:236,0:163,-1:238,0:161,-1:240,0:159,-1:242,0:156,-1:245,0:154,-1:247,0:152,-1:249,0:150,-1:251,0:148,-1:253,0:146,-1:255,0:143,-1:259,0:139,-1:264,0:33,-1:69,0:31,-1:270,0:29,-1:71,0:28,-1:274,0:27,-1:71,0:26,-1:279,0:24,-1:71,0:24,-1:284,0:20,-1:72,0:21,-1:289,0:18,-1:72,0:19,-1:294,0:15,-1:72,0:17,-1:299,0:12,-1:72,0:14,-1:306,0:8,-1:72,0:8,-1:318,0:2,-1:13038", "panes": [{ "cx": 199, "cy": 149, "area": 48167 }, { "cx": 22, "cy": 163, "area": 6725 }, { "cx": 55, "cy": 32, "area": 6277 }, { "cx": 341, "cy": 29, "area": 5598 }, { "cx": 378, "cy": 170, "area": 5428 }], "wide": { "rle": "-1:187,2:77,-1:189,3:76,-1:377,2:79,-1:187,3:78,-1:375,2:81,-1:185,3:80,-1:373,2:84,-1:181,3:83,-1:371,2:86,-1:179,3:85,-1:369,2:88,-1:177,3:87,-1:259,7:15,-1:33,9:8,-1:51,2:91,-1:174,3:90,-1:56,10:8,-1:33,8:15,-1:143,7:21,-1:27,9:14,-1:47,2:93,-1:172,3:92,-1:52,10:14,-1:27,8:21,-1:138,7:25,-1:23,9:18,-1:44,2:95,-1:170,3:94,-1:49,10:18,-1:23,8:25,-1:135,7:27,-1:21,9:20,-1:42,2:97,-1:168,3:96,-1:47,10:20,-1:21,8:27,-1:134,7:27,-1:21,9:20,-1:41,2:99,-1:167,3:97,-1:46,10:20,-1:21,8:27,-1:133,7:29,-1:19,9:22,-1:39,2:101,-1:166,3:98,-1:44,10:22,-1:19,8:29,-1:132,7:29,-1:19,9:22,-1:38,2:103,-1:165,3:99,-1:43,10:22,-1:19,8:29,-1:132,7:29,-1:19,9:22,-1:37,2:104,-1:165,3:100,-1:42,10:22,-1:19,8:29,-1:131,7:31,-1:17,9:24,-1:36,2:104,-1:165,3:101,-1:40,10:24,-1:17,8:31,-1:130,7:31,-1:17,9:24,-1:35,2:105,-1:165,3:102,-1:39,10:24,-1:17,8:31,-1:130,7:31,-1:17,9:24,-1:34,2:106,-1:165,3:103,-1:38,10:24,-1:17,8:31,-1:130,7:31,-1:17,9:24,-1:34,2:106,-1:165,3:104,-1:37,10:24,-1:17,8:31,-1:130,7:31,-1:17,9:24,-1:33,2:106,-1:166,3:105,-1:36,10:24,-1:17,8:31,-1:130,7:31,-1:17,9:24,-1:32,2:107,-1:167,3:105,-1:35,10:24,-1:17,8:31,-1:129,7:32,-1:17,9:24,-1:32,2:107,-1:167,3:106,-1:34,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:31,2:108,-1:167,3:107,-1:33,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:30,2:109,-1:168,3:107,-1:32,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:30,2:108,-1:169,3:108,-1:31,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:29,2:109,-1:170,3:107,-1:31,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:28,2:109,-1:172,3:107,-1:30,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:28,2:109,-1:173,3:107,-1:29,10:24,-1:17,8:32,-1:128,7:32,-1:17,9:24,-1:27,2:109,-1:174,3:108,-1:28,10:24,-1:17,8:32,-1:127,7:32,-1:18,9:24,-1:26,2:109,-1:176,3:108,-1:27,10:24,-1:18,8:32,-1:126,7:32,-1:17,9:25,-1:26,2:108,-1:178,3:108,-1:26,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:25,2:108,-1:181,3:107,-1:25,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:24,2:108,-1:183,3:106,-1:25,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:23,2:108,-1:185,3:106,-1:24,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:23,2:107,-1:187,3:106,-1:23,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:22,2:107,-1:40,0:106,-1:43,3:105,-1:23,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:21,2:107,-1:39,0:110,-1:42,3:105,-1:22,10:25,-1:17,8:32,-1:126,7:32,-1:17,9:25,-1:21,2:106,-1:39,0:112,-1:43,3:103,-1:22,10:25,-1:17,8:32,-1:125,7:33,-1:17,9:25,-1:20,2:105,-1:39,0:116,-1:42,3:102,-1:22,10:25,-1:17,8:33,-1:124,7:33,-1:17,9:25,-1:19,2:105,-1:39,0:119,-1:41,3:102,-1:21,10:25,-1:17,8:33,-1:124,7:33,-1:17,9:25,-1:18,2:105,-1:38,0:123,-1:40,3:101,-1:21,10:25,-1:17,8:33,-1:124,7:33,-1:17,9:25,-1:18,2:104,-1:38,0:126,-1:39,3:100,-1:21,10:25,-1:17,8:33,-1:124,7:33,-1:17,9:25,-1:17,2:104,-1:37,0:130,-1:38,3:98,-1:22,10:25,-1:17,8:33,-1:124,7:33,-1:17,9:25,-1:17,2:103,-1:37,0:132,-1:38,3:97,-1:22,10:25,-1:17,8:33,-1:124,7:32,-1:18,9:25,-1:17,2:102,-1:36,0:135,-1:39,3:95,-1:22,10:25,-1:18,8:32,-1:124,7:32,-1:18,9:25,-1:16,2:101,-1:37,0:137,-1:39,3:93,-1:23,10:25,-1:18,8:32,-1:124,7:32,-1:17,9:26,-1:17,2:99,-1:36,0:141,-1:38,3:92,-1:23,10:26,-1:17,8:32,-1:123,7:33,-1:17,9:26,-1:17,2:98,-1:36,0:143,-1:38,3:91,-1:23,10:26,-1:17,8:33,-1:122,7:33,-1:17,9:26,-1:17,2:97,-1:36,0:145,-1:38,3:87,-1:26,10:26,-1:17,8:33,-1:122,7:33,-1:17,9:26,-1:18,2:95,-1:36,0:147,-1:38,3:83,-1:29,10:26,-1:17,8:33,-1:122,7:33,-1:17,9:26,-1:18,2:94,-1:35,0:150,-1:39,3:79,-1:31,10:26,-1:17,8:33,-1:122,7:33,-1:17,9:26,-1:19,2:92,-1:35,0:153,-1:38,3:75,-1:34,10:26,-1:17,8:33,-1:122,7:33,-1:17,9:26,-1:20,2:89,-1:36,0:155,-1:38,3:71,-1:37,10:26,-1:17,8:33,-1:123,7:32,-1:17,9:26,-1:21,2:87,-1:36,0:157,-1:38,3:67,-1:40,10:26,-1:17,8:32,-1:124,7:32,-1:17,9:26,-1:23,2:84,-1:36,0:159,-1:38,3:64,-1:42,10:26,-1:17,8:32,-1:124,7:32,-1:17,9:26,-1:23,2:83,-1:36,0:161,-1:38,3:60,-1:45,10:26,-1:17,8:32,-1:125,7:30,-1:18,9:26,-1:25,2:80,-1:36,0:164,-1:38,3:55,-1:48,10:26,-1:18,8:30,-1:126,7:30,-1:18,9:26,-1:28,2:76,-1:35,0:167,-1:38,3:51,-1:51,10:26,-1:18,8:30,-1:127,7:29,-1:18,9:26,-1:30,2:73,-1:35,0:169,-1:38,3:48,-1:53,10:26,-1:18,8:29,-1:130,7:26,-1:19,9:26,-1:32,2:69,-1:36,0:171,-1:39,3:43,-1:56,10:26,-1:19,8:26,-1:134,7:24,-1:19,9:26,-1:35,2:65,-1:36,0:173,-1:39,3:39,-1:59,10:26,-1:19,8:24,-1:139,7:20,-1:19,9:27,-1:37,2:62,-1:36,0:175,-1:40,3:34,-1:62,10:27,-1:19,8:20,-1:147,7:13,-1:22,9:26,-1:40,2:58,-1:36,0:177,-1:41,3:29,-1:65,10:26,-1:22,8:13,-1:157,7:5,-1:25,9:26,-1:42,2:55,-1:36,0:179,-1:42,3:25,-1:67,10:26,-1:25,8:5,-1:192,9:25,-1:46,2:51,-1:36,0:181,-1:43,3:20,-1:71,10:25,-1:223,9:24,-1:48,2:48,-1:36,0:183,-1:44,3:15,-1:74,10:24,-1:224,9:24,-1:51,2:43,-1:37,0:185,-1:47,3:8,-1:77,10:24,-1:225,9:22,-1:54,2:40,-1:37,0:187,-1:132,10:22,-1:228,9:20,-1:57,2:35,-1:38,0:189,-1:131,10:20,-1:232,9:17,-1:60,2:31,-1:39,0:191,-1:131,10:17,-1:237,9:12,-1:65,2:26,-1:41,0:192,-1:132,10:12,-1:246,9:3,-1:70,2:22,-1:42,0:194,-1:134,10:3,-1:328,2:16,-1:44,0:196,-1:467,2:11,-1:45,0:197,-1:470,2:5,-1:47,0:199,-1:521,0:200,-1:519,0:202,-1:517,0:204,-1:515,0:205,-1:326,5:4,-1:184,0:207,-1:185,6:4,-1:133,5:12,-1:179,0:208,-1:179,6:12,-1:128,5:19,-1:173,0:210,-1:173,6:19,-1:125,5:23,-1:169,0:211,-1:170,6:23,-1:124,5:26,-1:165,0:213,-1:166,6:26,-1:123,5:29,-1:163,0:214,-1:163,6:29,-1:122,5:30,-1:69,1:4,-1:88,0:216,-1:161,6:30,-1:122,5:30,-1:27,1:50,-1:83,0:218,-1:160,6:30,-1:121,5:32,-1:23,1:57,-1:79,0:218,-1:159,6:32,-1:120,5:32,-1:21,1:63,-1:74,0:220,-1:158,6:32,-1:120,5:32,-1:20,1:69,-1:68,0:222,-1:157,6:32,-1:120,5:33,-1:19,1:73,-1:64,0:223,-1:128,4:2,-1:25,6:33,-1:119,5:34,-1:18,1:78,-1:59,0:224,-1:125,4:8,-1:22,6:34,-1:118,5:34,-1:18,1:82,-1:54,0:226,-1:121,4:13,-1:20,6:34,-1:118,5:34,-1:18,1:83,-1:52,0:227,-1:119,4:16,-1:19,6:34,-1:118,5:34,-1:17,1:85,-1:51,0:228,-1:116,4:19,-1:18,6:34,-1:118,5:34,-1:17,1:86,-1:49,0:229,-1:113,4:22,-1:18,6:34,-1:118,5:33,-1:18,1:87,-1:47,0:231,-1:110,4:25,-1:18,6:33,-1:118,5:33,-1:18,1:87,-1:47,0:231,-1:107,4:28,-1:18,6:33,-1:118,5:33,-1:18,1:88,-1:45,0:233,-1:104,4:30,-1:18,6:33,-1:118,5:33,-1:17,1:90,-1:44,0:233,-1:101,4:34,-1:17,6:33,-1:118,5:33,-1:17,1:91,-1:43,0:234,-1:98,4:36,-1:17,6:33,-1:118,5:33,-1:17,1:91,-1:42,0:235,-1:96,4:38,-1:17,6:33,-1:118,5:33,-1:17,1:92,-1:41,0:236,-1:92,4:41,-1:17,6:33,-1:118,5:33,-1:17,1:92,-1:41,0:236,-1:90,4:43,-1:17,6:33,-1:118,5:33,-1:17,1:93,-1:39,0:238,-1:86,4:46,-1:17,6:33,-1:118,5:33,-1:17,1:93,-1:39,0:238,-1:84,4:48,-1:17,6:33,-1:118,5:33,-1:17,1:94,-1:37,0:240,-1:80,4:51,-1:17,6:33,-1:118,5:33,-1:17,1:94,-1:37,0:240,-1:72,4:59,-1:17,6:33,-1:118,5:33,-1:17,1:95,-1:36,0:240,-1:64,4:67,-1:17,6:33,-1:118,5:33,-1:17,1:95,-1:35,0:242,-1:53,4:77,-1:17,6:33,-1:118,5:33,-1:17,1:95,-1:35,0:242,-1:43,4:87,-1:17,6:33,-1:118,5:33,-1:17,1:96,-1:34,0:242,-1:40,4:90,-1:17,6:33,-1:118,5:33,-1:17,1:96,-1:33,0:243,-1:39,4:91,-1:17,6:33,-1:118,5:33,-1:17,1:97,-1:32,0:243,-1:39,4:91,-1:17,6:33,-1:118,5:33,-1:17,1:97,-1:31,0:244,-1:38,4:92,-1:17,6:33,-1:118,5:33,-1:17,1:97,-1:31,0:244,-1:38,4:92,-1:17,6:33,-1:118,5:33,-1:17,1:98,-1:30,0:244,-1:37,4:93,-1:17,6:33,-1:118,5:33,-1:17,1:98,-1:30,0:244,-1:37,4:93,-1:17,6:33,-1:117,5:34,-1:17,1:98,-1:30,0:244,-1:36,4:94,-1:17,6:34,-1:116,5:34,-1:17,1:98,-1:30,0:244,-1:36,4:94,-1:17,6:34,-1:116,5:34,-1:17,1:98,-1:30,0:244,-1:36,4:94,-1:17,6:34,-1:116,5:34,-1:17,1:98,-1:30,0:244,-1:35,4:95,-1:17,6:34,-1:116,5:33,-1:18,1:98,-1:30,0:244,-1:35,4:95,-1:18,6:33,-1:116,5:33,-1:18,1:98,-1:30,0:244,-1:35,4:95,-1:18,6:33,-1:116,5:33,-1:18,1:98,-1:30,0:244,-1:35,4:95,-1:18,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:116,5:33,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:33,-1:115,5:34,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:34,-1:114,5:34,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:34,-1:114,5:34,-1:17,1:99,-1:30,0:244,-1:35,4:96,-1:17,6:34,-1:114,5:33,-1:18,1:99,-1:30,0:244,-1:35,4:96,-1:18,6:33,-1:114,5:33,-1:18,1:99,-1:30,0:244,-1:35,4:96,-1:18,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:114,5:33,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:33,-1:113,5:34,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:34,-1:112,5:34,-1:17,1:100,-1:30,0:244,-1:35,4:97,-1:17,6:34,-1:112,5:33,-1:18,1:100,-1:30,0:244,-1:35,4:97,-1:18,6:33,-1:112,5:33,-1:18,1:100,-1:30,0:244,-1:35,4:97,-1:18,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:112,5:33,-1:17,1:101,-1:30,0:244,-1:35,4:98,-1:17,6:33,-1:111,5:34,-1:17,1:101,-1:31,0:242,-1:36,4:98,-1:17,6:34,-1:110,5:33,-1:18,1:101,-1:31,0:242,-1:36,4:98,-1:18,6:33,-1:110,5:33,-1:17,1:102,-1:32,0:240,-1:37,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:32,0:240,-1:37,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:33,0:238,-1:38,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:33,0:238,-1:38,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:33,0:237,-1:39,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:34,0:236,-1:39,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:34,0:235,-1:40,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:35,0:234,-1:40,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:35,0:233,-1:41,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:36,0:232,-1:41,4:99,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:36,0:231,-1:43,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:37,0:230,-1:43,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:37,0:229,-1:44,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:102,-1:38,0:227,-1:45,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:101,-1:39,0:226,-1:46,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:101,-1:40,0:224,-1:47,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:100,-1:42,0:222,-1:48,4:98,-1:17,6:33,-1:110,5:33,-1:17,1:100,-1:43,0:221,-1:49,4:97,-1:17,6:33,-1:110,5:33,-1:17,1:99,-1:45,0:219,-1:50,4:97,-1:17,6:33,-1:110,5:33,-1:17,1:99,-1:46,0:217,-1:51,4:97,-1:17,6:33,-1:110,5:33,-1:17,1:98,-1:48,0:215,-1:53,4:96,-1:17,6:33,-1:110,5:33,-1:17,1:98,-1:48,0:214,-1:54,4:96,-1:17,6:33,-1:110,5:33,-1:17,1:97,-1:50,0:212,-1:56,4:95,-1:17,6:33,-1:110,5:33,-1:17,1:97,-1:51,0:211,-1:56,4:95,-1:17,6:33,-1:110,5:33,-1:17,1:96,-1:53,0:209,-1:58,4:94,-1:17,6:33,-1:109,5:33,-1:18,1:95,-1:55,0:207,-1:59,4:94,-1:18,6:33,-1:108,5:33,-1:17,1:96,-1:56,0:205,-1:61,4:94,-1:17,6:33,-1:108,5:33,-1:17,1:95,-1:58,0:203,-1:62,4:94,-1:17,6:33,-1:108,5:33,-1:17,1:95,-1:59,0:201,-1:64,4:93,-1:17,6:33,-1:108,5:33,-1:17,1:94,-1:61,0:199,-1:67,4:91,-1:17,6:33,-1:108,5:33,-1:17,1:93,-1:63,0:197,-1:72,4:87,-1:17,6:33,-1:109,5:31,-1:19,1:91,-1:65,0:195,-1:76,4:83,-1:19,6:31,-1:110,5:31,-1:19,1:89,-1:68,0:193,-1:81,4:79,-1:19,6:31,-1:110,5:31,-1:19,1:87,-1:71,0:191,-1:85,4:76,-1:19,6:31,-1:111,5:29,-1:21,1:83,-1:75,0:189,-1:90,4:71,-1:21,6:29,-1:112,5:29,-1:21,1:80,-1:79,0:187,-1:95,4:67,-1:21,6:29,-1:113,5:27,-1:23,1:76,-1:83,0:185,-1:99,4:63,-1:23,6:27,-1:116,5:23,-1:27,1:71,-1:87,0:183,-1:104,4:57,-1:27,6:23,-1:121,5:17,-1:33,1:65,-1:91,0:181,-1:108,4:51,-1:33,6:17,-1:177,1:60,-1:94,0:180,-1:398,1:45,-1:98,0:178,-1:410,1:31,-1:102,0:176,-1:423,1:16,-1:106,0:174,-1:434,1:3,-1:110,0:172,-1:549,0:170,-1:551,0:167,-1:554,0:165,-1:556,0:163,-1:558,0:161,-1:560,0:159,-1:562,0:156,-1:565,0:154,-1:567,0:152,-1:569,0:150,-1:571,0:148,-1:573,0:146,-1:575,0:143,-1:579,0:139,-1:584,0:33,-1:69,0:31,-1:590,0:29,-1:71,0:28,-1:594,0:27,-1:71,0:26,-1:599,0:24,-1:71,0:24,-1:604,0:20,-1:72,0:21,-1:609,0:18,-1:72,0:19,-1:614,0:15,-1:72,0:17,-1:619,0:12,-1:72,0:14,-1:626,0:8,-1:72,0:8,-1:638,0:2,-1:23438", "panes": [{ "cx": 199, "cy": 149, "area": 48167 }, { "cx": -5, "cy": 163, "area": 14951 }, { "cx": 54, "cy": 32, "area": 6361 }, { "cx": 341, "cy": 29, "area": 5610 }, { "cx": 406, "cy": 169, "area": 13009 }, { "cx": -87, "cy": 159, "area": 5188 }, { "cx": 486, "cy": 159, "area": 5188 }, { "cx": -81, "cy": 34, "area": 1697 }, { "cx": 480, "cy": 34, "area": 1697 }, { "cx": -36, "cy": 38, "area": 1522 }, { "cx": 435, "cy": 38, "area": 1522 }] } }, "cockpit6": { "rle": "-1:9200,7:1,-1:398,8:1,7:2,-1:396,8:2,7:2,-1:396,8:2,7:3,-1:394,8:3,7:2,-1:396,8:2,7:2,-1:396,8:2,7:2,-1:396,8:2,7:1,-1:398,8:1,7:1,-1:398,8:1,7:1,-1:398,8:1,-1:6134,0:21,-1:90,0:21,-1:254,0:37,-1:86,0:37,-1:234,0:44,-1:25,0:34,-1:25,0:44,-1:127,3:78,-1:22,0:174,-1:22,4:78,-1:24,3:82,-1:20,0:174,-1:20,4:82,-1:21,3:84,-1:19,0:174,-1:19,4:84,-1:20,3:84,-1:19,0:174,-1:19,4:84,-1:19,3:86,-1:17,0:176,-1:17,4:86,-1:18,3:86,-1:17,0:176,-1:17,4:86,-1:18,3:86,-1:17,0:176,-1:17,4:86,-1:17,3:86,-1:17,0:178,-1:17,4:86,-1:16,3:86,-1:17,0:178,-1:17,4:86,-1:16,3:86,-1:17,0:178,-1:17,4:86,-1:15,3:86,-1:17,0:180,-1:17,4:86,-1:14,3:86,-1:17,0:180,-1:17,4:86,-1:14,3:86,-1:17,0:180,-1:17,4:86,-1:13,3:87,-1:17,0:180,-1:17,4:87,-1:12,3:86,-1:17,0:182,-1:17,4:86,-1:12,3:86,-1:17,0:182,-1:17,4:86,-1:11,3:87,-1:17,0:182,-1:17,4:87,-1:10,3:86,-1:17,0:184,-1:17,4:86,-1:10,3:86,-1:17,0:184,-1:17,4:86,-1:9,3:87,-1:17,0:184,-1:17,4:87,-1:8,3:87,-1:17,0:184,-1:17,4:87,-1:8,3:86,-1:17,0:186,-1:17,4:86,-1:7,3:87,-1:17,0:186,-1:17,4:87,-1:6,3:87,-1:17,0:186,-1:17,4:87,-1:6,3:86,-1:17,0:188,-1:17,4:86,-1:5,3:87,-1:17,0:188,-1:17,4:87,-1:4,3:87,-1:17,0:188,-1:17,4:87,-1:4,3:87,-1:17,0:188,-1:17,4:87,-1:3,3:87,-1:17,0:190,-1:17,4:87,-1:2,3:87,-1:17,0:190,-1:17,4:87,-1:2,3:87,-1:17,0:190,-1:17,4:87,-1:1,3:87,-1:17,0:192,-1:17,4:87,3:87,-1:17,0:192,-1:17,4:87,3:87,-1:17,0:192,-1:17,4:87,3:87,-1:17,0:192,-1:17,4:87,3:86,-1:17,0:194,-1:17,4:86,3:86,-1:17,0:194,-1:17,4:86,3:86,-1:17,0:194,-1:17,4:86,3:85,-1:17,0:196,-1:17,4:85,3:85,-1:17,0:196,-1:17,4:85,3:85,-1:17,0:196,-1:17,4:85,3:85,-1:17,0:196,-1:17,4:85,3:84,-1:17,0:198,-1:17,4:84,3:84,-1:17,0:198,-1:17,4:84,3:84,-1:17,0:198,-1:17,4:84,3:83,-1:17,0:200,-1:17,4:83,3:83,-1:17,0:200,-1:17,4:83,3:83,-1:17,0:200,-1:17,4:83,3:83,-1:17,0:200,-1:17,4:83,3:82,-1:17,0:202,-1:17,4:82,3:82,-1:17,0:202,-1:17,4:82,3:82,-1:17,0:202,-1:17,4:82,3:81,-1:17,0:204,-1:17,4:81,3:81,-1:17,0:204,-1:17,4:81,3:81,-1:17,0:204,-1:17,4:81,3:80,-1:17,0:206,-1:17,4:80,3:80,-1:17,0:206,-1:17,4:80,3:80,-1:17,0:206,-1:17,4:80,3:80,-1:17,0:206,-1:17,4:80,3:79,-1:17,0:208,-1:17,4:79,3:79,-1:17,0:208,-1:17,4:79,3:79,-1:17,0:208,-1:17,4:79,3:78,-1:17,0:210,-1:17,4:78,3:78,-1:17,0:210,-1:17,4:78,3:78,-1:17,0:210,-1:17,4:78,3:77,-1:18,0:210,-1:18,4:77,3:77,-1:17,0:212,-1:17,4:77,3:77,-1:17,0:212,-1:17,4:77,3:76,-1:18,0:212,-1:18,4:76,3:76,-1:17,0:214,-1:17,4:76,3:76,-1:17,0:214,-1:17,4:76,3:75,-1:18,0:214,-1:18,4:75,3:75,-1:18,0:214,-1:18,4:75,3:75,-1:17,0:216,-1:17,4:75,3:74,-1:18,0:216,-1:18,4:74,3:74,-1:18,0:216,-1:18,4:74,3:74,-1:17,0:218,-1:17,4:74,3:73,-1:18,0:218,-1:18,4:73,3:73,-1:18,0:218,-1:18,4:73,3:73,-1:18,0:218,-1:18,4:73,3:72,-1:18,0:220,-1:18,4:72,3:72,-1:18,0:220,-1:18,4:72,3:72,-1:18,0:220,-1:18,4:72,3:71,-1:18,0:222,-1:18,4:71,3:71,-1:18,0:222,-1:18,4:71,3:71,-1:18,0:222,-1:18,4:71,3:70,-1:19,0:222,-1:19,4:70,3:70,-1:18,0:224,-1:18,4:70,3:70,-1:18,0:224,-1:18,4:70,3:69,-1:19,0:224,-1:19,4:69,3:69,-1:18,0:226,-1:18,4:69,3:69,-1:18,0:226,-1:18,4:69,3:68,-1:19,0:226,-1:19,4:68,3:68,-1:18,0:228,-1:18,4:68,3:68,-1:18,0:228,-1:18,4:68,3:67,-1:19,0:228,-1:19,4:67,3:67,-1:19,0:228,-1:19,4:67,3:66,-1:19,0:230,-1:19,4:66,3:66,-1:19,0:230,-1:19,4:66,3:65,-1:20,0:230,-1:20,4:65,3:63,-1:21,0:232,-1:21,4:63,-1:84,0:232,-1:168,0:232,-1:168,0:232,-1:167,0:234,-1:166,0:234,-1:166,0:234,-1:165,0:236,-1:164,0:236,-1:164,0:236,-1:164,0:236,-1:163,0:238,-1:162,0:238,-1:162,0:238,-1:162,0:238,-1:162,0:238,-1:81,1:62,-1:20,0:236,-1:20,2:62,1:64,-1:18,0:236,-1:18,2:64,1:65,-1:18,0:234,-1:18,2:65,1:66,-1:17,0:234,-1:17,2:66,1:66,-1:17,0:234,-1:17,2:66,1:67,-1:17,0:232,-1:17,2:67,1:67,-1:17,0:232,-1:17,2:67,1:68,-1:17,0:230,-1:17,2:68,1:68,-1:17,0:230,-1:17,2:68,1:69,-1:17,0:228,-1:17,2:69,1:69,-1:17,0:228,-1:17,2:69,1:69,-1:17,0:228,-1:17,2:69,1:70,-1:17,0:226,-1:17,2:70,1:70,-1:17,0:226,-1:17,2:70,1:71,-1:17,0:224,-1:17,2:71,1:71,-1:17,0:224,-1:17,2:71,1:72,-1:17,0:222,-1:17,2:72,1:72,-1:17,0:222,-1:17,2:72,1:72,-1:17,0:222,-1:17,2:72,1:73,-1:17,0:220,-1:17,2:73,1:73,-1:17,0:220,-1:17,2:73,1:74,-1:17,0:218,-1:17,2:74,1:74,-1:17,0:218,-1:17,2:74,1:75,-1:17,0:216,-1:17,2:75,1:75,-1:17,0:216,-1:17,2:75,1:75,-1:17,0:216,-1:17,2:75,1:76,-1:17,0:214,-1:17,2:76,1:76,-1:17,0:214,-1:17,2:76,1:77,-1:17,0:212,-1:17,2:77,1:77,-1:17,0:212,-1:17,2:77,1:77,-1:17,0:212,-1:17,2:77,1:78,-1:17,0:210,-1:17,2:78,1:78,-1:17,0:210,-1:17,2:78,1:79,-1:17,0:208,-1:17,2:79,1:79,-1:17,0:208,-1:17,2:79,1:79,-1:17,0:208,-1:17,2:79,1:80,-1:17,0:206,-1:17,2:80,1:80,-1:17,0:206,-1:17,2:80,1:81,-1:17,0:204,-1:17,2:81,1:81,-1:17,0:204,-1:17,2:81,1:81,-1:17,0:204,-1:17,2:81,1:82,-1:17,0:202,-1:17,2:82,1:82,-1:17,0:202,-1:17,2:82,1:83,-1:17,0:200,-1:17,2:83,1:83,-1:17,0:200,-1:17,2:83,1:83,-1:17,0:200,-1:17,2:83,1:84,-1:17,0:198,-1:17,2:84,-1:1,1:83,-1:17,0:198,-1:17,2:83,-1:2,1:84,-1:17,0:196,-1:17,2:84,-1:2,1:84,-1:17,0:196,-1:17,2:84,-1:3,1:83,-1:17,0:196,-1:17,2:83,-1:4,1:84,-1:17,0:194,-1:17,2:84,-1:5,1:83,-1:17,0:194,-1:17,2:83,-1:6,1:83,-1:17,0:194,-1:17,2:83,-1:7,1:83,-1:17,0:192,-1:17,2:83,-1:8,1:83,-1:17,0:192,-1:17,2:83,-1:9,1:83,-1:17,0:190,-1:17,2:83,-1:10,1:83,-1:17,0:190,-1:17,2:83,-1:11,1:83,-1:17,0:188,-1:17,2:83,-1:12,1:83,-1:17,0:188,-1:17,2:83,-1:13,1:83,-1:17,0:186,-1:17,2:83,-1:14,1:84,-1:17,0:184,-1:17,2:84,-1:15,1:83,-1:17,0:184,-1:17,2:83,-1:16,1:84,-1:17,0:182,-1:17,2:84,-1:17,1:83,-1:17,0:182,-1:17,2:83,-1:18,1:84,-1:17,0:180,-1:17,2:84,-1:19,1:83,-1:17,0:180,-1:17,2:83,-1:20,1:84,-1:17,0:178,-1:17,2:84,-1:20,1:84,-1:17,0:178,-1:17,2:84,-1:21,1:83,-1:17,0:178,-1:17,2:83,-1:22,1:84,-1:17,0:176,-1:17,2:84,-1:23,1:84,-1:17,0:174,-1:17,2:84,-1:24,1:84,-1:17,0:174,-1:17,2:84,-1:25,1:84,-1:17,0:172,-1:17,2:84,-1:26,1:85,-1:17,0:170,-1:17,2:85,-1:27,1:85,-1:17,0:168,-1:17,2:85,-1:28,1:86,-1:17,0:166,-1:17,2:86,-1:29,1:86,-1:17,0:164,-1:17,2:86,-1:30,1:87,-1:17,0:162,-1:17,2:87,-1:31,1:87,-1:19,0:156,-1:19,2:87,-1:32,1:88,-1:21,0:150,-1:21,2:88,-1:16,5:1,-1:16,1:88,-1:24,0:142,-1:24,2:88,-1:16,6:1,5:1,-1:16,1:89,-1:188,2:89,-1:16,6:1,5:2,-1:16,1:88,-1:188,2:88,-1:16,6:2,5:2,-1:16,1:89,-1:186,2:89,-1:16,6:2,5:3,-1:16,1:88,-1:186,2:88,-1:16,6:3,5:3,-1:16,1:89,-1:184,2:89,-1:16,6:3,5:4,-1:16,1:88,-1:184,2:88,-1:16,6:4,5:4,-1:16,1:89,-1:182,2:89,-1:16,6:4,5:5,-1:15,1:89,-1:182,2:89,-1:15,6:5,5:5,-1:16,1:89,-1:180,2:89,-1:16,6:5,5:6,-1:15,1:89,-1:180,2:89,-1:15,6:6,5:6,-1:16,1:89,-1:178,2:89,-1:16,6:6,5:7,-1:15,1:89,-1:178,2:89,-1:15,6:7,5:7,-1:16,1:89,-1:176,2:89,-1:16,6:7,5:7,-1:16,1:88,-1:178,2:88,-1:16,6:7,5:8,-1:16,1:87,-1:178,2:87,-1:16,6:8,5:8,-1:16,1:86,-1:180,2:86,-1:16,6:8,5:9,-1:16,1:83,-1:184,2:83,-1:16,6:9,5:9,-1:16,1:80,-1:190,2:80,-1:16,6:9,5:10,-1:16,1:70,-1:208,2:70,-1:16,6:10,5:10,-1:16,1:60,-1:228,2:60,-1:16,6:10,5:11,-1:16,1:50,-1:246,2:50,-1:16,6:11,5:11,-1:16,1:40,-1:266,2:40,-1:16,6:11,5:12,-1:16,1:30,-1:284,2:30,-1:16,6:12,5:12,-1:17,1:19,-1:304,2:19,-1:17,6:12,5:11,-1:20,1:8,-1:322,2:8,-1:20,6:11,5:11,-1:378,6:11,5:10,-1:380,6:10,5:8,-1:384,6:8,5:1,-1:398,6:1,-1:8800", "panes": [{ "cx": 200, "cy": 149, "area": 40688 }, { "cx": 47, "cy": 221, "area": 8293 }, { "cx": 352, "cy": 221, "area": 8293 }, { "cx": 42, "cy": 99, "area": 8041 }, { "cx": 357, "cy": 99, "area": 8041 }, { "cx": 4, "cy": 266, "area": 204 }, { "cx": 395, "cy": 266, "area": 204 }, { "cx": 0, "cy": 27, "area": 17 }, { "cx": 399, "cy": 27, "area": 17 }], "wide": { "rle": "-1:8031,7:2,-1:494,8:2,-1:220,7:9,-1:484,8:9,-1:217,7:14,-1:476,8:14,-1:215,7:20,-1:466,8:20,-1:214,7:24,-1:458,8:24,-1:213,7:30,-1:448,8:30,-1:212,7:34,-1:440,8:34,-1:212,7:39,-1:430,8:39,-1:211,7:44,-1:422,8:44,-1:210,7:49,-1:412,8:49,-1:210,7:53,-1:404,8:53,-1:209,7:56,-1:400,8:56,-1:208,7:57,-1:398,8:57,-1:208,7:58,-1:396,8:58,-1:207,7:59,-1:396,8:59,-1:206,7:60,-1:394,8:60,-1:206,7:59,-1:396,8:59,-1:205,7:60,-1:396,8:60,-1:204,7:60,-1:396,8:60,-1:204,7:59,-1:398,8:59,-1:203,7:60,-1:398,8:60,-1:202,7:60,-1:398,8:60,-1:202,7:59,-1:400,8:59,-1:201,7:60,-1:400,8:60,-1:200,7:60,-1:400,8:60,-1:200,7:59,-1:402,8:59,-1:199,7:60,-1:402,8:60,-1:198,7:60,-1:402,8:60,-1:198,7:59,-1:404,8:59,-1:197,7:60,-1:404,8:60,-1:196,7:60,-1:404,8:60,-1:196,7:59,-1:406,8:59,-1:195,7:60,-1:406,8:60,-1:194,7:60,-1:406,8:60,-1:194,7:59,-1:408,8:59,-1:193,7:60,-1:408,8:60,-1:192,7:60,-1:408,8:60,-1:192,7:59,-1:139,0:21,-1:90,0:21,-1:139,8:59,-1:191,7:60,-1:125,0:37,-1:86,0:37,-1:125,8:60,-1:190,7:60,-1:119,0:44,-1:25,0:34,-1:25,0:44,-1:119,8:60,-1:190,7:59,-1:19,3:78,-1:22,0:174,-1:22,4:78,-1:19,8:59,-1:189,7:60,-1:17,3:82,-1:20,0:174,-1:20,4:82,-1:17,8:60,-1:188,7:60,-1:16,3:84,-1:19,0:174,-1:19,4:84,-1:16,8:60,-1:188,7:59,-1:17,3:84,-1:19,0:174,-1:19,4:84,-1:17,8:59,-1:187,7:60,-1:16,3:86,-1:17,0:176,-1:17,4:86,-1:16,8:60,-1:186,7:60,-1:16,3:86,-1:17,0:176,-1:17,4:86,-1:16,8:60,-1:186,7:59,-1:17,3:86,-1:17,0:176,-1:17,4:86,-1:17,8:59,-1:185,7:60,-1:16,3:86,-1:17,0:178,-1:17,4:86,-1:16,8:60,-1:184,7:60,-1:16,3:86,-1:17,0:178,-1:17,4:86,-1:16,8:60,-1:184,7:59,-1:17,3:86,-1:17,0:178,-1:17,4:86,-1:17,8:59,-1:183,7:60,-1:16,3:86,-1:17,0:180,-1:17,4:86,-1:16,8:60,-1:182,7:60,-1:16,3:86,-1:17,0:180,-1:17,4:86,-1:16,8:60,-1:182,7:59,-1:17,3:86,-1:17,0:180,-1:17,4:86,-1:17,8:59,-1:181,7:60,-1:16,3:87,-1:17,0:180,-1:17,4:87,-1:16,8:60,-1:180,7:60,-1:16,3:86,-1:17,0:182,-1:17,4:86,-1:16,8:60,-1:180,7:59,-1:17,3:86,-1:17,0:182,-1:17,4:86,-1:17,8:59,-1:179,7:60,-1:16,3:87,-1:17,0:182,-1:17,4:87,-1:16,8:60,-1:178,7:60,-1:16,3:86,-1:17,0:184,-1:17,4:86,-1:16,8:60,-1:178,7:59,-1:17,3:86,-1:17,0:184,-1:17,4:86,-1:17,8:59,-1:177,7:60,-1:16,3:87,-1:17,0:184,-1:17,4:87,-1:16,8:60,-1:176,7:60,-1:16,3:87,-1:17,0:184,-1:17,4:87,-1:16,8:60,-1:176,7:59,-1:17,3:86,-1:17,0:186,-1:17,4:86,-1:17,8:59,-1:175,7:60,-1:16,3:87,-1:17,0:186,-1:17,4:87,-1:16,8:60,-1:174,7:60,-1:16,3:87,-1:17,0:186,-1:17,4:87,-1:16,8:60,-1:174,7:59,-1:17,3:86,-1:17,0:188,-1:17,4:86,-1:17,8:59,-1:173,7:60,-1:16,3:87,-1:17,0:188,-1:17,4:87,-1:16,8:60,-1:172,7:60,-1:16,3:87,-1:17,0:188,-1:17,4:87,-1:16,8:60,-1:172,7:59,-1:17,3:87,-1:17,0:188,-1:17,4:87,-1:17,8:59,-1:171,7:60,-1:16,3:87,-1:17,0:190,-1:17,4:87,-1:16,8:60,-1:170,7:60,-1:16,3:87,-1:17,0:190,-1:17,4:87,-1:16,8:60,-1:170,7:59,-1:17,3:87,-1:17,0:190,-1:17,4:87,-1:17,8:59,-1:169,7:60,-1:16,3:87,-1:17,0:192,-1:17,4:87,-1:16,8:60,-1:168,7:60,-1:16,3:87,-1:17,0:192,-1:17,4:87,-1:16,8:60,-1:168,7:59,-1:17,3:87,-1:17,0:192,-1:17,4:87,-1:17,8:59,-1:167,7:60,-1:16,3:88,-1:17,0:192,-1:17,4:88,-1:16,8:60,-1:166,7:60,-1:16,3:87,-1:17,0:194,-1:17,4:87,-1:16,8:60,-1:166,7:59,-1:17,3:87,-1:17,0:194,-1:17,4:87,-1:17,8:59,-1:165,7:60,-1:16,3:88,-1:17,0:194,-1:17,4:88,-1:16,8:60,-1:164,7:60,-1:16,3:87,-1:17,0:196,-1:17,4:87,-1:16,8:60,-1:164,7:59,-1:17,3:87,-1:17,0:196,-1:17,4:87,-1:17,8:59,-1:163,7:60,-1:16,3:88,-1:17,0:196,-1:17,4:88,-1:16,8:60,-1:162,7:60,-1:16,3:88,-1:17,0:196,-1:17,4:88,-1:16,8:60,-1:162,7:59,-1:17,3:87,-1:17,0:198,-1:17,4:87,-1:17,8:59,-1:161,7:60,-1:16,3:88,-1:17,0:198,-1:17,4:88,-1:16,8:60,-1:160,7:60,-1:16,3:88,-1:17,0:198,-1:17,4:88,-1:16,8:60,-1:160,7:59,-1:17,3:87,-1:17,0:200,-1:17,4:87,-1:17,8:59,-1:159,7:60,-1:16,3:88,-1:17,0:200,-1:17,4:88,-1:16,8:60,-1:158,7:60,-1:16,3:88,-1:17,0:200,-1:17,4:88,-1:16,8:60,-1:158,7:59,-1:17,3:88,-1:17,0:200,-1:17,4:88,-1:17,8:59,-1:157,7:60,-1:16,3:88,-1:17,0:202,-1:17,4:88,-1:16,8:60,-1:156,7:60,-1:16,3:88,-1:17,0:202,-1:17,4:88,-1:16,8:60,-1:156,7:59,-1:17,3:88,-1:17,0:202,-1:17,4:88,-1:17,8:59,-1:155,7:60,-1:16,3:88,-1:17,0:204,-1:17,4:88,-1:16,8:60,-1:154,7:60,-1:16,3:88,-1:17,0:204,-1:17,4:88,-1:16,8:60,-1:154,7:59,-1:17,3:88,-1:17,0:204,-1:17,4:88,-1:17,8:59,-1:153,7:60,-1:16,3:88,-1:17,0:206,-1:17,4:88,-1:16,8:60,-1:152,7:60,-1:16,3:88,-1:17,0:206,-1:17,4:88,-1:16,8:60,-1:152,7:59,-1:17,3:88,-1:17,0:206,-1:17,4:88,-1:17,8:59,-1:151,7:60,-1:16,3:89,-1:17,0:206,-1:17,4:89,-1:16,8:60,-1:150,7:60,-1:16,3:88,-1:17,0:208,-1:17,4:88,-1:16,8:60,-1:150,7:59,-1:17,3:88,-1:17,0:208,-1:17,4:88,-1:17,8:59,-1:149,7:60,-1:16,3:89,-1:17,0:208,-1:17,4:89,-1:16,8:60,-1:148,7:60,-1:16,3:88,-1:17,0:210,-1:17,4:88,-1:16,8:60,-1:148,7:59,-1:17,3:88,-1:17,0:210,-1:17,4:88,-1:17,8:59,-1:147,7:60,-1:16,3:89,-1:17,0:210,-1:17,4:89,-1:16,8:60,-1:146,7:60,-1:16,3:88,-1:18,0:210,-1:18,4:88,-1:16,8:60,-1:146,7:59,-1:17,3:88,-1:17,0:212,-1:17,4:88,-1:17,8:59,-1:145,7:60,-1:16,3:89,-1:17,0:212,-1:17,4:89,-1:16,8:60,-1:144,7:60,-1:16,3:88,-1:18,0:212,-1:18,4:88,-1:16,8:60,-1:144,7:59,-1:17,3:88,-1:17,0:214,-1:17,4:88,-1:17,8:59,-1:143,7:60,-1:16,3:89,-1:17,0:214,-1:17,4:89,-1:16,8:60,-1:142,7:60,-1:16,3:88,-1:18,0:214,-1:18,4:88,-1:16,8:60,-1:142,7:59,-1:17,3:88,-1:18,0:214,-1:18,4:88,-1:17,8:59,-1:141,7:60,-1:16,3:89,-1:17,0:216,-1:17,4:89,-1:16,8:60,-1:140,7:60,-1:16,3:88,-1:18,0:216,-1:18,4:88,-1:16,8:60,-1:140,7:59,-1:17,3:88,-1:18,0:216,-1:18,4:88,-1:17,8:59,-1:139,7:60,-1:16,3:89,-1:17,0:218,-1:17,4:89,-1:16,8:60,-1:138,7:60,-1:16,3:88,-1:18,0:218,-1:18,4:88,-1:16,8:60,-1:138,7:59,-1:17,3:88,-1:18,0:218,-1:18,4:88,-1:17,8:59,-1:137,7:60,-1:16,3:89,-1:18,0:218,-1:18,4:89,-1:16,8:60,-1:136,7:60,-1:16,3:88,-1:18,0:220,-1:18,4:88,-1:16,8:60,-1:136,7:59,-1:17,3:88,-1:18,0:220,-1:18,4:88,-1:17,8:59,-1:135,7:60,-1:16,3:89,-1:18,0:220,-1:18,4:89,-1:16,8:60,-1:134,7:60,-1:16,3:88,-1:18,0:222,-1:18,4:88,-1:16,8:60,-1:134,7:59,-1:17,3:88,-1:18,0:222,-1:18,4:88,-1:17,8:59,-1:133,7:60,-1:16,3:89,-1:18,0:222,-1:18,4:89,-1:16,8:60,-1:132,7:60,-1:16,3:88,-1:19,0:222,-1:19,4:88,-1:16,8:60,-1:132,7:59,-1:17,3:88,-1:18,0:224,-1:18,4:88,-1:17,8:59,-1:131,7:60,-1:16,3:89,-1:18,0:224,-1:18,4:89,-1:16,8:60,-1:130,7:60,-1:16,3:88,-1:19,0:224,-1:19,4:88,-1:16,8:60,-1:130,7:59,-1:17,3:88,-1:18,0:226,-1:18,4:88,-1:17,8:59,-1:129,7:60,-1:16,3:89,-1:18,0:226,-1:18,4:89,-1:16,8:60,-1:128,7:60,-1:16,3:88,-1:19,0:226,-1:19,4:88,-1:16,8:60,-1:128,7:59,-1:17,3:88,-1:18,0:228,-1:18,4:88,-1:17,8:59,-1:127,7:60,-1:16,3:89,-1:18,0:228,-1:18,4:89,-1:16,8:60,-1:126,7:60,-1:16,3:88,-1:19,0:228,-1:19,4:88,-1:16,8:60,-1:126,7:59,-1:17,3:88,-1:19,0:228,-1:19,4:88,-1:17,8:59,-1:127,7:58,-1:18,3:86,-1:19,0:230,-1:19,4:86,-1:18,8:58,-1:128,7:57,-1:19,3:86,-1:19,0:230,-1:19,4:86,-1:19,8:57,-1:129,7:55,-1:21,3:84,-1:20,0:230,-1:20,4:84,-1:21,8:55,-1:132,7:51,-1:25,3:80,-1:21,0:232,-1:21,4:80,-1:25,8:51,-1:311,0:232,-1:488,0:232,-1:488,0:232,-1:487,0:234,-1:486,0:234,-1:486,0:234,-1:485,0:236,-1:484,0:236,-1:484,0:236,-1:484,0:236,-1:483,0:238,-1:482,0:238,-1:482,0:238,-1:482,0:238,-1:482,0:238,-1:309,5:52,-1:24,1:78,-1:20,0:236,-1:20,2:78,-1:24,6:52,-1:134,5:56,-1:20,1:82,-1:18,0:236,-1:18,2:82,-1:20,6:56,-1:131,5:58,-1:18,1:84,-1:18,0:234,-1:18,2:84,-1:18,6:58,-1:130,5:59,-1:17,1:85,-1:17,0:234,-1:17,2:85,-1:17,6:59,-1:129,5:60,-1:16,1:86,-1:17,0:234,-1:17,2:86,-1:16,6:60,-1:129,5:60,-1:16,1:86,-1:17,0:232,-1:17,2:86,-1:16,6:60,-1:130,5:60,-1:16,1:86,-1:17,0:232,-1:17,2:86,-1:16,6:60,-1:131,5:60,-1:16,1:86,-1:17,0:230,-1:17,2:86,-1:16,6:60,-1:132,5:60,-1:16,1:86,-1:17,0:230,-1:17,2:86,-1:16,6:60,-1:132,5:61,-1:15,1:87,-1:17,0:228,-1:17,2:87,-1:15,6:61,-1:133,5:60,-1:16,1:86,-1:17,0:228,-1:17,2:86,-1:16,6:60,-1:134,5:61,-1:15,1:86,-1:17,0:228,-1:17,2:86,-1:15,6:61,-1:135,5:60,-1:16,1:86,-1:17,0:226,-1:17,2:86,-1:16,6:60,-1:136,5:61,-1:15,1:86,-1:17,0:226,-1:17,2:86,-1:15,6:61,-1:137,5:60,-1:16,1:86,-1:17,0:224,-1:17,2:86,-1:16,6:60,-1:138,5:60,-1:16,1:86,-1:17,0:224,-1:17,2:86,-1:16,6:60,-1:139,5:60,-1:16,1:86,-1:17,0:222,-1:17,2:86,-1:16,6:60,-1:140,5:60,-1:16,1:86,-1:17,0:222,-1:17,2:86,-1:16,6:60,-1:141,5:60,-1:16,1:85,-1:17,0:222,-1:17,2:85,-1:16,6:60,-1:142,5:60,-1:16,1:86,-1:17,0:220,-1:17,2:86,-1:16,6:60,-1:143,5:60,-1:16,1:85,-1:17,0:220,-1:17,2:85,-1:16,6:60,-1:144,5:60,-1:16,1:86,-1:17,0:218,-1:17,2:86,-1:16,6:60,-1:145,5:60,-1:16,1:85,-1:17,0:218,-1:17,2:85,-1:16,6:60,-1:146,5:60,-1:16,1:86,-1:17,0:216,-1:17,2:86,-1:16,6:60,-1:147,5:60,-1:16,1:85,-1:17,0:216,-1:17,2:85,-1:16,6:60,-1:148,5:60,-1:16,1:85,-1:17,0:216,-1:17,2:85,-1:16,6:60,-1:149,5:60,-1:16,1:85,-1:17,0:214,-1:17,2:85,-1:16,6:60,-1:150,5:60,-1:16,1:85,-1:17,0:214,-1:17,2:85,-1:16,6:60,-1:151,5:60,-1:16,1:85,-1:17,0:212,-1:17,2:85,-1:16,6:60,-1:152,5:60,-1:16,1:85,-1:17,0:212,-1:17,2:85,-1:16,6:60,-1:152,5:61,-1:15,1:85,-1:17,0:212,-1:17,2:85,-1:15,6:61,-1:153,5:60,-1:16,1:85,-1:17,0:210,-1:17,2:85,-1:16,6:60,-1:154,5:61,-1:15,1:85,-1:17,0:210,-1:17,2:85,-1:15,6:61,-1:155,5:60,-1:16,1:85,-1:17,0:208,-1:17,2:85,-1:16,6:60,-1:156,5:61,-1:15,1:85,-1:17,0:208,-1:17,2:85,-1:15,6:61,-1:157,5:60,-1:16,1:84,-1:17,0:208,-1:17,2:84,-1:16,6:60,-1:158,5:60,-1:16,1:85,-1:17,0:206,-1:17,2:85,-1:16,6:60,-1:159,5:60,-1:16,1:84,-1:17,0:206,-1:17,2:84,-1:16,6:60,-1:160,5:60,-1:16,1:85,-1:17,0:204,-1:17,2:85,-1:16,6:60,-1:161,5:60,-1:16,1:84,-1:17,0:204,-1:17,2:84,-1:16,6:60,-1:162,5:60,-1:16,1:84,-1:17,0:204,-1:17,2:84,-1:16,6:60,-1:163,5:60,-1:16,1:84,-1:17,0:202,-1:17,2:84,-1:16,6:60,-1:164,5:60,-1:16,1:84,-1:17,0:202,-1:17,2:84,-1:16,6:60,-1:165,5:60,-1:16,1:84,-1:17,0:200,-1:17,2:84,-1:16,6:60,-1:166,5:60,-1:16,1:84,-1:17,0:200,-1:17,2:84,-1:16,6:60,-1:167,5:60,-1:16,1:83,-1:17,0:200,-1:17,2:83,-1:16,6:60,-1:168,5:60,-1:16,1:84,-1:17,0:198,-1:17,2:84,-1:16,6:60,-1:169,5:60,-1:16,1:83,-1:17,0:198,-1:17,2:83,-1:16,6:60,-1:170,5:60,-1:16,1:84,-1:17,0:196,-1:17,2:84,-1:16,6:60,-1:170,5:61,-1:15,1:84,-1:17,0:196,-1:17,2:84,-1:15,6:61,-1:171,5:60,-1:16,1:83,-1:17,0:196,-1:17,2:83,-1:16,6:60,-1:172,5:61,-1:15,1:84,-1:17,0:194,-1:17,2:84,-1:15,6:61,-1:173,5:60,-1:16,1:83,-1:17,0:194,-1:17,2:83,-1:16,6:60,-1:174,5:61,-1:15,1:83,-1:17,0:194,-1:17,2:83,-1:15,6:61,-1:175,5:60,-1:16,1:83,-1:17,0:192,-1:17,2:83,-1:16,6:60,-1:176,5:60,-1:16,1:83,-1:17,0:192,-1:17,2:83,-1:16,6:60,-1:177,5:60,-1:16,1:83,-1:17,0:190,-1:17,2:83,-1:16,6:60,-1:178,5:60,-1:16,1:83,-1:17,0:190,-1:17,2:83,-1:16,6:60,-1:179,5:60,-1:16,1:83,-1:17,0:188,-1:17,2:83,-1:16,6:60,-1:180,5:60,-1:16,1:83,-1:17,0:188,-1:17,2:83,-1:16,6:60,-1:181,5:60,-1:16,1:83,-1:17,0:186,-1:17,2:83,-1:16,6:60,-1:182,5:60,-1:16,1:84,-1:17,0:184,-1:17,2:84,-1:16,6:60,-1:183,5:60,-1:16,1:83,-1:17,0:184,-1:17,2:83,-1:16,6:60,-1:184,5:60,-1:16,1:84,-1:17,0:182,-1:17,2:84,-1:16,6:60,-1:185,5:60,-1:16,1:83,-1:17,0:182,-1:17,2:83,-1:16,6:60,-1:186,5:60,-1:16,1:84,-1:17,0:180,-1:17,2:84,-1:16,6:60,-1:187,5:60,-1:16,1:83,-1:17,0:180,-1:17,2:83,-1:16,6:60,-1:188,5:60,-1:16,1:84,-1:17,0:178,-1:17,2:84,-1:16,6:60,-1:188,5:61,-1:15,1:84,-1:17,0:178,-1:17,2:84,-1:15,6:61,-1:189,5:60,-1:16,1:83,-1:17,0:178,-1:17,2:83,-1:16,6:60,-1:190,5:61,-1:15,1:84,-1:17,0:176,-1:17,2:84,-1:15,6:61,-1:191,5:60,-1:16,1:84,-1:17,0:174,-1:17,2:84,-1:16,6:60,-1:192,5:61,-1:15,1:84,-1:17,0:174,-1:17,2:84,-1:15,6:61,-1:193,5:60,-1:16,1:84,-1:17,0:172,-1:17,2:84,-1:16,6:60,-1:194,5:61,-1:15,1:85,-1:17,0:170,-1:17,2:85,-1:15,6:61,-1:195,5:60,-1:16,1:85,-1:17,0:168,-1:17,2:85,-1:16,6:60,-1:196,5:60,-1:16,1:86,-1:17,0:166,-1:17,2:86,-1:16,6:60,-1:197,5:60,-1:16,1:86,-1:17,0:164,-1:17,2:86,-1:16,6:60,-1:198,5:60,-1:16,1:87,-1:17,0:162,-1:17,2:87,-1:16,6:60,-1:199,5:60,-1:16,1:87,-1:19,0:156,-1:19,2:87,-1:16,6:60,-1:200,5:60,-1:16,1:88,-1:21,0:150,-1:21,2:88,-1:16,6:60,-1:201,5:60,-1:16,1:88,-1:24,0:142,-1:24,2:88,-1:16,6:60,-1:202,5:60,-1:16,1:89,-1:188,2:89,-1:16,6:60,-1:203,5:60,-1:16,1:88,-1:188,2:88,-1:16,6:60,-1:204,5:60,-1:16,1:89,-1:186,2:89,-1:16,6:60,-1:205,5:60,-1:16,1:88,-1:186,2:88,-1:16,6:60,-1:206,5:60,-1:16,1:89,-1:184,2:89,-1:16,6:60,-1:207,5:60,-1:16,1:88,-1:184,2:88,-1:16,6:60,-1:208,5:60,-1:16,1:89,-1:182,2:89,-1:16,6:60,-1:208,5:61,-1:15,1:89,-1:182,2:89,-1:15,6:61,-1:209,5:60,-1:16,1:89,-1:180,2:89,-1:16,6:60,-1:210,5:61,-1:15,1:89,-1:180,2:89,-1:15,6:61,-1:211,5:60,-1:16,1:89,-1:178,2:89,-1:16,6:60,-1:212,5:61,-1:15,1:89,-1:178,2:89,-1:15,6:61,-1:213,5:60,-1:16,1:89,-1:176,2:89,-1:16,6:60,-1:214,5:60,-1:16,1:88,-1:178,2:88,-1:16,6:60,-1:215,5:60,-1:16,1:87,-1:178,2:87,-1:16,6:60,-1:216,5:60,-1:16,1:86,-1:180,2:86,-1:16,6:60,-1:217,5:60,-1:16,1:83,-1:184,2:83,-1:16,6:60,-1:218,5:60,-1:16,1:80,-1:190,2:80,-1:16,6:60,-1:219,5:60,-1:16,1:70,-1:208,2:70,-1:16,6:60,-1:220,5:60,-1:16,1:60,-1:228,2:60,-1:16,6:60,-1:221,5:60,-1:16,1:50,-1:246,2:50,-1:16,6:60,-1:222,5:60,-1:16,1:40,-1:266,2:40,-1:16,6:60,-1:223,5:60,-1:16,1:30,-1:284,2:30,-1:16,6:60,-1:224,5:60,-1:17,1:19,-1:304,2:19,-1:17,6:60,-1:225,5:58,-1:20,1:8,-1:322,2:8,-1:20,6:58,-1:226,5:58,-1:378,6:58,-1:226,5:57,-1:380,6:57,-1:227,5:54,-1:384,6:54,-1:228,5:47,-1:398,6:47,-1:229,5:36,-1:418,6:36,-1:230,5:27,-1:436,6:27,-1:231,5:16,-1:456,6:16,-1:234,5:4,-1:476,6:4,-1:13078", "panes": [{ "cx": 200, "cy": 149, "area": 40688 }, { "cx": 44, "cy": 218, "area": 8791 }, { "cx": 355, "cy": 218, "area": 8791 }, { "cx": 37, "cy": 101, "area": 8810 }, { "cx": 362, "cy": 101, "area": 8810 }, { "cx": -42, "cy": 223, "area": 6718 }, { "cx": 441, "cy": 223, "area": 6718 }, { "cx": -47, "cy": 84, "area": 8048 }, { "cx": 446, "cy": 84, "area": 8048 }] } }, "cockpit4": { "rle": "-1:2026,1:55,-1:238,2:55,-1:49,1:61,-1:232,2:61,-1:43,1:65,-1:230,2:65,-1:38,1:68,-1:228,2:68,-1:33,1:72,-1:226,2:72,-1:28,1:74,-1:226,2:74,-1:24,1:76,-1:226,2:76,-1:19,1:80,-1:224,2:80,-1:11,1:85,-1:224,2:85,-1:3,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:88,-1:224,2:88,1:87,-1:226,2:87,1:87,-1:226,2:87,1:87,-1:226,2:87,1:86,-1:228,2:86,1:85,-1:230,2:85,1:84,-1:232,2:84,1:83,-1:234,2:83,-1:1,1:79,-1:240,2:79,-1:4,1:75,-1:244,2:75,-1:8,1:71,-1:248,2:71,-1:12,1:66,-1:254,2:66,-1:16,1:62,-1:258,2:62,-1:20,1:57,-1:264,2:57,-1:24,1:53,-1:268,2:53,-1:28,1:48,-1:274,2:48,-1:31,1:44,-1:280,2:44,-1:34,1:39,-1:286,2:39,-1:38,1:34,-1:91,0:110,-1:91,2:34,-1:42,1:30,-1:90,0:116,-1:90,2:30,-1:46,1:25,-1:51,0:200,-1:51,2:25,-1:50,1:20,-1:52,0:204,-1:52,2:20,-1:54,1:11,-1:58,0:206,-1:58,2:11,-1:28,3:1,-1:30,1:4,-1:60,0:210,-1:60,2:4,-1:30,4:1,3:2,-1:92,0:212,-1:92,4:2,3:3,-1:88,0:218,-1:88,4:3,3:4,-1:85,0:222,-1:85,4:4,3:4,-1:82,0:228,-1:82,4:4,3:4,-1:80,0:232,-1:80,4:4,3:5,-1:77,0:236,-1:77,4:5,3:4,-1:75,0:242,-1:75,4:4,3:4,-1:73,0:246,-1:73,4:4,3:4,-1:70,0:252,-1:70,4:4,3:3,-1:69,0:256,-1:69,4:3,3:2,-1:67,0:262,-1:67,4:2,3:1,-1:65,0:268,-1:65,4:1,-1:63,0:274,-1:123,0:280,-1:118,0:284,-1:113,0:290,-1:107,0:296,-1:97,0:310,-1:86,0:318,-1:80,0:322,-1:77,0:324,-1:74,0:328,-1:70,0:332,-1:65,0:338,-1:58,0:346,-1:50,0:354,-1:41,0:364,-1:33,0:370,-1:27,0:376,-1:21,0:382,-1:16,0:386,-1:12,0:390,-1:9,0:392,-1:8,0:392,-1:7,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:7,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:7,0:394,-1:6,0:394,-1:6,0:394,-1:7,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:8,0:392,-1:9,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:11,0:388,-1:12,0:388,-1:12,0:388,-1:13,0:386,-1:14,0:386,-1:15,0:384,-1:16,0:384,-1:16,0:384,-1:16,0:384,-1:16,0:384,-1:17,0:382,-1:18,0:382,-1:20,0:378,-1:24,0:374,-1:29,0:368,-1:34,0:364,-1:40,0:356,-1:46,0:352,-1:50,0:348,-1:54,0:344,-1:59,0:338,-1:66,0:330,-1:73,0:324,-1:78,0:320,-1:83,0:314,-1:88,0:310,-1:92,0:306,-1:149,0:196,-1:213,0:178,-1:226,0:170,-1:232,0:166,-1:247,0:140,-1:262,0:136,-1:266,0:132,-1:270,0:16,-1:96,0:16,-1:24136", "panes": [{ "cx": 200, "cy": 141, "area": 71592 }, { "cx": 43, "cy": 22, "area": 2657 }, { "cx": 356, "cy": 22, "area": 2657 }, { "cx": 1, "cy": 50, "area": 41 }, { "cx": 398, "cy": 50, "area": 41 }], "wide": { "rle": "-1:3678,5:5,-1:103,1:55,-1:238,2:55,-1:103,6:5,-1:153,5:11,-1:97,1:61,-1:232,2:61,-1:97,6:11,-1:149,5:14,-1:92,1:65,-1:230,2:65,-1:92,6:14,-1:147,5:17,-1:88,1:68,-1:228,2:68,-1:88,6:17,-1:145,5:20,-1:83,1:72,-1:226,2:72,-1:83,6:20,-1:143,5:23,-1:79,1:74,-1:226,2:74,-1:79,6:23,-1:141,5:26,-1:75,1:76,-1:226,2:76,-1:75,6:26,-1:140,5:28,-1:70,1:80,-1:224,2:80,-1:70,6:28,-1:139,5:31,-1:63,1:85,-1:224,2:85,-1:63,6:31,-1:137,5:34,-1:58,1:88,-1:224,2:88,-1:58,6:34,-1:136,5:36,-1:53,1:91,-1:224,2:91,-1:53,6:36,-1:135,5:39,-1:50,1:92,-1:224,2:92,-1:50,6:39,-1:133,5:41,-1:48,1:93,-1:224,2:93,-1:48,6:41,-1:132,5:42,-1:46,1:94,-1:224,2:94,-1:46,6:42,-1:131,5:44,-1:45,1:94,-1:224,2:94,-1:45,6:44,-1:130,5:45,-1:44,1:94,-1:224,2:94,-1:44,6:45,-1:129,5:46,-1:43,1:95,-1:224,2:95,-1:43,6:46,-1:128,5:46,-1:44,1:93,-1:226,2:93,-1:44,6:46,-1:127,5:48,-1:43,1:93,-1:226,2:93,-1:43,6:48,-1:125,5:48,-1:44,1:93,-1:226,2:93,-1:44,6:48,-1:124,5:48,-1:45,1:91,-1:228,2:91,-1:45,6:48,-1:123,5:49,-1:46,1:89,-1:230,2:89,-1:46,6:49,-1:122,5:48,-1:48,1:87,-1:232,2:87,-1:48,6:48,-1:121,5:48,-1:51,1:84,-1:234,2:84,-1:51,6:48,-1:120,5:47,-1:54,1:79,-1:240,2:79,-1:54,6:47,-1:119,5:47,-1:23,3:3,-1:31,1:75,-1:244,2:75,-1:31,4:3,-1:23,6:47,-1:118,5:46,-1:21,3:9,-1:30,1:71,-1:248,2:71,-1:30,4:9,-1:21,6:46,-1:118,5:46,-1:20,3:12,-1:30,1:66,-1:254,2:66,-1:30,4:12,-1:20,6:46,-1:117,5:46,-1:20,3:15,-1:30,1:62,-1:258,2:62,-1:30,4:15,-1:20,6:46,-1:116,5:45,-1:20,3:18,-1:30,1:57,-1:264,2:57,-1:30,4:18,-1:20,6:45,-1:115,5:45,-1:20,3:21,-1:30,1:53,-1:268,2:53,-1:30,4:21,-1:20,6:45,-1:114,5:45,-1:19,3:24,-1:30,1:48,-1:274,2:48,-1:30,4:24,-1:19,6:45,-1:113,5:45,-1:19,3:27,-1:29,1:44,-1:280,2:44,-1:29,4:27,-1:19,6:45,-1:112,5:44,-1:19,3:30,-1:29,1:39,-1:286,2:39,-1:29,4:30,-1:19,6:44,-1:112,5:44,-1:18,3:33,-1:29,1:34,-1:91,0:110,-1:91,2:34,-1:29,4:33,-1:18,6:44,-1:111,5:44,-1:18,3:36,-1:29,1:30,-1:90,0:116,-1:90,2:30,-1:29,4:36,-1:18,6:44,-1:110,5:44,-1:18,3:38,-1:29,1:25,-1:51,0:200,-1:51,2:25,-1:29,4:38,-1:18,6:44,-1:110,5:43,-1:18,3:41,-1:29,1:20,-1:52,0:204,-1:52,2:20,-1:29,4:41,-1:18,6:43,-1:109,5:44,-1:17,3:44,-1:29,1:11,-1:58,0:206,-1:58,2:11,-1:29,4:44,-1:17,6:44,-1:108,5:43,-1:17,3:47,-1:30,1:4,-1:60,0:210,-1:60,2:4,-1:30,4:47,-1:17,6:43,-1:108,5:43,-1:17,3:48,-1:92,0:212,-1:92,4:48,-1:17,6:43,-1:107,5:43,-1:17,3:50,-1:88,0:218,-1:88,4:50,-1:17,6:43,-1:106,5:43,-1:17,3:51,-1:85,0:222,-1:85,4:51,-1:17,6:43,-1:106,5:42,-1:17,3:52,-1:82,0:228,-1:82,4:52,-1:17,6:42,-1:105,5:43,-1:16,3:53,-1:80,0:232,-1:80,4:53,-1:16,6:43,-1:104,5:42,-1:17,3:54,-1:77,0:236,-1:77,4:54,-1:17,6:42,-1:104,5:42,-1:16,3:54,-1:75,0:242,-1:75,4:54,-1:16,6:42,-1:104,5:42,-1:16,3:54,-1:73,0:246,-1:73,4:54,-1:16,6:42,-1:103,5:42,-1:16,3:55,-1:70,0:252,-1:70,4:55,-1:16,6:42,-1:102,5:42,-1:16,3:54,-1:69,0:256,-1:69,4:54,-1:16,6:42,-1:102,5:41,-1:17,3:53,-1:67,0:262,-1:67,4:53,-1:17,6:41,-1:102,5:41,-1:16,3:53,-1:65,0:268,-1:65,4:53,-1:16,6:41,-1:102,5:41,-1:16,3:51,-1:64,0:274,-1:64,4:51,-1:16,6:41,-1:101,5:42,-1:15,3:50,-1:63,0:280,-1:63,4:50,-1:15,6:42,-1:100,5:41,-1:16,3:48,-1:63,0:284,-1:63,4:48,-1:16,6:41,-1:100,5:41,-1:16,3:47,-1:61,0:290,-1:61,4:47,-1:16,6:41,-1:100,5:41,-1:15,3:46,-1:60,0:296,-1:60,4:46,-1:15,6:41,-1:100,5:40,-1:16,3:45,-1:54,0:310,-1:54,4:45,-1:16,6:40,-1:100,5:40,-1:16,3:44,-1:51,0:318,-1:51,4:44,-1:16,6:40,-1:99,5:41,-1:15,3:44,-1:50,0:322,-1:50,4:44,-1:15,6:41,-1:98,5:41,-1:15,3:44,-1:49,0:324,-1:49,4:44,-1:15,6:41,-1:98,5:41,-1:15,3:43,-1:48,0:328,-1:48,4:43,-1:15,6:41,-1:98,5:40,-1:16,3:42,-1:47,0:332,-1:47,4:42,-1:16,6:40,-1:98,5:40,-1:16,3:42,-1:44,0:338,-1:44,4:42,-1:16,6:40,-1:98,5:40,-1:15,3:42,-1:41,0:346,-1:41,4:42,-1:15,6:40,-1:98,5:40,-1:15,3:42,-1:37,0:354,-1:37,4:42,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:33,0:364,-1:33,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:30,0:370,-1:30,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:28,0:376,-1:28,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:25,0:382,-1:25,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:23,0:386,-1:23,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:21,0:390,-1:21,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:16,3:40,-1:19,0:392,-1:19,4:40,-1:16,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:19,0:394,-1:19,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:40,-1:20,0:392,-1:20,4:40,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:15,3:41,-1:19,0:392,-1:19,4:41,-1:15,6:40,-1:98,5:40,-1:16,3:40,-1:19,0:392,-1:19,4:40,-1:16,6:40,-1:98,5:40,-1:16,3:40,-1:19,0:392,-1:19,4:40,-1:16,6:40,-1:98,5:41,-1:15,3:40,-1:19,0:392,-1:19,4:40,-1:15,6:41,-1:98,5:41,-1:15,3:40,-1:19,0:392,-1:19,4:40,-1:15,6:41,-1:98,5:41,-1:15,3:40,-1:19,0:392,-1:19,4:40,-1:15,6:41,-1:99,5:39,-1:17,3:38,-1:20,0:392,-1:20,4:38,-1:17,6:39,-1:100,5:39,-1:17,3:38,-1:20,0:392,-1:20,4:38,-1:17,6:39,-1:100,5:39,-1:17,3:38,-1:20,0:392,-1:20,4:38,-1:17,6:39,-1:101,5:37,-1:19,3:36,-1:21,0:392,-1:21,4:36,-1:19,6:37,-1:103,5:35,-1:21,3:34,-1:22,0:392,-1:22,4:34,-1:21,6:35,-1:105,5:33,-1:23,3:32,-1:23,0:392,-1:23,4:32,-1:23,6:33,-1:109,5:27,-1:29,3:26,-1:26,0:392,-1:26,4:26,-1:29,6:27,-1:220,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:328,0:392,-1:221,9:26,-1:29,7:26,-1:26,0:392,-1:26,8:26,-1:29,10:26,-1:111,9:32,-1:23,7:32,-1:23,0:392,-1:23,8:32,-1:23,10:32,-1:107,9:34,-1:21,7:34,-1:22,0:392,-1:22,8:34,-1:21,10:34,-1:105,9:36,-1:19,7:36,-1:21,0:392,-1:21,8:36,-1:19,10:36,-1:103,9:38,-1:17,7:38,-1:20,0:392,-1:20,8:38,-1:17,10:38,-1:102,9:38,-1:17,7:38,-1:20,0:392,-1:20,8:38,-1:17,10:38,-1:102,9:38,-1:17,7:38,-1:20,0:392,-1:20,8:38,-1:17,10:38,-1:101,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:19,0:392,-1:19,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:40,-1:20,0:390,-1:20,8:40,-1:15,10:40,-1:100,9:40,-1:15,7:41,-1:19,0:390,-1:19,8:41,-1:15,10:40,-1:100,9:40,-1:15,7:41,-1:19,0:390,-1:19,8:41,-1:15,10:40,-1:100,9:40,-1:15,7:41,-1:19,0:390,-1:19,8:41,-1:15,10:40,-1:100,9:40,-1:15,7:41,-1:19,0:390,-1:19,8:41,-1:15,10:40,-1:100,9:40,-1:16,7:40,-1:19,0:390,-1:19,8:40,-1:16,10:40,-1:100,9:40,-1:16,7:40,-1:19,0:390,-1:19,8:40,-1:16,10:40,-1:100,9:41,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:41,-1:100,9:41,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:41,-1:100,9:41,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:41,-1:101,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:19,0:390,-1:19,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:20,0:388,-1:20,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:20,0:388,-1:20,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:20,0:388,-1:20,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:21,0:386,-1:21,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:21,0:386,-1:21,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:40,-1:22,0:384,-1:22,8:40,-1:15,10:40,-1:102,9:40,-1:15,7:41,-1:21,0:384,-1:21,8:41,-1:15,10:40,-1:102,9:40,-1:15,7:41,-1:21,0:384,-1:21,8:41,-1:15,10:40,-1:102,9:40,-1:15,7:41,-1:21,0:384,-1:21,8:41,-1:15,10:40,-1:102,9:40,-1:15,7:42,-1:20,0:384,-1:20,8:42,-1:15,10:40,-1:102,9:40,-1:16,7:41,-1:21,0:382,-1:21,8:41,-1:16,10:40,-1:102,9:40,-1:16,7:41,-1:21,0:382,-1:21,8:41,-1:16,10:40,-1:102,9:41,-1:15,7:42,-1:22,0:378,-1:22,8:42,-1:15,10:41,-1:103,9:39,-1:17,7:40,-1:25,0:374,-1:25,8:40,-1:17,10:39,-1:104,9:39,-1:17,7:40,-1:28,0:368,-1:28,8:40,-1:17,10:39,-1:104,9:39,-1:17,7:40,-1:30,0:364,-1:30,8:40,-1:17,10:39,-1:105,9:37,-1:19,7:38,-1:35,0:356,-1:35,8:38,-1:19,10:37,-1:107,9:35,-1:21,7:36,-1:38,0:352,-1:38,8:36,-1:21,10:35,-1:109,9:33,-1:23,7:34,-1:41,0:348,-1:41,8:34,-1:23,10:33,-1:113,9:27,-1:29,7:28,-1:46,0:344,-1:46,8:28,-1:29,10:27,-1:249,0:338,-1:386,0:330,-1:393,0:324,-1:398,0:320,-1:403,0:314,-1:408,0:310,-1:412,0:306,-1:469,0:196,-1:533,0:178,-1:546,0:170,-1:552,0:166,-1:567,0:140,-1:582,0:136,-1:586,0:132,-1:590,0:16,-1:96,0:16,-1:43496", "panes": [{ "cx": 200, "cy": 141, "area": 71592 }, { "cx": 42, "cy": 22, "area": 2725 }, { "cx": 357, "cy": 22, "area": 2725 }, { "cx": -33, "cy": 81, "area": 4035 }, { "cx": 432, "cy": 81, "area": 4035 }, { "cx": -87, "cy": 68, "area": 5002 }, { "cx": 486, "cy": 68, "area": 5002 }, { "cx": -35, "cy": 185, "area": 3151 }, { "cx": 434, "cy": 185, "area": 3151 }, { "cx": -90, "cy": 185, "area": 3135 }, { "cx": 489, "cy": 185, "area": 3135 }] } }, "cockpit5": { "rle": "-1:4013,4:61,-1:253,3:61,-1:23,4:65,-1:249,3:65,-1:21,4:65,-1:249,3:65,-1:20,4:67,-1:247,3:67,-1:19,4:67,-1:247,3:67,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:25,0:203,-1:25,3:64,-1:19,4:64,-1:23,0:207,-1:23,3:64,-1:19,4:63,-1:24,0:207,-1:24,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:61,-1:23,0:213,-1:23,3:61,-1:19,4:61,-1:23,0:213,-1:23,3:61,-1:19,4:60,-1:24,0:213,-1:24,3:60,-1:19,4:60,-1:24,0:213,-1:24,3:60,-1:19,4:59,-1:25,0:213,-1:25,3:59,-1:19,4:57,-1:27,0:213,-1:27,3:57,-1:19,4:52,-1:32,0:213,-1:32,3:52,-1:19,4:48,-1:35,0:215,-1:35,3:48,-1:19,4:44,-1:39,0:215,-1:39,3:44,-1:19,4:40,-1:43,0:215,-1:43,3:40,-1:19,4:35,-1:48,0:215,-1:48,3:35,-1:19,4:31,-1:52,0:215,-1:52,3:31,-1:19,4:27,-1:56,0:215,-1:56,3:27,-1:19,4:22,-1:61,0:215,-1:61,3:22,-1:19,4:18,-1:65,0:215,-1:65,3:18,-1:20,4:13,-1:69,0:215,-1:69,3:13,-1:21,4:9,-1:73,0:215,-1:73,3:9,-1:23,4:2,-1:78,0:215,-1:78,3:2,-1:104,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:182,0:219,-1:181,0:219,-1:154,1:2,-1:25,0:219,-1:25,2:2,-1:122,1:9,-1:23,0:219,-1:23,2:9,-1:113,1:13,-1:23,0:219,-1:23,2:13,-1:104,1:19,-1:22,0:219,-1:22,2:19,-1:95,1:23,-1:22,0:219,-1:22,2:23,-1:86,1:28,-1:22,0:219,-1:22,2:28,-1:77,1:32,-1:22,0:219,-1:22,2:32,-1:69,1:36,-1:22,0:219,-1:22,2:36,-1:60,1:41,-1:22,0:219,-1:22,2:41,-1:51,1:45,-1:21,0:221,-1:21,2:45,-1:42,1:50,-1:21,0:221,-1:21,2:50,-1:33,1:54,-1:21,0:221,-1:21,2:54,-1:24,1:59,-1:21,0:221,-1:21,2:59,-1:17,1:61,-1:21,0:221,-1:21,2:61,-1:14,1:61,-1:22,0:221,-1:22,2:61,-1:13,1:61,-1:22,0:221,-1:22,2:61,-1:12,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:19,0:227,-1:19,2:62,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:60,-1:19,0:231,-1:19,2:60,-1:11,1:60,-1:19,0:231,-1:19,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:58,-1:17,0:239,-1:17,2:58,-1:12,1:57,-1:17,0:239,-1:17,2:57,-1:13,1:55,-1:19,0:239,-1:19,2:55,-1:15,1:27,-1:45,0:239,-1:45,2:27,-1:89,0:239,-1:160,0:241,-1:159,0:241,-1:159,0:241,-1:160,0:239,-1:161,0:239,-1:163,0:235,-1:34882", "panes": [{ "cx": 200, "cy": 128, "area": 38905 }, { "cx": 37, "cy": 150, "area": 6560 }, { "cx": 363, "cy": 150, "area": 6560 }, { "cx": 360, "cy": 40, "area": 3904 }, { "cx": 40, "cy": 40, "area": 3904 }], "wide": { "rle": "-1:7290,7:53,-1:30,4:61,-1:253,3:61,-1:29,8:53,-1:178,7:57,-1:26,4:65,-1:249,3:65,-1:25,8:57,-1:175,7:59,-1:25,4:65,-1:249,3:65,-1:24,8:59,-1:174,7:59,-1:24,4:67,-1:247,3:67,-1:23,8:59,-1:173,7:61,-1:23,4:67,-1:247,3:67,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:172,7:61,-1:23,4:66,-1:249,3:66,-1:22,8:61,-1:173,7:60,-1:23,4:66,-1:249,3:66,-1:22,8:60,-1:174,7:60,-1:23,4:66,-1:249,3:66,-1:22,8:60,-1:174,7:60,-1:23,4:66,-1:249,3:66,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:65,-1:251,3:65,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:253,3:64,-1:22,8:60,-1:174,7:60,-1:23,4:64,-1:25,0:203,-1:25,3:64,-1:22,8:60,-1:175,7:59,-1:23,4:64,-1:23,0:207,-1:23,3:64,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:24,0:207,-1:24,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:23,0:209,-1:23,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:23,0:209,-1:23,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:23,0:209,-1:23,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:22,0:211,-1:22,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:22,0:211,-1:22,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:22,0:211,-1:22,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:22,0:211,-1:22,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:63,-1:22,0:211,-1:22,3:63,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:23,0:211,-1:23,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:22,0:213,-1:22,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:22,0:213,-1:22,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:62,-1:22,0:213,-1:22,3:62,-1:22,8:59,-1:176,7:59,-1:23,4:61,-1:23,0:213,-1:23,3:61,-1:22,8:59,-1:176,7:59,-1:23,4:61,-1:23,0:213,-1:23,3:61,-1:22,8:59,-1:177,7:58,-1:23,4:60,-1:24,0:213,-1:24,3:60,-1:22,8:58,-1:178,7:58,-1:23,4:60,-1:24,0:213,-1:24,3:60,-1:22,8:58,-1:178,7:58,-1:23,4:59,-1:25,0:213,-1:25,3:59,-1:22,8:58,-1:178,7:58,-1:23,4:57,-1:27,0:213,-1:27,3:57,-1:22,8:58,-1:178,7:58,-1:23,4:52,-1:32,0:213,-1:32,3:52,-1:22,8:58,-1:178,7:58,-1:23,4:48,-1:35,0:215,-1:35,3:48,-1:22,8:58,-1:178,7:58,-1:23,4:44,-1:39,0:215,-1:39,3:44,-1:22,8:58,-1:178,7:58,-1:23,4:40,-1:43,0:215,-1:43,3:40,-1:22,8:58,-1:178,7:58,-1:23,4:35,-1:48,0:215,-1:48,3:35,-1:22,8:58,-1:178,7:58,-1:23,4:31,-1:52,0:215,-1:52,3:31,-1:22,8:58,-1:178,7:58,-1:23,4:27,-1:56,0:215,-1:56,3:27,-1:22,8:58,-1:178,7:58,-1:23,4:22,-1:61,0:215,-1:61,3:22,-1:22,8:58,-1:178,7:58,-1:23,4:18,-1:65,0:215,-1:65,3:18,-1:22,8:58,-1:178,7:58,-1:24,4:13,-1:69,0:215,-1:69,3:13,-1:23,8:58,-1:178,7:58,-1:24,4:9,-1:73,0:215,-1:73,3:9,-1:23,8:58,-1:178,7:57,-1:27,4:2,-1:78,0:215,-1:78,3:2,-1:26,8:57,-1:178,7:57,-1:106,0:217,-1:105,8:57,-1:178,7:56,-1:107,0:217,-1:106,8:56,-1:178,7:55,-1:108,0:217,-1:107,8:55,-1:178,7:53,-1:110,0:217,-1:109,8:53,-1:179,7:48,-1:114,0:217,-1:113,8:48,-1:180,7:43,-1:119,0:217,-1:118,8:43,-1:180,7:38,-1:124,0:217,-1:123,8:38,-1:180,7:34,-1:128,0:217,-1:127,8:34,-1:180,7:29,-1:133,0:217,-1:132,8:29,-1:180,7:24,-1:138,0:217,-1:137,8:24,-1:181,7:19,-1:142,0:217,-1:141,8:19,-1:182,7:14,-1:146,0:219,-1:145,8:14,-1:183,7:8,-1:151,0:219,-1:150,8:8,-1:186,7:2,-1:128,1:2,-1:25,0:219,-1:25,2:2,-1:127,8:2,-1:313,1:9,-1:23,0:219,-1:23,2:9,-1:433,1:13,-1:23,0:219,-1:23,2:13,-1:424,1:19,-1:22,0:219,-1:22,2:19,-1:415,1:23,-1:22,0:219,-1:22,2:23,-1:406,1:28,-1:22,0:219,-1:22,2:28,-1:397,1:32,-1:22,0:219,-1:22,2:32,-1:389,1:36,-1:22,0:219,-1:22,2:36,-1:380,1:41,-1:22,0:219,-1:22,2:41,-1:371,1:45,-1:21,0:221,-1:21,2:45,-1:362,1:50,-1:21,0:221,-1:21,2:50,-1:353,1:54,-1:21,0:221,-1:21,2:54,-1:344,1:59,-1:21,0:221,-1:21,2:59,-1:337,1:61,-1:21,0:221,-1:21,2:61,-1:334,1:61,-1:22,0:221,-1:22,2:61,-1:333,1:61,-1:22,0:221,-1:22,2:61,-1:308,5:1,-1:23,1:62,-1:22,0:221,-1:22,2:62,-1:22,6:1,-1:279,5:8,-1:21,1:62,-1:22,0:221,-1:22,2:62,-1:20,6:8,-1:270,5:13,-1:20,1:62,-1:22,0:221,-1:22,2:62,-1:19,6:13,-1:262,5:17,-1:20,1:62,-1:21,0:223,-1:21,2:62,-1:19,6:17,-1:253,5:23,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:23,-1:244,5:27,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:27,-1:236,5:31,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:31,-1:227,5:36,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:36,-1:218,5:40,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:40,-1:210,5:44,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:44,-1:201,5:49,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:49,-1:194,5:51,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:51,-1:191,5:52,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:52,-1:190,5:52,-1:19,1:62,-1:21,0:223,-1:21,2:62,-1:18,6:52,-1:189,5:53,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:53,-1:188,5:53,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:53,-1:188,5:53,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:53,-1:188,5:53,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:53,-1:188,5:53,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:53,-1:187,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:20,0:225,-1:20,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:62,-1:19,0:227,-1:19,2:62,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:186,5:54,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:54,-1:185,5:55,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:20,0:227,-1:20,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:19,0:229,-1:19,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:55,-1:184,5:55,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:55,-1:183,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:61,-1:18,0:231,-1:18,2:61,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:19,0:231,-1:19,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:19,0:231,-1:19,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:182,5:56,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:56,-1:181,5:57,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:18,0:233,-1:18,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:180,5:57,-1:19,1:60,-1:17,0:235,-1:17,2:60,-1:18,6:57,-1:179,5:58,-1:19,1:60,-1:16,0:237,-1:16,2:60,-1:18,6:58,-1:178,5:58,-1:19,1:60,-1:16,0:237,-1:16,2:60,-1:18,6:58,-1:178,5:58,-1:19,1:60,-1:16,0:237,-1:16,2:60,-1:18,6:58,-1:178,5:58,-1:19,1:60,-1:16,0:237,-1:16,2:60,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:17,0:237,-1:17,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:58,-1:178,5:58,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:58,-1:177,5:59,-1:19,1:59,-1:16,0:239,-1:16,2:59,-1:18,6:59,-1:176,5:59,-1:19,1:58,-1:17,0:239,-1:17,2:58,-1:18,6:59,-1:176,5:58,-1:21,1:57,-1:17,0:239,-1:17,2:57,-1:20,6:58,-1:177,5:57,-1:21,1:55,-1:19,0:239,-1:19,2:55,-1:20,6:57,-1:178,5:56,-1:24,1:27,-1:45,0:239,-1:45,2:27,-1:23,6:56,-1:179,5:53,-1:98,0:239,-1:97,6:53,-1:182,5:26,-1:122,0:241,-1:121,6:26,-1:332,0:241,-1:479,0:241,-1:480,0:239,-1:481,0:239,-1:483,0:235,-1:62882", "panes": [{ "cx": 200, "cy": 128, "area": 38905 }, { "cx": 37, "cy": 150, "area": 6560 }, { "cx": 363, "cy": 150, "area": 6560 }, { "cx": 360, "cy": 40, "area": 3904 }, { "cx": 40, "cy": 40, "area": 3904 }, { "cx": -41, "cy": 160, "area": 5277 }, { "cx": 440, "cy": 160, "area": 5277 }, { "cx": -44, "cy": 47, "area": 4501 }, { "cx": 443, "cy": 47, "area": 4501 }] } }, "car": { "rle": "-1:15373,0:56,-1:289,0:166,-1:178,0:278,-1:84,0:354,-1:41,0:364,-1:33,0:370,-1:28,0:374,-1:24,0:378,-1:20,0:382,-1:17,0:384,-1:15,0:386,-1:12,0:390,-1:9,0:392,-1:7,0:394,-1:5,0:396,-1:3,0:398,-1:2,0:398,-1:1,0:16399,-1:1,0:399,-1:1,0:399,-1:2,0:398,-1:2,0:398,-1:2,0:398,-1:3,0:396,-1:4,0:396,-1:5,0:394,-1:6,0:394,-1:6,0:394,-1:7,0:392,-1:8,0:392,-1:9,0:390,-1:10,0:390,-1:11,0:388,-1:12,0:388,-1:12,0:388,-1:13,0:386,-1:14,0:386,-1:15,0:384,-1:16,0:384,-1:16,0:384,-1:17,0:382,-1:18,0:382,-1:19,0:380,-1:20,0:380,-1:21,0:378,-1:22,0:378,-1:22,0:378,-1:23,0:376,-1:24,0:376,-1:25,0:374,-1:26,0:374,-1:26,0:373,-1:28,0:372,-1:28,0:372,-1:29,0:370,-1:30,0:370,-1:31,0:368,-1:32,0:368,-1:32,0:368,-1:33,0:366,-1:34,0:366,-1:35,0:364,-1:36,0:364,-1:37,0:362,-1:18,1:1,-1:19,0:362,-1:18,1:1,-1:19,0:362,-1:18,1:1,-1:20,0:360,-1:19,1:2,-1:19,0:360,-1:19,1:2,-1:20,0:358,-1:20,1:3,-1:19,0:358,-1:19,2:1,1:3,-1:19,0:358,-1:19,2:1,1:3,-1:20,0:356,-1:20,2:1,1:4,-1:19,0:356,-1:19,2:2,1:4,-1:20,0:354,-1:20,2:2,1:5,-1:19,0:354,-1:19,2:3,1:5,-1:20,0:352,-1:20,2:3,1:6,-1:19,0:352,-1:19,2:4,1:6,-1:19,0:352,-1:19,2:4,1:6,-1:20,0:350,-1:20,2:4,1:7,-1:19,0:350,-1:19,2:5,1:7,-1:20,0:348,-1:20,2:5,1:8,-1:19,0:348,-1:19,2:6,1:8,-1:19,0:348,-1:19,2:6,1:8,-1:20,0:346,-1:20,2:6,1:9,-1:19,0:346,-1:19,2:7,1:9,-1:20,0:344,-1:20,2:7,1:10,-1:19,0:344,-1:19,2:8,1:10,-1:20,0:342,-1:20,2:8,1:11,-1:19,0:342,-1:19,2:9,1:11,-1:19,0:342,-1:19,2:9,1:11,-1:20,0:340,-1:20,2:9,1:12,-1:19,0:340,-1:19,2:10,1:12,-1:20,0:338,-1:20,2:10,1:13,-1:19,0:338,-1:19,2:11,1:13,-1:19,0:338,-1:19,2:11,1:13,-1:20,0:336,-1:20,2:11,1:14,-1:19,0:336,-1:19,2:12,1:14,-1:20,0:334,-1:20,2:12,1:15,-1:19,0:334,-1:19,2:13,1:15,-1:20,0:332,-1:20,2:13,1:16,-1:19,0:332,-1:19,2:14,1:16,-1:19,0:332,-1:19,2:14,1:16,-1:20,0:330,-1:20,2:14,1:17,-1:19,0:330,-1:19,2:15,1:17,-1:20,0:328,-1:20,2:15,1:18,-1:19,0:328,-1:19,2:16,1:18,-1:19,0:328,-1:19,2:16,1:18,-1:20,0:326,-1:20,2:16,1:19,-1:19,0:326,-1:19,2:17,1:19,-1:20,0:324,-1:20,2:17,1:20,-1:19,0:324,-1:19,2:18,1:20,-1:20,0:322,-1:20,2:18,1:21,-1:19,0:322,-1:19,2:19,1:21,-1:19,0:322,-1:19,2:19,1:21,-1:20,0:320,-1:20,2:19,1:22,-1:19,0:320,-1:19,2:20,1:22,-1:20,0:318,-1:20,2:20,1:22,-1:20,0:318,-1:20,2:20,1:22,-1:21,0:316,-1:21,2:20,1:22,-1:21,0:316,-1:21,2:20,1:22,-1:22,0:314,-1:22,2:20,1:22,-1:23,0:312,-1:23,2:20,1:22,-1:24,0:310,-1:24,2:20,1:22,-1:25,0:308,-1:25,2:20,1:21,-1:27,0:306,-1:27,2:19,1:21,-1:29,0:302,-1:29,2:19,1:20,-1:33,0:296,-1:33,2:18,1:19,-1:364,2:17,1:18,-1:366,2:16,1:17,-1:368,2:15,1:15,-1:372,2:13,1:12,-1:378,2:10,1:8,-1:386,2:6,1:4,-1:394,2:2,-1:35200", "panes": [{ "cx": 200, "cy": 118, "area": 60958 }, { "cx": 8, "cy": 185, "area": 912 }, { "cx": 392, "cy": 186, "area": 775 }], "wide": { "rle": "-1:27693,0:56,-1:609,0:166,-1:498,0:278,-1:404,0:354,-1:361,0:364,-1:353,0:370,-1:348,0:374,-1:344,0:378,-1:340,0:382,-1:337,0:384,-1:167,1:1,-1:167,0:386,-1:165,2:1,1:6,-1:160,0:390,-1:158,2:6,1:11,-1:154,0:392,-1:152,2:11,1:15,-1:149,0:394,-1:147,2:15,1:20,-1:143,0:396,-1:141,2:20,1:25,-1:137,0:398,-1:135,2:25,1:29,-1:133,0:398,-1:131,2:29,1:34,-1:127,0:400,-1:125,2:34,1:39,-1:121,0:402,-1:119,2:39,1:43,-1:117,0:402,-1:115,2:43,1:48,-1:111,0:404,-1:109,2:48,1:53,-1:105,0:406,-1:103,2:53,1:57,-1:101,0:406,-1:99,2:57,1:62,-1:96,0:406,-1:94,2:62,1:67,-1:90,0:408,-1:88,2:67,1:71,-1:86,0:408,-1:84,2:71,1:76,-1:80,0:410,-1:78,2:76,1:81,-1:75,0:410,-1:73,2:81,1:85,-1:71,0:410,-1:69,2:85,1:90,-1:66,0:410,-1:64,2:90,1:95,-1:60,0:412,-1:58,2:95,1:99,-1:56,0:412,-1:54,2:99,1:104,-1:51,0:412,-1:49,2:104,1:109,-1:46,0:412,-1:44,2:109,1:113,-1:42,0:412,-1:40,2:113,1:118,-1:37,0:412,-1:35,2:118,1:126,-1:29,0:412,-1:29,2:124,1:129,-1:26,0:412,-1:26,2:127,1:131,-1:24,0:412,-1:24,2:129,1:132,-1:23,0:412,-1:23,2:130,1:133,-1:22,0:412,-1:22,2:131,1:134,-1:21,0:412,-1:21,2:132,1:134,-1:21,0:412,-1:21,2:132,1:135,-1:20,0:412,-1:20,2:133,1:136,-1:20,0:410,-1:20,2:134,1:136,-1:20,0:410,-1:20,2:134,1:136,-1:20,0:410,-1:20,2:134,1:137,-1:19,0:410,-1:19,2:135,1:137,-1:20,0:408,-1:20,2:135,1:138,-1:19,0:408,-1:19,2:136,1:138,-1:19,0:408,-1:19,2:136,1:138,-1:20,0:406,-1:20,2:136,1:139,-1:19,0:406,-1:19,2:137,1:139,-1:20,0:404,-1:20,2:137,1:140,-1:19,0:404,-1:19,2:138,1:140,-1:19,0:404,-1:19,2:138,1:141,-1:19,0:402,-1:19,2:139,1:141,-1:19,0:402,-1:19,2:139,1:141,-1:20,0:400,-1:20,2:139,1:142,-1:19,0:400,-1:19,2:140,1:142,-1:20,0:398,-1:20,2:140,1:143,-1:19,0:398,-1:19,2:141,1:143,-1:19,0:398,-1:19,2:141,1:143,-1:20,0:396,-1:20,2:141,1:144,-1:19,0:396,-1:19,2:142,1:144,-1:20,0:394,-1:20,2:142,1:145,-1:19,0:394,-1:19,2:143,1:145,-1:19,0:394,-1:19,2:143,1:146,-1:19,0:392,-1:19,2:144,1:146,-1:19,0:392,-1:19,2:144,1:146,-1:20,0:390,-1:20,2:144,1:147,-1:19,0:390,-1:19,2:145,1:147,-1:20,0:388,-1:20,2:145,1:148,-1:19,0:388,-1:19,2:146,1:148,-1:19,0:388,-1:19,2:146,1:148,-1:20,0:386,-1:20,2:146,1:149,-1:19,0:386,-1:19,2:147,1:149,-1:20,0:384,-1:20,2:147,1:150,-1:19,0:384,-1:19,2:148,1:150,-1:19,0:384,-1:19,2:148,1:151,-1:19,0:382,-1:19,2:149,1:151,-1:19,0:382,-1:19,2:149,1:151,-1:20,0:380,-1:20,2:149,1:152,-1:19,0:380,-1:19,2:150,1:152,-1:20,0:378,-1:20,2:150,1:153,-1:19,0:378,-1:19,2:151,1:153,-1:19,0:378,-1:19,2:151,1:153,-1:20,0:376,-1:20,2:151,1:154,-1:19,0:376,-1:19,2:152,1:154,-1:20,0:374,-1:20,2:152,1:155,-1:19,0:374,-1:19,2:153,1:155,-1:19,0:373,-1:20,2:153,1:156,-1:19,0:372,-1:19,2:154,1:156,-1:19,0:372,-1:19,2:154,1:156,-1:20,0:370,-1:20,2:154,1:157,-1:19,0:370,-1:19,2:155,1:157,-1:20,0:368,-1:20,2:155,1:158,-1:19,0:368,-1:19,2:156,1:158,-1:19,0:368,-1:19,2:156,1:158,-1:20,0:366,-1:20,2:156,1:159,-1:19,0:366,-1:19,2:157,1:159,-1:20,0:364,-1:20,2:157,1:160,-1:19,0:364,-1:19,2:158,1:160,-1:20,0:362,-1:20,2:158,1:161,-1:19,0:362,-1:19,2:159,1:161,-1:19,0:362,-1:19,2:159,1:161,-1:20,0:360,-1:20,2:159,1:162,-1:19,0:360,-1:19,2:160,1:162,-1:20,0:358,-1:20,2:160,1:163,-1:19,0:358,-1:19,2:161,1:163,-1:19,0:358,-1:19,2:161,1:163,-1:20,0:356,-1:20,2:161,1:164,-1:19,0:356,-1:19,2:162,1:164,-1:20,0:354,-1:20,2:162,1:165,-1:19,0:354,-1:19,2:163,1:165,-1:20,0:352,-1:20,2:163,1:166,-1:19,0:352,-1:19,2:164,1:166,-1:19,0:352,-1:19,2:164,1:166,-1:20,0:350,-1:20,2:164,1:167,-1:19,0:350,-1:19,2:165,1:167,-1:20,0:348,-1:20,2:165,1:168,-1:19,0:348,-1:19,2:166,1:168,-1:19,0:348,-1:19,2:166,1:168,-1:20,0:346,-1:20,2:166,1:169,-1:19,0:346,-1:19,2:167,1:169,-1:20,0:344,-1:20,2:167,1:170,-1:19,0:344,-1:19,2:168,1:170,-1:20,0:342,-1:20,2:168,1:171,-1:19,0:342,-1:19,2:169,1:171,-1:19,0:342,-1:19,2:169,1:171,-1:20,0:340,-1:20,2:169,1:172,-1:19,0:340,-1:19,2:170,1:172,-1:20,0:338,-1:20,2:170,1:173,-1:19,0:338,-1:19,2:171,1:173,-1:19,0:338,-1:19,2:171,1:173,-1:20,0:336,-1:20,2:171,1:174,-1:19,0:336,-1:19,2:172,1:174,-1:20,0:334,-1:20,2:172,1:175,-1:19,0:334,-1:19,2:173,1:175,-1:20,0:332,-1:20,2:173,1:176,-1:19,0:332,-1:19,2:174,1:176,-1:19,0:332,-1:19,2:174,1:176,-1:20,0:330,-1:20,2:174,1:177,-1:19,0:330,-1:19,2:175,1:177,-1:20,0:328,-1:20,2:175,1:178,-1:19,0:328,-1:19,2:176,1:178,-1:19,0:328,-1:19,2:176,1:178,-1:20,0:326,-1:20,2:176,1:179,-1:19,0:326,-1:19,2:177,1:179,-1:20,0:324,-1:20,2:177,1:180,-1:19,0:324,-1:19,2:178,1:180,-1:20,0:322,-1:20,2:178,1:181,-1:19,0:322,-1:19,2:179,1:181,-1:19,0:322,-1:19,2:179,1:181,-1:20,0:320,-1:20,2:179,1:182,-1:19,0:320,-1:19,2:180,1:182,-1:20,0:318,-1:20,2:180,1:182,-1:20,0:318,-1:20,2:180,1:182,-1:21,0:316,-1:21,2:180,1:182,-1:21,0:316,-1:21,2:180,1:182,-1:22,0:314,-1:22,2:180,1:182,-1:23,0:312,-1:23,2:180,1:182,-1:24,0:310,-1:24,2:180,1:182,-1:25,0:308,-1:25,2:180,1:181,-1:27,0:306,-1:27,2:179,1:181,-1:29,0:302,-1:29,2:179,1:180,-1:33,0:296,-1:33,2:178,1:179,-1:364,2:177,1:178,-1:366,2:176,1:177,-1:368,2:175,1:175,-1:372,2:173,1:172,-1:378,2:170,1:168,-1:386,2:166,1:164,-1:394,2:162,1:160,-1:402,2:158,1:156,-1:410,2:154,1:151,-1:420,2:149,1:147,-1:428,2:145,1:143,-1:436,2:141,1:139,-1:444,2:137,1:135,-1:452,2:133,1:130,-1:462,2:128,1:126,-1:470,2:124,1:122,-1:480,2:118,1:118,-1:489,2:113,1:113,-1:499,2:108,1:108,-1:509,2:103,1:103,-1:519,2:98,1:98,-1:529,2:93,1:93,-1:539,2:88,1:88,-1:549,2:83,1:83,-1:560,2:77,1:78,-1:570,2:72,1:73,-1:580,2:67,1:68,-1:590,2:62,1:63,-1:600,2:57,1:58,-1:610,2:52,1:53,-1:620,2:47,1:48,-1:630,2:42,1:43,-1:640,2:37,1:38,-1:650,2:32,1:33,-1:660,2:27,1:28,-1:670,2:22,1:23,-1:680,2:17,1:18,-1:690,2:12,1:13,-1:700,2:7,1:8,-1:711,2:1,1:3,-1:39597", "panes": [{ "cx": 200, "cy": 118, "area": 61303 }, { "cx": -85, "cy": 150, "area": 26448 }, { "cx": 485, "cy": 149, "area": 26015 }] }, "sol": "0:2,1:4,0:244,1:6,0:145,1:6,0:242,1:8,0:143,1:8,0:132,1:117,0:143,1:8,0:131,1:118,0:143,1:8,0:130,1:127,0:135,1:8,0:130,1:136,0:112,1:4,0:11,1:6,0:131,1:145,0:102,1:6,0:11,1:4,0:100,1:186,0:92,1:8,0:10,1:4,0:66,1:229,0:83,1:8,0:10,1:4,0:33,1:271,0:74,1:8,0:10,1:317,0:65,1:8,0:8,1:329,0:56,1:6,0:9,1:338,0:48,1:4,0:10,1:347,0:39,1:4,0:10,1:356,0:30,1:4,0:10,1:365,0:21,1:4,0:10,1:374,0:12,1:4,0:10,1:383,0:3,1:4,0:10,1:391,0:9,1:392,0:8,1:393,0:7,1:394,0:6,1:394,0:6,1:394,0:6,1:393,0:7,1:393,0:7,1:148,0:45,1:4,0:47,1:149,0:7,1:148,0:44,1:6,0:46,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:44,1:6,0:46,1:148,0:9,1:147,0:45,1:4,0:47,1:148,0:9,1:147,0:45,1:4,0:47,1:148,0:10,1:146,0:45,1:4,0:47,1:147,0:12,1:145,0:45,1:4,0:47,1:147,0:13,1:144,0:45,1:4,0:48,1:145,0:14,1:144,0:45,1:4,0:48,1:145,0:15,1:142,0:46,1:4,0:49,1:143,0:17,1:141,0:46,1:4,0:51,1:141,0:18,1:139,0:47,1:4,0:54,1:137,0:20,1:137,0:48,1:4,0:60,1:130,0:23,1:134,0:49,1:4,0:67,1:123,0:24,1:131,0:51,1:4,0:73,1:116,0:27,1:118,0:62,1:4,0:80,1:108,0:30,1:101,0:77,1:4,0:88,1:99,0:33,1:81,0:95,1:4,0:95,1:91,0:38,1:52,0:120,1:4,0:103,1:82,0:179,1:68,0:80,1:71,0:178,1:74,0:85,1:62,0:178,1:76,0:94,1:50,0:179,1:78,0:103,1:38,0:180,1:5,0:1,1:74,0:113,1:24,0:182,1:7,0:1,1:74,0:124,1:8,0:185,1:9,0:1,1:74,0:315,1:11,0:1,1:74,0:314,1:12,0:1,1:73,0:314,1:13,0:1,1:72,0:313,1:15,0:1,1:72,0:312,1:16,0:1,1:71,0:312,1:17,0:1,1:70,0:312,1:88,0:312,1:88,0:312,1:88,0:313,1:86,0:314,1:86,0:314,1:86,0:315,1:84,0:317,1:82,0:319,1:80,0:321,1:78,0:323,1:76,0:325,1:74,0:329,1:68,0:27383,1:10,0:358,1:10,0:20,1:14,0:354,1:14,0:16,1:18,0:350,1:18,0:13,1:20,0:348,1:20,0:11,1:22,0:346,1:22,0:9,1:24,0:344,1:24,0:7,1:26,0:342,1:26,0:6,1:26,0:342,1:26,0:5,1:28,0:340,1:28,0:4,1:28,0:340,1:28,0:3,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:3,1:28,0:340,1:28,0:4,1:28,0:68,1:18,0:254,1:28,0:5,1:26,0:62,1:32,0:248,1:26,0:6,1:26,0:58,1:40,0:244,1:26,0:7,1:24,0:55,1:48,0:241,1:24,0:9,1:22,0:53,1:54,0:239,1:22,0:11,1:20,0:51,1:60,0:237,1:20,0:13,1:18,0:50,1:64,0:236,1:18,0:16,1:14,0:50,1:68,0:236,1:14,0:20,1:10,0:50,1:72,0:236,1:10,0:80,1:32,0:12,1:32,0:322,1:26,0:28,1:26,0:318,1:24,0:36,1:24,0:315,1:21,0:44,1:21,0:312,1:20,0:50,1:20,0:309,1:19,0:54,1:19,0:306,1:18,0:60,1:18,0:303,1:17,0:64,1:17,0:301,1:16,0:68,1:16,0:299,1:15,0:72,1:15,0:296,1:16,0:29,1:11,0:34,1:16,0:293,1:15,0:28,1:17,0:33,1:15,0:291,1:15,0:26,1:23,0:31,1:15,0:289,1:14,0:26,1:27,0:31,1:14,0:287,1:14,0:25,1:31,0:30,1:14,0:285,1:14,0:25,1:33,0:30,1:14,0:58,1:17,0:208,1:13,0:26,1:35,0:31,1:13,0:19,1:56,0:206,1:13,0:26,1:38,0:30,1:88,0:205,1:12,0:26,1:41,0:29,1:88,0:203,1:12,0:26,1:45,0:27,1:87,0:202,1:12,0:25,1:49,0:26,1:86,0:201,1:12,0:25,1:51,0:26,1:85,0:200,1:12,0:24,1:55,0:25,1:84,0:200,1:11,0:23,1:59,0:24,1:83,0:199,1:12,0:22,1:61,0:15,1:2,0:6,1:83,0:198,1:12,0:22,1:63,0:12,1:6,0:5,1:82,0:198,1:11,0:21,1:67,0:9,1:8,0:5,1:14,0:1,1:66,0:197,1:11,0:21,1:69,0:7,1:10,0:5,1:14,0:1,1:65,0:197,1:11,0:20,1:71,0:6,1:10,0:5,1:15,0:1,1:64,0:196,1:11,0:20,1:73,0:4,1:12,0:5,1:15,0:1,1:63,0:195,1:11,0:20,1:75,0:3,1:12,0:6,1:15,0:1,1:62,0:195,1:11,0:19,1:64,0:1,1:12,0:3,1:10,0:7,1:16,0:1,1:61,0:194,1:11,0:19,1:65,0:2,1:12,0:1,1:11,0:7,1:78,0:194,1:11,0:19,1:66,0:3,1:21,0:8,1:78,0:193,1:11,0:19,1:67,0:4,1:19,0:9,1:78,0:193,1:11,0:18,1:10,0:1,1:57,0:5,1:12,0:2,1:2,0:11,1:78,0:188,1:15,0:18,1:10,0:2,1:57,0:6,1:10,0:16,1:78,0:120,1:6,0:60,1:17,0:18,1:10,0:2,1:57,0:6,1:10,0:16,1:78,0:118,1:10,0:56,1:18,0:18,1:10,0:3,1:57,0:7,1:10,0:15,1:78,0:116,1:14,0:53,1:19,0:17,1:10,0:4,1:57,0:5,1:13,0:14,1:78,0:114,1:17,0:51,1:20,0:17,1:10,0:4,1:57,0:4,1:14,0:14,1:78,0:112,1:20,0:49,1:24,0:13,1:10,0:5,1:57,0:3,1:16,0:13,1:78,0:109,1:24,0:47,1:354,0:45,1:356,0:42,1:360,0:38,1:364,0:33,1:370,0:26,1:378,0:18,1:386,0:10,1:394,0:2,1:30800", "live": { "frames": [{ "id": "rpm", "slot": "rpm", "key": "rpm", "x": 299, "y": 222, "w": 10, "h": 8, "n": 51, "sy": 0 }, { "id": "fuel", "slot": "fuel", "key": "fuel", "x": 336, "y": 222, "w": 10, "h": 8, "n": 51, "sy": 8 }, { "id": "cooling", "slot": "cooling", "key": "cooling", "x": 299, "y": 247, "w": 10, "h": 8, "n": 51, "sy": 16 }, { "id": "power", "slot": "power", "key": "core", "x": 336, "y": 247, "w": 10, "h": 8, "n": 51, "sy": 24 }, { "id": "heading", "slot": "nav", "key": "heading", "x": 130, "y": 196, "w": 32, "h": 32, "n": 96, "sy": 32, "h0": -0.55 }, { "id": "mine", "slot": "mining", "key": "mining", "x": 271, "y": 245, "w": 3, "h": 3, "n": 3, "sy": 64 }, { "id": "pause", "slot": "switches", "key": "pause", "x": 301, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 67 }, { "id": "refit", "slot": "switches", "key": "refit", "x": 324, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 69 }, { "id": "repair", "slot": "switches", "key": "repair", "x": 349, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 71 }, { "id": "gun", "slot": "weapons", "key": "gun", "x": 393, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 73 }, { "id": "beam", "slot": "weapons", "key": "beam", "x": 397, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 75 }, { "id": "msl", "slot": "weapons", "key": "msl", "x": 401, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 77 }, { "id": "arm", "slot": "weapons", "key": "arm", "x": 383, "y": 263, "w": 3, "h": 3, "n": 3, "sy": 79 }, { "id": "caution-fire", "slot": "caution", "key": "FIRE", "x": 189, "y": 5, "w": 24, "h": 8, "n": 3, "sy": 82 }, { "id": "caution-breach", "slot": "caution", "key": "BREACH", "x": 214, "y": 5, "w": 28, "h": 8, "n": 3, "sy": 90 }, { "id": "caution-hull", "slot": "caution", "key": "HULL", "x": 243, "y": 5, "w": 24, "h": 8, "n": 3, "sy": 98 }, { "id": "caution-air", "slot": "caution", "key": "AIR", "x": 268, "y": 5, "w": 16, "h": 8, "n": 3, "sy": 106 }, { "id": "caution-engine", "slot": "caution", "key": "ENGINE", "x": 189, "y": 14, "w": 24, "h": 8, "n": 3, "sy": 114 }, { "id": "caution-weapons", "slot": "caution", "key": "WEAPONS", "x": 214, "y": 14, "w": 28, "h": 8, "n": 3, "sy": 122 }, { "id": "caution-police", "slot": "caution", "key": "POLICE", "x": 243, "y": 14, "w": 24, "h": 8, "n": 3, "sy": 130 }, { "id": "caution-lock", "slot": "caution", "key": "LOCK", "x": 268, "y": 14, "w": 16, "h": 8, "n": 3, "sy": 138 }], "screens": [{ "id": "radar", "slot": "radar", "x": 213, "y": 197, "w": 64, "h": 44, "mask": "0:4,1:56,0:6,1:60,0:3,1:3,0:1,1:58,0:2,1:4,0:1,1:57,0:1,1:6,0:1,1:64,0:1,1:64,0:1,1:64,0:1,1:2102,0:1,1:62,0:2,1:62,0:3,1:60,0:6,1:56,0:4" }, { "id": "target", "slot": "target", "x": 46, "y": 147, "w": 22, "h": 22, "mask": "0:8,1:6,0:13,1:12,0:9,1:14,0:7,1:1,0:1,1:14,0:5,1:3,0:1,1:14,0:3,1:5,0:1,1:14,0:2,1:6,0:1,1:13,0:2,1:7,0:1,1:12,0:1,1:132,0:1,1:20,0:2,1:20,0:2,1:20,0:3,1:18,0:5,1:16,0:7,1:14,0:9,1:12,0:13,1:6,0:8" }, { "id": "ownship", "slot": "ownship", "x": 414, "y": 147, "w": 22, "h": 22, "mask": "0:8,1:6,0:13,1:12,0:9,1:14,0:7,1:1,0:1,1:14,0:5,1:3,0:1,1:14,0:3,1:5,0:1,1:14,0:2,1:6,0:1,1:13,0:2,1:7,0:1,1:12,0:1,1:132,0:1,1:20,0:2,1:20,0:2,1:20,0:3,1:18,0:5,1:16,0:7,1:14,0:9,1:12,0:13,1:6,0:8" }, { "id": "weapons", "slot": "weapons", "x": 372, "y": 227, "w": 18, "h": 5, "mask": "1:90" }], "lid": { "x": 72, "y": 164, "w": 154, "h": 136 } } } };
  var ART = { "cockpit1": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "wide": { "on": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAtAAAAEsCAMAAADdMXRRAAAAPFBMVEUAAAAKBwYTCA0UDgweFRIfSjwqHRkuFRAvblg4JyJHIhpIMyxMmnxeRDp5RjufX03EkYbsyLj///////872tsZAAAAFHRSTlMA//////////////////////8OFm6Q6YkAAFNVSURBVHja7V2JYuo6skTImAizOOf+/7+OpF7UWmxLBgyEMY83uSdOYuRyqVS9aKe1Vg1ve3TwwqPv1KhuhWO83ZRS9vvwmj4fTuzjM+1fgL9lor/Xu58dx+PpdFJq98hD2V98uh1vo/3NppdXYvBamsbp0W8aBRp3MRAPHgk3EMvjkF7Pwl0NRz8LlxIG2sbKXn989PYY4EudvPy37A8ZJT6LUuOvG1o4zv7//PHrLpOvsVP5+efxfDiHE8UnUYbGzfj/ob/X25PHp+AZb+TN/gF3J+la7F9V2sCo8isfmWe8or/ixsCogCExEA8fCT8Qk+Og6Xrs5YTriVEgbz8iVCFe8hMROIef6HxAgfurg4MdodNEWMVv4RgZ4/7/TpcBDQNq3wH7BGj3g/S8Gf/pT3s7tulh//V8cNcIz7nqp873/wkn0qdR/rP0gGfBz8r/7FPw7G6kh/Rpz9xET5eJeELpfhNeViqaF41RgZ/lQKjdUx7tfByQo9196QAFfF9m76r7HXD7+2m4nOPzAfwOBRGgVQHQ8bhlgHa/7xIjmd69/d7QOYLGT9L3ft4b93tPFcmx3x/GA89c7hNNnL/fu2fUnujOg+EDQMNN1B3+Pf/T+/3pOXimO7nf3+ia8VpUJ2c+5W7o9oju3LDTuD95IMrjoFVnHJSVv6BBxfdl7q7aX2Bv6NSJ8vwrne//ppuoO4taw4CO0XqxZxoVj1sK6KA4dIpq/z1gCkEUNPEVj+PPeIZL9Aw9ff7xPN74szg+t5/FAVqpmJ+fNMsm+vEW60eF6nFTfk4R3Yl58ekDUR4H4mjVx/PF9F0d+a56hl6EyyhR4CnaA3qKoVlzzGhoh/mhgGbU0AYVNC7v1I2vL/tjeI12VPxvdfRbPl+eaIgP7BNtZ4ROJfz8rFl26k6GqY8R3W+4GmRER/MiD+PzBqI4DsTRHtBhvli+qwDovgUujv7sr7YKdzAC0EMiov339Dj68XKqfoqhR0S0RDVI6I61kwVoIIpsaOEiYVTwE5XPT09kVlTGFPn5eXCe4iYCtF979Fv6GxY76CkERuzVBgORjYPQ0QBoMV9U3FUP6Aa4wN/05sCiiLasf5vU0FavmEHblahOD/vBLH9a7UT2GzxxM0SBqyxgXtVPny9O7MOH8YKDxM1GeI7uJF+LAzRxtNFbHoqtUhh3/4jxMO42e7ID0XR22lRVKIjuqptx6+HS00PkRv7iMFkW0YPDpHJw3dOITTC0XYmmqgMmAmaK8MTNDKy7xOPonzn3f9PnixN56Hod1tHdVngWd1JF80WH64itPWhEdBh3d30Lw/7QcRhzHW0Bl80XC3dV8XxeBxcB6DJDj1JDO7guaOj93t0+A2eNfmQNATqsteGJmxsVcDSRoWfODyeifvIuZNBp41Z4pjsZxhW13NYrwgjRNO5ucU2A3mgc8K5IHa36QelO0NriXTULtz87X/gc6GUAhImq7WlBQyNc/ew55XIgPw+DVihAFHgcQjuNy0yBvqPFRrgRav5Elhy9jIv93rbCM1yLH9ch0nIaBfTGh58UANAxQ2/0ZPu7EutoS7dhHTVW3dWF25+eb8TcqIGGrVCWQLWnBSN62od2muRiBvsiDee4yTO6+x4D2v05BNn8wLpJZE+faJw5n040pJ+8c8ks4H3+bfDM43q0WAJI21HwkqPv9NYvoOigoXW3GaAR0ft9oqM7FRT0Agr4rtrX7O3PUNCHkQcN7YSy1NCWlJ0T7b5Hz36XM3SwoY07Bq80gNEThnZTCIBs6Qq9zsdPdJr76P7EQTI0zQUK4ggb4dlezO+vHdcjrlFZQ/c4aNu+FUaau9i022quKvjRdG/6RRTwXV26/ZMoYIYGTp6PFVpXr8TQmEoAy0jL1z27HOg/9l7jumDSIsi8zr8dj2ppLcMnIiu65XQYNBTQuw0B7a7FSIaGsALK+u3e2rkKwNB+3HvHVRsBetLroHuzhILq2z+BAjvyXUcuh+fkIYkVSoZ2i7+coSGugikoCPOLc4U9VwFR9H312oSwsSj96ERtKFYaxddPGxJ0ei2eJ1zaTOdmrW3flKWDTNL1GvXXhupLILrDEJ72/6v72ruqWuHSw7rQPTqDU6GTRrTplVxy7PRwCS/B0JEZ6iDeB4amZ7PlCnXtRyeG7kmlqWW/51mAlhpaOXypzQ+7nvHZJJGG3m8G6AmO9okMNShYC2g58uA249HNMDRoaIdxekP+UZy2SNh2kWhwQ3vmzTaGHus+ur8WheuP/gWCI70WzxOWrZVSmwsOd/+Gzqe10Lhvtygsc3RPK/aaeVrw2dgCF3x4OheR6WaSOQxqaMHQDuP0AoYWnB1HCrN4VRNDL0i/WLfCiKHDsbHgKGloC6dgWG58KIrNoYbeFtBJxj/GTuFq+gaGrlP+/nwXAjAiSisihUUNLRCbaWgX+RYIt2donz3ZxWtCZ3XXrFrjOWdW+gXdajD1o+9ERsumeI6vxY2qElUX/cZvyI/C1Pdebw1omfEfcNbXPV1ScdYof/WLrpjHnwNCWBXq/A1qRHBytyPtEfI1LpKzga8xG7rkhrZo6P2+WkPTOvoVgsNdih1Xe83h/tk0s+6VhzJolCGGXCr8toj2AQ9O8MXSkiYNXaP82ebQGI9AhibN4RYUctXHugJfepdEpQwXYBFjO2092PVi36dr7SqeaHE5RtatXjByCu3GggPnvaMzzw17iPol7ExvmOP9E27UafT1TbttEe0y/oW27Vs1dDVePAwM+hyooY0NWl+GwS6RhyGs+foot9SbFzsMgft8DWTozJkmXrcOSnO8qsHlcCoLdSt5HK8QHGFQSXH0HLXsuv4lL0I0aA5Is9z0EceIR4jhQQXSw10OhoEO63Gd6gqhHyKXAxaFoDhcvkanMXvU5oFIreJRnWjo2lVrE0P7cLNHEZZn9uMLBEf0bIGO6/oXYbkPX0OBmh353iUOb6s5SAoAomFMFOqf8eEM7WHAY08aOvBqnj8qAqssOThfwzJ0kgfC6iNkQ9fHq5p86D3mT6DigNrm0+YEzc8W6DgV6vD7l70ggcJziXEUva3mgKC0SBPvgHOqvSvVMqPv95Ma2pMs5rlY96fE0ITt/Z4Vh88DSdeUpDiQOWrjVe2RQv8cksNx2m8uOGBN6NJXDGRKKcGT/aaxlR4neLEO60FzjK+g6IijFcwWtd5Vq0Q1JmiOzqHWJV/i20p3eBOiRfILa2haE7rId5IHMuLgijihT9fe7xtEfvXywWloUBw9/o2tBQevCTXGeNgT76mqYqNDUQkPcbRn6B6aW7wS0eBDgYau8q6aGPp2y/PtLC+PjpcHg/w8jg7RrDlSDc1es498Qx4IcrPPpdZKrgn7qnTtSI/Wqy2fDe658BUORzDtkKEdnvvgicfNfp7/tQrRDM/RqKIt5bwI0eMJnALXQqjOh3a1Eg2Axnw7E68KlUtUFRztWtkIzSE0tKBrz/MXqVb82/O1TZXRIDkid1/9lx5TIn/pCRAMDcXfVHWlXkTQ2iXQkm9EMedf0fXn9+dguz/9/ECjINk06HFfe9SCgYUc7TWHsm0sjpvLaAqwIEX3VS4H/MQUoDP4sBFtfFIGMLTxiLY4EkkBTuu4PA/jOEdKjgjQwrUT+tnxdS80dB+ezP+KRwIPn1q8FIgRGtrPZkq9xuFggjbgtyA7+p5PFmDnPQPu9nP4oc5nvh3Q+IyvA0l7b6FHFY3W3faIhgoU/6T3FQxNtRKFcFAZO3ItZYKGdprDLvOEht7v92UNPQwsOXqXspjCGaw7+3MuedS7j+LJ/G/qSOfvxSknMDTcNLVdFWGK5+PVK2jEs+dnd/22/9rhbNtB8bHfb/K11B2Ooy13AaJvr0C0ryhxc7m7Jl11W71rYcNBo5hTJoETcACfGXw7w41ADP6vS5OzqRkWl4nkKGroHNCSobslhg6Q5vm7GtAaQPQaAY14vpKCVqxe3eU4LB+OGx5E1V53CI7WHF35VdvqaKqI99kVNZlSnNHgAM1nzsAmz6NB304nPodxBa8lDd1xAZuvu7oUu2u6bzlAg3E082QmkK5f5QqGNn3/ohChW8I6PB9dOY+38SF3kRtmTvexesoRQRpTfH2Iy8LJI9o+f2rrGDh0WvEUXcdTh8S3m1lySRyg5Bh8XUVoQOcOGwe/uLzm7gLfCkWYUkOza1fgaDOhoYsfQlxuvQ/J8WbVvyYJGvF8AzwbdlsEnjeGcxHSvZ8tIV54O/6+ANFA0e5xr2Ton4jRZsAc4UD40KSUPT+7qkCLkg686DRWaCtWGN1M0AWORoKmsMriB0knkBqGxnizJ+iX5CR5wX84e352BZdgQys2Ho7FrmxPPDxmI8PDCI523x2PWyOaqp4bGDpitFk0SxwYkUBKFO3zk7SmzEcLWqBoydC5x4G87LsZXPz7QmvCEGEYl1I5EkVU88kh3uzKQ17h2IF+PvsVTOBnh2fw0gjOu6XPHO7Vv3//7u5YjU05yfAIHD1YRLt7f9s8lfQI0RVg6LEO0CoG9FIyB+eMiDpZJx9c+04ZK+xTn2OncwWtuIe8SLoLDO0Pd5OXFEHC0GPdclh5h+wFSdC0HvT8bICf0avzLboX29cW4Pzv7otC3YGGxynmaOXawMDScEuKRs3hGXoppSerwZqHM0RWfGuOnKF1nJMOsE1U9C7zOCY1dJxrByF89S89kltcXYEl6vhe4thJPBM/G1LP2KK7iZ4fAGcgaSGlsfElcbTxAZaNzQ7WHKSh51N6shqsBM4ZgGRkJc6363Qpn0P6HBcjNbSU0Nl+HxFDa0Mh/H/FY00FVjjTKLW5gFYxP4N+Ts0NtTgfPU5tlCD9czi4jY2UChxNEZYNhXSoKfHNfpcKUeZqsGLQMKLJFzEm09BgcUQcjSLanu5svG7nedy/PclfQl+78FY+4gKA9lkWM4o4gXR1BZZg6Be0LXBwDvyc4vlV9JxC+mxj7QckaX9PKMKyqdnBNSWuN1r1ojCvwSrM6JHRZzQBuqcIt+VmeCtsrWXfFx914Y0O5jR07EJLhp7/HPJK231oVVt++2C7LtXPwd14IT1LSPvMILd32Cnn6NuGZgfXlBhlVrgc82iOu/x4Fe0Y+pI50ZzTgQwtNDRxtBsgc5H7qxA/K8hOLUS+pz4GX247oPuN+h/n9nPCz+Nb0HPUDfwI+6URR6vA0RuaHWRHuf4tpomh+cx/c0NEPzFYDW16ArSPcPeSo6HFnroY1NAA8EoNbXINveDa4TVnMF2OFG7YjFDYz3YTOqGfM7Nu14TnJ7ZrdpYLNrk3PkndsqQ6Hg+HrRCtQnZG38DQEtDzT7yIfbOGjhi6pKHdlw7qTkMTeYvAd7w/IQa+e5DQfU1chYlKwNSOeR2gx00VBy4HD84xFHi+jbQT4NLePM+n53ivW+tr+KWhu4+Oox2iT+PhZyP7jns8DE7l1gE6yh9dGiFm6FJkRVTCo9/BWHft+LsGDR0C3yEyvTB8zoP5HZl3z6eqRxntHbW5Xcf6GeUzm3Wvp2eRSOGYeBxBdhBHuypDG+HcxL6jdLNBV0YKMfmD80eXRohrVqjZTDGbgzmaAN0DYe9YXBOesz1kKa4SGNq01avcqrqpMqC3ba4Z8DxIvcHyWb10NVgU0jeOsQBHW5Ye0JB+/tIwdJWqZOjg8sX5o7OPwOhrVjC2EgCd87NANGQs7YqZHKoy1666KL2iRlIA2k2qG20+8Svx7DKzMjzvmuTGNvuehBiLAUsVMzs2sO+C4nBteOruK3aOOVU2vvDrl5Bv5307wdCXyyWKFQKgXX8vBT40JUwzoBc0tH8uK9dtHM+uB7TerjFQimdHz4zn95Ib2dKQkjgNzJ+I6Ofbd0FxIEOPi/cVXb7qnnyiQwsxdI+AtrlJ3sSQHM2RFW/X7apy7QRDe5ejuol8QxV7WBRu1RiIsp8Bzya2n5vN539b4DksDf207KOGRmbfPde+U0r2sazK5WB4qhZAexYMDI2S43LROs/niPPtdqITMSB6TkP3zNCVOrehil0w9DaNgaT9DHrjHvm8DZzF0tDZipRpr0BHW/uOyliehmahOOqQEFy+FkDfqMZCamjdFTT0hb/lvejVGnq/fxJDK71NYyCyn92fJL3B9vMbyudsaehzADlqaKCKBVrQPMHsIDRjxeWgoTncMhKaO3OkNSuphk586IyhKzS0zjV047W1MDRrDrWBXecFvsQz288teP63IZ6DkLYppbeIo10c3GdIP1pIAzmPbsS8RFOwJqyKsDX3ToojK7GGLvkcHFm5R0M3X1sTQ6unVzSrNPs5s5/fUm5MLA17iWg36TzU7CCp4R6V6/XKFZd1Vd93MPSga3zoYUpDz/jQuqCh65qr1ef3ix62VNH8zMXNb5It2mbXvRjPcmmYc7QzPR9mdighNeyj4kaMI6rGPIWh1aSGLvrQhn3oSQ2tM442iYau7rldn9/P9o7iiuanxb0SPLNdZ9sgjT9r7I3d7hWIvgVE59l3D+EDgWZHznbu8uTEGYnmGQzNTjfVrDgNXU7mcMA1KzQ0AJo1dG+qe27X5/eLGAxFCSyif9UTo91pNv/ZZhufW/H87yV4FktDydGcq/QIsyOQ85GkBqJ5YMXRxtANHcVv6KQa1NAiwJ1wtClpaL1c8y0YGj3PCs2h5HzzU2fvYG7C8zha2s/ANV1sP6s2PO9edDCix5SjHzB6iOZxAs3YOKlNQ0NFbz1mAkNPJEQ7Kr6okobWcxoas0cvfQciGl38GmstzB4tT7LiKIHn6AdjWjTfkPy8Ltr9QjyHdqC/qY4e7izMYm4Gn96j2SES0Dz4TW4V4qDFvcKWqRUFMeB0g4Z2igO9uYKGNl2qoQfsbbekoS9UguU5us5ao9lDVYVIaW2r4tyE34fStLSfRXVKm/28ewc8i5bNe8nRPHrjOrNDCme3DozQjIffIqKv19Du+jS2TFUVfEOKg9aE0xpaZz605WC7vxBp6AI/a11iaFoWzg2Ykk/nUnqeyOJShnpdWUiPj4S0EvbzIPVzpf383zvhmRHtM6SDjobsO+9INw9dKpz3+4Bm4ExENCiOKqICmQ9KaIEEFfGNd7qNoTWhntbQJR/a7fmLqB0mNfRFxyoaFNHsgPHsYSrS80R8SOYm2D9DLK0en40k9PMH2M8zOjryOmj0XM+OFpKeWAYCmpmbe2wD39dl9dhLlBGzOc2h6P64/UAG4XHoaQ2dRwqH2Id2WxKWNbQKTrSbaxQ5+JNY49mjyoOMsl5EbgL/mftpOssWzdKRPmM5OIloz9Gqp9FzKdLVAxeWgb9HKZxTbja0GVVtVk+c0zBJ0fw0QfNXWnsa53HoWEPrcj40amhuM8MmB2SWFhk6cu7IwUdMJ9cpZ4+aSIyID3GOr4P08Wf/cxZ/5jF2HfLzp+O5wNFGKVaFp59bHaTlMtCWo8VoNhGWwwYrfV0uh9CdHALOoBLmBnF/oHfV4KA67UMnvZN2hVw75Wg619AKNAepaOq5jViLUa2i2UPVRGJkfMj/QcsyGiB9vp3td+6l6RTPw1/Ac4GjDelod4cO58NxcdyiZeDh5/ozw82AMtyeq9LlAKcrZOkIZpJYprmB+YY9jkRD68l8O5HLEZXIuk6NQ8bQPsFakc9BDr69xOP4m6A6PG5+9nDo/5mPxCiZY8WrdcK0v1/4Z1bStOj9LPRz/+l4ntPRcIfOP7OQjoXz+QeXgRLNvHErdIpUHWyCwz707NRLC6kBHPJkUqd5IQj3o9AbSNApQyf97RKGnsrlsEUtiYa2wgRUdBgvwJqPWQemlo/bkfo3WLKY/eDhc3usESe4UQWattRxuMPHk/Zz4OceuyN9MJ7TCIvBjH+c4YAMxolhKy0DY8d5iNeCbvYe/MZgrDzHhYUeV6wYmNWvtzEBCuCHEp/o/nCUMHhzVRq6lMuBOXbM0oT1jjdiAkQT1sAxP3pUj7/x40a1Ori13lI5LTybwDGIaXxyjj+3k4S0arbrwH7WQT9TQOWj8ZxGWCKONh7SdsOusH5XS8vA1KEjbgY49253QBkznk+CoIWUwwrqVI/fQHtHb3ffomgk18cqdJtnNHTmQ4uOuYkPrRINbVvXDAPhuZcqFzYZuzFbh8eN8rJwa70p2KjQj2cwfEcY0fh39vDcNNN0EPSI54Hx7AMqn43nJMJigh9tiHPchl3HWBRGy8AEzbqkmz05+w1nTOQNzJrLoCTtQgp5DeYMhwTcRuZ6vd0w7Sl+muCvDoOMnhQ1NHwLD6eh4brjgpXkiL/XB0zrwJ/+gG2/bjfpYWKtDrgiU5EY2o6Y4kPOtzc9o1qz53ETC9FKmlZZdh3p5xBQ+Wg8ywgLbl3suhLTOkR5B+8g1+9CF4qs0BTNCTcjMTrBkcSMp6ZepeQupkpcDW0uik9SHo1EN4UORC0Ihi424S5GiNRd3DdJ7pceDgp9a18Kk4A9NEfHC8OnjWePQRkxN5WZNex2Se4jbLzFLG0GoabDArGCpgOcr4ne6GVA5aPxLFeGIKMlRxNLgyr8HSWai9HAYYqbAdAmy+opUzSP/C14V+EuykNNtNn39q2/CAAtyvrev/FlOBMPe9st900KGtr5HH1n8kOlqJYepveS5Ao3ZVbxICNDQ4Iy7+CeeB5HUDY1NC3c+gKe6xaEH4Bn3p/qRv06Akeb2CtCTSh0YZJHJ7FM5Cx8Bcu13OWQ72s+9WZxEsSBEWuvCMumeIDHkWroYdaH9q0Opmq+ldDQbj049Cqh796QLFHiCZOuD665Q+OIIOQiyzp4HLAZMD0rJHrg+SZMW2WzqKapFA7hnOBZ/SE88/5UkqNVn3lFR9SEYrqXdyvhZiRn4mYkaCdj49z4UZrLaipOooJ+hOshLDN79bFD6Nef0uWo86Htr7SbC8WtGkXv/sjlGGjrTca0ImqIUB3PHaaPIzFjZFpLy5p2BzRC+iCqBU+HBeIcTfMi/na9it51CZ4rF4Rvj2feFPMW+sIFhBi51iFNOMfNJhHOHe1nqfxWrpHPoeLpUv2ytxzHSTKdKrDMGPJPCR6d26VwyBk6yocu+tDBay7mQxOecWveTnLzLToEmwo5Evn8Id/oN/7kECX03bj67DD0m4dMTZcxHZ4USIEUKw4l8Xz8K3iWMtpbHQLRcnZTJTTn8cDAzRE/a0/QlqEHxb4AGFjH3FuWTpdnqlypxggaAdOCpT3eIt8u8aEvIYpY1NA26D1cRJSQGoF5NQIzTdircFQ33LXhintD8nMG12N4N984EnMCjkg/uR9x3+Uatr7opbbBz0+ehxamx/ibYDqe8qAXWVBAYUFYsdfWx+A5WximHI2YHgRPTnFzJpxDtMKOPOhYEY9AA4vNZX9zD2CeqBD3w3hMmNsZMbQR5C/Ch68DNnXr9IQRbS9oWMjl4M8qcjk48u2fy9AjGluCj+m+1Lf4OZM+/0C2NZx2RFedFQHAuUDQBGriaammpVEfCzjmCBXunMezaVoQfgaew8KQIoYJR/O4iZcpRFDY1Ug2f4B4MrYvGmTMOGQnuONsreXb4Spi6MDPGF/kud3jl/ZJICjAbozhapLYd6ahLxW5HDrR0FFuktxL1nu4vF1wjOox8DRzdB+71rQ0oU/OPdvnjpinwwLxFsXeZfQLHSmqtMBhGv8enmlhCBFDRmfPUYPg6fvXNDcPBW4GlLit5D22g4ru4xiBvaHngrMMeAbsoM7A7UTdmYQh2zvn5+eAXjpujTx0Mjsp1dB6mMjlWNbQIXuUeviPLnMw2ZqaUP0r5g7TZ6517kPqeGzxlax+PVfHPC2Mesa0iH4JjhD8XBkh/DA888LQpygbUh3KRCxt/FjQO8K0cJxL/OzSkpTqkKMVedEiYhzf07QGEXuLK1aqjsoKm5vfwtV7io4y/BMN7ZpCz/rQTkGXNXS81zdtjsm7X0eohq1AbqyGVGExQEMwu9u1Xyjc0CoJq0XCtPCmxZznOPv8cy1En3BYKyOE0rD7CDzLiCGPvWHk9SmyS9zcl7lZA+d0fuDBDGYVHd8HvKFxnYsd+I6k842UqoCMxJDNQzsJHQ2ao6yhB/c3KvKh3drQJdtFGroPnWZ6w3imhViCaqeTHQOqEMnuU6MvP8bCP/0KAyXnaSW9aconOZzdlikpRwSawNllaUH4eXhO4yvsWESIjg+ZR8clewk30wzq/9sgpodO0Wo9clFgrZlG/QjPIy5ejgmWCUPYgYF8GqrBijR0qClUHQN6QUMjqsMeWJd4jxXe7FXlpQfJ3AEM3S2iWYBXrn5p33YGdW586NKcl9Rb4Pbn7vqbIiqfhec0vhLWMEqusE2f5ThL4Zwys/LBYfFvMO5D18tMNYqYAJr7zLrtaI94ntpPeaET4YN8GlbRUxq6a9HQHt2a0zx473ozu9mrnDs4amWEbz1OHg68zgE8HMaw+rVUSkvNka1uwTdhfssj71HsC/nZVEZUYgG9+5Qjjq8wRw/x6jDyoILjHHOzYjALnwOPIBw5wu5yGDXtO5w8NagYoRI1oHnqiRzx4rn7aKShozjhoJtzOQJDk4Je6kqQzB3YxaEfg3yaOGQQS65+can5KwM4rKlxWwbiaVVEc4/xdJnC8RfxHMdXBAcPQzK/CW4u6WZepydamk61Hm60HuJkIkjMVzQ/4N83tHsaGAkzGTjKT9X4NPZpH4PUh7b8XdTQE32TRl3o1dhXdSWQcwd4C7SVZbawrTtgrWcb0KEciZjaFY1R5GCqTtkEtbQcUflUPBfjK6A6/Go/OUrcjJxAmjnlZvKhycONFXnwMW7R/TEzSrVw/daniVX0ZbL/6CBqVoKGzutV3MtO8+k+sl31NoWo5pyKVpjcRltZ1h/JWtMy+Hm0VqWIKil2nIKOy7LTyQUNIcIFwfFxht3UwjD4uQq2PouPjJtJZOTMLNjZw1kBstN0Y4gfh5mUnyeBG7UkmuxUTX7CfHM7LVeFwNCXIeo9OkqOtqjZo4amHFhg6KrNXhUrOdh/7Ma+tao/eK2ZWt2cNIZbkeOWfeCvZrVw7Pi1C45PwzNTyYgympwhpST+uixPgyVziZMDN/dA9HnaPHCzYxpeE403SmpWZlmpprgZCv10x1RD92JVCH05lGRoezkiy05b1BBDhzVhX7nZK8h7Z3Qow0/nrHxa6ByhIv2x31umPgCkaXXTF3pIWDQLflZjo+D4PDzjwtAHDE9RXkSpBz7mHDEzZ5yc4JrIuVAKglLD2VLIOr90d3plwobaNbjxDQByhrYPiUiIhprChKF1N0oNDRAmf0P7thoxnk1fuwkWy3tl6uRTM6itIXJGu1vqjrjeYsC+VX11EeGH45lkNJUYMi5UGdKRl9GVeRkQDOTMOO6S9eVNbintbpADN9wd/27pEO0Bne0l6zSD4OjRe9GJhrbnSA293+s0JzreYYXXqjWAdm2hAdBV8qkS1CoG9cjreSOjL7SID/xcGSL83AVhLKOxxFD4uUapcgTQ5Do5RzWSc6JZBDnna363sZG/OzRJn6pbngefoxO7rNjbF67I8XXI8B/Jh3bnZP37k1wOWaNQf2Eg71073eqfWUHVbhbgvc6NyD6E6FfgZ1MXIvx8PIv4ivBzvRaNOTqI5hIf04tWkKyc+7RmiROJZcgkBCPcJK1M/YbaKKLlbt+8D9Z+H/I5PF9Tnsf4O5IP7Ug56d+vyv37u6advv2j9nM8tnyYdlDfUAARLxuwWyn6Jfm5LkT46YJDgOIW8nwoK8Ld2oSbJxSGBDIsGEvcjAvBUcAZVklRMMLN0vXbYLGI1hM9/ElDO4EcGPr3tuhDc98kZui+YZfC0HiyfnfwdlDHc6shSKPDGvBs2h27z8VzStEC0cYr6ZibS3wcgFzEcZQ7JxKJk1Y2XswfTgDosRE3ch+scg9/y9chE89JjSkfWs3sgbUW0KeHAzpqsiI8197Q8kdk4fpF9uFwOH4DnhOKZhXtXTojdLPQxwmMVbzRZYLpLlbOwpDN787Z3RxlqneIL+wlO2VEx72TLLx3U3tgqbj36Kp9ZPMtvdQz2wYJz7XHNEcl89DtQ3U+Vzl2Hy6gU4oeQrwQEK0Sbo5gXPCq+4JuLi0Ei6XK7jLOJ5CddTvEiz0rJ/fB0sUe/iGXY0JDXy6FPbDuAPQzI2NJnYMPtcTejNu4rUlw7D75kBQd5Rb7VgTMziFO0hXjLlN6Q4XMnPlkI+d0nU8gDve1gIYGj8OShs57+KcaGvPtLnjYf7s8QEOzpf5fcjyUjKL1D6zoTVRj82MjMV8iOGZUdI+9NQDNvbfiajg58ZyTzJyZ3ijeEj+1sBrvWbmooZP+o2kuh0UwAVnksq7W0KHns8Jo839Tx2Mqj9I6Bw9o4UGPh7Hasft0PBNFj6kXDb0IsHYb4iTdPCen+BYLwVlyDqkZ/t5Ub6gt96xMGNqBc1pDh3xowHOpxRcBOtLQY/Uu5NDgyyfaneYAfR+sIxkdqoV9XYGssfn5OX6L4ODUg9/ciyaGdn2wSjkZM3X3Mqd9aiE44Sq7PVZ8pUb99vW5hkbeBVx7/Wy/GETNyk77bzKgVVz057OvMg1du1rlDoy0HFBRcdMDUY1lxKLOwT/V7sZxLMvPkcfvIWiG0j73ogHQFs9dg84I5Gw3RT8UXLolV9kBuh44RQ0tyJa1xOUiMqJ3XdxMl5Jhu2QP8ERD161W5ZpwcjnwGFArmRbO1cIxQ0Niwcx1/zE8I5T2aUYH9FuUfQq7JW42oWjZk/PPsYqcs92+b22Alhq65z7QuZBAOQIaWgDaNRGL4vwjq+tEQ++bAF31Se4ENao6rqPzPXeUYe5xl+CD3kp9h+CY9qKRoHN+LjOyWwCqqMzz2ALnNV5XyYcOSlnJ/p3+C2RvJz+ogz8CesRN3oCffSwxYegWH7r9k6wHtRJp4aGOjmpzKUp4rCbo3Z8AdORFM9t5JVbqIysirYGRRfFyhUs35yq3M7TQ0JGX4dd9qCU0tUP3VQk7WVGo7eUyR9u8f8glTRjarLiuNht6HaZL1cLI0CGvf05x/DXBMZ3R4QCd95HlbkBjXpjvK+9XkHPkKrcz9FBg6JHRCa/Qm9SHi3awRzID2nKy0M+a05ZW+dAZQ/+Lj1pQN5nRyZ0LHsf5MO9x/D2CLnvR+JzHfWRFfwnRTOLnMJ4P1OIoFC237thErvIjNLRLdg74tMnPOvQJgz1WRsHQ+gbpS1G+bElD38PQ/7JjGdNtFB3ihYY9DgvoBoLe/ZWDKTpj6LyPbMrHZ4vmpPr+tKZEg1zlx2joGKHWBwytSb3L4f+FAW0pea8jjtb3aehxfq5ZgHUTpiVFJzv4Ql7SMkH/McEhKPok/B/3nGd9ZGW3lNBMoli03HwNa1yOcVJDu4Ro4mesepU+tP+XTrgcSmjoEkM3aWjac3HhJ2ZQ3QBplXIRM7RZXhL+TYKmOJ18zn28qdBHdjxOwliUNa+5hBUuR57LEe9HyBraEXbE0PAvDGhHyVEvhjs1tBdPlZ9kCtS1kOasgdC5MtR6LywJ/yqeSXOcjrxjnhuWQh/Z40wbibWFoHDXVjF0lsvRy5w6wdEuI1r0Ttr5ehXJ0PqxGnrftBqYAnUdppXo1RQxNHgcc4rjbwqO0FkrUqSdmegjm8G4GcilKNk6HzrN5ZAMPUQITRja41wCWi1r6PFZPrQEdTukRfzbSIZeVhx/lqBBj/7eIs/ADLLHCuN5PYznsxnuiBRO+NAD87MWgJb50G0auimXo92HDqBuhLSMf+PcSoLj97aoOP4mnuEm+E3Ome9MuY/s2mz1hYwzydDj/T605+Sh5EOHfOh2Dd2ey9Ge3z+D6aX4d8TQBpsXzCiO8Ev//U1A+10/NI9KZR/Z1Vie4rVmJpzS0EPM0ayhdZczNG6nPK+hn5DLMYnpBkiL+HdgaNBIPtdRfZ3goJRHoaFVthPDymLP2pwyyWttTIhX3GUuhxpaNLRS0TpyfU3hIyqwMkzPDh4tC2nHcEPXO0tDf3ZFGAMa+c4RdLoTw92Lv1pea2RC0Zcj6tMPEM81tC5paAU+h2d1+l7Se7Q9UnhHE4MWSKu40zcwdAD0FxJ0gaFNiBHarQJXEHRjss0d2XYyi1t2gR4Yncsa2vOz7nste/uX9ldpYejqAvZpTFchmpPJNTF0Lxn661aEMUPzU84etFssNxJ0PZjJgl3pcqT7rMg+/Z03Leo0NNQD96FnsGRojlKcWjV0ZQF7JU1PDmisvqoY+i+vCCcYWtRZnvYtBF2B5jxVZw1DZ/knMUN35MLpnKFTDW3rGeyH7WINXYp8P6hi5T5Iz6+PUw39hQRd0tCyime/ryfoBTBPZZytYGi/nd8xRDeZoYP/ZhFdqaHJhx6KDL2mi4F+TFuOGpLOGdosMPQfJ+gpDd1X78RQEweYTTFb4Q1wFhD2H801NLwnNHSX+dAUK6TedqF//0v7zCyTdLw+rtHQf5ygpzW06RsatM2Q82J2e3vFCidzDIjoXENbzA4NGlpT3Bt72wmG9h2IXtY4qQTpuzS0JOjdXwX0WGJo3VeLx0k0V5RqrKlYCVlAlGWWa2i/zXckOfK+HKShOZfD0zVraGbo1iaS5pGdwKLxy4aZ2aBWQ/91gs5zOSgFsXqunYJzDZhXJF0mse8pDe3WhVUaWgsN7SOGgaEx8l0dwLSPJgH6kc105xBNbBBraHKnvpCg81wOZug6nplFc0PFSnPrpCUNjfHCNg0d+dDhua4NYHpqUPrRzXQLJJ1l0sYaGlM5vpCg81wO1tBN3SXWolmYcNBppql10rSGduZFd2nS0PjqCxq6OoAZTzWPaz4qxzMa8TiTNmjofRnQfx/P0y5HDUOX4NyG5ija1dw6aUpDk2E31GjouKawpKGfl99/N0k3+tBfBehIQ5uKOzkJ5w1qsJY0tAcqSI+FfGidVm1lGnrL3KQWJd3uQ38BnucZernq4X4439ULbEJDO2pGFb2sofWyhh6Pm2SPtsqOZh/6j8dUFnzo+fzknJ7XoTlmtnENQxc1NOAUREdcU7igoaOdvqV7+fr+/QVEN/nQf9/iWNTQp4Uemg+A810Z/kJDR1XfHSLV+XAFDU147nINLfL734yhY5LG8W/S0N9A0AsaemJ5/0g4r8zwz3I5JA+Thka86lBvuBNVKbwk1FiHGLj7bg19ftIOKylJt2joryDoVS5HEc93XkJjhn+ey9FfIidai3xoUc2yEz2gJz0Oc7lXQ49P2zIoQXSLhv6GJSHehcOtwYd+MJxXuhxZLoeOalZ0VPcd6g1ThtZaRssThl6toe/M729AdIOG/g6CxlyOQz1Dp3j+d7cgW+dypLkcMUN3WtZ9S4ZeoaHHdg192j8L0DGiG3I5voOgvRw9HOp96IfD+VE+dKKhu8dp6Nal6kPy++sg/V99LseXEHRjLsd/T8Dzg3xoZujh4rKhTa6hXbeCXec3eG/U0Kf9e7gcOaLrczm+hKDbcjkSPP97jP1zL0MnGtp6dRdXJZtpaJffsfNOXquG3u/fwocuILo+l+NLCLrJ5cjp+WGqZy1DlzW0TXE2uYYGhv5kHzpHdLUP/S0E3ZLL8RR6vndPiikNPeQaWrdq6O6dcjnKiK72ob+FoBtyOTI8P/AS1u5JMe1D9y/1oZ8PaLwBtT70f18G6J/lXI6n4fmOPSlmfGhznw/dr/Ohx80YGm9BrQ/9FVFvAejrYi7Hk+TGvS5HP8HQ3XCPDx3wjPuVPHZHigciulZDfw1B1+ZyPI2eV7sco2Nosbtit6ihLegrNXRHe3K0dgJrLY68G9GVGvprloS1Lscz8bxy1yDa6Jr2v+1iDW3u0dChOzR2FD69umJlCtGVGvp7CHo2H5rvy1PxvFvZC8w2+pYMnfQfvUtDC4Ze2QlsG0Dv/tVp6P++DNDjAkNLPD9hUbGuF9jxmuyykuRyDHdr6L6mbue1gK7sy/FFeJ7qyyF96CfjeUXFSrGHf5LLYSZzOXSthob+/dWpc3RR/aaArsnl+DJAL+VyPBnPa9Iu871k+0RDW80xpaF1vYY2DTusyMZJ44YMvZzL8T2eXV0ux5PxzO2eVTt2pnv462FSQ+tWDV2ZyhEB+rQZoJdzOb6JoGtcjifj2S/xzgjo/b6pddK0hu7qNbQqauh+xQ4rvnHSE/rM1GqvCQ39pYCe1tDPxXPSaaapddKkhu4aNLSe19Bt+wo8uQJruYN/7kN/FZ4bcjmeJ8DCXN3aOqlJQ7vtrko+tF7S0O9UgTWrvco+9BcC+nBezuV44oLizgz/sobWmYb2gC5oaF3lQ79LBVbzHitfFCWkETmfl/tyPHOBfMc+WNMaupAPrVp86P6eXQr3WwN6RkN/F0Gj5Dgs5XI81fBZF/te0ND1+dCP1NDHLSPfdRr6KwG9lMvxXANzDUPLeEJRQz8kl8O8a35/vYb+KhO6NpfjyWOxqgZLxBOKGro+l+MJGvqFDJ1q6C8j6Kpcjmc/2+tqsPb7RQ19SXzobllDQzfdSEOP783QC7kcXwjopVyOp89Vd9RgCQ3NXjPz86AW86F1msuh1dpcjhcx9EIux7fhuSaX4+lDsb4GS2roqPuow+egYg3t9j9e1NDM0M25HBtXYFXmcnwnoOdzOf5ttrK5y4dmnQzvy6Bb86HHhKEbczk2rsCqy+X4TkCv3WPlrXzoiKHdjkGt+dAWj0UNfXvTCqwqH/rb8HzPHivvwNBTGlry81xvu6ChbVWtxWNBQ7/DnkGrfej/vhjQrXusvBdDs4b2umEwq/pD7/dFDf3BPvQ3A7ptj5V31dCgG3TX2h9aF1yOP+BDE6C/Bs9r91h5cQ3WjIb2ukG+2moKP5Whyxr6+wh63R4rT2PoBs93nNLQTjcwP4+1Gpr3KVR/KZfjqwH9Hi7Hab82l0O6HIROe1amoXVhn8J5H/pzNXQA9G73fw39EpejbVvtGR8aONoLkNZ9Cqn3qB+H99ozqE1DfyFBV+VyvKfL4eMJRnS3i/YppNd+n+xTOOqw1/eEhg69R10nsHF874qVmVyOLwX0Ui7Hu7ocrhcYamjSHKqUaxft9R2iJ6W9vi8Xz9ChV2Pfu7yI0xtXrMzlcnwrQ9fvsfI+DH273aC5XS9XhamG7vK9vjl6kmnoy8WeeFFyTRh2WHnfipWZXI7vM+0a91h5H4amQnEjeviXNLSWe32PXkNbEVLQ0B7N/rxop29Tj85XNE5ayOX4QoJ+G5fj1OYPlHr4OzRaXKYqmhnaqY0dlM9GgNYOzohmZYSGbtNdr2ictOBDfzegX6yhsdNMI3qGhKEdTj2mSxraTsS5y2G/jXD2VbQq0tAtrt0rGict+NDfZ9q9Sy6HvQUM6KbWScK3I0AzpnMNvd8nPrRdBAY0sw+daOi2xkl6y8ZJCz70FxL0e+Ry+HU5dZppap2UMrRSjOlcQ6c+tF8EIpy1yIdeuwfWGHUC273Qhz4f/g/oF+ZyiBqs1tZJqYZ2FIuYtnj1VYWJyyE0tDFMzj4ferzFPrRpY+gX5PdPaeif8fB/QL8ul2NdDdZYYmhXZtX1AdMe1tKHlgwNi0Cqq3VxcnD01mnoV+T3T2now/gTAP1VeH4Ll2NVZAX5MNHQ3ptzrUdJegCsBUM7gr4AoP0i0O8vBD6fs6jv0dDb5/cvaejdNwP6dT70uti358OMoZ1u6DxPe5oO2iJoaAvw2La7DBwnv0tDb5+btJTL8aWAHj+RoZEPUw3tdQMdVk44WEcM7fmaAD16QFu1NZRyOUB3jW+cPbqUy/GdgH55LscdNVi5hrbE3QNHa7c9sn0rALT3PXYa4yce0JBd6ne7vwyXkG0nNXRrW46tGXo2l+P78PwWuRyPqcHqRIL/wCTtw9oY0raQ3nXeoyOGtp8ccznsP10mfOjqthyvYei5XI5vBfSLcznuqMHKGBr0M3P06DiaAG2hutPe1WANvQ/1Wk54FH3o/f69NfTCHivfCOj30dDNfbdyH1oekCxK7aEdoEWPUZHLgbFyp6XX+9AvyO+v6Q/9tYB+Ew3dNsGXfeigoUXFisvTcD70WM6HRpa+x4c+nrfO76/pD/1deH6LXI51NVjHn7KG7nxrOzpcsmhcsWJ9vaGYD63vzeXYPr+/oj/0v68F9OtyOVa6HOcKDa2DhgYfenS+ninWFGp9Zy6Hf8Q2ze+v6A/97/8M/ZJcjntcjlRDk5TgUhTMh4aKldtp0EUNrco+9O3NfegFDf3FDP3aXI5mhp7M5WA0ow+NDG1vss/l2Ftno6ihddGH/rRIYaqhvwzPfy+Xw1nK2ujchx6hYiXsdSU0tI76ctytod8ll+MLCfrP5XK4Nv1ae/1sv4o09K1YsfJIDf1uuRzfCuh3yOUYH5TLgXtuuqPvYw1toyj7WR+avhf6cnx4LseXAvodcjnW7BoUNDT15VDS43AMLTW0zIcu9h/VxN5CQ/fN7fbeIpfjcDt8teR4g1yOtbsGRX05MFBoM5w9oFFDX0TXu53oMVruP2rNjtBnxvTN7fbeI5fjTKHvb8Pz++RyrNw1yMhVoSJ+Ng6XyM/9RfT2zxm6yxhadId2re3GtnZ7b5HLcaBcjn/fCejPzIfG1kleInUAaPY2wLgDoMYM3U308Hdp0f5LFXqPeoYe6zuBOWj1b+VDfzOgX5zLcVjVC2wwsv+o6lE/k8/hOfoi+pJOamj7MGmlU4Zu6Enwkj4ziz70/xn6dbkcPy2dZmQvsNDDnzU0+RzVGlojmj2giaGbZqmX9JmZ86F9f5PvWxN6cvyhMbE3vn9JLoeVfYdVrZOiHv5K5nEY8qFrNLTj5y7W0I39+9mH3rLPTNGHpu4mrr/JNxL07+1wPkjF8YJcDuLb9tZJJYYmF7pBQ1PfpFhDt8VVfrfvM1PQ0I6JTg7Nfhy/kqBvB3cnBhqTbvtcjjjDv7Z10hjmlVRDe/08uDLBBQ2tkKORqd2PqvWR79vWrl1RQ1uG9oh24/jvGwk6j3xv7XIIAXpqtH2HEkNDOrSr5r7YsqppDe2qC5Xwoe3nXquhXxP5TjW06sHnCBT9jQR988wy0Lqi296HvmeXlUkN3aN5MUxraKXkHhY9LCLVvXtgjS9jaBDRTnMwRX8fQZ9vP1Ee5ksZesUuK1MamnPt1LSGViw1Ql1hqqHfeYeVbH87l8xtr9qp6BEo+usIejz/nElB5xr6FQxdD6DDvIamfOgFH9qnfIhXF2no5qrdTSuw0v3tkKGdz/H7hZoDFPThgE84ZPl8EEOnGpoJegj8vOhDQ1yRPQ73P7GGPjV3MdhvCehofzsrollFn/bfpjlQQfsszIHmrDUr/JfWYAkNrQr1hCF7tOhDdyk/Rwzd6+a2HC9wOSLlZXB2Pdl0jm+jaGFxDFz5YVbktr+SoU2JoTmfQ1X60KI3h2Bo8KEPH+Fy0HNtiKHdsvDnqyhaWBysoD2gX6Ohx/VVsqShVSc0tAv9qUkNPbOXbJf40OfjmzN09FwbehJPN7vc/yqKlh70wPv9RQw9bgfoOzL8E4a+XAZOuBOKI9bQk3vJ5hr67X3oqD8J3MdvdO4yD9rzXGeSFf42j/gdGf6Zhu5cR6/L4EFsszk6Ua8SNHQnymQXNPT4eQzd6yj+/b0K2qXahWoNe2/8SnnjDP/D/Roat2sbXPA7ZeiuVPc9p6HHN67Ayp9r1fdSRX8PRRcVNAC6D2Mimli+n8sxzmpoDTUrl4vom7RKQ7/znkHZc41O9PfFv1WioLHSNGXod+5jkOdyxKkcgGylN9PQr6jAStfGsj7jmyja43m8koJmHUoVz43z7WsYOsvlSHxoldV8lzW0fpSGpj2DfrYsWIHdPnEUoD4D7p5X0eN3UDTg+fd2vUYetGuOXKo/+pRcjiyVo+RytGrosd3lOGy207edp44i99fVVhqhGE+QjPvnEe3xfLxahrtGHvTQA0P3n8HQxyUN3YvI91oNvSaXY8Ot60eoKuBVvV0Vdn0fvGg3i/19RAOer1fvK7AH7fDcmWy+3WQ01u1JcV7Q0Gt86O4BuRybufdSdwVOwnp1UNEQAP/biIaVhAX0FfHMHOcUh6jhdzsVb7OouGNPCqGh+4do6MvH5HJ4Bb3fq0Q19pGKBqfjLyOaDA7Es+zfqVzXzjDf+jnruCWg2/ekQA3t+3Jgs6Q7NbRZ60NvzdCKyr5C7i+qRlbR34BoEtA3xLOYrYihe+n8bKI51u1JkfTT7ftHaOiBeo920DipHdAbNn9ABR181y4wdIboP43nqzc4GM8u6O1z0GBJxOuKrTTHHdl2vBoaiKGHrkJDI6IzDe3mJ1YcvXM5fpqup9+sYoUJ2t5DzP0FQBMjGUD02douf9e8C3i+HiN+9lO2Z+goVrhROsdKQFMvMOo/GmtoM6S5dkJDF/uPdk5whO7QnqF/6juBYZ+ZjSpWmKAj1QiAjjn67PNI/yaiIaCCC8JBuD1ut2vsfC9jhRulcxA823uBFRg6ZHTYXI4oG1po6AmfY9DFyHdbJ7BNKlbKCtqTUq/Q57AcPVhEHw5/VkYrhQEVwHPI4ehhLDS6Vjxn+XSO5w8FwbOtF1i2y0qqoa0mjzwOoaEn9irUXbeuf//WjZNUUNAm+K4wyw6K+rVzltL4NxGNo+ADKiroZ4dnlNAUV2BvHlcV6g1bJ4ldViRDD9Meh9TQurhXYRc0V2t+/++mfWa8dKSoN6tGYOhhUH3gaOdVYcnsX0M0GRw+oDLwWgL5mdaElqGjjLtNMrZEpxnfl611l5WShk73KIw19KTPIRi6b8tm3bATGAe9EwXtnlP3TPO63utGHzH8e4iODI5Yb3Q0FhArkz7HRhTNNVinsXWXlV5EVjIfOmPoVEPH+6x08Qz1tjusKNpIJFHQoKEdogVHu3toI4Z/DdGRwYH8zCOBY0Fzbpiz9DYUfe8uK2UNncYJnYYeZjV09Dyjy/OG+f0qzE/SgyaGjjhaB1b6U4iO8ByUFxocHThZeXZOUNFPHYl7dll5kIbWZQ39jjusKA56xx4068aIo/8mojM8c05SN+BUbbFB97Sgon9/lXoeqNfvslLS0PpBGtr4wGUFBlSc3/9k1NBaSKwISUEH3Ugc/UcRneI5VBF2AzeBM/E9lWuK8ReOJ2FaxRq0EkJp7DvW0PoBGtpUhkqJMYfqn7hnrPBeSudVUYFwpxTPM3+Yo1UUUJERQuZnsSZ095RUtPeiXaL48VdgWj2r8kLpFgjd4sxJkP+P09BiBVHdHVo/OaEL4OzxHFU3DwkvwS38qxwdKlQifjaSn2OGlizlc5Sc7XOMQP34SOERGK4JQkOiobUZhrs09NjFdcI16VlK6J9nJnQphDPjOeElLXnJerH0OQSi/0SEJapQSTM4ep6g/XKCc9zFXbVjcdzv4fk+uifj0UQtFIefDxogJFb544jT7qBDPvS0hi7uVdi5He7TDNrFCYOmi8Fev3mWz4loHkE6Cn7mFWHMS/Zj9BlH/4kIi0oqVHgccKLSJYaWKtqNhbL87NseuDF5tPoI+kGZul0p+CfCnDt6LPrV7VDcozDR0IW9Ct3bPvZxjcOyayny3hT0Zn44RTM3wzxL/EwKOuOlbpKjPz/Ckq0HqUbFUIQwnqtwTcE9S1z01OW4eEh7TLudlH8fqD5Eno3iTrBLEBqTzJyhcxcGPodmDR3n2kUaWjC07OPf7fdtrqVSIu/NXT89kQ+cwBDNdpiOfp5NMnFUV+ClDjm6jzn64yMsE/4GRwh1gaHFmoKztjymAdRefiSKWt25zMFMdeVH3f+BeQiNIbedawr3FouhN3RXZmgEcLxXoSr6HLlrOYk1b6IN/vrpiXzQSiNC85XmWSV4iVaEJV4q6uiPRnSZn/ucnztfIVscC4OIti9J1A7U451EDbdrZFdVGZ7lFyBE1aHDRJzQa+ioNzRoaGqyO5kRXYr9j+LJjQ9WtZD3pgw+kcfHzF/8FxDNlpwdnLkbYeK8Fnip/2NeRzU/U5ywPBaoPAxgmkHtw2MRUbcerAshz0ZRTvpxDkL+M4Xq0GI2dL6/ivtMO0/HkCYqAK3SfLso9h+5ltmB7hE8XQp9ToeZ0rCsImf35wnNyM5BPxOehb/eibnmr3F0UuE9qZ8xZqonxwIP4GlW1Ec/uQr1seo4elXuZ1EF+Y6nA0O6/BNJhpUq5dpZDa1zDW1wx6tJDZ3G/oNrSQCOL4VUrWcLf/3UhSsflgZsi2fX/4UYzRk/TzF0UUd/LqJhwkorvGWG3QxDx4hmTDuWNqyo0c5zN2+MaGv5ayEM95Rno2TnTKFo5I8eo4zBXiiOOJUjZ+jgQ/sNCTMN7ZqV6hnX0mHKT0rhuAr3iK/f/QSosuM49UzOErcUzvgXApqJnYv8HGnoP6ejKaByW9LPHT7ZBY4WeYgpT0fq4ybvdM3XARC8avcMDXVDQdGkPxr9hPDTE34ex7KGDpvaJz70cLmgur6YomuJrQ9xNx44UlXL+6rhT0QfuAbcpWWg5GZtGMtFfobY97R2/OgISwioHI/z+rnA0Ox1iHoeydWoqKWfJ+90zdcSEIhO3iMEAZH+6DX7Ce4pcrlIBe1c6aKGdjsmX8wl9qGthrZohviL67/bRa6l1Fh+UoqfSakDVOpzik9QA26x0LRo/jnLTyu5Oc1c0NXa8YMjLFFAZV4/p+Mgx8JDWmA58LRQ1Cq90zVfB0DwvVKGMESKpvSj8icoM0cZj1LKtbsMFkpFH9q4cKTOfGjP0xdoJ21/4TCE5zh24ifQDNeijEmeAvEJ6sHtvn04/FwPBW4O/KwK/FzUjkUdfTofPgrRKjbs5vXzJEN3MUtnPG2Qp3X5di8fiM2w7yfzyNTvpJ8wUUa3FyuOpCkt2JZ871OGHixDe/2hx5IPDb3R7fmu7WPJtSx4LoOOVmnKZD9xLD2StzK4xULzx+0fKcdnSPDs/viQ81KqHSd19P5w+yREc1JWWuE9wc+lcaCYoYW0v5cxoo1cJZKibj74biUMZyZ/Z3ld5ESK7xwj9vm297uooSFjI8vlIDgrJzhiVhNPbuElPQcT+5zJU7AIbl4l/OzTZ9cELvFdRq3OKvHzlHbMdLTF8wepjgzP8/p5Yhy0zCf1oO76PuHqBNUrXoJ3RO/Mud/JHiyvizwLE0mzx6EuBQ3t+/S7KHmcy4Faw4eRfVM0YLWCZ5ldyzBx/UP2CcrYZnDLdcUMNxM7F3lpWjt+stch5IbgZzPDz6FeJeNo4uleEHWBp806NEs8GNoJdQ5DJv4Zvy5CnQwkfaE9ZIMPPYq+HANmbESRQpbOPn/ULxhjjk4+a3IQb0qGjjQZvYvYVnNKbMj+BsC5jxueLWvHT/ajRT5/3lGmPAqRH1/kaEnUkzy97hAzqemieX4RQ8DPnoWDLk73+fYKAzU09emPeiexMukhf9R/i13LvgrPfqdte/2qcP4w/8wn0J7jZkDzgGH+rsRBU9rxYzmajJ/bz/nwk/CzGqbGIfHjM45mno4UdZmr12Hardotw6mq3wnfV4Rnx8KARCBpHfeGdgpDaui4ZoXoGQ5/rv/W9Hq48AKkuc5yKuV1+RYrj/BKeHuBm4dJbl7Qjh+a18HpX6fz+Uj6WVbqlMdhmqELXD3EoF641zWvHBBL5/e0zpeodfcTpXRUr2IVRqShRc0KwrmHgLh9YPf7npieXMvlT+iupffdmYfU55w8Bnov6qoiN3cT/KPMlG78yBoWXg7+HPbHY5Jn2A2T46DMxPhM8HTP6sPcg+jAtX7VbhmaWXH2/LDO1xFqHVipU26X1quAhk6qCkltRIFzUiMQBQ+cW34HC82PYg2vTx3e0xgKWizi5hl+nl3dF3T0u0dYkuWgiHdneYbtDJ3wdK4+1r3nAFE+X/yEjr3mAaK/qDviisKhqKEdPevAz/DmZyJ8yn4Wzd5zsNFGqcoWZi/CbIG3zTpuntPQ+jNrWCbwvMjPsxp6lqvlMnEdouF29eJm9Au/k37CSgN7T1Kv2eEVIJ3WfMc1hYhapdKPJcPiQWNNWunEnO4HQv1TunqOj4U5S+pmGUHhwoW51wRDT+rod65hyfFs6vi5haFpbHTXVdzu5WMIHpRjuIuphhCsodKMuoDWS1LzHdUUXhDP1h5hn485OkQRXWoeP7nFA74P59vr18jrffoRxPO5qEPilcXQ58ne02+l5vzXaa/j9+0QHUW7S/zcz4zFooae19TD+oO2RqHHyiUHzf9O+AntkzKYoQU/+1gJkHSWy4E+tCNv1BW23Wk3oaGhmkV80vyNvdUVAtpgi+mBNRkfKbYlX+dILwrnOq6Zd2Cn/ehf9VaQpvIGiefZPMP7GDr3qIv3u+aNAPBXgcEQtYQhLDTJGJpWfP7bJmFo1tCQtoGotcuifVlDUz04f9Di1eDfQoaWDwCtn7PnMyXuHNFFbq7kmllumuHo2pIx9Yijusz9cD5TNCXkbyzo50YNPcHTk++xAtEdal8jAT11PlZNKQnoWEP79CNaL14uaS4Hhrlx5QcudVlDZ88uIFdpOtzQ+SfLoIYOZ+vCZs3B9szBLTh7JTfXcNO0H11ZBsnZ2vcc839DVNpdD6f9T5yNFPIM149CI1d3cWryDR00ldhOF+ZPvDbHcJfAt1kfUYVQBgxh+LiooV06NEUAIRwYfOgLXgtHCm21+ISGZo6OoH7BP8+odv8BgO6j+nH/j7ZxunvJZ1K+irzNuqqdn5djZBMcPcoyyIUy1XuP2b4rAs6Hn8P1IPrzc3xwXj+v0tBFni4C2k7piZBA+PK/Ma/ax6qE/A7BKSCE/DypoV06NAMaAi24xwrHBYNfPa+hC6tNH9CD1xAzNNW/hHPds+KHH40ZH4MsaTW50FzHzXUMXdbRvpvIsYKmXZnqKPJO1nw9A2hud4bmRpot6vM3huWxuZehZ16MLeE3QEoQ/9tAVxEx9JCeq6OXmtXQewY0Jpa67+0Qzx5CiNrc40g0dLQHC1ExPk84X2hm6Pzcjn9/P/bwVy/upzNEy1c7L7fEyMocfdrfKjCNG0/dRDp36evz+HtwOyQWz7H53mq+0J3RLOrzFvKfH6Ohq957BvQofQgiY+kfG0Z57FkQQTN+UkCnGppZ3WGdAi1WQ19C2oaInuhJEd1NMLQmjp7S0IGh+bf7dJMA6CWttpZBlrmpoKMta1LB87z0oI2nFkvsztPnTHQAZ62BDc+oAC3l56rReSJDd8ywvtAv+bdZDZ2cqzOOFopDx1EHrUUXA8SbZWj337hQZQ1d4OiJ3qS6iwEdODrX0JqXkP2Iv9s1zisx9AymV7wXuGlCR4syYNeje5KmoW/bfn/lk/cCrPz1+Xzb//z8lM8pAlquBH3jBoRz3IWkkp/v1NAL7wBIX+hHHFrgYgJ0xrWofAM/k8ehsnyN8DMylwOgZfty+FaOzJWJhi6J6HUaeuDuTMHpHlzjPP75mXjVffxRw9CZjh5EP06QBROYBkDfjquP4kZMKpHO+z1WOQxx9gYFTfV7MDQYCtaDGAPGMcsCzmrU0BlDD5FGD/n9GGjxNYXMlYjakobui/vMBl2s5jS0OF+x0x1+P/6Cy7P4I+7pVqejRV3yMUiEY6l54b2AttucRYBOGmJdpdYQmbTkPlfy83M1tHDt/H9Dj4ESF6/Q0Fm+RvwzmCmNeZU7JuP9XmiOFRqaOdoV+yjSHGkehSo43QqTVp/FHspU+qxxrzdRlxwkQtboTQB6XUDl5AHte3FGUE5XgsesnnIxe2M7hqbuAMH3CMZHzOSqv5QU8UoNnWRKW+7adaWcukUNrZc1NAK6rKHtxBR+P4bk1bP4Q5lKn3WqH+cxktNRQzMAIAJ6Vc0d7qx6y1to5SvBQjV0X722eKaGxqQKFfhzv99PaOhLxLfTGlpVaGj2Pxwdkw8tuoUFhubbvKyhWXPQUzVEDK3ZPxwDQ3chwH+50M+/nKFZR5usTl1iesyaF3qce8SZpjf0/ZM+CspmKHWHleAxsPNQ6hKl34ChEXbqknsQyt/3QbOGFgw9pOe2aug8hriLguhhVdigobsA6EhDI0Pz+dC6SfooHbRlYkA/S0ObRQ7Ho9SPU/YTkR6y6BtyvN5wv6ZB1t1UvEPfwlsItlyvUOpOK0HRu2eI6vMG189KHAsaWj1PQyvIqlDgBTOHBidPaOhLmW8pTrhGQ+u0t13O0LkdHIdWSgxNz1dXZGiIJynpo1C119MYulbHjnhA9xGxL3jM00DTh5s13w5s54XmgkLf1r7FrjUcbLl6QN9SrZHUU4K9wVcOl1/b++VpDK38akjHwWzv5JU1tODzEkPnccIJDS0ZuszDD/M5erFni3N0GNEX7MtEDp9q0NCtQF06rjd4jQoqzNKeySbqbn8472259c1B+3w4HK5id+0V1f2cC8XBFgJ0pDWGtJ7e4tl+QLpy/6r9uLXD1xCLVci7BstSozihu+/OytOUH/cgj0MXvrfTXS6ik8ZnhXSOeZ9DOtEmdDMVfH7hLmOBy1U7oy4d4m6r3+jep68rvEffxa9Tpf4jUTc2CJVYpj4BouXu2o2v0Gt4T4Au9wkUFWiDVxvjSNfN7+Ir/eyPBr5mQMNNR0wnfjOkx6nchW7wOEL9axwnnNLQTbHCruhzhGeMGfrxQL2q39u14bWAZonoUQWWTvqJ5F0LLUXv92fKto/77M0fqBxEVHKq66VOuzdAVx03WLcaNFePgHzB+D4a+E56qEsxLyPxOARHT3schZrvVEPHPsdkSvRqjToxHr8M1OQOld6KzazKw97L+sPdRTfXyj5vec/krLtTtLu2xdwiBkQtpeZuyQHKMZrTKofOw/n6zHGg82817+Qu3g38iKPLLvSEx5FpaK6TfY5GnWCCdqa91r5b7yLMyMpr1LgDSdrrKXR2UnE82o3L8idRod+2SbpFTfaFM5AXroidGxHNo1E/fuuYfer1aMbPPQ6roR+lURc+Uxlp6b8/kmD8j5zs/697wwtnbhhUKOot9njTssOs1Lm+d9GwjJRRqppCJ1ej8z5RgZxHQvMpetV8ThiTB1N7aQ6deEJq0H8P8HfzjNrCoPPnik/ln/ryJ34cmJt+RuD5GtiE1LRcIU514jRyNxBVo5zCrjXp7zPBz456kfBKUHBziuhnaI+Kn6ljrPtn6fjcEnR3D5ip60+uODPlFPcjU3w6/XI81PCixztGhaBpNdmLM3Ap+sMWdmPFUIwq7bedOnpZnyhYCcbPYbzoqv7EteMTjbu/eyXe3wgapZMz7O7KKrVSYzVcxYNpoXJ+bQ2sRFraz31SehR7JifxOxdrrNG2N0R0TQ9OKBBWzM7h968LrFSP3/ZzZf1KlOf6+LVbd6F0es2YAMc+9PXwRSvTpuBoGC2Pkz5uz1fqX4ZMaqtHbLSjhvsA0Ut9OGPpfLtG4+kCKxHrP9pme+g9+61/jlYZMnDsfp/r/ZSU3sxM+CSgLn4qoq7R3UXxQW/TrkeGZ6weAZAtz+Ue0cMSop3WUMF1voVLO3nCTpm36ng08Kvv7/XJYLM/sJtb86dP2Nsxai1Ql2O8aFp63cx8IrxpwHTe5Sn2iB1Ax6o/jIhWISpZOGhUEunsrw7+TcXJCfWS4yXAX4eeOb2fY3e3qUbdHKh940vhUjB4Wzfp5PG9K/Tkc1qb4h3LHxg5eqwZt6uMCeKcrFxHMKX6bs3r3YF/h8Z3DP2BjLq2x9pCpyp/r93EJdhEoNrhav7OIPJOyx9Yoec9H1+TjmfQbrA6tFeZdqzsHjwun8j4u89m1OVX613sndiAQT0lnsey848Oe8UHHun31rqwjGgIrLi/8NuvROqjX+8E/N2mGrWeK191qN/OszRgeno1M+tiKrX4Oa8Kf2vtwofnTn93oJOKu9g3Oaru7xbA370boz6ad9vvTO9HngIrZRRPZZoA9sblT6DI856Lm95STONKMGjnJ6LvKVz+fMbfbapRNz9W9iQE/UjSI1lPL7lMJ3Wt+Mzsec9StPSdFMFZ9uF+Ru/FF/P4fRp/t7VGfUvkJ3uqMk+T9KjyUBnPo6r4rM7zrnRbT+Q6j6hmJnv9/RGk3vPadW921HHMM1+R58HSYzGvjXx6u96rU+vE0Yt5FYq0xhXmzrt7/bXus/KmfF88dltr1Ld+Pgp7DQjp4XA1rTuAaJ1/ofoqTuO45JLPP7J0LvVibceffvebdg+X77bVqK/l3tnebKKaPRnZID3IKZqOiDqDuO6zUlyyKrCCvkaf7f2lk/dLXo/HwR0M/ZZrs9fhvrynKkmP62Jg5cr8vNxLD+KSyz6/kjHBrmE/u7fD6haS4614spVPl9+tx+T+Tx7T5BRNAxBbbVcq9SXLFT0nlcQE4y75q4668Xv7V47d3cev4R6vOAp7PyFPU2xgGoDEolV47pdiDYV1Ta6dPwiBG3D57u049Rm8u5qjJ/ZknMsxoU32Friv2e3Kdcbzj+7h76e/du/Gqa9FfgVPL/ryleOX79u44DeVuPk9kPpOnL/bWKNufqiqd7YtXfUefUUdVjkPtGm7MpLjXkN1n/cDjtVP0v8ArTJXfi0z2nAAAAAASUVORK5CYII=", "off": "data:image/png;base64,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" } }, "cockpit6": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "cockpit4": { "on": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABkAAAASwCAMAAACU33alAAAAP1BMVEUAAAAFBQYLCQoRERIZGhseHh4hISEqIBwsKikvLy9ERERWRDtYWFhvWVFxaGWBaWKYhXvJua3/miD///////+v8zXAAAAAFXRSTlMA////////////////////////DhaEwXAPAAAyRklEQVR42u3d63bcNraoUcl27E7novh03v9ZT3EPIXs1NkCCtyqAnPNHM4wVWapS4VOPVQTfvgZfHr6u9O0hHd+DjxtLj8H3h29BfLxK0uMfj9H0OeM/x/P8z507H+m89PNcej2UjnOm16A16X/XpElpPWpZn0reBERAnDsXEAEREAFx7lxABERABERAnAuIgHQekD1PTgzHnw+/P/z7IX7hfz38uIHp+5y+3/g4xCds6UlKj3cKTy0e8ZheHLU/rx3ji9XRce9x789T/IUr//P0uoh/1rpe1dalO69J+S+4W6IRH28BERBHRwEREAEREAFxFBABERABERBHARGQ3gPydYPSwHz6An/9FJ+g325k+n7j4zD9u3xwtTSsik/sl4paRNYMK6e/3/DW+VHnpYis+e9LvzTFOKSf89ZfbtPXE1+P1qRff60N1vOYtEZFQATEAuhcQAREQAREQJwLiIAIiIAIiHMBEZDRAxI/UQxHfqHKNKCZvsBfHqY//+2mSo/DXERKT1R8QdVCkl6E6eNaX+TTP6fn0SLo/OiIrPl5LP0clwIS47F00XO+RlmX/u+alIbrpZgsrU/5uYAIiAXQuYAIiIAIiIA4FxABERABERDnAiIgVwjIXDjSwDx9senj4jfwfgPx+41PSP4Y1Ibp8YlpCcjWiBieOz87IkdFp3YRYcvwPK1PaW2qvR7vsiblj0G80LC2EezcZovpKCACYgF0LiACIiACIiDOBURABERABMS5gAjIKAEpDUtqN4hquVAw/2beLiz/XuNjlce1dpOpPCD5xVUpJFuHl3GAbtFz3kNESj/npQsIWy4ijL/oll57d1+T5i40LMUkv8iwNkwXEAGxADoXEAEREAEREOcCIiACIiAC4lxABGSEgOSxeF+4EYtoLD9xcxH5likFfG5TxaXN6Gov2hQPi5zzV0ckvgGkNjxfs4liazzuvCa1xGRa42s3oCptviggAuLcuYAIiIAIiIA4FxABERABERDnAiIgvQekdoFg6QZRLeF4o/qYxkF6PkzPQ5IHZO6CwqQ0jFzarA7OkEek9OdzP5MpDP96yDdSrF3Yll5z03olHssxqa3ntRtQlYbsAiIgICACIiACIiAIiIAIiIAICAIiIL0HpPYBSzdiMTBfF5GlQXopIEsvstZhuuG5856G6S2/1KRNFJeG6PH1UnutWZ/WDdZbbkCVCIiAOHcuIAIiIAIiIM4FREAEREAExLmACMgIAYmbI+abJM7diMXTsPwktW6qmF9I2HpjqfxFm2+qaPNE5z1GZO4mUvmNpOJrIv1Z6cLb2mvNSrRtsJ7fgCpKUREQAXHuXEAEREAERECcC4iACIiACIhzARGQ3gMyd4GgiwWPC0h+MeF0gdTSpoq1gCy9aNN/Y3juvLeIlN4YUttMMW60OLeJ4tJFhFai4y4yzDdfFBABce5cQBAQAREQ5wIiIAIiIALiXEAEpPeAtEbDE7H/YsJ4o5Z0MWFa6EshSaFp3UwxvlhtnsiXTjdXXLqAcG6Inl9AmD63iwiffwOqiYAICAgIAiIgAoKACIiACIiAICACMkpA3is8nPufjJ+f4o1a4kLfMkRv3UwxhSkOIM8ajnK9Rf7s89Jmn0sXEtaG6OlnfTrGX84M0M+LSR4VAREQAUFAEBABERAEREAEREAEBAERkN4DIhbPC0h+o5bWIXq+kdzSApA+7zMG6fnX43zs87PjVPrFZs0QPf9FK33u+MuZgDwvKgIiIALiXEAQEAEREOcCIiACIiAC4lxABKT3gPC8gKSbscQnIA284wsj/XMaOsaAtMajtnGdSDh/dlRKN5FaisjchYRxA8V0zH85ExAERECcC4iAICAC4lxABAQExLmACAi8JiApIkdtpliKx5fs5lJHRcTxXsejAlK6iVTtRlJ7NlOMF7oJCAIiII4CIiAIiIA4CoiAgIA4CoiAwOsCkhb4UkBKmymWXtQxHrVhaPocW4ap8d/lFzQ6v+75UcP4+HOe/3kekfzvnn55igGJr434y9fcDaWsQAiIgDgXEAFBQATEuYAICAiIcwEREOh7iF7bTDG9uGI8SscYoiOGq9Pnmr4ux2sda2HZc4wXw9b+vBSRtZspCggCIiCOAiIgICCOAiIgICACIiACAv0N0eNminlE8s0U5+KxJP88a8XF5p1LijH5eoD0M7r0s5f+/nygXxuip9eIIToCIiAIiICAgCAgAgICIiACIiBwvc0U4wvzWUPWuNC40O6a57WYbP15+R60/nzt3UxRQBAQAXEuIAICAuJcQAQEBERABERAYNzNFOPwfcugdOsQfM2CxNjiBX57rPlZiwGzmSIICAIiICAgAiIgAgICIiAICNxrM8X4Qmu9eHDvBYXCwJkXEM6Fy2aKICAIiICAgICAgIAICAIC/cdjzWaKcaAeh+jxBbUnHkdtrFh7MTte4/iKeJQ2V9y6mWL65/R5rEQIiIA4CoiAICAC4iggAgIC4iggAgLnDtD/fPj94d8P8SLC2oWEMSJHLvq1G1UdFRPn1zh/9c9W6QLWWkTSL1nT4PwjIyAIiIA4FxABQUAExLmACAgIiAVXQAQEzg/IFI9fP8VNEuciksfjyGFpHMg7Oh5xPPrnNY9IHo8Ykenj4i9pAoKACIijgAgIAiIgjgIiICAgjo4CAs+7iHD6oZ7i8ctD6SLCpXicMSwtXZjYeu54z4sL585LA/S9P69zEfn6uZliupgw/pLmYkIEREAcBURAEBABcRQQAQEBcRQQAYHnxGOSNnpLfxaH5zEi6c/Tvz976HnUMD2/CNL5GOdzF7GuOcaf2TN+TvMbquVD9OnvzX9JExEERECcC4iAICAC4lxABAQEREAEREDg/HjkN5KabpQTh+jpRRdfhDEeZy4m+U2s1i4+7wytJSZL53k8zvh5TRsmxq85XhSbLiacNlRMH5dvqigiCIiAICACgoAICAIiICAgCIiAwHPikQ/Rl17MZypdzFhbTPIF6IOh5c9ny8/C1p+hPfKfv/ymUnFTxd8+Ta+59H1Or0URQUAEBAEREAREQBAQAQEBQUAE5J6LnkdhfzRa4pE2UfyeSfEYZfBq2b1HTEZ6A0B6XaU/W4qImBzUDg+igAgIAoKACIiAICACIiACIiAIiIAMEBAP5r5w/CxoiceoC/NfXNKoocuH6bWI5K9Ra9/+tU9ABERAEBAEREAEBAEREAEREAFBQASk94B4MI8Nx1w8posI83iMGI0/H35/mG7g07Iw+fixPn7EmMRNFWvD9Nrr1dq3fe0TEAEREB8vINY+AREQAfHxAiIgAiIgAuLjBURARgmIB3PbxYLxxTn9kP7x0DI8H3kgPX2/v37y8fs+/vdPPX39Iw7+40aQpWF6GqTH1+vc2mf9a/ulWUAEREAEREAEREAEREAEREAEREAEREAEREAEpPeA1IZLHsi2gXl8cbYOz3sfSi+ZPs/0/f7yMH0/Pv5aHz/imwDiQL00TE+vy/z1arC+72JpAREQAfHxAmL9ExABERAfLyACIiACIiA+XkAEZISAtA6W7j4wzx+8aWCevziTKRpxeB4vHOx9CNwqfU8+/lofP+qbEuJAPQ7Tp2P63vPX6/TxrSG54xpYe8NQerOQgAiIgPh4AREQAREQAfHxAiIgAiIgAuLjBURARghIy2Dp6g/imk0S48WCcWAeh+ZxeF4LR+uQc3p+njlEXeMHQ7vimwDihYXpl7j0esyDkB6HFJI7D9aX1sDSG4YEREAEREAEREAEREAEBAEREAEREAFBQASk94CsHSxd6UFcOzDPX3z5Zon5cW5wPsLQdSkav3EJtZiM/KaBeGFh6fUZY5K/ru82WG+5YLD2hiEBERABERABERABERABQUAEREAEREAQEAEZISBLg6W5B/Fq0Zi7QVQejjgsz4fmWxbqEYaultt7xGS0wX9LeGoxqYVk7gLrq8SkJRy1NwwJiIAICAIiIAIiIAKCgAiIgAiIgCAgAjJCQOIGZKWIzIVklAeudVjecoOo/IcwxSP++ZZwjLrgvDO0kUO39nVWuulU/OUvX//iWrA0WB8tJnPrYUs4UjcEREAEREAEREAEREAEBAEREAEREAFBQASk94DEG7G0hKQ0WOrxQVsTjbhJYu0GUfkPW/5Dt/WCvCtE441LXEh7l5DEwXrpl8H0Rph8LWjddLHnmBwVjnRxtIAIiIAIiIAIiIAIiIAgIAIiIAIiIAiIgPQekPgk5AtE6SKbOFjqcai+JRq1CwVLFwt+/7R3Y8JSPEYavlp+rx2TEQb/aSHbGpG5iwxLb46pbbq4Jia9rYv5hdO1cMR4xPVLQAREQBAQAREQAREQBERABERABAQBEZARAhIHUnMRKQ2WenjA1twYqhaNpU0S914s2BoOSxm0vdbTgrZ3oF67yLAWk9LaUXuD0asH60vrYn7hdG3dj7GOa5eACAgIiIAIiICAgAiIgAgIICCjBKT0AbVPFv+ilptOnfFgHXFjqNImiUdfLJjfLKoWD0sDrH/9x/Ur3hBrz2s1rgktmy6W3mC0NFw/OyZL4Zi7cDpeTDkXDwEREBAQAREQAQEBERABERBAQEYISGmTrDwi8ebztWHSGSFZuqBoy42hWqIRH7wjwrG0IaHlAPYP1I/aaLE0WI9D9RiVuTcYLa2LtZjsiUtrOJZulpfWwFo8/vnaBERAQEAEREAEBAREQAREQAAB6Twg8S+di0hcXPMHb0tISg/M2khsuTHU3LD8iE0S5wbmBudw/kC9FJIjB+tLb7aZWxeXYtISl7cNF1LPhaO2WWxTPAREQEBABERABAQEREAEREAAARkgILWIpMFUGqSX/rK5ofrc5mJbBuN7bgzVEo2zBualm0V52cN5FxbPxeSowXrrcL12I6qlzRfXDNzn1sdaOEqbxcY3EaWbRzX98isgAgICIiACIiAgIAIiIAICCEjnASlFJB+kx1jMDZFKm4v93KB2w/fWG0Mt3RTqiGisCYeXOTw3JmeFpBaTlnVxbvPFaO+a2TI0n4tHbXPdxQdeQAQEBERABERAQEAEREAEBBCQTgOSHvyWTRVLN5/P/7y0uVjLA9P6ANcG5qXNEeOwPJ2fdbGggTmMMVg/4iLD1uF6PlivrY+liw9b183Smjn3S39aF789TP88Heca0PSgC4iAgIAIiIAICAiIgAiIgAACMkhAShcT5hffpfOlm8/HByh/YGqD8aUHeC4apaH5XwcwMAeD9aWYpDWyZV2qDdmXglJaN0ubyC5dRJ3i0XIRoYAICAiIgAiIgAACIiACAgjIFQKSPkEcaKcFOx9Kf8/MDY9+bDB3s/nakxPjdVQ0hAPuE5KjYhL/vtIv2bWYHLVmlqIR1+8Yj6UBuoAICAiIgAiIgAACIiACAgjIFQKSHuT8or70hcWL8/IL86Klm863BmMuEnOf/5kDc+EAN6Bac6Fh67rWGpTWm+flAUkXD8Zf9jdfRCggAgICIiACIiCAgAiIgAACMkBA4k3a8xs65UP00heRjqWh+txFhkvffL45YunBNTAHeh+s5zGpbb6Yr3db1s3vFfEX/2nNzi8ijGt//HoFREAAAREQAQEEREAEBBCQKwQkDdDjzUniF5l/IXlEalqH4S0X2aRBz7OjIRxgsH5kTEpB2fImorg+58elgOSbKca1P36NAiIggIAIiIAAAiIgAgIIyJUCkt+cJA514l8eA1Ibps9tuph/3jwUS09CHPgcFQ0DcxCTuZAcHZOlYfvccP37grgux00U82P6pT1f+wVEQAABERABAQREQAQEEJArBCReRBg3UswvVikNZOa+qKWY7L0gMA58joyGcICQ9BiTfBPbuYjk63D+C39piJ6vh00XEwqIgAACIiACAgiIgAgIICAdBySPxyTdVGQuHukLeF+QD3GOvCgwH/isuTGUaABnxGRPMGpvDJrWyfT5S0GJkZiTB6QWkY9MdY0UEAEBBERABAQQEAEREEBAOg5IKR75DdtLNynJhzKtQ/KzNkWMQ3gbJAKjbry49Mag2jpWGrDPvempdPF3upgwfg+zEREQAQEEREAEBBAQAREQQEA6DsiaeJQuTslvTFKzFI4tGyK6MRRwxZgsvTFo6YZUpYsIS+txbYg+F5GpEf+soQICICACIiCAgAiIgAAC0nlAfmbyeCxtoli6qHAuGLWheRwaTf+8FImcG0MBo92IKjf3xqClzRZLg+7SRYb5xYalIXr88zwisRcCAiAgAiIggIAIiIAAAjJSQFrjkQ9q5i4QnItGy9CoNRIG5sCIGy/OxWXrzaeWgpLCkZ+3RERAAAREQAQEEBABERBAQEYLyPQv/3iYi0c6tsZi6waJ6XOuDYZoAFeLScvNqZYuwq6tz0ubMKb1P37daZCeQiIgAAIiIAICCIiACAggIL0HJIZjbni+d0i+ZkPENZEQDWDUmKyJSy0kSzef2jJkrw3TYyum/05AAAREQAQEEBABERBAQHoPSB6OdPOoUjxKsZi++GmIc8RNoUrxKD3I/wn8SAJXjUtaB9O6W4pI682nWqOSD9RTD9JNpmJIBARAQAQEQEAEREAAAek9IPnQPH1QKRxLX8TaYU5rOPIHWjyAOwUlrcFzA/XWm0+1XngYQ5KG6flQXUAABERAAAREQAQEEJDeAxKH5nHzrOmD1l4cuGaYM3eTqLmLAsUDuGNI5m4+tWadXvOLfgxJ+j8XsRcCAiAgAgIgIAIiIAC9B6R0kUj6j6eI7LkpVCkYc5sltmyKKCDAnQfqc5sttgRl64WHpaG6gAAIiIAACIiACAhA7wGJN01vvdCk9eLApWCUwvH3g3gAbAtJa1BaLzyM4kWE/7wLS0AABERAAAREQAQEoOOAlD7B2k0Rf2R+a5DfOOXvYC4eAgIISfnGU61BWXPxYe3/UPyzG6+AAAiIgAAIiIAICEDHAdl6ocmaWJSCkS4W/DvzZoAOsDkmrUFp3Yxx7v9QCAiAgAgIgIAIiIAAjBiQ2oUme4bkpQ0S/y4wQAd4flBqMZn7PxQCAiAgAgIgIAIiIAAjB6Q1Gu8VS9+oATrA84OyFJVSTEqbLwoIgIAICAACIiAAowZkbTTWflMG6AD9b8ZYu9Dw40FAAAREQAAQEAEB6D0g00ZZreHYGw0DdIAxYxJD8vFJQAAEREAAEBABAeg9IEvhODIaWwfonmKAPmIytUJAABAQAAREQABGCkgpHkdHwwAdYMyYpC6kcKSICAgAAgKAgAgIwAgBeVY4DNABxg3JR0ZAABAQAAREQAB6D0gcoJ8ZDgN0gPFDEgfpAgKAgAAgIAIC0HtA8gH6M+NhgA4wVkT+a4guIAAICAACIiAAgwTEAB2ANYN0AQFAQAAQEAEBGCkgZ//lBugA40fk5ycBAUBAABAQAQEQEAN0AAEREAABERAABASAewdEPAAEREAABERAABAQAEYKiAE6gIAICICACAgAAgLAXQPyn8BTBCAgAgIgIAICICACAkDvAfm7wAAdQEAEBEBABAQAAQHg7IB8fHr/ZIAOQC0eAgKAgAAgIAICMGJAUkQM0AFYGqALCAACAoCAADBCQH48nHUxoRtJAVwzIFM7BAQAAQFAQAAQEAN0AAEREAABERAABASA6wTEAB1AQAQEAAEBQEAAuGtAxANAQAQEQEAEBAABAWCkgLiRFICACAgAAgKAgABwh4CIB4CACAiAgAgIAAICgIAAICACAiAgAgIgIAICQH8BcSMpAAEREAAEBAABAeCuAREPAAEREAABERAABAQAAQFAQAQEQEAEBEBABASA1wZEPAAEREAAEBAABAQAAQFAQAQEQEAEBAABAaD/gLiRFICACAgAAgKAgABw14CIB4CACAiAgAgIAAICgIAAICACAiAgAgIgIAICwGsDIh4AAiIgAAgIAAICgIAAICACAiAgAgKAgABwfkB+CwQEgKWAfHwSEAAEBAABAWCUgLx/Eg8AagGZCAgAAgKAgAAwYkDeDNABaLyYUEAAEBAABAQAAREQAAEREAABERAABASAsQIiHgACIiAACAgAAgJArwFJm2Jt2UxRQADut5migAAgIAAICACjBSRFREAAWBqgCwgAAgKAgAAwQkB+PGy5mFA8AO4bkKkdAgKAgAAgIAAIiIAACIiAAAiIgAAgIAAICAACIiAAAiIgAAIiIAC8KiDiASAgAgKAgAAgIAAICAACIiAAAiIgAAgIAAICgIAICICACAiAgAgIAD0ERDwABERAABAQAAQEgCsExAAdQEAEBAABAUBAABAQAAREQAAEREAAEBAArhEQ8QAQEAEBQEAAEBAARguIATqAgAgIAAICgIAAICAACIiAAAiIgAAgIABcIyDiASAgAgKAgAAgIACMHpA3A3QAAREQAAQEAAEB4AIBcREhgIAICAACAoCAACAgAAiIgAAgIAAICADXCIh4AAiIgAAgIAAICACjB+TNAB1AQAQEAAEBQEAAuEBAXEQIgIAAICAACAgAdw6IhxdAQAQEAAEBQEAAuFJADNABBERAABAQAAQEgNED8uYiQgABERAABAQAAQHgAgGxkSIAAgKAgAAgIADcMSDiASAgAgKAgAAgIAAICAACIiAAAiIgAAgIAP0F5M1FhAACIiAACAgAAgLABQJiI0UABAQAAQFAQAC4c0A8rAACIiAACAgAAgLAlQJigA4gIAICgIAAICAAjB6QNxcRAgiIgAAgIAAICAACAoCACAgAAgKAgADQZUBspAiAgAAgIAAICAB3DIgBOoCACAgAAgKAgAAgIAAIiIAACIiAACAgAPQXkDcbKQIIiIAAICAACAgAAgKAgAgIAAICgIAA0GVA3EwKAAEBQEAAEBAA7hgQA3QAAREQAAQEAAEBQEAAEBABARAQAQFAQADoLyBvNlIEQEAAEBAABAQAAQFAQAQEAAEBQEAA6DIgbiYFgIAAICAACAgAdwyIATqAgAgIAAICgIAAICAACIiAAAiIgAAgIAD0F5A3GykCICAACAgAAgKAgAAgIAICgIAAICAADB0QDyOAgAgIAAICgIAAcKWAGKADCIiAACAgAAgIAAICgIAICICACAgAAgKAgAAgIAAIiIAAICAAPCMgb24mBYCAACAgAAgIAAICgIAICAACAoCAADB0QDyEAAIiIAAICAACAsAoAfn49P7JRooA5PEQEAAEBAABAWC0gPz18BEICABzA/TJ1AsBAUBAABAQAEYISOliQgEBoHYRoYAAICAACAgAAgKAgAgIgIAICAACAkA/AXmr3ExKQAAEREAAEBAABASAKwbEQwggIAICgIAAICAACAgAAiIgAAIiIAAICAB9B8RFhAACIiAACAgAAgKAgAAgIAICgIAAICAACAgAAgKAgAgIAAICgIAAICAACAgAAiIgAAgIAAICgIAAICAACMhSQDx8AAIiIAAICAACAoCAACAgAgIgIAICgIAA0HdAXEQIgIAAICAACAgAAgKAgAgIAAICgIAAICAACAgAAiIgAAgIAAICgIAAICAACIiAACAgAAgIAAICgIAAICACAoCAACAgAAgIAAICgIAICAACAoCAAHCNgHjoAAREQAAQEAAEBIDRAjL9SwEBQEAAEBAABAQAAQFAQAQEAAEBQEAAGPtCQhspAiAgAAgIAAICgIAAICACAoCAACAgAAgIAAICgIAICAACAoCAACAgAAgIAAIiIAAICAACAoCAACAgAAiIgAAgIAAICAACAoCAACAgAgKAgAAgIABcIyAeNgAEBAABAUBAABAQAAREQAAQEAAEBAABAUBAABAQAQFAQAAQEAAEBAABAUBABAQAAQFAQAAQEAAEBAABKQXkP588bAAICAACAoCAACAgAAiIgAAgIAAICAACAoCAACAgAgKAgAAgIAAICAACAoCACAgA7QGZ/qWAACAgAAgIAAICwFUD8vHp/ZOAAJDiISAACAgAAgLAiAGZLiT8yAgIAKUB+iS1QkAAEBAABASA3gOS/iEfpAsIALWLCAUEAAEBQEAAGDkgKSIeOgAXEQoIAAICgIAAMHJAahcTevgADNDziwgFBAABAUBAABgtIKVBuocPwAA9H6ALCAACAoCAADBaQEqDdA8hgAF6PkAXEAAEBAABAWCUgPwVTEOS3z4JCICAlAboAgKAgAAgIACMEJC/MgICgIAAICAACAgAAgKAgAgIAAICgIAAME5A3FQKQDwEBAABAUBAALhCQP58+P3h3w9uKgVA6WZSeSsEBAABAUBAAOg9INP/TP/i10/TeWmQLiQA9xmelwboeSsEBAABAUBAABghINNAZPoXvzxM/1EcoqdPICQA9wpHHKCXWiEgAAgIAAICwAgByQfmcZCef6L3jIcdYPxolMKRBuh/PJRaISAAAiIgAAgIACMFpGT6j39WCAnAtQbmeThy/3VDKQEBEBABAUBAAOg8IL89fDRoDYmgAPQ9LN8Sjtz0cQICICACAoCAADBCQFojkkIyFxPDdYBxhuUpGq3hSPEQEAABERAABASAEQIyfeI1AWkdrAsJQP/h+GOD6b/7n3VdQAAEREAAEBAABghIishcSP58+P1huql6bbBeC4qQALw+HHGtTjGIa3vr8Pyf9VxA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R22uueaXglI41m4eeISrxqO2Hr7i76+9uUpABERABERABERABERABERABERABERAnAuIgPQekB6H6KULB3vaVOxrp5tNPnNjxjhs3bqBHsf7doC5z3P2Bohe38vD7FdssjjUu7AEREAQEEcBERABERABERABERABERABERAB6fh+IHM3jbrLsOyMiw3nhu1bN2bcu4EexzsqRLXnNo+G4fjzz9Nz8+zNFEvrsYAIiIAIiIAIiIAIiIAIiIAIiIAIiIAgIILRe0B6GaLH4VBPmzmOOlxfE6P4om9ZoKbj9BxtWeDW3ETL+frzoyJUe35bI7Fms0DH/W82uv27sAREQJwLiKOACIiACIiACIiACIiACIiACIiAdHw/kHxwblj2/GF86+Z38QLCNf+dRf4550cd02uy9fnz+nrNebzZ1G134xUQAXEuIM4FREAEREAExOtNQAREQAREQAREQDq+H4hNE8fZnLF2gy+up/SLpM0P+95k8esd34UlIAKCgDgKiIAICALiKCACIiACIiACIiCd3g9k7qZRhmNfXzZMP2JR4ToRWfPxXl+vPY9r6uV34xUQAUFAnAuIgAgIAuL1JSACIiACgoAISMf3A4mbJhqej7EZ41Gxd+xjM82tF4859n3MbzZ1yXdhCYiAOAqIo4AIiIAIiIA4CoiAOAqIgAiIgOy8H8hZm3PlN40y/Brn/FlvrjhymNij0Z7/uBh5PYz1en3ZbrwC4lxABERABERAnAuIgAiIgAiIcwEREAFx3lFAakPuo4dntZtGOfZ/jNFP5z37q2O9P3av3lzV8djX7VGbLDa/C0tAHAVEQAREQATEUUAEREAEREAcBURABMSxs4DUhi/xg48YnpduRGTYNf9mAwv0Nn88fDz0eOz9sev9Z8/6sO48XVj41N14BURABERABERABERABERABERABERABERABMR60VFAzhyazd00qofhkgV6m1cvwtNj9PNh6eOSXs9bv49nHgXu2Dch9HLcO0x/yW68AiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgJ90PZO+w2wLd3xC4x8XqGd9Hb9HwvHgTQi+RO203XgEREAEREAEREAEREAEREAEREAEREAEREAERkI4CctcFuvVFn14Yr1h0jhC//tFd6Xvx/Ox3xutv7+v9boETEAGxQPmeBERABERALFC+JwEREAEREAuUgPheBKT3gJy1QI88HCz9ED37eMSLovSC7jFydw5Ib99XD4vwHxvejHDVdeDoNzUcvdYLiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiID0HpAzv9heN7MzzNzvt4dnnuffU+t/39ux9PWWnq9nP775ueBv/156XP/OiqGACIiACIiACIiACIiACIiACIiACIiACIiACEjvATl7uNRzRK42lDVk7jsec4v0VZ+7u77ORtjM84ioCIiACIiA+LkUEAEREAERED+XAiIgAuKFKiB+LgWk94DcfRj26mHlEcPf+D31vng+4/vr+WY+ta87fY9XfP7O+P56eb3e/c03AiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgIwbEcLkPZ11ct/f8vXN3uqHP0c7++Sn9MvDKix2tM/u+HwEREAEREAEREAEREAEREAGxzgiIJ1ZABERABKT3gOTDrVcOg//oeGj37KGxBXrfDc161ftj1/vP3l3fNNDDmw9K8RcQAREQAREQAREQAREQAREQ64+ACIiACIiACEjvATlz+Nvzk2uBvuYC3fvz2/tjJ3D7n98RN/Pc+joTEAEREAEREAEREAEREAEREAEREAEREAEREAHpPSCGwBboKy3Quf+X6e3PBU7gRn4TgoAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAISO8BsUBboK+6QI8QD4ETuJEDJyACIiACIiACIiACIiACIiACIiACIiACIiAC0ntALNAW6Csu0OIhcAJ3fuAEREAExOIsIAIiIAJikbY4C4iACIiAWKQFxNcoIL0HxAJtEbza1/b14dvD16CXc/EQuCsFTkAs0gIiIAIiIAIiIL42AREQAREQAfG1CYjFWUB6D4gF2te2ZYHmmsRD4N5ffSW6RVpAEBCLs4AIiK9NQATE4iwgAiIgAoKA+BoPDIgFuu8FutdhMNfU+8+bePT1NQqIgAgIAiIgAiIgAoKACIiACIiAICACMlJADIFp9eXB+XXP8SaElj8XEATEuYAIiIAIiIA4FxABERABERDnAiIgowTkLpvZIW4WZ77e9M0IRwdKQBAQAUFABERAEBAEREAEBAFBQHoPiMWmz8XG0dGxfvTLQR8EREAcHQVEQAREQBwdBURABERAHB0dBURAEF/x/epiQgQEBERAQEAQEAEREAQEAREQAeFlAbnr5nGO1z0mvZ47Gu6Pfi4gjgIiII4CIiAC4iggjgIiIALiKCCOAjJKQNxsSNwcHS3Wbhb28ndhecIExNFRQAREQATE0VFABERABMTRUUAE5MCA+GE0/N16zrV584Hj0lFABERAEBBHAREQAUFAHAVEQAQEARGQ3gNi+OsowhZBR28+2HIuII4CIiCOAiIgjo4C4ugoII6OAuLo2HtADIMNp8Fw/37n3b8LyxMmICAgAiIgAgICIiACIiAgIAJy0HUghq3ORQ4/394csfYoIF4AAoKACIiACIiAICACIiACIiAIiID0HhAvFfZ4f+jxvPdjr48frCEgCIiAgIAgIAIiIAgIAiIgAkLvAXFTJIAvt3rzQffvwhIQQEAEREAABERABAQQENeBfLni8He0c8drHf18f/FmhC/ehSUgAuIoIAIiIAIiII4CIiACIiAC4iggAiIgiJu4Wawtzl9ciY6ACIiACAgCIiDOBURAEBABcS4gzgWk44AYrjpe7Zj0eu7oeJVfXgTEUUAExFFABMTRUUAcHQXE0VFAHB07D8j/B2zUXnpXafruAAAAAElFTkSuQmCC", "off": "data:image/png;base64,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YXpxTt+kvz20DM9HHkhPi9HPHzx+3+N//dDTxz/i4D9uBFkapk+vx+lxKab/62Fu7bP+tf3QLCACIiACIiACIiACIiACIiACIiACIiACIiAC0ntAasMlT2TbwDy+OFuH570PpZdMf8/0+f70MH0+Hn+tx4/4JoA4UC8N09PrMn+9Gqzvu1haQAREQDxeQKx/AiIgAuLxAiIgAiIgAuLxAiIgIwSkdbB094F5/uRNA/P8xZlM0YjD83jhYO9D4Fbpc/L4az1+1DclxIF6HKZPx/S556/X6fGtIbnjGlh7w1B6s5CACIiAeLyACIiACIiAeLyACIiACIiAeLyACMgIAWkZLF39SVyzSWK8WDAOzOPQPA7Pa+FoHXJOX59nDlHX+MbQrvgmgHhhYfohLr0e8yCk5yGF5M6D9aU1sPSGIQEREAEREAEREAEREAFBQAREQAREQBAQAek9IGsHS1d6EtcOzPMXX75ZYn6cG5yPMHRdisYvXEItJiO/aSBeWFh6fcaY5K/ruw3WWy4YrL1hSEAEREAEREAEREAEREAQEAEREAEREAREQEYIyNJgae5JvFo05m4QlYcjDsvzofmWhXqEoavl9h4xGW3w3xKeWkxqIYmbOF41Ji3hqL1hSEAEREAQEAEREAEREAREQAREQAQEARGQEQISNyArRWQuJKM8ca3D8pYbROXfhCke8fe3hGPUBeedoY0curWvs9JNp+IPf/n6F9eCpcH6aDGZWw9bwpG6ISACIiACIiACIiACIiAIiIAIiIAICAIiIL0HJN6IpSUk02BpGjLHm0/1+KStiUbcJLF2g6j8my3/ptt6Qd4VovHGJS6kvUtI4mC99MNgeiNMvha0brrYc0yOCke6OFpABERABERABERABERAEBABERABERAEREB6D0j8IuQLROkimzRY+p8PPQ7Vt0SjdqFg6WLBrx/2bkxYisdIw1fL77VjMsLg/8eHrRGZu8iw9OaY2qaLa2LS27qYXzhdC0eMR1y/BERABAQBERABERABQUAEREAEREAQEAEZISBxIDUXkdJgqYcnbM2NoWrRWNokce/Fgq3hsJRB22s9BWTvQL12kWEtJqW1I73BaPoBO77B6NWD9aV1Mb9wurbup3jk65eACAgIiIAIiICAgAiIgAgIICCjBCQOpJYiEv+hlptOnfFkHXFjqNImiUdfLJjfLKoWD0sDrH/9x/Ur3hBrz2s1rgktmy7mbzCKG7G+6kLDpXDMXTgdL6aci4eACAgIiIAIiICAgAiIgAgIICAjBCQfSJUiEm8+XxsmnRGSpQuKttwYqiUa8ck7IhxLGxJaDmD/QP2ojRZLg/U4VI9RmXuD0dK6WIvJnri0hmPpZnlpDazF4++PTUAEBAREQAREQEBABERABAQQkM4DEv/RuYjExTV/8raEpPTErI3ElhtDzQ3Lj9gkcW5gbnAO5w/USyE5crC+9GabuXVxKSYtcXnbcCH1XDhqm8U2xUNABAQEREAEREBAQAREQAQEEJABAlKLyPSH4yC99I/NDdWnzcWmi/lKm4ttGYzvuTFUSzTOGpiXbhblZQ/nXVg8F5OjBuutw/Xajajm1se1A/e59bEWjtJmsfFNROnmUU0//AqIgICACIiACAgIiIAIiIAAAtJ5QEoRyQfpMRZzQ6TS5mJ/blC74XvrjaGWbgp1RDTWhMPLHJ4bk7NCUotJy7o4t/litHfNbBmaz8UjH6AvrmMCIiAgIAIiIAICAiIgAiIggIB0HpD05Ldsqli6+Xz++6XNxVqemNYnuDYwL22OGIfl6fysiwUNzGGMwfoRFxm2DtfzwXptfSxdfNi6bpbWzLkf+tO6+OVh+u/pOBeQpiddQAQEBERABERAQEAEREAEBBCQQQJSupgwv/gunS/dfD4+QfkTUxuMLz3Bc9EoDc3/OICBORisL8UkrZEt61JtyL4UlNK6WdpEduki6hSPlosIBURAQEAEREAEBBAQAREQQECuEJAUkTjQTgt2PpT+mpkbHn3bYO5m87UvTozXUdEQDrhPSI6KSfz3Sj9k12Jy1JpZikZcv2M8lgboAiIgICACIiACAgiIgAgIICBXCEh6kvOL+tIHFi/Oyy/Mi5ZuOt8ajLlIzP39zxyYCwe4AdWaCw1b17XWoLTePC8PSLp4MP6wv/kiQgEREBAQAREQAQEEREAEBBCQAQISb9I+3Zxk2pwr3dApH6KXPoh0LA3V5y4yXPrk880RS0+ugTnQ+2A9j0lt88V8vduybn6tiD/4T2t2fhHh7w/T2v/fH6Y3VK1+F5aACAgIiIAIiIAAAiIgAgIISMcBSQP06ebs6eYk8YPMP5A8IjWtw/CWi2zSoOfZ0RAOMFg/MialoGx5E1Fcn/PjUkDyzRTTjan+20PaWFdABAQQEAEREEBABERAAAG5WkDym5PEoU78x2NAasP0uU0X8783D8XSFyENfKaP96hoGJiDmMyF5OiYLA3b54brXxfEdTluopgf0w/tce3/14OACAggIAIiIICACIiAAAJyhYDEiwjjRor5xSqlgczcB7UUk70XBKaBz+TIaAgHCEmPMck3sZ2LSL4O5z/wl4bocT2MAZldEwVEQAABERABAQREQAQEEJCOA5LHY5JuKjIXj/QBvC/IhzhHXhSYD/vX3BhKNIAzYrInGLU3Bk3rZPr7S0GJkZiTB6QWkenf+xFU10gBERBAQAREQAABERABAQSk44CU4pHfsL10k5J8KNM6JD9rU8Q4hLdBIjDqxotLbwyqrWOlAfvcm55KF3+niwnj5zAbEQEREEBABERAAAEREAEBBKTjgKyJR+nilPzGJDVL4diyIaIbQwFXjMnSG4OWbkhVuoiwtB7XhuhzEZka8fcaKiAAAiIgAgIIiIAICCAgnQfkz0wej6VNFEsXFc4FozY0j0Oj6b+XIpFzYyhgtBtR5ebeGLS02WI0d5FhfrFhaYgefz+PSOyFgAAIiIAICCAgAiIggICMFJDWeOSDmrkLBOei0TI0ao2EgTkw4saLc3HZevOppaCkcOTnLREREAABERABAQREQAQEEJDRAjL94m8Pc/FIx9ZYbN0gMf2da4MhGsDVYtJyc6qli7Br6/PSJoxp/Y8f9/SxpBsNCgiAgAiIgAACIiACAgjICAGJ4Zgbnu8dkq/ZEHFNJEQDGDUma+JSC8nSzae2DNlrw/TYiunPCQiAgAiIgAACIiACAghI7wHJw5FuHlWKRykW0wc/DXGOuClUKR6lJ/nfgW9J4KpxSetguplTKSKtN59qjUo+UE89SDeZiiEREAABERAAAREQAQEEpPeA5EPz9KBSOJY+iLXDnNZw5E+0eAB3CkoKyNxAvfXmU60XHsaQpGF6PlQXEAABERAAAREQAQEEpPeAxKF53DxretDaiwPXDHPmbhI1d1GgeAB3DMnczafWrNNrftCPIUn/5yL2QkAABERAAAREQAQEoPeAlC4SSX94isiem0KVgjG3WWLLpogCAtx5oD632WJLULZeeFgaqgsIgIAICICACIiAAPQekHjT9NYLTVovDlwKRikcfz2IB8C2kLQGpfXCwyheRPj3u7AEBEBABARAQAREQAA6DkjpL1i7KeK3zC8N8hun/BXMxUNAACEp33iqNShrLj6s/R+Kv3fjFRAAAREQAAEREAEB6DggWy80WROLUjDSxYJ/Zd4M0AE2x6Q1KK2bMc79HwoBARAQAQEQEAEREIARA1K70GTPkLy0QeJfBQboAM8PSi0mc/+HQkAABERAAAREQAQEYOSAtEbjvWLpEzVAB3h+UJaiUopJafNFAQEQEAEBQEAEBGDUgKyNxtpPygAdoP/NGGsXGn5/EBAAAREQAAREQAB6D8i0UVZrOPZGwwAdYMyYxJB8/yAgAAIiIAAIiIAA9B6QpXAcGY2tA3RfYoA+YjK1QkAAEBAABERAAEYKSCkeR0fDAB1gzJikLvz4kCIiIAAICAACIiAAIwTkWeEwQAcYNyQ/AgEBQEAAEBABARghIHGAfmY4DNABxg9JHKQLCAACAoCACAhA7wHJB+jPjIcBOsBYEYmDdAEBQEAAEBABARglIAboAKwZpAsIAAICgIAICMBIATn7HzdABxg/In9+EBAABAQAAREQAAExQAcQEAEBEBABAUBAALh3QMQDQEAEBEBABAQAAQFgpIAYoAMIiIAACIiAACAgANw1IP8OfIkABERAAAREQAAEREAA6D0gfxUYoAMIiIAACIiAACAgAJwdkB8f3j8YoANQi4eAACAgAAiIgACMGJAUEQN0AJYG6AICgIAAICAAjBCQbw9nXUzoRlIA1wzI1A4BAUBAABAQAATEAB1AQAQEQEAEBAABAeA6ATFABxAQAQFAQAAQEADuGhDxABAQAQEQEAEBQEAAGCkgbiQFICACAoCAACAgANwhIOIBICACAiAgAgKAgAAgIAAIiIAACIiAAAiIgADQX0DcSApAQAQEAAEBQEAAuGtAxANAQAQEQEAEBAABAUBAABAQAQEQEAEBEBABAeC1AREPAAEREAAEBAABAUBAABAQAQEQEAEBQEAA6D8gbiQFICACAoCAACAgANw1IOIBICACAiAgAgKAgAAgIAAIiIAACIiAAAiIgADw2oCIB4CACAgAAgKAgAAgIAAIiIAACIiAACAgAJwfkF8CAQFgKSA/PggIAAICgIAAMEpA3j+IBwC1gEwEBAABAUBAABgxIG8G6AA0XkwoIAAICAACAoCACAiAgAgIgIAICAACAsBYAREPAAEREAAEBAABAaDXgKRNsbZspiggAPfbTFFAABAQAAQEgNECkiIiIAAsDdAFBAABAUBAABghIN8etlxMKB4A9w3I1A4BAUBAABAQAAREQAAEREAABERAABAQAAQEAAEREAABERAAAREQAF4VEPEAEBABAUBAABAQAAQEAAEREAABERAABAQAAQFAQAQEQEAEBEBABASAHgIiHgACIiAACAgAAgLAFQJigA4gIAICgIAAICAACAgAAiIgAAIiIAAICADXCIh4AAiIgAAgIAAICACjBcQAHUBABAQAAQFAQAAQEAAEREAABERAABAQAK4REPEAEBABAUBAABAQAEYPyJsBOoCACAgAAgKAgABwgYC4iBBAQAQEAAEBQEAAEBAABERAABAQAAQEgGsERDwABERAABAQAAQEgNED8maADiAgAgKAgAAgIABcICAuIgRAQAAQEAAEBIA7B8TTCyAgAgKAgAAgIABcKSAG6AACIiAACAgAAgLA6AF5cxEhgIAICAACAoCAAHCBgNhIEQABAUBAABAQAO4YEPEAEBABAUBAABAQAAQEAAEREAABERAABASA/gLy5iJCAAEREAAEBAABAeACAbGRIgACAoCAACAgANw5IJ5WAAEREAAEBAABAeBKATFABxAQAQFAQAAQEABGD8ibiwgBBERAABAQAAQEAAEBQEAEBAABAUBAAOgyIDZSBEBAABAQAAQEgDsGxAAdQEAEBAABAUBAABAQAAREQAAEREAAEBAA+gvIm40UAQREQAAQEAAEBAABAUBABAQAAQFAQADoMiBuJgWAgAAgIAAICAB3DIgBOoCACAgAAgKAgAAgIAAIiIAACIiAACAgAPQXkDcbKQIgIAAICAACAoCAACAgAgKAgAAgIAB0GRA3kwJAQAAQEAAEBIA7BsQAHUBABAQAAQFAQAAQEAAEREAABERAABAQAPoLyJuNFAEQEAAEBAABAUBAABAQAQFAQAAQEACGDoinEUBABAQAAQFAQAC4UkAM0AEEREAAEBAABAQAAQFAQAQEQEAEBAABAUBAABAQAAREQAAQEACeEZA3N5MCQEAAEBAABAQAAQFAQAQEAAEBQEAAGDognkIAAREQAAQEAAEBYJSA/Pjw/sFGigDk8RAQAAQEAAEBYLSA/PHwIxAQAOYG6JPvDwICgIAAICAAjBCQ0sWEAgJA7SJCAQFAQAAQEAAEBAABERAAAREQAAQEgH4C8la5mZSAAAiIgAAgIAAICABXDIinEEBABAQAAQFAQAAQEAAEREAABERAABAQAPoOiIsIAQREQAAQEAAEBAABAUBABAQAAQFAQAAQEAAEBAABERAABAQAAQFAQAAQEAAEREAAEBAABAQAAQFAQAAQkKWAePoABERAABAQAAQEAAEBQEAEBEBABAQAAQGg74C4iBAAAQFAQAAQEAAEBAABERAABAQAAQFAQAAQEAAEREAAEBAABAQAAQFAQAAQEAEBQEAAEBAABAQAAQFAQAQEAAEBQEAAEBAABAQAAREQAAQEAAEB4BoB8dQBCIiAACAgAAgIAKMFZPpFAQFAQAAQEAAEBAABAUBABAQAAQFAQAAY+0JCGykCICAACAgAAgKAgAAgIAICgIAAICAACAgAAgKAgAgIAAICgIAAICAACAgAAiIgAAgIAAICgIAAICAACIiAACAgAAgIAAICgIAAICACAoCAACAgAFwjIJ42AAQEAAEBQEAAEBAABERAABAQAAQEAAEBQEAAEBABAUBAABAQAAQEAAEBQEAEBAABAUBAABAQAAQEAAEpBeTfHzxtAAgIAAICgIAAICAACIiAACAgAAgIAAICgIAAICACAoCAACAgAAgIAAICgIAICADtAZl+UUAAEBAABAQAAQHgqgH58eH9g4AAkOIhIAAICAACAsCIAZkuJJz+40cgIACUBuiT7x8EBAABAUBAAOg9IOk/8kG6gABQu4hQQAAQEAAEBICRA5Ii4qkDcBGhgAAgIAAICAAjB6R2MaGnD8AAPb+IUEAAEBAABASA0QJSGqR7+gAM0PMBuoAAICAACAgAowWkNEj3FAIYoOcDdAEBQEAAEBAARgnIH8E0JPnlg4AACEhpgC4gAAgIAAICwAgB+SMjIAAICAACAoCAACAgAAiIgAAgIAAICADjBMRNpQDEQ0AAEBAABASAKwTk94dfH/754KZSAJRuJpW3QkAAEBAABASA3gMy/c/0Cz9/mM5Lg3QhAbjP8Lw0QM9bISAACAgAAgLACAGZBiLTL/z0MP2hOEhPf4GQANwrHHGAXmqFgAAgIAAICAAjBCRJfzgO0vO/6D3jaQcYPxqlcKQB+m8PpVYICICACAgAAgLASAEpmf7wnxVCAnCtgXkejtx/uaGUgAAIiIAAICAAdB6QXx6+N2gNiaAA9D0s3xKO3PQ4AQEQEAEBQEAAGCEgrRFJIZmLieE6wDjD8hSN1nCkeAgIgIAICAACAsAIAZn+4jUBaR2sCwlA/+H4bYPpz/3nui4gAAIiIAAICAADBCRFZC4kvz/8+jDdVL02WK8FRUgAXh+OuFanGMS1vXV4/vd6LiAAAiIgAAIiIAB0HpBPD+kk/WYpINM/8POHrcN1Gy4CnLtR4tpheVzb18RDQAAEREAABERAABghIF8fpoj842EuJNOAZfoHfnqYHuMmVADj3xwqX9uXwpF6MR0FBEBABARAQAQEgBECkiIyHeMHVQpJ+r0jN100YAfYNyjfu0li+rvnhub5/9kQEAABERAAAREQAQHoPSDT/8SIpOFIKSS1iwxbN1+c23DR5osA224MFTdK/G2HuNbHfzt1IR4FBEBABARAQAREQABGCUgSh+mlofrShotrNl9cugmVwTpgYD5/kWApGmtuEDU3MM8vGpyOUxPSUUAABERAAAREQAQEEJBRAvK1oDY0KQ3WS0FZu/nimpj4FgPuODBvGZS33CAqX7/nohHjkUyP+/wgIAACIiAAAiIgAgIISO8BSb/w5SEe800W47E2WC+F5OjNF4UEuGM4WgficzeIqkWjdrHg14r0fzwEBEBABARAQAREQAAB6T0gcYiexyNXG65sudBw7+aL7xfnZQX1i+uu5ozNEeMNotYOy/OjgAgICIiACIiAgIAIiIAIiICAgIwekC9Ba0xabkLVGpCWzRf/vAmRQRzaFtkrOmJzxLlNEkvRSOt5Td4FAREQEBABERABAQEREAEREAFBQARkpIDEiMwdW4frrRcZbtl88U4hWRsZSxGjBsMrun6xYMvmiC0XC24ZltciIiACAgIiIAIiIAKCgAiIgAiIgCAgAjJKQKabgpQG6Xti0rLpYi0orZsvfruoI4JiiWLUTQNbFtkrmrs51NzmiEs3hyoNzdcMy0vHdDMpAREQEBABERABERAEREAEREAEBAERkNEDsjYec5subonJs0xfpOline+d2BMZmzfS8+aGe+KQFszvF7Nnc8S1N4dqGZYvxST1YmqHgAiIgCAgAiIgAiIgCIiACIiACAgCIiCjBSR9AF9mrBmut9yEau3mi6WbT1358UuROfKiREsjZw/CS8FYikO+qeDVXvd7NkecuzlUjMfaoXmU/p3YCwEREAFBQAREQAREQBAQAREQAREQBERARgvI9N//+BA/uL0XF6bhTUtMWgbrSzefutrjW75RhYSRwlFbIK/8Op57/BGbI27dLHFuWB6H8pO4kaKACIiAICACIiACIiAIiIAIiIAICAIiICMEJF3kl34hWQrJEcP11s0Xv2+8+dRVHr/mG/WIzRuPDMk7L3V2OLZuGhh/KGoNyJVf92sG5rXNEdfeFKp28XgpHLENAiIgAiIgAiIgAiIgAoKACIiACIiAICACMlJA0i+ki0SmvyAe/xGUYtJyE5Itw/WWkLTefGr0x6/9Rm0JUssA/qhF7E9e4syv35bNDfMbJaUfiloDkm8qeKXX/VI4WofkWy8aLEUjDc3zLqSATB+HgAiIgAiIgAiIgAiIgCAgAiIgAiIgCIiA9B6Q6X/ywUiuNSZrhuktmy/mF7N8u7Ajv1G3btZ4xMWIXFttEL42IvkPRS0RqV1cdzUtFwtuvRnU0rA8RqMk/R+N//IuLAEREAFBQAREQAREQBAQAREQAREQBERAOg7I9D+1iwlLEcljsmXTxS3D9dpFhneyZki+ZpO3Z4TkG091ZjhKg/Atg/Q4EL9LHFqisWZoviUetU0SS+t8KSCxEwIiIAIiIAIiIAIiIAKCgAiIgAiIgCAgAtJ7QPIhejpPxyVrNl3MhzgtcYmbLdZuQnU1e4Oy9sLD2jD0qBfH2gvOOMbRX7/clgtcl26YtGaRvZIjh+U1S5skluQ9yDshIAIiIAIiIAIiIAIiIAiIgAiIgAgIAiIgvQekNhxZGqafcZHh3HB97ubxVzuujczeCw/3Dt2XFoy1F5x5/DkXim79+i1Zs5lgLRx7FtmrHvcMy9duktgif7PV37vxCoiACIiACIiACIiACIjHC4iACIiACIjHC4iAdByQpSH62qH6mpisGaaXNl0sbb5YOk/ffK2Pf/b53JsFWiKz96LEo4buRwVq7vH5zbCO/vuv+Pi9wWmJyFmbBs4de309l87j+lr6/SM2R1zaJPHzCrX1f/W7sAREQAREQAREQAREQAREQAREQAREQAREQAREQF4ckDgcSTcLyWPREo/aZly1mKzZfLE2VF86T//O1j//ivO1L6K9m0w+Y+i+NlAef+zj975J4shwtGwa2DJU7vX1u7QetT5+zUWDped077C8dj67G6+ACIiACIiACIiACIiAeLyACIiACIiAeLyACEiHAYlDkvwikTXHVw3Xa+e1cLT++Vedt6oN37du3LhmQVm7gG254GxN0Dz+2K/Xmg0Qj9w0sGURHe31nJ/nP9TWHt8yND9zWF465m9GEhABERABERABERABERCPFxABERABERBBEBABGSEgczdMXxqmnzFcb4nIklo8ruioTRu3hKR1Adt7wRnb3hSxN1BzX78jNzmcG45fVcsatWdzxKOH57U+CIiACIiACIiACIiACIiACIiACIiACAgCIiC9B+SoIfqWuOTD9ZbBesvNU9YOpUY+lobrazdv3LsxI/cxdxFgy/ffnovmrnZM69zXhk0SS+E4a1g+N0TP+yAgAiIgCIiACIiACAgCIiACIiACgoAISO8BmbtZyNZh+tbh+lxI1nwx7hqPNZu7tVyEeMaiw/Oc9fVruQhw7fnd4lH6obd1aL52OL52WF47L/VBQAREQAREQAREQAREQBAQAREQAREQBERAeg/I0UP0IzZfXLPpYvy9r5WbzF9F/vl93bHZ5FJMSjer2mrPRWaO24/P+Podtbnh3Pf31aULC4/YJPHMdfsp78ISEAEREAEREAEREAEREAEREAEREAEREAEREAE54TqQozZTPGO4XotJlN+sZURLkdizueTXFTepsvg6PmvzwzXD5vz7/8pvfmjZJPHMYfnLduMVEAFxFBABERABERBHRwEREAEREAFxFBABOSEgrxqir9lssRaT+E08ujWRad1c8lmbM6aLy+Ye/5WXaN3sMF4ktuXrd8T3X2mI3LLIXkn6/F45LB/iXVgCIiAIiIAIiIAIiIAIiIAIiIAIiIAIiIAISEf3AzlyuF66cHDuZvKjHNdG5oyIbNmcMb+B15bN8zjf0tcj/zo+a/PDpYvnaq7yui8d09fjVcPy7nbjFRABERABERABERABERABERABERABERABERABOfB+IOkDf8WQZikm6WNL37ifb2bNJpNbNmn8umEzvHzh2bJ5nuN5Nxtbcz53U7aWzQ/X2rNp4B2kN6f0sB43vwtLQAREQAREQAREQAREQAREQAREQAREQBwFREA6C0g+LCk96NXD9Bi2q4Uj3xytdr5lk8mWCxK/7ticsTZA/3rCZnqOx7wZ4sivZ/7vnrFp4NLr4w4RyX+of8V6HC8Wru7GKyACIiACIiACIiACIiACIiACIiACIiCOAiIgHQYkH5bkF4u8+lgbnL86bs+4eHLLcH3PxYhrL0qMC86ei8icn3O+5Zi+pmdeBJgPy4+IwtXWg7gOxgsLX7kOl7ogIAIiIAIiIAIiIAIiIM4FREAEREAExLmACEjvASkNS/JB9auevNrgXDzah+214ftSSFriceRNhJzvOz9qc801PxSUwrF288AjXDUetfXwFf9+7c1VAiIgAiIgAiIgAiIgAiIgAiIgAiIgAuJcQASk94D0OEQvXTjY06ZinzvdbPKZGzPGYevWDfQ43pcDzP09Z2+A6PW9PMx+xSaLQ70LS0AEBAFxFBABERABERABERABERABERABEZCO7wcyd9OouwzLzrjYcG7YvnVjxr0b6HG8o0JU+9rm0TAcf/55+to8ezPF0nosIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAiIYPQekF6G6HE41NNmjqMO19fEKL7oWxao6Th9jbYscGtuouV8/flREap9fVsjsWazQMf9bza6/buwBERAnAuIo4AIiIAIiIAIiIAIiIAIiIAIiIB0fD+QfHBuWPb8YXzr5nfxAsI1f84i/5zzo47pNdn69fP6es15vNnUbXfjFRABcS4gzgVEQAREQATE601ABERABERABERAOr4fiE0Tx9mcsXaDL66n9IOkzQ/73mTx8x3fhSUgAoKAOAqIgAgIAuIoIAIiIAIiIAIiIJ3eD2TuplGGY59fNkw/YlHhOhFZ83ivr9eexzX18rvxCoiAICDOBURABAQB8foSEAEREAFBQASk4/uBxE0TDc/H2IzxqNg79rGZ5taLxxz7PuY3m7rku7AEREAcBcRRQAREQAREQBwFREAcBURABERAdt4P5KzNufKbRhl+jXP+rDdXHDlM7NFoX/+4GHk9jPV6fdluvALiXEAEREAERECcC4iACIiACIhzAREQAXHeUUBqQ+6jh2e1m0Y59n+M0U/nPfujY70/d6/eXNXx2NftUZssNr8LS0AcBURABERABMRRQAREQAREQBwFREAExLGzgNSGL/HBRwzPSzciMuyaf7OBBXqb3x6+P/R47P256/17z/qw7jxdWPjU3XgFREAEREAEREAEREAEREAEREAEREAEREAExHrRUUDOHJrN3TSqh+GSBXqbVy/C03P0Px6WHpf0et76eTzzKHDHvgmhl+PeYfpLduMVEAEREAEREAEREAEREAEREAEREAEREAEREAE56X4ge4fdFuj+hsA9LlbP+Dx6i4avizch9BK503bjFRABERABERABERABERABERABERABERABERAB6Sggd12gW1/06YXxikXnCPHjH92VPhdfn/3OeP3tfb3fLXACIiAWKJ+TgAiIgAiIBcrnJCACIiACYoESEJ+LgPQekLMW6JGHg6Vvomcfj3hRlF7QPUbuzgHp7fPqYRH+bcObEa66Dhz9poaj13oBERABERABERABERABERABERABERABERABEZDeA3LmB9vrZnaGmfv98vDM8/xzav3zvR1LH2/p6/Xs5zc/F/ztn0uP699ZMRQQAREQAREQAREQAREQAREQAREQAREQAREQAek9IGcPl3qOyNWGsobMfcdjbpG+6tfurq+zETbzPCIqAiIgAiIgvi8FREAEREAExPelgAiIgHihCojvSwHpPSB3H4a9elh5xPA3fk69L57P+Px6vplP7eNOn+MVv35nfH69vF7v/uYbAREQAREQAREQAREQAREQAREQAREQAREQARGQEQNiuNyHsy6u23v+3rk73dDnaGd//5R+GHjlxY7WmX2fj4AIiIAIiIAIiIAIiIAIiIBYZwTEF1ZABERABKT3gOTDrVcOg3/reGj37KGxBXrfDc161ftz1/v33l3fNNDDmw9K8RcQAREQAREQAREQAREQAREQ64+ACIiACIiACEjvATlz+NvzF9cCfc0Fuvevb+/PncDt//qOuJnn1teZgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAhI7wExBLZAX2mBzv2fTG+/L3ACN/KbEAREQAREQAREQAREQAREQAREQAREQAREQAREQHoPiAXaAn3VBXqEeAicwI0cOAEREAEREAEREAEREAEREAEREAEREAEREAERkN4DYoG2QF9xgRYPgRO48wMnIAIiIBZnAREQAREQi7TFWUAEREAExCItID5GAek9IBZoi+DVPrbPD18ePge9nIuHwF0pcAJikRYQAREQAREQAfGxCYiACIiACIiPTUAszgLSe0As0D62LQs01yQeAvf+6ivRLdICgoBYnAVEQHxsAiIgFmcBERABERAExMd4YEAs0H0v0L0Og7mm3r/fxKOvj1FABERAEBABERABERAEREAEREAEBAERkJECYghMq08Pzq97jjchtPy+gCAgzgVEQAREQATEuYAIiIAIiIA4FxABGSUgd9nMDnGzOPP5pm9GODpQAoKACAgCIiACgoAgIAIiIAgIAtJ7QCw2fS42jo6O9aMfDvogIALi6CggAiIgAuLoKCACIiAC4ujoKCACgviK72cXEyIgICACAgKCgAiIgCAgCIiACAgvC8hdN49zvO4x6fXc0XB/9HMBcRQQAXEUEAEREEcBcRQQAREQRwFxFJBRAuJmQ+Lm6GixdrOwl78LyxdMQBwdBURABERAHB0FREAEREAcHQVEQA4MiG9Gw9+t51ybNx84Lh0FREAEBAFxFBABERAExFFABERAEBAB6T0ghr+OImwRdPTmgy3nAuIoIALiKCAC4ugoII6OAuLoKCCOjr0HxDDYcBoM9+933v27sHzBBAQEREAEREBAQAREQAQEBERADroOxLDVucjh+9ubI9YeBcQLQEAQEAEREAEREAREQAREQAQEARGQ3gPipcIe7w89nvd+7PX5gzUEBAEREBAQBERABAQBQUAEREDoPSBuigTw6VZvPuj+XVgCAgiIgAgIgIAIiIAAAuI6kE9XHP6Odu54raPv70/ejPDJu7AEREAcBURABERABMRRQAREQAREQBwFREAEBHETN4u1xfmTK9EREAEREAFBQATEuYAICAIiIM4FxLmAdBwQw1XHqx2TXs8dHa/yw4uAOAqIgDgKiIA4OgqIo6OAODoKiKNj5wH5v61q/i6zdiLEAAAAAElFTkSuQmCC", "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "cockpit5": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABkAAAASwCAMAAACU33alAAAAWlBMVEUAAAAFCBIHCxcKDhwNESEPFSIQFigVFBMVHDAWHzEbJDwgK0EhKDoiLUckIBcqN082Lh02OD05R2I9S2hBQUFKQSVcVDRpal1rc4J0fIV7jbJ8hIz///////+8OwrFAAAAHnRSTlMA////////////////////////////////////DhYgSZAXAABC6UlEQVR42u3d7ZrctpWoUbdatqTEI2daE52JfXz/tzmFpJFswwC/iqwCwfX+YWiXbTWriNV5dpH84fXWh1txq3Yfby19bTqeP72X92Mvt862H//aGf/89sd9f2PpfIvnXm2ds97dv9794IACBCD2ASKAAMQCYx8gAAEIQCww9r2/AOkckNZBdXDvK56Q6UPcwmOPbTzxH7FNP88j/3u2j90+6v094nMbyz9H/ntT65z1bv36BhCAAMQWINY7gAAEILYAAQhAAAIQW4AA5AyAbD145XDlKvvldm7YlD+8NUT2GB7mEyT99x85vIw/j+HzGPutz+qR/71ycL/XMD3/DFN4WN/m17fWelf9FhZAAAIQgADE+gYQgADEPkAAAhCAAMQ+QADSKSBTBzX+g+l/v1y49KEsj8cSSOIHvHZB4b0XfeX35ZGLzqMWGfuPvYiwXHjPgkjt/Eqvifu1IXBtvbv6OhfRmFvfAAIQgNgHCEAAAhCA2AcIQAACEIDYBwhAzgLI1DApH9Dvt/5+62+3flnQaK+vQbJk2BRPzBYgZxmetwbpFuFz79cuen0kInv8EhTPr3wR4ZovCVnn/rjORUBaW4AABCD2AQIQgAAEIPYBAhCAAAQg9gECkN4BWTpMSv/i9B/5+t6SP9ior48nWzxWU8On8uSMN1x85kl3z3686Z5F+MPpLyJ81vtZu6ni2n9f/MWs/DnWfDnIOldf51rrG0AAAhD7ALHOAQQgALEPEIAABCAAsQ8QgPQOSGugFA9oLg1Z0n/k0630936cabTXf7tVO8Afi2rD9AhO7YKnLSdNHqBfcdGxv//+oy8i3AuRD8VNEuNncm6Ibp1bv84t+haWAwsQgAAEINY5gAAEIPYBYp0DCEAAYh8gAOkMkHJAEg9q+hem/9CX9/K/8MvCRnp9Og7peMS/99N7c5Ck136+9WHmgsKpljyg6pH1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", "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "car": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "out": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZAAAAEsCAYAAADtt+XCAAAABmJLR0QA/wD/AP+gvaeTAAAUMUlEQVR4nO3dX8gdZ53A8cfwCjGEXGhNwktTdCm52Gq25qIuy7IEyUUKolCWjUYvwnuxVyLUi0VU3K1g8UIaKCJ7syEXNbayFFuEBglLkCKtLG02tSLZ0C5JCK8x7kWRKgQ2e5E8b+bMO3POnHPmzDzPzOcD5W2S98/JO2+e7/nNc86cEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgATt3LX7Tt+3AYDM7Ny1+84f3//zHRGB7Xb0fQMgB1/7+ndMIlAiIFBj567dd27duhXeuXqj75sCSRIQmOIfr14MVx/cHf71//6375sCyREQmOLc8z8LZ6+/0/fNgCSt9X0DIGVX/+lb4Z2rN8LHdnw4PNP3jYHEmECgQt2GuY10uE9AoCRunlc5+vgTIgL3CAgUzHrk1aG/elRE4B4BgXuK8Xj+Jz+d+r6eFwLAlp27dt8p/hd/7+yL5+584zvPTPxe8X0AYMLOXbvvnPjta3d27tp958P/8i3BgJIP9H0D6I8Fcbq4kR5PaV36r4vh/Csv9nyr0vXn9/9oPRkZB3xg5onC3/7zk6u8Kdl69alTM9/H9267Jt+3SGyGwUHM0LRIdLGwXXn9zZV/DbqxZ31feO/G77a9ffjTn1rp150WG3HJhwOVuKpYzBsJC/641UWiy7d7D6w3vr1VcRGVNDkoCVk0FgJBCpFYxqzAiEqaHICeLBKLoYbi2Bc+H44c+mS4cOmtcO75l/q+Odv8+rl/D5/48t/39vVTiEMbkVjEtLCISv9cTLEj5WBMi8VQQ8F9KcRgWiTq3nbt5rXqKwLsPbBe+W/o1adOTfw7E5TVEpAVEYzhS2Gx7yMS79343VzvvwrlsMRJpfzvTFBWS0BaVIxGXTCuvP5meH/z92HX/o92drtSd+TQJ/u+CY2lsPincjqqr9NaVaomlaoppRgUMVmegCyhyZRx6aWfh137PzoRDfHIQ1xsy78ewtsxqJpSiv9GTSfLE5A5NZkyRKO5Y1/4/Nb/p7CBXl5sX3762RBCCCce/Uw4e/E/klj8+45HOay5KAbFdNKOtZ27dt/xzZpuVjQuvfTziV+X40Hami62KSz+fcdjKOaZTqyP9UwgNeaNRiQei7lw6a1evu6sRbeo78VfRFZn2nQiJvUEpGDRaETikYdFF9umH7d57kLYvPcxi7w9uHE8m3gMMUrLxGTZC5TmFqi1o48/Ec6/8uKoT2PFg75INCLx6NfmuQsTv95/7Ejl+zVZZC+ffuHu5wwhPHbv/ye+1oy3v3rj0hJ/kxAeO3xoJREZqsulY3Rw43hrn+vylPetikULxz6rtXjtnf/+bd+3oRfTpo2m0YjEo1+b5y6E8muYP/DAA9Xv2+DtsovArFczbEI8mrl8+oXGx76JFI59TkZ3CquNaaNIPBYXL2ESlaeIpsoLSPy9utc1n2XZReAnPzq91MeH0O6G/Sq0/Uis8j3/poZ47HMyioC0OW0UFeMhIvMH4My5C+FM4ddVi8EyFl0MUlgEcppA4r7PMhz7PH1gyA/jrZs2Xv+3H4cPPfCRpT73UOOxzEKw7CLw9Pd/uNTHl/W5GFy/9j8Lf+z+Y0d6iceiU0AIjn3RMsc+t7V4kBNIXTguvfTz8KdbfxCPGlV7CfNYdhFY9B/9P3xpY6mvW7bMAhC1HYEu4uHYt3Ps4wMgQggTL8wVrx6cWySmGcwEMu00VZw4xGO6zXMXwte+/p2FP77Pe33lheSZ73174c9VXPxffvrZ8BcPrYenv//D7J6JPo/Lp19w7MNyj+CadjyqQhJC/jHJ9sbPug5VORptxCMaakQ2z10IDx74WK+34eKb/xlCCOHlilNpZ390dtvvnX/lxcrP09YE8NxXvrkVkJ/dfLv3KKxqz+Py6RcGc+yXicCyph2XqC4mIeQXlCxOYc3zGuDF01Ti0a2m43/5VElxwYj/33TBWOWT7sqPMuo7CilsmNfp69inJn7/px2f+PIND3/6U1vrVwxJ1VqXclSSC0jVN/CDD+7f+v/b1+8+Yn+eiUM8mtl/7Ei4vuSjacqqzquX72E2XTDKTw7sejFOIQ6risjBjeNLbaJXafPYpxiLWWYdp5vXbmyd3iqHZM+jj4QQQvjTrT+EcH0z2aj0fiPKwSjGoqguHKueOMqGHpF5lB+x1WTBCKHZolH3TPKoq8U4xz2QLpRj0+axzzEW0zQ9bsWX7y2HpOhPt/6wtR5GfQWl8wmkSTCKEXjv4tshhMlwzIqGeLSv6uG9005HRItOF9P0tRinEIc+4lE1mbR57IcWjLKmxy+E+6/2WDeRhHB3fdu2xl18u5fXNll5QJoGIzp/+schhLvXA7p9fXMiHF2cpqoztngsMl1ULRghVE8XxWehX7j0VuPXAul6US7qOw5dxWOR6aLpsR96LOrMezzj6a1ySOKlVo5ufHHy85cnlY6C0npA5glGjEXRY4cPhRDmmzhWLdd4xAjMunef0nQxTd+LcgqRaBqPGIFZC7bpojuLHNcrr78Z9qzv21oP4/pYdc2uz33jq+H9zd/f/VodBWXpgMwKRtV0UaUqHH1OHEXleKQekRiEuBDEi8vtP3akUSxCaG+juy19LMrPfeWbE7fhs3sfCT8L6U0iRTEI5WNft0ne9rFf1Wm0IVh2Ei5OJFUhia+eGR3d+OLWerWqoMwdkKYTxrRYfO4bX5349ea5CzMnjvh5+5BbPMqLQnEx6XKjuy19Lc5V+o7FrHh0deyLk0Xd94pJbRzvqomk/FD2GJKqNTie+morKI0CUoxG3YRRF4xyLPas75v4wb98+oWtb8Yqn/y3qJziMcutW7eSOBVVfB30WVJZnFO4PfPczrJlj71TUe1o885NnEheferU1vHZs74vfPkH393681lRiae9pgVlWkzWYhyK79TktFSTYJRjURTH6bp4xK/Tp6p4pByRJteymmeju299L85V+o5FXTyaXMuqi43ueaI2VvH70+Rtk4kkRiSEyWNX/DzFqIRw/3RX1WmvEEoTypTpZO3o40+EEEI4/8qLtVNGCNXRKMdi2g9P+THOMRx1p6tSkFM8oiYXtety76JO8XVAqqS0OKd2u+pu36LH3nSRriYxufL6m+HgxvGw98D6xNoaFV+iN36+L//gu9vuLL389LMTa/zW+j5lOlk78aUTW/dMYjjqTktVnY6q+nUxFmXxL5jixFGWWzz2HzsSnvnet2svihcvMpfCdDFNCotz6hNI2cGN442O/SpiMe37RXua/LzuP3ZkW0SK6/HNazfC3gPr4ea1G9smnhiVqDydlE93vXfx7bD2ib88GE586UQI4e69k/LDw8pTRtm0WBQ9/PGHwpmTT4Y9jz7S6tVxVyW3eDSVWjwuXHpr4tcpLM6pTyCLMmnkr8lEEioiEsX1uhyV8ucPIUyc9nr56WcngvLY4UPhV29cmtxEP/r4E+Gxw4e2Fpk965N7GLFcs6Lx8Mcfmvj1mZNPhlfD3fNqKU8cRTmevgrh/hQSQti6N2ryGM4EMk2cQkLYfuzFY3imxSRGJIQQTp45Fa68e7X289RNKMWvU4zJ5rkLW4PGWixJ8VRWORp1XyyE7bEoO3PyyfDBB/cnP3GU5RiPKIYil3CEkF48UpxAmoih6DMcy05KzK8uInvW94UzJ58MJ8+c2vYxVVFpMqHEq3D9+jeXw9rBjeOhGJEQQjhfeGht0axYREcOfTJcuPTWRDxCSHviKMo5HkUphqPuIbx9xyL1CWReJo7xqZtIDm4cr4xIcT1vOqG8+tSp8Ks3LoVf/+ZyOPujs2Ft74H1cLnig4rjT5UYieLb6OThoyGEMBGPXOT20N2h6DsWKU8gMK+6iIRQvaZXDQdX3r0aHv74Q+HKu1e3vfBV9IH4nI+qa6uEcP8p8yfPnKp96GUMxtaNr7gEcU7EY3XiBFK8kOIvf/Fa77Goehs3DePl3EMInV/SPSfFqS232z50xZ+r8uWMzrxxftuDWbb+7F506vqwVvcHUfzzxw4fCkfeOL8tFiHcf/jv7eub4sFM5TsiKcQixQkkZ0P4OwzJxM/VvWvixTNEVWv6yTOnwpmTT9aGI5rrWlgnDx+d2BCP4oubiAeLSCEWVW+riAe5qorI7eubE08cj2t7nDxmWXv+Jz9tfAPq4pF7OEKw99GnFGKR0gQCqxJ/vmJE9qzvC5dPv7Btbf/gg/vD7eubYVYfdszzxYcajxDyfd5HTuoegZVCLFKZQKAr8efu4MbxcPv65sTa3tRa+YlHZfHP45MAoyHFIwSnr1atanGMG3cpxCKFCQS6Fn/u4uvFlC9nNasPa/ED4juWlUeboex3FDl9tVrT7tEX/zy1t1XEo175+zakv9sYVL3o2Kw+rBXfsXyKKoSwLR5DCkckHqvTZJFMIRblt+ULyUUnHv1M6w/lhVTEF6eKj9IKofoJ4LELO8q/UfVOIQw3HiE4fbUqTe7RV71fCm/n+XuJB0OyZ33f1r7IrC7sKP9G+Z1uX98UD+ZWt1hWPRm171g0PX3V1u2N3x9I2cGN4+G9i29vbVuEsL0VO2bFY8+jj4wqHu9v/r7vm5W9eRflvmPR5QQyNrNiTNoObhyfOo3smBWPIbP30b66xXPa66D3HYuuJhDIVZxGij70wEcmnwfyoQc+sjWyDD0eITh91bYU9hRSnUDGYkx/17GJk0hxGtl6FFaMxxjCEYJ4tK3PPYVUJ5D4fYGhiC8TEJ8zsrWJPvZ42PtY3DL3wM89/1LvsVjFBAJDFqeRHWOLRwj2Ptq07D36FGLR1gQS/z5MmvX9JE8HN46HHWOLRwhOX7VlmXv0OV7GZNrfG8Zoh3g4fbWIRe7RVz0HJIVYLDqBxNsPYzXX1XiHwOmr5c27GOf2EN4mEwj1fH/GY3QBEY/l9LEh3WU0LH7Q3KgCIh7L6XJDOqWJg+XZSB+m0QTE3sfyutqQNnFAHkYTEHsfyxvCBBL/HsDyRhMQ8VjOKjeknaaCPI0iIOKxnGUX72lMHMNU9T23DzI8gw+IvY/lLLuIx4fwVj0HpI3Pv4qJ47mvfHPqn39277ieOwV1Bh8Qex+L62IRTy0eQHODD4h4LKatxbxKvIxJm19HPKB7gw6I01eL6Wox/+UvXrPXARkbbEDq4mECma7tiWAaE8ew2UgfvsEGRDzm1/XpJPGAvA02IOIxn1XE42/+7q+nfk3xgLwNMiD2PuazingUT1W0+RDe+HFA/wYXEHsf81lVPJos8iaOcbIPMhyDC4h4NLfKeDRZJMQD8ja4gIhHM6uOR5sTCPly/IZtUAGx99FMF/FoawIB0jWogDh9NVtX8WhjAgHSNqiAiMd0Xcaj7iG8TS9jwrDZSB+GwQTE6avpuoxH08VBPCBvgwiIh+7O1mU8ihGoew5ICNVRA/IxiICIx2wpTyDx9jFMju1wDSIg4jFd1/FosmCce/4lCwtkLvuA2PuYro94NH0Ib4pmvRph5FUJl2cjPX9ZB8Tex3R9xSPVOADtyjog4lGvz3jMugovMAxZB0Q8qvUZD6clYDyyDYi9j2p9x8PpK6rU/Vy4w5G3LANi76NaCvEoLgjTngMC5C/LgIjHdn1Ho8kEUryMCZC/LAMiHpNSiIY9EBif7AJi72NS37GwBwLjlVVA7H1MSiEWHsLLsnKfWvceWO/7JvQmq4CIx30pxMLpK+Yx1On05rUbo41IVgFx+uquviPh9BXct/fAerh57UbfN6MX2QTE6au7UoiEeMBdMR4mkISJx10pRKJpPDwHhHnkevozxmOsEckiIOKRVzxm+eUvXlvBdwi6V4zHGCOSRUDsfXT/ioKLxMMjsBibcjzGFpHkA+L01V0pxMKeB8sa2s9NVTzGtKGefEDEYxjxcBkThqYuHiaQhIhH/7EYy+TR9NUII69K2K7cNtLr4jGmiCQdkLHvfaQQi7HEA+Y1LR5jiUiyARn73kcKsRAPqNYkHmOISLIBEY80orFIPDwHhGmGcGekaTyGvqGebEDEI523TXgIL23IZR/EBHJXkgEZ695HCrFw2gpmm2cCGXJEkgvIWPc+UoiFeEAz88RjyBFJLiDikcZboNoi8RjqXkhyARGP/t8C9RaJhwmkA2Pb+0ghFuJBH6b9rKW+kb7oBDLEiCQTkLHtfaQQi67iUbyMiSvxkrNl4jHEiCQTEPHINx7Fh/B6DghDtmw8hhaRZAIiHnnGA8akjXgMaUM9iYCMZe8jhViIByymrXiYQFo0lr2PFGIhHuQixY30tuIxpIj0HpAxxCOE9F5REPqW289hm/EYSkR6D4jTV+IBqVtFPIYQkV4D4vSVeEAOVhWP3DfUewuIeAwjHkO5Cu+8r0YYeVXC1UlpH8QEUq23gIhH/vEo8xwQhmiV8cg9IslNIEORQjSctoLlrToeOUekl4AM/fRVCtFIJR7Fy5hAWQo/o7N0EY9cI9J5QMRjPPGA3HUZjxw31DsPiHiIBzTV90Z6l/EwgTQw1L2PFKLRdTzmfQSWK/GSm64nkNwi0mlAhnr6KoVomDygXX3EI7eIdBYQ8RAPyElf8cgpIp0FRDyGHQ/PAWFRs35++9oH6TMeuWyo9z6B5CqFaKQSDxiavuORywTy/+CoB3yAs8+NAAAAAElFTkSuQmCC", "front": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "live": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" }, "lid": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAtAAAAEsCAYAAADq74RjAAAABmJLR0QA/wD/AP+gvaeTAAAgAElEQVR4nO3dT4heV5rf8afskspWyyqrVa6W0onpVllgM2owkRbyLLRpGBFc2JAQGBMYkh4xkCZD8MqBzjKbXgwmEDwwaCCb0APDLNSIDOpVUDYaUAcNESODW04wMVKXqltdtvxHluzKonRenfe859x77r3nnn/3+wHxWFXXpVel9733V8/7nHOXDqz9k13x8M2jh3O/f2p5X+PnU/v64ZPH8/S+fV6fG+PjB184Ovvv+3fvLBzf9jWGfuzrhw+TVDzx1PI++ebRQyqVSk1WIUmvh7Zr/ZCP6R8fO8f4fLxkTy0351nz88qSb4Du8sVze7HmFqZtQdr1NYZ+bCrhOfXFiVpPRbPU/z7UbnXl4CF5cP+T5I/DVlOKeV0UCd8gC3Hs0I+XzDzXm89Hn2tBrwDd5Q9N/SIx9XmChHiypepK1xiaU5/0qXWcQAFT6tcVNW5eKKUDrX88RZg2P1eqEKFZNzhAd3kwpYfpMbvSIk/CdMiutOtFffD7J+T+//mgmPA8xsl65eh35cGdjwmZFVg5eEju370j+549kPqhFEE99zE9OYTkHEN1zh1o/eOpckupQodmXdAArSspTDf9pBXrydrWldaPzaEDHQMhFQDql0uYLqED3ffYPh8v1ZihWTdagNaVGqbHGOXQPx6jK11aeCYsAwBShenUHWj94ynCdKlihWZdlACtqyFMD+lY9x3x6NuVjh2en33+iHzxu9+0HqcjNKMNIxoAYoXplB1o/eN9gzCheZzAbIoeoE1Nf+HSwnToj7d1pV3HjtWBDonQDADoq6SOtEg+CwJLD856RojRZW6SPEDrmr4ZUwzTIbrSpYRnAAC6KKUjrb6GMvY4R9PHS5NiNMNXVgFaN9Uw3eVYn650LuGZjjMAYCw5h2iRtPPOpck5NOuyDdC6EsJ00xM3xpyTa+EhHWcAwBSM3ZFO2YF2fZzQnE4RAVpXwiLEnEY86DgD3T29f0W+/uoB1ahAKXIK0SKMaNiUGJp1T6V+AF09tbxv9ktk7xuuftk+n8LT+/bNfn398OHsV4iP61/fdez9u3fk/t07cvCFo/L1w4ezmjI8q4+jHk/vX6m25hBWc6yp/13GrKjLWM2bPk2pUNd218dLUkKG8/H0/pXyOtAuU+lMdz02h87zlOUQeqjDQ+OUpf7+U8PVKQvdkQ7dgdY/PqVOcykZwXYtWHruH700F6BreJHVFqaHjHikCs8xpb4oUQmZKFPq1w01bt5IFaLVsUrfMF2SGkOz+XxdCNBNB5cq972mhy4iaPoaY4fn2B3n1Cd7QiaA3C1/e00e/XZbRMr8IWFMKUK00jdMlyKnPZr7sF2nzeejfkxjgG77QiXKOUyPMeJRQ3gmpAJAPXIM00P4XmdrHNGoLTTbnnOubNEpQLf9IaWpMUx36UAPMXZ4JiwD+dE7m0BIqcJ0jBCttHWgS1FyaO7aZW7SO0C3PYDS1BKmfTvQQ6QMzwCAaYgVpkONdfTpQJeiptDcpcvcJFiA1tUUpkXyunFLiA70EIRmAEBsJYdopaTgXPIezSG7zE1GCdCmkgN1CWG6qStdangGgBwxxpLO2B3psUJ0KUreOWOsLnOTKAFaR5gOr6krnWt4puMMAOirlBCdu1JDc6wuc5PoAdpUaqAuJUyHCNExwjMAAF2M1ZEe6zbguaglNMfoMjdJfivvp/evzH6VRL/dpHqBqV8pb0Vp3vaT8AwMt/z4eTq1CuRMXT9CX1dqvKOuK6+kzixtzIz49VcPZr/Mz8fOE8kDtC7lN2KoXMO0XrsKdfKwneT0j6MOqcPemPXRVw8mWVN/38esqAshepErl5ify4mZA/XAbAvNKWUVoE25fJO6yjFMdxUyPNNxfiJ1aCBkUqn1/3Cg6tS4mjV9lRiiSw/NInl1mZskn4Huq8TZ6Zz3mtaVHp5zuDjnUuXgcyL3P03+OEqvU5f6+0+tp8Y0lZno0vZozm2Wua9iA7SOMB1OaeE59cWASshE2VK/bqjjXr9DLTDMLUS7QnOOgVmkPTSXEJhNVQRoU2mBOpcwPUZ4HkPqkz3hclo+37qT+iEkdWD9aOqHgJ5Sn/dyCdNjhGjl2X/8Pfni//3fQI+0WUmhuZYus8vy/pU6A7SOMO0n9/BMWM1bzSHzx2//NPVDSObWhx/I5YsXUj+M0fDDQTqxw/SYIXpMNYXm0gOzaenw935vLkCP/XZKaiUF6lh7TZccnktRc8AUqT9k7nyyk/ohRLe9vSUbx0+kfhijqf2HA5HyfkAYO0yXEKJL2qO55i6zLV+Yz8O5DrTP/1ATwvT81xsSokOH576hOdegWnvAFKk/ZG5vb3kdt3H8hOx8stN4fG7HiIisra3PHbO2tt54fMlq/+FAJO8fEHyCfcyOdB8hQ3RNobnmwGwet3T4e7+363piTilQlxSmRdwvsD4v5hLCs40tLOccVGsPmCJPgslYoa7P1wn1Z4mIXL1ySXbu3ZFzb55v/Drv/8Pfy6/e/6WcObtZzTElhH7fr1PzDwcief+A4Ar2tlAdsyPdx5AQXdLOGTWG5j6BeeFztgPUFzG/2PL+FeexpfN5KyInPnNRPi/qXMKzb8dZD82usJxzUPUNmKHEDjQie9//tjDmc4xPqIv5Z4lI4+eU7e0t+dX7v5Sde+53Q0o8JtT3Oofnhy1Q5x76uxyztrae5XlQnf/Mc7cZqlWYVuf/sUL00HGOrrtylBKaCcyeX7PLHzTVQF1ymLZtvRNqc/gxw7P6uKKCs3nidV0kVg+tzj6fU8dMPaa2C79Pp9PnmJiBRskt+IU6pgufoF3aMbn9e4Q6Jrcf1EL8WV1+UI/9w4N5zjZDtR6m9a50jiG66/WV0Yx4xgjMpqWVA0dmM9BdFhz4PpBaArUu90CtlByeFVtwtp2AbXJ7C1znE35DCRXGYz7mHG1v3U79EKJaWz+W+iFEE/M1EuuY3M5/PuM0+uiJK0gruYxz+FxnlZxCM4G5H/1d8KW3f3Jh971337EeSKBul3uYLiU8m9qCs+/4Q04XtCmoPWTe3fo49UOI4pWTp6v+t5zKDwc5nf98g7iIf5AO1ZEeujvHGNfZMTSFZgKznWtjgh+//dO9AG37pC1UE6jb5R6ohxo7PLcF59VDq9Hmh8dQcyhRag+ZH926nvohjOrcm+fl5o1rqR/GaGr/4UAk3x8QfJsMXYL0GCG6FjV1mVMGZtd6q6Uf/emfzQVoNTtqIlB3V9MLUSROeG7rOPuOSuR8gaw9YIrUHTIffP6bpdSPYUz6WF9tav/hQCTvHxDagr055tEUpG0hWg4+J3L/00mH6Jq7zKkDszk+uvTGW+/MTpa2rX0I1OGU/qKMFZ7bRjXMLobrYpFzUK05YIrUHzJRppp/OBDJ+wcEV7DXQ7WrQWIGaVuIVqbWia65y5xbYBaZzyRzAdrk2ivTFqoJ1N2U8uLUDQ3RtvBsjmyoJ2zbiIZ5InaF5VyDKgETQGi5/oDgCvZmqF5bP9Y45qF2DNFDtEjzbHQfuYfoWrrMOQVm145eTVmkMUCbhgZqEf9Q7fONrCVMi+QfqMcKz7aRjaYnrH6yNUOzLSwTVAEgLVuwN0O1HqabRj30EC1iH+kQqStE19Jl9mmKDgnMTQv+TH0Cs6lTgLaJNfYxpUCdwwtWN3Z49lkk6ArOemgmLANAGfRQrYdpnyDtO9JRcoiuocucIjD3HcfoY3CANhGow0sZqGOFZ9ciwbbgTGgGgLKpMN0WpG2LDMcK0SnCc9MN3EoIzbUHZtPS7//wj3bH3PIm1hz1VAJ17BdzzPCsqBm4U6+9LiIEZwCYAleQVmyLDEsO0aV3mXMJzCHGMbra3rq9F6Btn1xbPzZ7Qobm26UmULcb84WdIjwrqvOgwjPBGQCmQQ/SJtsiw5JCdMld5pwD8xhhWT2fXDt9LZ34wQ/nAvQL69+d/ffdrY9nv4/dpSZQdxc6TPcN0UPCs21k46Nb1wnOADAxKweO7OpBuWk2uilEp5yFLrnLPLXAPPvaWgPPzMS6JX2Q/8WNV61fTP8CurG61ATqMGy3J+1TuwgRns2RDcIzAEyTCtG2kQ5TrBDdtepyDs1TCsxt3WWfrXGXRJr3jmwL1TG61DHmqGsN1KnDs8iTAN0lPDOyAQAQaR7pMKkQffPGNfno1nX5Zknk4AvDQnTM62hMYwbmXOeXbd3lPveRePD5b5ac4cQVqqfSpa41UDcJ8aI3Q7TZfd7e3nLeSZCRDQCAiznSoTN36FAuX7wwaoguTVuOSRGYc+wu61x5pFNI6RuqU3WpCdT9hehA+4xuEJ4BAL5cIdq2Q4drUeHQcY6STCEwz75ugO5yl/wxKKjk3KUmUMfVNPtMeAYAhOIK0fq7m+YoR+ibrOSq9sAcq7vsI3hYybVLTaAej8/CQdfcM+EZANBV0ziHTcgFhTmpPTDPvmbk7rKPKIGlS6jOrUtNoG7Wd9cN/cVAeAYAdLVy4Mjuj9/+aWsuGGNXjlRSBuYcu8uxwrJNktAyZpd6SMju26WeeqB2zT4zugEAGItPF3qMXTliihWYx+4uN2WzHLvLPrIJLaG61DdvXGvcJ7ILAnU7n103TIxuAABC6DPKYYbonNQSmE0qm5XSXfaRxYNwsYXqLgsUY3SpQ81RlxiofRcOqg6ACKMbAICwfEc5zAWFOXSgxwjMfeeXx+wu67p0l3POCNk+MJsQu36k6FLXEqiX96/I/bt35JnVw3MfUychW/dZ31ropZdPiQijGwCAcEpaUJgqMKfqLpcwitFXMQ/UZejoR+gu9dQCtc/ss9pa6NRrrxOeAQDBmSHadWOV2LPQpQfmEN3lGsKyTdEP3iXE6EeoLvVYc9S+gVoPuU21K7PzLCLes8+EZwBAaGqUQ4VH88YqussXL4iIyP7nDw8Oz12uryECc8z55VDd5Rqv+dX9hWxy71KPGai7hGifk8j5f/MfZOeTHfnrv/lz+ep390Rk/sXMtnUAgBTMWWj9xiq6jeMnRERmW9uJyOzmK3/9N3/u9Wd1ua521Scw012Or/q/oEuIUD1WlzpkoO4bol1h+l/+i387+6n+X/3rt2cf11/M7LwBAIjNd1s7kb3rlB6k9fU6X+zaG0l9rqM+YgVmU9fu8pTDss0k/9IuvqMfY3ep+8xR+2yd18Q3RH/1u3uyevio7Nybn3cWcb+g6T4DAGLw3ZHDFqT/2399V3bu3ZH9z9sXyg/tLCttgTnEOMZY3WWu30/wjWhQUpc6ZKC2nSzMcQ2f4Dz7PN3nrOzu7s6eTEtLS+HvuQoAiXTdkcMM0vpYx4H1o0FCc9fATHe5DHxjOsq1S+2z00cTV+A2FwiKuOecXVg8mI4ell0I0QBqoi8m9L1OqfsV2Oaj1UJDk203DJvQgZnuch6WUz+A0tieYB/dum7tVPtYWz8ml37+s85d6rYXnG2GykU/Udi+znvvvjObEfP985WN4yecdx5CeD6BGQAwT923wAzd5948L5cvXpCvLP+P73U2dIdZZQbCcloE6ADMJ+LKgSO7rrdDdC+sf1e2t27Pqkj/LnXfF6T6idt1ItD/TN8/Q1/5/HdXr/R6XPBHaAaARV2vi9vbW7N3TPWmVlNQts0rD3kcPt1lPTOYgZlRjHj4hkYydPRj6Cy1a1N524JFnQrY7737zsJWQD6Yfx7HkNDMyAaAmvneVMWkh+fLFy9Y1/xY/7/H18kuIyMuIWaXuc7GwTc5ob6huk+XWt+ix7apvHmseRLQQ7Tt8y7MP4fTJzQTlgFMUZebqijbW7dlbf3YQnj2ud75XGO7zC4TlvPHCEdCPqMfL2686rzbj65tlnp7e0t+9f4vZede86IH20nAfGGHWCEMP4RmABjG5/qnmj2qQaXW/agF+q3da48/g9nluvAPkbnQXWofTXdv6tqFpgPdT5fgTGAGgHldd+JwdZ9F/LrXbV9bR1iuAx3ozIXe9cNkC9q2kwQ7acThG5wJzQAwDtV9VsHbp3vdxGehH2G5PAToAvXd9cNkvpXU1LVWn/vx2z/tte0emhGcASAN9U7p3a2PrQsHfZpKTaOWBOY6EaAr0KdLfe7N83LzxrXZ7/Uw7QrS6vMf3bour5w83WkxIey40QkApKd23rj1YfO1TQ/ObCE3bQToSrW9YC9fvDAL2HqY7tJZtm2JR6D2Q3AGgPTMxYNtx4rMB2c9NBOUp+Wp1A8AaTz4/DdL6tflixdmXeUm+hiHunOh2kda7d5x9cqlcR944XZ3d9fbwvPS0tIW4RkA4tD3fVa38jaZ4fmjW9dni+PVr2gPGFkgQEP0IG2zcfzELChvb9223p3Qd5u8KYsZnHd3dw+pXyG+HgDUwLye6d3kWx9+YN21wxaeCc0gQGPGFaJ3PtmZdZebutBnzm72ulth7dq6ziGCsx6YCc0AYKdfz0Tau8+u8BzvESNXBGjMsYVos7tsdqHhFis4W772J+rXkK8PADVxvVuqus+rh1ZnTSGF8AwbngiwUpvQNwXljeMnWre0m+qNVNqC88Cvbe0wE5YBYE/bjVT08Y3NN94SkcUbp7z08ikRkUlew9CODjScmsKz6kKrFcjmT+xTNlZ4tnWb6TQDQD+vnDwtH926Pjf7bHaom/Z3xrQRoGHVtKjQhu3rmmed+45r2OaaCc0A0J+5eNB05uymnHrtdUY30IgADScVovVVy0rTYkLzuFdOnpZzb56XlQNHgt2CPDehu85N3eY+jw8ApkKNbzTx2bpOhPAMN26kAi+uGTKbjeMnFubO9Lse1qap69zz6y0E5z5fBwCmTL8dt8utDz9YuAmY69oG6OhAo5VrFlrvQt+8cW12AjK3Car5ZBQyPLtGNYY8PgCYMtuezne3PpabN641dp+ZfUYbAjScdnd317/8bPs7aoxDsd1YRV9MOIWbqrTNO3f8WgRnABiBbQTRtnhQ0Rs+jG+gCSMcsDLDod6FVh1mfZsfRZ2IzpzdnH1sbf3YbBb68sULu6WfkEIGZ+P/JzQDwADm/LN5vbq79fHs3VMXus/wQQcaC8yAaC4m1DvMvosJReqYgyY8A0D+1Pyz+Y6obfGgrUtN9xlt6EBjjhkQzWBo6zCbM85dFhyWJER4JjgDQBz69UrNPqumj7l40PWuKuBCBxozbeHZZzGhqwtd+nZ2hGcAyFvb9nWurev0LjXjG/BFgIaItIdnfYzDRi0mbFPiGEfo8MwiQQAYT9v2dbbFgy+9fEpOvfa6iDC+AT88QdAanpWVA0d2z715vvFrbRw/IZd+/jN55eTpxuMuX7xQxAlqaHim6wwA49O7z7adNVRnefONt1qPIUDDBx3oifMNz7u7u4e+/Gx71acLrW9pJ7K4QKOULnTI8EzXGQDG5+o+s3UdQiNAT1iX8Pz485+IuGehTbYbq5SymDB0eA71uAAAzVyd5SbMPqMrAvRE9Q3P5pZ2enfZtZjQ3PYu98WEhGcAKIc+vrF6aNV64xTb4kFTyO6z6zqCerCN3QT1Dc8mc/sftVWQjb7tnUi+YxyEZwAokxrf0K9JOnPrOpFxtlglPE8DHeiJCRWe1RiHuUm93oW+eeOadU9oEcmyCx0qPDPvDABxmFvX6dckNb5x88a1xhunhBzfIDxPBwF6QkKFZ3NLuzNnN0XfncO1mNCUaxda5xOed3d3D7V9zwAA49EXD+rXJNviQX1djhJifIPwPC0E6IkIFZ51XRcTmnLqQttOfL7hWTue8AwAkdi6z7P/blg8OMaNU3yvsagHAXoCxgjP5mJCnc+dCZUcutCEZwAoV9PWda7Fg2fObga7cQrheZpYRFi5McKzydZhNhdm+ByTQt/wbBxPeAaAhGzdZ9XMGXPxIOF5uuhAT8gY4dk1xtHUhVZd69Rb2g0Jz8w8A0A65viGyWfruqHjG4TnaSNAT8QY4dlcTGhSiwlN5gKOHMY4uiA8A0AeXOMbylh3HiQ8gwA9AWOEZ50ekl03VtG3tDO3vkvRhR4690x4BoA0zBun6Fxb15mGdJ8JzxAhQFdv7PBsdqHN7rJrSztz67uYXegQiwYBAGntfLJj3ZLOtnWdMrT73HVdEepFgJ6gMbqorhurmHJcTMiOGwBQJtuNU0yhbpxCeIYuyD3fUY6xRhDUW2rmT/vKxvET8t6778i5N88vrIbWXb54YfBm9k36dJ8JzwCQB318w9ZdXls/Nls8qI4ReXJ775dePiV3tz7u3H2OsaMVysI2dhMS44U9pMM89hjH0C3rOCECQB58Fg/qzZqmd0bbEJ5hQwd6IsZ+Ya8cOLKrzzTbbBw/IZd+/jN55eTpxuPG6kL3WfjBCREA8tDWfVajGZtvvNV6jG8HmvAMF2agJyDGC9t3SztzMaFprC60rfvs8f8wxwYAmWm682DIxYOEZzShA125mC/svl3ojeMnFk52IbvQzD0DQNlid58Jz2hDB3oCYr2w9S60rcPs6kLHvrEKc88AUKY+3Wcd4RmhEKArl+qFrU5erjCtH2NuQxQSoxsAUJfVQ6uz64pr6zpdl+sK4Rm+CNAITr8zod5d1u9MePniBRFZvLHK2vqxUe9MyOgGAJRFH98QWXzX8pWTp2db1w258yDhGV0QoBGUuZjQvLGKGuNoE2KMo0/3WeHECAB5UeMbrht2qfENs0OtNI1vEJ7RFYsIEVwuW9p13baO7jMA5KXP4kGRxRuniLgDNOEZfdCBRnA5bGlH9xkA6tFl8aCtQ014RmjciRCj8RnVEBl290Jfvt1nTo4AkCdb91mtrTGdObvZusCQ8Iwh6EBjFE1b2jUtJtSP6buYcEj3GQCQB3PxoMln8aCIvftMeMZQdKAxui4dZvOmKiEWE9J9BoByucY3lFsffiBra+vOOw+aCM8IgQ40RuUa49C70DdvXJud+GzbE3XpQnftPrPnMwDkx+w+28Y3bt641nnrOsIzQiFAYzR9FhPaFn8M6UL73nWQkyQA5Mfclk5puvOga+s6wjNCYhs7jMrc0u7qlUuyc++O6B8LtaWdrfvcFKDZtg4A8mNuXSdi35ZO37rOtb2dCtCEZ4RGBxqjMhcTqjsOKmNuaUf3GQDK5bpxiq37bFuwTnjGmAjQiMa2mNDnmNBb2gEAyqCuCWfObsqp1153bktnrp9RCM8YCwEaUfgsJhyypV3fxYOcLAEgH323rtO71K6QTXhGSARojM53MWGbLmMcvuMbAID8+GxdZ84+v/TyKTn12usisje+8eVn299RnyM8IzQCNKLpuqWdqe+NVVw4YQJAPsbauo7wjDEQoBFFny3tbGxdaN8ZN+MYTpgAkCFX97nL1nWq+0x4xlgI0IjKZ1RD5Enn4eqVS7PZaBYTAkCdfLrPbcxjCM8YEwEa0Zhb2unbDrkWE+rb3vksJgQAlEt1lm03TrEtHjSp7jPhGWMjQCOJ7e2thW2H+iwm7DO+AQDI19raunVLOhH74kHz3UnCM2IgQCM6FZLNzfFTLSYEAKRjG99Q1wbX4kHzxiltIx6EZ4RGgEZU5mLCoXcmXFpa2qLrDADl0xcP6tcG2+JB241T1J0Hza9LeMYYFp5owNhWDhzZ1UOzzcbxE3Lp5z+TV06ebjzu8sUL1hMmACB/evfZNpqhOsubb7y1cMzVK5dk594deXHjVRGxB2jCM8ZCBxrRmYsJTUO2tAMAlKfP1nXq9t4ihGfER4BGUq4557Zj2NIOAOrSdeu6pusA4RljI0AjGZ87E+pb2s0+v7bOlnYAUDhz8aDJZ+s6W8gmPCMGAjSS8L0zocnc3ogxDgAom2t8Q/G586Aa3yA8IxYCNJLy6ULrW9qZW9/RhQaA8ujd59VDq3Ofc21dZzK7z4RnxESARjJmF1q/bbeIezGhufUdXWgAKNPOJzvWLemaFg/aus+EZ8S2nPoBAKoLfebsZuNxTTdWeTwrt8uWdgCQN58bp6h3IZWN4yfmgrTefSY8IwU60EiqaUu7tsWEOrrQAFCWphunmIsHXTdO+fKz7VURwjPiowONbPTdro4t7QCgTE1bmd768ANZW1ufHaOvf9ERnpECb3cjOe5MCADTMOTOg+Yxrlt3AzEwwoHkfLe0486EAFCHPncedG1dB6TAkw9Z6NuFNheWiNCFBoAc0X1GTehAIwtNiwlF3F1oc2EJXWgAyFuf7rOO8IwcEKCRHXXSdIVp/Rhz+yMAQN5cN05pwvkduSFAIyv6nQn17nLTlnZq+6O19WPcmRAAMmSOb9hunGJuXWdqC9lATARoZMNcTGjetluNcbRhjAMA8qTGN1xb0qnxjdVDq7MmCYsHkSOehMgKW9oBQF36LB4UEXn/H/5efvX+L+Wll0+xeBDZoQONrLClHQDUqcviQfMdSBHCM/JCgEaWfEY1RNx3sWIWGgDS07vPIuLsPtucObspp157ndlnZIkAjew0bWnXtJjQRBcaAPLQ1H1uWzwoQvcZ+VlO/QCAJrYOs2s7I/2mKmx5BAB5cb1jKLL3ruPa2rrzzoNAbuhAI1uuMQ69C33zxrXZCdfc9o4xDgBIxxzf0KnxjZs3rrF1HYpEgEaWbIsJ9ZEO22JC26ITxjgAIC1zWzql6c6DbF2H3PGERLbMLe3W1tZn2xqdObspImxpBwA5MreuE7FvS6dvXedaYEiARo7oQCNb5mJC141V2NIOAPKkwrN5/rZ1n20LxwnPyBWLCFEE1ZlQneemY+Y+xiIUAEhKP3+rzrJay6JT61hUlxrIGR1oZM9nMaFrSzsWEwJAXE2LB0XcW9fpXWoWDyJ3BGhkzffOhG0Y4wCAuFx7Pyu2xYMvvXxKTr32uogwvoG88cRE9szFhDYsJgSA9MzFg66FgSweROnoQCN7vl1oczGhuSCFLjQAxNF050G2rkMNCNAohs+ohohYb6wiIsxCA8CIzNlnV2e5CbPPKAUBGkUwt7TTu8uuxYTcWAUA4lOdZduNU2yLB010n88GVOQAABdWSURBVFECtrFDcVRXQ7+pimu7On3bO7a0A4A4bDe+Um59+MGsyaFwfkZp6ECjKGqMw+wu613omzeuWfeEZks7ABiHbXxDnaPV+MbNG9fmus/mOhXGN1ASAjSKYS4mPHN2U/TdObgzIQCkpS8e1M/RtsWD5joVEcY3UA6epCgKW9oBQF6GbF139col2bl3R17ceFVECNAoBx1oFMVcTGiiCw0AafTZuu7M2U1unIIiEaBRLNucs88xLFYBgHF03bqO8zFKRYBGkVx7Qru2tBN5smCFxYQAEIa5eNDks3UdiwdRIgI0iuN7Z0KTuWCFMQ4ACMM1vqFw50HUhgCNYukh2XVjFX1LO3PrO7rQANCf3n02x+VcW9eZ6D6jVARoFMnsQpvdZddiQnPrO7rQADDMzic7sxun6FvSNS0epPuM0hGgUTTXjVVMrgWHdKEBoDufG6eYuHEKasJPfCiaOomb3Q1l4/gJee/dd+Tcm+cXbh2r3LxxjQ4IAHSgn3tFFnffWFs/Nls8KPJkRlrd3vull0/J3a2POfeiWMupHwAQQt/t6thCCQCGadpS9NaHH8w1L5reKQRKwk99KBp3JgSAuIbcedA8hg40SsUMNIrmu6UddyYEgLD63HmQxYOoBU9cFK9vF3rj+ImFkztdaABwo/sM7KEDjeLpXWhbh9nVhebGKgDQT5/us47wjNIRoFEVdbJ2hWn9GHPbJQCAn9VDq3O/d21dZx4D1IIAjWrodybUu8v6nQkvX7wgIos3VllbP8ae0ADQwBzfsN04RW1dx50HUTsCNKpgLiY0b6yixjjaMMYBAM3U+IZrSzo1vrF6aHXWrGDxIGrDExjVYEs7ABhHn8WDIos3ThEhQKMOdKBRDba0A4BxdVk8aL4TKEJ4Rj0I0KiOz6iGiPvuWcxCA8ATevdZZPG23U1zzWfObsqp115n9hnVIUCjKk1b2jUtJjTRhQaAeU3d57bFgyJ0n1GX5dQPABiLrcPs2kZJv6kKWy0BgJ3rnTuRvXf/1tbWnXceBGpCBxpVco1x6F3omzeuzU705rZ3jHEAwOL4hk6Nb9y8cY2t6zA5BGhUxzbGof+3bTGhbbELYxwAsMfclk7hzoOYKp7MqJLqmqgT+tra+mw7pTNnN0WELe0AoIm5dZ2IfVs6fes6M0CrLjUBGrWhA41JcN1YhS3tAKCZCs/medTWfbYt4AZqxCJCTIbqPNs0bWn3eIX5Lt0TAFPh2rruzNnNWVdZrSnRqfUk+rt9QI3oQGOS2NIOANp13brOtp4EqBEdaEyW7/ZKdKEBTEnTjVNMtq3r6DxjCuhAY7JcW9rZbBw/wbZ2AKpnWzio8926DqgdARqT5lpMqC+EWVtbl1sffkCIBlA1W3i2NRZ8t64DakaABjS2G6uobfAI0QBq5ROeVfcZAAEaFWq6c5Yy6y47FhMubHtHiAZQKVd4tm1J51o86MKdXVErAjSq5Vo9rm6qcvXKJRF5MsZhOnN2U869eX72e1eI5qIAoETq/OXqPOvvxJm6jm+wmxFqw44CqIp5MXCd3K9euSQ79+7MBWTfOxOqDrXqvtz68INZ91pEuNsWgGzpP/Dr79S5xjbUufLUa69b7zy4emi1U5Dmzq6oBU9iVMN3AYzN9tZtWVs/JpcvXpBzb55f2JbJpN7W1IO0yGKYBoCcmONt+jt1Tec81zlSvaPnc+OUjeMnZudIQjRKxz7QqELX8OyzB7S6YJg2jp+YdVzW1tYXZgbb5q8BICVzvK2t0eA6X25v3ZbtrdteN04xx9/YVx+lI0CjeGZ4Vm8p2ugXAnM1uR6W/+f/+O/yysnTs+P1z7luVauHaQDIle/YhXm+NM+Rs6/37aOzW3yLyELjQTUdCNGoCU9cFEvN8tk2/TcDris4q/2fTefePD9b9GIL0rYZalPbGIjeyc7hmJiP2Qd/r7L+7hwTZj/kEP9ePn9G09hF6POl/udt/vMfzd6t00feCNIoDbtwoChq1bjqOtvGNha2oHt8Mr+79fHsYvDRrevy0a3r8s2SyP7nD8/VA+tH5fLFC/LRrevyysnTcvPGtVn3Rb1lae7QYTJ3+rBpWuGe4piYj/nqlUuts+L8vcr6u3PM8OdGqH+vNuY5cvbxx+c3Ef/z5f7nDzvPl7Y/z9zN6Mdv/3RuRyN2NUIpGOFA1syTqe8CGLPzrF8IRPZC8v27d+SZ1cPy5c69uXr/7h05+Pjz6oLX1mExuS5QHLOnbbFRjo851t9LdeZy+ntxTB7PDd9jfOiPp63jbDtfisiT3z+/V/XzZeOfp60fMdeOPO5Kz5336U4jRzwpkZW2wCzivwDGFp6/WRI5+IL9YiAisrx/RR599UCW96+IiOyF6ReOyudbexcrV5AWcYdpAONRP3CgG3NhoC04DzlfNr1Dp9Nv1GLuaiRi39mIQI0c8CREUn0Cs88CmD7hWTEvCsr9u3fkqcePVg/SIothGgByZy6kNjvOQ86XXUK0mus2EaiRM550iKpPYBaZ7zL7LoBpCs/qpO+iXxSaOtIii2EaAEqhLwzUz5N9z5c63xDtOqebtxEnUCMnPMkwGttikD6B2ca2C4Ztjq9PeFZcIVqxhWkAKIkrNKuOc5/zpc4M0a71I747G+l8A7UIoRrhsQsHgtFXUeu7ZOi/RPYCs/5r9dCqiDzZQcNneyZ9F4ymleN9w7OILIRn9f+pqr7ugfWjs907qFQqtaTq6jgPOV/qDqwfnQVa245GtnO6jQrK+nVCLURUv/SdPfRf5i4f7PSBEJZSPwCUq+84hki3kQzr/99jAUyXi4GNrSNtG++gUqnUkqp+frQ1DfqeJ3VDF2L7XCfMDrUIYx8YD08YeBtrwZ9I+9t3tgV6XRbADA3PSlOIplKp1BpqyPOk7v7dbguxu4552G4ywxw1xsITBE4xFvy5+ARmkTALYPpKfZGjUqnUUDXG+VHEfyG2T6A29elSE6jRF08IiEj8BX8LX6NHYBYJtwBmqNQXPyqVSu1aU5wXdbYwLTIsUHftUrMwEX3xjz9RPt1lkf4jGW36BmZzPMNnlg8AkEZTiBexrx15ymjnhOpQi7R3qX0CtQhdahCgJyOnBX9K3w7zmAtgAADj6BOmh3SoRfp1qef+/wELExWCdZ34R61U7gv+lD4dZnM8g9AMAGXwGS/R9e1Qi/TvUrdd43y71Mp7776z8DFCdfn4B6xAqPnlmAv+lKEdZkIzAJSpy8y2iH+HWiTs2IeNPktt61Lr1L0OdITq8vGPVZghYVkkvwV/fTrMhGYAqEvXMK2EHvvwDdRdGk62gE2oLh//MBkLuTOGbX9MX2Mt+OvSYY4Rmr/+6oE8vX9lVgEA82KeH0N1qMdamNhlltpEqC4f/wiZGHMbORG/n5Y3jp+Qv7t6xfq5GAv+UnaYzfBMiAaAPa7zY65hOsXCxBAI1WXhG57A2GMYLrafllMv+MthLKPt4kCYBjBVOZ8fQ459jL0wsS9Cdb745o7MNyyL9O8ud5HDgr+cZpj1i4Apt4sFAMTQFJaV3M6LY3eoRbp1qXUhA7ZrwSKhOj6+kQHlFJabXtBTX/DXdFEw5dp5AYAQfDrMLrmfD1MsTLR5Yf27c78P3bEeGqpFCNZ98A3ryRaWRcLOLXdhBmbXGIZS+oK/vrpcHEw+YZpKpVJrqF3Zvk6OxlyY6PLixqtzvzcDtUicUG0L1CKE6r745njIPSyLLAZm2wiGrsZxDJeQFwkl9cWNSqVSQ9ehbF83Z6HHPnzGQEQWA7UIobpEfCMMQ8OySJrusiswd+ksl7Dgr6sxLhIAALumkF6CkGMfzzwOwF/9unlGWiRNl1qEUD3EJP/SSglhWaR7d1lEZP939l5oX27drr7DbBqzwwIA8DOlMG29bq48Y/26fQK1CKE6N9X/BZVSw7JIt8C84MGX3V/0BYnxtiQAoB+f8ZGSdOpQH3xOREQefXa/8Wv6BGoRv1Cdeo9qkemE6qr+MkqXsCwSZ25ZJFJgfmz5Wwf3/uP+p4RmAEByXWayS+K8vn57zXp8W6AWKbNLLTKtUF3sA1cIy3tmgdnw6Lfb1YdlQjMAlKXWMK1zBWhTqEAtQqiOqYgHqYQIyyJ1B2bTo99uex2XE0IzAExPbaHaN0CbfAK1SP5dapG6Q3V2D0iZSlgWCRuYTbkHaMIyAMBUQ5juG6BtaulSi9QTqrMI0DmHZZF8u8s+cgrQKfYl7eObRw/lqeV9Sf5sAIBdaaE6ZIA21RSoRcoM1dED9JTCskj8wGxKHaBzD8smFZ7NCgBTleN5sc/NYmIbM0CbQo59iBCqfYwaoHMPyyL1BWZTzABdWlhWXBeHHC8aADCmks+HuYXpmAHaJkWXWmQ6oTpYgO4alkWm0V0WiRuYTWMH6FJDs2K7KJi6XEyoVCq1xupzPsxRylCdOkCbptSlFhk/VPcK0K6wLEJ3WSRtYDaFDNClh2XF5yLhkvoiRqVSqbFqn/NhzmKH6dwCtClVoBbJq0st0i9Utwbo2sKySLnjGH30DdClLPjrqs9FwiX1xY1KpVJD1THOgyUYNVSvPJN9RtCFDtQidYZqkb1gPRegSw7LItPrLrd59Nl9kQdfeh9fW1hWxrhoAADmTSlM+4Tq5W+vLYTSkjKESJwutUj80Q+R4aF6yRaacwrLIum6yyJlPdltL1RXB3qKYZnQDABxlB6mlT6hehauLR1oAvWiXLrUIt1C9dLbP7lg7Tq7wrJIed1lkekE5oXPP/iy2nEMhdAMAPnyGSMpie91dOXod/2u0w2fz12sQC2Spkst4g7VS2//5MJuqrAsQne5iz4vxAd3Pp5cWCY0A0CeagvTTZ5+brVzYC49UIvU36UW2QvVSz/60z+bdaBThGURussuQ19ojz67L19/6v7hqBSEZQCoT5eFjiUK0YEmUNt16VKLjBOql9546x3nwsGhxugui9QbmEW6vZh8O9AlocMMANNVU5ju2oGeQpgW8Q/UInl3qYMF6C7dZZHw4xgiZT6ZhrxgSu9AE5YBAC6ld6iffm5x4dnQpliXz5ciZqAWCReqewfo1N1lkTKfLGO+nWN7EuYWoAnNAIC+SgrVtgCtCx2YawnUIuOMfYiE7VJ7BeixussidY9jiIz/gmh7kqUM0KWG5a8fPpSn9+2bVQCYqpzPh7mH6bYAbSJQu+XYpV4I0DmEZZG6/qGHPOm7BmZT7ABdWlg2mRcLVwWA2vie/3I+D+YUqrsGaFPI+WhbdqgpZzUJ0aUWWQzVS7//wz+ydqAJzP5Sd5mbjBmgS+0wm7peNKhUKpW6V0uQKkwPDdA6utPNUgTqZZEwYVmEwDzW53PQNSybNTepLzpUKpVaW82Vfj3KqUPdRezcUVpGsz1eV5ayZdWmUG3Lwi9uvCpLJ37ww92mg1ymEpZF/J5YoRf/hTKkA11Lh1lJfXGhUqnUqdSSjBWqQ3agm4wxzlF6oLYJ3aVeWjlwxGsXjikHZpFyu8y+Abq2sKykvohQqVTq1GtJuoTpthorQJvG6D5PPVCLLIZqZ4CeUmAWqXcs4+tPdwadBEqU+mJBpVKp1OZakr7Xz32H11I/dBGJk2dqyIEi3bLa0sqBI7tdwrJIHd+osccybJ9P4eG97apDc+qLAJVKpVKH1RLl3IFuEmPcw3ZMqZpy3NJz3z/ZOMJR8zehli5zk7YOdIlSn+ypVCqVOm6tQS4d6CaMe3Sj/90WAnQtf9FQQ/Ilhmbdw3vbqR/CIKlP4lQqlUpNW0tVQoDWjbXYsNZAvVzLX0QkzsrT3ANzyVKfpKlUKpVaRkV4PvnHvNGbT4Yydx2rJVAvp34AQ8SYY7Ydg3BSn4SpVCqVWkdFWH3yU9ewXHKgLipAM5ZRttQnVyqVSqVOoyK8pu5zn7Ds6mCXEqizDtChVn8SmNNJfRKlUqlUKvXpfYTqkGKMe7i+Ti6yCtC+W6GMte0Khkl9cqRSqVQq1acirLFmo3O+Q2LyAB1qBSdd5rhSn/yoVCqVSg1ZEcaYs9E5LUiMHqDHGsvwPSYH6naQXW9gk1rqkxuVSqVSqTFr7krIE13nnkMdo44by9Lhk2cab6QyVKixDJ9jcg3MIvP3UP93//4/iojIX/zVX47+5/bdBzr1SYtKpVKp1Byrrxj7QP/JH/6xiIj8l//8n2YfyzlMm8a88+HYd0gM3oGOGZhdf14ubKFZROTLL+6leDhOqU9GVCqVSqXWVmP0r1We0DNGSWE6xDZ3XeanQ3aogwTovkG3prEMJbfQnMNJhEqlUqnUqdWY9IxRapgWGWfcw3ac+vyQHT56BegxW+yldZlFuofmLz79zeiPScnhJEKlUqlU6tRqjAit8sSzzx2ZfazGMC0ybOeOMeanvQL02GG45C6zSH6hWZfDSYRKpVKp1KnVmPSM0TVMi5QXqId0nkONe1gXEYYc0K4hMIu4u8wi3UPzzu9+KyIiv/hf/zvQo3N7eG87+UmESqVSqdSp1WfWxw+lf/BPfyAiIqvPf9v6eT1M65559vDc70vrTpvGbOq6jls6fPLMbugVjTWMZYj0m2duC80iIpf+9hciEudJ+uXW7eQnESqVSqVSp1Zj7MKhcsrmP/uD2ce6hmmR+UBdepgWGX/njkef3Zel575/crftoBB/YAmBWWS80CwSNzgrdKCpVCqVSo1fY3SgFVuQFiFMi4w3QbEwwjG1LrNI2EWAZmhWLv3tL5I8+ehAU6lUKpUavy6tPCvLB74V9Zr/1a9vL4RoxRWmRfxGPWoI0yLhutNzHegu/6Pvg8hVrNCspHiyPfr8M9l98EXykwiVSqVSqVOrz6wfk0effza7JscK03q+IUw3GzLGsfTc90/uhh6szlHInTNcgVkkj9CsLB/4Fh1oKpVKpVITVLMDnWuYFhm2CLHEHT1cuuThuRGOmsYyRMbZOcMmdWgWefLCNF+sdKCpVCqVSo1fXR3oFEFaJE6YFqmnOy3SPGmxMMJRa2gOsQhQ0QOzSPrQLOJ+YdKBplKpVCo1fnV1oFN3pUUW35XvOuoxpUWISu99oHMWOzSnfBK4Xmx0oKlUKpVKzad27UCnCtMiw+ampximRRr2gc7dFBYBKl1ebHSgqVQqlUpNX4d0oEsN0yLTWYRo3YUjR6Fvn11TaNY/TgeaSqVSqdT0dfngobnret8O9JTCtEg5gTrrAD2lRYBKiLd79I8/uv9J8pMIlUqlUqlTq0srz1qv80OaYrZjY2ER4rzsAnSMeWaR/EOz6+M+x+roQFOpVCqVGr+aHWibEkc8RMYL0yLljHpkEaCntHOGEmpEo/XPoQNNpVKpVGr06upAu5Q44iEy3R09kgXoKS0CVEK9KHyCs0IHmkqlUqnU+NWnA20TKh+kCNMi01mEGC1AT20RoC7EjFOX0Dz3Z9OBplKpVCo1eu3agbYJNdY5lTAtEi/7jRqgp7gIUIk1otGGDjSVSqVSqfFr3w60S6kjHkptixCDB+gpLgJUUoxotD4mOtBUKpVKpUavITrQNqWPeIjUsQgxSICe4iJAJcfQrKMDTaVSqVRq/Bq6A21TW5gWKWcRYu8APcVFgErTbFHsEY02dKCpVCqVSo1fx+pAuwy5VXguYVqknEWI3gF6yosAldy7zTZ0oKlUKpVKjV9jdKBtQuaTqYVpEf/s6RWgv/r17cktAlRKDM06OtBUKpVKpcavsTvQNjWMeCgxFyH6ZFGvAP0nf/jHwRcBbt/dkqvXrosIoXlMdKCpVCqVSo1fU3WgXWoM02dOvyprL6w7j+s7N/0Xf/WXrY9hufUIsXebu4bm7btbc7+/eu16VsG5z2xQzsFZyeEkQqVSqVTq1Gpu9LVY+rx028fV58yvY348JpUfr167LmdOvzr3OT1Q65lUD9N6hjXDdFPDWOcVoM0/zOQTmlW3WcklPNfUbbbJ4SRCpVKpVOrU6nIGIxw2ffJN15Ady/7vHFvIl3qg7hqmRZq707r/D2VDQkIcuLElAAAAAElFTkSuQmCC", "out": "data:image/png;base64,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" } } };

  // src/kit.js
  var LV = [-0.55, -0.83];
  var rgb = (h) => parseInt(h.slice(1), 16);
  var css = (c) => "#" + c.toString(16).padStart(6, "0");
  var step3 = (v) => v > 0.35 ? 2 : v > -0.35 ? 1 : 0;
  var dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function pick(r, t, x, y) {
    t = clamp01(t) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))];
  }
  var mixc = (a, b, t) => Math.round((a >> 16) + ((b >> 16) - (a >> 16)) * t) << 16 | Math.round((a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t) << 8 | Math.round((a & 255) + ((b & 255) - (a & 255)) * t);
  var darker = (c) => mixc(c, 197385, 0.45);
  function offColour(c, rim) {
    let r = (c >> 16) * 0.42 + 3, g = (c >> 8 & 255) * 0.46 + 5, b = (c & 255) * 0.56 + 12;
    if (rim) {
      const [sr, sg, sb, t] = rim === 2 ? [150, 172, 212, 0.55] : [86, 100, 132, 0.35];
      r += (sr - r) * t;
      g += (sg - g) * t;
      b += (sb - b) * t;
    }
    const a = 110 / 255;
    r = r * (1 - a) + 3 * a;
    g = g * (1 - a) + 3 * a;
    b = b * (1 - a) + 9 * a;
    return Math.round(r) << 16 | Math.round(g) << 8 | Math.round(b);
  }
  var GLYPHS = "A010101111101101B110101110101110C011100100100011D110101101101110E111100110100111F111100110100100G011100101101011H101101111101101I111010010010111J001001001101010K101101110101101L100100100100111M101111111101101N110101101101101O010101101101010P110101110100100Q010101101110011R110101110101101S011100010001110T111010010010010U101101101101111V101101101101010W101101111111101X101101010101101Y101101010010010Z1110010101001110111101101101111101011001001011121100010101001113110001010001110410110111100100151111001100011106011100110101010711100101001001081110101111010119010101011001110-000000111000000.000000000000010:000010000010000/001001010100100%101001010100101+000010111010000>100010001010100";
  var FONT = {};
  for (let i = 0; i < GLYPHS.length; i += 16) FONT[GLYPHS[i]] = GLYPHS.slice(i + 1, i + 16);
  var textWidth = (s) => s.length ? s.length * 4 - 1 : 0;
  function glyphs(s, x, y, put, sc = 1) {
    for (let k = 0; k < s.length; k++) {
      const g = FONT[s[k].toUpperCase()];
      if (!g) continue;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === "1") for (let b = 0; b < sc; b++) for (let a = 0; a < sc; a++) put(x + (k * 4 + i) * sc + a, y + j * sc + b);
    }
  }
  var sdBox = (x0, y0, w, h, r) => {
    const cx = x0 + w / 2, cy = y0 + h / 2, hx = w / 2, hy = h / 2;
    return (x, y) => {
      const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
    };
  };
  var sdCircle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;
  function grad(sd, x, y) {
    const gx = sd(x + 0.5, y) - sd(x - 0.5, y), gy = sd(x, y + 0.5) - sd(x, y - 0.5), l = Math.hypot(gx, gy) || 1;
    return [gx / l, gy / l];
  }
  function painter(w, h, glassAt) {
    const n = w * h, col = new Int32Array(n).fill(-1), rim = new Uint8Array(n), sol = new Uint8Array(n);
    const ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
    return {
      w,
      h,
      col,
      rim,
      sol,
      set(x, y, c, s = 1, rm = 0) {
        x = Math.floor(x);
        y = Math.floor(y);
        if (!ok(x, y)) return;
        const i = y * w + x;
        col[i] = c;
        sol[i] = s;
        rim[i] = rm;
      },
      get(x, y) {
        x = Math.floor(x);
        y = Math.floor(y);
        return ok(x, y) ? col[y * w + x] : -1;
      },
      /** A cast shadow pixel: every other pixel, darkening what is painted or laying the hull's dark tone on the frame (never on glass). */
      shadow(x, y, c) {
        x = Math.floor(x);
        y = Math.floor(y);
        if (!ok(x, y) || x + y & 1) return;
        const i = y * w + x;
        if (col[i] >= 0) {
          if (!(sol[i] & 8)) {
            col[i] = darker(col[i]);
            sol[i] |= 8;
          }
        } else if (!glassAt || !glassAt(x, y)) {
          col[i] = c;
          sol[i] = 8;
        }
      }
    };
  }
  function toCanvases(env, P, only) {
    const out = [];
    for (const off of only === "on" ? [false] : [false, true]) {
      const c = env.createCanvas(P.w, P.h), x = c.getContext("2d"), im = env.createImageData(P.w, P.h), d = im.data;
      for (let i = 0; i < P.col.length; i++) {
        const v = P.col[i];
        if (v < 0) continue;
        const q = off ? offColour(v, P.rim[i]) : v;
        d[i * 4] = q >> 16;
        d[i * 4 + 1] = q >> 8 & 255;
        d[i * 4 + 2] = q & 255;
        d[i * 4 + 3] = 255;
      }
      x.putImageData(im, 0, 0);
      out.push(c);
    }
    return { on: out[0], off: out[1] || out[0] };
  }
  function styleOf(k) {
    const s = KIT_STYLE[k] || KIT_STYLE.cockpit1, r = (a) => a.map(rgb);
    const H_ = r(s.H), FR = r(s.FR), S = r(s.S), M = [H_[0], H_[2], H_[3], H_[4], H_[5], H_[6], FR[3]];
    const ramp3 = { H: H_, FR, S, M };
    return { ...s, H: H_, FR, S, body: ramp3[s.body], bez: ramp3[s.bez], knobR: ramp3[s.knob], PH: PHOS[s.ph].map(rgb), PHc: PHOS[s.ph], paintC: rgb(s.paint) };
  }
  function createKit(env, labels = {}, opts = {}) {
    let st = styleOf("cockpit1");
    const L = (k, d) => labels[k] ? String(labels[k]).toUpperCase().slice(0, 6) : d;
    const sprite2 = (w, h, fn, only) => {
      const P = painter(w, h, null);
      fn(P);
      return toCanvases(env, P, only);
    };
    function slab(P, x0, y0, w, h, R, o = {}) {
      const r = o.r ?? 3, bev = o.bev ?? 2, sd = o.sd || sdBox(x0, y0, w, h, r), sh = o.shadow ?? 3, fa = o.fa ?? 2, fb = o.fb ?? 4, t0 = o.t0 ?? 0.8, t1 = o.t1 ?? 0.25;
      const face = R.slice(fa, fb + 1);
      for (let y = y0 - 1; y < y0 + h + sh + 1; y++) for (let x = x0 - 1; x < x0 + w + sh + 1; x++) {
        const cx = x + 0.5, cy = y + 0.5, s = sd(cx, cy);
        if (s > 0) {
          if (sh) {
            for (let k = 1; k <= sh; k++) if (sd(cx - k * 0.66, cy - k) <= 0) {
              P.shadow(x, y, st.H[1]);
              break;
            }
          }
          continue;
        }
        const d = -s;
        if (d < 1) P.set(x, y, R[0]);
        else if (d < 1 + bev) {
          const g = grad(sd, cx, cy), k = step3(g[0] * LV[0] + g[1] * LV[1]);
          P.set(x, y, R[[2, 4, 6][k]], 1, k);
        } else if (d < 2 + bev && o.seam !== false) P.set(x, y, R[1]);
        else {
          const u = (y - y0) / h;
          P.set(x, y, o.fill ? o.fill(x, y) : pick(face, u < 0.16 ? 0.5 + (0.16 - u) * 2.6 * (t0 - 0.5) / 0.4 : u > 0.78 ? 0.5 - (u - 0.78) * 2.2 * (0.5 - t1) / 0.5 : 0.5, x, y));
        }
      }
      if (o.wear !== false) {
        const r2 = mulberry(x0 * 131 + y0 * 7 + 1);
        for (let k = 0; k < w * h / 160; k++) {
          const x = x0 + 4 + (r2() * (w - 8) | 0), y = y0 + 4 + (r2() * (h - 8) | 0);
          if (sd(x + 0.5, y + 0.5) < -4 && P.get(x, y) >= 0) {
            P.set(x, y, R[r2() < 0.4 ? 4 : 1]);
            if (r2() < 0.4) P.set(x + 1, y, R[1]);
          }
        }
      }
    }
    function well(P, sd, x0, y0, w, h, R, glass, o = {}) {
      const ring2 = o.ring ?? 3;
      for (let y = y0 - ring2; y < y0 + h + ring2; y++) for (let x = x0 - ring2; x < x0 + w + ring2; x++) {
        const cx = x + 0.5, cy = y + 0.5, s = sd(cx, cy);
        if (s <= 0) {
          P.set(x, y, glass(x, y, -s), 2);
          continue;
        }
        if (s < 1) P.set(x, y, R[0]);
        else if (s < ring2) {
          const g = grad(sd, cx, cy), k = step3(-(g[0] * LV[0] + g[1] * LV[1]));
          P.set(x, y, [R[1], R[3], R[5]][k], 1, k);
        }
      }
    }
    function ring(P, cx, cy, r0, r1, R, o = {}) {
      const sh = o.shadow ?? 2;
      for (let y = Math.floor(cy - r1 - 1); y <= cy + r1 + sh + 1; y++) for (let x = Math.floor(cx - r1 - 1); x <= cx + r1 + sh + 1; x++) {
        const px = x + 0.5 - cx, py = y + 0.5 - cy, d = Math.hypot(px, py);
        if (d > r1) {
          if (sh) {
            for (let k = 1; k <= sh; k++) if (Math.hypot(px - k * 0.66, py - k) <= r1) {
              P.shadow(x, y, st.H[1]);
              break;
            }
          }
          continue;
        }
        if (d < r0) continue;
        if (d > r1 - 1) {
          P.set(x, y, R[0]);
          continue;
        }
        if (d < r0 + 0.7) {
          P.set(x, y, R[1]);
          continue;
        }
        const u = (d - r0) / (r1 - r0), nx = px / d * -Math.cos(Math.PI * u), ny = py / d * -Math.cos(Math.PI * u), lit = nx * LV[0] + ny * LV[1];
        P.set(x, y, pick(R.slice(1), 0.5 + 0.62 * lit, x, y), 1, step3(lit * 1.4));
      }
    }
    function dome(P, cx, cy, r, R, o = {}) {
      for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const px = x + 0.5 - cx, py = y + 0.5 - cy, d = Math.hypot(px, py);
        if (d > r) continue;
        if (d > r - 0.9 && o.outline !== false) {
          P.set(x, y, R[0]);
          continue;
        }
        const lit = (px * LV[0] + py * LV[1]) / r;
        P.set(x, y, pick(R.slice(1), 0.45 + 0.7 * lit, x, y), 1, step3(lit * 1.5));
      }
    }
    function hexBolt(P, x, y) {
      const S = st.bolt === "hex" ? st.bez === st.S ? st.S : st.S : st.S;
      P.set(x - 1, y - 1, S[5]);
      P.set(x, y - 1, S[4]);
      P.set(x + 1, y - 1, S[3]);
      P.set(x - 1, y, S[4]);
      P.set(x, y, S[2]);
      P.set(x + 1, y, S[2]);
      P.set(x - 1, y + 1, S[3]);
      P.set(x, y + 1, S[2]);
      P.set(x + 1, y + 1, S[1]);
      P.shadow(x + 2, y + 1, st.H[0]);
      P.shadow(x + 1, y + 2, st.H[0]);
      P.shadow(x + 2, y + 2, st.H[0]);
    }
    function rivet(P, x, y) {
      const F = st.FR;
      P.set(x + 1, y, F[0]);
      P.set(x + 1, y + 1, F[0]);
      P.set(x, y + 1, F[0]);
      P.set(x, y, F[2]);
      P.set(x - 1, y, F[4]);
      P.set(x, y - 1, F[4]);
      P.set(x - 1, y - 1, F[6]);
    }
    const bolt = (P, x, y) => st.bolt === "rivet" ? rivet(P, x, y) : hexBolt(P, x, y);
    function label(P, s, x, y, c = st.paintC, sh = st.body[0]) {
      glyphs(s, x + 1, y + 1, (a, b) => {
        if (P.get(a, b) !== c) P.set(a, b, sh);
      });
      glyphs(s, x, y, (a, b) => P.set(a, b, c));
    }
    const labelC = (P, s, cx, y, c, sh) => label(P, s, Math.round(cx - textWidth(s) / 2), y, c, sh);
    function lampSocket(P, x, y, key, n = 4) {
      const S = st.bez;
      for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) {
        const edge = i < 0 || j < 0 || i >= n || j >= n, corner = (i === -1 || i === n) && (j === -1 || j === n);
        if (corner) continue;
        if (edge) P.set(x + i, y + j, j < 0 || i < 0 ? S[5] : S[1], 1, j < 0 || i < 0 ? 2 : 0);
        else if ((i === 0 || i === n - 1) && (j === 0 || j === n - 1)) P.set(x + i, y + j, S[0]);
        else P.set(x + i, y + j, i === 1 && j === 1 ? mixc(rgb(LAMP[key][0]), 16777215, 0.18) : rgb(LAMP[key][0]), 2);
      }
      P.shadow(x + n + 1, y + n, st.H[0]);
      P.shadow(x + n, y + n + 1, st.H[0]);
    }
    const lampLit = {};
    function litLamp(key, n = 4) {
      const id = key + n;
      return lampLit[id] || (lampLit[id] = sprite2(n, n, (P) => {
        const L2 = LAMP[key].map(rgb);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          if ((i === 0 || i === n - 1) && (j === 0 || j === n - 1)) continue;
          P.set(i, j, i === 1 && j === 1 || n > 4 && i <= 2 && j <= 2 && i + j < 4 ? L2[2] : i === n - 1 || j === n - 1 ? mixc(L2[1], L2[0], 0.35) : L2[1]);
        }
      }, "on").on);
    }
    const deadGlass = (x0, y0, w, h) => (x, y) => {
      const t = 1 - ((x - x0) / w + (y - y0) / h) / 2;
      return pick([263430, rgbMix(st.PH[0], 263430, 0.4), st.PH[0], st.PH[1]], t * 0.55, x, y);
    };
    const rgbMix = mixc;
    function glare(P, x0, y0, w, h, inside, c = 6976644) {
      const L2 = Math.min(w, h), k0 = Math.round(L2 * 0.3);
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
        if (!inside(x, y)) continue;
        const k = x - x0 + (y - y0), u = x - x0 - (y - y0);
        if ((k === k0 || k === k0 + 1 || k === k0 + 4) && Math.abs(u) < k0 * 0.55 && !(x + y & 1)) P.set(x, y, k === k0 + 4 ? mixc(c, 0, 0.4) : c, 2);
      }
    }
    const glareSprite = (w, h, inside) => sprite2(w, h, (P) => glare(P, 0, 0, w, h, inside), "on").on;
    function toggleSprites(big) {
      const up = big ? 9 : 5, dn = big ? 6 : 3, bw = big ? 3 : 2, w = 7, h = up + dn + 5, ox = 3, oy = up + 2, n = 5, S = st.S;
      const strip = sprite2(w * n, h, (P) => {
        for (let f = 0; f < n; f++) {
          const a = f / (n - 1) * 2 - 1, len = a > 0 ? a * up : a * dn, x0 = f * w + ox - (bw >> 1), tip = Math.round(oy - len);
          const y0 = Math.min(oy, tip), y1 = Math.max(oy, tip);
          for (let y = y0; y <= y1; y++) for (let i = 0; i < bw; i++) P.set(x0 + i, y, i === 0 ? S[6] : i === bw - 1 ? S[2] : S[4]);
          for (let y = y0; y <= y1; y++) P.set(x0 + bw, y + 1, S[0]);
          const bx = f * w + ox, by = tip;
          for (let j = -1; j <= 1; j++) for (let i = -1 - (big ? 1 : 0) + (bw === 2 ? 0 : 0); i <= 1; i++) P.set(bx + i, by + j, j < 0 || i < 0 ? S[6] : j > 0 && i > 0 ? S[2] : S[4]);
          P.set(bx - 1, by - 1, S[5]);
          P.set(bx + 2, by + 1, S[0]);
          P.set(bx + 1, by + 2, S[0]);
        }
      });
      return { ...strip, w, h, ox, oy, n };
    }
    function guardSprites(gw, gh, colours, striped) {
      const n = 6, up = Math.ceil(gh * 0.45) + 2, w = gw + 2, h = gh + up + 3, hy = up;
      const [dk, md, lt] = colours.map(rgb), S = st.S;
      const strip = sprite2(w * n, h, (P) => {
        for (let f = 0; f < n; f++) {
          const th = f / (n - 1) * 1.95, hp = Math.round(gh * Math.cos(th)), x0 = f * w + 1;
          if (hp > 0) {
            for (let j = 0; j < hp; j++) for (let i = 0; i < gw; i++) {
              const side = i === 0 || i === gw - 1, bot = j === hp - 1;
              let c = striped ? i + j + f >> 2 & 1 ? dk : j < 2 ? lt : md : j === 0 ? lt : bot ? dk : md;
              if (side) c = i === 0 ? striped ? mixc(md, 16777215, 0.15) : lt : dk;
              if (bot) c = mixc(c, 0, 0.45);
              if (th > 0.7 && !side && !bot && !striped) c = mixc(c, lt, 0.4);
              P.set(x0 + i, hy + 2 + j, c);
            }
            for (let i = 1; i <= gw; i++) P.set(x0 + i, hy + 2 + hp, st.H[0]);
          } else if (hp < 0) {
            for (let j = hp; j < 0; j++) for (let i = 0; i < gw; i++) {
              let c = striped ? i - j >> 2 & 1 ? mixc(dk, 0, 0.3) : mixc(md, 0, 0.5) : mixc(md, 0, 0.5);
              if (j === hp) c = lt;
              else if (i === 0) c = mixc(md, 0, 0.25);
              else if (i === gw - 1 || j === hp + 1) c = mixc(dk, 0, 0.5);
              P.set(x0 + i, hy + 1 + j, c);
            }
          }
          for (let i = -1; i <= gw; i++) {
            P.set(x0 + i, hy, S[i < gw / 2 ? 6 : 4]);
            P.set(x0 + i, hy + 1, S[2]);
          }
        }
      });
      return { ...strip, w, h, ox: 1, oy: hy, n };
    }
    function knobSprites(r) {
      const n = 32, sz = r * 2 + 3, c = r + 1, R = st.knobR, white = 15790312;
      const strip = sprite2(sz * n, sz, (P) => {
        for (let f = 0; f < n; f++) {
          const a = f / n * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), ox = f * sz;
          for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) {
            const px = x + 0.5 - c, py = y + 0.5 - c, along = px * ca + py * sa, across = -px * sa + py * ca, d = Math.hypot(px, py);
            const hw = 1.9 - Math.max(0, along) / r * 0.9, inBar = Math.abs(across) <= hw && along >= -r * 0.75 && along <= r, inHub = d <= r * 0.62;
            if (!inBar && !inHub) continue;
            const lit = inBar && !inHub ? across / hw * (-sa * LV[0] + ca * LV[1]) * 0.9 : (px * LV[0] + py * LV[1]) / r;
            let col = pick(R.slice(1, 6), 0.45 + 0.6 * lit, x, y);
            if (inBar && Math.abs(across) > hw - 0.8 || !inBar && d > r * 0.62 - 0.8) col = R[0];
            if (Math.abs(across) < 0.55 && along > r * 0.15 && along < r - 0.5) col = white;
            P.set(ox + x, y, col);
          }
        }
      });
      return { ...strip, w: sz, h: sz, ox: c, oy: c, n };
    }
    function needleSprites(len, col, hubR) {
      const n = 48, c = len + 2, sz = c * 2 + 1, nc = rgb(col), S = st.S;
      const strip = sprite2(sz * n, sz, (P) => {
        for (let f = 0; f < n; f++) {
          const a = f / n * Math.PI * 2, ox = f * sz, pts = [];
          for (let s = 0; s <= len * 2; s++) {
            const t = s / 2;
            pts.push([Math.round(c + Math.cos(a) * t), Math.round(c + Math.sin(a) * t)]);
          }
          for (const [x, y] of pts) if (P.get(ox + x + 1, y + 1) < 0) P.set(ox + x + 1, y + 1, 657414);
          for (const [x, y] of pts) P.set(ox + x, y, nc);
          if (hubR) {
            P.set(ox + c, c, S[5]);
            P.set(ox + c + 1, c, S[3]);
            P.set(ox + c, c + 1, S[3]);
            P.set(ox + c + 1, c + 1, S[1]);
          } else P.set(ox + c, c, S[5]);
        }
      });
      return { ...strip, w: sz, h: sz, ox: c, oy: c, n };
    }
    function stickSprites(w, h, base) {
      const n = 9, S = st.S, R = st.knobR;
      const strip = sprite2(w * n, h, (P) => {
        for (let f = 0; f < n; f++) {
          const lean = f / (n - 1) * 2 - 1, ox = f * w, bx = w / 2, tx = w / 2 + lean * 6, ty = 15;
          for (let y = ty; y <= base; y++) {
            const t = (y - ty) / (base - ty), x = Math.round(tx + (bx - tx) * t);
            P.set(ox + x - 1, y, S[6]);
            P.set(ox + x, y, S[4]);
            P.set(ox + x + 1, y, S[2]);
            P.set(ox + x + 2, y, S[0]);
          }
          const gx = Math.round(tx) - 4, gy = 1;
          for (let j = 0; j < 16; j++) for (let i = 0; i < 9; i++) {
            if ((j === 0 || j === 15) && (i === 0 || i === 8)) continue;
            const e = i === 0 || i === 8 || j === 0 || j === 15, lit = (4 - i) / 4 * 0.7 - j / 30;
            let c = e ? R[0] : pick(R.slice(1, 6), 0.35 + lit * 0.5, i, j);
            if (!e && j > 6 && j % 3 === 0) c = R[1];
            P.set(ox + gx + i, gy + j, c);
          }
          P.set(ox + gx + 2, gy + 1, 16728112);
          P.set(ox + gx + 3, gy + 1, 12591120);
          P.set(ox + gx + 2, gy + 2, 9441288);
          P.set(ox + gx + 6, gy + 1, S[6]);
          P.set(ox + gx + 6, gy + 2, S[3]);
          for (let j = 1; j <= 16; j++) if (P.get(ox + gx + 9, gy + j) < 0) P.set(ox + gx + 9, gy + j, 328710);
        }
      });
      return { ...strip, w, h, n };
    }
    function handleSprite(hw) {
      const R = st.knobR, S = st.S;
      return sprite2(hw + 1, 9, (P) => {
        for (let j = 0; j < 6; j++) for (let i = 0; i < hw; i++) {
          if ((j === 0 || j === 5) && (i === 0 || i === hw - 1)) continue;
          const e = i === 0 || i === hw - 1 || j === 0 || j === 5;
          P.set(i, j, e ? R[0] : j === 1 ? R[6] : j === 2 ? R[5] : j === 4 ? R[2] : pick(R.slice(2, 5), 0.6 - i / hw * 0.4, i, j));
        }
        P.set(1, 1, S[6]);
        for (let i = 1; i <= hw; i++) P.set(i, 6, 328710);
        const m = hw >> 1;
        for (let j = 6; j < 9; j++) {
          P.set(m - 1, j, S[5]);
          P.set(m, j, S[2]);
        }
      });
    }
    function annSprite(text, tw, th, lvl) {
      const ramp3 = (lvl === 2 ? ["#7a140c", "#c42618", "#ff3a2a", "#ff7a60"] : ["#8a4a08", "#d08010", "#ffb030", "#ffd880"]).map(rgb), ink = lvl === 2 ? 2754052 : 3807748;
      return sprite2(tw, th, (P) => {
        for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) {
          const t = 1 - Math.hypot((i - tw / 2) / (tw / 2), (j - th / 2) / (th / 2)) * 0.75;
          P.set(i, j, j === 0 ? ramp3[3] : pick(ramp3, t, i, j));
        }
        glyphs(text, Math.round((tw - textWidth(text)) / 2), 2, (a, b) => P.set(a, b, ink));
      }, "on").on;
    }
    const B = {};
    const at = (s, dx, dy) => [s.x + dx, s.y + dy];
    function blank(P, s) {
      const R = st.body;
      slab(P, s.x, s.y, s.w, s.h, R, { r: 3, fa: 1, fb: 3, t0: 0.6, t1: 0.2 });
      for (let y = s.y + 6; y < s.y + s.h - 6; y += 4) for (let x = s.x + 6; x < s.x + s.w - 6; x++) if ((x + y >> 1) % 7 === 0) P.set(x, y, R[1]);
      if (s.w > 14 && s.h > 14) {
        bolt(P, s.x + 4, s.y + 4);
        bolt(P, s.x + s.w - 5, s.y + 4);
        bolt(P, s.x + 4, s.y + s.h - 5);
        bolt(P, s.x + s.w - 5, s.y + s.h - 5);
      }
    }
    B.console = (P, s) => {
      const R = st.body;
      slab(P, s.x, s.y, s.w, s.h + 6, R, { r: 4, fa: 1, fb: 4, t0: 0.85, t1: 0.15 });
      for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 5, st.FR[4]);
      for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 6, st.FR[1]);
      if (st.rivets) for (let x = s.x + 10; x < s.x + s.w - 8; x += 10) rivet(P, x, s.y + 10);
      const foot = st.name === "luxury" ? [16178320, 11569208, 5914648] : st.name === "civilian" ? [15659766, 10134190, 3817288] : null;
      if (opts.foot !== false) for (let x = s.x + 6; x < s.x + s.w - 6; x++) for (let k = 0; k < 3; k++) {
        const y = 296 + k;
        P.set(x, y, foot ? foot[k] : (x + y >> 1) % 2 ? st.name === "military" ? 10493976 : 15249440 : st.H[0]);
      }
      return null;
    };
    B.grille = (P, s) => {
      const R = st.body;
      slab(P, s.x, s.y, s.w, s.h, R, { r: 3 });
      for (let y = s.y + 8; y < s.y + s.h - 6; y += 4) for (let x = s.x + 6; x < s.x + s.w - 6; x++) {
        P.set(x, y, R[0]);
        P.set(x, y + 1, R[5]);
      }
      bolt(P, s.x + 4, s.y + 4);
      bolt(P, s.x + s.w - 5, s.y + 4);
      return null;
    };
    B.mfd = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, sx = x + 7, sy = y + 6, sw = w - 14, sh = 46;
      slab(P, x, y, w, h, R, { r: 4 });
      const sd = sdBox(sx, sy, sw, sh, 2);
      well(P, sd, sx, sy, sw, sh, R, deadGlass(sx, sy, sw, sh));
      glare(P, sx, sy, sw, sh, (a, b) => sd(a + 0.5, b + 0.5) <= 0);
      for (const [bx, by] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) bolt(P, bx, by);
      const pre = s.id === "target" ? "targetBtn" : "ownBtn";
      for (let k = 0; k < 5; k++) {
        const bx = x + 10 + k * 13, by = y + 57;
        slab(P, bx, by, 10, 8, st.bez, { r: 2, bev: 1, shadow: 2, seam: false, wear: false, fa: 3, fb: 5 });
        for (let i = 3; i < 7; i++) P.set(bx + i, by + 4, st.bez[1]);
        o.ctl.push({ id: pre + k, kind: "button", x: bx, y: by, w: 10, h: 8 });
      }
      if (st.hood) slab(P, x - 1, y - 5, w + 2, 9, R, { r: 2, t0: 0.7, t1: 0.4 });
      const id = s.id === "target" ? "target" : "ownship";
      o.scr.push({ id, x: sx, y: sy, w: sw, h: sh });
      o.glass.push({ id, x: sx, y: sy, w: sw, h: sh, round: false });
      return { t: "mfd", cx: sx + sw / 2, cy: sy + sh / 2, rad: 30, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: id };
    };
    B.radar = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, cx = x + 40, cy = y + 38;
      slab(P, x, y, w, h, R, { r: 7 });
      for (const [bx, by] of [[x + 5, y + 5], [x + w - 6, y + 5], [x + 5, y + h - 6], [x + w - 6, y + h - 6]]) bolt(P, bx, by);
      ring(P, cx, cy, 30, 35.5, st.bez);
      const sd = sdCircle(cx, cy, 30);
      for (let j = -30; j < 30; j++) for (let i = -30; i < 30; i++) {
        const X = cx + i, Y = cy + j;
        if (sd(X + 0.5, Y + 0.5) <= 0) P.set(X, Y, deadGlass(cx - 30, cy - 30, 60, 60)(X, Y), 2);
      }
      glare(P, cx - 30, cy - 30, 60, 60, (a, b) => sd(a + 0.5, b + 0.5) <= -1);
      o.scr.push({ id: "radar", x: cx - 30, y: cy - 30, w: 60, h: 60, round: true });
      o.glass.push({ id: "radar", x: cx - 30, y: cy - 30, w: 60, h: 60, round: true });
      return { t: "radar", cx, cy, rad: 32, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: "radar" };
    };
    B.range = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, kx = x + 13, ky = y + 17;
      slab(P, x, y, w, h, R, { r: 3 });
      labelC(P, L("long", "LONG"), kx, y + 3);
      labelC(P, L("short", "SHORT"), kx, y + 27);
      ring(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
      P.set(kx, ky - 9, st.paintC);
      P.set(kx, ky + 8, st.paintC);
      o.ctl.push({ id: "range", kind: "knob", n: 2, x: x + 2, y: y + 2, w: w - 4, h: h - 4 });
      o.parts.push({ k: "knob", key: "range", x: kx, y: ky, spr: "knob6", ang: [90, -90] });
      return null;
    };
    B.stick = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, bx = x + 13, by = y + 50;
      slab(P, x, y + 36, w, h - 36, R, { r: 3 });
      for (let j = -7; j <= 7; j++) for (let i = -11; i <= 11; i++) {
        const d = Math.hypot(i / 11, j / 7);
        if (d > 1) continue;
        P.set(bx + i, by + j, d > 0.88 ? st.H[0] : Math.round(d * 6) & 1 ? st.H[2] : st.H[4]);
      }
      bolt(P, x + 3, y + h - 4);
      bolt(P, x + w - 4, y + h - 4);
      o.ctl.push({ id: "stick", kind: "stick", x: x + 2, y: y + 6, w: w - 4, h: h - 8, cx: bx, cy: by });
      o.parts.push({ k: "stick", x, y, base: by - y });
      return { t: "stick", cx: bx, cy: y + 40, rad: 14, kg: () => false };
    };
    B.switchbank = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s;
      slab(P, x, y, w, h, R, { r: 3 });
      ["PAUSE", "REFIT", "REPAIR"].forEach((t, i) => {
        const cx = x + 14 + i * 26, id = t.toLowerCase();
        labelC(P, L(id, t), cx, y + 10);
        for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(cx - 3 + k, y + 6 + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]);
        lampSocket(P, cx + 3, y + 4, id === "pause" ? "a" : id === "refit" ? "b" : "g");
        o.ctl.push({ id, kind: "toggle", x: x + 3 + i * 26, y: y + 2, w: 24, h: h - 4 });
        o.parts.push({ k: "toggle", key: id, x: cx - 3, y: y + 6, spr: "tog" });
        o.parts.push({ k: "lamp", key: id, x: cx + 3, y: y + 4, col: id === "pause" ? "a" : id === "refit" ? "b" : "g" });
      });
      return { t: "switchbank", cx: x + w / 2, cy: y + h / 2, rad: 12, kg: () => false };
    };
    function dial(P, cx, cy, r, a0, a1, o) {
      const face = rgb(st.face), tick = rgb(st.tick), red = rgb(st.red);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i + 0.5, j + 0.5);
        if (d <= r) P.set(cx + i, cy + j, st.printed ? pick([mixc(face, 0, 0.25), face, mixc(face, 16777215, 0.3)], 0.6 - (i + j) / (4 * r), cx + i, cy + j) : face, 2);
      }
      const n = 8;
      for (let k = 0; k <= n; k++) {
        const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180, c = k >= n - 1 ? red : tick;
        P.set(cx + Math.cos(a) * (r - 1.2), cy + Math.sin(a) * (r - 1.2), c, 2);
        if (k % 4 === 0) P.set(cx + Math.cos(a) * (r - 2.4), cy + Math.sin(a) * (r - 2.4), c, 2);
      }
      ring(P, cx, cy, r + 0.3, r + 2.6, st.bez, { shadow: 1 });
      return { cx, cy, r };
    }
    B.power = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, v = s.v;
      slab(P, x, y, w, h, R, { r: 3 });
      const gx = v ? x + 8 : x + 4, gy = v ? y + 5 : y + 4, gw = 14, gh = 15, nx = gx + 7, ny = gy + 8;
      label(P, "PWR", v ? x + 11 : x + 5, v ? y + 25 : y + 21);
      for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) if (Math.abs(j) + Math.abs(k) < 4) P.set(nx + k, ny + j, j < 0 || k < 0 ? st.S[5] : st.S[2]);
      const lx = v ? x + 5 : x + 21, ly = v ? y + 25 : y + 4, dc = v ? [x + 15, y + 40] : [x + 30, y + 16], dr = v ? 6 : 7;
      lampSocket(P, lx, ly, "g");
      const d = dial(P, dc[0], dc[1], dr, -225, 45);
      bolt(P, x + 3, y + 3);
      bolt(P, x + w - 4, y + h - 4);
      o.ctl.push({ id: "masterGuard", kind: "guard", x: gx, y: gy, w: gw, h: 7 }, { id: "master", kind: "toggle", x: gx, y: gy + 7, w: gw, h: gh - 7 });
      o.parts.push(
        { k: "toggle", key: "master", x: nx, y: ny, spr: "togBig" },
        { k: "guard", key: "masterGuard", x: gx, y: gy, spr: "guardPwr" },
        { k: "lamp", key: "core", x: lx, y: ly, col: "g" },
        { k: "needle", key: "core", x: d.cx, y: d.cy, spr: dr === 6 ? "ndl5" : "ndl6", a0: -225, a1: 45, r: d.r }
      );
      return { t: "power", cx: d.cx, cy: d.cy, rad: 12, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= dr };
    };
    B.nav = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, v = s.v, br = v ? 9 : 10, bx = v ? x + 15 : x + 14, by = v ? y + 14 : y + 14;
      slab(P, x, y, w, h, R, { r: 3 });
      ring(P, bx, by, br, br + 2.6, st.bez, { shadow: 1 });
      for (let j = -br; j < br; j++) for (let i = -br; i < br; i++) if (Math.hypot(i + 0.5, j + 0.5) <= br) P.set(bx + i, by + j, 658448, 2);
      const tp = v ? [x + 5, y + 28, 20, 6] : [x + 28, y + 6, w - 32, 7];
      const tsd = sdBox(tp[0], tp[1], tp[2], tp[3], 1);
      well(P, tsd, tp[0], tp[1], tp[2], tp[3], R, deadGlass(tp[0], tp[1], tp[2], tp[3]), { ring: 2 });
      const lamps = v ? [] : [[x + 28, y + 18, "g"], [x + 36, y + 18, "a"]];
      for (const [lx, ly, c] of lamps) lampSocket(P, lx, ly, c);
      if (!v) bolt(P, x + w - 5, y + h - 5);
      o.parts.push({ k: "ball", x: bx, y: by, r: br, tape: tp, lamps });
      return { t: "nav", cx: bx, cy: by, rad: 12, kg: (a, b) => Math.hypot(a + 0.5 - bx, b + 0.5 - by) <= br || tsd(a + 0.5, b + 0.5) <= 0 };
    };
    B.caution = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, tiles = [];
      slab(P, x, y, w, h, R, { r: 3 });
      for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
        const tx = x + 3 + i * 29, ty = y + 3 + j * 10, t = CAUTIONS[j * 4 + i];
        for (let b = -1; b <= 9; b++) for (let a = -1; a <= 28; a++) P.set(tx + a, ty + b, R[0]);
        for (let b = 0; b < 9; b++) for (let a = 0; a < 28; a++) P.set(tx + a, ty + b, b === 0 ? 2762274 : pick([920587, 1446671, 1972757], 0.55 - b / 18, tx + a, ty + b), 2);
        glyphs(t, tx + Math.round((28 - textWidth(t)) / 2), ty + 2, (a, b) => P.set(a, b, 6971474, 2));
        tiles.push({ t, x: tx, y: ty });
      }
      o.parts.push({ k: "caution", tiles });
      return { t: "caution", cx: x + w / 2, cy: y + h / 2, rad: 30, kg: (a, b) => a >= x + 3 && a < x + w - 3 && b >= y + 3 && b < y + h - 3 };
    };
    B.throttle = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, dc = [x + 11, y + 11];
      slab(P, x, y, w, h, R, { r: 3 });
      const d = dial(P, dc[0], dc[1], 6, -200, 20);
      const sx = x + 12, sy = y + 24, sl = 42, ssd = sdBox(sx, sy, 2, sl, 0);
      well(P, ssd, sx, sy, 2, sl, R, () => 263173, { ring: 2 });
      const notchY = [0, 1, 2, 3].map((i) => Math.round(y + 62 - i * 12));
      ["0", "S", "C", "F"].forEach((t, i) => {
        label(P, t, x + 3, notchY[i] - 2);
        for (let k = 7; k <= 9; k++) P.set(x + k, notchY[i], st.paintC);
      });
      o.ctl.push({ id: "throttle", kind: "lever", n: 4, x: x + 2, y: y + 20, w: w - 4, h: h - 22, notchY });
      o.parts.push({ k: "lever", key: "throttle", x: sx + 1, notchY }, { k: "needle", key: "rpm", x: d.cx, y: d.cy, spr: "ndl5", a0: -200, a1: 20, r: 6 });
      return { t: "throttle", cx: d.cx, cy: d.cy + 6, rad: 10, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= 6 };
    };
    B.cooling = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, tx = x + 4, ty = y + 5, th = h - 14;
      slab(P, x, y, w, h, R, { r: 3 });
      const sd = sdBox(tx, ty, 4, th, 1);
      well(P, sd, tx, ty, 4, th, R, (a, b) => a === tx ? 1054236 : 658962, { ring: 2 });
      label(P, "C", x + 4, y + h - 8);
      o.parts.push({ k: "tube", x: tx, y: ty, h: th });
      return { t: "cooling", cx: tx + 2, cy: ty + th / 2, rad: 8, x: tx, y: ty, h: th, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0 };
    };
    B.mining = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, lx = x + 9, ly = y + 5;
      slab(P, x, y, w, h, R, { r: 3 });
      lampSocket(P, lx, ly, "a", 6);
      for (let j = 0; j < 6; j += 2) for (let i = 0; i < 6; i++) if ((i + j) % 4 === 1) P.set(lx + i, ly + j, st.S[4]);
      labelC(P, L("mine", "MINE"), x + w / 2, y + 15);
      o.parts.push({ k: "lamp", key: "mining", x: lx, y: ly, col: "a", n: 6 });
      return { t: "mining", cx: lx + 3, cy: ly + 3, rad: 8, kg: (a, b) => a >= lx && a < lx + 6 && b >= ly && b < ly + 6 };
    };
    B.weapons = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, v = s.v;
      slab(P, x, y, w, h, R, { r: 3 });
      const gx = x + 3, gy = y + 6, nx = x + 9, ny = y + 13;
      label(P, "ARM", x + 4, y + 30);
      for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(nx + k, ny + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]);
      lampSocket(P, x + 7, y + 24, "r");
      const kx = v ? x + 22 : x + 23, ky = y + 20, lx = v ? x + 30 : x + 31;
      ring(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
      const names = ["GUN", "BEAM", "MSL", "ALL"], ang = [];
      names.forEach((t, i) => {
        const ly = y + 5 + i * 8;
        label(P, t, lx, ly);
        ang.push(Math.atan2(ly + 2 - ky, lx - 1 - kx) * 180 / Math.PI);
      });
      const gl = v ? [x + 6, y + 38, 36, 22] : [x + 50, y + 6, 36, 22];
      const sd = sdBox(gl[0], gl[1], gl[2], gl[3], 2);
      well(P, sd, gl[0], gl[1], gl[2], gl[3], R, deadGlass(...gl));
      glare(P, gl[0], gl[1], gl[2], gl[3], (a, b) => sd(a + 0.5, b + 0.5) <= 0);
      const lamps = [0, 1, 2].map((i) => [gl[0] + 3 + i * 12, v ? y + 64 : y + 32, ["gun", "beam", "msl"][i]]);
      for (const [ax, ay, t] of lamps) {
        lampSocket(P, ax, ay, "g");
        label(P, t[0].toUpperCase(), ax + 6, ay - 1);
      }
      bolt(P, x + w - 5, y + 4);
      if (!v) bolt(P, x + 45, y + h - 5);
      o.ctl.push(
        { id: "armGuard", kind: "guard", x: gx, y: gy, w: 12, h: 6 },
        { id: "arm", kind: "toggle", x: gx, y: gy + 6, w: 12, h: 9 },
        { id: "selector", kind: "knob", n: 4, x: kx - 7, y: y + 3, w: lx + 16 - (kx - 7), h: 31 }
      );
      o.parts.push(
        { k: "toggle", key: "arm", x: nx, y: ny, spr: "tog" },
        { k: "guard", key: "armGuard", x: gx, y: gy, spr: "guardArm" },
        { k: "lamp", key: "arm", x: x + 7, y: y + 24, col: "r" },
        { k: "knob", key: "selector", x: kx, y: ky, spr: "knob6", ang },
        ...lamps.map(([ax, ay, t]) => ({ k: "lamp", key: t, x: ax, y: ay, col: "w" }))
      );
      o.scr.push({ id: "weapons", x: gl[0], y: gl[1], w: gl[2], h: gl[3] });
      o.glass.push({ id: "weapons", x: gl[0], y: gl[1], w: gl[2], h: gl[3], round: false });
      return { t: "weapons", cx: gl[0] + gl[2] / 2, cy: gl[1] + gl[3] / 2, rad: 18, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: "weapons" };
    };
    let SPR = null, built = null;
    function sprites() {
      return {
        tog: toggleSprites(false),
        togBig: toggleSprites(true),
        knob6: knobSprites(6),
        ndl5: needleSprites(5, st.needle, false),
        ndl6: needleSprites(6, st.needle, true),
        guardPwr: guardSprites(14, 15, st.guard.length === 2 ? [st.guard[1], st.guard[0], st.guard[0]] : st.guard, true),
        guardArm: guardSprites(13, 13, st.arm, false),
        stick: stickSprites(26, 52, 50),
        handle: handleSprite(10),
        ann: Object.fromEntries(CAUTIONS.map((t) => [t, [annSprite(t, 28, 9, 1), annSprite(t, 28, 9, 2)]]))
      };
    }
    const CAR_T = { "car-caution": "caution", "car-scope": "mfd", "car-dial": "nav", "car-scanner": "radar", "car-lamp": "mining", "car-weapons": "weapons", "car-wheel": "stick", "car-lever": "throttle", "car-switches": "switchbank" };
    const CAR_RAD = { "car-caution": 30, "car-scope": 14, "car-dial": 22, "car-scanner": 32, "car-lamp": 4, "car-gauge": 9, "car-weapons": 20, "car-wheel": 30, "car-lever": 12, "car-switches": 14 };
    function carSlot(P, s) {
      if (s.kind === "car-keys") return null;
      const face = s.r != null ? (a, b) => Math.hypot(a + 0.5 - s.c[0] - 0.5, b + 0.5 - s.c[1] - 0.5) <= s.r : s.f ? (a, b) => a >= s.f[0] && a < s.f[0] + s.f[2] && b >= s.f[1] && b < s.f[1] + s.f[3] : () => false;
      for (let y = s.y; y < s.y + s.h; y++) for (let x = s.x; x < s.x + s.w; x++) if (face(x, y) && P.sol[y * W + x]) P.sol[y * W + x] = 2;
      const [cx, cy] = s.c || (s.f ? [s.f[0] + s.f[2] / 2, s.f[1] + s.f[3] / 2] : [s.x + s.w / 2, s.y + s.h / 2]);
      return { t: s.kind === "car-gauge" ? s.id : CAR_T[s.kind], cx, cy, rad: CAR_RAD[s.kind], kg: (a, b) => face(Math.floor(a), Math.floor(b)) };
    }
    const CAR_DX = 40;
    function carLive(L2, o, screens) {
      const inst = (slot) => o.inst.find((i) => i.slot === slot) || null;
      const frames = L2.frames.map((f) => {
        const i = inst(f.slot);
        return { ...f, x: f.x - CAR_DX, inst: i, ord: i ? i.ord : 0, v: 0 };
      });
      for (const s of L2.screens) {
        const i = inst(s.slot);
        if (!i) continue;
        i.scr = s.id;
        const x = s.x - CAR_DX, m = unrle(s.mask, s.w * s.h);
        const c = env.createCanvas(s.w, s.h), cx = c.getContext("2d");
        cx.imageSmoothingEnabled = false;
        const mask = sprite2(s.w, s.h, (M) => {
          for (let b = 0; b < s.h; b++) for (let a = 0; a < s.w; a++) if (m[b * s.w + a]) M.set(a, b, 16777215);
        }, "on").on;
        o.scr.push({ id: s.id, x, y: s.y, w: s.w, h: s.h });
        screens.push({ id: s.id, x, y: s.y, w: s.w, h: s.h, c, ctx: cx, mask, glare: null, inst: i, car: { x0: s.x, y0: s.y, m }, pers: null, img: null });
      }
      return { frames, lid: { ...L2.lid, x: L2.lid.x - CAR_DX } };
    }
    const unrle = (r, n) => {
      const a = new Uint8Array(n);
      let i = 0;
      for (const run of r.split(",")) {
        const [v, c] = run.split(":").map(Number);
        a.fill(v, i, i + c);
        i += c;
      }
      return a;
    };
    function build(k, fitted, glassAt, data) {
      st = styleOf(k);
      SPR = sprites();
      const P = painter(W, H, glassAt), o = { inst: [], parts: [], ctl: [], scr: [], glass: [] };
      if (data && data.sol) P.sol.set(unrle(data.sol, W * H));
      (KIT[k] || KIT.cockpit1).forEach((s, ord) => {
        if (s.mod && !fitted.has(s.mod)) {
          if (s.kind !== "range" && !s.kind.startsWith("car-")) blank(P, s);
          return;
        }
        if (s.kind.startsWith("car-")) {
          const I2 = carSlot(P, s);
          if (I2) {
            I2.slot = s.id;
            I2.mod = s.mod;
            I2.kit = true;
            I2.ord = ord;
            I2.kind = s.kind;
            o.inst.push(I2);
          }
          return;
        }
        const before = o.parts.length, I = B[s.kind](P, s, o);
        if (I) {
          I.slot = s.id;
          I.mod = s.mod;
          I.kit = true;
          I.ord = ord;
          I.kind = s.kind;
          o.inst.push(I);
        }
        for (let p = before; p < o.parts.length; p++) {
          o.parts[p].ord = ord;
          o.parts[p].slot = s.id;
        }
      });
      for (const p of o.parts) p.inst = o.inst.find((i) => i.slot === p.slot) || (p.slot === "range" ? o.inst.find((i) => i.slot === "radar") : null);
      const pics = toCanvases(env, P);
      const screens = o.glass.map((g) => {
        const c = env.createCanvas(g.w, g.h), x = c.getContext("2d");
        x.imageSmoothingEnabled = false;
        const inside = g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 : () => true;
        let mask = null;
        if (g.round) mask = sprite2(g.w, g.h, (M) => {
          for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) if (inside(a, b)) M.set(a, b, 16777215);
        }, "on").on;
        return { ...g, c, ctx: x, mask, glare: glareSprite(g.w, g.h, g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 - 1 : () => true), inst: o.inst.find((i) => i.scr === g.id), pers: null, img: null };
      });
      const car = data && data.live ? carLive(data.live, o, screens) : null;
      built = { k, P, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: KIT[k].length, car };
      return { inst: o.inst, on: pics.on, off: pics.off, sol: P.sol, col: P.col, ctl: o.ctl, scr: o.scr };
    }
    function blit(vx, spr, f, x, y, dark2) {
      const img = dark2 ? spr.off : spr.on;
      vx.drawImage(img, f * spr.w, 0, spr.w, spr.h, x, y, spr.w, spr.h);
    }
    const fill = (vx, c, x, y, w = 1, h = 1) => {
      vx.fillStyle = c;
      vx.fillRect(x, y, w, h);
    };
    function phase(C, ord) {
      if (C.boot) {
        const s = ord / built.n * C.boot.len * 0.45;
        return { boot: C.boot.t - s, len: C.boot.len };
      }
      if (C.shut) return { shut: C.shut.t, len: C.shut.len, gone: C.shut.t > (built.n - 1 - ord) / built.n * C.shut.len * 0.5 };
      return null;
    }
    function gate(C, p, v) {
      if (!C.pw) return 0;
      const i = p.inst, s = i ? C.st(i) : 0;
      if (s >= 2) return 0;
      const ph = phase(C, p.ord);
      if (ph && ph.boot != null) {
        if (ph.boot < 0) return 0;
        if (ph.boot < ph.len * 0.2) return Math.max(1, v === 2 ? 2 : 1);
      }
      if (ph && ph.gone) return 0;
      if (s === 1 && ((C.f >> 2) * 7 + p.ord * 3) % 5 === 0) return 0;
      return v;
    }
    const needleVal = (C, p, v) => {
      const ph = phase(C, p.ord);
      if (ph && ph.boot != null) {
        if (ph.boot < 0) return 0;
        const t = ph.boot / (ph.len * 0.4);
        if (t < 1) return t < 0.5 ? t * 2 : 2 - t * 2;
      }
      return v;
    };
    function radarPic(sc, C) {
      const w = sc.w, h = sc.h, PH = C.PH;
      if (!sc.img) {
        sc.img = env.createImageData(w, h);
        sc.pers = new Uint8Array(w * h);
        sc.blips = [];
        const r = mulberry(77);
        for (let k = 0; k < 7; k++) sc.blips.push({ a: r() * 6.28, d: 0.25 + r() * 0.65, foe: k < 2, v: 0 });
      }
      const d = sc.img.data, pers = sc.pers, cx = w / 2, cy = h / 2, R = w / 2 - 1, f = C.f, sw = f / 120 % 1 * Math.PI * 2 - Math.PI / 2, longR = C.A.range > 0.5;
      if ((f >> 1) % 3 === 0) {
        for (let i = 0; i < pers.length; i++) if (pers[i]) pers[i]--;
      }
      for (let da = 0; da <= 0.11; da += 0.012) {
        const a = sw - da;
        for (let s = 0; s <= R; s += 0.7) {
          const x = Math.round(cx - 0.5 + Math.cos(a) * s), y = Math.round(cy - 0.5 + Math.sin(a) * s);
          if (x >= 0 && y >= 0 && x < w && y < h) pers[y * w + x] = 4;
        }
      }
      const put = (x, y, c) => {
        x = Math.round(x);
        y = Math.round(y);
        if (x < 0 || y < 0 || x >= w || y >= h) return;
        const o = (y * w + x) * 4;
        d[o] = c >> 16;
        d[o + 1] = c >> 8 & 255;
        d[o + 2] = c & 255;
        d[o + 3] = 255;
      };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = pers[y * w + x];
        put(x, y, PH[p]);
      }
      const rings = longR ? [0.33, 0.66, 0.98] : [0.5, 0.98];
      for (const q of rings) for (let t = 0; t < 6.28; t += 0.9 / (R * q)) put(cx - 0.5 + Math.cos(t) * R * q, cy - 0.5 + Math.sin(t) * R * q, PH[1]);
      for (let s = -R; s <= R; s += 2) {
        put(cx - 0.5 + s, cy - 0.5, PH[1]);
        put(cx - 0.5, cy - 0.5 + s, PH[1]);
      }
      for (const b of sc.blips) {
        const a = b.a + f * 15e-4 * (b.foe ? 3 : 1), dist = b.d * (longR ? 0.5 : 1) * R, x = cx - 0.5 + Math.cos(a) * dist, y = cy - 0.5 + Math.sin(a) * dist;
        let diff = ((a + Math.PI / 2 - (sw + Math.PI / 2)) % 6.283 + 6.283) % 6.283;
        if (diff > 6.1 || diff < 0.12) b.v = 60;
        else if (b.v) b.v--;
        if (b.v) {
          const c = b.foe ? b.v > 30 ? 16734792 : 10103326 : b.v > 30 ? PH[4] : PH[3];
          put(x, y, c);
          put(x + 1, y, c);
          put(x, y + 1, c);
          put(x + 1, y + 1, c);
        }
      }
      put(cx - 1, cy - 2, PH[4]);
      put(cx - 2, cy, PH[4]);
      put(cx, cy, PH[4]);
      put(cx - 1, cy - 1, PH[4]);
      sc.ctx.putImageData(sc.img, 0, 0);
    }
    const words = /* @__PURE__ */ new Map();
    let keepWords = true;
    function wordPic(s, c, sc) {
      const pts = [];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, whole = true;
      glyphs(s, 0, 0, (a, b) => {
        if (a !== (a | 0) || b !== (b | 0)) whole = false;
        pts.push(a, b);
        if (a < x0) x0 = a;
        if (a > x1) x1 = a;
        if (b < y0) y0 = b;
        if (b > y1) y1 = b;
      }, sc);
      if (!whole || !pts.length) return null;
      const cv = env.createCanvas(x1 - x0 + 1, y1 - y0 + 1), x = cv.getContext("2d");
      x.fillStyle = c;
      for (let k = 0; k < pts.length; k += 2) x.fillRect(pts[k] - x0, pts[k + 1] - y0, 1, 1);
      return { cv, x0, y0 };
    }
    const txt = (x2, s, x, y, c, sc = 1) => {
      if (keepWords && x === (x | 0) && y === (y | 0)) {
        const key = sc + "|" + c + "|" + s;
        let w = words.get(key);
        if (w === void 0) {
          if (words.size > 400) words.clear();
          w = wordPic(s, c, sc);
          words.set(key, w);
        }
        if (w) {
          x2.drawImage(w.cv, x + w.x0, y + w.y0);
          return;
        }
      }
      x2.fillStyle = c;
      glyphs(s, x, y, (a, b) => x2.fillRect(a, b, 1, 1), sc);
    };
    function linePic(x2, x0, y0, x1, y1, c) {
      x2.fillStyle = c;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1;
      for (let k = 0; k <= n; k++) x2.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 1, 1);
    }
    function targetPic(sc, C) {
      const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc;
      x2.fillStyle = P[0];
      x2.fillRect(0, 0, w, h);
      txt(x2, "TARGET", 2, 2, P[3]);
      txt(x2, "RNG 1.4", w - 30, h - 7, P[3]);
      const a = C.f * 0.02, cx = w / 2, cy = h / 2 + 2, pts = [[0, -12, 0], [-14, 8, 0], [14, 8, 0], [0, 4, 4], [-5, 10, 0], [5, 10, 0]], E = [[0, 1], [0, 2], [1, 4], [2, 5], [4, 5], [0, 3], [1, 3], [2, 3]];
      const pr = pts.map(([x, y, z]) => [cx + x * Math.cos(a) - z * Math.sin(a), cy + y * 0.9 + (x * Math.sin(a) + z * Math.cos(a)) * 0.3]);
      for (const [i, j] of E) linePic(x2, pr[i][0], pr[i][1], pr[j][0], pr[j][1], P[3]);
      x2.fillStyle = P[4];
      for (const [x, y] of [[cx - 18, cy - 15], [cx + 15, cy - 15], [cx - 18, cy + 12], [cx + 15, cy + 12]]) x2.fillRect(x, y, 4, 1);
    }
    const SHORT = { scanner: "SCAN", cpu: "CPU", power_core: "PWR", engine: "ENG", weapon: "WPN", cooling: "COOL", mining_laser: "MINE", navigation: "NAV", cargo: "CARGO", beam_weapon: "BEAM" };
    function ownPic(sc, C) {
      const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc;
      x2.fillStyle = P[0];
      x2.fillRect(0, 0, w, h);
      txt(x2, "SYSTEMS", 2, 2, P[3]);
      MODULES.filter((m) => m !== "ownship").forEach((m, k) => {
        const x = 2 + k % 2 * 34, y = 9 + (k / 2 | 0) * 7, s = C.modLevel(m);
        txt(x2, SHORT[m], x, y, s < 0 ? P[1] : P[3]);
        x2.fillStyle = s < 0 ? P[1] : s === 0 ? "#3cdc64" : s === 1 ? C.f >> 4 & 1 ? "#ffb030" : P[1] : "#ff3a2a";
        x2.fillRect(x + 22, y, 8, 5);
      });
    }
    function weaponsPic(sc, C) {
      const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc;
      x2.fillStyle = P[0];
      x2.fillRect(0, 0, w, h);
      const sel = ["GUN", "BEAM", "MSL", "ALL"][Math.round(C.A.selector) & 3], armed = C.A.arm > 0.5;
      txt(x2, sel, 2, 2, P[4]);
      txt(x2, armed ? "ARM" : "SAFE", w - (armed ? 13 : 17), 2, armed ? "#ff5a48" : P[2]);
      const v = C.R.weapon ?? C.f % 240 / 240;
      for (let b = 0; b < 8; b++) {
        x2.fillStyle = b / 8 < v ? P[3] : P[1];
        x2.fillRect(2 + b * 4, 10, 3, 5);
      }
      txt(x2, "RDY", 2, 16, v > 0.95 ? P[4] : P[1]);
    }
    const PICS = { radar: radarPic, target: targetPic, ownship: ownPic, weapons: weaponsPic };
    const CP = [397318, 927250, 1789220, 3516506, 10286510], CP_BG = 330758;
    function carPaint(sc, col) {
      if (!sc.img) sc.img = env.createImageData(sc.w, sc.h);
      const d = sc.img.data, { x0, y0, m } = sc.car;
      for (let b = 0; b < sc.h; b++) for (let a = 0; a < sc.w; a++) {
        const o = (b * sc.w + a) * 4;
        if (!m[b * sc.w + a]) {
          d[o + 3] = 0;
          continue;
        }
        const c = col(x0 + a, y0 + b);
        d[o] = c >> 16;
        d[o + 1] = c >> 8 & 255;
        d[o + 2] = c & 255;
        d[o + 3] = 255;
      }
      sc.ctx.putImageData(sc.img, 0, 0);
    }
    const tubeCentre = (sc) => [Math.round(sc.car.x0 + sc.w / 2), Math.round(sc.car.y0 + sc.h / 2)];
    function carRadar(sc, C) {
      const [cx, cy] = tubeCentre(sc), longR = C.A.range > 0.5, rings = longR ? [6, 12, 18] : [9, 18], turn = C.f / 120 % 1 * Math.PI * 2;
      const dots = /* @__PURE__ */ new Map(), dot = (x, y, c) => dots.set(x + "," + y, c);
      for (const [bx, by] of [[10, -8], [-13, 5], [4, 14]]) {
        const x = cx + (longR ? Math.round(bx / 2) : bx), y = cy + (longR ? Math.round(by / 2) : by);
        dot(x, y, CP[4]);
        dot(x + 1, y, CP[3]);
        dot(x, y + 1, CP[3]);
      }
      dot(cx, cy, CP[4]);
      carPaint(sc, (x, y) => {
        const k = dots.get(x + "," + y);
        if (k != null) return k;
        const d = hyp(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sweep = (a + Math.PI * 4 - 0.6 + turn) % (Math.PI * 2);
        if (rings.some((q) => Math.abs(d - q) < 0.5)) return CP[2];
        if (Math.abs(x + 0.5 - cx) < 0.5 || Math.abs(y + 0.5 - cy) < 0.5) return d < 20 ? CP[1] : CP[0];
        if (sweep < 0.7 && d < 20) return sweep < 0.1 ? CP[4] : sweep < 0.3 ? CP[3] : sweep < 0.5 || x + y & 1 ? CP[2] : CP[1];
        return d < 20 ? CP[1] : CP[0];
      });
    }
    function carScope(sc, marks) {
      const [cx, cy] = tubeCentre(sc), r = 14;
      carPaint(sc, (x, y) => {
        const k = marks.get(x - cx + "," + (y - cy));
        if (k != null) return k;
        return hyp(x + 0.5 - cx, y + 0.5 - cy) > r - 4.5 ? CP[0] : (x + y) % 9 === 0 ? CP[1] : CP_BG;
      });
    }
    function carTarget(sc) {
      if (sc.marks) return carScope(sc, sc.marks);
      const m = /* @__PURE__ */ new Map(), P = (x, y, c = CP[3]) => m.set(x + "," + y, c);
      for (const [bx, by] of [[-7, -6], [7, -6], [-7, 5], [7, 5]]) {
        P(bx, by, CP[2]);
        P(bx - Math.sign(bx), by, CP[2]);
        P(bx, by - Math.sign(by), CP[2]);
      }
      for (let k = 0; k <= 4; k++) {
        P(-k, -3 + k);
        P(k, -3 + k);
      }
      for (let k = -4; k <= 4; k++) P(k, 2, CP[2]);
      P(0, -4, CP[4]);
      for (let k = -5; k <= 1; k++) P(k, 7, CP[2]);
      sc.marks = m;
      carScope(sc, m);
    }
    const OWN_SPOTS = [[-6, -5, "weapon"], [6, -5, "scanner"], [-6, 5, "engine"], [6, 5, "power_core"]];
    function carOwn(sc, C) {
      const m = /* @__PURE__ */ new Map(), P = (x, y, c = CP[3]) => m.set(x + "," + y, c);
      for (let y = -8; y <= 8; y++) for (let x = -4; x <= 4; x++) {
        const edge = Math.abs(x) === 4 || Math.abs(y) === 8;
        if (edge && !(Math.abs(x) === 4 && Math.abs(y) === 8)) P(x, y, CP[2]);
      }
      for (let x = -3; x <= 3; x++) {
        P(x, -2, CP[2]);
        P(x, 4, CP[2]);
      }
      P(0, -5, CP[3]);
      P(0, -6, CP[3]);
      for (const [x, y, mod] of OWN_SPOTS) {
        const s = C.modLevel(mod), c = s < 0 ? CP[1] : s === 0 ? CP[3] : s === 1 ? C.f >> 4 & 1 ? 16756784 : CP[1] : 16726570;
        P(x, y, c);
        P(x, y + 1, c);
      }
      carScope(sc, m);
    }
    function carWeapons(sc, C) {
      const v = clamp01(C.R.weapon ?? C.f % 240 / 240), n = Math.round(v * sc.w);
      carPaint(sc, (x) => x - sc.car.x0 < n ? x % 6 === 0 ? CP[4] : CP[3] : CP[x % 6 === 0 ? 1 : 0]);
    }
    const CAR_PICS = { radar: carRadar, target: carTarget, ownship: carOwn, weapons: carWeapons };
    const LAMP_KEY = { mine: "mining" };
    function carValue(C, f) {
      const i = f.inst, s = i ? C.st(i) : 2, live = C.pw && s < 2;
      if (f.n === 3) {
        if (!i) return 0;
        if (f.slot === "caution") {
          const v = gate(C, f, C.caution(f.key));
          return v === 2 && C.boot == null && C.f >> 4 & 1 ? 0 : v;
        }
        return Math.min(2, gate(C, f, C.lamp(LAMP_KEY[f.id] || f.key)) | 0);
      }
      if (f.h0 != null) {
        const want = (C.R.heading ?? 58.5 + 25 * Math.sin(C.f * 3e-3)) + (s === 1 && live ? (C.rnd() - 0.5) * 24 : 0);
        if (live) {
          f.hd ?? (f.hd = want);
          f.hd += (((want - f.hd) % 360 + 540) % 360 - 180) * 0.1;
        }
        const a = (f.hd ?? 58.5) * Math.PI / 180 - Math.PI / 2 - f.h0, t = (a / (Math.PI * 2) % 1 + 1) % 1;
        return Math.round(t * f.n) % f.n;
      }
      const base = live ? needleVal(C, f, C.value(f.key, i)) : 0;
      f.v += ((i && i.stuck != null ? i.stuck : base) - f.v) * 0.12;
      return Math.round(clamp01(f.v + (s === 1 && live ? (C.rnd() - 0.5) * 0.08 : 0)) * (f.n - 1));
    }
    function drawCar(vx, C) {
      const art = C.art;
      if (!art || !art.live) return;
      const sheet = C.dark ? art.live.off : art.live.on;
      for (const f of built.car.frames) {
        const k = carValue(C, f);
        vx.drawImage(sheet, k * f.w, f.sy, f.w, f.h, f.x, f.y, f.w, f.h);
      }
    }
    function drawLid(vx, C) {
      if (!built || !built.car || !C.art || !C.art.lid) return;
      const L2 = built.car.lid;
      vx.drawImage(C.dark ? C.art.lid.off : C.art.lid.on, L2.x, L2.y);
    }
    function draw(vx, C) {
      if (!built) return;
      const dark2 = C.dark, A = C.A;
      keepWords = C.keep !== false;
      for (const sc of built.screens) {
        const i = sc.inst, s = i ? C.st(i) : 0;
        if (!C.pw || s >= 2) continue;
        const ph = phase(C, i ? i.ord : 0);
        let band = 1, wide = 1;
        if (ph && ph.boot != null) {
          if (ph.boot < 0) continue;
          band = clamp01(ph.boot / (ph.len * 0.15));
        }
        if (ph && ph.shut != null) {
          const t = ph.shut / (ph.len * 0.5);
          band = t < 1 ? 1 - t : 0;
          wide = t < 1 ? 1 : Math.max(0, 1 - (t - 1) * 2);
          if (wide <= 0) continue;
        }
        if (C.f % 2 === 0 || !sc.drawn) {
          sc.drawn = true;
          const x2 = sc.ctx, custom = C.screens[sc.id];
          x2.globalCompositeOperation = "source-over";
          if (custom) {
            x2.clearRect(0, 0, sc.w, sc.h);
            x2.save();
            custom(x2, sc.w, sc.h, C.info(sc.id));
            x2.restore();
          } else (sc.car ? CAR_PICS : PICS)[sc.id](sc, C);
          if (s === 1) {
            if (C.rnd() < 0.08) {
              x2.fillStyle = C.PHc[0];
              x2.fillRect(0, 0, sc.w, sc.h);
            }
            const ty = C.rnd() * sc.h | 0;
            x2.fillStyle = C.PHc[4];
            x2.fillRect(0, ty, sc.w, 1);
            x2.fillStyle = "#e8f0e8";
            for (let k = 0; k < 14; k++) x2.fillRect(C.rnd() * sc.w | 0, C.rnd() * sc.h | 0, 1, 1);
          }
          if (sc.mask) {
            x2.globalCompositeOperation = "destination-in";
            x2.drawImage(sc.mask, 0, 0);
            x2.globalCompositeOperation = "source-over";
          }
        }
        if (band >= 1) vx.drawImage(sc.c, sc.x, sc.y);
        else {
          const hh = Math.max(1, Math.round(sc.h * band)), y0 = Math.round((sc.h - hh) / 2), ww = Math.max(2, Math.round(sc.w * wide)), x0 = Math.round((sc.w - ww) / 2);
          if (hh > 2) vx.drawImage(sc.c, x0, y0, ww, hh, sc.x + x0, sc.y + y0, ww, hh);
          vx.fillStyle = C.PHc[4];
          vx.fillRect(sc.x + x0, sc.y + y0, ww, 1);
          if (hh > 1) vx.fillRect(sc.x + x0, sc.y + y0 + hh - 1, ww, 1);
        }
        if (sc.glare) vx.drawImage(sc.glare, sc.x, sc.y);
      }
      if (built.car) drawCar(vx, C);
      for (const p of built.parts) {
        const i = p.inst, s = i ? C.st(i) : 0, live = C.pw && s < 2;
        if (p.k === "toggle") {
          const v = A[p.key] ?? 0, spr = SPR[p.spr], f = Math.round(clamp01(v) * (spr.n - 1));
          blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark2);
        } else if (p.k === "guard") {
          const v = A[p.key] ?? 0, spr = SPR[p.spr], f = Math.round(clamp01(v) * (spr.n - 1));
          blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark2);
        } else if (p.k === "knob") {
          const v = A[p.key] ?? 0, k0 = Math.floor(v), k1 = Math.min(p.ang.length - 1, k0 + 1), a = p.ang[Math.max(0, k0)] + (p.ang[k1] - p.ang[Math.max(0, k0)]) * (v - k0), spr = SPR[p.spr];
          const f = Math.round((a % 360 + 360) % 360 / 360 * spr.n) % spr.n;
          blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark2);
        } else if (p.k === "lever") {
          const v = clamp01((A.throttle ?? 0) / 3) * 3, k0 = Math.min(2, Math.floor(v)), y = p.notchY[k0] + (p.notchY[k0 + 1] - p.notchY[k0]) * (v - k0);
          const img = dark2 ? SPR.handle.off : SPR.handle.on;
          vx.drawImage(img, p.x - 5, Math.round(y) - 3);
        } else if (p.k === "stick") {
          const spr = SPR.stick, f = Math.round(clamp01(((A.stick ?? 0) + 1) / 2) * (spr.n - 1));
          blit(vx, spr, f, p.x, p.y, dark2);
        } else if (p.k === "needle") {
          const spr = SPR[p.spr], base = live ? C.value(p.key, i) : 0, v = live ? needleVal(C, p, base) : 0;
          if (i) {
            i.v ?? (i.v = 0);
            i.v += ((i.stuck ?? v) - i.v) * 0.12;
          }
          const vv = clamp01((i ? i.v : v) + (s === 1 && live ? (C.rnd() - 0.5) * 0.08 : 0));
          if (s >= 2) {
            fill(vx, css(st.S[4]), p.x - 1, p.y + 2, 3, 1);
            continue;
          }
          const a = p.a0 + (p.a1 - p.a0) * vv, f = Math.round((a % 360 + 360) % 360 / 360 * spr.n) % spr.n;
          blit(vx, spr, f, p.x - spr.ox, p.y - spr.oy, dark2);
        } else if (p.k === "lamp") {
          const v = gate(C, p, C.lamp(p.key));
          if (!v) continue;
          const col = p.col === "w" ? v === 2 ? "a" : "g" : p.col;
          vx.drawImage(litLamp(col, p.n || 4), p.x, p.y);
        } else if (p.k === "caution") {
          for (const t of p.tiles) {
            const v = gate(C, p, C.caution(t.t));
            if (!v) continue;
            if (v === 2 && C.boot == null && C.f >> 4 & 1) continue;
            vx.drawImage(SPR.ann[t.t][v === 2 ? 1 : 0], t.x, t.y);
          }
        } else if (p.k === "tube") {
          if (!live) continue;
          const ph = phase(C, p.ord);
          let v = C.value("cooling", i);
          if (ph && ph.boot != null) v = needleVal(C, p, v);
          if (ph && ph.gone) continue;
          for (let k = 0; k < p.h; k++) {
            const t = k / p.h;
            if (t < 1 - v) continue;
            fill(vx, t < 0.3 ? "#ff3a2a" : t < 0.5 ? "#ffb030" : "#4ab0ff", p.x + 1, p.y + k, 2, 1);
            fill(vx, t < 0.3 ? "#ff8070" : "#8fd0ff", p.x + 1, p.y + k, 1, 1);
          }
          if (s === 1 && C.rnd() < 0.3) fill(vx, "#ffffff", p.x + 1, p.y + (C.rnd() * p.h | 0));
        } else if (p.k === "ball") drawBall(vx, C, p, i, s, live);
      }
    }
    const BALL_SKY = [2776232, 3962052, 5934808], BALL_GND = [6964258, 8410154, 4861462], BALL_GND_UP = BALL_GND.slice().reverse();
    function drawBall(vx, C, p, i, s, live) {
      if (!p.c) {
        p.c = env.createCanvas(p.r * 2, p.r * 2);
        p.cx = p.c.getContext("2d");
        p.img = env.createImageData(p.r * 2, p.r * 2);
        p.a = 0;
        p.pp = 0;
      }
      const ph = phase(C, p.ord), on = live && !(ph && ph.boot != null && ph.boot < 0) && !(ph && ph.gone);
      if (on) {
        p.a += ((C.R.roll ?? 0.28 * Math.sin(C.f * 4e-3)) - p.a) * 0.05;
        p.pp += ((C.R.pitch ?? 3 * Math.sin(C.f * 31e-4)) - p.pp) * 0.05;
      }
      if (C.f % 2 === 0 || !p.drawn || p.wasDark !== C.dark) {
        p.drawn = true;
        p.wasDark = C.dark;
        const a = p.a + (s === 1 && on ? (C.rnd() - 0.5) * 0.25 : 0), ca = Math.cos(a), sa = Math.sin(a), d = p.img.data, r = p.r, off = C.dark;
        const SKY = BALL_SKY, GND = BALL_GND, LINE = 15266047;
        for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
          const px = x + 0.5 - r, py = y + 0.5 - r, dd = hyp(px, py), o = (y * r * 2 + x) * 4;
          if (dd > r) {
            d[o + 3] = 0;
            continue;
          }
          const sv = (py - p.pp) * ca - px * sa, lit = (px * LV[0] + py * LV[1]) / r;
          let c = Math.abs(sv) < 0.6 ? LINE : sv > 0 ? pick(BALL_GND_UP, 0.5 + lit * 0.5, x, y) : pick(SKY, 0.5 + lit * 0.5, x, y);
          if (sv < 0 && Math.abs(sv) % 4 < 0.6) c = SKY[2];
          if (sv > 0 && Math.abs(sv) % 4 < 0.6) c = GND[1];
          if (dd > r - 1) c = mixc(c, 0, 0.5);
          if (off || !on) c = off ? offColour(c, 0) : mixc(c, 1053728, 0.55);
          d[o] = c >> 16;
          d[o + 1] = c >> 8 & 255;
          d[o + 2] = c & 255;
          d[o + 3] = 255;
        }
        p.cx.putImageData(p.img, 0, 0);
      }
      vx.drawImage(p.c, p.x - p.r, p.y - p.r);
      if (on) {
        const k = "#ffb030";
        for (const dx of [-5, -4, -3, 3, 4, 5]) fill(vx, k, p.x + dx, p.y);
        fill(vx, k, p.x, p.y + 1);
        fill(vx, k, p.x - 1, p.y);
        const [tx, ty, tw, th] = p.tape, hd = C.R.heading != null ? C.R.heading / 360 * 48 : C.f * 0.15, ink = C.PHc[3];
        for (let x = 0; x < tw; x++) {
          const q = x + hd | 0;
          if (q % 4 === 0) {
            fill(vx, ink, tx + x, ty + th - 2);
            if (q % 12 === 0) fill(vx, ink, tx + x, ty + th - 3);
          }
        }
        fill(vx, C.PHc[4], tx + (tw >> 1), ty + 1);
        fill(vx, C.PHc[4], tx + (tw >> 1), ty + 2);
      }
      for (const [lx, ly, c] of p.lamps) {
        const v = gate(C, p, c === "g" ? 1 : s === 1 ? 1 : 0);
        if (v) vx.drawImage(litLamp(c), lx, ly);
      }
    }
    return { build, draw, drawLid, get built() {
      return built;
    }, get style() {
      return st;
    } };
  }

  // src/extras.js
  var dz2 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var SCUFFS = [[[0, 0], [1, 0]], [[0, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0]], [[0, 0], [1, 0], [2, 1]]];
  var TICK_LIFE = 240;
  var EDGE = 12;
  var BAR_W = 24;
  function createExtras(K) {
    const X = { recoil: 0, jx: 0, jy: 0, hurt: 0, ticks: [], muz: [0, 0], cut: false, work: [], brackets: false, rig: null, rigSeen: false, mounts: null, rail: null, edgeLvl: -1 };
    const { VW, X0, X1 } = K.view || { VW: W, X0: 0, X1: W };
    const edgeImg = K.imageData(VW, H), edgeC = K.canvasOf(VW, H), edgeX = edgeC.getContext("2d");
    const { px, line } = K, R = (c, x, y, w, h) => {
      K.vx.fillStyle = c;
      K.vx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const pal = () => KIT_STYLE[K.ship()] || KIT_STYLE.cockpit6;
    function foot(x) {
      for (let y = 262; y > 110; y--) if (K.glassAt(x, y) && !K.solidAt(x, y) && !K.solidAt(x, y - 2) && K.glassAt(x, y - 3)) return y;
      return -1;
    }
    function findMounts() {
      const given = MOUNTS[K.ship()];
      if (given) return { guns: given.guns.map((g) => ({ ...g })), nose: { ...given.nose } };
      const near = (x0, dir) => {
        for (let k = 0; k < 70; k++) {
          const x = x0 + dir * k, y = foot(x);
          if (y > 0) return { x, y: y - 3 };
        }
        return { x: x0, y: 230 };
      };
      return { guns: [near(112, -1), near(288, 1)], nose: near(200, 1) };
    }
    function findRail() {
      const raw = [];
      for (let c = 0; c < W; c++) raw[c] = Math.max(3, Math.min(70, K.lipAt(c) - 4));
      const y = raw.map((_, c) => {
        const win = raw.slice(Math.max(0, c - 8), c + 9).sort((a, b) => a - b);
        return win[win.length >> 1];
      });
      let x0 = 200, x1 = 200;
      while (x0 > 40 && raw[x0 - 1] < 60) x0--;
      while (x1 < W - 40 && raw[x1 + 1] < 60) x1++;
      return { y, x0, x1 };
    }
    const mounts = () => X.mounts || (X.mounts = findMounts());
    const rail = () => X.rail || (X.rail = findRail());
    function step(S) {
      if (K.wear()) for (const i of K.insts()) {
        if (!i.dmg) continue;
        if (K.online() && K.rnd() < 0.012 + 0.02 * i.dmg) K.sparks(i.cx + (K.rnd() - 0.5) * 8, i.cy + (K.rnd() - 0.5) * 6, 3 + i.dmg * 3, true);
        if (i.dmg > 1 && !S.blown.size && K.rnd() < 0.12) K.smokePuff(i.cx + (K.rnd() - 0.5) * 6, i.cy - 2, (K.rnd() - 0.5) * 0.07, -0.13 - K.rnd() * 0.1, 70 + K.rnd() * 60);
      }
      if (X.recoil > 0) {
        X.jx = Math.round((K.rnd() - 0.5) * 2 * X.recoil);
        X.jy = Math.round((K.rnd() - 0.3) * 2 * X.recoil);
        X.recoil *= 0.86;
        if (X.recoil < 0.3) X.recoil = 0;
      } else X.jx = X.jy = 0;
      if (X.hurt > 0) X.hurt = Math.max(0, X.hurt - 1);
      for (const w of X.work) if (w.live) {
        const p = where(w);
        if (p && K.rnd() < 0.6) K.sparks(p.x + (K.rnd() - 0.5) * 6, p.y + (K.rnd() - 0.5) * 4, 1, true);
      }
      const r = X.rig;
      if (r && r.spark > 0 && !r.stowed) K.sparks(r.x, r.y, 2, false);
    }
    function drawGlass(S) {
      const f = K.frame();
      for (const t of X.ticks) {
        t.t++;
        if (S.blown.has(K.paneAt(t.x, t.y))) continue;
        const u = t.t / TICK_LIFE;
        if (t.t < 4) {
          px(t.x, t.y, "#ffffff");
          px(t.x - 1, t.y, "#c8d8f0");
          px(t.x + 1, t.y, "#c8d8f0");
          px(t.x, t.y - 1, "#c8d8f0");
          px(t.x, t.y + 1, "#c8d8f0");
          continue;
        }
        for (const [a, b] of SCUFFS[t.s]) if (dz2(t.x + a, t.y + b) > u) px(t.x + a, t.y + b, a + b & 1 ? "#9fb2d8" : "#e0eaf8");
      }
      X.ticks = X.ticks.filter((t) => t.t < TICK_LIFE);
      const M = mounts();
      for (let s = 0; s < 2; s++) {
        const m = X.muz[s];
        if (m <= 0) continue;
        const { x, y } = M.guns[s], arm = 1 + m;
        for (let k = 1; k <= arm; k++) {
          const c = k < 2 ? "#ffffff" : k < arm - 1 ? "#ffe27a" : "#ff8a3a";
          px(x - k, y, c);
          px(x + k, y, c);
          if (k < arm - 1) {
            px(x, y - k, c);
            px(x, y + k, c);
          }
        }
        if (m > 2) {
          R("#ffffff", x - 1, y - 1, 3, 3);
          px(x - 2, y - 2, "#ffe9a0");
          px(x + 2, y - 2, "#ffe9a0");
        }
        X.muz[s]--;
      }
      if (X.cut) {
        const { x, y } = M.nose;
        R(f >> 1 & 1 ? "#d8ffe0" : "#7dffa0", x - 2, y, 5, 2);
        R("#d8ffe0", x - 1, y - 1, 3, 1);
      }
    }
    function bone(x0, y0, x1, y1, P) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      let nx = -dy / l, ny = dx / l;
      if (nx * -0.55 + ny * -0.83 < 0) {
        nx = -nx;
        ny = -ny;
      }
      const band = [[2.5, P.H[0]], [-2.5, P.H[0]], [2, P.H[0]], [-2, P.H[0]], [1.5, P.S[6]], [1, P.S[5]], [0.5, P.S[4]], [0, P.S[4]], [-0.5, P.S[3]], [-1, P.S[2]], [-1.5, P.S[1]]];
      for (const [k, c] of band) line(x0 + nx * k, y0 + ny * k, x1 + nx * k, y1 + ny * k, c);
      for (let s = 6; s < l - 4; s += 9) {
        const x = x0 + dx * s / l, y = y0 + dy * s / l;
        px(x + nx, y + ny, P.H[0]);
        px(x, y, P.S[6]);
      }
    }
    function joint(x, y, P) {
      R(P.H[0], x - 3, y - 3, 7, 7);
      R(P.S[3], x - 2, y - 2, 5, 5);
      px(x - 2, y - 2, P.S[6]);
      px(x - 1, y - 2, P.S[5]);
      px(x - 2, y - 1, P.S[5]);
      R(P.S[1], x - 1, y + 2, 4, 1);
      R(P.S[1], x + 2, y - 1, 1, 4);
      px(x, y, P.H[0]);
    }
    function drawRail(P) {
      const r = rail();
      for (let x = r.x0; x < r.x1; x++) {
        const y = r.y[x];
        if (K.solidAt(x, y) || K.solidAt(x, y + 1)) continue;
        px(x, y - 1, P.H[0]);
        px(x, y, P.S[5]);
        px(x, y + 1, P.S[3]);
        px(x, y + 2, P.S[1]);
        px(x, y + 3, P.H[0]);
        if ((x - r.x0) % 32 === 4) {
          px(x, y - 2, P.H[0]);
          px(x, y, P.S[6]);
          px(x + 1, y + 1, P.S[2]);
        }
      }
    }
    function drawRig() {
      if (!X.rigSeen) return;
      const P = pal(), f = K.frame();
      drawRail(P);
      const r = X.rig, Rl = rail();
      if (!r) return;
      const tx = Math.round(r.x), ty = Math.round(r.y), sx = Math.max(Rl.x0 + 9, Math.min(Rl.x1 - 10, Math.round(200 + (tx - 200) * 0.6))), sy = Rl.y[sx];
      R(P.H[0], sx - 10, sy - 3, 21, 9);
      for (let x = sx - 9; x <= sx + 9; x++) for (let y = sy - 2; y <= sy + 4; y++) px(x, y, y === sy - 2 ? P.S[6] : y === sy + 4 ? P.S[1] : dz2(x, y) < 0.5 - (y - sy) / 12 ? P.S[4] : P.S[3]);
      for (const bx of [sx - 7, sx + 6]) {
        px(bx, sy, P.H[0]);
        px(bx, sy - 1, P.S[6]);
      }
      R(r.stowed ? "#5a3a10" : f >> 3 & 1 ? "#ffb030" : "#a05a10", sx - 1, sy - 5, 3, 2);
      const ax = sx, ay = sy + 5, ex0 = r.stowed ? sx + (sx < 200 ? -5 : 5) : tx, ey0 = r.stowed ? sy + 14 : ty - 6;
      const dx = ex0 - ax, dy = ey0 - ay, d = Math.hypot(dx, dy) || 1, half = d / 2, L = half * 1.08 + 4, out = Math.sqrt(Math.max(0, L * L - half * half)), side = ax < 200 ? -1 : 1;
      let nx = -dy / d, ny = dx / d;
      if (nx * side < 0) {
        nx = -nx;
        ny = -ny;
      }
      const elx = Math.round(ax + dx / 2 + nx * out), ely = Math.round(Math.max(sy + 4, ay + dy / 2 + ny * out));
      bone(ax, ay, elx, ely, P);
      bone(elx, ely, ex0, ey0, P);
      joint(ax, ay, P);
      joint(elx, ely, P);
      R(P.H[0], ex0 - 3, ey0 - 2, 7, 8);
      R(P.S[4], ex0 - 2, ey0 - 1, 5, 5);
      R(P.S[6], ex0 - 2, ey0 - 1, 5, 1);
      R("#ffb030", ex0 - 2, ey0 + 3, 5, 1);
      if (r.stowed) return;
      R(f >> 1 & 1 ? "#8ac0ff" : "#3a7aff", tx - 1, ty - 2, 2, 2);
      if (r.spark > 0) {
        const q = r.spark | 0;
        R("#ffffff", tx - 2, ty - 1, 5, 3);
        R("#ffffff", tx, ty - 3, 1, 7);
        R("#9ad8ff", tx - 4 - (q & 3), ty, 9 + (q & 3) * 2, 1);
        R("#9ad8ff", tx, ty - 5 - (q & 3), 1, 11 + (q & 3) * 2);
        for (let k = 0; k < 14; k++) {
          const a = K.rnd() * 6.2832, dd = K.rnd() * Math.max(2, 20 - q);
          px(tx + Math.cos(a) * dd, ty + Math.abs(Math.sin(a)) * dd * 1.3, k & 1 ? "#ffe27a" : "#ffffff");
        }
      }
    }
    function where(w) {
      if (w.module) {
        const i = K.insts().find((q) => q.mod === w.module);
        if (i) return { x: i.cx, y: i.cy, rad: i.rad || 8 };
      }
      return w.x != null ? { x: w.x, y: w.y, rad: w.rad || 8 } : null;
    }
    function bracket(x, y, q, c) {
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        R(c, x + a * q - (a > 0 ? 3 : 0), y + b * q, 4, 1);
        R(c, x + a * q, y + b * q - (b > 0 ? 3 : 0), 1, 4);
      }
    }
    function drawEdge(hull) {
      const pulse = hull < 0.25 ? 0.22 + 0.16 * Math.sin(K.frame() / 60 * 6) : 0, amt = K.calm() ? 0 : Math.max(X.hurt / 16, pulse), lvl = Math.round(amt * 32);
      if (lvl < 1) return;
      if (lvl !== X.edgeLvl) {
        X.edgeLvl = lvl;
        const a = lvl / 32, d = edgeImg.data;
        d.fill(0);
        for (let y = 0; y < H; y++) for (let x = X0; x < X1; x++) {
          const e = Math.min(x - X0, y, X1 - 1 - x, H - 1 - y);
          if (e >= EDGE) {
            x = X1 - 1 - EDGE;
            continue;
          }
          if (dz2(x, e) < a * (1 - e / EDGE)) {
            const o = (y * VW + x - X0) * 4;
            d[o] = 255;
            d[o + 1] = 42;
            d[o + 2] = 26;
            d[o + 3] = 255;
          }
        }
        edgeX.putImageData(edgeImg, 0, 0);
      }
      K.vx.drawImage(edgeC, X0, 0);
    }
    function drawTop(S) {
      const f = K.frame(), blink = f >> 3 & 1;
      if (X.brackets && blink) {
        for (const fi of S.fires) bracket(fi.x, fi.y - 8, 9, X.empty ? "#6a2a24" : "#ff5a48");
        for (const i of K.insts()) if (i.dmg && !X.work.some((w) => w.live && w.module === i.mod)) bracket(Math.round(i.cx), Math.round(i.cy), Math.max(8, Math.min(16, (i.rad || 8) + 2)), i.dmg > 1 ? "#ff8a3a" : "#ffd24a");
      }
      for (const w of X.work) {
        const p = where(w);
        if (!p) continue;
        const x = Math.max(2, Math.min(W - BAR_W - 3, Math.round(p.x) - BAR_W / 2)), y = Math.max(3, Math.min(H - 6, Math.round(p.y - p.rad) - 7));
        R("#04050b", x - 1, y - 1, BAR_W + 2, 5);
        R("#2a3040", x, y, BAR_W, 3);
        R(w.live ? "#7dffa0" : "#3d8a55", x, y, Math.round(BAR_W * Math.max(0, Math.min(1, w.t / (w.need || 1)))), 3);
        if (w.live && f % 7 < 3) {
          const cx = Math.round(p.x + Math.sin(f * 0.7) * 4), cy = Math.round(p.y + Math.cos(f * 0.9) * 3), z = 1 + f % 3;
          R("#bfe8ff", cx - z, cy, z * 2 + 1, 1);
          R("#bfe8ff", cx, cy - z, 1, z * 2 + 1);
          px(cx, cy, "#ffffff");
        }
      }
      drawEdge(S.hull);
    }
    function lights(add, warm, cool) {
      const M = mounts();
      for (let s = 0; s < 2; s++) if (X.muz[s] > 0) add(warm, M.guns[s].x, M.guns[s].y, 80, 0.25 * X.muz[s]);
      if (X.cut) add(cool, M.nose.x, M.nose.y, 30, 0.45);
      const r = X.rig;
      if (r && !r.stowed && r.spark > 0) add(cool, r.x, r.y, 90, 1.1);
      for (const w of X.work) if (w.live && K.frame() % 7 < 3) {
        const p = where(w);
        if (p) add(cool, p.x, p.y, 40, 0.7);
      }
    }
    return {
      step,
      drawGlass,
      drawRig,
      drawTop,
      lights,
      get jolt() {
        return [X.jx, X.jy];
      },
      /** A new ship: measure its mounts and rail again; drop what was on the old glass. */
      reship() {
        X.mounts = null;
        X.rail = null;
        X.ticks = [];
        X.edgeLvl = -1;
      },
      clear() {
        X.ticks = [];
        X.muz = [0, 0];
        X.hurt = 0;
        X.recoil = 0;
        X.jx = X.jy = 0;
      },
      recoil(a = 3) {
        if (!K.calm()) X.recoil = Math.max(X.recoil, +a || 0);
      },
      hurt(a = 16) {
        X.hurt = Math.max(X.hurt, +a || 0);
      },
      scuff(x, y) {
        x = Math.round(x);
        y = Math.round(y);
        if (!K.glassAt(x, y)) return false;
        X.ticks.push({ x, y, t: 0, s: K.rnd() * SCUFFS.length | 0 });
        if (X.ticks.length > 40) X.ticks.shift();
        K.emit("scuff", { x, y });
        return true;
      },
      muzzle(side) {
        X.muz[side ? 1 : 0] = 5;
      },
      emitter(on) {
        X.cut = !!on;
      },
      mounts() {
        const M = mounts();
        return { guns: M.guns.map((g) => ({ ...g })), nose: { ...M.nose } };
      },
      setWork(list, o) {
        X.work = (list || []).map((w) => ({ ...w }));
        if (o && o.brackets != null) X.brackets = !!o.brackets;
        if (o && o.empty != null) X.empty = !!o.empty;
      },
      rig(r) {
        if (r) {
          X.rig = { x: +r.x, y: +r.y, spark: +r.spark || 0, stowed: !!r.stowed };
          X.rigSeen = true;
        } else X.rig = null;
      },
      get rigState() {
        return X.rig ? { ...X.rig } : null;
      },
      railY(x) {
        const r = rail();
        return r.y[Math.max(0, Math.min(W - 1, Math.round(x)))];
      }
    };
  }

  // src/palette.js
  var hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function palOf(k) {
    const K = KIT_STYLE[k] || KIT_STYLE.cockpit6, h = (r) => r.map(hex);
    const HH = h(K.H), B = K.body === "M" ? [HH[0], HH[2], HH[3], HH[4], HH[5], HH[6], hex(K.FR[3])] : h(K[K.body]);
    return { K, H: HH, FR: h(K.FR), S: h(K.S), B, HAZ: h(K.haz), paint: hex(K.paint) };
  }

  // src/blast.js
  var FLAVOURS = {
    fuel: { pal: [[255, 255, 238], [255, 238, 160], [255, 196, 74], [244, 134, 38], [204, 74, 28], [138, 40, 24]], smoke: [[46, 42, 44], [26, 24, 26], [12, 11, 12]] },
    oil: { pal: [[255, 232, 170], [252, 184, 70], [232, 112, 26], [196, 62, 14], [140, 32, 10], [84, 18, 8]], smoke: [[34, 28, 26], [18, 14, 13], [7, 5, 5]] },
    reactor: { pal: [[255, 255, 255], [224, 250, 255], [150, 222, 255], [86, 156, 255], [240, 150, 70], [170, 72, 36]], smoke: [[238, 242, 248], [198, 206, 216], [150, 158, 172]] },
    electric: { pal: [[255, 255, 255], [226, 238, 255], [164, 198, 255], [108, 138, 250], [68, 86, 208], [38, 46, 140]], smoke: [[152, 154, 162], [112, 114, 124], [76, 78, 88]] },
    chemical: { pal: [[255, 255, 228], [238, 250, 146], [186, 218, 66], [126, 176, 38], [78, 126, 30], [42, 78, 22]], smoke: [[112, 126, 102], [80, 92, 74], [50, 60, 46]] }
  };
  var RADII = [8, 12, 16, 24, 32, 48, 64];
  var snapR = (r) => RADII.reduce((b, v) => Math.abs(v - r) < Math.abs(b - r) ? v : b, RADII[0]);
  var RECIPE_NAMES = ["pop", "burst", "fuel", "string", "reactor", "crackle", "rupture"];
  var variants = (R) => R >= 48 ? 2 : 3;
  var shapeOf = (R, v) => (R >= 48 ? ["billow", "lopsided"] : R >= 24 ? ["round", "lopsided", "billow"] : ["burst", "round", "lopsided"])[v];
  var framesOf = (R) => R >= 48 ? 16 : R >= 24 ? 14 : 10;
  var dz3 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var css2 = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
  function painter2(K, flav, R, v, f) {
    const F = FLAVOURS[flav], shape = shapeOf(R, v), N = framesOf(R), seed = R * 7919 + v * 104729 + flav.length * 31 + flav.charCodeAt(0) * 977 | 0;
    const r = mulberry(seed), n = shape === "billow" ? 48 : shape === "burst" ? 14 : 24;
    const rag = Array.from({ length: n }, (_, k) => shape === "burst" ? k % 2 ? 0.42 + r() * 0.2 : 0.86 + r() * 0.14 : 0.72 + r() * 0.28);
    const lumps = shape === "billow" ? Array.from({ length: 9 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]) : [];
    const th = r() * 6.28, ct = Math.cos(th), st = Math.sin(th), lop = shape === "lopsided";
    const t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)) * (lop ? 0.74 : 1), heat = 1 - t;
    const reach = (rad * (lop ? 1.4 : 1.25)) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
    lumps.forEach(([la, lr, ls], k) => {
      lx[k] = Math.cos(la) * lr * rad;
      ly[k] = Math.sin(la) * lr * rad;
      lw[k] = ls * rad * 1.6;
    });
    const ramp3 = [...F.pal, ...F.smoke], last = ramp3.length - 1, burnt = (t - 0.55) * 1.8;
    const canvas = K.canvasOf(S, S), cx = canvas.getContext("2d"), im = cx.createImageData(S, S), px = im.data;
    let y = 0;
    return { canvas, rows(count) {
      for (const y1 = Math.min(S, y + count); y < y1; y++) for (let x = 0; x < S; x++) {
        let dx = x - R, dy = y - R;
        if (dx * dx + dy * dy > reach) continue;
        if (lop) {
          const u = dx * ct + dy * st, w = -dx * st + dy * ct;
          dx = u / 1.35 + rad * 0.12;
          dy = w / 0.78;
        }
        const a = Math.atan2(dy, dx), k = (a + Math.PI) / 6.2832 * n, k0 = Math.floor(k), uu = k - k0, e0 = rag[k0 % n], e1 = rag[(k0 + 1) % n];
        let d = hyp(dx, dy) / (rad * (e0 + (e1 - e0) * uu));
        for (let q = 0; q < nl; q++) {
          const ld = hyp(dx - lx[q], dy - ly[q]) / lw[q];
          d = Math.min(d, 0.55 + ld * 0.5);
        }
        if (d > 1) continue;
        const z = dz3(x, y);
        if (t > 0.55 && d < burnt && z < 0.9) continue;
        if (t > 0.6 && z > 1.4 - t) continue;
        const val = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3, c = ramp3[Math.max(0, Math.min(last, Math.floor(val * ramp3.length * 0.6)))], o = (y * S + x) * 4;
        px[o] = c[0];
        px[o + 1] = c[1];
        px[o + 2] = c[2];
        px[o + 3] = 255;
      }
      if (y >= S && count > 0) cx.putImageData(im, 0, 0);
      return y >= S;
    } };
  }
  function puffSprite(K, flav, r, lv) {
    const S = 2 * r + 1, c = K.canvasOf(S, S), x = c.getContext("2d"), im = x.createImageData(S, S), d = im.data, sm = FLAVOURS[flav].smoke;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const dx = i - r, dy = j - r, e = hyp(dx, dy) / (r + 0.5);
      if (e > 1) continue;
      if (BAYER[j & 3][i & 3] >= lv * 4 - (e > 0.7 ? 3 : 0)) continue;
      const col = dx + dy < -r * 0.5 ? sm[0] : dx + dy > r * 0.6 ? sm[2] : sm[1], o = (j * S + i) * 4;
      d[o] = col[0];
      d[o + 1] = col[1];
      d[o + 2] = col[2];
      d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  function flashSprite(K, R, lv) {
    const S = 2 * R + 1, c = K.canvasOf(S, S), x = c.getContext("2d"), im = x.createImageData(S, S), d = im.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const e = hyp(i - R, j - R) / (R + 0.5);
      if (e > 1 || BAYER[j & 3][i & 3] >= [16, 9, 4][lv] - (e > 0.6 ? 2 : 0)) continue;
      const o = (j * S + i) * 4;
      d[o] = 255;
      d[o + 1] = 252;
      d[o + 2] = 236;
      d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  var PUFF_R = [2, 3, 4, 6, 8, 11];
  var CACHE = /* @__PURE__ */ new WeakMap();
  function createBlasts(K, onBlast) {
    const C = K.envKey && CACHE.get(K.envKey) || { sets: /* @__PURE__ */ new Map(), puffs: /* @__PURE__ */ new Map(), flashes: /* @__PURE__ */ new Map(), queue: [], job: null };
    if (K.envKey) CACHE.set(K.envKey, C);
    let list = [], puffs = [], frame = 0, lastPop = -99, lastRing = -99;
    const setOf = (flav, R, v) => {
      const k = flav + ":" + R + ":" + v;
      let s = C.sets.get(k);
      if (!s) C.sets.set(k, s = { flav, R, v, N: framesOf(R), frames: [] });
      return s;
    };
    const frameOf = (s, f) => {
      if (!s.frames[f]) {
        const p = painter2(K, s.flav, s.R, s.v, f);
        p.rows(2 * s.R + 1);
        s.frames[f] = p.canvas;
      }
      return s.frames[f];
    };
    const puffOf = (flav, si, lv) => {
      const k = flav + si + ":" + lv;
      let c = C.puffs.get(k);
      if (!c) C.puffs.set(k, c = puffSprite(K, flav, PUFF_R[si], lv));
      return c;
    };
    const flashOf = (R, lv) => {
      const k = R + ":" + lv;
      let c = C.flashes.get(k);
      if (!c) C.flashes.set(k, c = flashSprite(K, R, lv));
      return c;
    };
    function want(flav, R) {
      for (let v = 0; v < variants(R); v++) {
        const s = setOf(flav, R, v);
        if (!s.queued) {
          s.queued = true;
          C.queue.push(s);
        }
      }
    }
    function warm(budget) {
      while (budget > 0) {
        if (!C.job) {
          let q = null, f = -1;
          while (C.queue.length) {
            q = C.queue[0];
            f = -1;
            for (let i = 0; i < q.N; i++) if (!q.frames[i]) {
              f = i;
              break;
            }
            if (f >= 0) break;
            C.queue.shift();
            q = null;
          }
          if (!q) return;
          C.job = { q, f, p: painter2(K, q.flav, q.R, q.v, f) };
        }
        const j = C.job, S = 2 * j.q.R + 1, n = Math.max(1, Math.min(S, Math.ceil(budget / S)));
        budget -= n * S;
        if (j.p.rows(n)) {
          if (!j.q.frames[j.f]) j.q.frames[j.f] = j.p.canvas;
          C.job = null;
        }
      }
    }
    function ball(B, R, dx, dy, delay, rate, flav) {
      const v = B.r() * variants(R) | 0;
      B.balls.push({ s: setOf(flav || B.flav, R, v), dx: Math.round(dx), dy: Math.round(dy), delay: delay | 0, rate: rate || (R >= 48 ? 3 : 2), fl: B.r() < 0.5, tn: B.r() * 4 | 0, main: !B.balls.length });
    }
    function ring(B, kind, delay, sp, life) {
      const r = B.r();
      B.rings.push({ kind, delay: delay | 0, sp, life, ratio: kind === "ellipse" ? 0.35 + r * 0.25 : 1, rot: B.r() * 3.14, size: kind === "dust" ? 3 : B.R >= 32 ? 2 : 1 });
    }
    function tongues(B, n, delay, len) {
      for (let k = 0; k < n; k++) {
        const a = B.dir != null ? B.dir + (B.r() - 0.5) * 1.6 : B.r() * 6.28, v = len * (0.12 + B.r() * 0.1);
        B.tongues.push({ delay: delay + B.r() * 4 | 0, a, v, x: 0, y: 0, life: 0, max: 14 + (B.r() * 12 | 0), trail: [] });
      }
    }
    function sparks(B, n, sp) {
      for (let k = 0; k < n; k++) {
        const a = B.r() * 6.28, v = sp * (0.4 + B.r());
        B.sparks.push({ x: 0, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 12 + B.r() * 24 });
      }
    }
    const R_ = (B, f, lo = 8) => snapR(Math.max(lo, B.R * f));
    const RECIPES = {
      pop(B) {
        ball(B, B.R, 0, 0, 0);
        if (B.r() < 0.5) ball(B, R_(B, 0.6), (B.r() - 0.5) * B.R, (B.r() - 0.5) * B.R, 3 + B.r() * 6);
        if (B.r() < 0.2) ring(B, "thin", 1, 3 + B.R * 0.1, 10);
        sparks(B, 6, 2);
        B.smoke = 1 + (B.r() * 2 | 0);
        B.flash = B.R >= 16 ? 1 : 0;
      },
      burst(B) {
        ball(B, B.R, 0, 0, 0);
        const n = 2 + (B.r() * 2 | 0);
        for (let k = 0; k < n; k++) {
          const a = B.r() * 6.28, d = B.R * (0.5 + B.r() * 0.7);
          ball(B, R_(B, 0.4 + B.r() * 0.3), Math.cos(a) * d, Math.sin(a) * d, 3 + B.r() * 18);
        }
        tongues(B, B.r() * 4 | 0, 0, B.R * 2);
        if (B.r() < 0.7) ring(B, "thin", 1, 3 + B.R * 0.12, 14);
        sparks(B, 12, 2.6);
        B.smoke = 3 + (B.r() * 3 | 0);
        B.flash = 2;
      },
      fuel(B) {
        ball(B, B.R, 0, 0, 0, 0, B.r() < 0.5 ? "oil" : "fuel");
        const n = 3 + (B.r() * 3 | 0);
        for (let k = 0; k < n; k++) {
          const a = B.r() * 6.28, d = B.R * (0.4 + B.r() * 0.9);
          ball(B, R_(B, 0.35 + B.r() * 0.35), Math.cos(a) * d, Math.sin(a) * d, 4 + B.r() * 26, 0, B.r() < 0.4 ? "oil" : "fuel");
        }
        tongues(B, 3 + (B.r() * 4 | 0), 0, B.R * 2.2);
        if (B.r() < 0.5) ring(B, B.r() < 0.5 ? "dust" : "thin", 2, 2 + B.R * 0.08, 24);
        sparks(B, 16, 3);
        B.smoke = 6 + (B.r() * 5 | 0);
        B.flash = 2;
        B.patch = 30 + (B.r() * 30 | 0);
      },
      string(B) {
        const n = 4 + (B.r() * 5 | 0), a = B.dir != null ? B.dir : B.r() * 6.28, step2 = B.R * 0.8;
        for (let k = 0; k < n; k++) ball(B, R_(B, k === 0 ? 1 : 0.5 + B.r() * 0.4), Math.cos(a) * step2 * k + (B.r() - 0.5) * 6, Math.sin(a) * step2 * k + (B.r() - 0.5) * 6, k * (3 + B.r() * 3));
        sparks(B, 10, 2.4);
        B.smoke = n;
        B.flash = 1;
      },
      reactor(B) {
        ball(B, B.R, 0, 0, 0, 0, "reactor");
        for (let k = 0; k < 2; k++) {
          const a = B.r() * 6.28, d = B.R * 0.7;
          ball(B, R_(B, 0.35), Math.cos(a) * d, Math.sin(a) * d, 6 + B.r() * 14, 0, "electric");
        }
        ring(B, "double", 0, 5 + B.R * 0.14, 18);
        tongues(B, 6 + (B.r() * 5 | 0), 0, B.R * 2.4);
        sparks(B, 20, 3.4);
        B.smoke = 6 + (B.r() * 3 | 0);
        B.smokeFlav = "reactor";
        B.flash = 3;
      },
      crackle(B) {
        const n = 2 + (B.r() * 3 | 0);
        for (let k = 0; k < n; k++) ball(B, B.r() < 0.6 ? 8 : 12, (B.r() - 0.5) * B.R * 1.6, (B.r() - 0.5) * B.R * 1.6, k * (2 + B.r() * 8), 2, "electric");
        sparks(B, 18, 2.2);
        B.smoke = 2;
        B.smokeFlav = "electric";
      },
      rupture(B) {
        tongues(B, 5 + (B.r() * 5 | 0), 0, B.R * 2.6);
        ball(B, B.R, 0, 0, 4);
        for (let k = 0; k < 2; k++) {
          const a = (B.dir ?? B.r() * 6.28) + (B.r() - 0.5) * 1.2, d = B.R * (0.6 + B.r() * 0.6);
          ball(B, R_(B, 0.45), Math.cos(a) * d, Math.sin(a) * d, 8 + B.r() * 12);
        }
        ring(B, "ellipse", 4, 4 + B.R * 0.12, 18);
        sparks(B, 14, 3);
        B.smoke = 4 + (B.r() * 3 | 0);
        B.flash = 2;
      }
    };
    const STRENGTH = { pop: 0.5, burst: 1, fuel: 1.6, string: 1.1, reactor: 2, crackle: 0.35, rupture: 1.4 };
    function add(recipe, x, y, o = {}) {
      const R = snapR(o.R || 24), r = mulberry(o.seed ?? x * 73856093 ^ y * 19349663 ^ frame * 83492791 ^ list.length), flav = FLAVOURS[o.flav] ? o.flav : "fuel";
      const B = { recipe, x: Math.round(x), y: Math.round(y), R, flav, smokeFlav: null, r, t: -(o.delay | 0), layer: o.layer || "in", dir: o.dir, balls: [], rings: [], tongues: [], sparks: [], smoke: 0, flash: 0, patch: 0, fired: false, quiet: !!o.quiet };
      (RECIPES[recipe] || RECIPES.burst)(B);
      B.smokeFlav = B.smokeFlav || flav;
      B.strength = (STRENGTH[recipe] || 1) * (R / 24);
      B.end = Math.max(...B.balls.map((b) => b.delay + b.rate * b.s.N), ...B.rings.map((g) => g.delay + g.life), ...B.tongues.map((g) => g.delay + g.max), 40, B.patch);
      list.push(B);
      return B;
    }
    function puff(x, y, flav, vx = 0, vy = 0, si = 1, max = 50, layer = "in") {
      if (puffs.length > 160) return;
      puffs.push({ x, y, vx, vy, flav: FLAVOURS[flav] ? flav : "fuel", si, s0: si, life: 0, max, layer });
    }
    function step() {
      frame++;
      for (const B of list) {
        B.t++;
        if (B.t < 1) continue;
        if (!B.fired) {
          B.fired = true;
          if (onBlast) onBlast(B.x, B.y, B.strength, B.R * 3.2, B.flav, B.layer, B);
        }
        for (const b of B.balls) if (!b.main && B.t === Math.max(1, b.delay) && !B.quiet && frame - lastPop >= 5) {
          lastPop = frame;
          K.emit("pop", { x: B.x + b.dx, y: B.y + b.dy, size: +(b.s.R / 24).toFixed(2), flavour: b.s.flav, outside: B.layer === "out" });
        }
        for (const g of B.rings) if (B.t === Math.max(1, g.delay) && !B.quiet && frame - lastRing >= 6) {
          lastRing = frame;
          K.emit("ring", { x: B.x, y: B.y, outside: B.layer === "out" });
        }
        for (const tg of B.tongues) {
          if (B.t < tg.delay) continue;
          tg.life++;
          tg.x += Math.cos(tg.a) * tg.v;
          tg.y += Math.sin(tg.a) * tg.v;
          tg.v *= 0.9;
          tg.trail.unshift([tg.x, tg.y]);
          if (tg.trail.length > 8) tg.trail.pop();
          if (tg.life === tg.max) puff(B.x + tg.x, B.y + tg.y, B.smokeFlav, Math.cos(tg.a) * 0.3, Math.sin(tg.a) * 0.3 - 0.1, 1, 36 + B.r() * 24, B.layer);
        }
        for (const s of B.sparks) {
          s.life++;
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.95;
          s.vy *= 0.95;
        }
        for (const b of B.balls) {
          const age = B.t - b.delay, at = Math.round(b.rate * b.s.N * 0.55);
          if (age !== at) continue;
          const n = Math.max(2, Math.round(B.smoke * 1.6 * b.s.R / (B.R * (B.balls.length > 1 ? 1.4 : 1))));
          for (let k = 0; k < n; k++) {
            const a = B.r() * 6.28, d = b.s.R * (0.2 + B.r() * 0.5), si = Math.min(5, Math.max(1, Math.round(Math.log2(b.s.R / 4)) + (B.r() * 2 | 0)));
            puff(B.x + b.dx + Math.cos(a) * d, B.y + b.dy + Math.sin(a) * d, B.smokeFlav, Math.cos(a) * (0.2 + B.r() * 0.5), Math.sin(a) * (0.2 + B.r() * 0.5) - 0.12, si, 36 + B.r() * 36, B.layer);
          }
        }
      }
      list = list.filter((B) => B.t < B.end);
      let ahead = 2;
      for (const B of list) {
        if (B.t < -8) continue;
        for (const b of B.balls) {
          const age = B.t + 2 - b.delay;
          if (age < 0) continue;
          const f = age / b.rate | 0;
          if (f >= b.s.N || b.s.frames[f]) continue;
          frameOf(b.s, f);
          if (--ahead <= 0) break;
        }
        if (ahead <= 0) break;
      }
      for (const p of puffs) {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.si = Math.min(5, p.s0 + (p.life / p.max * 2.2 | 0));
      }
      puffs = puffs.filter((p) => p.life < p.max);
    }
    function blit(vx, c, x, y, fl, tn) {
      const h = c.width >> 1;
      if (!fl && !tn) {
        vx.drawImage(c, x - h, y - h);
        return;
      }
      vx.save();
      vx.translate(x, y);
      if (tn) vx.rotate(tn * 1.5707963267948966);
      if (fl) vx.scale(-1, 1);
      vx.drawImage(c, -h, -h);
      vx.restore();
    }
    function drawRing(vx, B, g) {
      const t = B.t - g.delay;
      if (t < 0 || t >= g.life) return;
      const pal = FLAVOURS[B.flav].pal, sm = FLAVOURS[B.smokeFlav].smoke, u = t / g.life;
      const parts = g.kind === "double" ? [[g.sp * 1.6, pal[0], 1, 0], [g.sp, pal[2], 2, 3]] : [[g.sp, null, g.size, 0]];
      for (const [sp, col0, size, lag] of parts) {
        const tt = t - lag;
        if (tt < 0) continue;
        const R = 4 + tt * sp;
        if (R > 260) continue;
        const c = col0 || (g.kind === "dust" ? sm[(tt >> 2) % 2] : u < 0.25 ? pal[0] : u < 0.55 ? pal[2] : pal[4]), keep = (g.kind === "dust" ? 0.55 : 1) - u;
        vx.fillStyle = css2(c);
        const ca = Math.cos(g.rot), sa = Math.sin(g.rot), stp = Math.max(0.012, 1.6 / R);
        for (let a = 0; a < 6.283; a += stp) {
          const ex = Math.cos(a) * R, ey = Math.sin(a) * R * g.ratio, x = Math.round(B.x + ex * ca - ey * sa), y = Math.round(B.y + ex * sa + ey * ca);
          if (dz3(x, y) < keep) vx.fillRect(x, y, size, size);
        }
      }
    }
    function draw(vx, layer, which = "all") {
      const calm = K.calm && K.calm();
      if (which !== "young") for (const p of puffs) {
        if (p.layer !== layer) continue;
        const lv = 4 - Math.floor(p.life / p.max * 4);
        if (lv < 1) continue;
        blit(vx, puffOf(p.flav, p.si, lv), Math.round(p.x), Math.round(p.y), false, 0);
      }
      for (const B of list) {
        if (B.layer !== layer || B.t < 1) continue;
        if (which === "young" && B.t >= 30) continue;
        if (which === "old" && B.t < 30) continue;
        const pal = FLAVOURS[B.flav].pal;
        if (!calm) for (const g of B.rings) drawRing(vx, B, g);
        for (const b of B.balls) {
          const age = B.t - b.delay;
          if (age < 0) continue;
          const f = age / b.rate | 0;
          if (f >= b.s.N) continue;
          blit(vx, frameOf(b.s, f), B.x + b.dx, B.y + b.dy, b.fl, b.tn);
        }
        if (B.patch && B.t > 10 && B.t < B.patch) for (let k = 0; k < 3; k++) {
          const s = setOf("fuel", 8, k % 3), f = 2 + (B.t + k * 3 >> 2) % 5, a = k * 2.1 + B.t * 0.05;
          blit(vx, frameOf(s, f), Math.round(B.x + Math.cos(a) * B.R * 0.4), Math.round(B.y + Math.sin(a) * B.R * 0.3 - (B.t & 3)), k & 1, 0);
        }
        for (const tg of B.tongues) {
          if (B.t < tg.delay || tg.life >= tg.max) continue;
          const u = tg.life / tg.max;
          for (let k = 0; k < tg.trail.length - 1; k++) {
            const [x0, y0] = tg.trail[k], [x1, y1] = tg.trail[k + 1], n = Math.max(1, Math.ceil(hyp(x1 - x0, y1 - y0))), ci = Math.min(pal.length - 1, k + (u * 3 | 0)), w = k < 2 && u < 0.6 ? 2 : 1;
            vx.fillStyle = css2(pal[ci]);
            for (let q = 0; q < n; q++) {
              const px = Math.round(B.x + x0 + (x1 - x0) * q / n), py = Math.round(B.y + y0 + (y1 - y0) * q / n);
              if (u > 0.5 && dz3(px, py) > 1.5 - u) continue;
              vx.fillRect(px, py, w, w);
            }
          }
        }
        for (const s of B.sparks) {
          if (s.life >= s.max) continue;
          const u = s.life / s.max;
          vx.fillStyle = css2(u < 0.3 ? pal[0] : u < 0.6 ? pal[2] : pal[4]);
          const x = Math.round(B.x + s.x), y = Math.round(B.y + s.y);
          vx.fillRect(x, y, 1, 1);
          if (u < 0.5) {
            const sp = hyp(s.vx, s.vy) || 1;
            vx.fillRect(Math.round(x - s.vx / sp * 2), Math.round(y - s.vy / sp * 2), 1, 1);
          }
        }
        if (B.flash && B.t <= B.flash + 2) blit(vx, flashOf(snapR(B.R * (0.45 + 0.1 * B.flash)), Math.max(0, Math.min(2, B.t - B.flash))), B.x, B.y, false, 0);
      }
    }
    return {
      add,
      puff,
      want,
      warm,
      step,
      draw,
      get count() {
        return list.length;
      },
      get smoke() {
        return puffs.length;
      },
      /** Live blasts (tests and the host's own checks). */
      get list() {
        return list;
      },
      clear() {
        list = [];
        puffs = [];
      }
    };
  }

  // src/annihilate.js
  var GRAVITY = 0.3;
  var ANNIHILATIONS = ["core", "chain", "shear", "impact", "hulk"];
  var WEIGHT = { impact: 0.22, chain: 0.24, core: 0.2, shear: 0.18, hulk: 0.16 };
  var VPX = 200;
  var VPY = 128;
  var REAR = ["tank", "tank", "crate", "crate", "crate", "engine", "fins", "fins", "pipe", "pipe", "rib", "rib", "slab", "girder", "plate", "bit", "bit", "core"];
  var S60 = (s) => Math.round(s * 60);
  var PLANS = {
    core: { cascade: [0, 1.5], bursts: [[0.05, 1.65, 10, "reactor,reactor,engine,hydraulics,leak"]], fires: 4, flicker: true, surge: 0.9, booms: [[0.35, 1.7, 4]], ejects: [], ring: 1.95, pelt: null, panes: { all: 1.8 }, rear: [[0.3, 1.8, 8]], wave: 26, breakup: 1.95, grid: [7, 6], speed: 5, grow: 0.03, flash: 0.95, roll: 0, cluster: "core", after: [2.3, 4.1, 8], debris: [0.5, 0.33, 0.17], dark: 4.6, darkLen: 0.9 },
    chain: { cascade: [0.6, 2.6], bursts: [[0.45, 2.8, 8, "engine,hydraulics,reactor,leak"]], fires: 3, booms: [[0, 2.7, 14, "walk"]], tank: 2.3, ejects: [[0.1, 2.7, 12]], ring: null, pelt: [0.5, 2.6, 12], panes: { stagger: [1.4, 2.6] }, rear: [[0.4, 2.8, 10]], wave: 20, breakup: 3, grid: [6, 6], speed: 3.6, grow: 0.025, flash: 0.85, roll: 0, cluster: "chain", after: [3.3, 5.2, 8], debris: [0.4, 0.35, 0.25], dark: 5.6, darkLen: 0.9 },
    shear: { cascade: [0.3, 1.6], bursts: [[0.2, 1.8, 6, "hydraulics,hydraulics,engine,leak"]], fires: 2, booms: [[0, 0.2, 1], [0.6, 1.7, 4, "far"]], ejects: [[0.05, 1.7, 8, "slab"]], ring: null, pelt: null, panes: { side: [0.7, 1.1] }, rear: [[0.1, 1.8, 8]], wave: 18, breakup: 1.9, grid: [4, 3], speed: 2.4, grow: 0.016, flash: 0.7, roll: 0.012, lurch: 30, cluster: "shear", after: [2.3, 4.8, 6], debris: [0.25, 0.4, 0.35], dark: 5.2, darkLen: 1 },
    impact: { cascade: [0, 0.4], bursts: [[0, 0.4, 3, "engine,hydraulics,reactor"]], near: true, fires: 1, booms: [[0, 0.3, 3, "side"], [0.6, 2.2, 5, "far"]], ejects: [[0, 0.4, 7, "side"]], ring: null, pelt: null, panes: { near: 0.05 }, rear: [], wave: 22, breakup: 0.45, grid: [6, 5], speed: 4.6, grow: 0.03, flash: 0.8, roll: 0, lurch: 34, cluster: "impact", after: [0.8, 3.6, 9], debris: [0.45, 0.35, 0.2], dark: 4, darkLen: 0.8 },
    hulk: { cascade: [0.1, 3.2], bursts: [[0.3, 4.2, 7, "leak,reactor,leak,hydraulics,engine"]], fires: 2, power: 0.35, booms: [[0, 3.8, 5, "far"]], crackles: [0.2, 4.4, 10], ejects: [[0.2, 4, 5, "drift"]], ring: null, pelt: null, panes: { one: 1.4 }, rear: [[0.3, 4.4, 9, "drift"]], wave: 0, breakup: null, flash: 0, roll: 18e-4, debris: [0.1, 0.3, 0.6], dark: 5.4, darkLen: 1.6 }
  };
  var WARM = {
    core: [["reactor", 24], ["reactor", 64], ["reactor", 48], ["fuel", 48], ["oil", 32], ["fuel", 32], ["electric", 16], ["fuel", 8]],
    chain: [["fuel", 24], ["oil", 24], ["fuel", 48], ["oil", 48], ["fuel", 64], ["fuel", 16], ["oil", 16], ["fuel", 32], ["fuel", 8]],
    shear: [["oil", 48], ["fuel", 48], ["fuel", 32], ["oil", 32], ["fuel", 16], ["fuel", 8]],
    impact: [["fuel", 64], ["oil", 48], ["fuel", 48], ["fuel", 32], ["oil", 32], ["fuel", 8]],
    hulk: [["electric", 8], ["electric", 12], ["fuel", 16], ["oil", 16], ["fuel", 24], ["fuel", 8]]
  };
  var WARM_BUDGET = 12e3;
  var dz4 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var ramp2 = (r, t, x, y) => {
    t = Math.max(0, Math.min(1, t)) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz4(x, y) < t - b ? 1 : 0))];
  };
  var HOT = [255, 176, 64];
  var WHITE = [255, 250, 230];
  function sprite(K, w, h, fn) {
    const c = K.canvasOf(w, h), x = c.getContext("2d"), im = x.createImageData(w, h), d = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = fn(i, j);
      if (!v) continue;
      const o = (j * w + i) * 4;
      d[o] = v[0];
      d[o + 1] = v[1];
      d[o + 2] = v[2];
      d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c;
  }
  var inPoly = (vs, x, y) => {
    let c = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      const [xi, yi] = vs[i], [xj, yj] = vs[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  var torn = (r, w, h, n, bite) => Array.from({ length: n }, (_, k) => {
    const a = k / n * 6.28, ca = Math.cos(a), sa = Math.sin(a), s = 1 / Math.max(Math.abs(ca) / (w / 2), Math.abs(sa) / (h / 2)), b = 1 - r() * bite;
    return [w / 2 + ca * s * b, h / 2 + sa * s * b];
  });
  function shadeMask(w, h, inside, body, P, hotRim, r) {
    const lit = P.FR[6], dark2 = P.H[1];
    return (x, y) => {
      if (!inside(x, y)) return null;
      const up = inside(x, y - 1), lf = inside(x - 1, y), dn = inside(x, y + 1), rt = inside(x + 1, y);
      if (!dn || !rt) return hotRim && (x * 7 + y * 13) % 5 === 0 ? HOT : dark2;
      if (!up || !lf) return hotRim && r() < 0.25 ? WHITE : lit;
      return body(x, y);
    };
  }
  var PARTS = {
    plate(K, P, r) {
      const w = 16 + (r() * 18 | 0), h = 9 + (r() * 11 | 0), vs = torn(r, w, h, 9, 0.45), stripe = r() < 0.35, seam = 6 + (r() * 5 | 0);
      return sprite(K, w, h, shadeMask(w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5), (x, y) => {
        if (stripe && y > h * 0.55 && y < h * 0.8) return ramp2(P.HAZ, (x + y) % 8 < 4 ? 0.9 : 0.1, x, y);
        if (x % seam === 0) return P.FR[1];
        if (x % seam === 2 && y % 4 === 2) return P.S[5];
        return ramp2(P.FR.slice(1, 6), 0.75 - y / (h * 1.6) - x / (w * 4), x, y);
      }, P, true, r));
    },
    slab(K, P, r) {
      const w = 40 + (r() * 30 | 0), h = 22 + (r() * 18 | 0), vs = torn(r, w, h, 14, 0.35), ribs = 9 + (r() * 4 | 0);
      return sprite(K, w, h, shadeMask(w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5), (x, y) => {
        if (y % ribs === 0) return P.FR[1];
        if (y % ribs === 1) return P.FR[5];
        if (x % 5 === 0 && y % ribs === 3) return P.S[5];
        if (y > h * 0.45 && y < h * 0.58) return ramp2(P.HAZ, (x + y) % 10 < 5 ? 0.9 : 0.15, x, y);
        return ramp2(P.FR.slice(1, 6), 0.7 - y / (h * 1.5), x, y);
      }, P, true, r));
    },
    girder(K, P, r) {
      const w = 26 + (r() * 24 | 0), h = 7, cell = 6;
      return sprite(K, w, h, (x, y) => {
        if (y === 0) return P.S[6];
        if (y === 1) return P.S[4];
        if (y === h - 1) return P.S[1];
        if (y === h - 2) return P.S[3];
        const u = x % cell, v = y - 2;
        if (u === v || u === cell - 1 - v) return P.S[u === v ? 5 : 2];
        return null;
      });
    },
    gun(K, P, r) {
      const w = 26 + (r() * 14 | 0), h = 9;
      return sprite(K, w, h, (x, y) => {
        if (x < 9) {
          if (y < 1 || y > 8) return null;
          return ramp2(P.S.slice(1, 6), 0.8 - y / 10 - (x === 8 ? 0.4 : 0), x, y);
        }
        if (y < 3 || y > 6) return x > w - 3 && (y === 2 || y === 7) ? P.S[3] : null;
        if (x >= w - 2) return P.S[0];
        return [P.S[6], P.S[4], P.S[2], P.S[1]][y - 3];
      });
    },
    nose(K, P, r) {
      const w = 30 + (r() * 10 | 0), h = 20 + (r() * 6 | 0);
      return sprite(K, w, h, shadeMask(w, h, (x, y) => {
        const u = x / w, half = h / 2 * (1 - u * u * 0.85);
        return Math.abs(y - h / 2) < half && !(x < 4 && y * 5 % 7 < 3);
      }, (x, y) => {
        if (Math.abs(x - w * 0.55) < 2) return ramp2(P.HAZ, 0.8, x, y);
        return ramp2(P.FR.slice(1, 7), 0.85 - y / h * 0.8, x, y);
      }, P, true, r));
    },
    pod(K, P, r) {
      const w = 28 + (r() * 8 | 0), h = 13;
      return sprite(K, w, h, (x, y) => {
        const e = Math.abs(y - 6) / 6.5;
        if (e > 1) return null;
        if (x < 4) return e < 0.6 ? x < 2 ? HOT : [255, 236, 170] : P.H[2];
        if (x % 7 === 0) return P.FR[1];
        return ramp2(P.FR.slice(1, 6), 0.85 - e * 0.5 - (y > 6 ? 0.3 : 0), x, y);
      });
    },
    dish(K, P, r) {
      const w = 15, h = 15;
      return sprite(K, w, h, (x, y) => {
        const d = Math.hypot(x - 7, y - 7);
        if (d > 7.2) return null;
        if (d > 6) return P.S[5];
        if (d < 1.2) return P.S[6];
        if (Math.abs(x - y) < 0.6 || Math.abs(x + y - 14) < 0.6) return P.S[2];
        return ramp2(P.S.slice(1, 5), 0.7 - (x + y) / 30, x, y);
      });
    },
    // the rest of her, which the cockpit never shows: what was behind us, thrown past when she goes
    tank(K, P, r) {
      const w = 22 + (r() * 10 | 0), h = 12 + (r() * 5 | 0), band = 6 + (r() * 3 | 0), haz = r() * w | 0;
      return sprite(K, w, h, (x, y) => {
        const e = Math.abs(y - (h - 1) / 2) / (h / 2), end = Math.min(x, w - 1 - x);
        if (e > 1 || end < 2 && e > 0.75) return null;
        if (Math.abs(x - haz) < 2) return ramp2(P.HAZ, y >> 1 & 1 ? 0.9 : 0.1, x, y);
        if (x % band === 0) return P.S[1];
        return ramp2(P.S.slice(1, 7), 0.92 - e * 0.55 - (y > h / 2 ? 0.25 : 0) - (end < 2 ? 0.2 : 0), x, y);
      });
    },
    crate(K, P, r) {
      const w = 13 + (r() * 8 | 0), h = 11 + (r() * 6 | 0), st = r() < 0.5;
      return sprite(K, w, h, (x, y) => {
        if (x === 0 || y === 0) return P.FR[5];
        if (x === w - 1 || y === h - 1) return P.H[1];
        if (x === 1 || y === 1 || x === w - 2 || y === h - 2) return P.FR[2];
        if (Math.abs(x * h - y * w) < w || Math.abs((w - x) * h - y * w) < w) return P.FR[2];
        if (st && y > h * 0.4 && y < h * 0.6) return ramp2(P.HAZ, (x + y) % 6 < 3 ? 0.9 : 0.1, x, y);
        return ramp2(P.FR.slice(2, 6), 0.7 - y / (h * 2), x, y);
      });
    },
    engine(K, P, r) {
      const w = 32 + (r() * 8 | 0), h = 18, bw = w - 10;
      return sprite(K, w, h, (x, y) => {
        if (x < bw) {
          if (y < 2 || y > h - 3) return x % 6 < 3 ? P.S[3] : null;
          if (x % 5 === 0) return P.H[2];
          if (y === 2) return P.S[5];
          return ramp2(P.S.slice(1, 5), 0.75 - y / h * 0.6, x, y);
        }
        const u = (x - bw) / 10, half = 4 + u * 5;
        if (Math.abs(y - h / 2) > half) return null;
        if (Math.abs(y - h / 2) > half - 1.5) return P.S[4];
        return u > 0.3 && Math.abs(y - h / 2) < half - 2 ? u > 0.7 ? HOT : [255, 236, 170] : P.H[1];
      });
    },
    // the bell, still lit
    fins(K, P, r) {
      const w = 24 + (r() * 10 | 0), h = 13 + (r() * 5 | 0);
      return sprite(K, w, h, (x, y) => {
        if (y < 3) return y === 0 ? P.S[6] : ramp2(P.S.slice(2, 6), 0.6, x, y);
        if (x % 3 === 2) return null;
        if ((x * 7 + y) % 11 === 0 && y > h - 4) return null;
        return x % 3 === 0 ? P.S[5] : P.S[2];
      });
    },
    pipe(K, P, r) {
      const w = 20 + (r() * 10 | 0), h = 14 + (r() * 8 | 0), t = 4;
      return sprite(K, w, h, (x, y) => {
        const onH = y < t && x < w - t, onV = x >= w - t && y < h, corner = x >= w - t && y < t;
        if (!onH && !onV) return null;
        const k = onH && !corner ? y : x - (w - t);
        if (onH && x % 9 === 0 || onV && y % 9 === 0) return P.S[6];
        return [P.S[5], P.S[4], P.S[2], P.S[1]][Math.min(3, k)];
      });
    },
    rib(K, P, r) {
      const R = 16 + (r() * 8 | 0), w = R * 2, h = R + 2;
      return sprite(K, w, h, (x, y) => {
        const d = Math.hypot(x - R, y - R);
        if (d > R || d < R - 4 || y > R) return null;
        const a = Math.atan2(y - R, x - R);
        if (d > R - 3 && d < R - 1 && Math.round(a * 6) % 2 === 0 && (x + y) % 4 === 0) return P.H[1];
        return d > R - 1.2 ? P.FR[5] : ramp2(P.FR.slice(1, 5), 0.6 - (R - d) / 8, x, y);
      });
    },
    core(K, P, r) {
      const w = 19, h = 19;
      return sprite(K, w, h, (x, y) => {
        const d = Math.hypot(x - 9, y - 9);
        if (d > 9.3) return null;
        if (x === 3 || x === 15 || y === 3 || y === 15) return d > 6 ? P.S[4] : null;
        if (d > 8) return P.S[3];
        return d < 3 ? [240, 255, 255] : d < 5 ? [150, 230, 255] : d < 7 ? [70, 150, 255] : [30, 60, 160];
      });
    },
    // the reactor's heart, still glowing
    bit(K, P, r) {
      const w = 3 + (r() * 5 | 0), h = 2 + (r() * 4 | 0), vs = torn(r, w, h, 6, 0.5), hot = r() < 0.4;
      return sprite(K, w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5) || x === w >> 1 && y === h >> 1 ? hot && r() < 0.5 ? HOT : ramp2(P.FR.slice(1, 6), 0.6 - y / h * 0.5, x, y) : null);
    }
  };
  function fadeTiles(K) {
    return Array.from({ length: 17 }, (_, lv) => sprite(K, 4, 4, (x, y) => BAYER[y][x] < lv ? [0, 0, 0] : null));
  }
  var CACHE2 = /* @__PURE__ */ new WeakMap();
  function createAnnihilation(K) {
    let A = null;
    const C = CACHE2.get(K.envKey) || { tiles: null };
    if (K.envKey) CACHE2.set(K.envKey, C);
    let tiles = C.tiles;
    const rnd = K.rnd, vx = K.vx;
    const { VW, X0, X1 } = K.view || { VW: W, X0: 0, X1: W }, base = K.base || ((x = 0, y = 0) => vx.setTransform(1, 0, 0, 1, x, y));
    const onView = (v) => Math.round(Math.max(X0, Math.min(X1, v)));
    const toScreen = (o) => [VPX + o.X / o.z, VPY + o.Y / o.z];
    const kit = createBlasts({ envKey: K.envKey, canvasOf: K.canvasOf, emit: K.emit, calm: K.calm }, (x, y, str, reach, flav, layer) => A && kick(x, y, str, reach, flav, layer));
    const seed = () => rnd() * 4294967296 >>> 0;
    function start(o = {}) {
      if (A) return A.kind;
      const kind = PLANS[o.kind] ? o.kind : pick3();
      const P = PLANS[kind], x = o.x ?? (kind === "impact" ? rnd() < 0.5 ? 40 + rnd() * 60 : 300 + rnd() * 60 : 120 + rnd() * 160), y = o.y ?? (kind === "core" ? 270 : kind === "impact" ? 80 + rnd() * 120 : 120 + rnd() * 80);
      const pal = palOf(K.ship()), sr = mulberry(rnd() * 1e9 | 0);
      A = {
        kind,
        P,
        x: Math.round(x),
        y: Math.round(y),
        f: 0,
        stage: "meltdown",
        pal,
        sr,
        parts: [],
        bits: [],
        pieces: null,
        cores: [],
        plan: [],
        roll: 0,
        vroll: 0,
        flash: 0,
        fadeLv: 0,
        done: false,
        sides: Math.sign(x - 200) || 1,
        own: o.outside !== false,
        down: typeof o.down === "function" ? o.down : null
      };
      tiles = C.tiles || (C.tiles = fadeTiles(K));
      kit.clear();
      for (const [fl, R] of WARM[kind]) kit.want(fl, R);
      if (P.breakup != null) A.cut = cutPlan();
      schedule(A);
      K.setHull(0);
      if (P.lurch) K.kick(A.x, A.y, P.lurch, 22);
      K.emit("annihilate", { kind, x: A.x, y: A.y, seconds: P.dark + P.darkLen });
      return kind;
    }
    function pick3() {
      let t = rnd() * 1, k = "chain";
      for (const [n, w] of Object.entries(WEIGHT)) if ((t -= w) < 0) {
        k = n;
        break;
      }
      return k;
    }
    const at = (s, fn) => A.plan.push([S60(s), fn]);
    const spread = ([t0, t1, n, how], fn) => {
      for (let k = 0; k < n; k++) at(t0 + (n > 1 ? (t1 - t0) * (how === "walk" ? k / (n - 1) : rnd()) : 0), () => fn(k, n, how));
    };
    function inside(recipe, x, y, o) {
      return kit.add(recipe, x, y, { ...o, layer: "in", seed: seed() });
    }
    function schedule(A2) {
      const P = A2.P;
      const list = K.insts().slice().sort((a, b) => Math.hypot(a.cx - A2.x, a.cy - A2.y) - Math.hypot(b.cx - A2.x, b.cy - A2.y));
      const n = P.near ? Math.ceil(list.length * 0.5) : list.length;
      list.slice(0, n).forEach((i, k) => at(P.cascade[0] + (P.cascade[1] - P.cascade[0]) * (k / Math.max(1, n - 1)), () => {
        K.breakInstrument(i, 2, [i.cx | 0, i.cy | 0], true);
        K.sparks(i.cx, i.cy, 6, true);
        K.shake(6);
        if (rnd() < 0.45) inside(rnd() < 0.6 ? "crackle" : "pop", i.cx, i.cy, { R: rnd() < 0.5 ? 12 : 16, flav: rnd() < 0.6 ? "electric" : "fuel", quiet: true });
      }));
      for (let k = 0; k < P.fires; k++) at(P.cascade[0] + rnd() * (P.cascade[1] - P.cascade[0]), () => {
        const i = list[rnd() * list.length | 0];
        K.fire(i ? i.cx : 60 + rnd() * 280, i ? i.cy : 280, 0.6 + rnd() * 0.4);
      });
      if (P.power != null) at(P.power, () => {
        K.power(false);
        K.emit("powerdown", {});
      });
      if (P.flicker) for (let s = 0.1; s < P.cascade[1]; s += 0.15 + rnd() * 0.15) at(s, () => K.flicker());
      if (P.surge != null) at(P.surge, () => {
        inside("reactor", A2.x, A2.y - 24, { R: 24, flav: "reactor" });
        K.shake(12);
        K.emit("explosion", { x: A2.x, y: A2.y - 24, size: 1, outside: false, recipe: "reactor", flavour: "reactor" });
      });
      if (P.crackles) spread(P.crackles, () => {
        const i = list[rnd() * list.length | 0];
        if (!i) return;
        inside("crackle", i.cx, i.cy, { R: 16, flav: "electric" });
        K.sparks(i.cx, i.cy, 8, true);
        if (rnd() < 0.4) K.flicker();
      });
      const panes = K.panes().filter((p) => !K.blown(p.i));
      if (P.panes.all != null) {
        panes.forEach((p, k) => at(P.panes.all - 0.03 * k, () => K.blowout(p.i)));
        at(P.panes.all, () => K.emit("breach", {}));
      }
      if (P.panes.stagger) {
        const ps = panes.slice().sort(() => rnd() - 0.5);
        ps.forEach((p, k) => at(P.panes.stagger[0] + (P.panes.stagger[1] - P.panes.stagger[0] - 0.45) * (k / Math.max(1, ps.length - 1)), () => K.fail(p.i)));
        at(P.panes.stagger[1], () => K.emit("breach", {}));
      }
      if (P.panes.side) {
        const ps = panes.slice().sort((a, b) => (b.cx - a.cx) * A2.sides);
        ps.slice(0, Math.max(1, Math.ceil(ps.length / 2))).forEach((p, k) => at(P.panes.side[k % 2], () => K.fail(p.i)));
        at(P.panes.side[1] + 0.45, () => K.emit("breach", {}));
      }
      if (P.panes.near != null) {
        const ps = panes.slice().sort((a, b) => Math.hypot(a.cx - A2.x, a.cy - A2.y) - Math.hypot(b.cx - A2.x, b.cy - A2.y)).slice(0, Math.max(1, Math.ceil(panes.length / 2)));
        at(0, () => K.hit("missile", A2.x, A2.y));
        ps.forEach((p, k) => at(P.panes.near + 0.03 * k, () => K.blowout(p.i)));
        at(P.panes.near, () => K.emit("breach", {}));
      }
      if (P.panes.one != null && panes.length && rnd() < 0.6) at(P.panes.one, () => K.fail(panes[rnd() * panes.length | 0].i));
      for (const b of P.booms) spread(b, (k, n2, how) => boomOut(how, k, n2));
      if (P.tank != null) at(P.tank, () => boomOut("tank"));
      for (const e of P.ejects) spread(e, (k, n2, how) => {
        eject(how);
        if (how !== "drift" && rnd() < 0.6) eject(how === "slab" ? "slab" : how);
      });
      if (P.ring != null) at(P.ring, () => {
        for (let k = 0; k < 10; k++) eject("ring", k / 10);
      });
      if (P.pelt) spread(P.pelt, () => pelt());
      for (const e of P.rear) spread(e, (k, n2, how) => rear(how === "drift"));
      for (const [t0, t1, n2, kinds] of P.bursts) {
        const ks = kinds.split(",");
        spread([t0, t1, n2], (k) => {
          const kind = ks[k % ks.length];
          K.moduleHit(kind);
          K.emit("burst", { kind });
        });
      }
      if (P.breakup != null) {
        at(Math.max(0, P.breakup - 0.25), () => cluster(9));
        at(Math.max(0, P.breakup - 0.1), () => {
          A2.pre = 0;
        });
        at(P.breakup + 0.02, () => {
          for (let k = 0; k < P.wave; k++) rear(false, true);
        });
        for (let k = 0; k < 5; k++) at(P.breakup + 0.12 + k * (0.12 + rnd() * 0.1), () => boomOut(k % 2 ? "far" : k === 2 ? "tank" : null));
        at(P.breakup, () => breakup());
        if (P.after) spread(P.after, () => after());
      }
      at(P.dark, () => {
        A2.stage = "dark";
        A2.darkAt = A2.f;
        K.emit("dark", {});
      });
      A2.plan.sort((a, b) => a[0] - b[0]);
    }
    function cluster(lead) {
      const x = A.x, y = A.y, s = A.sides, add = (rec, px, py, o) => inside(rec, px, py, { quiet: !(o.delay > 0), ...o, delay: (o.delay || 0) + lead });
      const core = (px, py, str, flav) => A.cores.push({ x: px, y: py, str, flav });
      if (A.kind === "core") {
        add("reactor", x, y - 10, { R: 64, flav: "reactor", delay: 0 });
        core(x, y - 10, 2.2, "reactor");
        const x2 = x + (rnd() - 0.5) * 120, y2 = y - 50 - rnd() * 30;
        add("reactor", x2, y2, { R: 48, flav: "reactor", delay: 6 });
        core(x2, y2, 1.6, "reactor");
        const n = 6 + (rnd() * 3 | 0);
        for (let k = 0; k < n; k++) {
          const a = k / n * 6.28 + rnd() * 0.5, d = 90 + rnd() * 60;
          add(rnd() < 0.5 ? "fuel" : "burst", x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * 0.7, { R: rnd() < 0.5 ? 32 : 48, flav: rnd() < 0.5 ? "fuel" : "oil", delay: 8 + rnd() * 22 });
        }
        for (let k = 0; k < 3; k++) add("fuel", X0 + 40 + rnd() * (VW - 80), 40 + rnd() * 200, { R: 48, flav: "oil", delay: 40 + rnd() * 30 });
      } else if (A.kind === "chain") {
        const ex = s > 0 ? X1 + 10 : X0 - 10, ey = y + (rnd() - 0.5) * 60;
        for (let k = 0; k < 5; k++) {
          const u = k / 4, px = ex + (x - ex) * u, py = ey + (y - ey) * u + (rnd() - 0.5) * 40;
          add(k % 2 ? "burst" : "fuel", px, py, { R: k < 2 ? 32 : 48, flav: rnd() < 0.5 ? "fuel" : "oil", delay: k * 4 });
          core(px, py, 1 + u, "fuel");
          if (k < 4) add("string", px, py, { R: 16, flav: "oil", dir: Math.atan2(y - ey, x - ex), delay: k * 4 + 2 });
        }
        add("burst", x, y, { R: 64, flav: "fuel", delay: 18 });
        core(x, y, 2, "fuel");
      } else if (A.kind === "shear") {
        add("string", x, 10, { R: 16, flav: "fuel", dir: Math.PI / 2, delay: 0 });
        add("string", x, 150, { R: 16, flav: "oil", dir: Math.PI / 2, delay: 3 });
        for (const side of [-1, 1]) {
          const px = x + side * (60 + rnd() * 30), py = y + (rnd() - 0.5) * 50;
          add("rupture", px, py, { R: 48, flav: side < 0 ? "oil" : "fuel", dir: side < 0 ? Math.PI : 0, delay: side < 0 ? 0 : 3 });
          core(px, py, 1.4, "fuel");
          add("fuel", px + side * 20, py + 40, { R: 32, flav: "fuel", delay: 10 + rnd() * 12 });
        }
        core(x, y, 0.8, "fuel");
      } else {
        const away = s > 0 ? Math.PI : 0;
        add("rupture", x, y, { R: 64, flav: "fuel", dir: away, delay: 0 });
        core(x, y, 2.2, "fuel");
        add("burst", x - s * 50, y - 40 + rnd() * 20, { R: 48, flav: "oil", delay: 3 });
        add("burst", x - s * 40, y + 40 + rnd() * 20, { R: 48, flav: "fuel", delay: 7 });
        add("fuel", x - s * (110 + rnd() * 40), y + (rnd() - 0.5) * 80, { R: 32, flav: "oil", delay: 12 + rnd() * 10 });
      }
    }
    function kick(x, y, str, reach, flav, layer) {
      if (layer === "in" && A.pieces) for (const p of A.pieces) {
        const dx = p.x - x, dy = p.y - y, d = hyp(dx, dy) || 1;
        if (d > reach) continue;
        const k = str * (1 - d / reach) * (p.cls === "stay" ? 0.35 : 1) * 1.4;
        p.vx += dx / d * k;
        p.vy += dy / d * k;
        p.va += (rnd() - 0.5) * 0.03 * str;
        p.heat = Math.max(p.heat, 0.7);
        p.flav = flav;
      }
      if (A.own) for (const p of A.parts) {
        if (p.at) continue;
        const [sx, sy] = toScreen(p), dx = sx - x, dy = sy - y, d = hyp(dx, dy) || 1;
        if (d > reach) continue;
        const k = str * (1 - d / reach) * (p.cls === "stay" ? 0.3 : 0.8);
        p.vX += dx / d * k * p.z;
        p.vY += dy / d * k * p.z;
        p.va += (rnd() - 0.5) * 0.05 * str;
        p.burn = true;
        p.flav = flav;
      }
    }
    function debrisClass(big) {
      const [f, t, s] = A.P.debris, ws = s * (big ? 1.6 : 0.6), sum = f + t + ws, u = rnd() * sum;
      return u < ws ? A.down ? "tumble" : "stay" : u < ws + t ? "tumble" : "fling";
    }
    function after() {
      const ps = (A.pieces || []).filter((p) => p.x > X0 && p.x < X1 && p.y > 0 && p.y < H);
      const parts = A.own ? A.parts.filter((p) => !p.at && p.z < 4) : [];
      const recs = ["burst", "fuel", "pop", "burst", "string", "fuel"], rec = recs[rnd() * recs.length | 0];
      if (ps.length && (rnd() < 0.7 || !parts.length)) {
        const p = ps[rnd() * ps.length | 0], R = snapR(Math.max(16, Math.min(48, Math.sqrt(p.w * p.h) * 0.7)));
        const flav = p.flav === "reactor" && rnd() < 0.5 ? "reactor" : rnd() < 0.45 ? "oil" : "fuel";
        inside(flav === "reactor" ? "reactor" : rec, p.x, p.y, { R, flav });
        K.emit("explosion", { x: Math.round(p.x), y: Math.round(p.y), size: +(R / 24).toFixed(2), outside: false, recipe: rec, flavour: flav });
        if (rnd() < 0.4 && p.w > 12 && p.h > 12) split(p);
        return;
      }
      if (parts.length) {
        const p = parts[rnd() * parts.length | 0], [sx, sy] = toScreen(p), R = snapR(Math.max(8, Math.min(32, 28 / p.z)));
        kit.add(rec, sx, sy, { R, flav: rnd() < 0.5 ? "oil" : "fuel", layer: "out", seed: seed() });
        K.emit("explosion", { x: Math.round(sx), y: Math.round(sy), size: +(R / 24).toFixed(2), outside: true, recipe: rec, flavour: "fuel" });
        return;
      }
      boomOut("far");
    }
    function split(p) {
      if (p.pend) return;
      p.gone = true;
      const hw = p.w >> 1;
      for (const [x0, w] of [[0, hw], [hw, p.w - hw]]) {
        const c = K.canvasOf(w, p.h), cx = c.getContext("2d");
        cx.drawImage(p.c, x0, 0, w, p.h, 0, 0, w, p.h);
        const g = K.canvasOf(w, p.h);
        g.getContext("2d").drawImage(p.g, x0, 0, w, p.h, 0, 0, w, p.h);
        const side = x0 ? 1 : -1, ca = Math.cos(p.a), sa = Math.sin(p.a), off = side * w / 2 * p.s;
        A.pieces.push({ ...p, gone: false, c, g, w, x: p.x + ca * off, y: p.y + sa * off, vx: p.vx + ca * side * (p.cls === "stay" ? 0.6 : 1.5), vy: p.vy + sa * side * (p.cls === "stay" ? 0.6 : 1.5), va: p.va + side * (p.cls === "stay" ? 0.01 : 0.03), cls: p.cls === "stay" ? "stay" : "tumble", drag: p.cls === "stay" ? 0.93 : 0.985, heat: 1 });
      }
    }
    function boomOut(how, k, n) {
      let X, Y, z, rec, flav = rnd() < 0.35 ? "oil" : "fuel";
      if (how === "walk") {
        const u = k / Math.max(1, n - 1);
        z = 3.2 - u * 2.1;
        X = (rnd() - 0.5) * 160;
        Y = 120 + rnd() * 60;
        rec = rnd() < 0.35 ? "string" : "burst";
      } else if (how === "side") {
        z = 1.1 + rnd() * 0.6;
        X = A.sides * (150 + rnd() * 120);
        Y = 20 + rnd() * 150;
        rec = rnd() < 0.5 ? "rupture" : "fuel";
      } else if (how === "far") {
        z = 2.4 + rnd() * 1.4;
        X = (rnd() - 0.5) * 260;
        Y = 100 + rnd() * 80;
        rec = A.kind === "hulk" && rnd() < 0.5 ? "crackle" : rnd() < 0.5 ? "pop" : "burst";
        if (rec === "crackle") flav = "electric";
      } else if (how === "tank") {
        z = 1.3 + rnd() * 0.8;
        X = (rnd() - 0.5) * 280;
        Y = 110 + rnd() * 70;
        rec = "fuel";
      } else {
        z = 1.2 + rnd() * 1.2;
        X = (rnd() - 0.5) * 300;
        Y = 120 + rnd() * 70;
        rec = rnd() < 0.4 ? "fuel" : "burst";
      }
      if (A.kind === "core" && rnd() < 0.3) {
        rec = "reactor";
        flav = "reactor";
      }
      const size = (how === "tank" ? 1.6 : 0.8) + rnd() * 1.2, [sx, sy] = toScreen({ X, Y, z }), R = snapR(Math.max(8, Math.min(48, 22 * size * 1.4 / z)));
      if (A.own) kit.add(rec, sx, sy, { R, flav, layer: "out", seed: seed(), dir: Math.atan2(sy - VPY, sx - VPX) });
      if (how !== "far") {
        K.shake(Math.round(6 / z + 2) + (how === "tank" ? 4 : 0));
        K.hurt(8);
      }
      K.emit("explosion", { x: Math.round(sx), y: Math.round(sy), size: +(size / z).toFixed(2), outside: true, recipe: rec, flavour: flav });
      if (how !== "far" && rnd() < 0.7) eject(how === "walk" || how === "tank" ? null : how);
    }
    function eject(how, u) {
      const types = how === "slab" ? ["slab", "slab", "plate", "girder"] : ["plate", "plate", "girder", "bit", "bit", "pod", "dish", "plate"];
      let type = types[rnd() * types.length | 0], X, Y, z = 1;
      const m = K.mounts();
      if (!A.gunsGone && how !== "drift" && rnd() < 0.3 && m.guns.length) {
        A.gunsGone = (A.gunsGone || 0) + 1;
        if (A.gunsGone > m.guns.length) A.gunsGone = m.guns.length;
        else {
          const g = m.guns[A.gunsGone - 1];
          type = "gun";
          X = g.x - VPX;
          Y = g.y - VPY + 8;
        }
      }
      if (!A.noseGone && type !== "gun" && how !== "drift" && rnd() < 0.2) {
        A.noseGone = true;
        type = "nose";
        X = m.nose.x - VPX;
        Y = m.nose.y - VPY + 20;
        z = 1.4;
      }
      if (X == null) {
        if (how === "ring") {
          const a = Math.PI * (0.1 + 0.8 * u);
          X = -Math.cos(a) * 260;
          Y = 170 + Math.sin(a) * 30;
        } else if (how === "side") {
          X = A.sides * (220 + rnd() * 60);
          Y = 40 + rnd() * 160;
        } else {
          X = (rnd() - 0.5) * 420;
          Y = 175 + rnd() * 50;
          if (rnd() < 0.3) {
            X = (rnd() < 0.5 ? -1 : 1) * 240;
            Y = 60 + rnd() * 120;
          }
        }
      }
      if (!A.own) {
        const [sx2, sy2] = toScreen({ X, Y, z });
        K.emit("eject", { part: type, x: onView(sx2), y: Math.round(Math.max(0, Math.min(H, sy2))) });
        return;
      }
      const cls = how === "drift" ? "stay" : type === "gun" || type === "nose" ? "fling" : debrisClass(type === "slab" || type === "girder" || type === "dish");
      const slow = cls === "stay" ? 0.14 : cls === "tumble" ? 0.45 : how === "slab" ? 0.55 : 1;
      const out = Math.sign(X) || 1;
      const p = {
        type,
        cls,
        spr: PARTS[type](K, A.pal, A.sr),
        X,
        Y,
        z,
        vX: (out * (0.5 + rnd() * 2.5) + (how === "side" ? -A.sides * 1.5 : 0)) * slow,
        vY: (-1.2 - rnd() * 2.4) * slow,
        vz: (0.025 + rnd() * 0.045) * slow * (cls === "stay" ? 0.3 : 1),
        a: rnd() * 6.28,
        va: (rnd() - 0.5) * 0.25 * (how === "slab" ? 0.4 : 1) * (cls === "stay" ? 0.25 : 1),
        burn: type === "pod" || rnd() < 0.5,
        life: 0,
        drag: cls === "stay" ? 0.965 : cls === "tumble" ? 0.99 : 1,
        flav: A.kind === "core" && rnd() < 0.4 ? "reactor" : rnd() < 0.5 ? "oil" : "fuel"
      };
      if (type === "gun" || type === "nose") {
        p.vY = -2 - rnd();
        p.vz = 0.05;
      }
      A.parts.push(p);
      const [sx, sy] = toScreen(p);
      K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) });
    }
    function pelt() {
      const g = K.panes().filter((p) => !K.blown(p.i) && !K.failing(p.i));
      if (!g.length) return;
      let tx = 0, ty = 0;
      for (let k = 0; k < 40; k++) {
        tx = X0 + 30 + rnd() * (VW - 60);
        ty = 20 + rnd() * 220;
        if (K.glassAt(tx, ty)) break;
      }
      const z = 2.6, big = rnd() < 0.5;
      if (!A.own) {
        K.hit(big ? "collision" : "chip", tx, ty);
        K.emit("pelt", { x: tx | 0, y: ty | 0, big });
        return;
      }
      A.parts.push({ type: big ? "plate" : "bit", spr: PARTS[big ? "plate" : "bit"](K, A.pal, A.sr), X: (tx - VPX) * 0.7, Y: (ty - VPY) * 0.7, z, vX: 0, vY: 0, vz: -0.05 - rnd() * 0.03, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.3, burn: rnd() < 0.5, life: 0, at: [tx, ty], big, flav: "fuel" });
    }
    function rear(drift, wave) {
      const type = REAR[rnd() * REAR.length | 0], a = rnd() * 6.28, sx = VPX + Math.cos(a) * (230 + rnd() * 80), sy = VPY + Math.sin(a) * (170 + rnd() * 60);
      if (!A.own) {
        K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) });
        return;
      }
      const z = drift ? 0.7 + rnd() * 0.5 : 0.3 + rnd() * 0.35, k = drift ? 0.25 : wave ? 1.3 : 1;
      const p = { type, rear: true, cls: drift ? "stay" : "fling", spr: PARTS[type](K, A.pal, A.sr), X: (sx - VPX) * z, Y: (sy - VPY) * z, z, vX: Math.cos(a) * rnd() * 2 * k, vY: Math.sin(a) * rnd() * 2 * k, vz: (0.03 + rnd() * 0.06) * k, a: rnd() * 6.28, va: (rnd() - 0.5) * (drift ? 0.06 : 0.35), burn: !drift && rnd() < 0.7, life: 0, drag: 1, flav: type === "core" ? "reactor" : type === "tank" ? "oil" : "fuel" };
      A.parts.push(p);
      K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) });
    }
    function stepOutside(broken) {
      for (const p of A.parts) {
        p.life++;
        p.X += p.vX;
        p.Y += p.vY;
        p.z += p.vz;
        p.a += p.va;
        if (p.drag !== 1) {
          p.vX *= p.drag;
          p.vY *= p.drag;
          p.va *= 0.995;
          if (p.cls === "stay") p.vz *= 0.99;
        }
        if (p.burn && p.z > 0.8 && p.life < 150) {
          if (rnd() < 0.3) A.bits.push({ X: p.X + (rnd() - 0.5) * 6 * p.z, Y: p.Y + (rnd() - 0.5) * 6 * p.z, z: p.z, vX: -p.vX * 0.2, vY: -p.vY * 0.2, vz: -p.vz * 0.3, life: 0, max: 14 + rnd() * 16, hot: true });
          if (p.life < 90 && rnd() < 0.07) {
            const [sx, sy] = toScreen(p);
            kit.puff(sx + (rnd() - 0.5) * 4, sy + (rnd() - 0.5) * 4, p.flav, -p.vX * 0.05 / p.z, -p.vY * 0.05 / p.z - 0.05, p.z < 1.5 ? 2 : 1, 30 + rnd() * 24, "out");
          }
        }
        if (p.at && p.z <= 0.72) {
          p.gone = true;
          if (!broken && K.glassAt(p.at[0], p.at[1])) {
            K.hit(p.big ? "collision" : "chip", p.at[0], p.at[1]);
            K.emit("pelt", { x: p.at[0] | 0, y: p.at[1] | 0, big: !!p.big });
          }
        }
        if (p.z > 14 || p.z < 0.25) p.gone = true;
      }
      A.parts = A.parts.filter((p) => !p.gone);
      for (const b of A.bits) {
        b.life++;
        b.X += b.vX;
        b.Y += b.vY;
        b.z = Math.max(0.4, b.z + b.vz);
        b.vX *= 0.97;
        b.vY *= 0.97;
      }
      A.bits = A.bits.filter((b) => b.life < b.max);
    }
    const NEAR = 0.8;
    function drawOutside(pass = "all") {
      vx.imageSmoothingEnabled = false;
      const turn = A.P.roll && !K.calm() ? A.roll : 0;
      if (turn) {
        vx.save();
        vx.translate(200, 150);
        vx.rotate(-turn);
        vx.translate(-200, -150);
      }
      drawOutside_(pass);
      if (turn) vx.restore();
    }
    function drawOutside_(pass) {
      const far = A.parts.filter((p) => pass === "all" || pass === "front" === p.z < NEAR).sort((a, b) => b.z - a.z);
      if (pass !== "front") kit.draw(vx, "out");
      for (const p of far) {
        const [sx, sy] = toScreen(p), s = Math.min(3, 1 / p.z) * (p.type === "bit" ? 2.5 : 2);
        vx.save();
        vx.translate(Math.round(sx), Math.round(sy));
        vx.rotate(Math.round(p.a * 8) / 8);
        vx.scale(s, s);
        vx.drawImage(p.spr, -(p.spr.width >> 1), -(p.spr.height >> 1));
        vx.restore();
      }
      if (pass === "back") return;
      for (const b of A.bits) {
        const [sx, sy] = toScreen(b), t = b.life / b.max;
        vx.fillStyle = t < 0.3 ? "#fff3c0" : t < 0.6 ? "#ffa030" : "#a83a18";
        const n = b.z < 1 ? 2 : 1;
        vx.fillRect(Math.round(sx), Math.round(sy), n, n);
        if (b.streak && t < 0.6) {
          const sp = Math.hypot(b.vX, b.vY) || 1;
          for (let q = 1; q < 4; q++) vx.fillRect(Math.round(sx - b.vX / sp * q * 2), Math.round(sy - b.vY / sp * q * 2), 1, 1);
        }
      }
    }
    function cutPlan() {
      const [cols, rows] = A.P.grid, cw = VW / cols, ch = H / rows, r = A.sr, N = cols * rows, sx = new Float32Array(N), sy = new Float32Array(N);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        sx[j * cols + i] = X0 + (i + 0.15 + r() * 0.7) * cw;
        sy[j * cols + i] = (j + 0.15 + r() * 0.7) * ch;
      }
      const ph = r() * 6.28;
      return {
        cols,
        rows,
        cw,
        ch,
        N,
        sx,
        sy,
        y: 0,
        own: new Int16Array(VW * H).fill(-1),
        clear: K.clearMask(),
        WX: Float32Array.from({ length: H }, (_, y) => 7 * Math.sin(y * 0.19 + ph)),
        WY: Float32Array.from({ length: VW }, (_, i) => 7 * Math.sin((X0 + i) * 0.17 + ph * 2)),
        J: Float32Array.from({ length: 64 }, (_, k) => 3 * Math.sin(k * 0.61 + ph))
      };
    }
    function cutRows(n) {
      const C2 = A.cut;
      if (!C2 || C2.y >= H) return;
      const { cols, rows, cw, ch, sx, sy, own, clear, WX, WY, J } = C2;
      for (const y1 = Math.min(H, C2.y + n); C2.y < y1; C2.y++) {
        const y = C2.y;
        for (let x = X0, j = y * VW; x < X1; x++, j++) {
          if (clear[j]) continue;
          const wx = x + Math.round(WX[y] + J[y + (x >> 4) & 63]), wy = y + Math.round(WY[x - X0] + J[x + (y >> 4) + 17 & 63]);
          const ci = Math.max(0, Math.min(cols - 1, (wx - X0) / cw | 0)), cj = Math.max(0, Math.min(rows - 1, wy / ch | 0));
          let best = -1, bd = Infinity;
          for (let b = Math.max(0, cj - 1); b <= Math.min(rows - 1, cj + 1); b++) for (let a = Math.max(0, ci - 1); a <= Math.min(cols - 1, ci + 1); a++) {
            const k = b * cols + a, dx = wx - sx[k], dy = wy - sy[k], d = dx * dx + dy * dy;
            if (d < bd) {
              bd = d;
              best = k;
            }
          }
          own[j] = best;
        }
      }
    }
    function breakup() {
      if (K.calm()) {
        A.stage = "dark";
        A.darkAt = A.f;
        A.skipBreak = true;
        K.emit("breakup", { pieces: 0 });
        return;
      }
      cutRows(H);
      const snap = A.snap || K.canvasOf(VW, H), sxc = snap.getContext("2d");
      if (!A.snap) sxc.drawImage(K.canvas, 0, 0);
      const src = sxc.getImageData(0, 0, VW, H).data, { own, N } = A.cut, r = A.sr;
      const box = new Int16Array(N * 4);
      for (let k = 0; k < N; k++) {
        box[k * 4] = X1;
        box[k * 4 + 1] = H;
        box[k * 4 + 2] = X0 - 1;
        box[k * 4 + 3] = -1;
      }
      for (let y = 0, j = 0; y < H; y++) for (let x = X0; x < X1; x++, j++) {
        const k = own[j];
        if (k < 0 || src[j * 4 + 3] < 8) continue;
        const b = k * 4;
        if (x < box[b]) box[b] = x;
        if (y < box[b + 1]) box[b + 1] = y;
        if (x > box[b + 2]) box[b + 2] = x;
        if (y > box[b + 3]) box[b + 3] = y;
      }
      A.pieces = [];
      const sp = A.P.speed, made = new Array(N).fill(null);
      for (let k = 0; k < N; k++) {
        if (box[k * 4 + 3] < 0) continue;
        const w = box[k * 4 + 2] - box[k * 4] + 1, h = box[k * 4 + 3] - box[k * 4 + 1] + 1, c = K.canvasOf(w, h), cx = c.getContext("2d"), im = cx.createImageData(w, h), g = K.canvasOf(w, h), gx = g.getContext("2d"), gm = gx.createImageData(w, h);
        made[k] = { c, cx, im, d: im.data, g, gx, gm, gd: gm.data, n: 0 };
      }
      for (let y = 0, j = 0; y < H; y++) for (let x = X0; x < X1; x++, j++) {
        const k = own[j];
        if (k < 0 || src[j * 4 + 3] < 8) continue;
        const m = made[k], d = m.d;
        m.n++;
        const o = ((y - box[k * 4 + 1]) * (box[k * 4 + 2] - box[k * 4] + 1) + (x - box[k * 4])) * 4, edge = own[j - 1] !== k || own[j + 1] !== k || own[j - VW] !== k || own[j + VW] !== k;
        const t = edge ? 0.75 : own[j - 2] !== k || own[j + 2] !== k || own[j - 2 * VW] !== k || own[j + 2 * VW] !== k ? 0.25 : 0;
        d[o] = src[j * 4] + (60 - src[j * 4]) * t;
        d[o + 1] = src[j * 4 + 1] + (22 - src[j * 4 + 1]) * t;
        d[o + 2] = src[j * 4 + 2] + (14 - src[j * 4 + 2]) * t;
        d[o + 3] = 255;
        if (edge) {
          const gd = m.gd;
          gd[o] = 255;
          gd[o + 1] = 214;
          gd[o + 2] = 120;
          gd[o + 3] = 255;
        }
      }
      const lifted = [];
      for (let k = 0; k < N; k++) {
        const m = made[k];
        if (!m || m.n < 12) continue;
        lifted.push(k);
      }
      const sizes = lifted.map((k) => made[k].n).sort((a, b) => a - b), median = sizes[sizes.length >> 1] || 0;
      for (const k of lifted) {
        const m = made[k], x0 = box[k * 4], y0 = box[k * 4 + 1], w = box[k * 4 + 2] - x0 + 1, h = box[k * 4 + 3] - y0 + 1;
        const pcx = x0 + w / 2, pcy = y0 + h / 2;
        let c = A.cores[0] || { x: A.x, y: A.y, str: 1.5, flav: "fuel" }, cd = Infinity;
        for (const q of A.cores) {
          const d = hyp(pcx - q.x, pcy - q.y) / q.str;
          if (d < cd) {
            cd = d;
            c = q;
          }
        }
        let dx = pcx - c.x, dy = pcy - c.y, l = Math.hypot(dx, dy);
        if (l < 12) {
          const a = r() * 6.28;
          dx = Math.cos(a);
          dy = Math.sin(a);
          l = 1;
        }
        const ux = dx / l + (r() - 0.5) * 0.35, uy = dy / l + (r() - 0.5) * 0.35, ul = Math.hypot(ux, uy), near = 1.5 - Math.min(1, l / 300) * 0.5, cls = debrisClass(m.n > median), str = Math.min(1.4, 0.6 + c.str * 0.35);
        const v = cls === "stay" ? 0.5 + r() * 0.8 : cls === "tumble" ? sp * (0.35 + r() * 0.35) * near * str : sp * (0.9 + r() * 0.6) * near * str;
        const push = cls === "fling" ? 0.08 + sp * 0.04 + r() * 0.08 : 0, drag = cls === "stay" ? 0.93 : cls === "tumble" ? 0.985 : 1;
        const keep = cls === "stay" ? 0.08 + r() * 0.15 : 0;
        A.pieces.push({
          c: m.c,
          g: m.g,
          pend: m,
          x: pcx,
          y: pcy,
          w,
          h,
          ux: ux / ul,
          uy: uy / ul,
          vx: ux / ul * v,
          vy: uy / ul * v,
          push,
          drag,
          keep,
          cls,
          age: 0,
          heat: 1,
          flav: c.flav,
          a: 0,
          va: (r() - 0.5) * (cls === "stay" ? 0.02 : cls === "tumble" ? 0.05 + sp * 0.02 : 0.1 + sp * 0.04),
          s: 1,
          vs: cls === "stay" ? 6e-4 : A.P.grow * (cls === "tumble" ? 0.4 : 1) * (0.6 + r() * 0.8)
        });
      }
      const want = A.down ? 0 : Math.max(1, Math.round(A.pieces.length * A.P.debris[2] * 0.6));
      if (want) for (const p of A.pieces.slice().sort((a, b) => b.w * b.h - a.w * a.h)) {
        if (A.pieces.filter((q) => q.cls === "stay").length >= want) break;
        if (p.cls === "stay") continue;
        const v = 0.5 + r() * 0.8;
        Object.assign(p, { cls: "stay", vx: p.ux * v, vy: p.uy * v, push: 0, drag: 0.93, keep: 0.08 + r() * 0.15, va: (r() - 0.5) * 0.02, vs: 6e-4 });
      }
      for (let k = 0; k < 220; k++) {
        const gx = X0 + 20 + r() * (VW - 40), gy = 10 + r() * 250;
        if (!K.glassAt(gx, gy)) continue;
        const dx = gx - A.x, dy = gy - A.y, l = Math.hypot(dx, dy) || 1;
        A.glass || (A.glass = []);
        A.glass.push({ x: gx, y: gy, vx: dx / l * (1 + r() * 3), vy: dy / l * (1 + r() * 3), life: 0, max: 30 + r() * 50 });
      }
      for (let k = 0; k < 170; k++) {
        const a = r() * 6.28, v = 3 + r() * 8;
        A.bits.push({ X: (A.x - VPX) * 0.9, Y: (A.y - VPY) * 0.9, z: 0.9, vX: Math.cos(a) * v, vY: Math.sin(a) * v, vz: 0, life: 0, max: 18 + r() * 30, hot: true, streak: true });
      }
      A.stage = "breakup";
      A.white = A.kind === "core" ? 8 : 6;
      A.flash = 0;
      A.quake = 16;
      K.emit("breakup", { pieces: A.pieces.length });
      const main = A.cores[0] || { flav: "fuel" };
      K.emit("explosion", { x: A.x, y: A.y, size: 3, outside: false, recipe: A.kind === "core" ? "reactor" : A.kind === "impact" ? "rupture" : "burst", flavour: main.flav });
    }
    function stepPieces() {
      let put = A.white > 1 ? Math.ceil(A.pieces.length / Math.max(1, A.white - 1)) : A.pieces.length;
      for (const p of A.pieces) if (p.pend && put-- > 0) {
        p.pend.cx.putImageData(p.pend.im, 0, 0);
        p.pend.gx.putImageData(p.pend.gm, 0, 0);
        p.pend = null;
      }
      const fall = A.down ? A.down() || [0, 1] : null;
      for (const p of A.pieces) {
        p.age++;
        p.vx += p.ux * p.push;
        p.vy += p.uy * p.push;
        if (fall) {
          p.vx += fall[0] * GRAVITY;
          p.vy += fall[1] * GRAVITY;
        }
        if (p.drag !== 1) {
          const s = hyp(p.vx, p.vy);
          if (s > p.keep) {
            const f = Math.max(p.drag, p.keep / s);
            p.vx *= f;
            p.vy *= f;
          }
          p.va *= p.cls === "stay" ? 0.99 : 0.998;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.a += p.va;
        p.s = Math.min(2.6, p.s + p.vs);
        if (p.heat > 0) p.heat = Math.max(0, p.heat - 0.011);
        if (p.heat > 0.3 && rnd() < 0.18 * p.heat) kit.puff(p.x + (rnd() - 0.5) * p.w * 0.4, p.y + (rnd() - 0.5) * p.h * 0.4, p.flav, -p.vx * 0.15, -p.vy * 0.15 - 0.05, rnd() < 0.5 ? 1 : 2, 28 + rnd() * 30, "in");
        if (p.heat > 0.4 && rnd() < 0.1) A.bits.push({ X: (p.x - VPX) * 0.9, Y: (p.y - VPY) * 0.9, z: 0.9, vX: p.vx * 0.3, vY: p.vy * 0.3, vz: 0, life: 0, max: 20 + rnd() * 20, hot: true });
      }
      A.pieces = A.pieces.filter((p) => !p.gone && p.x > X0 - p.w * p.s && p.x < X1 + p.w * p.s && p.y > -p.h * p.s && p.y < H + p.h * p.s);
    }
    function drawBroken() {
      vx.imageSmoothingEnabled = false;
      if (A.quake > 0.5 && !K.calm()) {
        base(Math.round((rnd() - 0.5) * A.quake), Math.round((rnd() - 0.5) * A.quake));
        A.quake *= 0.9;
      }
      drawOutside("back");
      kit.draw(vx, "in", "old");
      for (const p of A.pieces) {
        if (p.pend) continue;
        vx.save();
        vx.translate(Math.round(p.x), Math.round(p.y));
        vx.rotate(p.a);
        vx.scale(p.s, p.s);
        vx.drawImage(p.c, -p.w / 2, -p.h / 2);
        const lv = Math.ceil(p.heat * 4) / 4;
        if (lv > 0) {
          vx.globalAlpha = lv;
          vx.drawImage(p.g, -p.w / 2, -p.h / 2);
          vx.globalAlpha = 1;
        }
        vx.restore();
      }
      const gfall = A.down ? A.down() || [0, 1] : null;
      for (const g of A.glass || []) {
        g.life++;
        if (gfall) {
          g.vx += gfall[0] * GRAVITY * 0.6;
          g.vy += gfall[1] * GRAVITY * 0.6;
        }
        g.x += g.vx;
        g.y += g.vy;
        vx.fillStyle = g.life % 4 < 2 ? "#eef4ff" : "#9fb2d8";
        vx.fillRect(Math.round(g.x), Math.round(g.y), 1, 1);
      }
      if (A.glass) A.glass = A.glass.filter((g) => g.life < g.max);
      kit.draw(vx, "in", "young");
      drawOutside("front");
      base();
    }
    function drawFade() {
      if (A.stage !== "dark" && A.stage !== "gone") return;
      const u = Math.min(1, (A.f - A.darkAt) / S60(A.P.darkLen));
      let lv = Math.round(16 * u * u * (3 - 2 * u));
      if (lv < 16 && lv > 3 && rnd() < 0.12) lv = Math.max(0, lv - 4);
      base();
      if (lv >= 16) {
        vx.fillStyle = "#000";
        vx.fillRect(X0, 0, VW, H);
      } else if (lv > 0) {
        vx.fillStyle = vx.createPattern(tiles[lv], "repeat");
        vx.fillRect(X0, 0, VW, H);
      }
      A.fadeLv = lv;
      if (u >= 1 && A.stage === "dark") {
        A.stage = "gone";
        K.emit("gone", { kind: A.kind });
      }
    }
    function drawFlash() {
      if (K.calm()) return;
      let a = 0, c = "255,254,246";
      if (A.pre != null && !A.pieces) a = Math.min(0.85, 0.2 + A.pre * 0.13);
      else if (A.white > 0) {
        a = 1;
        if (--A.white === 0) A.flash = A.P.flash;
      } else if (A.flash > 0) {
        a = Math.min(1, A.flash);
        if (A.flash < 0.55) c = "255,190,110";
        A.flash -= 0.06;
      }
      if (a <= 0) return;
      base();
      vx.fillStyle = `rgba(${c},${a})`;
      vx.fillRect(X0, 0, VW, H);
    }
    return {
      start,
      get active() {
        return !!A;
      },
      /** True once she has broken up: the cockpit is no longer drawn, only the wreckage. */
      get broken() {
        return !!A && !!A.pieces;
      },
      get gone() {
        return !!A && A.stage === "gone";
      },
      /** How far she has tumbled, radians (shear and hulk): the world outside turns by -roll, the cockpit holds still. */
      get roll() {
        return A && !K.calm() ? A.roll : 0;
      },
      /** One 60 Hz frame of the timeline; true while the normal cockpit is still drawn. */
      step() {
        if (!A) return;
        if (A.stage === "gone") return;
        A.f++;
        kit.warm(WARM_BUDGET);
        if (A.P.breakup != null && !A.pieces) cutRows(24);
        while (A.plan.length && A.plan[0][0] <= A.f) A.plan.shift()[1]();
        if (A.P.roll && A.own) {
          A.vroll += A.P.roll * (A.kind === "hulk" ? 0.02 : 0.06) * A.sides;
          A.vroll = Math.max(-A.P.roll * 3, Math.min(A.P.roll * 3, A.vroll));
          A.roll += A.vroll;
        }
        if (A.stage === "meltdown" && A.f % 9 === 0) K.shake(A.kind === "hulk" ? 2 : Math.min(14, 3 + A.f / 12));
        kit.step();
        if (A.pieces) stepPieces();
        stepOutside(!!A.pieces);
      },
      drawOutside() {
        if (A) drawOutside();
      },
      /** After the break-up the cockpit is gone: space (or nothing), her parts, the fire, the flying pieces and the wreck field. */
      drawBroken() {
        if (!A) return;
        drawBroken();
      },
      /** Over the whole cockpit: the blasts inside it (until the break-up), the flash, the fade. */
      drawTop() {
        if (!A) return;
        if (!A.pieces) {
          if (A.pre != null) {
            if (!A.snap) A.snap = K.canvasOf(VW, H);
            const c = A.snap.getContext("2d");
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.clearRect(0, 0, VW, H);
            c.drawImage(K.canvas, 0, 0);
            A.pre++;
          }
          base();
          vx.imageSmoothingEnabled = false;
          kit.draw(vx, "in");
        }
        drawFlash();
        drawFade();
      },
      get state() {
        return A && { kind: A.kind, outside: A.own, stage: A.stage, seconds: +(A.f / 60).toFixed(2), parts: A.parts.length, pieces: A.pieces ? A.pieces.length : 0, blasts: kit.count, smoke: kit.smoke, fade: A.fadeLv / 16 };
      },
      clear() {
        A = null;
        kit.clear();
      },
      /** Test access. */
      get _parts() {
        return A ? A.parts : [];
      },
      get _pieces() {
        return A ? A.pieces : null;
      },
      get _blasts() {
        return kit.list;
      }
    };
  }

  // src/engine.js
  var FRAME_MS = 1e3 / 60;
  var GLOW_FRAMES = 150;
  var HB_MAX = 6;
  var HB_GAP = 8;
  var HIT_BLAST = { missile: { recipe: "burst", R: 24, out: ["burst", 32] }, collision: { recipe: "crackle", R: 16, out: ["pop", 16] } };
  var MODULE_BLAST = { engine: "oil", reactor: "reactor", hydraulics: "chemical" };
  var MAX_DROPS = 6;
  function browserEnv() {
    return {
      createCanvas: (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c;
      },
      createImageData: (w, h) => new ImageData(w, h),
      loadImage: (src) => new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      })
    };
  }
  var WIDE_MAPS = /* @__PURE__ */ new Map();
  function wideMap(k) {
    let m = WIDE_MAPS.get(k);
    if (m) return m;
    m = new Int8Array(MAX_W * H);
    let i = 0;
    for (const run of SHIP_DATA[k].wide.rle.split(",")) {
      const [v, n] = run.split(":").map(Number);
      m.fill(v, i, i + n);
      i += n;
    }
    WIDE_MAPS.set(k, m);
    return m;
  }
  function idsAt(k, vw, shut) {
    const d = SHIP_DATA[k];
    if (vw === W || !d.wide || shut) return d.panes.map((_, p) => p);
    const m = wideMap(k), c0 = (MAX_W - vw) / 2, seen = /* @__PURE__ */ new Set();
    for (let y = 0; y < H; y++) for (let x = c0; x < c0 + vw; x++) {
      const q = m[y * MAX_W + x];
      if (q >= 0) seen.add(q);
    }
    return [...seen].sort((a, b) => a - b);
  }
  function createCockpit(o = {}) {
    const env = o.env || browserEnv();
    const { VW, OX, X0, X1 } = viewOf(snapWidth(o.width));
    const SHUTTERS = VW !== W && o.wings === "shut";
    let shutMask = null;
    const canvasOf = (w = VW, h = H) => env.createCanvas(w, h);
    const imageData = (w = VW, h = H) => env.createImageData(w, h);
    const at = (x, y) => y * VW + x + OX, xOf = (j) => j % VW - OX, yOf = (j) => j / VW | 0;
    const view = o.canvas || canvasOf(), vx = view.getContext("2d");
    vx.imageSmoothingEnabled = false;
    const base = (x = 0, y = 0) => vx.setTransform(1, 0, 0, 1, x + OX, y);
    let rs = (o.seed ?? Math.random() * 2 ** 31) | 0;
    const rnd = () => {
      rs = rs + 1831565813 | 0;
      let t = Math.imul(rs ^ rs >>> 15, 1 | rs);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const listeners = {};
    const emit = (ev, d) => {
      for (const f of listeners[ev] || []) f(d);
    };
    const ownHull = !!o.ownHull, background = o.background || "transparent";
    const ownFires = o.ownFires !== false;
    let calm = o.motion === "reduced";
    let screens = o.screens || {}, R = {};
    const PF = { cache: true, lighting: true, stats: false };
    const ext = { energy: 1, power: true };
    let KB = null;
    const kit = createKit(env, o.labels || {}, { foot: o.foot !== false });
    const px = (x, y, c) => {
      vx.fillStyle = c;
      vx.fillRect(Math.round(x), Math.round(y), 1, 1);
    };
    const chunkG = new Uint8Array(40 * 40), chunkX = new Float64Array(8), chunkY = new Float64Array(8);
    function chunk(p) {
      const sc = p.s * (1 - 0.8 * (p.life / p.max)), nv = p.shape.length, vxs = nv <= 8 ? chunkX : new Float64Array(nv), vys = nv <= 8 ? chunkY : new Float64Array(nv);
      let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      for (let v = 0; v < nv; v++) {
        const a = p.shape[v][0], r = p.shape[v][1], X = vxs[v] = p.x + Math.cos(a + p.a) * r * sc, Y = vys[v] = p.y + Math.sin(a + p.a) * r * sc;
        if (X < bx0) bx0 = X;
        if (X > bx1) bx1 = X;
        if (Y < by0) by0 = Y;
        if (Y > by1) by1 = Y;
      }
      const e = Math.ceil(sc) + 1, N = 2 * e + 3, x0 = Math.round(p.x), y0 = Math.round(p.y), flat = Math.abs(Math.cos(p.a * 1.7)), sa = Math.sin(p.a), ca = Math.cos(p.a);
      const g = N * N <= chunkG.length ? chunkG : new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const di = i - e - 1, dj = j - e - 1;
        let c = false;
        const x = x0 + di + 0.5, y = y0 + dj + 0.5;
        if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1 && (flat >= 0.25 || Math.abs(di * sa - dj * ca) <= 0.8)) {
          for (let a = 0, b = nv - 1; a < nv; b = a++) {
            const xi = vxs[a], yi = vys[a], xj = vxs[b], yj = vys[b];
            if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
          }
        }
        g[j * N + i] = c ? 1 : 0;
      }
      const pass = (which, col) => {
        let set = false;
        for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
          const k = j * N + i;
          if (!g[k]) continue;
          const w = !g[k - 1] || !g[k - N] ? 2 : !g[k + 1] || !g[k + N] ? 1 : 0;
          if (w !== which) continue;
          if (!set) {
            vx.fillStyle = col;
            set = true;
          }
          vx.fillRect(x0 + i - e - 1, y0 + j - e - 1, 1, 1);
        }
      };
      vx.globalAlpha = 0.45 + 0.35 * flat;
      pass(0, "#a8c0e4");
      vx.globalAlpha = 1;
      pass(1, "#4a5a7a");
      pass(2, "#eef4ff");
      if ((p.life + p.g) % 24 < 3) px(x0, y0, "#ffffff");
    }
    function line(x0, y0, x1, y1, c) {
      x0 = Math.round(x0);
      y0 = Math.round(y0);
      x1 = Math.round(x1);
      y1 = Math.round(y1);
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
    }
    let ck, pane, din, paneInfo, paneList, frameList, viewIds, imgOn = null, imgOff = null, imgOut = null, frontOn = null, frontOff = null, carArt = null, ready = Promise.resolve();
    let artOn = null, artOff = null, artOut = null;
    const sized = (img) => {
      if (VW === W && img.width === W && img.height === H) return img;
      const c = canvasOf(), x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      if (VW === W) {
        x.drawImage(img, 0, 0, W, H);
        return c;
      }
      if (img.width * H === img.height * MAX_W) {
        x.drawImage(img, (VW - MAX_W) / 2, 0, MAX_W, H);
        if (shutMask) shutters(x);
        return c;
      }
      x.fillStyle = (KIT_STYLE[ck] || KIT_STYLE.cockpit6).H[3];
      x.fillRect(0, 0, OX, H);
      x.fillRect(OX + W, 0, OX, H);
      x.drawImage(img, OX, 0, W, H);
      return c;
    };
    const shutters = (x) => {
      const id = x.getImageData(0, 0, VW, H), d = id.data, R2 = (KIT_STYLE[ck] || KIT_STYLE.cockpit6).H.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
      for (let j = 0; j < VW * H; j++) {
        if (!shutMask[j]) continue;
        const y = yOf(j), r = y % 7, c = r === 0 ? R2[0] : r === 1 ? R2[5] : r < 4 ? R2[3] : BAYER[y & 3][j & 3] < 8 ? R2[2] : R2[3];
        d[j * 4] = c[0];
        d[j * 4 + 1] = c[1];
        d[j * 4 + 2] = c[2];
        d[j * 4 + 3] = 255;
      }
      x.putImageData(id, 0, 0);
    };
    const setArt = (on, off, out) => {
      imgOn = on;
      imgOff = off;
      imgOut = out || null;
      artOn = on && sized(on);
      artOff = off && sized(off);
      artOut = out ? sized(out) : null;
    };
    const art = (c, on, x) => {
      if (PF.cache || VW !== W) c.drawImage(on ? artOn : artOff, x, 0);
      else c.drawImage(on ? imgOn : imgOff, 0, 0, W, H);
    };
    const outArt = (c, x) => {
      if (PF.cache || VW !== W) c.drawImage(artOut, x, 0);
      else c.drawImage(imgOut, 0, 0, W, H);
    };
    let frame = 0, onA = 1, flick = 0, acc = 0;
    function loadShip(k) {
      if (!SHIP_DATA[k]) throw new Error("cockpit-gen: unknown ship " + k);
      ck = k;
      const d = SHIP_DATA[k], given = o.images && o.images[k], wide = VW !== W && d.wide && (!given || given.wide);
      pane = new Int8Array(VW * H);
      if (wide) {
        const full = wideMap(k);
        viewIds = idsAt(k, VW, SHUTTERS);
        const to = new Int8Array(128).fill(-1);
        viewIds.forEach((q2, p) => to[q2] = p);
        const c0 = (MAX_W - VW) / 2;
        shutMask = SHUTTERS ? new Uint8Array(VW * H) : null;
        for (let y = 0; y < H; y++) for (let x = 0; x < VW; x++) {
          const q2 = full[y * MAX_W + c0 + x], j = y * VW + x;
          if (shutMask && q2 >= 0 && (x < OX || x >= OX + W)) {
            shutMask[j] = 1;
            pane[j] = -1;
          } else pane[j] = q2 < 0 ? -1 : to[q2];
        }
      } else {
        const box = VW === W ? pane : new Int8Array(W * H);
        let i = 0;
        for (const run of d.rle.split(",")) {
          const [v, n] = run.split(":").map(Number);
          box.fill(v, i, i + n);
          i += n;
        }
        if (box !== pane) {
          pane.fill(-1);
          for (let y = 0; y < H; y++) pane.set(box.subarray(y * W, y * W + W), at(0, y));
        }
        viewIds = d.panes.map((_, p) => p);
        shutMask = null;
      }
      paneList = viewIds.map(() => []);
      frameList = [];
      shardsOf = [];
      shardAhead = null;
      for (let j = 0; j < VW * H; j++) (pane[j] >= 0 ? paneList[pane[j]] : frameList).push(j);
      paneInfo = wide ? paneList.map((l) => {
        let sx = 0, sy = 0;
        for (const j of l) {
          sx += xOf(j);
          sy += yOf(j);
        }
        return { cx: Math.round(sx / l.length), cy: Math.round(sy / l.length), area: l.length };
      }) : d.panes;
      din = new Uint8Array(VW * H).fill(255);
      const q = [];
      for (const j of frameList) {
        din[j] = 0;
        q.push(j);
      }
      for (let h = 0; h < q.length; h++) {
        const j = q[h], x = xOf(j), y = yOf(j), nd = din[j] + 1;
        if (nd > 40) continue;
        for (const k2 of [x > X0 ? j - 1 : -1, x < X1 - 1 ? j + 1 : -1, y > 0 ? j - VW : -1, y < H - 1 ? j + VW : -1]) if (k2 >= 0 && din[k2] > nd) {
          din[k2] = nd;
          q.push(k2);
        }
      }
      const src = wide ? (given || ART[k]).wide : given || ART[k], front = (given || ART[k]).front || null;
      frontOn = frontOff = carArt = null;
      if (given) {
        setArt(src.on, src.off, src.out);
        if (front) {
          frontOn = front.on;
          frontOff = front.off;
          carArt = front.live ? { live: front.live, lid: front.lid } : null;
        }
        ready = Promise.resolve();
      } else {
        setArt(null, null);
        const im = (u) => u ? env.loadImage(u) : null;
        ready = Promise.all([src.on, src.off, src.out, front && front.on, front && front.off, front && front.live && front.live.on, front && front.live && front.live.off, front && front.lid && front.lid.on, front && front.lid && front.lid.off].map(im)).then(([a, b, c, f0, f1, l0, l1, d0, d1]) => {
          if (ck === k) {
            setArt(a, b, c);
            frontOn = f0;
            frontOff = f1;
            carArt = l0 ? { live: { on: l0, off: l1 }, lid: { on: d0, off: d1 } } : null;
          }
        });
      }
      reset();
      return ready;
    }
    const glassAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && pane[at(x, y)] >= 0;
    };
    const frameAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && pane[at(x, y)] < 0;
    };
    const paneAt = (x, y) => glassAt(x, y) ? pane[at(x | 0, y | 0)] : -1;
    const layer = () => {
      const c = canvasOf();
      return { img: imageData(), c, x: c.getContext("2d"), dirty: false, ink: false, part: false, x0: VW, y0: H, x1: -1, y1: -1 };
    };
    const L = { glass: layer(), fluid: layer(), frame: layer(), burn: layer(), screen: layer() };
    const px32 = (l) => l.u32 || (l.u32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H));
    function put(lay, x, y, c) {
      x |= 0;
      y |= 0;
      if (x < X0 || y < 0 || x >= X1 || y >= H) return;
      lay.ink = true;
      x += OX;
      const i = (y * VW + x) * 4, d = lay.img.data, A = c[3] / 255, B = d[i + 3] / 255, oo = A + B * (1 - A);
      if (oo <= 0) return;
      for (let k = 0; k < 3; k++) d[i + k] = (c[k] * A + d[i + k] * B * (1 - A)) / oo;
      d[i + 3] = oo * 255;
      lay.part = true;
      if (x < lay.x0) lay.x0 = x;
      if (x > lay.x1) lay.x1 = x;
      if (y < lay.y0) lay.y0 = y;
      if (y > lay.y1) lay.y1 = y;
    }
    function flush() {
      for (const k in L) {
        const l = L[k];
        if (!l.dirty && !l.part) continue;
        if (l.dirty || !PF.cache) l.x.putImageData(l.img, 0, 0);
        else l.x.putImageData(l.img, 0, 0, l.x0, l.y0, l.x1 - l.x0 + 1, l.y1 - l.y0 + 1);
        l.dirty = l.part = false;
        l.x0 = VW;
        l.y0 = H;
        l.x1 = l.y1 = -1;
      }
    }
    let S;
    const G = (x, y, c) => {
      const p = paneAt(x, y);
      if (p >= 0 && !S.blown.has(p)) put(L.glass, x, y, c);
    };
    const F = (x, y, c) => {
      const p = paneAt(x, y);
      if (p >= 0 && !S.blown.has(p)) put(L.fluid, x, y, c);
    };
    const M = (x, y, c) => {
      if (frameAt(x, y)) put(L.frame, x, y, c);
    };
    const SC = (x, y, c) => {
      if (!S.blown.has(paneAt(x, y))) put(L.screen, x, y, c);
    };
    const CR = [236, 242, 255, 230], CS = [190, 206, 232, 110], CHIP = [255, 255, 255, 255], DARK = [24, 24, 32, 170], HOLE = [8, 8, 12, 235];
    const SLAG = [118, 100, 86, 230], MELT = [214, 200, 172, 210], BUBBLE = [236, 222, 196, 235], HAZE = [180, 188, 204, 80];
    function choose(r, table, want) {
      let t = r() * table.reduce((a, e) => a + e[1], 0), got = table[table.length - 1][0];
      for (const [k, w] of table) if ((t -= w) < 0) {
        got = k;
        break;
      }
      return want && table.some((e) => e[0] === want) ? want : got;
    }
    function crack(x, y, a, len, branchy, r) {
      for (let s = 0; s < len; s++) {
        if (s % 3 === 0) a += (r() - 0.5) * 0.5;
        x += Math.cos(a);
        y += Math.sin(a);
        if (!glassAt(x, y)) return [x, y];
        G(x, y, CR);
        G(x + 1, y + 1, CS);
        if (branchy && r() < 0.035) crack(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), len * (0.25 + r() * 0.3), false, r);
      }
      return [x, y];
    }
    function rays(x, y, n, lo, hi, r, from = 0, branchy = 0.3) {
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.28 + r() * 0.7;
        crack(x + Math.cos(a) * from, y + Math.sin(a) * from, a, lo + r() * (hi - lo), r() < branchy, r);
      }
    }
    function hole(x, y, s, r) {
      G(x, y, HOLE);
      ring(x, y, 1.3 * s, DARK, 1, r);
      ring(x, y, 2.3 * s, [235, 240, 250, 230], 0.9, r);
      ring(x, y, 3.3 * s, CS, 0.6, r);
    }
    function heatChecks(cx, cy, Rr, n, r) {
      for (let k = 0; k < n; k++) {
        const t = r() * 6.28, L2 = 2 + (r() * 3 | 0);
        for (let s = 0; s < L2; s++) {
          const X = cx + Math.cos(t) * (Rr + s), Y = cy + Math.sin(t) * (Rr + s);
          if (!glassAt(X, Y)) break;
          G(X, Y, s ? CS : [150, 156, 170, 175]);
        }
      }
    }
    function crater(x, y, R2, r) {
      for (let j = -R2 - 1; j <= R2 + 1; j++) for (let i = -R2 - 1; i <= R2 + 1; i++) {
        const d = Math.hypot(i, j);
        if (d < R2) G(x + i, y + j, HOLE);
        else if (d < R2 + 1 && r() < 0.8) G(x + i, y + j, CHIP);
      }
    }
    const markA = (m) => m.a ?? m.seed % 6283 / 1e3;
    function streak(m, r, len, w, lit, hot, dark2, stop) {
      const a = markA(m), ux = Math.cos(a), uy = Math.sin(a);
      let nx = -uy, ny = ux;
      if (ny < 0 || ny === 0 && nx < 0) {
        nx = -nx;
        ny = -ny;
      }
      const ox = Math.round(nx), oy = Math.round(ny), half = len / 2;
      for (const dir of [1, -1]) {
        let j = 0;
        for (let s = dir > 0 ? 0 : 1; s <= half; s++) {
          if (s > 1 && r() < 0.08) j = j ? 0 : r() < 0.5 ? 1 : -1;
          const x = Math.round(m.x + ux * s * dir + nx * j), y = Math.round(m.y + uy * s * dir + ny * j);
          if (!stop(x, y)) break;
          if (s > 1 && r() < 0.1) continue;
          w(x, y, s >= half - 1 ? dark2 : r() < 0.2 ? hot : lit);
          w(x + ox, y + oy, dark2);
        }
      }
    }
    const ring = (x, y, rad, c, keep, r, w = G) => {
      for (let t = 0; t < Math.PI * 2; t += 0.6 / Math.max(1, rad)) if (r() < keep) w(x + Math.cos(t) * rad, y + Math.sin(t) * rad, c);
    };
    const MARKS = {
      bullet(m, r) {
        const v = choose(r, MARK_VARIANTS.glass.bullet, m.v), a = markA(m), ux = Math.cos(a), uy = Math.sin(a);
        if (v === "star") {
          rays(m.x, m.y, 4 + (r() * 5 | 0), 4, 16, r);
          hole(m.x, m.y, 1, r);
        } else if (v === "punch") {
          const R1 = 4 + r() * 2;
          film(G, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1), [214, 222, 236, 130], 0.7);
          ring(m.x, m.y, R1, CR, 0.85, r);
          ring(m.x, m.y, R1 + 1, CS, 0.6, r);
          rays(m.x, m.y, 2 + (r() * 2 | 0), 3, 9, r, R1, 0);
          hole(m.x, m.y, 1, r);
        } else if (v === "glance") {
          const len = 8 + r() * 9;
          for (let s = 0; s <= len; s++) {
            const x = m.x - ux * s, y = m.y - uy * s, q = s / len;
            G(x, y, q < 0.8 ? CHIP : CR);
            if (q < 0.7) {
              G(x - uy, y + ux, DARK);
              G(x + uy, y - ux, CS);
            }
            if (s > 2 && r() < 0.22) {
              const sd = r() < 0.5 ? 1 : -1;
              crack(x - uy * sd, y + ux * sd, a + Math.PI + sd * (1.1 + r() * 0.7), 3 + r() * 6, false, r);
            }
          }
          rays(m.x, m.y, 3, 3, 8, r, 2, 0);
          hole(m.x, m.y, 0.8, r);
        } else if (v === "burst") {
          const n = 2 + (r() < 0.4 ? 1 : 0), pts = [];
          for (let k = 0; k < n; k++) {
            const d = k * (6 + r() * 5);
            pts.push([m.x + ux * d + (r() - 0.5) * 4, m.y + uy * d + (r() - 0.5) * 4]);
          }
          for (const [x, y] of pts) rays(x, y, 3 + (r() * 2 | 0), 3, 10, r, 0, 0.15);
          for (let k = 1; k < n; k++) {
            const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
            crack(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), false, r);
          }
          for (const [x, y] of pts) hole(x, y, 0.85, r);
        } else {
          const R1 = 5 + r() * 3;
          film(G, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1 * (0.8 + r() * 0.3)), [205, 215, 232, 150], 0.95);
          for (let k = 0; k < 8 + r() * 6; k++) {
            const t = r() * 6.28, d = R1 + r() * 3;
            G(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, r() < 0.5 ? CHIP : CS);
          }
          rays(m.x, m.y, 5 + (r() * 4 | 0), 3, 9, r, R1 * 0.6, 0.1);
          hole(m.x, m.y, 1.15, r);
        }
      },
      laser(m, r) {
        const v = choose(r, MARK_VARIANTS.glass.laser, m.v), a = markA(m), ux = Math.cos(a), uy = Math.sin(a);
        m.glow = [];
        const burn = (cx, cy, Rr) => {
          const e = Math.ceil(Rr * 1.7);
          for (let y = -e; y <= e; y++) for (let x = -e; x <= e; x++) {
            const d = Math.hypot(x, y) / (Rr * (0.85 + 0.22 * Math.sin(Math.atan2(y, x) * 3 + m.seed))), X = Math.round(cx + x), Y = Math.round(cy + y);
            if (d < 0.4) {
              G(X, Y, r() < 0.25 ? BUBBLE : SLAG);
              m.glow.push([X, Y, d]);
            } else if (d < 0.75) {
              G(X, Y, r() < 0.18 ? [96, 84, 76, 220] : MELT);
              m.glow.push([X, Y, d]);
            } else if (d < 1) {
              if (BAYER[Y & 3][X & 3] < 10) G(X, Y, [150, 156, 170, 175]);
            } else if (d < 1.7 && r() < (1.7 - d) * 0.35) G(X, Y, HAZE);
          }
          heatChecks(cx, cy, Rr, 3 + (r() * 4 | 0), r);
        };
        if (v === "spot") burn(m.x, m.y, 3.5 + r() * 2.5);
        else if (v === "slash") {
          const half = 7 + r() * 9;
          for (let s = -half; s <= half; s++) {
            const w = 0.6 + 1.4 * Math.sqrt(1 - Math.abs(s) / half), x = m.x + ux * s, y = m.y + uy * s;
            for (let o2 = -Math.ceil(w) - 1; o2 <= Math.ceil(w) + 1; o2++) {
              const X = Math.round(x - uy * o2), Y = Math.round(y + ux * o2), q = Math.abs(o2) / w;
              if (q < 0.5) {
                G(X, Y, SLAG);
                m.glow.push([X, Y, 0.2]);
              } else if (q <= 1) {
                G(X, Y, MELT);
                m.glow.push([X, Y, 0.5]);
              } else if (r() < 0.4) G(X, Y, HAZE);
            }
            if (r() < 0.1) {
              const sd = r() < 0.5 ? 1 : -1, t = a + sd * Math.PI / 2 + (r() - 0.5) * 0.4;
              for (let k = 0, n = 1 + (r() * 3 | 0); k < n; k++) G(x - uy * (w + 1) * sd + Math.cos(t) * k, y + ux * (w + 1) * sd + Math.sin(t) * k, CS);
            }
          }
          burn(m.x - ux * half, m.y - uy * half, 2.5 + r());
        } else {
          const n = 3 + (r() < 0.5 ? 1 : 0), gap = 6 + r() * 3;
          for (let k = 0; k < n; k++) {
            const d = (k - (n - 1) / 2) * gap;
            burn(m.x + ux * d + (r() - 0.5) * 2, m.y + uy * d + (r() - 0.5) * 2, 1.8 + r() * 1.2);
          }
        }
      },
      missile(m, r) {
        const v = choose(r, MARK_VARIANTS.glass.missile, m.v);
        for (let k = 0; k < 12 + r() * 14; k++) {
          const t = r() * 6.28, d = 10 + r() * 34, x = m.x + Math.cos(t) * d, y = m.y + Math.sin(t) * d;
          G(x, y, CHIP);
          G(x + 1, y + 1, DARK);
          if (r() < 0.3) G(x + Math.cos(t), y + Math.sin(t), CS);
        }
        if (v === "web") {
          film(G, Math.round(m.x), Math.round(m.y), 16 + (r() * 6 | 0), 14 + (r() * 6 | 0), [150, 146, 142, 110], 0.8);
          for (let k = 0; k < 90; k++) {
            const t = r() * 6.28, d = 3 + r() * 14;
            G(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, [30, 26, 26, 120 + r() * 80]);
          }
          rays(m.x, m.y, 8 + (r() * 5 | 0), 25, 75, r, 0, 1);
          ring(m.x, m.y, 6, CR, 0.6, r);
          ring(m.x, m.y, 12, CS, 0.5, r);
          for (let k = 0; k < 14; k++) G(m.x + r() * 6 - 3, m.y + r() * 6 - 3, CHIP);
        } else if (v === "bullseye") {
          const n = 3 + (r() * 3 | 0);
          let rad = 5 + r() * 2;
          for (let k = 0; k < n; k++) {
            ring(m.x, m.y, rad, k % 2 ? CS : CR, 0.8 - k * 0.08, r);
            ring(m.x, m.y, rad + 1, CS, 0.3, r);
            rad += 4 + r() * 3 + k * 1.5;
          }
          rays(m.x, m.y, 10 + (r() * 6 | 0), 8, rad, r, 4, 0.2);
          crater(m.x, m.y, 3, r);
        } else {
          const rx = 20 + r() * 10, ry = 15 + r() * 8;
          film(G, Math.round(m.x), Math.round(m.y), Math.round(rx), Math.round(ry), [214, 222, 236, 120], 1.2);
          for (let k = 0; k < 34; k++) {
            const t = r() * 6.28, d = Math.sqrt(r());
            crack(m.x + Math.cos(t) * rx * d, m.y + Math.sin(t) * ry * d, r() * 6.28, 3 + r() * 6, false, r);
          }
          for (let k = 0; k < 4 + r() * 3; k++) {
            const t = r() * 6.28;
            crack(m.x + Math.cos(t) * rx * 0.8, m.y + Math.sin(t) * ry * 0.8, t, 20 + r() * 40, true, r);
          }
          crater(m.x, m.y, 2, r);
        }
      },
      collision(m, r) {
        const v = choose(r, MARK_VARIANTS.glass.collision, m.v), ra = r() * 6.28, a0 = m.a ?? ra, back = a0 + Math.PI, cb = Math.cos(back), sb = Math.sin(back);
        let x = m.x, y = m.y;
        while (glassAt(x + Math.cos(a0), y + Math.sin(a0))) {
          x += Math.cos(a0);
          y += Math.sin(a0);
        }
        if (glassAt(x + cb * 2, y + sb * 2)) {
          x += cb * 2;
          y += sb * 2;
        }
        const chips = (n) => {
          for (let k = 0; k < n; k++) G(x + r() * 6 - 3, y + r() * 6 - 3, k % 3 ? CS : CHIP);
        };
        if (v === "run") {
          chips(12);
          crack(x, y, back + (r() - 0.5) * 0.4, 50 + r() * 70, true, r);
          crack(x, y, back + (r() - 0.5) * 1.4, 20 + r() * 30, true, r);
        } else if (v === "gouge") {
          const n = 3 + (r() * 3 | 0), len = 25 + r() * 30, spread = (r() - 0.5) * 0.25;
          for (let k = 0; k < n; k++) {
            const o2 = (k - (n - 1) / 2) * (2 + r()), sx = x - sb * o2, sy = y + cb * o2, aa = back + spread * k * 0.3, L2 = len * (0.6 + r() * 0.4);
            for (let s = 0; s < L2; s++) {
              const X = sx + Math.cos(aa) * s, Y = sy + Math.sin(aa) * s;
              if (!glassAt(X, Y) || r() < 0.12) continue;
              G(X, Y, r() < 0.25 ? CHIP : CR);
              if (r() < 0.06) G(X + 1, Y + 1, DARK);
            }
          }
          crack(x, y, back + (r() - 0.5) * 0.6, 20 + r() * 30, true, r);
          chips(10);
        } else if (v === "edge") {
          const t = back + Math.PI / 2, L2 = 18 + r() * 20;
          for (let s = -L2; s <= L2; s++) {
            let X = x + Math.cos(t) * s, Y = y + Math.sin(t) * s, g = 0;
            while (g < 12 && !glassAt(X, Y)) {
              X += cb;
              Y += sb;
              g++;
            }
            if (!glassAt(X, Y)) continue;
            while (g > -12 && glassAt(X + Math.cos(a0), Y + Math.sin(a0))) {
              X += Math.cos(a0);
              Y += Math.sin(a0);
              g--;
            }
            G(X, Y, r() < 0.5 ? CHIP : CR);
            if (r() < 0.5) G(X + cb, Y + sb, CS);
            if (r() < 0.12) crack(X, Y, back + (r() - 0.5) * 0.8, 3 + r() * 9, false, r);
          }
          for (const sd of [0, Math.PI]) crack(x + cb * 5, y + sb * 5, t + sd + (r() - 0.5) * 0.3, L2, false, r);
          crack(x, y, back + (r() - 0.5) * 0.5, 15 + r() * 25, true, r);
        } else {
          chips(8);
          const [fx, fy] = crack(x, y, back + (r() - 0.5) * 0.2, 15 + r() * 25, false, r);
          for (const sd of [-1, 1]) crack(fx, fy, back + sd * (0.35 + r() * 0.35), 40 + r() * 60, true, r);
          for (let k = 0; k < 5; k++) G(fx + r() * 4 - 2, fy + r() * 4 - 2, CHIP);
        }
      },
      chip(m, r) {
        const x = Math.round(m.x), y = Math.round(m.y), d = [[1, 0], [0, 1], [-1, 0], [0, -1]][r() * 4 | 0];
        G(x, y, CHIP);
        G(x + d[0], y + d[1], CR);
        if (r() < 0.5) G(x - d[1], y + d[0], CR);
        for (const [bx, by] of [[1, 1], [0, 1], [1, 0]]) if (!(bx === d[0] && by === d[1])) {
          G(x + bx, y + by, [24, 24, 32, 170]);
          break;
        }
        const n = 1 + (r() < 0.5 ? 1 : 0), a0 = markA(m);
        for (let i = 0; i < n; i++) {
          const a = a0 + i * (2 + r() * 2), len = 2 + (r() * 3 | 0);
          for (let s = 2; s < 2 + len; s++) {
            const rx = Math.round(x + Math.cos(a) * s), ry = Math.round(y + Math.sin(a) * s);
            if (!glassAt(rx, ry)) break;
            G(rx, ry, s === 2 ? CR : CS);
          }
        }
      },
      scrape(m, r) {
        streak(m, r, 6 + r() * 8, G, CR, CHIP, [24, 24, 32, 170], glassAt);
      }
    };
    function craze(p) {
      const r = mulberry(p * 977 + 3);
      for (const j of paneList[p]) {
        const x = xOf(j), y = yOf(j);
        if ((x * 7 + y * 3) % 5 === 0) G(x, y, [215, 225, 240, 70]);
      }
      for (let k = 0; k < Math.max(12, paneList[p].length / 900); k++) {
        const j = paneList[p][r() * paneList[p].length | 0];
        crack(xOf(j), yOf(j), r() * 6.28, 10 + r() * 25, true, r);
      }
    }
    const SHARD = [[40, 48, 60, 170], [245, 250, 255, 220], [190, 208, 232, 120]];
    let shardsOf = [];
    function shardJob(p) {
      const r = mulberry(p * 131 + 7), ph = [r() * 6, r() * 6, r() * 6];
      let deep = 0;
      for (const j of paneList[p]) deep = Math.max(deep, din[j]);
      return { p, ph, k: Math.min(1, deep / 30), i: 0, list: [] };
    }
    function shardWork(job, n) {
      const { ph, k, list } = job, c = paneInfo[job.p], px2 = paneList[job.p], far = 12 * k, end = Math.min(px2.length, job.i + n);
      for (; job.i < end; job.i++) {
        const j = px2[job.i], d = din[j];
        if (d > far) continue;
        const x = xOf(j), y = yOf(j), a = Math.atan2(y - c.cy, x - c.cx);
        const len = 2 * k + 9 * k * Math.abs(Math.sin(a * 5 + ph[0]) * 0.6 + Math.sin(a * 13 + ph[1]) * 0.3 + Math.sin(a * 29 + ph[2]) * 0.2);
        if (d > len) continue;
        list.push(j, d <= 1 ? 0 : d >= len - 1 ? 1 : 2);
      }
      return job.i >= px2.length;
    }
    let shardAhead = null;
    function warmShards(n) {
      if (!PF.cache) return;
      if (!shardAhead) {
        let p = 0;
        while (p < paneList.length && (shardsOf[p] || S.blown.has(p))) p++;
        if (p >= paneList.length) return;
        shardAhead = shardJob(p);
      }
      if (shardWork(shardAhead, n)) {
        shardsOf[shardAhead.p] = shardAhead.list;
        shardAhead = null;
      }
    }
    function shards(p) {
      let list = PF.cache ? shardsOf[p] : null;
      if (!list) {
        const job = shardAhead && shardAhead.p === p ? shardAhead : shardJob(p);
        if (job === shardAhead) shardAhead = null;
        shardWork(job, 1e9);
        list = job.list;
        if (PF.cache) shardsOf[p] = list;
      }
      for (let i = 0; i < list.length; i += 2) {
        const j = list[i];
        put(L.glass, xOf(j), yOf(j), SHARD[list[i + 1]]);
      }
    }
    function wires(m, r, n) {
      m.wires = Array.from({ length: n }, () => ({ len: 10 + r() * 20, col: WIRE[r() * WIRE.length | 0], ph: r() * 6.28, sway: 1 + r() * 3, dx: (r() - 0.5) * 6, live: r() < 0.6 }));
    }
    const LEAD = [92, 92, 100, 255], TINT = [[56, 70, 150, 210], [104, 66, 132, 190], [168, 128, 70, 170]];
    function frameHole(x, y, s, r) {
      const e = Math.ceil(7.1 * s);
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
        const d = Math.hypot(i, j) / (1.6 * s);
        if (d < 1.6) M(x + i, y + j, [10, 14, 40, 255]);
        else if (d < 2.6) M(x + i, y + j, i + j < 0 ? STEEL[4] : STEEL[1]);
        else if (d < 3.6 && r() < 0.7) M(x + i, y + j, i + j < 0 ? STEEL[3] : STEEL[0]);
        else if (d < 4.4 && r() < 0.3) M(x + i, y + j, [18, 16, 16, 160]);
      }
      if (r() < 0.6) M(x, y, [230, 230, 255, 255]);
    }
    const FRAME_MARKS = {
      bullet(m, r) {
        const v = choose(r, MARK_VARIANTS.frame.bullet, m.v), a = r() * 6.28, ux = Math.cos(a), uy = Math.sin(a);
        if (v === "gouge") {
          const len = 5 + r() * 6;
          for (let s = 0; s <= len; s++) {
            const x = m.x + ux * s, y = m.y + uy * s;
            M(x, y, STEEL[4]);
            M(x + 1, y + 1, STEEL[0]);
          }
          for (let k = 0; k < 6; k++) M(m.x + r() * 4 - 2, m.y + r() * 4 - 2, k % 2 ? STEEL[1] : [18, 16, 16, 200]);
        } else if (v === "ricochet") {
          const len = 7 + r() * 8;
          for (let s2 = 0; s2 <= len; s2++) {
            const x = m.x + ux * s2, y = m.y + uy * s2;
            M(x, y, s2 < 2 ? LEAD : STEEL[4]);
            if (s2 < len * 0.6) M(x - uy, y + ux, STEEL[0]);
          }
          for (let k = 0; k < 4; k++) M(m.x + r() * 3 - 1.5, m.y + r() * 3 - 1.5, [18, 16, 16, 200]);
          let s = len + 2 + r() * 2;
          for (let k = 0; k < 2; k++) {
            M(m.x + ux * s, m.y + uy * s, STEEL[4]);
            M(m.x + ux * (s + 1), m.y + uy * (s + 1), STEEL[3]);
            s += 3 + r() * 3;
          }
        } else if (v === "dimple") {
          const R2 = 2 + r() * 1.5, e = Math.ceil(R2 * 1.4);
          for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
            const d = Math.hypot(i, j) / R2;
            if (d <= 1) M(m.x + i, m.y + j, d < 0.45 ? LEAD : i + j > 0 ? STEEL[3] : STEEL[0]);
            else if (d < 1.4) M(m.x + i, m.y + j, i + j < 0 ? STEEL[4] : STEEL[1]);
          }
        } else if (v === "burst") {
          const n = 2 + (r() < 0.4 ? 1 : 0), gap = 5 + r() * 3;
          for (let k = 0; k < n; k++) frameHole(m.x + ux * gap * k, m.y + uy * gap * k, 0.65, r);
        } else {
          frameHole(m.x, m.y, 1, r);
          if (v === "wired") wires(m, r, 1 + (r() * 3 | 0));
        }
      },
      laser(m, r) {
        const v = choose(r, MARK_VARIANTS.frame.laser, m.v), a = r() * 6.28, ux = Math.cos(a), uy = Math.sin(a);
        m.glow = [];
        const tint = (X, Y, q) => {
          if (q < 1.9 && (BAYER[Y & 3][X & 3] + 0.5) / 16 < 0.8 - (q - 1) * 0.85) M(X, Y, TINT[Math.min(2, (q - 1) / 0.3 | 0)]);
        };
        const scorch2 = (cx, cy, rx, ry, core) => {
          const e = Math.ceil(Math.max(rx, ry) * 1.9);
          for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
            const X = Math.round(cx + i), Y = Math.round(cy + j), t = Math.atan2(j, i), d = Math.hypot(i / rx, j / ry) * (1 + 0.1 * Math.sin(t * 3 + m.seed) + 0.07 * Math.sin(t * 5 - m.seed));
            if (d < core) {
              M(X, Y, [40, 34, 30, 255]);
              m.glow.push([X, Y, d]);
            } else if (d < 1) M(X, Y, [18, 14, 12, 225]);
            else tint(X, Y, d);
          }
        };
        if (v === "scorch") scorch2(m.x, m.y, 4 + r() * 2, 3.5 + r() * 2, 0.4);
        else if (v === "gash") {
          const half = 5 + r() * 5;
          for (let s = -half; s <= half; s++) {
            const x = m.x + ux * s, y = m.y + uy * s, w = 1.2 * (1 - Math.abs(s) / half) + 0.3;
            for (let o2 = -5; o2 <= 5; o2++) {
              const X = Math.round(x - uy * o2), Y = Math.round(y + ux * o2), ao = Math.abs(o2);
              if (ao <= w) {
                M(X, Y, [10, 8, 8, 255]);
                m.glow.push([X, Y, 0.15]);
              } else if (ao <= w + 1) {
                M(X, Y, Y < y ? STEEL[4] : STEEL[1]);
                m.glow.push([X, Y, 0.5]);
              } else tint(X, Y, 1 + (ao - w - 1) * 0.3);
            }
          }
          for (let k = 0; k < 1 + r() * 3; k++) {
            const s = (r() - 0.5) * half * 1.4, x = Math.round(m.x + ux * s), y = Math.round(m.y + uy * s) + 1, L2 = 2 + (r() * 5 | 0);
            for (let j = 0; j < L2; j++) M(x, y + j, [70, 60, 56, 255]);
            M(x, y + L2, STEEL[3]);
          }
        } else {
          scorch2(m.x, m.y, 5 + r() * 2, 4 + r() * 2, 0);
          for (let k = 0; k < 5 + r() * 5; k++) {
            const t = r() * 6.28, d = r() * 5, bx = Math.round(m.x + Math.cos(t) * d), by = Math.round(m.y + Math.sin(t) * d);
            M(bx, by, STEEL[3]);
            M(bx + 1, by, STEEL[1]);
            M(bx, by + 1, STEEL[1]);
            M(bx + 1, by + 1, [12, 10, 10, 255]);
            m.glow.push([bx, by, 0.3]);
          }
        }
      },
      missile(m, r) {
        const v = choose(r, MARK_VARIANTS.frame.missile, m.v);
        if (v === "torn") {
          const rx = 11 + r() * 5, ry = 8 + r() * 4;
          for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) {
            const a = Math.atan2(y, x), e = 1 + 0.35 * Math.sin(a * 7 + m.seed) + 0.15 * Math.sin(a * 17), d = Math.hypot(x / rx, y / ry) / e;
            if (d < 0.75) M(m.x + x, m.y + y, (x * 3 + y) % 7 === 0 ? [40, 30, 22, 255] : [8, 8, 10, 255]);
            else if (d < 1) M(m.x + x, m.y + y, y < 0 ? STEEL[3] : STEEL[1]);
            else if (d < 1.35 && r() < 0.6) M(m.x + x, m.y + y, [16, 14, 14, 200]);
          }
          for (let k = 0; k < 5; k++) {
            const a = r() * 6.28;
            M(m.x + Math.cos(a) * rx * 0.9, m.y + Math.sin(a) * ry * 0.9, STEEL[4]);
          }
        } else if (v === "petals") {
          const R0 = 5 + r() * 3, n = 5 + (r() * 4 | 0), e = Math.ceil(R0);
          for (let k = 0; k < 60; k++) {
            const t = r() * 6.28, d = R0 + 4 + r() * 9;
            if (r() < 0.6) M(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, [16, 14, 14, 200]);
          }
          for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) if (Math.hypot(i, j) < R0) M(m.x + i, m.y + j, (i * 3 + j) % 7 === 0 ? [40, 30, 22, 255] : [8, 8, 10, 255]);
          for (let k = 0; k < n; k++) {
            const t = k / n * 6.28 + r() * 0.5, L2 = 4 + r() * 6, w0 = 1.5 + r() * 1.5, ct = Math.cos(t), st = Math.sin(t);
            for (let s = 0; s <= L2; s++) {
              const w = w0 * (1 - s / (L2 + 1));
              for (let o2 = -Math.ceil(w); o2 <= Math.ceil(w); o2++) {
                const X = m.x + ct * (R0 - 1 + s) - st * o2, Y = m.y + st * (R0 - 1 + s) + ct * o2;
                M(X, Y, Math.abs(o2) >= w ? STEEL[0] : o2 * ct - o2 * st < 0 ? STEEL[4] : STEEL[2]);
              }
            }
          }
        } else {
          const w = 14 + (r() * 8 | 0), h = 9 + (r() * 5 | 0), x0 = Math.round(m.x - w / 2), y0 = Math.round(m.y - h / 2), py = y0 + Math.round(h * 0.6);
          for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
            const X = x0 + i, Y = y0 + j;
            if (j === -1 || i === -1) {
              if (r() < 0.75) M(X, Y, STEEL[3]);
            } else if (j === h || i === w) M(X, Y, STEEL[0]);
            else M(X, Y, Y === py ? STEEL[2] : Y === py + 1 ? STEEL[1] : i % 6 === 2 ? [30, 30, 36, 255] : i % 6 === 1 ? [44, 44, 50, 255] : [8, 8, 10, 255]);
          }
          for (let i = 1; i < w; i += 4) {
            M(x0 + i, y0 - 3, [6, 6, 8, 255]);
            M(x0 + i, y0 + h + 2, [6, 6, 8, 255]);
          }
          const cx = r() < 0.5 ? x0 : x0 + w - 1, sx = cx === x0 ? 1 : -1, cy = y0 + h - 1;
          for (let j = 0; j < 6; j++) for (let i = 0; i < 6 - j; i++) M(cx + sx * i, cy + 1 + j, i === 0 || i === 5 - j ? STEEL[0] : STEEL[3]);
        }
        if (r() < 0.75) wires(m, r, 3 + (r() * 4 | 0));
        m.smoke = true;
      },
      tear(m, r) {
        for (let x = -5; x <= 5; x++) {
          const h = 2 + (r() * 2 | 0);
          for (let y = -h; y <= 0; y++) M(m.x + x, m.y + y, [8, 8, 10, 255]);
          M(m.x + x, m.y + 1, STEEL[3]);
          if (r() < 0.4) M(m.x + x, m.y + 2, STEEL[1]);
        }
      },
      collision(m, r) {
        const v = choose(r, MARK_VARIANTS.frame.collision, m.v), a = r() * 3.14;
        const crease = (cx, cy, aa, len, w0) => {
          for (let s = -len; s <= len; s++) {
            const x = cx + Math.cos(aa) * s, y = cy + Math.sin(aa) * s, w = w0 * (1 - Math.abs(s) / len);
            M(x, y, STEEL[0]);
            M(x + Math.sin(aa) * w, y - Math.cos(aa) * w, STEEL[3]);
            M(x - Math.sin(aa) * w, y + Math.cos(aa) * w, STEEL[1]);
          }
        };
        if (v === "dent") crease(m.x, m.y, a, 10 + r() * 8, 2);
        else if (v === "buckle") {
          const len = 12 + r() * 8, ph = r() * 6.28, ca = Math.cos(a), sa = Math.sin(a);
          for (let s = -len; s <= len; s++) {
            const wv = Math.sin(s * 0.45 + ph) * 1.6, x = m.x + ca * s - sa * wv, y = m.y + sa * s + ca * wv, k = 1 - Math.abs(s) / len;
            M(x, y, STEEL[4]);
            M(x + sa, y - ca, STEEL[2]);
            M(x - sa, y + ca, STEEL[1]);
            if (k > 0.25) {
              M(x + sa * 2.5, y - ca * 2.5, STEEL[0]);
              M(x - sa * 2.5, y + ca * 2.5, STEEL[0]);
            }
          }
        } else {
          const n = 3 + (r() * 3 | 0);
          for (let k = 0; k < n; k++) {
            const aa = a + k / n * 3.14 + (r() - 0.5) * 0.4, L2 = 4 + r() * 5;
            crease(m.x + Math.cos(aa) * L2 * 0.7, m.y + Math.sin(aa) * L2 * 0.7, aa, L2, 1.5);
          }
          for (let k = 0; k < 10; k++) M(m.x + r() * 12 - 6, m.y + r() * 12 - 6, r() < 0.5 ? STEEL[3] : STEEL[4]);
        }
      },
      chip(m, r) {
        const a = markA(m), ux = Math.cos(a), uy = Math.sin(a), len = 2 + (r() < 0.5 ? 1 : 0);
        let nx = -uy, ny = ux;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const ox = Math.round(nx), oy = Math.round(ny);
        for (let s = -len; s <= len; s++) {
          const x = Math.round(m.x + ux * s), y = Math.round(m.y + uy * s);
          M(x, y, STEEL[0]);
          if (Math.abs(s) < len) {
            M(x + ox, y + oy, STEEL[3]);
            M(x - ox, y - oy, STEEL[1]);
          }
        }
      },
      scrape(m, r) {
        streak(m, r, 6 + r() * 6, M, STEEL[4], STEEL[4], STEEL[0], frameAt);
      }
    };
    const artC = canvasOf(), holeC = canvasOf(), artX = artC.getContext("2d"), holeX = holeC.getContext("2d");
    let holeImg = null;
    function markAdded(was) {
      if (marksStale || !PF.cache || S.failing.length || S.blown.size || S.crazed.size !== was) return redrawMarks();
      const m = S.marks[S.marks.length - 1], r = mulberry(m.seed);
      if (m.onFrame) FRAME_MARKS[m.type](m, r);
      else MARKS[m.type](m, r);
      flush();
    }
    let marksStale = false;
    function redrawMarks() {
      marksStale = false;
      for (const l of [L.glass, L.frame]) {
        l.img.data.fill(0);
        l.dirty = true;
        l.ink = false;
      }
      for (const p of S.crazed) if (!S.blown.has(p)) craze(p);
      for (const m of S.marks) {
        const r = mulberry(m.seed);
        if (m.onFrame) FRAME_MARKS[m.type](m, r);
        else if (!S.blown.has(m.p)) MARKS[m.type](m, r);
      }
      for (const f of S.failing) for (let i = 0; i < f.drawn; i++) webPx(f.pts[i]);
      for (const p of S.blown) shards(p);
      const hole2 = holeImg || (holeImg = imageData());
      hole2.data.fill(0);
      for (const p of S.blown) for (const j of paneList[p]) hole2.data[j * 4 + 3] = 255;
      holeX.putImageData(hole2, 0, 0);
      flush();
    }
    function blob(w, x0, y0, rad, inner, edge, rough = 0) {
      const out = rad * (1 + rough) * 1.000001, core = 0.7 * rad * (1 - rough) * 0.999999;
      for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) {
        const h = hyp(x, y);
        if (h > out) continue;
        if (h <= core) {
          w(x0 + x, y0 + y, inner);
          continue;
        }
        const e = rough ? 1 + rough * Math.sin(Math.atan2(y, x) * 5 + x0) : 1, d = h / (rad * e);
        if (d <= 1) w(x0 + x, y0 + y, d > 0.7 ? edge : inner);
      }
    }
    function film(w, x0, y0, rx, ry, c, amt) {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        const d = Math.hypot(x / rx, y / ry);
        if (d < 1 && (BAYER[y0 + y & 3][x0 + x & 3] + 0.5) / 16 < amt * (1 - d)) w(x0 + x, y0 + y, c);
      }
    }
    const drip = (x, y, len, speed, c, wide, scr, k, hi) => S.drips.push({ x, y, len, cur: 0, speed, c, wide, scr: !!scr, ...k && { k }, ...hi && { hi } });
    function fromBelow(spread) {
      const ox = X0 + 40 + rnd() * (VW - 80);
      return [ox, H + 4, -Math.PI / 2 + (rnd() - 0.5) * spread];
    }
    function glassSpot(y0, y1) {
      let big = -1;
      for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && (big < 0 || paneList[q].length > paneList[big].length)) big = q;
      for (let k = 0; k < 300; k++) {
        const x = X0 + 20 + rnd() * (VW - 40), y = y0 + rnd() * (y1 - y0), p = paneAt(x, y);
        if (p >= 0 && !S.blown.has(p) && (p === big || k > 150)) return [Math.round(x), Math.round(y)];
      }
      const j = paneList[0][rnd() * paneList[0].length | 0];
      return [xOf(j), yOf(j)];
    }
    let wantV = null;
    const OIL = { core: OILC[0], body: OILC[6], glint: OILC[2], film: OILC[3], rim: OILC[4], hi: OILC[5] };
    function oilDrop(w, x, y, rad) {
      blob(w, x, y, rad, OIL.core, OIL.body, rad > 2 ? 0.25 : 0);
      if (rad >= 1.5) {
        w(x - rad * 0.45, y - rad * 0.5, OIL.hi);
        w(x + rad * 0.6, y + rad * 0.6, OIL.rim);
      }
    }
    function crown(w, cx, cy, R2, c, runs, scr, k) {
      blob(w, cx, cy, R2, c.core, c.body, 0.35);
      for (let n = 9 + (rnd() * 7 | 0), i = 0; i < n; i++) {
        const t = i / n * 6.28 + rnd() * 0.4, ct = Math.cos(t), st = Math.sin(t), L2 = R2 * (1.3 + rnd() * 1.2) + 2;
        for (let s = R2 * 0.8; s < L2; s += 0.7) {
          const q = (s - R2 * 0.8) / (L2 - R2 * 0.8);
          w(cx + ct * s, cy + st * s, c.core);
          if (q < 0.4) w(cx + ct * s - st, cy + st * s + ct, c.body);
        }
        blob(w, cx + ct * L2, cy + st * L2, 0.8 + rnd() * 1.2, c.core, c.body);
      }
      for (let i = 0; i < 6 + rnd() * 8; i++) {
        const t = rnd() * 6.28, d = R2 * 1.6 + rnd() * R2 * 2;
        blob(w, cx + Math.cos(t) * d, cy + Math.sin(t) * d, 0.6 + rnd() * 1.2, c.core, c.body);
      }
      for (let t = -2.5; t < -1.3; t += 0.18) w(cx + Math.cos(t) * R2 * 0.6, cy + Math.sin(t) * R2 * 0.6, c.hi);
      for (let t = 0.1; t < 1.5; t += 0.12) w(cx + Math.cos(t) * R2, cy + Math.sin(t) * R2, c.rim);
      for (let i = 0; i < runs; i++) drip(cx + (rnd() - 0.5) * R2 * 1.4, cy + R2 * 0.6, 20 + rnd() * 70, k === "oil" ? 0.05 + rnd() * 0.1 : 0.2 + rnd() * 0.3, c.core, rnd() < 0.5, scr, k, c.hi);
    }
    function oilOnScreen() {
      const v = choose(rnd, [["splat", 2], ["crown", 1], ["smear", 1]]), cx = X0 + 40 + rnd() * (VW - 80), cy = 150 + rnd() * 130;
      if (v === "smear") {
        const L2 = 50 + rnd() * 60, bend = (rnd() - 0.5) * 0.03;
        let x = cx, y = cy, a = rnd() * 6.28;
        for (let s = 0; s < L2; s++) {
          a += bend;
          x += Math.cos(a);
          y += Math.sin(a);
          const wd = 5 * (1 - s / L2) + 1.5;
          for (let o2 = -Math.ceil(wd); o2 <= Math.ceil(wd); o2++) {
            const X = Math.round(x - Math.sin(a) * o2), Y = Math.round(y + Math.cos(a) * o2), q = Math.abs(o2) / wd;
            if (q > 1 || s > L2 * 0.6 && (BAYER[Y & 3][X & 3] + 0.5) / 16 > (L2 - s) / (L2 * 0.4)) continue;
            SC(X, Y, q > 0.8 ? OIL.rim : (o2 + 16) % 3 === 0 ? OIL.body : OIL.core);
            if (o2 === -Math.ceil(wd) + 1 && rnd() < 0.3) SC(X, Y, OIL.hi);
          }
        }
        return;
      }
      if (v === "crown") crown(SC, cx, cy, 6 + rnd() * 5, OIL, 2 + (rnd() * 3 | 0), true, "oil");
      else for (let k = 0; k < 3 + rnd() * 3; k++) {
        const x = cx + (rnd() - 0.5) * 90, y = cy + (rnd() - 0.5) * 60, rad = 3 + rnd() * 6;
        blob(SC, x, y, rad, OILC[0], OIL.body, 0.25);
        SC(x - rad * 0.4, y - rad * 0.4, OILC[2]);
        SC(x - rad * 0.4 + 1, y - rad * 0.4, OILC[2]);
        SC(x + rad * 0.6, y + rad * 0.6, OIL.rim);
        if (rnd() < 0.7) drip(x, y + rad, 10 + rnd() * 40, 0.08 + rnd() * 0.15, OILC[0], rad > 5, true, "oil");
      }
      for (let k = 0; k < 120; k++) {
        const a = rnd() * 6.28, d = 10 + rnd() * 70;
        SC(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, OIL.body);
      }
    }
    const FLUIDS = {
      engine() {
        const v = choose(rnd, FLUID_VARIANTS.engine, wantV === "curtain" ? "spray" : wantV);
        if (v === "spray") {
          const [ox, oy, base2] = fromBelow(0.9);
          film(F, Math.round(ox + Math.cos(base2) * 110), Math.round(oy + Math.sin(base2) * 110), 60 + (rnd() * 30 | 0), 45 + (rnd() * 20 | 0), OIL.film, 0.9);
          for (let k = 0; k < 12 + rnd() * 6; k++) {
            const a = base2 + (rnd() - 0.5) * 0.9, len = 60 + rnd() * 160;
            for (let s = 20; s < len; s += 1.5) {
              if (rnd() < 0.12) continue;
              const t = s / len, rad = Math.max(0.6, 3.6 * Math.pow(1 - t, 0.6) * (0.6 + rnd() * 0.6)), x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s;
              blob(F, x, y, rad, OIL.core, OIL.body);
              if (rad > 2 && rnd() < 0.3) F(x - 1, y - 1, OIL.glint);
              if (rad > 2.4 && rnd() < 0.25) F(x + rad * 0.6, y + rad * 0.6, OIL.rim);
              if (rad > 2.2 && rnd() < 0.05) drip(x, y + rad, 8 + rnd() * 30, 0.06 + rnd() * 0.12, OIL.core, rnd() < 0.4, false, "oil");
            }
          }
        } else if (v === "gob") {
          const [cx, cy] = glassSpot(70, 210);
          film(F, cx, cy, 40, 30, OIL.film, 0.6);
          crown(F, cx, cy, 7 + rnd() * 6, OIL, 3 + (rnd() * 4 | 0), false, "oil");
        } else if (v === "spatter") {
          const side = rnd() < 0.5, ox = side ? X0 - 6 : X1 + 6, oy = 170 + rnd() * 110, base2 = side ? -(0.15 + rnd() * 0.45) : Math.PI + 0.15 + rnd() * 0.45;
          for (let k = 0; k < 80 + rnd() * 40; k++) {
            const a = base2 + (rnd() - 0.5) * 0.8, s = 40 + Math.pow(rnd(), 0.8) * 300, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 0.8 + rnd() * 2.6 * (1 - s / 400);
            for (let j = 1, n = 2 + rad * 3; j < n; j++) F(x - Math.cos(a) * j, y - Math.sin(a) * j, j < n * 0.5 ? OIL.core : OIL.body);
            oilDrop(F, x, y, rad);
            if (rad > 1.8 && rnd() < 0.3) drip(x, y + rad, 6 + rnd() * 20, 0.06 + rnd() * 0.08, OIL.core, false, false, "oil");
          }
        }
        if (rnd() < 0.6) oilOnScreen();
      },
      reactor() {
        const v = choose(rnd, FLUID_VARIANTS.reactor, wantV), C = COOLANT[rnd() < 0.5 ? 0 : 1], BEAD = [...C.bead, 210], HI = [...C.hi, 230], RUN = [...C.bead, 150];
        const bead = (x, y, rad) => {
          blob(F, x, y, rad, BEAD, BEAD);
          if (rad >= 0.9) F(x - 1, y - 1, HI);
        };
        const run = (x, y, len) => drip(x, y, len, 0.35 + rnd() * 0.6, RUN, false, false, "thin", HI);
        if (v === "mist") {
          const [ox, oy, base2] = fromBelow(0.5);
          film(F, Math.round(ox + Math.cos(base2) * 120), Math.round(oy + Math.sin(base2) * 120), 80, 55, [...C.film, 40], 0.9);
          for (let k = 0; k < 1100; k++) {
            const a = base2 + (rnd() - 0.5) * 1.1, s = 20 + Math.pow(rnd(), 0.7) * 220;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...C.mist, 110 + rnd() * 100]);
          }
          for (let k = 0; k < 40; k++) {
            const a = base2 + (rnd() - 0.5) * 1, s = 40 + rnd() * 180, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s;
            bead(x, y, 1 + rnd());
            if (rnd() < 0.25) run(x, y + 2, 6 + rnd() * 18);
          }
        } else if (v === "jet") {
          const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1, sp = 4 + rnd() * 1.3, gx = (rnd() - 0.5) * 0.05;
          let x = X0 + 40 + rnd() * (VW - 80), y = H + 2, vx2 = Math.cos(a) * sp, vy = Math.sin(a) * sp;
          for (let k = 0; k < 160 && y > 8 && x > X0 && x < X1; k++) {
            x += vx2;
            y += vy;
            vy += 0.035;
            vx2 += gx;
            if (k < 3) continue;
            F(x, y, [...C.mist, 230]);
            F(x + 1, y, [...C.mist, 170]);
            if (rnd() < 0.5) F(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, [...C.mist, 150]);
            if (rnd() < 0.3) bead(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, 0.9 + rnd() * 0.8);
            if (rnd() < 0.07) run(x, y + 1, 8 + rnd() * 30);
            if (vy > 1.2) break;
          }
          for (let k = 0; k < 320; k++) {
            const t = rnd() * 6.28, d = Math.pow(rnd(), 0.6) * 26;
            F(x + Math.cos(t) * d, y + Math.sin(t) * d * 0.7, [...C.mist, 90 + rnd() * 110]);
          }
          for (let k = 0; k < 10; k++) {
            const t = rnd() * 6.28, d = rnd() * 20, bx = x + Math.cos(t) * d, by = y + Math.sin(t) * d * 0.7;
            bead(bx, by, 0.8 + rnd());
            if (rnd() < 0.4) run(bx, by + 2, 10 + rnd() * 40);
          }
        } else {
          const [cx, cy] = glassSpot(60, 220);
          film(F, cx, cy, 80, 55, [...C.film, 30], 0.45);
          for (let k = 0; k < 140 + rnd() * 60; k++) {
            const t = rnd() * 6.28, d = Math.sqrt(rnd()), x = cx + Math.cos(t) * d * 90, y = cy + Math.sin(t) * d * 60, big = rnd() < 0.25;
            bead(x, y, big ? 1.3 + rnd() * 0.9 : 0.7 + rnd() * 0.5);
            if (rnd() < (big ? 0.6 : 0.15)) run(x, y + 2, 6 + rnd() * 40);
          }
        }
      },
      hydraulics() {
        const v = choose(rnd, FLUID_VARIANTS.hydraulics, wantV), side = rnd() < 0.5, ox = side ? X0 - 4 : X1 + 4, oy = 160 + rnd() * 100, base2 = (side ? 0 : Math.PI) + (rnd() - 0.5) * 0.6;
        const splat = (x, y, rad) => {
          blob(F, x, y, rad, HYD.core, HYD.rim, 0.3);
          F(x - rad * 0.4, y - rad * 0.4, HYD.hi);
        };
        const run = (x, y, wide) => drip(x, y, 6 + rnd() * 24, 0.3 + rnd() * 0.4, HYD.core, wide, false, null, HYD.hi);
        if (v === "spatter") {
          for (let k = 0; k < 7 + rnd() * 4; k++) {
            const a = base2 + (rnd() - 0.5) * 0.7, s = 30 + rnd() * 170, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 2 + rnd() * 4;
            splat(x, y, rad);
            if (rnd() < 0.5) run(x, y + rad - 1, rad > 3.5);
          }
          for (let k = 0; k < 160; k++) {
            const a = base2 + (rnd() - 0.5) * 0.9, s = 20 + rnd() * 220;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, HYD.rim);
          }
        } else if (v === "jet") {
          const sp = 4 + rnd() * 1.5, a = (side ? -0.35 : Math.PI + 0.35) + (rnd() - 0.5) * 0.4;
          let x = ox, y = oy, vx2 = Math.cos(a) * sp, vy = Math.sin(a) * sp;
          let ph = 0, on = 4 + (rnd() * 3 | 0), off = 2 + (rnd() * 4 | 0);
          for (let k = 0; k < 120 && x > X0 - 8 && x < X1 + 8 && y < H; k++) {
            x += vx2 * (0.85 + rnd() * 0.3);
            y += vy;
            vy += 0.04;
            ph++;
            if (ph > on + off) {
              ph = 0;
              on = 3 + (rnd() * 4 | 0);
              off = 1 + (rnd() * 5 | 0);
            }
            if (ph > on) {
              if (rnd() < 0.3) F(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, HYD.rim);
              continue;
            }
            const rad = 0.9 + (ph === on >> 1 ? 1 + rnd() : 0) + rnd() * 0.6;
            splat(x + (rnd() - 0.5) * 2, y + (rnd() - 0.5) * 2, rad);
            if (ph === on && rnd() < 0.7) run(x, y + rad, rad > 2);
          }
        } else {
          for (let k = 0; k < 600; k++) {
            const a = base2 + (rnd() - 0.5) * 0.9, s = 20 + Math.pow(rnd(), 0.8) * 230;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...HYD.mist, 90 + rnd() * 100]);
          }
          for (let k = 0; k < 2 + rnd() * 3; k++) {
            const a = base2 + (rnd() - 0.5) * 0.6, s = 60 + rnd() * 160;
            crown(F, ox + Math.cos(a) * s, oy + Math.sin(a) * s, 2.5 + rnd() * 2.5, HYD, 1 + (rnd() * 2 | 0), false, null);
          }
        }
      },
      leak() {
        const j = paneList[0][rnd() * paneList[0].length | 0], x = xOf(j), y = Math.min(yOf(j), 150);
        blob(F, x, y, 3 + rnd() * 3, OILC[0], OILC[1]);
        F(x - 2, y - 2, OILC[2]);
        for (let k = 0; k < 3; k++) drip(x - 3 + rnd() * 6, y + 3, 20 + rnd() * 60, 0.1 + rnd() * 0.15, OILC[1], k === 0);
      }
    };
    function wind(x, y) {
      if (!S.vent) return null;
      const dx = S.vent.x - x, dy = S.vent.y - y, d = Math.hypot(dx, dy) || 1;
      return [dx / d, dy / d, S.vent.t > 0 ? S.vent.force * (0.35 + 0.6 * (S.vent.t / 240)) : 0.04 + 0.18 * S.air, d];
    }
    let DN = [0, 1], TILT = false;
    function wire(ax, ay, len, upto, rest, col, thick) {
      const w = wind(ax, ay);
      let x = ax, y = ay;
      for (let k = 0; k <= upto; k++) {
        const t = k / len;
        x = rest(k);
        y = ay + k;
        if (w) {
          const b = w[2] * Math.pow(t, 0.7), reach = Math.min(k, w[3]), fl = Math.sin(frame * 0.7 + k * 0.45) * w[2] * 2.2 * t;
          x = x * (1 - b) + (ax + w[0] * reach) * b - w[1] * fl;
          y = y * (1 - b) + (ay + w[1] * reach) * b + w[0] * fl;
        }
        if (TILT) {
          const dx = x - ax, dy = y - ay;
          x = ax + dx * DN[1] + dy * DN[0];
          y = ay - dx * DN[0] + dy * DN[1];
        }
        px(x, y, col);
        if (thick) px(x + 1, y, col);
      }
      return [x, y];
    }
    function stepDrips() {
      for (const d of S.drips) {
        if (d.cur >= d.len) continue;
        const wr = d.scr ? SC : F;
        const before = d.cur | 0;
        d.cur = Math.min(d.len, d.cur + d.speed);
        if (TILT) d.x += Math.max(-2, Math.min(2, DN[0] / Math.max(0.35, Math.abs(DN[1])))) * ((d.cur | 0) - before);
        const w = wind(d.x, d.y + d.cur);
        if (w) {
          d.x += w[0] * w[2] * 0.6;
          d.y += w[1] * w[2] * 0.4;
        }
        const done = d.cur >= d.len, end = d.y + d.len;
        if (d.k === "oil") {
          for (let y = before; y <= (d.cur | 0); y++) {
            if (y > 3 && rnd() < 0.04) d.x += rnd() < 0.5 ? 1 : -1;
            wr(d.x, d.y + y, OILC[0]);
            wr(d.x + 1, d.y + y, d.wide || y < d.len * 0.4 ? OIL.body : OILC[4]);
            if (d.wide && y < d.len * 0.2) wr(d.x - 1, d.y + y, OIL.body);
          }
          if (done) {
            blob(wr, Math.round(d.x) + 0.5, end + 1, d.wide ? 2 : 1.4, OILC[0], OIL.body);
            wr(d.x + 2, end + 2, OILC[4]);
            wr(d.x, end, OILC[5]);
          }
        } else if (d.k === "thin") {
          for (let y = before; y <= (d.cur | 0); y++) wr(d.x, d.y + y, d.c);
          if (done) {
            wr(d.x, end + 1, d.c);
            wr(d.x + 1, end + 1, d.c);
            wr(d.x, end, d.hi || d.c);
          }
        } else {
          for (let y = before; y <= (d.cur | 0); y++) {
            wr(d.x, d.y + y, d.c);
            if (d.wide || y < d.len * 0.3) wr(d.x + 1, d.y + y, d.c);
            if (y < d.len * 0.12) wr(d.x - 1, d.y + y, d.c);
          }
          if (done) {
            wr(d.x, end + 1, d.c);
            wr(d.x + 1, end + 1, d.c);
            wr(d.x, end - 1, d.hi || OILC[2]);
          }
        }
      }
    }
    const FW = 20, FH = 34;
    function addFire(x, y, i, mod = null, fuel = null) {
      const id = ++S.fireSeq;
      S.fires.push({
        id,
        mod,
        x: Math.round(x),
        y: Math.round(y),
        i,
        heat: new Uint8Array(FW * FH),
        ph: rnd() * 6.28,
        air: 1,
        fuel: FUELS[fuel] ? fuel : mod && MODULE_FUEL[mod] || "plain",
        w: 0.65 + rnd() * 0.35,
        flare: 0
      });
      return id;
    }
    const fuelOf = (f) => FUELS[f.fuel] || FUELS.plain;
    function fireSpot(mod) {
      const i = INST.find((q) => q.mod === mod && q.t !== "switches");
      if (i) return [i.cx, Math.min(H - 4, i.cy + Math.min(10, (i.rad || 8) * 0.5))];
      const s = MODULE_SPOTS();
      return s[mod === "engine" ? 0 : mod === "power_core" ? 2 : 1];
    }
    function foam(f) {
      for (let k = 0; k < 40; k++) P.push({ k: "foam", x: f.x, y: f.y - 4, vx: (rnd() - 0.5) * 2, vy: -rnd() * 1.5, life: 0, max: 30 + rnd() * 20 });
    }
    function extinguish(which) {
      const out = S.fires.filter((f) => which == null || (typeof which === "number" ? f.id === which : f.mod === which));
      for (const f of out) foam(f);
      S.fires = S.fires.filter((f) => !out.includes(f));
      return out.length;
    }
    function stepFire(f, lean) {
      if (f.flare > 0) f.flare--;
      else if (rnd() < 6e-3 * f.i * f.air) f.flare = 20 + (rnd() * 30 | 0);
      const base2 = Math.round(18 * clamp01(f.i * f.air)), top = base2 ? Math.min(18, base2 + (f.flare ? 3 : 0) + (fuelOf(f).arcs ? 2 : 0)) : 0, wd = FW / 2 * (f.w || 1), sw = Math.sin(frame * 0.021 + f.ph);
      for (let x = 0; x < FW; x++) {
        const edge = 1 - Math.abs(x - FW / 2 + 0.5) / wd;
        f.heat[(FH - 1) * FW + x] = top && edge > 0 && rnd() < 0.9 * edge + 0.1 ? Math.max(1, Math.round(top * (0.55 + 0.45 * edge))) : 0;
      }
      for (let y = 1; y < FH; y++) {
        const rl = lean + (rnd() < Math.abs(sw) * 0.3 ? Math.sign(sw) : 0);
        for (let x = 0; x < FW; x++) {
          const v = f.heat[y * FW + x];
          if (!v) {
            f.heat[(y - 1) * FW + x] = 0;
            continue;
          }
          const r = rnd() * 3 | 0, dx = Math.max(0, Math.min(FW - 1, x - r + 1 + rl));
          f.heat[(y - 1) * FW + dx] = Math.max(0, v - (r & 1) - (rnd() < 0.3 ? 1 : 0));
        }
      }
    }
    function scorch(f) {
      const rx = 7 + 6 * f.i, ry = 14 + 12 * f.i;
      for (let k = 0; k < 4; k++) {
        const a = rnd() * 6.28, d = Math.pow(rnd(), 0.7), x = f.x + Math.cos(a) * rx * d, y = f.y - ry * 0.55 + Math.sin(a) * ry * d;
        if (!frameAt(x, y)) continue;
        const base2 = y > f.y - 6;
        put(L.burn, x, y, base2 ? [10, 7, 6, 110] : d < 0.5 ? [16, 11, 8, 70] : [22, 16, 12, 40]);
        if (base2 && rnd() < 0.08) put(L.burn, x, y, [60, 22, 10, 200]);
      }
    }
    const PLOT = 64, plotImg = imageData(PLOT, PLOT), plotC = canvasOf(PLOT, PLOT), plotX = plotC.getContext("2d"), plot32 = new Uint32Array(plotImg.data.buffer, plotImg.data.byteOffset, PLOT * PLOT), hexes = /* @__PURE__ */ new Map();
    let plotAt = null, plotW = 0, plotH = 0;
    const hex32 = (c) => {
      let v = hexes.get(c);
      if (v === void 0) {
        v = 0;
        if (/^#[0-9a-f]{6}$/i.test(c)) {
          rgb8[0] = parseInt(c.slice(1, 3), 16);
          rgb8[1] = parseInt(c.slice(3, 5), 16);
          rgb8[2] = parseInt(c.slice(5, 7), 16);
          rgb8[3] = 255;
          v = rgb32[0];
        }
        hexes.set(c, v);
      }
      return v;
    };
    function plotBegin(x0, y0, w, h) {
      if (!PF.cache || w > PLOT || h > PLOT) {
        plotAt = null;
        return;
      }
      plotAt = [x0, y0];
      plotW = w;
      plotH = h;
      plot32.fill(0);
    }
    function plot(x, y, c) {
      if (!plotAt) return px(x, y, c);
      const i = Math.round(x) - plotAt[0], j = Math.round(y) - plotAt[1], v = hex32(c);
      if (!v || i < 0 || j < 0 || i >= plotW || j >= plotH) return px(x, y, c);
      plot32[j * PLOT + i] = v;
    }
    function plotEnd() {
      if (!plotAt) return;
      plotX.putImageData(plotImg, 0, 0, 0, 0, plotW, plotH);
      vx.drawImage(plotC, 0, 0, plotW, plotH, plotAt[0], plotAt[1], plotW, plotH);
      plotAt = null;
    }
    function drawFire(f) {
      const pal = fuelOf(f).pal, lift = (x) => Math.round(Math.pow(Math.abs(x - FW / 2 + 0.5) / (FW / 2), 1.6) * 7 + 1.2 * Math.sin(x * 1.7 + f.ph));
      plotBegin(f.x - FW / 2, f.y - FH - 10, FW, FH + 16);
      if (f.air > 0) for (let x = 2; x < FW - 2; x++) {
        const e = 1 - Math.abs(x - FW / 2 + 0.5) / (FW / 2), h = Math.round(e * 2.5 + (rnd() < 0.3 ? 1 : 0));
        for (let y = 0; y <= h; y++) plot(f.x - FW / 2 + x, f.y + 2 - y - lift(x) * 0.4, y === h ? rnd() < 0.3 ? "#ffb33c" : "#c8501a" : rnd() < 0.15 ? "#e8721c" : "#5a1c0c");
      }
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const v = f.heat[y * FW + x];
        if (!v) continue;
        if (y >= FH - 3 && rnd() < (y - (FH - 4)) * 0.25) continue;
        plot(f.x - FW / 2 + x, f.y - FH + 1 + y - lift(x), pal[v]);
      }
      plotEnd();
    }
    function drawFireball(f) {
      const Rr = 4 + 7 * f.i, cx = f.x, cy = f.y - 8, t = frame, pal = fuelOf(f).pal, span = Math.ceil(Rr * 2.8) + 3;
      plotBegin(Math.round(cx - Rr * 1.4) - 1, Math.round(cy - Rr * 1.4) - 1, span, span);
      for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
        const a = Math.atan2(y, x), e = 1 + 0.2 * Math.sin(a * 3 + t * 0.11 + f.ph) + 0.1 * Math.sin(a * 7 - t * 0.19), d = hyp(x, y) / (Rr * e);
        if (d > 1) continue;
        const c = d < 0.3 ? pal[18] : d < 0.55 ? pal[15] : d < 0.78 ? pal[11] : d < 0.92 ? pal[7] : BAYER[cy + y & 3][cx + x & 3] < 8 ? "#5a6cff" : "#3a2a6e";
        plot(cx + x, cy + y, c);
      }
      plotEnd();
      if (rnd() < 0.15 * f.i) {
        const a = rnd() * 6.28;
        P.push({ k: "glob", x: cx + Math.cos(a) * Rr, y: cy + Math.sin(a) * Rr, vx: Math.cos(a) * 0.25, vy: Math.sin(a) * 0.25, life: 0, max: 50 + rnd() * 40 });
      }
    }
    const P = [];
    const SMOKE_TONES = [["#2e2c2c", "#1e1c1d"], ["#5c5c62", "#46464c"], ["#8c8e96", "#6c6e76"]];
    const puffs = SMOKE_TONES.map(([hi, lo]) => [2, 3, 4, 5, 6, 8, 10].map((r) => {
      const c = canvasOf(r * 2 + 1, r * 2 + 1), x = c.getContext("2d");
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j) / r;
        if (d <= 1 && (BAYER[j + 16 & 3][i + 16 & 3] + 0.5) / 16 < 1 - d * 0.8) {
          x.fillStyle = d < 0.5 ? hi : lo;
          x.fillRect(i + r, j + r, 1, 1);
        }
      }
      return c;
    }));
    const SPARK = { hot: ["#fff6c8", "#ffb33c", "#c0501c"], melt: ["#ffffff", "#ff8a40", "#a02010"], grind: ["#fffbe0", "#ffd060", "#e07020"], blue: ["#ffffff", "#a8d0ff", "#4a6ad8"] };
    function nearestFrame(x, y) {
      let best = null, bd = 1e9;
      for (let k = 0; k < 600; k++) {
        const j = frameList[rnd() * frameList.length | 0], fx = xOf(j), fy = yOf(j), d = (fx - x) ** 2 + (fy - y) ** 2;
        if (d < bd) {
          bd = d;
          best = [fx, fy];
        }
      }
      return best || [x, y];
    }
    function sparks(x, y, n, up, kind) {
      const dir = rnd() * 6.28;
      for (let k = 0; k < n; k++) {
        if (kind === "grind") {
          const a2 = dir + (rnd() - 0.5) * 0.7, v2 = 1.6 + rnd() * 2.2;
          P.push({ k: "spark", s: kind, x, y, vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2, life: 0, max: 14 + rnd() * 16 });
          continue;
        }
        const a = (up ? -Math.PI / 2 : 0) + (rnd() - 0.5) * (up ? 2.2 : 6.28), v = kind === "melt" ? 0.3 + rnd() * 1 : 0.6 + rnd() * 1.8;
        P.push({ k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: (kind === "blue" ? 10 : kind === "melt" ? 30 : 20) + rnd() * 25, ...kind && kind !== "hot" && { s: kind } });
      }
    }
    const smokePuff = (x, y, vx2, vy, max, tone) => P.push({ k: "smoke", x, y, vx: vx2, vy, life: 0, max, ...tone != null && tone !== 1 && { tone } });
    const MODULE_SPOTS = () => [[40 + rnd() * 60, 286], [300 + rnd() * 60, 286], [170 + rnd() * 60, 292]];
    function aimFromDirection(angle) {
      const th = angle ?? rnd() * 6.28, wantFrame = rnd() < 0.33;
      for (let k = 0; k < 400; k++) {
        const s = 0.15 + rnd() * 0.85, x = 200 + Math.cos(th) * s * (190 + OX) + (rnd() - 0.5) * 40, y = 140 + Math.sin(th) * s * 130 + (rnd() - 0.5) * 40;
        if (wantFrame ? frameAt(x, y) && frameAt(x + 4, y) && frameAt(x - 4, y) && frameAt(x, y + 4) && frameAt(x, y - 4) && y < 270 : glassAt(x, y)) return [x | 0, y | 0];
      }
      const j = paneList[0][rnd() * paneList[0].length | 0];
      return [xOf(j), yOf(j)];
    }
    function podOver(c) {
      for (let y = 0; y < 110; y++) for (let x = c - 6; x <= c + 6; x++) if (x >= X0 && x < X1 && SOLID[at(x, y)]) return true;
      return false;
    }
    function ceilingAnchor(x) {
      for (let k = 0; k < 800; k++) {
        const c = Math.round(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2));
        if (c < X0 + 8 || c > X1 - 8) continue;
        if (frameAt(c, 0) && frameAt(c - 3, 0) && frameAt(c + 3, 0) && !podOver(c)) {
          let y = 0;
          while (y < 30 && frameAt(c, y + 1)) y++;
          return [c, Math.max(3, y - 2)];
        }
      }
      return null;
    }
    function dropWires(x) {
      if (S.drops.length >= MAX_DROPS) return;
      const top = ceilingAnchor(x ?? X0 + 30 + rnd() * (VW - 60));
      if (!top) return;
      const [x0, y0] = top, n = 2 + (rnd() * 4 | 0);
      S.marks.push({ type: "tear", x: x0, y: y0, p: -1, seed: rnd() * 1e9 | 0, onFrame: true, t0: 0 });
      redrawMarks();
      S.drops.push({ x: x0, y0, cur: 0, swing: 7, wires: Array.from({ length: n }, () => ({ len: 30 + rnd() * 70, col: WIRE[rnd() * WIRE.length | 0], dx: (rnd() - 0.5) * 16, ph: rnd() * 6.28, sway: 1 + rnd() * 2.5, live: rnd() < 0.5, thick: rnd() < 0.3 })) });
      for (let k = 0; k < 8; k++) P.push({ k: "spark", x: x0 + (rnd() - 0.5) * 10, y: y0, vx: (rnd() - 0.5) * 1.5, vy: rnd(), life: 0, max: 20 + rnd() * 20 });
      emit("wires", { x: x0, y: y0 });
    }
    function setHull(v) {
      const before = S.hull;
      S.hull = clamp01(v);
      if (S.hull < before) {
        for (const th of [0.5, 0.25]) if (before >= th && S.hull < th) {
          dropWires();
          const l = liveInst();
          breakInstrument(l[rnd() * l.length | 0], 1);
        }
      }
    }
    const SPARK_OF = { bullet: "hot", laser: "melt", missile: "hot", collision: "grind" };
    function hit(type = "bullet", x, y, angle, opts) {
      if (!WEAPONS[type]) type = "bullet";
      const aimed = x != null;
      if (!aimed) [x, y] = aimFromDirection(angle);
      const w = WEAPONS[type], p = paneAt(x, y), light = type === "chip" || type === "scrape";
      if (ownHull) setHull(S.hull - w.dmg);
      if (light) {
        kickFrom(x, y, 0.8, 0);
        if (consoleAt(x, y)) return sparks(x, y, 3, true);
        const m2 = { type, x: x | 0, y: y | 0, p, seed: rnd() * 1e9 | 0, t0: frame };
        if (aimed && typeof angle === "number") m2.a = angle;
        sparks(x, y, 3, false);
        if (frameAt(x, y)) {
          m2.onFrame = true;
          S.marks.push(m2);
          return markAdded(S.crazed.size);
        }
        if (p < 0 || S.blown.has(p)) return;
        S.marks.push(m2);
        S.hits[p] = (S.hits[p] || 0) + w.w;
        const limit2 = 4 + paneList[p].length / 6e3, was2 = S.crazed.size;
        if (S.hits[p] >= limit2 * 1.9) {
          fail(p, x, y);
          return redrawMarks();
        }
        if (S.hits[p] >= limit2) S.crazed.add(p);
        return markAdded(was2);
      }
      if (rnd() < { bullet: 0.05, laser: 0.05, missile: 0.4, collision: 0.3 }[type]) dropWires();
      hitBlast(type, x, y, angle);
      S.rings.push({ x, y, t: 0, big: type === "missile" });
      kickFrom(x, y, w.shake * 1.6, type === "missile" ? 26 : type === "collision" ? 20 : 12);
      const sk = SPARK_OF[type];
      if (consoleAt(x, y)) {
        if (!breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 20 : 3)) metalHoleFx(S.conFx, x | 0, y | 0, type === "missile");
        sparks(x, y, 14, true, sk);
        return;
      }
      const m = { type, x, y, p, seed: rnd() * 1e9 | 0, t0: frame };
      if (typeof angle === "number") m.a = angle;
      if (opts && opts.variant) m.v = opts.variant;
      if (frameAt(x, y)) {
        breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 30 : 8);
        m.onFrame = true;
        S.marks.push(m);
        sparks(x, y, type === "missile" ? 30 : type === "laser" ? 9 : 14, false, sk);
        if (type === "missile") {
          for (let k = 0; k < 6; k++) smokePuff(x, y, (rnd() - 0.5) * 0.6, -0.2 - rnd() * 0.3, 120, 0);
          for (let k = 0; k < 7; k++) {
            const a = rnd() * 6.28, v = 0.6 + rnd() * 1.4;
            P.push({ k: "debris", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 0, max: 60 + rnd() * 30, c: ["#5a5a64", "#3a3a40", "#8a8f99", "#2a2622"][rnd() * 4 | 0] });
          }
        }
        return markAdded(S.crazed.size);
      }
      const [fx, fy] = nearestFrame(x, y);
      sparks(fx, fy, type === "missile" ? 26 : type === "laser" ? 7 : 10, false, sk);
      if (p < 0 || S.blown.has(p)) return;
      S.marks.push(m);
      S.hits[p] = (S.hits[p] || 0) + w.w;
      const limit = 4 + paneList[p].length / 6e3, was = S.crazed.size;
      if (S.hits[p] >= limit * 1.9) {
        fail(p, x, y);
        return redrawMarks();
      }
      if (S.hits[p] >= limit) S.crazed.add(p);
      markAdded(was);
    }
    const failing = (p) => S.failing.some((f) => f.p === p);
    const biggestPane = () => {
      let p = -1, n = -1;
      for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && !failing(q) && paneList[q].length > n) {
        n = paneList[q].length;
        p = q;
      }
      return p;
    };
    function web(f) {
      const r = mulberry(f.seed), pts = [], on = (x, y) => paneAt(x, y) === f.p, n = 9 + (r() * 6 | 0), ang = [];
      const walk = (x, y, a, s, len, depth) => {
        for (let k = 0; k < len; k++) {
          if (k % 4 === 0) a += (r() - 0.5) * 0.2;
          x += Math.cos(a);
          y += Math.sin(a);
          s++;
          if (!on(Math.round(x), Math.round(y))) return;
          pts.push([Math.round(x), Math.round(y), s, depth ? 1 : 0]);
          if (depth < 1 && k > 12 && r() < 0.012) walk(x, y, a + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.5), s, 15 + r() * 40, depth + 1);
        }
      };
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.28 + (r() - 0.5) * 0.5;
        ang.push(a);
        walk(f.x, f.y, a, 0, 400, 0);
      }
      for (let R2 = 6 + r() * 3; R2 < 260; R2 *= 1.45 + r() * 0.25)
        for (let k = 0; k < n; k++) {
          if (r() < 0.2) continue;
          const a0 = ang[k], a1 = k + 1 < n ? ang[k + 1] : ang[0] + 6.28, sag = 0.88 + r() * 0.1;
          for (let a = a0; a < a1; a += 0.8 / R2) {
            const u = (a - a0) / (a1 - a0), rr = R2 * (sag + (1 - sag) * Math.abs(u * 2 - 1)), x = Math.round(f.x + Math.cos(a) * rr), y = Math.round(f.y + Math.sin(a) * rr);
            if (on(x, y)) pts.push([x, y, R2 * 1.2, 2]);
          }
        }
      pts.sort((a, b) => a[2] - b[2]);
      f.reach = pts.length ? pts[pts.length - 1][2] : 1;
      f.pts = pts;
      f.drawn = 0;
      return f;
    }
    const FAIL_FRAMES = 26;
    const failTarget = (f) => {
      const u = Math.min(1, f.t / (FAIL_FRAMES * 0.62)), R2 = f.reach * (1 - (1 - u) ** 2.2);
      let i = f.drawn;
      while (i < f.pts.length && f.pts[i][2] <= R2) i++;
      return i;
    };
    const webPx = ([x, y, , k]) => {
      if (k === 0) {
        G(x, y, CR);
        G(x + 1, y + 1, CS);
      } else if (k === 1) G(x, y, CR);
      else {
        G(x, y, [228, 236, 255, 220]);
        G(x, y + 1, CS);
      }
    };
    function fail(p, x, y) {
      if (p == null) p = biggestPane();
      if (p < 0 || S.blown.has(p) || failing(p)) return;
      if (x == null || paneAt(x, y) !== p) {
        const m = S.marks.filter((q) => q.p === p && !q.onFrame).pop(), j = paneList[p][rnd() * paneList[p].length | 0];
        [x, y] = m ? [m.x, m.y] : [xOf(j), yOf(j)];
      }
      const f = web({ p, x: Math.round(x), y: Math.round(y), seed: rnd() * 1e9 | 0, t: 0 });
      S.failing.push(f);
      S.shake = Math.max(S.shake, 3);
      emit("crack", { pane: p, x: f.x, y: f.y, seconds: FAIL_FRAMES / 60 });
    }
    function stepFailing() {
      for (const f of S.failing.slice()) {
        f.t++;
        const to = failTarget(f);
        for (; f.drawn < to; f.drawn++) webPx(f.pts[f.drawn]);
        if (f.t % 7 === 0) S.shake = Math.max(S.shake, 2);
        if (f.t >= FAIL_FRAMES) {
          S.failing.splice(S.failing.indexOf(f), 1);
          blowout(f.p, true);
        }
      }
    }
    function blowout(p, now) {
      if (p == null) p = biggestPane();
      if (p < 0 || S.blown.has(p)) return;
      if (!now) return fail(p);
      S.failing = S.failing.filter((f) => f.p !== p);
      const force = Math.max(0.08, S.air);
      S.blown.add(p);
      S.shake = Math.round(4 + 20 * force);
      S.vent = { x: paneInfo[p].cx, y: paneInfo[p].cy, t: Math.round(240 * force), force };
      const fl32 = px32(L.fluid), sc32 = px32(L.screen);
      for (const j of paneList[p]) {
        fl32[j] = 0;
        sc32[j] = 0;
        if (rnd() < 0.02) {
          const x = xOf(j), y = yOf(j);
          P.push({ k: "shard", x, y, vx: ((paneInfo[p].cx - x) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), vy: ((paneInfo[p].cy - y) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), life: 0, max: (30 + rnd() * 30) / (0.25 + 0.75 * force) });
        }
      }
      {
        const n = paneList[p].length, big = Math.min(9, 3 + (n / 3500 | 0)), mid = Math.min(16, 4 + (n / 1600 | 0)), sp = 0.25 + 0.75 * force;
        for (let k = 0; k < big + mid; k++) {
          const j = paneList[p][rnd() * n | 0], x = xOf(j), y = yOf(j), s = k < big ? 6 + rnd() * 5 : 2 + rnd() * 1.8, nv = 4 + (rnd() * 3 | 0), shape = [];
          for (let v = 0; v < nv; v++) shape.push([v / nv * 6.28 + (rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.5]);
          const slow = k < big ? 0.6 : 0.9;
          P.push({ k: "chunk", x, y, vx: ((paneInfo[p].cx - x) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, vy: ((paneInfo[p].cy - y) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.35, s, shape, g: rnd() * 40 | 0, life: 0, max: (55 + rnd() * 45) / (0.35 + 0.65 * force) });
        }
      }
      for (let k = 0; k < 30 * force; k++) {
        const j = frameList[rnd() * frameList.length | 0];
        P.push({ k: "debris", x: xOf(j), y: yOf(j), vx: 0, vy: 0, life: 0, max: 200, c: ["#8a8f99", "#a89c84", "#5a5048", "#6c6258", "#3a3a40"][rnd() * 5 | 0] });
      }
      L.fluid.dirty = true;
      L.screen.dirty = true;
      S.drips = S.drips.filter((d) => d.scr || paneAt(d.x, d.y) !== p);
      if (PF.cache) marksStale = true;
      else redrawMarks();
      emit("blowout", { pane: p, force, x: Math.round(paneInfo[p].cx), y: Math.round(paneInfo[p].cy) });
    }
    function moduleHit(kind, opts) {
      if (!FLUIDS[kind]) return;
      wantV = opts && opts.variant || null;
      FLUIDS[kind]();
      wantV = null;
      if (kind !== "leak") {
        S.damaged[kind] = (S.damaged[kind] || 0) + 1;
        if (ownHull) setHull(S.hull - 0.05);
        kickFrom(200, 300, 6, 0);
        breakModule({ engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind], 1, true);
        const [sx, sy] = MODULE_SPOTS()[kind === "engine" ? 0 : kind === "reactor" ? 2 : 1];
        sparks(sx, sy, 18, true);
        heavyBlast("pop", sx, sy - 6, 16, MODULE_BLAST[kind] || "fuel", "in");
        if (ownFires && rnd() < 0.35) addFire(sx, sy, 0.4 + rnd() * 0.4, { engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind]);
      }
    }
    function repair() {
      const anyFluid = [L.fluid, L.screen].some(inked);
      if (S.fires.length) {
        for (const f of S.fires) foam(f);
        S.fires = [];
      } else if (anyFluid || S.drips.length) {
        for (const l of [L.fluid, L.screen]) {
          l.img.data.fill(0);
          l.dirty = true;
        }
        S.drips = [];
      } else if (S.failing.length) S.failing.pop();
      else if (S.blown.size) {
        const p = [...S.blown].pop();
        S.blown.delete(p);
        S.crazed.delete(p);
        S.hits[p] = 0;
        S.marks = S.marks.filter((m) => m.onFrame || m.p !== p);
        if (!S.blown.size) {
          S.vent = null;
          S.air = 1;
        }
      } else if (S.crazed.size) {
        const p = [...S.crazed].pop();
        S.crazed.delete(p);
        S.hits[p] = Math.floor(S.hits[p] / 2);
      } else if (S.marks.length || S.drops.length || INST.some((i) => i.dmg) || S.conFx.length) {
        S.marks.splice(0, 6);
        S.drops = [];
        S.damaged = {};
        for (const i of INST) {
          i.dmg = 0;
          i.hist = null;
          i.stuck = null;
          i.fx = null;
          i.again = null;
          i.smokeT = 0;
        }
        S.conFx = [];
        KEEP.clear();
      } else {
        L.burn.img.data.fill(0);
        L.burn.dirty = true;
      }
      if (ownHull) setHull(S.hull + 0.12);
      redrawMarks();
    }
    const inked = (l) => l.ink && (l.ink = l.img.data.some((v, i) => i % 4 === 3 && v));
    const damaged = () => !!(S.fires.length || S.drips.length || S.blown.size || S.failing.length || S.crazed.size || S.marks.length || S.drops.length || S.conFx.length || INST.some((i) => i.dmg) || [L.fluid, L.screen, L.burn].some(inked));
    const space = canvasOf();
    (() => {
      const c = space.getContext("2d"), g = c.createLinearGradient(0, 0, VW, H);
      g.addColorStop(0, "#142a78");
      g.addColorStop(1, "#2a2a9c");
      c.fillStyle = g;
      c.fillRect(0, 0, VW, H);
      const r = mulberry(7);
      for (let i = 0, n = Math.round(260 * VW / W); i < n; i++) {
        c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff";
        c.fillRect(r() * VW | 0, r() * H | 0, 1, 1);
      }
    })();
    let bigSpace = null;
    function drawSpace(roll) {
      if (!roll) return vx.drawImage(space, X0, 0);
      const S2 = Math.max(520, 2 * Math.ceil(hyp(VW / 2, H / 2)) + 20);
      if (!bigSpace) {
        bigSpace = canvasOf(S2, S2);
        const c = bigSpace.getContext("2d"), g = c.createLinearGradient(0, 0, S2, S2);
        g.addColorStop(0, "#142a78");
        g.addColorStop(1, "#2a2a9c");
        c.fillStyle = g;
        c.fillRect(0, 0, S2, S2);
        const r = mulberry(7);
        for (let i = 0, n = Math.round(590 * S2 * S2 / (520 * 520)); i < n; i++) {
          c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff";
          c.fillRect(r() * S2 | 0, r() * S2 | 0, 1, 1);
        }
      }
      vx.save();
      vx.translate(200, 150);
      vx.rotate(-roll);
      vx.drawImage(bigSpace, -S2 / 2, -S2 / 2);
      vx.restore();
    }
    const hazeC = canvasOf(), hazeX = hazeC.getContext("2d");
    let hazeAt = -1, hazeImg = null;
    function haze() {
      if (Math.abs(S.smoke - hazeAt) < 4e-3) return;
      hazeAt = S.smoke;
      const img = hazeImg || (hazeImg = imageData()), depth = S.smoke * H * 0.75;
      img.data.fill(0);
      const fill = S.smoke > 0.55 ? (S.smoke - 0.55) * 0.9 : 0;
      for (let y = 0; y < H; y++) {
        const dens = (y < depth ? 0.75 * S.smoke * (1 - y / depth) : 0) + fill;
        if (dens <= 0) continue;
        for (let x = X0; x < X1; x++) if ((BAYER[y & 3][x & 3] + 0.5) / 16 < dens) {
          const i = at(x, y) * 4;
          img.data[i] = 58;
          img.data[i + 1] = 58;
          img.data[i + 2] = 64;
          img.data[i + 3] = 215;
        }
      }
      hazeX.putImageData(img, 0, 0);
    }
    const energy = () => clamp01(ext.energy);
    const online = () => ext.power && energy() > 5e-3 && FITTED.has("power_core") && !INST.some((i) => i.mod === "power_core" && i.dmg >= 2);
    const ST = { ms: 0, step: 0, cabin: 0, instruments: 0, light: 0, effects: 0 }, clock = () => typeof performance !== "undefined" ? performance.now() : Date.now();
    function tick() {
      if (!PF.stats) return tick1();
      const t0 = clock();
      ST.t = t0;
      tick1();
      ST.ms = clock() - t0;
      ST.effects = clock() - ST.t;
    }
    const lap = (k) => {
      if (PF.stats) {
        const t = clock();
        ST[k] = t - ST.t;
        ST.t = t;
      }
    };
    function tick1() {
      frame++;
      ST.step = ST.cabin = ST.instruments = ST.light = ST.effects = 0;
      if (AN.active) {
        AN.step();
        if (AN.gone) {
          base();
          vx.fillStyle = "#000";
          vx.fillRect(X0, 0, VW, H);
          vx.setTransform(1, 0, 0, 1, 0, 0);
          return;
        }
        if (AN.broken) {
          base();
          vx.clearRect(X0, 0, VW, H);
          if (background === "space") drawSpace(AN.roll);
          AN.drawBroken();
          AN.drawTop();
          vx.setTransform(1, 0, 0, 1, 0, 0);
          return;
        }
      }
      stepControls();
      const hull = S.hull, venting = S.blown.size > 0, zeroG = !venting && hull <= 0.1;
      if (online()) {
        if (flick > 0) flick--;
        else if (hull < 0.9 && rnd() < (hull < 0.5 ? 0.012 : hull < 0.75 ? 6e-3 : 3e-3)) flick = 3;
        else if (energy() < 0.2 && rnd() < (energy() < 0.1 ? 0.03 : 0.012)) flick = 4 + (rnd() * 6 | 0);
      }
      onA += ((online() ? flick ? 0.2 : 1 : 0) - onA) * (flick ? 1 : 0.18);
      if (online() && hull < 0.75 && rnd() < (hull < 0.25 ? 0.03 : hull < 0.5 ? 0.015 : 6e-3)) {
        const j = frameList[rnd() * frameList.length | 0];
        sparks(xOf(j), yOf(j), 6 + rnd() * 8, false);
      }
      const dmgd = Object.values(S.damaged).reduce((a, b) => a + b, 0);
      if (online() && dmgd && rnd() < 0.01 * dmgd) {
        const [sx, sy] = MODULE_SPOTS()[rnd() * 3 | 0];
        S.arcs.push({ x: sx, y: sy, t: 4 });
        sparks(sx, sy - 6, 6, true);
      }
      if (hull < 0.1 && online() && rnd() < 0.01) {
        const l = liveInst(), ci = l[rnd() * l.length | 0];
        breakInstrument(ci, 2);
        for (let k = 0; k < 5; k++) smokePuff(ci ? ci.cx : 200, ci ? ci.cy : 280, (rnd() - 0.5) * 0.4, -0.3, 120);
        const [sx, sy] = ci ? [ci.cx, ci.cy] : MODULE_SPOTS()[rnd() * 3 | 0];
        sparks(sx, sy, 40, true);
        S.rings.push({ x: sx, y: sy, t: 0, big: true });
        S.shake = 12;
        if (!venting && ownFires) addFire(sx, sy, 0.7, ci ? ci.mod || null : null);
      }
      const vent = S.vent, lean = vent ? Math.sign(vent.x - 200) : 0;
      for (const f of S.fires) {
        if (venting) f.air = Math.max(0, f.air - 0.02);
        else f.i = Math.min(1, f.i + 5e-4);
        if (frame % 2 === 0) stepFire(f, (venting ? lean : 0) - (TILT ? Math.round(DN[0] * 2) : 0));
        if (f.air > 0 && frame % 3 === 0) scorch(f);
        if (venting && f.air > 0 && rnd() < 0.4 * f.air) {
          const w = wind(f.x, f.y - 10);
          P.push({ k: "spark", x: f.x + (rnd() - 0.5) * 8, y: f.y - 6 - rnd() * 14, vx: w[0] * 1.5, vy: w[1] * 1.5, life: 0, max: 30 + rnd() * 30 });
        }
        const fu = fuelOf(f);
        if (!venting && rnd() < (fu.smoke === 0 ? 0.7 : 0.5) * f.i) smokePuff(f.x + (rnd() - 0.5) * 6, f.y - 14, (rnd() - 0.5) * 0.3, -0.3 - rnd() * 0.3, 200 + rnd() * 120, fu.smoke);
        if (!venting && !zeroG && rnd() < 0.05 * f.i) P.push({ k: "ember", x: f.x + (rnd() - 0.5) * FW * 0.6 * (f.w || 1), y: f.y - 6 - rnd() * 14, vx: (rnd() - 0.5) * 0.3, vy: -0.5 - rnd() * 0.6, life: 0, max: 30 + rnd() * 40 });
        if (fu.arcs && f.air > 0 && rnd() < 0.07 * f.air) {
          S.arcs.push({ x: f.x + (rnd() - 0.5) * 10, y: f.y - 2, t: 2 + (rnd() * 3 | 0), up: 14 + rnd() * 18 * f.i });
          if (rnd() < 0.5) sparks(f.x + (rnd() - 0.5) * 8, f.y - 6 - rnd() * 10, 3 + (rnd() * 4 | 0), true, "blue");
        }
      }
      S.fires = S.fires.filter((f) => f.air > 0 || f.heat.some((v) => v));
      if (venting) {
        if (S.smoke > 0) {
          S.smoke = Math.max(0, S.smoke - 4e-3);
          for (let k = 0; k < 3; k++) smokePuff(X0 + rnd() * VW, rnd() * S.smoke * H * 0.75, 0, 0, 90);
        }
        if (vent.t > 0) vent.t--;
        S.air = Math.max(0, S.air - 6e-3);
      } else S.smoke = Math.max(0, Math.min(1, S.smoke + S.fires.reduce((a, f) => a + f.i, 0) * 9e-4 - 3e-4));
      stepFailing();
      stepDrips();
      if (marksStale) redrawMarks();
      flush();
      haze();
      XT.step(S);
      if (marksStale) redrawMarks();
      if (S.failing.length || AN.active) warmShards(800);
      if (HB.count || HB.smoke) HB.step();
      lap("step");
      base();
      vx.clearRect(X0, 0, VW, H);
      const sh = S.shake > 0 && !calm ? S.shake * 0.5 : 0, [kx, ky] = kickOffset(), [jx, jy] = XT.jolt;
      const ox = Math.round((rnd() - 0.5) * sh + kx) + jx, oy = Math.round((rnd() - 0.5) * sh + ky) + jy, roll = AN.roll;
      if (S.shake > 0) S.shake--;
      base(ox, oy);
      if (background === "space") drawSpace(roll);
      if (imgOut) outArt(vx, X0);
      if (AN.active) AN.drawOutside();
      if (HB.count || HB.smoke) HB.draw(vx, "out");
      if (L.glass.ink) vx.drawImage(L.glass.c, X0, 0);
      if (L.fluid.ink) vx.drawImage(L.fluid.c, X0, 0);
      XT.drawGlass(S);
      for (const m of S.marks) if (m.glow && !m.onFrame && frame - m.t0 < GLOW_FRAMES && !S.blown.has(m.p)) glowMark(m);
      for (const r of S.rings) {
        const rad = 1 + r.t * (r.big ? 3 : 1.4);
        if (r.t < 6) for (let t = 0; t < 6.28; t += 0.8 / rad) px(r.x + Math.cos(t) * rad, r.y + Math.sin(t) * rad, r.t < 3 ? "#ffffff" : "#c8d4f0");
        r.t++;
      }
      S.rings = S.rings.filter((r) => r.t < 6);
      for (const p of P) if (p.k === "shard") px(p.x, p.y, p.life % 4 < 2 ? "#e8f0ff" : "#9fb2d8");
      else if (p.k === "chunk") chunk(p);
      for (const f of S.failing) for (let i = Math.max(0, f.drawn - 6); i < f.drawn; i++) if (f.pts[i][3] === 0 && rnd() < 0.5) px(f.pts[i][0], f.pts[i][1], "#ffffff");
      if (imgOff && imgOn && !S.blown.size && (onA > 0.999 || onA < 1e-3)) {
        if (!(imgOut && onA > 0.5)) art(vx, false, X0);
        if (onA > 0.5) art(vx, true, X0);
      } else if (imgOff && imgOn) {
        const a = artX;
        a.clearRect(0, 0, VW, H);
        a.imageSmoothingEnabled = false;
        if (!(imgOut && onA > 0.999)) art(a, false, 0);
        a.globalAlpha = clamp01(onA);
        art(a, true, 0);
        a.globalAlpha = 1;
        if (S.blown.size) {
          a.globalCompositeOperation = "destination-out";
          a.drawImage(holeC, 0, 0);
          a.globalCompositeOperation = "source-over";
        }
        vx.drawImage(artC, X0, 0);
      }
      if (L.burn.ink) vx.drawImage(L.burn.c, X0, 0);
      if (L.frame.ink) vx.drawImage(L.frame.c, X0, 0);
      vx.drawImage(onA > 0.5 ? KB.on : KB.off, 0, 0);
      if (frontOn) vx.drawImage(onA > 0.5 ? frontOn : frontOff, (W - frontOn.width) / 2, 0);
      lap("cabin");
      drawKit();
      if (L.screen.ink) vx.drawImage(L.screen.c, X0, 0);
      lap("instruments");
      lighting(1 - clamp01(onA));
      lap("light");
      for (const m of S.marks) if (m.onFrame) {
        if (m.glow && frame - m.t0 < GLOW_FRAMES) glowMark(m);
        if (m.wires) for (const w of m.wires) {
          const sw = Math.sin(frame * 0.05 + w.ph) * w.sway, [ex, ey] = wire(m.x, m.y, w.len, w.len, (k) => m.x + w.dx * (k / w.len) + sw * (k / w.len) ** 2, w.col);
          px(ex, ey + 1, "#c8a070");
          if (w.live && online() && rnd() < 0.02) sparks(ex, ey + 1, 4, false);
        }
        if (m.smoke && !venting && rnd() < 0.05) smokePuff(m.x, m.y, (rnd() - 0.5) * 0.3, -0.25, 140);
      }
      for (const f of S.fires) zeroG ? drawFireball(f) : drawFire(f);
      for (const p of P) {
        p.life++;
        if (S.vent && p.k !== "shard" && p.k !== "chunk") {
          const k = S.vent.t > 0 ? 18e-4 * S.vent.force : 2e-4 + 6e-4 * S.air;
          p.vx += (S.vent.x - p.x) * k;
          p.vy += (S.vent.y - p.y) * k;
        }
        p.x += p.vx;
        p.y += p.vy;
        const t = p.life / p.max;
        if (p.k === "spark") {
          const sk = SPARK[p.s] || SPARK.hot, c = t < 0.4 ? sk[0] : t < 0.75 ? sk[1] : sk[2];
          if (!zeroG) {
            const g = p.s === "melt" ? 0.1 : 0.06;
            if (TILT) {
              p.vx += g * DN[0];
              p.vy += g * DN[1];
            } else p.vy += g;
          }
          if (p.y > H - 2) {
            p.vy *= -0.4;
            p.y = H - 2;
          }
          if (p.s === "grind" && t < 0.6) line(p.x - p.vx * 1.5, p.y - p.vy * 1.5, p.x, p.y, c);
          else px(p.x, p.y, c);
          if (p.s === "melt" && t < 0.35) px(p.x + 1, p.y, c);
        } else if (p.k === "ember") {
          if (TILT) {
            p.vx -= DN[0] * 0.02;
            p.vy += (1 - DN[1]) * 0.02;
          }
          p.vx += (rnd() - 0.5) * 0.06;
          px(p.x, p.y, t < 0.3 ? "#ffd264" : t < 0.7 ? "#f07a1c" : "#8a2a10");
        } else if (p.k === "glob") {
          const c = t < 0.3 ? "#ffd264" : t < 0.6 ? "#f08424" : t < 0.85 ? "#b83c10" : "#4a2a2a";
          px(p.x, p.y, c);
          if (t < 0.4) px(p.x + 1, p.y, c);
        } else if (p.k === "smoke") {
          if (TILT) {
            p.vx -= DN[0] * 0.012;
            p.vy += (1 - DN[1]) * 0.012;
          }
          if (!S.vent && p.y < 30) {
            p.vy = 0;
            p.vx += (rnd() - 0.5) * 0.05;
          }
          const pt = puffs[p.tone ?? 1], sp = pt[Math.min(pt.length - 1, t * pt.length * 1.4 | 0)];
          vx.globalAlpha = 0.55 * (1 - t);
          vx.drawImage(sp, Math.round(p.x - sp.width / 2), Math.round(p.y - sp.height / 2));
          vx.globalAlpha = 1;
        } else if (p.k === "debris") {
          if (!S.vent) {
            if (TILT) {
              p.vx += 0.03 * DN[0];
              p.vy += 0.03 * DN[1];
            } else p.vy += 0.03;
          }
          px(p.x, p.y, p.c);
          if (p.life % 6 < 3) px(p.x + 1, p.y, p.c);
        } else if (p.k === "chunk") {
          p.a += p.va;
          p.vx *= 0.995;
          p.vy *= 0.995;
        } else if (p.k === "foam") {
          if (TILT) {
            p.vx += 0.04 * DN[0];
            p.vy += 0.04 * DN[1];
          } else p.vy += 0.04;
          px(p.x, p.y, "#e8eef4");
          px(p.x + 1, p.y, "#c8d0d8");
        }
        if (S.vent && Math.hypot(p.x - S.vent.x, p.y - S.vent.y) < 10) p.life = p.max;
      }
      for (let i = P.length - 1; i >= 0; i--) if (P[i].life >= P[i].max || P[i].x < X0 - 10 || P[i].x > X1 + 10 || P[i].y > H + 10) P.splice(i, 1);
      for (const a of S.arcs) if (a.up) {
        let x = a.x, y = a.y;
        while (y > a.y - a.up) {
          const nx = x + (rnd() - 0.5) * 7, ny = y - 2 - rnd() * 3;
          line(x, y, nx, ny, a.t % 2 ? "#ffffff" : "#a8d0ff");
          if (rnd() < 0.3) line(nx, ny, nx + (rnd() - 0.5) * 8, ny - rnd() * 4, "#6a98ff");
          x = nx;
          y = ny;
        }
        a.t--;
      } else {
        let x = a.x - 14, y = a.y - 6;
        for (let k = 0; k < 6; k++) {
          const nx = x + 5, ny = a.y - 4 - rnd() * 10;
          line(x, y, nx, ny, a.t % 2 ? "#ffffff" : "#a8d0ff");
          x = nx;
          y = ny;
        }
        a.t--;
      }
      S.arcs = S.arcs.filter((a) => a.t > 0);
      for (const d of S.drops) {
        const fall = Math.max(...d.wires.map((w) => w.len));
        d.cur = Math.min(fall, d.cur + 4);
        d.swing = Math.max(1, d.swing * 0.985);
        for (const w of d.wires) {
          const L2 = Math.min(w.len, d.cur), sw = Math.sin(frame * 0.045 + w.ph) * w.sway * d.swing / 2;
          const [ex, ey0] = wire(d.x, d.y0, w.len, L2, (k) => {
            const t = k / w.len;
            return d.x + w.dx * t + sw * t * t + Math.sin(k * 0.13 + w.ph) * 1.6 * t;
          }, w.col, w.thick);
          if (L2 >= w.len) {
            const ey = ey0 - 1;
            px(ex - 1, ey + 1, "#c8a070");
            px(ex + 1, ey + 1, "#c8a070");
            px(ex, ey + 2, "#e0b880");
            if (w.live && online() && rnd() < 0.025) sparks(ex, ey + 2, 5, false);
          }
        }
      }
      XT.drawRig();
      if (hazeAt > 0) vx.drawImage(hazeC, X0, 0);
      if (online()) {
        const red = hull < 0.5, per = hull < 0.1 ? 12 : hull < 0.25 ? 40 : 110, amber = !red && energy() < 0.2;
        if (red || amber) {
          const a = (red ? hull < 0.1 ? 0.16 : 0.09 : 0.08) * (0.5 + 0.5 * Math.sin(frame / (amber ? 30 : per) * 6.28));
          vx.fillStyle = red ? `rgba(255,30,20,${a})` : `rgba(255,170,20,${a})`;
          vx.fillRect(X0, 0, VW, H);
        }
      }
      if (HB.count || HB.smoke) HB.draw(vx, "in");
      drawFlash();
      XT.drawTop(S);
      AN.drawTop();
      vx.setTransform(1, 0, 0, 1, 0, 0);
    }
    const LW = VW / 4, LH = 75, warmL = new Float32Array(LW * LH), coolL = new Float32Array(LW * LH), lightImg = imageData(), lightC = canvasOf(), lightX = lightC.getContext("2d");
    const cellOn = new Uint8Array(LW * LH);
    const wasW = new Float32Array(LW * LH), wasC = new Float32Array(LW * LH), kindOf = new Uint8Array(VW * H), light32 = new Uint32Array(lightImg.data.buffer, lightImg.data.byteOffset, VW * H);
    const B16 = BAYER.flat().map((v) => v / 16), rgb8 = new Uint8ClampedArray(4), rgb32 = new Uint32Array(rgb8.buffer), litPx = new Uint32Array(5), litA = new Uint8Array(5);
    let cellsOn = 0, lightKey = null, lightShade = -1, lightLit = -1;
    function addLight(map, x, y, r, I) {
      const cx = (x - X0) / 4, cy = y / 4, cr = r / 4;
      for (let j = Math.max(0, cy - cr | 0); j <= Math.min(LH - 1, cy + cr | 0); j++) for (let i = Math.max(0, cx - cr | 0); i <= Math.min(LW - 1, cx + cr | 0); i++) {
        const d = hyp(i - cx, j - cy) / cr;
        if (d < 1) map[j * LW + i] += I * (1 - d) * (1 - d);
      }
    }
    function lightKinds(dim) {
      const open = new Uint8Array(paneInfo.length), col = KB ? KB.col : null, clear = background !== "space";
      for (const p of S.blown) open[p] = 1;
      for (let j = 0; j < VW * H; j++) {
        const glass = pane[j] >= 0 && !SOLID[j], bx = xOf(j);
        kindOf[j] = SOLID[j] === 2 && dim || glass && (clear || !open[pane[j]]) ? 0 : col && bx >= 0 && bx < W && col[yOf(j) * W + bx] >= 0 ? 1 : 2;
      }
    }
    function lighting(dark2) {
      warmL.fill(0);
      coolL.fill(0);
      for (const f of S.fires) {
        const I = f.i * Math.max(f.air, 0.15) * (0.8 + 0.2 * Math.sin(frame * 0.3 + f.ph) + rnd() * 0.12);
        addLight(warmL, f.x, f.y - 12, 50 + 60 * f.i, I * 1.3);
      }
      for (const p of P) if (p.k === "spark" && p.life < p.max * 0.6) addLight(warmL, p.x, p.y, 14, 0.22);
      else if (p.k === "glob") addLight(warmL, p.x, p.y, 16, 0.3);
      for (const a of S.arcs) addLight(coolL, a.x, a.y - 8, 60, 1);
      for (const r of S.rings) addLight(warmL, r.x, r.y, r.big ? 110 : 30, (r.big ? 1.4 : 0.6) * (1 - r.t / 6));
      for (const m of S.marks) if (m.glow && frame - m.t0 < GLOW_FRAMES) addLight(warmL, m.x, m.y, 26, 0.6 * (1 - (frame - m.t0) / GLOW_FRAMES));
      kitLights(1 - dark2);
      XT.lights(addLight, warmL, coolL);
      if (!PF.lighting) return;
      const shadeA = Math.round(110 * dark2), lit = 0.2 + 0.45 * dark2, dim = dark2 < 0.5;
      for (let q = 1; q <= 4; q++) litA[q] = Math.round(255 * Math.min(0.85, q / 4 * lit));
      const key = (dim ? "d" : "l") + (S.blown.size ? [...S.blown].join() : ""), lits = litA[1] | litA[2] << 8 | litA[3] << 16 | litA[4] << 24;
      let all = !PF.cache || shadeA !== lightShade || lits !== lightLit;
      if (key !== lightKey || KB !== lightKB || pane !== lightPane) {
        lightKinds(dim);
        lightKey = key;
        lightKB = KB;
        lightPane = pane;
        all = true;
      }
      lightShade = shadeA;
      lightLit = lits;
      rgb8[0] = 3;
      rgb8[1] = 3;
      rgb8[2] = 9;
      rgb8[3] = shadeA;
      const shadePx = rgb32[0];
      let bx0 = LW, by0 = LH, bx1 = -1, by1 = -1;
      for (let cy = 0, k = 0; cy < LH; cy++) for (let cx = 0; cx < LW; cx++, k++) {
        const w = warmL[k], c = coolL[k];
        if (!all && w === wasW[k] && c === wasC[k]) continue;
        wasW[k] = w;
        wasC[k] = c;
        const Lq = Math.min(1, w + c), j0 = cy * 4 * VW + cx * 4;
        if (!shadeA && Lq < 1 / 64) {
          if (cellOn[k]) {
            cellOn[k] = 0;
            cellsOn--;
            for (let y = 0; y < 4; y++) {
              const j = j0 + y * VW;
              light32[j] = light32[j + 1] = light32[j + 2] = light32[j + 3] = 0;
            }
            if (cx < bx0) bx0 = cx;
            if (cy < by0) by0 = cy;
            if (cx > bx1) bx1 = cx;
            if (cy > by1) by1 = cy;
          }
          continue;
        }
        if (!cellOn[k]) {
          cellOn[k] = 1;
          cellsOn++;
        }
        if (cx < bx0) bx0 = cx;
        if (cy < by0) by0 = cy;
        if (cx > bx1) bx1 = cx;
        if (cy > by1) by1 = cy;
        const t = c / (w + c + 1e-6), base2 = Lq * 4;
        rgb8[0] = 255 - 105 * t;
        rgb8[1] = 150 + 40 * t;
        rgb8[2] = 60 + 195 * t;
        for (let q = 1; q <= 4; q++) {
          rgb8[3] = litA[q];
          litPx[q] = rgb32[0];
        }
        for (let y = 0, b = 0; y < 4; y++) for (let x = 0, j = j0 + y * VW; x < 4; x++, j++, b++) {
          const kind = kindOf[j];
          if (!kind) {
            light32[j] = 0;
            continue;
          }
          const q = Math.floor(base2 + B16[b]);
          light32[j] = q > 0 ? litPx[q] : kind === 1 ? 0 : shadePx;
        }
      }
      if (bx1 >= 0) lightX.putImageData(lightImg, 0, 0, bx0 * 4, by0 * 4, (bx1 - bx0 + 1) * 4, (by1 - by0 + 1) * 4);
      if (cellsOn > 0) vx.drawImage(lightC, X0, 0);
    }
    let lightKB = null, lightPane = null;
    const flashImg = imageData(), flashC = canvasOf(), flashX = flashC.getContext("2d");
    function kickFrom(x, y, A, flashLen) {
      const dx = x - 200, dy = (y - 150) * 4 / 3, l = Math.hypot(dx, dy) || 1;
      if (calm) return;
      S.kick = { ux: dx / l, uy: dy / l, A, t: 0 };
      if (flashLen) S.flash = { ux: dx / l, uy: dy / l, t: 0, max: flashLen };
    }
    function kickOffset() {
      const k = S.kick;
      if (!k || k.t > 40) return [0, 0];
      const a = -k.A * Math.exp(-k.t / 7) * Math.cos(k.t * 0.75);
      k.t++;
      return [k.ux * a, k.uy * a];
    }
    let flashOf = null, flashJ = new Uint32Array(0), flashW = new Float64Array(0), flashN = 0, flashBox = null;
    function flashReach(fl) {
      if (flashJ.length < VW * H) {
        flashJ = new Uint32Array(VW * H);
        flashW = new Float64Array(VW * H);
      }
      flashImg.data.fill(0);
      flashN = 0;
      let x0 = VW, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = X0; x < X1; x++) {
        const proj = (x - 200) / (200 + OX) * fl.ux + (y - 150) / 150 * fl.uy, w = clamp01((proj - 0.5) / 0.5), cx = x + OX;
        if (w > 0) {
          flashJ[flashN] = y * VW + cx;
          flashW[flashN++] = w;
          if (cx < x0) x0 = cx;
          if (cx > x1) x1 = cx;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
      flashOf = fl;
      flashBox = null;
      return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
    }
    function drawFlash() {
      const fl = S.flash;
      if (!fl || fl.t >= fl.max) return;
      const I = 1 - fl.t / fl.max, d = flashImg.data, hot = fl.t < 3;
      const fresh = flashOf !== fl, box = fresh ? flashReach(fl) : flashBox;
      for (let n = 0; n < flashN; n++) {
        const j = flashJ[n], oo = j * 4, x = xOf(j), y = yOf(j);
        if ((BAYER[y & 3][x & 3] + 0.5) / 16 < flashW[n] * I * 0.75) {
          d[oo] = hot ? 255 : 210;
          d[oo + 1] = hot ? 236 : 40;
          d[oo + 2] = hot ? 210 : 24;
          d[oo + 3] = 200;
        } else d[oo + 3] = 0;
      }
      if (fresh || !box) flashX.putImageData(flashImg, 0, 0);
      else flashX.putImageData(flashImg, 0, 0, box[0], box[1], box[2], box[3]);
      flashBox = box;
      vx.drawImage(flashC, X0, 0);
      fl.t++;
    }
    function glowMark(m) {
      const t = (frame - m.t0) / GLOW_FRAMES;
      for (const [x, y, d] of m.glow) if (d < 0.7 - t * 0.6) px(x, y, d < 0.25 - t * 0.2 ? "#fff3c0" : t < 0.5 ? "#ff8a2a" : "#b8361a");
    }
    let AN = null;
    let FITTED = new Set(MODULES), INST = [];
    const SOLID = new Uint8Array(VW * H);
    function lipAt(c) {
      let y = 0;
      while (y < 140 && frameAt(c, y)) y++;
      return y;
    }
    const modState = (i) => i.mod && !FITTED.has(i.mod) ? 2 : i.dmg;
    const modValue = {
      power_core: () => energy(),
      engine: () => R.engine ?? 0.55 + 0.15 * Math.sin(frame * 0.01),
      weapon: () => R.weapon ?? 0.4 + 0.6 * (frame % 240 / 240),
      cooling: () => R.cooling ?? Math.min(1, 0.3 + 0.12 * (S.damaged.engine || 0) + 0.2 * S.fires.length)
    };
    const glassOf = (i) => i.kg || (() => false);
    function crackFx(out, cx, cy, Rr, rays2, inside, r, from = 0) {
      const ray = (x, y, a, len, depth) => {
        for (let s = 0; s < len; s++) {
          if (s % 2 === 0) a += (r() - 0.5) * 0.8;
          x += Math.cos(a);
          y += Math.sin(a);
          if (!inside(x, y)) return;
          if (s >= from) {
            out.push([x, y, "#e8f0fa"]);
            if (r() < 0.5 && inside(x + 1, y + 1)) out.push([x + 1, y + 1, "#6e7c94"]);
          }
          if (depth < 2 && r() < 0.07) ray(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * 0.45, depth + 1);
        }
      };
      for (let k = 0; k < rays2; k++) ray(cx, cy, k / rays2 * 6.28 + r() * 0.6, Rr * (0.45 + r() * 0.7), 0);
      for (let t = 0; t < 6.28; t += 0.9 / Math.max(2, Rr * 0.3)) if (r() < 0.55) {
        const x = cx + Math.cos(t) * Rr * 0.3, y = cy + Math.sin(t) * Rr * 0.3;
        if (inside(x, y)) out.push([x, y, "#aebad0"]);
      }
      if (!from) {
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) if (inside(cx + dx, cy + dy)) out.push([cx + dx, cy + dy, dx || dy ? "#c8d4e4" : "#ffffff"]);
      }
    }
    function sootFx(out, cx, cy, Rr, r) {
      const kitL = true;
      for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) {
        const d = Math.hypot(x, y) / Rr, X = cx + x | 0, Y = cy + y | 0;
        if (d < 1 && consoleAt(X, Y) && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - d) * (kitL ? 0.6 : 0.9)) out.push([X, Y, kitL ? d < 0.5 ? "#070505" : "#120e0c" : d < 0.5 ? "rgba(6,4,4,0.75)" : "rgba(10,8,8,0.5)"]);
      }
    }
    function holeFx(out, cx, cy, Rr, inside, r) {
      const ph = r() * 6;
      for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
        const X = cx + x, Y = cy + y;
        if (!inside(X, Y)) continue;
        const a = Math.atan2(y, x), d = Math.hypot(x, y) / (Rr * (1 + 0.3 * Math.sin(a * 5 + ph) + 0.15 * Math.sin(a * 11 + ph * 2)));
        if (d < 1) out.push([X, Y, Math.sin(x * 0.9 + ph) + Math.cos(y * 1.3) > 0.8 ? "#3a3f4a" : "#101216"]);
        else if (d < 1.15) out.push([X, Y, "#f0f6ff"]);
        else if (d < 1.35) out.push([X, Y, x + y & 1 ? "#a8b6cc" : "#56647c"]);
      }
    }
    function metalHoleFx(out, cx, cy, big) {
      const Rr = big ? 2.2 : 1.4;
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        const X = cx + x, Y = cy + y;
        if (!consoleAt(X, Y)) continue;
        const d = Math.hypot(x, y);
        if (d < Rr) out.push([X, Y, "#050608"]);
        else if (d < Rr + 1.2) out.push([X, Y, x + y < 0 ? "#9aa2b0" : "#14161b"]);
        else if (d < Rr + 4 && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - (d - Rr) / 4) * 0.5) out.push([X, Y, "#0a0808"]);
      }
    }
    const histOf = (i) => i.hist || (i.dmg ? [[i.at ? i.at[0] : null, i.at ? i.at[1] : null, i.dmg]] : []);
    function makeFx(i) {
      const base2 = i.ph * 1e6 | 0, steps = histOf(i).map(([x, y, st], k) => {
        const px2 = [];
        return { px: px2, hole: stepFx(i, px2, x == null ? null : [x, y], st, mulberry(k ? base2 + k * 7919 | 0 : base2)) };
      });
      const out = steps.flatMap((s) => s.px);
      steps.forEach((s, k) => {
        const later = steps.slice(k + 1).map((q) => q.hole).filter(Boolean);
        if (later.length) {
          for (const p of s.px) if (!later.some((h) => Math.hypot(p[0] - h[0], p[1] - h[1]) < h[2] * 1.4 + 1)) out.push(p);
        }
      });
      return out;
    }
    function stepFx(i, out, hitAt, st, r) {
      const inside = glassOf(i);
      const at2 = () => {
        if (hitAt && inside(hitAt[0], hitAt[1])) return [hitAt[0] | 0, hitAt[1] | 0];
        for (let k = 0; k < 200; k++) {
          const x = i.cx + (r() - 0.5) * i.rad * 1.4, y = i.cy + (r() - 0.5) * i.rad * 0.9;
          if (inside(x, y)) return [x | 0, y | 0];
        }
        return [i.cx | 0, i.cy | 0];
      };
      if (i.kit) {
        if (!i.kg(i.cx, i.cy) && !i.kg(i.cx - 1, i.cy)) {
          if (st === 2) sootFx(out, i.cx | 0, i.cy | 0, 9, r);
          return;
        }
        const [x, y] = at2();
        if (st === 1) crackFx(out, x, y, Math.max(10, i.rad * 1.1), 5, inside, r);
        else {
          sootFx(out, x, y, Math.max(8, i.rad * 0.8), r);
          holeFx(out, x, y, Math.max(3, i.rad * 0.3), inside, r);
          crackFx(out, x, y, Math.max(10, i.rad * 1.4), 6, inside, r, Math.max(3, i.rad * 0.3) + 1 | 0);
          return [x, y, Math.max(3, i.rad * 0.3)];
        }
      }
    }
    function hitAgain(i, at2, big) {
      const [x, y] = at2.map((v) => v | 0), a = [x, y, big ? 1 : 0, rnd() * 1e9 | 0];
      (i.again || (i.again = [])).push(a);
      i.fx = (i.fx || []).concat(againFx(i, a));
      sparks(x, y, big ? 18 : 8, true);
      if (big) i.smokeT = Math.max(i.smokeT || 0, 240);
    }
    function againFx(i, [x, y, big]) {
      const out = [];
      metalHoleFx(out, x, y, big);
      return out;
    }
    const fullFx = (i) => i.dmg ? (i.again || []).reduce((fx, a) => fx.concat(againFx(i, a)), makeFx(i)) : null;
    const screenInfo = () => ({ frame, hull: S.hull, energy: energy(), air: S.air });
    let quiet = false;
    function breakInstrument(i, by, at2, big) {
      if (!i) return;
      const was = i.dmg;
      if (was === 2) {
        if (at2) hitAgain(i, at2, big);
        return;
      }
      const hist = histOf(i);
      i.at = at2;
      i.dmg = Math.min(2, i.dmg + by);
      if (i.dmg === was) return;
      i.hist = hist.concat([[at2 ? at2[0] | 0 : null, at2 ? at2[1] | 0 : null, i.dmg]]);
      i.fx = makeFx(i);
      if (i.dmg === 2) {
        sparks(i.cx, i.cy, 22, true);
        heavyBlast("crackle", i.cx, i.cy, 12, "electric", "in");
        S.rings.push({ x: i.cx, y: i.cy, t: 0, big: false });
        i.smokeT = 420;
        if (i.t === "tube" || i.t === "cooling") for (let k = 0; k < 3; k++) drip(i.x + k % 2, i.y + i.h * (0.3 + k * 0.2), 10 + rnd() * 20, 0.2 + rnd() * 0.2, [74, 176, 255, 220], k === 0, true);
      }
      if (i.mod && !quiet && i.t !== "switches") emit("instrument", { module: i.mod, level: i.dmg, condition: i.dmg === 2 ? "destroyed" : "malfunctioning" });
    }
    function breakNear(x, y, by, rad) {
      let any = false;
      for (const i of INST) if (Math.hypot(i.cx - x, i.cy - y) < rad + i.rad) {
        breakInstrument(i, by, [x, y], by >= 2);
        any = true;
      }
      return any;
    }
    function breakModule(m, by, fromHit) {
      quiet = !fromHit;
      for (const i of INST) if (i.mod === m) breakInstrument(i, by);
      quiet = false;
    }
    const liveInst = () => INST.filter((i) => i.dmg < 2);
    const instList = () => INST.filter((i) => i.mod && i.t !== "switches");
    function hitInstrument(mod, type) {
      const c = instList().filter((i2) => i2.mod === mod && (!type || i2.t === type));
      if (!c.length) return false;
      const i = c[rnd() * c.length | 0], inside = glassOf(i);
      let at2 = [i.cx, i.cy];
      for (let k = 0; k < 60; k++) {
        const x = i.cx + (rnd() - 0.5) * i.rad * 1.4, y = i.cy + (rnd() - 0.5) * i.rad * 0.9;
        if (inside(x, y)) {
          at2 = [x | 0, y | 0];
          break;
        }
      }
      breakInstrument(i, 1, at2, false);
      sparks(at2[0], at2[1], 10, true);
      S.rings.push({ x: at2[0], y: at2[1], t: 0, big: false });
      return true;
    }
    const consoleAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && SOLID[at(x, y)] > 0;
    };
    const KEEP = /* @__PURE__ */ new Map(), instKey = (i) => i.slot ? "kit:" + i.slot : i.t + ":" + (i.mod || "") + ":" + (i.t === "monitor" ? "" : i.x + "," + i.y);
    function rebuildKeep(reshaped) {
      for (const oi of INST) KEEP.set(instKey(oi), instSave(oi));
      INST = buildKit(ck);
      applyKeep(reshaped);
      XT.reship();
    }
    const instSave = (i) => ({ dmg: i.dmg, at: i.at ?? null, ph: i.ph, stuck: i.stuck ?? null, v: i.v, again: i.again ?? null, ...i.hist && { hist: i.hist }, fx: i.fx ?? null });
    function applyKeep(reshaped) {
      for (const i of INST) {
        const oi = KEEP.get(instKey(i));
        if (!oi) continue;
        Object.assign(i, { ph: oi.ph, at: oi.at, stuck: oi.stuck, v: oi.v, dmg: oi.dmg, again: oi.again && oi.again.slice(), hist: oi.hist ? oi.hist.map((h) => h.slice()) : null });
        i.fx = oi.dmg ? oi.fx && !(reshaped && i.t === "monitor") ? oi.fx : fullFx(i) : null;
      }
    }
    function setLevel(i, lvl) {
      if (lvl > i.dmg) {
        quiet = true;
        breakInstrument(i, lvl - i.dmg);
        quiet = false;
      } else if (lvl < i.dmg) {
        const kept = histOf(i).filter((h) => h[2] <= lvl);
        i.dmg = lvl;
        i.hist = lvl ? kept.length ? kept : [[null, null, lvl]] : null;
        i.stuck = null;
        i.again = null;
        i.fx = lvl ? makeFx(i) : null;
        i.smokeT = 0;
      }
    }
    function setModules(map, replace) {
      const want = new Set(replace ? [] : FITTED), levels = {};
      for (const [m, c] of Object.entries(map)) {
        if (!MODULES.includes(m)) continue;
        if (c == null || c === false) want.delete(m);
        else {
          want.add(m);
          levels[m] = CONDITIONS[c] ?? 0;
        }
      }
      const changed = want.size !== FITTED.size || [...want].some((m) => !FITTED.has(m));
      if (changed) {
        FITTED = want;
        rebuildKeep(false);
      }
      for (const [m, lvl] of Object.entries(levels)) for (const i of INST) if (i.mod === m) setLevel(i, lvl);
    }
    function buildKit(k) {
      SOLID.fill(0);
      KB = kit.build(k, FITTED, glassAt, SHIP_DATA[k]);
      for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) {
        const s2 = KB.sol[j] & 7;
        if (s2) SOLID[at(x, y)] = s2;
      }
      return KB.inst.map((i) => Object.assign(i, { dmg: 0, hist: null, v: 0, stuck: null, ph: rnd() * 6.28 }));
    }
    const CT = { master: 1, masterGuard: 0, arm: 0, armGuard: 0, selector: 3, range: 0, throttle: 0, stick: 0, pause: 0, refit: 0, repair: 0, refitLamp: null, repairLamp: null };
    const CA = { ...CT };
    const toward = (a, b, sp) => Math.abs(b - a) <= sp ? b : a + Math.sign(b - a) * sp;
    let BOOT = null, SHUT = null, wasOn = true, QUICK = false;
    function stepControls() {
      for (const k of ["masterGuard", "armGuard"]) CA[k] = toward(CA[k], CT[k], 1 / 6);
      for (const k of ["master", "arm", "pause", "refit", "repair"]) CA[k] = toward(CA[k], CT[k], 1 / 3);
      for (const k of ["selector", "range"]) CA[k] = toward(CA[k], CT[k], 1 / 4);
      {
        const d = CT.throttle - CA.throttle;
        CA.throttle = toward(CA.throttle, CT.throttle, Math.max(0.125, Math.abs(d) * 0.2));
      }
      CA.stick += (CT.stick - CA.stick) * 0.2;
      if (Math.abs(CT.stick - CA.stick) < 0.01) CA.stick = CT.stick;
      const on = online();
      if (on && !wasOn) {
        BOOT = { t: 0, len: QUICK ? 60 : 180 };
        SHUT = null;
      }
      if (!on && wasOn) {
        SHUT = { t: 0, len: 24 };
        BOOT = null;
      }
      wasOn = on;
      if (BOOT && ++BOOT.t >= BOOT.len) BOOT = null;
      if (SHUT && ++SHUT.t >= SHUT.len) SHUT = null;
    }
    const blink = (v) => v === 2 ? frame >> 4 & 1 : v ? 1 : 0;
    const kitLevel = (mod) => {
      const i = INST.find((q) => q.mod === mod);
      return i ? i.dmg : 0;
    };
    const CAUTION_DEFAULT = {
      // what the caution lamps show when the host does not say: 0 off, 1 amber, 2 red
      FIRE: () => S.fires.length ? 2 : 0,
      BREACH: () => S.blown.size ? 2 : S.crazed.size ? 1 : 0,
      HULL: () => S.hull < 0.25 ? 2 : S.hull < 0.5 ? 1 : 0,
      AIR: () => S.air < 0.5 ? 2 : S.air < 0.95 ? 1 : 0,
      ENGINE: () => kitLevel("engine"),
      WEAPONS: () => kitLevel("weapon"),
      POLICE: () => 0,
      LOCK: () => 0
    };
    const KC = {
      // what the kit's frame loop reads
      get f() {
        return frame;
      },
      get keep() {
        return PF.cache;
      },
      get dark() {
        return onA <= 0.5;
      },
      get pw() {
        return online() || !!SHUT;
      },
      get R() {
        return R;
      },
      get A() {
        return CA;
      },
      get boot() {
        return BOOT;
      },
      get shut() {
        return SHUT;
      },
      get screens() {
        return screens;
      },
      rnd,
      st: (i) => modState(i),
      get PH() {
        return kit.style.PH;
      },
      get PHc() {
        return kit.style.PHc;
      },
      get art() {
        return carArt;
      },
      info: (id) => ({ ...screenInfo(), phosphor: kit.style.PHc, style: kit.style.name, id, range: CT.range, selector: CT.selector, booting: !!BOOT }),
      value: (key) => key === "core" ? energy() : key === "fuel" ? clamp01(R.fuel ?? 0.7) : key === "rpm" ? R.engine ?? clamp01(0.08 + CA.throttle * 0.29 + 0.02 * Math.sin(frame * 0.05)) : key === "cooling" ? modValue.cooling() : 0,
      lamp(key) {
        if (key === "core") return 1;
        if (key === "mining") {
          const v2 = R.lamps && R.lamps.mining;
          return v2 == null ? 1 : v2;
        }
        if (key === "pause") return CA.pause > 0.5 ? 1 : 0;
        if (key === "refit" || key === "repair") {
          const hint = CT[key + "Lamp"];
          return hint == null ? CA[key] > 0.5 ? 1 : 0 : blink(hint);
        }
        if (key === "arm") return (R.lamps && R.lamps.arm != null ? R.lamps.arm : CA.arm > 0.5) ? 1 : 0;
        const v = R.lamps && R.lamps[key];
        return v == null ? 1 : v;
      },
      caution: (t) => {
        const v = R.caution && R.caution[t];
        return v == null ? CAUTION_DEFAULT[t]() : v;
      },
      modLevel: (m) => FITTED.has(m) ? kitLevel(m) : -1
    };
    const fxC = canvasOf(W, H), fxX = fxC.getContext("2d"), fxSeen = [];
    let fxCon = null, fxConN = -1, fxInk = false;
    function fxPicture() {
      let same = fxCon === S.conFx && fxConN === S.conFx.length && fxSeen.length === INST.length;
      for (let k = 0; same && k < INST.length; k++) same = fxSeen[k] === (INST[k].dmg && INST[k].fx || null);
      if (same) return fxInk;
      fxX.clearRect(0, 0, W, H);
      fxInk = false;
      fxSeen.length = INST.length;
      fxCon = S.conFx;
      fxConN = S.conFx.length;
      const dots = (list) => {
        for (const d of list) {
          fxX.fillStyle = d[2];
          fxX.fillRect(Math.round(d[0]), Math.round(d[1]), 1, 1);
          fxInk = true;
        }
      };
      for (let k = 0; k < INST.length; k++) {
        const fx = INST[k].dmg && INST[k].fx || null;
        fxSeen[k] = fx;
        if (fx) dots(fx);
      }
      dots(S.conFx);
      return fxInk;
    }
    function drawKit() {
      kit.draw(vx, KC);
      const kept = PF.cache;
      for (const i of INST) {
        if (!kept && i.dmg && i.fx) for (const [x, y, c] of i.fx) px(x, y, c);
        if (i.smokeT > 0) {
          i.smokeT--;
          if (rnd() < 0.07) smokePuff(i.cx + (rnd() - 0.5) * 6, i.cy - 3, (rnd() - 0.5) * 0.3, -0.3, 150);
        }
        if (modState(i) >= 2 && i.mod && FITTED.has(i.mod) && online() && rnd() < 0.01) sparks(i.cx, i.cy, 5, true);
      }
      if (!kept) for (const [x, y, c] of S.conFx) px(x, y, c);
      else if (fxPicture()) vx.drawImage(fxC, 0, 0);
      kit.drawLid(vx, KC);
    }
    function kitLights(on) {
      if (on < 0.05) return;
      for (const i of INST) {
        if (modState(i) >= 2) continue;
        if (i.scr) addLight(coolL, i.cx, i.cy, i.t === "radar" ? 60 : 50, 0.35 * on);
      }
    }
    const CT_RANGE = { master: [0, 1], masterGuard: [0, 1], arm: [0, 1], armGuard: [0, 1], selector: [0, 3], range: [0, 1], throttle: [0, 3], stick: [-1, 1], pause: [0, 1], refit: [0, 1], repair: [0, 1], refitLamp: [0, 2], repairLamp: [0, 2] };
    function setControls(p) {
      for (const [k, v] of Object.entries(p || {})) {
        const r = CT_RANGE[k];
        if (!r) continue;
        if (v == null) {
          if (k.endsWith("Lamp")) CT[k] = null;
          continue;
        }
        CT[k] = k === "stick" ? Math.max(-1, Math.min(1, +v)) : Math.max(r[0], Math.min(r[1], Math.round(+v)));
      }
    }
    function reset() {
      S = { fireSeq: 0, hull: 1, marks: [], hits: {}, crazed: /* @__PURE__ */ new Set(), blown: /* @__PURE__ */ new Set(), failing: [], drips: [], fires: [], damaged: {}, smoke: 0, rings: [], arcs: [], shake: 0, vent: null, drops: [], air: 1, kick: null, flash: null, conFx: [] };
      KEEP.clear();
      P.length = 0;
      for (const l of Object.values(L)) {
        l.img.data.fill(0);
        l.dirty = true;
      }
      hazeAt = -1;
      redrawMarks();
      INST = buildKit(ck);
      BOOT = SHUT = null;
      XT.reship();
      XT.clear();
      if (AN) {
        AN.clear();
        ext.power = true;
      }
    }
    const SAVE_VERSION = 2;
    function packLayer(l) {
      const px322 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H), pal = [0], at2 = /* @__PURE__ */ new Map([[0, 0]]), out = [];
      const vint = (n) => {
        while (n > 127) {
          out.push(n & 127 | 128);
          n >>>= 7;
        }
        out.push(n);
      };
      for (let j = 0; j < px322.length; ) {
        const c = px322[j];
        let n = 1;
        while (j + n < px322.length && px322[j + n] === c) n++;
        if (!at2.has(c)) {
          at2.set(c, pal.length);
          pal.push(c);
        }
        vint(at2.get(c));
        vint(n);
        j += n;
      }
      if (pal.length === 1) return null;
      let s = "";
      const bytes = Uint8Array.from(out);
      for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 32768));
      return { pal, runs: btoa(s) };
    }
    function unpackLayer(l, d, sw) {
      l.img.data.fill(0);
      l.dirty = true;
      l.ink = !!d;
      if (!d) return;
      const mine = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H), px322 = sw === VW ? mine : new Uint32Array(sw * H), s = atob(d.runs);
      let k = 0;
      const vint = () => {
        let n = 0, sh = 0, b2;
        do {
          b2 = s.charCodeAt(k++);
          n |= (b2 & 127) << sh;
          sh += 7;
        } while (b2 & 128);
        return n >>> 0;
      };
      for (let j = 0; k < s.length; ) {
        const c = d.pal[vint()], n = vint();
        px322.fill(c, j, j + n);
        j += n;
      }
      if (px322 === mine) return;
      const so = (sw - W) / 2, a = Math.max(X0, -so), b = Math.min(X1, W + so);
      for (let y = 0; y < H; y++) mine.set(px322.subarray(y * sw + a + so, y * sw + b + so), at(a, y));
    }
    function save() {
      const inst = {};
      for (const [k, v] of KEEP) inst[k] = v;
      for (const i of INST) inst[instKey(i)] = instSave(i);
      for (const k of Object.keys(inst)) {
        if (!inst[k].dmg) delete inst[k];
        else {
          const { fx, ...seeds } = inst[k];
          inst[k] = seeds;
        }
      }
      return {
        v: SAVE_VERSION,
        width: VW,
        ...SHUTTERS && { shut: true },
        ship: ck,
        fitted: [...FITTED],
        frame,
        rng: rs,
        energy: ext.energy,
        power: ext.power,
        hull: S.hull,
        air: S.air,
        smoke: S.smoke,
        hits: S.hits,
        crazed: [...S.crazed],
        blown: [...S.blown],
        damaged: S.damaged,
        vent: S.vent,
        ...S.failing.length && { failing: S.failing.map(({ p, x, y, seed, t }) => ({ p, x, y, seed, t })) },
        // the cracks come back from the seed
        marks: S.marks.map(({ type, x, y, p, seed, onFrame, a, v }) => ({ type, x, y, p, seed, onFrame: !!onFrame, ...a != null && { a }, ...v != null && { v } })),
        // wires, glow and smoke come back from the seed
        fireSeq: S.fireSeq,
        fires: S.fires.map((f) => ({ id: f.id, mod: f.mod, x: f.x, y: f.y, i: f.i, ph: f.ph, air: f.air, fuel: f.fuel, w: f.w })),
        drips: S.drips,
        drops: S.drops,
        conFx: S.conFx,
        inst,
        layers: { fluid: packLayer(L.fluid), screen: packLayer(L.screen), burn: packLayer(L.burn) }
      };
    }
    function load(d) {
      if (!d || d.v !== 1 && d.v !== SAVE_VERSION) throw new Error("cockpit-gen: unknown save version " + (d && d.v));
      const sw = d.v === 1 ? W : snapWidth(d.width);
      FITTED = new Set(d.fitted.filter((m) => MODULES.includes(m)));
      const p = loadShip(d.ship);
      const from = sw === VW && !!d.shut === SHUTTERS ? null : idsAt(d.ship, sw, d.shut), mp = (q) => from ? from[q] == null ? -1 : viewIds.indexOf(from[q]) : q;
      const seen = (x) => sw === VW || x >= X0 && x < X1, ps = (a) => a.map(mp).filter((q) => q >= 0);
      const hits = {};
      for (const [q, v] of Object.entries(d.hits)) if (mp(+q) >= 0) hits[mp(+q)] = v;
      const blown = ps(d.blown);
      Object.assign(S, {
        hull: d.hull,
        air: d.air,
        smoke: d.smoke,
        hits,
        crazed: new Set(ps(d.crazed)),
        blown: new Set(blown),
        damaged: { ...d.damaged },
        vent: d.vent && (sw === VW || blown.length ? { ...d.vent } : null),
        marks: d.marks.filter((m) => seen(m.x) && (m.onFrame || m.p == null || mp(m.p) >= 0)).map((m) => ({ ...m, ...!m.onFrame && m.p != null && { p: mp(m.p) }, t0: -1e9 })),
        drips: d.drips.filter((x) => seen(x.x)).map((x) => ({ ...x })),
        drops: d.drops.filter((x) => seen(x.x)).map((x) => ({ ...x, wires: x.wires.map((w) => ({ ...w })) })),
        conFx: d.conFx.slice(),
        fireSeq: d.fireSeq ?? d.fires.length,
        fires: d.fires.filter((f) => seen(f.x)).map((f, k) => ({ id: k + 1, mod: null, fuel: f.mod && MODULE_FUEL[f.mod] || "plain", w: 1, ...f, ...f.fuel === "classic" && { fuel: "plain" }, flare: 0, heat: new Uint8Array(FW * FH) })),
        failing: (d.failing || []).filter((f) => mp(f.p) >= 0).map((f) => {
          const g = web({ ...f, p: mp(f.p) });
          g.drawn = failTarget(g);
          return g;
        })
      });
      for (const k of ["fluid", "screen", "burn"]) unpackLayer(L[k], d.layers[k], sw);
      redrawMarks();
      KEEP.clear();
      for (const [k, v] of Object.entries(d.inst)) KEEP.set(k, { ...v, fx: null });
      INST = buildKit(ck);
      applyKeep(false);
      ext.energy = d.energy;
      ext.power = d.power;
      frame = d.frame;
      rs = d.rng | 0;
      onA = online() ? 1 : 0;
      hazeAt = -1;
      wasOn = online();
      BOOT = SHUT = null;
      return p;
    }
    const VIEW = { VW, OX, X0, X1 };
    const XT = createExtras({
      view: VIEW,
      vx,
      px,
      line,
      rnd,
      imageData,
      canvasOf,
      ship: () => ck,
      glassAt,
      paneAt,
      solidAt: (x, y) => consoleAt(x, y),
      lipAt,
      insts: () => instList(),
      online,
      calm: () => calm,
      emit,
      frame: () => frame,
      wear: () => o.wear !== false,
      sparks,
      smokePuff
    });
    AN = createAnnihilation({
      view: VIEW,
      base,
      envKey: env.createCanvas,
      vx,
      rnd,
      emit,
      canvasOf,
      canvas: view,
      ship: () => ck,
      mounts: () => XT.mounts(),
      calm: () => calm,
      glassAt,
      clearMask: () => {
        const m = new Uint8Array(VW * H);
        for (let j = 0; j < VW * H; j++) m[j] = pane[j] >= 0 && !SOLID[j] ? 1 : 0;
        return m;
      },
      insts: () => INST.filter((i) => i.t !== "switches"),
      breakInstrument: (i, by, at2, big) => breakInstrument(i, by, at2, big),
      sparks,
      shake: (n) => {
        if (!calm) S.shake = Math.max(S.shake, n);
      },
      fire: (x, y, i) => {
        if (ownFires && !S.blown.size) addFire(x, y, i);
      },
      kick: (x, y, a, fl) => kickFrom(x, y, a, fl),
      hurt: (n) => XT.hurt(n),
      setHull: (v) => setHull(v),
      power: (on) => {
        ext.power = on;
      },
      flicker: () => {
        flick = 3 + (rnd() * 5 | 0);
      },
      panes: () => paneInfo.map((p, i) => ({ i, cx: p.cx, cy: p.cy })),
      blown: (p) => S.blown.has(p),
      failing: (p) => failing(p),
      blowout: (p) => blowout(p, true),
      fail: (p) => fail(p),
      hit: (t, x, y) => hit(t, x, y),
      moduleHit: (k) => moduleHit(k)
    });
    const HB = createBlasts({ envKey: env.createCanvas, canvasOf, emit: (n, e) => {
      if (n === "pop") emit("pop", e);
    }, calm: () => calm });
    const hbOn = o.hitBlasts !== false;
    let hbLast = -99;
    function heavyBlast(recipe, x, y, R2, flav, layer2, dir) {
      if (!hbOn || AN.active || HB.count >= HB_MAX || frame - hbLast < HB_GAP) return null;
      hbLast = frame;
      const B = HB.add(recipe, x, y, { R: R2, flav, layer: layer2, dir, quiet: true });
      emit("blast", { x: B.x, y: B.y, recipe, flavour: B.flav, size: +(B.R / 24).toFixed(2), outside: layer2 === "out" });
      return B;
    }
    function hitBlast(type, x, y, angle) {
      const h = HIT_BLAST[type];
      if (!h) return;
      const dir = typeof angle === "number" ? angle + Math.PI : void 0;
      if (consoleAt(x, y) || frameAt(x, y)) heavyBlast(h.recipe, x, y, h.R, "fuel", "in", dir);
      else heavyBlast(h.out[0], x, y, h.out[1], type === "collision" ? "electric" : "fuel", "out", dir);
    }
    if (o.modules) {
      FITTED = /* @__PURE__ */ new Set();
      for (const [m, c] of Object.entries(o.modules)) if (c != null && c !== false && MODULES.includes(m)) FITTED.add(m);
    }
    loadShip(o.ship || "cockpit1");
    if (o.modules) setModules(o.modules);
    const api = {
      /** The canvas the cockpit draws into (width x 300; the box in its middle). Glass is see-through unless background is "space". */
      canvas: view,
      width: VW,
      height: H,
      /** Where the 400x300 box sits on the canvas: { x, y, w, h }. Every x the cockpit takes and gives is a box x (canvas x - box.x). */
      get box() {
        return { x: OX, y: 0, w: W, h: H };
      },
      /** Resolves when the ship's art has loaded. */
      get ready() {
        return ready;
      },
      get ship() {
        return ck;
      },
      /** Switch ship (cockpit art and instrument style); damage is cleared. */
      setShip(k) {
        return loadShip(k);
      },
      /** Advance by dtMs of real time: runs whole 60 Hz frames (at most 4 per call) and draws the last one. Returns frames run. */
      update(dtMs = FRAME_MS) {
        acc = Math.min(acc + dtMs, FRAME_MS * 4);
        let n = 0;
        while (acc >= FRAME_MS - 1e-6) {
          acc -= FRAME_MS;
          n++;
          if (acc >= FRAME_MS - 1e-6 && PF.cache && !AN.active) {
            vx.save();
            vx.beginPath();
            vx.rect(0, 0, 0, 0);
            vx.clip();
            tick();
            vx.restore();
          } else tick();
        }
        return n;
      },
      /** Switches for measuring: { cache: false } redraws everything every frame (the picture is the same, the cost is not),
       *  { lighting: false } leaves out the cabin light and shade, { stats: true } times each frame for the stats reading. */
      setPerf(p) {
        for (const k of Object.keys(PF)) if (p && p[k] != null) PF[k] = !!p[k];
      },
      /** The cost of the last frame run, in ms, once setPerf({ stats: true }) is on: { ms, step (the rules and the damage layers),
       *  cabin (space, glass, the art), instruments, light, effects (fire, sparks, smoke, wires, flashes) }. Zeros until then. */
      get stats() {
        return { ms: ST.ms, step: ST.step, cabin: ST.cabin, instruments: ST.instruments, light: ST.light, effects: ST.effects };
      },
      /** Run exactly one frame. */
      step() {
        tick();
      },
      /** A hit on the cockpit. x, y in cockpit pixels; without them the shot lands on the side given by angle (radians, 0 = right, PI/2 = down) or anywhere.
       *  opts.variant asks for one look of that mark (MARK_VARIANTS); otherwise the mark picks one from its seed. */
      hit(type, x, y, angle, opts) {
        hit(type, x, y, angle, opts);
      },
      /** A hit from a direction: angle in radians on the screen (0 = from the right, PI/2 = from below). */
      hitFrom(type, angle, opts) {
        hit(type, null, null, angle, opts);
      },
      /** Something burst behind the console: "engine" (oil), "reactor" (coolant), "hydraulics", "leak". opts.variant asks for one look (FLUID_VARIANTS). */
      moduleHit(kind, opts) {
        moduleHit(kind, opts);
      },
      /** Start a fire at (x, y) (default: a random spot by the console), intensity 0..1; fuel a FUELS key ("plain", "oil", "electric", "chemical").
       *  The object form { module, x, y, intensity, fuel }: at that module's instrument, burning its own fuel unless one is given. */
      fire(x, y, intensity = 0.5, fuel) {
        if (x && typeof x === "object") {
          const [fx, fy] = x.x != null ? [x.x, x.y] : fireSpot(x.module);
          return addFire(fx, fy, x.intensity ?? 0.5, x.module ?? null, x.fuel);
        }
        if (x == null) [x, y] = MODULE_SPOTS()[rnd() * 3 | 0];
        return addFire(x, y, intensity, null, fuel);
      },
      /** Put fires out with a foam puff: all of them, the one with that id, or those at that module. Returns how many. */
      extinguish(which) {
        return extinguish(which);
      },
      /** The fitted instruments: where each sits on the cockpit and how broken it is (0 ok, 1 malfunctioning, 2 destroyed). */
      instruments() {
        return instList().map((i) => ({ module: i.mod, type: i.t, x: Math.round(i.cx), y: Math.round(i.cy), level: i.dmg }));
      },
      /** A hit that lands on that module's instrument (optionally that instrument type). Emits "instrument" when it breaks. Returns false when nothing of that module is fitted. */
      hitInstrument(module, type) {
        return hitInstrument(module, type);
      },
      /** "full" (default) or "reduced": no kick, no edge flash and no shake. */
      setMotion(m) {
        calm = m === "reduced";
        if (calm) {
          S.kick = null;
          S.flash = null;
        }
      },
      get motion() {
        return calm ? "reduced" : "full";
      },
      /** Shake the cockpit (docking, a blast nearby): about amount/2 pixels, easing off over amount frames. Ignored in reduced motion. */
      shake(amount = 8) {
        if (!calm) S.shake = Math.max(S.shake, Math.round(amount));
      },
      /** Our own guns jolt the seat: a short shudder that dies away (amount in pixels, about 1 to 7). Off in reduced motion. */
      recoil(amount = 3) {
        XT.recoil(amount);
      },
      /** This frame's recoil offset [x, y]: the host may move what it draws outside by half of it, so the cockpit moves against the view. */
      get jolt() {
        return XT.jolt;
      },
      /** A red flash round the edge of the view (no direction); amount 16 is a full hit. Under a quarter hull the edge pulses by itself. */
      hurt(amount = 16) {
        XT.hurt(amount);
      },
      /** Debris ticking off the canopy at (x, y): a small scuff on the glass that fades over 4 s. False if (x, y) is not glass. Event "scuff". */
      scuff(x, y) {
        return XT.scuff(x, y);
      },
      /** Our gun on side 0 (left) or 1 (right) fires: a flash at its muzzle under the glass, and its light in the cabin. */
      muzzle(side = 0) {
        XT.muzzle(side);
      },
      /** The cutter's emitter under the nose, lit or dark. */
      emitter(on) {
        XT.emitter(on);
      },
      /** Where this ship's guns and nose emitter sit on the screen: { guns: [{x, y}, {x, y}], nose: {x, y} }. Start tracers there. */
      mounts() {
        return XT.mounts();
      },
      /** Mending in hand: [{ module (or x, y), t, need, live }]. A bar on each instrument (bright while live, dim when put down),
       *  the welder at the live one; { brackets: true } also marks every broken instrument and fire with blinking brackets. */
      setWork(list, opts) {
        XT.setWork(list, opts);
      },
      /** The repair rig: { x, y, spark, stowed } puts its torch at (x, y) (spark > 0 = welding), null hides the arm; the rail stays once used. */
      rig(r) {
        XT.rig(r);
      },
      /** Run n repair stages (stops early when nothing is left). Returns how many ran. */
      repairStages(n = 1) {
        let k = 0;
        for (; k < n && damaged(); k++) repair();
        return k;
      },
      /** Blow out a pane (index), or the largest intact one. */
      blowout(p, o2) {
        blowout(p, !!(o2 && o2.now));
      },
      /** Which way is down in the cabin: [x, y] in screen pixels (any length; nothing, or [0, 1], is upright). A walker on
       *  her side passes where the ground is: wires hang that way, sparks, debris and foam fall that way, drips run that
       *  way, flames, embers and smoke lean away from it. Upright it changes nothing: the same pixels as before. */
      setDown(v) {
        const x = v && +v[0] || 0, y = v ? +v[1] : 1, l = Math.hypot(x, y);
        DN = l > 1e-6 ? [x / l, y / l] : [0, 1];
        TILT = Math.abs(DN[0]) > 1e-3 || DN[1] < 0;
        if (!TILT) DN = [0, 1];
      },
      /** The way that is down now: [x, y], a unit vector. */
      get down() {
        return DN.slice();
      },
      /** Bring wires down from the ceiling (optionally near column x). */
      dropWires(x) {
        dropWires(x);
      },
      /** One repair stage: fires, fluids, panes, crazing, marks and instruments, burns. */
      repair() {
        repair();
      },
      /** Repair everything at once. */
      repairAll() {
        for (let k = 0; k < 40 && damaged(); k++) repair();
      },
      /** The lasting damage as plain JSON (about 10-40 KB when badly hurt); load() it into any cockpit to get it back. */
      save() {
        return save();
      },
      /** Restore a save (switches to its ship). Resolves when that ship's art is ready. */
      load(d) {
        return load(d);
      },
      /** Clear all damage. */
      reset() {
        HB.clear();
        reset();
      },
      /** The end of the ship. o.kind: "core", "chain", "shear", "impact" or "hulk" (otherwise one is picked from the seed); o.x, o.y: where it starts.
       *  o.outside false: a game with its own world behind the glass. Nothing of hers is drawn outside the cockpit (parts, blasts,
       *  pelts flying at us) and she does not roll (roll stays 0); the events still come so the game can make them happen.
       *  Plays out by itself over 4.8 to 7 s and ends at full black: events annihilate, explosion, pop, ring, eject, pelt, burst, breach, powerdown, breakup, dark, gone.
       *  The view stays black until reset(). Returns the kind. */
      annihilate(o2) {
        HB.clear();
        return AN.start(typeof o2 === "string" ? { kind: o2 } : o2 || {});
      },
      /** A blast from the explosion kit, for the game: recipe (RECIPE_NAMES), at view (x, y); o: { R (8 to 64), flav (FLAVOURS), outside (true: just outside the glass, behind the frame), dir (radians), delay (frames) }. Not during a death. Returns false when it was not made. */
      blast(recipe, x, y, o2 = {}) {
        if (AN.active || HB.count >= HB_MAX + 4) return false;
        HB.add(recipe, x, y, { R: o2.R, flav: o2.flav, dir: o2.dir, delay: o2.delay, layer: o2.outside ? "out" : "in", quiet: true });
        return true;
      },
      /** How many kit blasts from hits (and blast()) are playing. */
      get blasts() {
        return HB.count;
      },
      /** null, or the end under way: { kind, stage ("meltdown", "breakup", "dark", "gone"), seconds, parts, pieces, fade }. */
      get annihilation() {
        return AN.state;
      },
      /** How far she has tumbled (radians) as she goes: the cockpit holds still and the world outside turns the other way.
       *  A game drawing its own world behind the glass turns it by -roll about the middle of the view. 0 otherwise. */
      get roll() {
        return AN.roll;
      },
      /** Hull, energy (0..1) and power (bool). Hull drops past 50% and 25% bring the ceiling down. */
      set(st) {
        if (st.energy != null) ext.energy = st.energy;
        if (st.power != null) {
          QUICK = !!st.quick;
          ext.power = !!st.power;
        }
        if (st.hull != null) setHull(st.hull);
      },
      /** Instrument readings from the game (0..1 unless noted): engine, weapon, cooling, beam, cargo (array per bay), heading (degrees), roll (radians), pitch (pixels). Missing ones run the demo motion. */
      setReadings(r) {
        const c = R.caution, l = R.lamps;
        R = { ...R, ...r };
        if (r.caution) R.caution = { ...c, ...r.caution };
        if (r.lamps) R.lamps = { ...l, ...r.lamps };
      },
      /** Fit / unfit modules and set their conditions: { scanner: "new", weapon: "destroyed", cargo: null }. replace = the map is the whole fit. */
      setModules(map, replace = false) {
        setModules(map, replace);
      },
      /** Replace the screen pictures: { radar, target, ownship, weapons }(ctx, w, h, info), each at its screenRects() size. */
      setScreens(s) {
        screens = s || {};
      },
      /** The hit areas of the controls, [{ id, kind, x, y, w, h, n?, notchY?, cx?, cy? }]. */
      controls() {
        return KB ? KB.ctl.map((c) => ({ ...c, ...c.notchY ? { notchY: c.notchY.slice() } : {} })) : [];
      },
      /** How the controls look (the engine animates them there): master, masterGuard, arm, armGuard, pause, refit, repair 0/1; selector 0..3; range 0/1; throttle 0..3; stick -1..1; refitLamp, repairLamp 0 off, 1 lit, 2 blink (null = follow the switch). */
      setControls(p) {
        setControls(p);
      },
      /** Where each screen sits, [{ id, x, y, w, h, round? }]; painters given to setScreens draw at that size, 1:1. */
      screenRects() {
        return KB ? KB.scr.map((r) => ({ ...r })) : [];
      },
      /** True while the boot sequence runs (power coming on). */
      get booting() {
        return !!BOOT;
      },
      /** The hull, 0..1. */
      get hull() {
        return S.hull;
      },
      /** Is the cockpit powered (power on, energy left, a working power core)? */
      get online() {
        return online();
      },
      /** A read-only summary of the damage. */
      get state() {
        return { hull: S.hull, air: S.air, smoke: S.smoke, fires: S.fires.length, blown: [...S.blown], cracking: S.failing.map((f) => f.p), crazed: [...S.crazed], marks: S.marks.length, wires: S.drops.length, damaged: damaged(), fitted: [...FITTED], instruments: INST.filter((i) => i.mod && i.t !== "switches").map((i) => ({ module: i.mod, type: i.t, level: i.dmg })) };
      },
      /** Listen for "crack" {pane, x, y, seconds}, "blowout" {pane, force, x, y}, "instrument" {module, level, condition}, "wires" {x, y}. Returns an unsubscribe function. */
      on(ev, fn) {
        (listeners[ev] || (listeners[ev] = [])).push(fn);
        return () => {
          listeners[ev] = listeners[ev].filter((f) => f !== fn);
        };
      },
      /** Where is (x, y)? "glass", "frame", "console" or "outside". */
      at(x, y) {
        return consoleAt(x, y) ? "console" : glassAt(x, y) ? "glass" : frameAt(x, y) ? "frame" : "outside";
      },
      /** Lab and test access to the internals; not a stable API. */
      _internals: { get INST() {
        return INST;
      }, get KB() {
        return KB;
      }, get CA() {
        return CA;
      }, kit, glassOf, podOver, ceilingAnchor, consoleAt, get S() {
        return S;
      }, get frame() {
        return frame;
      }, get SOLID() {
        return SOLID;
      }, get pane() {
        return pane;
      }, get P() {
        return P;
      }, get flash() {
        return S.flash;
      }, get kick() {
        return S.kick;
      }, AN_parts: () => AN._parts, AN_pieces: () => AN._pieces }
    };
    return api;
  }

  // src/popout.js
  var LV2 = [-0.55, -0.83];
  var INSET = 4;
  var OUT = 4;
  var SHADOW = 3;
  var hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var dz5 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var pick2 = (r, t, x, y) => {
    t = Math.max(0, Math.min(1, t)) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz5(x, y) < t - b ? 1 : 0))];
  };
  function createPopout(o = {}) {
    const env = o.env || { createCanvas: (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    } };
    let ship = KIT_STYLE[o.ship] ? o.ship : "cockpit6", n = 0;
    const cache = /* @__PURE__ */ new Map(), scratch = env.createCanvas(W, H), sx = scratch.getContext("2d");
    const pal = () => {
      const K = KIT_STYLE[ship], Hh = K.H.map(hex2), M = [Hh[0], Hh[2], Hh[3], Hh[4], Hh[5], Hh[6], hex2(K.FR[3])];
      return { K, H: Hh, B: K.body === "M" ? M : K[K.body].map(hex2), S: K.S.map(hex2) };
    };
    function casing(iw, ih) {
      const w = iw + OUT * 2, h = ih + OUT * 2, key = ship + ":" + w + "x" + h;
      if (cache.has(key)) return cache.get(key);
      const P = pal(), cw = w + SHADOW, ch = h + SHADOW, c = env.createCanvas(cw, ch), x = c.getContext("2d"), im = x.getImageData(0, 0, cw, ch), d = im.data;
      const set = (px, py, col) => {
        if (px < 0 || py < 0 || px >= cw || py >= ch) return;
        const k = (py * cw + px) * 4;
        d[k] = col[0];
        d[k + 1] = col[1];
        d[k + 2] = col[2];
        d[k + 3] = 255;
      };
      const r = 4, sd = (px, py) => {
        const qx = Math.abs(px + 0.5 - w / 2) - w / 2 + r, qy = Math.abs(py + 0.5 - h / 2) - h / 2 + r;
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      };
      const G = OUT + INSET, scr = (px, py) => px >= G && px < w - G && py >= G && py < h - G;
      for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) {
        if (sd(px, py) <= 0) continue;
        if (sd(px - SHADOW + 1, py - SHADOW + 1) <= 0 && dz5(px, py) < 0.6) set(px, py, P.H[0]);
      }
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const s = sd(px, py);
        if (s > 0) continue;
        const nx = sd(px + 1, py) - sd(px - 1, py), ny = sd(px, py + 1) - sd(px, py - 1), l = Math.hypot(nx, ny) || 1, lit = -(nx / l * LV2[0] + ny / l * LV2[1]);
        if (s > -1.2) set(px, py, P.H[0]);
        else if (s > -3.2) set(px, py, P.B[lit > 0.35 ? 6 : lit > -0.35 ? 4 : 2]);
        else if (scr(px, py)) set(px, py, [4, 6, 10]);
        else if (scr(px - 1, py - 1) || scr(px + 1, py + 1) || scr(px - 1, py + 1) || scr(px + 1, py - 1)) set(px, py, px < G + 1 || py < G + 1 ? P.H[0] : P.B[5]);
        else set(px, py, pick2(P.B.slice(2, 6), 0.62 - py / (h * 3) - px / (w * 7), px, py));
      }
      const bolt = (bx, by) => {
        if (P.K.bolt === "rivet") {
          set(bx, by, P.B[6]);
          set(bx + 1, by + 1, P.H[0]);
          set(bx + 1, by, P.B[3]);
          set(bx, by + 1, P.B[3]);
          return;
        }
        set(bx - 1, by - 1, P.S[5]);
        set(bx, by - 1, P.S[4]);
        set(bx + 1, by - 1, P.S[3]);
        set(bx - 1, by, P.S[4]);
        set(bx, by, P.S[2]);
        set(bx + 1, by, P.S[2]);
        set(bx - 1, by + 1, P.S[3]);
        set(bx, by + 1, P.S[2]);
        set(bx + 1, by + 1, P.S[1]);
        set(bx + 2, by + 2, P.H[0]);
      };
      for (const [bx, by] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) bolt(bx, by);
      x.putImageData(im, 0, 0);
      const out = { c, w, h };
      cache.set(key, out);
      return out;
    }
    const A = {
      get ship() {
        return ship;
      },
      setShip(k) {
        if (KIT_STYLE[k]) ship = k;
      },
      /** The glass of a monitor placed at { x, y, w, h }: where the game paints its picture. */
      screen(r) {
        return { x: r.x + INSET, y: r.y + INSET, w: r.w - INSET * 2, h: r.h - INSET * 2 };
      },
      /**
       * Draw a monitor. m: { x, y, w, h, from: "left" | "right" | "top", open: 0..1, content } where content is a 400x300
       * canvas holding the picture at the screen's own place (screen(m)); open 0 = stowed, 1 = facing us.
       */
      draw(ctx, m) {
        n++;
        const u = Math.max(0, Math.min(1, m.open));
        if (u <= 0) return;
        const e = 1 - (1 - u) ** 3, P = pal(), cs = casing(m.w, m.h), s = A.screen(m), was = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const X0 = m.x - OUT, Y0 = m.y - OUT, MW = m.w + OUT * 2 + SHADOW, MH = m.h + OUT * 2 + SHADOW;
        sx.clearRect(0, 0, W, H);
        sx.drawImage(cs.c, X0, Y0);
        if (m.content) sx.drawImage(m.content, s.x, s.y, s.w, s.h, s.x, s.y, s.w, s.h);
        if (o.glare !== false) sx.fillStyle = "#cfe0f0";
        if (o.glare !== false) for (let k = 0; k < s.h * 0.6; k++) for (let j = 0; j < 4; j++) {
          const gx = s.x + s.w - 18 - k + j, gy = s.y + k;
          if (gx > s.x && dz5(gx, gy) < (j === 1 || j === 2 ? 0.2 : 0.08)) sx.fillRect(gx, gy, 1, 1);
        }
        sx.fillStyle = n >> 4 & 1 ? "#7dffa0" : "#1f5a34";
        sx.fillRect(m.x + m.w - 10, m.y + m.h + 1, 3, 1);
        const arm = (x, y, w, h, upright) => {
          ctx.fillStyle = css3(P.H[0]);
          ctx.fillRect(x, y, w, h);
          for (let j = 1; j < (upright ? w : h) - 1; j++) {
            ctx.fillStyle = css3(P.S[j === 1 ? 6 : j === 2 ? 4 : 2]);
            if (upright) ctx.fillRect(x + j, y, 1, h - 1);
            else ctx.fillRect(x, y + j, w - 1, 1);
          }
        };
        if (m.from === "top") {
          const dh = Math.max(1, Math.round((MH - SHADOW) * e));
          arm(m.x + 24, 0, 6, Y0 + 4, true);
          arm(m.x + m.w - 30, 0, 6, Y0 + 4, true);
          ctx.drawImage(scratch, X0, Y0, MW, MH, X0, Y0, MW, Math.max(1, Math.round(MH * e)));
          dark(ctx, X0, Y0, MW - SHADOW, dh, e);
        } else {
          const left = m.from !== "right", dw = Math.max(1, Math.round((MW - SHADOW) * e)), dx = left ? X0 : X0 + MW - SHADOW - dw;
          if (left) {
            arm(0, m.y + 16, X0 + 4, 7, false);
            arm(0, m.y + m.h - 24, X0 + 4, 7, false);
          } else {
            const ax = X0 + MW - SHADOW - 4;
            arm(ax, m.y + 16, W - ax, 7, false);
            arm(ax, m.y + m.h - 24, W - ax, 7, false);
          }
          ctx.drawImage(scratch, X0, Y0, MW, MH, dx, Y0, Math.max(1, Math.round(MW * e)), MH);
          dark(ctx, dx, Y0, dw, MH - SHADOW, e);
        }
        ctx.imageSmoothingEnabled = was;
      }
    };
    return A;
  }
  var css3 = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
  function dark(ctx, x, y, w, h, e) {
    if (e >= 1) return;
    const a = (1 - e) * 0.8;
    ctx.fillStyle = "#03030a";
    for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) if (dz5(px, py) < a) ctx.fillRect(px, py, 1, 1);
  }
  return __toCommonJS(index_exports);
})();
