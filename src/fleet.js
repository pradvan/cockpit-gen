// The ship types' cockpits. Each type has a cockpit of her own, whoever flies her: her windows and art come in a pack of
// her own (bundle/ships/<type>.mjs), so a game carries only the ships it flies; her instruments and their places are
// here in the kit (data.js). addShip(pack) makes her a ship createCockpit() knows; a side other than her maker repaints
// the same cockpit in its own colours.
import { SHIP_DATA, ART } from "./assets.js";
import { addWrapped } from "./wrap.js";
import { SHIPS, FLEET, KIT, KIT_STYLE, PHOS, fleetStyle, customStyle, phosOf } from "./data.js";
import { GLASS_GRADES, SHIP_TYPES, cabinPaint, paintId, factionId } from "./universe.mjs";

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const num = (h) => parseInt(h.slice(1), 16);
/** The unlit art's colour for a lit one, as cockpits.cjs darkens it (rim: 0 none, 1 a lit rim, 2 a bright one, catching starlight). */
function offOf(c, rim) {
  let d = [Math.round((c >> 16) * 0.42 + 3), Math.round(((c >> 8) & 255) * 0.46 + 5), Math.round((c & 255) * 0.56 + 12)];
  if (rim) { const [s, t] = rim === 2 ? [[150, 172, 212], 0.55] : [[86, 100, 132], 0.35]; d = d.map((v, i) => Math.round(v + (s[i] - v) * t)); }
  return (d[0] << 16) | (d[1] << 8) | d[2];
}
/** Which colour of her maker's art becomes which of the side's: lit, and unlit. */
function repaintMaps(type, side) {
  const a = cabinPaint(type), b = cabinPaint(type, side), on = new Map(), off = new Map();
  for (const ramp of ["frame", "hull"]) a[ramp].forEach((h, i) => { const from = num(h), to = num(b[ramp][i]);
    if (!on.has(from)) on.set(from, to);
    for (const rim of [0, 1, 2]) { const f = offOf(from, rim); if (!off.has(f)) off.set(f, offOf(to, rim)); } });
  return { on, off };
}

/**
 * Add a ship type's cockpit from her pack (bundle/ships/<type>.mjs, or one of bundle/fleet.mjs). Returns her ship key for
 * createCockpit({ ship }) and setShip(): the type's id, or "<type>@<side>" when side (a faction's id, or "police") flies her
 * in colours that are not her maker's. Adding her again is harmless.
 */
export function addShip(pack, o = {}) {
  const id = pack && pack.id;
  if (pack && pack.ship) return addCustom(pack, o);
  if (!own(FLEET, id) || !pack.data || !pack.art) throw new Error("cockpit-gen: not a ship pack");
  const want = o.side == null ? null : String(o.side);
  if (want != null && want !== "police" && !factionId(want)) throw new Error("cockpit-gen: unknown side " + want);
  const paint = paintId(id, want), key = paint === paintId(id) ? id : id + "@" + paint;
  if (own(SHIP_DATA, key)) return key;
  SHIP_DATA[key] = pack.data; SHIPS[key] = { ...FLEET[id], paint }; KIT[key] = KIT[id]; PHOS[key] = PHOS[id];
  KIT_STYLE[key] = fleetStyle(id, paint);
  ART[key] = key === id ? pack.art : { ...pack.art, repaint: repaintMaps(id, paint) };
  return key;
}
/**
 * A cockpit that is not on the list, from a pack that says what she is: { id, data, art, ship: { name, ink, trim, ... },
 * paint: { hull, frame, steel, accent, face? }, kit: her dash (DASH), look?: as a type's }. She has the one paint. wrapped:
 * { data, art, kit: [{ from, kit }] } is her cabin for the layout "wrap": without it she is always in the box.
 */
const CUSTOM = new Map(); // the host's own cockpits: id -> the art they came with
function addCustom(pack, o) {
  const id = pack.id, s = pack.ship;
  if (typeof id !== "string" || !id || id.includes("@") || !pack.data || !pack.art || !Array.isArray(pack.kit) || !pack.paint || !s.name || !/^#[0-9a-f]{6}$/i.test(s.ink || "")) throw new Error("cockpit-gen: not a ship pack");
  if (s.grade != null && !own(GLASS_GRADES, s.grade)) throw new Error("cockpit-gen: no grade of glass " + s.grade);
  if (o.side != null) throw new Error("cockpit-gen: " + id + " has the one paint");
  if (CUSTOM.get(id) === pack.art) return id;
  if (own(FLEET, id) || own(SHIPS, id)) throw new Error("cockpit-gen: there is a ship " + id + " already");
  for (const k of ["hull", "frame", "steel"]) if (!Array.isArray(pack.paint[k]) || pack.paint[k].length !== 7) throw new Error("cockpit-gen: " + id + "'s paint needs seven " + k + " colours");
  if (!Array.isArray(pack.paint.accent) || pack.paint.accent.length !== 3) throw new Error("cockpit-gen: " + id + "'s paint needs three accent colours");
  if (own(SHIP_DATA, id)) throw new Error("cockpit-gen: there is a ship " + id + " already");
  const w = pack.wrapped;
  if (w != null && (!w.data || !w.data.wide || !w.art || !w.art.wide || !Array.isArray(w.kit) || !w.kit.length || w.kit.some((d) => !d || !(d.from >= 0) || !Array.isArray(d.kit)))) throw new Error("cockpit-gen: " + id + "'s wrapped cabin needs data, art and kit: [{ from, kit }]");
  if (w) addWrapped(id, w);
  CUSTOM.set(id, pack.art); SHIP_DATA[id] = pack.data; ART[id] = pack.art; KIT[id] = pack.kit; PHOS[id] = phosOf(s.ink);
  SHIPS[id] = { craft: "ship", type: String(s.name).toUpperCase(), trim: "utility", hull: null, len: null, family: null, glass: null, grade: "laminated", door: null, maker: null, ...s };
  KIT_STYLE[id] = customStyle(pack.paint, SHIPS[id].trim, id, pack.look);
  return id;
}
/** The ship types there are packs for, smallest first. */
export const FLEET_IDS = Object.keys(SHIP_TYPES);
