// cockpit-gen: a 400x300 pixel-art cockpit that takes damage. See README.md for the API.
export { createCockpit } from "./engine.js";
export { createPopout } from "./popout.js";
export { MODULES, MODULE_LABELS, CONDITIONS, SHIPS, DOCK_PLACE, WEAPONS, MARK_VARIANTS, FLUID_VARIANTS, FUELS, MODULE_FUEL, KIT, CAUTIONS, ENTRY } from "./data.js";
export { createEntry, ENTRY_BUTTONS, ENTRY_TIMES, SCENE_TIMES } from "./entry.js";
export { DOOR_EVENTS } from "./door.js";
export { ANNIHILATIONS } from "./annihilate.js";
export { createBlasts, FLAVOURS, RECIPE_NAMES, RADII } from "./blast.js";
// The shared list this kit is held to (factions, cockpit ships, ship types, rooms, places), as every kit of the family exports it.
export { UNIVERSE, VERSION as UNIVERSE_VERSION, FACTIONS, FACTION_ALIAS, COCKPITS, PLACES, SHIP_TYPES, SHIP_IDS, ROLES, factionId, factionOf, shipOf, placesOf, decksIn, whereIs, regionOf, upper } from "./universe.mjs";
