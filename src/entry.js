// Boarding: pick a ship at the dock, board her through her own airlock, step inside, go dark, wake in the cockpit.
// The dock shows each ship whole and side on in her own colours (ENTRY in data.js: outline, canopy glass, door);
// BOARD closes the view on her side door, the door opens its own way, we step into her lit corridor, the view fades to
// black and then up again over whatever the game draws (its cockpit). Painted in the frames' recipe: each ship's
// ramps (KIT_STYLE), ordered dither, light from the top left, a dark outline, cast shadows, bolts or rivets.
// The still pictures are painted once per ship; per frame only the moving parts and fades are drawn.
import { W, H, BAYER } from "./util.js";
import { KIT_STYLE, ENTRY, SHIPS } from "./data.js";
import { glyphs } from "./kit.js";
import { ditherMask } from "./door.js";
import { paintBay, createBay, openDoor, GROUND, MAN_X, LIFT_W } from "./bay.js";

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const ramp = (r, t, x, y) => { t = Math.max(0, Math.min(1, t)) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; };
const tw = (s, sc = 1) => (String(s).length * 4 - 1) * sc;
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const css = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
const DECK = ["#05060a", "#0b0d13", "#12151d", "#1a1e28", "#242a36", "#313847", "#454e60"].map(hex); // the hangar's own neutral steel
const HOVER = 9; // how far off her skids she rides on her jets, in pixels
const X0 = 46, LEN = 300, FLOOR = 236, DOOR_U = 0.42, STEPS = 1.8; // footfalls a second, walking in
const SHIP_KEYS = () => Object.keys(ENTRY);
/** Where a tap does something at the dock. */
export const ENTRY_BUTTONS = { prev: { x: 6, y: 112, w: 30, h: 56 }, next: { x: 364, y: 112, w: 30, h: 56 }, board: { x: 150, y: 258, w: 100, h: 30 } };
/** How long each stage of boarding lasts, in seconds. */
export const ENTRY_TIMES = { slide: 0.6, approach: 3.4, doors: 4.0, inside: 0, // approach: he walks from the terminal to the lift and rides up; doors: her door opens on the ship, he steps in, it shuts, her engines light (both about: the walk follows the deck he crosses)
  dark: 0.6, awake: 1.1 };
/** How long the bay's scenes run (createEntry().play), in seconds: she wakes (and its short cut), she goes, and how long she takes to come in and settle before the pilot comes out (the rest is as long as his way to the terminal). */
export const SCENE_TIMES = { wake: 2.6, wakeShort: 1.2, depart: 1.2, down: 3.4 };
const on = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

/** A ship's outline: her top and bottom edge at x, her door, her panes in screen pixels. */
function shape(k) {
  const E = ENTRY[k], at = (pts, u) => { for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) { const [a, ya] = pts[i - 1], [b, yb] = pts[i]; return ya + (yb - ya) * (u - a) / (b - a || 1); } return pts[pts.length - 1][1]; };
  const top = (x) => at(E.top, (x - X0) / LEN), bot = (x) => at(E.bot, (x - X0) / LEN), pt = ([u, v]) => { const x = X0 + u * LEN; return [x, top(x) + (bot(x) - top(x)) * v]; };
  const dx = Math.round(X0 + DOOR_U * LEN), dt = top(dx), db = bot(dx), dh = Math.round((db - dt) * 0.6), door = { x: dx - 13, y: Math.round(dt + (db - dt) * 0.2), w: 26, h: dh };
  return { E, top, bot, door, panes: E.panes.map((p) => p.map(pt)), parts: (E.parts || []).map((q) => ({ ...q, p: q.p.map(pt) })) };
}
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

/** Pixel layers: a buffer of [r,g,b] or null, turned into a canvas once painted. */
function layer() { const buf = new Array(W * H).fill(null); return { buf, set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; }, get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? buf[(y | 0) * W + (x | 0)] : null; } }; }
function toCanvas(env, L) { const c = env.createCanvas(W, H), cx = c.getContext("2d"), im = cx.getImageData(0, 0, W, H); for (let i = 0; i < W * H; i++) { const v = L.buf[i]; if (!v) continue; im.data[i * 4] = v[0]; im.data[i * 4 + 1] = v[1]; im.data[i * 4 + 2] = v[2]; im.data[i * 4 + 3] = 255; } cx.putImageData(im, 0, 0); return c; }
const pal = (k) => { const K = KIT_STYLE[k] || KIT_STYLE.cockpit6; return { K, H: K.H.map(hex), FR: K.FR.map(hex), S: K.S.map(hex), HAZ: ENTRY[k].haz.map(hex), paint: hex(K.paint) }; };
const rivet = (L, x, y, R) => { L.set(x + 1, y, R[0]); L.set(x + 1, y + 1, R[0]); L.set(x, y + 1, R[0]); L.set(x, y, R[3]); L.set(x - 1, y, R[5]); L.set(x, y - 1, R[5]); L.set(x - 1, y - 1, R[6]); };
const hexBolt = (L, x, y, S, D) => { L.set(x - 1, y - 1, S[5]); L.set(x, y - 1, S[4]); L.set(x + 1, y - 1, S[3]); L.set(x - 1, y, S[4]); L.set(x, y, S[2]); L.set(x + 1, y, S[2]); L.set(x - 1, y + 1, S[3]); L.set(x, y + 1, S[2]); L.set(x + 1, y + 1, S[1]); L.set(x + 2, y + 2, D); };
const stencil = (L, s, x, y, sc, c) => glyphs(String(s), x, y, (px, py) => L.set(px, py, c), sc);

/** One ship side on at the dock, nose to the right: hull, trim, stripes, glass, door, engines, legs, gantry. */
function paintShip(L, k, flight = false) {
  const P = pal(k), S = shape(k), { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S;
  // her shadow on the deck
  if (!flight) for (let y = FLOOR + 6; y < FLOOR + 22; y++) for (let x = X0 - 10; x < X0 + LEN + 6; x++) { const q = Math.abs((x - (X0 + LEN / 2)) / (LEN * 0.55)) ** 2 + ((y - FLOOR - 12) / 9) ** 2; if (q < 1 && dz(x, y) < 0.7 - q * 0.5) L.set(x, y, DECK[0]); }
  // landing legs (the bay's lift takes the pilot up to her door: no gantry of her own)
  if (!flight) for (const u of [0.22, 0.74]) gear(L, Math.round(X0 + u * LEN), Math.round(bot(Math.round(X0 + u * LEN))), P, u < 0.5 ? -1 : 1);
  if (!flight) umbilical(L, Math.round(X0 + 0.12 * LEN), bot, P); // a fuel line from the deck to her belly, slack
  const fill = (pn, R, after) => { const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = Math.floor(y0) - 1; y <= Math.ceil(y1) + 1; y++) for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.ceil(Math.max(...xs)) + 1; x++) {
      if (inPoly(pn, x + 0.5, y + 0.5)) { const lit = !inPoly(pn, x + 0.5, y - 1.5) ? 0.95 : !inPoly(pn, x - 1.5, y + 0.5) ? 0.8 : !inPoly(pn, x + 0.5, y + 2.5) || !inPoly(pn, x + 2.5, y + 0.5) ? 0.12 : 0.62 - (y - y0) / ((y1 - y0 + 1) * 2.2); L.set(x, y, ramp(R.slice(1, 7), lit, x, y)); }
      else if (!after && (inPoly(pn, x + 1.5, y + 0.5) || inPoly(pn, x - 0.5, y + 0.5) || inPoly(pn, x + 0.5, y + 1.5) || inPoly(pn, x + 0.5, y - 0.5))) L.set(x, y, D); } };
  for (const q of S.parts) if (!q.armour) fill(q.p, P[q.c], false);
  // the hull: lit from the top left, rounded, seams, her stripe, trim along the keel
  for (let x = X0 - 1; x <= X0 + LEN; x++) { const t0 = top(x), b0 = bot(x); for (let y = Math.floor(t0); y <= Math.ceil(b0); y++) { if (y < t0 - 0.5 || y > b0 + 0.5) continue; const v = (y - t0) / Math.max(1, b0 - t0);
    let c = ramp(HULL.slice(1, 7), 0.98 - Math.abs(v - 0.2) * 1.15 - (x - X0) / (LEN * 6), x, y);
    if (v > 0.84) c = ramp(TRIM.slice(0, 4), 0.7 - (v - 0.84) * 4, x, y); // the keel trim
    if (v > 0.55 && v < 0.62) c = ramp(P.HAZ, 0.85 - (v - 0.55) * 8, x, y); // her stripe
    if (v > 0.54 && v <= 0.55) c = P.HAZ[2];
    L.set(x, y, c); }
    L.set(x, Math.round(t0) - 1, D); L.set(x, Math.round(t0), HULL[6]); L.set(x, Math.round(b0) + 1, D); }
  for (const q of S.parts) if (q.armour) { const hb = (xx, yy) => yy >= top(xx) && yy <= bot(xx); const xs = q.p.map((p) => p[0]), ys = q.p.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) if (inPoly(q.p, x + 0.5, y + 0.5) && hb(x, y)) L.set(x, y, (x % 22 === 0) ? D : ramp(P.H.slice(2, 7), 0.75 - (y - Math.min(...ys)) / 40, x, y)); }
  for (let x = X0 + 30; x < X0 + LEN - 30; x += 34) for (let y = Math.round(top(x)) + 2; y < Math.round(bot(x)) - 1; y++) { if (P.HAZ.includes(L.get(x, y))) continue; L.set(x, y, HULL[1]); L.set(x + 1, y, HULL[5]); if ((y & 7) === 3) (P.K.bolt === "rivet" ? rivet : (L2, a, b) => hexBolt(L2, a, b, TRIM, D))(L, x + 4, y, HULL); }
  // the engines at the tail: bells with rings, heat-stained metal, the glow deep inside
  for (const v of [0.3, 0.7]) { const y = Math.round(top(X0) + (bot(X0) - top(X0)) * v);
    for (let x = X0 - 14; x < X0 + 2; x++) { const f = (X0 - x) / 14, r = Math.round(4 + f * 3); for (let i = -r; i <= r; i++) { const e = Math.abs(i) === r;
      let c = e ? D : ramp(TRIM.slice(1, 6), 0.85 - (i + r) / (r * 2.4), x, y + i); if (!e && (x - X0) % 4 === 0) c = D; // rings round the bell
      if (!e && x > X0 - 4 && dz(x, y + i) < 0.5) c = mix(c, [150, 80, 40], 0.45); // heat stain at the root
      L.set(x, y + i, c); } }
    for (let i = -4; i <= 4; i++) { const g = 1 - Math.abs(i) / 5; L.set(X0 - 14, y + i, D); L.set(X0 - 13, y + i, g > 0.6 ? [34, 36, 42] : g > 0.3 ? [22, 24, 30] : [12, 13, 18]); } } // cold: her engines light only once she is boarded
  for (const v of [0.3, 0.7]) { const y = Math.round(top(X0) + (bot(X0) - top(X0)) * v); for (let x = X0 - 12; x < X0; x++) for (let i = -5; i <= 5; i++) L.set(x, y + i, Math.abs(i) === 5 ? D : x < X0 - 10 ? [18, 20, 26] : ramp(TRIM.slice(1, 6), 0.8 - Math.abs(i) / 7, x, y + i)); }
  // her canopy glass, in her own panes, with a glint (frames and reflections go on after, in detail())
  for (const pn of S.panes) { const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]); for (let y = Math.floor(Math.min(...ys)) - 1; y <= Math.ceil(Math.max(...ys)) + 1; y++) for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.ceil(Math.max(...xs)) + 1; x++) {
      const inn = inPoly(pn, x + 0.5, y + 0.5); if (!inn) { if (inPoly(pn, x + 1.5, y + 0.5) || inPoly(pn, x - 0.5, y + 0.5) || inPoly(pn, x + 0.5, y + 1.5) || inPoly(pn, x + 0.5, y - 0.5)) L.set(x, y, D); continue; }
      L.set(x, y, ramp([[6, 10, 20], [14, 24, 44], [30, 52, 84], [70, 110, 150]], 0.25 + (y - Math.min(...ys)) / -60 + 0.3, x, y)); if (((x - y) % 9 === 0) && dz(x, y) < 0.5) L.set(x, y, [170, 210, 240]); } }
  detail(L, k, S, P); // plating, seams, rivets, portholes, vents, hatches, a mast, canopy frames
  // the door, shut: its own shape in small
  paintDoorSmall(L, k, door, P);
  stencil(L, SHIPS[k].name.toUpperCase(), Math.round(X0 + 0.52 * LEN), Math.round(top(X0 + 0.52 * LEN) + (bot(X0 + 0.52 * LEN) - top(X0 + 0.52 * LEN)) * 0.22), 1, P.paint);
}
const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Her hull up close at the dock: plates in rows with seams and rivets (each plate a shade of its own), a sheen from the
 *  floodlights along her top, lit portholes, vents and access hatches, a sensor mast. Only her bare hull is touched (not the
 *  stripe, keel trim, armour, canopy or door), so the shape and colours stay hers. */
