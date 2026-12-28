// How big a ship's cockpit is: one of five sizes. What sort of room it is comes with the size. The big working ships and
// warships are flown from a bridge whatever their length; every other ship's size is told from her length.
import { SHIPS, FLEET } from "./data.js";
import { UNIVERSE } from "./universe.mjs";

/**
 * The cockpit sizes, smallest first. from, to: the lengths each covers, in metres (from <= length < to). room: what sort of
 * place she is flown from. "car" a driver's seat; "light" a canopy over one pilot; "medium" a cockpit with room behind the
 * seat; "heavy" a flight deck; "capital" a bridge: a hall with a station under every window.
 */
export const COCKPIT_SIZES = {
  car: { name: "Car", room: "cabin", from: 0, to: 7, damage: [1, 1] },
  light: { name: "Light", room: "canopy", from: 7, to: 20, damage: [1, 1] },
  medium: { name: "Medium", room: "cockpit", from: 20, to: 30, damage: [0.9, 1] },
  heavy: { name: "Heavy", room: "flight deck", from: 30, to: 100, damage: [0.8, 1] },
  capital: { name: "Capital", room: "bridge", from: 100, to: Infinity, damage: [0.5, 0.75] },
};
/** The ships on the list that have a bridge. */
const BRIDGES = ["cockpit4", "destroyer", "tanker", "bulker", "frigate", "cruiser"];
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/**
 * The size of a cockpit: a COCKPIT_SIZES key, or null when it cannot be told. what: a ship key ("cockpit6", "tug",
 * "tug@police"; a ship type needs no pack for this), or a length in metres. A pack of your own may say it (ship.size).
 */
export function cockpitSize(what) {
  let len = what;
  if (typeof what === "string") {
    const k = what.split("@")[0], s = own(SHIPS, what) ? SHIPS[what] : own(FLEET, k) ? FLEET[k] : own(UNIVERSE.CAPITALS || {}, k) ? UNIVERSE.CAPITALS[k] : null;
    if (!s) return null;
    if (own(COCKPIT_SIZES, s.size)) return s.size;
    if (s.craft === "car") return "car";
    if (BRIDGES.includes(k)) return "capital";
    len = s.len;
  }
  if (typeof len !== "number" || !(len > 0)) return null;
  return Object.keys(COCKPIT_SIZES).find((k) => len < COCKPIT_SIZES[k].to) || "capital";
}

/**
 * How big damage is drawn in a cockpit: [far, near], 1 as in a small one. In a bigger room everything stands further
 * off, so a hole, a crack, a wire or a spill in it is smaller. far: the windows, the frame, the ceiling and the crew's
 * stations; near: your own console. A cockpit whose size cannot be told is a small one.
 */
export const damageScale = (what) => (COCKPIT_SIZES[cockpitSize(what)] || COCKPIT_SIZES.light).damage;
