// The ship types' cockpits. Each type has a cockpit of her own, whoever flies her: her windows and art come in a pack of
// her own (bundle/ships/<type>.mjs), so a game carries only the ships it flies; her instruments and their places are
// here in the kit (data.js). addShip(pack) makes her a ship createCockpit() knows; a side other than her maker repaints
// the same cockpit in its own colours.
import { SHIP_DATA, ART } from "./assets.js";
import { SHIPS, FLEET, KIT, KIT_STYLE, PHOS, fleetStyle } from "./data.js";
import { SHIP_TYPES, cabinPaint, paintId, factionId } from "./universe.mjs";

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
/** The ship types there are packs for, smallest first. */
export const FLEET_IDS = Object.keys(SHIP_TYPES);