function detail(L, k, S, P) {
  const { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, light = hex(ENTRY[k].light), bare = (x, y) => { const c = L.get(x, y); return c && HULL.includes(c); };
  const nearDoor = (x, y, m = 4) => x > door.x - m && x < door.x + door.w + m && y > door.y - m && y < door.y + door.h + m;
  const PW = 26;
  for (let x = X0; x < X0 + LEN; x++) { const t0 = top(x), b0 = bot(x);
    for (let y = Math.ceil(t0) + 1; y < b0; y++) { if (!bare(x, y)) continue; const v = (y - t0) / Math.max(1, b0 - t0), row = v < 0.3 ? 0 : 1, off = row ? PW >> 1 : 0, col = Math.floor((x - X0 + off) / PW), sx = (x - X0 + off) % PW;
      const shade = (hash(col, row + k.length) - 0.5) * 0.14, base = 0.98 - Math.abs(v - 0.2) * 1.15 - (x - X0) / (LEN * 6) + shade; let c = ramp(HULL.slice(1, 7), base, x, y);
      if (v < 0.12 && v > 0.04 && dz(x, y) < 0.35) c = HULL[6]; // the floodlights' sheen along her top
      if (sx === 0) c = HULL[1]; else if (sx === 1) c = HULL[4]; // a seam between plates, its lit lip
      if (Math.abs(v - 0.3) < 0.5 / (b0 - t0) * 1.2) c = HULL[1]; // the seam between the rows
      if (sx === 3 && (y & 3) === 1) c = HULL[6]; if (sx === 3 && (y & 3) === 2) c = HULL[2]; // a rivet line beside each seam
      L.set(x, y, c); } }
  // layered armour along her belly, below the stripe: overlapping plates, each with a lit top lip and the shadow it casts on the next
  for (let x = X0 + 18; x < X0 + LEN - 26; x++) { const t0 = top(x), b0 = bot(x), y0 = Math.round(t0 + (b0 - t0) * 0.64), y1 = Math.round(t0 + (b0 - t0) * 0.82), seg = Math.floor((x - X0 - 18) / 20), sx = (x - X0 - 18) % 20, lift = seg & 1;
    for (let y = y0 - lift; y <= y1; y++) { if (nearDoor(x, y, 5) || !bare(x, y) && !(L.get(x, y) && TRIM.includes(L.get(x, y)))) continue; let c = ramp(HULL.slice(1, 6), 0.62 - (y - y0) / 40 - lift * 0.08, x, y);
      if (y === y0 - lift) c = HULL[6]; else if (y === y1) c = D; else if (sx === 19) c = HULL[1]; else if (sx === 0) c = HULL[5]; else if (sx < 3 && !lift) c = HULL[2]; // lit lip, its foot, the overlap and its shadow
      if ((sx === 3 || sx === 16) && y === y0 + 2) c = TRIM[5]; L.set(x, y, c); } }
  spine(L, k, S, P); // a raised spine along her back, with vents
  intake(L, k, S, P); // a scoop on her lower bow
  // portholes along her middle, lit from inside
  for (let x = X0 + 40; x < X0 + LEN * 0.66; x += 17) { const y = Math.round(top(x) + (bot(x) - top(x)) * 0.42); if (nearDoor(x, y, 8) || !bare(x, y) || !bare(x + 3, y + 3)) continue;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(i, j); if (d > 2.4) continue; L.set(x + i, y + j, d > 1.6 ? D : j < 0 && i < 0 ? [255, 250, 230] : light); }
    L.set(x - 1, y + 3, TRIM[5]); L.set(x, y + 3, TRIM[5]); L.set(x + 1, y + 3, TRIM[5]); }
  // vents near the tail and an access hatch forward of the door
  const vx = X0 + 22, vy = Math.round(top(vx) + (bot(vx) - top(vx)) * 0.7); for (let j = 0; j < 9; j += 2) for (let i = 0; i < 14; i++) if (bare(vx + i, vy + j)) { L.set(vx + i, vy + j, D); L.set(vx + i, vy + j + 1, HULL[3]); }
  const hx = door.x + door.w + 20, hy = Math.round(top(hx) + (bot(hx) - top(hx)) * 0.66); if (bare(hx, hy) && bare(hx + 16, hy + 12)) { for (let j = 0; j < 13; j++) for (let i = 0; i < 17; i++) if (i === 0 || j === 0) L.set(hx + i, hy + j, HULL[1]); else if (i === 16 || j === 12) L.set(hx + i, hy + j, HULL[5]);
    L.set(hx + 3, hy + 3, TRIM[5]); L.set(hx + 13, hy + 3, TRIM[5]); L.set(hx + 3, hy + 9, TRIM[5]); L.set(hx + 13, hy + 9, TRIM[5]); for (let i = 5; i < 12; i++) L.set(hx + i, hy + 6, P.HAZ[1]); }
  // a sensor mast on her back, with a lamp on top
  const mx = Math.round(X0 + LEN * 0.6), my = Math.round(top(mx)); for (let y = my - 12; y < my; y++) { L.set(mx, y, D); L.set(mx + 1, y, TRIM[4]); L.set(mx + 2, y, D); }
  for (let i = -4; i <= 6; i++) { L.set(mx + i, my - 9, D); L.set(mx + i, my - 8, TRIM[5]); } L.set(mx + 1, my - 13, [255, 70, 50]);
  // the canopy frames: a dark strut through each pane and a bright streak of reflected hangar light
  for (const pn of S.panes) { const xs = pn.map((p) => p[0]), ys = pn.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { if (!inPoly(pn, x + 0.5, y + 0.5)) continue; const u = (x - x0) / Math.max(1, x1 - x0), w = (y - y0) / Math.max(1, y1 - y0);
      if (Math.abs(u - w * 0.6 - 0.15) < 0.05 && dz(x, y) < 0.8) L.set(x, y, [200, 230, 250]); else if (Math.abs(u - w * 0.6 - 0.3) < 0.03 && dz(x, y) < 0.5) L.set(x, y, [120, 160, 200]); // reflections
      if (w > 0.72 && dz(x, y) < 0.3) L.set(x, y, mix(light, [20, 30, 50], 0.6)); } } // the cockpit lit inside, low down
}
const shade = (c, t) => mix(c, [0, 0, 0], t);
/** Her spine: a raised housing along her back, shaped to her (ENTRY.spine: where it runs, how tall, how long each end
 *  ramps, rounded or chamfered, how many vents). Lit along its top lip and aft slope, darker down its body and on the
 *  forward slope, panel seams, a recessed vent grille, and the shadow it casts on her back (falling forward and down). */
