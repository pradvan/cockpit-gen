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
    COCKPIT_CUTS: () => COCKPIT_CUTS,
    COCKPIT_PAINT: () => COCKPIT_PAINT,
    COCKPIT_SIZES: () => COCKPIT_SIZES,
    CONDITIONS: () => CONDITIONS,
    CUTS: () => CUTS,
    DASH: () => DASH,
    FACTIONS: () => FACTIONS,
    FACTION_ALIAS: () => FACTION_ALIAS,
    FLAVOURS: () => FLAVOURS2,
    FLEET: () => FLEET,
    FLEET_IDS: () => FLEET_IDS,
    FLUID_VARIANTS: () => FLUID_VARIANTS,
    FUELS: () => FUELS,
    GLASS_GRADES: () => GLASS_GRADES,
    GLASS_STAGES: () => GLASS_STAGES,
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
    SHIP_COCKPITS: () => SHIP_COCKPITS,
    SHIP_IDS: () => SHIP_IDS,
    SHIP_PAINT: () => SHIP_PAINT,
    SHIP_TYPES: () => SHIP_TYPES,
    SYSTEMS: () => SYSTEMS2,
    TYPE_COCKPITS: () => TYPE_COCKPITS,
    UNIVERSE: () => UNIVERSE,
    UNIVERSE_VERSION: () => VERSION,
    WEAPONS: () => WEAPONS,
    addShip: () => addShip,
    cabinPaint: () => cabinPaint,
    cockpitSize: () => cockpitSize,
    createBlasts: () => createBlasts,
    createCockpit: () => createCockpit,
    createPopout: () => createPopout,
    damageScale: () => damageScale,
    decksIn: () => decksIn,
    factionId: () => factionId,
    factionOf: () => factionOf,
    gradeOf: () => gradeOf,
    paintId: () => paintId,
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
  var VERSION = 21;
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
  var GLASS_GRADES = {
    plain: { name: "Plain", hold: 0.6, plate: 1, takes: { shot: 1, beam: 1, blast: 1, ram: 1, knock: 1 }, about: "One clear sheet, as in a car. Cheap to replace, and it will need replacing." },
    laminated: { name: "Laminated", hold: 1, plate: 2, takes: { shot: 1, beam: 1, blast: 1, ram: 1, knock: 1 }, about: "Two sheets with a film between. It crazes before it goes, so there is a warning." },
    armoured: { name: "Armoured", hold: 2.2, plate: 4, takes: { shot: 0.8, beam: 0.8, blast: 1, ram: 0.8, knock: 0 }, about: "Thick layered glass in a steel lip. Knocks do nothing; it takes a real fight to open." },
    bulletproof: { name: "Bulletproof", hold: 3.5, plate: 8, takes: { shot: 0, beam: 0.25, blast: 1, ram: 0.5, knock: 0 }, about: "No round gets through, however many land. Warheads can still bring it down, one after another." }
  };
  var GLASS_STAGES = ["whole", "cracked", "crazed", "gone"];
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
    cockpit1: { craft: "ship", name: "PC-17", type: "Patrol Craft", trim: "civilian", hull: "civix", len: 17.7, decks: 1, family: "round", glass: "bubble", door: "plug", ink: "#ffb030", role: "war", maker: "settlers", grade: "laminated", field: ["settlers", "independent"] },
    cockpit6: { craft: "ship", name: "DE-32", type: "Destroyer Escort", trim: "utility", hull: "takoma", len: 32.3, decks: 2, family: "straight", glass: "bomber", door: "blast", ink: "#3cdc64", role: "war", maker: "nomads", grade: "armoured", field: ["nomads", "settlers"] },
    cockpit4: { craft: "ship", name: "FF-37", type: "Frigate", trim: "military", hull: "silvrado", len: 37.4, decks: 2, family: "round", glass: "bands", door: "iris", ink: "#ff5040", role: "war", maker: "pirates", grade: "bulletproof", field: ["pirates", "cult"] },
    cockpit5: { craft: "ship", name: "PG-27", type: "Patrol Gunboat", trim: "luxury", hull: "aurum", len: 27.4, decks: 1, family: "straight", glass: "raked", door: "double", ink: "#ffd890", role: "war", maker: "corp", grade: "armoured", field: ["corp", "independent"] },
    car: { craft: "car", name: "HC-5", type: "Hardtop Cruiser", trim: "civilian", hull: "hardtop", len: 5.4, decks: 1, family: "round", glass: "wrap", door: "hinged", ink: "#22b0a4", role: "trade", maker: "settlers", grade: "plain", field: ["settlers", "independent"] }
  };
  var SHIP_TYPES = {
    shuttle: { name: "Shuttle", len: 8, decks: 1, role: "trade", maker: "settlers", grade: "plain", field: ["settlers", "independent"] },
    courier: { name: "Courier", len: 10, decks: 1, role: "trade", maker: "nomads", grade: "plain", field: ["nomads", "independent"] },
    tug: { name: "Tug", len: 13, decks: 1, role: "trade", maker: "pirates", grade: "laminated", field: ["pirates", "nomads"] },
    fighter: { name: "Fighter", len: 15, decks: 1, role: "war", maker: "pirates", grade: "laminated", field: ["pirates", "cult", "corp"] },
    cutter: { name: "Cutter", len: 15, decks: 1, role: "law", maker: "corp", grade: "armoured", field: ["corp"], livery: "police" },
    interceptor: { name: "Interceptor", len: 19, decks: 1, role: "law", maker: "corp", grade: "laminated", field: ["corp"], livery: "police" },
    hauler: { name: "Hauler", len: 20, decks: 1, role: "trade", maker: "pirates", grade: "laminated", field: ["pirates", "nomads", "settlers"] },
    gunship: { name: "Gunship", len: 21, decks: 1, role: "war", maker: "pirates", grade: "bulletproof", field: ["pirates", "corp", "cult"] },
    freighter: { name: "Freighter", len: 26, decks: 2, role: "trade", maker: "nomads", grade: "laminated", field: ["nomads", "settlers"] },
    corvette: { name: "Corvette", len: 27, decks: 2, role: "war", maker: "corp", grade: "armoured", field: ["corp", "cult"] },
    destroyer: { name: "Destroyer", len: 30, decks: 2, role: "war", maker: "corp", grade: "armoured", field: ["corp", "cult"] },
    tanker: { name: "Tanker", len: 30, decks: 2, role: "trade", maker: "nomads", grade: "laminated", field: ["nomads", "corp"] },
    bulker: { name: "Bulker", len: 33, decks: 2, role: "trade", maker: "settlers", grade: "laminated", field: ["settlers", "nomads"] },
    frigate: { name: "Frigate", len: 35, decks: 3, role: "war", maker: "corp", grade: "armoured", field: ["corp", "cult"] },
    cruiser: { name: "Cruiser", len: 42, decks: 3, role: "war", maker: "cult", grade: "bulletproof", field: ["cult", "corp"] }
  };
  var COCKPIT_PAINT = {
    cockpit1: {
      hull: ["#0a0706", "#140e0c", "#1e1512", "#2a1d19", "#382722", "#48332c", "#5e443a"],
      frame: ["#13080d", "#2e1510", "#47221a", "#79463b", "#9f5f4d", "#c49186", "#ecc8b8"],
      steel: ["#120f10", "#221d1f", "#3a3336", "#5b5256", "#7a7173", "#9c9596", "#d4cfd0"],
      accent: ["#1a0e08", "#c8782c", "#f0b070"],
      face: "#0c0a0b"
    },
    cockpit6: {
      hull: ["#06070b", "#0d0f15", "#14171f", "#1c202b", "#262b38", "#323848", "#434a5e"],
      frame: ["#0b0d14", "#1e2638", "#34405a", "#4a5a7c", "#5c6d91", "#8494b6", "#c4cfe6"],
      steel: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"],
      accent: ["#1a1206", "#d89a1c", "#f2c040"],
      face: "#0a0c0a"
    },
    cockpit4: {
      hull: ["#050506", "#0b090a", "#111112", "#191a1b", "#212121", "#2c2a29", "#3a3634"],
      frame: ["#0b090a", "#2a201c", "#56443b", "#6f5951", "#816962", "#98857b", "#c9b9ad"],
      steel: ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#585858", "#716865", "#9a9290"],
      accent: ["#140606", "#b8281c", "#e85040"],
      face: "#080606"
    },
    cockpit5: {
      hull: ["#05060a", "#0a0c13", "#10131c", "#171b26", "#1f2532", "#2a3140", "#384154"],
      frame: ["#0a0c10", "#1c2228", "#2e3842", "#46525e", "#5e6c78", "#8a98a4", "#cfd8de"],
      steel: ["#140f06", "#2c210c", "#4e3a14", "#7a5a1e", "#a8822c", "#d4ac48", "#f4dc90"],
      accent: ["#140f06", "#a8822c", "#f4dc90"],
      face: "#d8ccaa"
    },
    car: {
      hull: ["#071615", "#0d2624", "#163a37", "#20524c", "#2e6c63", "#44897d", "#68aa9b"],
      frame: ["#121418", "#2a2e36", "#4c535e", "#7a828e", "#a6aeb8", "#d2d8de", "#f4f6f8"],
      steel: ["#24272c", "#3a3e44", "#52575e", "#6c7178", "#868b92", "#a2a6ac", "#c0c3c7"],
      accent: ["#2a0808", "#c02428", "#ff9480"],
      face: "#050c06"
    }
  };
  var SHIP_PAINT = {
    settlers: { plating: ["#0d130f", "#1b281e", "#2f4233", "#4a634d", "#6d8a6c", "#9cb894", "#d8e8cc"], trim: ["#3d2a0c", "#d08a2a", "#ffd07a"], lamp: "#fff2b0" },
    corp: { plating: ["#0a0e1a", "#161f33", "#24324e", "#394e70", "#587398", "#86a2c0", "#c8dcea"], trim: ["#6a2a14", "#c8541e", "#ffa050"], lamp: "#ffe9a8" },
    pirates: { plating: ["#140b0e", "#2b1517", "#4a211c", "#6e3324", "#965032", "#c07a4c", "#eab884"], trim: ["#3a3a30", "#8a8a70", "#e8e4c0"], lamp: "#7dffd8" },
    cult: { plating: ["#08070d", "#13111b", "#201d2c", "#322e42", "#4b465e", "#6f6a84", "#a29eb4"], trim: ["#5a0f1c", "#b01e2c", "#ff5a48"], lamp: "#ff8a6a" },
    nomads: { plating: ["#12100a", "#272213", "#433a1f", "#655a2e", "#8c7f44", "#b6a868", "#e6da9c"], trim: ["#17404a", "#2e7a84", "#7fd4d0"], lamp: "#ffd98a" },
    independent: { plating: ["#0b0c0e", "#17191d", "#272b31", "#3b4048", "#555c66", "#7b838e", "#b3bac2"], trim: ["#3a2e08", "#c8a020", "#f4dc6a"], lamp: "#fff2b0" },
    police: { plating: ["#0a0e16", "#1a2230", "#39465a", "#7e8ea2", "#c2ccd6", "#e6ecf2", "#ffffff"], trim: ["#0c2a8a", "#1e5aff", "#8ab4ff"], lamp: "#fff2b0" }
  };
  var TYPE_COCKPITS = {
    shuttle: { after: "Minibus", trim: "civilian", ink: "#ffb84a", tint: null },
    courier: { after: "Bush plane", trim: "utility", ink: "#7fe0a0", tint: null },
    tug: { after: "Harbour tug", trim: "utility", ink: "#ff9a3c", tint: null },
    fighter: { after: "Birdcage fighter", trim: "military", ink: "#ff5040", tint: ["#5a1418", 0.3] },
    cutter: { after: "Police helicopter", trim: "utility", ink: "#6ab8ff", tint: null },
    interceptor: { after: "Jet fighter", trim: "military", ink: "#8ad0ff", tint: ["#9ab0d0", 0.25] },
    hauler: { after: "Cab-over truck", trim: "utility", ink: "#ffc040", tint: ["#a8641c", 0.3] },
    gunship: { after: "Attack helicopter", trim: "military", ink: "#9ad84a", tint: ["#2a2c22", 0.5] },
    freighter: { after: "Cargo plane", trim: "utility", ink: "#e8c860", tint: ["#b0541c", 0.3] },
    corvette: { after: "Patrol boat", trim: "military", ink: "#5ad0e0", tint: null },
    destroyer: { after: "High speed train", trim: "military", ink: "#ff7a40", tint: ["#8a94a0", 0.4] },
    tanker: { after: "Supertanker", trim: "utility", ink: "#b8e060", tint: ["#4a6a3a", 0.3] },
    bulker: { after: "Combine harvester", trim: "civilian", ink: "#f0d040", tint: ["#c8a020", 0.3] },
    frigate: { after: "Airliner", trim: "luxury", ink: "#70d8c8", tint: ["#141c40", 0.35] },
    cruiser: { after: "Battleship", trim: "military", ink: "#c890ff", tint: null }
  };
  var CABIN_STEEL = ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#5b5b5b", "#737373", "#9c9596"];
  var CABIN_FACE = "#0a0c0a";
  function paintId(type, side) {
    const t = SHIP_TYPES[type];
    if (!t) return null;
    const f = factionId(side) || (side === "police" ? "police" : t.maker);
    if (f === "police") return "police";
    return t.livery && f === t.maker ? t.livery : f;
  }
  function cabinPaint(type, side) {
    const id = paintId(type, side);
    if (!id) return null;
    const rgb3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => "#" + rgb3(a).map((v, i) => Math.round(v + (rgb3(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
    const p = SHIP_PAINT[id], tint = TYPE_COCKPITS[type].tint, walls = SHIP_PAINT[LIVERIES[id] ? LIVERIES[id].base : id].plating;
    const d = walls.map((c) => tint ? mix(c, mix(tint[0], "#000000", 0.6), tint[1] * 0.4) : c);
    return {
      hull: [mix(d[0], "#000000", 0.45), d[0], mix(d[0], d[1], 0.5), d[1], mix(d[1], d[2], 0.5), d[2], mix(d[2], d[3], 0.6)],
      frame: tint ? p.plating.map((c) => mix(c, tint[0], tint[1])) : [...p.plating],
      steel: [...CABIN_STEEL],
      accent: [...p.trim],
      face: CABIN_FACE
    };
  }
  var SHIP_COCKPITS = Object.keys(COCKPITS).filter((id) => COCKPITS[id].craft === "ship");
  var SHIP_IDS = [...Object.keys(SHIP_TYPES), ...SHIP_COCKPITS];
  var UNIVERSES = {
    home: { name: "Home", about: "Six sides, one lane, and a war whose sectors change hands every week." },
    tidewar: { name: "Tidewar", about: "A world of coasts and fleets." },
    crush: { name: "Crush Depth", about: "A sea war, on the water and under it." }
  };
  var GALAXIES = {
    front: { name: "The Front", universe: "home", zone: "contested", at: [0.63, 0.43] },
    crossing: { name: "The Crossing", universe: "home", zone: "contested", at: [0.385, 0.25] },
    homestead: { name: "The Homestead", universe: "home", zone: "safe", at: [0.87, 0.24] },
    drift: { name: "The Drift", universe: "home", zone: "safe", at: [0.85, 0.7] },
    shoals: { name: "The Red Shoals", universe: "home", zone: "lawless", at: [0.14, 0.24] },
    coasts: { name: "The Coasts", universe: "tidewar", zone: "contested", at: [0.5, 0.5] },
    deepwater: { name: "Deep Water", universe: "crush", zone: "contested", at: [0.5, 0.5] }
  };
  var SYSTEMS = {
    sixnames: { name: "Six Names", galaxy: "front", at: [0.27, 0.1] },
    lantern: { name: "Lantern", galaxy: "crossing", at: [0.22, 0.2] },
    milenine: { name: "Mile Nine", galaxy: "homestead", at: [0.04, 0.12] },
    ochre: { name: "Ochre", galaxy: "drift", at: [0.38, 0.42] },
    hesper: { name: "Hesper", galaxy: "drift", at: [-0.32, -0.34] },
    stormlight: { name: "Stormlight", galaxy: "shoals", at: [0.3, -0.24] },
    lastberth: { name: "Last Berth", galaxy: "front", at: [-0.44, 0.02] },
    pilotlight: { name: "Pilot Light", galaxy: "crossing", at: [-0.44, 0.34] },
    gravel: { name: "Gravel", galaxy: "drift", at: [0.28, -0.42] },
    fleetwater: { name: "Fleetwater", galaxy: "coasts", at: [0, 0] },
    homewaters: { name: "Home Waters", galaxy: "deepwater", at: [0, 0] }
  };
  var LINKS = [
    ["lantern", "sixnames"],
    ["lantern", "stormlight"],
    ["sixnames", "milenine"],
    ["sixnames", "stormlight"],
    ["sixnames", "ochre"],
    ["milenine", "hesper"],
    ["ochre", "hesper"],
    ["sixnames", "lastberth"],
    ["lantern", "pilotlight"],
    ["ochre", "gravel"],
    ["hesper", "gravel"]
  ];
  var WORMHOLES = {
    tidewar: { from: "stormlight", to: "fleetwater" },
    crush: { from: "sixnames", to: "homewaters" }
  };
  var PLACE_KINDS = ["region", "station", "planet", "deck", "ship"];
  var PLACES = {
    // the regions of space
    deep: { name: "Open Space", kind: "region", in: null, owner: null, about: "Empty space between the lanes." },
    lane: { name: "Shipping Lane", kind: "region", in: null, system: "milenine", owner: null, about: "Traffic, advertising boards and the law." },
    belt: { name: "Asteroid Belt", kind: "region", in: null, system: "gravel", owner: null, about: "Rock and ore, and the mines cut into it." },
    yard: { name: "Scrapyard", kind: "region", in: null, system: "lastberth", owner: null, about: "Dead ships waiting for the breakers." },
    depot: { name: "Fuel Depot", kind: "region", in: null, system: "pilotlight", owner: null, about: "Tank farms adrift: one spark sets off the lot." },
    field: { name: "Minefield", kind: "region", in: null, system: "milenine", owner: null, about: "Mines left over from an old war." },
    // the station and the planets
    freeport: { name: "Freeport", kind: "station", in: "lane", system: "lantern", owner: "independent", about: "The mercenaries' port on the lane, open to anyone who pays the berth." },
    dust: { name: "Dust", kind: "planet", in: null, system: "ochre", owner: null, about: "A desert world of ore camps under a hard sun." },
    frost: { name: "Frost", kind: "planet", in: null, system: "milenine", owner: null, about: "An ice world: stations in the polar dusk." },
    tide: { name: "Tide", kind: "planet", in: null, system: "stormlight", owner: null, about: "A storm-wrapped sea world of islands: six fleets in orbit, the war fought below (Landfall)." },
    cinder: { name: "Cinder", kind: "planet", in: null, system: "hesper", owner: null, about: "A lava world close to its star: foundries on black rock, beside rivers of fire." },
    verdance: { name: "Verdance", kind: "planet", in: null, system: "hesper", owner: null, about: "A garden world of farms and fens, and the water the Reach drinks." },
    // the decks: aboard Freeport
    hangar: { name: "Hangar Bay", kind: "deck", in: "freeport", owner: null, about: "Freeport's dock, where every ship is boarded." },
    arrivals: { name: "Arrivals Hall", kind: "deck", in: "freeport", owner: null, about: "Freeport's passenger hall." },
    admin: { name: "Admin Deck", kind: "deck", in: "freeport", owner: null, about: "Freeport's offices, over the long drop." },
    brig: { name: "The Brig", kind: "deck", in: "freeport", owner: null, about: "Freeport's cells." },
    cantina: { name: "The Cantina", kind: "deck", in: "freeport", owner: null, about: "Freeport's bar, where all six sides drink." },
    // the decks: out in the regions
    boarding: { name: "Boarding Action", kind: "deck", in: "lane", owner: null, ships: ["cockpit4", "cockpit6"], about: "Two ships alongside in the lane, joined by airlock tubes." },
    shipbreakers: { name: "Shipbreakers", kind: "deck", in: "yard", owner: null, about: "A hulk in the scrapyard, half stripped." },
    tankfarm: { name: "Tank Farm", kind: "deck", in: "depot", owner: null, about: "The tank deck of a fuel depot." },
    rockmine: { name: "Rock Mine", kind: "deck", in: "belt", owner: null, about: "A mine cut into a rock of the belt." },
    // the decks: on the planets
    dustworks: { name: "Dustworks", kind: "deck", in: "dust", owner: null, about: "A mining camp on Dust." },
    icestation: { name: "Ice Station", kind: "deck", in: "frost", owner: null, about: "A station on Frost." },
    breakwater: { name: "Breakwater", kind: "deck", in: "tide", owner: null, about: "A landing camp on an island of Tide, behind its sea wall." },
    foundry: { name: "Foundry", kind: "deck", in: "cinder", owner: null, about: "A foundry on Cinder, cast beside a river of fire." },
    greenwater: { name: "Greenwater", kind: "deck", in: "verdance", owner: null, about: "A water works in the fens of Verdance." },
    // the big ships that are places of their own
    kestrel: { name: "HSC-07 Kestrel", kind: "ship", in: null, system: "ochre", over: "dust", owner: null, about: "A drop carrier, at home over Dust, her walkers in the hangar. She sails to wherever the drop is." }
  };
  var WORLD_TYPES = ["temperate", "gas_giant", "rocky", "water", "desert", "ice", "jungle", "toxic", "volcanic", "swamp", "tundra", "savanna", "ash"];
  var AIRS = ["none", "rain", "snow", "sand", "toxic_rain", "dust", "embers", "spores"];
  var TECHS = {
    1: { id: "frontier", name: "Frontier", about: "Built of what was to hand: brick, timber and sheet, lanterns, wheels on dirt." },
    2: { id: "settled", name: "Settled", about: "A working town: concrete and steel, street lamps, satellites overhead, ground cars that hover." },
    3: { id: "high", name: "High", about: "Glass and light: lit towers, flying traffic, signs that never go dark." }
  };
  var TRADES = ["market", "repair", "cantina", "clonelab", "spaceport", "arena", "bountyboard", "hairsalon", "accessories", "casino", "droneparlour", "recruiting", "school"];
  var SETTLEMENTS = {
    settlement: { size: 1, name: "Settlement", about: "A few huts and a landing mark. Open sky all round.", trades: /* @__PURE__ */ TRADES.slice(0, 3) },
    village: { size: 2, name: "Village", about: "One street of low houses and a mast or two.", trades: /* @__PURE__ */ TRADES.slice(0, 5) },
    town: { size: 3, name: "Town", about: "A few streets, some of it three floors high.", trades: /* @__PURE__ */ TRADES.slice(0, 7) },
    city: { size: 4, name: "City", about: "Blocks behind the shops and a cluster of towers.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
    metropolis: { size: 5, name: "Metropolis", about: "Towers in every direction, taller than the view from the street.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
    megacity: { size: 6, name: "Megacity", about: "Towers on towers, joined by bridges; the sky is a strip between them.", trades: /* @__PURE__ */ TRADES.slice(0, 13) },
    hive: { size: 7, name: "Hive", about: "One building from horizon to horizon. Nobody alive has seen its ground.", trades: /* @__PURE__ */ TRADES.slice(0, 13) }
  };
  var WILDLIFE = {
    barren: { level: 0, name: "Barren", about: "Nothing grows and nothing flies. Rock, ice or ash." },
    sparse: { level: 1, name: "Sparse", about: "A plant here and there, and a bird now and then." },
    patchy: { level: 2, name: "Patchy", about: "Stands of growth with open ground between, and birds over them." },
    lush: { level: 3, name: "Lush", about: "Green most of the way across; flocks, and things in the air at dusk." },
    teeming: { level: 4, name: "Teeming", about: "Overgrown. Something moves wherever you look." }
  };
  var WORLDS = {
    dust: { type: "desert", air: "dust", hour: 15, set: "dust", tech: 1, settlement: "settlement", wildlife: "sparse" },
    frost: { type: "ice", air: "snow", hour: 18.6, set: "frost", tech: 2, settlement: "village", wildlife: "barren" },
    tide: { type: "water", air: "rain", hour: 11, set: "tide", tech: 2, settlement: "city", wildlife: "patchy" },
    cinder: { type: "volcanic", air: "embers", hour: 19.5, set: "cinder", tech: 2, settlement: "town", wildlife: "barren" },
    verdance: { type: "jungle", air: "spores", hour: 9, set: "verdance", tech: 2, settlement: "village", wildlife: "teeming" }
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
      if (id === low || c.hull && c.hull === low || c.name.toLowerCase() === low) return { id, kind: "cockpit", ...c };
    }
    return null;
  }
  function gradeOf(key) {
    const at2 = (t) => own(t, key) ? t[key] : null, c = at2(COCKPITS) || at2(SHIP_TYPES) || at2(CAPITALS) || at2(VEHICLES);
    return c ? c.grade || (c.ship ? gradeOf(c.ship) : "laminated") : "laminated";
  }
  var placesOf = (kind) => Object.keys(PLACES).filter((id) => PLACES[id].kind === kind);
  var decksIn = (place) => Object.keys(PLACES).filter((id) => PLACES[id].kind === "deck" && PLACES[id].in === place);
  function whereIs(place) {
    const out = [];
    const has = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(PLACES, id);
    for (let id = place; has(id) && !out.includes(id); id = PLACES[id].in) out.push(id);
    return out;
  }
  function regionOf(place) {
    const id = whereIs(place).find((p) => PLACES[p].kind === "region");
    return id || null;
  }
  var own = (o, id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(o, id);
  function systemOf(place) {
    const id = whereIs(place).find((p) => PLACES[p].system);
    return id ? PLACES[id].system : null;
  }
  function universeOf(key) {
    const sys2 = own(SYSTEMS, key) ? key : own(GALAXIES, key) ? null : systemOf(key);
    const gal = sys2 ? SYSTEMS[sys2].galaxy : own(GALAXIES, key) ? key : null;
    return gal ? GALAXIES[gal].universe : null;
  }
  var VEHICLES = {
    buggy: { name: "Buggy", len: 2.9, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, grade: "plain", paint: "civil" },
    groundcar: { name: "Ground Car", len: 3.6, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, grade: "plain", paint: "civil" },
    van: { name: "Van", len: 4.4, ground: true, drive: { 1: "wheels", 2: "hover", 3: "hover" }, ship: null, grade: "plain", paint: "civil" },
    hardtop: { name: "Hardtop Cruiser", len: 5.4, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "car", paint: "civil" },
    shuttle: { name: "Shuttle", len: 8, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "shuttle", paint: "side" },
    courier: { name: "Courier", len: 10, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "courier", paint: "side" },
    hauler: { name: "Hauler", len: 20, ground: false, drive: { 1: "jets", 2: "jets", 3: "jets" }, ship: "hauler", paint: "side" }
  };
  var BIG_ROOMS = {
    bridge: { name: "Bridge", as: "bridge", crewed: true },
    warroom: { name: "War Room", as: "bridge", crewed: true },
    engineering: { name: "Engineering", as: "reactor", crewed: true },
    hangar: { name: "Hangar Deck", as: "cargo", crewed: true },
    airlock: { name: "Airlock", as: "cargo", crewed: false },
    ready: { name: "Ready Room", as: "crew", crewed: true },
    quarters: { name: "Quarters", as: "crew", crewed: true },
    berths: { name: "Crew Quarters", as: "crew", crewed: true },
    heads: { name: "Heads and Showers", as: "crew", crewed: true },
    mess: { name: "Mess Hall", as: "crew", crewed: true },
    medbay: { name: "Medbay", as: "crew", crewed: true },
    lounge: { name: "Observation Lounge", as: "crew", crewed: true },
    sim: { name: "Sim Room", as: "crew", crewed: true },
    market: { name: "Market", as: "cargo", crewed: true },
    cargo: { name: "Cargo Hold", as: "cargo", crewed: false },
    workshop: { name: "Workshop", as: "cargo", crewed: true },
    range: { name: "Firing Range", as: "weapons", crewed: true },
    magazine: { name: "Magazine", as: "weapons", crewed: false },
    corridor: { name: "Corridor", as: "crew", crewed: true },
    lift: { name: "Lift", as: "crew", crewed: true },
    empty: { name: "Empty Room", as: "cargo", crewed: false }
  };
  var CAPITALS = {
    kestrel: {
      name: "HSC-07",
      type: "Drop Carrier",
      hull: "kestrel",
      len: 275,
      maker: null,
      grade: "bulletproof",
      role: "war",
      game: "hardstep",
      drives: 4,
      airlocks: 3,
      decks: { 0: "Bridge", 1: "Crew Deck", 2: "Hangar Deck", 3: "Supply Deck" },
      rooms: [
        ["bridge", "bridge", 0],
        ["war", "warroom", 1],
        ["corridor", "corridor", 1],
        ["quarters", "quarters", 1],
        ["berths", "berths", 1],
        ["heads", "heads", 1],
        ["mess", "mess", 1],
        ["sim", "sim", 1],
        ["medbay", "medbay", 1],
        ["lounge", "lounge", 1],
        ["empty-1a", "empty", 1],
        ["hangar", "hangar", 2],
        ["ready", "ready", 2],
        ["passage", "corridor", 2],
        ["engineering", "engineering", 2],
        ["airlock-1", "airlock", 2],
        ["airlock-2", "airlock", 2],
        ["airlock-3", "airlock", 2],
        ["market", "market", 3],
        ["cargo", "cargo", 3],
        ["range", "range", 3],
        ["spine3", "corridor", 3],
        ["workshop", "workshop", 3],
        ["magazine", "magazine", 3],
        ["empty-3a", "empty", 3]
      ],
      lifts: { fore1: [1, 2, 3], fore2: [1, 3], freight: [3, 2], island: [1, 0], aft: [1, 2, 3] },
      mounts: [["mount-a", "main", "cannon"], ["mount-b", "main", "cannon"], ["mount-x", "main", "cannon"], ["mount-aa1", "aa", "cannon"], ["mount-aa2", "aa", "cannon"], ["mount-aa3", "aa", "cannon"], ["mount-aa4", "aa", "cannon"], ["cells", "cells", "missile"]],
      fixtures: { sim: ["pod"], lounge: ["tv"], mess: ["tv"], quarters: ["mirror"] },
      about: "A drop carrier: walkers in her hangar, three airlocks in her bow face, an island to starboard."
    }
  };
  var FIXTURES = {
    tv: { name: "TV", opens: "snn", common: true },
    counter: { name: "Counter", opens: null, common: true },
    mirror: { name: "Mirror", opens: "looks", common: false },
    clonetank: { name: "Clone Tank", opens: "body", common: false },
    barberchair: { name: "Barber's Chair", opens: "hair", common: false },
    rack: { name: "Clothes Rack", opens: "clothes", common: false },
    desk: { name: "Recruiting Desk", opens: "sides", common: false },
    trainer: { name: "Training Rig", opens: "skills", common: false },
    trophies: { name: "Trophy Wall", opens: "trophies", common: false },
    pod: { name: "Drone Pod", opens: "scrapship", common: false },
    dronebay: { name: "Drone Bay", opens: "hangar", common: false },
    board: { name: "Bounty Board", opens: null, common: false },
    stall: { name: "Stall", opens: null, common: false }
  };
  var BUILDINGS = {
    market: { name: "Market", fixtures: ["stall"], deck: null, open: true },
    repair: { name: "Repair Shop", fixtures: [], deck: null, open: true },
    cantina: { name: "Cantina", fixtures: ["trophies"], deck: "cantina", open: true },
    clonelab: { name: "Clone Lab", fixtures: ["clonetank", "mirror"], deck: null, open: true },
    spaceport: { name: "Spaceport", fixtures: [], deck: "hangar", open: true },
    arena: { name: "Arena", fixtures: [], deck: null, open: true },
    bountyboard: { name: "Bounty Office", fixtures: ["board"], deck: null, open: true },
    hairsalon: { name: "Hair Salon", fixtures: ["barberchair", "mirror"], deck: null, open: true },
    accessories: { name: "Clothes Shop", fixtures: ["rack", "mirror"], deck: null, open: true },
    casino: { name: "Casino", fixtures: [], deck: null, open: true },
    droneparlour: { name: "Drone Parlour", fixtures: ["pod", "dronebay"], deck: null, open: true },
    recruiting: { name: "Recruiting Office", fixtures: ["desk"], deck: null, open: true },
    school: { name: "Training School", fixtures: ["trainer"], deck: null, open: true }
  };
  var PARKED = { hangar: SHIP_IDS, shipbreakers: ["courier"] };
  var MAPS = {
    "hardstep/dust": { game: "hardstep", place: "dust", at: "hardstep-dust", sure: true },
    "hardstep/frost": { game: "hardstep", place: "frost", at: "hardstep-frost", sure: true },
    "hardstep/night": { game: "hardstep", place: "dust", at: "hardstep-night", hour: 23, sure: true }
  };
  var SEED = 19792;
  function addressOf(place, thing, n) {
    const way = whereIs(place);
    if (!way.length) return null;
    const parts = [systemOf(place) || "deep", ...way.reverse()];
    if (thing != null && thing !== "") parts.push(String(thing) + (n > 1 ? "." + Math.floor(n) : ""));
    return parts.join("/");
  }
  function parseAddress(address) {
    const parts = String(address || "").split("/").filter(Boolean);
    if (parts.length < 2) return null;
    const system = parts[0], places = [];
    let i = 1;
    while (i < parts.length && own(PLACES, parts[i]) && (places.length ? PLACES[parts[i]].in === places[places.length - 1] : true)) places.push(parts[i++]);
    if (!places.length || i < parts.length - 1) return null;
    const place = places[places.length - 1];
    if ((systemOf(place) || "deep") !== system || whereIs(place).reverse().join("/") !== places.join("/")) return null;
    let thing = null, n = 1;
    if (i < parts.length) {
      const m = /^(.*?)(?:\.(\d+))?$/.exec(parts[i]);
      thing = m[1];
      n = m[2] ? +m[2] : 1;
    }
    return { address: parts.join("/"), system, places, place, thing, n };
  }
  function seedOf(address, salt = 0) {
    let h = (2166136261 ^ SEED ^ Math.imul(salt | 0, 2654435761)) >>> 0;
    const s = String(address);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= h >>> 15;
    h = Math.imul(h, 739982445) >>> 0;
    h ^= h >>> 12;
    h = Math.imul(h, 695872825) >>> 0;
    h ^= h >>> 15;
    return h >>> 0;
  }
  function entryOf(address) {
    const a = parseAddress(address);
    if (!a) return null;
    const planet = a.places.find((p) => PLACES[p].kind === "planet");
    const out = { address: a.address, seed: seedOf(a.address), system: a.system, place: a.place, placeRec: PLACES[a.place], world: planet && own(WORLDS, planet) ? { id: planet, ...WORLDS[planet] } : null, kind: "place", thing: a.thing, n: a.n, rec: null };
    const cap = own(CAPITALS, a.place) ? CAPITALS[a.place] : null;
    if (a.thing == null) {
      if (cap) out.rec = cap;
      return out;
    }
    const t = a.thing, room = cap && cap.rooms.find((r) => r[0] === t);
    if (room) {
      out.kind = "room";
      out.rec = { id: room[0], kind: room[1], deck: room[2], ...BIG_ROOMS[room[1]] };
    } else if (Object.keys(MAPS).some((id) => MAPS[id].place === a.place && MAPS[id].at === t)) {
      const id = Object.keys(MAPS).find((k) => MAPS[k].place === a.place && MAPS[k].at === t);
      out.kind = "map";
      out.rec = { id, ...MAPS[id] };
    } else if (own(BUILDINGS, t)) {
      out.kind = "building";
      out.rec = BUILDINGS[t];
    } else if (own(VEHICLES, t)) {
      out.kind = "vehicle";
      out.rec = VEHICLES[t];
    } else if (own(CAPITALS, t)) {
      out.kind = "capital";
      out.rec = CAPITALS[t];
    } else if (own(FIXTURES, t)) {
      out.kind = "fixture";
      out.rec = FIXTURES[t];
    } else if (shipOf(t)) {
      out.kind = "ship";
      out.rec = shipOf(t);
    } else out.kind = "thing";
    return out;
  }
  var MODEL_KINDS = ["ship", "building", "place"];
  var VIEWS = { street: "canopy-down", space: "canopy-down", deck: "deckfire", aboard: "hardstep", ground: "hardstep" };
  var DOOR_KINDS = {
    enter: { name: "Enter", views: ["street", "deck"], about: "A building's door on the street, into the deck that is its inside." },
    board: { name: "Board", views: ["deck", "space"], about: "A ship parked in a spaceport, out into the space over the place." },
    dock: { name: "Dock", views: ["space", "aboard"], about: "Alongside a big ship, where she stands today, in through her airlock." },
    drop: { name: "Drop", views: ["aboard", "ground"], about: "From a carrier's hangar, down onto a map of the world she stands over." }
  };
  var BERTH_KINDS = ["planet", "station"];
  function stationsOf(capital) {
    if (!own(CAPITALS, capital) || !own(PLACES, capital)) return [];
    const home = PLACES[capital].over || null, uni = universeOf(capital);
    return [...home ? [home] : [], ...Object.keys(PLACES).filter((id) => id !== home && BERTH_KINDS.includes(PLACES[id].kind) && universeOf(id) === uni)];
  }
  function missionAt(capital, address) {
    const e = entryOf(address);
    if (!e) return null;
    if (e.kind === "map") return { map: e.rec.id };
    if (e.place === capital) return e.thing == null ? {} : null;
    const all = stationsOf(capital), world = parseAddress(address).places.find((p) => all.includes(p));
    return world ? { world } : null;
  }
  function stationOf(capital, mission) {
    const all = stationsOf(capital);
    if (!all.length) return null;
    if (mission && typeof mission === "object" && mission.world === null && mission.to != null) return null;
    let m = mission && typeof mission === "object" ? mission : own(MAPS, mission) ? { map: mission } : mission == null || mission === "" ? {} : typeof mission === "string" && mission.includes("/") ? { address: mission } : { world: mission };
    if (m.address != null) {
      const at2 = missionAt(capital, m.address);
      if (!at2 || m.map != null && m.map !== at2.map || m.world != null && at2.world != null && m.world !== at2.world) return null;
      m = { ...m, ...at2 };
    }
    let world = all[0], map = null;
    if (m.map != null) {
      if (!own(MAPS, m.map) || MAPS[m.map].game !== CAPITALS[capital].game || !MAPS[m.map].sure) return null;
      map = m.map;
      world = MAPS[map].place;
      if (m.world != null && m.world !== world) return null;
    } else if (m.world != null) world = m.world;
    if (!all.includes(world)) return null;
    const home = world === all[0];
    return { capital, world, system: systemOf(world), home, berth: home ? addressOf(capital) : addressOf(world, capital), map };
  }
  var EPOCH_MS = 17672256e5;
  var DAY_MS = 864e5;
  var doorSeed = (kind, from, far) => seedOf(kind + ":" + from + ">" + far);
  function buildDoors() {
    const out = [];
    const pair = (kind, from, to, more, why) => {
      const [near, far] = DOOR_KINDS[kind].views, seed = doorSeed(kind, from, more.map || to), shut = why ? { open: false, why } : { open: true };
      out.push({ kind, back: false, from, to, views: [near, far], game: VIEWS[far], seed, ...more, ...shut });
      out.push({ kind, back: true, from: to, to: from, views: [far, near], game: VIEWS[near], seed, ...more, ...shut });
    };
    const flown = (place) => whereIs(place).find((p) => PLACES[p].kind !== "deck");
    const open = Object.keys(BUILDINGS).filter((t) => BUILDINGS[t].open);
    for (const w of Object.keys(WORLDS)) for (const t of SETTLEMENTS[WORLDS[w].settlement].trades) if (open.includes(t)) pair("enter", addressOf(w, t), addressOf(w, t), { deck: BUILDINGS[t].deck });
    for (const t of open) {
      const deck = BUILDINGS[t].deck;
      if (!own(PARKED, deck) || !PARKED[deck].length) continue;
      for (const w of Object.keys(WORLDS)) if (SETTLEMENTS[WORLDS[w].settlement].trades.includes(t)) pair("board", addressOf(w, t), addressOf(w), { deck });
      pair("board", addressOf(deck), addressOf(flown(deck)), { deck });
    }
    for (const c of Object.keys(CAPITALS)) {
      if (!own(PLACES, c)) continue;
      const her = addressOf(c);
      for (const w of stationsOf(c)) pair("dock", stationOf(c, { world: w }).berth, her, { capital: c, over: w });
      for (const id of Object.keys(MAPS)) {
        const m = MAPS[id];
        if (m.game !== CAPITALS[c].game) continue;
        const world = m.sure ? PLACES[m.place].name : null;
        pair("drop", her, world ? addressOf(m.place, m.at) : null, { capital: c, map: id, ...world ? { over: m.place } : {} }, world && m.at ? null : world ? "The list puts this map on " + world + " and does not say where on " + world + " the drop lands." : "Which world this map is on is not settled.");
      }
    }
    return out;
  }
  var DOORWAYS = /* @__PURE__ */ buildDoors();
  var PILOT_FIELDS = ["name", "face", "side", "record", "scrap"];
  var TEMPERS = {
    gruff: { first: ["New face. Don't make me remember it for the wrong reasons.", "You lost? Everyone here is either working or leaving.", "Hm. Off-worlder. Wipe your boots.", "State your business or buy something."], again: ["You again. Fine.", "Back, huh. Boots.", "Still flying that thing? Respect.", "What now."] },
    chatty: { first: ["Well hello! Haven't seen YOU before. Come in, come in.", "A new face! You would not believe the week this place has had.", "Ooh, off-world boots. Sit down, tell me everything.", "Welcome welcome welcome. First visit? It shows. In a nice way."], again: ["You came BACK! I knew it. Sit, sit. So much has happened.", "There they are! I was just talking about you. Good things. Mostly.", "Back again! You want the news or the gossip first?", "My favorite off-worlder returns!"] },
    shady: { first: ["Don't know you. That's not a problem. Yet.", "You buying, selling, or looking? Pick one before someone picks for you.", "New in town. Word travels. Make sure it's the right word.", "Easy. We get all kinds here. Most of them leave fine."], again: ["Back for more. Smart.", "You're becoming a regular. Regulars get... considerations.", "I remember you. I remember everyone. Relax, it was fine.", "Look who found their way back."] },
    sunny: { first: ["Welcome, traveler! Beautiful day for it, whatever it is.", "First time here? You picked a good day. They're all good days.", "Come in out of the weather! Or into it. It does both.", "A new friend! That's what I call inventory."], again: ["Welcome back! The place missed you. I can tell.", "There you are! Safe skies treat you well?", "Back again. You must like us! We like you too.", "Good to see that hull in one piece again!"] },
    weary: { first: ["Another ship, another stranger. What'll it be.", "You're new. Congratulations. It wears off.", "Welcome, I suppose. Mind the queue. There is no queue.", "If you're selling something, the answer is probably no."], again: ["Oh. You. Hello.", "Back again. The galaxy's small and getting smaller.", "You're back. Nothing's changed. It never does.", "The usual nothing, or something new?"] },
    zealous: { first: ["The stars have sent us a traveler! They do that.", "Welcome, welcome. Every arrival is written somewhere. Yours too.", "A pilgrim! No? You will be. Everyone is, eventually.", "You arrive at a meaningful hour. All hours are meaningful."], again: ["The wanderer returns, as foretold! By me. Just now.", "Back to us! The stars keep their favorites circling.", "You return. The pattern holds. It always holds.", "Twice-come traveler! That means something. I will find out what."] }
  };
  var GOSSIP = ["They say the arena champion sleeps in their flight suit. Standing up.", "Someone taught the dock loader birds to whistle the news jingle. Nobody confesses.", "Third shift swears the vending machine gives free bars during eclipses.", "A hauler crew claims they saw a casino barge lose a bet with itself.", "The noodle cook and the clone tech are feuding about broth. Deeply.", "Somebody's grandmother out-drank a mining crew last cycle. Same grandmother as always.", "A kid on the docks trades rocks that hum. The rocks do not hum. Probably."];
  var KEEPERS = {
    market: { title: "Shopkeeper", job: "trader", guests: [2, 4], rough: 10 },
    repair: { title: "Mechanic", job: "miner", guests: [0, 2], rough: 10 },
    cantina: { title: "Bartender", job: "trader", guests: [3, 7], rough: 40 },
    clonelab: { title: "Technician", job: "pilot", guests: [0, 2], rough: 0 },
    spaceport: { title: "Dockmaster", job: "pilot", guests: [2, 5], rough: 0 },
    arena: { title: "Promoter", job: "bounty_hunter", guests: [3, 6], rough: 50 },
    bountyboard: { title: "Clerk", job: "bounty_hunter", guests: [1, 3], rough: 30 },
    hairsalon: { title: "Stylist", job: "trader", guests: [1, 2], rough: 0 },
    accessories: { title: "Outfitter", job: "trader", guests: [1, 2], rough: 0 },
    casino: { title: "Pit Boss", job: "trader", guests: [3, 7], rough: 40 },
    droneparlour: { title: "Attendant", job: "trader", guests: [1, 4], rough: 10 },
    recruiting: { title: "Recruiter", job: "pilot", guests: [1, 3], rough: 0 },
    school: { title: "Instructor", job: "pilot", guests: [1, 4], rough: 0 }
  };
  var FIRST = "Vera Moss Adelia Bix Corin Dree Elba Fenn Gusta Harlan Ilsa Juno Kess Lomo Mirren Nook Ottla Pell Quill Rasa Soren Tibb Ursa Vint Wren Yara Zeph".split(" ");
  var LAST = "Ashdown Bellows Cardamon Dyer Ecker Farrow Grieves Hollis Ipsum Jasker Krill Loam Marrow Nettle Oduya Pemberton Quist Rooke Sallow Tarn Umber Vetch Wickers Yale Zonn".split(" ");
  var UNIVERSE = { VERSION, UNIVERSES, GALAXIES, SYSTEMS, LINKS, WORMHOLES, FACTIONS, FACTION_ALIAS, LIVERIES, ROLES, GLASS, GLASS_GRADES, GLASS_STAGES, DOORS, FAMILIES, TRIMS, ROOMS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, SHIP_TYPES, SHIP_IDS, SHIP_PAINT, TYPE_COCKPITS, CABIN_STEEL, CABIN_FACE, PLACE_KINDS, PLACES, WORLD_TYPES, AIRS, TECHS, TRADES, KEEPERS, TEMPERS, GOSSIP, SETTLEMENTS, WILDLIFE, WORLDS, VEHICLES, BIG_ROOMS, CAPITALS, FIXTURES, BUILDINGS, PARKED, MAPS, SEED, MODEL_KINDS, VIEWS, DOOR_KINDS, BERTH_KINDS, EPOCH_MS, DAY_MS, DOORWAYS, PILOT_FIELDS };

  // src/data.js
  var MODULES = ["scanner", "cpu", "power_core", "engine", "weapon", "cooling", "mining_laser", "navigation", "cargo", "beam_weapon", "ownship"];
  var MODULE_LABELS = { scanner: "Scanner", cpu: "CPU", power_core: "Power", engine: "Engine", weapon: "Weapon", cooling: "Cooling", mining_laser: "Mining", navigation: "Nav", cargo: "Cargo", beam_weapon: "Beam", ownship: "Own ship" };
  var CONDITIONS = { new: 0, refurbished: 0, malfunctioning: 1, destroyed: 2 };
  var SHIPS = Object.fromEntries(Object.entries(COCKPITS).map(([k, c]) => [k, { craft: c.craft, name: c.name, type: upper(c.type), trim: c.trim, hull: c.hull, len: c.len, family: c.family, glass: c.glass, grade: c.grade, door: c.door, ink: c.ink, maker: c.maker }]));
  var FLEET = Object.fromEntries(Object.entries(SHIP_TYPES).map(([k, t]) => {
    const c = TYPE_COCKPITS[k], m = FACTIONS[t.maker];
    return [k, { craft: "ship", name: t.name, type: upper(t.name), trim: c.trim, hull: k, len: t.len, family: m.family, glass: m.glass, grade: t.grade, door: m.door, ink: c.ink, maker: t.maker, after: c.after }];
  }));
  var PHOS = {
    green: ["#061006", "#0e2612", "#1b4d24", "#35a85a", "#9cf5ae"],
    amber: ["#100a02", "#2a1a04", "#5a3808", "#e09a28", "#ffe0a0"],
    red: ["#100404", "#2a0808", "#5a1010", "#e04030", "#ffb0a0"],
    warm: ["#0c0a08", "#24201a", "#4a4234", "#d8c8a0", "#fff4dc"]
  };
  function phosOf(ink) {
    const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixh = (a, b, t) => "#" + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
    return [mixh(ink, "#000000", 0.94), mixh(ink, "#000000", 0.84), mixh(ink, "#000000", 0.66), ink, mixh(ink, "#ffffff", 0.6)];
  }
  for (const k in FLEET) PHOS[k] = phosOf(FLEET[k].ink);
  var LAMP = { g: ["#0f2414", "#3cdc64", "#c8ffd4"], a: ["#2a1c06", "#ffb030", "#fff0c0"], r: ["#2a0a08", "#ff3a2a", "#ffd0c8"], b: ["#0a1430", "#4a8cff", "#d0e0ff"] };
  var MOUNTS = {};
  var WEAPONS = {
    bullet: { dmg: 0.03, w: 1, shake: 2 },
    laser: { dmg: 0.04, w: 1, shake: 2 },
    missile: { dmg: 0.1, w: 3, shake: 7 },
    collision: { dmg: 0.06, w: 2, shake: 5 },
    // light knocks (a crate, a glancing pass): a pit or a scratch, a small kick, never breaks an instrument; many still craze a pane
    chip: { dmg: 6e-3, w: 0.3, shake: 1 },
    scrape: { dmg: 4e-3, w: 0.25, shake: 1 },
    // what the newer weapon systems leave: molten plasma, an arc branching over it, soot and fire, a peppering; an EMP marks nothing and puts the lights out
    plasma: { dmg: 0.06, w: 1.6, shake: 3 },
    arc: { dmg: 0.035, w: 0.6, shake: 2 },
    flame: { dmg: 0.03, w: 0.5, shake: 1 },
    flak: { dmg: 0.06, w: 1.5, shake: 4 },
    emp: { dmg: 0, w: 0, shake: 1 }
  };
  var sys = (name, family, colours, label, hit) => ({ name, family, colours, label, hit });
  var SYSTEMS2 = {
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
    emp: sys("EMP", "charge", ["#f4ecff", "#b48bff", "#5a3aa8"], "EMP", "emp")
  };
  var TAKES = { bullet: "shot", laser: "beam", missile: "blast", collision: "ram", chip: "knock", scrape: "knock", plasma: "beam", arc: "beam", flame: "beam", flak: "blast", emp: "knock" };
  var GLASS_LOOK = {
    plain: { edge: [], tint: null, shard: 0.7, split: 3, craze: { film: 0, web: 0.5, len: [30, 50] } },
    laminated: { edge: [], tint: null, shard: 1, split: 2, craze: { film: 1, web: 1, len: [10, 25] } },
    armoured: { edge: [[10, 24, 26, 200], [150, 198, 188, 96]], tint: null, shard: 1.4, split: 2, craze: { film: 1, web: 1.3, len: [8, 20] } },
    bulletproof: { edge: [[8, 18, 20, 225], [146, 196, 182, 120], [14, 40, 38, 140], [120, 178, 162, 70]], tint: [70, 130, 110, 14], shard: 1.9, split: 2, craze: { film: 2, web: 1.6, len: [6, 14] } }
  };
  var MARK_VARIANTS = {
    glass: {
      bullet: [["star", 3], ["punch", 2], ["glance", 2], ["burst", 1], ["spall", 2]],
      laser: [["spot", 3], ["slash", 3], ["pulse", 2]],
      missile: [["web", 3], ["bullseye", 2], ["frost", 2]],
      collision: [["run", 3], ["gouge", 2], ["edge", 2], ["fork", 2]],
      plasma: [["splash", 3], ["run", 2], ["trench", 2]],
      arc: [["tree", 3], ["star", 2], ["crawl", 2]],
      flame: [["plume", 3], ["licks", 2], ["wash", 2]],
      flak: [["spray", 3], ["swath", 2], ["close", 2]]
    },
    frame: {
      bullet: [["gouge", 20], ["ricochet", 15], ["dimple", 10], ["hole", 20], ["burst", 15], ["wired", 20]],
      laser: [["scorch", 3], ["gash", 3], ["blister", 2]],
      missile: [["torn", 3], ["petals", 2], ["panel", 2]],
      collision: [["dent", 3], ["buckle", 2], ["crumple", 2]],
      plasma: [["splash", 3], ["run", 2], ["trench", 2]],
      arc: [["tree", 3], ["star", 2], ["crawl", 2]],
      flame: [["plume", 3], ["licks", 2], ["wash", 2]],
      flak: [["spray", 3], ["swath", 2], ["close", 2]]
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
  var paintOf = (id) => {
    const p = COCKPIT_PAINT[id];
    return { H: p.hull, FR: p.frame, S: p.steel, haz: p.accent, face: p.face };
  };
  var KIT_STYLE = {
    cockpit1: {
      ...paintOf("cockpit1"),
      name: "civilian",
      toggle: "rocker",
      bolt: "rivet",
      paint: "#ffc070",
      ph: "amber",
      tick: "#ffd8a0",
      red: "#ff4a3a",
      needle: "#ffffff",
      guard: ["#f0b828", "#201810"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "a",
      body: "S",
      bez: "S",
      knob: "H"
    },
    cockpit6: {
      ...paintOf("cockpit6"),
      name: "utility",
      steer: "yoke",
      throttle: "quad",
      bolt: "hex",
      rivets: true,
      paint: "#d8f0dc",
      ph: "green",
      tick: "#c8f0d0",
      red: "#ff4a3a",
      needle: "#ffe8a0",
      guard: ["#e8b020", "#14161c"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "g",
      body: "S",
      bez: "FR",
      knob: "H"
    },
    cockpit4: {
      ...paintOf("cockpit4"),
      name: "military",
      steer: "cyclic",
      toggle: "push",
      bolt: "hex",
      hood: true,
      paint: "#e8dcd0",
      ph: "red",
      tick: "#ff8070",
      red: "#ffd0a0",
      needle: "#ff9070",
      guard: ["#e89a20", "#0b090a"],
      arm: ["#5a0c08", "#c0281c", "#ff7058"],
      lamp: "r",
      body: "M",
      bez: "FR",
      knob: "H"
    },
    cockpit5: {
      ...paintOf("cockpit5"),
      name: "luxury",
      steer: "helm",
      toggle: "rocker",
      bolt: "hex",
      paint: "#f4dc90",
      ph: "warm",
      printed: true,
      tick: "#1a1410",
      red: "#b02010",
      needle: "#1a1410",
      guard: ["#f4dc90", "#1a1410"],
      arm: ["#5a0c08", "#a82218", "#e86048"],
      lamp: "a",
      body: "FR",
      bez: "S",
      knob: "FR"
    },
    car: {
      ...paintOf("car"),
      name: "civilian",
      bolt: "rivet",
      paint: "#f8f2e2",
      ph: "green",
      tick: "#e8dec4",
      red: "#e2503e",
      needle: "#c02428",
      guard: ["#c02428", "#2a0808"],
      arm: ["#5c1012", "#c02428", "#e2503e"],
      lamp: "g",
      body: "S",
      bez: "FR",
      knob: "FR"
    }
  };
  var TRIM = {
    civilian: { bolt: "rivet", paint: "#ffc070", tick: "#ffd8a0", red: "#ff4a3a", needle: "#ffffff", guard: ["#f0b828", "#201810"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "a", body: "S", bez: "S", knob: "H" },
    utility: { bolt: "hex", rivets: true, paint: "#d8f0dc", tick: "#c8f0d0", red: "#ff4a3a", needle: "#ffe8a0", guard: ["#e8b020", "#14161c"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "g", body: "S", bez: "FR", knob: "H" },
    military: { bolt: "hex", hood: true, paint: "#e8dcd0", tick: "#ff8070", red: "#ffd0a0", needle: "#ff9070", guard: ["#e89a20", "#0b090a"], arm: ["#5a0c08", "#c0281c", "#ff7058"], lamp: "r", body: "M", bez: "FR", knob: "H" },
    luxury: { bolt: "hex", paint: "#f4dc90", printed: true, tick: "#1a1410", red: "#b02010", needle: "#1a1410", guard: ["#f4dc90", "#1a1410"], arm: ["#5a0c08", "#a82218", "#e86048"], lamp: "a", body: "FR", bez: "S", knob: "FR" }
  };
  function fleetStyle(k, paint) {
    const p = cabinPaint(k, paint), f = FLEET[k];
    return { H: p.hull, FR: p.frame, S: p.steel, haz: p.accent, face: f.trim === "luxury" ? "#d8ccaa" : p.face, name: f.trim, ...TRIM[f.trim], ph: k, ...f.trim === "luxury" ? {} : { tick: PHOS[k][4], needle: PHOS[k][4] }, ...FLEET_LOOK[k] || {} };
  }
  var FLEET_LOOK = {};
  function customStyle(paint, trim, ph, look) {
    const T2 = TRIM[trim] || TRIM.utility, lux = trim === "luxury";
    return { H: paint.hull, FR: paint.frame, S: paint.steel, haz: paint.accent, face: lux ? "#d8ccaa" : paint.face || "#0a0c0a", name: TRIM[trim] ? trim : "utility", ...T2, ph, ...lux ? {} : { tick: PHOS[ph][4], needle: PHOS[ph][4] }, ...look || {} };
  }
  var CAUTIONS = ["FIRE", "BREACH", "HULL", "AIR", "ENGINE", "WEAPONS", "POLICE", "LOCK"];
  var KIT = {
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
  var part = (id, mod, kind, w, h, y, more) => ({ id, mod, kind, w, h, y, mount: y + h <= 110 ? "overhead" : "console", ...more });
  var G = {
    console: (y, w, h, n = "") => part("console" + n, null, "console", w, h, y),
    // n: another desk beside the first ("-l")
    target: (y, look, flip) => part("target", "cpu", "mfd", look === "side" ? 93 : 82, look === "side" ? 58 : look === "tab" ? 62 : 74, y, look ? { look, flip: !!flip } : null),
    ownship: (y, look, flip) => part("ownship", "ownship", "mfd", look === "side" ? 93 : 82, look === "side" ? 58 : look === "tab" ? 62 : 74, y, look ? { look, flip: !!flip } : null),
    radar: (y, d, look) => part("radar", "scanner", "radar", d, d, y, look ? { look } : null),
    range: (y) => part("range", "scanner", "range", 26, 34, y),
    mining: (y) => part("mining", "mining_laser", "mining", 24, 24, y),
    stick: (y, w, h) => part("stick", null, "stick", w, h, y),
    throttle: (y, w, h) => part("throttle", "engine", "throttle", w, h, y),
    cooling: (y, h = 52) => part("cooling", "cooling", "cooling", 12, h, y),
    weapons: (y, v) => part("weapons", "weapon", "weapons", v ? 48 : 92, v ? 72 : 40, y, v ? { v: true } : null),
    caution: (y, cols = 4) => part("caution", null, "caution", cols === 4 ? 121 : cols === 2 ? 63 : 237, cols === 4 ? 25 : cols === 2 ? 45 : 15, y, cols === 4 ? null : { cols }),
    power: (y, v) => part("power", "power_core", "power", v ? 30 : 40, v ? 52 : 28, y, v ? { v: true } : null),
    nav: (y, v) => part("nav", "navigation", "nav", v ? 30 : 44, v ? 42 : 28, y, v ? { v: true } : null),
    switches: (y, v) => part("switches", null, "switchbank", v ? 46 : 80, v ? 54 : 18, y, v ? { v: true } : null),
    // a big ship's bridge: the caution panel as a damage control board (her four decks beside the tiles), a comms set, the edge of a plot table
    decks: (y) => part("caution", null, "caution", 103, 45, y, { cols: 2, look: "decks" }),
    comms: (y) => part("comms", null, "comms", 54, 30, y),
    plot: (y, w, h) => part("plot", null, "plot", w, h, y)
  };
  var row = (x, ...items) => {
    const out = [];
    for (const it of items) {
      if (typeof it === "number") {
        x += it;
        continue;
      }
      const col = Array.isArray(it) ? it : [it], w = Math.max(...col.map((c) => c.w));
      for (const c of col) out.push({ ...c, x: x + (w - c.w >> 1) });
      x += w + 1;
    }
    return out;
  };
  var one = (x, p) => ({ ...p, x });
  var DASH = { ...G, row, one, part };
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
    cruiser: { steer: "helm", throttle: "telegraph", soft: -2 }
  });
  for (const k in FLEET) KIT_STYLE[k] = fleetStyle(k);
  Object.assign(KIT, {
    // PC-17: her dials on the struts between the round windows; a porthole scope, the stick at the right hand of it
    cockpit1: [
      one(139, G.caution(3)),
      { id: "power", mod: "power_core", kind: "power", v: true, x: 67, y: 100, w: 30, h: 52, mount: "strut-l" },
      { id: "nav", mod: "navigation", kind: "nav", v: true, x: 302, y: 105, w: 30, h: 42, mount: "strut-r" },
      one(86, G.console(238, 228, 62)),
      { id: "plinth", mod: null, kind: "panel", x: 164, y: 212, w: 76, h: 30, mount: "console" },
      ...row(7, G.target(238, "tab"), G.weapons(228, true), G.throttle(228, 22, 70), [G.radar(218, 64, "port"), G.switches(282)], G.stick(232, 26, 66), [G.range(236), G.mining(273)], G.cooling(244), G.ownship(238, "tab"))
    ],
    // DE-32: a yoke and a thrust quadrant, screens with their keys down the side, the weapons panel overhead
    cockpit6: [
      ...row(30, G.power(4), 3, G.nav(4)),
      one(139, G.caution(4)),
      one(265, G.weapons(3, false)),
      one(86, G.console(238, 228, 62)),
      ...row(3, G.target(240, "side", true), [G.range(236), G.mining(273)], G.stick(239, 54, 60), [G.radar(206, 76), G.switches(282)], G.throttle(228, 30, 70), G.cooling(244), G.ownship(240, "side"))
    ],
    // FF-37: a cyclic at the right of a hooded scope, the weapons panel at the left hand
    cockpit4: [
      ...row(96, G.power(3), 2, G.caution(3), 2, G.nav(3)),
      one(86, G.console(238, 228, 62)),
      ...row(7, G.target(226), G.weapons(228, true), G.throttle(228, 22, 70), [G.radar(206, 76, "hood"), G.switches(282)], G.stick(232, 26, 66), [G.range(236), G.mining(273)], G.cooling(244), G.ownship(226))
    ],
    // PG-27: a helm, the range switch up with her dials, brass round everything
    cockpit5: [
      ...row(83, G.range(4), G.power(8), G.caution(8), G.nav(8)),
      one(86, G.console(238, 228, 62)),
      ...row(1, G.target(226), [G.mining(224), G.cooling(250, 48)], G.throttle(228, 22, 70), [G.radar(206, 76), G.switches(282)], G.stick(238, 54, 60), G.weapons(228, true), G.ownship(226))
    ],
    // a minibus: the wheel at the left, the dials on a shelf over it, the screens along the dash
    shuttle: [
      one(2, G.console(234, 396, 66)),
      ...row(4, G.power(206), G.nav(206), 40, G.caution(207), 6, G.switches(212)),
      ...row(2, G.stick(239, 58, 60), G.throttle(238, 22, 62), G.cooling(244), [G.range(238), G.mining(274)], G.radar(240, 56), G.target(238, "tab"), G.ownship(238, "tab"), G.weapons(228, true))
    ],
    // a bush plane: a yoke, a thrust quadrant on the pedestal, two dials up in the corners of the roof
    courier: [
      one(30, G.power(5)),
      one(326, G.nav(5)),
      one(50, G.console(234, 300, 66)),
      ...row(140, G.caution(207), 4, G.switches(212)),
      ...row(2, G.weapons(228, true), G.target(238, "tab"), G.stick(239, 54, 60), G.radar(242, 52), G.throttle(238, 30, 62), [G.range(238), G.mining(274)], G.cooling(244), G.ownship(238, "tab"))
    ],
    // a harbour tug: the helm and the engine telegraph in the middle, a hooded scope, a band of instruments over the arches
    tug: [
      ...row(4, G.range(2), G.power(4), G.mining(6)),
      one(139, G.caution(2)),
      ...row(270, G.nav(4), G.switches(9)),
      one(86, G.console(236, 228, 64)),
      ...row(2, G.target(226), G.cooling(244), G.throttle(234, 44, 64), G.stick(238, 62, 62), G.radar(238, 60, "hood"), G.weapons(228, true), G.ownship(226))
    ],
    // a birdcage fighter: the stick between her knees, the scope a porthole bolted to the desk
    fighter: [
      one(86, G.console(234, 228, 66)),
      ...row(2, G.power(206), G.nav(206), G.mining(208), 4, G.caution(207), 4, G.switches(212)),
      ...row(8, G.target(238, "tab"), 4, G.throttle(236, 22, 64), G.cooling(244), 6, G.radar(238, 62, "port"), 6, G.stick(234, 26, 66), G.range(238), 6, G.ownship(238, "tab"), G.weapons(228, true))
    ],
    // a police helicopter: a narrow pedestal between the chin windows, two dials up in the corners of the roof
    cutter: [
      one(4, G.power(4)),
      one(352, G.nav(4)),
      one(58, G.console(234, 284, 66)),
      ...row(76, G.caution(207), 6, G.switches(211)),
      one(2, G.weapons(228, true)),
      ...row(60, G.target(238, "tab"), G.throttle(236, 22, 64), G.stick(234, 26, 66), G.radar(240, 56), G.ownship(238, "tab")),
      ...row(340, [G.range(238), G.mining(274)], G.cooling(244))
    ],
    // a jet: a short stick at the right hand, the throttles at the left of it, screens with their keys down the side
    interceptor: [
      one(50, G.console(236, 300, 64)),
      ...row(52, G.power(206), G.nav(206), 8, G.caution(207), 4, G.switches(212)),
      ...row(2, G.weapons(228, true), G.target(242, "side", true), G.radar(238, 62), G.ownship(242, "side"), G.throttle(238, 30, 62), [G.range(238), G.mining(274)], G.cooling(244), G.stick(250, 22, 50))
    ],
    // a cab-over truck: a deep shelf with the weapons panel on it, the wheel, and the right corner left clear for the kerb window
    hauler: [
      one(2, G.console(234, 352, 66)),
      ...row(4, G.weapons(195, false), G.power(204), G.caution(200), G.nav(204)),
      one(308, G.switches(196)),
      ...row(2, G.target(238, "tab"), G.stick(239, 58, 60), G.throttle(236, 22, 64), G.cooling(244), [G.range(238), G.mining(274)], G.radar(238, 62), G.ownship(238, "tab"))
    ],
    // an attack helicopter: the cyclic, a hooded scope, the weapons panel at the left hand
    gunship: [
      one(86, G.console(236, 228, 64)),
      ...row(54, G.caution(207), 3, G.power(206), G.nav(206), 3, G.switches(212), G.mining(208)),
      ...row(2, G.weapons(228, true), G.target(238, "tab"), 4, G.cooling(244), G.stick(234, 26, 66), 6, G.radar(238, 62, "hood"), 6, G.throttle(236, 22, 64), G.range(238), 4, G.ownship(238, "tab"))
    ],
    // a cargo plane: the scope on a pedestal that stands up between the knee windows, dials and warnings in the corners of the roof
    freighter: [
      one(6, G.power(6)),
      one(50, G.mining(8)),
      one(139, G.caution(7)),
      one(318, G.range(3)),
      one(348, G.nav(6)),
      one(86, G.console(236, 228, 64)),
      one(160, G.radar(168, 76)),
      one(156, G.switches(250)),
      ...row(2, G.target(226), G.stick(239, 54, 60), G.cooling(244)),
      ...row(237, G.throttle(228, 30, 70), G.weapons(228, true), G.ownship(226))
    ],
    // a patrol boat: everything that is not steering is in the deckhead over the windows
    corvette: [
      ...row(4, G.weapons(6, false), G.power(8), 4, G.caution(6), 4, G.nav(8), G.switches(12)),
      one(86, G.console(236, 228, 64)),
      ...row(2, G.target(226), G.cooling(244), [G.range(236), G.mining(272)], G.throttle(228, 30, 70), G.stick(240, 56, 58), G.radar(224, 76)),
      one(316, G.ownship(226))
    ],
    // a high speed train: one long desk, the controller at the right hand, the warnings in a strip over the windshield
    destroyer: [
      one(82, G.caution(6, 8)),
      one(3, G.console(203, 96, 60, "-l")),
      one(307, G.console(206, 90, 60, "-r")),
      one(2, G.console(236, 396, 64)),
      ...row(8, G.power(208), G.nav(208)),
      one(312, G.switches(212)),
      ...row(6, G.target(242, "side", true), G.throttle(236, 22, 64), G.cooling(244), G.radar(238, 62), G.stick(250, 22, 50), [G.range(238), G.mining(274)], G.weapons(228, true), G.ownship(242, "side"))
    ],
    // a supertanker: the helm and the telegraph, a small hooded scope, the rest in the deckhead
    tanker: [
      ...row(4, G.range(3), G.mining(6), G.power(6)),
      one(139, G.caution(6)),
      ...row(266, G.nav(6), G.switches(11)),
      one(98, G.console(236, 220, 64)),
      ...row(2, G.cooling(244), G.target(226), G.weapons(228, true), G.throttle(234, 44, 64), G.stick(238, 62, 62), G.radar(242, 54, "hood"), G.ownship(226))
    ],
    // a combine harvester: the wheel and the throttle at the left, the screens round a porthole scope, the warnings in a strip over the glass
    bulker: [
      one(30, G.caution(4, 8)),
      one(300, G.switches(3)),
      one(2, G.console(202, 74, 60, "-l")),
      one(296, G.console(202, 52, 60, "-r")),
      one(2, G.console(234, 396, 66)),
      one(4, G.power(206)),
      one(48, G.mining(208)),
      one(300, G.nav(206)),
      ...row(2, G.stick(239, 58, 60), G.throttle(238, 22, 62), G.target(238, "tab"), G.radar(240, 56, "port"), G.ownship(238, "tab"), G.range(238), G.cooling(244), G.weapons(228, true))
    ],
    // an airliner: the yoke, the thrust levers on the pedestal, a glareshield row over the windshield
    frigate: [
      ...row(96, G.power(4), 2, G.caution(4), 2, G.nav(4), 2, G.switches(8)),
      one(96, G.console(236, 200, 64)),
      one(2, G.console(193, 96, 60, "-l")),
      one(4, G.weapons(196, false)),
      ...row(2, G.target(242, "side", true), G.stick(239, 54, 60), G.radar(226, 72), G.throttle(228, 30, 70), [G.range(236), G.mining(272)], G.cooling(244), G.ownship(242, "side"))
    ],
    // a battleship: an armoured desk, the helm, the telegraph and a hooded scope, the warnings in a strip in the deckhead
    cruiser: [
      one(82, G.caution(4, 8)),
      one(0, G.console(202, 115, 60, "-l")),
      one(300, G.console(202, 100, 60, "-r")),
      one(86, G.console(236, 228, 64)),
      ...row(2, G.power(206), G.nav(206), G.mining(208)),
      one(316, G.switches(212)),
      ...row(1, G.target(238, "tab"), G.throttle(234, 44, 64), G.stick(238, 58, 60), G.radar(244, 52, "hood"), [G.range(206), G.cooling(246, 50)], G.weapons(228, true), G.ownship(238, "tab"))
    ]
  });

  // src/assets.js
  var SHIP_DATA = { "cockpit1": { "rle": "-1:13200,7:2,-1:396,8:2,7:3,-1:63,5:22,-1:224,6:22,-1:63,8:3,7:3,-1:60,5:36,-1:49,0:104,-1:49,6:36,-1:60,8:3,7:4,-1:57,5:41,-1:43,0:110,-1:43,6:41,-1:57,8:4,7:4,-1:55,5:45,-1:39,0:114,-1:39,6:45,-1:55,8:4,7:5,-1:53,5:48,-1:35,0:118,-1:35,6:48,-1:53,8:5,7:5,-1:53,5:49,-1:33,0:120,-1:33,6:49,-1:53,8:5,7:5,-1:52,5:50,-1:31,0:124,-1:31,6:50,-1:52,8:5,7:6,-1:51,5:51,-1:29,0:126,-1:29,6:51,-1:51,8:6,7:6,-1:50,5:52,-1:28,0:128,-1:28,6:52,-1:50,8:6,7:6,-1:50,5:53,-1:26,0:130,-1:26,6:53,-1:50,8:6,7:5,-1:51,5:53,-1:25,0:132,-1:25,6:53,-1:51,8:5,7:5,-1:50,5:54,-1:24,0:134,-1:24,6:54,-1:50,8:5,7:5,-1:50,5:55,-1:22,0:136,-1:22,6:55,-1:50,8:5,7:5,-1:50,5:55,-1:21,0:138,-1:21,6:55,-1:50,8:5,7:5,-1:51,5:54,-1:20,0:140,-1:20,6:54,-1:51,8:5,7:5,-1:51,5:53,-1:20,0:142,-1:20,6:53,-1:51,8:5,7:5,-1:51,5:53,-1:19,0:144,-1:19,6:53,-1:51,8:5,7:5,-1:52,5:52,-1:18,0:146,-1:18,6:52,-1:52,8:5,7:5,-1:52,5:51,-1:18,0:148,-1:18,6:51,-1:52,8:5,7:5,-1:25,1:4,-1:24,5:50,-1:16,0:152,-1:16,6:50,-1:24,2:4,-1:25,8:5,7:5,-1:22,1:10,-1:21,5:49,-1:16,0:154,-1:16,6:49,-1:21,2:10,-1:22,8:5,7:5,-1:20,1:14,-1:20,5:48,-1:15,0:156,-1:15,6:48,-1:20,2:14,-1:20,8:5,7:5,-1:18,1:18,-1:19,5:46,-1:15,0:158,-1:15,6:46,-1:19,2:18,-1:18,8:5,7:5,-1:17,1:20,-1:20,5:43,-1:15,0:160,-1:15,6:43,-1:20,2:20,-1:17,8:5,7:5,-1:17,1:21,-1:20,5:41,-1:15,0:162,-1:15,6:41,-1:20,2:21,-1:17,8:5,7:5,-1:16,1:23,-1:20,5:39,-1:15,0:164,-1:15,6:39,-1:20,2:23,-1:16,8:5,7:5,-1:16,1:25,-1:19,5:37,-1:15,0:166,-1:15,6:37,-1:19,2:25,-1:16,8:5,7:4,-1:16,1:27,-1:19,5:34,-1:16,0:168,-1:16,6:34,-1:19,2:27,-1:16,8:4,7:4,-1:16,1:28,-1:19,5:32,-1:16,0:170,-1:16,6:32,-1:19,2:28,-1:16,8:4,7:4,-1:16,1:30,-1:18,5:30,-1:16,0:172,-1:16,6:30,-1:18,2:30,-1:16,8:4,7:4,-1:15,1:32,-1:19,5:27,-1:16,0:174,-1:16,6:27,-1:19,2:32,-1:15,8:4,7:4,-1:15,1:33,-1:19,5:25,-1:16,0:176,-1:16,6:25,-1:19,2:33,-1:15,8:4,7:4,-1:15,1:34,-1:19,5:23,-1:16,0:178,-1:16,6:23,-1:19,2:34,-1:15,8:4,7:4,-1:15,1:36,-1:18,5:21,-1:15,0:182,-1:15,6:21,-1:18,2:36,-1:15,8:4,7:4,-1:15,1:37,-1:18,5:19,-1:15,0:184,-1:15,6:19,-1:18,2:37,-1:15,8:4,7:4,-1:15,1:38,-1:18,5:17,-1:15,0:186,-1:15,6:17,-1:18,2:38,-1:15,8:4,7:4,-1:15,1:39,-1:19,5:13,-1:16,0:188,-1:16,6:13,-1:19,2:39,-1:15,8:4,7:4,-1:15,1:41,-1:19,5:9,-1:17,0:190,-1:17,6:9,-1:19,2:41,-1:15,8:4,7:4,-1:15,1:42,-1:21,5:3,-1:19,0:192,-1:19,6:3,-1:21,2:42,-1:15,8:4,7:4,-1:15,1:43,-1:41,0:194,-1:41,2:43,-1:15,8:4,7:4,-1:15,1:44,-1:39,0:196,-1:39,2:44,-1:15,8:4,7:4,-1:15,1:46,-1:36,0:198,-1:36,2:46,-1:15,8:4,7:4,-1:14,1:48,-1:34,0:200,-1:34,2:48,-1:14,8:4,7:4,-1:14,1:49,-1:32,0:202,-1:32,2:49,-1:14,8:4,7:3,-1:15,1:51,-1:29,0:204,-1:29,2:51,-1:15,8:3,7:3,-1:15,1:52,-1:27,0:206,-1:27,2:52,-1:15,8:3,7:3,-1:15,1:53,-1:24,0:210,-1:24,2:53,-1:15,8:3,7:3,-1:15,1:54,-1:22,0:212,-1:22,2:54,-1:15,8:3,7:3,-1:15,1:56,-1:19,0:214,-1:19,2:56,-1:15,8:3,7:3,-1:15,1:57,-1:17,0:216,-1:17,2:57,-1:15,8:3,7:3,-1:15,1:58,-1:16,0:216,-1:16,2:58,-1:15,8:3,7:3,-1:15,1:58,-1:15,0:218,-1:15,2:58,-1:15,8:3,7:3,-1:15,1:59,-1:14,0:218,-1:14,2:59,-1:15,8:3,7:3,-1:15,1:59,-1:13,0:220,-1:13,2:59,-1:15,8:3,7:3,-1:15,1:60,-1:12,0:220,-1:12,2:60,-1:15,8:3,7:3,-1:15,1:60,-1:12,0:220,-1:12,2:60,-1:15,8:3,7:3,-1:15,1:60,-1:11,0:222,-1:11,2:60,-1:15,8:3,7:3,-1:15,1:61,-1:10,0:222,-1:10,2:61,-1:15,8:3,7:3,-1:15,1:61,-1:10,0:222,-1:10,2:61,-1:15,8:3,7:3,-1:14,1:62,-1:10,0:222,-1:10,2:62,-1:14,8:3,7:3,-1:14,1:62,-1:10,0:222,-1:10,2:62,-1:14,8:3,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:2,7:2,-1:14,1:63,-1:10,0:222,-1:10,2:63,-1:14,8:2,7:2,-1:14,1:63,-1:10,0:222,-1:10,2:63,-1:14,8:2,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:1,7:1,-1:14,1:64,-1:10,0:222,-1:10,2:64,-1:14,8:1,7:1,-1:14,1:64,-1:10,0:222,-1:10,2:64,-1:14,8:1,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:64,-1:10,0:222,-1:10,2:64,-1:30,1:63,-1:12,0:220,-1:12,2:63,-1:30,1:63,-1:12,0:220,-1:12,2:63,-1:30,1:63,-1:12,0:220,-1:12,2:63,-1:30,1:63,-1:12,0:220,-1:12,2:63,-1:30,1:63,-1:12,0:220,-1:12,2:63,-1:29,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:64,-1:12,0:220,-1:12,2:64,-1:28,1:63,-1:13,0:220,-1:13,2:63,-1:28,1:63,-1:14,0:218,-1:14,2:63,-1:28,1:63,-1:14,0:218,-1:14,2:63,-1:28,1:62,-1:15,0:218,-1:15,2:62,-1:28,1:62,-1:16,0:216,-1:16,2:62,-1:28,1:61,-1:17,0:216,-1:17,2:61,-1:28,1:61,-1:18,0:214,-1:18,2:61,-1:28,1:60,-1:19,0:214,-1:19,2:60,-1:28,1:58,-1:22,0:212,-1:22,2:58,-1:27,1:58,-1:24,0:210,-1:24,2:58,-1:26,1:57,-1:26,0:208,-1:26,2:57,-1:26,1:56,-1:28,0:206,-1:28,2:56,-1:26,1:55,-1:30,0:204,-1:30,2:55,-1:26,1:54,-1:32,0:202,-1:32,2:54,-1:26,1:52,-1:35,0:200,-1:35,2:52,-1:26,1:51,-1:37,0:198,-1:37,2:51,-1:26,1:50,-1:39,0:196,-1:39,2:50,-1:26,1:49,-1:41,0:194,-1:41,2:49,-1:26,1:48,-1:43,0:192,-1:43,2:48,-1:26,1:46,-1:22,3:4,-1:20,0:190,-1:20,4:4,-1:22,2:46,-1:26,1:45,-1:20,3:10,-1:18,0:188,-1:18,4:10,-1:20,2:45,-1:26,1:44,-1:19,3:14,-1:17,0:186,-1:17,4:14,-1:19,2:44,-1:26,1:43,-1:18,3:18,-1:16,0:184,-1:16,4:18,-1:18,2:43,-1:26,1:42,-1:18,3:20,-1:16,0:182,-1:16,4:20,-1:18,2:42,-1:26,1:41,-1:18,3:22,-1:16,0:180,-1:16,4:22,-1:18,2:41,-1:26,1:39,-1:19,3:24,-1:16,0:178,-1:16,4:24,-1:19,2:39,-1:25,1:39,-1:19,3:26,-1:15,0:178,-1:15,4:26,-1:19,2:39,-1:24,1:38,-1:19,3:28,-1:15,0:176,-1:15,4:28,-1:19,2:38,-1:24,1:37,-1:19,3:30,-1:15,0:174,-1:15,4:30,-1:19,2:37,-1:24,1:36,-1:18,3:33,-1:15,0:172,-1:15,4:33,-1:18,2:36,-1:24,1:34,-1:19,3:35,-1:15,0:170,-1:15,4:35,-1:19,2:34,-1:24,1:33,-1:19,3:37,-1:15,0:168,-1:15,4:37,-1:19,2:33,-1:24,1:32,-1:19,3:39,-1:15,0:166,-1:15,4:39,-1:19,2:32,-1:24,1:31,-1:19,3:41,-1:15,0:164,-1:15,4:41,-1:19,2:31,-1:25,1:29,-1:19,3:43,-1:15,0:162,-1:15,4:43,-1:19,2:29,-1:26,1:28,-1:19,3:45,-1:15,0:160,-1:15,4:45,-1:19,2:28,-1:26,1:26,-1:20,3:47,-1:15,0:158,-1:15,4:47,-1:20,2:26,-1:27,1:24,-1:20,3:49,-1:15,0:156,-1:15,4:49,-1:20,2:24,-1:28,1:23,-1:20,3:51,-1:15,0:154,-1:15,4:51,-1:20,2:23,-1:29,1:21,-1:19,3:53,-1:16,0:152,-1:16,4:53,-1:19,2:21,-1:30,1:20,-1:19,3:55,-1:16,0:150,-1:16,4:55,-1:19,2:20,-1:31,1:18,-1:19,3:56,-1:17,0:148,-1:17,4:56,-1:19,2:18,-1:34,1:14,-1:20,3:58,-1:17,0:146,-1:17,4:58,-1:20,2:14,-1:38,1:10,-1:22,3:58,-1:18,0:144,-1:18,4:58,-1:22,2:10,-1:43,1:4,-1:24,3:59,-1:19,0:142,-1:19,4:59,-1:24,2:4,-1:74,3:60,-1:19,0:140,-1:19,4:60,-1:101,3:61,-1:20,0:138,-1:20,4:61,-1:100,3:61,-1:21,0:136,-1:21,4:61,-1:100,3:60,-1:23,0:134,-1:23,4:60,-1:99,3:61,-1:24,0:132,-1:24,4:61,-1:98,3:61,-1:25,0:130,-1:25,4:61,-1:98,3:60,-1:28,0:126,-1:28,4:60,-1:99,3:59,-1:30,0:122,-1:30,4:59,-1:100,3:58,-1:34,0:116,-1:34,4:58,-1:100,3:58,-1:184,4:58,-1:101,3:56,-1:186,4:56,-1:102,3:54,-1:190,4:54,-1:103,3:51,-1:194,4:51,-1:104,3:48,-1:200,4:48,-1:105,3:40,-1:214,4:40,-1:108,3:30,-1:230,4:30,-1:112,3:20,-1:246,4:20,-1:117,3:9,-1:262,4:9,-1:34060", "panes": [{ "cx": 200, "cy": 121, "area": 32526 }, { "cx": 43, "cy": 124, "area": 7241 }, { "cx": 356, "cy": 124, "area": 7241 }, { "cx": 80, "cy": 195, "area": 1862 }, { "cx": 319, "cy": 195, "area": 1862 }, { "cx": 82, "cy": 50, "area": 1533 }, { "cx": 317, "cy": 50, "area": 1533 }, { "cx": 1, "cy": 69, "area": 304 }, { "cx": 398, "cy": 69, "area": 304 }], "wide": { "rle": "-1:3600,7:7,-1:706,8:7,7:13,-1:694,8:13,7:19,-1:682,8:19,7:25,-1:670,8:25,7:31,-1:658,8:31,7:37,-1:646,8:37,7:43,-1:634,8:43,7:49,-1:622,8:49,7:55,-1:610,8:55,7:61,-1:598,8:61,7:67,-1:586,8:67,7:73,-1:574,8:73,7:79,-1:562,8:79,7:85,-1:550,8:85,7:91,-1:538,8:91,7:97,-1:526,8:97,7:102,-1:516,8:102,7:108,-1:504,8:108,7:114,-1:492,8:114,7:120,-1:480,8:120,7:126,-1:468,8:126,7:132,-1:456,8:132,7:138,-1:444,8:138,7:144,-1:432,8:144,7:150,-1:420,8:150,7:155,-1:410,8:155,7:158,-1:404,8:158,7:160,-1:400,8:160,7:162,-1:396,8:162,7:163,-1:63,5:22,-1:224,6:22,-1:63,8:163,7:163,-1:60,5:36,-1:49,0:104,-1:49,6:36,-1:60,8:163,7:164,-1:57,5:41,-1:43,0:110,-1:43,6:41,-1:57,8:164,7:164,-1:55,5:45,-1:39,0:114,-1:39,6:45,-1:55,8:164,7:165,-1:53,5:48,-1:35,0:118,-1:35,6:48,-1:53,8:165,7:165,-1:53,5:49,-1:33,0:120,-1:33,6:49,-1:53,8:165,7:165,-1:52,5:50,-1:31,0:124,-1:31,6:50,-1:52,8:165,7:166,-1:51,5:51,-1:29,0:126,-1:29,6:51,-1:51,8:166,7:166,-1:50,5:52,-1:28,0:128,-1:28,6:52,-1:50,8:166,7:166,-1:50,5:53,-1:26,0:130,-1:26,6:53,-1:50,8:166,7:165,-1:51,5:53,-1:25,0:132,-1:25,6:53,-1:51,8:165,7:165,-1:50,5:54,-1:24,0:134,-1:24,6:54,-1:50,8:165,7:165,-1:50,5:55,-1:22,0:136,-1:22,6:55,-1:50,8:165,7:165,-1:50,5:55,-1:21,0:138,-1:21,6:55,-1:50,8:165,7:165,-1:51,5:54,-1:20,0:140,-1:20,6:54,-1:51,8:165,7:165,-1:51,5:53,-1:20,0:142,-1:20,6:53,-1:51,8:165,7:165,-1:51,5:53,-1:19,0:144,-1:19,6:53,-1:51,8:165,7:165,-1:52,5:52,-1:18,0:146,-1:18,6:52,-1:52,8:165,7:165,-1:52,5:51,-1:18,0:148,-1:18,6:51,-1:52,8:165,7:165,-1:25,1:4,-1:24,5:50,-1:16,0:152,-1:16,6:50,-1:24,2:4,-1:25,8:165,7:165,-1:22,1:10,-1:21,5:49,-1:16,0:154,-1:16,6:49,-1:21,2:10,-1:22,8:165,7:165,-1:20,1:14,-1:20,5:48,-1:15,0:156,-1:15,6:48,-1:20,2:14,-1:20,8:165,7:165,-1:18,1:18,-1:19,5:46,-1:15,0:158,-1:15,6:46,-1:19,2:18,-1:18,8:165,7:165,-1:17,1:20,-1:20,5:43,-1:15,0:160,-1:15,6:43,-1:20,2:20,-1:17,8:165,7:165,-1:17,1:21,-1:20,5:41,-1:15,0:162,-1:15,6:41,-1:20,2:21,-1:17,8:165,7:165,-1:16,1:23,-1:20,5:39,-1:15,0:164,-1:15,6:39,-1:20,2:23,-1:16,8:165,7:165,-1:16,1:25,-1:19,5:37,-1:15,0:166,-1:15,6:37,-1:19,2:25,-1:16,8:165,7:164,-1:16,1:27,-1:19,5:34,-1:16,0:168,-1:16,6:34,-1:19,2:27,-1:16,8:164,7:164,-1:16,1:28,-1:19,5:32,-1:16,0:170,-1:16,6:32,-1:19,2:28,-1:16,8:164,7:164,-1:16,1:30,-1:18,5:30,-1:16,0:172,-1:16,6:30,-1:18,2:30,-1:16,8:164,7:164,-1:15,1:32,-1:19,5:27,-1:16,0:174,-1:16,6:27,-1:19,2:32,-1:15,8:164,7:164,-1:15,1:33,-1:19,5:25,-1:16,0:176,-1:16,6:25,-1:19,2:33,-1:15,8:164,7:164,-1:15,1:34,-1:19,5:23,-1:16,0:178,-1:16,6:23,-1:19,2:34,-1:15,8:164,7:164,-1:15,1:36,-1:18,5:21,-1:15,0:182,-1:15,6:21,-1:18,2:36,-1:15,8:164,7:164,-1:15,1:37,-1:18,5:19,-1:15,0:184,-1:15,6:19,-1:18,2:37,-1:15,8:164,7:164,-1:15,1:38,-1:18,5:17,-1:15,0:186,-1:15,6:17,-1:18,2:38,-1:15,8:164,7:164,-1:15,1:39,-1:19,5:13,-1:16,0:188,-1:16,6:13,-1:19,2:39,-1:15,8:164,7:164,-1:15,1:41,-1:19,5:9,-1:17,0:190,-1:17,6:9,-1:19,2:41,-1:15,8:164,7:164,-1:15,1:42,-1:21,5:3,-1:19,0:192,-1:19,6:3,-1:21,2:42,-1:15,8:164,7:164,-1:15,1:43,-1:41,0:194,-1:41,2:43,-1:15,8:164,7:164,-1:15,1:44,-1:39,0:196,-1:39,2:44,-1:15,8:164,7:164,-1:15,1:46,-1:36,0:198,-1:36,2:46,-1:15,8:164,7:164,-1:14,1:48,-1:34,0:200,-1:34,2:48,-1:14,8:164,7:164,-1:14,1:49,-1:32,0:202,-1:32,2:49,-1:14,8:164,7:163,-1:15,1:51,-1:29,0:204,-1:29,2:51,-1:15,8:163,7:163,-1:15,1:52,-1:27,0:206,-1:27,2:52,-1:15,8:163,7:163,-1:15,1:53,-1:24,0:210,-1:24,2:53,-1:15,8:163,7:163,-1:15,1:54,-1:22,0:212,-1:22,2:54,-1:15,8:163,7:163,-1:15,1:56,-1:19,0:214,-1:19,2:56,-1:15,8:163,7:163,-1:15,1:57,-1:17,0:216,-1:17,2:57,-1:15,8:163,7:163,-1:15,1:58,-1:16,0:216,-1:16,2:58,-1:15,8:163,7:163,-1:15,1:58,-1:15,0:218,-1:15,2:58,-1:15,8:163,7:163,-1:15,1:59,-1:14,0:218,-1:14,2:59,-1:15,8:163,7:163,-1:15,1:59,-1:13,0:220,-1:13,2:59,-1:15,8:163,7:163,-1:15,1:60,-1:12,0:220,-1:12,2:60,-1:15,8:163,7:163,-1:15,1:60,-1:12,0:220,-1:12,2:60,-1:15,8:163,7:163,-1:15,1:60,-1:11,0:222,-1:11,2:60,-1:15,8:163,7:163,-1:15,1:61,-1:10,0:222,-1:10,2:61,-1:15,8:163,7:163,-1:15,1:61,-1:10,0:222,-1:10,2:61,-1:15,8:163,7:163,-1:14,1:62,-1:10,0:222,-1:10,2:62,-1:14,8:163,7:163,-1:14,1:62,-1:10,0:222,-1:10,2:62,-1:14,8:163,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:15,1:62,-1:10,0:222,-1:10,2:62,-1:15,8:162,7:162,-1:14,1:63,-1:10,0:222,-1:10,2:63,-1:14,8:162,7:162,-1:14,1:63,-1:10,0:222,-1:10,2:63,-1:14,8:162,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:15,1:63,-1:10,0:222,-1:10,2:63,-1:15,8:161,7:161,-1:14,1:64,-1:10,0:222,-1:10,2:64,-1:14,8:161,7:161,-1:14,1:64,-1:10,0:222,-1:10,2:64,-1:14,8:161,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:64,-1:10,0:222,-1:10,2:64,-1:15,8:160,7:160,-1:15,1:63,-1:12,0:220,-1:12,2:63,-1:15,8:160,7:160,-1:15,1:63,-1:12,0:220,-1:12,2:63,-1:15,8:160,7:160,-1:15,1:63,-1:12,0:220,-1:12,2:63,-1:15,8:160,7:160,-1:15,1:63,-1:12,0:220,-1:12,2:63,-1:15,8:160,7:160,-1:15,1:63,-1:12,0:220,-1:12,2:63,-1:15,8:160,7:160,-1:14,1:64,-1:12,0:220,-1:12,2:64,-1:14,8:160,7:160,-1:14,1:64,-1:12,0:220,-1:12,2:64,-1:14,8:160,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:64,-1:12,0:220,-1:12,2:64,-1:15,8:159,7:159,-1:15,1:63,-1:13,0:220,-1:13,2:63,-1:15,8:159,7:159,-1:15,1:63,-1:14,0:218,-1:14,2:63,-1:15,8:159,7:159,-1:15,1:63,-1:14,0:218,-1:14,2:63,-1:15,8:159,7:159,-1:15,1:62,-1:15,0:218,-1:15,2:62,-1:15,8:159,7:159,-1:15,1:62,-1:16,0:216,-1:16,2:62,-1:15,8:159,7:159,-1:15,1:61,-1:17,0:216,-1:17,2:61,-1:15,8:159,7:159,-1:15,1:61,-1:18,0:214,-1:18,2:61,-1:15,8:159,7:159,-1:15,1:60,-1:19,0:214,-1:19,2:60,-1:15,8:159,7:159,-1:15,1:58,-1:22,0:212,-1:22,2:58,-1:15,8:159,7:159,-1:14,1:58,-1:24,0:210,-1:24,2:58,-1:14,8:159,7:159,-1:14,1:57,-1:26,0:208,-1:26,2:57,-1:14,8:159,7:158,-1:15,1:56,-1:28,0:206,-1:28,2:56,-1:15,8:158,7:158,-1:15,1:55,-1:30,0:204,-1:30,2:55,-1:15,8:158,7:158,-1:15,1:54,-1:32,0:202,-1:32,2:54,-1:15,8:158,7:158,-1:15,1:52,-1:35,0:200,-1:35,2:52,-1:15,8:158,7:158,-1:15,1:51,-1:37,0:198,-1:37,2:51,-1:15,8:158,7:158,-1:15,1:50,-1:39,0:196,-1:39,2:50,-1:15,8:158,7:158,-1:15,1:49,-1:41,0:194,-1:41,2:49,-1:15,8:158,7:158,-1:15,1:48,-1:43,0:192,-1:43,2:48,-1:15,8:158,7:158,-1:15,1:46,-1:22,3:4,-1:20,0:190,-1:20,4:4,-1:22,2:46,-1:15,8:158,7:158,-1:15,1:45,-1:20,3:10,-1:18,0:188,-1:18,4:10,-1:20,2:45,-1:15,8:158,7:158,-1:15,1:44,-1:19,3:14,-1:17,0:186,-1:17,4:14,-1:19,2:44,-1:15,8:158,7:158,-1:15,1:43,-1:18,3:18,-1:16,0:184,-1:16,4:18,-1:18,2:43,-1:15,8:158,7:158,-1:15,1:42,-1:18,3:20,-1:16,0:182,-1:16,4:20,-1:18,2:42,-1:15,8:158,7:158,-1:15,1:41,-1:18,3:22,-1:16,0:180,-1:16,4:22,-1:18,2:41,-1:15,8:158,7:158,-1:15,1:39,-1:19,3:24,-1:16,0:178,-1:16,4:24,-1:19,2:39,-1:15,8:158,7:158,-1:14,1:39,-1:19,3:26,-1:15,0:178,-1:15,4:26,-1:19,2:39,-1:14,8:158,7:158,-1:14,1:38,-1:19,3:28,-1:15,0:176,-1:15,4:28,-1:19,2:38,-1:14,8:158,7:157,-1:15,1:37,-1:19,3:30,-1:15,0:174,-1:15,4:30,-1:19,2:37,-1:15,8:157,7:157,-1:15,1:36,-1:18,3:33,-1:15,0:172,-1:15,4:33,-1:18,2:36,-1:15,8:157,7:157,-1:15,1:34,-1:19,3:35,-1:15,0:170,-1:15,4:35,-1:19,2:34,-1:15,8:157,7:157,-1:15,1:33,-1:19,3:37,-1:15,0:168,-1:15,4:37,-1:19,2:33,-1:15,8:157,7:157,-1:15,1:32,-1:19,3:39,-1:15,0:166,-1:15,4:39,-1:19,2:32,-1:15,8:157,7:157,-1:15,1:31,-1:19,3:41,-1:15,0:164,-1:15,4:41,-1:19,2:31,-1:15,8:157,7:157,-1:16,1:29,-1:19,3:43,-1:15,0:162,-1:15,4:43,-1:19,2:29,-1:16,8:157,7:157,-1:16,1:28,-1:19,3:45,-1:15,0:160,-1:15,4:45,-1:19,2:28,-1:16,8:157,7:157,-1:16,1:26,-1:20,3:47,-1:15,0:158,-1:15,4:47,-1:20,2:26,-1:16,8:157,7:157,-1:17,1:24,-1:20,3:49,-1:15,0:156,-1:15,4:49,-1:20,2:24,-1:17,8:157,7:157,-1:17,1:23,-1:20,3:51,-1:15,0:154,-1:15,4:51,-1:20,2:23,-1:17,8:157,7:157,-1:18,1:21,-1:19,3:53,-1:16,0:152,-1:16,4:53,-1:19,2:21,-1:18,8:157,7:157,-1:18,1:20,-1:19,3:55,-1:16,0:150,-1:16,4:55,-1:19,2:20,-1:18,8:157,7:157,-1:19,1:18,-1:19,3:56,-1:17,0:148,-1:17,4:56,-1:19,2:18,-1:19,8:157,7:157,-1:21,1:14,-1:20,3:58,-1:17,0:146,-1:17,4:58,-1:20,2:14,-1:21,8:157,7:157,-1:23,1:10,-1:22,3:58,-1:18,0:144,-1:18,4:58,-1:22,2:10,-1:23,8:157,7:157,-1:26,1:4,-1:24,3:59,-1:19,0:142,-1:19,4:59,-1:24,2:4,-1:26,8:157,7:156,-1:55,3:60,-1:19,0:140,-1:19,4:60,-1:55,8:156,7:156,-1:54,3:61,-1:20,0:138,-1:20,4:61,-1:54,8:156,7:156,-1:54,3:61,-1:21,0:136,-1:21,4:61,-1:54,8:156,7:156,-1:54,3:60,-1:23,0:134,-1:23,4:60,-1:54,8:156,7:156,-1:53,3:61,-1:24,0:132,-1:24,4:61,-1:53,8:156,7:156,-1:53,3:61,-1:25,0:130,-1:25,4:61,-1:53,8:156,7:156,-1:53,3:60,-1:28,0:126,-1:28,4:60,-1:53,8:156,7:156,-1:54,3:59,-1:30,0:122,-1:30,4:59,-1:54,8:156,7:156,-1:54,3:58,-1:34,0:116,-1:34,4:58,-1:54,8:156,7:156,-1:54,3:58,-1:184,4:58,-1:54,8:156,7:156,-1:55,3:56,-1:186,4:56,-1:55,8:156,7:156,-1:55,3:54,-1:190,4:54,-1:55,8:156,7:156,-1:56,3:51,-1:194,4:51,-1:56,8:156,7:156,-1:56,3:48,-1:200,4:48,-1:56,8:156,7:156,-1:57,3:40,-1:214,4:40,-1:57,8:156,7:156,-1:59,3:30,-1:230,4:30,-1:59,8:156,7:156,-1:61,3:20,-1:246,4:20,-1:61,8:156,7:155,-1:65,3:9,-1:262,4:9,-1:65,8:155,7:155,-1:410,8:155,7:155,-1:410,8:155,7:154,-1:412,8:154,7:154,-1:412,8:154,7:153,-1:414,8:153,7:153,-1:414,8:153,7:152,-1:416,8:152,7:151,-1:418,8:151,7:149,-1:422,8:149,7:147,-1:426,8:147,7:145,-1:430,8:145,7:142,-1:436,8:142,7:137,-1:446,8:137,7:132,-1:456,8:132,7:127,-1:466,8:127,7:121,-1:478,8:121,7:116,-1:488,8:116,7:111,-1:498,8:111,7:106,-1:508,8:106,7:101,-1:518,8:101,7:96,-1:528,8:96,7:91,-1:538,8:91,7:86,-1:548,8:86,7:81,-1:558,8:81,7:76,-1:568,8:76,7:71,-1:578,8:71,7:66,-1:588,8:66,7:61,-1:598,8:61,7:56,-1:608,8:56,7:51,-1:618,8:51,7:46,-1:628,8:46,7:41,-1:638,8:41,7:36,-1:648,8:36,7:31,-1:658,8:31,7:26,-1:668,8:26,7:21,-1:678,8:21,7:16,-1:688,8:16,7:11,-1:698,8:11,7:6,-1:708,8:6,-1:33120", "panes": [{ "cx": 200, "cy": 121, "area": 32526 }, { "cx": 43, "cy": 124, "area": 7241 }, { "cx": 356, "cy": 124, "area": 7241 }, { "cx": 80, "cy": 195, "area": 1862 }, { "cx": 319, "cy": 195, "area": 1862 }, { "cx": 82, "cy": 50, "area": 1533 }, { "cx": 317, "cy": 50, "area": 1533 }, { "cx": -84, "cy": 127, "area": 35418 }, { "cx": 483, "cy": 127, "area": 35418 }] }, "cabin": 2 }, "cockpit4": { "rle": "-1:21600,1:14,-1:372,2:14,1:32,-1:336,2:32,1:51,-1:298,2:51,1:68,-1:264,2:68,1:69,-1:22,0:218,-1:22,2:69,1:70,-1:20,0:220,-1:20,2:70,1:71,-1:18,0:222,-1:18,2:71,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:16,0:224,-1:16,2:72,1:72,-1:17,0:222,-1:17,2:72,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:16,0:222,-1:16,2:73,1:73,-1:17,0:220,-1:17,2:73,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:16,0:220,-1:16,2:74,1:74,-1:17,0:218,-1:17,2:74,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:16,0:218,-1:16,2:75,1:75,-1:17,0:216,-1:17,2:75,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:16,0:216,-1:16,2:76,1:76,-1:17,0:214,-1:17,2:76,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:16,0:214,-1:16,2:77,1:77,-1:17,0:212,-1:17,2:77,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:16,0:212,-1:16,2:78,1:78,-1:17,0:210,-1:17,2:78,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:16,0:210,-1:16,2:79,1:79,-1:17,0:208,-1:17,2:79,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:16,0:208,-1:16,2:80,1:80,-1:17,0:206,-1:17,2:80,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:16,0:206,-1:16,2:81,1:81,-1:17,0:204,-1:17,2:81,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:16,0:204,-1:16,2:82,1:82,-1:17,0:202,-1:17,2:82,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:16,0:202,-1:16,2:83,1:83,-1:17,0:200,-1:17,2:83,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:16,0:200,-1:16,2:84,1:84,-1:17,0:198,-1:17,2:84,1:83,-1:19,0:196,-1:19,2:83,-1:1,1:81,-1:21,0:194,-1:21,2:81,-1:2,1:80,-1:238,2:80,-1:2,1:73,-1:252,2:73,-1:2,1:60,-1:278,2:60,-1:3,1:45,-1:306,2:45,-1:5,1:30,-1:334,2:30,-1:7,1:16,-1:360,2:16,-1:56004", "panes": [{ "cx": 200, "cy": 104, "area": 20316 }, { "cx": 38, "cy": 108, "area": 7941 }, { "cx": 361, "cy": 108, "area": 7941 }], "wide": { "rle": "-1:17280,5:2,-1:716,6:2,5:6,-1:708,6:6,5:10,-1:700,6:10,5:14,-1:692,6:14,5:18,-1:684,6:18,5:22,-1:676,6:22,5:23,-1:674,6:23,5:24,-1:672,6:24,5:25,-1:670,6:25,5:26,-1:668,6:26,5:27,-1:666,6:27,5:27,-1:666,6:27,5:27,-1:24,3:4,-1:610,4:4,-1:24,6:27,5:27,-1:23,3:10,-1:600,4:10,-1:23,6:27,5:27,-1:22,3:16,-1:590,4:16,-1:22,6:27,5:27,-1:21,3:22,-1:580,4:22,-1:21,6:27,5:27,-1:21,3:28,-1:568,4:28,-1:21,6:27,5:27,-1:21,3:33,-1:558,4:33,-1:21,6:27,5:27,-1:21,3:38,-1:548,4:38,-1:21,6:27,5:27,-1:22,3:42,-1:538,4:42,-1:22,6:27,5:27,-1:22,3:47,-1:528,4:47,-1:22,6:27,5:28,-1:21,3:52,-1:518,4:52,-1:21,6:28,5:28,-1:21,3:57,-1:508,4:57,-1:21,6:28,5:28,-1:21,3:62,-1:498,4:62,-1:21,6:28,5:28,-1:21,3:67,-1:488,4:67,-1:21,6:28,5:28,-1:21,3:72,-1:478,4:72,-1:21,6:28,5:28,-1:21,3:78,-1:466,4:78,-1:21,6:28,5:28,-1:21,3:79,-1:464,4:79,-1:21,6:28,5:28,-1:21,3:80,-1:462,4:80,-1:21,6:28,5:28,-1:22,3:80,-1:21,1:4,-1:410,2:4,-1:21,4:80,-1:22,6:28,5:28,-1:22,3:81,-1:19,1:24,-1:372,2:24,-1:19,4:81,-1:22,6:28,5:28,-1:22,3:81,-1:18,1:43,-1:336,2:43,-1:18,4:81,-1:22,6:28,5:29,-1:21,3:81,-1:17,1:63,-1:298,2:63,-1:17,4:81,-1:21,6:29,5:29,-1:21,3:81,-1:17,1:80,-1:264,2:80,-1:17,4:81,-1:21,6:29,5:29,-1:21,3:81,-1:17,1:81,-1:22,0:218,-1:22,2:81,-1:17,4:81,-1:21,6:29,5:29,-1:21,3:81,-1:18,1:81,-1:20,0:220,-1:20,2:81,-1:18,4:81,-1:21,6:29,5:29,-1:21,3:81,-1:18,1:82,-1:18,0:222,-1:18,2:82,-1:18,4:81,-1:21,6:29,5:29,-1:21,3:82,-1:17,1:83,-1:16,0:224,-1:16,2:83,-1:17,4:82,-1:21,6:29,5:29,-1:21,3:82,-1:17,1:83,-1:16,0:224,-1:16,2:83,-1:17,4:82,-1:21,6:29,5:29,-1:21,3:82,-1:17,1:83,-1:16,0:224,-1:16,2:83,-1:17,4:82,-1:21,6:29,5:29,-1:22,3:81,-1:17,1:83,-1:16,0:224,-1:16,2:83,-1:17,4:81,-1:22,6:29,5:29,-1:22,3:81,-1:17,1:83,-1:16,0:224,-1:16,2:83,-1:17,4:81,-1:22,6:29,5:29,-1:22,3:81,-1:18,1:82,-1:16,0:224,-1:16,2:82,-1:18,4:81,-1:22,6:29,5:30,-1:21,3:81,-1:18,1:82,-1:17,0:222,-1:17,2:82,-1:18,4:81,-1:21,6:30,5:30,-1:21,3:81,-1:18,1:83,-1:16,0:222,-1:16,2:83,-1:18,4:81,-1:21,6:30,5:30,-1:21,3:82,-1:17,1:83,-1:16,0:222,-1:16,2:83,-1:17,4:82,-1:21,6:30,5:30,-1:21,3:82,-1:17,1:83,-1:16,0:222,-1:16,2:83,-1:17,4:82,-1:21,6:30,5:30,-1:21,3:82,-1:17,1:83,-1:16,0:222,-1:16,2:83,-1:17,4:82,-1:21,6:30,5:30,-1:21,3:82,-1:17,1:83,-1:16,0:222,-1:16,2:83,-1:17,4:82,-1:21,6:30,5:30,-1:21,3:82,-1:17,1:83,-1:16,0:222,-1:16,2:83,-1:17,4:82,-1:21,6:30,5:30,-1:21,3:82,-1:18,1:82,-1:17,0:220,-1:17,2:82,-1:18,4:82,-1:21,6:30,5:30,-1:22,3:81,-1:18,1:83,-1:16,0:220,-1:16,2:83,-1:18,4:81,-1:22,6:30,5:30,-1:22,3:81,-1:18,1:83,-1:16,0:220,-1:16,2:83,-1:18,4:81,-1:22,6:30,5:30,-1:22,3:82,-1:17,1:83,-1:16,0:220,-1:16,2:83,-1:17,4:82,-1:22,6:30,5:31,-1:21,3:82,-1:17,1:83,-1:16,0:220,-1:16,2:83,-1:17,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:17,1:83,-1:16,0:220,-1:16,2:83,-1:17,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:17,1:83,-1:16,0:220,-1:16,2:83,-1:17,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:17,1:83,-1:17,0:218,-1:17,2:83,-1:17,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:18,1:83,-1:16,0:218,-1:16,2:83,-1:18,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:18,1:83,-1:16,0:218,-1:16,2:83,-1:18,4:82,-1:21,6:31,5:31,-1:21,3:82,-1:18,1:83,-1:16,0:218,-1:16,2:83,-1:18,4:82,-1:21,6:31,5:31,-1:21,3:83,-1:17,1:83,-1:16,0:218,-1:16,2:83,-1:17,4:83,-1:21,6:31,5:31,-1:22,3:82,-1:17,1:83,-1:16,0:218,-1:16,2:83,-1:17,4:82,-1:22,6:31,5:31,-1:22,3:82,-1:17,1:83,-1:16,0:218,-1:16,2:83,-1:17,4:82,-1:22,6:31,5:32,-1:21,3:82,-1:17,1:83,-1:17,0:216,-1:17,2:83,-1:17,4:82,-1:21,6:32,5:32,-1:21,3:82,-1:17,1:84,-1:16,0:216,-1:16,2:84,-1:17,4:82,-1:21,6:32,5:32,-1:21,3:82,-1:18,1:83,-1:16,0:216,-1:16,2:83,-1:18,4:82,-1:21,6:32,5:32,-1:21,3:82,-1:18,1:83,-1:16,0:216,-1:16,2:83,-1:18,4:82,-1:21,6:32,5:32,-1:21,3:83,-1:17,1:83,-1:16,0:216,-1:16,2:83,-1:17,4:83,-1:21,6:32,5:32,-1:21,3:83,-1:17,1:83,-1:16,0:216,-1:16,2:83,-1:17,4:83,-1:21,6:32,5:32,-1:21,3:83,-1:17,1:83,-1:16,0:216,-1:16,2:83,-1:17,4:83,-1:21,6:32,5:32,-1:21,3:83,-1:17,1:83,-1:17,0:214,-1:17,2:83,-1:17,4:83,-1:21,6:32,5:32,-1:21,3:83,-1:17,1:84,-1:16,0:214,-1:16,2:84,-1:17,4:83,-1:21,6:32,5:32,-1:22,3:82,-1:17,1:84,-1:16,0:214,-1:16,2:84,-1:17,4:82,-1:22,6:32,5:32,-1:22,3:82,-1:18,1:83,-1:16,0:214,-1:16,2:83,-1:18,4:82,-1:22,6:32,5:33,-1:21,3:82,-1:18,1:83,-1:16,0:214,-1:16,2:83,-1:18,4:82,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:83,-1:16,0:214,-1:16,2:83,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:83,-1:16,0:214,-1:16,2:83,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:83,-1:17,0:212,-1:17,2:83,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:84,-1:16,0:212,-1:16,2:84,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:84,-1:16,0:212,-1:16,2:84,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:17,1:84,-1:16,0:212,-1:16,2:84,-1:17,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:18,1:83,-1:16,0:212,-1:16,2:83,-1:18,4:83,-1:21,6:33,5:33,-1:21,3:83,-1:18,1:83,-1:16,0:212,-1:16,2:83,-1:18,4:83,-1:21,6:33,5:33,-1:22,3:83,-1:17,1:83,-1:16,0:212,-1:16,2:83,-1:17,4:83,-1:22,6:33,5:33,-1:22,3:83,-1:17,1:83,-1:17,0:210,-1:17,2:83,-1:17,4:83,-1:22,6:33,5:34,-1:21,3:83,-1:17,1:84,-1:16,0:210,-1:16,2:84,-1:17,4:83,-1:21,6:34,5:34,-1:21,3:83,-1:17,1:84,-1:16,0:210,-1:16,2:84,-1:17,4:83,-1:21,6:34,5:34,-1:21,3:83,-1:17,1:84,-1:16,0:210,-1:16,2:84,-1:17,4:83,-1:21,6:34,5:34,-1:21,3:83,-1:17,1:84,-1:16,0:210,-1:16,2:84,-1:17,4:83,-1:21,6:34,5:34,-1:21,3:83,-1:18,1:83,-1:16,0:210,-1:16,2:83,-1:18,4:83,-1:21,6:34,5:34,-1:21,3:83,-1:18,1:83,-1:16,0:210,-1:16,2:83,-1:18,4:83,-1:21,6:34,5:34,-1:21,3:84,-1:17,1:83,-1:17,0:208,-1:17,2:83,-1:17,4:84,-1:21,6:34,5:34,-1:21,3:84,-1:17,1:84,-1:16,0:208,-1:16,2:84,-1:17,4:84,-1:21,6:34,5:34,-1:21,3:84,-1:17,1:84,-1:16,0:208,-1:16,2:84,-1:17,4:84,-1:21,6:34,5:34,-1:22,3:83,-1:17,1:84,-1:16,0:208,-1:16,2:84,-1:17,4:83,-1:22,6:34,5:34,-1:22,3:83,-1:17,1:84,-1:16,0:208,-1:16,2:84,-1:17,4:83,-1:22,6:34,5:35,-1:21,3:83,-1:17,1:84,-1:16,0:208,-1:16,2:84,-1:17,4:83,-1:21,6:35,5:35,-1:21,3:83,-1:18,1:83,-1:16,0:208,-1:16,2:83,-1:18,4:83,-1:21,6:35,5:35,-1:21,3:83,-1:18,1:83,-1:17,0:206,-1:17,2:83,-1:18,4:83,-1:21,6:35,5:35,-1:21,3:84,-1:17,1:84,-1:16,0:206,-1:16,2:84,-1:17,4:84,-1:21,6:35,5:35,-1:21,3:84,-1:17,1:84,-1:16,0:206,-1:16,2:84,-1:17,4:84,-1:21,6:35,5:35,-1:21,3:84,-1:17,1:84,-1:16,0:206,-1:16,2:84,-1:17,4:84,-1:21,6:35,5:35,-1:21,3:84,-1:17,1:84,-1:16,0:206,-1:16,2:84,-1:17,4:84,-1:21,6:35,5:35,-1:21,3:84,-1:17,1:84,-1:16,0:206,-1:16,2:84,-1:17,4:84,-1:21,6:35,5:35,-1:21,3:84,-1:18,1:83,-1:16,0:206,-1:16,2:83,-1:18,4:84,-1:21,6:35,5:35,-1:22,3:83,-1:18,1:83,-1:17,0:204,-1:17,2:83,-1:18,4:83,-1:22,6:35,5:35,-1:22,3:83,-1:18,1:84,-1:16,0:204,-1:16,2:84,-1:18,4:83,-1:22,6:35,5:36,-1:21,3:84,-1:17,1:84,-1:16,0:204,-1:16,2:84,-1:17,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:17,1:84,-1:16,0:204,-1:16,2:84,-1:17,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:17,1:84,-1:16,0:204,-1:16,2:84,-1:17,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:17,1:84,-1:16,0:204,-1:16,2:84,-1:17,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:17,1:84,-1:16,0:204,-1:16,2:84,-1:17,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:18,1:83,-1:17,0:202,-1:17,2:83,-1:18,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:18,1:84,-1:16,0:202,-1:16,2:84,-1:18,4:84,-1:21,6:36,5:36,-1:21,3:84,-1:18,1:84,-1:16,0:202,-1:16,2:84,-1:18,4:84,-1:21,6:36,5:36,-1:22,3:84,-1:17,1:84,-1:16,0:202,-1:16,2:84,-1:17,4:84,-1:22,6:36,5:36,-1:22,3:84,-1:17,1:84,-1:16,0:202,-1:16,2:84,-1:17,4:84,-1:22,6:36,5:36,-1:22,3:84,-1:17,1:84,-1:16,0:202,-1:16,2:84,-1:17,4:84,-1:22,6:36,5:37,-1:21,3:84,-1:17,1:84,-1:16,0:202,-1:16,2:84,-1:17,4:84,-1:21,6:37,5:37,-1:21,3:84,-1:17,1:84,-1:17,0:200,-1:17,2:84,-1:17,4:84,-1:21,6:37,5:37,-1:21,3:84,-1:18,1:84,-1:16,0:200,-1:16,2:84,-1:18,4:84,-1:21,6:37,5:37,-1:21,3:84,-1:18,1:84,-1:16,0:200,-1:16,2:84,-1:18,4:84,-1:21,6:37,5:37,-1:21,3:84,-1:18,1:84,-1:16,0:200,-1:16,2:84,-1:18,4:84,-1:21,6:37,5:37,-1:21,3:85,-1:17,1:84,-1:16,0:200,-1:16,2:84,-1:17,4:85,-1:21,6:37,5:37,-1:21,3:85,-1:17,1:84,-1:16,0:200,-1:16,2:84,-1:17,4:85,-1:21,6:37,5:37,-1:21,3:85,-1:17,1:84,-1:16,0:200,-1:16,2:84,-1:17,4:85,-1:21,6:37,5:37,-1:22,3:84,-1:17,1:84,-1:17,0:198,-1:17,2:84,-1:17,4:84,-1:22,6:37,5:37,-1:22,3:84,-1:17,1:83,-1:19,0:196,-1:19,2:83,-1:17,4:84,-1:22,6:37,5:37,-1:22,3:84,-1:18,1:81,-1:21,0:194,-1:21,2:81,-1:18,4:84,-1:22,6:37,5:38,-1:21,3:84,-1:18,1:80,-1:238,2:80,-1:18,4:84,-1:21,6:38,5:38,-1:21,3:85,-1:17,1:73,-1:252,2:73,-1:17,4:85,-1:21,6:38,5:38,-1:21,3:85,-1:17,1:60,-1:278,2:60,-1:17,4:85,-1:21,6:38,5:38,-1:21,3:85,-1:18,1:45,-1:306,2:45,-1:18,4:85,-1:21,6:38,5:38,-1:21,3:85,-1:19,1:30,-1:334,2:30,-1:19,4:85,-1:21,6:38,5:38,-1:21,3:85,-1:20,1:16,-1:360,2:16,-1:20,4:85,-1:21,6:38,5:38,-1:21,3:85,-1:432,4:85,-1:21,6:38,5:38,-1:21,3:84,-1:434,4:84,-1:21,6:38,5:38,-1:22,3:82,-1:436,4:82,-1:22,6:38,5:38,-1:22,3:81,-1:438,4:81,-1:22,6:38,5:38,-1:22,3:80,-1:440,4:80,-1:22,6:38,5:39,-1:21,3:76,-1:448,4:76,-1:21,6:39,5:39,-1:21,3:71,-1:458,4:71,-1:21,6:39,5:39,-1:21,3:67,-1:466,4:67,-1:21,6:39,5:39,-1:21,3:63,-1:474,4:63,-1:21,6:39,5:39,-1:21,3:59,-1:482,4:59,-1:21,6:39,5:39,-1:21,3:54,-1:492,4:54,-1:21,6:39,5:39,-1:21,3:50,-1:500,4:50,-1:21,6:39,5:39,-1:21,3:46,-1:508,4:46,-1:21,6:39,5:39,-1:22,3:41,-1:516,4:41,-1:22,6:39,5:39,-1:22,3:36,-1:526,4:36,-1:22,6:39,5:40,-1:21,3:32,-1:534,4:32,-1:21,6:40,5:40,-1:21,3:28,-1:542,4:28,-1:21,6:40,5:40,-1:21,3:24,-1:550,4:24,-1:21,6:40,5:40,-1:21,3:19,-1:560,4:19,-1:21,6:40,5:40,-1:22,3:14,-1:568,4:14,-1:22,6:40,5:40,-1:23,3:9,-1:576,4:9,-1:23,6:40,5:40,-1:24,3:4,-1:584,4:4,-1:24,6:40,5:40,-1:640,6:40,5:40,-1:640,6:40,5:40,-1:640,6:40,5:40,-1:640,6:40,5:39,-1:642,6:39,5:38,-1:644,6:38,5:37,-1:646,6:37,5:33,-1:654,6:33,5:29,-1:662,6:29,5:25,-1:670,6:25,5:21,-1:678,6:21,5:16,-1:688,6:16,5:12,-1:696,6:12,5:8,-1:704,6:8,5:4,-1:712,6:4,-1:74160", "panes": [{ "cx": 200, "cy": 104, "area": 20316 }, { "cx": 35, "cy": 106, "area": 8516 }, { "cx": 364, "cy": 106, "area": 8516 }, { "cx": -66, "cy": 108, "area": 10761 }, { "cx": 465, "cy": 108, "area": 10761 }, { "cx": -144, "cy": 116, "area": 5521 }, { "cx": 543, "cy": 116, "area": 5521 }] }, "cabin": 2 }, "cockpit5": { "rle": "-1:13213,4:4,-1:366,3:4,-1:25,4:30,-1:316,3:30,-1:23,4:55,-1:268,3:55,-1:21,4:81,-1:218,3:81,-1:20,4:97,-1:186,3:97,-1:20,4:98,-1:16,0:152,-1:16,3:98,-1:19,4:100,-1:14,0:154,-1:14,3:100,-1:18,4:101,-1:12,0:156,-1:12,3:101,-1:18,4:101,-1:11,0:158,-1:11,3:101,-1:18,4:101,-1:11,0:158,-1:11,3:101,-1:18,4:100,-1:11,0:160,-1:11,3:100,-1:18,4:100,-1:11,0:160,-1:11,3:100,-1:18,4:100,-1:11,0:160,-1:11,3:100,-1:18,4:100,-1:11,0:160,-1:11,3:100,-1:18,4:100,-1:11,0:160,-1:11,3:100,-1:17,4:101,-1:11,0:160,-1:11,3:101,-1:16,4:101,-1:11,0:160,-1:11,3:101,-1:16,4:101,-1:11,0:160,-1:11,3:101,-1:16,4:101,-1:11,0:160,-1:11,3:101,-1:16,4:101,-1:11,0:160,-1:11,3:101,-1:16,4:100,-1:11,0:162,-1:11,3:100,-1:16,4:100,-1:11,0:162,-1:11,3:100,-1:16,4:100,-1:11,0:162,-1:11,3:100,-1:16,4:100,-1:11,0:162,-1:11,3:100,-1:15,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,4:101,-1:10,0:164,-1:10,3:101,-1:14,4:100,-1:11,0:164,-1:11,3:100,-1:13,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:11,0:164,-1:11,3:101,-1:12,4:101,-1:10,0:166,-1:10,3:101,-1:11,4:102,-1:10,0:166,-1:10,3:102,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:10,4:101,-1:11,0:166,-1:11,3:101,-1:9,4:102,-1:10,0:168,-1:10,3:102,-1:8,4:102,-1:10,0:168,-1:10,3:102,-1:8,4:102,-1:10,0:168,-1:10,3:102,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:8,4:101,-1:11,0:168,-1:11,3:101,-1:7,4:102,-1:11,0:168,-1:11,3:102,-1:6,4:102,-1:10,0:170,-1:10,3:102,-1:6,4:102,-1:10,0:170,-1:10,3:102,-1:6,4:102,-1:10,0:170,-1:10,3:102,-1:6,4:102,-1:10,0:170,-1:10,3:102,-1:6,4:101,-1:11,0:170,-1:11,3:101,-1:6,4:101,-1:11,0:170,-1:11,3:101,-1:6,4:101,-1:11,0:170,-1:11,3:101,-1:5,4:102,-1:11,0:170,-1:11,3:102,-1:4,4:102,-1:11,0:170,-1:11,3:102,-1:4,4:102,-1:11,0:170,-1:11,3:102,-1:4,4:102,-1:10,0:172,-1:10,3:102,-1:4,4:102,-1:10,0:172,-1:10,3:102,-1:4,4:102,-1:10,0:172,-1:10,3:102,-1:4,4:102,-1:10,0:172,-1:10,3:102,-1:4,4:102,-1:10,0:172,-1:10,3:102,-1:4,4:101,-1:11,0:172,-1:11,3:101,-1:3,4:101,-1:12,0:172,-1:12,3:101,-1:2,4:100,-1:13,0:172,-1:13,3:100,-1:2,4:87,-1:26,0:172,-1:26,3:87,-1:3,4:59,-1:53,0:172,-1:53,3:59,-1:5,4:31,-1:79,0:174,-1:79,3:31,-1:7,4:3,-1:106,0:174,-1:106,3:3,-1:117,0:174,-1:226,0:174,-1:226,0:174,-1:226,0:174,-1:226,0:174,-1:226,0:174,-1:226,0:174,-1:202,1:10,-1:14,0:174,-1:14,2:10,-1:163,1:26,-1:13,0:174,-1:13,2:26,-1:133,1:42,-1:12,0:174,-1:12,2:42,-1:104,1:57,-1:10,0:176,-1:10,2:57,-1:75,1:72,-1:10,0:176,-1:10,2:72,-1:45,1:87,-1:10,0:176,-1:10,2:87,-1:17,1:100,-1:10,0:176,-1:10,2:100,-1:3,1:101,-1:10,0:176,-1:10,2:101,-1:1,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:11,0:176,-1:11,2:101,1:101,-1:10,0:178,-1:10,2:101,1:101,-1:10,0:178,-1:10,2:101,1:101,-1:10,0:178,-1:10,2:101,1:101,-1:10,0:178,-1:10,2:101,1:101,-1:10,0:178,-1:10,2:101,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:11,0:178,-1:11,2:100,1:100,-1:10,0:180,-1:10,2:100,1:100,-1:10,0:180,-1:10,2:100,1:100,-1:10,0:180,-1:10,2:100,1:100,-1:10,0:180,-1:10,2:100,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:11,0:180,-1:11,2:99,1:99,-1:10,0:182,-1:10,2:99,1:99,-1:10,0:182,-1:10,2:99,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:11,0:182,-1:11,2:98,1:98,-1:10,0:184,-1:10,2:98,1:98,-1:10,0:184,-1:10,2:98,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:11,0:184,-1:11,2:97,1:97,-1:10,0:186,-1:10,2:97,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:96,-1:11,0:186,-1:11,2:96,1:95,-1:11,0:188,-1:11,2:95,1:95,-1:11,0:188,-1:11,2:95,1:95,-1:11,0:188,-1:11,2:95,1:95,-1:12,0:186,-1:12,2:95,1:95,-1:13,0:184,-1:13,2:95,1:94,-1:15,0:182,-1:15,2:94,1:93,-1:214,2:93,1:92,-1:216,2:92,1:87,-1:226,2:87,1:80,-1:240,2:80,1:74,-1:252,2:74,1:67,-1:266,2:67,1:61,-1:278,2:61,1:54,-1:292,2:54,1:48,-1:304,2:48,1:41,-1:318,2:41,1:35,-1:330,2:35,1:28,-1:344,2:28,1:22,-1:356,2:22,1:15,-1:370,2:15,1:9,-1:382,2:9,1:2,-1:396,2:2,-1:32000", "panes": [{ "cx": 200, "cy": 123, "area": 28814 }, { "cx": 48, "cy": 168, "area": 8572 }, { "cx": 351, "cy": 168, "area": 8572 }, { "cx": 344, "cy": 74, "area": 7822 }, { "cx": 55, "cy": 74, "area": 7822 }], "wide": { "rle": "-1:1440,5:2,-1:716,6:2,5:8,-1:704,6:8,5:13,-1:694,6:13,5:18,-1:684,6:18,5:23,-1:674,6:23,5:29,-1:662,6:29,5:34,-1:652,6:34,5:39,-1:642,6:39,5:45,-1:630,6:45,5:50,-1:620,6:50,5:55,-1:610,6:55,5:60,-1:600,6:60,5:66,-1:588,6:66,5:71,-1:578,6:71,5:76,-1:568,6:76,5:82,-1:556,6:82,5:87,-1:546,6:87,5:92,-1:536,6:92,5:97,-1:526,6:97,5:103,-1:514,6:103,5:108,-1:504,6:108,5:113,-1:494,6:113,5:119,-1:482,6:119,5:124,-1:472,6:124,5:129,-1:462,6:129,5:134,-1:452,6:134,5:140,-1:440,6:140,5:145,-1:430,6:145,5:150,-1:420,6:150,5:153,-1:414,6:153,5:154,-1:412,6:154,5:155,-1:18,4:4,-1:366,3:4,-1:18,6:155,5:156,-1:16,4:30,-1:316,3:30,-1:16,6:156,5:156,-1:15,4:55,-1:268,3:55,-1:15,6:156,5:156,-1:14,4:81,-1:218,3:81,-1:14,6:156,5:156,-1:14,4:97,-1:186,3:97,-1:14,6:156,5:156,-1:14,4:98,-1:16,0:152,-1:16,3:98,-1:14,6:156,5:155,-1:14,4:100,-1:14,0:154,-1:14,3:100,-1:14,6:155,5:155,-1:14,4:101,-1:12,0:156,-1:12,3:101,-1:14,6:155,5:155,-1:14,4:101,-1:11,0:158,-1:11,3:101,-1:14,6:155,5:155,-1:14,4:101,-1:11,0:158,-1:11,3:101,-1:14,6:155,5:155,-1:14,4:100,-1:11,0:160,-1:11,3:100,-1:14,6:155,5:155,-1:14,4:100,-1:11,0:160,-1:11,3:100,-1:14,6:155,5:155,-1:14,4:100,-1:11,0:160,-1:11,3:100,-1:14,6:155,5:155,-1:14,4:100,-1:11,0:160,-1:11,3:100,-1:14,6:155,5:155,-1:14,4:100,-1:11,0:160,-1:11,3:100,-1:14,6:155,5:154,-1:14,4:101,-1:11,0:160,-1:11,3:101,-1:14,6:154,5:154,-1:14,4:101,-1:11,0:160,-1:11,3:101,-1:14,6:154,5:154,-1:14,4:101,-1:11,0:160,-1:11,3:101,-1:14,6:154,5:154,-1:14,4:101,-1:11,0:160,-1:11,3:101,-1:14,6:154,5:154,-1:14,4:101,-1:11,0:160,-1:11,3:101,-1:14,6:154,5:154,-1:14,4:100,-1:11,0:162,-1:11,3:100,-1:14,6:154,5:154,-1:14,4:100,-1:11,0:162,-1:11,3:100,-1:14,6:154,5:154,-1:14,4:100,-1:11,0:162,-1:11,3:100,-1:14,6:154,5:153,-1:15,4:100,-1:11,0:162,-1:11,3:100,-1:15,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:11,0:162,-1:11,3:101,-1:14,6:153,5:153,-1:14,4:101,-1:10,0:164,-1:10,3:101,-1:14,6:153,5:153,-1:14,4:100,-1:11,0:164,-1:11,3:100,-1:14,6:153,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:11,0:164,-1:11,3:101,-1:14,6:152,5:152,-1:14,4:101,-1:10,0:166,-1:10,3:101,-1:14,6:152,5:151,-1:14,4:102,-1:10,0:166,-1:10,3:102,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:151,-1:14,4:101,-1:11,0:166,-1:11,3:101,-1:14,6:151,5:150,-1:14,4:102,-1:10,0:168,-1:10,3:102,-1:14,6:150,5:150,-1:14,4:102,-1:10,0:168,-1:10,3:102,-1:14,6:150,5:150,-1:14,4:102,-1:10,0:168,-1:10,3:102,-1:14,6:150,5:150,-1:14,4:101,-1:11,0:168,-1:11,3:101,-1:14,6:150,5:150,-1:14,4:101,-1:11,0:168,-1:11,3:101,-1:14,6:150,5:150,-1:14,4:101,-1:11,0:168,-1:11,3:101,-1:14,6:150,5:150,-1:14,4:101,-1:11,0:168,-1:11,3:101,-1:14,6:150,5:150,-1:14,4:101,-1:11,0:168,-1:11,3:101,-1:14,6:150,5:149,-1:15,4:101,-1:11,0:168,-1:11,3:101,-1:15,6:149,5:149,-1:14,4:102,-1:11,0:168,-1:11,3:102,-1:14,6:149,5:149,-1:14,4:102,-1:10,0:170,-1:10,3:102,-1:14,6:149,5:149,-1:14,4:102,-1:10,0:170,-1:10,3:102,-1:14,6:149,5:149,-1:14,4:102,-1:10,0:170,-1:10,3:102,-1:14,6:149,5:149,-1:14,4:102,-1:10,0:170,-1:10,3:102,-1:14,6:149,5:149,-1:14,4:101,-1:11,0:170,-1:11,3:101,-1:14,6:149,5:149,-1:14,4:101,-1:11,0:170,-1:11,3:101,-1:14,6:149,5:149,-1:14,4:101,-1:11,0:170,-1:11,3:101,-1:14,6:149,5:148,-1:14,4:102,-1:11,0:170,-1:11,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:11,0:170,-1:11,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:11,0:170,-1:11,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:10,0:172,-1:10,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:10,0:172,-1:10,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:10,0:172,-1:10,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:10,0:172,-1:10,3:102,-1:14,6:148,5:148,-1:14,4:102,-1:10,0:172,-1:10,3:102,-1:14,6:148,5:148,-1:14,4:101,-1:11,0:172,-1:11,3:101,-1:14,6:148,5:147,-1:14,4:101,-1:12,0:172,-1:12,3:101,-1:14,6:147,5:147,-1:14,4:100,-1:13,0:172,-1:13,3:100,-1:14,6:147,5:147,-1:14,4:87,-1:26,0:172,-1:26,3:87,-1:14,6:147,5:146,-1:16,4:59,-1:53,0:172,-1:53,3:59,-1:16,6:146,5:145,-1:18,4:31,-1:79,0:174,-1:79,3:31,-1:18,6:145,5:144,-1:20,4:3,-1:106,0:174,-1:106,3:3,-1:20,6:144,5:135,-1:138,0:174,-1:138,6:135,5:97,-1:176,0:174,-1:176,6:97,5:59,-1:214,0:174,-1:214,6:59,5:21,-1:252,0:174,-1:252,6:21,-1:273,0:174,-1:546,0:174,-1:546,0:174,-1:522,1:10,-1:14,0:174,-1:14,2:10,-1:483,1:26,-1:13,0:174,-1:13,2:26,-1:453,1:42,-1:12,0:174,-1:12,2:42,-1:424,1:57,-1:10,0:176,-1:10,2:57,-1:395,1:72,-1:10,0:176,-1:10,2:72,-1:365,1:87,-1:10,0:176,-1:10,2:87,-1:337,1:100,-1:10,0:176,-1:10,2:100,-1:323,1:101,-1:10,0:176,-1:10,2:101,-1:296,7:7,-1:18,1:101,-1:11,0:176,-1:11,2:101,-1:18,8:7,-1:258,7:20,-1:16,1:102,-1:11,0:176,-1:11,2:102,-1:16,8:20,-1:234,7:33,-1:15,1:102,-1:11,0:176,-1:11,2:102,-1:15,8:33,-1:210,7:46,-1:14,1:102,-1:11,0:176,-1:11,2:102,-1:14,8:46,-1:186,7:58,-1:14,1:102,-1:11,0:176,-1:11,2:102,-1:14,8:58,-1:162,7:70,-1:14,1:102,-1:11,0:176,-1:11,2:102,-1:14,8:70,-1:138,7:81,-1:15,1:102,-1:11,0:176,-1:11,2:102,-1:15,8:81,-1:114,7:93,-1:14,1:103,-1:10,0:178,-1:10,2:103,-1:14,8:93,-1:90,7:105,-1:14,1:103,-1:10,0:178,-1:10,2:103,-1:14,8:105,-1:66,7:117,-1:14,1:103,-1:10,0:178,-1:10,2:103,-1:14,8:117,-1:42,7:129,-1:14,1:103,-1:10,0:178,-1:10,2:103,-1:14,8:129,-1:18,7:141,-1:14,1:103,-1:10,0:178,-1:10,2:103,-1:14,8:141,-1:3,7:144,-1:14,1:102,-1:11,0:178,-1:11,2:102,-1:14,8:144,7:144,-1:14,1:102,-1:11,0:178,-1:11,2:102,-1:14,8:144,7:144,-1:14,1:102,-1:11,0:178,-1:11,2:102,-1:14,8:144,7:144,-1:14,1:102,-1:11,0:178,-1:11,2:102,-1:14,8:144,7:143,-1:15,1:102,-1:11,0:178,-1:11,2:102,-1:15,8:143,7:143,-1:14,1:103,-1:11,0:178,-1:11,2:103,-1:14,8:143,7:143,-1:14,1:103,-1:11,0:178,-1:11,2:103,-1:14,8:143,7:143,-1:14,1:103,-1:10,0:180,-1:10,2:103,-1:14,8:143,7:143,-1:14,1:103,-1:10,0:180,-1:10,2:103,-1:14,8:143,7:143,-1:14,1:103,-1:10,0:180,-1:10,2:103,-1:14,8:143,7:143,-1:14,1:103,-1:10,0:180,-1:10,2:103,-1:14,8:143,7:143,-1:14,1:102,-1:11,0:180,-1:11,2:102,-1:14,8:143,7:143,-1:14,1:102,-1:11,0:180,-1:11,2:102,-1:14,8:143,7:142,-1:15,1:102,-1:11,0:180,-1:11,2:102,-1:15,8:142,7:142,-1:15,1:102,-1:11,0:180,-1:11,2:102,-1:15,8:142,7:142,-1:14,1:103,-1:11,0:180,-1:11,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:11,0:180,-1:11,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:11,0:180,-1:11,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:11,0:180,-1:11,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:11,0:180,-1:11,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:10,0:182,-1:10,2:103,-1:14,8:142,7:142,-1:14,1:103,-1:10,0:182,-1:10,2:103,-1:14,8:142,7:142,-1:14,1:102,-1:11,0:182,-1:11,2:102,-1:14,8:142,7:141,-1:15,1:102,-1:11,0:182,-1:11,2:102,-1:15,8:141,7:141,-1:15,1:102,-1:11,0:182,-1:11,2:102,-1:15,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:11,0:182,-1:11,2:103,-1:14,8:141,7:141,-1:14,1:103,-1:10,0:184,-1:10,2:103,-1:14,8:141,7:140,-1:15,1:103,-1:10,0:184,-1:10,2:103,-1:15,8:140,7:140,-1:15,1:102,-1:11,0:184,-1:11,2:102,-1:15,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:140,-1:14,1:103,-1:11,0:184,-1:11,2:103,-1:14,8:140,7:139,-1:15,1:103,-1:11,0:184,-1:11,2:103,-1:15,8:139,7:139,-1:15,1:103,-1:11,0:184,-1:11,2:103,-1:15,8:139,7:139,-1:15,1:103,-1:10,0:186,-1:10,2:103,-1:15,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:139,-1:14,1:103,-1:11,0:186,-1:11,2:103,-1:14,8:139,7:138,-1:15,1:103,-1:11,0:186,-1:11,2:103,-1:15,8:138,7:138,-1:15,1:103,-1:11,0:186,-1:11,2:103,-1:15,8:138,7:138,-1:15,1:103,-1:11,0:186,-1:11,2:103,-1:15,8:138,7:138,-1:15,1:103,-1:11,0:186,-1:11,2:103,-1:15,8:138,7:138,-1:14,1:103,-1:11,0:188,-1:11,2:103,-1:14,8:138,7:138,-1:14,1:103,-1:11,0:188,-1:11,2:103,-1:14,8:138,7:138,-1:14,1:103,-1:11,0:188,-1:11,2:103,-1:14,8:138,7:138,-1:14,1:103,-1:12,0:186,-1:12,2:103,-1:14,8:138,7:138,-1:14,1:103,-1:13,0:184,-1:13,2:103,-1:14,8:138,7:137,-1:15,1:102,-1:15,0:182,-1:15,2:102,-1:15,8:137,7:137,-1:15,1:101,-1:214,2:101,-1:15,8:137,7:137,-1:15,1:100,-1:216,2:100,-1:15,8:137,7:137,-1:15,1:95,-1:226,2:95,-1:15,8:137,7:137,-1:15,1:88,-1:240,2:88,-1:15,8:137,7:137,-1:14,1:83,-1:252,2:83,-1:14,8:137,7:137,-1:14,1:76,-1:266,2:76,-1:14,8:137,7:137,-1:14,1:70,-1:278,2:70,-1:14,8:137,7:137,-1:14,1:63,-1:292,2:63,-1:14,8:137,7:137,-1:14,1:57,-1:304,2:57,-1:14,8:137,7:136,-1:15,1:50,-1:318,2:50,-1:15,8:136,7:136,-1:15,1:44,-1:330,2:44,-1:15,8:136,7:136,-1:15,1:37,-1:344,2:37,-1:15,8:136,7:136,-1:15,1:31,-1:356,2:31,-1:15,8:136,7:136,-1:16,1:23,-1:370,2:23,-1:16,8:136,7:136,-1:17,1:16,-1:382,2:16,-1:17,8:136,7:136,-1:18,1:8,-1:396,2:8,-1:18,8:136,7:136,-1:448,8:136,7:136,-1:448,8:136,7:135,-1:450,8:135,7:134,-1:452,8:134,7:133,-1:454,8:133,7:129,-1:462,8:129,7:125,-1:470,8:125,7:120,-1:480,8:120,7:116,-1:488,8:116,7:111,-1:498,8:111,7:107,-1:506,8:107,7:103,-1:514,8:103,7:98,-1:524,8:98,7:94,-1:532,8:94,7:89,-1:542,8:89,7:85,-1:550,8:85,7:80,-1:560,8:80,7:76,-1:568,8:76,7:72,-1:576,8:72,7:67,-1:586,8:67,7:63,-1:594,8:63,7:58,-1:604,8:58,7:54,-1:612,8:54,7:50,-1:620,8:50,7:45,-1:630,8:45,7:41,-1:638,8:41,7:36,-1:648,8:36,7:32,-1:656,8:32,7:27,-1:666,8:27,7:23,-1:674,8:23,7:19,-1:682,8:19,7:14,-1:692,8:14,7:10,-1:700,8:10,7:5,-1:710,8:5,-1:33120", "panes": [{ "cx": 200, "cy": 123, "area": 28814 }, { "cx": 45, "cy": 169, "area": 9037 }, { "cx": 354, "cy": 169, "area": 9037 }, { "cx": 344, "cy": 74, "area": 7822 }, { "cx": 55, "cy": 74, "area": 7822 }, { "cx": -89, "cy": 66, "area": 15246 }, { "cx": 488, "cy": 66, "area": 15246 }, { "cx": -93, "cy": 187, "area": 14430 }, { "cx": 492, "cy": 187, "area": 14430 }] }, "cabin": 2 }, "cockpit6": { "rle": "-1:14902,1:196,-1:202,1:200,-1:174,2:4,-1:21,1:202,-1:21,3:4,-1:144,2:10,-1:19,1:202,-1:19,3:10,-1:137,2:14,-1:17,1:204,-1:17,3:14,-1:130,2:19,-1:16,1:204,-1:16,3:19,-1:122,2:24,-1:15,1:204,-1:15,3:24,-1:115,2:27,-1:15,1:204,-1:15,3:27,-1:108,2:32,-1:15,1:202,-1:15,3:32,-1:101,2:36,-1:14,1:202,-1:14,3:36,-1:94,2:40,-1:15,1:200,-1:15,3:40,-1:87,2:44,-1:15,1:198,-1:15,3:44,-1:80,2:49,-1:14,1:198,-1:14,3:49,-1:73,2:52,-1:15,1:196,-1:15,3:52,-1:66,2:57,-1:14,1:196,-1:14,3:57,-1:59,2:61,-1:14,1:194,-1:14,3:61,-1:52,2:65,-1:14,1:194,-1:14,3:65,-1:45,2:69,-1:14,1:192,-1:14,3:69,-1:38,2:74,-1:14,1:190,-1:14,3:74,-1:31,2:77,-1:14,1:190,-1:14,3:77,-1:24,2:82,-1:14,1:188,-1:14,3:82,-1:17,2:86,-1:13,1:188,-1:13,3:86,-1:12,2:88,-1:14,1:186,-1:14,3:88,-1:8,2:91,-1:13,1:186,-1:13,3:91,-1:5,2:93,-1:13,1:184,-1:13,3:93,-1:4,2:93,-1:14,1:182,-1:14,3:93,-1:3,2:95,-1:13,1:182,-1:13,3:95,-1:2,2:96,-1:13,1:180,-1:13,3:96,-1:2,2:96,-1:14,1:178,-1:14,3:96,-1:3,2:96,-1:15,1:174,-1:15,3:96,-1:4,2:97,-1:202,3:97,-1:5,2:96,-1:202,3:96,-1:7,2:96,-1:200,3:96,-1:9,2:95,-1:200,3:95,-1:11,2:94,-1:200,3:94,-1:13,2:93,-1:200,3:93,-1:15,2:92,-1:200,3:92,-1:17,2:90,-1:202,3:90,-1:20,2:88,-1:202,3:88,-1:23,2:86,-1:204,3:86,-1:25,2:84,-1:15,0:176,-1:15,3:84,-1:27,2:82,-1:14,0:180,-1:14,3:82,-1:29,2:81,-1:13,0:182,-1:13,3:81,-1:31,2:79,-1:13,0:184,-1:13,3:79,-1:33,2:77,-1:13,0:186,-1:13,3:77,-1:35,2:75,-1:14,0:186,-1:14,3:75,-1:38,2:73,-1:13,0:188,-1:13,3:73,-1:41,2:71,-1:13,0:190,-1:13,3:71,-1:43,2:69,-1:13,0:192,-1:13,3:69,-1:45,2:67,-1:14,0:192,-1:14,3:67,-1:23,4:2,-1:22,2:66,-1:13,0:194,-1:13,3:66,-1:22,5:2,4:3,-1:22,2:64,-1:13,0:196,-1:13,3:64,-1:22,5:3,4:4,-1:22,2:62,-1:13,0:198,-1:13,3:62,-1:22,5:4,4:5,-1:23,2:59,-1:14,0:198,-1:14,3:59,-1:23,5:5,4:7,-1:22,2:57,-1:14,0:200,-1:14,3:57,-1:22,5:7,4:8,-1:22,2:56,-1:13,0:202,-1:13,3:56,-1:22,5:8,4:9,-1:22,2:54,-1:13,0:204,-1:13,3:54,-1:22,5:9,4:10,-1:22,2:52,-1:14,0:204,-1:14,3:52,-1:22,5:10,4:12,-1:21,2:50,-1:14,0:206,-1:14,3:50,-1:21,5:12,4:13,-1:21,2:49,-1:13,0:208,-1:13,3:49,-1:21,5:13,4:14,-1:22,2:46,-1:13,0:210,-1:13,3:46,-1:22,5:14,4:15,-1:22,2:44,-1:14,0:210,-1:14,3:44,-1:22,5:15,4:17,-1:21,2:42,-1:14,0:212,-1:14,3:42,-1:21,5:17,4:18,-1:21,2:41,-1:13,0:214,-1:13,3:41,-1:21,5:18,4:19,-1:21,2:39,-1:13,0:216,-1:13,3:39,-1:21,5:19,4:20,-1:21,2:37,-1:14,0:216,-1:14,3:37,-1:21,5:20,4:22,-1:20,2:35,-1:14,0:218,-1:14,3:35,-1:20,5:22,4:23,-1:20,2:33,-1:14,0:220,-1:14,3:33,-1:20,5:23,4:24,-1:21,2:31,-1:13,0:222,-1:13,3:31,-1:21,5:24,4:26,-1:20,2:29,-1:14,0:222,-1:14,3:29,-1:20,5:26,4:27,-1:20,2:27,-1:14,0:224,-1:14,3:27,-1:20,5:27,4:28,-1:20,2:25,-1:14,0:226,-1:14,3:25,-1:20,5:28,4:29,-1:20,2:24,-1:13,0:228,-1:13,3:24,-1:20,5:29,4:31,-1:19,2:22,-1:14,0:228,-1:14,3:22,-1:19,5:31,4:32,-1:19,2:20,-1:14,0:230,-1:14,3:20,-1:19,5:32,4:33,-1:20,2:17,-1:14,0:232,-1:14,3:17,-1:20,5:33,4:34,-1:20,2:16,-1:13,0:234,-1:13,3:16,-1:20,5:34,4:36,-1:19,2:14,-1:14,0:234,-1:14,3:14,-1:19,5:36,4:37,-1:19,2:12,-1:14,0:236,-1:14,3:12,-1:19,5:37,4:38,-1:19,2:10,-1:14,0:238,-1:14,3:10,-1:19,5:38,4:39,-1:19,2:9,-1:13,0:240,-1:13,3:9,-1:19,5:39,4:41,-1:18,2:7,-1:14,0:240,-1:14,3:7,-1:18,5:41,4:42,-1:19,2:3,-1:15,0:242,-1:15,3:3,-1:19,5:42,4:43,-1:35,0:244,-1:35,5:43,4:44,-1:33,0:246,-1:33,5:44,4:46,-1:31,0:246,-1:31,5:46,4:47,-1:29,0:248,-1:29,5:47,4:48,-1:27,0:250,-1:27,5:48,4:49,-1:25,0:252,-1:25,5:49,4:51,-1:23,0:252,-1:23,5:51,4:52,-1:21,0:254,-1:21,5:52,4:53,-1:19,0:256,-1:19,5:53,4:54,-1:18,0:256,-1:18,5:54,4:54,-1:17,0:258,-1:17,5:54,4:55,-1:16,0:258,-1:16,5:55,4:55,-1:16,0:258,-1:16,5:55,4:55,-1:17,0:256,-1:17,5:55,4:55,-1:17,0:256,-1:17,5:55,4:55,-1:18,0:254,-1:18,5:55,4:54,-1:19,0:254,-1:19,5:54,4:54,-1:20,0:252,-1:20,5:54,4:53,-1:21,0:252,-1:21,5:53,4:53,-1:22,0:250,-1:22,5:53,4:52,-1:23,0:250,-1:23,5:52,4:52,-1:24,0:248,-1:24,5:52,4:51,-1:25,0:248,-1:25,5:51,4:51,-1:26,0:246,-1:26,5:51,4:50,-1:27,0:246,-1:27,5:50,4:50,-1:28,0:244,-1:28,5:50,4:49,-1:29,0:244,-1:29,5:49,4:49,-1:30,0:242,-1:30,5:49,4:48,-1:31,0:242,-1:31,5:48,4:48,-1:14,6:3,-1:15,0:240,-1:15,7:3,-1:14,5:48,4:47,-1:13,6:7,-1:13,0:240,-1:13,7:7,-1:13,5:47,4:46,-1:13,6:9,-1:13,0:238,-1:13,7:9,-1:13,5:46,4:46,-1:13,6:10,-1:12,0:238,-1:12,7:10,-1:13,5:46,4:45,-1:13,6:11,-1:13,0:236,-1:13,7:11,-1:13,5:45,4:45,-1:13,6:12,-1:12,0:236,-1:12,7:12,-1:13,5:45,4:44,-1:13,6:13,-1:13,0:234,-1:13,7:13,-1:13,5:44,4:44,-1:13,6:14,-1:12,0:234,-1:12,7:14,-1:13,5:44,4:43,-1:13,6:15,-1:13,0:232,-1:13,7:15,-1:13,5:43,4:43,-1:13,6:16,-1:12,0:232,-1:12,7:16,-1:13,5:43,4:42,-1:13,6:17,-1:13,0:230,-1:13,7:17,-1:13,5:42,4:42,-1:13,6:18,-1:12,0:230,-1:12,7:18,-1:13,5:42,4:41,-1:14,6:18,-1:13,0:228,-1:13,7:18,-1:14,5:41,4:41,-1:13,6:20,-1:12,0:228,-1:12,7:20,-1:13,5:41,4:40,-1:14,6:20,-1:13,0:226,-1:13,7:20,-1:14,5:40,4:40,-1:13,6:22,-1:12,0:226,-1:12,7:22,-1:13,5:40,4:39,-1:14,6:22,-1:13,0:224,-1:13,7:22,-1:14,5:39,4:39,-1:13,6:24,-1:12,0:224,-1:12,7:24,-1:13,5:39,4:38,-1:14,6:24,-1:13,0:222,-1:13,7:24,-1:14,5:38,4:38,-1:13,6:26,-1:12,0:222,-1:12,7:26,-1:13,5:38,4:37,-1:14,6:26,-1:12,0:222,-1:12,7:26,-1:14,5:37,4:37,-1:13,6:28,-1:12,0:220,-1:12,7:28,-1:13,5:37,4:36,-1:14,6:28,-1:12,0:220,-1:12,7:28,-1:14,5:36,4:36,-1:13,6:30,-1:12,0:218,-1:12,7:30,-1:13,5:36,4:35,-1:14,6:30,-1:12,0:218,-1:12,7:30,-1:14,5:35,4:34,-1:14,6:31,-1:13,0:216,-1:13,7:31,-1:14,5:34,4:34,-1:14,6:32,-1:12,0:216,-1:12,7:32,-1:14,5:34,4:33,-1:14,6:33,-1:13,0:214,-1:13,7:33,-1:14,5:33,4:33,-1:14,6:34,-1:12,0:214,-1:12,7:34,-1:14,5:33,4:32,-1:14,6:35,-1:13,0:212,-1:13,7:35,-1:14,5:32,4:32,-1:14,6:36,-1:12,0:212,-1:12,7:36,-1:14,5:32,4:31,-1:14,6:37,-1:13,0:210,-1:13,7:37,-1:14,5:31,4:31,-1:14,6:38,-1:12,0:210,-1:12,7:38,-1:14,5:31,4:30,-1:14,6:39,-1:13,0:208,-1:13,7:39,-1:14,5:30,4:30,-1:14,6:40,-1:12,0:208,-1:12,7:40,-1:14,5:30,4:29,-1:14,6:41,-1:13,0:206,-1:13,7:41,-1:14,5:29,4:29,-1:14,6:42,-1:12,0:206,-1:12,7:42,-1:14,5:29,4:28,-1:14,6:43,-1:13,0:204,-1:13,7:43,-1:14,5:28,4:28,-1:14,6:44,-1:12,0:204,-1:12,7:44,-1:14,5:28,4:27,-1:14,6:45,-1:13,0:202,-1:13,7:45,-1:14,5:27,4:27,-1:14,6:46,-1:12,0:202,-1:12,7:46,-1:14,5:27,4:26,-1:14,6:47,-1:13,0:200,-1:13,7:47,-1:14,5:26,4:26,-1:14,6:48,-1:12,0:200,-1:12,7:48,-1:14,5:26,4:25,-1:14,6:49,-1:13,0:198,-1:13,7:49,-1:14,5:25,4:25,-1:14,6:50,-1:12,0:198,-1:12,7:50,-1:14,5:25,4:24,-1:14,6:51,-1:13,0:196,-1:13,7:51,-1:14,5:24,4:24,-1:14,6:52,-1:12,0:196,-1:12,7:52,-1:14,5:24,4:23,-1:14,6:53,-1:13,0:194,-1:13,7:53,-1:14,5:23,4:22,-1:15,6:54,-1:12,0:194,-1:12,7:54,-1:15,5:22,4:22,-1:14,6:55,-1:13,0:192,-1:13,7:55,-1:14,5:22,4:21,-1:15,6:56,-1:12,0:192,-1:12,7:56,-1:15,5:21,4:21,-1:14,6:57,-1:13,0:190,-1:13,7:57,-1:14,5:21,4:20,-1:15,6:58,-1:12,0:190,-1:12,7:58,-1:15,5:20,4:20,-1:14,6:59,-1:13,0:188,-1:13,7:59,-1:14,5:20,4:19,-1:15,6:59,-1:13,0:188,-1:13,7:59,-1:15,5:19,4:19,-1:14,6:59,-1:15,0:186,-1:15,7:59,-1:14,5:19,4:18,-1:15,6:59,-1:17,0:182,-1:17,7:59,-1:15,5:18,4:18,-1:14,6:59,-1:218,7:59,-1:14,5:18,4:17,-1:15,6:57,-1:222,7:57,-1:15,5:17,4:17,-1:14,6:56,-1:226,7:56,-1:14,5:17,4:16,-1:15,6:48,-1:242,7:48,-1:15,5:16,4:16,-1:15,6:40,-1:258,7:40,-1:15,5:16,4:15,-1:17,6:31,-1:274,7:31,-1:17,5:15,4:15,-1:17,6:23,-1:290,7:23,-1:17,5:15,4:14,-1:19,6:14,-1:306,7:14,-1:19,5:14,4:14,-1:21,6:4,-1:322,7:4,-1:21,5:14,4:13,-1:374,5:13,4:13,-1:374,5:13,4:12,-1:376,5:12,4:10,-1:380,5:10,4:4,-1:392,5:4,-1:32000", "panes": [{ "cx": 200, "cy": 141, "area": 28466 }, { "cx": 200, "cy": 51, "area": 5796 }, { "cx": 55, "cy": 74, "area": 4507 }, { "cx": 344, "cy": 74, "area": 4507 }, { "cx": 19, "cy": 150, "area": 4269 }, { "cx": 380, "cy": 150, "area": 4269 }, { "cx": 62, "cy": 188, "area": 2277 }, { "cx": 337, "cy": 188, "area": 2277 }], "wide": { "rle": "-1:15840,8:3,-1:714,9:3,8:6,-1:708,9:6,8:9,-1:702,9:9,8:12,-1:696,9:12,8:15,-1:690,9:15,8:18,-1:684,9:18,8:21,-1:678,9:21,8:24,-1:672,9:24,8:27,-1:666,9:27,8:30,-1:660,9:30,8:33,-1:654,9:33,8:36,-1:648,9:36,8:39,-1:642,9:39,8:42,-1:636,9:42,8:45,-1:630,9:45,8:49,-1:213,1:196,-1:213,9:49,8:52,-1:208,1:200,-1:208,9:52,8:55,-1:179,2:4,-1:21,1:202,-1:21,3:4,-1:179,9:55,8:58,-1:172,2:10,-1:19,1:202,-1:19,3:10,-1:172,9:58,8:61,-1:166,2:14,-1:17,1:204,-1:17,3:14,-1:166,9:61,8:64,-1:159,2:19,-1:16,1:204,-1:16,3:19,-1:159,9:64,8:67,-1:152,2:24,-1:15,1:204,-1:15,3:24,-1:152,9:67,8:70,-1:146,2:27,-1:15,1:204,-1:15,3:27,-1:146,9:70,8:73,-1:139,2:32,-1:15,1:202,-1:15,3:32,-1:139,9:73,8:76,-1:133,2:36,-1:14,1:202,-1:14,3:36,-1:133,9:76,8:79,-1:126,2:40,-1:15,1:200,-1:15,3:40,-1:126,9:79,8:82,-1:120,2:44,-1:15,1:198,-1:15,3:44,-1:120,9:82,8:85,-1:113,2:49,-1:14,1:198,-1:14,3:49,-1:113,9:85,8:88,-1:107,2:52,-1:15,1:196,-1:15,3:52,-1:107,9:88,8:91,-1:100,2:57,-1:14,1:196,-1:14,3:57,-1:100,9:91,8:94,-1:94,2:61,-1:14,1:194,-1:14,3:61,-1:94,9:94,8:97,-1:87,2:65,-1:14,1:194,-1:14,3:65,-1:87,9:97,8:100,-1:81,2:69,-1:14,1:192,-1:14,3:69,-1:81,9:100,8:103,-1:74,2:74,-1:14,1:190,-1:14,3:74,-1:74,9:103,8:107,-1:67,2:77,-1:14,1:190,-1:14,3:77,-1:67,9:107,8:110,-1:60,2:82,-1:14,1:188,-1:14,3:82,-1:60,9:110,8:113,-1:54,2:86,-1:13,1:188,-1:13,3:86,-1:54,9:113,8:116,-1:49,2:88,-1:14,1:186,-1:14,3:88,-1:49,9:116,8:119,-1:44,2:91,-1:13,1:186,-1:13,3:91,-1:44,9:119,8:122,-1:40,2:93,-1:13,1:184,-1:13,3:93,-1:40,9:122,8:124,-1:38,2:93,-1:14,1:182,-1:14,3:93,-1:38,9:124,8:125,-1:36,2:95,-1:13,1:182,-1:13,3:95,-1:36,9:125,8:126,-1:35,2:96,-1:13,1:180,-1:13,3:96,-1:35,9:126,8:126,-1:35,2:96,-1:14,1:178,-1:14,3:96,-1:35,9:126,8:127,-1:35,2:96,-1:15,1:174,-1:15,3:96,-1:35,9:127,8:127,-1:35,2:97,-1:202,3:97,-1:35,9:127,8:127,-1:36,2:96,-1:202,3:96,-1:36,9:127,8:126,-1:38,2:96,-1:200,3:96,-1:38,9:126,8:126,-1:39,2:95,-1:200,3:95,-1:39,9:126,8:126,-1:40,2:94,-1:200,3:94,-1:40,9:126,8:126,-1:41,2:93,-1:200,3:93,-1:41,9:126,8:125,-1:43,2:92,-1:200,3:92,-1:43,9:125,8:125,-1:44,2:90,-1:202,3:90,-1:44,9:125,8:125,-1:46,2:88,-1:202,3:88,-1:46,9:125,8:125,-1:47,2:86,-1:204,3:86,-1:47,9:125,8:124,-1:21,4:3,-1:25,2:84,-1:15,0:176,-1:15,3:84,-1:25,5:3,-1:21,9:124,8:124,-1:19,4:7,-1:24,2:82,-1:14,0:180,-1:14,3:82,-1:24,5:7,-1:19,9:124,8:124,-1:18,4:10,-1:23,2:81,-1:13,0:182,-1:13,3:81,-1:23,5:10,-1:18,9:124,8:124,-1:18,4:11,-1:23,2:79,-1:13,0:184,-1:13,3:79,-1:23,5:11,-1:18,9:124,8:123,-1:18,4:13,-1:23,2:77,-1:13,0:186,-1:13,3:77,-1:23,5:13,-1:18,9:123,8:123,-1:18,4:14,-1:23,2:75,-1:14,0:186,-1:14,3:75,-1:23,5:14,-1:18,9:123,8:123,-1:17,4:17,-1:23,2:73,-1:13,0:188,-1:13,3:73,-1:23,5:17,-1:17,9:123,8:123,-1:17,4:18,-1:23,2:71,-1:13,0:190,-1:13,3:71,-1:23,5:18,-1:17,9:123,8:122,-1:18,4:19,-1:23,2:69,-1:13,0:192,-1:13,3:69,-1:23,5:19,-1:18,9:122,8:122,-1:18,4:20,-1:23,2:67,-1:14,0:192,-1:14,3:67,-1:23,5:20,-1:18,9:122,8:122,-1:17,4:23,-1:22,2:66,-1:13,0:194,-1:13,3:66,-1:22,5:23,-1:17,9:122,8:122,-1:17,4:24,-1:22,2:64,-1:13,0:196,-1:13,3:64,-1:22,5:24,-1:17,9:122,8:121,-1:18,4:25,-1:22,2:62,-1:13,0:198,-1:13,3:62,-1:22,5:25,-1:18,9:121,8:121,-1:18,4:26,-1:23,2:59,-1:14,0:198,-1:14,3:59,-1:23,5:26,-1:18,9:121,8:121,-1:17,4:29,-1:22,2:57,-1:14,0:200,-1:14,3:57,-1:22,5:29,-1:17,9:121,8:121,-1:17,4:30,-1:22,2:56,-1:13,0:202,-1:13,3:56,-1:22,5:30,-1:17,9:121,8:120,-1:18,4:31,-1:22,2:54,-1:13,0:204,-1:13,3:54,-1:22,5:31,-1:18,9:120,8:120,-1:18,4:32,-1:22,2:52,-1:14,0:204,-1:14,3:52,-1:22,5:32,-1:18,9:120,8:120,-1:17,4:35,-1:21,2:50,-1:14,0:206,-1:14,3:50,-1:21,5:35,-1:17,9:120,8:120,-1:17,4:36,-1:21,2:49,-1:13,0:208,-1:13,3:49,-1:21,5:36,-1:17,9:120,8:119,-1:18,4:37,-1:22,2:46,-1:13,0:210,-1:13,3:46,-1:22,5:37,-1:18,9:119,8:119,-1:18,4:38,-1:22,2:44,-1:14,0:210,-1:14,3:44,-1:22,5:38,-1:18,9:119,8:119,-1:17,4:41,-1:21,2:42,-1:14,0:212,-1:14,3:42,-1:21,5:41,-1:17,9:119,8:119,-1:17,4:42,-1:21,2:41,-1:13,0:214,-1:13,3:41,-1:21,5:42,-1:17,9:119,8:118,-1:18,4:43,-1:21,2:39,-1:13,0:216,-1:13,3:39,-1:21,5:43,-1:18,9:118,8:118,-1:18,4:44,-1:21,2:37,-1:14,0:216,-1:14,3:37,-1:21,5:44,-1:18,9:118,8:118,-1:17,4:47,-1:20,2:35,-1:14,0:218,-1:14,3:35,-1:20,5:47,-1:17,9:118,8:117,-1:18,4:48,-1:20,2:33,-1:14,0:220,-1:14,3:33,-1:20,5:48,-1:18,9:117,8:117,-1:18,4:49,-1:21,2:31,-1:13,0:222,-1:13,3:31,-1:21,5:49,-1:18,9:117,8:117,-1:18,4:51,-1:20,2:29,-1:14,0:222,-1:14,3:29,-1:20,5:51,-1:18,9:117,8:117,-1:17,4:53,-1:20,2:27,-1:14,0:224,-1:14,3:27,-1:20,5:53,-1:17,9:117,8:116,-1:18,4:54,-1:20,2:25,-1:14,0:226,-1:14,3:25,-1:20,5:54,-1:18,9:116,8:116,-1:18,4:55,-1:20,2:24,-1:13,0:228,-1:13,3:24,-1:20,5:55,-1:18,9:116,8:116,-1:18,4:57,-1:19,2:22,-1:14,0:228,-1:14,3:22,-1:19,5:57,-1:18,9:116,8:116,-1:18,4:58,-1:19,2:20,-1:14,0:230,-1:14,3:20,-1:19,5:58,-1:18,9:116,8:115,-1:18,4:60,-1:20,2:17,-1:14,0:232,-1:14,3:17,-1:20,5:60,-1:18,9:115,8:115,-1:18,4:61,-1:20,2:16,-1:13,0:234,-1:13,3:16,-1:20,5:61,-1:18,9:115,8:115,-1:18,4:63,-1:19,2:14,-1:14,0:234,-1:14,3:14,-1:19,5:63,-1:18,9:115,8:115,-1:18,4:64,-1:19,2:12,-1:14,0:236,-1:14,3:12,-1:19,5:64,-1:18,9:115,8:114,-1:18,4:66,-1:19,2:10,-1:14,0:238,-1:14,3:10,-1:19,5:66,-1:18,9:114,8:114,-1:18,4:67,-1:19,2:9,-1:13,0:240,-1:13,3:9,-1:19,5:67,-1:18,9:114,8:114,-1:18,4:69,-1:18,2:7,-1:14,0:240,-1:14,3:7,-1:18,5:69,-1:18,9:114,8:114,-1:18,4:70,-1:19,2:3,-1:15,0:242,-1:15,3:3,-1:19,5:70,-1:18,9:114,8:113,-1:18,4:72,-1:35,0:244,-1:35,5:72,-1:18,9:113,8:113,-1:18,4:73,-1:33,0:246,-1:33,5:73,-1:18,9:113,8:113,-1:18,4:75,-1:31,0:246,-1:31,5:75,-1:18,9:113,8:113,-1:18,4:76,-1:29,0:248,-1:29,5:76,-1:18,9:113,8:112,-1:18,4:78,-1:27,0:250,-1:27,5:78,-1:18,9:112,8:112,-1:18,4:79,-1:25,0:252,-1:25,5:79,-1:18,9:112,8:112,-1:18,4:81,-1:23,0:252,-1:23,5:81,-1:18,9:112,8:112,-1:18,4:82,-1:21,0:254,-1:21,5:82,-1:18,9:112,8:111,-1:18,4:84,-1:19,0:256,-1:19,5:84,-1:18,9:111,8:111,-1:18,4:85,-1:18,0:256,-1:18,5:85,-1:18,9:111,8:111,-1:18,4:85,-1:17,0:258,-1:17,5:85,-1:18,9:111,8:111,-1:18,4:86,-1:16,0:258,-1:16,5:86,-1:18,9:111,8:110,-1:18,4:87,-1:16,0:258,-1:16,5:87,-1:18,9:110,8:110,-1:18,4:87,-1:17,0:256,-1:17,5:87,-1:18,9:110,8:110,-1:18,4:87,-1:17,0:256,-1:17,5:87,-1:18,9:110,8:110,-1:18,4:87,-1:18,0:254,-1:18,5:87,-1:18,9:110,8:109,-1:18,4:87,-1:19,0:254,-1:19,5:87,-1:18,9:109,8:109,-1:18,4:87,-1:20,0:252,-1:20,5:87,-1:18,9:109,8:109,-1:18,4:86,-1:21,0:252,-1:21,5:86,-1:18,9:109,8:109,-1:18,4:86,-1:22,0:250,-1:22,5:86,-1:18,9:109,8:108,-1:18,4:86,-1:23,0:250,-1:23,5:86,-1:18,9:108,8:108,-1:18,4:86,-1:24,0:248,-1:24,5:86,-1:18,9:108,8:108,-1:18,4:85,-1:25,0:248,-1:25,5:85,-1:18,9:108,8:108,-1:18,4:85,-1:26,0:246,-1:26,5:85,-1:18,9:108,8:107,-1:18,4:85,-1:27,0:246,-1:27,5:85,-1:18,9:107,8:107,-1:18,4:85,-1:28,0:244,-1:28,5:85,-1:18,9:107,8:107,-1:18,4:84,-1:29,0:244,-1:29,5:84,-1:18,9:107,8:107,-1:18,4:84,-1:30,0:242,-1:30,5:84,-1:18,9:107,8:106,-1:18,4:84,-1:31,0:242,-1:31,5:84,-1:18,9:106,8:106,-1:18,4:84,-1:14,6:3,-1:15,0:240,-1:15,7:3,-1:14,5:84,-1:18,9:106,8:106,-1:18,4:83,-1:13,6:7,-1:13,0:240,-1:13,7:7,-1:13,5:83,-1:18,9:106,8:105,-1:19,4:82,-1:13,6:9,-1:13,0:238,-1:13,7:9,-1:13,5:82,-1:19,9:105,8:105,-1:18,4:83,-1:13,6:10,-1:12,0:238,-1:12,7:10,-1:13,5:83,-1:18,9:105,8:105,-1:18,4:82,-1:13,6:11,-1:13,0:236,-1:13,7:11,-1:13,5:82,-1:18,9:105,8:105,-1:18,4:82,-1:13,6:12,-1:12,0:236,-1:12,7:12,-1:13,5:82,-1:18,9:105,8:104,-1:19,4:81,-1:13,6:13,-1:13,0:234,-1:13,7:13,-1:13,5:81,-1:19,9:104,8:104,-1:19,4:81,-1:13,6:14,-1:12,0:234,-1:12,7:14,-1:13,5:81,-1:19,9:104,8:104,-1:18,4:81,-1:13,6:15,-1:13,0:232,-1:13,7:15,-1:13,5:81,-1:18,9:104,8:104,-1:18,4:81,-1:13,6:16,-1:12,0:232,-1:12,7:16,-1:13,5:81,-1:18,9:104,8:103,-1:19,4:80,-1:13,6:17,-1:13,0:230,-1:13,7:17,-1:13,5:80,-1:19,9:103,8:103,-1:19,4:80,-1:13,6:18,-1:12,0:230,-1:12,7:18,-1:13,5:80,-1:19,9:103,8:103,-1:18,4:80,-1:14,6:18,-1:13,0:228,-1:13,7:18,-1:14,5:80,-1:18,9:103,8:103,-1:18,4:80,-1:13,6:20,-1:12,0:228,-1:12,7:20,-1:13,5:80,-1:18,9:103,8:102,-1:19,4:79,-1:14,6:20,-1:13,0:226,-1:13,7:20,-1:14,5:79,-1:19,9:102,8:102,-1:19,4:79,-1:13,6:22,-1:12,0:226,-1:12,7:22,-1:13,5:79,-1:19,9:102,8:102,-1:18,4:79,-1:14,6:22,-1:13,0:224,-1:13,7:22,-1:14,5:79,-1:18,9:102,8:102,-1:18,4:79,-1:13,6:24,-1:12,0:224,-1:12,7:24,-1:13,5:79,-1:18,9:102,8:101,-1:19,4:78,-1:14,6:24,-1:13,0:222,-1:13,7:24,-1:14,5:78,-1:19,9:101,8:101,-1:19,4:78,-1:13,6:26,-1:12,0:222,-1:12,7:26,-1:13,5:78,-1:19,9:101,8:101,-1:18,4:78,-1:14,6:26,-1:12,0:222,-1:12,7:26,-1:14,5:78,-1:18,9:101,8:101,-1:18,4:78,-1:13,6:28,-1:12,0:220,-1:12,7:28,-1:13,5:78,-1:18,9:101,8:100,-1:19,4:77,-1:14,6:28,-1:12,0:220,-1:12,7:28,-1:14,5:77,-1:19,9:100,8:100,-1:19,4:77,-1:13,6:30,-1:12,0:218,-1:12,7:30,-1:13,5:77,-1:19,9:100,8:100,-1:18,4:77,-1:14,6:30,-1:12,0:218,-1:12,7:30,-1:14,5:77,-1:18,9:100,8:100,-1:18,4:76,-1:14,6:31,-1:13,0:216,-1:13,7:31,-1:14,5:76,-1:18,9:100,8:99,-1:19,4:76,-1:14,6:32,-1:12,0:216,-1:12,7:32,-1:14,5:76,-1:19,9:99,8:99,-1:19,4:75,-1:14,6:33,-1:13,0:214,-1:13,7:33,-1:14,5:75,-1:19,9:99,8:99,-1:18,4:76,-1:14,6:34,-1:12,0:214,-1:12,7:34,-1:14,5:76,-1:18,9:99,8:99,-1:18,4:75,-1:14,6:35,-1:13,0:212,-1:13,7:35,-1:14,5:75,-1:18,9:99,8:98,-1:19,4:75,-1:14,6:36,-1:12,0:212,-1:12,7:36,-1:14,5:75,-1:19,9:98,8:98,-1:19,4:74,-1:14,6:37,-1:13,0:210,-1:13,7:37,-1:14,5:74,-1:19,9:98,8:98,-1:18,4:75,-1:14,6:38,-1:12,0:210,-1:12,7:38,-1:14,5:75,-1:18,9:98,8:98,-1:18,4:74,-1:14,6:39,-1:13,0:208,-1:13,7:39,-1:14,5:74,-1:18,9:98,8:97,-1:19,4:74,-1:14,6:40,-1:12,0:208,-1:12,7:40,-1:14,5:74,-1:19,9:97,8:97,-1:19,4:73,-1:14,6:41,-1:13,0:206,-1:13,7:41,-1:14,5:73,-1:19,9:97,8:97,-1:18,4:74,-1:14,6:42,-1:12,0:206,-1:12,7:42,-1:14,5:74,-1:18,9:97,8:97,-1:18,4:73,-1:14,6:43,-1:13,0:204,-1:13,7:43,-1:14,5:73,-1:18,9:97,8:96,-1:19,4:73,-1:14,6:44,-1:12,0:204,-1:12,7:44,-1:14,5:73,-1:19,9:96,8:96,-1:19,4:72,-1:14,6:45,-1:13,0:202,-1:13,7:45,-1:14,5:72,-1:19,9:96,8:96,-1:18,4:73,-1:14,6:46,-1:12,0:202,-1:12,7:46,-1:14,5:73,-1:18,9:96,8:96,-1:18,4:72,-1:14,6:47,-1:13,0:200,-1:13,7:47,-1:14,5:72,-1:18,9:96,8:95,-1:19,4:72,-1:14,6:48,-1:12,0:200,-1:12,7:48,-1:14,5:72,-1:19,9:95,8:95,-1:19,4:71,-1:14,6:49,-1:13,0:198,-1:13,7:49,-1:14,5:71,-1:19,9:95,8:95,-1:18,4:72,-1:14,6:50,-1:12,0:198,-1:12,7:50,-1:14,5:72,-1:18,9:95,8:95,-1:18,4:71,-1:14,6:51,-1:13,0:196,-1:13,7:51,-1:14,5:71,-1:18,9:95,8:94,-1:19,4:71,-1:14,6:52,-1:12,0:196,-1:12,7:52,-1:14,5:71,-1:19,9:94,8:94,-1:19,4:70,-1:14,6:53,-1:13,0:194,-1:13,7:53,-1:14,5:70,-1:19,9:94,8:94,-1:18,4:70,-1:15,6:54,-1:12,0:194,-1:12,7:54,-1:15,5:70,-1:18,9:94,8:94,-1:18,4:70,-1:14,6:55,-1:13,0:192,-1:13,7:55,-1:14,5:70,-1:18,9:94,8:93,-1:19,4:69,-1:15,6:56,-1:12,0:192,-1:12,7:56,-1:15,5:69,-1:19,9:93,8:93,-1:19,4:69,-1:14,6:57,-1:13,0:190,-1:13,7:57,-1:14,5:69,-1:19,9:93,8:93,-1:18,4:69,-1:15,6:58,-1:12,0:190,-1:12,7:58,-1:15,5:69,-1:18,9:93,8:92,-1:19,4:69,-1:14,6:59,-1:13,0:188,-1:13,7:59,-1:14,5:69,-1:19,9:92,8:92,-1:19,4:68,-1:15,6:59,-1:13,0:188,-1:13,7:59,-1:15,5:68,-1:19,9:92,8:92,-1:19,4:68,-1:14,6:59,-1:15,0:186,-1:15,7:59,-1:14,5:68,-1:19,9:92,8:92,-1:19,4:67,-1:15,6:59,-1:17,0:182,-1:17,7:59,-1:15,5:67,-1:19,9:92,8:91,-1:19,4:68,-1:14,6:59,-1:218,7:59,-1:14,5:68,-1:19,9:91,8:91,-1:19,4:67,-1:15,6:57,-1:222,7:57,-1:15,5:67,-1:19,9:91,8:91,-1:19,4:67,-1:14,6:56,-1:226,7:56,-1:14,5:67,-1:19,9:91,8:91,-1:19,4:66,-1:15,6:48,-1:242,7:48,-1:15,5:66,-1:19,9:91,8:90,-1:19,4:67,-1:15,6:40,-1:258,7:40,-1:15,5:67,-1:19,9:90,8:90,-1:19,4:66,-1:17,6:31,-1:274,7:31,-1:17,5:66,-1:19,9:90,8:90,-1:19,4:66,-1:17,6:23,-1:290,7:23,-1:17,5:66,-1:19,9:90,8:90,-1:19,4:65,-1:19,6:14,-1:306,7:14,-1:19,5:65,-1:19,9:90,8:89,-1:19,4:66,-1:21,6:4,-1:322,7:4,-1:21,5:66,-1:19,9:89,8:89,-1:19,4:65,-1:374,5:65,-1:19,9:89,8:89,-1:19,4:65,-1:374,5:65,-1:19,9:89,8:89,-1:19,4:64,-1:376,5:64,-1:19,9:89,8:88,-1:19,4:63,-1:380,5:63,-1:19,9:88,8:88,-1:19,4:57,-1:392,5:57,-1:19,9:88,8:88,-1:19,4:52,-1:402,5:52,-1:19,9:88,8:88,-1:19,4:46,-1:414,5:46,-1:19,9:88,8:87,-1:19,4:42,-1:424,5:42,-1:19,9:87,8:87,-1:19,4:36,-1:436,5:36,-1:19,9:87,8:87,-1:19,4:31,-1:446,5:31,-1:19,9:87,8:87,-1:20,4:24,-1:458,5:24,-1:20,9:87,8:86,-1:21,4:19,-1:468,5:19,-1:21,9:86,8:86,-1:22,4:12,-1:480,5:12,-1:22,9:86,8:86,-1:24,4:4,-1:492,5:4,-1:24,9:86,8:86,-1:548,9:86,8:85,-1:550,9:85,8:85,-1:550,9:85,8:84,-1:552,9:84,8:83,-1:554,9:83,8:81,-1:558,9:81,8:79,-1:562,9:79,8:75,-1:570,9:75,8:71,-1:578,9:71,8:67,-1:586,9:67,8:63,-1:594,9:63,8:58,-1:604,9:58,8:54,-1:612,9:54,8:50,-1:620,9:50,8:46,-1:628,9:46,8:42,-1:636,9:42,8:37,-1:646,9:37,8:33,-1:654,9:33,8:29,-1:662,9:29,8:25,-1:670,9:25,8:21,-1:678,9:21,8:17,-1:686,9:17,8:12,-1:696,9:12,8:8,-1:704,9:8,8:4,-1:712,9:4,-1:33120", "panes": [{ "cx": 200, "cy": 141, "area": 28466 }, { "cx": 200, "cy": 51, "area": 5796 }, { "cx": 55, "cy": 74, "area": 4507 }, { "cx": 344, "cy": 74, "area": 4507 }, { "cx": -3, "cy": 158, "area": 9557 }, { "cx": 402, "cy": 158, "area": 9557 }, { "cx": 62, "cy": 188, "area": 2277 }, { "cx": 337, "cy": 188, "area": 2277 }, { "cx": -109, "cy": 135, "area": 21649 }, { "cx": 508, "cy": 135, "area": 21649 }] }, "cabin": 2 }, "car": { "rle": "-1:15373,0:56,-1:289,0:166,-1:178,0:278,-1:84,0:354,-1:41,0:364,-1:33,0:370,-1:28,0:374,-1:24,0:378,-1:20,0:382,-1:17,0:384,-1:15,0:386,-1:12,0:390,-1:9,0:392,-1:7,0:394,-1:5,0:396,-1:3,0:398,-1:2,0:398,-1:1,0:16399,-1:1,0:399,-1:1,0:399,-1:2,0:398,-1:2,0:398,-1:2,0:398,-1:3,0:396,-1:4,0:396,-1:5,0:394,-1:6,0:394,-1:6,0:394,-1:7,0:392,-1:8,0:392,-1:9,0:390,-1:10,0:390,-1:11,0:388,-1:12,0:388,-1:12,0:388,-1:13,0:386,-1:14,0:386,-1:15,0:384,-1:16,0:384,-1:16,0:384,-1:17,0:382,-1:18,0:382,-1:19,0:380,-1:20,0:380,-1:21,0:378,-1:22,0:378,-1:22,0:378,-1:23,0:376,-1:24,0:376,-1:25,0:374,-1:26,0:374,-1:26,0:373,-1:28,0:372,-1:28,0:372,-1:29,0:370,-1:30,0:370,-1:31,0:368,-1:32,0:368,-1:32,0:368,-1:33,0:366,-1:34,0:366,-1:35,0:364,-1:36,0:364,-1:37,0:362,-1:18,1:1,-1:19,0:362,-1:18,1:1,-1:19,0:362,-1:18,1:1,-1:20,0:360,-1:19,1:2,-1:19,0:360,-1:19,1:2,-1:20,0:358,-1:20,1:3,-1:19,0:358,-1:19,2:1,1:3,-1:19,0:358,-1:19,2:1,1:3,-1:20,0:356,-1:20,2:1,1:4,-1:19,0:356,-1:19,2:2,1:4,-1:20,0:354,-1:20,2:2,1:5,-1:19,0:354,-1:19,2:3,1:5,-1:20,0:352,-1:20,2:3,1:6,-1:19,0:352,-1:19,2:4,1:6,-1:19,0:352,-1:19,2:4,1:6,-1:20,0:350,-1:20,2:4,1:7,-1:19,0:350,-1:19,2:5,1:7,-1:20,0:348,-1:20,2:5,1:8,-1:19,0:348,-1:19,2:6,1:8,-1:19,0:348,-1:19,2:6,1:8,-1:20,0:346,-1:20,2:6,1:9,-1:19,0:346,-1:19,2:7,1:9,-1:20,0:344,-1:20,2:7,1:10,-1:19,0:344,-1:19,2:8,1:10,-1:20,0:342,-1:20,2:8,1:11,-1:19,0:342,-1:19,2:9,1:11,-1:19,0:342,-1:19,2:9,1:11,-1:20,0:340,-1:20,2:9,1:12,-1:19,0:340,-1:19,2:10,1:12,-1:20,0:338,-1:20,2:10,1:13,-1:19,0:338,-1:19,2:11,1:13,-1:19,0:338,-1:19,2:11,1:13,-1:20,0:336,-1:20,2:11,1:14,-1:19,0:336,-1:19,2:12,1:14,-1:20,0:334,-1:20,2:12,1:15,-1:19,0:334,-1:19,2:13,1:15,-1:20,0:332,-1:20,2:13,1:16,-1:19,0:332,-1:19,2:14,1:16,-1:19,0:332,-1:19,2:14,1:16,-1:20,0:330,-1:20,2:14,1:17,-1:19,0:330,-1:19,2:15,1:17,-1:20,0:328,-1:20,2:15,1:18,-1:19,0:328,-1:19,2:16,1:18,-1:19,0:328,-1:19,2:16,1:18,-1:20,0:326,-1:20,2:16,1:19,-1:19,0:326,-1:19,2:17,1:19,-1:20,0:324,-1:20,2:17,1:20,-1:19,0:324,-1:19,2:18,1:20,-1:20,0:322,-1:20,2:18,1:21,-1:19,0:322,-1:19,2:19,1:21,-1:19,0:322,-1:19,2:19,1:21,-1:20,0:320,-1:20,2:19,1:22,-1:19,0:320,-1:19,2:20,1:22,-1:20,0:318,-1:20,2:20,1:22,-1:20,0:318,-1:20,2:20,1:22,-1:21,0:316,-1:21,2:20,1:22,-1:21,0:316,-1:21,2:20,1:22,-1:22,0:314,-1:22,2:20,1:22,-1:23,0:312,-1:23,2:20,1:22,-1:24,0:310,-1:24,2:20,1:22,-1:25,0:308,-1:25,2:20,1:21,-1:27,0:306,-1:27,2:19,1:21,-1:29,0:302,-1:29,2:19,1:20,-1:33,0:296,-1:33,2:18,1:19,-1:364,2:17,1:18,-1:366,2:16,1:17,-1:368,2:15,1:15,-1:372,2:13,1:12,-1:378,2:10,1:8,-1:386,2:6,1:4,-1:394,2:2,-1:35200", "panes": [{ "cx": 200, "cy": 118, "area": 60958 }, { "cx": 8, "cy": 185, "area": 912 }, { "cx": 392, "cy": 186, "area": 775 }], "wide": { "rle": "-1:27693,0:56,-1:609,0:166,-1:498,0:278,-1:404,0:354,-1:361,0:364,-1:353,0:370,-1:348,0:374,-1:344,0:378,-1:340,0:382,-1:337,0:384,-1:167,1:1,-1:167,0:386,-1:165,2:1,1:6,-1:160,0:390,-1:158,2:6,1:11,-1:154,0:392,-1:152,2:11,1:15,-1:149,0:394,-1:147,2:15,1:20,-1:143,0:396,-1:141,2:20,1:25,-1:137,0:398,-1:135,2:25,1:29,-1:133,0:398,-1:131,2:29,1:34,-1:127,0:400,-1:125,2:34,1:39,-1:121,0:402,-1:119,2:39,1:43,-1:117,0:402,-1:115,2:43,1:48,-1:111,0:404,-1:109,2:48,1:53,-1:105,0:406,-1:103,2:53,1:57,-1:101,0:406,-1:99,2:57,1:62,-1:96,0:406,-1:94,2:62,1:67,-1:90,0:408,-1:88,2:67,1:71,-1:86,0:408,-1:84,2:71,1:76,-1:80,0:410,-1:78,2:76,1:81,-1:75,0:410,-1:73,2:81,1:85,-1:71,0:410,-1:69,2:85,1:90,-1:66,0:410,-1:64,2:90,1:95,-1:60,0:412,-1:58,2:95,1:99,-1:56,0:412,-1:54,2:99,1:104,-1:51,0:412,-1:49,2:104,1:109,-1:46,0:412,-1:44,2:109,1:113,-1:42,0:412,-1:40,2:113,1:118,-1:37,0:412,-1:35,2:118,1:126,-1:29,0:412,-1:29,2:124,1:129,-1:26,0:412,-1:26,2:127,1:131,-1:24,0:412,-1:24,2:129,1:132,-1:23,0:412,-1:23,2:130,1:133,-1:22,0:412,-1:22,2:131,1:134,-1:21,0:412,-1:21,2:132,1:134,-1:21,0:412,-1:21,2:132,1:135,-1:20,0:412,-1:20,2:133,1:136,-1:20,0:410,-1:20,2:134,1:136,-1:20,0:410,-1:20,2:134,1:136,-1:20,0:410,-1:20,2:134,1:137,-1:19,0:410,-1:19,2:135,1:137,-1:20,0:408,-1:20,2:135,1:138,-1:19,0:408,-1:19,2:136,1:138,-1:19,0:408,-1:19,2:136,1:138,-1:20,0:406,-1:20,2:136,1:139,-1:19,0:406,-1:19,2:137,1:139,-1:20,0:404,-1:20,2:137,1:140,-1:19,0:404,-1:19,2:138,1:140,-1:19,0:404,-1:19,2:138,1:141,-1:19,0:402,-1:19,2:139,1:141,-1:19,0:402,-1:19,2:139,1:141,-1:20,0:400,-1:20,2:139,1:142,-1:19,0:400,-1:19,2:140,1:142,-1:20,0:398,-1:20,2:140,1:143,-1:19,0:398,-1:19,2:141,1:143,-1:19,0:398,-1:19,2:141,1:143,-1:20,0:396,-1:20,2:141,1:144,-1:19,0:396,-1:19,2:142,1:144,-1:20,0:394,-1:20,2:142,1:145,-1:19,0:394,-1:19,2:143,1:145,-1:19,0:394,-1:19,2:143,1:146,-1:19,0:392,-1:19,2:144,1:146,-1:19,0:392,-1:19,2:144,1:146,-1:20,0:390,-1:20,2:144,1:147,-1:19,0:390,-1:19,2:145,1:147,-1:20,0:388,-1:20,2:145,1:148,-1:19,0:388,-1:19,2:146,1:148,-1:19,0:388,-1:19,2:146,1:148,-1:20,0:386,-1:20,2:146,1:149,-1:19,0:386,-1:19,2:147,1:149,-1:20,0:384,-1:20,2:147,1:150,-1:19,0:384,-1:19,2:148,1:150,-1:19,0:384,-1:19,2:148,1:151,-1:19,0:382,-1:19,2:149,1:151,-1:19,0:382,-1:19,2:149,1:151,-1:20,0:380,-1:20,2:149,1:152,-1:19,0:380,-1:19,2:150,1:152,-1:20,0:378,-1:20,2:150,1:153,-1:19,0:378,-1:19,2:151,1:153,-1:19,0:378,-1:19,2:151,1:153,-1:20,0:376,-1:20,2:151,1:154,-1:19,0:376,-1:19,2:152,1:154,-1:20,0:374,-1:20,2:152,1:155,-1:19,0:374,-1:19,2:153,1:155,-1:19,0:373,-1:20,2:153,1:156,-1:19,0:372,-1:19,2:154,1:156,-1:19,0:372,-1:19,2:154,1:156,-1:20,0:370,-1:20,2:154,1:157,-1:19,0:370,-1:19,2:155,1:157,-1:20,0:368,-1:20,2:155,1:158,-1:19,0:368,-1:19,2:156,1:158,-1:19,0:368,-1:19,2:156,1:158,-1:20,0:366,-1:20,2:156,1:159,-1:19,0:366,-1:19,2:157,1:159,-1:20,0:364,-1:20,2:157,1:160,-1:19,0:364,-1:19,2:158,1:160,-1:20,0:362,-1:20,2:158,1:161,-1:19,0:362,-1:19,2:159,1:161,-1:19,0:362,-1:19,2:159,1:161,-1:20,0:360,-1:20,2:159,1:162,-1:19,0:360,-1:19,2:160,1:162,-1:20,0:358,-1:20,2:160,1:163,-1:19,0:358,-1:19,2:161,1:163,-1:19,0:358,-1:19,2:161,1:163,-1:20,0:356,-1:20,2:161,1:164,-1:19,0:356,-1:19,2:162,1:164,-1:20,0:354,-1:20,2:162,1:165,-1:19,0:354,-1:19,2:163,1:165,-1:20,0:352,-1:20,2:163,1:166,-1:19,0:352,-1:19,2:164,1:166,-1:19,0:352,-1:19,2:164,1:166,-1:20,0:350,-1:20,2:164,1:167,-1:19,0:350,-1:19,2:165,1:167,-1:20,0:348,-1:20,2:165,1:168,-1:19,0:348,-1:19,2:166,1:168,-1:19,0:348,-1:19,2:166,1:168,-1:20,0:346,-1:20,2:166,1:169,-1:19,0:346,-1:19,2:167,1:169,-1:20,0:344,-1:20,2:167,1:170,-1:19,0:344,-1:19,2:168,1:170,-1:20,0:342,-1:20,2:168,1:171,-1:19,0:342,-1:19,2:169,1:171,-1:19,0:342,-1:19,2:169,1:171,-1:20,0:340,-1:20,2:169,1:172,-1:19,0:340,-1:19,2:170,1:172,-1:20,0:338,-1:20,2:170,1:173,-1:19,0:338,-1:19,2:171,1:173,-1:19,0:338,-1:19,2:171,1:173,-1:20,0:336,-1:20,2:171,1:174,-1:19,0:336,-1:19,2:172,1:174,-1:20,0:334,-1:20,2:172,1:175,-1:19,0:334,-1:19,2:173,1:175,-1:20,0:332,-1:20,2:173,1:176,-1:19,0:332,-1:19,2:174,1:176,-1:19,0:332,-1:19,2:174,1:176,-1:20,0:330,-1:20,2:174,1:177,-1:19,0:330,-1:19,2:175,1:177,-1:20,0:328,-1:20,2:175,1:178,-1:19,0:328,-1:19,2:176,1:178,-1:19,0:328,-1:19,2:176,1:178,-1:20,0:326,-1:20,2:176,1:179,-1:19,0:326,-1:19,2:177,1:179,-1:20,0:324,-1:20,2:177,1:180,-1:19,0:324,-1:19,2:178,1:180,-1:20,0:322,-1:20,2:178,1:181,-1:19,0:322,-1:19,2:179,1:181,-1:19,0:322,-1:19,2:179,1:181,-1:20,0:320,-1:20,2:179,1:182,-1:19,0:320,-1:19,2:180,1:182,-1:20,0:318,-1:20,2:180,1:182,-1:20,0:318,-1:20,2:180,1:182,-1:21,0:316,-1:21,2:180,1:182,-1:21,0:316,-1:21,2:180,1:182,-1:22,0:314,-1:22,2:180,1:182,-1:23,0:312,-1:23,2:180,1:182,-1:24,0:310,-1:24,2:180,1:182,-1:25,0:308,-1:25,2:180,1:181,-1:27,0:306,-1:27,2:179,1:181,-1:29,0:302,-1:29,2:179,1:180,-1:33,0:296,-1:33,2:178,1:179,-1:364,2:177,1:178,-1:366,2:176,1:177,-1:368,2:175,1:175,-1:372,2:173,1:172,-1:378,2:170,1:168,-1:386,2:166,1:164,-1:394,2:162,1:160,-1:402,2:158,1:156,-1:410,2:154,1:151,-1:420,2:149,1:147,-1:428,2:145,1:143,-1:436,2:141,1:139,-1:444,2:137,1:135,-1:452,2:133,1:130,-1:462,2:128,1:126,-1:470,2:124,1:122,-1:480,2:118,1:118,-1:489,2:113,1:113,-1:499,2:108,1:108,-1:509,2:103,1:103,-1:519,2:98,1:98,-1:529,2:93,1:93,-1:539,2:88,1:88,-1:549,2:83,1:83,-1:560,2:77,1:78,-1:570,2:72,1:73,-1:580,2:67,1:68,-1:590,2:62,1:63,-1:600,2:57,1:58,-1:610,2:52,1:53,-1:620,2:47,1:48,-1:630,2:42,1:43,-1:640,2:37,1:38,-1:650,2:32,1:33,-1:660,2:27,1:28,-1:670,2:22,1:23,-1:680,2:17,1:18,-1:690,2:12,1:13,-1:700,2:7,1:8,-1:711,2:1,1:3,-1:39597", "panes": [{ "cx": 200, "cy": 118, "area": 61303 }, { "cx": -85, "cy": 150, "area": 26448 }, { "cx": 485, "cy": 149, "area": 26015 }] }, "sol": "0:2,1:4,0:244,1:6,0:145,1:6,0:242,1:8,0:143,1:8,0:132,1:117,0:143,1:8,0:131,1:118,0:143,1:8,0:130,1:127,0:135,1:8,0:130,1:136,0:112,1:4,0:11,1:6,0:131,1:145,0:102,1:6,0:11,1:4,0:100,1:186,0:92,1:8,0:10,1:4,0:66,1:229,0:83,1:8,0:10,1:4,0:33,1:271,0:74,1:8,0:10,1:317,0:65,1:8,0:8,1:329,0:56,1:6,0:9,1:338,0:48,1:4,0:10,1:347,0:39,1:4,0:10,1:356,0:30,1:4,0:10,1:365,0:21,1:4,0:10,1:374,0:12,1:4,0:10,1:383,0:3,1:4,0:10,1:391,0:9,1:392,0:8,1:393,0:7,1:394,0:6,1:394,0:6,1:394,0:6,1:393,0:7,1:393,0:7,1:148,0:45,1:4,0:47,1:149,0:7,1:148,0:44,1:6,0:46,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:43,1:8,0:45,1:149,0:7,1:148,0:44,1:6,0:46,1:148,0:9,1:147,0:45,1:4,0:47,1:148,0:9,1:147,0:45,1:4,0:47,1:148,0:10,1:146,0:45,1:4,0:47,1:147,0:12,1:145,0:45,1:4,0:47,1:147,0:13,1:144,0:45,1:4,0:48,1:145,0:14,1:144,0:45,1:4,0:48,1:145,0:15,1:142,0:46,1:4,0:49,1:143,0:17,1:141,0:46,1:4,0:51,1:141,0:18,1:139,0:47,1:4,0:54,1:137,0:20,1:137,0:48,1:4,0:60,1:130,0:23,1:134,0:49,1:4,0:67,1:123,0:24,1:131,0:51,1:4,0:73,1:116,0:27,1:118,0:62,1:4,0:80,1:108,0:30,1:101,0:77,1:4,0:88,1:99,0:33,1:81,0:95,1:4,0:95,1:91,0:38,1:52,0:120,1:4,0:103,1:82,0:179,1:68,0:80,1:71,0:178,1:74,0:85,1:62,0:178,1:76,0:94,1:50,0:179,1:78,0:103,1:38,0:180,1:5,0:1,1:74,0:113,1:24,0:182,1:7,0:1,1:74,0:124,1:8,0:185,1:9,0:1,1:74,0:315,1:11,0:1,1:74,0:314,1:12,0:1,1:73,0:314,1:13,0:1,1:72,0:313,1:15,0:1,1:72,0:312,1:16,0:1,1:71,0:312,1:17,0:1,1:70,0:312,1:88,0:312,1:88,0:312,1:88,0:313,1:86,0:314,1:86,0:314,1:86,0:315,1:84,0:317,1:82,0:319,1:80,0:321,1:78,0:323,1:76,0:325,1:74,0:329,1:68,0:27383,1:10,0:358,1:10,0:20,1:14,0:354,1:14,0:16,1:18,0:350,1:18,0:13,1:20,0:348,1:20,0:11,1:22,0:346,1:22,0:9,1:24,0:344,1:24,0:7,1:26,0:342,1:26,0:6,1:26,0:342,1:26,0:5,1:28,0:340,1:28,0:4,1:28,0:340,1:28,0:3,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:2,1:30,0:338,1:30,0:3,1:28,0:340,1:28,0:4,1:28,0:68,1:18,0:254,1:28,0:5,1:26,0:62,1:32,0:248,1:26,0:6,1:26,0:58,1:40,0:244,1:26,0:7,1:24,0:55,1:48,0:241,1:24,0:9,1:22,0:53,1:54,0:239,1:22,0:11,1:20,0:51,1:60,0:237,1:20,0:13,1:18,0:50,1:64,0:236,1:18,0:16,1:14,0:50,1:68,0:236,1:14,0:20,1:10,0:50,1:72,0:236,1:10,0:80,1:32,0:12,1:32,0:322,1:26,0:28,1:26,0:318,1:24,0:36,1:24,0:315,1:21,0:44,1:21,0:312,1:20,0:50,1:20,0:309,1:19,0:54,1:19,0:306,1:18,0:60,1:18,0:303,1:17,0:64,1:17,0:301,1:16,0:68,1:16,0:299,1:15,0:72,1:15,0:296,1:16,0:29,1:11,0:34,1:16,0:293,1:15,0:28,1:17,0:33,1:15,0:291,1:15,0:26,1:23,0:31,1:15,0:289,1:14,0:26,1:27,0:31,1:14,0:287,1:14,0:25,1:31,0:30,1:14,0:285,1:14,0:25,1:33,0:30,1:14,0:58,1:17,0:208,1:13,0:26,1:35,0:31,1:13,0:19,1:56,0:206,1:13,0:26,1:38,0:30,1:88,0:205,1:12,0:26,1:41,0:29,1:88,0:203,1:12,0:26,1:45,0:27,1:87,0:202,1:12,0:25,1:49,0:26,1:86,0:201,1:12,0:25,1:51,0:26,1:85,0:200,1:12,0:24,1:55,0:25,1:84,0:200,1:11,0:23,1:59,0:24,1:83,0:199,1:12,0:22,1:61,0:15,1:2,0:6,1:83,0:198,1:12,0:22,1:63,0:12,1:6,0:5,1:82,0:198,1:11,0:21,1:67,0:9,1:8,0:5,1:14,0:1,1:66,0:197,1:11,0:21,1:69,0:7,1:10,0:5,1:14,0:1,1:65,0:197,1:11,0:20,1:71,0:6,1:10,0:5,1:15,0:1,1:64,0:196,1:11,0:20,1:73,0:4,1:12,0:5,1:15,0:1,1:63,0:195,1:11,0:20,1:75,0:3,1:12,0:6,1:15,0:1,1:62,0:195,1:11,0:19,1:64,0:1,1:12,0:3,1:10,0:7,1:16,0:1,1:61,0:194,1:11,0:19,1:65,0:2,1:12,0:1,1:11,0:7,1:78,0:194,1:11,0:19,1:66,0:3,1:21,0:8,1:78,0:193,1:11,0:19,1:67,0:4,1:19,0:9,1:78,0:193,1:11,0:18,1:10,0:1,1:57,0:5,1:12,0:2,1:2,0:11,1:78,0:188,1:15,0:18,1:10,0:2,1:57,0:6,1:10,0:16,1:78,0:120,1:6,0:60,1:17,0:18,1:10,0:2,1:57,0:6,1:10,0:16,1:78,0:118,1:10,0:56,1:18,0:18,1:10,0:3,1:57,0:7,1:10,0:15,1:78,0:116,1:14,0:53,1:19,0:17,1:10,0:4,1:57,0:5,1:13,0:14,1:78,0:114,1:17,0:51,1:20,0:17,1:10,0:4,1:57,0:4,1:14,0:14,1:78,0:112,1:20,0:49,1:24,0:13,1:10,0:5,1:57,0:3,1:16,0:13,1:78,0:109,1:24,0:47,1:354,0:45,1:356,0:42,1:360,0:38,1:364,0:33,1:370,0:26,1:378,0:18,1:386,0:10,1:394,0:2,1:30800", "live": { "frames": [{ "id": "rpm", "slot": "rpm", "key": "rpm", "x": 299, "y": 222, "w": 10, "h": 8, "n": 51, "sy": 0 }, { "id": "fuel", "slot": "fuel", "key": "fuel", "x": 336, "y": 222, "w": 10, "h": 8, "n": 51, "sy": 8 }, { "id": "cooling", "slot": "cooling", "key": "cooling", "x": 299, "y": 247, "w": 10, "h": 8, "n": 51, "sy": 16 }, { "id": "power", "slot": "power", "key": "core", "x": 336, "y": 247, "w": 10, "h": 8, "n": 51, "sy": 24 }, { "id": "heading", "slot": "nav", "key": "heading", "x": 130, "y": 196, "w": 32, "h": 32, "n": 96, "sy": 32, "h0": -0.55 }, { "id": "mine", "slot": "mining", "key": "mining", "x": 271, "y": 245, "w": 3, "h": 3, "n": 3, "sy": 64 }, { "id": "pause", "slot": "switches", "key": "pause", "x": 301, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 67 }, { "id": "refit", "slot": "switches", "key": "refit", "x": 324, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 69 }, { "id": "repair", "slot": "switches", "key": "repair", "x": 349, "y": 279, "w": 2, "h": 2, "n": 3, "sy": 71 }, { "id": "gun", "slot": "weapons", "key": "gun", "x": 393, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 73 }, { "id": "beam", "slot": "weapons", "key": "beam", "x": 397, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 75 }, { "id": "msl", "slot": "weapons", "key": "msl", "x": 401, "y": 227, "w": 2, "h": 2, "n": 3, "sy": 77 }, { "id": "arm", "slot": "weapons", "key": "arm", "x": 383, "y": 263, "w": 3, "h": 3, "n": 3, "sy": 79 }, { "id": "caution-fire", "slot": "caution", "key": "FIRE", "x": 189, "y": 5, "w": 24, "h": 8, "n": 3, "sy": 82 }, { "id": "caution-breach", "slot": "caution", "key": "BREACH", "x": 214, "y": 5, "w": 28, "h": 8, "n": 3, "sy": 90 }, { "id": "caution-hull", "slot": "caution", "key": "HULL", "x": 243, "y": 5, "w": 24, "h": 8, "n": 3, "sy": 98 }, { "id": "caution-air", "slot": "caution", "key": "AIR", "x": 268, "y": 5, "w": 16, "h": 8, "n": 3, "sy": 106 }, { "id": "caution-engine", "slot": "caution", "key": "ENGINE", "x": 189, "y": 14, "w": 24, "h": 8, "n": 3, "sy": 114 }, { "id": "caution-weapons", "slot": "caution", "key": "WEAPONS", "x": 214, "y": 14, "w": 28, "h": 8, "n": 3, "sy": 122 }, { "id": "caution-police", "slot": "caution", "key": "POLICE", "x": 243, "y": 14, "w": 24, "h": 8, "n": 3, "sy": 130 }, { "id": "caution-lock", "slot": "caution", "key": "LOCK", "x": 268, "y": 14, "w": 16, "h": 8, "n": 3, "sy": 138 }, { "id": "switch-master", "key": "master", "x": 223, "y": 276, "w": 4, "h": 12, "n": 3, "sy": 146 }, { "id": "switch-wipe", "key": "wipe", "x": 244, "y": 276, "w": 4, "h": 12, "n": 3, "sy": 158 }, { "id": "switch-pause", "key": "pause", "x": 294, "y": 276, "w": 4, "h": 12, "n": 3, "sy": 170 }, { "id": "switch-refit", "key": "refit", "x": 317, "y": 276, "w": 4, "h": 12, "n": 3, "sy": 182 }, { "id": "switch-repair", "key": "repair", "x": 342, "y": 276, "w": 4, "h": 12, "n": 3, "sy": 194 }, { "id": "lamp-knob", "key": "lamp", "x": 261, "y": 276, "w": 8, "h": 10, "n": 2, "sy": 206 }, { "id": "key", "key": "masterGuard", "x": 277, "y": 278, "w": 7, "h": 7, "n": 3, "sy": 216 }, { "id": "gear", "key": "throttle", "x": 168, "y": 243, "w": 18, "h": 5, "n": 4, "sy": 223 }, { "id": "selector", "key": "selector", "x": 379, "y": 243, "w": 4, "h": 10, "n": 4, "sy": 228 }, { "id": "switch-arm", "key": "arm", "x": 374, "y": 263, "w": 2, "h": 6, "n": 3, "sy": 238 }, { "id": "arm-guard", "key": "armGuard", "x": 371, "y": 254, "w": 9, "h": 9, "n": 3, "sy": 244 }, { "id": "visor-left", "key": "visorL", "x": 37, "y": 0, "w": 151, "h": 49, "n": 3, "sy": 253, "layer": "top" }, { "id": "visor-right", "key": "visorR", "x": 284, "y": 0, "w": 150, "h": 55, "n": 3, "sy": 302, "layer": "top" }, { "id": "shifter", "key": "throttle", "x": 149, "y": 192, "w": 60, "h": 52, "n": 13, "sy": 357, "layer": "top" }, { "id": "wheel", "key": "stick", "x": 72, "y": 164, "w": 154, "h": 136, "n": 41, "sy": 409, "layer": "top" }, { "id": "wipers", "key": "wipe", "x": 131, "y": 92, "w": 266, "h": 117, "n": 21, "sy": 545, "layer": "out" }], "screens": [{ "id": "radar", "slot": "radar", "x": 213, "y": 197, "w": 64, "h": 44, "mask": "0:4,1:56,0:6,1:60,0:3,1:3,0:1,1:58,0:2,1:4,0:1,1:57,0:1,1:6,0:1,1:64,0:1,1:64,0:1,1:64,0:1,1:2102,0:1,1:62,0:2,1:62,0:3,1:60,0:6,1:56,0:4" }, { "id": "target", "slot": "target", "x": 46, "y": 147, "w": 22, "h": 22, "mask": "0:8,1:6,0:13,1:12,0:9,1:14,0:7,1:1,0:1,1:14,0:5,1:3,0:1,1:14,0:3,1:5,0:1,1:14,0:2,1:6,0:1,1:13,0:2,1:7,0:1,1:12,0:1,1:132,0:1,1:20,0:2,1:20,0:2,1:20,0:3,1:18,0:5,1:16,0:7,1:14,0:9,1:12,0:13,1:6,0:8" }, { "id": "ownship", "slot": "ownship", "x": 414, "y": 147, "w": 22, "h": 22, "mask": "0:8,1:6,0:13,1:12,0:9,1:14,0:7,1:1,0:1,1:14,0:5,1:3,0:1,1:14,0:3,1:5,0:1,1:14,0:2,1:6,0:1,1:13,0:2,1:7,0:1,1:12,0:1,1:132,0:1,1:20,0:2,1:20,0:2,1:20,0:3,1:18,0:5,1:16,0:7,1:14,0:9,1:12,0:13,1:6,0:8" }, { "id": "weapons", "slot": "weapons", "x": 372, "y": 227, "w": 18, "h": 5, "mask": "1:90" }], "lid": { "x": 0, "y": 0, "w": 1, "h": 1 }, "controls": [{ "id": "masterGuard", "kind": "guard", "x": 275, "y": 277, "w": 10, "h": 19 }, { "id": "master", "kind": "toggle", "x": 220, "y": 275, "w": 10, "h": 14 }, { "id": "wipe", "kind": "toggle", "x": 241, "y": 275, "w": 10, "h": 14 }, { "id": "lamp", "kind": "toggle", "x": 260, "y": 275, "w": 10, "h": 12 }, { "id": "pause", "kind": "toggle", "x": 291, "y": 275, "w": 10, "h": 14 }, { "id": "refit", "kind": "toggle", "x": 314, "y": 275, "w": 10, "h": 14 }, { "id": "repair", "kind": "toggle", "x": 339, "y": 275, "w": 10, "h": 14 }, { "id": "range", "kind": "knob", "x": 229, "y": 253, "w": 36, "h": 9, "n": 2 }, { "id": "selector", "kind": "knob", "x": 369, "y": 240, "w": 14, "h": 13, "n": 4 }, { "id": "armGuard", "kind": "guard", "x": 370, "y": 254, "w": 11, "h": 7 }, { "id": "arm", "kind": "toggle", "x": 370, "y": 261, "w": 11, "h": 9 }, { "id": "throttle", "kind": "lever", "x": 149, "y": 192, "w": 60, "h": 52, "n": 4, "notchY": [198, 203, 209, 216], "notch": [[189, 198], [194, 203], [198, 209], [202, 216]] }, { "id": "stick", "kind": "stick", "x": 73, "y": 165, "w": 150, "h": 136, "cx": 148, "cy": 233 }, { "id": "visorL", "kind": "toggle", "x": 39, "y": 10, "w": 148, "h": 36 }, { "id": "visorR", "kind": "toggle", "x": 286, "y": 12, "w": 146, "h": 36 }], "defaults": { "masterGuard": 1, "selector": 0, "throttle": 1, "visorL": 1, "visorR": 1 }, "wipers": { "pivots": [[120, 203], [247, 203]], "max": 1.6580627893946132, "reach": [18, 110], "drop": 14 } } } };
  var ART = { "cockpit1": { "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "cockpit4": { "wide": { "on": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAtAAAAEsCAMAAADdMXRRAAAAdVBMVEUAAAAFBQYLCQoNDQ0RDhERERIZGhsaGBoeHh4hISEpJiYqIBwsEhMsKiksejovLy86NTNERERMRkJWRDtYWFhcVlBq2HpvWVFxaGV2KCOBaWKYhXuakpCgKBjEPzTIhBrJua3/UED/cFj/tqf/6aj///////8AVcN9AAAAJ3RSTlMA////////////////////////////////////////////////DhaN9aJyAAA+eElEQVR42u1di2KjOLI1dkhIuz2Mt73rDJ7tcXbv7P9/4gU9S1KVVICkxHTwZDrxA4N0dDg6qip2DdieW+fx+trsm/2z2l5fX0/Tm/bJbXpL07YteK/cv9nXs93pqXHfNn5uP3+bvqwVmziPcTuNR9/ovbbh+5GtITfv/MQ3vDa8I0N+0i0ovyD8XmJDTyc4Etsepo1sqy1s9tbrvhExYSeLvmgkLmR/6MZmtIT4ZAP2Ne7NxanTcTvbafIBG258b2vOXmJaHFr6SMS+wrNtkLOVuwRvm/rCnLv3E4X09EFwwA6iE5id14/iC15fm32hze6fagesPVJoh3jW7aPbLAVn9PsxzkI72KKrkZzFaXT5nlcffhOC3W4z+5WAvt0aBNP+fvdgpyc9Mk5tAuHeK3Kskafs0HSMFGh6dUna3W1uwD2XBDRG0NmO3bZO0HRpnncuikm6Oil8GG7WOKPwKzF7aiXCADePuHtFcOaiubnddtfr7QZATWMa0L46ymlgjxwOf15ZEGdAOrYJVMd+EJLOBwbTGPo8S2ze3lGObJaegh3s8XZkdASnWwE7Q57W8H31MTTpHwJxGJoBmG+363UE9LRxML0H+ugEx0sDNUqgwy3CG7unhtJZM9RbbNPXFBTR6/E27lZfAktsez0HWLshp7736LmdTc3EdRhB8wn0OcSv9/CON4o1gpkbAeZpU4BmYNonamLUOHiRR+yOP43wCE2f2iywM12XGW+T1JIkOnZPcH5rf17FaLHflHFz6DnDUDm10akR1j7eHI4ETxRkJJoloAeIaV9Ro3POfWzsxADuzEzD+fCkk0QrIBB8bmc/VO+d2ufMj+k8BEVn37M87mnX9pty7nkvm3nBZ7EBIvqJ6EeUgRlIAdw8ORpJNN8gmh2GRogaY2pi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", "off": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAtAAAAEsCAMAAADdMXRRAAAAbFBMVEUAAAAFBw8ICRIICxMKCxYKDRYOEBsOERsQEx0RFB4UFiEVDRcVFBwVGCMXGyYbHSkgJDIjJTEjKTonJC0oLT0qLTkyLjkyNUU1FyA5NUNDQlFDRVpESF1KTmNWY31XWm1sdpN6h6b////////M4Ub+AAAAJHRSTlMA////////////////////////////////////////////DhYh1dRUAAA8pklEQVR42u19i2LjtpKsKJk2PSMxOjuKHMm5q03O///jJfFsAN1AgwRgm2Mqzth6UCRQKBYK3c1dB7aX3nm8vnb7bv+ittfX19P8pn1ym9/S9X0P3iv3b/b1Ynd66ty3TZ/b52/zl/ViE+cxbafp6Du91z58P7J15Oadn/iG1453ZMhPugXlF4TfS2zo6QRHYtvDtJFttYXN3nvdNyEm7GTRF53EhewP3diMlhCf7MC+pr25OHU6bmc7TT5gw03v7c3ZS0yLQ0sfidhXeLYdcrZyl+Btc1+Yc/d+opCePwgO2EF0ArN5/Si+4PW121fa7P6pdsDaI4V2iGfdPrrNUnBGvx/jLLSDLbo6yVmcRpfvefXhNyPY7TazXwno+71DMO3vdw92etIj49QnEO69IscaecoOTcdIgaZXl6Td3ZYG3EtNQGMEXezYbesETZfmeeeimKSrk8KH4WaNMwq/ErOnXiIMcPOEu1cEZy6au/t9d73e7wDUNKYB7aujnAf2xOHw55UFcQakY5tAdewHIelyYDCNoc+zxubtHeXIbukp2MEeb0dGR3C6FbAz5GkN31cfQ7P+IRCHoRmA+X6/XidAzxsH03ugj05wvHRQowQ63CK8s3vqKJ2Vod5im76moIhej7dpt/oSWGPb6znA2g059b1Hz302NRPXYQTNJ9DnEL/ewzveKNYIZu4EmOdNAZqBaZ+oiVHj4EUesTv+NMIjNH3qi8DOdF1hvM1SS5Lo1D3B+a39eRWjxX5Twc2h5wJD5dRHp0ZY+3hzOBI8UZCRaJaAvkFM+4oanXPuY2MnBnBnZhrOh2edJFoBgeBLn/1QvXfqXwo/5vMQFF18z/K4513bbyq5571s5gWfxQaI6CeiH1EGZiAFcPPsaCTRfIdodhgaIWqMqYkh1C0SoujILsFzp/mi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" } }, "cockpit5": { "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "cockpit6": { "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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" } }, "car": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "out": "data:image/png;base64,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", "front": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAAEsCAYAAAAb/mBaAAAABmJLR0QA/wD/AP+gvaeTAAAgAElEQVR4nO3df3BV12En8K+EkIx+PQuJh4QMwYB2wTXBRN4M3tSQ1nFpQwc66aYTSt0Qm/G2tTspZaYe00w79aR40xkHZwLeTgYwW5c6U0pmzBontte7/llI1go4eIxbIscLVgQPARYCYYTN2z8e5+rc8879/fu+72dG8/R+3Xver/O959xzzwWIiIiIiIiIakFd0gUgikJTc2c56TKQN1fGz7I+oprCLzzlTlNzZ3ndfZuTLgZ5tGfnFoYw1RR+2SlX1PD9/pOPJlgacuMrX3vY+J8hTLWkIekCEEXFKnzHL45EWsE3t3aVo15HEusMYx3NrV1Vuwa+/+SjphAmqhX1SReAKAps+WYLPy+qRQxgIiKiBDCAiYiIEsAAJiIiSgADmIiIKAEMYCIiogQwgImIiBLA44Cp5uiORc3iOpJYZxKviyivGMCUO6+9/Jzt/VmYsCKN64xqIg7B6XMjyht2QRMRESWAAUxERJQABjAREVECGMBEREQJYAATERElgAFMRESUAAYwERFRAngcMOVS781LMPSLt7T35XXCiiy/rt6bl0SxWKJUYwuYcouVejbwc6JaFetsPURxaGruLM+Zf1vSxSCPTgwewZXxs6yTqGbwy0651NTcyTmLM4bhS7WGX3iilFM3JhhURPnAHzJRijU1d5bX3bfZdNuenVsYwkQ5wB8xUUrpwldgCBNlH0dBE2XAnp1bsGfnlqSLQUQh4nHARCn27jtv2V4nouxiABNlQP8dq5IuAhGFjPuQiFKsqbmzrIbvwMED3P9LREQUtabmzvK9f/pYuW/xXWUe30yUHxyERURElAAGMBERUQIYwERERAlgABMRESWAAUxERJQABjAREVECGMBEREQJYAATERElgAFMRESUAAYwERFRAhjARERECWAAExERJYABTERElAAGMBERUQIYwERERAloSLoARGmXtnPwJl2eK+Nn65JcP1Fe8IdEpCGH3Lr7NidZlNTZs3OL8T/DmMg//niIFE3NnWWGrjt7dm5hCBP5xB8OkYTh6x1DmMgf/miIrmtq7iyvXLPBdNsz//Tf+tt7+wbE9d/5nY3Y+z+2VD1X+PJXN9veHzV5/WGWZWphmvH/r6343ar7n39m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", "live": { "on": "data:image/png;base64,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" }, "lid": { "on": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAABmJLR0QA/wD/AP+gvaeTAAAAC0lEQVQImWNgAAIAAAUAAWJVMogAAAAASUVORK5CYII=", "off": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAABmJLR0QA/wD/AP+gvaeTAAAAC0lEQVQImWNgAAIAAAUAAWJVMogAAAAASUVORK5CYII=" } }, "wide": { "on": "data:image/png;base64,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", "off": "data:image/png;base64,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", "out": "data:image/png;base64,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" } } };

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
  var skew = null;
  var textWidth = (s) => s.length ? s.length * 4 - 1 : 0;
  function glyphs(s, x, y, put2, sc = 1) {
    for (let k = 0; k < s.length; k++) {
      const g = FONT[s[k].toUpperCase()];
      if (!g) continue;
      const x0 = x + k * 4 * sc, down = skew ? skew(x0) : 0;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === "1") for (let b = 0; b < sc; b++) for (let a = 0; a < sc; a++) {
        const X = x0 + i * sc + a;
        put2(X, y + j * sc + b + (skew ? down - skew(X) : 0));
      }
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
    let arms = null;
    const armNames = () => ["GUN", "BEAM", "MSL", "ALL"].map((d, i) => arms && arms[i] || d);
    function setArms(list) {
      const was = armNames().join();
      arms = list && list.some(Boolean) ? list.slice(0, 3) : null;
      return armNames().join() !== was;
    }
    const sprite2 = (w, h, fn, only) => {
      const P = painter(w, h, null);
      fn(P);
      return toCanvases(env, P, only);
    };
    function slab2(P, x0, y0, w, h, R, o = {}) {
      const r = Math.max(0, (o.r ?? 3) + (o.r === 0 ? 0 : st.soft || 0)), bev = o.bev ?? 2, sd = o.sd || sdBox(x0, y0, w, h, r), sh = o.shadow ?? 3, fa = o.fa ?? 2, fb = o.fb ?? 4, t0 = o.t0 ?? 0.8, t1 = o.t1 ?? 0.25;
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
      const ring3 = o.ring ?? 3;
      for (let y = y0 - ring3; y < y0 + h + ring3; y++) for (let x = x0 - ring3; x < x0 + w + ring3; x++) {
        const cx = x + 0.5, cy = y + 0.5, s = sd(cx, cy);
        if (s <= 0) {
          P.set(x, y, glass(x, y, -s), 2);
          continue;
        }
        if (s < 1) P.set(x, y, R[0]);
        else if (s < ring3) {
          const g = grad(sd, cx, cy), k = step3(-(g[0] * LV[0] + g[1] * LV[1]));
          P.set(x, y, [R[1], R[3], R[5]][k], 1, k);
        }
      }
    }
    function ring2(P, cx, cy, r0, r1, R, o = {}) {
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
      if (st.toggle === "rocker") {
        const w2 = 7, h2 = big ? 14 : 10, ox2 = 3, oy2 = h2 >> 1, n2 = 5, S2 = st.S, half = h2 - 2 >> 1, lit = rgb(LAMP[st.lamp][1]);
        const strip2 = sprite2(w2 * n2, h2, (P) => {
          for (let f = 0; f < n2; f++) {
            const t = f / (n2 - 1), x0 = f * w2 + 1;
            for (let j = 0; j < h2 - 2; j++) for (let i = 0; i < 5; i++) {
              const top = j < half, edge = i === 0 || i === 4 || j === 0 || j === h2 - 3, out = t === 0.5 ? null : top !== t > 0.5;
              P.set(x0 + i, 1 + j, edge ? S2[0] : out === null ? S2[4] : out ? j === 1 || j === half ? S2[6] : S2[5] : S2[2]);
            }
            if (t > 0.5) {
              P.set(x0 + 2, 1 + (half >> 1), lit);
              P.set(x0 + 2, 2 + (half >> 1), lit);
            }
            for (let j = 2; j < h2; j++) P.set(x0 + 5, j, 328710);
          }
        });
        return { ...strip2, w: w2, h: h2, ox: ox2, oy: oy2, n: n2 };
      }
      if (st.toggle === "push") {
        const w2 = 7, h2 = big ? 10 : 8, ox2 = 3, oy2 = h2 >> 1, n2 = 5, S2 = st.S, L2 = LAMP[st.lamp].map(rgb);
        const strip2 = sprite2(w2 * n2, h2, (P) => {
          for (let f = 0; f < n2; f++) {
            const t = f / (n2 - 1), x0 = f * w2 + 1, dy = t > 0.5 ? 1 : 0, ch = h2 - 4;
            for (let j = 0; j < ch; j++) for (let i = 0; i < 5; i++) {
              const edge = i === 0 || i === 4 || j === 0 || j === ch - 1;
              P.set(x0 + i, 1 + dy + j, edge ? S2[0] : t > 0.5 ? j === 1 && i === 1 ? L2[2] : L2[1] : j === 1 ? S2[6] : i === 3 ? S2[3] : S2[5]);
            }
            if (!dy) for (let i = 0; i < 5; i++) {
              P.set(x0 + i, 1 + ch, S2[1]);
              P.set(x0 + i + 1, 2 + ch, 328710);
            }
          }
        });
        return { ...strip2, w: w2, h: h2, ox: ox2, oy: oy2, n: n2 };
      }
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
    function stickSprites(w, h, base, curve) {
      const n = 9, S = st.S, R = st.knobR;
      const strip = sprite2(w * n, h, (P) => {
        for (let f = 0; f < n; f++) {
          const lean = f / (n - 1) * 2 - 1, ox = f * w, bx = w / 2, tx = w / 2 + lean * 6, ty = 15;
          for (let y = ty; y <= base; y++) {
            const t = (y - ty) / (base - ty), x = Math.round(tx + (bx - tx) * t + (curve ? Math.sin(t * Math.PI) * 4 : 0));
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
    function wheelSprites(kind, w, h) {
      const n = 9, S = st.S, R = st.knobR, F = st.FR, cx = w / 2, hubY = Math.round(h * (kind === "yoke" ? 0.4 : 0.47)), RM = Math.min(cx - 1.5, hubY - 1.5), turn = kind === "wheel" ? 1.1 : kind === "helm" ? 0.8 : 0.55;
      const seg = (px, py, ax, ay, bx, by) => {
        const vx = bx - ax, vy = by - ay, t = clamp01(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1));
        return Math.hypot(px - ax - vx * t, py - ay - vy * t);
      };
      const strip = sprite2(w * n, h, (P) => {
        for (let f = 0; f < n; f++) {
          const a = (f / (n - 1) * 2 - 1) * turn, ca = Math.cos(a), sa = Math.sin(a), ox = f * w;
          for (let y = hubY; y < h; y++) [S[6], S[4], S[2], S[0]].forEach((c, i) => P.set(ox + cx - 2 + i, y, c));
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const px = x + 0.5 - cx, py = y + 0.5 - hubY, d = Math.hypot(px, py), lit = (px * LV[0] + py * LV[1]) / RM;
            const rx = px * ca + py * sa, ry = -px * sa + py * ca;
            let c = -1;
            if (kind === "wheel") {
              const rim = Math.abs(d - (RM - 2.2));
              for (const k of [Math.PI / 2, Math.PI / 2 + 2.2, Math.PI / 2 - 2.2]) {
                const e = seg(px, py, 0, 0, Math.cos(a + k) * (RM - 3), Math.sin(a + k) * (RM - 3));
                if (e < 1.7) c = e > 1 ? S[1] : pick(S.slice(3, 7), 0.5 + lit, x, y);
              }
              if (rim <= 2.2) c = rim > 1.4 ? R[0] : pick(R.slice(1, 6), 0.45 + 0.8 * lit, x, y);
            } else if (kind === "helm") {
              const Rr = RM * 0.66, rim = Math.abs(d - Rr), th = Math.atan2(ry, rx), near = Math.abs((th / (Math.PI / 4) % 1 + 1.5) % 1 - 0.5) * (Math.PI / 4) * d;
              if (d > 3 && d < RM && near < (d > Rr + 2 ? 1.6 : 1)) c = d > RM - 1 || near > (d > Rr + 2 ? 0.9 : 0.6) ? F[1] : pick(F.slice(3, 7), 0.5 + lit, x, y);
              if (rim <= 1.9) c = rim > 1.1 ? F[0] : pick(F.slice(2, 7), 0.5 + 0.8 * lit, x, y);
            } else {
              const Rw = RM - 2, bar = seg(rx, ry, -Rw, 0, Rw, 0), grip = Math.min(seg(rx, ry, -Rw, 1, -Rw, -Rw * 0.75), seg(rx, ry, Rw, 1, Rw, -Rw * 0.75));
              if (bar < 1.8) c = bar > 1 ? S[1] : pick(S.slice(3, 7), 0.5 + lit, x, y);
              if (grip < 2.6) c = grip > 1.7 ? R[0] : pick(R.slice(1, 6), 0.45 + 0.8 * lit, x, y);
            }
            if (d < 4.6) c = d > 3.7 ? S[0] : pick(S.slice(2, 7), 0.5 + 0.9 * ((px * LV[0] + py * LV[1]) / 4.6), x, y);
            if (c >= 0) P.set(ox + x, y, c);
          }
        }
      });
      return { ...strip, w, h, n, hubY };
    }
    function quadHandle() {
      const S = st.S, R = st.knobR;
      return sprite2(19, 10, (P) => {
        for (const x0 of [0, 12]) {
          for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) {
            if ((i === 0 || i === 5) && (j === 0 || j === 5)) continue;
            const e = i === 0 || i === 5 || j === 0 || j === 5;
            P.set(x0 + i, j, e ? R[0] : j === 1 ? R[6] : i < 3 ? R[5] : R[3]);
          }
          for (let j = 6; j < 10; j++) {
            P.set(x0 + 2, j, S[5]);
            P.set(x0 + 3, j, S[2]);
          }
        }
        for (let i = 6; i < 12; i++) {
          P.set(i, 2, S[5]);
          P.set(i, 3, S[2]);
        }
        for (let i = 1; i < 18; i++) if (P.get(i, 6) < 0) P.set(i + 1, 6, 328710);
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
    const at2 = (s, dx, dy) => [s.x + dx, s.y + dy];
    function blank(P, s) {
      const R = st.body;
      slab2(P, s.x, s.y, s.w, s.h, R, { r: 3, fa: 1, fb: 3, t0: 0.6, t1: 0.2 });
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
      slab2(P, s.x, s.y, s.w, s.h + 6, R, { r: 4, fa: 1, fb: 4, t0: 0.85, t1: 0.15 });
      for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 5, st.FR[4]);
      for (let x = s.x + 4; x < s.x + s.w - 4; x++) P.set(x, s.y + 6, st.FR[1]);
      if (st.rivets) for (let x = s.x + 10; x < s.x + s.w - 8; x += 10) rivet(P, x, s.y + 10);
      const foot = st.name === "luxury" ? [16178320, 11569208, 5914648] : st.name === "civilian" ? [15659766, 10134190, 3817288] : null;
      if (opts.foot !== false && !s.slope) for (let x = s.x + 6; x < s.x + s.w - 6; x++) for (let k = 0; k < 3; k++) {
        const y = 296 + k;
        P.set(x, y, foot ? foot[k] : (x + y >> 1) % 2 ? st.name === "military" ? 10493976 : 15249440 : st.H[0]);
      }
      return null;
    };
    B.grille = (P, s) => {
      const R = st.body;
      slab2(P, s.x, s.y, s.w, s.h, R, { r: 3 });
      for (let y = s.y + 8; y < s.y + s.h - 6; y += 4) for (let x = s.x + 6; x < s.x + s.w - 6; x++) {
        P.set(x, y, R[0]);
        P.set(x, y + 1, R[5]);
      }
      bolt(P, s.x + 4, s.y + 4);
      bolt(P, s.x + s.w - 5, s.y + 4);
      return null;
    };
    B.breakers = (P, s) => {
      const R = st.body, K = st.knobR;
      slab2(P, s.x, s.y, s.w, s.h, R, { r: 3 });
      for (let j = 0, y = s.y + 6; y + 8 < s.y + s.h - 3; y += 11, j++) {
        for (let x = s.x + 5; x < s.x + s.w - 5; x++) P.set(x, y + 8, R[1]);
        for (let i = 0, x = s.x + 6; x + 4 < s.x + s.w - 4; x += 7, i++) {
          const trip = (i * 5 + j * 3) % 11 === 7;
          for (let b = 0; b < 7; b++) for (let a = 0; a < 4; a++) P.set(x + a, y + b, a === 0 || b === 0 ? R[0] : 526603);
          for (let b = 0; b < 3; b++) for (let a = 1; a < 4; a++) P.set(x + a, y + (trip ? 4 : 1) + b, trip ? b === 0 ? 16740440 : 10496024 : K[b === 0 ? 6 : b === 1 ? 4 : 2]);
        }
      }
      return null;
    };
    B.mfd = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, look = s.look || "keys", sx = x + (look === "side" && s.flip ? 18 : 7), sy = y + 6, sw = 68, sh = 46;
      slab2(P, x, y, w, h, R, { r: 4 });
      const sd = sdBox(sx, sy, sw, sh, 2);
      well(P, sd, sx, sy, sw, sh, R, deadGlass(sx, sy, sw, sh));
      glare(P, sx, sy, sw, sh, (a, b) => sd(a + 0.5, b + 0.5) <= 0);
      for (const [bx, by] of [[x + 3, y + 3], [x + w - 4, y + 3], [x + 3, y + h - 4], [x + w - 4, y + h - 4]]) bolt(P, bx, by);
      const pre = s.id === "target" ? "targetBtn" : "ownBtn";
      for (let k = 0; k < 5; k++) {
        const [bx, by, bw, bh] = look === "tab" ? [x + 9 + k * 13, y + 55, 11, 5] : look === "side" ? [s.flip ? x + 5 : x + 80, y + 5 + k * 10, 9, 8] : [x + 10 + k * 13, y + 57, 10, 8];
        slab2(P, bx, by, bw, bh, st.bez, { r: look === "tab" ? 1 : 2, bev: 1, shadow: look === "tab" ? 1 : 2, seam: false, wear: false, fa: 3, fb: 5 });
        if (look !== "tab") for (let i = 3; i < bw - 3; i++) P.set(bx + i, by + 4, st.bez[1]);
        o.ctl.push({ id: pre + k, kind: "button", x: bx, y: by, w: bw, h: bh });
      }
      if (st.hood) slab2(P, x - 1, y - 5, w + 2, 9, R, { r: 2, t0: 0.7, t1: 0.4 });
      const id = s.id === "target" ? "target" : "ownship";
      o.scr.push({ id, x: sx, y: sy, w: sw, h: sh });
      o.glass.push({ id, x: sx, y: sy, w: sw, h: sh, round: false });
      return { t: "mfd", cx: sx + sw / 2, cy: sy + sh / 2, rad: 30, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: id };
    };
    B.radar = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, r = (Math.min(w, h) >> 1) - 8, cx = x + (w >> 1), cy = y + (h >> 1);
      if (s.look === "port") {
        ring2(P, cx, cy, r, r + 7.5, st.FR);
        for (let q = 0; q < 8; q++) bolt(P, Math.round(cx + Math.cos(q * Math.PI / 4 + 0.39) * (r + 4)), Math.round(cy + Math.sin(q * Math.PI / 4 + 0.39) * (r + 4)));
      } else {
        slab2(P, x, y, w, h, R, { r: 7 });
        for (const [bx, by] of [[x + 5, y + 5], [x + w - 6, y + 5], [x + 5, y + h - 6], [x + w - 6, y + h - 6]]) bolt(P, bx, by);
        ring2(P, cx, cy, r, r + 5.5, st.bez);
      }
      const sd = sdCircle(cx, cy, r);
      for (let j = -r; j < r; j++) for (let i = -r; i < r; i++) {
        const X = cx + i, Y = cy + j;
        if (sd(X + 0.5, Y + 0.5) <= 0) P.set(X, Y, deadGlass(cx - r, cy - r, r * 2, r * 2)(X, Y), 2);
      }
      glare(P, cx - r, cy - r, r * 2, r * 2, (a, b) => sd(a + 0.5, b + 0.5) <= -1);
      if (s.look === "hood") slab2(P, cx - r - 6, cy - r - 8, r * 2 + 12, 9, R, { r: 3, t0: 0.7, t1: 0.4 });
      o.scr.push({ id: "radar", x: cx - r, y: cy - r, w: r * 2, h: r * 2, round: true });
      o.glass.push({ id: "radar", x: cx - r, y: cy - r, w: r * 2, h: r * 2, round: true });
      return { t: "radar", cx, cy, rad: r + 2, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0, scr: "radar" };
    };
    B.panel = (P, s) => {
      slab2(P, s.x, s.y, s.w, s.h, st.body, { r: 3, fa: 1, fb: 3, t0: 0.7, t1: 0.2 });
      if (s.w > 20 && s.h > 12) {
        bolt(P, s.x + 4, s.y + 4);
        bolt(P, s.x + s.w - 5, s.y + 4);
      }
      return null;
    };
    B.range = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, kx = x + 13, ky = y + 17;
      slab2(P, x, y, w, h, R, { r: 3 });
      labelC(P, L("long", "LONG"), kx, y + 3);
      labelC(P, L("short", "SHORT"), kx, y + 27);
      ring2(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
      P.set(kx, ky - 9, st.paintC);
      P.set(kx, ky + 8, st.paintC);
      o.ctl.push({ id: "range", kind: "knob", n: 2, x: x + 2, y: y + 2, w: w - 4, h: h - 4 });
      o.parts.push({ k: "knob", key: "range", x: kx, y: ky, spr: "knob6", ang: [90, -90] });
      return null;
    };
    B.stick = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, kind = st.steer || "stick", bx = x + (w >> 1);
      if (kind === "wheel" || kind === "helm" || kind === "yoke") {
        SPR.stick = wheelSprites(kind, w, h);
        const hy = y + SPR.stick.hubY;
        slab2(P, bx - 9, y + h - 8, 18, 8, R, { r: 2 });
        o.ctl.push({ id: "stick", kind: "stick", x: x + 2, y: y + 2, w: w - 4, h: h - 4, cx: bx, cy: hy });
        o.parts.push({ k: "stick", x, y });
        return { t: "stick", cx: bx, cy: hy, rad: 14, kg: () => false };
      }
      const by = y + h - 16;
      SPR.stick = stickSprites(w, h - 14, h - 16, kind === "cyclic");
      slab2(P, x, y + h - 30, w, 30, R, { r: 3 });
      for (let j = -7; j <= 7; j++) for (let i = -11; i <= 11; i++) {
        const d = Math.hypot(i / 11, j / 7);
        if (d > 1) continue;
        P.set(bx + i, by + j, d > 0.88 ? st.H[0] : Math.round(d * 6) & 1 ? st.H[2] : st.H[4]);
      }
      bolt(P, x + 3, y + h - 4);
      bolt(P, x + w - 4, y + h - 4);
      o.ctl.push({ id: "stick", kind: "stick", x: x + 2, y: y + 6, w: w - 4, h: h - 8, cx: bx, cy: by });
      o.parts.push({ k: "stick", x, y, base: by - y });
      return { t: "stick", cx: bx, cy: y + h - 26, rad: 14, kg: () => false };
    };
    B.switchbank = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s;
      slab2(P, x, y, w, h, R, { r: 3 });
      ["PAUSE", "REFIT", "REPAIR"].forEach((t, i) => {
        const id = t.toLowerCase(), col = id === "pause" ? "a" : id === "refit" ? "b" : "g", cx = s.v ? x + 11 : x + 14 + i * 26, ty = s.v ? y + i * 17 : y;
        if (s.v) label(P, L(id, t), x + 20, ty + 7);
        else labelC(P, L(id, t), cx, y + 10);
        for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(cx - 3 + k, ty + 6 + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]);
        lampSocket(P, cx + 3, ty + 4, col);
        o.ctl.push(s.v ? { id, kind: "toggle", x: x + 3, y: ty + 2, w: w - 6, h: 15 } : { id, kind: "toggle", x: x + 3 + i * 26, y: y + 2, w: 24, h: h - 4 });
        o.parts.push({ k: "toggle", key: id, x: cx - 3, y: ty + 6, spr: "tog" });
        o.parts.push({ k: "lamp", key: id, x: cx + 3, y: ty + 4, col });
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
      ring2(P, cx, cy, r + 0.3, r + 2.6, st.bez, { shadow: 1 });
      return { cx, cy, r };
    }
    B.power = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, v = s.v;
      slab2(P, x, y, w, h, R, { r: 3 });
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
      slab2(P, x, y, w, h, R, { r: 3 });
      ring2(P, bx, by, br, br + 2.6, st.bez, { shadow: 1 });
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
      slab2(P, x, y, w, h, R, { r: 3 });
      const cols = s.cols || 4;
      const decks = s.look === "decks", x0 = decks ? x + 40 : x;
      if (decks) deckBoard(P, x + 3, y + 3, o);
      for (let j = 0; j < 8 / cols; j++) for (let i = 0; i < cols; i++) {
        const tx = x0 + 3 + i * 29, ty = y + 3 + j * 10, t = CAUTIONS[j * cols + i];
        for (let b = -1; b <= 9; b++) for (let a = -1; a <= 28; a++) P.set(tx + a, ty + b, R[0]);
        for (let b = 0; b < 9; b++) for (let a = 0; a < 28; a++) P.set(tx + a, ty + b, b === 0 ? 2762274 : pick([920587, 1446671, 1972757], 0.55 - b / 18, tx + a, ty + b), 2);
        glyphs(t, tx + Math.round((28 - textWidth(t)) / 2), ty + 2, (a, b) => P.set(a, b, 6971474, 2));
        tiles.push({ t, x: tx, y: ty });
      }
      o.parts.push({ k: "caution", tiles });
      return { t: "caution", cx: x + w / 2, cy: y + h / 2, rad: 30, kg: (a, b) => a >= x + 3 && a < x + w - 3 && b >= y + 3 && b < y + h - 3 };
    };
    const DECKS = [["BRG", 9, 12], ["CRW", 2, 18], ["HGR", 0, 14], ["SUP", 2, 14]];
    function deckBoard(P, x, y, o) {
      const R = st.body, ink = st.PH;
      DECKS.forEach(([name, a, b], j) => {
        const ty = y + j * 10;
        for (let q = -1; q <= 9; q++) for (let i = -1; i <= 37; i++) P.set(x + i, ty + q, R[0]);
        for (let q = 0; q < 9; q++) for (let i = 0; i < 37; i++) P.set(x + i, ty + q, q === 0 ? 2762274 : pick([920587, 1446671, 1972757], 0.55 - q / 18, x + i, ty + q), 2);
        glyphs(name, x + 1, ty + 2, (u, v) => P.set(u, v, st.paintC, 2));
        for (let q = 2; q < 7; q++) for (let i = a; i < b; i++) {
          if (j === 1 && i >= 16 && (q < 3 + (i - 16) || q > 5 - (i - 16))) continue;
          P.set(x + 13 + i, ty + q, q === 2 ? ink[3] : j === 2 && i < 2 ? ink[3] : ink[2], 2);
        }
        lampSocket(P, x + 32, ty + 2, "g");
        o.parts.push({ k: "lamp", key: "deck" + j, x: x + 32, y: ty + 2, col: "w" });
      });
    }
    B.comms = (P, s, o) => {
      const R = st.body, K = st.knobR, { x, y, w, h } = s, cx = x + 13, cy = y + 15;
      slab2(P, x, y, w, h, R, { r: 3 });
      ring2(P, cx, cy, 7, 9.5, st.bez, { shadow: 1 });
      for (let j = -7; j < 7; j++) for (let i = -7; i < 7; i++) if (Math.hypot(i + 0.5, j + 0.5) <= 7) P.set(cx + i, cy + j, i + j & 1 || j % 2 ? 526603 : R[2], 2);
      const hx = x + 27, hy = y + 5;
      for (let j = 0; j < 9; j++) for (let i = 0; i < 23; i++) {
        const cup = i < 6 || i > 16, top = cup ? 0 : 2, bot = cup ? 8 : 6;
        if (j < top || j > bot) continue;
        if (cup && (j === 0 || j === 8) && (i === 0 || i === 5 || i === 17 || i === 22)) continue;
        const e = j === top || j === bot || i === 0 || i === 22 || cup && (i === 5 || i === 17) && (j < 2 || j > 6);
        P.set(hx + i, hy + j, e ? K[0] : j === top + 1 ? K[5] : j === bot - 1 ? K[2] : K[3]);
      }
      for (let i = 1; i < 24; i++) P.shadow(hx + i, hy + 9, st.H[0]);
      for (const i of [8, 14]) {
        P.set(hx + i, hy + 7, st.S[5]);
        P.set(hx + i, hy + 8, st.S[2]);
      }
      label(P, "COMMS", x + 24, y + h - 9);
      lampSocket(P, x + w - 8, y + h - 10, "g");
      o.parts.push({ k: "lamp", key: "comms", x: x + w - 8, y: y + h - 10, col: "w" });
      bolt(P, x + w - 4, y + 3);
      return null;
    };
    B.plot = (P, s) => {
      const R = st.body, ink = st.PH, { x, y, w, h } = s, gx = x + 4, gy = y + 4, gw = w - 8, gh = h - 8, sd = sdBox(gx, gy, gw, gh, 1);
      slab2(P, x, y, w, h, R, { r: 2 });
      well(P, sd, gx, gy, gw, gh, R, (a, b) => (a - gx) % 8 === 4 || (b - gy) % 8 === 4 ? ink[1] : pick([263430, mixc(ink[0], 263430, 0.4), ink[0]], 0.5 - (b - gy) / (gh * 2), a, b), { ring: 2 });
      for (let i = 3; i < gw - 3; i++) {
        const b = gy + 3 + Math.round(i / gw * 5 + Math.sin(i * 0.21) * 1.5);
        if (i % 3) P.set(gx + i, b, ink[2], 2);
      }
      for (const [a, b] of [[gx + 1, gy + 1], [gx + gw - 2, gy + 1]]) P.set(a, b, ink[3], 2);
      bolt(P, x + 3, y + h - 4);
      bolt(P, x + w - 4, y + h - 4);
      return null;
    };
    B.throttle = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, kind = st.throttle || "slot";
      slab2(P, x, y, w, h, R, { r: 3 });
      if (kind === "telegraph" || kind === "drives") {
        const board = kind === "drives", cx = board ? x + 22 : x + (w >> 1), cy = y + 22, face = rgb(st.face), ink = rgb(st.tick), ang = [135, 180, 225, 270];
        for (let j = -17; j <= 17; j++) for (let i = -17; i <= 17; i++) {
          const dd = Math.hypot(i + 0.5, j + 0.5);
          if (dd > 17) continue;
          const th = Math.atan2(j + 0.5, i + 0.5) * 180 / Math.PI;
          P.set(cx + i, cy + j, dd > 14 && ang.some((q) => Math.abs((th + 360) % 360 - q) < 4) ? ink : face, 2);
        }
        ["0", "S", "C", "F"].forEach((t, q) => {
          const a = ang[q] * Math.PI / 180;
          glyphs(t, Math.round(cx + Math.cos(a) * 10 - 1.5), Math.round(cy + Math.sin(a) * 10 - 2.5), (a2, b2) => P.set(a2, b2, ink, 2));
        });
        ring2(P, cx, cy, 17.3, 20, st.bez, { shadow: 1 });
        const d2 = dial(P, cx, y + h - 11, 6, -200, 20), notchY2 = ang.map((q) => Math.round(cy + Math.sin(q * Math.PI / 180) * 12));
        if (board) {
          const bx = x + 45, by = y + 5, bh = h - 20, sdb = sdBox(bx, by, 13, bh, 1);
          well(P, sdb, bx, by, 13, bh, R, (a, b) => (a - bx) % 3 === 0 || b === by || b === by + bh - 1 ? 263430 : (b - by) % 4 === 0 ? st.PH[1] : st.PH[0], { ring: 2 });
          label(P, "DRV", bx + 1, y + h - 10);
          o.parts.push({ k: "bars", x: bx + 1, y: by + 1, h: bh - 2, n: 4 });
        }
        o.ctl.push({ id: "throttle", kind: "lever", n: 4, x: x + 2, y: y + 2, w: w - 4, h: 42, notchY: notchY2 });
        o.parts.push({ k: "knob", key: "throttle", x: cx, y: cy, spr: "tele", ang }, { k: "needle", key: "rpm", x: d2.cx, y: d2.cy, spr: "ndl5", a0: -200, a1: 20, r: 6 });
        return { t: "throttle", cx: d2.cx, cy: d2.cy, rad: 10, kg: (a, b) => Math.hypot(a + 0.5 - d2.cx, b + 0.5 - d2.cy) <= 6 };
      }
      const quad = kind === "quad", mid = x + (w >> 1), d = dial(P, quad ? mid : x + 11, y + 11, 6, -200, 20);
      const sy = y + 24, sl = h - 28, slots = quad ? [mid - 6, mid + 6] : [x + 12];
      for (const sx of slots) well(P, sdBox(sx, sy, 2, sl, 0), sx, sy, 2, sl, R, () => 263173, { ring: 2 });
      const notchY = [0, 1, 2, 3].map((i) => Math.round(y + h - 8 - i * (h - 34) / 3));
      ["0", "S", "C", "F"].forEach((t, i) => {
        if (quad) label(P, t, mid - 2, notchY[i] - 2);
        else {
          label(P, t, x + 3, notchY[i] - 2);
          for (let k = 7; k <= 9; k++) P.set(x + k, notchY[i], st.paintC);
        }
      });
      if (quad) SPR.handle = quadHandle();
      o.ctl.push({ id: "throttle", kind: "lever", n: 4, x: x + 2, y: y + 20, w: w - 4, h: h - 22, notchY });
      o.parts.push(quad ? { k: "lever", key: "throttle", x: mid, dx: 8, notchY } : { k: "lever", key: "throttle", x: slots[0] + 1, notchY }, { k: "needle", key: "rpm", x: d.cx, y: d.cy, spr: "ndl5", a0: -200, a1: 20, r: 6 });
      return { t: "throttle", cx: d.cx, cy: d.cy + 6, rad: 10, kg: (a, b) => Math.hypot(a + 0.5 - d.cx, b + 0.5 - d.cy) <= 6 };
    };
    B.cooling = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, tx = x + 4, ty = y + 5, th = h - 14;
      slab2(P, x, y, w, h, R, { r: 3 });
      const sd = sdBox(tx, ty, 4, th, 1);
      well(P, sd, tx, ty, 4, th, R, (a, b) => a === tx ? 1054236 : 658962, { ring: 2 });
      label(P, "C", x + 4, y + h - 8);
      o.parts.push({ k: "tube", x: tx, y: ty, h: th });
      return { t: "cooling", cx: tx + 2, cy: ty + th / 2, rad: 8, x: tx, y: ty, h: th, kg: (a, b) => sd(a + 0.5, b + 0.5) <= 0 };
    };
    B.mining = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, lx = x + 9, ly = y + 5;
      slab2(P, x, y, w, h, R, { r: 3 });
      lampSocket(P, lx, ly, "a", 6);
      for (let j = 0; j < 6; j += 2) for (let i = 0; i < 6; i++) if ((i + j) % 4 === 1) P.set(lx + i, ly + j, st.S[4]);
      labelC(P, L("mine", "MINE"), x + w / 2, y + 15);
      o.parts.push({ k: "lamp", key: "mining", x: lx, y: ly, col: "a", n: 6 });
      return { t: "mining", cx: lx + 3, cy: ly + 3, rad: 8, kg: (a, b) => a >= lx && a < lx + 6 && b >= ly && b < ly + 6 };
    };
    B.weapons = (P, s, o) => {
      const R = st.body, { x, y, w, h } = s, v = s.v;
      slab2(P, x, y, w, h, R, { r: 3 });
      const gx = x + 3, gy = y + 6, nx = x + 9, ny = y + 13;
      label(P, "ARM", x + 4, y + 30);
      for (let j = -1; j <= 1; j++) for (let k = -2; k <= 2; k++) P.set(nx + k, ny + j, j < 0 ? st.S[5] : j > 0 ? st.S[1] : st.S[3]);
      lampSocket(P, x + 7, y + 24, "r");
      const kx = v ? x + 22 : x + 23, ky = y + 20, lx = v ? x + 30 : x + 31;
      ring2(P, kx, ky, 4, 7.5, st.bez, { shadow: 1 });
      const names = armNames(), ang = [];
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
      for (const [i, [ax, ay]] of lamps.entries()) {
        lampSocket(P, ax, ay, "g");
        label(P, names[i][0], ax + 6, ay - 1);
      }
      if (names[0].length < 4) bolt(P, x + w - 5, y + 4);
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
        stick: null,
        handle: handleSprite(10),
        tele: st.throttle === "telegraph" || st.throttle === "drives" ? knobSprites(9) : null,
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
      for (const c of L2.controls || []) o.ctl.push({
        ...c,
        x: Math.max(0, c.x - CAR_DX),
        w: Math.min(W, c.x - CAR_DX + c.w) - Math.max(0, c.x - CAR_DX),
        y: Math.max(0, c.y),
        h: Math.min(H, c.y + c.h) - Math.max(0, c.y),
        // kept in the box
        ...c.notch ? { notch: c.notch.map(([a, b]) => [a - CAR_DX, b]) } : {},
        ...c.cx != null ? { cx: c.cx - CAR_DX } : {}
      });
      return { frames: frames.filter((f) => !f.layer), top: frames.filter((f) => f.layer === "top"), out: frames.filter((f) => f.layer === "out"), lid: { ...L2.lid, x: L2.lid.x - CAR_DX } };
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
      const pics = toCanvases(env, P), screens = makeScreens(o);
      const car = data && data.live ? carLive(data.live, o, screens) : null;
      built = { k, P, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: KIT[k].length, car };
      return { inst: o.inst, on: pics.on, off: pics.off, sol: P.sol, col: P.col, ctl: o.ctl, scr: o.scr };
    }
    function makeScreens(o) {
      return o.glass.map((g) => {
        const c = env.createCanvas(g.w, g.h), x = c.getContext("2d");
        x.imageSmoothingEnabled = false;
        const inside = g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 : () => true;
        let mask = null;
        if (g.round) mask = sprite2(g.w, g.h, (M) => {
          for (let b = 0; b < g.h; b++) for (let a = 0; a < g.w; a++) if (inside(a, b)) M.set(a, b, 16777215);
        }, "on").on;
        return { ...g, c, ctx: x, mask, glare: glareSprite(g.w, g.h, g.round ? (a, b) => Math.hypot(a + 0.5 - g.w / 2, b + 0.5 - g.h / 2) <= g.w / 2 - 1 : () => true), inst: o.inst.find((i) => i.scr === g.id), pers: null, img: null };
      });
    }
    const PAD = 8;
    function buildWrap(k, fitted, glassAt, list, vw, ox) {
      st = styleOf(k);
      SPR = sprites();
      const V = painter(vw, H, null), o = { inst: [], parts: [], ctl: [], scr: [], glass: [] }, groups = [];
      list.forEach((s, ord) => {
        const m = s.slope || 0, dx = s.x - PAD, w = s.w + PAD * 2, off = m ? (u) => Math.round(m * (u - PAD - (m < 0 ? s.w - 1 : 0))) : null;
        const P = painter(w, H + 40, null), q = { ...s, x: PAD }, from = Object.fromEntries(["parts", "ctl", "scr", "glass"].map((a) => [a, o[a].length]));
        skew = off;
        let I = null;
        try {
          if (s.mod && !fitted.has(s.mod)) {
            if (s.kind !== "range") blank(P, q);
          } else I = B[s.kind](P, q, o);
        } finally {
          skew = null;
        }
        for (let y = 0; y < P.h; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (P.col[i] < 0) continue;
          const X = x + dx + ox, Y = y + (off ? off(x) : 0);
          if (X < 0 || X >= vw || Y < 0 || Y >= H) continue;
          const j = Y * vw + X;
          if (P.sol[i] === 8) {
            if (V.col[j] >= 0) {
              if (!(V.sol[j] & 8)) {
                V.col[j] = darker(V.col[j]);
                V.sol[j] |= 8;
              }
            } else if (!glassAt(X - ox, Y)) {
              V.col[j] = P.col[i];
              V.sol[j] = 8;
            }
          } else {
            V.col[j] = P.col[i];
            V.sol[j] = P.sol[i];
            V.rim[j] = P.rim[i];
          }
        }
        const down = off || (() => 0), end = (c) => [down(c.x), down(c.x + c.w - 1)];
        if (I) {
          const kg = I.kg, cx = I.cx;
          Object.assign(I, { slot: s.id, mod: s.mod, kit: true, ord, kind: s.kind, cx: cx + dx, cy: I.cy + down(cx), kg: (a, b) => kg(a - dx, b - down(Math.floor(a - dx))) });
          if (I.x != null) {
            I.y += down(I.x);
            I.x += dx;
          }
          o.inst.push(I);
        }
        for (let p = from.parts; p < o.parts.length; p++) {
          o.parts[p].ord = ord;
          o.parts[p].slot = s.id;
        }
        for (let p = from.ctl; p < o.ctl.length; p++) {
          const c = o.ctl[p], [a, b] = end(c), mid = down(Math.round(c.x + c.w / 2));
          o.ctl[p] = { ...c, x: c.x + dx, y: c.y + Math.min(a, b), h: Math.min(H - c.y - Math.min(a, b), c.h + Math.abs(a - b)), ...c.notchY && { notchY: c.notchY.map((y) => y + mid) }, ...c.cx != null && { cx: c.cx + dx, cy: c.cy + down(Math.round(c.cx)) } };
        }
        for (let p = from.scr; p < o.scr.length; p++) {
          const c = o.scr[p];
          o.scr[p] = { ...c, x: c.x + dx, y: c.y + down(c.x), ...m && { slope: m } };
        }
        groups.push({ dx, off, w, m, y0: Math.max(0, s.y - 16), y1: Math.min(H, s.y + s.h + 8), parts: [from.parts, o.parts.length], glass: [from.glass, o.glass.length] });
      });
      for (const p of o.parts) p.inst = o.inst.find((i) => i.slot === p.slot) || (p.slot === "range" ? o.inst.find((i) => i.slot === "radar") : null);
      const pics = toCanvases(env, V), screens = makeScreens(o);
      for (const g of groups) {
        g.parts = o.parts.slice(...g.parts);
        g.screens = screens.slice(...g.glass);
        if (!g.off || !(g.parts.length + g.screens.length)) continue;
        g.flat = env.createCanvas(g.w, H);
        g.fx = g.flat.getContext("2d");
        g.fx.imageSmoothingEnabled = false;
        g.strips = [];
        for (let x = 0; x < g.w; ) {
          const d = g.off(x);
          let n = 1;
          while (x + n < g.w && g.off(x + n) === d) n++;
          g.strips.push([x, n, d]);
          x += n;
        }
        for (const sc of g.screens) {
          sc.skew = (u) => g.off(u + sc.x);
          sc.skewKey = g.m + "/" + g.w + "/" + sc.x + "|";
        }
      }
      built = { k, P: V, pics, parts: o.parts, ctl: o.ctl, scr: o.scr, screens, n: list.length, car: null, groups };
      return { inst: o.inst, on: pics.on, off: pics.off, sol: V.sol, col: V.col, ctl: o.ctl, scr: o.scr, view: true };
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
      const put2 = (x, y, c) => {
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
        put2(x, y, PH[p]);
      }
      const rings = longR ? [0.33, 0.66, 0.98] : [0.5, 0.98];
      for (const q of rings) for (let t = 0; t < 6.28; t += 0.9 / (R * q)) put2(cx - 0.5 + Math.cos(t) * R * q, cy - 0.5 + Math.sin(t) * R * q, PH[1]);
      for (let s = -R; s <= R; s += 2) {
        put2(cx - 0.5 + s, cy - 0.5, PH[1]);
        put2(cx - 0.5, cy - 0.5 + s, PH[1]);
      }
      for (const b of sc.blips) {
        const a = b.a + f * 15e-4 * (b.foe ? 3 : 1), dist = b.d * (longR ? 0.5 : 1) * R, x = cx - 0.5 + Math.cos(a) * dist, y = cy - 0.5 + Math.sin(a) * dist;
        let diff = ((a + Math.PI / 2 - (sw + Math.PI / 2)) % 6.283 + 6.283) % 6.283;
        if (diff > 6.1 || diff < 0.12) b.v = 60;
        else if (b.v) b.v--;
        if (b.v) {
          const c = b.foe ? b.v > 30 ? 16734792 : 10103326 : b.v > 30 ? PH[4] : PH[3];
          put2(x, y, c);
          put2(x + 1, y, c);
          put2(x, y + 1, c);
          put2(x + 1, y + 1, c);
        }
      }
      put2(cx - 1, cy - 2, PH[4]);
      put2(cx - 2, cy, PH[4]);
      put2(cx, cy, PH[4]);
      put2(cx - 1, cy - 1, PH[4]);
      sc.ctx.putImageData(sc.img, 0, 0);
    }
    const words = /* @__PURE__ */ new Map();
    let keepWords = true, skewKey = "";
    function wordPic(s, c, sc, at3 = 0) {
      const pts = [];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, whole = true;
      glyphs(s, at3, 0, (a, b) => {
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
      return { cv, x0: x0 - at3, y0 };
    }
    const txt = (x2, s, x, y, c, sc = 1) => {
      if (keepWords && x === (x | 0) && y === (y | 0)) {
        const key = (skew ? skewKey + x + "|" : "") + sc + "|" + c + "|" + s;
        let w = words.get(key);
        if (w === void 0) {
          if (words.size > 400) words.clear();
          w = wordPic(s, c, sc, skew ? x : 0);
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
        if (!skew) x2.fillRect(x + 22, y, 8, 5);
        else for (let k2 = 0; k2 < 8; k2++) x2.fillRect(x + 22 + k2, y + skew(x + 22) - skew(x + 22 + k2), 1, 5);
      });
    }
    function weaponsPic(sc, C) {
      const x2 = sc.ctx, w = sc.w, h = sc.h, P = C.PHc;
      x2.fillStyle = P[0];
      x2.fillRect(0, 0, w, h);
      const sel = armNames()[Math.round(C.A.selector) & 3], armed = C.A.arm > 0.5;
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
    function ctlFrame(C, f) {
      const A = C.A, n = f.n - 1, r = (v, top = n) => Math.max(0, Math.min(top, Math.round(v)));
      if (f.id === "wheel") return r(((A.stick ?? 0) + 1) * n / 2);
      if (f.id === "shifter") return r((A.throttle ?? 0) * 4);
      if (f.id === "gear" || f.id === "selector") return r(A[f.key] ?? 0);
      if (f.id === "wipers") return r(C.wipe * n);
      return r(clamp01(A[f.key] ?? 0) * n);
    }
    function carValue(C, f) {
      if (!f.slot) return ctlFrame(C, f);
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
    function darkSheet(img) {
      const c = env.createCanvas(img.width, img.height), x = c.getContext("2d");
      x.drawImage(img, 0, 0);
      const d = x.getImageData(0, 0, img.width, img.height), p = d.data;
      for (let o = 0; o < p.length; o += 4) if (p[o + 3] === 255) {
        p[o] = Math.round(p[o] * 0.45 + 3);
        p[o + 1] = Math.round(p[o + 1] * 0.48 + 5);
        p[o + 2] = Math.round(p[o + 2] * 0.58 + 12);
      }
      x.putImageData(d, 0, 0);
      return c;
    }
    function carFrames(vx, C, list, lit) {
      const art = C.art;
      if (!art || !art.live) return;
      const dark2 = C.dark && !lit;
      if (dark2 && !art.live.off) art.live.off = darkSheet(art.live.on);
      const sheet = dark2 ? art.live.off : art.live.on;
      for (const f of list) {
        const k = carValue(C, f);
        vx.drawImage(sheet, k * f.w, f.sy, f.w, f.h, f.x, f.y, f.w, f.h);
      }
    }
    const drawCar = (vx, C) => carFrames(vx, C, built.car.frames);
    function drawTop(vx, C) {
      if (!built || !built.car || !C.art) return;
      const lid = C.art.lid, L2 = built.car.lid;
      if (lid && lid.on) {
        if (C.dark && !lid.off) lid.off = darkSheet(lid.on);
        vx.drawImage(C.dark ? lid.off : lid.on, L2.x, L2.y);
      }
      carFrames(vx, C, built.car.top);
    }
    function drawOut(vx, C) {
      if (built && built.car && C.art) carFrames(vx, C, built.car.out, true);
    }
    function draw(vx, C) {
      if (!built) return;
      keepWords = C.keep !== false;
      if (!built.groups) {
        drawParts(vx, C, built.screens, built.parts);
        return;
      }
      for (const g of built.groups) {
        if (!(g.parts.length + g.screens.length)) continue;
        if (!g.off) {
          vx.save();
          vx.translate(g.dx, 0);
          drawParts(vx, C, g.screens, g.parts);
          vx.restore();
          continue;
        }
        const h = g.y1 - g.y0;
        g.fx.clearRect(0, 0, g.w, H);
        drawParts(g.fx, C, g.screens, g.parts);
        for (const [x, n, d] of g.strips) vx.drawImage(g.flat, x, g.y0, n, h, x + g.dx, g.y0 + d, n, h);
      }
    }
    function drawParts(vx, C, screens, parts) {
      const dark2 = C.dark, A = C.A;
      for (const sc of screens) {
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
          } else {
            skew = sc.skew || null;
            if (skew) skewKey = sc.skewKey;
            try {
              (sc.car ? CAR_PICS : PICS)[sc.id](sc, C);
            } finally {
              skew = null;
            }
          }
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
      for (const p of parts) {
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
          vx.drawImage(img, p.x - (p.dx ?? 5), Math.round(y) - 3);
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
        else if (p.k === "bars") {
          if (!live) continue;
          const ph = phase(C, p.ord);
          if (ph && ph.gone) continue;
          const rpm = needleVal(C, p, C.value("rpm", i)), dv = C.R.drives;
          for (let k = 0; k < p.n; k++) {
            const v = clamp01(Array.isArray(dv) && dv[k] != null ? dv[k] : rpm * DRIVE_SHARE[k]), n = Math.round(v * p.h) + (s === 1 && C.rnd() < 0.3 ? 1 : 0);
            for (let q = 0; q < n && q < p.h; q++) fill(vx, q === n - 1 ? C.PHc[4] : (p.h - 1 - q) % 4 === 3 ? C.PHc[2] : C.PHc[3], p.x + k * 3, p.y + p.h - 1 - q, 2, 1);
          }
        }
      }
    }
    const DRIVE_SHARE = [1, 0.84, 0.84, 0.92];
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
    function repaint(make) {
      const was = built, kb = make();
      if (was) built = { ...was, P: built.P, pics: built.pics };
      return kb;
    }
    return { build, buildWrap, draw, drawTop, drawOut, setArms, repaint, get built() {
      return built;
    }, get style() {
      return st;
    } };
  }

  // src/wrap-dash.js
  var at = (x, p, slope) => ({ ...p, x, ...slope ? { slope } : {} });
  var breakers = (y, w, h, n = "") => DASH.part("breakers" + n, null, "breakers", w, h, y);
  var grille = (y, w, h, n = "") => DASH.part("grille" + n, null, "grille", w, h, y);
  var slab = (y, w, h, n) => ({ ...DASH.console(y, w, h), id: "console" + n });
  var T = 0.15;
  var U = 0.3;
  var mids = (x, w, p) => x + (w - p.w >> 1);
  function small({ steer = [48, 60], lever = 30, scope } = {}) {
    const stick = DASH.stick(299 - steer[1], ...steer), thr = DASH.throttle(228, lever, 70), dish = DASH.radar(206, 76, scope);
    const over = [at(46, DASH.nav(3)), at(94, DASH.power(3)), at(140, DASH.caution(3)), at(265, DASH.weapons(1, false))];
    const mid = [at(84, DASH.range(236)), at(85, DASH.mining(273)), at(mids(111, 50, stick), stick), at(162, dish), at(160, DASH.switches(282)), at(mids(242, 30, thr), thr), at(276, DASH.cooling(244))];
    const screens = [at(-15, DASH.target(231, "side", true), -T), at(299, DASH.ownship(231, "side"), T)];
    const sides = [at(-68, slab(224, 150, 90, "-l"), -T), at(292, slab(224, 176, 90, "-r"), T), at(80, slab(234, 214, 66, ""))];
    const near = [at(-66, breakers(243, 46, 40), -T), at(397, DASH.comms(247), T), at(399, grille(279, 50, 18), T)];
    return [
      { from: 400, kit: [
        ...over,
        at(-6, slab(222, 108, 90, "-l"), -T),
        at(298, slab(222, 108, 90, "-r"), T),
        at(98, slab(234, 204, 66, "")),
        at(6, DASH.target(229, "side", true), -T),
        at(102, DASH.range(236)),
        at(103, DASH.mining(273)),
        at(mids(128, 50, stick), stick),
        at(178, dish),
        at(176, DASH.switches(282)),
        at(mids(257, 30, thr), thr),
        at(288, DASH.cooling(244)),
        at(301, DASH.ownship(229, "side"), T)
      ] },
      { from: 520, kit: [...over, ...sides, ...screens, ...mid, ...near] },
      { from: 620, kit: [
        ...over,
        at(-168, slab(247, 98, 90, "-ll"), -U),
        at(470, slab(247, 98, 90, "-rr"), U),
        ...sides,
        ...screens,
        ...mid,
        ...near,
        at(-120, breakers(255, 46, 40, "-ll"), -U),
        at(476, grille(256, 60, 30, "-rr"), U)
      ] }
    ];
  }
  function bridge({ steer = [58, 60], lever = 30, scope = "port", decks = false } = {}) {
    const over = (x, p, n, s) => decks ? [at(x[0], DASH.weapons(3, false)), at(x[1], DASH.decks(2)), at(x[2], DASH.power(4)), at(x[3], DASH.nav(4)), at(x[4], DASH.switches(9))] : [at(p, DASH.weapons(3, false)), at(p + 94, DASH.caution(4)), at(p + 217, DASH.power(4)), at(n, DASH.nav(4)), at(s, DASH.switches(9))];
    const w = Math.min(50, steer[0]), h = steer[1], thr = DASH.throttle(lever > 30 ? 234 : 228, lever, lever > 30 ? 64 : 70);
    return [
      { from: 400, kit: [
        ...over([8, 104, 211, 254, 302], 5, 264, 310),
        at(-6, slab(224, 94, 90, "-l"), -T),
        at(312, slab(224, 94, 90, "-r"), T),
        at(84, slab(238, 232, 66, "")),
        at(3, DASH.target(227, "tab"), -T),
        at(87, DASH.range(236)),
        at(88, DASH.mining(272)),
        at(mids(113, 50, { w }), DASH.stick(300 - h, w, h)),
        at(163, DASH.plot(204, 78, 40)),
        at(171, DASH.radar(214, 62, scope)),
        at(mids(240, 62, thr), thr),
        at(303, DASH.cooling(246, 50)),
        at(316, DASH.ownship(227, "tab"), T)
      ] },
      { from: 520, kit: [
        ...over([53, 149, 256, 299, 346], 38, 297, 343),
        at(-68, slab(226, 152, 90, "-l"), -T),
        at(316, slab(226, 152, 90, "-r"), T),
        at(80, slab(238, 240, 66, "")),
        at(-3, DASH.target(229, "tab"), -T),
        at(-61, DASH.comms(245), -T),
        at(mids(82, 58, { w: steer[0] }), DASH.stick(299 - h, ...steer)),
        at(140, DASH.cooling(246, 50)),
        at(154, DASH.plot(204, 92, 40)),
        at(169, DASH.radar(214, 62, scope)),
        at(mids(254, 62, thr), thr),
        at(321, DASH.ownship(229, "tab"), T),
        at(407, DASH.range(243), T),
        at(436, DASH.mining(249), T)
      ] }
    ];
  }
  var WRAP_DASH = {
    cockpit6: small(),
    cockpit1: small({ steer: [26, 66], lever: 22, scope: "port" }),
    cockpit5: small({ steer: [50, 58], lever: 22 }),
    shuttle: small({ steer: [50, 58], lever: 22 }),
    courier: small({ steer: [50, 60] }),
    tug: small({ steer: [50, 56], scope: "hood" }),
    fighter: small({ steer: [26, 66], lever: 22, scope: "port" }),
    cutter: small({ steer: [26, 66], lever: 22 }),
    interceptor: small({ steer: [22, 50] }),
    hauler: small({ steer: [50, 58], lever: 22 }),
    gunship: small({ steer: [26, 66], lever: 22, scope: "hood" }),
    freighter: small({ steer: [50, 60] }),
    corvette: small({ steer: [50, 58] }),
    kestrel: bridge({ lever: 62, decks: true }),
    cockpit4: bridge({ steer: [26, 66], lever: 22, scope: "hood" }),
    destroyer: bridge({ steer: [22, 50], lever: 22 }),
    tanker: bridge({ lever: 44, scope: "hood" }),
    bulker: bridge({ lever: 22 }),
    frigate: bridge({ steer: [54, 60] }),
    cruiser: bridge({ lever: 44, scope: "hood" })
  };

  // src/wrap.js
  var OWN = /* @__PURE__ */ new Map();
  var addWrapped = (id, w) => {
    OWN.set(id, w);
  };
  var cabinOf = (k, wrapped) => wrapped && OWN.get(k) || { data: SHIP_DATA[k], art: ART[k] };
  var wrapOf = (k) => {
    if (OWN.has(k)) return OWN.get(k).kit;
    const id = k.split("@")[0];
    return Object.prototype.hasOwnProperty.call(WRAP_DASH, id) && SHIP_DATA[k] && SHIP_DATA[k].cabin && WRAP_DASH[id] || null;
  };
  var dashFor = (dash, vw) => dash.reduce((a, d) => d.from <= vw && d.from >= a.from ? d : a, dash[0]).kit;

  // src/sizes.js
  var COCKPIT_SIZES = {
    car: { name: "Car", room: "cabin", from: 0, to: 7, damage: [1, 1] },
    light: { name: "Light", room: "canopy", from: 7, to: 20, damage: [1, 1] },
    medium: { name: "Medium", room: "cockpit", from: 20, to: 30, damage: [0.9, 1] },
    heavy: { name: "Heavy", room: "flight deck", from: 30, to: 100, damage: [0.8, 1] },
    capital: { name: "Capital", room: "bridge", from: 100, to: Infinity, damage: [0.5, 0.75] }
  };
  var BRIDGES = ["cockpit4", "destroyer", "tanker", "bulker", "frigate", "cruiser"];
  var own2 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function cockpitSize(what) {
    let len = what;
    if (typeof what === "string") {
      const k = what.split("@")[0], s = own2(SHIPS, what) ? SHIPS[what] : own2(FLEET, k) ? FLEET[k] : own2(UNIVERSE.CAPITALS || {}, k) ? UNIVERSE.CAPITALS[k] : null;
      if (!s) return null;
      if (own2(COCKPIT_SIZES, s.size)) return s.size;
      if (s.craft === "car") return "car";
      if (BRIDGES.includes(k)) return "capital";
      len = s.len;
    }
    if (typeof len !== "number" || !(len > 0)) return null;
    return Object.keys(COCKPIT_SIZES).find((k) => len < COCKPIT_SIZES[k].to) || "capital";
  }
  var damageScale = (what) => (COCKPIT_SIZES[cockpitSize(what)] || COCKPIT_SIZES.light).damage;

  // src/extras.js
  var dz2 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var SCUFFS = [[[0, 0], [1, 0]], [[0, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0]], [[0, 0], [1, 0], [2, 1]]];
  var TICK_LIFE = 240;
  var EDGE = 12;
  var BAR_W = 24;
  function createExtras(K) {
    const X = { recoil: 0, jx: 0, jy: 0, hurt: 0, ticks: [], muz: [0, 0], cut: false, work: [], brackets: false, rig: null, rigSeen: false, mounts: null, rail: null, edgeLvl: -1 };
    const { VW, X0, X1, B0 = 0, B1 = W } = K.view || { VW: W, X0: 0, X1: W };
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
        const x = Math.max(B0 + 2, Math.min(B1 - BAR_W - 3, Math.round(p.x) - BAR_W / 2)), y = Math.max(3, Math.min(H - 6, Math.round(p.y - p.rad) - 7));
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
      /** Wipe away the scuffs where gone(x, y) (the car's wipers passing over them); how many went. */
      wipe(gone) {
        const n = X.ticks.length;
        X.ticks = X.ticks.filter((t) => !gone(t.x, t.y));
        return n - X.ticks.length;
      },
      fresh() {
        X.work = [];
        X.brackets = false;
        X.rig = null;
        X.rigSeen = X.cut = false;
      },
      // nothing in hand, the rail not used yet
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
        X.ticks.push({ x, y, t: 0, s: (x * 31 + y * 17) % SCUFFS.length });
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
        if (!r) {
          X.rig = null;
          return;
        }
        const x = +r.x, y = +r.y;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        X.rig = { x: Math.max(X0, Math.min(X1 - 1, x)), y: Math.max(0, Math.min(H - 1, y)), spark: Number.isFinite(+r.spark) ? +r.spark : 0, stowed: !!r.stowed };
        X.rigSeen = true;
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
  var BAYER2 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  var FLAVOURS = {
    fuel: {
      pal: [16777198, 16772768, 16761930, 16025126, 13388316, 9054232],
      smoke: [3025452, 1710106, 789260]
    },
    oil: {
      pal: [16771242, 16562246, 15233050, 12860942, 9183242, 5509640],
      smoke: [2235418, 1183245, 460037]
    },
    reactor: {
      pal: [16777215, 14744319, 9887487, 5676287, 15767110, 11159588],
      smoke: [15659768, 13029080, 9871020]
    },
    electric: {
      pal: [16777215, 14872319, 10798847, 7113466, 4478672, 2502284],
      smoke: [10001058, 7369340, 5000792]
    },
    chemical: {
      pal: [16777188, 15661714, 12245570, 8302630, 5144094, 2772502],
      smoke: [7372390, 5266506, 3292206]
    }
  };
  var FLAVOUR_NAMES = Object.keys(FLAVOURS);
  var FLASH = 16776428;
  function bayerAt(x, y) {
    return (BAYER2[y & 3][x & 3] + 0.5) / 16;
  }
  var nextSprite = 1;
  function newSprite(w, h) {
    return { w, h, data: new Uint8ClampedArray(w * h * 4), id: nextSprite++ };
  }
  function put(s, x, y, c) {
    let o = (y * s.w + x) * 4;
    s.data[o] = c >> 16 & 255, s.data[o + 1] = c >> 8 & 255, s.data[o + 2] = c & 255, s.data[o + 3] = 255;
  }
  function mulberry2(a) {
    return () => {
      a |= 0, a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var hyp2 = (x, y) => Math.sqrt(x * x + y * y);
  var PLAIN = /* @__PURE__ */ new Map();
  function plainPuff(flav, r, density) {
    let k = flav + ":" + r + ":" + density, s = PLAIN.get(k);
    if (s) return s;
    s = newSprite(2 * r + 1, 2 * r + 1);
    let [lit, body, shadow] = FLAVOURS[flav].smoke;
    for (let j = 0; j < s.h; j++)
      for (let i = 0; i < s.w; i++) {
        let dx = i - r, dy = j - r, e = hyp2(dx, dy) / (r + 0.5);
        e > 1 || BAYER2[j & 3][i & 3] >= density * 4 - (e > 0.7 ? 3 : 0) || put(s, i, j, dx + dy < -r * 0.5 ? lit : dx + dy > r * 0.6 ? shadow : body);
      }
    return PLAIN.set(k, s), s;
  }
  var RADII = [8, 12, 16, 24, 32, 48, 64];
  function snapR(r) {
    return RADII.reduce((b, v) => Math.abs(v - r) < Math.abs(b - r) ? v : b, RADII[0]);
  }
  var variants = (R) => R >= 48 ? 2 : 3;
  var framesOf = (R) => R >= 48 ? 16 : R >= 24 ? 14 : 10;
  var shapeOf = (R, v) => (R >= 48 ? ["billow", "lopsided"] : R >= 24 ? ["round", "lopsided", "billow"] : ["burst", "round", "lopsided"])[v];
  function fireballPainter(flav, R, v, f) {
    let F = FLAVOURS[flav], shape = shapeOf(R, v), N = framesOf(R), seed = R * 7919 + v * 104729 + flav.length * 31 + flav.charCodeAt(0) * 977 | 0, r = mulberry2(seed), n = shape === "billow" ? 48 : shape === "burst" ? 14 : 24, rag = Array.from({ length: n }, (_, k) => shape === "burst" ? k % 2 ? 0.42 + r() * 0.2 : 0.86 + r() * 0.14 : 0.72 + r() * 0.28), lumps = shape === "billow" ? Array.from({ length: 9 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]) : [], th = r() * 6.28, ct = Math.cos(th), st = Math.sin(th), lop = shape === "lopsided", t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)) * (lop ? 0.74 : 1), heat = 1 - t, reach = (rad * (lop ? 1.4 : 1.25)) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
    lumps.forEach(([la, lr, ls], k) => {
      lx[k] = Math.cos(la) * lr * rad, ly[k] = Math.sin(la) * lr * rad, lw[k] = ls * rad * 1.6;
    });
    let ramp3 = [...F.pal, ...F.smoke], last = ramp3.length - 1, burnt = (t - 0.55) * 1.8, sprite2 = newSprite(S, S), y = 0;
    return {
      sprite: sprite2,
      rows(count) {
        for (let y1 = Math.min(S, y + count); y < y1; y++)
          for (let x = 0; x < S; x++) {
            let dx = x - R, dy = y - R;
            if (dx * dx + dy * dy > reach) continue;
            if (lop) {
              let u = dx * ct + dy * st, w = -dx * st + dy * ct;
              dx = u / 1.35 + rad * 0.12, dy = w / 0.78;
            }
            let k = (Math.atan2(dy, dx) + Math.PI) / 6.2832 * n, k0 = Math.floor(k), uu = k - k0, e0 = rag[k0 % n], e1 = rag[(k0 + 1) % n], d = hyp2(dx, dy) / (rad * (e0 + (e1 - e0) * uu));
            for (let q = 0; q < nl; q++) {
              let ld = hyp2(dx - lx[q], dy - ly[q]) / lw[q];
              d = Math.min(d, 0.55 + ld * 0.5);
            }
            if (d > 1) continue;
            let z = bayerAt(x, y);
            if (t > 0.55 && d < burnt && z < 0.9 || t > 0.6 && z > 1.4 - t) continue;
            let val = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3;
            put(sprite2, x, y, ramp3[Math.max(0, Math.min(last, Math.floor(val * ramp3.length * 0.6)))]);
          }
        return y >= S;
      }
    };
  }
  var FLASHES = /* @__PURE__ */ new Map();
  function flashSprite(R, lv, c) {
    let k = R + ":" + lv + ":" + c, s = FLASHES.get(k);
    if (s) return s;
    let S = 2 * R + 1;
    s = newSprite(S, S);
    for (let j = 0; j < S; j++)
      for (let i = 0; i < S; i++) {
        let e = hyp2(i - R, j - R) / (R + 0.5);
        e > 1 || BAYER2[j & 3][i & 3] >= [16, 9, 4][lv] - (e > 0.6 ? 2 : 0) || put(s, i, j, c);
      }
    return FLASHES.set(k, s), s;
  }
  var RECIPE_NAMES = ["pop", "burst", "fuel", "string", "reactor", "crackle", "rupture"];
  var STRENGTH = {
    pop: 0.5,
    burst: 1,
    fuel: 1.6,
    string: 1.1,
    reactor: 2,
    crackle: 0.35,
    rupture: 1.4
  };
  var PUFF_R = [2, 3, 4, 6, 8, 11];
  var SETS = /* @__PURE__ */ new Map();
  function setOf(flav, R, v) {
    let k = flav + ":" + R + ":" + v, s = SETS.get(k);
    return s || SETS.set(k, s = { flav, R, v, N: framesOf(R), frames: [] }), s;
  }
  function frameOf(s, f) {
    let fr = s.frames[f];
    if (!fr) {
      let p = fireballPainter(s.flav, s.R, s.v, f);
      p.rows(2 * s.R + 1), fr = s.frames[f] = p.sprite;
    }
    return fr;
  }
  var PaintAhead = class {
    constructor(keep) {
      this.keep = keep;
      this.queue = [];
      this.queued = /* @__PURE__ */ new Set();
      this.job = null;
    }
    /** Queue every variant of these fireballs. */
    want(flav, R) {
      for (let v = 0; v < variants(R); v++) {
        let s = setOf(flav, R, v);
        this.queued.has(s) || (this.queued.add(s), this.queue.push(s));
      }
    }
    /** Paint what is queued, `budget` pixels of it. */
    warm(budget) {
      for (; budget > 0; ) {
        if (!this.job) {
          let q = this.queue[0];
          if (!q) return;
          let f = 0;
          for (; f < q.N && q.frames[f] && (!this.keep || this.keep.has(q.frames[f])); ) f++;
          if (f >= q.N) {
            this.queue.shift();
            continue;
          }
          let S2 = 2 * q.R + 1;
          if (q.frames[f]) {
            this.keep.of(q.frames[f]), budget -= S2 * S2;
            continue;
          }
          this.job = { q, f, p: fireballPainter(q.flav, q.R, q.v, f) };
        }
        let j = this.job, S = 2 * j.q.R + 1, n = Math.max(1, Math.min(S, Math.ceil(budget / S)));
        if (budget -= n * S, !j.p.rows(n)) continue;
        let s = j.q.frames[j.f] || (j.q.frames[j.f] = j.p.sprite);
        this.keep && !this.keep.has(s) && this.keep.of(s), this.job = null;
      }
    }
  };
  var AHEAD = new PaintAhead();
  function ball(B, R, dx, dy, delay, rate = 0, flav) {
    let v = B.r() * variants(R) | 0;
    B.balls.push({
      s: setOf(flav || B.flav, R, v),
      dx: Math.round(dx),
      dy: Math.round(dy),
      delay: delay | 0,
      rate: rate || (R >= 48 ? 3 : 2),
      fl: B.r() < 0.5,
      tn: B.r() * 4 | 0,
      main: !B.balls.length
    });
  }
  function ring(B, kind, delay, sp, life) {
    let r = B.r();
    B.rings.push({
      kind,
      delay: delay | 0,
      sp,
      life,
      ratio: kind === "ellipse" ? 0.35 + r * 0.25 : 1,
      rot: B.r() * 3.14,
      size: kind === "dust" ? 3 : B.R >= 32 ? 2 : 1
    });
  }
  function tongues(B, n, delay, len) {
    for (let k = 0; k < n; k++) {
      let a = B.dir != null ? B.dir + (B.r() - 0.5) * 1.6 : B.r() * 6.28, v = len * (0.12 + B.r() * 0.1);
      B.tongues.push({
        delay: delay + B.r() * 4 | 0,
        a,
        v,
        x: 0,
        y: 0,
        life: 0,
        max: 14 + (B.r() * 12 | 0),
        trail: []
      });
    }
  }
  function sparks(B, n, sp) {
    for (let k = 0; k < n; k++) {
      let a = B.r() * 6.28, v = sp * (0.4 + B.r());
      B.sparks.push({
        x: 0,
        y: 0,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0,
        max: 12 + B.r() * 24
      });
    }
  }
  var R_ = (B, f, lo = 8) => snapR(Math.max(lo, B.R * f));
  var RECIPES = {
    pop(B) {
      ball(B, B.R, 0, 0, 0), B.r() < 0.5 && ball(B, R_(B, 0.6), (B.r() - 0.5) * B.R, (B.r() - 0.5) * B.R, 3 + B.r() * 6), B.r() < 0.2 && ring(B, "thin", 1, 3 + B.R * 0.1, 10), sparks(B, 6, 2), B.smoke = 1 + (B.r() * 2 | 0), B.flash = B.R >= 16 ? 1 : 0;
    },
    burst(B) {
      ball(B, B.R, 0, 0, 0);
      let n = 2 + (B.r() * 2 | 0);
      for (let k = 0; k < n; k++) {
        let a = B.r() * 6.28, d = B.R * (0.5 + B.r() * 0.7);
        ball(B, R_(B, 0.4 + B.r() * 0.3), Math.cos(a) * d, Math.sin(a) * d, 3 + B.r() * 18);
      }
      tongues(B, B.r() * 4 | 0, 0, B.R * 2), B.r() < 0.7 && ring(B, "thin", 1, 3 + B.R * 0.12, 14), sparks(B, 12, 2.6), B.smoke = 3 + (B.r() * 3 | 0), B.flash = 2;
    },
    fuel(B) {
      ball(B, B.R, 0, 0, 0, 0, B.r() < 0.5 ? "oil" : "fuel");
      let n = 3 + (B.r() * 3 | 0);
      for (let k = 0; k < n; k++) {
        let a = B.r() * 6.28, d = B.R * (0.4 + B.r() * 0.9);
        ball(B, R_(B, 0.35 + B.r() * 0.35), Math.cos(a) * d, Math.sin(a) * d, 4 + B.r() * 26, 0, B.r() < 0.4 ? "oil" : "fuel");
      }
      tongues(B, 3 + (B.r() * 4 | 0), 0, B.R * 2.2), B.r() < 0.5 && ring(B, B.r() < 0.5 ? "dust" : "thin", 2, 2 + B.R * 0.08, 24), sparks(B, 16, 3), B.smoke = 6 + (B.r() * 5 | 0), B.flash = 2, B.patch = 30 + (B.r() * 30 | 0);
    },
    string(B) {
      let n = 4 + (B.r() * 5 | 0), a = B.dir != null ? B.dir : B.r() * 6.28, step = B.R * 0.8;
      for (let k = 0; k < n; k++)
        ball(
          B,
          R_(B, k === 0 ? 1 : 0.5 + B.r() * 0.4),
          Math.cos(a) * step * k + (B.r() - 0.5) * 6,
          Math.sin(a) * step * k + (B.r() - 0.5) * 6,
          k * (3 + B.r() * 3)
        );
      sparks(B, 10, 2.4), B.smoke = n, B.flash = 1;
    },
    reactor(B) {
      ball(B, B.R, 0, 0, 0, 0, "reactor");
      for (let k = 0; k < 2; k++) {
        let a = B.r() * 6.28, d = B.R * 0.7;
        ball(B, R_(B, 0.35), Math.cos(a) * d, Math.sin(a) * d, 6 + B.r() * 14, 0, "electric");
      }
      ring(B, "double", 0, 5 + B.R * 0.14, 18), tongues(B, 6 + (B.r() * 5 | 0), 0, B.R * 2.4), sparks(B, 20, 3.4), B.smoke = 6 + (B.r() * 3 | 0), B.smokeFlav = "reactor", B.flash = 3;
    },
    crackle(B) {
      let n = 2 + (B.r() * 3 | 0);
      for (let k = 0; k < n; k++)
        ball(B, B.r() < 0.6 ? 8 : 12, (B.r() - 0.5) * B.R * 1.6, (B.r() - 0.5) * B.R * 1.6, k * (2 + B.r() * 8), 2, "electric");
      sparks(B, 18, 2.2), B.smoke = 2, B.smokeFlav = "electric";
    },
    rupture(B) {
      tongues(B, 5 + (B.r() * 5 | 0), 0, B.R * 2.6), ball(B, B.R, 0, 0, 4);
      for (let k = 0; k < 2; k++) {
        let a = (B.dir ?? B.r() * 6.28) + (B.r() - 0.5) * 1.2, d = B.R * (0.6 + B.r() * 0.6);
        ball(B, R_(B, 0.45), Math.cos(a) * d, Math.sin(a) * d, 8 + B.r() * 12);
      }
      ring(B, "ellipse", 4, 4 + B.R * 0.12, 18), sparks(B, 14, 3), B.smoke = 4 + (B.r() * 3 | 0), B.flash = 2;
    }
  };
  function makeBlast(recipe, wx, wy, u, frame, o = {}) {
    let R = snapR(o.R || 24), r = mulberry2(o.seed ?? Math.round(wx * 16) * 73856093 ^ Math.round(wy * 16) * 19349663 ^ frame * 83492791), flav = o.flav && FLAVOURS[o.flav] ? o.flav : "fuel", B = {
      recipe,
      wx,
      wy,
      u: Math.max(0.25, u),
      R,
      flav,
      smokeFlav: null,
      r,
      t: -((o.delay ?? 0) | 0),
      dir: o.dir,
      balls: [],
      rings: [],
      tongues: [],
      sparks: [],
      smoke: 0,
      flash: 0,
      patch: 0,
      fired: false,
      strength: 1,
      end: 40
    };
    return (RECIPES[recipe] || RECIPES.burst)(B), B.smokeFlav = B.smokeFlav || flav, B.strength = (STRENGTH[recipe] || 1) * (R / 24), B.end = Math.max(
      ...B.balls.map((b) => b.delay + b.rate * b.s.N),
      ...B.rings.map((g) => g.delay + g.life),
      ...B.tongues.map((g) => g.delay + g.max),
      40,
      B.patch
    ), B;
  }
  function stepParts(B, puff) {
    B.fired = true;
    for (let tg of B.tongues)
      B.t < tg.delay || (tg.life++, tg.x += Math.cos(tg.a) * tg.v, tg.y += Math.sin(tg.a) * tg.v, tg.v *= 0.9, tg.trail.unshift([tg.x, tg.y]), tg.trail.length > 8 && tg.trail.pop(), tg.life === tg.max && puff(tg.x, tg.y, Math.cos(tg.a) * 0.3, Math.sin(tg.a) * 0.3 - 0.1, 1, 36 + B.r() * 24));
    for (let s of B.sparks)
      s.life++, s.x += s.vx, s.y += s.vy, s.vx *= 0.95, s.vy *= 0.95;
    for (let b of B.balls) {
      let age = B.t - b.delay, at2 = Math.round(b.rate * b.s.N * 0.55);
      if (age !== at2) continue;
      let n = Math.max(2, Math.round(B.smoke * 1.6 * b.s.R / (B.R * (B.balls.length > 1 ? 1.4 : 1))));
      for (let k = 0; k < n; k++) {
        let a = B.r() * 6.28, d = b.s.R * (0.2 + B.r() * 0.5), si = Math.min(5, Math.max(1, Math.round(Math.log2(b.s.R / 4)) + (B.r() * 2 | 0)));
        puff(
          b.dx + Math.cos(a) * d,
          b.dy + Math.sin(a) * d,
          Math.cos(a) * (0.2 + B.r() * 0.5),
          Math.sin(a) * (0.2 + B.r() * 0.5) - 0.12,
          si,
          36 + B.r() * 36
        );
      }
    }
  }
  function paintAhead(list, budget = 2, ready) {
    for (let B of list)
      if (!(B.t < -8))
        for (let b of B.balls) {
          let age = B.t + 2 - b.delay;
          if (age < 0) continue;
          let f = age / b.rate | 0;
          if (f >= b.s.N) continue;
          let had = b.s.frames[f];
          if (had) {
            if (!ready || !ready(had)) continue;
          } else {
            let s = frameOf(b.s, f);
            ready && ready(s);
          }
          if (--budget <= 0) return;
        }
  }
  function drawRing(vx, B, g, cx, cy, ps, gx, gy) {
    let t = B.t - g.delay;
    if (t < 0 || t >= g.life) return;
    let pal = FLAVOURS[B.flav].pal, sm = FLAVOURS[B.smokeFlav || B.flav].smoke, u = t / g.life, parts = g.kind === "double" ? [
      [g.sp * 1.6, pal[0], 1, 0],
      [g.sp, pal[2], 2, 3]
    ] : [[g.sp, null, g.size, 0]];
    for (let [sp, col0, size, lag] of parts) {
      let tt = t - lag;
      if (tt < 0) continue;
      let R = 4 + tt * sp;
      if (R > 260) continue;
      let c = col0 ?? (g.kind === "dust" ? sm[(tt >> 2) % 2] : u < 0.25 ? pal[0] : u < 0.55 ? pal[2] : pal[4]), keep = (g.kind === "dust" ? 0.55 : 1) - u, ca = Math.cos(g.rot), sa = Math.sin(g.rot), stp = Math.max(0.012, 1.6 / R), lx = 1e9, ly = 1e9;
      for (let a = 0; a < 6.283; a += stp) {
        let ex = Math.cos(a) * R, ey = Math.sin(a) * R * g.ratio, x = Math.round(ex * ca - ey * sa), y = Math.round(ex * sa + ey * ca);
        x === lx && y === ly || (lx = x, ly = y, bayerAt(x + gx, y + gy) < keep && vx.rect(cx + x * ps, cy + y * ps, size * ps, size * ps, c));
      }
    }
  }
  function drawBlast(vx, B, cx, cy, ps, calm, gx = 0, gy = 0, flash = !calm) {
    if (B.t < 1) return;
    let pal = FLAVOURS[B.flav].pal, blit = (s, ax, ay, fl, tn) => vx.sprite(s, cx + (ax - (s.w >> 1)) * ps, cy + (ay - (s.h >> 1)) * ps, ps, fl, tn);
    if (!calm) for (let g of B.rings) drawRing(vx, B, g, cx, cy, ps, gx, gy);
    for (let b of B.balls) {
      let age = B.t - b.delay;
      if (age < 0) continue;
      let f = age / b.rate | 0;
      f >= b.s.N || blit(frameOf(b.s, f), b.dx, b.dy, b.fl, b.tn);
    }
    if (B.patch && B.t > 10 && B.t < B.patch)
      for (let k = 0; k < 3; k++) {
        let s = setOf("fuel", 8, k % 3), f = 2 + (B.t + k * 3 >> 2) % 5, a = k * 2.1 + B.t * 0.05;
        blit(frameOf(s, f), Math.round(Math.cos(a) * B.R * 0.4), Math.round(Math.sin(a) * B.R * 0.3 - (B.t & 3)), (k & 1) === 1, 0);
      }
    for (let tg of B.tongues) {
      if (B.t < tg.delay || tg.life >= tg.max) continue;
      let u = tg.life / tg.max;
      for (let k = 0; k < tg.trail.length - 1; k++) {
        let [x0, y0] = tg.trail[k], [x1, y1] = tg.trail[k + 1], n = Math.max(1, Math.ceil(hyp2(x1 - x0, y1 - y0))), ci = Math.min(pal.length - 1, k + (u * 3 | 0)), w = k < 2 && u < 0.6 ? 2 : 1;
        for (let q = 0; q < n; q++) {
          let px = Math.round(x0 + (x1 - x0) * q / n), py = Math.round(y0 + (y1 - y0) * q / n);
          u > 0.5 && bayerAt(px + gx, py + gy) > 1.5 - u || vx.rect(cx + px * ps, cy + py * ps, w * ps, w * ps, pal[ci]);
        }
      }
    }
    for (let s of B.sparks) {
      if (s.life >= s.max) continue;
      let u = s.life / s.max, c = u < 0.3 ? pal[0] : u < 0.6 ? pal[2] : pal[4], x = Math.round(s.x), y = Math.round(s.y);
      if (vx.rect(cx + x * ps, cy + y * ps, ps, ps, c), u < 0.5) {
        let sp = hyp2(s.vx, s.vy) || 1;
        vx.rect(cx + Math.round(x - s.vx / sp * 2) * ps, cy + Math.round(y - s.vy / sp * 2) * ps, ps, ps, c);
      }
    }
    if (flash && B.flash && B.t <= B.flash + 2) {
      let s = flashSprite(snapR(B.R * (0.45 + 0.1 * B.flash)), Math.max(0, Math.min(2, B.t - B.flash)), FLASH);
      blit(s, 0, 0, false, 0);
    }
  }
  var makeCanvas = (w, h) => {
    if (typeof document > "u") return new OffscreenCanvas(w, h);
    let c = document.createElement("canvas");
    return c.width = w, c.height = h, c;
  };
  var SpriteCanvases = class {
    constructor(make = makeCanvas) {
      this.make = make;
      this.kept = /* @__PURE__ */ new Map();
    }
    has(s) {
      return this.kept.has(s.id);
    }
    of(s) {
      let c = this.kept.get(s.id);
      if (!c) {
        c = this.make(s.w, s.h);
        let x = c.getContext("2d"), im = x.createImageData(s.w, s.h);
        im.data.set(s.data), x.putImageData(im, 0, 0), this.kept.set(s.id, c);
      }
      return c;
    }
  };
  var MAX_PUFFS = 160;
  var KEPT = /* @__PURE__ */ new WeakMap();
  var css2 = (c) => "#" + c.toString(16).padStart(6, "0");
  function createBlasts(K, onBlast) {
    let shared = K.envKey && KEPT.get(K.envKey);
    if (!shared) {
      let kept = new SpriteCanvases((w, h) => K.canvasOf(w, h));
      shared = { pics: kept, ahead: new PaintAhead(kept) }, K.envKey && KEPT.set(K.envKey, shared);
    }
    let { pics, ahead } = shared, ready = (s) => !pics.has(s) && !!pics.of(s), list = [], puffs = [], frame = 0, lastPop = -99, lastRing = -99, emit = (what, e) => K.emit && K.emit(what, e);
    function add(recipe, x, y, o = {}) {
      let seed = o.seed ?? x * 73856093 ^ y * 19349663 ^ frame * 83492791 ^ list.length, B = makeBlast(recipe, x, y, 1, frame, { ...o, seed });
      return B.x = Math.round(x), B.y = Math.round(y), B.layer = o.layer || "in", B.quiet = !!o.quiet, list.push(B), B;
    }
    function puff(x, y, flav, vx = 0, vy = 0, si = 1, max = 50, layer = "in") {
      puffs.length > MAX_PUFFS || puffs.push({ x, y, vx, vy, flav: FLAVOURS[flav] ? flav : "fuel", si, s0: si, life: 0, max, layer });
    }
    function step() {
      frame++;
      for (let B of list) {
        if (B.t++, B.t < 1) continue;
        let outside = B.layer === "out";
        if (B.fired || (B.fired = true, onBlast && onBlast(B.x, B.y, B.strength, B.R * 3.2, B.flav, B.layer, B)), !B.quiet) {
          for (let b of B.balls)
            !b.main && B.t === Math.max(1, b.delay) && frame - lastPop >= 5 && (lastPop = frame, emit("pop", { x: B.x + b.dx, y: B.y + b.dy, size: +(b.s.R / 24).toFixed(2), flavour: b.s.flav, outside }));
          for (let g of B.rings)
            B.t === Math.max(1, g.delay) && frame - lastRing >= 6 && (lastRing = frame, emit("ring", { x: B.x, y: B.y, outside }));
        }
        stepParts(B, (ax, ay, vx, vy, si, max) => puff(B.x + ax, B.y + ay, B.smokeFlav || B.flav, vx, vy, si, max, B.layer));
      }
      list = list.filter((B) => B.t < B.end), paintAhead(list, 2, ready);
      for (let p of puffs)
        p.life++, p.x += p.vx, p.y += p.vy, p.vx *= 0.985, p.vy *= 0.985, p.si = Math.min(5, p.s0 + (p.life / p.max * 2.2 | 0));
      puffs = puffs.filter((p) => p.life < p.max);
    }
    function draw(ctx, layer, which = "all") {
      let calm = !!(K.calm && K.calm()), surface = {
        rect(x, y, w, h, c) {
          ctx.fillStyle = css2(c), ctx.fillRect(x, y, w, h);
        },
        sprite(s, x, y, ps, flip = false, turn = 0) {
          let c = pics.of(s);
          if (!flip && !turn) {
            ctx.drawImage(c, x, y);
            return;
          }
          let h = s.w >> 1;
          ctx.save(), ctx.translate(x + h, y + h), turn && ctx.rotate(turn * 1.5707963267948966), flip && ctx.scale(-1, 1), ctx.drawImage(c, -h, -h), ctx.restore();
        }
      };
      if (which !== "young")
        for (let p of puffs) {
          if (p.layer !== layer) continue;
          let density = 4 - Math.floor(p.life / p.max * 4);
          if (density < 1) continue;
          let r = PUFF_R[p.si];
          surface.sprite(plainPuff(p.flav, r, density), Math.round(p.x) - r, Math.round(p.y) - r, 1);
        }
      for (let B of list)
        B.layer !== layer || B.t < 1 || (which === "young" ? B.t >= 30 : which === "old" && B.t < 30) || drawBlast(surface, B, B.x, B.y, 1, calm, B.x, B.y, true);
    }
    return {
      add,
      puff,
      step,
      draw,
      /** Queue these fireballs to be painted ahead; warm(budget) then paints that many pixels of them. */
      want: (flav, R) => ahead.want(flav, R),
      warm: (budget) => ahead.warm(budget),
      get count() {
        return list.length;
      },
      get smoke() {
        return puffs.length;
      },
      /** The blasts going off now. */
      get list() {
        return list;
      },
      clear() {
        list = [], puffs = [];
      },
      /** As when it was made: nothing burning, and its own count of frames from the start. */
      fresh() {
        list = [], puffs = [], frame = 0, lastPop = lastRing = -99;
      }
    };
  }
  var rgb2 = (c) => [c >> 16, c >> 8 & 255, c & 255];
  var FLAVOURS2 = Object.fromEntries(Object.entries(FLAVOURS).map(([k, v]) => [k, { pal: v.pal.map(rgb2), smoke: v.smoke.map(rgb2) }]));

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
  var dz3 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var ramp2 = (r, t, x, y) => {
    t = Math.max(0, Math.min(1, t)) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz3(x, y) < t - b ? 1 : 0))];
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
  var CACHE = /* @__PURE__ */ new WeakMap();
  function createAnnihilation(K) {
    let A = null;
    const C = CACHE.get(K.envKey) || { tiles: null };
    if (K.envKey) CACHE.set(K.envKey, C);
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
    const at2 = (s, fn) => A.plan.push([S60(s), fn]);
    const spread = ([t0, t1, n, how], fn) => {
      for (let k = 0; k < n; k++) at2(t0 + (n > 1 ? (t1 - t0) * (how === "walk" ? k / (n - 1) : rnd()) : 0), () => fn(k, n, how));
    };
    function inside(recipe, x, y, o) {
      return kit.add(recipe, x, y, { ...o, layer: "in", seed: seed() });
    }
    function schedule(A2) {
      const P = A2.P;
      const list = K.insts().slice().sort((a, b) => Math.hypot(a.cx - A2.x, a.cy - A2.y) - Math.hypot(b.cx - A2.x, b.cy - A2.y));
      const n = P.near ? Math.ceil(list.length * 0.5) : list.length;
      list.slice(0, n).forEach((i, k) => at2(P.cascade[0] + (P.cascade[1] - P.cascade[0]) * (k / Math.max(1, n - 1)), () => {
        K.breakInstrument(i, 2, [i.cx | 0, i.cy | 0], true);
        K.sparks(i.cx, i.cy, 6, true);
        K.shake(6);
        if (rnd() < 0.45) inside(rnd() < 0.6 ? "crackle" : "pop", i.cx, i.cy, { R: rnd() < 0.5 ? 12 : 16, flav: rnd() < 0.6 ? "electric" : "fuel", quiet: true });
      }));
      for (let k = 0; k < P.fires; k++) at2(P.cascade[0] + rnd() * (P.cascade[1] - P.cascade[0]), () => {
        const i = list[rnd() * list.length | 0];
        K.fire(i ? i.cx : 60 + rnd() * 280, i ? i.cy : 280, 0.6 + rnd() * 0.4);
      });
      if (P.power != null) at2(P.power, () => {
        K.power(false);
        K.emit("powerdown", {});
      });
      if (P.flicker) for (let s = 0.1; s < P.cascade[1]; s += 0.15 + rnd() * 0.15) at2(s, () => K.flicker());
      if (P.surge != null) at2(P.surge, () => {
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
        panes.forEach((p, k) => at2(P.panes.all - 0.03 * k, () => K.blowout(p.i)));
        at2(P.panes.all, () => K.emit("breach", {}));
      }
      if (P.panes.stagger) {
        const ps = panes.slice().sort(() => rnd() - 0.5);
        ps.forEach((p, k) => at2(P.panes.stagger[0] + (P.panes.stagger[1] - P.panes.stagger[0] - 0.45) * (k / Math.max(1, ps.length - 1)), () => K.fail(p.i)));
        at2(P.panes.stagger[1], () => K.emit("breach", {}));
      }
      if (P.panes.side) {
        const ps = panes.slice().sort((a, b) => (b.cx - a.cx) * A2.sides);
        ps.slice(0, Math.max(1, Math.ceil(ps.length / 2))).forEach((p, k) => at2(P.panes.side[k % 2], () => K.fail(p.i)));
        at2(P.panes.side[1] + 0.45, () => K.emit("breach", {}));
      }
      if (P.panes.near != null) {
        const ps = panes.slice().sort((a, b) => Math.hypot(a.cx - A2.x, a.cy - A2.y) - Math.hypot(b.cx - A2.x, b.cy - A2.y)).slice(0, Math.max(1, Math.ceil(panes.length / 2)));
        at2(0, () => K.hit("missile", A2.x, A2.y));
        ps.forEach((p, k) => at2(P.panes.near + 0.03 * k, () => K.blowout(p.i)));
        at2(P.panes.near, () => K.emit("breach", {}));
      }
      if (P.panes.one != null && panes.length && rnd() < 0.6) at2(P.panes.one, () => K.fail(panes[rnd() * panes.length | 0].i));
      for (const b of P.booms) spread(b, (k, n2, how) => boomOut(how, k, n2));
      if (P.tank != null) at2(P.tank, () => boomOut("tank"));
      for (const e of P.ejects) spread(e, (k, n2, how) => {
        eject(how);
        if (how !== "drift" && rnd() < 0.6) eject(how === "slab" ? "slab" : how);
      });
      if (P.ring != null) at2(P.ring, () => {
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
        at2(Math.max(0, P.breakup - 0.25), () => cluster(9));
        at2(Math.max(0, P.breakup - 0.1), () => {
          A2.pre = 0;
        });
        at2(P.breakup + 0.02, () => {
          for (let k = 0; k < P.wave; k++) rear(false, true);
        });
        for (let k = 0; k < 5; k++) at2(P.breakup + 0.12 + k * (0.12 + rnd() * 0.1), () => boomOut(k % 2 ? "far" : k === 2 ? "tank" : null));
        at2(P.breakup, () => breakup());
        if (P.after) spread(P.after, () => after());
      }
      at2(P.dark, () => {
        if (A2.darkAt != null) return;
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
      if ((A.gunsGone || 0) < m.guns.length && how !== "drift" && rnd() < 0.3) {
        const order = m.guns.map((g2, k) => [g2, k]).sort((a, b) => (Math.sign(b[0].x - VPX) === A.sides) - (Math.sign(a[0].x - VPX) === A.sides) || a[1] - b[1]);
        const g = order[A.gunsGone || 0][0];
        A.gunsGone = (A.gunsGone || 0) + 1;
        type = "gun";
        X = g.x - VPX;
        Y = g.y - VPY + 8;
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
      const { cols, rows, cw, ch, sx, sy, own: own6, clear, WX, WY, J } = C2;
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
          own6[j] = best;
        }
      }
    }
    function breakup() {
      if (K.calm()) {
        A.stage = "dark";
        A.darkAt = A.f;
        A.skipBreak = true;
        K.emit("breakup", { pieces: 0 });
        K.emit("dark", {});
        return;
      }
      cutRows(H);
      const snap = A.snap || K.canvasOf(VW, H), sxc = snap.getContext("2d");
      if (!A.snap) sxc.drawImage(K.canvas, 0, 0);
      const src = sxc.getImageData(0, 0, VW, H).data, { own: own6, N } = A.cut, r = A.sr;
      const box = new Int16Array(N * 4);
      for (let k = 0; k < N; k++) {
        box[k * 4] = X1;
        box[k * 4 + 1] = H;
        box[k * 4 + 2] = X0 - 1;
        box[k * 4 + 3] = -1;
      }
      for (let y = 0, j = 0; y < H; y++) for (let x = X0; x < X1; x++, j++) {
        const k = own6[j];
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
        const k = own6[j];
        if (k < 0 || src[j * 4 + 3] < 8) continue;
        const m = made[k], d = m.d;
        m.n++;
        const o = ((y - box[k * 4 + 1]) * (box[k * 4 + 2] - box[k * 4] + 1) + (x - box[k * 4])) * 4, edge = own6[j - 1] !== k || own6[j + 1] !== k || own6[j - VW] !== k || own6[j + VW] !== k;
        const t = edge ? 0.75 : own6[j - 2] !== k || own6[j + 2] !== k || own6[j - 2 * VW] !== k || own6[j + 2 * VW] !== k ? 0.25 : 0;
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
      let put2 = A.white > 1 ? Math.ceil(A.pieces.length / Math.max(1, A.white - 1)) : A.pieces.length;
      for (const p of A.pieces) if (p.pend && put2-- > 0) {
        p.pend.cx.putImageData(p.pend.im, 0, 0);
        p.pend.gx.putImageData(p.pend.gm, 0, 0);
        p.pend = null;
      }
      const fall = A.down ? A.down() || [0, 1] : null;
      for (const p of A.pieces) {
        p.age++;
        if (!fall || p.age < 30) {
          p.vx += p.ux * p.push;
          p.vy += p.uy * p.push;
        }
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

  // src/armmarks.js
  var PLASMA = ["#ffe1ff", "#eb78ff", "#7a28b4"];
  var ARC = ["#f0f8ff", "#78beff", "#2c5cc0"];
  var FIRE = ["#fff2b0", "#ff9632", "#b03414"];
  var SOOT = [14, 11, 11];
  var TAU = Math.PI * 2;
  var LICK_FRAMES = 110;
  function createArmMarks({ G: G2, M, dots, line, BAYER: BAYER3, choose, markA, crack, heatChecks, hole, frameHole, onGlass, bare, CR, CS, CHIP, DARK }) {
    const dith = (x, y, v) => (BAYER3[y & 3][x & 3] + 0.5) / 16 < v;
    function pool(m, r, w, cx, cy, R, c) {
      const e = Math.ceil(R * 1.8), s = m.seed % 97;
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
        const a = Math.atan2(j, i), d = Math.hypot(i, j) / (R * (0.88 + 0.13 * Math.sin(a * 3 + s) + 0.08 * Math.sin(a * 7 - s))), X = Math.round(cx + i), Y = Math.round(cy + j);
        if (d < 0.5) {
          w(X, Y, r() < 0.16 ? c[2] : c[0]);
          m.glow.push([X, Y, d * 0.5]);
        } else if (d < 0.82) {
          w(X, Y, r() < 0.15 ? c[2] : c[1]);
          m.glow.push([X, Y, d * 0.7]);
        } else if (d < 1.02) {
          w(X, Y, i + j < 0 ? c[2] : c[0]);
          m.glow.push([X, Y, 0.62]);
        } else if (d < 1.75 && dith(X, Y, 0.75 * (1.75 - d))) w(X, Y, c[3]);
      }
    }
    function run(m, r, w, x, y, L, c) {
      let X = Math.round(x);
      for (let k = 0; k < L; k++) {
        const Y2 = Math.round(y) + k;
        if (r() < 0.1) X += r() < 0.5 ? -1 : 1;
        w(X, Y2, c[1]);
        w(X + 1, Y2, c[0]);
        if (r() < 0.3) w(X - 1, Y2, c[2]);
        m.glow.push([X, Y2, 0.15 + 0.4 * (k / L)]);
      }
      const Y = Math.round(y) + Math.round(L);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [2, 0], [0, 2]]) {
        w(X + i, Y + j, i + j < 1 ? c[2] : c[0]);
        m.glow.push([X + i, Y + j, 0.3]);
      }
    }
    function plasma(m, r, w, c, v) {
      m.glow = [];
      const a = markA(m);
      if (v === "splash") {
        const R = 6 + r() * 2.5, n = 8 + (r() * 5 | 0);
        pool(m, r, w, m.x, m.y, R, c);
        for (let k = 0; k < n; k++) {
          const t = k / n * TAU + r() * 0.6, d = R + 4 + r() * 13, ct = Math.cos(t), st = Math.sin(t);
          for (let q = R + 1; q < d; q += 1) if (r() < 0.55) {
            const X = Math.round(m.x + ct * q), Y = Math.round(m.y + st * q);
            w(X, Y, c[1]);
            m.glow.push([X, Y, 0.5]);
          }
          pool(m, r, w, m.x + ct * d, m.y + st * d, 1.3 + r() * 1.5, c);
        }
        for (let k = 0; k < 2; k++) run(m, r, w, m.x + (r() - 0.5) * R * 1.4, m.y + R * 0.7, 5 + r() * 8, c);
      } else if (v === "run") {
        const R = 5 + r() * 2;
        pool(m, r, w, m.x, m.y, R, c);
        const n = 4 + (r() * 2 | 0);
        for (let k = 0; k < n; k++) run(m, r, w, m.x - R + (k + 0.5) / n * R * 2, m.y + R * 0.6, 8 + r() * 26, c);
      } else {
        const L = 9 + r() * 9;
        for (let k = -2; k <= 2; k++) pool(m, r, w, m.x + Math.cos(a) * L * k * 0.5, m.y + Math.sin(a) * L * k * 0.5, 5.2 - Math.abs(k) * 1.2 + r(), c);
        for (let k = 0; k < 3; k++) run(m, r, w, m.x + (r() - 0.5) * L * 1.6, m.y + 3, 4 + r() * 12, c);
      }
    }
    function tree(r, x, y, a, len, depth, ink, stop) {
      for (let k = 0; k < len; k++) {
        if (k % 3 === 0) a += (r() - 0.5) * 1.3;
        x += Math.cos(a);
        y += Math.sin(a);
        if (!stop(Math.round(x), Math.round(y))) return;
        ink(Math.round(x), Math.round(y), depth);
        if (depth < 3 && k > 2 && r() < 0.13) tree(r, x, y, a + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.6), len * (0.3 + r() * 0.35), depth + 1, ink, stop);
      }
    }
    function arc(m, r, v, ink, stop) {
      m.glow = [];
      const a = markA(m), had = /* @__PURE__ */ new Set(), put2 = (x, y, d) => {
        ink(x, y, d);
        const k = y * 4096 + x;
        if (!had.has(k)) {
          had.add(k);
          m.glow.push([x, y, 0.08 + d * 0.16]);
        }
      };
      if (v === "star") {
        const n = 6 + (r() * 3 | 0);
        for (let k = 0; k < n; k++) tree(r, m.x, m.y, k / n * TAU + r() * 0.5, 14 + r() * 16, 1, put2, stop);
      } else if (v === "tree") for (let k = 0; k < 4; k++) tree(r, m.x, m.y, a + (k - 1.5) * 0.45 + (r() - 0.5) * 0.3, 26 + r() * 24, 0, put2, stop);
      else for (const s of [0, Math.PI]) {
        tree(r, m.x, m.y, a + s, 34 + r() * 22, 0, put2, stop);
        tree(r, m.x, m.y, a + s + (r() - 0.5) * 1.6, 12 + r() * 12, 1, put2, stop);
      }
    }
    function plume(m, r, pen, x, y, w, h, f = 1) {
      const s = r() * 6, lean = (r() - 0.5) * 0.3;
      x = Math.round(x);
      y = Math.round(y);
      for (let j = -Math.ceil(h); j <= w * 0.4; j++) {
        const u = j < 0 ? -j / h : 0, half = j < 0 ? w * (1 - u ** 2.2) * (0.85 + 0.25 * Math.sin(j * 0.32 + s)) : w * Math.sqrt(Math.max(0, 1 - (j / (w * 0.4)) ** 2));
        for (let i = -Math.ceil(half); i <= half; i++) {
          const X = x + i + Math.round(lean * -j), Y = y + j, dn = (1 - Math.abs(i) / (half + 0.5)) * 1.5, v = Math.min(1, dn) * (1 - u * 0.85) * 1.1 * f;
          if (dith(X, Y, v)) pen(X, Y, v > 0.42 ? [...SOOT, v > 0.75 ? 232 : 190] : [78, 70, 66, 120]);
        }
      }
      m.lick.push(...Array.from({ length: Math.max(1, Math.round(w / 3.5)) }, (_, k, n = Math.max(1, Math.round(w / 3.5))) => [x - w * 0.75 + (k + 0.5) / n * w * 1.5, y + 1 + r() * 2, h * (0.3 + r() * 0.3), 1.6 + r() * 1.6, r() * 6]));
    }
    function flame(m, r, pen, v) {
      m.glow = [];
      m.lick = [];
      if (v === "plume") plume(m, r, pen, m.x, m.y, 8 + r() * 4, 30 + r() * 14);
      else if (v === "licks") {
        const n = 3 + (r() * 2 | 0);
        for (let k = 0; k < n; k++) plume(m, r, pen, m.x + (k - (n - 1) / 2) * (8 + r() * 3), m.y + r() * 5, 3.5 + r() * 2, 16 + r() * 24);
      } else {
        plume(m, r, pen, m.x, m.y, 19 + r() * 7, 13 + r() * 6);
        plume(m, r, pen, m.x + (r() - 0.5) * 14, m.y, 7, 24 + r() * 8, 0.8);
      }
    }
    const spread = (m, r, v, n, R) => Array.from({ length: n }, () => {
      const t = r() * TAU, d = Math.sqrt(r()) * R, a = markA(m);
      let x = Math.cos(t) * d, y = Math.sin(t) * d;
      if (v === "swath") {
        x *= 1.6;
        y *= 0.42;
      } else if (v === "close") {
        x *= 0.55;
        y *= 0.55;
      }
      return v === "swath" ? [m.x + x * Math.cos(a) - y * Math.sin(a), m.y + x * Math.sin(a) + y * Math.cos(a)] : [m.x + x, m.y + y];
    });
    const GP = [[72, 26, 84, 238], [186, 112, 204, 222], [248, 214, 255, 235], [150, 50, 178, 120]], MP = [[22, 10, 26, 255], [112, 62, 126, 255], [206, 160, 214, 255], [104, 44, 122, 190]];
    const pick3 = (r, where, type, m) => choose(r, MARK_VARIANTS[where][type], m.v);
    const glass = {
      plasma(m, r) {
        const v = pick3(r, "glass", "plasma", m);
        plasma(m, r, G2, GP, v);
        heatChecks(m.x, m.y, 8, 6, r);
      },
      arc(m, r) {
        const v = pick3(r, "glass", "arc", m);
        arc(m, r, v, (x, y, d) => {
          G2(x, y, [[255, 255, 255, 250], [226, 240, 255, 225], [170, 206, 250, 180], [140, 180, 236, 130]][d]);
          if (d < 2) G2(x + 1, y + 1, [70, 110, 190, 90]);
        }, onGlass);
        for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
          const d = Math.hypot(i, j), X = m.x + i | 0, Y = m.y + j | 0;
          if (d < 1.5) G2(X, Y, [18, 20, 34, 235]);
          else if (d < 2.6) G2(X, Y, CHIP);
          else if (d < 4.4 && dith(X, Y, 0.5)) G2(X, Y, [200, 220, 250, 150]);
        }
      },
      flame(m, r) {
        flame(m, r, G2, pick3(r, "glass", "flame", m));
        heatChecks(m.x, m.y, 4, 4, r);
      },
      flak(m, r) {
        const v = pick3(r, "glass", "flak", m), pts = spread(m, r, v, 26 + (r() * 11 | 0), 24 + r() * 8);
        pts.forEach(([x, y], k) => {
          x = Math.round(x);
          y = Math.round(y);
          const big = k % 9 === 0;
          for (let q = 0; q < (big ? 3 : 0); q++) crack(x, y, r() * TAU, 3 + r() * 5, false, r);
          if (big) hole(x, y, 0.6, r);
          else {
            G2(x, y, [10, 10, 16, 235]);
            G2(x + 1, y, r() < 0.5 ? CHIP : CR);
            G2(x, y - 1, CHIP);
            G2(x - 1, y, CR);
            G2(x + 1, y + 1, [24, 24, 32, 170]);
            if (r() < 0.5) G2(x, y + 1, CS);
          }
          if (r() < 0.5) G2(x + (r() - 0.5) * 8, y + (r() - 0.5) * 8, [...SOOT, 150]);
        });
      }
    };
    const keep = (m) => {
      m.glow = m.glow.filter(([x, y]) => bare(x, y));
    };
    const frame = {
      plasma(m, r) {
        plasma(m, r, M, MP, pick3(r, "frame", "plasma", m));
        keep(m);
      },
      arc(m, r) {
        arc(m, r, pick3(r, "frame", "arc", m), (x, y, d) => {
          M(x, y, d < 2 ? [12, 12, 20, 255] : [30, 32, 48, 230]);
          if (d < 3) {
            M(x - 1, y - 1, [86, 116, 186, 200]);
            M(x + 1, y + 1, [48, 62, 112, 170]);
          }
        }, () => true);
        keep(m);
        frameHole(m.x, m.y, 0.6, r);
      },
      flame(m, r) {
        const v = pick3(r, "frame", "flame", m);
        flame(m, r, M, v);
        for (let k = 0; k < 9; k++) {
          const x = m.x + (r() - 0.5) * 16, y = m.y - r() * 10;
          M(x, y, STEEL[3]);
          M(x + 1, y + 1, STEEL[0]);
        }
      },
      // the paint blistered under it
      flak(m, r) {
        spread(m, r, pick3(r, "frame", "flak", m), 10 + (r() * 6 | 0), 19 + r() * 6).forEach(([x, y], k) => {
          if (k % 3 === 0) frameHole(x, y, 0.55, r);
          else {
            M(x, y, [10, 10, 14, 255]);
            M(x + 1, y, STEEL[0]);
            M(x - 1, y - 1, STEEL[4]);
            M(x, y - 1, STEEL[4]);
            M(x + 1, y + 1, STEEL[3]);
          }
        });
      }
    };
    function glow(m, t, f, age, z = 1) {
      if (m.type === "plasma") dots(m.glow, PLASMA, (x, y, d) => d >= 0.75 - t * 0.7 ? -1 : d < 0.3 - t * 0.35 ? 0 : t < 0.6 && d < 0.6 - t * 0.4 ? 1 : 2);
      else if (m.type === "arc") {
        const u = t * 2.2;
        if (u < 1) dots(m.glow, ARC, (x, y, d) => {
          const n = x * 31 + y * 57 + (f >> 2) * 101 & 15;
          return n >= 15 * (1.15 - u) ? -1 : u < 0.25 && d < 0.5 || n < 5 ? 0 : d < 0.3 || u < 0.5 ? 1 : 2;
        });
      } else if (m.type === "flame") {
        if (age > LICK_FRAMES) return;
        const k = 1 - age / LICK_FRAMES;
        for (const [x, y, h0, w0, ph] of m.lick) {
          const h = h0 * Math.min(1, k * 1.6) * (0.75 + 0.25 * Math.sin(f * 0.31 + ph * 3)) * z, w = w0 * (0.6 + 0.4 * k) * z;
          for (let q = 0; q < h; q++) {
            const u = q / h, hw = w * Math.sqrt(1 - u) * (1 - u * 0.35), cx = x + Math.sin(f * 0.19 + ph + q * 0.3) * u * 3.2 * z;
            line(cx - hw, y - q, cx + hw, y - q, u > 0.72 ? FIRE[2] : FIRE[1]);
            if (u < 0.55 && hw > 0.8) line(cx - hw * 0.45, y - q, cx + hw * 0.45, y - q, FIRE[0]);
          }
        }
      } else return false;
      return true;
    }
    return { glass, frame, glow };
  }

  // src/engine.js
  var FRAME_MS = 1e3 / 60;
  var GLOW_FRAMES = 150;
  var HB_MAX = 6;
  var HB_GAP = 8;
  var HIT_BLAST = { missile: { recipe: "burst", R: 24, out: ["burst", 32] }, collision: { recipe: "crackle", R: 16, out: ["pop", 16] }, flak: { recipe: "pop", R: 8, out: ["pop", 12], flav: "oil" } };
  var EMP_FRAMES = 84;
  var WAVE_FRAMES = 30;
  var MODULE_BLAST = { engine: "oil", reactor: "reactor", hydraulics: "chemical" };
  var MAX_DROPS = 6;
  var MAX_AGAIN = 48;
  var CONFX_PACK = 6e3;
  var own3 = (t, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(t, k);
  var num = (v, d = 0) => v !== null && v !== "" && typeof v !== "boolean" && Number.isFinite(+v) ? +v : d;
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
  function wideMap(d) {
    let m = WIDE_MAPS.get(d);
    if (m) return m;
    m = new Int8Array(MAX_W * H);
    let i = 0;
    for (const run of d.wide.rle.split(",")) {
      const [v, n] = run.split(":").map(Number);
      m.fill(v, i, i + n);
      i += n;
    }
    WIDE_MAPS.set(d, m);
    return m;
  }
  function idsAt(d, vw, shut) {
    if (vw === W || !d.wide || shut) return d.panes.map((_, p) => p);
    const m = wideMap(d), c0 = (MAX_W - vw) / 2, seen = /* @__PURE__ */ new Set();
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
    const at2 = (x, y) => y * VW + x + OX, xOf = (j) => j % VW - OX, yOf = (j) => j / VW | 0;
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
    const listeners = /* @__PURE__ */ Object.create(null);
    const emit = (ev, d) => {
      for (const f of listeners[ev] || []) f(d);
    };
    const ownHull = !!o.ownHull, background = o.background || "transparent";
    const ownFires = o.ownFires !== false;
    let calm = o.motion === "reduced";
    let screens = o.screens || {}, R = {};
    const PF = { cache: true, lighting: true, stats: false };
    const ext = { energy: 1, power: true };
    const WRAP = o.layout === "wrap";
    let wrapped = null;
    const wrapFor = (k) => WRAP && !(o.images && o.images[k]) ? wrapOf(k) : null;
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
    function dots(list, cs, of) {
      const by = cs.map(() => []);
      for (const [x, y, d] of list) {
        const k = of(x, y, d);
        if (k >= 0) by[k].push(Math.round(x), Math.round(y));
      }
      by.forEach((b, k) => {
        if (!b.length) return;
        vx.fillStyle = cs[k];
        for (let i = 0; i < b.length; i += 2) vx.fillRect(b[i], b[i + 1], 1, 1);
      });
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
      rawArt = [on, off, out];
      artOn = edged(on, true);
      artOff = edged(off, false);
      const thick = GLASS_LOOK[grade].edge.length > 0;
      imgOn = thick && VW === W ? artOn : on;
      imgOff = thick && VW === W ? artOff : off;
      imgOut = out || null;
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
    let grade = "laminated", gradeSet = null, GR = GLASS_GRADES.laminated, rawArt = null;
    const askGrade = (g) => {
      if (g != null && !own3(GLASS_GRADES, g)) throw new Error("cockpit-gen: no grade of glass " + g);
      gradeSet = g ?? null;
    };
    const setGrade = () => {
      const g = gradeSet || SHIPS[ck] && SHIPS[ck].grade;
      grade = own3(GLASS_GRADES, g) ? g : "laminated";
      GR = GLASS_GRADES[grade];
    };
    askGrade(o.grade);
    const damageSize = { ...o.damageSize };
    for (const k of Object.keys(damageSize)) if (!own3(COCKPIT_SIZES, damageSize[k])) throw new Error("cockpit-gen: no size of cockpit " + damageSize[k]);
    const edged = (img, lit) => {
      const q = lit ? 1 : 0.4;
      const E = GLASS_LOOK[grade], c0 = img && sized(img);
      if (!img || !E.edge.length && !E.tint) return c0;
      const c = canvasOf(), x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      const id = imageData(), d = id.data;
      let ink = false;
      for (const l of paneList) {
        let deep = 0;
        for (const j of l) if (din[j] > deep) deep = din[j];
        const n = Math.min(E.edge.length, Math.floor(deep / 3));
        for (const j of l) {
          const e = din[j] <= n ? E.edge[din[j] - 1] : E.tint;
          if (!e) continue;
          d[j * 4] = e[0] * q;
          d[j * 4 + 1] = e[1] * q;
          d[j * 4 + 2] = e[2] * q;
          d[j * 4 + 3] = e[3];
          ink = true;
        }
      }
      if (!ink) return c0;
      x.putImageData(id, 0, 0);
      x.drawImage(c0, 0, 0);
      return c;
    };
    let frame = 0, onA = 1, flick = 0, acc = 0, zap = 0, dark2 = 0, waves = [];
    const repainted = (img, map) => {
      const c = env.createCanvas(img.width, img.height), x = c.getContext("2d");
      x.drawImage(img, 0, 0);
      const id = x.getImageData(0, 0, img.width, img.height), d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] !== 255) continue;
        const to = map.get(d[i] << 16 | d[i + 1] << 8 | d[i + 2]);
        if (to != null) {
          d[i] = to >> 16;
          d[i + 1] = to >> 8 & 255;
          d[i + 2] = to & 255;
        }
      }
      x.putImageData(id, 0, 0);
      return c;
    };
    const middle = (img) => {
      const c = env.createCanvas(W, H), x = c.getContext("2d");
      x.drawImage(img, (img.width - W) / 2, 0, W, H, 0, 0, W, H);
      return c;
    };
    function loadShip(k) {
      if (!own3(SHIP_DATA, k)) throw new Error("cockpit-gen: unknown ship " + k);
      const was = ck;
      ck = k;
      wrapped = wrapFor(k);
      const cabin = cabinOf(k, wrapped), d = cabin.data, given = o.images && o.images[k], wide = VW !== W && d.wide && (!given || given.wide);
      pane = new Int8Array(VW * H);
      if (wide) {
        const full = wideMap(d);
        viewIds = idsAt(d, VW, SHUTTERS);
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
          for (let y = 0; y < H; y++) pane.set(box.subarray(y * W, y * W + W), at2(0, y));
        }
        viewIds = d.panes.map((_, p) => p);
        shutMask = null;
      }
      setGrade();
      DZ = own3(damageSize, k) ? COCKPIT_SIZES[damageSize[k]].damage : damageScale(k);
      T2 = null;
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
      const A = given || cabin.art, crop = !wide && !A.on && !!A.wide, src = wide || crop ? A.wide : A, front = A.front || null;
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
            if (A.repaint) {
              a = repainted(a, A.repaint.on);
              b = repainted(b, A.repaint.off);
            }
            if (crop) {
              a = middle(a);
              b = middle(b);
              c = c && middle(c);
            }
            setArt(a, b, c);
            frontOn = f0;
            frontOff = f1;
            carArt = l0 ? { live: { on: l0, off: l1 || null }, lid: d0 ? { on: d0, off: d1 || null } : null } : null;
          }
        });
      }
      if (was !== k) {
        const def = (s) => s && SHIP_DATA[s].live && SHIP_DATA[s].live.defaults || null, pd = def(was), cd = def(k);
        if (pd) for (const key of [...Object.keys(pd), "wipe", "lamp", "visorL", "visorR"]) CT[key] = CA[key] = CT_BASE[key];
        if (cd) {
          Object.assign(CT, cd);
          Object.assign(CA, cd);
        }
        WIPE.t = WIPE.th = 0;
      }
      reset();
      return ready;
    }
    const glassAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && pane[at2(x, y)] >= 0;
    };
    const frameAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && pane[at2(x, y)] < 0;
    };
    const paneAt = (x, y) => glassAt(x, y) ? pane[at2(x | 0, y | 0)] : -1;
    const layer = () => {
      const c = canvasOf();
      return { img: imageData(), c, x: c.getContext("2d"), dirty: false, ink: false, part: false, x0: VW, y0: H, x1: -1, y1: -1 };
    };
    const L = { glass: layer(), fluid: layer(), frame: layer(), burn: layer(), screen: layer() };
    const px32 = (l) => l.u32 || (l.u32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H));
    function put2(lay, x, y, c) {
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
    let DZ = [1, 1], T2 = null;
    const NEAR_Y = 226;
    const sizeAt = (x, y) => y >= NEAR_Y || consoleAt(x, y) ? DZ[1] : DZ[0];
    function drawnAt(x, y, z, fn) {
      if (z === 1) return fn();
      T2 = { x, y, s: z };
      try {
        return fn();
      } finally {
        T2 = null;
      }
    }
    const TX = (x) => T2 ? T2.x + (x - T2.x) * T2.s : x, TY = (y) => T2 ? T2.y + (y - T2.y) * T2.s : y;
    const onGlass = (x, y) => glassAt(TX(x), TY(y)), onFrame = (x, y) => frameAt(TX(x), TY(y));
    const G2 = (x, y, c) => {
      x = TX(x);
      y = TY(y);
      const p = paneAt(x, y);
      if (p >= 0 && !S.blown.has(p)) put2(L.glass, x, y, c);
    };
    const F = (x, y, c) => {
      x = TX(x);
      y = TY(y);
      const p = paneAt(x, y);
      if (p >= 0 && !S.blown.has(p)) put2(L.fluid, x, y, c);
    };
    const M = (x, y, c) => {
      x = TX(x);
      y = TY(y);
      if (frameAt(x, y)) put2(L.frame, x, y, c);
    };
    const SC = (x, y, c) => {
      if (!S.blown.has(paneAt(x, y))) put2(L.screen, x, y, c);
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
        if (!onGlass(x, y)) return [x, y];
        G2(x, y, CR);
        if (!T2 || T2.s >= 0.7) G2(x + 1, y + 1, CS);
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
      G2(x, y, HOLE);
      ring2(x, y, 1.3 * s, DARK, 1, r);
      ring2(x, y, 2.3 * s, [235, 240, 250, 230], 0.9, r);
      ring2(x, y, 3.3 * s, CS, 0.6, r);
    }
    function heatChecks(cx, cy, Rr, n, r) {
      for (let k = 0; k < n; k++) {
        const t = r() * 6.28, L2 = 2 + (r() * 3 | 0);
        for (let s = 0; s < L2; s++) {
          const X = cx + Math.cos(t) * (Rr + s), Y = cy + Math.sin(t) * (Rr + s);
          if (!onGlass(X, Y)) break;
          G2(X, Y, s ? CS : [150, 156, 170, 175]);
        }
      }
    }
    function crater(x, y, R2, r) {
      for (let j = -R2 - 1; j <= R2 + 1; j++) for (let i = -R2 - 1; i <= R2 + 1; i++) {
        const d = Math.hypot(i, j);
        if (d < R2) G2(x + i, y + j, HOLE);
        else if (d < R2 + 1 && r() < 0.8) G2(x + i, y + j, CHIP);
      }
    }
    const markA = (m) => m.a ?? m.seed % 6283 / 1e3;
    function streak(m, r, len, w, lit, hot, dark3, stop) {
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
          w(x, y, s >= half - 1 ? dark3 : r() < 0.2 ? hot : lit);
          w(x + ox, y + oy, dark3);
        }
      }
    }
    const ring2 = (x, y, rad, c, keep, r, w = G2) => {
      for (let t = 0; t < Math.PI * 2; t += 0.6 / Math.max(1, rad)) if (r() < keep) w(x + Math.cos(t) * rad, y + Math.sin(t) * rad, c);
    };
    const MARKS = {
      bullet(m, r) {
        if (GR.takes.shot === 0) return stopped(m, r);
        const v = choose(r, MARK_VARIANTS.glass.bullet, m.v), a = markA(m), ux = Math.cos(a), uy = Math.sin(a);
        if (v === "star") {
          rays(m.x, m.y, 4 + (r() * 5 | 0), 4, 16, r);
          hole(m.x, m.y, 1, r);
        } else if (v === "punch") {
          const R1 = 4 + r() * 2;
          film(G2, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1), [214, 222, 236, 130], 0.7);
          ring2(m.x, m.y, R1, CR, 0.85, r);
          ring2(m.x, m.y, R1 + 1, CS, 0.6, r);
          rays(m.x, m.y, 2 + (r() * 2 | 0), 3, 9, r, R1, 0);
          hole(m.x, m.y, 1, r);
        } else if (v === "glance") {
          const len = 8 + r() * 9;
          for (let s = 0; s <= len; s++) {
            const x = m.x - ux * s, y = m.y - uy * s, q = s / len;
            G2(x, y, q < 0.8 ? CHIP : CR);
            if (q < 0.7) {
              G2(x - uy, y + ux, DARK);
              G2(x + uy, y - ux, CS);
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
          film(G2, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1 * (0.8 + r() * 0.3)), [205, 215, 232, 150], 0.95);
          for (let k = 0; k < 8 + r() * 6; k++) {
            const t = r() * 6.28, d = R1 + r() * 3;
            G2(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, r() < 0.5 ? CHIP : CS);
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
              G2(X, Y, r() < 0.25 ? BUBBLE : SLAG);
              m.glow.push([X, Y, d]);
            } else if (d < 0.75) {
              G2(X, Y, r() < 0.18 ? [96, 84, 76, 220] : MELT);
              m.glow.push([X, Y, d]);
            } else if (d < 1) {
              if (BAYER[Y & 3][X & 3] < 10) G2(X, Y, [150, 156, 170, 175]);
            } else if (d < 1.7 && r() < (1.7 - d) * 0.35) G2(X, Y, HAZE);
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
                G2(X, Y, SLAG);
                m.glow.push([X, Y, 0.2]);
              } else if (q <= 1) {
                G2(X, Y, MELT);
                m.glow.push([X, Y, 0.5]);
              } else if (r() < 0.4) G2(X, Y, HAZE);
            }
            if (r() < 0.1) {
              const sd = r() < 0.5 ? 1 : -1, t = a + sd * Math.PI / 2 + (r() - 0.5) * 0.4;
              for (let k = 0, n = 1 + (r() * 3 | 0); k < n; k++) G2(x - uy * (w + 1) * sd + Math.cos(t) * k, y + ux * (w + 1) * sd + Math.sin(t) * k, CS);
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
          G2(x, y, CHIP);
          G2(x + 1, y + 1, DARK);
          if (r() < 0.3) G2(x + Math.cos(t), y + Math.sin(t), CS);
        }
        if (v === "web") {
          film(G2, Math.round(m.x), Math.round(m.y), 16 + (r() * 6 | 0), 14 + (r() * 6 | 0), [150, 146, 142, 110], 0.8);
          for (let k = 0; k < 90; k++) {
            const t = r() * 6.28, d = 3 + r() * 14;
            G2(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, [30, 26, 26, 120 + r() * 80]);
          }
          rays(m.x, m.y, 8 + (r() * 5 | 0), 25, 75, r, 0, 1);
          ring2(m.x, m.y, 6, CR, 0.6, r);
          ring2(m.x, m.y, 12, CS, 0.5, r);
          for (let k = 0; k < 14; k++) G2(m.x + r() * 6 - 3, m.y + r() * 6 - 3, CHIP);
        } else if (v === "bullseye") {
          const n = 3 + (r() * 3 | 0);
          let rad = 5 + r() * 2;
          for (let k = 0; k < n; k++) {
            ring2(m.x, m.y, rad, k % 2 ? CS : CR, 0.8 - k * 0.08, r);
            ring2(m.x, m.y, rad + 1, CS, 0.3, r);
            rad += 4 + r() * 3 + k * 1.5;
          }
          rays(m.x, m.y, 10 + (r() * 6 | 0), 8, rad, r, 4, 0.2);
          crater(m.x, m.y, 3, r);
        } else {
          const rx = 20 + r() * 10, ry = 15 + r() * 8;
          film(G2, Math.round(m.x), Math.round(m.y), Math.round(rx), Math.round(ry), [214, 222, 236, 120], 1.2);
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
        while (onGlass(x + Math.cos(a0), y + Math.sin(a0))) {
          x += Math.cos(a0);
          y += Math.sin(a0);
        }
        if (onGlass(x + cb * 2, y + sb * 2)) {
          x += cb * 2;
          y += sb * 2;
        }
        const chips = (n) => {
          for (let k = 0; k < n; k++) G2(x + r() * 6 - 3, y + r() * 6 - 3, k % 3 ? CS : CHIP);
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
              if (!onGlass(X, Y) || r() < 0.12) continue;
              G2(X, Y, r() < 0.25 ? CHIP : CR);
              if (r() < 0.06) G2(X + 1, Y + 1, DARK);
            }
          }
          crack(x, y, back + (r() - 0.5) * 0.6, 20 + r() * 30, true, r);
          chips(10);
        } else if (v === "edge") {
          const t = back + Math.PI / 2, L2 = 18 + r() * 20;
          for (let s = -L2; s <= L2; s++) {
            let X = x + Math.cos(t) * s, Y = y + Math.sin(t) * s, g = 0;
            while (g < 12 && !onGlass(X, Y)) {
              X += cb;
              Y += sb;
              g++;
            }
            if (!onGlass(X, Y)) continue;
            while (g > -12 && onGlass(X + Math.cos(a0), Y + Math.sin(a0))) {
              X += Math.cos(a0);
              Y += Math.sin(a0);
              g--;
            }
            G2(X, Y, r() < 0.5 ? CHIP : CR);
            if (r() < 0.5) G2(X + cb, Y + sb, CS);
            if (r() < 0.12) crack(X, Y, back + (r() - 0.5) * 0.8, 3 + r() * 9, false, r);
          }
          for (const sd of [0, Math.PI]) crack(x + cb * 5, y + sb * 5, t + sd + (r() - 0.5) * 0.3, L2, false, r);
          crack(x, y, back + (r() - 0.5) * 0.5, 15 + r() * 25, true, r);
        } else {
          chips(8);
          const [fx, fy] = crack(x, y, back + (r() - 0.5) * 0.2, 15 + r() * 25, false, r);
          for (const sd of [-1, 1]) crack(fx, fy, back + sd * (0.35 + r() * 0.35), 40 + r() * 60, true, r);
          for (let k = 0; k < 5; k++) G2(fx + r() * 4 - 2, fy + r() * 4 - 2, CHIP);
        }
      },
      chip(m, r) {
        const x = Math.round(m.x), y = Math.round(m.y), d = [[1, 0], [0, 1], [-1, 0], [0, -1]][r() * 4 | 0];
        G2(x, y, CHIP);
        G2(x + d[0], y + d[1], CR);
        if (r() < 0.5) G2(x - d[1], y + d[0], CR);
        for (const [bx, by] of [[1, 1], [0, 1], [1, 0]]) if (!(bx === d[0] && by === d[1])) {
          G2(x + bx, y + by, [24, 24, 32, 170]);
          break;
        }
        const n = 1 + (r() < 0.5 ? 1 : 0), a0 = markA(m);
        for (let i = 0; i < n; i++) {
          const a = a0 + i * (2 + r() * 2), len = 2 + (r() * 3 | 0);
          for (let s = 2; s < 2 + len; s++) {
            const rx = Math.round(x + Math.cos(a) * s), ry = Math.round(y + Math.sin(a) * s);
            if (!onGlass(rx, ry)) break;
            G2(rx, ry, s === 2 ? CR : CS);
          }
        }
      },
      scrape(m, r) {
        streak(m, r, 6 + r() * 8, G2, CR, CHIP, [24, 24, 32, 170], onGlass);
      }
    };
    function stopped(m, r) {
      const R0 = 2 + r() * 1.2, R1 = R0 + 3 + r() * 2.5, e = Math.ceil(R1);
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
        const d = Math.hypot(i, j);
        if (d <= R0 * 0.55) G2(m.x + i, m.y + j, i + j < 0 ? LEAD : [60, 60, 68, 255]);
        else if (d <= R0) G2(m.x + i, m.y + j, CHIP);
        else if (d <= R1 && (BAYER[m.y + j & 3][m.x + i & 3] + 0.5) / 16 < 0.75 * (1 - (d - R0) / (R1 - R0))) G2(m.x + i, m.y + j, [214, 226, 240, 130]);
      }
      for (let k = 0; k < 3 + r() * 3; k++) {
        const a = r() * 6.28;
        crack(m.x + Math.cos(a) * R0, m.y + Math.sin(a) * R0, a, 3 + r() * 5, false, r);
      }
    }
    function split(p) {
      const r = mulberry(p * 613 + 11), c = paneInfo[p], l = paneList[p], across = Math.sqrt(l.length);
      for (let k = 0; k < GLASS_LOOK[grade].split; k++) {
        let j = l[r() * l.length | 0];
        for (let t = 0; t < 60 && din[j] > 2; t++) j = l[r() * l.length | 0];
        const x = xOf(j), y = yOf(j);
        crack(x, y, Math.atan2(c.cy - y, c.cx - x) + (r() - 0.5) * 0.7, across * (0.5 + r() * 0.6), true, r);
      }
    }
    function craze(p) {
      const r = mulberry(p * 977 + 3), C = GLASS_LOOK[grade].craze;
      for (const j of paneList[p]) {
        const x = xOf(j), y = yOf(j);
        if ((x * 7 + y * 3) % 5 < C.film) G2(x, y, [215, 225, 240, 70]);
      }
      for (let k = 0; k < Math.max(12, paneList[p].length / 900) * C.web / DZ[0]; k++) {
        const j = paneList[p][r() * paneList[p].length | 0];
        crack(xOf(j), yOf(j), r() * 6.28, (C.len[0] + r() * C.len[1]) * DZ[0], true, r);
      }
    }
    const SHARD = [[40, 48, 60, 170], [245, 250, 255, 220], [190, 208, 232, 120]];
    let shardsOf = [];
    function shardJob(p) {
      const r = mulberry(p * 131 + 7), ph = [r() * 6, r() * 6, r() * 6];
      let deep = 0;
      for (const j of paneList[p]) deep = Math.max(deep, din[j]);
      return { p, ph, k: Math.min(1, deep / 30) * GLASS_LOOK[grade].shard * DZ[0], i: 0, list: [] };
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
        put2(L.glass, xOf(j), yOf(j), SHARD[list[i + 1]]);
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
        streak(m, r, 6 + r() * 6, M, STEEL[4], STEEL[4], STEEL[0], onFrame);
      }
    };
    const ARMS = createArmMarks({ G: G2, M, dots, line, BAYER, choose, markA, crack, heatChecks, hole, frameHole, onGlass, bare: (x, y) => onFrame(x, y) && !consoleAt(TX(x), TY(y)), CR, CS, CHIP, DARK });
    Object.assign(MARKS, ARMS.glass);
    Object.assign(FRAME_MARKS, ARMS.frame);
    function drawMark(m) {
      const r = mulberry(m.seed), z = m.onFrame ? sizeAt(m.x, m.y) : DZ[0];
      drawnAt(m.x, m.y, z, () => (m.onFrame ? FRAME_MARKS : MARKS)[m.type](m, r));
      if (z === 1) return;
      if (m.glow) m.glow = m.glow.map(([x, y, d]) => [Math.round(m.x + (x - m.x) * z), Math.round(m.y + (y - m.y) * z), d]);
      if (m.wires) for (const w of m.wires) {
        w.len *= z;
        w.dx *= z;
        w.sway *= z;
      }
      if (m.lick) for (const q of m.lick) {
        q[0] = m.x + (q[0] - m.x) * z;
        q[1] = m.y + (q[1] - m.y) * z;
      }
    }
    const artC = canvasOf(), holeC = canvasOf(), artX = artC.getContext("2d"), holeX = holeC.getContext("2d");
    let holeImg = null;
    const limitOf = (p) => (4 + paneList[p].length / 6e3) * GR.hold;
    const GONE = 1.9, CRACKED = 0.25;
    const stageOf = (p) => S.blown.has(p) ? 3 : S.crazed.has(p) ? 2 : S.cracked.has(p) ? 1 : 0;
    const worn = () => S.crazed.size * 1e3 + S.cracked.size;
    function recrack() {
      S.cracked = /* @__PURE__ */ new Set();
      for (let p = 0; p < paneList.length; p++) if (!S.blown.has(p) && (S.crazed.has(p) || (S.hits[p] || 0) >= limitOf(p) * GONE * CRACKED)) S.cracked.add(p);
    }
    function wear(p, type, x, y) {
      const was = worn(), stage = stageOf(p), take = WEAPONS[type].w * GR.takes[TAKES[type]];
      if (!take) return markAdded(was);
      const h = S.hits[p] = (S.hits[p] || 0) + take, limit = limitOf(p);
      if (h >= limit * GONE) return fail(p, x, y) ? redrawMarks() : markAdded(was);
      if (h >= limit) S.crazed.add(p);
      if (h >= limit * GONE * CRACKED) S.cracked.add(p);
      markAdded(was);
      if (stageOf(p) > stage) emit("glass", { pane: p, stage: stageOf(p), grade, x: Math.round(x), y: Math.round(y) });
    }
    function markAdded(was) {
      if (marksStale || !PF.cache || worn() !== was) return redrawMarks();
      const m = S.marks[S.marks.length - 1], open = S.failing.length || S.blown.size;
      if (open) {
        if (!markBase || markBase.n !== S.marks.length - 1) return redrawMarks();
        L.glass.img.data.set(markBase.glass);
        L.frame.img.data.set(markBase.frame);
        L.glass.ink = markBase.ink[0];
        L.frame.ink = markBase.ink[1];
      }
      if (m.onFrame || !S.blown.has(m.p)) drawMark(m);
      if (open) {
        keepBase();
        overMarks();
        L.glass.dirty = L.frame.dirty = true;
      } else markBase = null;
      flush();
    }
    let marksStale = false;
    let markBase = null;
    function keepBase() {
      if (!PF.cache || !(S.failing.length || S.blown.size)) {
        markBase = null;
        return;
      }
      const n = L.glass.img.data.length;
      if (!markBase) markBase = { glass: new Uint8ClampedArray(n), frame: new Uint8ClampedArray(n), ink: [false, false], n: 0 };
      markBase.glass.set(L.glass.img.data);
      markBase.frame.set(L.frame.img.data);
      markBase.ink = [L.glass.ink, L.frame.ink];
      markBase.n = S.marks.length;
    }
    function overMarks() {
      for (const f of S.failing) for (let i = 0; i < f.drawn; i++) webPx(f.pts[i]);
      for (const p of S.blown) shards(p);
    }
    function redrawMarks() {
      marksStale = false;
      for (const l of [L.glass, L.frame]) {
        l.img.data.fill(0);
        l.dirty = true;
        l.ink = false;
      }
      for (const p of S.cracked) if (!S.blown.has(p)) split(p);
      for (const p of S.crazed) if (!S.blown.has(p)) craze(p);
      for (const m of S.marks) if (m.onFrame || !S.blown.has(m.p)) drawMark(m);
      keepBase();
      overMarks();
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
      if (T2) {
        const t = T2, x = Math.round(TX(x0)), y = Math.round(TY(y0));
        T2 = null;
        film(w, x, y, Math.max(1, Math.round(rx * t.s)), Math.max(1, Math.round(ry * t.s)), c, amt);
        T2 = t;
        return;
      }
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
        const d = Math.hypot(x / rx, y / ry);
        if (d < 1 && (BAYER[y0 + y & 3][x0 + x & 3] + 0.5) / 16 < amt * (1 - d)) w(x0 + x, y0 + y, c);
      }
    }
    const drip = (x, y, len, speed, c, wide, scr, k, hi) => S.drips.push({ x: scr ? x : TX(x), y: scr ? y : TY(y), len: T2 && !scr ? len * T2.s : len, cur: 0, speed, c, wide, scr: !!scr, ...k && { k }, ...hi && { hi } });
    function fromBelow(spread) {
      const ox = X0 + 40 + rnd() * (VW - 80);
      return [ox, DZ[0] === 1 ? H + 4 : sill(ox) + 4, -Math.PI / 2 + (rnd() - 0.5) * spread];
    }
    function sill(x) {
      const y = lowGlass(x);
      return Math.min(H, y + (H - y) * DZ[0]);
    }
    function lowGlass(x) {
      for (let y = H - 1; y > 60; y--) if (glassAt(x, y) || glassAt(x - 8, y) || glassAt(x + 8, y)) return y;
      return H;
    }
    const fromSide = (left, y) => DZ[0] === 1 ? y : Math.min(y, lowGlass(left ? X0 + 24 : X1 - 24) - 12);
    const about = (x, y) => {
      T2 = DZ[0] === 1 ? null : { x, y, s: DZ[0] };
    };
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
          about(ox, oy);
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
          about(cx, cy);
          film(F, cx, cy, 40, 30, OIL.film, 0.6);
          crown(F, cx, cy, 7 + rnd() * 6, OIL, 3 + (rnd() * 4 | 0), false, "oil");
        } else if (v === "spatter") {
          const side = rnd() < 0.5, ox = side ? X0 - 6 : X1 + 6, oy = fromSide(side, 170 + rnd() * 110), base2 = side ? -(0.15 + rnd() * 0.45) : Math.PI + 0.15 + rnd() * 0.45;
          about(ox, oy);
          for (let k = 0; k < 80 + rnd() * 40; k++) {
            const a = base2 + (rnd() - 0.5) * 0.8, s = 40 + Math.pow(rnd(), 0.8) * 300, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 0.8 + rnd() * 2.6 * (1 - s / 400);
            for (let j = 1, n = 2 + rad * 3; j < n; j++) F(x - Math.cos(a) * j, y - Math.sin(a) * j, j < n * 0.5 ? OIL.core : OIL.body);
            oilDrop(F, x, y, rad);
            if (rad > 1.8 && rnd() < 0.3) drip(x, y + rad, 6 + rnd() * 20, 0.06 + rnd() * 0.08, OIL.core, false, false, "oil");
          }
        }
        T2 = null;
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
          about(ox, oy);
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
          let x = X0 + 40 + rnd() * (VW - 80), y = DZ[0] === 1 ? H + 2 : sill(x) + 2, vx2 = Math.cos(a) * sp, vy = Math.sin(a) * sp;
          about(x, y);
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
          about(cx, cy);
          film(F, cx, cy, 80, 55, [...C.film, 30], 0.45);
          for (let k = 0; k < 140 + rnd() * 60; k++) {
            const t = rnd() * 6.28, d = Math.sqrt(rnd()), x = cx + Math.cos(t) * d * 90, y = cy + Math.sin(t) * d * 60, big = rnd() < 0.25;
            bead(x, y, big ? 1.3 + rnd() * 0.9 : 0.7 + rnd() * 0.5);
            if (rnd() < (big ? 0.6 : 0.15)) run(x, y + 2, 6 + rnd() * 40);
          }
        }
      },
      hydraulics() {
        const v = choose(rnd, FLUID_VARIANTS.hydraulics, wantV), side = rnd() < 0.5, ox = side ? X0 - 4 : X1 + 4, oy = fromSide(side, 160 + rnd() * 100), base2 = (side ? 0 : Math.PI) + (rnd() - 0.5) * 0.6;
        about(ox, oy);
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
        about(x, y);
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
        const slim = !d.scr && DZ[0] < 0.7;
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
            if (slim) continue;
            wr(d.x + 1, d.y + y, d.wide || y < d.len * 0.4 ? OIL.body : OILC[4]);
            if (d.wide && y < d.len * 0.2) wr(d.x - 1, d.y + y, OIL.body);
          }
          if (done && slim) {
            wr(d.x, end + 1, OILC[0]);
            wr(d.x + 1, end + 1, OIL.body);
          } else if (done) {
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
            if (slim) continue;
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
      if (S.drips.some((d) => d.cur >= d.len)) S.drips = S.drips.filter((d) => d.cur < d.len);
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
        fuel: own3(FUELS, fuel) ? fuel : own3(MODULE_FUEL, mod) && MODULE_FUEL[mod] || "plain",
        w: 0.65 + rnd() * 0.35,
        flare: 0
      });
      return id;
    }
    const fuelOf = (f) => own3(FUELS, f.fuel) ? FUELS[f.fuel] : FUELS.plain;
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
      const z = sizeAt(f.x, f.y), rx = (7 + 6 * f.i) * z, ry = (14 + 12 * f.i) * z;
      for (let k = 0; k < 4; k++) {
        const a = rnd() * 6.28, d = Math.pow(rnd(), 0.7), x = f.x + Math.cos(a) * rx * d, y = f.y - ry * 0.55 + Math.sin(a) * ry * d;
        if (!frameAt(x, y)) continue;
        const base2 = y > f.y - 6 * z;
        put2(L.burn, x, y, base2 ? [10, 7, 6, 110] : d < 0.5 ? [16, 11, 8, 70] : [22, 16, 12, 40]);
        if (base2 && rnd() < 0.08) put2(L.burn, x, y, [60, 22, 10, 200]);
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
      const pal = fuelOf(f).pal, lift = (x) => Math.round(Math.pow(Math.abs(x - FW / 2 + 0.5) / (FW / 2), 1.6) * 7 + 1.2 * Math.sin(x * 1.7 + f.ph)), z = sizeAt(f.x, f.y), dot = z === 1 ? plot : (x, y, c) => plot(f.x + (x - f.x) * z, f.y + (y - f.y) * z, c);
      plotBegin(f.x - FW / 2, f.y - FH - 10, FW, FH + 16);
      if (f.air > 0) for (let x = 2; x < FW - 2; x++) {
        const e = 1 - Math.abs(x - FW / 2 + 0.5) / (FW / 2), h = Math.round(e * 2.5 + (rnd() < 0.3 ? 1 : 0));
        for (let y = 0; y <= h; y++) dot(f.x - FW / 2 + x, f.y + 2 - y - lift(x) * 0.4, y === h ? rnd() < 0.3 ? "#ffb33c" : "#c8501a" : rnd() < 0.15 ? "#e8721c" : "#5a1c0c");
      }
      for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
        const v = f.heat[y * FW + x];
        if (!v) continue;
        if (y >= FH - 3 && rnd() < (y - (FH - 4)) * 0.25) continue;
        dot(f.x - FW / 2 + x, f.y - FH + 1 + y - lift(x), pal[v]);
      }
      plotEnd();
    }
    function drawFireball(f) {
      const z = sizeAt(f.x, f.y), Rr = (4 + 7 * f.i) * z, cx = f.x, cy = f.y - 8 * z, t = frame, pal = fuelOf(f).pal, span = Math.ceil(Rr * 2.8) + 3;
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
    const SPARK = { hot: ["#fff6c8", "#ffb33c", "#c0501c"], melt: ["#ffffff", "#ff8a40", "#a02010"], grind: ["#fffbe0", "#ffd060", "#e07020"], blue: ["#ffffff", "#a8d0ff", "#4a6ad8"], plasma: SYSTEMS2.plasma.colours, emp: SYSTEMS2.emp.colours };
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
    function sparks2(x, y, n, up, kind) {
      const dir = rnd() * 6.28, z = sizeAt(x, y), far = z !== 1 && { z };
      for (let k = 0; k < n; k++) {
        if (kind === "grind") {
          const a2 = dir + (rnd() - 0.5) * 0.7, v2 = (1.6 + rnd() * 2.2) * z;
          P.push({ ...far, k: "spark", s: kind, x, y, vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2, life: 0, max: 14 + rnd() * 16 });
          continue;
        }
        const a = (up ? -Math.PI / 2 : 0) + (rnd() - 0.5) * (up ? 2.2 : 6.28), v = (kind === "melt" || kind === "plasma" ? 0.3 + rnd() * 1 : 0.6 + rnd() * 1.8) * z;
        P.push({ ...far, k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: (kind === "blue" ? 10 : kind === "melt" ? 30 : 20) + rnd() * 25, ...kind && kind !== "hot" && { s: kind } });
      }
    }
    const smokePuff = (x, y, vx2, vy, max, tone, z = sizeAt(x, y)) => P.push({ ...z !== 1 && { z }, k: "smoke", x, y, vx: vx2 * z, vy: vy * z, life: 0, max, ...tone != null && tone !== 1 && { tone } });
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
      for (let y = 0; y < 110; y++) for (let x = c - 6; x <= c + 6; x++) if (x >= X0 && x < X1 && SOLID[at2(x, y)]) return true;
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
      const [x0, y0] = top, n = 2 + (rnd() * 4 | 0), z = DZ[0];
      S.marks.push({ type: "tear", x: x0, y: y0, p: -1, seed: rnd() * 1e9 | 0, onFrame: true, t0: 0 });
      redrawMarks();
      S.drops.push({ x: x0, y0, cur: 0, swing: 7, wires: Array.from({ length: n }, () => ({ len: (30 + rnd() * 70) * z, col: WIRE[rnd() * WIRE.length | 0], dx: (rnd() - 0.5) * 16 * z, ph: rnd() * 6.28, sway: (1 + rnd() * 2.5) * z, live: rnd() < 0.5, thick: rnd() < 0.3 && z > 0.7 })) });
      for (let k = 0; k < 8; k++) P.push({ k: "spark", x: x0 + (rnd() - 0.5) * 10, y: y0, vx: (rnd() - 0.5) * 1.5, vy: rnd(), life: 0, max: 20 + rnd() * 20 });
      emit("wires", { x: x0, y: y0 });
    }
    function setHull(v) {
      if (num(v, NaN) !== num(v, 0)) return;
      const before = S.hull;
      S.hull = clamp01(+v);
      if (S.hull < before) {
        for (const th of [0.5, 0.25]) if (before >= th && S.hull < th) {
          dropWires();
          const l = liveInst();
          breakInstrument(l[rnd() * l.length | 0], 1);
        }
      }
    }
    const SPARK_OF = { bullet: "hot", laser: "melt", missile: "hot", collision: "grind", plasma: "plasma", arc: "blue", flame: "hot", flak: "hot" };
    function emp(x, y) {
      const on = online();
      waves.push({ x, y, t: 0 });
      kickFrom(x, y, 1, 0);
      if (on) {
        for (const i of INST) if (rnd() < 0.5) {
          S.arcs.push({ x: i.cx, y: i.cy + 4, t: 4 + (rnd() * 8 | 0) });
          sparks2(i.cx, i.cy, 4, true, "emp");
        }
      }
      if (on || dark2 > 0) {
        dark2 = EMP_FRAMES;
        emit("emp", { x: Math.round(x), y: Math.round(y), seconds: EMP_FRAMES / 60 });
      }
    }
    function soot(x, y) {
      const z = DZ[1];
      for (let j = -16; j <= 5; j++) for (let i = -15; i <= 15; i++) {
        const X = Math.round(x) + i, Y = Math.round(y) + j, d = Math.hypot(i / 14, (j + 5) / 11) / z;
        if (d < 1 && consoleAt(X, Y) && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - d) * 1.2) S.conFx.push([X, Y, "#0c0909"]);
      }
      if (S.conFx.length > CONFX_PACK) S.conFx = packFx(S.conFx);
    }
    function hit(type = "bullet", x, y, angle, opts) {
      if (!own3(WEAPONS, type)) type = "bullet";
      const aimed = num(x, NaN) === num(x, 0) && num(y, NaN) === num(y, 0);
      if (aimed) {
        x = +x;
        y = +y;
      } else [x, y] = aimFromDirection(angle);
      if (type === "emp") return emp(x, y);
      const w = WEAPONS[type], p = paneAt(x, y), light = type === "chip" || type === "scrape";
      if (ownHull) setHull(S.hull - w.dmg);
      if (light) {
        kickFrom(x, y, 0.8, 0);
        if (consoleAt(x, y)) return sparks2(x, y, 3, true);
        const m2 = { type, x: x | 0, y: y | 0, p, seed: rnd() * 1e9 | 0, t0: frame };
        if (aimed && typeof angle === "number") m2.a = angle;
        sparks2(x, y, 3, false);
        if (frameAt(x, y)) {
          m2.onFrame = true;
          S.marks.push(m2);
          return markAdded(worn());
        }
        if (p < 0 || S.blown.has(p)) return;
        S.marks.push(m2);
        return wear(p, type, x, y);
      }
      if (rnd() < { bullet: 0.05, laser: 0.05, missile: 0.4, collision: 0.3, plasma: 0.05, arc: 0.2, flame: 0, flak: 0.15 }[type]) dropWires();
      if (type === "arc" && !calm) zap = 42;
      hitBlast(type, x, y, angle);
      S.rings.push({ x, y, t: 0, big: type === "missile" });
      kickFrom(x, y, w.shake * 1.6, type === "missile" ? 26 : type === "collision" ? 20 : 12);
      const sk = SPARK_OF[type];
      if (type === "flame") {
        for (let k = 0; k < 14; k++) P.push({ k: "ember", x: x + (rnd() - 0.5) * 16, y: y - rnd() * 8, vx: (rnd() - 0.5) * 0.5, vy: -0.4 - rnd() * 0.8, life: 0, max: 30 + rnd() * 40 });
        for (let k = 0; k < 3; k++) smokePuff(x + (rnd() - 0.5) * 12, y - 12, (rnd() - 0.5) * 0.3, -0.3, 130, 0);
        if (consoleAt(x, y)) return soot(x, y);
      }
      if (type === "flak" && consoleAt(x, y)) for (let k = 0; k < 5; k++) {
        const a = rnd() * 6.28, d = 4 + rnd() * 14;
        metalHoleFx(S.conFx, x + Math.cos(a) * d | 0, y + Math.sin(a) * d * 0.7 | 0, false);
      }
      if (consoleAt(x, y)) {
        if (!breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 20 : 3)) {
          metalHoleFx(S.conFx, x | 0, y | 0, type === "missile");
          if (S.conFx.length > CONFX_PACK) S.conFx = packFx(S.conFx);
        }
        sparks2(x, y, 14, true, sk);
        return;
      }
      const m = { type, x, y, p, seed: rnd() * 1e9 | 0, t0: frame };
      if (typeof angle === "number") m.a = angle;
      if (opts && opts.variant) m.v = opts.variant;
      if (frameAt(x, y)) {
        if (type !== "flame") breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 30 : 8);
        m.onFrame = true;
        S.marks.push(m);
        sparks2(x, y, type === "missile" ? 30 : type === "laser" ? 9 : 14, false, sk);
        if (type === "missile") {
          for (let k = 0; k < 6; k++) smokePuff(x, y, (rnd() - 0.5) * 0.6, -0.2 - rnd() * 0.3, 120, 0);
          for (let k = 0; k < 7; k++) {
            const a = rnd() * 6.28, v = 0.6 + rnd() * 1.4, z = sizeAt(x, y);
            P.push({ k: "debris", x, y, vx: Math.cos(a) * v * z, vy: (Math.sin(a) * v - 0.6) * z, life: 0, max: 60 + rnd() * 30, c: ["#5a5a64", "#3a3a40", "#8a8f99", "#2a2622"][rnd() * 4 | 0] });
          }
        }
        return markAdded(worn());
      }
      const [fx, fy] = nearestFrame(x, y);
      sparks2(fx, fy, type === "missile" ? 26 : type === "laser" ? 7 : 10, false, sk);
      if (p < 0 || S.blown.has(p)) return;
      S.marks.push(m);
      wear(p, type, x, y);
    }
    const failing = (p) => S.failing.some((f) => f.p === p);
    const okPane = (p) => Number.isInteger(p) && p >= 0 && p < paneList.length;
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
      const u = Math.min(1, f.t / (FAIL_FRAMES * 0.62)), R2 = f.reach * (1 - Math.pow(1 - u, 2.2));
      let i = f.drawn;
      while (i < f.pts.length && f.pts[i][2] <= R2) i++;
      return i;
    };
    const webPx = ([x, y, , k]) => {
      if (k === 0) {
        G2(x, y, CR);
        G2(x + 1, y + 1, CS);
      } else if (k === 1) G2(x, y, CR);
      else {
        G2(x, y, [228, 236, 255, 220]);
        G2(x, y + 1, CS);
      }
    };
    function fail(p, x, y) {
      if (p == null) p = biggestPane();
      if (!okPane(p) || S.blown.has(p) || failing(p)) return;
      if (x == null || paneAt(x, y) !== p) {
        const m = S.marks.filter((q) => q.p === p && !q.onFrame).pop(), j = paneList[p][rnd() * paneList[p].length | 0];
        [x, y] = m ? [m.x, m.y] : [xOf(j), yOf(j)];
      }
      const f = web({ p, x: Math.round(x), y: Math.round(y), seed: rnd() * 1e9 | 0, t: 0 });
      S.failing.push(f);
      S.shake = Math.max(S.shake, 3);
      emit("crack", { pane: p, x: f.x, y: f.y, seconds: FAIL_FRAMES / 60 });
      return true;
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
      if (!okPane(p) || S.blown.has(p)) return;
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
          const j = paneList[p][rnd() * n | 0], x = xOf(j), y = yOf(j), s = (k < big ? 6 + rnd() * 5 : 2 + rnd() * 1.8) * DZ[0], nv = 4 + (rnd() * 3 | 0), shape = [];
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
      if (!own3(FLUIDS, kind)) return;
      wantV = opts && opts.variant || null;
      try {
        FLUIDS[kind]();
      } finally {
        T2 = null;
        wantV = null;
      }
      if (kind !== "leak") {
        S.damaged[kind] = (S.damaged[kind] || 0) + 1;
        if (ownHull) setHull(S.hull - 0.05);
        kickFrom(200, 300, 6, 0);
        breakModule({ engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind], 1, true);
        const [sx, sy] = MODULE_SPOTS()[kind === "engine" ? 0 : kind === "reactor" ? 2 : 1];
        sparks2(sx, sy, 18, true);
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
        S.hits[p] = Math.min(Math.floor(S.hits[p] / 2), limitOf(p) * 0.9);
      } else if (S.marks.length || S.cracked.size || S.drops.length || INST.some((i) => i.dmg) || S.conFx.length) {
        S.marks.splice(0, 6);
        if (!S.marks.length) S.hits = {};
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
      recrack();
      if (ownHull) setHull(S.hull + 0.12);
      redrawMarks();
    }
    const inked = (l) => l.ink && (l.ink = l.img.data.some((v, i) => i % 4 === 3 && v));
    const damaged = () => !!(S.fires.length || S.drips.length || S.blown.size || S.failing.length || S.crazed.size || S.cracked.size || S.marks.length || S.drops.length || S.conFx.length || INST.some((i) => i.dmg) || [L.fluid, L.screen, L.burn].some(inked));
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
          const i = at2(x, y) * 4;
          img.data[i] = 58;
          img.data[i + 1] = 58;
          img.data[i + 2] = 64;
          img.data[i + 3] = 215;
        }
      }
      hazeX.putImageData(img, 0, 0);
    }
    const energy = () => clamp01(ext.energy);
    const online = () => ext.power && !dark2 && energy() > 5e-3 && FITTED.has("power_core") && !INST.some((i) => i.mod === "power_core" && i.dmg >= 2);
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
      if (dark2 > 0) {
        dark2--;
        if (!dark2 && online()) QUICK2 = true;
      }
      stepControls();
      const hull = S.hull, venting = S.blown.size > 0, zeroG = !venting && hull <= 0.1;
      if (zap > 0 && --zap % 14 === 13) flick = 5;
      if (online()) {
        if (flick > 0) flick--;
        else if (hull < 0.9 && rnd() < (hull < 0.5 ? 0.012 : hull < 0.75 ? 6e-3 : 3e-3)) flick = 3;
        else if (energy() < 0.2 && rnd() < (energy() < 0.1 ? 0.03 : 0.012)) flick = 4 + (rnd() * 6 | 0);
      }
      onA += ((online() ? flick ? 0.2 : 1 : 0) - onA) * (flick ? 1 : 0.18);
      if (online() && hull < 0.75 && rnd() < (hull < 0.25 ? 0.03 : hull < 0.5 ? 0.015 : 6e-3)) {
        const j = frameList[rnd() * frameList.length | 0];
        sparks2(xOf(j), yOf(j), 6 + rnd() * 8, false);
      }
      const dmgd = Object.values(S.damaged).reduce((a, b) => a + b, 0);
      if (online() && dmgd && rnd() < 0.01 * dmgd) {
        const [sx, sy] = MODULE_SPOTS()[rnd() * 3 | 0];
        S.arcs.push({ x: sx, y: sy, t: 4 });
        sparks2(sx, sy - 6, 6, true);
      }
      if (hull < 0.1 && online() && rnd() < 0.01) {
        const l = liveInst(), ci = l[rnd() * l.length | 0];
        breakInstrument(ci, 2);
        for (let k = 0; k < 5; k++) smokePuff(ci ? ci.cx : 200, ci ? ci.cy : 280, (rnd() - 0.5) * 0.4, -0.3, 120);
        const [sx, sy] = ci ? [ci.cx, ci.cy] : MODULE_SPOTS()[rnd() * 3 | 0];
        sparks2(sx, sy, 40, true);
        S.rings.push({ x: sx, y: sy, t: 0, big: true });
        S.shake = 12;
        if (!venting && ownFires) addFire(sx, sy, 0.7, ci ? ci.mod || null : null);
      }
      const vent = S.vent, lean = vent ? Math.sign(vent.x - 200) : 0;
      for (const f of S.fires) {
        const z = sizeAt(f.x, f.y);
        if (venting) f.air = Math.max(0, f.air - 0.02);
        else f.i = Math.min(1, f.i + 5e-4);
        if (frame % 2 === 0) stepFire(f, (venting ? lean : 0) - (TILT ? Math.round(DN[0] * 2) : 0));
        if (f.air > 0 && frame % 3 === 0) scorch(f);
        if (venting && f.air > 0 && rnd() < 0.4 * f.air) {
          const w = wind(f.x, f.y - 10);
          P.push({ k: "spark", x: f.x + (rnd() - 0.5) * 8, y: f.y - 6 - rnd() * 14, vx: w[0] * 1.5, vy: w[1] * 1.5, life: 0, max: 30 + rnd() * 30 });
        }
        const fu = fuelOf(f);
        if (!venting && rnd() < (fu.smoke === 0 ? 0.7 : 0.5) * f.i) smokePuff(f.x + (rnd() - 0.5) * 6 * z, f.y - 14 * z, (rnd() - 0.5) * 0.3, -0.3 - rnd() * 0.3, 200 + rnd() * 120, fu.smoke);
        if (!venting && !zeroG && rnd() < 0.05 * f.i) P.push({ k: "ember", x: f.x + (rnd() - 0.5) * FW * 0.6 * (f.w || 1) * z, y: f.y - (6 + rnd() * 14) * z, vx: (rnd() - 0.5) * 0.3 * z, vy: (-0.5 - rnd() * 0.6) * z, life: 0, max: 30 + rnd() * 40 });
        if (fu.arcs && f.air > 0 && rnd() < 0.07 * f.air) {
          S.arcs.push({ x: f.x + (rnd() - 0.5) * 10, y: f.y - 2, t: 2 + (rnd() * 3 | 0), up: (14 + rnd() * 18 * f.i) * z });
          if (rnd() < 0.5) sparks2(f.x + (rnd() - 0.5) * 8, f.y - 6 - rnd() * 10, 3 + (rnd() * 4 | 0), true, "blue");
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
      if (imgOut) {
        headlamps();
        outArt(vx, X0);
        kit.drawOut(vx, KC);
      }
      if (AN.active) AN.drawOutside();
      if (HB.count || HB.smoke) HB.draw(vx, "out");
      if (L.glass.ink) vx.drawImage(L.glass.c, X0, 0);
      if (L.fluid.ink) vx.drawImage(L.fluid.c, X0, 0);
      XT.drawGlass(S);
      for (const m of S.marks) if (m.glow && !m.onFrame && frame - m.t0 < GLOW_FRAMES && !S.blown.has(m.p)) glowMark(m);
      for (const r of S.rings) {
        const rad = 1 + r.t * (r.big ? 3 : 1.4) * sizeAt(r.x, r.y);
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
      vx.drawImage(onA > 0.5 ? KB.on : KB.off, KB.view ? X0 : 0, 0);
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
          if (w.live && online() && rnd() < 0.02) sparks2(ex, ey + 1, 4, false);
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
            const g = (p.s === "melt" ? 0.1 : 0.06) * (p.z || 1);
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
          const pt = puffs[p.tone ?? 1], sp = pt[Math.min(pt.length - 1, t * pt.length * 1.4 | 0) * (p.z || 1) | 0];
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
            if (w.live && online() && rnd() < 0.025) sparks2(ex, ey + 2, 5, false);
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
      if (waves.length) {
        for (const q of waves) {
          const u = ++q.t / WAVE_FRAMES;
          for (const [s, c] of [[1, "#b48bff"], [0.985, "#b48bff"], [0.86, "#5a3aa8"], [0.55, "#b48bff"]]) hoop(q.x, q.y, (1 - (1 - u) ** 2) * 230 * s, u, c);
        }
        waves = waves.filter((q) => q.t < WAVE_FRAMES);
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
        kindOf[j] = SOLID[j] === 2 && dim || glass && (clear || !open[pane[j]]) ? 0 : col && (KB.view ? col[j] >= 0 : bx >= 0 && bx < W && col[yOf(j) * W + bx] >= 0) ? 1 : 2;
      }
    }
    function lighting(dark3) {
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
      kitLights(1 - dark3);
      XT.lights(addLight, warmL, coolL);
      if (!PF.lighting) return;
      const shadeA = Math.round(110 * dark3), lit = 0.2 + 0.45 * dark3, dim = dark3 < 0.5;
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
    function hoop(x, y, R2, u, c) {
      const n = Math.ceil(R2 * 4.5);
      vx.fillStyle = c;
      for (let k = 0; k < n; k++) {
        const a = k / n * 6.2832, X = Math.round(x + Math.cos(a) * R2), Y = Math.round(y + Math.sin(a) * R2 * 0.8);
        if ((BAYER[Y & 3][X & 3] + 0.5) / 16 < 1.15 - u && X >= X0 && X < X1 && Y >= 0 && Y < H) vx.fillRect(X, Y, 1, 1);
      }
    }
    function glowMark(m) {
      const t = (frame - m.t0) / GLOW_FRAMES;
      if (ARMS.glow(m, t, frame, frame - m.t0, m.onFrame ? sizeAt(m.x, m.y) : DZ[0])) return;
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
    function packFx(fx) {
      const last = /* @__PURE__ */ new Map();
      for (const e of fx) {
        const k = (e[0] + 1024) * 4096 + e[1];
        last.delete(k);
        last.set(k, e);
      }
      return [...last.values()];
    }
    function metalHoleFx(out, cx, cy, big) {
      const Rr = big ? 2.2 : 1.4, z = DZ[1];
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        const X = cx + x, Y = cy + y;
        if (!consoleAt(X, Y)) continue;
        const d = Math.hypot(x, y) / z;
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
      const inside = glassOf(i), z = DZ[1], hr = Math.max(3, i.rad * 0.3) * z;
      const at3 = () => {
        if (hitAt && inside(hitAt[0], hitAt[1])) return [hitAt[0] | 0, hitAt[1] | 0];
        for (let k = 0; k < 200; k++) {
          const x = i.cx + (r() - 0.5) * i.rad * 1.4, y = i.cy + (r() - 0.5) * i.rad * 0.9;
          if (inside(x, y)) return [x | 0, y | 0];
        }
        return [i.cx | 0, i.cy | 0];
      };
      if (i.kit) {
        if (!i.kg(i.cx, i.cy) && !i.kg(i.cx - 1, i.cy)) {
          if (st === 2) sootFx(out, i.cx | 0, i.cy | 0, Math.round(9 * z), r);
          return;
        }
        const [x, y] = at3();
        if (st === 1) crackFx(out, x, y, Math.max(10, i.rad * 1.1) * z, 5, inside, r);
        else {
          sootFx(out, x, y, Math.max(8, i.rad * 0.8) * z, r);
          holeFx(out, x, y, hr, inside, r);
          crackFx(out, x, y, Math.max(10, i.rad * 1.4) * z, 6, inside, r, hr + 1 | 0);
          return [x, y, hr];
        }
      }
    }
    function hitAgain(i, at3, big) {
      const [x, y] = at3.map((v) => v | 0), a = [x, y, big ? 1 : 0, rnd() * 1e9 | 0];
      if (!i.again || i.again.length < MAX_AGAIN) {
        (i.again || (i.again = [])).push(a);
        i.fx = (i.fx || []).concat(againFx(i, a));
      }
      sparks2(x, y, big ? 18 : 8, true);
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
    function breakInstrument(i, by, at3, big) {
      if (!i) return;
      const was = i.dmg;
      if (was === 2) {
        if (at3) hitAgain(i, at3, big);
        return;
      }
      const hist = histOf(i);
      i.at = at3;
      i.dmg = Math.min(2, i.dmg + by);
      if (i.dmg === was) return;
      i.hist = hist.concat([[at3 ? at3[0] | 0 : null, at3 ? at3[1] | 0 : null, i.dmg]]);
      i.fx = makeFx(i);
      if (i.dmg === 2) {
        sparks2(i.cx, i.cy, 22, true);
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
      let at3 = [i.cx, i.cy];
      for (let k = 0; k < 60; k++) {
        const x = i.cx + (rnd() - 0.5) * i.rad * 1.4, y = i.cy + (rnd() - 0.5) * i.rad * 0.9;
        if (inside(x, y)) {
          at3 = [x | 0, y | 0];
          break;
        }
      }
      breakInstrument(i, 1, at3, false);
      sparks2(at3[0], at3[1], 10, true);
      S.rings.push({ x: at3[0], y: at3[1], t: 0, big: false });
      return true;
    }
    const consoleAt = (x, y) => {
      x |= 0;
      y |= 0;
      return x >= X0 && y >= 0 && x < X1 && y < H && SOLID[at2(x, y)] > 0;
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
          if (c === true) levels[m] = 0;
          else if (own3(CONDITIONS, c)) levels[m] = CONDITIONS[c];
        }
      }
      const changed = want.size !== FITTED.size || [...want].some((m) => !FITTED.has(m));
      if (changed) {
        FITTED = want;
        rebuildKeep(false);
      }
      for (const [m, lvl] of Object.entries(levels)) for (const i of INST) if (i.mod === m) setLevel(i, lvl);
    }
    const makeKit = (k = ck) => wrapped ? kit.buildWrap(k, FITTED, glassAt, dashFor(wrapped, VW), VW, OX) : kit.build(k, FITTED, glassAt, SHIP_DATA[k]);
    function buildKit(k) {
      SOLID.fill(0);
      KB = makeKit(k);
      if (KB.view) for (let j = 0; j < VW * H; j++) SOLID[j] = KB.sol[j] & 7;
      else for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) {
        const s2 = KB.sol[j] & 7;
        if (s2) SOLID[at2(x, y)] = s2;
      }
      return KB.inst.map((i) => Object.assign(i, { dmg: 0, hist: null, v: 0, stuck: null, ph: rnd() * 6.28 }));
    }
    const CT = {
      master: 1,
      masterGuard: 0,
      arm: 0,
      armGuard: 0,
      selector: 3,
      range: 0,
      throttle: 0,
      stick: 0,
      pause: 0,
      refit: 0,
      repair: 0,
      refitLamp: null,
      repairLamp: null,
      wipe: 0,
      lamp: 0,
      visorL: 0,
      visorR: 0
    };
    const CA = { ...CT }, CT_BASE = { ...CT };
    let ARMED = null;
    function setArms(list) {
      const word = (v) => {
        if (v == null) return null;
        const t = own3(SYSTEMS2, String(v).toLowerCase()) ? SYSTEMS2[String(v).toLowerCase()].label : String(v).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
        return t || null;
      };
      const named = Array.isArray(list) ? [0, 1, 2].map((i) => word(list[i])) : null;
      ARMED = named && named.some(Boolean) ? named : null;
      if (!kit.setArms(ARMED) || !KB) return;
      const { on, off, col } = kit.repaint(makeKit);
      KB = { ...KB, on, off, col };
    }
    const WIPE = { t: 0, th: 0, lamps: false };
    function wipeScuffs() {
      const g = SHIP_DATA[ck].live && SHIP_DATA[ck].live.wipers;
      if (!g) return;
      const th = (WIPE.t < 1 ? WIPE.t : 2 - WIPE.t) * g.max, a = Math.min(WIPE.th, th) - 0.03, b = Math.max(WIPE.th, th) + 0.03;
      WIPE.th = th;
      XT.wipe((x, y) => g.pivots.some(([px2, py]) => {
        const dx = x - px2, dy = py - y, r = hyp(dx, dy);
        if (r < g.reach[0] || r > g.reach[1]) return false;
        const need = Math.atan2(dy, dx) - Math.asin(Math.min(1, g.drop / r));
        return need >= a && need <= b;
      }));
    }
    let beams = null;
    function headlamps() {
      if (!(CA.lamp > 0.5) || !online()) return;
      if (!beams) {
        beams = canvasOf(W, H);
        const x = beams.getContext("2d"), d = x.createImageData(W, H);
        for (const side of [-1, 1]) {
          const bx = 201 + side * 64, by = 172, tx = 201 + side * 10, ty = 112;
          for (let y = ty; y <= by; y++) {
            const t = (y - ty) / (by - ty), cx = tx + (bx - tx) * t, hw = 4 + 34 * t;
            for (let px2 = Math.floor(cx - hw); px2 <= Math.ceil(cx + hw); px2++) {
              if (px2 < 0 || px2 >= W) continue;
              const e = 1 - Math.abs(px2 - cx) / hw, v = e * (0.25 + 0.75 * t) * 0.55;
              if (v > BAYER[y & 3][px2 & 3] / 16) {
                const o2 = (y * W + px2) * 4;
                d.data[o2] = 255;
                d.data[o2 + 1] = 236;
                d.data[o2 + 2] = 188;
                d.data[o2 + 3] = Math.round(40 + 60 * t);
              }
            }
          }
        }
        x.putImageData(d, 0, 0);
      }
      vx.drawImage(beams, 0, 0);
    }
    const toward = (a, b, sp) => Math.abs(b - a) <= sp ? b : a + Math.sign(b - a) * sp;
    let BOOT = null, SHUT = null, wasOn = true, QUICK = false, QUICK2 = false;
    function stepControls() {
      for (const k of ["masterGuard", "armGuard"]) CA[k] = toward(CA[k], CT[k], 1 / 6);
      for (const k of ["master", "arm", "pause", "refit", "repair", "wipe", "lamp"]) CA[k] = toward(CA[k], CT[k], 1 / 3);
      for (const k of ["visorL", "visorR"]) CA[k] = toward(CA[k], CT[k], 1 / 8);
      if ((WIPE.t > 0 || CA.wipe > 0.5) && online()) {
        WIPE.t += 1 / 36;
        if (WIPE.t >= 2) {
          WIPE.t = CA.wipe > 0.5 ? WIPE.t - 2 : 0;
          emit("wipe", {});
        }
        wipeScuffs();
      }
      if (CA.lamp > 0.5 !== WIPE.lamps) {
        WIPE.lamps = CA.lamp > 0.5;
        emit("lamps", { on: WIPE.lamps });
      }
      for (const k of ["selector", "range"]) CA[k] = toward(CA[k], CT[k], 1 / 4);
      {
        const d = CT.throttle - CA.throttle;
        CA.throttle = toward(CA.throttle, CT.throttle, Math.max(0.125, Math.abs(d) * 0.2));
      }
      CA.stick += (CT.stick - CA.stick) * 0.2;
      if (Math.abs(CT.stick - CA.stick) < 0.01) CA.stick = CT.stick;
      const on = online();
      if (on && !wasOn) {
        BOOT = { t: 0, len: QUICK || QUICK2 ? 60 : 180 };
        SHUT = null;
        QUICK2 = false;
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
      get arms() {
        return ARMED;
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
      get wipe() {
        return WIPE.t < 1 ? WIPE.t : 2 - WIPE.t;
      },
      info: (id) => ({ ...screenInfo(), phosphor: kit.style.PHc, style: kit.style.name, id, range: CT.range, selector: CT.selector, booting: !!BOOT, ...ARMED && { arms: ["GUN", "BEAM", "MSL"].map((d, i) => ARMED[i] || d) } }),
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
    const FXW = WRAP ? VW : W, FX0 = WRAP ? X0 : 0, fxC = canvasOf(FXW, H), fxX = fxC.getContext("2d"), fxSeen = [];
    let fxCon = null, fxConN = -1, fxInk = false;
    function fxPicture() {
      let same = fxCon === S.conFx && fxConN === S.conFx.length && fxSeen.length === INST.length;
      for (let k = 0; same && k < INST.length; k++) same = fxSeen[k] === (INST[k].dmg && INST[k].fx || null);
      if (same) return fxInk;
      fxX.clearRect(0, 0, FXW, H);
      fxInk = false;
      fxSeen.length = INST.length;
      fxCon = S.conFx;
      fxConN = S.conFx.length;
      const dots2 = (list) => {
        for (const d of list) {
          fxX.fillStyle = d[2];
          fxX.fillRect(Math.round(d[0]) - FX0, Math.round(d[1]), 1, 1);
          fxInk = true;
        }
      };
      for (let k = 0; k < INST.length; k++) {
        const fx = INST[k].dmg && INST[k].fx || null;
        fxSeen[k] = fx;
        if (fx) dots2(fx);
      }
      dots2(S.conFx);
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
        if (modState(i) >= 2 && i.mod && FITTED.has(i.mod) && online() && rnd() < 0.01) sparks2(i.cx, i.cy, 5, true);
      }
      if (!kept) for (const [x, y, c] of S.conFx) px(x, y, c);
      else if (fxPicture()) vx.drawImage(fxC, FX0, 0);
      kit.drawTop(vx, KC);
    }
    function kitLights(on) {
      if (on < 0.05) return;
      for (const i of INST) {
        if (modState(i) >= 2) continue;
        if (i.scr) addLight(coolL, i.cx, i.cy, i.t === "radar" ? 60 : 50, 0.35 * on);
      }
    }
    const CT_RANGE = {
      master: [0, 1],
      masterGuard: [0, 1],
      arm: [0, 1],
      armGuard: [0, 1],
      selector: [0, 3],
      range: [0, 1],
      throttle: [0, 3],
      stick: [-1, 1],
      pause: [0, 1],
      refit: [0, 1],
      repair: [0, 1],
      refitLamp: [0, 2],
      repairLamp: [0, 2],
      wipe: [0, 1],
      lamp: [0, 1],
      visorL: [0, 1],
      visorR: [0, 1]
    };
    function setControls(p) {
      for (const [k, v] of Object.entries(p || {})) {
        if (!own3(CT_RANGE, k)) continue;
        const r = CT_RANGE[k];
        if (v == null) {
          if (k.endsWith("Lamp")) CT[k] = null;
          continue;
        }
        if (num(v, NaN) !== num(v, 0)) continue;
        CT[k] = k === "stick" ? Math.max(-1, Math.min(1, +v)) : Math.max(r[0], Math.min(r[1], Math.round(+v)));
      }
    }
    function reset() {
      S = { fireSeq: 0, hull: 1, marks: [], hits: {}, crazed: /* @__PURE__ */ new Set(), cracked: /* @__PURE__ */ new Set(), blown: /* @__PURE__ */ new Set(), failing: [], drips: [], fires: [], damaged: {}, smoke: 0, rings: [], arcs: [], shake: 0, vent: null, drops: [], air: 1, kick: null, flash: null, conFx: [] };
      if (dark2) {
        wasOn = ext.power;
        onA = +wasOn;
      }
      zap = dark2 = 0;
      waves = [];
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
      const px322 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H), pal = [0], at3 = /* @__PURE__ */ new Map([[0, 0]]), out = [];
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
        if (!at3.has(c)) {
          at3.set(c, pal.length);
          pal.push(c);
        }
        vint(at3.get(c));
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
      for (let y = 0; y < H; y++) mine.set(px322.subarray(y * sw + a + so, y * sw + b + so), at2(a, y));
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
        ...wrapped && { layout: "wrap" },
        ...cabinOf(ck, wrapped).data.cabin && { cabin: cabinOf(ck, wrapped).data.cabin },
        ship: ck,
        fitted: [...FITTED],
        frame,
        rng: rs,
        energy: ext.energy,
        power: ext.power,
        ...gradeSet && { grade: gradeSet },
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
        marks: S.marks.map(({ type, x, y, p, seed, onFrame: onFrame2, a, v }) => ({ type, x, y, p, seed, onFrame: !!onFrame2, ...a != null && { a }, ...v != null && { v } })),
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
    const SAVE_CAP = { marks: 5e3, drips: 600, fires: 48, conFx: 3e4, failing: 32, again: MAX_AGAIN, hist: 8, pal: 4096, runs: 4e6 };
    function cleanSave(d) {
      if (!d || typeof d !== "object" || d.v !== 1 && d.v !== SAVE_VERSION) throw new Error("cockpit-gen: unknown save version " + (d && d.v));
      if (!own3(SHIP_DATA, d.ship)) throw new Error("cockpit-gen: unknown ship " + d.ship);
      const list = (a, max) => Array.isArray(a) ? a.length > max ? a.slice(-max) : a : [], obj = (o2) => o2 && typeof o2 === "object" && !Array.isArray(o2) ? o2 : {};
      const fin = (v2) => num(v2, NaN) === num(v2, 0), int = (v2, dv = 0) => Math.trunc(num(v2, dv)), rgba = (c) => Array.isArray(c) && c.length === 4 && c.every(fin) ? c.map((v2) => +v2 & 255) : null;
      const hits = {};
      for (const [q, v2] of Object.entries(obj(d.hits))) if (Number.isInteger(+q) && +q >= 0 && fin(v2)) hits[+q] = +v2;
      const damaged2 = {};
      for (const [k, v2] of Object.entries(obj(d.damaged))) if (own3(FLUIDS, k) && fin(v2)) damaged2[k] = int(v2);
      const marks = list(d.marks, SAVE_CAP.marks).filter((m) => m && fin(m.x) && fin(m.y) && (m.onFrame ? own3(FRAME_MARKS, m.type) : own3(MARKS, m.type))).map((m) => ({ type: m.type, x: +m.x, y: +m.y, p: m.p == null ? null : int(m.p, -1), seed: int(m.seed), onFrame: !!m.onFrame, ...fin(m.a) && { a: +m.a }, ...typeof m.v === "string" && { v: m.v } }));
      const drips = list(d.drips, SAVE_CAP.drips).filter((q) => q && fin(q.x) && fin(q.y) && (q.k === "oil" || rgba(q.c))).map((q) => {
        const len = Math.max(0, Math.min(H, num(q.len))), k = q.k === "oil" || q.k === "thin" ? q.k : null, hi = rgba(q.hi);
        return { x: +q.x, y: +q.y, len, cur: Math.max(0, Math.min(len, num(q.cur))), speed: Math.max(0, Math.min(4, num(q.speed))), c: rgba(q.c), wide: !!q.wide, scr: !!q.scr, ...k && { k }, ...hi && { hi } };
      });
      const drops = list(d.drops, MAX_DROPS).filter((q) => q && fin(q.x) && fin(q.y0)).map((q) => ({
        x: +q.x,
        y0: +q.y0,
        cur: num(q.cur),
        swing: Math.max(0, Math.min(20, num(q.swing))),
        wires: list(q.wires, 8).filter((w) => w && typeof w === "object").map((w) => ({ len: Math.max(0, Math.min(H, num(w.len, 30))), col: typeof w.col === "string" ? w.col : WIRE[0], dx: Math.max(-20, Math.min(20, num(w.dx))), ph: num(w.ph), sway: Math.max(0, Math.min(5, num(w.sway, 1))), live: !!w.live, thick: !!w.thick }))
      }));
      const fires = list(d.fires, SAVE_CAP.fires).filter((f) => f && fin(f.x) && fin(f.y)).map((f) => ({
        ...f.id != null && { id: int(f.id) },
        mod: typeof f.mod === "string" ? f.mod : null,
        x: +f.x,
        y: +f.y,
        i: clamp01(num(f.i, 0.5)),
        ph: num(f.ph),
        air: clamp01(num(f.air, 1)),
        ...own3(FUELS, f.fuel) && { fuel: f.fuel },
        ...f.fuel === "classic" && { fuel: "classic" },
        ...fin(f.w) && { w: Math.max(0.1, Math.min(2, +f.w)) }
      }));
      let conFx = list(d.conFx, SAVE_CAP.conFx).filter((e) => Array.isArray(e) && fin(e[0]) && fin(e[1]) && typeof e[2] === "string").map((e) => [int(e[0]), int(e[1]), e[2]]);
      if (conFx.length > CONFX_PACK) conFx = packFx(conFx);
      const failing2 = list(d.failing, SAVE_CAP.failing).filter((f) => f && Number.isInteger(f.p) && fin(f.x) && fin(f.y)).map((f) => ({ p: f.p, x: +f.x, y: +f.y, seed: int(f.seed), t: Math.max(0, Math.min(FAIL_FRAMES - 1, int(f.t))) }));
      const v = d.vent && typeof d.vent === "object" && fin(d.vent.x) && fin(d.vent.y) ? { x: +d.vent.x, y: +d.vent.y, t: Math.max(0, Math.min(600, int(d.vent.t))), force: clamp01(num(d.vent.force, 0.5)) } : null;
      const at22 = (a) => Array.isArray(a) && fin(a[0]) && fin(a[1]) ? [+a[0], +a[1]] : null;
      const inst = {};
      for (const [k, q] of Object.entries(obj(d.inst))) {
        if (!q || typeof q !== "object") continue;
        const dmg = int(q.dmg);
        if (dmg < 1 || dmg > 2) continue;
        const hist = list(q.hist, SAVE_CAP.hist).filter((h) => Array.isArray(h) && (h[2] === 1 || h[2] === 2)).map((h) => [fin(h[0]) ? +h[0] : null, fin(h[1]) ? +h[1] : null, h[2]]);
        inst[k] = {
          dmg,
          at: at22(q.at),
          ph: num(q.ph),
          stuck: fin(q.stuck) ? +q.stuck : null,
          v: fin(q.v) ? +q.v : q.v == null || typeof q.v === "string" ? q.v ?? null : null,
          again: Array.isArray(q.again) ? list(q.again, SAVE_CAP.again).filter((g) => Array.isArray(g) && fin(g[0]) && fin(g[1])).map((g) => [int(g[0]), int(g[1]), g[2] ? 1 : 0, int(g[3])]) : null,
          ...hist.length && { hist }
        };
      }
      const layers = {};
      for (const k of ["fluid", "screen", "burn"]) {
        const l = obj(d.layers)[k];
        if (l == null) {
          layers[k] = null;
          continue;
        }
        if (!Array.isArray(l.pal) || l.pal.length > SAVE_CAP.pal || !l.pal.every(fin) || typeof l.runs !== "string" || l.runs.length > SAVE_CAP.runs) throw new Error("cockpit-gen: a save layer that cannot be read (" + k + ")");
        try {
          atob(l.runs);
        } catch {
          throw new Error("cockpit-gen: a save layer that cannot be read (" + k + ")");
        }
        layers[k] = { pal: l.pal.map((c) => +c >>> 0), runs: l.runs };
      }
      return {
        v: d.v,
        width: d.width,
        shut: !!d.shut,
        wrap: d.layout === "wrap",
        cabin: d.cabin || 0,
        ship: d.ship,
        ...own3(GLASS_GRADES, d.grade) && { grade: d.grade },
        fitted: Array.isArray(d.fitted) ? d.fitted.filter((m) => MODULES.includes(m)) : [...MODULES],
        frame: Math.max(0, int(d.frame)),
        rng: int(d.rng),
        energy: num(d.energy, 1),
        power: d.power == null ? true : !!d.power,
        hull: clamp01(num(d.hull, 1)),
        air: clamp01(num(d.air, 1)),
        smoke: clamp01(num(d.smoke)),
        hits,
        crazed: (Array.isArray(d.crazed) ? d.crazed : []).filter(Number.isInteger),
        blown: (Array.isArray(d.blown) ? d.blown : []).filter(Number.isInteger),
        damaged: damaged2,
        vent: v,
        ...failing2.length && { failing: failing2 },
        marks,
        fireSeq: d.fireSeq == null ? null : Math.max(0, int(d.fireSeq)),
        fires,
        drips,
        drops,
        conFx,
        inst,
        layers
      };
    }
    function load(d) {
      const c = cleanSave(d), was = save();
      try {
        return applySave(c);
      } catch (e) {
        applySave(cleanSave(was));
        throw e;
      }
    }
    function otherLayout(d) {
      const inst = {};
      for (const [k, i] of Object.entries(d.inst)) inst[k] = { ...i, at: null, again: null, hist: i.hist ? i.hist.map((h) => [null, null, h[2]]) : void 0 };
      return {
        ...d,
        hits: {},
        crazed: [],
        blown: [],
        failing: [],
        vent: null,
        marks: [],
        drips: [],
        drops: [],
        conFx: [],
        air: d.blown.length ? 1 : d.air,
        inst,
        layers: { fluid: null, screen: null, burn: null },
        fires: d.fires.map((f) => {
          const i = f.mod && INST.find((q) => q.mod === f.mod);
          return i ? { ...f, x: i.cx, y: i.cy } : f;
        })
      };
    }
    function applySave(d) {
      const sw = d.v === 1 ? W : snapWidth(d.width);
      FITTED = new Set(d.fitted);
      if (d.grade) gradeSet = d.grade;
      const p = loadShip(d.ship);
      if (d.wrap !== !!wrapped || d.cabin !== (cabinOf(d.ship, wrapped).data.cabin || 0)) d = otherLayout(d);
      const from = sw === VW && d.shut === SHUTTERS ? null : idsAt(cabinOf(d.ship, wrapped).data, sw, d.shut), mp = (q) => {
        const r = from ? from[q] == null ? -1 : viewIds.indexOf(from[q]) : q;
        return okPane(r) ? r : -1;
      };
      const seen = (x) => sw === VW || x >= X0 && x < X1, ps = (a) => [...new Set(a.map(mp).filter((q) => q >= 0))];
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
        fires: d.fires.filter((f) => seen(f.x)).map((f, k) => ({ id: k + 1, mod: null, fuel: own3(MODULE_FUEL, f.mod) && MODULE_FUEL[f.mod] || "plain", w: 1, ...f, ...f.fuel === "classic" && { fuel: "plain" }, flare: 0, heat: new Uint8Array(FW * FH) })),
        failing: (d.failing || []).filter((f) => mp(f.p) >= 0 && !blown.includes(mp(f.p))).map((f) => {
          const g = web({ ...f, p: mp(f.p) });
          g.drawn = failTarget(g);
          return g;
        })
      });
      recrack();
      for (const k of ["fluid", "screen", "burn"]) unpackLayer(L[k], d.layers[k], sw);
      redrawMarks();
      KEEP.clear();
      for (const [k, v] of Object.entries(d.inst)) KEEP.set(k, { ...v, fx: null });
      INST = buildKit(ck);
      applyKeep(false);
      zap = dark2 = 0;
      waves = [];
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
    const VIEW = { VW, OX, X0, X1, B0: WRAP ? X0 : 0, B1: WRAP ? X1 : W };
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
      sparks: sparks2,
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
      breakInstrument: (i, by, at3, big) => breakInstrument(i, by, at3, big),
      sparks: sparks2,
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
      const B = HB.add(recipe, x, y, { R: R2 * sizeAt(x, y), flav, layer: layer2, dir, quiet: true });
      emit("blast", { x: B.x, y: B.y, recipe, flavour: B.flav, size: +(snapR(R2) / 24).toFixed(2), outside: layer2 === "out" });
      return B;
    }
    function hitBlast(type, x, y, angle) {
      const h = HIT_BLAST[type];
      if (!h) return;
      const dir = typeof angle === "number" ? angle + Math.PI : void 0;
      if (consoleAt(x, y) || frameAt(x, y)) heavyBlast(h.recipe, x, y, h.R, h.flav || "fuel", "in", dir);
      else heavyBlast(h.out[0], x, y, h.out[1], h.flav || (type === "collision" ? "electric" : "fuel"), "out", dir);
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
      /** "wrap" when this ship is shown in her wrapped cockpit, else "box". */
      get layout() {
        return wrapped ? "wrap" : "box";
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
        dtMs = num(dtMs);
        if (!(dtMs > 0)) return 0;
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
        const pt = (a, b) => num(a, NaN) === num(a, 0) && num(b, NaN) === num(b, 0), heat = (v) => clamp01(num(v, 0.5));
        if (x && typeof x === "object") {
          const [fx, fy] = pt(x.x, x.y) ? [+x.x, +x.y] : fireSpot(x.module);
          return addFire(fx, fy, heat(x.intensity), x.module ?? null, x.fuel);
        }
        if (!pt(x, y)) [x, y] = MODULE_SPOTS()[rnd() * 3 | 0];
        return addFire(+x, +y, heat(intensity), null, fuel);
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
        if (!calm) S.shake = Math.max(S.shake, Math.round(num(amount)));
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
        blowout(p == null ? null : num(p, -1), !!(o2 && o2.now));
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
      /** What her glass is made of and how each pane stands: { grade, panes: [{ pane, stage (0 whole, 1 cracked, 2 crazed, 3 gone), left (0..1), x, y }] }. */
      glass() {
        return { grade, panes: paneInfo.map((c, p) => ({ pane: p, stage: stageOf(p), left: S.blown.has(p) ? 0 : clamp01(1 - (S.hits[p] || 0) / (limitOf(p) * GONE)), x: Math.round(c.cx), y: Math.round(c.cy) })) };
      },
      /** Fit other glass: a GLASS_GRADES key, or null for the ship's own. What each pane has taken stays, against the new strength. Kept by save(). */
      setGrade(g) {
        askGrade(g);
        const was = GR.hold;
        setGrade();
        shardsOf = [];
        shardAhead = null;
        if (rawArt && rawArt[0]) setArt(...rawArt);
        for (const p in S.hits) S.hits[p] *= GR.hold / was;
        recrack();
        redrawMarks();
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
      /** Start again from a seed: the ship undamaged, and everything the engine counts or rolls (its dice, its frame count, the
       *  controls' travel) as if nothing had come before. Two cockpits of the same ship, width and fit that are given the same
       *  seed and then the same calls and step()s are the same to the end, whatever they went through before: a flight can be
       *  played again from a record of it. */
      fresh(seed = 1) {
        HB.fresh();
        XT.fresh();
        rs = seed | 0;
        frame = 0;
        flick = 0;
        acc = 0;
        hbLast = -99;
        ext.energy = 1;
        ext.power = true;
        const own0 = SHIP_DATA[ck].live && SHIP_DATA[ck].live.defaults || {};
        Object.assign(CT, CT_BASE, own0);
        Object.assign(CA, CT_BASE, own0);
        WIPE.t = WIPE.th = 0;
        WIPE.lamps = false;
        reset();
        onA = 1;
        wasOn = true;
      },
      /** The end of the ship. o.kind: "core", "chain", "shear", "impact" or "hulk" (otherwise one is picked from the seed); o.x, o.y: where it starts.
       *  o.outside false: a game with its own world behind the glass. Nothing of hers is drawn outside the cockpit (parts, blasts,
       *  pelts flying at us) and she does not roll (roll stays 0); the events still come so the game can make them happen.
       *  Plays out by itself over 4.8 to 7 s and ends at full black: events annihilate, explosion, pop, ring, eject, pelt, burst, breach, powerdown, breakup, dark, gone.
       *  The view stays black until reset(). Returns the kind. */
      annihilate(o2) {
        HB.clear();
        if (dark2) {
          dark2 = 0;
          wasOn = online();
          onA = 1;
        }
        zap = 0;
        waves = [];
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
        if (!st) return;
        if (st.energy != null) ext.energy = num(st.energy, ext.energy);
        if (st.power != null) {
          QUICK = !!st.quick;
          ext.power = !!st.power;
        }
        if (st.hull != null) setHull(st.hull);
      },
      /** Instrument readings from the game (0..1 unless noted): engine, weapon, cooling, beam, cargo (array per bay), heading (degrees), roll (radians), pitch (pixels). Missing ones run the demo motion. */
      setReadings(r) {
        if (!r) return;
        const c = R.caution, l = R.lamps;
        r = { ...r };
        for (const [k, v] of Object.entries(r)) {
          if (typeof v === "number" && !Number.isFinite(v)) delete r[k];
          else if (Array.isArray(v)) r[k] = v.map((q) => typeof q === "number" && !Number.isFinite(q) ? 0 : q);
        }
        if ("arms" in r) {
          const a = r.arms;
          delete r.arms;
          setArms(a);
        }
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
      /** Where the controls are asked to be (a fresh car comes with her key in, at S, on GUN, her visors down). */
      getControls() {
        const o2 = {};
        for (const k of Object.keys(CT_RANGE)) if (CT[k] != null) o2[k] = CT[k];
        return o2;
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
      /** Listen for "glass" {pane, stage, grade, x, y}, "crack" {pane, x, y, seconds}, "blowout" {pane, force, x, y}, "instrument" {module, level, condition}, "wires" {x, y}. Returns an unsubscribe function. */
      on(ev, fn) {
        if (typeof fn !== "function") throw new TypeError("cockpit-gen: on() takes a function");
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

  // src/fleet.js
  var own4 = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  var num2 = (h) => parseInt(h.slice(1), 16);
  function offOf(c, rim) {
    let d = [Math.round((c >> 16) * 0.42 + 3), Math.round((c >> 8 & 255) * 0.46 + 5), Math.round((c & 255) * 0.56 + 12)];
    if (rim) {
      const [s, t] = rim === 2 ? [[150, 172, 212], 0.55] : [[86, 100, 132], 0.35];
      d = d.map((v, i) => Math.round(v + (s[i] - v) * t));
    }
    return d[0] << 16 | d[1] << 8 | d[2];
  }
  function repaintMaps(type, side) {
    const a = cabinPaint(type), b = cabinPaint(type, side), on = /* @__PURE__ */ new Map(), off = /* @__PURE__ */ new Map();
    for (const ramp3 of ["frame", "hull"]) a[ramp3].forEach((h, i) => {
      const from = num2(h), to = num2(b[ramp3][i]);
      if (!on.has(from)) on.set(from, to);
      for (const rim of [0, 1, 2]) {
        const f = offOf(from, rim);
        if (!off.has(f)) off.set(f, offOf(to, rim));
      }
    });
    return { on, off };
  }
  function addShip(pack, o = {}) {
    const id = pack && pack.id;
    if (pack && pack.ship) return addCustom(pack, o);
    if (!own4(FLEET, id) || !pack.data || !pack.art) throw new Error("cockpit-gen: not a ship pack");
    const want = o.side == null ? null : String(o.side);
    if (want != null && want !== "police" && !factionId(want)) throw new Error("cockpit-gen: unknown side " + want);
    const paint = paintId(id, want), key = paint === paintId(id) ? id : id + "@" + paint;
    if (own4(SHIP_DATA, key)) return key;
    SHIP_DATA[key] = pack.data;
    SHIPS[key] = { ...FLEET[id], paint };
    KIT[key] = KIT[id];
    PHOS[key] = PHOS[id];
    KIT_STYLE[key] = fleetStyle(id, paint);
    ART[key] = key === id ? pack.art : { ...pack.art, repaint: repaintMaps(id, paint) };
    return key;
  }
  var CUSTOM = /* @__PURE__ */ new Map();
  function addCustom(pack, o) {
    const id = pack.id, s = pack.ship;
    if (typeof id !== "string" || !id || id.includes("@") || !pack.data || !pack.art || !Array.isArray(pack.kit) || !pack.paint || !s.name || !/^#[0-9a-f]{6}$/i.test(s.ink || "")) throw new Error("cockpit-gen: not a ship pack");
    if (s.grade != null && !own4(GLASS_GRADES, s.grade)) throw new Error("cockpit-gen: no grade of glass " + s.grade);
    if (o.side != null) throw new Error("cockpit-gen: " + id + " has the one paint");
    if (CUSTOM.get(id) === pack.art) return id;
    if (own4(FLEET, id) || own4(SHIPS, id)) throw new Error("cockpit-gen: there is a ship " + id + " already");
    for (const k of ["hull", "frame", "steel"]) if (!Array.isArray(pack.paint[k]) || pack.paint[k].length !== 7) throw new Error("cockpit-gen: " + id + "'s paint needs seven " + k + " colours");
    if (!Array.isArray(pack.paint.accent) || pack.paint.accent.length !== 3) throw new Error("cockpit-gen: " + id + "'s paint needs three accent colours");
    if (own4(SHIP_DATA, id)) throw new Error("cockpit-gen: there is a ship " + id + " already");
    const w = pack.wrapped;
    if (w != null && (!w.data || !w.data.wide || !w.art || !w.art.wide || !Array.isArray(w.kit) || !w.kit.length || w.kit.some((d) => !d || !(d.from >= 0) || !Array.isArray(d.kit)))) throw new Error("cockpit-gen: " + id + "'s wrapped cabin needs data, art and kit: [{ from, kit }]");
    if (w) addWrapped(id, w);
    CUSTOM.set(id, pack.art);
    SHIP_DATA[id] = pack.data;
    ART[id] = pack.art;
    KIT[id] = pack.kit;
    PHOS[id] = phosOf(s.ink);
    SHIPS[id] = { craft: "ship", type: String(s.name).toUpperCase(), trim: "utility", hull: null, len: null, family: null, glass: null, grade: "laminated", door: null, maker: null, ...s };
    KIT_STYLE[id] = customStyle(pack.paint, SHIPS[id].trim, id, pack.look);
    return id;
  }
  var FLEET_IDS = Object.keys(SHIP_TYPES);

  // src/popout.js
  var CACHE_MAX = 24;
  var own5 = (t, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(t, k);
  var LV2 = [-0.55, -0.83];
  var INSET = 4;
  var OUT = 4;
  var SHADOW = 3;
  var hex2 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  var dz4 = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  var pick2 = (r, t, x, y) => {
    t = Math.max(0, Math.min(1, t)) * (r.length - 1);
    const b = Math.floor(t);
    return r[Math.min(r.length - 1, b + (dz4(x, y) < t - b ? 1 : 0))];
  };
  function createPopout(o = {}) {
    const env = o.env || { createCanvas: (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    } };
    let ship = own5(KIT_STYLE, o.ship) ? o.ship : "cockpit6", n = 0;
    const VW = Math.max(W, Math.min(MAX_W, Math.round(+o.width) || W));
    const cache = /* @__PURE__ */ new Map(), scratch = env.createCanvas(VW, H), sx = scratch.getContext("2d");
    const pal = () => {
      const K = KIT_STYLE[ship], Hh = K.H.map(hex2), M = [Hh[0], Hh[2], Hh[3], Hh[4], Hh[5], Hh[6], hex2(K.FR[3])];
      return { K, H: Hh, B: K.body === "M" ? M : K[K.body].map(hex2), S: K.S.map(hex2) };
    };
    function casing(iw, ih) {
      iw = Math.max(1, Math.min(MAX_W, Math.round(iw)));
      ih = Math.max(1, Math.min(H, Math.round(ih)));
      const w = iw + OUT * 2, h = ih + OUT * 2, key = ship + ":" + w + "x" + h;
      if (cache.has(key)) {
        const hit = cache.get(key);
        cache.delete(key);
        cache.set(key, hit);
        return hit;
      }
      if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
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
      const G2 = OUT + INSET, scr = (px, py) => px >= G2 && px < w - G2 && py >= G2 && py < h - G2;
      for (let py = 0; py < ch; py++) for (let px = 0; px < cw; px++) {
        if (sd(px, py) <= 0) continue;
        if (sd(px - SHADOW + 1, py - SHADOW + 1) <= 0 && dz4(px, py) < 0.6) set(px, py, P.H[0]);
      }
      for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
        const s = sd(px, py);
        if (s > 0) continue;
        const nx = sd(px + 1, py) - sd(px - 1, py), ny = sd(px, py + 1) - sd(px, py - 1), l = Math.hypot(nx, ny) || 1, lit = -(nx / l * LV2[0] + ny / l * LV2[1]);
        if (s > -1.2) set(px, py, P.H[0]);
        else if (s > -3.2) set(px, py, P.B[lit > 0.35 ? 6 : lit > -0.35 ? 4 : 2]);
        else if (scr(px, py)) set(px, py, [4, 6, 10]);
        else if (scr(px - 1, py - 1) || scr(px + 1, py + 1) || scr(px - 1, py + 1) || scr(px + 1, py - 1)) set(px, py, px < G2 + 1 || py < G2 + 1 ? P.H[0] : P.B[5]);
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
        if (own5(KIT_STYLE, k)) ship = k;
      },
      /** The glass of a monitor placed at { x, y, w, h }: where the game paints its picture. */
      screen(r) {
        return { x: r.x + INSET, y: r.y + INSET, w: r.w - INSET * 2, h: r.h - INSET * 2 };
      },
      /**
       * Draw a monitor. m: { x, y, w, h, from: "left" | "right" | "top", open: 0..1, content, frame } where content is a
       * canvas the size of the view (400x300, or width x 300) holding the picture at the screen's own place (screen(m));
       * open 0 = stowed, 1 = facing us. x, y in the canvas's pixels. frame: the host's frame count, which paces the power lamp
       * (without it the lamp counts draw() calls, so two monitors blink twice as fast).
       */
      draw(ctx, m) {
        n++;
        const u = Math.max(0, Math.min(1, m.open));
        if (!(u > 0) || !(m.w >= 1) || !(m.h >= 1)) return;
        const e = 1 - (1 - u) ** 3, P = pal(), cs = casing(m.w, m.h), s = A.screen(m), was = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        const X0 = m.x - OUT, Y0 = m.y - OUT, MW = cs.w + SHADOW, MH = cs.h + SHADOW;
        sx.clearRect(0, 0, VW, H);
        sx.drawImage(cs.c, X0, Y0);
        if (m.content) sx.drawImage(m.content, s.x, s.y, s.w, s.h, s.x, s.y, s.w, s.h);
        if (o.glare !== false) sx.fillStyle = "#cfe0f0";
        if (o.glare !== false) for (let k = 0; k < s.h * 0.6; k++) for (let j = 0; j < 4; j++) {
          const gx = s.x + s.w - 18 - k + j, gy = s.y + k;
          if (gx > s.x && dz4(gx, gy) < (j === 1 || j === 2 ? 0.2 : 0.08)) sx.fillRect(gx, gy, 1, 1);
        }
        const t = Number.isFinite(m.frame) ? m.frame : n;
        sx.fillStyle = t >> 4 & 1 ? "#7dffa0" : "#1f5a34";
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
            arm(ax, m.y + 16, VW - ax, 7, false);
            arm(ax, m.y + m.h - 24, VW - ax, 7, false);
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
    for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) if (dz4(px, py) < a) ctx.fillRect(px, py, 1, 1);
  }

  // src/cuts.js
  var SILL = 0.8;
  var CUTS = {
    shuttle: { w: 72, h: 40, sill: SILL, rows: "72./8.b55.6h2./.22b4.12d4.6f2.21h/.23b.16d.8f22h/.23b.16d9f22h/.23b17d9f22h/.23b17d8f23h/.23b17d8f23h/.23b17d8f23h/.22b2.15d.8f23g/.21a3.14c.9e23g/.22a.16c9e23g/.22a17c9e23g/.22a17c9e23g/.22a17c9e23g/.22a17c9e23g/.22a17c9e23g/.22a16c9e24g/.22a16c9e24g/.22a16c9e24g/.22a16c9e24g/.21a17c9e24g/.21a17c9e24g/.21a17c9e24g/.21a17c9e24g/.21a17c9e24g/.21a17c9e24g/.21a16c10e24g/.21a16c10e24g/.21a16c10e24g/.21a16c10e24g/.21a16c9e25g/.21a16c9e25g/.21a16c9e25g/.21a16c9e25g/.20a.16c9e25g/.20a.16c9e25g/.20a.15c.9e25g/.19a3.13c4.5e4.23g/65.5g2." },
    courier: { w: 72, h: 40, sill: SILL, rows: "72./72./55.c.14d./50.7c15d/45.12c15d/.22a3.15b.15c14de/.23a.17b14c15de/.24a17b14c14d2e/.24a16b15c14d2e/.24a16b14c14d3e/.23a17b14c14d3e/.23a17b14c14d3e/.23a16b14c14d4e/.23a16b14c14d4e/.23a16b13c15d4e/.23a16b13c14d5e/.23a16b13c14d5e/.23a15b13c15d5e/.22a16b13c14d6e/.22a16b13c14d6e/.22a16b12c15d6e/.22a15b13c14d7e/.22a15b13c14d7e/.22a15b12c15d7e/.22a14b13c14d8e/.21a15b12c15d8e/.21a15b12c14d9e/.21a15b12c14d9e/.21a14b13c14d9e/.21a14b12c14d10e/.21a14b12c14d10e/.21a14b11c15d10e/.21a13b12c14d11e/.20a.13b12c14d11e/.20a14b11c15d11e/.20a13b12c14d12e/.20a13b12c14d12e/.20a13b12c14d12e/.19a2.10b4.3c2.c5.12d.12e/65.7e" },
    tug: { w: 72, h: 40, sill: SILL, rows: "72./72./67.5e/57.2d6.7e/.a52.7d3.8e/.17a27.3c4.10d.9e/.20a5.9b6.9c2.11d9e/.21a2.13b3.11c12d9e/.21a2.14b.12c12d9e/.21a.15b13c12d9e/.21a.15b13c12d9e/.21a.15b13c12d9e/.21a.15b13c12d9e/.21a.15b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.21a16b13c12d9e/.20a.16b13c12d9e/.20a2.14b2.11c.12d.8e/.19a4.12b4.10c2.10d2.8e/.18a7.8b8.6c7.5d6.6e/72." },
    fighter: { w: 72, h: 40, sill: SILL, rows: "72./72./72./.34a5.19d4.9g/.35a4.20d3e9g/.35a4b19d5e8g/.35a4b18d6e8g/.34a7b15d7e8g/.34a8b12d10e7g/.34a10b8d12e7g/.34a11b6d13e7g/.34a12b3d15e7g/.34a13bd17e6g/.33a14bc17e6g/.33a14b2c16e6g/.33a13b4c15e6g/.33a12b6c15e5h/.33a12b7c12ef6h/.33a11b9c9e3f6h/.32a12b10c7e5f5h/.32a11b12c5e6f5h/.32a11b13c2e8f5h/.32a10b15c9f5h/.32a9b16c9f5h/.31a10b16c8f6h/.31a9b16c9f6h/.31a9b16c9f6h/.31a9b16c9f6h/.31a9b16c9f6h/.31a9b16c9f6h/.30a10b15c10f6h/.30a9b16c10f6h/.30a9b16c10f6h/.30a9b16c10f6h/.30a9b16c10f6h/.30a9b15c11f6h/.30a9b15c11f6h/.29a.9b15c11f6h/.29a2.7b2.14c11f6h/59.7f6h" },
    cutter: { w: 72, h: 40, sill: SILL, rows: "72./64.7d./.26a4.11b.b.b4.22d/.28a.18b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a19b24d/.28a18b25d/.28a18b25d/.28a18b25d/.27a19b25d/.27a19b25d/.27a19b25d/.27a19b25d/.27a19b25d/.27a19b25d/.27a19b25d/.27a18b26d/.27a18b26d/.27a18b26d/.27a18b26d/.27a18b26d/.27a18b26d/.26a19b26d/.26a18bc26d/.26a17b4c24d/.26a16b6c23d/.26a16b7c22d/.26a15b9c21d/.26a14b11c20d/.26a13b13c19d/.26a12b14c19d/.26a12b.14c18d/.25a2.10b2.13c2.17d/12.2a2.6a8.3b9.c.7c6.14d." },
    interceptor: { w: 72, h: 40, sill: SILL, rows: "72./72./11.30a23.8b/.44a4.23b/.45a2.24b/.45a.25b/.45a26b/.45a26b/.43a28b/.42a29b/.41a30b/.41a30b/.40a31b/.39a32b/.39a27b5c/.38a26b7c/.37a25b9c/.37a23b11c/.36a23b12c/.36a22b13c/.35a22b14c/.35a21b15c/.35a20b16c/.34a20b17c/.34a20b17c/.34a19b18c/.33a19b19c/.33a19b19c/.33a18b20c/.33a18b20c/.33a18b20c/.33a18b20c/.33a18b20c/.32a18b21c/.32a18b21c/.32a18b21c/.32a18b21c/.32a.17b21c/.31a3.15b2.20c/5.a2.23a29.12c" },
    hauler: { w: 72, h: 40, sill: SILL, rows: "72./8.5b41.4g3.10i./.20b4.11d4.6f2.12g12i/.21b.15d.8f.12g12i/.21b.15d9f13g12i/.21b16d10f12g12i/.21b16d9f13g12i/.21b16d9f13g12i/.20b.16d9f13g12i/.20b2.14d.8f.25h/.6b12a5.11cd2.9e25h/.20a.15c10e25h/.20a.15c10e25h/.20a.15c10e25h/.20a.15c10e25h/.20a.15c10e25h/.20a16c10e25h/.20a16c10e25h/.20a16c10e25h/.20a16c10e25h/.20a16c10e25h/.20a16c10e25h/.20a16c9e26h/.20a15c10e26h/.20a15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a.15c10e26h/.19a16c10e26h/.19a16c10e26h/.19a.15c10e26h/.18a3.13c3.6e4.24h/.6a.3a.2a51.5h2./72." },
    gunship: { w: 72, h: 40, sill: SILL, rows: "72./63.9h/58.4f10h/53.9f10h/49.13f10h/48.14f10h/2.b40.4d.14f10h/.14b24.9d14f10h/.23b12.11d15f10h/.29b3.14d15f10h/.30b.15d12f2e11g/.30b.15d7f7e11g/.30b16d14e11g/.30b14d.15e11g/.30b10d5c15e11g/.6a24b6d9c15e11g/.21a8b2.d13c15e11g/.28a.16c15e11g/.29a15c16e11g/.29a15c16e11g/.29a15c16e11g/.28a.15c16e11g/.28a16c16e11g/.28a16c16e11g/.28a16c16e11g/.28a15c17e11g/.28a15c16e12g/.27a.15c16e12g/.27a16c16e12g/.27a16c16e12g/.27a16c16e12g/.27a16c16e12g/.27a15c17e12g/.26a.15c17e12g/.26a16c17e12g/.26a16c17e12g/.26a16c17e12g/.26a16c17e12g/.25a2.11c8.e.10e.12g/16.a55." },
    freighter: { w: 72, h: 40, sill: SILL, rows: "72./72./72./72./.b70./.21b32.10h2.6j/.22b2.14d.12f.12h7j/.23b16d13f12h7j/.23b16d12f13h7j/.22b.16d12f13h7j/.22b17d12f13h7j/.22b16d13f13h7j/.22b16d13f13h7j/.22b16d13f13h7j/.22b16d13f13h7j/.21b.16d13f13h7j/.21b16d13f13h8j/.21b16d13f13h8j/.21b16d13f13h8j/.21b16d13f13h8j/.21b15d14f13h8j/.21b15d14f13h8j/.20b.15d14f13h8j/.20b16d13f14h8j/.20b16d13f14h8j/.20b16d13f14h8j/.20b15d.13f2g4h8g8i/.19b2.13d.14e14g8i/.18b2.15c14e14g8i/.18a2.15c14e14g8i/.19a16c14e14g8i/.19a16c14e14g8i/.19a15c15e14g8i/.18a.15c15e14g8i/.18a.15c14e15g8i/.18a16c14e15g8i/.18a.15c14e15g8i/.18a.15c14e15g8i/.16a4.12c4.11e3.12g.8i/72." },
    corvette: { w: 72, h: 40, sill: SILL, rows: "72./72./.5a66./.11a3.5b52./.12a15b44./.12a17b13c2.2d.d23./.12a17b14c11d.9e3.4f/.12a17b14c12d11e5f/.12a.16b14c12d11e5f/.12a.16b14c12d11e5f/.13a16b14c12d11e5f/.13a16b14c12d11e5f/.13a17b13c12d11e5f/.13a17b13c12d11e5f/.13a.16b13c12d11e5f/.14a16b13c12d11e5f/.14a16b13c12d11e5f/.14a16b14c11d11e5f/.14a16b14c11d11e5f/.14a.15b14c11d11e5f/.14a.15b14c12d10e5f/.15a16b13c12d10e5f/.15a16b13c12d10e5f/.15a16b13c12d10e5f/.15a16b13c12d10e5f/.15a.15b13c12d10e5f/.16a15b13c12d10e5f/.16a15b14c11d10e5f/.16a16b13c11d10e5f/.16a16b13c11d10e5f/.16a16b13c11d10e5f/.16a.15b13c11d10e5f/.17a15b13c11d10e5f/.17a15b13c11d10e5f/.17a15b13c11d10e5f/.17a16b12c12d9e5f/.17a.15b12c12d9e5f/.17a.15b13c11d9e5f/.16a3.13b2.10c3.8d3.8e.4f/72." },
    destroyer: { w: 72, h: 40, sill: SILL, rows: "72./72./72./72./72./72./72./.16a55./.25a46./.26a3.20b4.18c/.27a2.21b2.19c/.27a.23b20c/.27a.23b20c/.27a.22b.20c/.27a.22b21c/.27a.21b.21c/.27a.21b22c/.27a.21b22c/.27a.21b22c/.27a.21b22c/.27a.21b.21c/.27a.22b21c/.27a.22b21c/.27a.22b.20c/.27a.22b.20c/.27a.22b2.19c/.27a2.19b23./.26a4.6b35./.23a48./.12a59./72./72./72./72./72./72./72./72./72./72." },
    tanker: { w: 72, h: 40, sill: SILL, rows: "72./10.10b52./.8a17b46./.8a18b13c10.d2.3d.3d3.9e/.9a17b16c19d10e/.9a17b16c19d10e/.9a17b16c19d10e/.9a17b16c19d10e/.9a17b16c19d10e/.9a17b16c19d10e/.9a18b15c19d10e/.10a17b15c19d10e/.10a17b15c19d10e/.10a17b15c19d10e/.10a17b16c18d10e/.10a17b16c18d10e/.10a17b16c18d10e/.10a18b15c18d10e/.10a18b15c18d10e/.11a17b15c18d10e/.11a17b15c18d10e/.11a17b15c18d10e/.11a17b15c18d10e/.11a17b15c18d10e/.11a17b16c17d10e/.11a18b15c17d10e/.12a17b15c17d10e/.12a17b15c17d10e/.12a17b15c17d10e/.12a17b15c17d.9e/.12a17b13c4.d24./.12a16b3.2c38./.12a.10b48./.10a61./72./72./72./72./72./72." },
    bulker: { w: 72, h: 40, sill: SILL, rows: "72./72./10.10a52./8.15a5.3b41./7.16a3.12b8.c2.c2.2c9.9d/7.17a.15b3.14c4.11d/6.18a16b2.16c2.12d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a17b18c13d/6.18a16b.18c13d/6.18a16b2.16c2.12d/7.17a.15b3.14c4.11d/7.16a3.12b8.c25./8.15a5.6b38./9.12a51./72./72./72./72./72./72./72./72." },
    frigate: { w: 72, h: 40, sill: SILL, rows: "18.6d48./8.7b.16d40./.15b18d.15f4.17h./.14b20d17f20h/.14b19d18f20h/.14b19d18f20h/.14b19d18f20h/.14b19d18f20h/.13b.19d18f20h/.12a3.18d18f20h/.13a.11c7d.17f.20h/.13a18c.16ef2.2g5h12g./.13a19c18e21g/.13a19c18e21g/.13a19c18e21g/.12a19c19e21g/.12a19c18e22g/.12a19c18e22g/.12a19c18e22g/.12a19c18e22g/.12a19c18e22g/.12a18c19e22g/.12a18c19e22g/.11a19c18e23g/.11a19c18e23g/.11a19c18e23g/.11a19c18e23g/.11a18c19e23g/.11a18c19e23g/.11a18c18e2.21g./.10a.18c.15e5.3g2.5g2.4g5./.10a.16c44./.9a4.5c53./72./72./72./72./72./72./72." },
    cruiser: { w: 72, h: 40, sill: SILL, rows: "15.8f49./10.17f.7i37./.8c.17f16i2.14l2.11o/.8c18f16i17l12o/.8c18f16i17l12o/.8c18f16i17l12o/.8c18f16i17l12o/.7c.18f16i17l12o/.6a3.16f17i17l12o/.7a.11d6f17i17l12o/.8a17d.16i17l12o/.8a17d17g3j2l7j5l12m/.8a17d17g17j12m/.8a17d17g17j12m/.8a17d17g17j12m/.8a17d17g17j12m/.8a17d17g17j12m/.8a17d17g17j12m/.8a17d17g17j12m/.7a.17d17g17j12m/.3b4a2.16e.16h17k12n/.7b.17e17h17k12n/.8b17e17h17k12n/.8b18e16h17k12n/.8b18e16h17k12n/.8b18e16h17k12n/.8b18e16h17k12n/.8b18e16h17k12n/.8b18e16h17k12n/.8b.17e16h2.14k3.10n/.9b17e.9h35./.8b.16e46./.8b3.4e56./72./72./72./72./72./72./72." }
  };
  var COCKPIT_CUTS = {
    cockpit1: { w: 72, h: 40, sill: SILL, rows: "72./72./48.4d9.11e/.32a11.11d4.13e/.34a8.12d3.14e/.34a7.14d.15e/.35a6.14d16e/.34a2.5b13d17e/.34a.7b12d17e/.34a9b10d18e/.34a10b8d19e/.34a12b5d20e/.34a13b2d22e/.34a14b23e/.34a14b23e/.34a14b23e/.34a14b23e/.34a14b23e/.34a14b23e/.34a14b23e/.34a14b23e/.33a15b23e/.33a15b23e/.33a15b23e/.33a15b23e/.33a15b23e/.33a15b23e/.33a15b23e/.33a15b.22e/.33a13b4c21e/.33a12b6c20e/.33a11b8c19e/.33a9b11c18e/.33a8b13c17e/.33a.6b14c17e/.33a3.2b2.15c16e/.32a8.15c.15e/.32a8.15c2.14e/.32a9.13c4.13e/8.23a13.9c12.7e" },
    cockpit6: { w: 72, h: 40, sill: SILL, rows: "72./72./58.14f/47.c3.21f/44.6c.21f/.3a37.10c21f/.11a26.13c21f/.17a17.17c20f/.23a9.19c20f/.26a5.21c19f/.27a3.23c18f/.27a2.b.22c18e/.27a4b21c19e/.26a.6b18c20e/.26a8b17c20e/.26a10b14c21e/.25a.11b12c22e/.25a13b10c23e/.25a15b8c23e/.24a.16b6c24e/.24a.17b4c25e/.24a19b2c26e/.24a20b27e/.23a.20b.26e/.23a21bd26e/.23a20b3d25e/.22a.19b5d24e/.22a19b6d24e/.22a19b7d23e/.21a.18b8d23e/.21a.18b8d23e/.21a18b10d22e/.20a.18b10d22e/.20a.17b12d21e/.20a.17b12d21e/.19a.17b14d20e/.19a.17b14d20e/.19a.16b.14d20e/.18a3.14b2.13d2.19e/65.7e" },
    cockpit4: { w: 72, h: 40, sill: SILL, rows: "72./72./72./72./72./72./.6a4.7b44.10d/.7a2.17b3.17c2.23d/.7a.19b.19c.23d/.8a.19b20c23d/.8a.19b20c23d/.8a.19b20c23d/.8a.19b.19c23d/.8a.19b.19c23d/.8a.20b19c23d/.8a.20b19c23d/.8a.20b19c23d/.9a.19b20c22d/.9a.19b20c22d/.9a.19b.19c22d/.9a.19b.19c22d/.9a.20b19c22d/.9a.20b19c22d/.9a.20b19c22d/.9a2.19b20c21d/.10a.19b20c21d/.10a.19b20c21d/.10a.19b.18c.21d/.10a.18b3.16c4.19d/.10a.14b46./.9a3.6b53./.5a66./72./72./72./72./72./72./72./72." },
    cockpit5: { w: 72, h: 40, sill: SILL, rows: "72./72./64.8e/.30b4.20d.16e/.32b.22d16e/.32b22d17e/.32b22d17e/.32b22d17e/.32b22d17e/.32b22d17e/.32b22d17e/.32b22d17e/.31b23d17e/.31b23d17e/.31b23d17e/.31b22d18e/.31b22d18e/.31b22d18e/.31b22d18e/.30b.22d18e/.30b.22c18e/.30a23c18e/.30a23c18e/.30a23c18e/.30a23c18e/.30a23c18e/.30a22c19e/.30a22c19e/.30a22c19e/.30a22c19e/.29a23c19e/.29a23c19e/.29a23c19e/.29a23c19e/.29a23c19e/.29a23c19e/.29a23c19e/.29a23c19e/.28a2.20c3.18e/72." },
    kestrel: { w: 72, h: 40, sill: SILL, rows: "72./72./.12b59./.13b2.9d47./.14b16d41./.14b18d.21f.16h/.14b18d23f16h/.14b18d23f16h/.14b18d23f16h/.13b.18d23f16h/.6a7b.18d23f16h/.13a2.3c14d23f16h/.14a13c4d.23f16h/.14a18c22e.3h13g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a18c23e16g/.14a17c2.20e3.15g/.14a15c42./.13a3.4c51./.10a61./72./72./72./72./72./72./72." }
  };
  return __toCommonJS(index_exports);
})();
