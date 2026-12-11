// A ship's colour ramps as [r,g,b]: what the ship's end (annihilate.js) paints her debris with.
import { KIT_STYLE } from "./data.js";

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** k: a cockpit id (an unknown one takes cockpit6's). H hull, FR frame, S steel, B the housing body, HAZ her hazard stripes. */
export function palOf(k) { const K = KIT_STYLE[k] || KIT_STYLE.cockpit6, h = (r) => r.map(hex); const HH = h(K.H), B = K.body === "M" ? [HH[0], HH[2], HH[3], HH[4], HH[5], HH[6], hex(K.FR[3])] : h(K[K.body]); return { K, H: HH, FR: h(K.FR), S: h(K.S), B, HAZ: h(K.haz), paint: hex(K.paint) }; }
