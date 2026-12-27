// The wrapped layout: createCockpit({ layout: "wrap" }). The cabin is the one the box has; her instruments stand across the
// whole view, the outer ones turned toward the seat (wrap-dash.js).
import { SHIP_DATA, ART } from "./assets.js";
import { WRAP_DASH } from "./wrap-dash.js";

const OWN = new Map(); // a host's own ships that came with a wrapped cabin: id -> { data, art, kit }
/** A host's own ship brings a wrapped cabin of hers: her glass maps and art for that layout, and her dashes, widest last. */
export const addWrapped = (id, w) => { OWN.set(id, w); };
/** The glass maps and the art of a ship key in a layout (wrapped: her wrapped dash is what is shown). */
export const cabinOf = (k, wrapped) => (wrapped && OWN.get(k)) || { data: SHIP_DATA[k], art: ART[k] };
/** The wrapped dashes of a ship key (a side's ship is her type's), or null: the car, a host's own ship with none, or a pack from before 0.5.0, whose windows are not these. */
export const wrapOf = (k) => { if (OWN.has(k)) return OWN.get(k).kit; const id = k.split("@")[0]; return (Object.prototype.hasOwnProperty.call(WRAP_DASH, id) && SHIP_DATA[k] && SHIP_DATA[k].cabin && WRAP_DASH[id]) || null; };
/** Which of her dashes a view vw wide gets: the widest that fits. */
export const dashFor = (dash, vw) => dash.reduce((a, d) => (d.from <= vw && d.from >= a.from ? d : a), dash[0]).kit;
