// cockpit-gen: a 400x300 pixel-art cockpit that takes damage. See README.md for the API.
export { createCockpit } from "./engine.js";
export { addShip, FLEET_IDS } from "./fleet.js";
export { COCKPIT_SIZES, cockpitSize, damageScale } from "./sizes.js";
export { viewWidth, MAX_W } from "./util.js";
export { createPopout } from "./popout.js";
export { MODULES, MODULE_LABELS, CONDITIONS, SHIPS, WEAPONS, SYSTEMS, MARK_VARIANTS, FLUID_VARIANTS, FUELS, MODULE_FUEL, KIT, CAUTIONS, FLEET, DASH } from "./data.js";
export { ANNIHILATIONS } from "./annihilate.js";
export { createBlasts, FLAVOURS, RECIPE_NAMES, RADII } from "./blast.js";
// The shared list this kit is held to (factions, cockpit ships, ship types, rooms, places), as every kit of the family exports it.
export { UNIVERSE, VERSION as UNIVERSE_VERSION, FACTIONS, FACTION_ALIAS, COCKPITS, COCKPIT_PAINT, SHIP_COCKPITS, PLACES, SHIP_TYPES, SHIP_IDS, GLASS_GRADES, GLASS_STAGES, gradeOf, SHIP_PAINT, TYPE_COCKPITS, ROLES, cabinPaint, paintId, factionId, factionOf, shipOf, placesOf, decksIn, whereIs, regionOf, upper } from "./universe.mjs";
export { CUTS, COCKPIT_CUTS } from "./cuts.js";