function spine(L, k, S, P) {
  const sp = ENTRY[k].spine; if (!sp) return;
  const { top } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, x0 = Math.round(X0 + sp.u[0] * LEN), x1 = Math.round(X0 + sp.u[1] * LEN);
  const ease = (t) => (t >= 1 ? 1 : sp.round ? Math.sqrt(1 - (1 - t) * (1 - t)) : t);
  const hAt = (x) => (x < x0 || x > x1 ? 0 : Math.round(sp.h * Math.min(ease((x - x0 + 1) / sp.aft), ease((x1 - x + 1) / sp.fore))));
  const free = (x, y) => { const c = L.get(x, y); return !c || c === D || HULL.includes(c); };
  // the shadow first, on her back under and ahead of it
  for (let x = x0 + 1; x <= x1 + 4; x++) { const t0 = Math.round(top(x)), f = x > x1 ? 1 - (x - x1) / 5 : 1;
    for (let j = 0; j < 4; j++) { const c = L.get(x, t0 + j); if (!c || c === D) continue; const a = [0.72, 0.52, 0.32, 0.2][j] * f; if (j < 2 || dz(x, t0 + j) < 0.6 - j * 0.12) L.set(x, t0 + j, shade(c, a)); } }
  const vw = sp.vents * 4 + 3, vx0 = Math.round((x0 + x1) / 2 - vw / 2 + (x1 - x0) * 0.08);
  for (let x = x0; x <= x1; x++) { const hh = hAt(x); if (hh < 1) continue; const t0 = Math.round(top(x)), yt = t0 - hh, aft = x - x0 < sp.aft, fore = x1 - x < sp.fore;
    for (let y = yt; y < t0; y++) { if (!free(x, y)) continue; const r = y - yt, edgeL = hAt(x - 1) < t0 - y, edgeR = hAt(x + 1) < t0 - y;
      const tf = Math.min(2, hh - 3); // its top face, seen from a little above, then a crease, then its side
      let c = ramp(HULL.slice(1, 6), 0.62 - ((r - tf) / hh) * 0.75 - (fore ? 0.2 : 0) + (aft ? 0.08 : 0), x, y);
      if (r >= 1 && r <= tf) c = fore ? HULL[4] : r === 1 ? HULL[6] : HULL[5]; // the top face, lit
      else if (r === tf + 1 && tf > 0) c = HULL[2]; // the crease where top meets side
      else if (r === 1) c = fore ? HULL[4] : HULL[6]; // a low spine: just a lit lip
      if (aft && hAt(x - 1) < hh && r > 0) c = HULL[6]; // the aft slope catches the light
      if (y === t0 - 1) c = shade(c, 0.35); // where it meets her back
      if ((x - x0) % 18 === 9 && r > 1 && y < t0 - 1) c = HULL[1]; else if ((x - x0) % 18 === 10 && r > 1 && y < t0 - 1) c = HULL[5]; // a panel seam
      if (r === 0 || edgeL || edgeR) c = D; // its outline
      L.set(x, y, c); }
    if (hh >= 5 && x >= vx0 && x < vx0 + vw && hAt(vx0) >= 5 && hAt(vx0 + vw) >= 5) { const i = x - vx0, yA = yt + 2, yB = t0 - 2; // the vent grille, recessed: shadowed top-left, lit bottom-right
      for (let y = yA; y <= yB; y++) { let c = null; if (i === 0 || y === yA) c = HULL[1]; else if (i === vw - 1 || y === yB) c = HULL[6]; else c = (i - 1) % 4 < 2 ? (y === yA + 1 ? D : y === yB - 1 ? HULL[3] : D) : TRIM[2]; L.set(x, y, c); } }
    if (hh >= 4 && (x - x0) % 18 === 4 && x > x0 + 2 && x < x1 - 2) L.set(x, t0 - 2, TRIM[5]); } // bolts along its foot
}
/** Her intake: a cowl raised from her lower bow, following its curve (ENTRY.intake: mouth at u, centre at v, length,
 *  height), faired into her hull aft and open forward. The mouth shows a lit rim, a dark duct going in with its lower wall
 *  catching a little light and two guide vanes; the cowl is lit along its top and casts a shadow down her side. */
function intake(L, k, S, P) {
  const it = ENTRY[k].intake; if (!it) return;
  const { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S, xm = Math.round(X0 + it.u * LEN), xa = xm - it.len, mw = Math.max(4, Math.round(it.h * 0.6));
  if (xm > door.x - 6 && xa < door.x + door.w + 6) return;
  const yc = (x) => top(x) + (bot(x) - top(x)) * it.v, hAt = (x) => { if (x < xa || x > xm) return 0; const t = Math.min(1, (x - xa + 1) / (it.len * 0.6)); return Math.round(it.h * Math.sqrt(1 - (1 - t) * (1 - t))); };
  const span = (x) => { const yb = Math.round(yc(x) + it.h / 2); return [yb - hAt(x), yb]; }; // a flat underside along her line, its top ramping up to the mouth
  for (let x = xa + 3; x <= xm + 3; x++) { const [, yb] = span(Math.min(x, xm)), f = x > xm ? 0.6 : 1; // its shadow on her side, falling down and forward
    for (let j = 1; j <= 3; j++) { const y = yb + j, c = L.get(x, y); if (!c || c === D) continue; const a = [0.62, 0.42, 0.25][j - 1] * f; if (j < 3 || dz(x, y) < 0.5) L.set(x, y, shade(c, a)); } }
  for (let x = xa; x <= xm; x++) { const hh = hAt(x); if (hh < 1) continue; const [ya, yb] = span(x), mouth = x > xm - mw;
    for (let y = ya; y <= yb; y++) { if (!L.get(x, y)) continue; const r = (y - ya) / Math.max(1, yb - ya), edge = hAt(x - 1) < hh && y === ya;
      let c;
      if (y === ya || y === yb || edge) c = D; // its outline
      else if (x === xm) c = r < 0.5 ? HULL[6] : HULL[4]; // the rim of the mouth, lit
      else if (mouth) { const d = xm - x; c = y === ya + 1 ? D : r > 0.72 ? HULL[2] : d === 2 || d === 4 ? TRIM[2] : shade(D, 0.4); } // the duct: dark going in, its lower wall lit a little, two vanes
      else { c = ramp(HULL.slice(1, 7), 0.92 - r * 0.85, x, y); if (y === ya + 1) c = HULL[6]; if (x === xm - mw && y > ya + 1 && y < yb) c = HULL[1]; } // the cowl: lit top, falling dark below; a seam before the mouth
      L.set(x, y, c); }
    if (!mouth && hh >= 6 && (x - xa) % 8 === 5) L.set(x, span(x)[0] + 2, TRIM[5]); } // fasteners along its top
}
/** A landing leg: a gear bay in her belly, an upper strut and a chrome piston to a knee, the lower strut raked out to a
 *  wide foot bolted to the deck, a hydraulic hose down the back. lean -1 rakes it aft, 1 forward. */
function gear(L, x, y0, P, lean) {
  const D = P.H[0], T = P.S, KY = Math.round(y0 + (FLOOR - y0) * 0.45), fx = x + lean * 8;
  for (let i = -7; i <= 7; i++) { L.set(x + i, y0, D); L.set(x + i, y0 + 1, T[1]); } // the gear bay doors, open
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++) L.set(x + s * (8 + j), y0 + 1 + j, j === 5 ? D : T[3]);
  const strut = (xa, ya, xb, yb, w, chrome) => { const n = Math.max(1, Math.abs(yb - ya)); for (let k = 0; k <= n; k++) { const xx = Math.round(xa + (xb - xa) * k / n), yy = Math.round(ya + (yb - ya) * k / n);
    for (let i = -w; i <= w; i++) L.set(xx + i, yy, i === -w || i === w ? D : chrome ? (i === -w + 1 ? [230, 240, 250] : i < 0 ? [170, 185, 200] : [110, 120, 135]) : ramp(T.slice(1, 6), 0.75 - (i + w) / (w * 2.6), xx + i, yy)); } };
  strut(x, y0 + 2, x, KY - 6, 4, false); strut(x, KY - 6, x, KY, 2, true); // the upper strut and its piston
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = Math.hypot(i, j); if (q <= 3.4) L.set(x + i, KY + j, q > 2.4 ? D : j < 0 && i < 0 ? T[6] : T[3]); } // the knee
  strut(x, KY + 3, fx, FLOOR + 1, 4, false);
  for (let i = -10; i <= 10; i++) { L.set(fx + i, FLOOR + 1, D); L.set(fx + i, FLOOR + 2, i < -8 || i > 8 ? D : T[5]); L.set(fx + i, FLOOR + 3, T[3]); L.set(fx + i, FLOOR + 4, T[2]); L.set(fx + i, FLOOR + 5, D); } // the foot
  for (const bx of [fx - 7, fx + 6]) { L.set(bx, FLOOR + 3, T[6]); L.set(bx + 1, FLOOR + 3, D); }
  for (let y = y0 + 4; y < FLOOR; y++) { const hx = x - lean * 5 + Math.round(Math.sin((y - y0) / 9) * 1.2) + (y > KY ? Math.round((fx - x) * (y - KY) / (FLOOR - KY)) : 0); L.set(hx, y, [40, 36, 30]); if ((y & 3) === 0) L.set(hx, y, [90, 80, 40]); } // a hose down its back
}
/** A fuel line from a deck socket up to a coupling on her belly, hanging slack, with hazard banding at the coupling. */
function umbilical(L, x, bot, P) {
  const D = P.H[0], x1 = x + 34, y1 = Math.round(bot(x1)) + 1, x0 = x, y0 = FLOOR, sag = 10;
  for (let k = 0; k <= 60; k++) { const t = k / 60, xx = Math.round(x0 + (x1 - x0) * t), yy = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag); for (let j = -1; j <= 1; j++) L.set(xx, yy + j, j === -1 ? [150, 130, 80] : j === 0 ? [100, 84, 50] : D); if (t > 0.88 && (k & 1)) L.set(xx, yy, P.HAZ[1]); }
  for (let i = -3; i <= 3; i++) { L.set(x0 + i, FLOOR - 1, D); L.set(x0 + i, FLOOR, P.HAZ[1]); } // the deck socket
}
function paintDoorSmall(L, k, d, P) {
  // set into her hull, not stuck on it: a recess cut in her plating (lit lip top left, shadow bottom right), a frame in her
  // own hull colours with warning paint round it, the door sunk inside in her trim steel with the frame's shadow across
  // its top, then each door's own parts (seam and bolts, petals, leaves and panes), a sill, grab rails and a keypad
  const D = P.H[0], R = P.S, F = P.FR, t = ENTRY[k].door, cx = d.x + d.w / 2, cy = d.y + d.h / 2, HZ = P.HAZ;
  const inDoor = (x, y, g = 0) => { x += 0.5; y += 0.5;
    if (t === "iris") return Math.hypot((x - cx) / (d.w / 2 + g), (y - cy) / (d.h / 2 + g)) <= 1;
    if (t === "double") { const ry = d.y + d.w / 2; return x >= d.x - g && x < d.x + d.w + g && y < d.y + d.h + g && (y >= ry || Math.hypot(x - cx, y - ry) <= d.w / 2 + g); }
    const r = t === "plug" ? 6 + g : 2, qx = Math.max(0, Math.abs(x - cx) - (d.w / 2 + g - r)), qy = Math.max(0, Math.abs(y - cy) - (d.h / 2 + g - r)); return Math.hypot(qx, qy) <= r; };
  for (let y = d.y - 7; y < d.y + d.h + 7; y++) for (let x = d.x - 7; x < d.x + d.w + 7; x++) {
    let c = null;
    if (inDoor(x, y, 5) && !inDoor(x, y, 3)) c = (x - cx) / d.w + (y - cy) / d.h < 0 ? F[1] : F[5]; // the recess cut in her plating: its top-left wall in shadow, its bottom-right wall catching the light
    else if (inDoor(x, y, 3) && !inDoor(x, y, 1)) c = ((x + y) & 3) < 2 ? HZ[1] : HZ[0]; // warning paint round the frame
    else if (inDoor(x, y, 1) && !inDoor(x, y, 0)) c = D; // the gap round the door
    else if (inDoor(x, y, 0)) { const top = !inDoor(x, y - 3, 0), u = (y - d.y) / d.h, v = (x - d.x) / d.w; // the door, sunk in: the frame shades its top
      c = ramp(R.slice(1, 7), 0.78 - u * 0.45 - v * 0.15 - (top ? 0.35 : 0), x, y); if (!inDoor(x - 1, y, 0) || !inDoor(x, y - 1, 0)) c = R[1]; else if (!inDoor(x + 1, y, 0) || !inDoor(x, y + 1, 0)) c = R[5]; }
    if (c) L.set(x, y, c); }
  const bolt = (x, y) => { L.set(x, y, R[6]); L.set(x + 1, y, R[3]); L.set(x, y + 1, R[2]); L.set(x + 1, y + 1, D); };
  if (t === "blast") { for (let y = d.y + 1; y < d.y + d.h - 1; y++) { const m = Math.round(cx); L.set(m - 1, y, D); L.set(m, y, ((y >> 1) & 1) ? HZ[1] : HZ[0]); L.set(m + 1, y, R[5]); }
    for (const yy of [d.y + 6, d.y + d.h - 9]) for (let x = d.x + 3; x < d.x + d.w - 3; x++) { L.set(x, yy, R[6]); L.set(x, yy + 1, R[3]); L.set(x, yy + 2, D); } // locking bars
    for (const yy of [d.y + 3, d.y + d.h - 4]) for (const xx of [d.x + 2, d.x + d.w - 4]) bolt(xx, yy); }
  if (t === "plug") { for (let a = 0; a < 10; a++) bolt(Math.round(cx + Math.cos(a * 0.628) * (d.w / 2 - 3)) - 1, Math.round(cy + Math.sin(a * 0.628) * (d.h / 2 - 3)) - 1);
    const py = d.y + 8; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = Math.hypot(i, j); if (q <= 3.4) L.set(Math.round(cx) + i, py + j, q > 2.4 ? D : j < 0 && i < 0 ? [200, 230, 250] : [30, 50, 80]); } // a porthole in the door
    for (let x = Math.round(cx) - 4; x <= Math.round(cx) + 4; x++) { L.set(x, Math.round(cy) + 6, R[6]); L.set(x, Math.round(cy) + 7, D); } } // its handle
  if (t === "iris") for (let a = 0; a < 8; a++) for (let r = 1; r < d.w / 2 - 1; r++) { const an = a * 0.785 + r * 0.07, x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r * d.h / d.w); L.set(x, y, D); L.set(x + 1, y, (a & 1) ? R[5] : R[3]); }
  if (t === "double") { const m = Math.round(cx), ry = d.y + d.w / 2; for (let y = d.y + 3; y < d.y + d.h; y++) { L.set(m - 1, y, D); L.set(m, y, R[6]); }
    for (const side of [-1, 1]) { const px0 = m + (side < 0 ? -9 : 3); for (let y = Math.round(ry) - 2; y < ry + 8; y++) for (let x = px0; x < px0 + 6; x++) L.set(x, y, x === px0 || y === Math.round(ry) - 2 ? HZ[2] : y < ry + 2 ? [210, 230, 245] : [40, 60, 90]); // a pane in each leaf, brass framed
      for (let y = d.y + d.h - 14; y < d.y + d.h - 4; y++) L.set(m + side * 3, y, HZ[2]); } } // brass pulls
  for (let x = d.x - 3; x < d.x + d.w + 3; x++) { L.set(x, d.y + d.h + 3, R[6]); L.set(x, d.y + d.h + 4, R[3]); L.set(x, d.y + d.h + 5, D); } // the sill
  for (const gx of [d.x - 9, d.x + d.w + 7]) for (let y = d.y + 6; y < d.y + d.h - 4; y++) { L.set(gx, y, D); L.set(gx + 1, y, R[5]); } // grab rails either side
  const kx = d.x + d.w + 11, ky = d.y + Math.round(d.h * 0.35); for (let y = ky; y < ky + 10; y++) for (let x = kx; x < kx + 7; x++) L.set(x, y, x === kx || y === ky ? R[5] : x === kx + 6 || y === ky + 9 ? D : R[2]); // the keypad
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) L.set(kx + 2 + i * 2, ky + 4 + j * 2, R[6]);
  L.set(kx + 3, ky + 2, [90, 255, 120]); L.set(kx + 2, ky + 2, [40, 140, 70]); // its lamp
}

