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
    DOCK_PLACE: () => DOCK_PLACE,
    DOOR_EVENTS: () => DOOR_EVENTS,
    ENTRY: () => ENTRY,
    ENTRY_BUTTONS: () => ENTRY_BUTTONS,
    ENTRY_TIMES: () => ENTRY_TIMES,
    FACTIONS: () => FACTIONS,
    FACTION_ALIAS: () => FACTION_ALIAS,
    FLAVOURS: () => FLAVOURS,
    FLUID_VARIANTS: () => FLUID_VARIANTS,
    FUELS: () => FUELS,
    KIT: () => KIT,
    MARK_VARIANTS: () => MARK_VARIANTS,
    MODULES: () => MODULES,
    MODULE_FUEL: () => MODULE_FUEL,
    MODULE_LABELS: () => MODULE_LABELS,
    PLACES: () => PLACES,
    RADII: () => RADII,
    RECIPE_NAMES: () => RECIPE_NAMES,
    ROLES: () => ROLES,
    SCENE_TIMES: () => SCENE_TIMES,
    SHIPS: () => SHIPS,
    SHIP_IDS: () => SHIP_IDS,
    SHIP_TYPES: () => SHIP_TYPES,
    UNIVERSE: () => UNIVERSE,
    UNIVERSE_VERSION: () => VERSION,
    WEAPONS: () => WEAPONS,
    createBlasts: () => createBlasts,
    createCockpit: () => createCockpit,
    createEntry: () => createEntry,
    createPopout: () => createPopout,
    decksIn: () => decksIn,
    factionId: () => factionId,
    factionOf: () => factionOf,
    placesOf: () => placesOf,
    regionOf: () => regionOf,
    shipOf: () => shipOf,
    upper: () => upper,
    whereIs: () => whereIs
  });

  // src/util.js
  var W = 400;
  var H = 300;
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
  var VERSION = 1;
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
  var GLASS = ["bubble", "raked", "plain", "bands", "slit", "bomber"];
  var DOORS = ["plug", "blast", "iris", "double"];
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
    cockpit5: { name: "PG-27", type: "Patrol Gunboat", trim: "luxury", hull: "aurum", len: 27.4, family: "straight", glass: "raked", door: "double", ink: "#ffd890", role: "war", maker: "corp", field: ["corp", "independent"] }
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
  var DOCK_PLACE = "hangar";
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
    const hex4 = (s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16)), c = stops.map(hex4), out = [""];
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
    ]
  };
  var ENTRY = {
    cockpit1: {
      door: "plug",
      light: "#ffb060",
      lamps: "wall",
      haz: ["#1a0e08", "#c8782c", "#f0b070"],
      bay: "BOARDING 1",
      spine: { u: [0.25, 0.53], h: 8, aft: 8, fore: 12, round: true, vents: 5 },
      intake: { u: 0.87, v: 0.72, len: 30, h: 9 },
      top: [[0, 112], [0.06, 96], [0.3, 86], [0.62, 84], [0.8, 92], [0.92, 108], [1, 132]],
      bot: [[0, 158], [0.08, 172], [0.7, 176], [0.88, 168], [0.97, 152], [1, 140]],
      panes: [[[0.8, 0.1], [0.9, 0.18], [0.96, 0.44], [0.82, 0.46]], [[0.72, 0.12], [0.77, 0.11], [0.77, 0.4], [0.72, 0.4]]],
      parts: [{ c: "FR", p: [[0.03, 0.05], [0.09, -0.42], [0.17, -0.42], [0.21, 0.02]] }]
    },
    cockpit6: {
      door: "blast",
      light: "#cfe6ff",
      lamps: "strip",
      haz: ["#1a1206", "#d89a1c", "#f2c040"],
      bay: "AIRLOCK 2",
      spine: { u: [0.07, 0.27], h: 8, aft: 3, fore: 3, vents: 6 },
      intake: { u: 0.85, v: 0.74, len: 32, h: 10 },
      top: [[0, 96], [0.03, 84], [0.72, 82], [0.82, 86], [0.95, 104], [1, 118]],
      bot: [[0, 182], [0.86, 182], [0.95, 170], [1, 150]],
      panes: [[[0.8, 0.08], [0.86, 0.08], [0.88, 0.24], [0.86, 0.4], [0.8, 0.4], [0.78, 0.24]], [[0.89, 0.14], [0.93, 0.2], [0.95, 0.34], [0.93, 0.46], [0.89, 0.42], [0.9, 0.28]], [[0.68, 0.16], [0.73, 0.16], [0.73, 0.38], [0.68, 0.38]]],
      parts: [{ c: "S", p: [[0.06, 0.96], [0.5, 0.96], [0.48, 1.3], [0.08, 1.3]] }, { c: "S", p: [[0.29, 0.02], [0.3, -0.55], [0.315, -0.55], [0.325, 0.02]] }, { c: "S", p: [[0.5, 0.02], [0.52, -0.12], [0.66, -0.12], [0.68, 0.02]] }]
    },
    cockpit4: {
      door: "iris",
      light: "#ff5a40",
      lamps: "work",
      haz: ["#140606", "#b8281c", "#e85040"],
      bay: "HATCH 7",
      spine: { u: [0.08, 0.28], h: 8, aft: 22, fore: 2, vents: 4 },
      intake: { u: 0.8, v: 0.66, len: 30, h: 9 },
      top: [[0, 108], [0.1, 98], [0.55, 96], [0.7, 100], [0.97, 138], [1, 142]],
      bot: [[0, 176], [0.55, 182], [0.9, 160], [1, 148]],
      panes: [[[0.74, 0.1], [0.92, 0.36], [0.92, 0.44], [0.74, 0.32]], [[0.66, 0.08], [0.72, 0.08], [0.72, 0.18], [0.66, 0.18]]],
      parts: [{ c: "H", p: [[0.28, 0.02], [0.31, -0.3], [0.46, -0.3], [0.49, 0.02]] }, { c: "S", p: [[0.44, -0.2], [0.66, -0.22], [0.66, -0.16], [0.44, -0.12]] }, { c: "H", armour: true, p: [[0, 0.72], [1, 0.72], [1, 1.02], [0, 1.02]] }]
    },
    cockpit5: {
      door: "double",
      light: "#ffd890",
      lamps: "sconce",
      haz: ["#140f06", "#a8822c", "#f4dc90"],
      bay: "SALON",
      spine: { u: [0.24, 0.5], h: 6, aft: 14, fore: 18, round: true, vents: 3 },
      intake: { u: 0.88, v: 0.66, len: 26, h: 7 },
      top: [[0, 124], [0.1, 112], [0.6, 106], [0.82, 110], [1, 136]],
      bot: [[0, 150], [0.2, 160], [0.78, 158], [1, 140]],
      panes: [[[0.84, 0.08], [0.93, 0.14], [0.98, 0.44], [0.86, 0.46]], [[0.56, 0.04], [0.62, 0.04], [0.62, 0.14], [0.56, 0.14]], [[0.65, 0.04], [0.71, 0.04], [0.71, 0.14], [0.65, 0.14]], [[0.74, 0.05], [0.79, 0.06], [0.79, 0.16], [0.74, 0.16]]],
      parts: [{ c: "FR", p: [[0, 0.1], [0.05, -1], [0.13, -1], [0.2, 0.05]] }, { c: "S", p: [[0.3, 0.8], [0.56, 0.8], [0.44, 1.9], [0.22, 1.9]] }]
    }
  };

  // src/assets.js
  var SHIP_DATA = { "cockpit1": { "rle": "-1:27,2:77,-1:189,3:76,-1:57,2:79,-1:187,3:78,-1:55,2:81,-1:185,3:80,-1:53,2:84,-1:181,3:83,-1:51,2:86,-1:179,3:85,-1:49,2:88,-1:177,3:87,-1:46,2:91,-1:174,3:90,-1:44,2:93,-1:172,3:92,-1:42,2:95,-1:170,3:94,-1:40,2:97,-1:168,3:96,-1:38,2:99,-1:167,3:97,-1:36,2:101,-1:166,3:98,-1:34,2:103,-1:165,3:99,-1:32,2:104,-1:165,3:100,-1:31,2:104,-1:165,3:101,-1:29,2:105,-1:165,3:102,-1:27,2:106,-1:165,3:103,-1:26,2:106,-1:165,3:104,-1:24,2:106,-1:166,3:105,-1:22,2:107,-1:167,3:105,-1:21,2:107,-1:167,3:106,-1:19,2:108,-1:167,3:107,-1:17,2:109,-1:168,3:107,-1:16,2:108,-1:169,3:108,-1:14,2:109,-1:170,3:107,-1:13,2:109,-1:172,3:107,-1:12,2:109,-1:173,3:107,-1:10,2:109,-1:174,3:108,-1:8,2:109,-1:176,3:108,-1:7,2:108,-1:178,3:108,-1:5,2:108,-1:181,3:107,-1:3,2:108,-1:183,3:106,-1:2,2:108,-1:185,3:106,-1:1,2:107,-1:187,3:106,2:106,-1:40,0:106,-1:43,3:105,2:105,-1:39,0:110,-1:42,3:104,2:104,-1:39,0:112,-1:43,3:102,2:102,-1:39,0:116,-1:42,3:101,2:101,-1:39,0:119,-1:41,3:100,2:100,-1:38,0:123,-1:40,3:99,2:99,-1:38,0:126,-1:39,3:98,2:98,-1:37,0:130,-1:38,3:97,2:97,-1:37,0:132,-1:38,3:96,2:96,-1:36,0:135,-1:39,3:94,2:94,-1:37,0:137,-1:39,3:93,2:93,-1:36,0:141,-1:38,3:92,2:92,-1:36,0:143,-1:38,3:91,2:91,-1:36,0:145,-1:38,3:87,-1:3,2:90,-1:36,0:147,-1:38,3:83,-1:6,2:89,-1:35,0:150,-1:39,3:79,-1:8,2:88,-1:35,0:153,-1:38,3:75,-1:11,2:86,-1:36,0:155,-1:38,3:71,-1:14,2:85,-1:36,0:157,-1:38,3:67,-1:17,2:84,-1:36,0:159,-1:38,3:64,-1:19,2:83,-1:36,0:161,-1:38,3:60,-1:24,2:80,-1:36,0:164,-1:38,3:55,-1:30,2:76,-1:35,0:167,-1:38,3:51,-1:35,2:73,-1:35,0:169,-1:38,3:48,-1:39,2:69,-1:36,0:171,-1:39,3:43,-1:45,2:65,-1:36,0:173,-1:39,3:39,-1:50,2:62,-1:36,0:175,-1:40,3:34,-1:56,2:58,-1:36,0:177,-1:41,3:29,-1:61,2:55,-1:36,0:179,-1:42,3:25,-1:66,2:51,-1:36,0:181,-1:43,3:20,-1:71,2:48,-1:36,0:183,-1:44,3:15,-1:77,2:43,-1:37,0:185,-1:47,3:8,-1:82,2:40,-1:37,0:187,-1:139,2:35,-1:38,0:189,-1:140,2:31,-1:39,0:191,-1:142,2:26,-1:41,0:192,-1:143,2:22,-1:42,0:194,-1:145,2:16,-1:44,0:196,-1:147,2:11,-1:45,0:197,-1:150,2:5,-1:47,0:199,-1:201,0:200,-1:199,0:202,-1:197,0:204,-1:195,0:205,-1:194,0:207,-1:193,0:208,-1:191,0:210,-1:189,0:211,-1:188,0:213,-1:187,0:214,-1:93,1:4,-1:88,0:216,-1:92,1:8,-1:83,0:218,-1:91,1:12,-1:79,0:218,-1:91,1:16,-1:74,0:220,-1:90,1:21,-1:68,0:222,-1:89,1:25,-1:64,0:223,-1:88,1:29,-1:59,0:224,-1:88,1:33,-1:54,0:226,-1:87,1:34,-1:52,0:227,-1:87,1:35,-1:51,0:228,-1:86,1:36,-1:49,0:229,-1:86,1:37,-1:47,0:231,-1:85,1:37,-1:47,0:231,-1:85,1:38,-1:45,0:233,-1:84,1:39,-1:44,0:233,-1:84,1:40,-1:43,0:234,-1:83,1:40,-1:42,0:235,-1:83,1:41,-1:41,0:236,-1:82,1:41,-1:41,0:236,-1:82,1:42,-1:39,0:238,-1:81,1:42,-1:39,0:238,-1:81,1:43,-1:37,0:240,-1:80,1:43,-1:37,0:240,-1:72,4:8,1:44,-1:36,0:240,-1:64,4:16,1:44,-1:35,0:242,-1:53,4:26,1:44,-1:35,0:242,-1:43,4:36,1:45,-1:34,0:242,-1:40,4:39,1:45,-1:33,0:243,-1:39,4:40,1:46,-1:32,0:243,-1:39,4:40,1:46,-1:31,0:244,-1:38,4:41,1:46,-1:31,0:244,-1:38,4:41,1:47,-1:30,0:244,-1:37,4:42,1:47,-1:30,0:244,-1:37,4:42,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:36,4:43,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:30,0:244,-1:35,4:44,1:47,-1:31,0:242,-1:36,4:44,1:47,-1:31,0:242,-1:36,4:44,1:47,-1:32,0:240,-1:37,4:44,1:47,-1:32,0:240,-1:37,4:44,1:47,-1:33,0:238,-1:38,4:44,1:47,-1:33,0:238,-1:38,4:44,1:47,-1:33,0:237,-1:39,4:44,1:47,-1:34,0:236,-1:39,4:44,1:47,-1:34,0:235,-1:40,4:44,1:47,-1:35,0:234,-1:40,4:44,1:47,-1:35,0:233,-1:41,4:44,1:47,-1:36,0:232,-1:41,4:44,1:47,-1:36,0:231,-1:43,4:43,1:47,-1:37,0:230,-1:43,4:43,1:47,-1:37,0:229,-1:44,4:43,1:47,-1:38,0:227,-1:45,4:43,1:46,-1:39,0:226,-1:46,4:43,1:46,-1:40,0:224,-1:47,4:43,1:45,-1:42,0:222,-1:48,4:43,1:45,-1:43,0:221,-1:49,4:42,1:44,-1:45,0:219,-1:50,4:42,1:44,-1:46,0:217,-1:51,4:42,1:43,-1:48,0:215,-1:53,4:41,1:43,-1:48,0:214,-1:54,4:41,1:42,-1:50,0:212,-1:56,4:40,1:42,-1:51,0:211,-1:56,4:40,1:41,-1:53,0:209,-1:58,4:39,1:40,-1:55,0:207,-1:59,4:39,1:40,-1:56,0:205,-1:61,4:38,1:39,-1:58,0:203,-1:62,4:38,1:39,-1:59,0:201,-1:64,4:37,1:38,-1:61,0:199,-1:67,4:35,1:37,-1:63,0:197,-1:72,4:31,1:36,-1:65,0:195,-1:76,4:28,1:34,-1:68,0:193,-1:81,4:24,1:32,-1:71,0:191,-1:85,4:21,1:29,-1:75,0:189,-1:90,4:17,1:26,-1:79,0:187,-1:95,4:13,1:23,-1:83,0:185,-1:99,4:10,1:20,-1:87,0:183,-1:104,4:6,1:17,-1:91,0:181,-1:108,4:3,1:15,-1:94,0:180,-1:111,1:12,-1:98,0:178,-1:112,1:9,-1:102,0:176,-1:113,1:6,-1:106,0:174,-1:114,1:3,-1:110,0:172,-1:229,0:170,-1:231,0:167,-1:234,0:165,-1:236,0:163,-1:238,0:161,-1:240,0:159,-1:242,0:156,-1:245,0:154,-1:247,0:152,-1:249,0:150,-1:251,0:148,-1:253,0:146,-1:255,0:143,-1:259,0:139,-1:264,0:33,-1:69,0:31,-1:270,0:29,-1:71,0:28,-1:274,0:27,-1:71,0:26,-1:279,0:24,-1:71,0:24,-1:284,0:20,-1:72,0:21,-1:289,0:18,-1:72,0:19,-1:294,0:15,-1:72,0:17,-1:299,0:12,-1:72,0:14,-1:306,0:8,-1:72,0:8,-1:318,0:2,-1:13038", "panes": [{ "cx": 199, "cy": 149, "area": 48167 }, { "cx": 22, "cy": 163, "area": 6725 }, { "cx": 55, "cy": 32, "area": 6277 }, { "cx": 341, "cy": 29, "area": 5598 }, { "cx": 378, "cy": 170, "area": 5428 }] }, "cockpit6": { "rle": "-1:2399,5:1,-1:397,5:3,-1:396,5:4,-1:395,5:5,-1:394,5:6,-1:392,5:8,-1:391,5:9,-1:390,5:10,-1:389,5:11,-1:387,5:13,-1:386,5:14,6:2,-1:383,5:15,6:3,-1:381,5:16,6:4,-1:378,5:18,6:6,-1:375,5:19,6:7,-1:373,5:20,6:8,-1:371,5:21,6:10,-1:367,5:23,6:11,-1:365,5:24,6:12,-1:363,5:25,6:14,-1:360,5:26,6:15,-1:357,5:28,6:16,-1:355,5:29,6:18,-1:352,5:30,6:19,-1:350,5:31,6:21,-1:346,5:33,6:22,-1:344,5:34,6:23,-1:342,5:35,6:25,-1:338,5:37,6:26,-1:336,5:38,6:27,-1:334,5:39,6:28,-1:332,5:40,6:29,-1:331,5:40,6:26,-1:336,5:38,6:22,-1:342,5:36,6:19,-1:349,5:32,6:15,-1:356,5:29,6:11,-1:363,5:26,6:7,-1:371,5:22,6:4,-1:377,5:19,-1:384,5:16,-1:388,5:12,-1:391,5:9,-1:134,0:21,-1:95,0:14,-1:131,5:5,-1:120,0:37,-1:92,0:34,-1:115,5:2,-1:114,0:44,-1:25,0:102,-1:53,1:2,-1:113,2:6,-1:54,0:173,-1:51,1:7,-1:105,2:11,-1:53,0:173,-1:49,1:12,-1:99,2:15,-1:52,0:174,-1:47,1:17,-1:91,2:20,-1:51,0:174,-1:46,1:22,-1:83,2:26,-1:48,0:175,-1:45,1:26,-1:76,2:31,-1:47,0:176,-1:43,1:31,-1:67,2:37,-1:46,0:176,-1:42,1:36,-1:60,2:41,-1:44,0:177,-1:41,1:40,-1:54,2:46,-1:42,0:178,-1:39,1:45,-1:46,2:51,-1:41,0:178,-1:38,1:49,-1:38,2:57,-1:39,0:179,-1:37,1:53,-1:32,2:61,-1:38,0:180,-1:35,1:57,-1:24,2:67,-1:37,0:180,-1:34,1:62,-1:17,2:71,-1:36,0:180,-1:34,1:67,-1:9,2:74,-1:35,0:182,-1:32,1:72,-1:5,2:73,-1:36,0:182,-1:33,1:75,-1:1,2:73,-1:36,0:182,-1:33,1:76,2:73,-1:35,0:183,-1:33,1:76,2:73,-1:35,0:184,-1:32,1:76,2:73,-1:35,0:184,-1:33,1:75,2:72,-1:36,0:184,-1:33,1:75,2:72,-1:35,0:185,-1:33,1:75,2:72,-1:35,0:186,-1:33,1:74,2:72,-1:35,0:186,-1:33,1:74,2:72,-1:34,0:187,-1:33,1:74,2:71,-1:35,0:188,-1:32,1:74,2:71,-1:35,0:188,-1:33,1:73,2:71,-1:35,0:188,-1:33,1:73,2:71,-1:34,0:190,-1:32,1:73,2:71,-1:34,0:190,-1:33,1:72,2:70,-1:35,0:190,-1:33,1:72,2:70,-1:34,0:192,-1:32,1:72,2:70,-1:34,0:192,-1:32,1:72,2:70,-1:34,0:193,-1:32,1:71,2:70,-1:34,0:193,-1:32,1:71,2:69,-1:34,0:194,-1:32,1:71,2:69,-1:34,0:195,-1:31,1:71,2:69,-1:34,0:195,-1:32,1:70,2:69,-1:33,0:196,-1:32,1:70,2:68,-1:34,0:197,-1:31,1:70,2:68,-1:34,0:197,-1:32,1:69,2:68,-1:34,0:197,-1:32,1:69,2:68,-1:33,0:198,-1:32,1:69,2:67,-1:34,0:199,-1:31,1:69,2:67,-1:34,0:199,-1:32,1:68,2:67,-1:33,0:200,-1:32,1:68,2:67,-1:33,0:201,-1:31,1:68,2:67,-1:33,0:201,-1:31,1:68,2:66,-1:34,0:202,-1:31,1:67,2:66,-1:33,0:203,-1:31,1:67,2:66,-1:33,0:203,-1:31,1:67,2:66,-1:33,0:204,-1:31,1:66,2:66,-1:32,0:205,-1:31,1:66,2:65,-1:33,0:205,-1:31,1:66,2:65,-1:33,0:206,-1:30,1:66,2:65,-1:32,0:207,-1:31,1:65,2:65,-1:32,0:207,-1:31,1:65,2:64,-1:33,0:208,-1:30,1:65,2:64,-1:33,0:208,-1:30,1:65,2:64,-1:32,0:209,-1:31,1:64,2:64,-1:32,0:209,-1:31,1:64,2:63,-1:33,0:210,-1:30,1:64,2:63,-1:32,0:211,-1:31,1:63,2:63,-1:32,0:211,-1:31,1:63,2:63,-1:32,0:212,-1:30,1:63,2:62,-1:33,0:212,-1:30,1:63,2:62,-1:32,0:213,-1:31,1:62,2:62,-1:32,0:214,-1:30,1:62,2:62,-1:32,0:214,-1:30,1:62,2:61,-1:32,0:215,-1:30,1:62,2:61,-1:32,0:216,-1:30,1:61,2:61,-1:32,0:216,-1:30,1:61,2:60,-1:33,0:216,-1:30,1:61,2:60,-1:32,0:218,-1:30,1:60,2:60,-1:32,0:218,-1:30,1:60,2:60,-1:32,0:218,-1:30,1:60,2:59,-1:32,0:220,-1:29,1:60,2:59,-1:32,0:220,-1:30,1:59,2:59,-1:32,0:220,-1:30,1:59,2:59,-1:32,0:221,-1:29,1:59,2:58,-1:32,0:222,-1:29,1:59,2:58,-1:32,0:222,-1:30,1:58,2:58,-1:32,0:223,-1:29,1:58,2:58,-1:31,0:224,-1:29,1:58,2:57,-1:32,0:224,-1:29,1:58,2:57,-1:32,0:225,-1:29,1:57,2:57,-1:32,0:225,-1:29,1:57,2:57,-1:31,0:226,-1:29,1:57,2:56,-1:32,0:227,-1:28,1:57,2:56,-1:32,0:227,-1:29,1:56,2:56,-1:31,0:228,-1:29,1:56,2:55,-1:32,0:228,-1:29,1:56,2:55,-1:32,0:229,-1:29,1:55,2:55,-1:31,0:230,-1:29,1:55,2:55,-1:31,0:230,-1:29,1:55,2:54,-1:32,0:231,-1:28,1:55,2:54,-1:32,0:231,-1:29,1:54,2:54,-1:31,0:232,-1:29,1:54,2:54,-1:31,0:233,-1:28,1:54,2:53,-1:32,0:233,-1:28,1:54,2:53,-1:31,0:234,-1:29,1:53,2:53,-1:31,0:235,-1:28,1:53,2:52,-1:32,0:235,-1:28,1:53,2:52,-1:32,0:235,-1:29,1:52,2:49,-1:34,0:236,-1:31,1:50,2:46,-1:37,0:236,-1:35,1:46,2:40,-1:43,0:237,-1:39,1:41,2:35,-1:47,0:238,-1:44,1:36,2:29,-1:53,0:238,-1:49,1:31,2:24,-1:58,0:239,-1:53,1:26,2:18,-1:64,0:239,-1:58,1:21,2:12,-1:69,0:240,-1:63,1:16,2:7,-1:74,0:240,-1:68,1:11,2:1,-1:80,0:240,-1:73,1:6,-1:81,0:239,-1:79,1:1,-1:81,0:239,-1:162,0:238,-1:162,0:238,-1:163,0:237,-1:163,0:237,-1:163,0:236,-1:165,0:235,-1:165,0:235,-1:166,0:233,-1:167,0:233,-1:168,0:232,-1:168,0:231,-1:169,0:231,-1:137,3:5,-1:28,0:229,-1:27,4:3,-1:102,3:11,-1:28,0:229,-1:26,4:7,-1:93,3:18,-1:28,0:227,-1:26,4:13,-1:82,3:24,-1:28,0:227,-1:25,4:19,-1:71,3:31,-1:28,0:226,-1:25,4:23,-1:62,3:36,-1:28,0:225,-1:25,4:28,-1:52,3:42,-1:28,0:225,-1:25,4:32,-1:43,3:48,-1:28,0:224,-1:25,4:36,-1:35,3:52,-1:28,0:223,-1:25,4:41,-1:26,3:58,-1:28,0:222,-1:25,4:44,-1:18,3:63,-1:28,0:221,-1:25,4:49,-1:14,3:64,-1:28,0:220,-1:24,4:55,-1:9,3:64,-1:28,0:219,-1:25,4:60,-1:4,3:65,-1:27,0:219,-1:24,4:65,3:65,-1:28,0:217,-1:25,4:65,3:66,-1:27,0:217,-1:24,4:66,3:66,-1:28,0:215,-1:25,4:66,3:66,-1:28,0:215,-1:24,4:67,3:67,-1:27,0:215,-1:24,4:67,3:67,-1:28,0:213,-1:24,4:68,3:68,-1:27,0:213,-1:24,4:68,3:68,-1:28,0:211,-1:24,4:69,3:69,-1:27,0:211,-1:24,4:69,3:69,-1:27,0:210,-1:25,4:69,3:70,-1:27,0:209,-1:24,4:70,3:70,-1:27,0:208,-1:25,4:70,3:70,-1:28,0:207,-1:24,4:71,3:71,-1:27,0:207,-1:24,4:71,3:71,-1:27,0:206,-1:24,4:72,3:72,-1:27,0:205,-1:24,4:72,3:72,-1:27,0:204,-1:24,4:73,3:73,-1:27,0:203,-1:24,4:73,3:73,-1:27,0:202,-1:24,4:74,3:74,-1:26,0:202,-1:24,4:74,3:74,-1:27,0:200,-1:24,4:75,3:75,-1:26,0:200,-1:24,4:75,3:75,-1:27,0:198,-1:24,4:76,3:75,-1:27,0:198,-1:24,4:76,3:76,-1:26,0:198,-1:23,4:77,3:76,-1:27,0:196,-1:24,4:77,3:77,-1:26,0:196,-1:23,4:78,3:77,-1:26,0:195,-1:24,4:78,3:78,-1:26,0:194,-1:23,4:79,3:78,-1:26,0:193,-1:24,4:79,3:79,-1:26,0:192,-1:23,4:80,3:79,-1:26,0:191,-1:24,4:80,3:79,-1:27,0:190,-1:23,4:81,3:80,-1:26,0:189,-1:24,4:81,3:80,-1:27,0:188,-1:23,4:82,3:81,-1:27,0:187,-1:23,4:82,3:81,-1:27,0:186,-1:23,4:83,3:82,-1:27,0:185,-1:23,4:83,3:82,-1:27,0:184,-1:24,4:83,3:83,-1:27,0:183,-1:23,4:84,3:83,-1:27,0:182,-1:24,4:84,3:84,-1:27,0:181,-1:23,4:85,3:84,-1:27,0:180,-1:24,4:85,3:84,-1:27,0:180,-1:23,4:86,3:85,-1:27,0:179,-1:23,4:86,3:85,-1:28,0:177,-1:23,4:87,3:86,-1:27,0:177,-1:23,4:87,3:86,-1:28,0:175,-1:24,4:87,3:87,-1:28,0:173,-1:24,4:88,3:87,-1:29,0:171,-1:25,4:88,3:88,-1:29,0:169,-1:26,4:88,3:88,-1:30,0:167,-1:27,4:88,3:88,-1:31,0:164,-1:29,4:88,3:88,-1:34,0:159,-1:31,4:88,3:87,-1:38,0:153,-1:35,4:87,3:87,-1:42,0:146,-1:39,4:86,3:86,-1:229,4:85,3:85,-1:231,4:84,3:84,-1:237,4:79,3:82,-1:245,4:73,3:81,-1:253,4:66,3:78,-1:259,4:63,3:74,-1:266,4:60,3:72,-1:272,4:56,3:69,-1:279,4:52,3:64,-1:287,4:49,3:60,-1:295,4:45,3:55,-1:304,4:41,3:50,-1:313,4:37,3:45,-1:322,4:33,3:39,-1:331,4:30,3:35,-1:339,4:26,3:31,-1:346,4:23,3:26,-1:355,4:19,3:21,-1:364,4:15,3:16,-1:372,4:12,3:12,-1:380,4:8,3:7,-1:11993", "panes": [{ "cx": 200, "cy": 149, "area": 41062 }, { "cx": 366, "cy": 105, "area": 6607 }, { "cx": 32, "cy": 105, "area": 6520 }, { "cx": 37, "cy": 225, "area": 6084 }, { "cx": 362, "cy": 225, "area": 5802 }, { "cx": 386, "cy": 30, "area": 951 }, { "cx": 9, "cy": 32, "area": 450 }] }, "cockpit4": { "rle": "-1:804,2:87,-1:219,1:87,-1:6,2:89,-1:217,1:89,-1:4,2:91,-1:215,1:91,-1:3,2:90,-1:217,1:90,-1:3,2:89,-1:219,1:89,-1:3,2:87,-1:223,1:87,-1:3,2:86,-1:225,1:86,-1:3,2:84,-1:229,1:84,-1:3,2:83,-1:231,1:83,-1:3,2:81,-1:235,1:81,-1:3,2:80,-1:237,1:80,-1:3,2:78,-1:241,1:78,-1:3,2:77,-1:243,1:77,-1:3,2:75,-1:247,1:75,-1:3,2:74,-1:249,1:74,-1:3,2:72,-1:253,1:72,-1:3,2:71,-1:255,1:71,-1:3,2:69,-1:259,1:69,-1:3,2:68,-1:261,1:68,-1:3,2:66,-1:265,1:66,-1:3,2:65,-1:267,1:65,-1:3,2:63,-1:271,1:63,-1:3,2:62,-1:273,1:62,-1:3,2:60,-1:277,1:60,-1:3,2:59,-1:279,1:59,-1:3,2:57,-1:283,1:57,-1:3,2:56,-1:285,1:56,-1:3,2:54,-1:289,1:54,-1:3,2:53,-1:291,1:53,-1:3,2:51,-1:295,1:51,-1:3,2:50,-1:297,1:50,-1:3,2:48,-1:301,1:48,-1:3,2:47,-1:303,1:47,-1:3,2:45,-1:307,1:45,-1:3,2:44,-1:309,1:44,-1:3,2:42,-1:313,1:42,-1:3,2:41,-1:315,1:41,-1:3,2:39,-1:104,0:125,-1:90,1:39,-1:3,2:38,-1:102,0:131,-1:88,1:38,-1:3,2:36,-1:62,0:191,-1:72,1:36,-1:3,2:35,-1:61,0:196,-1:70,1:35,-1:3,2:33,-1:62,0:198,-1:71,1:33,-1:3,2:32,-1:61,0:202,-1:70,1:32,-1:3,2:30,-1:62,0:204,-1:71,1:30,-1:3,2:28,-1:61,0:209,-1:71,1:28,-1:3,2:27,-1:60,0:213,-1:70,1:27,-1:3,2:25,-1:59,0:218,-1:70,1:25,-1:3,2:23,-1:59,0:221,-1:70,1:24,-1:3,2:19,-1:61,0:225,-1:70,1:22,-1:3,2:15,-1:62,0:229,-1:71,1:20,-1:3,2:10,-1:65,0:235,-1:70,1:17,-1:4,2:6,-1:65,0:241,-1:72,1:12,-1:5,2:2,-1:66,0:247,-1:71,1:9,-1:70,0:255,-1:69,1:5,-1:68,0:265,-1:64,1:2,-1:66,0:269,-1:128,0:274,-1:124,0:278,-1:119,0:283,-1:114,0:288,-1:105,0:300,-1:96,0:310,-1:88,0:315,-1:84,0:318,-1:80,0:325,-1:73,0:331,-1:66,0:338,-1:58,0:344,-1:52,0:350,-1:45,0:358,-1:39,0:366,-1:31,0:372,-1:25,0:378,-1:20,0:382,-1:16,0:386,-1:13,0:390,-1:10,0:392,-1:7,0:394,-1:6,0:395,-1:5,0:396,-1:4,0:396,-1:4,0:397,-1:3,0:397,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:3,0:397,-1:3,0:397,-1:3,0:397,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:4,0:396,-1:5,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:394,-1:6,0:393,-1:7,0:393,-1:7,0:392,-1:8,0:391,-1:9,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:390,-1:10,0:389,-1:11,0:389,-1:11,0:389,-1:11,0:389,-1:11,0:388,-1:12,0:388,-1:12,0:387,-1:13,0:387,-1:13,0:387,-1:13,0:387,-1:13,0:387,-1:13,0:386,-1:14,0:386,-1:14,0:385,-1:15,0:385,-1:15,0:385,-1:16,0:384,-1:16,0:384,-1:16,0:383,-1:18,0:382,-1:18,0:381,-1:20,0:380,-1:20,0:380,-1:20,0:379,-1:21,0:379,-1:21,0:379,-1:22,0:378,-1:22,0:378,-1:24,0:375,-1:27,0:373,-1:30,0:369,-1:33,0:365,-1:39,0:358,-1:44,0:355,-1:47,0:352,-1:50,0:348,-1:55,0:343,-1:61,0:338,-1:65,0:334,-1:68,0:330,-1:73,0:325,-1:77,0:322,-1:80,0:319,-1:136,0:261,-1:148,0:248,-1:156,0:243,-1:159,0:239,-1:174,0:224,-1:178,0:221,-1:181,0:217,-1:185,0:16,-1:115,0:19,-1:383,0:14,-1:387,0:12,-1:389,0:10,-1:391,0:8,-1:393,0:6,-1:22121", "panes": [{ "cx": 201, "cy": 142, "area": 72342 }, { "cx": 366, "cy": 22, "area": 2928 }, { "cx": 34, "cy": 21, "area": 2892 }] }, "cockpit5": { "rle": "-1:4013,4:61,-1:253,3:61,-1:23,4:65,-1:249,3:65,-1:21,4:65,-1:249,3:65,-1:20,4:67,-1:247,3:67,-1:19,4:67,-1:247,3:67,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:66,-1:249,3:66,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:65,-1:251,3:65,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:253,3:64,-1:19,4:64,-1:25,0:203,-1:25,3:64,-1:19,4:64,-1:23,0:207,-1:23,3:64,-1:19,4:63,-1:24,0:207,-1:24,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:23,0:209,-1:23,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:63,-1:22,0:211,-1:22,3:63,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:23,0:211,-1:23,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:62,-1:22,0:213,-1:22,3:62,-1:19,4:61,-1:23,0:213,-1:23,3:61,-1:19,4:61,-1:23,0:213,-1:23,3:61,-1:19,4:60,-1:24,0:213,-1:24,3:60,-1:19,4:60,-1:24,0:213,-1:24,3:60,-1:19,4:59,-1:25,0:213,-1:25,3:59,-1:19,4:57,-1:27,0:213,-1:27,3:57,-1:19,4:52,-1:32,0:213,-1:32,3:52,-1:19,4:48,-1:35,0:215,-1:35,3:48,-1:19,4:44,-1:39,0:215,-1:39,3:44,-1:19,4:40,-1:43,0:215,-1:43,3:40,-1:19,4:35,-1:48,0:215,-1:48,3:35,-1:19,4:31,-1:52,0:215,-1:52,3:31,-1:19,4:27,-1:56,0:215,-1:56,3:27,-1:19,4:22,-1:61,0:215,-1:61,3:22,-1:19,4:18,-1:65,0:215,-1:65,3:18,-1:20,4:13,-1:69,0:215,-1:69,3:13,-1:21,4:9,-1:73,0:215,-1:73,3:9,-1:23,4:2,-1:78,0:215,-1:78,3:2,-1:104,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:183,0:217,-1:182,0:219,-1:181,0:219,-1:154,1:2,-1:25,0:219,-1:25,2:2,-1:122,1:9,-1:23,0:219,-1:23,2:9,-1:113,1:13,-1:23,0:219,-1:23,2:13,-1:104,1:19,-1:22,0:219,-1:22,2:19,-1:95,1:23,-1:22,0:219,-1:22,2:23,-1:86,1:28,-1:22,0:219,-1:22,2:28,-1:77,1:32,-1:22,0:219,-1:22,2:32,-1:69,1:36,-1:22,0:219,-1:22,2:36,-1:60,1:41,-1:22,0:219,-1:22,2:41,-1:51,1:45,-1:21,0:221,-1:21,2:45,-1:42,1:50,-1:21,0:221,-1:21,2:50,-1:33,1:54,-1:21,0:221,-1:21,2:54,-1:24,1:59,-1:21,0:221,-1:21,2:59,-1:17,1:61,-1:21,0:221,-1:21,2:61,-1:14,1:61,-1:22,0:221,-1:22,2:61,-1:13,1:61,-1:22,0:221,-1:22,2:61,-1:12,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:22,0:221,-1:22,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:21,0:223,-1:21,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:20,0:225,-1:20,2:62,-1:11,1:62,-1:19,0:227,-1:19,2:62,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:20,0:227,-1:20,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:19,0:229,-1:19,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:61,-1:18,0:231,-1:18,2:61,-1:11,1:60,-1:19,0:231,-1:19,2:60,-1:11,1:60,-1:19,0:231,-1:19,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:18,0:233,-1:18,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:17,0:235,-1:17,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:60,-1:16,0:237,-1:16,2:60,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:17,0:237,-1:17,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:59,-1:16,0:239,-1:16,2:59,-1:11,1:58,-1:17,0:239,-1:17,2:58,-1:12,1:57,-1:17,0:239,-1:17,2:57,-1:13,1:55,-1:19,0:239,-1:19,2:55,-1:15,1:27,-1:45,0:239,-1:45,2:27,-1:89,0:239,-1:160,0:241,-1:159,0:241,-1:159,0:241,-1:160,0:239,-1:161,0:239,-1:163,0:235,-1:34882", "panes": [{ "cx": 200, "cy": 128, "area": 38905 }, { "cx": 37, "cy": 150, "area": 6560 }, { "cx": 363, "cy": 150, "area": 6560 }, { "cx": 360, "cy": 40, "area": 3904 }, { "cx": 40, "cy": 40, "area": 3904 }] } };
  var ART = { "cockpit1": { "on": "data:image/png;base64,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AhARgAAEIAAREYCIYYoi8qRhivnAOrUFICICEIAABCAiAAEIQAAiIgARwxRF5ElNdLUFICICEIAABCAi6ghAAAIQEQGIGKYoIk8apggQgIgIQAACEICIqCMAceEBIiIAEcMUReQddSTd85roAAGIiABEACIiABGAiAhAADLThc8X3TBFEdlTR9LjFcMU1RaAiAhAAAIQgIioIwABCEBEBCAycuHjRT9imGL8fi6yyOd9GCfd6+mwJ010gABERAAiABERgAhARAQgassMF7686HuHKZbfz0UW+RxAvn/FMEWAAEREACIAERGACEBEBCBqyywXPl70I4Ypxu/nIot89oFSmugAAYiIAEQAIiIAEYCICEDUlpkOlDJMUUSOAsQwRYAAREQAIgAREYAIQEQEIGrLTIBsHaYIEBGAnNlEV1sAIiIAAQhAACKijgAEIAAREYDIEU30rcMUASICkDOGKZYH4KktABERgAAEIAARAQhAAAIQEQGInNlEbw1TBIgIQM4appgPrFNbACIiAAEIQAAiAhCAAAQgIgIQMUxRRJ40TDEfWKe2AEREAAIQgABEBCAAAQhARAQgYpiiiDypia62AEREAAIQgABERB0BCEAAIiIAEcMUReRJwxQBAhARAQhAAAIQEXUEIC48QEQEILLlwv98xTBFEdlTR9I9r4kOEICICEAEICICEAGIiAAEIDNd+HzRDVMUkT11JD1eMUxRbQGIiAAEIAABiIg6AhCAAEREACIjFz5e9COGKcbv5yKLfN5GwnSvp8OeNNEBAhARAYgAREQAIgAREYCoLTNc+PKi7x2mWH4/F1nkcwD5/hXDFAECEBEBiABERAAiABERgKgts1z4eNGPGKYYv5+LLPLZB0ppogMEICICEAGIiABEACIiAFFb3n3hDVMUkTMAMUwRIAAREYAIQEQEIAIQEQGI2jITIFuHKQJEBCBnNtHVFoCICEAAAhCAiKgjAAEIQEQEIHJEE33rMEWAiADkjGGK5QF4agtARAQgAAEIQEQAAhCAAEREACJnNtFbwxQBIgKQs4Yp5gPr1BaAiAhAAAIQgIgABCAAAYiIAEQMUxSRJw1TzAfWqS0AERGAAAQgABEBCEAAAhARAYgYpigiT2qiqy0AERGAAAQgABFRRwACEICICEDEMEURedIwRYAAREQAAhCAAEREHQGICw8QEQGIGKYoIu+oI+me10QHCEBEBCACEBEBiABERAACkJkufL7ohimKyJ46kh6vGKaotgBERAACEIAAREQdAQhAACIiAJGRCx8v+hHDFOP3c5FFPu/DOOleT4c9aaIDBCAiAhABiIgARAAiIgBRW2a48OVF3ztMsfx+LrLI5wDy/SuGKQIEICICEAGIiABEACIiAFFbZrnw8aIfMUwxfj8XWeSzD5TSRAcIQEQEIAIQEQGIAEREAKK2zHSglGGKInIUIIYpAgQgIgIQAYiIAEQAIiIAUVtmAmTrMEWAiADkzCa62gIQEQEIQAACEBF1BCAAAYiIAESOaKJvHaYIEBGAnDFMsTwAT20BiIgABCAAAYgIQAACEICICEDkzCZ6a5giQEQActYwxXxgndoCEBEBCEAAAhARgAAEIAAREYCIYYoi8qRhivnAOrUFICICEIAABCAiAAEIQAAiIgARwxRF5ElNdLUFICICEIAABCAi6ghAAAIQEQGIGKYoIk8apggQgIgIQAACEICIqCMAceEBIiIAEcMUReQddSTd85roAAGIiABEACIiABGAiAhAADLThc8X3TBFEdlTR9LjFcMU1RaAiAhAAAIQgIioIwABCEBEBCAycuHjRT9imGL8fi6yyOd9GCfd6+mwJ010gABERAAiABERgAhARAQgassMF7686HuHKZbfz0UW+RxAvn/FMEWAAEREACIAERGACEBEBCBqyywXPl70I4Ypxu/nIot81oFSP1/RRAcIQEQEIAIQEQGIAEREAKK2zHqglGGKIrKljvz8imGKAAGIiABEACIiABGAiAhA1JZZAdk6TBEgIp9dR357ZbSebGmiqy0AERGAAAQgABFRRwACEICICEDkiCb61mGKJSD51799xasv8owaUtaRhEdqoC/Vk5z0exGUpWGK5QF4AAGIiAAEIAABiAhAAAIQgIgIQOTMJnqJSLqYGY//qsSFFnleDclFPQHy65X0uHYT4ZphivnAOoAAREQAAhCAAEQEIAABCEBEBCBy5jDFssmVLmaJhka6yPMb6HETYb7v09ekOrJUT1rN89Zm5XxgHUAAIiIAAQhAACICEIAABCAiAhC5YphibKLXENFIF3l2A71807i0KXlPE90wRYCICEAAAhCAiAAEIAABiIgARM4aplgOQKshopEu8lkN9PJ+jx/GWRrO2sKjd2gdQAAiIgABCEAAIgIQgAAEICICEDm6id4aqFhuJtRIF/mMBnoanpju6dpBUj08NNEBAhARgAAEIAAREYAIQEQEIHLFIsiHP40MU4wXvdZEL4cqxoOlyka6qyBy7wZ6ur8TIAmPDElviOJRwxQBAhAXXAQgAAEIQEQAAhCAAEREACIjgKQLkYehHdFEj5sJ4/e2mVDkuUMUf/tK701oxKNWSzTRAQIQEYAABCAAERGACEBEBCByxkJIFyRdhHRI/eghMHmg4shQxfy9bSYUeeYQxe9fqQ1R7H0YJ2GRfj/XE8MUAQIQEYAABCAAERGACEBEBCByxjDFcgH0mui1Rnpt008GJH9vjXSR5zXQ44dkRocoxhqSAdFEBwhARAACEIAAREQAIgAREYDIVQdK9ZpfJSC9JrqDpUSe3UCPgIwOUawBYpgiQAAiAhCAAAQgIgIQAYiIAESuAmRtE703VLG20DTSRZ7ZQO+9+Tyiif7XVwACEICIAAQgAAGICEAAAhCAiAhAZBSQn6+Ui2BkE1BtcZSbCTXSRT6jgR6HKP6nklg/EhRlE31pmGJ5AJ43ogABiAhAAAIQgIgABCAAAYiIAESubKLHplc5VFEjXcQQxVg/4oFSrSZ6bTNh7ZA6NQQgIgIQgAAEICIAAQhAACKiVgBEjhymWA5AM1RRxBDFpSGKLUCWhinGehIPwLOZECAAEQEIQAACEBGAAAQgABEBCEDk6CZ6q5Heu+jp70gbFtPjb69opIvcB4+1QxTLzYO5ZmQw9jTRHSoFEICIAAQgAAGICEAAAhCAiAhAZG1jrDdMsbUYWodKjQxVTIhopIvcA49UsP98ZWmI4tKHb0pA0q+XiPQOqQMIQAAiAhCAAAQgIgABCEAAIiIAkS3D0UY3EdY2A/UuekTkV4ihiiL3wSPXij+/snaIYv66VC9i7Sg3E7aa6ZroAAGICEAAAhCAiAAEIAABiIgARNYsjnwBRoailYshLoI1Q9BS4mKsDVW0EETmwSPVhdw8z4MMMyBrhijmr629+WwNVNREBwhARAACEIAARAQgALFAACIiAJEtDfSyiOfFUNtE2Guitzb/tC5+3EyYF2N5SA1EROb4gE3GIyce5BTrRevNZguPVDOWmuhlWk10dQMgABEBCEAAAhARgAAEIAARAQhApNYgK4v40qEwvWZYq4neG6qYF2O5odBiEJlnyOqfRXp4tIav9jYRjgxTrNWRBEjtQziuJEAAIgIQgAAEICIAAQhAACICEIBokGVAchHPC2LrULRW86s1VLG2iRAiIvNsIIz3Yg+PNfUi1oz050ab6L0P45SNdFcTIAARAQhAAAIQEYAABCAAEQEIQCyQ0SGK5aKI0IwcKlW7+BARuc8AxQxIC481H7pZaqK3NiP3PoxjMyFAACICEIAABCAiAAEIQAAiAhCASKtBNrIpqBygWGuI9ZpfRyDiCopci0e5ebDcbDxaL34UKQEpG+kjw1ltJgQIQEQAAhCAAEQEIAABCEBEAAIQWdNAj4uhdThMbKCXi2GpCZazBRGNMZH34REb6Gub52W9aDXRy82EI29C46F46gVAACICEIAABCAiAAEIQAAiAhCAaKD3GuhbhqK1ADmqmW5Doch1dSEV5B4eo3WirBflG844XLXXRO8NVcw/TzwUTyMdIAARAQhAAAIQEYAABCAAEQEIQDTKjhqiWGuI5UVTQ6PWTM8LpoWIwYoi19SF2JBewmOpeR7rQKtelHiMDlWM9SPXjXwonkY6QAAiAhCAAAQgIgABCEAAIgIQgNgo1Bqi2FoMrUNhaoBEEHrD0GrN9HhATEoekgYRkevqQi7Ia/Eom+cZg94gxRoiPUDWfghHnQAIQEQAAhCAAEQEIAABCEBEAAKQz9ootDREcXQoWquJnjcNlQtgqZkeEcl4lNhBROTcAYrp3ooN6RYerWGrveb50mFSsYm+dqhiBEQjHSAAEQEIQAACEBGAAAQgABEBCEA+b6GkglzDY88QxdwEKxdE/ro4FG2kmV5riMUhaRARueYAqX9/Zc/mwRoQZb2oNdFrQxV7zXSNdIAARAQgAAEIQEQAAhCAAEQEIAD57AZ6rSF9xBDF1jDFEpE1zfRyMeSGnma6yDV4xA2Eveb5SJ3o1YvWMMW1H8aJQxU10gECEBGAAAQgABEBCEAAAhARgADkMxdLbEiP4rHUQG810bc003MTf6QpBhGR8/EY3WRc1onWh216TfSloYq1+rF2qKI6ARCAiAAEIAABiAhAAAIQgIgABCDPPiwmN6Rri6M1HK0colhLDZAtzXSIiMyJR6s+xDoR7/da8zzXgXyfl7icOVQx/7u/VWKFAAQgIgABCEAAIgIQgAAEICIAAcj9F8vPV357Zc0hUktDFEeHoy010yEiMiceS0NWa3i06kRtE2HrcWSo4sgw1ryJuhWYAAQgIgABCEAAIgIQgAAEICIAAci9FkptsSQ4EiC1Q6RGhqO1mmJxUeRF1xuOlr9OM13kPXikgroGj6U3maPN8zWHSZWALA1VLIex/v6VOEQ2/fv+XshHN9gBAhARgAAEIAARAQhAAAIQEYAA5GZwRDzyAimHKB41HK3XHGstBM10kevxyAV1T/O8hUevPmxtopdDFUeHsWZE4hDZeJjeFlAAAhARgAAEIAABiAhAAAIQgIgABCDXo1GDo9wsVMNjT3OsvMgjzbE8HC1/7x4eaxBJNwVERMY2D8aCurd5HjcZLzXPe4NXe830LUMVY71I/748RLb15jNi0tp4+KgGO0AAIgIQgAAEICIAAQhAACICEIDcDI34jy4Hpa1pno8cIrW1ORYbYhGRPc302BSEiMjY8MRcULc2z3sfsFlqjm9poq8dqljWiwxJTA2TWE8et+kQIAARAQhAAAIQEYAABCAAEQEIQCasMyPN8tbmoKXm+dIQxSOaY72m2JHN9HKjEEQEHtsOj6rVhVp9iPfxSH0Y+bBNbxhrfGM7MlQxP8YhrjVIapjkejK64XDaTYcAAYgIQAACEICIAAQgAAGICEAAMiEgI2jExZFfgHJz0NrDo2JzLDerjmyO1ZpiLUTWNtPLjUIQEXisx2O0eZ7xWFMf1jbR1wxjrf28EZNY/8r6WgOltvFwzxDGS2sPQAAiAhCAAAQgIgABCEAAIgIQgEwIyBY0ykVR2xy0hEdrSFrrEKmjm2NnDFeEiMDj/z9MLic93zo8cW/zPOORHpeGKe6tF2XKf2d8XNtgL0FpDV+8tMEOEICIAAQgAAGICEAAAhCAiAAEIJMCMjIcsYdGbJiXcLSaY63mee0QqTOGpJ05XBEi8qmAlPXi5yu/XhnB44rmeetN5tn1orfJsMRlpMHeGr64tcEOEICIAAQgAAGICEAAAhCAAEQAApCnAbLUMC9/qCU0ek3z0eGJS3iMNLtqwxRbmwg100XOaaDn9f7zK6leJEjeNTwxPi9rxEjz/Ih60UuruT4yhLHcxL1l0yFAACICEIAABCAiAAEIQAACEAEIQJ4AyOhGwdZwxK1oHNE8P7uJfsZwRYjIp24gTG9A8zo/c3jiu5roWxEZwaRsqrcOpSpBqQ1frG06rH1ACiAAEQEIQAACEBGAAAQgAAGIAAQgdwVk7YDE3nDEUTSWmuZnNM+3DFM0XFHkHDzyB3AyIO8cnlgbphjfZB7ZTC9rRg+Pvc31LZsOWxsPAQIQEYAABCAAEQEIQAACEIAIQAByJ0COOBhqbbO8NSxxqTl2VPM8Lo68SK8cljaCSG4sQkSefIBUqh/xAzixhrxjeOKRTfRevSib3CMfwlnbbO8NYRzZdBjrTtx4CBCAiAAEIAABiAhAAAIQgABEAAKQ2QHpoXHEwVB7muVrmue1JtnaZte7hqX1ECkbixCRp+JR+wDOO4cn7q0Pa+tFDZI1WIw219cMYayBEq8PQAAiAhCAAAQgIgABCEAAAhABCEBmB6TVJF97MNTeZvlo8zz/HUc1z88YlnbGcMXYuIKI3BWOJTxqAxTfNTzxiiZ6rW6MNtWPaK7Xmuy9TYclJgABiAhAAAIQgIgABCAAAQhABCAAuSMgWw+GOqNZHpvmcUHtHZ545LC0K4Yrloe+QETu3Dhfi8c7hieeVR9a9SI+/hFSNrW3IjKaNUMYAQIQEYAABCAAAYgABCAAAQhABCAAmR2QEoS1B0MdMRyxNSyxBscZzfOzh6UdPVwRIvJJeLxreOKZ9WG0qV5iUoJSqydbmu1bUQEIQEQAAhCAAAQgAhCAAAQgABGAAGR2QGIBGj0Y6sxm+VLT/Izm2FXD0o5opkNEnjQ4cUvz/KrhifF5rnt76sPW+lE+rmmwH9lcrw1hBAhARAACEIAABCACEIAABCAAEYAAZHZA/t3JkWgsNctbTfOlRXFks+zMYWlHD1eEiNwNjzSgdS8eVw5P7G0iPOtxbXoN9iua6wABiAhAAAIQgABEAAIQgAAEIAIQgNwNkKub5S00yqb5mc3zq4alaabLpx4cFQ+oO7J5nv/M2fWh9ubyymb6SHN9yxDGvc12gABEBCAAAQhAACIAAQhAAAIQAQhAZgek/Eve2SzvDUk8YzjaO4alGa4onzo4sTygrnzT2hvGWqsntcPlzqoPVzXRj2y29xrsI032EVQAAhARgAAEIAABiAAEIAABCEAEIACZHZDW4eklGiOInN0sP6t5ftQwxXcOV0xNSojI7AdHlQfUbWme53tn9HC5o4YpxtpwRTP9yOZ6OYSxtemwRHqprgMEICIAAQhAAAIQAQhAAAIQgAhAADI7IBGNeGjI3s2Be5vlVzbPr2yinzFcMW7Sgojc6eCo2pvWkeZ5C49PaaLvaa4ftekQIAARAQhAAAIQgAhAAAIQgABEAAKQOwCyBo2nNMuvHqZ41XDFvEkLIvIEPGZonr9jmOI7mu1rD6b6v010gABEBCAAAQhAACIAAQhAAAIQAQhAJgekPCyk9XxpOGILjq04vOPxzCb6FcMVEx4/X/n1FYjIHfBYMzzx6ub53ZroS/VmFJtegz2iAhCAiAAEIAABCEAEIAABCEAAIgAByOyA7N0s2GqYb2mWv6t5Hgem5UV6VXPryGb6b69kLPJ/R0TSDQ4ROQqOUTzKwYlHNM9rdeXM+jDDMMV3DWP8o5L8+wABiAhAAAIQgABEAAIQgAAEIAIQgMwOyMihIWcMSJy12XRVs+ys4YqpeZ6w+BnSQgQkcgQcKWmg51o8Rj+ss2bzoCb68cMXW8gABCAAEYAABCAAAYgABCAAAQhABCAAuQMg72iWz9xsekez7KzhijEZkXjTl5uDZitS8v7rUv4sf1cSDzRrbRyMTfORw6PePTzxx42HKZ7ZXC+fAwQgAAEIQAACEIAABCAAAQhAAAIQAQhAZgdk7XDEpzTLZ2uWnTFcsYbI343MULR6RepT867rsYRGuXEwHmjWw2MEjVh73jU88VOa6Hub7QABCEAAAhCAAAQgAAEIQAACEIAARAACkLsAUmve9ZrlT2uev6NZdtVwxby5MD2mX+tB8s6NhvD4/xMPApsVjpjvX+nhMTI8sXYo3dXDE584TPGM5jpAAAIQgAAEIAABCEAAAhCAAAQgAAEIQAAyOyC9Q0Oe3CyftYl+9HDFjEh6TDd/xiQ31WdqrMeilX6utEHt3yvytK+/EpAlOPLP9OdCjmiex3o0S7359CZ66xEgAAEIQAACEIAABCAAAQhAAAIQgAAEIACZHZBPaY7fqVl2dDM9Hi6VN3vVNhm+E5OyeMUBfSN52tdnQNL1OguQpUGJGbQ/B1IeHDXSPC/Xb8SjV3+e/uGaOz0HCEAAAhCAAAQgAAEIQAACEIAABCAAAQhAZgdk7caRpzeFZmmWHTlcMTZl82avXjF7x0bDsoDln6UFXitP+fp0DX7/ytGAjGwWbB0S1YLjyOb5jHVHE73zKSyAAAQgAAEIQAACEIAABCAAAQhAAAIQgKgLDwLk6c2hdzbLfpw4XLG2QW2ksXtVY73cRJh/hgxePrRoKSNA3uHrzwBk7yFRS3BkNNY0z/OfnbV5/snDFEeeAwQgAAEIQAACEIAABCAAAQhAAAIQgAAEIHcBpPXFn/Y4WxP9iOGK6c/WIOlhUtvYdiYmLUDi3/305Nc9w30EIEubBZcGJUbAy5+31jQfaZ6Xh9j1BieqCzdpogMEIAABCEAAAhCAAAQgAAEIQAACEIAARF2YGBDNoP+3SNLjbM2yrc30nHhzx2IygkltI9yajYajoHw6IOl1/itkLSDfOhlpmK/dLFhrmrea57X1me+1jMeszXPDFAeGKXpBAAIQgAAEIAABCEAAAhCAAAQgAAEIQAAyMSCaQf/vsbZIZnncOlyx1VTvYTK6EW6psd4DpYRlBJBvD02GogQk//tHv8/fA9lySFRvs2BeV620mud5Ld9lWKsmeqOJ7oUACEAAAhCAAAQgAAEIQAACEIAABCAAAciNzgP59OZQOTBthub5nmZ6mVbTszV0cc3gxVFMerCMANL6+e/8mBHJeJSv7d8HJL1+Rx0SNTo0sTU8MeIxe/PcMMUf49N4AQIQgAAEIAABCEAAAhCAAAQgAAEIQAACkAkB0Qy6VxN9ZLhia/NWiUkNlaWNhr99Jf33r1fyr+VBgOXGvy3FroZTrYiVP/9dntcO/UqA1P7dW6AoE3FoHRLVGpTYQ2MJiyc0zzXRfQoLIAABCEAAAhCAAAQgAAEIQAACEIAABCDOA3nSMMW4SN7ZzO9l73DF0eZ6C5MMx89X0n+nx/IAqqVhiEsD/mqA9Jq2d3seEYmbCXuvX94E2EpEImfNIVHxei81y0cRiQdHlc3zLZsu3zlM8Z1//w/TeAECEIAABCAAAQhAAAIQgADECwIQgAAEIABxHsiKZvnM+WsheSGXzfSISy1HNNfLopWb6hmV2gFUrZQFsbepLRa1keF9sz8vh1y2GunxtWoBXULR+70tmwVHhyWWTfO4LvPBUfFN0l8bMvu961NYAAEIQAACEIAABCAAAQhAAAIQgAAEIAAByPPPA7l7gX53chFoPUZEcjM9FvmtzfSySdobutjaaNg7gKpXEHuD/cri9p+bp4ZIPFyq97r1gF4CZMtmwbWbBuPQxLwWIx7xHlxa57XH2e/d2WvfLabxAgQgAAEIQAACEIAABCAAAQhAAAIQgAAEIAcC8okFes2izQcdbVnsex9jQSifx8Wam+nlTbqnmd7a9DaKyehhVLEgtvAoNxGOFrE7PdYO9aq9Xj2gW1Bs3Sy49nVuNc3jr8c3Sb31PfL8jMe99/unAQcQgAAEIAABCEAAAhCAAAQgAAEIQAACEIDMDshZTeB8Ia4uujMsoisRKSFZaqpvba73NhmOYNKCJRbE2ubBHh694jZDw7K3ya62mbCGyBFZQmP0wwlLh0VFONKvlU3z2pu3GdC4Qx1Y+9iqv0fXeoAABCAAAQhAAAIQgAAEIAABCEAAAhCAAGR2QI5oZpU/7B0TF8tdUi6KcrNQCckRwxZrmPSa61uLYW2TW+/QorKYzdCw/NdCWojk4YprX78WZGvQGG2Wl0jXhiWWTXP1Ya6ff2u9j88BAhCAAAQgAAEIQAACEICoDwCxQAACEICoD7MDclZz6cgf8qznd18UfzY2MZWN3D9Cyt/bs7mwN3SxdhjVEiwjm9xaxa7cyDrLhzFGXu+l13PNYUYj16Mcmrl2WGKJRnmoWa9pfmdERurGXerfUR8SAAhAAAIQgAAEIAABCEAAAhCAAAQgAAEIQGYH5BMaSLV/SxriF3991uetxz87m6xaw9NiY31po+EZwxd7mw+3DPeLzdz475rlJk2v/9pNnWtev6XH+Of3bBLsDUqsNcxbh0WtWd9L636W56168ikfFAAIQAACEIAABCAAAQhAAAIQgAAEIAABCEDuCMiTwLjjv2cNHkvD5mqYtIYurj2EaiRbi9/o4UaxqOViNlOzMhbc2uu79Hpufb3K121Ls3zLIVFrmuV7EVFn3v/vAQhAAAIQgAAEIAABCEAAos4ABCAAAQhAADI7IOUXnd38veqxbG7d6XFpw9jWm2pNY/2s5vpSs32kyLUa6OnfkgvZLMmvd9xsN/J6HpXy+40MSWwNSmwdErX1zdGWQ7ruch/PXn+21PcaKAABCEAAAhCAAAQgAAEIQNQfgAAEIAABCEBmB+SKZvCfE27+mTlLBxVlRP5cOWzxz2Lo4paNhiOHDq3J1uF+sRjH4jzbsL78ercQ2fv6HYFL60MJEeba+hwZptpr0G45pGv2e/cO9e/IJjtAAAIQgAAEIAABCEAAAhCAAAQgAAEIQAAyOyDvaALPXqDfndHG7JpmeuvwmNrNmZulWxrro8gsFcuRJm/GIxe4+NrN1KxsITIyXPHMx62DEmtItD6MU2sul9dq7YcSZs7ste/o9Q0QgAAEIAABCEAAAhCAAAQgAAEIQAACEIDMDogC/eeUQ8yWGnVxsfbwaA1E6zXXSzBGNhpuKWJbhvuVP1f+tdp1nWWzVg2RNYdMnfVYbhaMbx7Ke3mkWd5aa/FNZbwH9zapZ8ynAQcQgAAEIAABCEAAAhCAAAQgAAEIQAACEIDMDogCPV9yAzPfzOXziEhcFLUPM6w54KZ3CFUs2rWf+V8bsrbZWzZ6ew3Z2TaVlYiUh2BtfQ3XZumN355BibV11/p+Eaul9R6f32kj4ScABxCAAAQgAAEIQAACEIAABCAAAQhAAAIQgMwOyKcW6Lw47/oYF2ut2MfDbEbQaDXXa5iMNORKJPY0h8thj72hfnsG9R2dXjP9nZvOem/8Wk3z1nrpHT6U12EJR8TjaY+fBhxAAAIQgAAEIAABCEAAAhCAAAQgAAEIQAAyOyBn/JBbmmOej6dcrOVGrm8rhqetQaUsLu8aKNcrcunfNcsHOVqbPPPPGwvslVnaFDhyKNTSENVyw2Bel1vWe2v9e77++bc77ER3wQACEIAABCAAAQhAAAIQgAAEIAABCEAAciAgT21mjT7efVHkzVVxw2CrmI801XvDFkcfrxgIVx6ONeMHOXqQlYjseb3PfBxBpNacr12H9O982v1Xux8/6REgAAEIQAACEIAABCAAAQhAAAIQgAAEIACZHZAfctvkm7JskLWGp7WGLo4219dmqTm75fnSgMjaZtF3FZX88/Re17UDL69Ob530Bi+Wg0Fba1buHYAABCAAAYgABCAAAQhABCACEIAARGYH5NOb03dP7fVvDU+rNdbPQuGMx6VimzcRztJkjIc09V7P3ocCzn6+BZPeIVGjwxKfmk9r9gMEIAABCEAAAhCAAAQgAAEIQAACEIAABCCzA/KpzZ9/vnLn56OLuIZFa6Nhr5m+9Pyq4YQtQHJTN/33TEUqv9691/cdjfTR61ui0YNjzZu0u99/e+5Pn8ICCEAAAhCAAAQgAAEIQAACEIAABCAAAQhAAPLJ2bI4R5ploxsNz9hUeAUe+d8wU7Myv95LzfQZNhTWEBkZlLi3Wa44A0QAAhCAAAQgAhCAAAQgAhCAAAQgAJGzADmrmeTx2scfK5rrazYaLg1dXBrGeMTzWFxbQ/1yYfsx6dDLpWZ6/jdufb2PeIzXe2RQ4pYPK7hf56oXe58DBCAAAQhAAAIQCwIgAAGIR4B4BAhAAOJxdkA0q+d7fgQWo8PT1mw0LIvLVZsLWw3mWOTy89mG9bWa6SOv31nPvzUSf7beoMQ1w1TPwMRmQp/CAghAAAIQgAAEIAABCEAAAhCAAAQgAAEIQNbuA/E432NO6/mPnc30VnN9aaNhDZeloYxHN3vLIheH+c1WTGqI9F6/s/NXI/Fnaw1K/LFzWOKa9b1l/Xu89hEgAAEIQADiESAAAQhAAOIRIB4BAhCAAGR2QN7ZDPZ4zmagvc31pY2GNVxajfczC2Ascr2iNkMztUSk9/qdnd6HFVqbBc8Ylujx/psJAQIQgAAEIOoHQCwAgAAEIB4B4hEgAAGIx9kBeUfzd5bnd8+PkzYfxqJXw6SGS6vxfmYBrDV4ZytSPxrDFXuv3xWHc9USr/daJNa87p+SWevf9J/CAghAAAIQgAAEIAABCEAAAhCAAAQgAAEIQE7aB+Lx3psI9zTT1zTXa7i0Gu9nFsClpu6MeLQ+rHBlRoYhtl7Xs4Yl2kR4z0eAAAQgAAGIR4AABCAAAYhHgAAEIAABCEBmB0Rz+jOb6f88YPhi6/nZBXB0mN8MzcojXs93Pz9qc6A8r7kPEIAABCAAAQhAAAIQgABEACIAAQhA5A6A3HEToE2E8zTX3/k48ybC0Wb6DK/f1c1yRfoZzwECEIAABCAAAQhAAAIQgAAEIAABCEAAApC7APKpSU3ZGZ8vPR7dXP/nAcMXZ8jsH2644+t5JhKj6721/md7/mkBCEAAAhCAAAQgAAEIQAACEIAABCAAAQhAJs//AUIO8mtvCBVxAAAAAElFTkSuQmCC", "off": "data:image/png;base64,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" }, "cockpit6": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" }, "cockpit4": { "on": "data:image/png;base64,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AREQAAQEAAEBQEAAEBAABERAABAQAAQEAAEBQEAAQEAAEBAABAQAAQFAQABAQAAQEAAEBAABAUBAAEBAABAQAAQEAAEBQEAAQEAAEBAABAQAAQFAQABAQAAQEAAEBAABAUBAAEBAABAQAAQEAAEBQEAEBAABAUBAABAQAAQEAAEREAAEBAABAUBAABAQABAQAAQEAAEBQEAAEBAAEBAABAQAAQFAQAAQEAAQEAAEBAABAUBAABAQABAQAAQEAAEBQEAAEBAAEBAABAQAAQFAQAAQEAEBQEAAEBAABAQAAQFAQAQEAAEBQEAAEBAABAQAAREQAAQEAAEBQEAAEBAAEBAABAQAAQFAQAAQEAAQEAAEBAABAUBAABAQABAQAAQEAAEBQEAAEBAAEBAABAQAAQFAQAAQEAAQEAAEBAABAUBAABAQAQFAQAAQEAAEBAABAUBABAQAAQFAQAAQEAAEBAAEBAABAUBAABAQAAQEAAQEAAEBQEAAEBAABAQABAQAAQFAQAAQEAAEBAAEBAABAUBAABAQAAQEAAQEAAEBQEAAEBAABMQzAoCAACAgAAgIAAICgIAICAACAoCAACAgAAgIAAIiIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAICgIAAICAACAgAAgKAgAgIAAICgIAAICAACAgACAgAAgKAgAAgIAAICAAICAACAsDHBOTt3cs7zwoANX+3QkAAEBAABASAwQPylhAQAAQEAAEBQEAAmCEgfy1cTAiAgAAgIAAICAACAoCACAgAAgKAgAAgIAAICAAICAACAoCAACAgAAgIAAgIAAICgIAAICAACAgACAgAAgKAgAAgIAAICAAICAACAoCAACAgAAiIgAAgIAAICAACAoCAACAgAgKAgAAgIAAICAACAoCACAgAAgKAgAAgIAAICAAICAACAoCAACAgAAgIAAgIAAICgIAAICAACAgACAgAAgKAgABwrXgICAACAoCAACAgAMwYkF8LAQFAQAAQEAAEBIDZBugCAoCAACAgAAgIADPGQ0AAEBAABAQAAQFgxngICAACAoCAACAgAMy0gGKwdkNAABAQAAQEAAEBYKaArM14WwgIAAICgIAAICAACAgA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PeKPWRpCjSb9PM9YbLIUk9zNqh5xkNiOt03fXFGLyNbNxVri4Xnvi0btfNayYOKZ53EBERABsRUQAREQAREQWwEREAEREAGxFRABGT0gjxyenzFcL8XkDOmNpD7SViSesbikg/ie29xJPBeRXEi2bi5WunBw5nj0fl17F0usReOsxRKfuhqvgAiIrYAIiIAIiIDYCoiACIiACIiA2AqIgDwgIB81RO9ZbDEXk73Ckx2+WaPoicwjF5fcszjjy/sicLXH/87QSjdUiyNSW2DxpXBzsdZ4zPh8HrlJXW2xxFw4ts6hjzp/C4iACAgCIiACIiACgoAIiIAIiIAgIAIyekA+Ynh+1uKLvdv0wsGzPu4Z297IPCIiexZnLB0kLYs5Mn5AcottHl1UszZEvtPzuiciaThahuWPGJ4/dTVeAREQAREQAREQAREQAREQAREQAREQAUFABOSC9wM5Y7jeKjzp6/+v34jXi3rUIpO/H1iMMT1AWv+87Xjb2s3Vwpsiem86lj5+a/HAuz2vLds4HPF5oCcW074LS0AExFZABERABERABERABERABERABERABERABr4fyJ5h+p54hHCMGI90+FXaP3ORybMWZzwyIHTSHm8bvp+l10NuMcAjNxPrXTzwjhGJn8tw3LculvjI4fkQq/EKiIDYCoiACIiACIiACIiACIiACIiACIiACMgF7geyd7jesh/HY7Q4nhnLvYs2Hl2cMQ7I3uGg/bH2WyJy5OZjpWjc4fWRRqT0+D0LJn7U+VhABERA7AuIgAiIgAiIfQEREAEREAGxLyACMnpARjyZHt1PLxycMR6tw/bS8H0rJI++OMpJe6z9NCBbb66IY7A3Gi0/fMwYkTjSW9FIh+bPGo6/Xnk1XgEREPsCIiACIiACIiACIiACIiACIiACIiACcoH7gezdphcOzvb1nTV8P7owY+kgaPlzjCscQ2ddbNoTjbu8PnKLUuaiMeLQ/PLvwhIQAUFABERABERAEBABERABERABERABuV1AZhuexzeNmu3NAa8nLt4Yb/cuzFg6ELYW12NM6ff2UfEoReRur5HasPxzw2KJI5yfBERABAQBERABERABQUAEREAEREAQEAEZPSAzDs9nHJqfvdhk6aLE1hd9uDisV89NtOw/bz+NSO0NEmfdZCn35orcEHnm5z+ct64yNJ/2XVgCIiD2BURABERABMS+gAiIgAiIgAiIgAjItAG5+nA5XThxxuH5M4bxrYsxxieXnj/nJH2diMTH1dnRyC3KGf6eu/6QEZ/DemLyajVeAREQ+wIiIAIiIAIiIAIiIAIiIAIiIAIiIAIy9f1A1id93YYLk+48PH/G4oxpqJlTGKbHF/d9Plm6gGPLAoIzC8/11c4bAmIrIAiIgAiIEAgIAiIgAiIgAoKACMjoAbny8DzEw3D89SmLM4aTilPsvOI3PcQX9pVuOpZeFFjbr908qWXxwDuIh+lXOJ8IiIAICAIiIAIiEAKCgAiIgAiIgCAgAjJ6QK64aGIcD0Pw5yzGeNbFmrbXeTNFfNHo3puO1aLxesHFA5/55qBX78ISEAFxQhAQAREQAREQAREQAREQAbEVEFsBEZBb3Q8kPokZnj93Px6gj/75vgzsam+uCJ9zPOT+1057h+V3Pd6u8PkKiH0BERABERABsS8gAiIgAiIgAiIgAiIgAjJ6QK40PM8NcW2fu2hl2B/ZXwMb/bnLxfgZF486zvLHXfpDh3dhCYiACIiACIiACIiACIiACIiACIitgAiIgAjIfPcDKd3IaNZhmhP0MX8u3hYjbkd/7kZ/7d1tmB5uNGU1XgEREAEREAEREAEREAEREAEREAEREAEREAERkPnuBxK/aM4cnjtBH/PRJ+H1Ofq12HpcMOp+69fxzK3AnfMmhEe9ici7sAREQAREQAREQAREQAREQAREQAREQAREQAREQD7+fiBO0OMNgUc8WT3j6xgtGr4v3oQw02KeAiIgAiIgAiIgAiIgTlQCIiACIiACIiACIiACMnpA7nqCbj3ow4HxESedM8Sf/9XN9LX4/hz3iOPv6PF+t8AJiIA4QfmaBERABERAnKB8TQIiIAIiIE5QAuJrEZDRA/KoE/SVh4O5F9Gzt2ccFLkDesTI3Tkgo31dI5yE/9zxZoRZzwNnv6nh7HO9gAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAjI6AF55Cc76mJ2hpnHfV88cz/9mlr//Gjb3Oeb+349+/lN9wV//9cy4vnvUTEUEAEREAEREAEREAEREAEREAEREAEREAEREAEZPSCPHi6NHJHZhrKGzGPHo3aSnvV7d9fj7AqLeZ4RFQEREAEREK9LAREQAREQAfG6FBABERAHqoB4XQrI6AG5+zDso4eVZwx/469p9JPnM76+kW/oU/q8w9c44/fvEV/fKMfr3d98IyACIiACIiACIiACIiACIiACIiACIiACIiACcsWAGC6P4VEX1x3dfxncnW7oc7ZHv35yPwx85MWOzjPHvh4BERABERABERABERABERABcZ4REN9YAREQARGQ0QOSDrc+chj858BDu2cPjZ2gj93QbFSjP3ejv/bu+qaBEd58kIu/gAiIgAiIgAiIgAiIgAiIgDj/CIiACIiACIiAjB6QRw5/R/7mOkHPeYIe/fs7+nMncMe/v1dczHPvcSYgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAjJ6QAyBnaBnOkGn/icx2u8LnMBd+U0IAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgowfECdoJetYT9BXiIXACd+XACYiACIiACIiACIiACIiACIiACIiACIiACIiAjB4QJ2gn6BlP0OIhcAL3+MAJiIAIiJOzgAiIgAiIk7STs4AIiIAIiJO0gPgcBWT0gDhBOwnO9rm9Lj4vXiOj7IuHwM0UOAFxkhYQAREQAREQAfG5CYiACIiACIjPTUCcnAVk9IA4Qfvc9pygmZN4CNzLR1+J7iQtIAiIk7OACIjPTUAExMlZQAREQAQEAfE5nhgQJ+ixT9CjDoOZ0+ivN/EY63MUEAEREAREQAREQAQEAREQAREQAUFABORKATEEptWnhf159/EmhJbfFxAExL6ACIiACIiA2BcQAREQAREQ+wIiIFcJyF0Ws0PcnJx5vembEc4OlIAgIAKCgAiIgCAgCIiACAgCgoCMHhAnmzFPNra2tuWtHw7GICACYmsrIAIiIAJiaysgAiIgAmJraysgAoL4iu+riwkREBAQAQEBQUAEREAQEAREQASEDwvIXRePs513G4y6b2u4f/V9AbEVEAGxFRABERBbAbEVEAEREFsBsRWQqwTEzYbEzdbWydrNwj78XVi+YQJiaysgAiIgAmJrKyACIiACYmsrIAJyYkC8GA1/9+4zN28+sN3aCoiACAgCYisgAiIgCIitgAiIgCAgAjJ6QAx/bUXYSdDWmw/27AuIrYAIiK2ACIitrYDY2gqIra2A2NqOHhDDYMNpMNy/3/7w78LyDRMQEBABERABAQEREAEREBAQATnpOhDDVvsih9e3N0f0bgXEASAgCIiACIiACAgCIiACIiACgoAIyOgBcahwxMtixP3Rt6M+f9BDQBAQAQEBQUAEREAQEAREQASE0QPipkgAn2715oPh34UlIICACIiAAAiIgAgIICCuA/k04/D3avu2c229vj95M8In78ISEAGxFRABERABERBbAREQAREQAbEVEAEREMRN3JysnZw/uRIdAREQAREQBERA7AuIgCAgAmJfQOwLyMABMVy1nW0bjLpvazvLDy8CYisgAmIrIAJiaysgtrYCYmsrILa2gwfk/wCj6gx9I+hXxQAAAABJRU5ErkJggg==", "off": "data:image/png;base64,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BERABERABAQBEZCzBWTGeGwNzmuLJoYXYO/wPD6g0gurti7GOgOnTrZislfLDzSlYXr4s+lAvbTIYsswPY1JushicMWBuoAIiIAgIAIiIAIiIAiIgAiIgAgIAiIgZ7uh1KzxaB2c3zo0jxeVC4+vDcvPemL+DRL3ClFrTNKbT/UuslgLSnqzqXiRxXAOueJAXUAEREAQEAEREAEREAREQAREQAQEARGQMwfkzPHYMzivLZrYeuOo2g2jSsPyM0bj62K9wc66wFzLycXj5378o2PS8oNcushifHFhy0A9Pd6D3M2mrjpQFxABERCPFxABERABERCPFxABERABERCPFxABOWtAZohH+Ob9ufhjsR4MucF5HI04HlvBKIVja9HENBxnHJiuJ5dPbzz+tsd/eXPmr/fW4LSEKI5Ia0ByIdlaZLF3mB7HKJxbwvPx+2LmgbqACIiACIiACIiACIiACIiACIiACIiACIiACMgZA3LWeJQG52s8wsFQikdp0cSWoXm66NpWaNJwjD4QzVk/1vp8flisX5PHX/vxjwhOGpLWH/ByN3grDdRbA5IbqscRiZ+PmQfqAiIgAuLxAiIgAiIgAuLxAiIgAiIgAuLxAiIgZwvI2eORu2gwPRh6Fk1suWBwa2i+NTgfbSDaI3xdHn/tx987OKWItIajtojp1iKLLcP19OLC9PmYdZFFAREQAfF4AREQAREQAfF4AREQAREQAfF4ARGQMwXkjPG4ddHE3PC8FJA0HOH3Si+w3IKJew++9YB71EC010cu61HBaQ1JT1DShRbDQD2EpHWYHra5RRbTCwxnG6gLiIAICAIiIAIiIAKCgAiIgAiIgCAgAnK2gMwyOO9ZNLH1gsHexRLTm0WdbYDaEo3PXF4pJke+JnMXHuZuOtUzTK8N1V/fxIss9g7Tc4ssrp/vTAN1AREQAUFABERABERAEBABERABERAEREDOekOp2Qbn6dC8ZXjes1hiOjTbe7OoMwxOnTLZismRg/mtCw9zIekZqscRiI/79RxRCkdtmF5bZDE2w0BdQAREQBAQAREQAREQBERABERABAQBERABee7gPL5oMHxjQzxKYei5YHDvwDwXjrOeNF64rEcN5lsuPOy9uDA9nuP99CLDeJheikkakNwii7MN1AVEQAQEAREQAREQAUFABERABERAEBABEZD7Dc7/XPyxWF9cW4smhhfU1qKJe4bmuWjkLnyKB4Lr7585HOnB9ROX88iY9Fx4mIbkfac0JLmYbF1QmBum5yISzhO/L844UBcQAREQBERABERABAQBERABERABQUAEREDuNziPLy4qXTSYLppYCkTLi63nYsHahU+1wfmZBqhOoZRictRg/vub3sUacxFJfyBsvcgwvgFVGpOWYXr4YTa3yGJ6DjvbQF1ABERAEBABERABERAEREAEREAEBAEREAG536KJ6cVFuUUTa9JwlAbney4WrF34tBUOpyOE6P+EgOQG6ntCkl5kuFctJLXFWNNFFtPzxNkWWRQQAQEBERABERAQEAEREAEBAREQAXnMoomtN41qGagfeYOo+MKn0g2ZhAPK54DegXp6Ee+3RCkmpW1p6F4aqodfy120HEckvsg5vsDwTIssCoiAgIAIiIAICAiIgAiIgICACIiAHDs431o0MReNdLHE1nDccoOolptFGZxD+/mgdaC+dRHvVlDioXjrsL0UklqcaossBqMP1AVEQEBABERABAQEREAEREAAARGQ+w3O00UTa8Pz2je2ZWBeu0FUKRq1m0UJB+wfqJduOLV1Ee9WTGpR2Rq6ly5UzD0+N0yPF1kM54/RB+oCIiAgIAIiIAICAiIgAiIggIAIyH0G5y3RiL+ppV9vHZi33CCqNjDP3SzKaQH2nSdaQhJfxNu7+GJNbuCexqE0jN+KSfxnzzBQFxABAQEREAEREBAQAREQAQEERED6wvHn4o/FOgjLDc5vGZr3RqNnMNcaDqcBOD4krQsttiy+2BOVUkTSH1K34pFGJHdxYfg8f1+MEhIBERAQEAEREAEBAREQAREQQEAEpO+iwTUeYVhdi0fuyc8tlnhLNPbeIMrAHMZcaPGWN8jU4pK7gLB0DsrdpKolIvHn+SPjGecaAREQEBABERABAQEREAEREEBABKTvosF0WF1bNLE2NL/HjaEMzGH8hRZDSOKL8G55g8zW0D13gWEpDqVFGWvD9LDIYvp5jnBxoYAICAiIgAiIgICACIiACAggIALSFo74osHaoom1b8Y9bgzVe4Mo4YDnD9RLiy3WYtK6+GJp6J4LSTpULw3WexZZjAfrz77hlIAICAiIgAiIgICACIiACAggIFcNSO5m9LmLX0o3jCotmviy4agbQ7lBFJx/oF7SOmDfM3Qv3XiqFImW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EABmDoh4ACAgAAgIAAICwGwBEQ8ABAQAAQFAQACYwfc3YTFF8QBAQAAQEAAEBICZAhIi4hkBQEAAEBAABASAGXxclG4qBQACAoCAACAgAAgIAAICAAICgIAAICAACAgAAiIgAAgIAAICgIAAICAACIiAACAgAAgIAAICgIAAgIAAICAACAgAAgKAgACAgAAgIAAICAACAoCAAICAACAgAAgIAAICgIAAgIAAICAACAgAAgKAgACAgAAgIAAICAACAoCAAICAACAgAAgIAAICgIAICAACAoCAACAgAAgIAAIiIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAICgIAAICAACAgAAgKAgAgIAAICgIAAICAACAgAAiIgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAoCAACAgAgKAgAAgIAAICAACAoCACAgAAgKAgAAgIAAICAAICAACAoCAACAgAAgIAAgIAAICgIAAICAACAgACAgAAgKAgAAgIAAICAAICAACAoCAACAgAAgIAAgIAAICgIAAICAACIhnBAABAUBAABAQAAQEAAEREAAEBAABAUBAABAQAAREQAAQEAAEBAABAUBAAEBAABAQAAQEAAEBQEAAQEAAEBAABAQAAQFAQABAQAAQEAAEBAABAUBAAEBAABAQAAQEAAEBQEAAQEAAEBAABAQAAQFAQAQEAAEBQEAAEBAABAQAAREQAAQEAAEBQEAAEBAAEBAABAQAAQFAQAAQEAAQEAAEBIDnBOT7m5c3nhUAav5qhYAAICAACAgAgwfk2+J7REAAEBAABAQAAQFghoD8tnAxIQACAoCAACAgAAgIAAIiIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAoCAACAgACAgAAgIAAICgIAAICACAoCAACAgAAgIAAICgIAICAACAoCAACAgAAgIAAIiIAAICAACAoCAACAgACAgAAgIAAICgIAAICAAICAACAgAAgKAgAAgIAAgIAAICAACAsC54iEgAAgIAAIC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6zGm9Ht7r3iUInK110htWP6+YbHEEc5PAiIgAoKACIiACIiAICACIiACIiAIiICMHpAZh+czDs2PXmyydFFi64s+XBzWq+cmWvYft59GpPYGiaNuspR7c0VuiDzz8x/OW2cZmk/7LiwBERD7AiIgAiIgAmJfQAREQAREQAREQARk2oCcfbicLpw44/D8EcP41sUY45NLz59zkj5PROLj6uho5BblDH/PVX/IiM9hPTF5tRqvgAiIfQEREAEREAEREAEREAEREAEREAEREAGZ+n4g65O+bsOFSVcenj9iccY01MwpDNPji/veHyxdwLFlAcGZhef6bOcNAbEVEAREQARECAQEAREQAREQAUFABGT0gJx5eB7iYTj++pDFGcNJxSl2XvGbHuIL+0o3HUsvCqzt126e1LJ44BXEw/QznE8EREAEBAEREAERCAFBQAREQAREQBAQARk9IGdcNDGOhyH4YxZjPOpiTdvzvJkivmh0703HatF4PeHigY98c9Crd2EJiIA4IQiIgAiIgAiIgAiIgAiIgNgKiK2ACMil7gcSn8QMzx+7Hw/QR/98XwZ2tjdXhM85HnL/Y6e9w/KrHm9n+HwFxL6ACIiACIiA2BcQAREQAREQAREQAREQARk9IGcanueGuLaPXbQy7I/st4GN/tzlYvyIi0cdZ/njLv2hw7uwBERABERABERABERABERABERABMRWQAREQARkvvuBlG5kNOswzQn6Nr8uvi1G3I7+3I3+2rvaMD3caMpqvAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIPPdDyR+0Rw5PHeCvs2zT8Lrc/Rfi63HBaPut34dj9wK3DFvQrjXm4i8C0tABERABERABERABERABERABERABERABERABOT59wNxgh5vCDziyeoRX8do0fB98SaEmRbzFBABERABERABERABcaISEAEREAEREAEREAERkNEDctUTdOtBHw6MZ5x0jhB//mc309fi+3O7exx/tx7vVwucgAiIE5SvSUAEREAExAnK1yQgAiIgAuIEJSC+FgEZPSD3OkGfeTiYexE9envEQZE7oEeM3JUDMtrXNcJJ+Ncdb0aY9Txw9Jsajj7XC4iACIiACIiACIiACIiACIiACIiACIiACIiAjB6Qe36yoy5mZ5h5u8+LR+6nX1Prnx9tm/t8c9+vRz+/6b7g7/9aRjz/3SuGAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgAiIgowfk3sOlkSMy21DWkHnseNRO0rN+7656nJ1hMc8joiIgAiIgAuJ1KSACIiACIiBelwIiIALiQBUQr0sBGT0gVx+GPXtYecTwN/6aRj95PuLrG/mGPqXPO3yNM37/7vH1jXK8Xv3NNwIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIGcMiOHyGO51cd2t+y+Du9INfY5279dP7oeBZ17s6Dxz29cjIAIiIAIiIAIiIAIiIAIiIM4zAuIbKyACIiACMnpA0uHWM4fBvw48tHv00NgJ+rYbmo1q9Odu9NfeVd80MMKbD3LxFxABERABERABERABERABERDnHwEREAEREAERkNEDcs/h78jfXCfoOU/Qo39/R3/uBO727+8ZF/Pce5wJiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiICMHhBDYCfomU7Qqf9OjPb7AidwZ34TgoAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIyOgBcYJ2gp71BH2GeAicwJ05cAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIAIiIKMHxAnaCXrGE7R4CJzA3T9wAiIgAuLkLCACIiAC4iTt5CwgAiIgAuIkLSA+RwEZPSBO0E6Cs31ur4v3i9fIKPviIXAzBU5AnKQFREAEREAEREB8bgIiIAIiIALicxMQJ2cBGT0gTtA+tz0naOYkHgL38uwr0Z2kBQQBcXIWEAHxuQmIgDg5C4iACIiAICA+xwMD4gQ99gl61GEwcxr99SYeY32OAiIgAoKACIiACIiAICACIiACIiAIiICcKSCGwLR6t7A/7z7ehNDy+wKCgNgXEAEREAEREPsCIiACIiACYl9ABOQsAbnKYnaIm5Mzrxd9M8LRgRIQBERAEBABERAEBAEREAFBQBCQ0QPiZDPmycbW1ra89cPBGAREQGxtBURABERAbG0FREAEREBsbW0FREAQX/F9dTEhAgICIiAgIAiIgAgIAoKACIiA8LSAXHXxONt5t8Go+7aG+2ffFxBbAREQWwEREAGxFRBbAREQAbEVEFsBOUtA3GxI3GxtnazdLOzp78LyDRMQW1sBERABERBbWwEREAEREFtbARGQAwPixWj4u3efuXnzge3WVkAEREAQEFsBERABQUBsBURABAQBEZDRA2L4ayvCToK23nywZ19AbAVEQGwFREBsbQXE1lZAbG0FxNZ29IAYBhtOg+H+9faHfxeWb5iAgIAIiIAICAiIgAiIgICACMhB14EYttoXOby+vTmidysgDgABQUAEREAEREAQEAEREAEREAREQEYPiEOFW7wsRtwffTvq8wc9BAQBERAQEAREQAQEAUFABERAGD0gbooE8O5Sbz4Y/l1YAgIIiIAICICACIiAAALiOpB3Mw5/z7ZvO9fW6/udNyO88y4sAREQWwEREAEREAGxFRABERABERBbAREQAUHcxM3J2sn5nSvRERABERABQUAExL6ACAgCIiD2BcS+gAwcEMNV29m2waj7traz/PAiILYCIiC2AiIgtrYCYmsrILa2AmJrO3hA/hfp+TaWSF7StgAAAABJRU5ErkJggg==" }, "cockpit5": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } };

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
    const ramp4 = { H: H_, FR, S, M };
    return { ...s, H: H_, FR, S, body: ramp4[s.body], bez: ramp4[s.bez], knobR: ramp4[s.knob], PH: PHOS[s.ph].map(rgb), PHc: PHOS[s.ph], paintC: rgb(s.paint) };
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
    function hexBolt2(P, x, y) {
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
    function rivet2(P, x, y) {
      const F = st.FR;
      P.set(x + 1, y, F[0]);
      P.set(x + 1, y + 1, F[0]);
      P.set(x, y + 1, F[0]);
      P.set(x, y, F[2]);
      P.set(x - 1, y, F[4]);
      P.set(x, y - 1, F[4]);
      P.set(x - 1, y - 1, F[6]);
    }
    const bolt = (P, x, y) => st.bolt === "rivet" ? rivet2(P, x, y) : hexBolt2(P, x, y);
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
    function annSprite(text, tw2, th, lvl) {
      const ramp4 = (lvl === 2 ? ["#7a140c", "#c42618", "#ff3a2a", "#ff7a60"] : ["#8a4a08", "#d08010", "#ffb030", "#ffd880"]).map(rgb), ink = lvl === 2 ? 2754052 : 3807748;
      return sprite2(tw2, th, (P) => {
        for (let j = 0; j < th; j++) for (let i = 0; i < tw2; i++) {
          const t = 1 - Math.hypot((i - tw2 / 2) / (tw2 / 2), (j - th / 2) / (th / 2)) * 0.75;
          P.set(i, j, j === 0 ? ramp4[3] : pick(ramp4, t, i, j));
        }
        glyphs(text, Math.round((tw2 - textWidth(text)) / 2), 2, (a, b) => P.set(a, b, ink));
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
      if (st.rivets) for (let x = s.x + 10; x < s.x + s.w - 8; x += 10) rivet2(P, x, s.y + 10);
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
    function build(k, fitted, glassAt) {
      st = styleOf(k);
      SPR = sprites();
      const P = painter(W, H, glassAt), o = { inst: [], parts: [], ctl: [], scr: [], glass: [] };
      (KIT[k] || KIT.cockpit1).forEach((s, ord) => {
        if (s.mod && !fitted.has(s.mod)) {
          if (s.kind !== "range") blank(P, s);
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
      built = { k, P, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: KIT[k].length };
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
          } else PICS[sc.id](sc, C);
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
        vx.drawImage(sc.glare, sc.x, sc.y);
      }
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
      const ph = phase(C, p.ord), on2 = live && !(ph && ph.boot != null && ph.boot < 0) && !(ph && ph.gone);
      if (on2) {
        p.a += ((C.R.roll ?? 0.28 * Math.sin(C.f * 4e-3)) - p.a) * 0.05;
        p.pp += ((C.R.pitch ?? 3 * Math.sin(C.f * 31e-4)) - p.pp) * 0.05;
      }
      if (C.f % 2 === 0 || !p.drawn || p.wasDark !== C.dark) {
        p.drawn = true;
        p.wasDark = C.dark;
        const a = p.a + (s === 1 && on2 ? (C.rnd() - 0.5) * 0.25 : 0), ca = Math.cos(a), sa = Math.sin(a), d = p.img.data, r = p.r, off = C.dark;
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
          if (off || !on2) c = off ? offColour(c, 0) : mixc(c, 1053728, 0.55);
          d[o] = c >> 16;
          d[o + 1] = c >> 8 & 255;
          d[o + 2] = c & 255;
          d[o + 3] = 255;
        }
        p.cx.putImageData(p.img, 0, 0);
      }
      vx.drawImage(p.c, p.x - p.r, p.y - p.r);
      if (on2) {
        const k = "#ffb030";
        for (const dx of [-5, -4, -3, 3, 4, 5]) fill(vx, k, p.x + dx, p.y);
        fill(vx, k, p.x, p.y + 1);
        fill(vx, k, p.x - 1, p.y);
        const [tx, ty, tw2, th] = p.tape, hd = C.R.heading != null ? C.R.heading / 360 * 48 : C.f * 0.15, ink = C.PHc[3];
        for (let x = 0; x < tw2; x++) {
          const q = x + hd | 0;
          if (q % 4 === 0) {
            fill(vx, ink, tx + x, ty + th - 2);
            if (q % 12 === 0) fill(vx, ink, tx + x, ty + th - 3);
          }
        }
        fill(vx, C.PHc[4], tx + (tw2 >> 1), ty + 1);
        fill(vx, C.PHc[4], tx + (tw2 >> 1), ty + 2);
      }
      for (const [lx, ly, c] of p.lamps) {
        const v = gate(C, p, c === "g" ? 1 : s === 1 ? 1 : 0);
        if (v) vx.drawImage(litLamp(c), lx, ly);
      }
    }
    return { build, draw, get built() {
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
    const edgeImg = K.imageData(), edgeC = K.canvasOf(), edgeX = edgeC.getContext("2d");
    const { px, line } = K, R = (c, x, y, w, h) => {
      K.vx.fillStyle = c;
      K.vx.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const pal2 = () => KIT_STYLE[K.ship()] || KIT_STYLE.cockpit6;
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
      const P = pal2(), f = K.frame();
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
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const e = Math.min(x, y, W - 1 - x, H - 1 - y);
          if (e >= EDGE) {
            x = W - 1 - EDGE;
            continue;
          }
          if (dz2(x, e) < a * (1 - e / EDGE)) {
            const o = (y * W + x) * 4;
            d[o] = 255;
            d[o + 1] = 42;
            d[o + 2] = 26;
            d[o + 3] = 255;
          }
        }
        edgeX.putImageData(edgeImg, 0, 0);
      }
      K.vx.drawImage(edgeC, 0, 0);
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
      emitter(on2) {
        X.cut = !!on2;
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

  // src/door.js
  var hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var CX = 200;
  var CY = 150;
  var OPENING = {
    plug: (() => {
      const x0 = 112, y0 = 38, w = 176, h = 226, r = 22, cx = x0 + w / 2, cy = y0 + h / 2;
      return { box: [x0, y0, w, h], sd: (x, y) => {
        const qx = Math.abs(x - cx) - w / 2 + r, qy = Math.abs(y - cy) - h / 2 + r;
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      } };
    })(),
    blast: (() => {
      const x0 = 106, y0 = 36, x1 = 294, y1 = 266, c = 18;
      return { box: [x0, y0, x1 - x0, y1 - y0], sd: (x, y) => {
        const dx = Math.max(x0 - x, x - x1), dy = Math.max(y0 - y, y - y1), dc = (Math.abs(x - CX) - (x1 - x0) / 2 + Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + c) / Math.SQRT2;
        return Math.max(dx, dy, dc);
      } };
    })(),
    iris: { box: [87, 37, 226, 226], sd: (x, y) => Math.hypot(x - CX, y - CY) - 113 },
    double: { box: [118, 36, 164, 230], sd: (x, y) => {
      const rect = Math.max(118 - x, x - 282, y - 266), arc = y < 118 ? Math.hypot(x - CX, y - 118) - 82 : Math.max(118 - x, x - 282);
      return y < 118 ? arc : rect;
    } }
  };
  var DOOR_EVENTS = {
    plug: [[0.15, "unlock"], [0.35, "vent"], [0.55, "move"], [2, "open"]],
    blast: [[0.15, "unlock"], [0.35, "unlock"], [0.5, "vent"], [0.9, "move"], [2, "open"]],
    iris: [[0.2, "unlock"], [0.35, "vent"], [0.6, "move"], [1.8, "open"]],
    double: [[0.25, "unlock"], [0.5, "vent"], [0.55, "move"], [1.75, "open"]]
  };
  function ditherMask(env, lv) {
    const tile = env.createCanvas(4, 4), tx = tile.getContext("2d"), im = tx.createImageData(4, 4);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (BAYER[y][x] < lv) im.data[(y * 4 + x) * 4 + 3] = 255;
    tx.putImageData(im, 0, 0);
    const m = env.createCanvas(W, H), mx = m.getContext("2d");
    mx.fillStyle = mx.createPattern(tile, "repeat");
    mx.fillRect(0, 0, W, H);
    return m;
  }
  function palOf(k) {
    const K = KIT_STYLE[k] || KIT_STYLE.cockpit6, h = (r) => r.map(hex);
    const HH = h(K.H), B = K.body === "M" ? [HH[0], HH[2], HH[3], HH[4], HH[5], HH[6], hex(K.FR[3])] : h(K[K.body]);
    return { K, H: HH, FR: h(K.FR), S: h(K.S), B, HAZ: ENTRY[k].haz.map(hex), paint: hex(K.paint), light: hex(ENTRY[k].light) };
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
    const F = FLAVOURS[flav], shape2 = shapeOf(R, v), N = framesOf(R), seed = R * 7919 + v * 104729 + flav.length * 31 + flav.charCodeAt(0) * 977 | 0;
    const r = mulberry(seed), n = shape2 === "billow" ? 48 : shape2 === "burst" ? 14 : 24;
    const rag = Array.from({ length: n }, (_, k) => shape2 === "burst" ? k % 2 ? 0.42 + r() * 0.2 : 0.86 + r() * 0.14 : 0.72 + r() * 0.28);
    const lumps = shape2 === "billow" ? Array.from({ length: 9 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]) : [];
    const th = r() * 6.28, ct = Math.cos(th), st = Math.sin(th), lop = shape2 === "lopsided";
    const t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)) * (lop ? 0.74 : 1), heat = 1 - t;
    const reach = (rad * (lop ? 1.4 : 1.25)) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
    lumps.forEach(([la, lr, ls], k) => {
      lx[k] = Math.cos(la) * lr * rad;
      ly[k] = Math.sin(la) * lr * rad;
      lw[k] = ls * rad * 1.6;
    });
    const ramp4 = [...F.pal, ...F.smoke], last = ramp4.length - 1, burnt = (t - 0.55) * 1.8;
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
        const val = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3, c = ramp4[Math.max(0, Math.min(last, Math.floor(val * ramp4.length * 0.6)))], o = (y * S + x) * 4;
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
    function puff(x, y, flav, vx = 0, vy = 0, si = 1, max = 50, layer2 = "in") {
      if (puffs.length > 160) return;
      puffs.push({ x, y, vx, vy, flav: FLAVOURS[flav] ? flav : "fuel", si, s0: si, life: 0, max, layer: layer2 });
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
      const pal2 = FLAVOURS[B.flav].pal, sm = FLAVOURS[B.smokeFlav].smoke, u = t / g.life;
      const parts = g.kind === "double" ? [[g.sp * 1.6, pal2[0], 1, 0], [g.sp, pal2[2], 2, 3]] : [[g.sp, null, g.size, 0]];
      for (const [sp, col0, size, lag] of parts) {
        const tt = t - lag;
        if (tt < 0) continue;
        const R = 4 + tt * sp;
        if (R > 260) continue;
        const c = col0 || (g.kind === "dust" ? sm[(tt >> 2) % 2] : u < 0.25 ? pal2[0] : u < 0.55 ? pal2[2] : pal2[4]), keep = (g.kind === "dust" ? 0.55 : 1) - u;
        vx.fillStyle = css2(c);
        const ca = Math.cos(g.rot), sa = Math.sin(g.rot), stp = Math.max(0.012, 1.6 / R);
        for (let a = 0; a < 6.283; a += stp) {
          const ex = Math.cos(a) * R, ey = Math.sin(a) * R * g.ratio, x = Math.round(B.x + ex * ca - ey * sa), y = Math.round(B.y + ex * sa + ey * ca);
          if (dz3(x, y) < keep) vx.fillRect(x, y, size, size);
        }
      }
    }
    function draw(vx, layer2, which = "all") {
      const calm = K.calm && K.calm();
      if (which !== "young") for (const p of puffs) {
        if (p.layer !== layer2) continue;
        const lv = 4 - Math.floor(p.life / p.max * 4);
        if (lv < 1) continue;
        blit(vx, puffOf(p.flav, p.si, lv), Math.round(p.x), Math.round(p.y), false, 0);
      }
      for (const B of list) {
        if (B.layer !== layer2 || B.t < 1) continue;
        if (which === "young" && B.t >= 30) continue;
        if (which === "old" && B.t < 30) continue;
        const pal2 = FLAVOURS[B.flav].pal;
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
            const [x0, y0] = tg.trail[k], [x1, y1] = tg.trail[k + 1], n = Math.max(1, Math.ceil(hyp(x1 - x0, y1 - y0))), ci = Math.min(pal2.length - 1, k + (u * 3 | 0)), w = k < 2 && u < 0.6 ? 2 : 1;
            vx.fillStyle = css2(pal2[ci]);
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
          vx.fillStyle = css2(u < 0.3 ? pal2[0] : u < 0.6 ? pal2[2] : pal2[4]);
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
    const toScreen = (o) => [VPX + o.X / o.z, VPY + o.Y / o.z];
    const kit = createBlasts({ envKey: K.envKey, canvasOf: K.canvasOf, emit: K.emit, calm: K.calm }, (x, y, str, reach, flav, layer2) => A && kick(x, y, str, reach, flav, layer2));
    const seed = () => rnd() * 4294967296 >>> 0;
    function start(o = {}) {
      if (A) return A.kind;
      const kind = PLANS[o.kind] ? o.kind : pick3();
      const P = PLANS[kind], x = o.x ?? (kind === "impact" ? rnd() < 0.5 ? 40 + rnd() * 60 : 300 + rnd() * 60 : 120 + rnd() * 160), y = o.y ?? (kind === "core" ? 270 : kind === "impact" ? 80 + rnd() * 120 : 120 + rnd() * 80);
      const pal2 = palOf(K.ship()), sr = mulberry(rnd() * 1e9 | 0);
      A = {
        kind,
        P,
        x: Math.round(x),
        y: Math.round(y),
        f: 0,
        stage: "meltdown",
        pal: pal2,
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
        for (let k = 0; k < 3; k++) add("fuel", 40 + rnd() * 320, 40 + rnd() * 200, { R: 48, flav: "oil", delay: 40 + rnd() * 30 });
      } else if (A.kind === "chain") {
        const ex = s > 0 ? 410 : -10, ey = y + (rnd() - 0.5) * 60;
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
    function kick(x, y, str, reach, flav, layer2) {
      if (layer2 === "in" && A.pieces) for (const p of A.pieces) {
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
      const ps = (A.pieces || []).filter((p) => p.x > 0 && p.x < W && p.y > 0 && p.y < H);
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
        K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx2))), y: Math.round(Math.max(0, Math.min(H, sy2))) });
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
      K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) });
    }
    function pelt() {
      const g = K.panes().filter((p) => !K.blown(p.i) && !K.failing(p.i));
      if (!g.length) return;
      let tx = 0, ty = 0;
      for (let k = 0; k < 40; k++) {
        tx = 30 + rnd() * 340;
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
        K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) });
        return;
      }
      const z = drift ? 0.7 + rnd() * 0.5 : 0.3 + rnd() * 0.35, k = drift ? 0.25 : wave ? 1.3 : 1;
      const p = { type, rear: true, cls: drift ? "stay" : "fling", spr: PARTS[type](K, A.pal, A.sr), X: (sx - VPX) * z, Y: (sy - VPY) * z, z, vX: Math.cos(a) * rnd() * 2 * k, vY: Math.sin(a) * rnd() * 2 * k, vz: (0.03 + rnd() * 0.06) * k, a: rnd() * 6.28, va: (rnd() - 0.5) * (drift ? 0.06 : 0.35), burn: !drift && rnd() < 0.7, life: 0, drag: 1, flav: type === "core" ? "reactor" : type === "tank" ? "oil" : "fuel" };
      A.parts.push(p);
      K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) });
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
      const [cols, rows] = A.P.grid, cw = W / cols, ch = H / rows, r = A.sr, N = cols * rows, sx = new Float32Array(N), sy = new Float32Array(N);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        sx[j * cols + i] = (i + 0.15 + r() * 0.7) * cw;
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
        own: new Int16Array(W * H).fill(-1),
        clear: K.clearMask(),
        WX: Float32Array.from({ length: H }, (_, y) => 7 * Math.sin(y * 0.19 + ph)),
        WY: Float32Array.from({ length: W }, (_, x) => 7 * Math.sin(x * 0.17 + ph * 2)),
        J: Float32Array.from({ length: 64 }, (_, k) => 3 * Math.sin(k * 0.61 + ph))
      };
    }
    function cutRows(n) {
      const C2 = A.cut;
      if (!C2 || C2.y >= H) return;
      const { cols, rows, cw, ch, sx, sy, own, clear, WX, WY, J } = C2;
      for (const y1 = Math.min(H, C2.y + n); C2.y < y1; C2.y++) {
        const y = C2.y;
        for (let x = 0; x < W; x++) {
          const j = y * W + x;
          if (clear[j]) continue;
          const wx = x + Math.round(WX[y] + J[y + (x >> 4) & 63]), wy = y + Math.round(WY[x] + J[x + (y >> 4) + 17 & 63]);
          const ci = Math.max(0, Math.min(cols - 1, wx / cw | 0)), cj = Math.max(0, Math.min(rows - 1, wy / ch | 0));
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
      const snap = A.snap || K.canvasOf(W, H), sxc = snap.getContext("2d");
      if (!A.snap) sxc.drawImage(K.view, 0, 0);
      const src = sxc.getImageData(0, 0, W, H).data, { own, N } = A.cut, r = A.sr;
      const box = new Int16Array(N * 4);
      for (let k = 0; k < N; k++) {
        box[k * 4] = W;
        box[k * 4 + 1] = H;
        box[k * 4 + 2] = -1;
        box[k * 4 + 3] = -1;
      }
      for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) {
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
        if (box[k * 4 + 2] < 0) continue;
        const w = box[k * 4 + 2] - box[k * 4] + 1, h = box[k * 4 + 3] - box[k * 4 + 1] + 1, c = K.canvasOf(w, h), cx = c.getContext("2d"), im = cx.createImageData(w, h), g = K.canvasOf(w, h), gx = g.getContext("2d"), gm = gx.createImageData(w, h);
        made[k] = { c, cx, im, d: im.data, g, gx, gm, gd: gm.data, n: 0 };
      }
      for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) {
        const k = own[j];
        if (k < 0 || src[j * 4 + 3] < 8) continue;
        const m = made[k], d = m.d;
        m.n++;
        const o = ((y - box[k * 4 + 1]) * (box[k * 4 + 2] - box[k * 4] + 1) + (x - box[k * 4])) * 4, edge = own[j - 1] !== k || own[j + 1] !== k || own[j - W] !== k || own[j + W] !== k;
        const t = edge ? 0.75 : own[j - 2] !== k || own[j + 2] !== k || own[j - 2 * W] !== k || own[j + 2 * W] !== k ? 0.25 : 0;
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
        const gx = 20 + r() * 360, gy = 10 + r() * 250;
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
      A.pieces = A.pieces.filter((p) => !p.gone && p.x > -p.w * p.s && p.x < W + p.w * p.s && p.y > -p.h * p.s && p.y < H + p.h * p.s);
    }
    function drawBroken() {
      vx.imageSmoothingEnabled = false;
      if (A.quake > 0.5 && !K.calm()) {
        vx.setTransform(1, 0, 0, 1, Math.round((rnd() - 0.5) * A.quake), Math.round((rnd() - 0.5) * A.quake));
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
      vx.setTransform(1, 0, 0, 1, 0, 0);
    }
    function drawFade() {
      if (A.stage !== "dark" && A.stage !== "gone") return;
      const u = Math.min(1, (A.f - A.darkAt) / S60(A.P.darkLen));
      let lv = Math.round(16 * u * u * (3 - 2 * u));
      if (lv < 16 && lv > 3 && rnd() < 0.12) lv = Math.max(0, lv - 4);
      vx.setTransform(1, 0, 0, 1, 0, 0);
      if (lv >= 16) {
        vx.fillStyle = "#000";
        vx.fillRect(0, 0, W, H);
      } else if (lv > 0) {
        vx.fillStyle = vx.createPattern(tiles[lv], "repeat");
        vx.fillRect(0, 0, W, H);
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
      vx.setTransform(1, 0, 0, 1, 0, 0);
      vx.fillStyle = `rgba(${c},${a})`;
      vx.fillRect(0, 0, W, H);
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
            if (!A.snap) A.snap = K.canvasOf(W, H);
            const c = A.snap.getContext("2d");
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.clearRect(0, 0, W, H);
            c.drawImage(K.view, 0, 0);
            A.pre++;
          }
          vx.setTransform(1, 0, 0, 1, 0, 0);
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
  function createCockpit(o = {}) {
    const env = o.env || browserEnv();
    const canvasOf = (w = W, h = H) => env.createCanvas(w, h);
    const imageData = (w = W, h = H) => env.createImageData(w, h);
    const view = o.canvas || canvasOf(), vx = view.getContext("2d");
    vx.imageSmoothingEnabled = false;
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
      const e = Math.ceil(sc) + 1, N = 2 * e + 3, x0 = Math.round(p.x), y0 = Math.round(p.y), flat2 = Math.abs(Math.cos(p.a * 1.7)), sa = Math.sin(p.a), ca = Math.cos(p.a);
      const g = N * N <= chunkG.length ? chunkG : new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const di = i - e - 1, dj = j - e - 1;
        let c = false;
        const x = x0 + di + 0.5, y = y0 + dj + 0.5;
        if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1 && (flat2 >= 0.25 || Math.abs(di * sa - dj * ca) <= 0.8)) {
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
      vx.globalAlpha = 0.45 + 0.35 * flat2;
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
    let ck, pane, din, paneInfo, paneList, frameList, imgOn = null, imgOff = null, ready = Promise.resolve();
    let artOn = null, artOff = null;
    const sized = (img) => {
      if (img.width === W && img.height === H) return img;
      const c = canvasOf(), x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(img, 0, 0, W, H);
      return c;
    };
    const setArt = (on2, off) => {
      imgOn = on2;
      imgOff = off;
      artOn = on2 && sized(on2);
      artOff = off && sized(off);
    };
    const art = (x, on2) => {
      if (PF.cache) x.drawImage(on2 ? artOn : artOff, 0, 0);
      else x.drawImage(on2 ? imgOn : imgOff, 0, 0, W, H);
    };
    let frame = 0, onA = 1, flick = 0, acc = 0;
    function loadShip(k) {
      if (!SHIP_DATA[k]) throw new Error("cockpit-gen: unknown ship " + k);
      ck = k;
      const d = SHIP_DATA[k];
      pane = new Int8Array(W * H);
      let i = 0;
      for (const run of d.rle.split(",")) {
        const [v, n] = run.split(":").map(Number);
        pane.fill(v, i, i + n);
        i += n;
      }
      paneInfo = d.panes;
      paneList = paneInfo.map(() => []);
      frameList = [];
      shardsOf = [];
      shardAhead = null;
      for (let j = 0; j < W * H; j++) (pane[j] >= 0 ? paneList[pane[j]] : frameList).push(j);
      din = new Uint8Array(W * H).fill(255);
      const q = [];
      for (const j of frameList) {
        din[j] = 0;
        q.push(j);
      }
      for (let h = 0; h < q.length; h++) {
        const j = q[h], x = j % W, y = j / W | 0, nd = din[j] + 1;
        if (nd > 40) continue;
        for (const k2 of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1]) if (k2 >= 0 && din[k2] > nd) {
          din[k2] = nd;
          q.push(k2);
        }
      }
      const given = o.images && o.images[k];
      if (given) {
        setArt(given.on, given.off);
        ready = Promise.resolve();
      } else {
        setArt(null, null);
        ready = Promise.all([env.loadImage(ART[k].on), env.loadImage(ART[k].off)]).then(([a, b]) => {
          if (ck === k) setArt(a, b);
        });
      }
      reset();
      return ready;
    }
    const glassAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= 0 && y >= 0 && x < W && y < H && pane[y * W + x] >= 0;
    };
    const frameAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= 0 && y >= 0 && x < W && y < H && pane[y * W + x] < 0;
    };
    const paneAt = (x, y) => glassAt(x, y) ? pane[(y | 0) * W + (x | 0)] : -1;
    const layer2 = () => {
      const c = canvasOf();
      return { img: imageData(), c, x: c.getContext("2d"), dirty: false, ink: false, part: false, x0: W, y0: H, x1: -1, y1: -1 };
    };
    const L = { glass: layer2(), fluid: layer2(), frame: layer2(), burn: layer2(), screen: layer2() };
    const px32 = (l) => l.u32 || (l.u32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, W * H));
    function put(lay, x, y, c) {
      x |= 0;
      y |= 0;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      lay.ink = true;
      const i = (y * W + x) * 4, d = lay.img.data, A = c[3] / 255, B = d[i + 3] / 255, oo = A + B * (1 - A);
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
        l.x0 = W;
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
        const x = j % W, y = j / W | 0;
        if ((x * 7 + y * 3) % 5 === 0) G(x, y, [215, 225, 240, 70]);
      }
      for (let k = 0; k < Math.max(12, paneList[p].length / 900); k++) {
        const j = paneList[p][r() * paneList[p].length | 0];
        crack(j % W, j / W | 0, r() * 6.28, 10 + r() * 25, true, r);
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
        const x = j % W, y = j / W | 0, a = Math.atan2(y - c.cy, x - c.cx);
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
        put(L.glass, j % W, j / W | 0, SHARD[list[i + 1]]);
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
      const ox = 40 + rnd() * 320;
      return [ox, H + 4, -Math.PI / 2 + (rnd() - 0.5) * spread];
    }
    function glassSpot(y0, y1) {
      let big = -1;
      for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && (big < 0 || paneList[q].length > paneList[big].length)) big = q;
      for (let k = 0; k < 300; k++) {
        const x = 20 + rnd() * 360, y = y0 + rnd() * (y1 - y0), p = paneAt(x, y);
        if (p >= 0 && !S.blown.has(p) && (p === big || k > 150)) return [Math.round(x), Math.round(y)];
      }
      const j = paneList[0][rnd() * paneList[0].length | 0];
      return [j % W, j / W | 0];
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
      const v = choose(rnd, [["splat", 2], ["crown", 1], ["smear", 1]]), cx = 40 + rnd() * 320, cy = 150 + rnd() * 130;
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
          const [ox, oy, base] = fromBelow(0.9);
          film(F, Math.round(ox + Math.cos(base) * 110), Math.round(oy + Math.sin(base) * 110), 60 + (rnd() * 30 | 0), 45 + (rnd() * 20 | 0), OIL.film, 0.9);
          for (let k = 0; k < 12 + rnd() * 6; k++) {
            const a = base + (rnd() - 0.5) * 0.9, len = 60 + rnd() * 160;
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
          const side = rnd() < 0.5, ox = side ? -6 : W + 6, oy = 170 + rnd() * 110, base = side ? -(0.15 + rnd() * 0.45) : Math.PI + 0.15 + rnd() * 0.45;
          for (let k = 0; k < 80 + rnd() * 40; k++) {
            const a = base + (rnd() - 0.5) * 0.8, s = 40 + Math.pow(rnd(), 0.8) * 300, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 0.8 + rnd() * 2.6 * (1 - s / 400);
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
          const [ox, oy, base] = fromBelow(0.5);
          film(F, Math.round(ox + Math.cos(base) * 120), Math.round(oy + Math.sin(base) * 120), 80, 55, [...C.film, 40], 0.9);
          for (let k = 0; k < 1100; k++) {
            const a = base + (rnd() - 0.5) * 1.1, s = 20 + Math.pow(rnd(), 0.7) * 220;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...C.mist, 110 + rnd() * 100]);
          }
          for (let k = 0; k < 40; k++) {
            const a = base + (rnd() - 0.5) * 1, s = 40 + rnd() * 180, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s;
            bead(x, y, 1 + rnd());
            if (rnd() < 0.25) run(x, y + 2, 6 + rnd() * 18);
          }
        } else if (v === "jet") {
          const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1, sp = 4 + rnd() * 1.3, gx = (rnd() - 0.5) * 0.05;
          let x = 40 + rnd() * 320, y = H + 2, vx2 = Math.cos(a) * sp, vy = Math.sin(a) * sp;
          for (let k = 0; k < 160 && y > 8 && x > 0 && x < W; k++) {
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
        const v = choose(rnd, FLUID_VARIANTS.hydraulics, wantV), side = rnd() < 0.5, ox = side ? -4 : W + 4, oy = 160 + rnd() * 100, base = (side ? 0 : Math.PI) + (rnd() - 0.5) * 0.6;
        const splat = (x, y, rad) => {
          blob(F, x, y, rad, HYD.core, HYD.rim, 0.3);
          F(x - rad * 0.4, y - rad * 0.4, HYD.hi);
        };
        const run = (x, y, wide) => drip(x, y, 6 + rnd() * 24, 0.3 + rnd() * 0.4, HYD.core, wide, false, null, HYD.hi);
        if (v === "spatter") {
          for (let k = 0; k < 7 + rnd() * 4; k++) {
            const a = base + (rnd() - 0.5) * 0.7, s = 30 + rnd() * 170, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 2 + rnd() * 4;
            splat(x, y, rad);
            if (rnd() < 0.5) run(x, y + rad - 1, rad > 3.5);
          }
          for (let k = 0; k < 160; k++) {
            const a = base + (rnd() - 0.5) * 0.9, s = 20 + rnd() * 220;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, HYD.rim);
          }
        } else if (v === "jet") {
          const sp = 4 + rnd() * 1.5, a = (side ? -0.35 : Math.PI + 0.35) + (rnd() - 0.5) * 0.4;
          let x = ox, y = oy, vx2 = Math.cos(a) * sp, vy = Math.sin(a) * sp;
          let ph = 0, on2 = 4 + (rnd() * 3 | 0), off = 2 + (rnd() * 4 | 0);
          for (let k = 0; k < 120 && x > -8 && x < W + 8 && y < H; k++) {
            x += vx2 * (0.85 + rnd() * 0.3);
            y += vy;
            vy += 0.04;
            ph++;
            if (ph > on2 + off) {
              ph = 0;
              on2 = 3 + (rnd() * 4 | 0);
              off = 1 + (rnd() * 5 | 0);
            }
            if (ph > on2) {
              if (rnd() < 0.3) F(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, HYD.rim);
              continue;
            }
            const rad = 0.9 + (ph === on2 >> 1 ? 1 + rnd() : 0) + rnd() * 0.6;
            splat(x + (rnd() - 0.5) * 2, y + (rnd() - 0.5) * 2, rad);
            if (ph === on2 && rnd() < 0.7) run(x, y + rad, rad > 2);
          }
        } else {
          for (let k = 0; k < 600; k++) {
            const a = base + (rnd() - 0.5) * 0.9, s = 20 + Math.pow(rnd(), 0.8) * 230;
            F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...HYD.mist, 90 + rnd() * 100]);
          }
          for (let k = 0; k < 2 + rnd() * 3; k++) {
            const a = base + (rnd() - 0.5) * 0.6, s = 60 + rnd() * 160;
            crown(F, ox + Math.cos(a) * s, oy + Math.sin(a) * s, 2.5 + rnd() * 2.5, HYD, 1 + (rnd() * 2 | 0), false, null);
          }
        }
      },
      leak() {
        const j = paneList[0][rnd() * paneList[0].length | 0], x = j % W, y = Math.min(j / W | 0, 150);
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
      const base = Math.round(18 * clamp01(f.i * f.air)), top = base ? Math.min(18, base + (f.flare ? 3 : 0) + (fuelOf(f).arcs ? 2 : 0)) : 0, wd = FW / 2 * (f.w || 1), sw = Math.sin(frame * 0.021 + f.ph);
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
        const base = y > f.y - 6;
        put(L.burn, x, y, base ? [10, 7, 6, 110] : d < 0.5 ? [16, 11, 8, 70] : [22, 16, 12, 40]);
        if (base && rnd() < 0.08) put(L.burn, x, y, [60, 22, 10, 200]);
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
      const pal2 = fuelOf(f).pal, lift = (x) => Math.round(Math.pow(Math.abs(x - FW / 2 + 0.5) / (FW / 2), 1.6) * 7 + 1.2 * Math.sin(x * 1.7 + f.ph));
      plotBegin(f.x - FW / 2, f.y - FH - 10, FW, FH + 16);
      if (f.air > 0) for (let x = 2; x < FW - 2; x++) {
        const e = 1 - Math.abs(x - FW / 2 + 0.5) / (FW / 2), h = Math.round(e * 2.5 + (rnd() < 0.3 ? 1 : 0));
        for (let y = 0; y <= h; y++) plot(f.x - FW / 2 + x, f.y + 2 - y - lift(x) * 0.4, y === h ? rnd() < 0.3 ? "#ffb33c" : "#c8501a" : rnd() < 0.15 ? "#e8721c" : "#5a1c0c");
      }
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const v = f.heat[y * FW + x];
        if (!v) continue;
        if (y >= FH - 3 && rnd() < (y - (FH - 4)) * 0.25) continue;
        plot(f.x - FW / 2 + x, f.y - FH + 1 + y - lift(x), pal2[v]);
      }
      plotEnd();
    }
    function drawFireball(f) {
      const Rr = 4 + 7 * f.i, cx = f.x, cy = f.y - 8, t = frame, pal2 = fuelOf(f).pal, span = Math.ceil(Rr * 2.8) + 3;
      plotBegin(Math.round(cx - Rr * 1.4) - 1, Math.round(cy - Rr * 1.4) - 1, span, span);
      for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
        const a = Math.atan2(y, x), e = 1 + 0.2 * Math.sin(a * 3 + t * 0.11 + f.ph) + 0.1 * Math.sin(a * 7 - t * 0.19), d = hyp(x, y) / (Rr * e);
        if (d > 1) continue;
        const c = d < 0.3 ? pal2[18] : d < 0.55 ? pal2[15] : d < 0.78 ? pal2[11] : d < 0.92 ? pal2[7] : BAYER[cy + y & 3][cx + x & 3] < 8 ? "#5a6cff" : "#3a2a6e";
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
        const j = frameList[rnd() * frameList.length | 0], fx = j % W, fy = j / W | 0, d = (fx - x) ** 2 + (fy - y) ** 2;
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
        const s = 0.15 + rnd() * 0.85, x = 200 + Math.cos(th) * s * 190 + (rnd() - 0.5) * 40, y = 140 + Math.sin(th) * s * 130 + (rnd() - 0.5) * 40;
        if (wantFrame ? frameAt(x, y) && frameAt(x + 4, y) && frameAt(x - 4, y) && frameAt(x, y + 4) && frameAt(x, y - 4) && y < 270 : glassAt(x, y)) return [x | 0, y | 0];
      }
      const j = paneList[0][rnd() * paneList[0].length | 0];
      return [j % W, j / W | 0];
    }
    function podOver(c) {
      for (let y = 0; y < 110; y++) for (let x = c - 6; x <= c + 6; x++) if (x >= 0 && x < W && SOLID[y * W + x]) return true;
      return false;
    }
    function ceilingAnchor(x) {
      for (let k = 0; k < 800; k++) {
        const c = Math.round(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2));
        if (c < 8 || c > W - 8) continue;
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
      const at = ceilingAnchor(x ?? 30 + rnd() * 340);
      if (!at) return;
      const [x0, y0] = at, n = 2 + (rnd() * 4 | 0);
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
      if (S.blown.has(p)) return;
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
      const r = mulberry(f.seed), pts = [], on2 = (x, y) => paneAt(x, y) === f.p, n = 9 + (r() * 6 | 0), ang = [];
      const walk = (x, y, a, s, len, depth) => {
        for (let k = 0; k < len; k++) {
          if (k % 4 === 0) a += (r() - 0.5) * 0.2;
          x += Math.cos(a);
          y += Math.sin(a);
          s++;
          if (!on2(Math.round(x), Math.round(y))) return;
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
            if (on2(x, y)) pts.push([x, y, R2 * 1.2, 2]);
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
        [x, y] = m ? [m.x, m.y] : [j % W, j / W | 0];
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
          const x = j % W, y = j / W | 0;
          P.push({ k: "shard", x, y, vx: ((paneInfo[p].cx - x) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), vy: ((paneInfo[p].cy - y) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), life: 0, max: (30 + rnd() * 30) / (0.25 + 0.75 * force) });
        }
      }
      {
        const n = paneList[p].length, big = Math.min(9, 3 + (n / 3500 | 0)), mid = Math.min(16, 4 + (n / 1600 | 0)), sp = 0.25 + 0.75 * force;
        for (let k = 0; k < big + mid; k++) {
          const j = paneList[p][rnd() * n | 0], x = j % W, y = j / W | 0, s = k < big ? 6 + rnd() * 5 : 2 + rnd() * 1.8, nv = 4 + (rnd() * 3 | 0), shape2 = [];
          for (let v = 0; v < nv; v++) shape2.push([v / nv * 6.28 + (rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.5]);
          const slow = k < big ? 0.6 : 0.9;
          P.push({ k: "chunk", x, y, vx: ((paneInfo[p].cx - x) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, vy: ((paneInfo[p].cy - y) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.35, s, shape: shape2, g: rnd() * 40 | 0, life: 0, max: (55 + rnd() * 45) / (0.35 + 0.65 * force) });
        }
      }
      for (let k = 0; k < 30 * force; k++) {
        const j = frameList[rnd() * frameList.length | 0];
        P.push({ k: "debris", x: j % W, y: j / W | 0, vx: 0, vy: 0, life: 0, max: 200, c: ["#8a8f99", "#a89c84", "#5a5048", "#6c6258", "#3a3a40"][rnd() * 5 | 0] });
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
      const c = space.getContext("2d"), g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#142a78");
      g.addColorStop(1, "#2a2a9c");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      const r = mulberry(7);
      for (let i = 0; i < 260; i++) {
        c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff";
        c.fillRect(r() * W | 0, r() * H | 0, 1, 1);
      }
    })();
    let bigSpace = null;
    function drawSpace(roll) {
      if (!roll) return vx.drawImage(space, 0, 0);
      if (!bigSpace) {
        bigSpace = canvasOf(520, 520);
        const c = bigSpace.getContext("2d"), g = c.createLinearGradient(0, 0, 520, 520);
        g.addColorStop(0, "#142a78");
        g.addColorStop(1, "#2a2a9c");
        c.fillStyle = g;
        c.fillRect(0, 0, 520, 520);
        const r = mulberry(7);
        for (let i = 0; i < 590; i++) {
          c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff";
          c.fillRect(r() * 520 | 0, r() * 520 | 0, 1, 1);
        }
      }
      vx.save();
      vx.translate(200, 150);
      vx.rotate(-roll);
      vx.drawImage(bigSpace, -260, -260);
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
        for (let x = 0; x < W; x++) if ((BAYER[y & 3][x & 3] + 0.5) / 16 < dens) {
          const i = (y * W + x) * 4;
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
          vx.setTransform(1, 0, 0, 1, 0, 0);
          vx.fillStyle = "#000";
          vx.fillRect(0, 0, W, H);
          return;
        }
        if (AN.broken) {
          vx.setTransform(1, 0, 0, 1, 0, 0);
          vx.clearRect(0, 0, W, H);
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
        sparks(j % W, j / W | 0, 6 + rnd() * 8, false);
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
          for (let k = 0; k < 3; k++) smokePuff(rnd() * W, rnd() * S.smoke * H * 0.75, 0, 0, 90);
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
      vx.setTransform(1, 0, 0, 1, 0, 0);
      vx.clearRect(0, 0, W, H);
      const sh = S.shake > 0 && !calm ? S.shake * 0.5 : 0, [kx, ky] = kickOffset(), [jx, jy] = XT.jolt;
      const ox = Math.round((rnd() - 0.5) * sh + kx) + jx, oy = Math.round((rnd() - 0.5) * sh + ky) + jy, roll = AN.roll;
      if (S.shake > 0) S.shake--;
      vx.setTransform(1, 0, 0, 1, ox, oy);
      if (background === "space") drawSpace(roll);
      if (AN.active) AN.drawOutside();
      if (HB.count || HB.smoke) HB.draw(vx, "out");
      if (L.glass.ink) vx.drawImage(L.glass.c, 0, 0);
      if (L.fluid.ink) vx.drawImage(L.fluid.c, 0, 0);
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
        art(vx, false);
        if (onA > 0.5) art(vx, true);
      } else if (imgOff && imgOn) {
        const a = artX;
        a.clearRect(0, 0, W, H);
        a.imageSmoothingEnabled = false;
        art(a, false);
        a.globalAlpha = clamp01(onA);
        art(a, true);
        a.globalAlpha = 1;
        if (S.blown.size) {
          a.globalCompositeOperation = "destination-out";
          a.drawImage(holeC, 0, 0);
          a.globalCompositeOperation = "source-over";
        }
        vx.drawImage(artC, 0, 0);
      }
      if (L.burn.ink) vx.drawImage(L.burn.c, 0, 0);
      if (L.frame.ink) vx.drawImage(L.frame.c, 0, 0);
      vx.drawImage(onA > 0.5 ? KB.on : KB.off, 0, 0);
      lap("cabin");
      drawKit();
      if (L.screen.ink) vx.drawImage(L.screen.c, 0, 0);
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
      for (let i = P.length - 1; i >= 0; i--) if (P[i].life >= P[i].max || P[i].x < -10 || P[i].x > W + 10 || P[i].y > H + 10) P.splice(i, 1);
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
      if (hazeAt > 0) vx.drawImage(hazeC, 0, 0);
      if (online()) {
        const red = hull < 0.5, per = hull < 0.1 ? 12 : hull < 0.25 ? 40 : 110, amber = !red && energy() < 0.2;
        if (red || amber) {
          const a = (red ? hull < 0.1 ? 0.16 : 0.09 : 0.08) * (0.5 + 0.5 * Math.sin(frame / (amber ? 30 : per) * 6.28));
          vx.fillStyle = red ? `rgba(255,30,20,${a})` : `rgba(255,170,20,${a})`;
          vx.fillRect(0, 0, W, H);
        }
      }
      if (HB.count || HB.smoke) HB.draw(vx, "in");
      drawFlash();
      XT.drawTop(S);
      AN.drawTop();
      vx.setTransform(1, 0, 0, 1, 0, 0);
    }
    const LW = 100, LH = 75, warmL = new Float32Array(LW * LH), coolL = new Float32Array(LW * LH), lightImg = imageData(), lightC = canvasOf(), lightX = lightC.getContext("2d");
    const cellOn = new Uint8Array(LW * LH);
    const wasW = new Float32Array(LW * LH), wasC = new Float32Array(LW * LH), kindOf = new Uint8Array(W * H), light32 = new Uint32Array(lightImg.data.buffer, lightImg.data.byteOffset, W * H);
    const B16 = BAYER.flat().map((v) => v / 16), rgb8 = new Uint8ClampedArray(4), rgb32 = new Uint32Array(rgb8.buffer), litPx = new Uint32Array(5), litA = new Uint8Array(5);
    let cellsOn = 0, lightKey = null, lightShade = -1, lightLit = -1;
    function addLight(map, x, y, r, I) {
      const cx = x / 4, cy = y / 4, cr = r / 4;
      for (let j = Math.max(0, cy - cr | 0); j <= Math.min(LH - 1, cy + cr | 0); j++) for (let i = Math.max(0, cx - cr | 0); i <= Math.min(LW - 1, cx + cr | 0); i++) {
        const d = hyp(i - cx, j - cy) / cr;
        if (d < 1) map[j * LW + i] += I * (1 - d) * (1 - d);
      }
    }
    function lightKinds(dim) {
      const open = new Uint8Array(paneInfo.length), col = KB ? KB.col : null, clear = background !== "space";
      for (const p of S.blown) open[p] = 1;
      for (let j = 0; j < W * H; j++) {
        const glass = pane[j] >= 0 && !SOLID[j];
        kindOf[j] = SOLID[j] === 2 && dim || glass && (clear || !open[pane[j]]) ? 0 : col && col[j] >= 0 ? 1 : 2;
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
        const Lq = Math.min(1, w + c), j0 = cy * 4 * W + cx * 4;
        if (!shadeA && Lq < 1 / 64) {
          if (cellOn[k]) {
            cellOn[k] = 0;
            cellsOn--;
            for (let y = 0; y < 4; y++) {
              const j = j0 + y * W;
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
        const t = c / (w + c + 1e-6), base = Lq * 4;
        rgb8[0] = 255 - 105 * t;
        rgb8[1] = 150 + 40 * t;
        rgb8[2] = 60 + 195 * t;
        for (let q = 1; q <= 4; q++) {
          rgb8[3] = litA[q];
          litPx[q] = rgb32[0];
        }
        for (let y = 0, b = 0; y < 4; y++) for (let x = 0, j = j0 + y * W; x < 4; x++, j++, b++) {
          const kind = kindOf[j];
          if (!kind) {
            light32[j] = 0;
            continue;
          }
          const q = Math.floor(base + B16[b]);
          light32[j] = q > 0 ? litPx[q] : kind === 1 ? 0 : shadePx;
        }
      }
      if (bx1 >= 0) lightX.putImageData(lightImg, 0, 0, bx0 * 4, by0 * 4, (bx1 - bx0 + 1) * 4, (by1 - by0 + 1) * 4);
      if (cellsOn > 0) vx.drawImage(lightC, 0, 0);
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
      if (flashJ.length < W * H) {
        flashJ = new Uint32Array(W * H);
        flashW = new Float64Array(W * H);
      }
      flashImg.data.fill(0);
      flashN = 0;
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const proj = (x - 200) / 200 * fl.ux + (y - 150) / 150 * fl.uy, w = clamp01((proj - 0.5) / 0.5);
        if (w > 0) {
          flashJ[flashN] = y * W + x;
          flashW[flashN++] = w;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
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
        const j = flashJ[n], oo = j * 4, x = j % W, y = j / W | 0;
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
      vx.drawImage(flashC, 0, 0);
      fl.t++;
    }
    function glowMark(m) {
      const t = (frame - m.t0) / GLOW_FRAMES;
      for (const [x, y, d] of m.glow) if (d < 0.7 - t * 0.6) px(x, y, d < 0.25 - t * 0.2 ? "#fff3c0" : t < 0.5 ? "#ff8a2a" : "#b8361a");
    }
    let AN = null;
    let FITTED = new Set(MODULES), INST = [];
    const SOLID = new Uint8Array(W * H);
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
      const base = i.ph * 1e6 | 0, steps = histOf(i).map(([x, y, st], k) => {
        const px2 = [];
        return { px: px2, hole: stepFx(i, px2, x == null ? null : [x, y], st, mulberry(k ? base + k * 7919 | 0 : base)) };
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
      const at = () => {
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
        const [x, y] = at();
        if (st === 1) crackFx(out, x, y, Math.max(10, i.rad * 1.1), 5, inside, r);
        else {
          sootFx(out, x, y, Math.max(8, i.rad * 0.8), r);
          holeFx(out, x, y, Math.max(3, i.rad * 0.3), inside, r);
          crackFx(out, x, y, Math.max(10, i.rad * 1.4), 6, inside, r, Math.max(3, i.rad * 0.3) + 1 | 0);
          return [x, y, Math.max(3, i.rad * 0.3)];
        }
      }
    }
    function hitAgain(i, at, big) {
      const [x, y] = at.map((v) => v | 0), a = [x, y, big ? 1 : 0, rnd() * 1e9 | 0];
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
    function breakInstrument(i, by, at, big) {
      if (!i) return;
      const was = i.dmg;
      if (was === 2) {
        if (at) hitAgain(i, at, big);
        return;
      }
      const hist = histOf(i);
      i.at = at;
      i.dmg = Math.min(2, i.dmg + by);
      if (i.dmg === was) return;
      i.hist = hist.concat([[at ? at[0] | 0 : null, at ? at[1] | 0 : null, i.dmg]]);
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
      let at = [i.cx, i.cy];
      for (let k = 0; k < 60; k++) {
        const x = i.cx + (rnd() - 0.5) * i.rad * 1.4, y = i.cy + (rnd() - 0.5) * i.rad * 0.9;
        if (inside(x, y)) {
          at = [x | 0, y | 0];
          break;
        }
      }
      breakInstrument(i, 1, at, false);
      sparks(at[0], at[1], 10, true);
      S.rings.push({ x: at[0], y: at[1], t: 0, big: false });
      return true;
    }
    const consoleAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= 0 && y >= 0 && x < W && y < H && SOLID[y * W + x] > 0;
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
      KB = kit.build(k, FITTED, glassAt);
      for (let j = 0; j < W * H; j++) {
        const s2 = KB.sol[j] & 7;
        if (s2) SOLID[j] = s2;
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
      const on2 = online();
      if (on2 && !wasOn) {
        BOOT = { t: 0, len: QUICK ? 60 : 180 };
        SHUT = null;
      }
      if (!on2 && wasOn) {
        SHUT = { t: 0, len: 24 };
        BOOT = null;
      }
      wasOn = on2;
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
      info: (id) => ({ ...screenInfo(), phosphor: kit.style.PHc, style: kit.style.name, id, range: CT.range, selector: CT.selector, booting: !!BOOT }),
      value: (key) => key === "core" ? energy() : key === "rpm" ? R.engine ?? clamp01(0.08 + CA.throttle * 0.29 + 0.02 * Math.sin(frame * 0.05)) : key === "cooling" ? modValue.cooling() : 0,
      lamp(key) {
        if (key === "core" || key === "mining") return 1;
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
    const fxC = canvasOf(), fxX = fxC.getContext("2d"), fxSeen = [];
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
    }
    function kitLights(on2) {
      if (on2 < 0.05) return;
      for (const i of INST) {
        if (modState(i) >= 2) continue;
        if (i.scr) addLight(coolL, i.cx, i.cy, i.t === "radar" ? 60 : 50, 0.35 * on2);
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
    const SAVE_VERSION = 1;
    function packLayer(l) {
      const px322 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, W * H), pal2 = [0], at = /* @__PURE__ */ new Map([[0, 0]]), out = [];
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
        if (!at.has(c)) {
          at.set(c, pal2.length);
          pal2.push(c);
        }
        vint(at.get(c));
        vint(n);
        j += n;
      }
      if (pal2.length === 1) return null;
      let s = "";
      const bytes = Uint8Array.from(out);
      for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 32768));
      return { pal: pal2, runs: btoa(s) };
    }
    function unpackLayer(l, d) {
      l.img.data.fill(0);
      l.dirty = true;
      l.ink = !!d;
      if (!d) return;
      const s = atob(d.runs), px322 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, W * H);
      let k = 0;
      const vint = () => {
        let n = 0, sh = 0, b;
        do {
          b = s.charCodeAt(k++);
          n |= (b & 127) << sh;
          sh += 7;
        } while (b & 128);
        return n >>> 0;
      };
      for (let j = 0; k < s.length; ) {
        const c = d.pal[vint()], n = vint();
        px322.fill(c, j, j + n);
        j += n;
      }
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
      if (!d || d.v !== SAVE_VERSION) throw new Error("cockpit-gen: unknown save version " + (d && d.v));
      FITTED = new Set(d.fitted.filter((m) => MODULES.includes(m)));
      const p = loadShip(d.ship);
      Object.assign(S, {
        hull: d.hull,
        air: d.air,
        smoke: d.smoke,
        hits: { ...d.hits },
        crazed: new Set(d.crazed),
        blown: new Set(d.blown),
        damaged: { ...d.damaged },
        vent: d.vent && { ...d.vent },
        marks: d.marks.map((m) => ({ ...m, t0: -1e9 })),
        drips: d.drips.map((x) => ({ ...x })),
        drops: d.drops.map((x) => ({ ...x, wires: x.wires.map((w) => ({ ...w })) })),
        conFx: d.conFx.slice(),
        fireSeq: d.fireSeq ?? d.fires.length,
        fires: d.fires.map((f, k) => ({ id: k + 1, mod: null, fuel: f.mod && MODULE_FUEL[f.mod] || "plain", w: 1, ...f, ...f.fuel === "classic" && { fuel: "plain" }, flare: 0, heat: new Uint8Array(FW * FH) })),
        failing: (d.failing || []).map((f) => {
          const g = web({ ...f });
          g.drawn = failTarget(g);
          return g;
        })
      });
      for (const k of ["fluid", "screen", "burn"]) unpackLayer(L[k], d.layers[k]);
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
    const XT = createExtras({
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
      envKey: env.createCanvas,
      vx,
      rnd,
      emit,
      canvasOf,
      view,
      ship: () => ck,
      mounts: () => XT.mounts(),
      calm: () => calm,
      glassAt,
      clearMask: () => {
        const m = new Uint8Array(W * H);
        for (let j = 0; j < W * H; j++) m[j] = pane[j] >= 0 && !SOLID[j] ? 1 : 0;
        return m;
      },
      insts: () => INST.filter((i) => i.t !== "switches"),
      breakInstrument: (i, by, at, big) => breakInstrument(i, by, at, big),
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
      power: (on2) => {
        ext.power = on2;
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
    function heavyBlast(recipe, x, y, R2, flav, layer3, dir) {
      if (!hbOn || AN.active || HB.count >= HB_MAX || frame - hbLast < HB_GAP) return null;
      hbLast = frame;
      const B = HB.add(recipe, x, y, { R: R2, flav, layer: layer3, dir, quiet: true });
      emit("blast", { x: B.x, y: B.y, recipe, flavour: B.flav, size: +(B.R / 24).toFixed(2), outside: layer3 === "out" });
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
      /** The 400x300 canvas the cockpit draws into. Glass is see-through unless background is "space". */
      canvas: view,
      width: W,
      height: H,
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
      emitter(on2) {
        XT.emitter(on2);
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
    const pal2 = () => {
      const K = KIT_STYLE[ship], Hh = K.H.map(hex2), M = [Hh[0], Hh[2], Hh[3], Hh[4], Hh[5], Hh[6], hex2(K.FR[3])];
      return { K, H: Hh, B: K.body === "M" ? M : K[K.body].map(hex2), S: K.S.map(hex2) };
    };
    function casing(iw, ih) {
      const w = iw + OUT * 2, h = ih + OUT * 2, key = ship + ":" + w + "x" + h;
      if (cache.has(key)) return cache.get(key);
      const P = pal2(), cw = w + SHADOW, ch = h + SHADOW, c = env.createCanvas(cw, ch), x = c.getContext("2d"), im = x.getImageData(0, 0, cw, ch), d = im.data;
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
        const e = 1 - (1 - u) ** 3, P = pal2(), cs = casing(m.w, m.h), s = A.screen(m), was = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const X02 = m.x - OUT, Y0 = m.y - OUT, MW = m.w + OUT * 2 + SHADOW, MH = m.h + OUT * 2 + SHADOW;
        sx.clearRect(0, 0, W, H);
        sx.drawImage(cs.c, X02, Y0);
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
          ctx.drawImage(scratch, X02, Y0, MW, MH, X02, Y0, MW, Math.max(1, Math.round(MH * e)));
          dark(ctx, X02, Y0, MW - SHADOW, dh, e);
        } else {
          const left = m.from !== "right", dw = Math.max(1, Math.round((MW - SHADOW) * e)), dx = left ? X02 : X02 + MW - SHADOW - dw;
          if (left) {
            arm(0, m.y + 16, X02 + 4, 7, false);
            arm(0, m.y + m.h - 24, X02 + 4, 7, false);
          } else {
            const ax = X02 + MW - SHADOW - 4;
            arm(ax, m.y + 16, W - ax, 7, false);
            arm(ax, m.y + m.h - 24, W - ax, 7, false);
          }
          ctx.drawImage(scratch, X02, Y0, MW, MH, dx, Y0, Math.max(1, Math.round(MW * e)), MH);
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

  // src/bay.js
  var FLOOR = 236;
  var GROUND = 250;
  var TERM_X = 26;
  var MAN_X = 31;
  var LIFT_W = 20;
  var LAMPS = [70, 200, 330];
  var LAMPC = "255,226,162";
  var DECK = ["#05060a", "#0b0d13", "#12151d", "#1a1e28", "#242a36", "#313847", "#454e60", "#6a748a"];
  var HZ = ["#c8961e", "#141008"];
  var hexA = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var DK = DECK.map(hexA);
  var hash = (a, b) => {
    let h = a * 374761393 + b * 668265263 | 0;
    h = (h ^ h >>> 13) * 1274126177;
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  var mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  var flat = (r, t) => r[Math.max(0, Math.min(r.length - 1, Math.round(Math.max(0, Math.min(1, t)) * (r.length - 1))))];
  function paintBay(L) {
    let seed = 91;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const WALL = DK.slice(1, 5), DK0 = DK.slice(0, 5);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.set(x, y, y < FLOOR ? flat(WALL, 0.2 + y / 560 - Math.abs(x - 200) / 1600) : flat(DK0, 0.6 - (y - FLOOR) / 150));
    for (let y = 40; y < FLOOR; y += 48) for (let x = 0; x < W; x++) {
      L.set(x, y, DK[0]);
      L.set(x, y + 1, DK[4]);
    }
    for (let x = 0; x < W; x += 64) for (let y = 0; y < FLOOR; y++) if (y % 48 > 1) L.set(x + (y / 48 | 0) * 9, y, DK[1]);
    for (const gx of [20, 120, 280, 380]) for (let y = 0; y < FLOOR; y++) for (let i = 0; i < 12; i++) L.set(gx - 6 + i, y, i === 0 || i === 11 ? DK[0] : flat(DK.slice(2, 7), 0.9 - i / 14));
    for (const gx of [20, 120, 280, 380]) for (let y = 10; y < FLOOR; y += 22) {
      L.set(gx, y, DK[6]);
      L.set(gx + 1, y + 1, DK[0]);
    }
    for (const lx of LAMPS) for (let i = -12; i < 12; i++) {
      L.set(lx + i, 7, DK[0]);
      L.set(lx + i, 8, DK[5]);
      L.set(lx + i, 10, [230, 200, 140]);
      L.set(lx + i, 11, DK[0]);
    }
    for (let x = 0; x < W; x++) {
      L.set(x, 111, DK[0]);
      L.set(x, 112, DK[6]);
      L.set(x, 113, DK[4]);
      L.set(x, 114, DK[0]);
    }
    for (let x = 8; x < W; x += 52) for (let j = 0; j < 8; j++) {
      L.set(x + j, 115 + j, DK[0]);
      L.set(x + j, 114 + j, DK[3]);
    }
    for (let y = 56; y < 84; y++) for (let x = 136; x < 264; x++) L.set(x, y, y === 56 || y === 83 || x === 136 || x === 263 ? DK[0] : y === 57 ? DK[6] : DK[3]);
    for (let x = 0; x < W; x++) {
      L.set(x, 196, DK[0]);
      L.set(x, 197, DK[6]);
      L.set(x, 198, DK[4]);
      L.set(x, 199, DK[3]);
      L.set(x, 200, DK[0]);
      if (x % 46 === 0) for (let j = 195; j < 202; j++) {
        L.set(x, j, DK[0]);
        L.set(x + 1, j, DK[5]);
      }
    }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) L.set(306 + i, 190 + j, i === 0 || j === 0 ? DK[0] : [150, 40, 28]);
    const box = (x, y, w, h, c0, c1) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) L.set(x + i, y + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? DK[0] : j === 1 ? c1 : (j + i * 3) % 11 === 0 ? DK[0] : c0);
    };
    box(2, 218, 20, 18, [58, 74, 62], [92, 116, 98]);
    box(4, 204, 16, 14, [74, 66, 44], [112, 100, 68]);
    box(372, 222, 24, 14, [58, 74, 62], [92, 116, 98]);
    for (const dx of [356, 364]) for (let j = 0; j < 14; j++) for (let i = 0; i < 7; i++) L.set(dx + i, 222 + j, i === 0 || i === 6 ? DK[0] : j % 5 === 0 ? DK[1] : [44, 70, 120]);
    for (let x = 0; x < W; x++) {
      L.set(x, FLOOR, DK[6]);
      L.set(x, FLOOR + 1, DK[0]);
      for (let y = FLOOR + 2; y < FLOOR + 6; y++) L.set(x, y, (x + y) % 14 < 7 ? [200, 150, 40] : DK[0]);
    }
    for (let x = 0; x < W; x += 40) for (let y = FLOOR + 6; y < H; y++) L.set(x + Math.round((y - FLOOR) * (x - 200) / 300), y, DK[0]);
    for (let x = 0; x < W; x++) if ((x >> 3 & 1) === 0) L.set(x, GROUND + 4, DK[3]);
    for (let i = 0; i < 180; i++) {
      const x = rnd() * W | 0, y = rnd() * H | 0, c = L.get(x, y);
      if (c && c !== DK[0]) L.set(x, y, DK[rnd() < 0.5 ? 1 : 3]);
    }
    for (const gx of [20, 380]) for (const y of [60, 150]) {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) L.set(gx - 3 + i, y + j, i === 0 || i === 5 || j === 0 || j === 3 ? DK[0] : [70, 20, 14]);
    }
  }
  function oval(env, rx, ry, col) {
    const c = env.createCanvas(rx * 2 + 2, ry * 2 + 2), x = c.getContext("2d");
    for (let yy = -ry; yy <= ry; yy++) {
      const tt = 1 - (yy / ry) ** 2;
      if (tt <= 0) continue;
      const hw = rx * Math.sqrt(tt);
      for (const [k, m] of [[1, 0.35], [0.7, 0.35], [0.4, 0.4]]) {
        x.fillStyle = "rgba(" + col + "," + m + ")";
        x.fillRect(Math.round(rx + 1 - hw * k), ry + 1 + yy, Math.round(hw * k * 2), 1);
      }
    }
    return c;
  }
  function createBay(env, person) {
    const ovals = {}, ov = (rx, ry, col) => ovals[rx + "," + ry + "," + col] || (ovals[rx + "," + ry + "," + col] = oval(env, rx, ry, col));
    const glow = (c, cx, cy, rx, ry, col, a) => {
      if (a <= 4e-3) return;
      c.globalAlpha = Math.min(1, a);
      c.drawImage(ov(rx, ry, col), Math.round(cx - rx - 1), Math.round(cy - ry - 1));
      c.globalAlpha = 1;
    };
    const cone = (() => {
      const c = env.createCanvas(200, FLOOR + 10), x = c.getContext("2d"), ly = 7, y1 = FLOOR + 8, n = y1 - ly - 5;
      for (let y = ly + 5; y < y1; y++) {
        const f = (y - ly - 5) / n, hw = 12 + (y - ly) * 0.42, a = 0.12 * (1 - f) + 0.02;
        x.fillStyle = "rgba(" + LAMPC + "," + a.toFixed(3) + ")";
        x.fillRect(Math.round(100 - hw), y, Math.round(hw * 2), 1);
        x.fillStyle = "rgba(" + LAMPC + "," + (a * 0.8).toFixed(3) + ")";
        x.fillRect(Math.round(100 - hw * 0.5), y, Math.round(hw), 1);
      }
      return c;
    })();
    const level = (i, t) => {
      const ph = Math.floor(t * 14 + i * 31);
      if (i === 2 && (ph % 53 === 3 || ph % 53 === 5 || ph % 53 === 6)) return 0.35;
      return 0.9 + 0.1 * Math.sin(t * 1.3 + i * 2.1);
    };
    const R = (c, col, x, y, w = 1, h = 1) => {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    };
    const who = (c, id, x, y, pose) => {
      if (person) person(c, id, Math.round(x), Math.round(y), pose);
    };
    let arc = null;
    const B = {
      /** Behind her: the control room, the gallery and its crew, the lamps' cones, a hoist, steam, the warning lamps. */
      back(c, t) {
        R(c, "#3a2e1c", 138, 60, 124, 18);
        for (let i = 0; i < 5; i++) {
          const sx = 142 + i * 24, on2 = Math.floor(t * (0.7 + i * 0.3) + i) % 3;
          R(c, "#0a1a14", sx, 63, 12, 7);
          R(c, ["#5aff8a", "#58c8ff", "#ffb040"][(i + on2) % 3], sx + 1, 64 + on2, 10 - on2 * 2, 1);
          R(c, "#1e7a40", sx + 1, 68, 4 + (on2 * 3 + i) % 6, 1);
        }
        {
          const ox = 200 + Math.sin(t * 0.35) * 40 + Math.sin(t * 0.9) * 6, walking = Math.abs(Math.cos(t * 0.35)) > 0.3;
          c.save();
          c.beginPath();
          c.rect(138, 60, 124, 18);
          c.clip();
          who(c, "crew4", ox, 84, { facing: walking ? Math.cos(t * 0.35) > 0 ? "right" : "left" : "front", walk: walking ? t * 1.8 % 1 : null });
          c.restore();
        }
        for (const x of [138, 168, 199, 230, 261]) R(c, "#05060a", x, 60, 1, 18);
        {
          const span = 220, ph = t * 12 % (span * 2), x = 70 + (ph < span ? ph : span * 2 - ph);
          who(c, "crew0", x, 111, { facing: ph < span ? "right" : "left", walk: t * 1.8 % 1 });
          who(c, "crew1", 344 + Math.round(Math.sin(t * 0.5)), 111, { facing: "front", walk: null });
        }
        for (let x = 0; x < W; x += 7) R(c, "#242a36", x, 101, 1, 10);
        R(c, "#454e60", 0, 100, W, 1);
        LAMPS.forEach((lx, i) => {
          const lv = level(i, t);
          c.globalAlpha = lv;
          c.drawImage(cone, lx - 100, 0);
          c.globalAlpha = 1;
          R(c, lv < 0.6 ? "#8a6a3a" : "#fff2c8", lx - 12, 9, 24, 1);
        });
        glow(c, 200, 70, 70, 16, "90,255,150", 0.08 + 0.03 * Math.sin(t * 2.2));
        {
          const hx = 352, sw = Math.sin(t * 1.1) * 3;
          R(c, "#05060a", hx - 5, 12, 11, 4);
          R(c, "#454e60", hx - 4, 13, 9, 1);
          for (let y = 16; y < 84; y += 2) R(c, y % 4 ? "#454e60" : "#1a1e28", hx + sw * (y - 16) / 68, y, 1, 2);
          const bx = hx + sw;
          R(c, "#05060a", bx - 3, 84, 7, 5);
          R(c, "#c8961e", bx - 2, 85, 5, 3);
          R(c, "#454e60", bx, 89, 1, 4);
          R(c, "#454e60", bx - 2, 92, 3, 1);
        }
        {
          const s = (t + 1.5) % 5.5;
          if (s < 2.2) for (let n = 0; n < 6; n++) {
            const a = s - n * 0.12;
            if (a < 0) continue;
            const px = 308 + Math.sin(n * 2.1 + a * 2) * (2 + a * 4), py = 190 - a * 22, r = 1.5 + a * 3.5;
            c.globalAlpha = Math.max(0, 0.5 * (1 - a / 2.2));
            c.fillStyle = "#aab4c4";
            c.beginPath();
            c.arc(px, py, r, 0, 6.283);
            c.fill();
            c.globalAlpha = 1;
          }
        }
        for (const [gx, o] of [[20, 0], [380, 1]]) for (const y of [60, 150]) {
          const lit = (t + o + (y > 100 ? 0.5 : 0)) % 2 < 1;
          R(c, lit ? "#ff5a30" : "#46140c", gx - 2, y + 1, 4, 2);
          if (lit) R(c, "#ffd0b0", gx - 1, y + 1, 2, 1);
        }
      },
      /** Her own lights: red on her tail, green at her nose, a strobe under her; her engines only when eng > 0 (never at the dock). */
      lamps(c, A, ox, t, eng = 0, q = {}) {
        const oy = q.oy | 0, burn = Math.round((q.burn || 1) * 4) / 4;
        const lamp = (x, y, core, halo, lit) => {
          y += oy;
          if (!lit) {
            R(c, halo, ox + x - 1, y - 1, 3, 3);
            return;
          }
          R(c, core, ox + x - 1, y - 1, 3, 3);
          R(c, "#ffffff", ox + x, y);
          glow(c, ox + x, y, 6, 6, halo === "#b02414" ? "255,74,48" : halo === "#1a9a44" ? "90,255,138" : "200,220,255", 0.5);
        };
        if (A.tail) lamp(A.tail[0], A.tail[1], "#ff4a30", "#b02414", q.steady || t % 1.2 < 0.5);
        if (A.nose) lamp(A.nose[0], A.nose[1], "#5aff8a", "#1a9a44", q.steady || (t + 0.6) % 1.2 < 0.5);
        const st = t % 1.6;
        if (A.belly && (st < 0.08 || st > 0.16 && st < 0.24)) lamp(A.belly[0], A.belly[1], "#ffffff", "#8aa8d8", true);
        if (eng > 0) for (const [ex, ey0] of A.engines || []) {
          const ey = ey0 + oy, f = (Math.sin(t * 23 + ey0) + 1) / 2, len = Math.round(16 * burn), hw = burn > 1.6 ? 4 : 3;
          for (let i = 0; i < len; i++) for (let j = -hw; j <= hw; j++) {
            const a = eng * (1 - i / ((10 + f * 5) * burn)) * (1 - Math.abs(j) / (hw + 1));
            if (a > 0.15) R(c, a > 0.6 ? "#e4f6ff" : a > 0.35 ? "#78c4ff" : "#2a5a9a", ox + ex - i, ey + j);
          }
          glow(c, ox + ex - Math.round(10 * burn), ey, Math.round(22 * burn), 8, "120,196,255", 0.35 * eng);
          glow(c, ox + ex - Math.round(14 * burn), FLOOR + 4, Math.round(34 * burn), 5, "120,196,255", 0.25 * eng * (burn > 1 ? 1.6 : 1));
        }
      },
      /** The bay's terminal: a short post with a slanted head and a lit screen (which ship is picked: n of count). The pilot stands in front with his back to us and hides most of it. */
      terminal(c, t, n, count, busy) {
        const x = TERM_X, y = GROUND - 1;
        R(c, DECK[0], x - 2, y + 1, 16, 2);
        R(c, DECK[0], x, y - 1, 10, 2);
        R(c, DECK[5], x + 1, y - 1, 8, 1);
        R(c, DECK[0], x + 3, y - 12, 4, 11);
        R(c, DECK[4], x + 4, y - 12, 2, 11);
        R(c, DECK[6], x + 4, y - 12, 1, 11);
        R(c, DECK[0], x - 2, y - 21, 14, 10);
        R(c, DECK[5], x - 1, y - 20, 12, 8);
        R(c, DECK[7], x - 1, y - 20, 12, 1);
        R(c, "#06140c", x, y - 19, 10, 5);
        R(c, busy && Math.floor(t * 10) % 2 ? "#d8ffe0" : "#5aff8a", x + 1, y - 18, 8, 1);
        for (let i = 0; i < count; i++) R(c, i === n ? "#d8ffe0" : "#1e7a40", x + 1 + i * 2, y - 16, 1, 2);
        R(c, Math.floor(t * 2) % 2 ? "#ffc030" : "#6a4810", x + 9, y - 12, 1, 1);
      },
      /** The lift: a base on the deck in front of her door, a piston and guide rods, a platform with a rail. x: its left edge; top: the platform's deck (where soles stand). */
      lift(c, x, top, moving, t) {
        const w = LIFT_W, by = GROUND + 1, gap = by - 3 - (top + 2);
        R(c, DECK[0], x - 1, by - 3, w + 2, 4);
        R(c, DECK[5], x, by - 2, w, 2);
        R(c, DECK[7], x, by - 2, w, 1);
        for (let i = 0; i < w; i++) if (i >> 1 & 1) R(c, HZ[0], x + i, by - 1, 1, 1);
        if (gap > 0) {
          for (const gx of [x + 2, x + w - 4]) {
            R(c, DECK[0], gx, top + 2, 2, gap);
            R(c, DECK[6], gx, top + 2, 1, gap);
          }
          const sl = Math.min(gap, 8);
          R(c, DECK[0], x + w / 2 - 3, by - 3 - sl, 6, sl);
          R(c, DECK[4], x + w / 2 - 2, by - 3 - sl, 4, sl);
          if (gap > 8) {
            R(c, "#aab8c8", x + w / 2 - 1, top + 2, 2, gap - 8);
            R(c, "#e6f0fa", x + w / 2 - 1, top + 2, 1, gap - 8);
          }
        }
        R(c, DECK[0], x - 1, top, w + 2, 3);
        R(c, DECK[6], x, top, w, 1);
        R(c, DECK[4], x, top + 1, w, 1);
        for (let i = 0; i < w; i++) if (i + 1 >> 1 & 1) R(c, HZ[0], x + i, top + 2, 1, 1);
        R(c, DECK[0], x, top - 9, 1, 9);
        R(c, DECK[0], x, top - 9, 7, 1);
        R(c, DECK[6], x, top - 8, 1, 8);
        R(c, DECK[5], x + 1, top - 5, 6, 1);
        if (moving && Math.floor(t * 6) % 2) {
          R(c, "#ffc030", x - 1, top - 11, 2, 2);
          glow(c, x, top - 10, 8, 6, "255,192,48", 0.4);
        }
      },
      /** In front: a welder at her forward leg (wx), two crew talking, one going through the crates, a deck tug crossing. */
      front(c, t, wx0, st = {}) {
        const bk = st.back || 0, wx = wx0 - Math.round(30 * bk);
        {
          const burst = !bk && t % 3.4 < 2.1, on2 = burst && hash(Math.floor(t * 18), 3) > 0.35;
          arc = on2 ? [wx + 5, GROUND - 6] : null;
          who(c, "crew2", wx, GROUND, bk > 0 && bk < 1 ? { facing: "left", walk: t * 1.8 % 1 } : { facing: "right", walk: null, act: bk ? null : "weld" });
          if (on2) {
            const [ax, ay] = arc;
            R(c, "#ffffff", ax - 1, ay - 1, 2, 2);
            for (let n = 0; n < 7; n++) {
              const a = hash(Math.floor(t * 18), n + 9) * 3.14, d = 2 + hash(Math.floor(t * 18), n + 40) * 9;
              R(c, n % 3 ? "#ffd070" : "#ffffff", ax + Math.cos(a) * d, ay - Math.sin(a) * d * 0.7 + d * d * 0.03);
            }
          }
        }
        {
          const look = st.watch != null, f0 = look ? st.watch < 336 ? "left" : "right" : "right", f1 = look ? st.watch < 346 ? "left" : "right" : "left", up = st.wave ? Math.floor(t * 5) % 2 ? -1 : 0 : null;
          who(c, "crew0b", 336, GROUND + 3, { facing: st.wave ? "front" : f0, walk: null, act: st.wave ? "wave" : look ? null : "chat", bob: up != null ? up : look ? 0 : Math.floor(t * 1.6) % 2 });
          who(c, "crew1b", 346, GROUND + 3, { facing: f1, walk: null, act: look ? null : "chat", bob: look ? 0 : Math.floor(t * 1.6 + 1) % 2 });
        }
        who(c, "crew3", 14, GROUND - 14, { facing: "back", walk: null, act: "search", bob: Math.floor(t * 1.3) % 2 });
        {
          const x = (t * 30 + 300) % 640 - 120, y = H - 16, bob = Math.floor(t * 8) % 2;
          R(c, "#05060a", x, y + 3, 26, 8);
          R(c, "#c8961e", x + 1, y + 4, 24, 6);
          R(c, "#f2c040", x + 1, y + 4, 24, 1);
          for (let i = 2; i < 24; i += 6) R(c, "#141008", x + i, y + 7, 3, 2);
          R(c, "#05060a", x + 17, y - 4, 9, 8);
          R(c, "#313847", x + 18, y - 3, 7, 6);
          R(c, "#58c8ff", x + 19, y - 2, 4, 3);
          R(c, "#05060a", x + 1, y - 5, 14, 9);
          R(c, "#4e6258", x + 2, y - 4, 12, 7);
          R(c, "#aa3c28", x + 2, y - 1, 12, 1);
          for (const ux of [x + 4, x + 20]) {
            R(c, "#05060a", ux - 2, y + 9, 5, 4);
            R(c, "#454e60", ux - 1 + bob, y + 10, 2, 2);
          }
          const lit = Math.floor(t * 4) % 2;
          R(c, lit ? "#ffc030" : "#6a4810", x + 20, y - 6, 2, 2);
          if (lit) glow(c, x + 21, y - 5, 7, 6, "255,192,48", 0.45);
        }
      },
      /** Over everything: the pools on the deck, dust in the lamps, the warning lamps' red, the terminal's green, the welder's blue, her door's light, the lift's lamp. */
      over(c, t, st) {
        LAMPS.forEach((lx, i) => {
          const lv = level(i, t);
          glow(c, lx, FLOOR + 22, 80, 14, LAMPC, 0.22 * lv);
          glow(c, lx, 60, 50, 40, LAMPC, 0.05 * lv);
          for (let m = 0; m < 12; m++) {
            const s1 = (m * 2654435761 + i * 977 >>> 0) % 1e3 / 1e3, s2 = (m * 40503 + i * 131 >>> 0) % 997 / 997, n = FLOOR - 20, y = 14 + (s1 * n + t * (3 + s2 * 5)) % n, hw = (12 + y * 0.42) * 0.85, x = lx + (s2 * 2 - 1) * hw + Math.sin(t * 0.9 + m) * 2, tw2 = 0.5 + 0.5 * Math.sin(t * 3 + m * 1.7);
            c.fillStyle = "rgba(" + LAMPC + "," + (lv * (0.15 + 0.35 * tw2 * (1 - y / n))).toFixed(3) + ")";
            c.fillRect(Math.round(x), Math.round(y), 1, 1);
          }
        });
        for (const [gx, o] of [[20, 0], [380, 1]]) for (const y of [60, 150]) {
          const ph = (t + o + (y > 100 ? 0.5 : 0)) % 2, a = ph < 1 ? Math.sin(ph * Math.PI) : 0;
          glow(c, gx, y + 2, 14, 10, "255,80,40", 0.2 * a);
        }
        glow(c, TERM_X + 5, GROUND - 16, 14, 12, "90,255,138", 0.12 + 0.04 * Math.sin(t * 5) + (st.busy ? 0.1 : 0));
        if (arc) {
          glow(c, arc[0], arc[1], 12, 9, "150,200,255", 0.3);
          glow(c, arc[0], GROUND + 2, 14, 3, "150,200,255", 0.25);
        }
        if (st.door > 0.02 && st.d) {
          const d = st.d;
          glow(c, d.x + d.w / 2, d.y + d.h / 2, Math.round(d.w * 1.5), Math.round(d.h * 0.9), st.light, 0.14 * st.door);
          glow(c, d.x + d.w / 2 - 4, d.y + d.h + 3, 22, 4, st.light, 0.24 * st.door);
        }
      },
      /** The deck shines a little: a faint mirror of what stands on it. */
      mirror(c) {
        const src = c.canvas;
        for (let r = 0; r < 22; r++) {
          c.globalAlpha = 0.14 * (1 - r / 22);
          c.drawImage(src, 0, FLOOR - 1 - r, W, 1, 0, FLOOR + 7 + r, W, 1);
        }
        c.globalAlpha = 1;
      }
    };
    return B;
  }
  var doorShape = (type, d) => {
    const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
    return (x, y, g = 0) => {
      x += 0.5;
      y += 0.5;
      if (type === "iris") return Math.hypot((x - cx) / (d.w / 2 + g), (y - cy) / (d.h / 2 + g)) <= 1;
      if (type === "double") {
        const ry = d.y + d.w / 2;
        return x >= d.x - g && x < d.x + d.w + g && y < d.y + d.h + g && (y >= ry || Math.hypot(x - cx, y - ry) <= d.w / 2 + g);
      }
      const r = type === "plug" ? Math.min(6, d.w / 3) + g : 1, qx = Math.max(0, Math.abs(x - cx) - (d.w / 2 + g - r)), qy = Math.max(0, Math.abs(y - cy) - (d.h / 2 + g - r));
      return Math.hypot(qx, qy) <= r;
    };
  };
  function openDoor(env, src, d, type, light, D, a, push, puff) {
    const m = 10, X = d.x - m, Y = d.y - m, w = d.w + m * 2, h = d.h + m * 2, s = src.getContext("2d").getImageData(X, Y, w, h);
    const oc = env.createCanvas(w, h), ox = oc.getContext("2d"), out = ox.createImageData(w, h), om = ox.createImageData(w, h);
    out.data.set(s.data);
    const inDoor = doorShape(type, d), cx = d.x + d.w / 2, cy = d.y + d.h / 2;
    const get = (x, y) => {
      x = Math.round(x) - X;
      y = y - Y;
      if (x < 0 || y < 0 || x >= w || y >= h) return D;
      const i = (y * w + x) * 4;
      return [s.data[i], s.data[i + 1], s.data[i + 2]];
    };
    const set = (x, y, v, open) => {
      const i = ((y - Y) * w + (x - X)) * 4;
      out.data[i] = v[0];
      out.data[i + 1] = v[1];
      out.data[i + 2] = v[2];
      out.data[i + 3] = 255;
      if (open) om.data[i + 3] = 255;
    };
    const inside = (x, y) => {
      const u = (x - d.x) / d.w, v = (y - d.y) / d.h;
      let col = mix(light, D, 0.3 + 0.45 * v);
      if (v < 0.16 && v > 0.08) col = mix(light, [255, 255, 255], 0.5);
      if (Math.abs(u - 0.5) < 0.06) col = mix(col, D, 0.45);
      if (v > 0.84) col = mix(light, D, 0.78);
      return col;
    };
    if (a > 0 || push > 0) for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) {
      if (!inDoor(x, y)) continue;
      let v, open = false;
      if (type === "blast") {
        const hw = d.w / 2, sx = x < cx ? x + a * hw : x - a * hw;
        if (x < cx ? sx < cx : sx >= cx) v = get(sx, y);
        else {
          v = inside(x, y);
          open = true;
        }
      } else if (type === "plug") {
        const sx = x + a * (d.w + 1);
        if (sx < d.x + d.w) {
          v = mix(get(sx, y), D, 0.3 * push);
          if (a > 0 && sx > d.x + d.w - 1.5) v = D;
        } else {
          v = inside(x, y);
          open = true;
        }
      } else if (type === "iris") {
        const r = Math.hypot((x + 0.5 - cx) / (d.w / 2), (y + 0.5 - cy) / (d.h / 2)), an = Math.atan2(y - cy, x - cx) + a * 1.6, blade = 0.06 * Math.sin(an * 8);
        if (r < a * 1.05 + blade) {
          v = inside(x, y);
          open = true;
        } else v = r < a * 1.05 + blade + 0.12 ? D : get(x, y);
      } else {
        const k2 = 1 - a * 0.82, left = x < cx, hx = left ? d.x : d.x + d.w - 1, off = Math.abs(x - hx) / k2;
        if (off < d.w / 2) v = mix(get(left ? hx + off : hx - off, y), D, a * 0.45);
        else {
          v = inside(x, y);
          open = true;
        }
      }
      set(x, y, v, open);
    }
    if (puff > 0 && puff < 1.1) for (let q = 0; q < 7; q++) {
      const an = q * 0.9 + 0.3, px = cx + Math.cos(an) * (d.w / 2 + 1 + puff * 5), py = cy + Math.sin(an) * (d.h / 2 + 1) - puff * 6, r = 1 + puff * 2.5, fade = 1 - puff / 1.1;
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const X2 = Math.round(px + i), Y2 = Math.round(py + j), qq = Math.hypot(i, j) / r;
        if (qq < 1 && X2 >= X && Y2 >= Y && X2 < X + w && Y2 < Y + h && hash(X2 * 7 + q, Y2 + Math.floor(puff * 20)) < (1 - qq) * fade * 0.8) {
          const k = ((Y2 - Y) * w + (X2 - X)) * 4;
          const v = mix([out.data[k], out.data[k + 1], out.data[k + 2]], [214, 226, 236], 0.8);
          set(X2, Y2, v, false);
        }
      }
    }
    ox.putImageData(out, 0, 0);
    const oc2 = env.createCanvas(w, h);
    oc2.getContext("2d").putImageData(om, 0, 0);
    return { cv: oc, x: X, y: Y, open: oc2 };
  }

  // src/entry.js
  var hex3 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var dz6 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var ramp3 = (r, t, x, y) => {
    t = Math.max(0, Math.min(1, t)) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz6(x, y) < t - b ? 1 : 0))];
  };
  var tw = (s, sc = 1) => (String(s).length * 4 - 1) * sc;
  var ease = (t) => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  var css4 = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
  var DECK2 = ["#05060a", "#0b0d13", "#12151d", "#1a1e28", "#242a36", "#313847", "#454e60"].map(hex3);
  var HOVER = 9;
  var X0 = 46;
  var LEN = 300;
  var FLOOR2 = 236;
  var DOOR_U = 0.42;
  var SHIP_KEYS = () => Object.keys(ENTRY);
  var ENTRY_BUTTONS = { prev: { x: 6, y: 112, w: 30, h: 56 }, next: { x: 364, y: 112, w: 30, h: 56 }, board: { x: 150, y: 258, w: 100, h: 30 } };
  var ENTRY_TIMES = {
    slide: 0.6,
    approach: 3.4,
    doors: 4,
    inside: 0,
    // approach: he walks from the terminal to the lift and rides up; doors: her door opens on the ship, he steps in, it shuts, her engines light (both about: the walk follows the deck he crosses)
    dark: 0.6,
    awake: 1.1
  };
  var SCENE_TIMES = { wake: 2.6, wakeShort: 1.2, depart: 1.2, down: 3.4 };
  var on = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  function shape(k) {
    const E = ENTRY[k], at = (pts, u) => {
      for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {
        const [a, ya] = pts[i - 1], [b, yb] = pts[i];
        return ya + (yb - ya) * (u - a) / (b - a || 1);
      }
      return pts[pts.length - 1][1];
    };
    const top = (x) => at(E.top, (x - X0) / LEN), bot = (x) => at(E.bot, (x - X0) / LEN), pt = ([u, v]) => {
      const x = X0 + u * LEN;
      return [x, top(x) + (bot(x) - top(x)) * v];
    };
    const dx = Math.round(X0 + DOOR_U * LEN), dt = top(dx), db = bot(dx), dh = Math.round((db - dt) * 0.6), door = { x: dx - 13, y: Math.round(dt + (db - dt) * 0.2), w: 26, h: dh };
    return { E, top, bot, door, panes: E.panes.map((p) => p.map(pt)), parts: (E.parts || []).map((q) => ({ ...q, p: q.p.map(pt) })) };
  }
  var inPoly2 = (P, x, y) => {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  function layer() {
    const buf = new Array(W * H).fill(null);
    return { buf, set(x, y, c) {
      x |= 0;
      y |= 0;
      if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c;
    }, get(x, y) {
      return x >= 0 && y >= 0 && x < W && y < H ? buf[(y | 0) * W + (x | 0)] : null;
    } };
  }
  function toCanvas(env, L) {
    const c = env.createCanvas(W, H), cx = c.getContext("2d"), im = cx.getImageData(0, 0, W, H);
    for (let i = 0; i < W * H; i++) {
      const v = L.buf[i];
      if (!v) continue;
      im.data[i * 4] = v[0];
      im.data[i * 4 + 1] = v[1];
      im.data[i * 4 + 2] = v[2];
      im.data[i * 4 + 3] = 255;
    }
    cx.putImageData(im, 0, 0);
    return c;
  }
  var pal = (k) => {
    const K = KIT_STYLE[k] || KIT_STYLE.cockpit6;
    return { K, H: K.H.map(hex3), FR: K.FR.map(hex3), S: K.S.map(hex3), HAZ: ENTRY[k].haz.map(hex3), paint: hex3(K.paint) };
  };
  var rivet = (L, x, y, R) => {
    L.set(x + 1, y, R[0]);
    L.set(x + 1, y + 1, R[0]);
    L.set(x, y + 1, R[0]);
    L.set(x, y, R[3]);
    L.set(x - 1, y, R[5]);
    L.set(x, y - 1, R[5]);
    L.set(x - 1, y - 1, R[6]);
  };
  var hexBolt = (L, x, y, S, D) => {
    L.set(x - 1, y - 1, S[5]);
    L.set(x, y - 1, S[4]);
    L.set(x + 1, y - 1, S[3]);
    L.set(x - 1, y, S[4]);
    L.set(x, y, S[2]);
    L.set(x + 1, y, S[2]);
    L.set(x - 1, y + 1, S[3]);
    L.set(x, y + 1, S[2]);
    L.set(x + 1, y + 1, S[1]);
    L.set(x + 2, y + 2, D);
  };
  var stencil = (L, s, x, y, sc, c) => glyphs(String(s), x, y, (px, py) => L.set(px, py, c), sc);
  function paintShip(L, k, flight = false) {
    const P = pal(k), S = shape(k), { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S;
    if (!flight) for (let y = FLOOR2 + 6; y < FLOOR2 + 22; y++) for (let x = X0 - 10; x < X0 + LEN + 6; x++) {
      const q = Math.abs((x - (X0 + LEN / 2)) / (LEN * 0.55)) ** 2 + ((y - FLOOR2 - 12) / 9) ** 2;
      if (q < 1 && dz6(x, y) < 0.7 - q * 0.5) L.set(x, y, DECK2[0]);
    }
    if (!flight) for (const u of [0.22, 0.74]) gear(L, Math.round(X0 + u * LEN), Math.round(bot(Math.round(X0 + u * LEN))), P, u < 0.5 ? -1 : 1);
    if (!flight) umbilical(L, Math.round(X0 + 0.12 * LEN), bot, P);
    const fill = (pn, R, after) => {
      const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let y = Math.floor(y0) - 1; y <= Math.ceil(y1) + 1; y++) for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.ceil(Math.max(...xs)) + 1; x++) {
        if (inPoly2(pn, x + 0.5, y + 0.5)) {
          const lit = !inPoly2(pn, x + 0.5, y - 1.5) ? 0.95 : !inPoly2(pn, x - 1.5, y + 0.5) ? 0.8 : !inPoly2(pn, x + 0.5, y + 2.5) || !inPoly2(pn, x + 2.5, y + 0.5) ? 0.12 : 0.62 - (y - y0) / ((y1 - y0 + 1) * 2.2);
          L.set(x, y, ramp3(R.slice(1, 7), lit, x, y));
        } else if (!after && (inPoly2(pn, x + 1.5, y + 0.5) || inPoly2(pn, x - 0.5, y + 0.5) || inPoly2(pn, x + 0.5, y + 1.5) || inPoly2(pn, x + 0.5, y - 0.5))) L.set(x, y, D);
      }
    };
    for (const q of S.parts) if (!q.armour) fill(q.p, P[q.c], false);
    for (let x = X0 - 1; x <= X0 + LEN; x++) {
      const t0 = top(x), b0 = bot(x);
      for (let y = Math.floor(t0); y <= Math.ceil(b0); y++) {
        if (y < t0 - 0.5 || y > b0 + 0.5) continue;
        const v = (y - t0) / Math.max(1, b0 - t0);
        let c = ramp3(HULL.slice(1, 7), 0.98 - Math.abs(v - 0.2) * 1.15 - (x - X0) / (LEN * 6), x, y);
        if (v > 0.84) c = ramp3(TRIM.slice(0, 4), 0.7 - (v - 0.84) * 4, x, y);
        if (v > 0.55 && v < 0.62) c = ramp3(P.HAZ, 0.85 - (v - 0.55) * 8, x, y);
        if (v > 0.54 && v <= 0.55) c = P.HAZ[2];
        L.set(x, y, c);
      }
      L.set(x, Math.round(t0) - 1, D);
      L.set(x, Math.round(t0), HULL[6]);
      L.set(x, Math.round(b0) + 1, D);
    }
    for (const q of S.parts) if (q.armour) {
      const hb = (xx, yy) => yy >= top(xx) && yy <= bot(xx);
      const xs = q.p.map((p) => p[0]), ys = q.p.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) if (inPoly2(q.p, x + 0.5, y + 0.5) && hb(x, y)) L.set(x, y, x % 22 === 0 ? D : ramp3(P.H.slice(2, 7), 0.75 - (y - Math.min(...ys)) / 40, x, y));
    }
    for (let x = X0 + 30; x < X0 + LEN - 30; x += 34) for (let y = Math.round(top(x)) + 2; y < Math.round(bot(x)) - 1; y++) {
      if (P.HAZ.includes(L.get(x, y))) continue;
      L.set(x, y, HULL[1]);
      L.set(x + 1, y, HULL[5]);
      if ((y & 7) === 3) (P.K.bolt === "rivet" ? rivet : (L2, a, b) => hexBolt(L2, a, b, TRIM, D))(L, x + 4, y, HULL);
    }
    for (const v of [0.3, 0.7]) {
      const y = Math.round(top(X0) + (bot(X0) - top(X0)) * v);
      for (let x = X0 - 14; x < X0 + 2; x++) {
        const f = (X0 - x) / 14, r = Math.round(4 + f * 3);
        for (let i = -r; i <= r; i++) {
          const e = Math.abs(i) === r;
          let c = e ? D : ramp3(TRIM.slice(1, 6), 0.85 - (i + r) / (r * 2.4), x, y + i);
          if (!e && (x - X0) % 4 === 0) c = D;
          if (!e && x > X0 - 4 && dz6(x, y + i) < 0.5) c = mix2(c, [150, 80, 40], 0.45);
          L.set(x, y + i, c);
        }
      }
      for (let i = -4; i <= 4; i++) {
        const g = 1 - Math.abs(i) / 5;
        L.set(X0 - 14, y + i, D);
        L.set(X0 - 13, y + i, g > 0.6 ? [34, 36, 42] : g > 0.3 ? [22, 24, 30] : [12, 13, 18]);
      }
    }
    for (const v of [0.3, 0.7]) {
      const y = Math.round(top(X0) + (bot(X0) - top(X0)) * v);
      for (let x = X0 - 12; x < X0; x++) for (let i = -5; i <= 5; i++) L.set(x, y + i, Math.abs(i) === 5 ? D : x < X0 - 10 ? [18, 20, 26] : ramp3(TRIM.slice(1, 6), 0.8 - Math.abs(i) / 7, x, y + i));
    }
    for (const pn of S.panes) {
      const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)) - 1; y <= Math.ceil(Math.max(...ys)) + 1; y++) for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.ceil(Math.max(...xs)) + 1; x++) {
        const inn = inPoly2(pn, x + 0.5, y + 0.5);
        if (!inn) {
          if (inPoly2(pn, x + 1.5, y + 0.5) || inPoly2(pn, x - 0.5, y + 0.5) || inPoly2(pn, x + 0.5, y + 1.5) || inPoly2(pn, x + 0.5, y - 0.5)) L.set(x, y, D);
          continue;
        }
        L.set(x, y, ramp3([[6, 10, 20], [14, 24, 44], [30, 52, 84], [70, 110, 150]], 0.25 + (y - Math.min(...ys)) / -60 + 0.3, x, y));
        if ((x - y) % 9 === 0 && dz6(x, y) < 0.5) L.set(x, y, [170, 210, 240]);
      }
    }
    detail(L, k, S, P);
    paintDoorSmall(L, k, door, P);
    stencil(L, SHIPS[k].name.toUpperCase(), Math.round(X0 + 0.52 * LEN), Math.round(top(X0 + 0.52 * LEN) + (bot(X0 + 0.52 * LEN) - top(X0 + 0.52 * LEN)) * 0.22), 1, P.paint);
  }
  var mix2 = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
  var hash2 = (a, b) => {
    let h = a * 374761393 + b * 668265263 | 0;
    h = (h ^ h >>> 13) * 1274126177;
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  };
  function detail(L, k, S, P) {
    const { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, light = hex3(ENTRY[k].light), bare = (x, y) => {
      const c = L.get(x, y);
      return c && HULL.includes(c);
    };
    const nearDoor = (x, y, m = 4) => x > door.x - m && x < door.x + door.w + m && y > door.y - m && y < door.y + door.h + m;
    const PW = 26;
    for (let x = X0; x < X0 + LEN; x++) {
      const t0 = top(x), b0 = bot(x);
      for (let y = Math.ceil(t0) + 1; y < b0; y++) {
        if (!bare(x, y)) continue;
        const v = (y - t0) / Math.max(1, b0 - t0), row = v < 0.3 ? 0 : 1, off = row ? PW >> 1 : 0, col = Math.floor((x - X0 + off) / PW), sx = (x - X0 + off) % PW;
        const shade2 = (hash2(col, row + k.length) - 0.5) * 0.14, base = 0.98 - Math.abs(v - 0.2) * 1.15 - (x - X0) / (LEN * 6) + shade2;
        let c = ramp3(HULL.slice(1, 7), base, x, y);
        if (v < 0.12 && v > 0.04 && dz6(x, y) < 0.35) c = HULL[6];
        if (sx === 0) c = HULL[1];
        else if (sx === 1) c = HULL[4];
        if (Math.abs(v - 0.3) < 0.5 / (b0 - t0) * 1.2) c = HULL[1];
        if (sx === 3 && (y & 3) === 1) c = HULL[6];
        if (sx === 3 && (y & 3) === 2) c = HULL[2];
        L.set(x, y, c);
      }
    }
    for (let x = X0 + 18; x < X0 + LEN - 26; x++) {
      const t0 = top(x), b0 = bot(x), y0 = Math.round(t0 + (b0 - t0) * 0.64), y1 = Math.round(t0 + (b0 - t0) * 0.82), seg = Math.floor((x - X0 - 18) / 20), sx = (x - X0 - 18) % 20, lift = seg & 1;
      for (let y = y0 - lift; y <= y1; y++) {
        if (nearDoor(x, y, 5) || !bare(x, y) && !(L.get(x, y) && TRIM.includes(L.get(x, y)))) continue;
        let c = ramp3(HULL.slice(1, 6), 0.62 - (y - y0) / 40 - lift * 0.08, x, y);
        if (y === y0 - lift) c = HULL[6];
        else if (y === y1) c = D;
        else if (sx === 19) c = HULL[1];
        else if (sx === 0) c = HULL[5];
        else if (sx < 3 && !lift) c = HULL[2];
        if ((sx === 3 || sx === 16) && y === y0 + 2) c = TRIM[5];
        L.set(x, y, c);
      }
    }
    spine(L, k, S, P);
    intake(L, k, S, P);
    for (let x = X0 + 40; x < X0 + LEN * 0.66; x += 17) {
      const y = Math.round(top(x) + (bot(x) - top(x)) * 0.42);
      if (nearDoor(x, y, 8) || !bare(x, y) || !bare(x + 3, y + 3)) continue;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        const d = Math.hypot(i, j);
        if (d > 2.4) continue;
        L.set(x + i, y + j, d > 1.6 ? D : j < 0 && i < 0 ? [255, 250, 230] : light);
      }
      L.set(x - 1, y + 3, TRIM[5]);
      L.set(x, y + 3, TRIM[5]);
      L.set(x + 1, y + 3, TRIM[5]);
    }
    const vx = X0 + 22, vy = Math.round(top(vx) + (bot(vx) - top(vx)) * 0.7);
    for (let j = 0; j < 9; j += 2) for (let i = 0; i < 14; i++) if (bare(vx + i, vy + j)) {
      L.set(vx + i, vy + j, D);
      L.set(vx + i, vy + j + 1, HULL[3]);
    }
    const hx = door.x + door.w + 20, hy = Math.round(top(hx) + (bot(hx) - top(hx)) * 0.66);
    if (bare(hx, hy) && bare(hx + 16, hy + 12)) {
      for (let j = 0; j < 13; j++) for (let i = 0; i < 17; i++) if (i === 0 || j === 0) L.set(hx + i, hy + j, HULL[1]);
      else if (i === 16 || j === 12) L.set(hx + i, hy + j, HULL[5]);
      L.set(hx + 3, hy + 3, TRIM[5]);
      L.set(hx + 13, hy + 3, TRIM[5]);
      L.set(hx + 3, hy + 9, TRIM[5]);
      L.set(hx + 13, hy + 9, TRIM[5]);
      for (let i = 5; i < 12; i++) L.set(hx + i, hy + 6, P.HAZ[1]);
    }
    const mx = Math.round(X0 + LEN * 0.6), my = Math.round(top(mx));
    for (let y = my - 12; y < my; y++) {
      L.set(mx, y, D);
      L.set(mx + 1, y, TRIM[4]);
      L.set(mx + 2, y, D);
    }
    for (let i = -4; i <= 6; i++) {
      L.set(mx + i, my - 9, D);
      L.set(mx + i, my - 8, TRIM[5]);
    }
    L.set(mx + 1, my - 13, [255, 70, 50]);
    for (const pn of S.panes) {
      const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
        if (!inPoly2(pn, x + 0.5, y + 0.5)) continue;
        const u = (x - x0) / Math.max(1, x1 - x0), w = (y - y0) / Math.max(1, y1 - y0);
        if (Math.abs(u - w * 0.6 - 0.15) < 0.05 && dz6(x, y) < 0.8) L.set(x, y, [200, 230, 250]);
        else if (Math.abs(u - w * 0.6 - 0.3) < 0.03 && dz6(x, y) < 0.5) L.set(x, y, [120, 160, 200]);
        if (w > 0.72 && dz6(x, y) < 0.3) L.set(x, y, mix2(light, [20, 30, 50], 0.6));
      }
    }
  }
  var shade = (c, t) => mix2(c, [0, 0, 0], t);
  function spine(L, k, S, P) {
    const sp = ENTRY[k].spine;
    if (!sp) return;
    const { top } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, x0 = Math.round(X0 + sp.u[0] * LEN), x1 = Math.round(X0 + sp.u[1] * LEN);
    const ease2 = (t) => t >= 1 ? 1 : sp.round ? Math.sqrt(1 - (1 - t) * (1 - t)) : t;
    const hAt = (x) => x < x0 || x > x1 ? 0 : Math.round(sp.h * Math.min(ease2((x - x0 + 1) / sp.aft), ease2((x1 - x + 1) / sp.fore)));
    const free = (x, y) => {
      const c = L.get(x, y);
      return !c || c === D || HULL.includes(c);
    };
    for (let x = x0 + 1; x <= x1 + 4; x++) {
      const t0 = Math.round(top(x)), f = x > x1 ? 1 - (x - x1) / 5 : 1;
      for (let j = 0; j < 4; j++) {
        const c = L.get(x, t0 + j);
        if (!c || c === D) continue;
        const a = [0.72, 0.52, 0.32, 0.2][j] * f;
        if (j < 2 || dz6(x, t0 + j) < 0.6 - j * 0.12) L.set(x, t0 + j, shade(c, a));
      }
    }
    const vw = sp.vents * 4 + 3, vx0 = Math.round((x0 + x1) / 2 - vw / 2 + (x1 - x0) * 0.08);
    for (let x = x0; x <= x1; x++) {
      const hh = hAt(x);
      if (hh < 1) continue;
      const t0 = Math.round(top(x)), yt = t0 - hh, aft = x - x0 < sp.aft, fore = x1 - x < sp.fore;
      for (let y = yt; y < t0; y++) {
        if (!free(x, y)) continue;
        const r = y - yt, edgeL = hAt(x - 1) < t0 - y, edgeR = hAt(x + 1) < t0 - y;
        const tf = Math.min(2, hh - 3);
        let c = ramp3(HULL.slice(1, 6), 0.62 - (r - tf) / hh * 0.75 - (fore ? 0.2 : 0) + (aft ? 0.08 : 0), x, y);
        if (r >= 1 && r <= tf) c = fore ? HULL[4] : r === 1 ? HULL[6] : HULL[5];
        else if (r === tf + 1 && tf > 0) c = HULL[2];
        else if (r === 1) c = fore ? HULL[4] : HULL[6];
        if (aft && hAt(x - 1) < hh && r > 0) c = HULL[6];
        if (y === t0 - 1) c = shade(c, 0.35);
        if ((x - x0) % 18 === 9 && r > 1 && y < t0 - 1) c = HULL[1];
        else if ((x - x0) % 18 === 10 && r > 1 && y < t0 - 1) c = HULL[5];
        if (r === 0 || edgeL || edgeR) c = D;
        L.set(x, y, c);
      }
      if (hh >= 5 && x >= vx0 && x < vx0 + vw && hAt(vx0) >= 5 && hAt(vx0 + vw) >= 5) {
        const i = x - vx0, yA = yt + 2, yB = t0 - 2;
        for (let y = yA; y <= yB; y++) {
          let c = null;
          if (i === 0 || y === yA) c = HULL[1];
          else if (i === vw - 1 || y === yB) c = HULL[6];
          else c = (i - 1) % 4 < 2 ? y === yA + 1 ? D : y === yB - 1 ? HULL[3] : D : TRIM[2];
          L.set(x, y, c);
        }
      }
      if (hh >= 4 && (x - x0) % 18 === 4 && x > x0 + 2 && x < x1 - 2) L.set(x, t0 - 2, TRIM[5]);
    }
  }
  function intake(L, k, S, P) {
    const it = ENTRY[k].intake;
    if (!it) return;
    const { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, xm = Math.round(X0 + it.u * LEN), xa = xm - it.len, mw = Math.max(4, Math.round(it.h * 0.6));
    if (xm > door.x - 6 && xa < door.x + door.w + 6) return;
    const yc = (x) => top(x) + (bot(x) - top(x)) * it.v, hAt = (x) => {
      if (x < xa || x > xm) return 0;
      const t = Math.min(1, (x - xa + 1) / (it.len * 0.6));
      return Math.round(it.h * Math.sqrt(1 - (1 - t) * (1 - t)));
    };
    const span = (x) => {
      const yb = Math.round(yc(x) + it.h / 2);
      return [yb - hAt(x), yb];
    };
    for (let x = xa + 3; x <= xm + 3; x++) {
      const [, yb] = span(Math.min(x, xm)), f = x > xm ? 0.6 : 1;
      for (let j = 1; j <= 3; j++) {
        const y = yb + j, c = L.get(x, y);
        if (!c || c === D) continue;
        const a = [0.62, 0.42, 0.25][j - 1] * f;
        if (j < 3 || dz6(x, y) < 0.5) L.set(x, y, shade(c, a));
      }
    }
    for (let x = xa; x <= xm; x++) {
      const hh = hAt(x);
      if (hh < 1) continue;
      const [ya, yb] = span(x), mouth = x > xm - mw;
      for (let y = ya; y <= yb; y++) {
        if (!L.get(x, y)) continue;
        const r = (y - ya) / Math.max(1, yb - ya), edge = hAt(x - 1) < hh && y === ya;
        let c;
        if (y === ya || y === yb || edge) c = D;
        else if (x === xm) c = r < 0.5 ? HULL[6] : HULL[4];
        else if (mouth) {
          const d = xm - x;
          c = y === ya + 1 ? D : r > 0.72 ? HULL[2] : d === 2 || d === 4 ? TRIM[2] : shade(D, 0.4);
        } else {
          c = ramp3(HULL.slice(1, 7), 0.92 - r * 0.85, x, y);
          if (y === ya + 1) c = HULL[6];
          if (x === xm - mw && y > ya + 1 && y < yb) c = HULL[1];
        }
        L.set(x, y, c);
      }
      if (!mouth && hh >= 6 && (x - xa) % 8 === 5) L.set(x, span(x)[0] + 2, TRIM[5]);
    }
  }
  function gear(L, x, y0, P, lean) {
    const D = P.H[0], T = P.S, KY = Math.round(y0 + (FLOOR2 - y0) * 0.45), fx = x + lean * 8;
    for (let i = -7; i <= 7; i++) {
      L.set(x + i, y0, D);
      L.set(x + i, y0 + 1, T[1]);
    }
    for (const s of [-1, 1]) for (let j = 0; j < 6; j++) L.set(x + s * (8 + j), y0 + 1 + j, j === 5 ? D : T[3]);
    const strut = (xa, ya, xb, yb, w, chrome) => {
      const n = Math.max(1, Math.abs(yb - ya));
      for (let k = 0; k <= n; k++) {
        const xx = Math.round(xa + (xb - xa) * k / n), yy = Math.round(ya + (yb - ya) * k / n);
        for (let i = -w; i <= w; i++) L.set(xx + i, yy, i === -w || i === w ? D : chrome ? i === -w + 1 ? [230, 240, 250] : i < 0 ? [170, 185, 200] : [110, 120, 135] : ramp3(T.slice(1, 6), 0.75 - (i + w) / (w * 2.6), xx + i, yy));
      }
    };
    strut(x, y0 + 2, x, KY - 6, 4, false);
    strut(x, KY - 6, x, KY, 2, true);
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const q = Math.hypot(i, j);
      if (q <= 3.4) L.set(x + i, KY + j, q > 2.4 ? D : j < 0 && i < 0 ? T[6] : T[3]);
    }
    strut(x, KY + 3, fx, FLOOR2 + 1, 4, false);
    for (let i = -10; i <= 10; i++) {
      L.set(fx + i, FLOOR2 + 1, D);
      L.set(fx + i, FLOOR2 + 2, i < -8 || i > 8 ? D : T[5]);
      L.set(fx + i, FLOOR2 + 3, T[3]);
      L.set(fx + i, FLOOR2 + 4, T[2]);
      L.set(fx + i, FLOOR2 + 5, D);
    }
    for (const bx of [fx - 7, fx + 6]) {
      L.set(bx, FLOOR2 + 3, T[6]);
      L.set(bx + 1, FLOOR2 + 3, D);
    }
    for (let y = y0 + 4; y < FLOOR2; y++) {
      const hx = x - lean * 5 + Math.round(Math.sin((y - y0) / 9) * 1.2) + (y > KY ? Math.round((fx - x) * (y - KY) / (FLOOR2 - KY)) : 0);
      L.set(hx, y, [40, 36, 30]);
      if ((y & 3) === 0) L.set(hx, y, [90, 80, 40]);
    }
  }
  function umbilical(L, x, bot, P) {
    const D = P.H[0], x1 = x + 34, y1 = Math.round(bot(x1)) + 1, x0 = x, y0 = FLOOR2, sag = 10;
    for (let k = 0; k <= 60; k++) {
      const t = k / 60, xx = Math.round(x0 + (x1 - x0) * t), yy = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag);
      for (let j = -1; j <= 1; j++) L.set(xx, yy + j, j === -1 ? [150, 130, 80] : j === 0 ? [100, 84, 50] : D);
      if (t > 0.88 && k & 1) L.set(xx, yy, P.HAZ[1]);
    }
    for (let i = -3; i <= 3; i++) {
      L.set(x0 + i, FLOOR2 - 1, D);
      L.set(x0 + i, FLOOR2, P.HAZ[1]);
    }
  }
  function paintDoorSmall(L, k, d, P) {
    const D = P.H[0], R = P.S, F = P.FR, t = ENTRY[k].door, cx = d.x + d.w / 2, cy = d.y + d.h / 2, HZ2 = P.HAZ;
    const inDoor = (x, y, g = 0) => {
      x += 0.5;
      y += 0.5;
      if (t === "iris") return Math.hypot((x - cx) / (d.w / 2 + g), (y - cy) / (d.h / 2 + g)) <= 1;
      if (t === "double") {
        const ry = d.y + d.w / 2;
        return x >= d.x - g && x < d.x + d.w + g && y < d.y + d.h + g && (y >= ry || Math.hypot(x - cx, y - ry) <= d.w / 2 + g);
      }
      const r = t === "plug" ? 6 + g : 2, qx = Math.max(0, Math.abs(x - cx) - (d.w / 2 + g - r)), qy = Math.max(0, Math.abs(y - cy) - (d.h / 2 + g - r));
      return Math.hypot(qx, qy) <= r;
    };
    for (let y = d.y - 7; y < d.y + d.h + 7; y++) for (let x = d.x - 7; x < d.x + d.w + 7; x++) {
      let c = null;
      if (inDoor(x, y, 5) && !inDoor(x, y, 3)) c = (x - cx) / d.w + (y - cy) / d.h < 0 ? F[1] : F[5];
      else if (inDoor(x, y, 3) && !inDoor(x, y, 1)) c = (x + y & 3) < 2 ? HZ2[1] : HZ2[0];
      else if (inDoor(x, y, 1) && !inDoor(x, y, 0)) c = D;
      else if (inDoor(x, y, 0)) {
        const top = !inDoor(x, y - 3, 0), u = (y - d.y) / d.h, v = (x - d.x) / d.w;
        c = ramp3(R.slice(1, 7), 0.78 - u * 0.45 - v * 0.15 - (top ? 0.35 : 0), x, y);
        if (!inDoor(x - 1, y, 0) || !inDoor(x, y - 1, 0)) c = R[1];
        else if (!inDoor(x + 1, y, 0) || !inDoor(x, y + 1, 0)) c = R[5];
      }
      if (c) L.set(x, y, c);
    }
    const bolt = (x, y) => {
      L.set(x, y, R[6]);
      L.set(x + 1, y, R[3]);
      L.set(x, y + 1, R[2]);
      L.set(x + 1, y + 1, D);
    };
    if (t === "blast") {
      for (let y = d.y + 1; y < d.y + d.h - 1; y++) {
        const m = Math.round(cx);
        L.set(m - 1, y, D);
        L.set(m, y, y >> 1 & 1 ? HZ2[1] : HZ2[0]);
        L.set(m + 1, y, R[5]);
      }
      for (const yy of [d.y + 6, d.y + d.h - 9]) for (let x = d.x + 3; x < d.x + d.w - 3; x++) {
        L.set(x, yy, R[6]);
        L.set(x, yy + 1, R[3]);
        L.set(x, yy + 2, D);
      }
      for (const yy of [d.y + 3, d.y + d.h - 4]) for (const xx of [d.x + 2, d.x + d.w - 4]) bolt(xx, yy);
    }
    if (t === "plug") {
      for (let a = 0; a < 10; a++) bolt(Math.round(cx + Math.cos(a * 0.628) * (d.w / 2 - 3)) - 1, Math.round(cy + Math.sin(a * 0.628) * (d.h / 2 - 3)) - 1);
      const py = d.y + 8;
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const q = Math.hypot(i, j);
        if (q <= 3.4) L.set(Math.round(cx) + i, py + j, q > 2.4 ? D : j < 0 && i < 0 ? [200, 230, 250] : [30, 50, 80]);
      }
      for (let x = Math.round(cx) - 4; x <= Math.round(cx) + 4; x++) {
        L.set(x, Math.round(cy) + 6, R[6]);
        L.set(x, Math.round(cy) + 7, D);
      }
    }
    if (t === "iris") for (let a = 0; a < 8; a++) for (let r = 1; r < d.w / 2 - 1; r++) {
      const an = a * 0.785 + r * 0.07, x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r * d.h / d.w);
      L.set(x, y, D);
      L.set(x + 1, y, a & 1 ? R[5] : R[3]);
    }
    if (t === "double") {
      const m = Math.round(cx), ry = d.y + d.w / 2;
      for (let y = d.y + 3; y < d.y + d.h; y++) {
        L.set(m - 1, y, D);
        L.set(m, y, R[6]);
      }
      for (const side of [-1, 1]) {
        const px0 = m + (side < 0 ? -9 : 3);
        for (let y = Math.round(ry) - 2; y < ry + 8; y++) for (let x = px0; x < px0 + 6; x++) L.set(x, y, x === px0 || y === Math.round(ry) - 2 ? HZ2[2] : y < ry + 2 ? [210, 230, 245] : [40, 60, 90]);
        for (let y = d.y + d.h - 14; y < d.y + d.h - 4; y++) L.set(m + side * 3, y, HZ2[2]);
      }
    }
    for (let x = d.x - 3; x < d.x + d.w + 3; x++) {
      L.set(x, d.y + d.h + 3, R[6]);
      L.set(x, d.y + d.h + 4, R[3]);
      L.set(x, d.y + d.h + 5, D);
    }
    for (const gx of [d.x - 9, d.x + d.w + 7]) for (let y = d.y + 6; y < d.y + d.h - 4; y++) {
      L.set(gx, y, D);
      L.set(gx + 1, y, R[5]);
    }
    const kx = d.x + d.w + 11, ky = d.y + Math.round(d.h * 0.35);
    for (let y = ky; y < ky + 10; y++) for (let x = kx; x < kx + 7; x++) L.set(x, y, x === kx || y === ky ? R[5] : x === kx + 6 || y === ky + 9 ? D : R[2]);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) L.set(kx + 2 + i * 2, ky + 4 + j * 2, R[6]);
    L.set(kx + 3, ky + 2, [90, 255, 120]);
    L.set(kx + 2, ky + 2, [40, 140, 70]);
  }
  function createEntry(o = {}) {
    const env = o.env || { createCanvas: (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    } };
    let ship = ENTRY[o.ship] ? o.ship : "cockpit6", from = null, slideT = 1, slideDir = 1, stage = "dock", T = 0, motion = o.motion || "full", hot = null, n = 0, tapT = 9;
    let short = false, sc = null, lit = false, hover = false, away = false, hurt = null;
    const art = {}, listeners = {}, emit = (ev, more) => {
      for (const f of listeners[ev] || []) f(more ? { ship, stage, ...more } : { ship, stage });
    };
    const hangar = /* @__PURE__ */ (() => {
      let c = null;
      return () => c || (c = (() => {
        const L = layer();
        paintBay(L);
        return toCanvas(env, L);
      })());
    })();
    const bay = createBay(env, o.person || null);
    const given = {}, artOf = (k) => k in given ? given[k] : given[k] = o.art && o.art(k) || null;
    const shipArt = (k, flight) => {
      const G = artOf(k);
      if (G) return flight && G.flight || G.canvas;
      const key = flight ? k + "+" : k;
      return art[key] || (art[key] = (() => {
        const L = layer();
        paintShip(L, k, !!flight);
        return toCanvas(env, L);
      })());
    };
    let keep = true;
    let darkFrom = { stage: "dock", T: 0 }, glintCv = null, pilotCv = null;
    const dockView = env.createCanvas(W, H), dv = dockView.getContext("2d"), WIDE = { z: 1, fx: 200, fy: 150 };
    const plan = () => {
      const d = A.door, lx = liftX(d), pace = short ? 1.5 : 1, walk = Math.max(1.2, Math.min(2.6, Math.abs(lx + LIFT_W / 2 - MAN_X) / 55)) / pace, ap = { look: short ? 0.15 : 0.4, walk, rise: 1.3 / pace };
      const dr = { unlock: 0.5, open: 1.1 }, tOpen = dr.unlock, tCross = tOpen + dr.open * 0.85, tEnter = tCross + 0.6, tClose = tEnter + 0.6, tEng = tClose + 0.9 * 0.8, tAlive = tClose + 0.95, end = tAlive + (short ? 0.7 : 1.4);
      return { ap, apEnd: ap.look + ap.walk + ap.rise, tOpen, tCross, tEnter, tClose, tEng, tAlive, end, open: dr.open, close: 0.9, unlock: dr.unlock };
    };
    const liftX = (d) => Math.round(d.x - LIFT_W + 3);
    function script(name, q) {
      if (name === "wake") {
        const k = q.short ? SCENE_TIMES.wakeShort / SCENE_TIMES.wake : 1;
        return { k, dur: SCENE_TIMES.wake * k, cues: [[0, "engines"], [0.9 * k, "clamps"], [1.2 * k, "hover"], [1.9 * k, "gearUp"]] };
      }
      if (name === "depart") return { dur: SCENE_TIMES.depart, cues: [[0, "burn"], [0.9, "away"]] };
      const d = A.door, p = q.short ? 1.5 : 1, tA = SCENE_TIMES.down, tU = 0.6 / p, tMove = tU + 0.5 / p, tOut = tMove + 0.95 / p, tShut = tOut + 0.6 / p, tDown = tShut + 0.4 / p, tWalk = tDown + 1.1 / p;
      const walk = Math.max(1.2, Math.min(2.6, Math.abs(liftX(d) + LIFT_W / 2 - MAN_X) / 55)) * 0.8 / p, tTurn = tWalk + walk, end = tTurn + 0.3;
      const cues = [[0, "inbound"], [1.7, "gearDown"], [2.4, "touchdown"], [2.5, "spool"], [tA, "lift"], [tA + tU, "unlock"], [tA + tU + 0.2 / p, "vent"], [tA + tMove, "move"], [tA + tMove + 0.72 / p, "open"], [tA + tOut + 0.1 / p, "step"], [tA + tOut + 0.4 / p, "step"], [tA + tShut, "shut"], [tA + tDown, "lift"]];
      for (let s = tWalk + 0.15; s < tTurn; s += 0.385) cues.push([tA + s, "step"]);
      return { p, tA, tU, tMove, tOut, tShut, tDown, tWalk, tTurn, dur: tA + end, cues };
    }
    const fire = (upTo) => {
      while (sc && sc.fired < sc.cues.length && sc.cues[sc.fired][0] <= upTo) emit(sc.cues[sc.fired++][1], { scene: sc.name });
    };
    function endScene(all) {
      if (!sc) return;
      if (all) fire(Infinity);
      const name = sc.name;
      sc = null;
      T = 0;
      if (name === "wake") {
        lit = true;
        hover = true;
      } else if (name === "depart") {
        lit = true;
        hover = true;
        away = true;
      } else {
        lit = false;
        hover = false;
        away = false;
      }
      stage = name === "arrive" ? "dock" : "done";
      emit("sceneEnd", { scene: name });
      if (name === "arrive") emit("home", { scene: name });
    }
    const A = {
      get ship() {
        return ship;
      },
      /** "dock", "approach" (he walks to the lift and rides up), "doors" (her door opens, he steps in, it shuts, she wakes to him), "dark", "awake", "done", or "scene" while play() runs one. */
      get stage() {
        return stage;
      },
      /** True while boarding or a scene fills the whole view (the game need not draw under it); false once we wake in the cockpit. */
      get covers() {
        return stage === "scene" ? !(sc.calm && sc.name !== "arrive") : stage !== "awake" && stage !== "done";
      },
      /** The scene that plays now ("wake", "depart", "arrive"), or "". */
      get scene() {
        return sc ? sc.name : "";
      },
      /** Where her door is on the dock picture: { x, y, w, h }. */
      get door() {
        const G = artOf(ship);
        return G ? G.door : shape(ship).door;
      },
      select(k) {
        const ks = SHIP_KEYS();
        pick3(k, ks.indexOf(k) > ks.indexOf(ship) ? 1 : -1);
      },
      next() {
        const ks = SHIP_KEYS();
        pick3(ks[(ks.indexOf(ship) + 1) % ks.length], 1);
      },
      // wrapping round still slides the way the arrow points
      prev() {
        const ks = SHIP_KEYS();
        pick3(ks[(ks.indexOf(ship) + ks.length - 1) % ks.length], -1);
      },
      /** Go aboard the ship at the dock. { short: true }: the short cut, for a pilot who has seen it (he walks and rides faster, she wakes sooner). */
      board(q) {
        if (stage !== "dock") return false;
        short = !!(q && q.short);
        hurt = null;
        lit = false;
        hover = false;
        away = false;
        emit("board");
        if (motion === "reduced") toDark();
        else {
          stage = "approach";
          T = 0;
          P = plan();
        }
        return true;
      },
      /** Play a scene of the bay over the whole view: "wake" (her engines light, her clamps let go, she lifts off her skids, gear up),
       *  "depart" (full burn and she is gone to the right) or "arrive" (she comes in from the left nose first, settles, the pilot comes out, rides the
       *  lift down and walks to the terminal: the dock again). q: { short } the short cut; { hull } 0..1 how whole she comes home (arrive). True when it started. */
      play(name, q = {}) {
        if (name !== "wake" && name !== "depart" && name !== "arrive") return false;
        if (stage === "approach" || stage === "doors" || stage === "dark") return false;
        if (sc) endScene(true);
        if (name === "arrive") {
          hurt = q.hull != null && q.hull < 1 ? makeHurt(Math.max(0, q.hull)) : null;
          away = false;
          from = null;
          slideT = 1;
          tapT = 9;
        }
        sc = { name, t: 0, fired: 0, calm: motion === "reduced", short: !!q.short, ...script(name, q) };
        stage = "scene";
        T = 0;
        return true;
      },
      /** Back to the dock (a new game): she stands cold on her skids, whole. */
      reset() {
        stage = "dock";
        T = 0;
        slideT = 1;
        from = null;
        sc = null;
        short = false;
        lit = false;
        hover = false;
        away = false;
        hurt = null;
      },
      setMotion(m) {
        motion = m;
      },
      /** { cache: false } draws without the kept pictures (the same pixels, slower): for a comparison. */
      setPerf(p) {
        if (p && p.cache != null) keep = !!p.cache;
      },
      /** A tap: at the dock it picks or boards ("prev", "next", "board"; q goes to board()); while boarding it skips to the fade, in a scene to its end ("skip"). */
      press(x, y, q) {
        if (stage === "dock") {
          if (on(ENTRY_BUTTONS.prev, x, y)) {
            A.prev();
            return "prev";
          }
          if (on(ENTRY_BUTTONS.next, x, y)) {
            A.next();
            return "next";
          }
          const d = A.door;
          if (on(ENTRY_BUTTONS.board, x, y) || on({ x: d.x - 6, y: d.y - 6, w: d.w + 12, h: d.h + 12 }, x, y)) {
            A.board(q);
            return "board";
          }
          return null;
        }
        if (stage === "approach" || stage === "doors" || stage === "scene") {
          A.skip();
          return "skip";
        }
        return null;
      },
      /** Boarding: straight to the fade. A scene: to its end (what it owes is still given). */
      skip() {
        if (stage === "approach" || stage === "doors") toDark();
        else if (stage === "scene") endScene(true);
      },
      move(x, y) {
        hot = stage !== "dock" ? null : on(ENTRY_BUTTONS.prev, x, y) ? "prev" : on(ENTRY_BUTTONS.next, x, y) ? "next" : on(ENTRY_BUTTONS.board, x, y) ? "board" : null;
      },
      /** One step of dt seconds. Returns "aboard" on the step the view is fully dark (start the game behind it then). */
      step(dt) {
        n++;
        tapT += dt;
        if (slideT < 1) slideT = Math.min(1, slideT + dt / ENTRY_TIMES.slide);
        if (stage === "scene") {
          if (sc.calm) endScene(false);
          else {
            sc.t += dt;
            fire(sc.t);
            if (sc && sc.t >= sc.dur) endScene(true);
          }
          return null;
        }
        if (stage === "dock" || stage === "done") return null;
        const T0 = T;
        T += dt;
        let out = null;
        const at = (s) => T0 < s && T >= s;
        if (stage === "approach") {
          const a = P.ap, w0 = a.look, w1 = a.look + a.walk;
          if (T > w0 && T < w1 + 0.01) {
            const s0 = Math.floor((T0 - w0) * 2.6), s1 = Math.floor((T - w0) * 2.6);
            if (s1 > s0 && T0 >= w0) emit("step");
          }
          if (at(w1)) emit("lift");
          if (T >= P.apEnd) {
            stage = "doors";
            T = 0;
            emit("doors");
          }
        } else if (stage === "doors") {
          if (at(0.02)) emit("unlock");
          if (at(0.2)) emit("vent");
          if (at(P.tOpen)) emit("move");
          if (at(P.tOpen + P.open * 0.8)) emit("open");
          if (at(P.tCross + 0.25) || at(P.tEnter + 0.1)) emit("step");
          if (at(P.tEnter)) emit("inside");
          if (at(P.tClose)) emit("shut");
          if (at(P.tEng) && o.engines !== false) emit("engines");
          if (at(P.tAlive)) {
            lit = true;
            emit("alive");
          }
          if (T >= P.end) toDark();
        } else if (stage === "dark" && T >= ENTRY_TIMES.dark) {
          stage = "awake";
          T = 0;
          emit("aboard");
          out = "aboard";
        } else if (stage === "awake" && T >= ENTRY_TIMES.awake) {
          stage = "done";
          T = 0;
          emit("done");
        }
        return out;
      },
      /** Draw over the 400x300 view. info: { best } a number or string shown under her name at the dock. */
      draw(ctx, info = {}) {
        if (stage === "done" || !A.covers && stage === "scene") return;
        const was = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        if (stage === "awake") {
          wake(ctx, T);
          ctx.imageSmoothingEnabled = was;
          return;
        }
        if (stage === "scene") sceneView(ctx);
        else if (stage === "dark") {
          view(ctx, darkFrom.stage, darkFrom.T, info);
          const u = T / ENTRY_TIMES.dark;
          ctx.fillStyle = "rgba(0,0,0," + (motion === "reduced" ? ease(u) : Math.min(1, ease(u) * 1.15)).toFixed(3) + ")";
          ctx.fillRect(0, 0, W, H);
        } else view(ctx, stage, T, info);
        ctx.imageSmoothingEnabled = was;
      },
      /** Listen for "select", "board", "step" (his footfalls), "lift", "doors", her door's "unlock", "vent", "move", "open", "inside", "shut", "engines", "alive" (she wakes to him), "dark", "aboard", "done";
       *  in a scene: "engines", "clamps", "hover", "gearUp" (wake); "burn", "away" (depart); "inbound", "gearDown", "touchdown", "spool", then "lift", her door's events, "step", "lift" (arrive); "sceneEnd" ({ scene }) and, after arrive, "home". */
      on(ev, fn) {
        (listeners[ev] || (listeners[ev] = [])).push(fn);
        return () => {
          listeners[ev] = listeners[ev].filter((f) => f !== fn);
        };
      }
    };
    let P = plan();
    const puff = (c, x, y, r, a, col = "#aab4c4") => {
      if (a <= 0.01 || r <= 0) return;
      c.globalAlpha = Math.min(1, a);
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, 6.283);
      c.fill();
      c.globalAlpha = 1;
    };
    function paintFrame(S) {
      const tt = n / 60, d = A.door, k = ship, Ak = artOf(k) || spotsOf(k), type2 = artOf(k) && artOf(k).kind || ENTRY[k].door, light = hex3(ENTRY[k].light), D = pal(k).H[0], lx = liftX(d);
      const c = dv, ox = Math.round(S.ox || 0), oy = Math.round(S.oy || 0), a = S.door ? Math.max(0, S.door.a) : 0;
      let open = null;
      c.drawImage(hangar(), 0, 0);
      bay.back(c, tt);
      if (!S.gone) {
        c.drawImage(shipArt(k, S.flight), ox, oy);
        if (S.door && (a > 0 || S.door.push > 0 || S.door.puff > 0 && S.door.puff < 1.1)) {
          open = openDoor(env, shipArt(k, false), d, type2, light, D, a, S.door.push || 0, S.door.puff);
          c.drawImage(open.cv, open.x + ox, open.y + oy);
        }
        if (hurt) drawHurt(c, ox, oy, tt);
        if (S.warm > 0) warm(c, k, ox, oy, S.warm);
        bay.lamps(c, Ak, ox, tt, (S.eng || 0) * (0.6 + 0.4 * hash2(Math.floor(tt * 20), 1)), { oy, steady: !!S.steady, burn: S.burn || 1 });
        if (!ox && !oy) glint(c, k, 0, tt);
        {
          const bx = d.x + d.w + 4 + ox, by = d.y + 3 + oy, lamp = S.unlocked || Math.floor(tt * 2.5) % 2 === 0;
          c.fillStyle = S.unlocked ? "#5aff8a" : lamp ? "#ffc030" : "#6a4810";
          c.fillRect(bx - 1, by - 1, 2, 2);
        }
      }
      bay.mirror(c);
      bay.terminal(c, tt, SHIP_KEYS().indexOf(ship), SHIP_KEYS().length, tapT < 0.6);
      bay.lift(c, lx, S.top, !!S.liftMoving, tt);
      if (S.pilot && o.person) drawPilot(c, S.pilot, open);
      bay.front(c, tt, Math.min(360, Math.round((Ak.nose ? Ak.nose[0] : 300) - 40)), S.crew);
      if (S.fx) S.fx(c, tt);
      bay.over(c, tt, { busy: tapT < 0.6, door: a, d, light: light.join(",") });
    }
    function show(ctx, cam) {
      const z = cam.z || 1, sw = W / z, sh = H / z, sx = Math.max(0, Math.min(W - sw, Math.round(cam.fx - sw / 2))), sy = Math.max(0, Math.min(H - sh, Math.round(cam.fy - sh / 2))), jx = cam.jx | 0, jy = cam.jy | 0;
      if (z === 1 && !jx && !jy) {
        ctx.drawImage(dockView, 0, 0);
        return;
      }
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(dockView, sx, sy, sw, sh, jx, jy, W, H);
    }
    function view(ctx, st, t, info) {
      const tt = n / 60, d = A.door, lx = liftX(d), u = ease(slideT);
      if (from && u < 1) {
        const c = dv, Ak = artOf(ship) || spotsOf(ship);
        c.drawImage(hangar(), 0, 0);
        bay.back(c, tt);
        const ox = Math.round(-slideDir * W * u), nx = Math.round(slideDir * W * (1 - u));
        c.drawImage(shipArt(from), ox, 0);
        c.drawImage(shipArt(ship), nx, 0);
        bay.lamps(c, artOf(from) || spotsOf(from), ox, tt);
        bay.lamps(c, Ak, nx, tt);
        bay.mirror(c);
        bay.terminal(c, tt, SHIP_KEYS().indexOf(ship), SHIP_KEYS().length, true);
        bay.lift(c, lx, GROUND - 2, false, tt);
        if (o.person) drawPilot(c, boardPilot("dock", 0, -1, d, lx, GROUND - 2, tt), null);
        bay.front(c, tt, 320);
        bay.over(c, tt, { busy: true, door: 0 });
        ctx.drawImage(dockView, 0, 0);
        if (st === "dock") ui(ctx, info);
        return;
      }
      const ap = st === "approach" ? t : st === "doors" ? P.apEnd : 0, ds = st === "doors" ? t : -1, al = ds < 0 ? -1 : ds - P.tAlive, a = ds < 0 ? 0 : ease((ds - P.tOpen) / P.open) - ease((ds - P.tClose) / P.close);
      const sill = d.y + d.h, down = GROUND - 2, rise = st === "approach" ? ease((ap - P.ap.look - P.ap.walk) / P.ap.rise) : ds >= 0 ? 1 - ease(al / 0.8) : 0, top = Math.round(down + (sill - down) * rise);
      const man = boardPilot(st, ap, ds, d, lx, top, tt), walking = st === "approach" && ap >= P.ap.look && ap < P.ap.look + P.ap.walk;
      const eng = ds < 0 || o.engines === false ? 0 : Math.max(0, Math.min(1, (ds - P.tEng) / 0.5));
      paintFrame({
        top,
        liftMoving: rise > 0 && rise < 1,
        pilot: man,
        eng,
        steady: st !== "dock" ? al >= 0 : lit,
        warm: st === "dock" ? 0 : ease(al / 0.5),
        unlocked: ds > 0,
        door: ds >= 0 ? { a, push: type() === "plug" ? ease(ds / P.unlock) : 0, puff: ds } : null,
        crew: st === "dock" ? void 0 : { watch: walking ? man.x : null, wave: al >= 0.15 }
      });
      if (st === "dock") {
        ctx.drawImage(dockView, 0, 0);
        ui(ctx, info);
        return;
      }
      let cam = WIDE;
      if (st === "approach" && ap >= P.ap.look) cam = { z: 2, fx: man.x + 14, fy: man.y - 46 };
      else if (st === "doors" && al < 0) cam = { z: 3, fx: d.x + d.w / 2 - 7, fy: d.y + d.h / 2 + 2, jx: ds > 0 && ds < 0.25 ? Math.round(Math.sin(ds * 90) * 1.5) : 0 };
      show(ctx, cam);
    }
    const type = () => artOf(ship) && artOf(ship).kind || ENTRY[ship].door;
    function sceneView(ctx) {
      const t = sc.t, tt = n / 60, d = A.door, lx = liftX(d), sill = d.y + d.h, down = GROUND - 2, Ak = artOf(ship) || spotsOf(ship), nose = Ak.nose ? Ak.nose[0] : 330, tail = Ak.tail ? Ak.tail[0] : 60, bob = Math.sin(tt * 3.1) * 0.8;
      const engs = Ak.engines && Ak.engines.length ? Ak.engines : [[tail, FLOOR2 - 30]], feet = [tail + (nose - tail) * 0.24, tail + (nose - tail) * 0.74];
      const wash = (c, k, ox) => {
        if (k <= 0) return;
        for (let i = 0; i < 12; i++) {
          const ph = (tt * 1.4 + i * 0.37) % 1, side = i & 1 ? 1 : -1, x = (tail + nose) / 2 + ox + side * (16 + ph * (nose - tail) * 0.62), y = FLOOR2 + 3 + i % 3 - ph * 5;
          puff(c, x, y, 1.5 + ph * 3.5, 0.3 * k * (1 - ph));
        }
      };
      let S, cam = WIDE;
      if (sc.name === "wake") {
        const k = sc.k, hv = ease((t - 1.2 * k) / (0.9 * k)), jolt = t >= 0.9 * k && t < 0.9 * k + 0.1 ? 1 : 0;
        S = { top: down, eng: 0.75 * Math.min(1, t / (0.8 * k)), steady: true, warm: 1, oy: -HOVER * hv + bob * hv + jolt, flight: t >= 1.9 * k, crew: { back: ease(t / (0.8 * k)) }, fx: (c) => wash(c, hv, 0) };
        if (jolt) cam = { z: 1, fx: 200, fy: 150, jy: 1 };
      } else if (sc.name === "depart") {
        const g = Math.max(0, t - 0.35), ox = t < 0.35 ? -3 * ease(t / 0.25) + (Math.floor(tt * 30) % 2 ? 1 : 0) : -3 + 0.5 * 3600 * g * g, gone = ox > 520, sh = t > 0.2 && t < 1 ? (1 - Math.abs(t - 0.5) / 0.5) * 2.4 : 0;
        S = {
          top: down,
          eng: 1,
          burn: 1 + 2.5 * ease(t / 0.3),
          steady: true,
          warm: 1,
          ox,
          oy: -HOVER + bob * (t < 0.35 ? 1 : 0),
          flight: true,
          gone,
          crew: { back: 1 },
          fx: (c) => {
            wash(c, t < 0.35 ? 1 + t * 3 : 0, 0);
            if (t < 0.3) return;
            const f = Math.max(0, 1 - (t - 0.35) / 0.85), reach = Math.min(ox, 440);
            for (let i = 0; i < 22; i++) {
              const u = hash2(i, 7), v = hash2(i, 19), x = tail - 30 + reach * u + (t - 0.35) * 120 * v, y = FLOOR2 + 4 - v * 30 * Math.min(1, (t - 0.3) * 1.6) - u * 6;
              puff(c, x, y, 2 + 5 * v + (t - 0.3) * 4, 0.34 * f * (0.5 + 0.5 * u));
            }
            if (!gone) for (const [ex, ey] of engs) for (let i = 0; i < 5; i++) puff(c, ex + ox - 46 - i * 22 - hash2(i, Math.floor(tt * 30)) * 12, ey - 6 + hash2(i + 3, Math.floor(tt * 30)) * 6, 3 + i * 1.6, 0.22 * (1 - i / 6), "#cfe6ff");
          }
        };
        if (sh > 0) cam = { z: 1, fx: 200, fy: 150, jx: Math.round(Math.sin(tt * 61) * sh), jy: Math.round(Math.cos(tt * 47) * sh * 0.6) };
      } else {
        const u = Math.min(1, t / 1.6), ox = -470 * (1 - u) ** 3, drop = t < 1.9 ? 0 : Math.min(1, (t - 1.9) / 0.5), oy = t < 2.4 ? -HOVER * (1 - drop * drop) + bob * (1 - drop) : t < 2.56 ? 1 : 0, engA = t < 2.5 ? 0.55 + 0.25 * (1 - u) : Math.max(0, 0.55 * (1 - (t - 2.5) / 0.8));
        const tb = t - sc.tA, p = sc.p, a = tb < 0 ? 0 : ease((tb - sc.tMove) / (0.9 / p)) - ease((tb - sc.tShut) / (0.9 / p)), rise = tb < 0 ? 0 : ease(tb / (0.6 / p)) - ease((tb - sc.tDown) / (1.1 / p)), top = Math.round(down + (sill - down) * rise);
        const man = homePilot(tb, d, lx, top, tt), since = t - 2.4;
        S = {
          top,
          liftMoving: rise > 0 && rise < 1,
          pilot: man,
          ox,
          oy,
          flight: t < 1.7,
          eng: engA,
          steady: t < 3.3,
          warm: tb < sc.tOut ? 1 : 1 - ease((tb - sc.tOut) / 0.8),
          unlocked: tb >= sc.tU && tb < sc.tShut + 0.9 / p,
          door: tb >= sc.tU ? { a, push: type() === "plug" ? ease((tb - sc.tU) / (0.5 / p)) - ease((tb - sc.tShut - 0.9 / p) / 0.3) : 0, puff: tb - sc.tU } : null,
          crew: { back: 1 - ease((t - 2.8) / 0.8), wave: since > 0.1 && since < 1.1, watch: tb >= sc.tWalk && man ? man.x : null },
          fx: (c) => {
            wash(c, t < 2.4 ? 1 - drop * 0.4 : 0, ox);
            if (u < 1) for (let i = 0; i < 5; i++) {
              const ph = (tt * 2.2 + i * 0.2) % 1;
              puff(c, nose + ox + 4 + ph * 26 * (1 - u * 0.5), (Ak.nose ? Ak.nose[1] : FLOOR2 - 30) + oy + (i - 2) * 2 * ph, 1.5 + ph * 3, 0.5 * (1 - ph) * (1 - u * 0.6), "#dff0ff");
            }
            if (since >= 0 && since < 0.9) for (const fx of feet) for (let i = 0; i < 6; i++) {
              const s = i < 3 ? -1 : 1, q = i % 3 + 1;
              puff(c, fx + s * (4 + since * 16 * q), FLOOR2 + 3 - since * 5 * (i % 2), 2 + since * 4, 0.42 * (1 - since / 0.9));
            }
          }
        };
        if (since >= 0 && since < 0.12) cam = { z: 1, fx: 200, fy: 150, jy: 1 };
        else if (!sc.short && tb >= 0 && tb < sc.tDown) cam = { z: 3, fx: d.x + d.w / 2 - 7, fy: d.y + d.h / 2 + 2 };
        else if (!sc.short && tb >= sc.tDown && tb < sc.tWalk && man) cam = { z: 2, fx: man.x - 14, fy: man.y - 46 };
      }
      paintFrame(S);
      show(ctx, cam);
    }
    function boardPilot(st, ap, ds, d, lx, top, tt) {
      const onLift = lx + Math.round(LIFT_W / 2) - 2, atDoor = Math.round(d.x + d.w / 2);
      let x = MAN_X, y = GROUND, pose = { facing: "back", walk: null, act: tapT < 0.5 ? "key" : null, bob: tapT < 0.5 && Math.floor(tapT * 8) % 2 ? 1 : 0 };
      if (st === "approach") {
        const a = P.ap;
        if (ap < a.look) pose = { facing: "back", walk: null };
        else if (ap < a.look + a.walk) {
          const w = ease((ap - a.look) / a.walk);
          x = MAN_X + (onLift - MAN_X) * w;
          pose = { facing: onLift >= MAN_X ? "right" : "left", walk: tt * 1.7 % 1 };
        } else {
          x = onLift;
          y = top;
          pose = { facing: "right", walk: null };
        }
      } else if (st === "doors") {
        x = onLift;
        y = d.y + d.h;
        pose = { facing: "right", walk: null };
        if (ds >= P.tCross) {
          const cr = ease((ds - P.tCross) / 0.6);
          x = onLift + (atDoor - onLift) * cr;
          pose = { facing: "right", walk: cr < 1 ? tt * 1.7 % 1 : null };
        }
        if (ds >= P.tEnter) {
          const en = ease((ds - P.tEnter) / 0.6);
          x = atDoor;
          y = d.y + d.h - Math.round(en * 2);
          pose = { facing: "back", walk: en < 1 ? tt * 1.7 % 1 : null };
        }
        if (ds >= P.tClose) pose = { facing: "right", walk: null };
      }
      return { x: Math.round(x), y: Math.round(y), pose, masked: st === "doors" && ds >= P.tEnter + 0.2 };
    }
    function homePilot(tb, d, lx, top, tt) {
      if (tb < sc.tOut - 0.25 / sc.p) return null;
      const onLift = lx + Math.round(LIFT_W / 2) - 2, atDoor = Math.round(d.x + d.w / 2), p = sc.p;
      if (tb < sc.tOut) return { x: atDoor, y: d.y + d.h - 2, pose: { facing: "front", walk: null }, masked: true };
      if (tb < sc.tOut + 0.5 / p) {
        const w = ease((tb - sc.tOut) / (0.5 / p));
        return { x: Math.round(atDoor + (onLift - atDoor) * w), y: d.y + d.h - (w < 0.3 ? 1 : 0), pose: { facing: "left", walk: tt * 1.7 % 1 }, masked: w < 0.25 };
      }
      if (tb < sc.tWalk) return { x: onLift, y: top, pose: { facing: "left", walk: null } };
      if (tb < sc.tTurn) {
        const w = ease((tb - sc.tWalk) / (sc.tTurn - sc.tWalk));
        return { x: Math.round(onLift + (MAN_X - onLift) * w), y: GROUND, pose: { facing: MAN_X <= onLift ? "left" : "right", walk: tt * 1.7 % 1 } };
      }
      return { x: MAN_X, y: GROUND, pose: { facing: "back", walk: null } };
    }
    function drawPilot(c, m, open) {
      if (!m.masked) {
        o.person(c, "pilot", m.x, m.y, m.pose);
        return;
      }
      if (!open) return;
      if (!pilotCv) pilotCv = env.createCanvas(64, 64);
      const pc = pilotCv.getContext("2d");
      pc.globalCompositeOperation = "source-over";
      pc.clearRect(0, 0, 64, 64);
      o.person(pc, "pilot", m.x - open.x, m.y - open.y, m.pose);
      pc.globalCompositeOperation = "destination-in";
      pc.drawImage(open.open, 0, 0);
      pc.globalCompositeOperation = "source-over";
      c.globalAlpha = 0.85;
      c.drawImage(pilotCv, open.x, open.y);
      c.globalAlpha = 1;
    }
    function makeHurt(hull) {
      const src = shipArt(ship, false).getContext("2d").getImageData(0, 0, W, H).data, cv = env.createCanvas(W, H), cx = cv.getContext("2d"), im = cx.createImageData(W, H), dmg = 1 - hull, spots = [];
      let seed = 7 + ship.length * 131;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 0;
      const put = (x, y, r, g, b, al) => {
        if (!solid(x, y)) return;
        const i = (y * W + x) * 4;
        if (im.data[i + 3] >= al) return;
        im.data[i] = r;
        im.data[i + 1] = g;
        im.data[i + 2] = b;
        im.data[i + 3] = al;
      };
      for (let m = 0, want = Math.round(3 + dmg * 16), tries = 0; m < want && tries < 4e3; tries++) {
        const x = rnd() * W | 0, y = rnd() * (FLOOR2 - 8) | 0;
        if (!solid(x, y) || !solid(x + 2, y) || !solid(x, y + 2)) continue;
        m++;
        const R = 4 + rnd() * (3 + dmg * 6), hole = m <= Math.round(dmg * 7) ? R * 0.42 : 0;
        for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R * 1.5); i <= R * 1.5; i++) {
          const q = Math.hypot(i / 1.5, j) / R;
          if (q > 1) continue;
          if (hole && Math.hypot(i, j) <= hole) put(x + i, y + j, 6, 6, 9, 255);
          else if (hole && Math.hypot(i, j) <= hole + 1) put(x + i, y + j, dz6(x + i, y + j) < 0.4 ? 190 : 60, dz6(x + i, y + j) < 0.4 ? 96 : 30, 30, 255);
          else if (dz6(x + i, y + j) < 1.15 - q) put(x + i, y + j, 14, 13, 16, q < 0.5 ? 200 : 140);
        }
        if (hole) spots.push([x, y]);
      }
      cx.putImageData(im, 0, 0);
      return { hull, cv, spots: spots.slice(0, 5) };
    }
    function drawHurt(c, ox, oy, tt) {
      c.drawImage(hurt.cv, ox, oy);
      hurt.spots.forEach(([x, y], i) => {
        for (let m = 0; m < 5; m++) {
          const ph = (tt * 0.45 + m * 0.2 + i * 0.13) % 1;
          puff(c, x + ox + Math.sin(ph * 5 + i) * (2 + ph * 5), y + oy - ph * 34, 1.5 + ph * 4, 0.4 * (1 - ph), "#8a8e9a");
        }
        if (hurt.hull < 0.4 && hash2(Math.floor(tt * 14), i + 3) > 0.86) {
          c.fillStyle = "#ffe08a";
          for (let m = 0; m < 4; m++) c.fillRect(Math.round(x + ox + (hash2(Math.floor(tt * 14), m + i * 9) - 0.5) * 9), Math.round(y + oy + hash2(Math.floor(tt * 14), m + 40) * 7), 1, 1);
          c.fillStyle = "#ffffff";
          c.fillRect(x + ox, y + oy, 1, 1);
        }
      });
    }
    function wake(c, t) {
      const u = t / ENTRY_TIMES.awake;
      if (motion === "reduced") {
        fade(c, 1 - ease(u));
        return;
      }
      const o2 = u < 0.3 ? 0.4 * ease(u / 0.3) : u < 0.42 ? 0.4 - 0.32 * ease((u - 0.3) / 0.12) : 0.08 + 0.92 * ease((u - 0.42) / 0.58), dim = Math.round(9 * (1 - ease(u)));
      if (dim) c.drawImage(mask(dim), 0, 0);
      if (o2 >= 1) return;
      c.fillStyle = "#000";
      const g = 158 * o2;
      for (let x = 0; x < W; x += 8) {
        const q = (x + 4 - 200) / 210, h = Math.max(0, g * (1 - q * q * 0.55)), top = Math.round(150 - h), bot = Math.round(150 + h);
        if (top > 0) c.fillRect(x, 0, 8, top);
        if (bot < H) c.fillRect(x, bot, 8, H - bot);
        for (let i = 0; i < 4; i++) {
          const m = mask(13 - i * 3), a = top + i * 3, b = bot - (i + 1) * 3;
          if (h > i * 3 + 3) {
            if (a >= 0 && a + 3 <= H) c.drawImage(m, x, a, 8, 3, x, a, 8, 3);
            if (b >= 0 && b + 3 <= H) c.drawImage(m, x, b, 8, 3, x, b, 8, 3);
          }
        }
      }
    }
    function spotsOf(k) {
      const A2 = artOf(k);
      if (A2) return A2;
      const S = shape(k), tail = X0 + 8, nose = X0 + LEN - 6, mid = X0 + LEN * 0.5;
      return {
        tail: [tail, Math.round(S.top(tail)) - 3],
        nose: [nose - 1, Math.round((S.top(nose) + S.bot(nose)) / 2) - 1],
        belly: [mid, Math.round(S.bot(mid)) + 3],
        door: S.door,
        engines: [0.3, 0.7].map((v) => [X0 - 13, Math.round(S.top(X0) + (S.bot(X0) - S.top(X0)) * v)])
      };
    }
    const panesOf = {};
    function glassOf(k) {
      if (panesOf[k]) return panesOf[k];
      if (artOf(k)) {
        const G = artOf(k);
        if (!G.glass) return null;
        return panesOf[k] = { cv: G.glass, ...G.glassBox };
      }
      const S = shape(k), cv = env.createCanvas(W, H), x = cv.getContext("2d");
      x.fillStyle = "#fff";
      for (const pn of S.panes) {
        x.beginPath();
        pn.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b));
        x.closePath();
        x.fill();
      }
      let x0 = W, x1 = 0, y0 = H, y1 = 0;
      for (const pn of S.panes) for (const [a, b] of pn) {
        x0 = Math.min(x0, a);
        x1 = Math.max(x1, a);
        y0 = Math.min(y0, b);
        y1 = Math.max(y1, b);
      }
      return panesOf[k] = { cv, x0, x1, y0: Math.floor(y0), y1: Math.ceil(y1) };
    }
    const warmOf = {};
    function warm(c, k, ox, oy, a) {
      const P2 = glassOf(k);
      if (!P2) return;
      if (!warmOf[k]) {
        const cv = env.createCanvas(W, H), x = cv.getContext("2d");
        x.fillStyle = "#ffd896";
        x.fillRect(0, 0, W, H);
        for (let y = P2.y0; y <= P2.y1; y += 3) {
          x.fillStyle = "#fff0c8";
          x.fillRect(0, y, W, 1);
        }
        x.globalCompositeOperation = "destination-in";
        x.drawImage(P2.cv, 0, 0);
        warmOf[k] = cv;
      }
      c.globalAlpha = 0.7 * Math.min(1, a);
      c.drawImage(warmOf[k], ox, oy);
      c.globalAlpha = 1;
    }
    function glint(c, k, ox, t) {
      const g = (t + (k.charCodeAt(7) || 0) * 0.37) % 4.2;
      if (g > 0.9) return;
      const P2 = glassOf(k);
      if (!P2) return;
      if (!glintCv) glintCv = env.createCanvas(W, H);
      const gx = glintCv.getContext("2d");
      gx.globalCompositeOperation = "source-over";
      gx.clearRect(0, 0, W, H);
      const bx = P2.x0 - 30 + (P2.x1 - P2.x0 + 60) * (g / 0.9);
      gx.fillStyle = "#e8f4ff";
      for (let y = P2.y0; y <= P2.y1; y++) {
        const x = Math.round(bx - (y - (P2.y0 + P2.y1) / 2) * 0.6);
        gx.fillRect(x, y, 3, 1);
        gx.fillRect(x + 6, y, 1, 1);
      }
      gx.globalCompositeOperation = "destination-in";
      gx.drawImage(P2.cv, 0, 0);
      gx.globalCompositeOperation = "source-over";
      c.drawImage(glintCv, ox, 0);
    }
    function pick3(k, dir) {
      if (!ENTRY[k] || k === ship || stage !== "dock") return;
      slideDir = dir;
      from = ship;
      ship = k;
      slideT = 0;
      tapT = 0;
      hurt = null;
      emit("select");
    }
    function toDark() {
      darkFrom = { stage, T };
      stage = "dark";
      T = 0;
      emit("dark");
    }
    function ui(c, I) {
      const P2 = pal(ship), D = css4(P2.H[0]), R = (col, x, y, w2, h) => {
        c.fillStyle = col;
        c.fillRect(x, y, w2, h);
      }, t = (s, x, y, col, sc3 = 1) => {
        c.fillStyle = col;
        glyphs(String(s), x, y, (a, b) => c.fillRect(a, b, 1, 1), sc3);
      };
      const blink = n >> 4 & 1, name = SHIPS[ship].name.toUpperCase(), sc2 = 3, w = Math.max(tw(name, sc2), I.best != null ? tw("BEST " + I.best) : 0) + 20;
      R(D, 200 - w / 2 - 1, 13, w + 2, I.best != null ? 36 : 27);
      R(css4(DECK2[2]), 200 - w / 2, 14, w, I.best != null ? 34 : 25);
      R(css4(P2.FR[4]), 200 - w / 2, 14, w, 1);
      t(name, Math.round(200 - tw(name, sc2) / 2), 19, css4(P2.paint), sc2);
      if (I.best != null) t("BEST " + I.best, Math.round(200 - tw("BEST " + I.best) / 2), 38, "#9aa4b8");
      const steel = (b, lit2, press) => {
        R(D, b.x + 2, b.y, b.w - 4, b.h);
        R(D, b.x, b.y + 2, b.w, b.h - 4);
        R(css4(DECK2[press ? 3 : 5]), b.x + 2, b.y + 1, b.w - 4, b.h - 2);
        R(css4(DECK2[press ? 3 : 5]), b.x + 1, b.y + 2, b.w - 2, b.h - 4);
        R(css4(DECK2[press ? 2 : lit2 ? 4 : 3]), b.x + 3, b.y + 3, b.w - 6, b.h - 6);
        R(css4(DECK2[6]), b.x + 2, b.y + 1, b.w - 4, 1);
        R(css4(DECK2[1]), b.x + 2, b.y + b.h - 2, b.w - 4, 1);
        for (const [p, q] of [[3, 3], [b.w - 5, 3], [3, b.h - 5], [b.w - 5, b.h - 5]]) {
          R(css4(DECK2[6]), b.x + p, b.y + q, 2, 2);
          R(D, b.x + p + 1, b.y + q + 1, 1, 1);
        }
      };
      for (const [id, dir] of [["prev", -1], ["next", 1]]) {
        const b = ENTRY_BUTTONS[id], lit2 = hot === id;
        steel(b, lit2, false);
        const cx = b.x + b.w / 2, cy = b.y + b.h / 2, glow = lit2 ? "#ffffff" : n >> 5 & 1 ? "#d0d8e4" : "#9aa4b8";
        for (let i = 0; i < 9; i++) R(glow, Math.round(cx - dir * 4 + dir * i), cy - (8 - i), 1, (8 - i) * 2 + 1);
        R(css4(P2.paint), b.x + 6, b.y + b.h - 8, b.w - 12, 2);
      }
      {
        const b = ENTRY_BUTTONS.board, lit2 = hot === "board", pulse = (Math.sin(n / 9) + 1) / 2, H2 = css4(P2.HAZ[1]);
        R(D, b.x - 4, b.y - 4, b.w + 8, b.h + 8);
        for (let x = b.x - 3; x < b.x + b.w + 3; x++) for (const y of [b.y - 3, b.y - 2, b.y + b.h + 1, b.y + b.h + 2]) R((x + y) % 8 < 4 ? H2 : "#141008", x, y, 1, 1);
        for (let y = b.y - 1; y < b.y + b.h + 1; y++) for (const x of [b.x - 3, b.x - 2, b.x + b.w + 1, b.x + b.w + 2]) R((x + y) % 8 < 4 ? H2 : "#141008", x, y, 1, 1);
        R(D, b.x - 1, b.y - 1, b.w + 2, b.h + 2);
        const base = lit2 ? [60, 200, 100] : [24 + pulse * 20, 110 + pulse * 50, 52 + pulse * 20].map(Math.round);
        R(css4(base), b.x, b.y, b.w, b.h);
        R(css4(base.map((v) => Math.min(255, v + 70))), b.x, b.y, b.w, 2);
        R(css4(base.map((v) => v >> 1)), b.x, b.y + b.h - 3, b.w, 3);
        R("#d8ffe0", b.x + 2, b.y + 2, 10, 1);
        t("BOARD", Math.round(b.x + b.w / 2 - tw("BOARD", 2) / 2), b.y + 10, "#0a2a12", 2);
        t("BOARD", Math.round(b.x + b.w / 2 - tw("BOARD", 2) / 2), b.y + 9, lit2 ? "#ffffff" : "#e4ffe9", 2);
      }
    }
    const masks = [];
    function mask(lv) {
      return masks[lv] || (masks[lv] = ditherMask(env, lv));
    }
    function fade(c, a) {
      const lv = Math.max(0, Math.min(16, Math.round(a * 16)));
      if (!lv) return;
      if (lv === 16) {
        c.fillStyle = "#000";
        c.fillRect(0, 0, W, H);
        return;
      }
      c.drawImage(mask(lv), 0, 0);
    }
    return A;
  }
  return __toCommonJS(index_exports);
})();
