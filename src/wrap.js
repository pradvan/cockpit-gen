// The wrapped layout: createCockpit({ layout: "wrap" }). The cabin closes round you, and her instruments stand across the
// whole view, the outer ones turned toward the seat. A ship's wrapped cockpit is a pack of its own (bundle/wraps/<ship>.mjs):
// addWrap(pack), then ask for the layout. Without it nothing here is used.

/** The wrapped cockpits added so far: ship key -> pack. */
export const WRAPS = Object.create(null);
/** Add a ship's wrapped cockpit from her pack. Returns her ship key. Adding it again is harmless. */
export function addWrap(pack) {
  const ok = pack && typeof pack.id === "string" && pack.id && pack.data && pack.data.wide && pack.art && pack.art.wide && Array.isArray(pack.dash) && pack.dash.length && pack.dash.every((d) => Array.isArray(d.kit));
  if (!ok) throw new Error("cockpit-gen: not a wrapped cockpit's pack");
  WRAPS[pack.id] = pack; return pack.id;
}
/** The pack for a ship key (a side's ship is her type's), or null. */
export const wrapOf = (k) => WRAPS[k] || WRAPS[k.split("@")[0]] || null;
/** Which of a pack's dashes a view vw wide gets: the widest that fits. */
export const dashFor = (pack, vw) => pack.dash.reduce((a, d) => (d.from <= vw && d.from >= a.from ? d : a), pack.dash[0]).kit;