/**
 * @param {object} o
 * @param {object} [o.env] { createCanvas } for hosts without a DOM
 * @param {string} [o.ship="cockpit6"] the ship showing at the dock first
 * @param {"full"|"reduced"} [o.motion="full"] reduced: BOARD fades straight to the cockpit
 */
export function createEntry(o = {}) {
  const env = o.env || { createCanvas: (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; } };
  let ship = ENTRY[o.ship] ? o.ship : "cockpit6", from = null, slideT = 1, slideDir = 1, stage = "dock", T = 0, motion = o.motion || "full", hot = null, n = 0, tapT = 9;
  let short = false, sc = null, lit = false, hover = false, away = false, hurt = null; // the short cut of boarding; the scene that plays; she is awake (canopy lit, lamps steady); off her skids; gone from the bay; the marks she came home with
  const art = {}, listeners = {}, emit = (ev, more) => { for (const f of listeners[ev] || []) f(more ? { ship, stage, ...more } : { ship, stage }); };
  const hangar = (() => { let c = null; return () => c || (c = (() => { const L = layer(); paintBay(L); return toCanvas(env, L); })()); })();
  const bay = createBay(env, o.person || null);
  /** The ship at the dock on a clear canvas (her own layer, so she can slide over the hangar). flight: with her gear up. */
  const given = {}, artOf = (k) => (k in given ? given[k] : (given[k] = (o.art && o.art(k)) || null)); // the game's own picture of her, if it gave one
  const shipArt = (k, flight) => { const G = artOf(k); if (G) return (flight && G.flight) || G.canvas; const key = flight ? k + "+" : k; return art[key] || (art[key] = (() => { const L = layer(); paintShip(L, k, !!flight); return toCanvas(env, L); })()); };
  let keep = true; // setPerf({ cache: false }) turns the kept pictures off (boarding keeps only the hangar and the ships, which it always needs)
  let darkFrom = { stage: "dock", T: 0 }, glintCv = null, pilotCv = null;
  const dockView = env.createCanvas(W, H), dv = dockView.getContext("2d"), WIDE = { z: 1, fx: 200, fy: 150 };
  /** The times of one boarding, from BOARD (seconds from the start of its stage): the walk is as long as the deck he crosses. The short cut walks and rides half as fast again and holds the last beat half as long. */
  const plan = () => { const d = A.door, lx = liftX(d), pace = short ? 1.5 : 1, walk = Math.max(1.2, Math.min(2.6, Math.abs(lx + LIFT_W / 2 - MAN_X) / 55)) / pace, ap = { look: short ? 0.15 : 0.4, walk, rise: 1.3 / pace };
    const dr = { unlock: 0.5, open: 1.1 }, tOpen = dr.unlock, tCross = tOpen + dr.open * 0.85, tEnter = tCross + 0.6, tClose = tEnter + 0.6, tEng = tClose + 0.9 * 0.8, tAlive = tClose + 0.95, end = tAlive + (short ? 0.7 : 1.4);
    return { ap, apEnd: ap.look + ap.walk + ap.rise, tOpen, tCross, tEnter, tClose, tEng, tAlive, end, open: dr.open, close: 0.9, unlock: dr.unlock }; };
  const liftX = (d) => Math.round(d.x - LIFT_W + 3); // the lift stands in front of her, its platform's end just under her door frame
  /** A scene's script: how long it runs, its cues in order ([seconds, event]), and the times its drawing goes by. */
  function script(name, q) {
    if (name === "wake") { const k = q.short ? SCENE_TIMES.wakeShort / SCENE_TIMES.wake : 1; return { k, dur: SCENE_TIMES.wake * k, cues: [[0, "engines"], [0.9 * k, "clamps"], [1.2 * k, "hover"], [1.9 * k, "gearUp"]] }; }
    if (name === "depart") return { dur: SCENE_TIMES.depart, cues: [[0, "burn"], [0.9, "away"]] };
    const d = A.door, p = q.short ? 1.5 : 1, tA = SCENE_TIMES.down, tU = 0.6 / p, tMove = tU + 0.5 / p, tOut = tMove + 0.95 / p, tShut = tOut + 0.6 / p, tDown = tShut + 0.4 / p, tWalk = tDown + 1.1 / p;
    const walk = Math.max(1.2, Math.min(2.6, Math.abs(liftX(d) + LIFT_W / 2 - MAN_X) / 55)) * 0.8 / p, tTurn = tWalk + walk, end = tTurn + 0.3;
    const cues = [[0, "inbound"], [1.7, "gearDown"], [2.4, "touchdown"], [2.5, "spool"], [tA, "lift"], [tA + tU, "unlock"], [tA + tU + 0.2 / p, "vent"], [tA + tMove, "move"], [tA + tMove + 0.72 / p, "open"], [tA + tOut + 0.1 / p, "step"], [tA + tOut + 0.4 / p, "step"], [tA + tShut, "shut"], [tA + tDown, "lift"]];
    for (let s = tWalk + 0.15; s < tTurn; s += 0.385) cues.push([tA + s, "step"]);
    return { p, tA, tU, tMove, tOut, tShut, tDown, tWalk, tTurn, dur: tA + end, cues };
  }
  const fire = (upTo) => { while (sc && sc.fired < sc.cues.length && sc.cues[sc.fired][0] <= upTo) emit(sc.cues[sc.fired++][1], { scene: sc.name }); };
  /** The scene is over: what it owes is given (all: its cues not yet reached too), she is left as it leaves her, and the view is the game's again (after "arrive": the dock's). */
  function endScene(all) {
    if (!sc) return; if (all) fire(Infinity); const name = sc.name; sc = null; T = 0;
    if (name === "wake") { lit = true; hover = true; } else if (name === "depart") { lit = true; hover = true; away = true; } else { lit = false; hover = false; away = false; }
    stage = name === "arrive" ? "dock" : "done"; emit("sceneEnd", { scene: name }); if (name === "arrive") emit("home", { scene: name });
  }
  const A = {
    get ship() { return ship; },
    /** "dock", "approach" (he walks to the lift and rides up), "doors" (her door opens, he steps in, it shuts, she wakes to him), "dark", "awake", "done", or "scene" while play() runs one. */
    get stage() { return stage; },
    /** True while boarding or a scene fills the whole view (the game need not draw under it); false once we wake in the cockpit. */
    get covers() { return stage === "scene" ? !(sc.calm && sc.name !== "arrive") : stage !== "awake" && stage !== "done"; },
    /** The scene that plays now ("wake", "depart", "arrive"), or "". */
    get scene() { return sc ? sc.name : ""; },
    /** Where her door is on the dock picture: { x, y, w, h }. */
    get door() { const G = artOf(ship); return G ? G.door : shape(ship).door; },
    select(k) { const ks = SHIP_KEYS(); pick(k, ks.indexOf(k) > ks.indexOf(ship) ? 1 : -1); },
    next() { const ks = SHIP_KEYS(); pick(ks[(ks.indexOf(ship) + 1) % ks.length], 1); }, // wrapping round still slides the way the arrow points
    prev() { const ks = SHIP_KEYS(); pick(ks[(ks.indexOf(ship) + ks.length - 1) % ks.length], -1); },
    /** Go aboard the ship at the dock. { short: true }: the short cut, for a pilot who has seen it (he walks and rides faster, she wakes sooner). */
    board(q) { if (stage !== "dock") return false; short = !!(q && q.short); hurt = null; lit = false; hover = false; away = false; emit("board"); if (motion === "reduced") toDark(); else { stage = "approach"; T = 0; P = plan(); } return true; },
    /** Play a scene of the bay over the whole view: "wake" (her engines light, her clamps let go, she lifts off her skids, gear up),
     *  "depart" (full burn and she is gone to the right) or "arrive" (she comes in from the left nose first, settles, the pilot comes out, rides the
     *  lift down and walks to the terminal: the dock again). q: { short } the short cut; { hull } 0..1 how whole she comes home (arrive). True when it started. */
    play(name, q = {}) {
      if (name !== "wake" && name !== "depart" && name !== "arrive") return false; if (stage === "approach" || stage === "doors" || stage === "dark") return false;
      if (sc) endScene(true);
      if (name === "arrive") { hurt = q.hull != null && q.hull < 1 ? makeHurt(Math.max(0, q.hull)) : null; away = false; from = null; slideT = 1; tapT = 9; }
      sc = { name, t: 0, fired: 0, calm: motion === "reduced", short: !!q.short, ...script(name, q) }; stage = "scene"; T = 0; return true;
    },
    /** Back to the dock (a new game): she stands cold on her skids, whole. */
    reset() { stage = "dock"; T = 0; slideT = 1; from = null; sc = null; short = false; lit = false; hover = false; away = false; hurt = null; },
    setMotion(m) { motion = m; },
    /** { cache: false } draws without the kept pictures (the same pixels, slower): for a comparison. */
    setPerf(p) { if (p && p.cache != null) keep = !!p.cache; },
    /** A tap: at the dock it picks or boards ("prev", "next", "board"; q goes to board()); while boarding it skips to the fade, in a scene to its end ("skip"). */
    press(x, y, q) {
      if (stage === "dock") { if (on(ENTRY_BUTTONS.prev, x, y)) { A.prev(); return "prev"; } if (on(ENTRY_BUTTONS.next, x, y)) { A.next(); return "next"; }
        const d = A.door; if (on(ENTRY_BUTTONS.board, x, y) || on({ x: d.x - 6, y: d.y - 6, w: d.w + 12, h: d.h + 12 }, x, y)) { A.board(q); return "board"; } return null; }
      if (stage === "approach" || stage === "doors" || stage === "scene") { A.skip(); return "skip"; }
      return null;
    },
    /** Boarding: straight to the fade. A scene: to its end (what it owes is still given). */
    skip() { if (stage === "approach" || stage === "doors") toDark(); else if (stage === "scene") endScene(true); },
    move(x, y) { hot = stage !== "dock" ? null : on(ENTRY_BUTTONS.prev, x, y) ? "prev" : on(ENTRY_BUTTONS.next, x, y) ? "next" : on(ENTRY_BUTTONS.board, x, y) ? "board" : null; },
    /** One step of dt seconds. Returns "aboard" on the step the view is fully dark (start the game behind it then). */
    step(dt) {
      n++; tapT += dt; if (slideT < 1) slideT = Math.min(1, slideT + dt / ENTRY_TIMES.slide);
      if (stage === "scene") { if (sc.calm) endScene(false); else { sc.t += dt; fire(sc.t); if (sc && sc.t >= sc.dur) endScene(true); } return null; } // reduced motion: nothing to watch, only how it ends
      if (stage === "dock" || stage === "done") return null;
      const T0 = T; T += dt; let out = null; const at = (s) => T0 < s && T >= s;
      if (stage === "approach") { const a = P.ap, w0 = a.look, w1 = a.look + a.walk; if (T > w0 && T < w1 + 0.01) { const s0 = Math.floor((T0 - w0) * 2.6), s1 = Math.floor((T - w0) * 2.6); if (s1 > s0 && T0 >= w0) emit("step"); } // his footfalls
        if (at(w1)) emit("lift"); if (T >= P.apEnd) { stage = "doors"; T = 0; emit("doors"); } }
      else if (stage === "doors") { if (at(0.02)) emit("unlock"); if (at(0.2)) emit("vent"); if (at(P.tOpen)) emit("move"); if (at(P.tOpen + P.open * 0.8)) emit("open");
        if (at(P.tCross + 0.25) || at(P.tEnter + 0.1)) emit("step"); if (at(P.tEnter)) emit("inside"); if (at(P.tClose)) emit("shut"); if (at(P.tEng) && o.engines !== false) emit("engines"); if (at(P.tAlive)) { lit = true; emit("alive"); } if (T >= P.end) toDark(); }
      else if (stage === "dark" && T >= ENTRY_TIMES.dark) { stage = "awake"; T = 0; emit("aboard"); out = "aboard"; }
      else if (stage === "awake" && T >= ENTRY_TIMES.awake) { stage = "done"; T = 0; emit("done"); }
      return out;
    },
    /** Draw over the 400x300 view. info: { best } a number or string shown under her name at the dock. */
    draw(ctx, info = {}) {
      if (stage === "done" || !A.covers && stage === "scene") return;
      const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      if (stage === "awake") { wake(ctx, T); ctx.imageSmoothingEnabled = was; return; }
      if (stage === "scene") sceneView(ctx);
      else if (stage === "dark") { view(ctx, darkFrom.stage, darkFrom.T, info); const u = T / ENTRY_TIMES.dark; ctx.fillStyle = "rgba(0,0,0," + (motion === "reduced" ? ease(u) : Math.min(1, ease(u) * 1.15)).toFixed(3) + ")"; ctx.fillRect(0, 0, W, H); }
      else view(ctx, stage, T, info);
      ctx.imageSmoothingEnabled = was;
    },
    /** Listen for "select", "board", "step" (his footfalls), "lift", "doors", her door's "unlock", "vent", "move", "open", "inside", "shut", "engines", "alive" (she wakes to him), "dark", "aboard", "done";
     *  in a scene: "engines", "clamps", "hover", "gearUp" (wake); "burn", "away" (depart); "inbound", "gearDown", "touchdown", "spool", then "lift", her door's events, "step", "lift" (arrive); "sceneEnd" ({ scene }) and, after arrive, "home". */
    on(ev, fn) { (listeners[ev] ||= []).push(fn); return () => { listeners[ev] = listeners[ev].filter((f) => f !== fn); }; },
  };
  let P = plan();
  const puff = (c, x, y, r, a, col = "#aab4c4") => { if (a <= 0.01 || r <= 0) return; c.globalAlpha = Math.min(1, a); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); c.globalAlpha = 1; };
  /** One frame of the bay into the dock's own canvas, whole (the camera crops it after): the hall, her, her door, her lights, the lift, the pilot, the crew, the light over it all.
   *  S: { ox, oy, flight, gone } where and how she is; { eng, burn, steady, warm } her engines, lamps and canopy; { door: { a, push, puff }, unlocked } her door; { top, liftMoving } the lift; { pilot: { x, y, pose, masked } }; { crew } for bay.front; { fx(c, tt) } anything more, under the light. */
  function paintFrame(S) {
    const tt = n / 60, d = A.door, k = ship, Ak = artOf(k) || spotsOf(k), type = (artOf(k) && artOf(k).kind) || ENTRY[k].door, light = hex(ENTRY[k].light), D = pal(k).H[0], lx = liftX(d);
    const c = dv, ox = Math.round(S.ox || 0), oy = Math.round(S.oy || 0), a = S.door ? Math.max(0, S.door.a) : 0; let open = null;
    c.drawImage(hangar(), 0, 0); bay.back(c, tt);
    if (!S.gone) {
      c.drawImage(shipArt(k, S.flight), ox, oy);
      if (S.door && (a > 0 || S.door.push > 0 || (S.door.puff > 0 && S.door.puff < 1.1))) { open = openDoor(env, shipArt(k, false), d, type, light, D, a, S.door.push || 0, S.door.puff); c.drawImage(open.cv, open.x + ox, open.y + oy); }
      if (hurt) drawHurt(c, ox, oy, tt);
      if (S.warm > 0) warm(c, k, ox, oy, S.warm);
      bay.lamps(c, Ak, ox, tt, (S.eng || 0) * (0.6 + 0.4 * hash(Math.floor(tt * 20), 1)), { oy, steady: !!S.steady, burn: S.burn || 1 }); if (!ox && !oy) glint(c, k, 0, tt);
      // the beacon by her door: amber while she waits, green once she unlocks
      { const bx = d.x + d.w + 4 + ox, by = d.y + 3 + oy, lamp = S.unlocked || Math.floor(tt * 2.5) % 2 === 0; c.fillStyle = S.unlocked ? "#5aff8a" : lamp ? "#ffc030" : "#6a4810"; c.fillRect(bx - 1, by - 1, 2, 2); }
    }
    bay.mirror(c);
    bay.terminal(c, tt, SHIP_KEYS().indexOf(ship), SHIP_KEYS().length, tapT < 0.6); bay.lift(c, lx, S.top, !!S.liftMoving, tt);
    if (S.pilot && o.person) drawPilot(c, S.pilot, open);
    bay.front(c, tt, Math.min(360, Math.round((Ak.nose ? Ak.nose[0] : 300) - 40)), S.crew);
    if (S.fx) S.fx(c, tt);
    bay.over(c, tt, { busy: tapT < 0.6, door: a, d, light: light.join(",") });
  }
  /** The camera: the bay's picture cut to z times (a whole number) about (fx, fy), kept inside the picture; jx, jy shake it. */
  function show(ctx, cam) {
    const z = cam.z || 1, sw = W / z, sh = H / z, sx = Math.max(0, Math.min(W - sw, Math.round(cam.fx - sw / 2))), sy = Math.max(0, Math.min(H - sh, Math.round(cam.fy - sh / 2))), jx = cam.jx | 0, jy = cam.jy | 0;
    if (z === 1 && !jx && !jy) { ctx.drawImage(dockView, 0, 0); return; }
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.drawImage(dockView, sx, sy, sw, sh, jx, jy, W, H);
  }
  /** The bay at time t of stage st. Boarding is cut beat by beat: wide as he looks up, twice as close along the deck with him and up the lift, three times on her door, wide again as she wakes to him. */
  function view(ctx, st, t, info) {
    const tt = n / 60, d = A.door, lx = liftX(d), u = ease(slideT);
    if (from && u < 1) { // the last ship slides out, she slides in
      const c = dv, Ak = artOf(ship) || spotsOf(ship); c.drawImage(hangar(), 0, 0); bay.back(c, tt);
      const ox = Math.round(-slideDir * W * u), nx = Math.round(slideDir * W * (1 - u)); c.drawImage(shipArt(from), ox, 0); c.drawImage(shipArt(ship), nx, 0); bay.lamps(c, artOf(from) || spotsOf(from), ox, tt); bay.lamps(c, Ak, nx, tt);
      bay.mirror(c); bay.terminal(c, tt, SHIP_KEYS().indexOf(ship), SHIP_KEYS().length, true); bay.lift(c, lx, GROUND - 2, false, tt); if (o.person) drawPilot(c, boardPilot("dock", 0, -1, d, lx, GROUND - 2, tt), null); bay.front(c, tt, 320); bay.over(c, tt, { busy: true, door: 0 });
      ctx.drawImage(dockView, 0, 0); if (st === "dock") ui(ctx, info); return;
    }
    const ap = st === "approach" ? t : st === "doors" ? P.apEnd : 0, ds = st === "doors" ? t : -1, al = ds < 0 ? -1 : ds - P.tAlive, a = ds < 0 ? 0 : ease((ds - P.tOpen) / P.open) - ease((ds - P.tClose) / P.close);
    const sill = d.y + d.h, down = GROUND - 2, rise = st === "approach" ? ease((ap - P.ap.look - P.ap.walk) / P.ap.rise) : ds >= 0 ? 1 - ease(al / 0.8) : 0, top = Math.round(down + (sill - down) * rise);
    const man = boardPilot(st, ap, ds, d, lx, top, tt), walking = st === "approach" && ap >= P.ap.look && ap < P.ap.look + P.ap.walk;
    const eng = ds < 0 || o.engines === false ? 0 : Math.max(0, Math.min(1, (ds - P.tEng) / 0.5));
    paintFrame({ top, liftMoving: rise > 0 && rise < 1, pilot: man, eng, steady: st !== "dock" ? al >= 0 : lit, warm: st === "dock" ? 0 : ease(al / 0.5), unlocked: ds > 0, door: ds >= 0 ? { a, push: type() === "plug" ? ease(ds / P.unlock) : 0, puff: ds } : null,
      crew: st === "dock" ? undefined : { watch: walking ? man.x : null, wave: al >= 0.15 } });
    if (st === "dock") { ctx.drawImage(dockView, 0, 0); ui(ctx, info); return; }
    let cam = WIDE;
    if (st === "approach" && ap >= P.ap.look) cam = { z: 2, fx: man.x + 14, fy: man.y - 46 };
    else if (st === "doors" && al < 0) cam = { z: 3, fx: d.x + d.w / 2 - 7, fy: d.y + d.h / 2 + 2, jx: ds > 0 && ds < 0.25 ? Math.round(Math.sin(ds * 90) * 1.5) : 0 }; // she shudders as her bolts go
    show(ctx, cam);
  }
  const type = () => (artOf(ship) && artOf(ship).kind) || ENTRY[ship].door;
  /** A scene of the bay at its own time: she wakes, she goes, she comes home. */
  function sceneView(ctx) {
    const t = sc.t, tt = n / 60, d = A.door, lx = liftX(d), sill = d.y + d.h, down = GROUND - 2, Ak = artOf(ship) || spotsOf(ship), nose = Ak.nose ? Ak.nose[0] : 330, tail = Ak.tail ? Ak.tail[0] : 60, bob = Math.sin(tt * 3.1) * 0.8;
    const engs = Ak.engines && Ak.engines.length ? Ak.engines : [[tail, FLOOR - 30]], feet = [tail + (nose - tail) * 0.24, tail + (nose - tail) * 0.74];
    /** Dust blown out along the deck from under her while she rides her jets. */
    const wash = (c, k, ox) => { if (k <= 0) return; for (let i = 0; i < 12; i++) { const ph = (tt * 1.4 + i * 0.37) % 1, side = i & 1 ? 1 : -1, x = (tail + nose) / 2 + ox + side * (16 + ph * (nose - tail) * 0.62), y = FLOOR + 3 + (i % 3) - ph * 5; puff(c, x, y, 1.5 + ph * 3.5, 0.3 * k * (1 - ph)); } };
    let S, cam = WIDE;
    if (sc.name === "wake") { const k = sc.k, hv = ease((t - 1.2 * k) / (0.9 * k)), jolt = t >= 0.9 * k && t < 0.9 * k + 0.1 ? 1 : 0;
      S = { top: down, eng: 0.75 * Math.min(1, t / (0.8 * k)), steady: true, warm: 1, oy: -HOVER * hv + bob * hv + jolt, flight: t >= 1.9 * k, crew: { back: ease(t / (0.8 * k)) }, fx: (c) => wash(c, hv, 0) };
      if (jolt) cam = { z: 1, fx: 200, fy: 150, jy: 1 }; }
    else if (sc.name === "depart") { const g = Math.max(0, t - 0.35), ox = t < 0.35 ? -3 * ease(t / 0.25) + (Math.floor(tt * 30) % 2 ? 1 : 0) : -3 + 0.5 * 3600 * g * g, gone = ox > 520, sh = t > 0.2 && t < 1 ? (1 - Math.abs(t - 0.5) / 0.5) * 2.4 : 0;
      S = { top: down, eng: 1, burn: 1 + 2.5 * ease(t / 0.3), steady: true, warm: 1, ox, oy: -HOVER + bob * (t < 0.35 ? 1 : 0), flight: true, gone, crew: { back: 1 },
        fx: (c) => { wash(c, t < 0.35 ? 1 + t * 3 : 0, 0); if (t < 0.3) return; const f = Math.max(0, 1 - (t - 0.35) / 0.85), reach = Math.min(ox, 440); // what she tears after her: dust off the deck along her way, torn to the right
          for (let i = 0; i < 22; i++) { const u = hash(i, 7), v = hash(i, 19), x = tail - 30 + reach * u + (t - 0.35) * 120 * v, y = FLOOR + 4 - v * 30 * Math.min(1, (t - 0.3) * 1.6) - u * 6; puff(c, x, y, 2 + 5 * v + (t - 0.3) * 4, 0.34 * f * (0.5 + 0.5 * u)); }
          if (!gone) for (const [ex, ey] of engs) for (let i = 0; i < 5; i++) puff(c, ex + ox - 46 - i * 22 - hash(i, Math.floor(tt * 30)) * 12, ey - 6 + hash(i + 3, Math.floor(tt * 30)) * 6, 3 + i * 1.6, 0.22 * (1 - i / 6), "#cfe6ff"); } };
      if (sh > 0) cam = { z: 1, fx: 200, fy: 150, jx: Math.round(Math.sin(tt * 61) * sh), jy: Math.round(Math.cos(tt * 47) * sh * 0.6) }; }
    else { const u = Math.min(1, t / 1.6), ox = -470 * (1 - u) ** 3, drop = t < 1.9 ? 0 : Math.min(1, (t - 1.9) / 0.5), oy = t < 2.4 ? -HOVER * (1 - drop * drop) + bob * (1 - drop) : t < 2.56 ? 1 : 0, engA = t < 2.5 ? 0.55 + 0.25 * (1 - u) : Math.max(0, 0.55 * (1 - (t - 2.5) / 0.8));
      const tb = t - sc.tA, p = sc.p, a = tb < 0 ? 0 : ease((tb - sc.tMove) / (0.9 / p)) - ease((tb - sc.tShut) / (0.9 / p)), rise = tb < 0 ? 0 : ease(tb / (0.6 / p)) - ease((tb - sc.tDown) / (1.1 / p)), top = Math.round(down + (sill - down) * rise);
      const man = homePilot(tb, d, lx, top, tt), since = t - 2.4;
      S = { top, liftMoving: rise > 0 && rise < 1, pilot: man, ox, oy, flight: t < 1.7, eng: engA, steady: t < 3.3, warm: tb < sc.tOut ? 1 : 1 - ease((tb - sc.tOut) / 0.8), unlocked: tb >= sc.tU && tb < sc.tShut + 0.9 / p,
        door: tb >= sc.tU ? { a, push: type() === "plug" ? ease((tb - sc.tU) / (0.5 / p)) - ease((tb - sc.tShut - 0.9 / p) / 0.3) : 0, puff: tb - sc.tU } : null, crew: { back: 1 - ease((t - 2.8) / 0.8), wave: since > 0.1 && since < 1.1, watch: tb >= sc.tWalk && man ? man.x : null },
        fx: (c) => { wash(c, t < 2.4 ? 1 - drop * 0.4 : 0, ox); if (u < 1) for (let i = 0; i < 5; i++) { const ph = (tt * 2.2 + i * 0.2) % 1; puff(c, nose + ox + 4 + ph * 26 * (1 - u * 0.5), (Ak.nose ? Ak.nose[1] : FLOOR - 30) + oy + (i - 2) * 2 * ph, 1.5 + ph * 3, 0.5 * (1 - ph) * (1 - u * 0.6), "#dff0ff"); } // her braking jets, blown ahead of her nose
          if (since >= 0 && since < 0.9) for (const fx of feet) for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, q = (i % 3) + 1; puff(c, fx + s * (4 + since * 16 * q), FLOOR + 3 - since * 5 * (i % 2), 2 + since * 4, 0.42 * (1 - since / 0.9)); } } };
      if (since >= 0 && since < 0.12) cam = { z: 1, fx: 200, fy: 150, jy: 1 };
      else if (!sc.short && tb >= 0 && tb < sc.tDown) cam = { z: 3, fx: d.x + d.w / 2 - 7, fy: d.y + d.h / 2 + 2 };
      else if (!sc.short && tb >= sc.tDown && tb < sc.tWalk && man) cam = { z: 2, fx: man.x - 14, fy: man.y - 46 }; }
    paintFrame(S); show(ctx, cam);
  }
  /** Where the pilot is while boarding, and how he stands: back to us at the terminal, side on to walk and ride, back to step in, then he turns right inside and the door shuts on him. masked: inside her, seen only through her doorway. */
  function boardPilot(st, ap, ds, d, lx, top, tt) {
    const onLift = lx + Math.round(LIFT_W / 2) - 2, atDoor = Math.round(d.x + d.w / 2);
    let x = MAN_X, y = GROUND, pose = { facing: "back", walk: null, act: tapT < 0.5 ? "key" : null, bob: tapT < 0.5 && Math.floor(tapT * 8) % 2 ? 1 : 0 };
    if (st === "approach") { const a = P.ap; if (ap < a.look) pose = { facing: "back", walk: null };
      else if (ap < a.look + a.walk) { const w = ease((ap - a.look) / a.walk); x = MAN_X + (onLift - MAN_X) * w; pose = { facing: onLift >= MAN_X ? "right" : "left", walk: (tt * 1.7) % 1 }; }
      else { x = onLift; y = top; pose = { facing: "right", walk: null }; } }
    else if (st === "doors") { x = onLift; y = d.y + d.h; pose = { facing: "right", walk: null };
      if (ds >= P.tCross) { const cr = ease((ds - P.tCross) / 0.6); x = onLift + (atDoor - onLift) * cr; pose = { facing: "right", walk: cr < 1 ? (tt * 1.7) % 1 : null }; }
      if (ds >= P.tEnter) { const en = ease((ds - P.tEnter) / 0.6); x = atDoor; y = d.y + d.h - Math.round(en * 2); pose = { facing: "back", walk: en < 1 ? (tt * 1.7) % 1 : null }; }
      if (ds >= P.tClose) pose = { facing: "right", walk: null }; } // inside: he turns toward her cockpit and stops
    return { x: Math.round(x), y: Math.round(y), pose, masked: st === "doors" && ds >= P.tEnter + 0.2 };
  }
  /** Coming home (tb: seconds since she was down): he shows in her doorway, steps out onto the lift, rides it down, walks to the terminal and turns to it. null until her door is open. */
  function homePilot(tb, d, lx, top, tt) {
    if (tb < sc.tOut - 0.25 / sc.p) return null; const onLift = lx + Math.round(LIFT_W / 2) - 2, atDoor = Math.round(d.x + d.w / 2), p = sc.p;
    if (tb < sc.tOut) return { x: atDoor, y: d.y + d.h - 2, pose: { facing: "front", walk: null }, masked: true }; // in her doorway, looking out
    if (tb < sc.tOut + 0.5 / p) { const w = ease((tb - sc.tOut) / (0.5 / p)); return { x: Math.round(atDoor + (onLift - atDoor) * w), y: d.y + d.h - (w < 0.3 ? 1 : 0), pose: { facing: "left", walk: (tt * 1.7) % 1 }, masked: w < 0.25 }; }
    if (tb < sc.tWalk) return { x: onLift, y: top, pose: { facing: "left", walk: null } };
    if (tb < sc.tTurn) { const w = ease((tb - sc.tWalk) / (sc.tTurn - sc.tWalk)); return { x: Math.round(onLift + (MAN_X - onLift) * w), y: GROUND, pose: { facing: MAN_X <= onLift ? "left" : "right", walk: (tt * 1.7) % 1 } }; }
    return { x: MAN_X, y: GROUND, pose: { facing: "back", walk: null } };
  }
  /** Draw him. Inside her he is drawn only where her doorway is open, so her door shuts over him. Never faded out. */
  function drawPilot(c, m, open) {
    if (!m.masked) { o.person(c, "pilot", m.x, m.y, m.pose); return; } if (!open) return;
    if (!pilotCv) pilotCv = env.createCanvas(64, 64); const pc = pilotCv.getContext("2d"); pc.globalCompositeOperation = "source-over"; pc.clearRect(0, 0, 64, 64);
    o.person(pc, "pilot", m.x - open.x, m.y - open.y, m.pose); pc.globalCompositeOperation = "destination-in"; pc.drawImage(open.open, 0, 0); pc.globalCompositeOperation = "source-over";
    c.globalAlpha = 0.85; c.drawImage(pilotCv, open.x, open.y); c.globalAlpha = 1;
  }
  /** How she came home: scorch and holes on her own picture, more the less of her hull is left (the same marks every frame), and where the worst of them smoke. */
  function makeHurt(hull) {
    const src = shipArt(ship, false).getContext("2d").getImageData(0, 0, W, H).data, cv = env.createCanvas(W, H), cx = cv.getContext("2d"), im = cx.createImageData(W, H), dmg = 1 - hull, spots = [];
    let seed = 7 + ship.length * 131; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), solid = (x, y) => x >= 0 && y >= 0 && x < W && y < H && src[(y * W + x) * 4 + 3] > 0;
    const put = (x, y, r, g, b, al) => { if (!solid(x, y)) return; const i = (y * W + x) * 4; if (im.data[i + 3] >= al) return; im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = al; };
    for (let m = 0, want = Math.round(3 + dmg * 16), tries = 0; m < want && tries < 4000; tries++) { const x = (rnd() * W) | 0, y = (rnd() * (FLOOR - 8)) | 0; if (!solid(x, y) || !solid(x + 2, y) || !solid(x, y + 2)) continue; m++;
      const R = 4 + rnd() * (3 + dmg * 6), hole = m <= Math.round(dmg * 7) ? R * 0.42 : 0;
      for (let j = -Math.ceil(R); j <= R; j++) for (let i = -Math.ceil(R * 1.5); i <= R * 1.5; i++) { const q = Math.hypot(i / 1.5, j) / R; if (q > 1) continue; // scorch: soot thinning to her paint, streaked aft
        if (hole && Math.hypot(i, j) <= hole) put(x + i, y + j, 6, 6, 9, 255); else if (hole && Math.hypot(i, j) <= hole + 1) put(x + i, y + j, dz(x + i, y + j) < 0.4 ? 190 : 60, dz(x + i, y + j) < 0.4 ? 96 : 30, 30, 255); else if (dz(x + i, y + j) < 1.15 - q) put(x + i, y + j, 14, 13, 16, q < 0.5 ? 200 : 140); }
      if (hole) spots.push([x, y]); }
    cx.putImageData(im, 0, 0); return { hull, cv, spots: spots.slice(0, 5) };
  }
  function drawHurt(c, ox, oy, tt) {
    c.drawImage(hurt.cv, ox, oy);
    hurt.spots.forEach(([x, y], i) => { for (let m = 0; m < 5; m++) { const ph = (tt * 0.45 + m * 0.2 + i * 0.13) % 1; puff(c, x + ox + Math.sin(ph * 5 + i) * (2 + ph * 5), y + oy - ph * 34, 1.5 + ph * 4, 0.4 * (1 - ph), "#8a8e9a"); }
      if (hurt.hull < 0.4 && hash(Math.floor(tt * 14), i + 3) > 0.86) { c.fillStyle = "#ffe08a"; for (let m = 0; m < 4; m++) c.fillRect(Math.round(x + ox + (hash(Math.floor(tt * 14), m + i * 9) - 0.5) * 9), Math.round(y + oy + hash(Math.floor(tt * 14), m + 40) * 7), 1, 1); c.fillStyle = "#ffffff"; c.fillRect(x + ox, y + oy, 1, 1); } });
  }
  /** Waking: eyelids part, close once, then open on the cockpit; the dark thins as they do. */
  function wake(c, t) {
    const u = t / ENTRY_TIMES.awake; if (motion === "reduced") { fade(c, 1 - ease(u)); return; } // reduced motion: no blink, the dark just thins
    const o = u < 0.3 ? 0.4 * ease(u / 0.3) : u < 0.42 ? 0.4 - 0.32 * ease((u - 0.3) / 0.12) : 0.08 + 0.92 * ease((u - 0.42) / 0.58), dim = Math.round(9 * (1 - ease(u)));
    if (dim) c.drawImage(mask(dim), 0, 0); if (o >= 1) return;
    c.fillStyle = "#000"; const g = 158 * o;
    for (let x = 0; x < W; x += 8) { const q = (x + 4 - 200) / 210, h = Math.max(0, g * (1 - q * q * 0.55)), top = Math.round(150 - h), bot = Math.round(150 + h);
      if (top > 0) c.fillRect(x, 0, 8, top); if (bot < H) c.fillRect(x, bot, 8, H - bot);
      for (let i = 0; i < 4; i++) { const m = mask(13 - i * 3), a = top + i * 3, b = bot - (i + 1) * 3; if (h > i * 3 + 3) { if (a >= 0 && a + 3 <= H) c.drawImage(m, x, a, 8, 3, x, a, 8, 3); if (b >= 0 && b + 3 <= H) c.drawImage(m, x, b, 8, 3, x, b, 8, 3); } /* a strip past the edge is left out: a source outside the mask breaks node-canvas for good (a browser only clips it) */ } }
  }
  /** Where her lights sit at the dock: from her own art when the game gave some (createEntry({ art })), else from her shape. */
  function spotsOf(k) {
    const A = artOf(k); if (A) return A;
    const S = shape(k), tail = X0 + 8, nose = X0 + LEN - 6, mid = X0 + LEN * 0.5;
    return { tail: [tail, Math.round(S.top(tail)) - 3], nose: [nose - 1, Math.round((S.top(nose) + S.bot(nose)) / 2) - 1], belly: [mid, Math.round(S.bot(mid)) + 3], door: S.door,
      engines: [0.3, 0.7].map((v) => [X0 - 13, Math.round(S.top(X0) + (S.bot(X0) - S.top(X0)) * v)]) };
  }
  /** Every few seconds a band of light sweeps across her canopy glass. */
  const panesOf = {};
  /** Her canopy glass as a mask and its box (the game's art gives its own). null: none known. */
  function glassOf(k) {
    if (panesOf[k]) return panesOf[k];
    if (artOf(k)) { const G = artOf(k); if (!G.glass) return null; return (panesOf[k] = { cv: G.glass, ...G.glassBox }); }
    const S = shape(k), cv = env.createCanvas(W, H), x = cv.getContext("2d"); x.fillStyle = "#fff"; for (const pn of S.panes) { x.beginPath(); pn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); }
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (const pn of S.panes) for (const [a, b] of pn) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    return (panesOf[k] = { cv, x0, x1, y0: Math.floor(y0), y1: Math.ceil(y1) });
  }
  /** Her canopy lit from inside (a 0..1): somebody is aboard. The warm glass is made once for each ship. */
  const warmOf = {};
  function warm(c, k, ox, oy, a) {
    const P = glassOf(k); if (!P) return;
    if (!warmOf[k]) { const cv = env.createCanvas(W, H), x = cv.getContext("2d"); x.fillStyle = "#ffd896"; x.fillRect(0, 0, W, H); for (let y = P.y0; y <= P.y1; y += 3) { x.fillStyle = "#fff0c8"; x.fillRect(0, y, W, 1); } x.globalCompositeOperation = "destination-in"; x.drawImage(P.cv, 0, 0); warmOf[k] = cv; }
    c.globalAlpha = 0.7 * Math.min(1, a); c.drawImage(warmOf[k], ox, oy); c.globalAlpha = 1;
  }
  function glint(c, k, ox, t) {
    const g = (t + (k.charCodeAt(7) || 0) * 0.37) % 4.2; if (g > 0.9) return;
    const P = glassOf(k); if (!P) return; if (!glintCv) glintCv = env.createCanvas(W, H); const gx = glintCv.getContext("2d"); gx.globalCompositeOperation = "source-over"; gx.clearRect(0, 0, W, H);
    const bx = P.x0 - 30 + (P.x1 - P.x0 + 60) * (g / 0.9); gx.fillStyle = "#e8f4ff"; for (let y = P.y0; y <= P.y1; y++) { const x = Math.round(bx - (y - (P.y0 + P.y1) / 2) * 0.6); gx.fillRect(x, y, 3, 1); gx.fillRect(x + 6, y, 1, 1); }
    gx.globalCompositeOperation = "destination-in"; gx.drawImage(P.cv, 0, 0); gx.globalCompositeOperation = "source-over"; c.drawImage(glintCv, ox, 0);
  }
  /** Pick ship k at the dock; dir is the way she slides in (1 from the right, -1 from the left). The pilot keys it in at the terminal. */
  function pick(k, dir) { if (!ENTRY[k] || k === ship || stage !== "dock") return; slideDir = dir; from = ship; ship = k; slideT = 0; tapT = 0; hurt = null; emit("select"); }
  /** From whatever shows now to black (the picture holds still under the fade). */
  function toDark() { darkFrom = { stage, T }; stage = "dark"; T = 0; emit("dark"); }
  /** The name plate, the arrows and BOARD. */
  function ui(c, I) {
    const P = pal(ship), D = css(P.H[0]), R = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, t = (s, x, y, col, sc = 1) => { c.fillStyle = col; glyphs(String(s), x, y, (a, b) => c.fillRect(a, b, 1, 1), sc); };
    const blink = (n >> 4) & 1, name = SHIPS[ship].name.toUpperCase(), sc = 3, w = Math.max(tw(name, sc), I.best != null ? tw("BEST " + I.best) : 0) + 20;
    R(D, 200 - w / 2 - 1, 13, w + 2, I.best != null ? 36 : 27); R(css(DECK[2]), 200 - w / 2, 14, w, I.best != null ? 34 : 25); R(css(P.FR[4]), 200 - w / 2, 14, w, 1);
    t(name, Math.round(200 - tw(name, sc) / 2), 19, css(P.paint), sc); if (I.best != null) t("BEST " + I.best, Math.round(200 - tw("BEST " + I.best) / 2), 38, "#9aa4b8");
    const steel = (b, lit, press) => { // a steel housing with cut corners, lit from the top left, bolted
      R(D, b.x + 2, b.y, b.w - 4, b.h); R(D, b.x, b.y + 2, b.w, b.h - 4); R(css(DECK[press ? 3 : 5]), b.x + 2, b.y + 1, b.w - 4, b.h - 2); R(css(DECK[press ? 3 : 5]), b.x + 1, b.y + 2, b.w - 2, b.h - 4);
      R(css(DECK[press ? 2 : lit ? 4 : 3]), b.x + 3, b.y + 3, b.w - 6, b.h - 6); R(css(DECK[6]), b.x + 2, b.y + 1, b.w - 4, 1); R(css(DECK[1]), b.x + 2, b.y + b.h - 2, b.w - 4, 1);
      for (const [p, q] of [[3, 3], [b.w - 5, 3], [3, b.h - 5], [b.w - 5, b.h - 5]]) { R(css(DECK[6]), b.x + p, b.y + q, 2, 2); R(D, b.x + p + 1, b.y + q + 1, 1, 1); } };
    for (const [id, dir] of [["prev", -1], ["next", 1]]) { const b = ENTRY_BUTTONS[id], lit = hot === id; steel(b, lit, false);
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2, glow = lit ? "#ffffff" : ((n >> 5) & 1) ? "#d0d8e4" : "#9aa4b8";
      for (let i = 0; i < 9; i++) R(glow, Math.round(cx - dir * 4 + dir * i), cy - (8 - i), 1, (8 - i) * 2 + 1); R(css(P.paint), b.x + 6, b.y + b.h - 8, b.w - 12, 2); }
    { const b = ENTRY_BUTTONS.board, lit = hot === "board", pulse = (Math.sin(n / 9) + 1) / 2, H2 = css(P.HAZ[1]);
      R(D, b.x - 4, b.y - 4, b.w + 8, b.h + 8); for (let x = b.x - 3; x < b.x + b.w + 3; x++) for (const y of [b.y - 3, b.y - 2, b.y + b.h + 1, b.y + b.h + 2]) R(((x + y) % 8) < 4 ? H2 : "#141008", x, y, 1, 1); // hazard bezel
      for (let y = b.y - 1; y < b.y + b.h + 1; y++) for (const x of [b.x - 3, b.x - 2, b.x + b.w + 1, b.x + b.w + 2]) R(((x + y) % 8) < 4 ? H2 : "#141008", x, y, 1, 1);
      R(D, b.x - 1, b.y - 1, b.w + 2, b.h + 2); const base = lit ? [60, 200, 100] : [24 + pulse * 20, 110 + pulse * 50, 52 + pulse * 20].map(Math.round);
      R(css(base), b.x, b.y, b.w, b.h); R(css(base.map((v) => Math.min(255, v + 70))), b.x, b.y, b.w, 2); R(css(base.map((v) => v >> 1)), b.x, b.y + b.h - 3, b.w, 3); R("#d8ffe0", b.x + 2, b.y + 2, 10, 1);
      t("BOARD", Math.round(b.x + b.w / 2 - tw("BOARD", 2) / 2), b.y + 10, "#0a2a12", 2); t("BOARD", Math.round(b.x + b.w / 2 - tw("BOARD", 2) / 2), b.y + 9, lit ? "#ffffff" : "#e4ffe9", 2); }
  }
  const masks = [];
  /** Black on lv of every 16 pixels (Bayer order), clear elsewhere. */
  function mask(lv) { return masks[lv] || (masks[lv] = ditherMask(env, lv)); }
  /** Dithered black over the view: a 0..1. */
  function fade(c, a) { const lv = Math.max(0, Math.min(16, Math.round(a * 16))); if (!lv) return; if (lv === 16) { c.fillStyle = "#000"; c.fillRect(0, 0, W, H); return; } c.drawImage(mask(lv), 0, 0); }
  return A;
}
