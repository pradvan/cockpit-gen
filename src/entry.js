// Boarding: pick a ship at the dock, board her through her own airlock, step inside, go dark, wake in the cockpit.
// The dock shows each ship whole and side on in her own colours (ENTRY in data.js: outline, canopy glass, door);
// BOARD closes the view on her side door, the door opens its own way, we step into her lit corridor, the view fades to
// black and then up again over whatever the game draws (its cockpit). Painted in the frames' recipe: each ship's
// ramps (KIT_STYLE), ordered dither, light from the top left, a dark outline, cast shadows, bolts or rivets.
// The still pictures are painted once per ship; per frame only the moving parts and fades are drawn.
import { W, H, BAYER } from "./util.js";
import { KIT_STYLE, ENTRY, SHIPS } from "./data.js";
import { glyphs } from "./kit.js";
import { createDoor, ditherMask } from "./door.js";

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const ramp = (r, t, x, y) => { t = Math.max(0, Math.min(1, t)) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; };
const tw = (s, sc = 1) => (String(s).length * 4 - 1) * sc;
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const css = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
const DECK = ["#05060a", "#0b0d13", "#12151d", "#1a1e28", "#242a36", "#313847", "#454e60"].map(hex); // the hangar's own neutral steel
const X0 = 46, LEN = 300, FLOOR = 236, DOOR_U = 0.42, STEPS = 1.8; // footfalls a second, walking in
const SHIP_KEYS = () => Object.keys(ENTRY);
/** Where a tap does something at the dock. */
export const ENTRY_BUTTONS = { prev: { x: 6, y: 112, w: 30, h: 56 }, next: { x: 364, y: 112, w: 30, h: 56 }, board: { x: 150, y: 258, w: 100, h: 30 } };
/** How long each stage of boarding lasts, in seconds. */
export const ENTRY_TIMES = { slide: 0.3, approach: 1.0, doors: 2.2, inside: 0, // no walk: the door opens, we step in, it goes dark
  dark: 0.6, awake: 1.1 };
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

/** The hangar behind every ship: wall, girders, ceiling lamps and their pools, the deck. */
function paintHangar(L) {
  let seed = 91; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.set(x, y, y < FLOOR ? ramp(DECK.slice(1, 5), 0.25 + y / 520 - Math.abs(x - 200) / 1400, x, y) : ramp(DECK.slice(0, 5), 0.55 - (y - FLOOR) / 160, x, y));
  for (let y = 40; y < FLOOR; y += 48) for (let x = 0; x < W; x++) { L.set(x, y, DECK[0]); L.set(x, y + 1, DECK[4]); } // wall plate seams
  for (const gx of [20, 120, 280, 380]) for (let y = 0; y < FLOOR; y++) for (let i = 0; i < 12; i++) L.set(gx - 6 + i, y, i === 0 || i === 11 ? DECK[0] : ramp(DECK.slice(2, 7), 0.9 - i / 14, gx + i, y)); // girders, lit on the left
  for (const gx of [20, 120, 280, 380]) for (let y = 10; y < FLOOR; y += 22) rivet(L, gx, y, DECK);
  const WARM = [[58, 52, 44], [92, 82, 64], [140, 124, 92], [210, 190, 140]];
  for (const lx of [70, 200, 330]) { for (let i = -12; i < 12; i++) { L.set(lx + i, 7, DECK[0]); L.set(lx + i, 8, DECK[5]); L.set(lx + i, 9, [255, 240, 200]); L.set(lx + i, 10, [230, 200, 140]); L.set(lx + i, 11, DECK[0]); } // a ceiling lamp
    for (let y = 12; y < FLOOR; y++) { const w = 12 + (y - 12) * 0.85; for (let x = Math.floor(lx - w); x <= lx + w; x++) { const e = Math.abs(x - lx) / w, a = 0.34 * (1 - (y - 12) / (FLOOR + 30)) * (1 - e * e * e); // its cone: a soft wedge to the deck, warm near the lamp
        if (dz(x, y) < a) { const c = L.get(x, y); if (c) L.set(x, y, a > 0.27 ? WARM[2] : a > 0.17 ? WARM[1] : WARM[0]); } } }
    for (let y = FLOOR + 2; y < H; y++) for (let x = lx - 70; x < lx + 70; x++) { const q = ((x - lx) / 70) ** 2 + ((y - FLOOR - 22) / 26) ** 2; if (q < 1 && dz(x, y) < 0.55 * (1 - q)) L.set(x, y, q < 0.3 ? WARM[1] : WARM[0]); } } // its pool on the deck
  for (let x = 0; x < W; x++) { L.set(x, FLOOR, DECK[6]); L.set(x, FLOOR + 1, DECK[0]); for (let y = FLOOR + 2; y < FLOOR + 6; y++) L.set(x, y, (((x + y) % 14) < 7) ? [200, 150, 40] : DECK[0]); } // the deck edge and its stripes
  for (let x = 0; x < W; x += 40) for (let y = FLOOR + 6; y < H; y++) L.set(x + Math.round((y - FLOOR) * (x - 200) / 300), y, DECK[0]); // deck plates running toward us
  for (let i = 0; i < 160; i++) { const x = (rnd() * W) | 0, y = (rnd() * H) | 0, c = L.get(x, y); if (c && c !== DECK[0]) L.set(x, y, DECK[rnd() < 0.5 ? 1 : 3]); }
  for (const gx of [20, 380]) for (const y of [60, 150]) { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) L.set(gx - 3 + i, y + j, i === 0 || i === 5 || j === 0 || j === 3 ? DECK[0] : [70, 20, 14]); } // warning lamps on the girders (lit in life())
}

/** One ship side on at the dock, nose to the right: hull, trim, stripes, glass, door, engines, legs, gantry. */
function paintShip(L, k) {
  const P = pal(k), S = shape(k), { top, bot, door } = S, D = P.H[0], HULL = P.FR, TRIM = P.S;
  // her shadow on the deck
  for (let y = FLOOR + 6; y < FLOOR + 22; y++) for (let x = X0 - 10; x < X0 + LEN + 6; x++) { const q = Math.abs((x - (X0 + LEN / 2)) / (LEN * 0.55)) ** 2 + ((y - FLOOR - 12) / 9) ** 2; if (q < 1 && dz(x, y) < 0.7 - q * 0.5) L.set(x, y, DECK[0]); }
  // landing legs and the boarding gantry (behind her)
  for (const u of [0.22, 0.74]) gear(L, Math.round(X0 + u * LEN), Math.round(bot(Math.round(X0 + u * LEN))), P, u < 0.5 ? -1 : 1);
  umbilical(L, Math.round(X0 + 0.12 * LEN), bot, P); // a fuel line from the deck to her belly, slack
  const gx = door.x - 22, wy = door.y + door.h; // a stair tower beside the door and a walkway up to it
  for (let y = wy; y < FLOOR + 6; y++) { for (const ox of [0, 14]) { L.set(gx + ox, y, D); L.set(gx + ox + 1, y, DECK[5]); L.set(gx + ox + 2, y, D); } if ((y - wy) % 10 === 0) for (let x = gx; x < gx + 17; x++) { L.set(x, y, DECK[5]); L.set(x, y + 1, D); } }
  for (let x = gx; x < door.x + 2; x++) { L.set(x, wy, DECK[6]); L.set(x, wy + 1, DECK[3]); L.set(x, wy + 2, D); L.set(x, wy - 10, DECK[5]); if ((x - gx) % 6 === 0) for (let y = wy - 10; y < wy; y++) L.set(x, y, DECK[4]); }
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
    for (let i = -4; i <= 4; i++) { const g = 1 - Math.abs(i) / 5; L.set(X0 - 14, y + i, D); L.set(X0 - 13, y + i, g > 0.6 ? [200, 240, 255] : g > 0.3 ? [120, 200, 255] : [40, 90, 160]); } }
  for (const v of [0.3, 0.7]) { const y = Math.round(top(X0) + (bot(X0) - top(X0)) * v); for (let x = X0 - 12; x < X0; x++) for (let i = -5; i <= 5; i++) L.set(x, y + i, Math.abs(i) === 5 ? D : x < X0 - 10 ? [120, 200, 255] : ramp(TRIM.slice(1, 6), 0.8 - Math.abs(i) / 7, x, y + i)); }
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
  let ship = ENTRY[o.ship] ? o.ship : "cockpit6", from = null, slideT = 1, slideDir = 1, stage = "dock", T = 0, motion = o.motion || "full", hot = null, n = 0;
  const art = {}, listeners = {}, emit = (ev) => { for (const f of listeners[ev] || []) f({ ship, stage }); };
  const hangar = (() => { let c = null; return () => c || (c = (() => { const L = layer(); paintHangar(L); return toCanvas(env, L); })()); })();
  /** The ship at the dock on a clear canvas (her own layer, so she can slide over the hangar). */
  const given = {}, artOf = (k) => (k in given ? given[k] : (given[k] = (o.art && o.art(k)) || null)); // the game's own picture of her, if it gave one
  const shipArt = (k) => art[k] || (art[k] = (() => { const A = artOf(k); if (A) return A.canvas; const L = layer(); paintShip(L, k); return toCanvas(env, L); })());
  let keep = true; // setPerf({ cache: false }) turns the kept pictures off
  let darkFrom = { stage: "dock", T: 0 }, frontCv = null, frontOf = null, closeCv = null, mixCv = null, closeOf = null, glintCv = null, idle = 0;
  const dockView = env.createCanvas(W, H), dv = dockView.getContext("2d"), doors = {}, doorOf = (k) => doors[k] || (doors[k] = createDoor(env, k, { keep }));
  const A = {
    get ship() { return ship; },
    /** "dock", "approach", "doors", "inside", "dark", "awake" or "done". */
    get stage() { return stage; },
    /** True while boarding fills the whole view (the game need not draw under it); false once we wake in the cockpit. */
    get covers() { return stage !== "awake" && stage !== "done"; },
    /** Where her door is on the dock picture: { x, y, w, h }. */
    get door() { const A = artOf(ship); return A ? A.door : shape(ship).door; },
    select(k) { const ks = SHIP_KEYS(); pick(k, ks.indexOf(k) > ks.indexOf(ship) ? 1 : -1); },
    next() { const ks = SHIP_KEYS(); pick(ks[(ks.indexOf(ship) + 1) % ks.length], 1); }, // wrapping round still slides the way the arrow points
    prev() { const ks = SHIP_KEYS(); pick(ks[(ks.indexOf(ship) + ks.length - 1) % ks.length], -1); },
    /** Go aboard the ship at the dock. */
    board() { if (stage !== "dock") return false; emit("board"); if (motion === "reduced") toDark(); else { stage = "approach"; T = 0; } return true; },
    /** Back to the dock (a new game). */
    reset() { stage = "dock"; T = 0; slideT = 1; from = null; },
    setMotion(m) { motion = m; },
    /** { cache: false } draws without the kept pictures (the same pixels, slower): for a comparison. */
    setPerf(p) { if (p && p.cache != null) { keep = !!p.cache; for (const d of Object.values(doors)) d.setKeep(keep); } },
    /** A tap: at the dock it picks or boards ("prev", "next", "board"); while boarding it skips to the fade ("skip"). */
    press(x, y) {
      if (stage === "dock") { if (on(ENTRY_BUTTONS.prev, x, y)) { A.prev(); return "prev"; } if (on(ENTRY_BUTTONS.next, x, y)) { A.next(); return "next"; }
        const d = A.door; if (on(ENTRY_BUTTONS.board, x, y) || on({ x: d.x - 6, y: d.y - 6, w: d.w + 12, h: d.h + 12 }, x, y)) { A.board(); return "board"; } return null; }
      if (stage === "approach" || stage === "doors" || stage === "inside") { A.skip(); return "skip"; }
      return null;
    },
    /** Straight to the fade. */
    skip() { if (stage === "approach" || stage === "doors" || stage === "inside") toDark(); },
    move(x, y) { hot = stage !== "dock" ? null : on(ENTRY_BUTTONS.prev, x, y) ? "prev" : on(ENTRY_BUTTONS.next, x, y) ? "next" : on(ENTRY_BUTTONS.board, x, y) ? "board" : null; },
    /** One step of dt seconds. Returns "aboard" on the step the view is fully dark (start the game behind it then). */
    step(dt) {
      n++; if (slideT < 1) { slideT = Math.min(1, slideT + dt / ENTRY_TIMES.slide); idle = 0; } else idle += dt;
      if (stage === "dock" && idle > 0.5 && motion !== "reduced") { if (!doors[ship]) doorOf(ship); else doors[ship].warm(); } // build her door close up while she sits at the dock, not mid-approach
      if (stage === "dock" || stage === "done") return null;
      const T0 = T; T += dt; let out = null;
      if (stage === "approach" || stage === "doors" || stage === "inside") { const D = doorOf(ship); D.warm(); if (!D.whole) D.warm(); } // her door (two steps a frame if we boarded before it was painted), then her opening, painted ahead
      if (stage === "dark" && motion !== "reduced") { for (const lv of [13, 10, 7, 4, 9, 8, 6, 5, 3, 2, 1]) if (!masks[lv]) { mask(lv); break; } } // what waking is drawn with, made one a frame in the dark
      if (stage === "inside") { const s0 = Math.floor(T0 * STEPS), s1 = Math.floor(T * STEPS); if (s1 > s0) emit("step"); }
      if (stage === "approach" && T >= ENTRY_TIMES.approach) { stage = "doors"; T = 0; emit("doors"); }
      else if (stage === "doors") { for (const [at, ev] of doorOf(ship).events) if (T0 < at && T >= at) emit(ev); if (T >= ENTRY_TIMES.doors) { T = ENTRY_TIMES.doors; emit("inside"); toDark(); } } // the door is open: we step in and it goes dark (no walk down her corridor)
      else if (stage === "inside" && T >= ENTRY_TIMES.inside) { T = ENTRY_TIMES.inside; toDark(); }
      else if (stage === "dark" && T >= ENTRY_TIMES.dark) { stage = "awake"; T = 0; emit("aboard"); out = "aboard"; }
      else if (stage === "awake" && T >= ENTRY_TIMES.awake) { stage = "done"; T = 0; emit("done"); }
      return out;
    },
    /** Draw over the 400x300 view. info: { best } a number or string shown under her name at the dock. */
    draw(ctx, info = {}) {
      if (stage === "done") return;
      const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      if (stage === "awake") { wake(ctx, T); ctx.imageSmoothingEnabled = was; return; }
      if (stage === "dark") { view(ctx, darkFrom.stage, darkFrom.T, info); const u = T / ENTRY_TIMES.dark, F = [[0.08, 0.35], [0.14, 0], [0.24, 0.6], [0.3, 0.25]], hit = motion === "reduced" ? null : F.find((f) => u < f[0]); fade(ctx, motion === "reduced" ? ease(u) : hit ? hit[1] : 0.4 + 0.6 * ease((u - 0.3) / 0.7)); } // the lights stutter, then go (reduced motion: a plain fade)
      else view(ctx, stage, T, info);
      ctx.imageSmoothingEnabled = was;
    },
    /** Listen for "select", "board", "doors", then the door's own "unlock", "vent", "move", "open" (DOOR_EVENTS), "inside", "step" (each footfall), "dark", "aboard", "done". */
    on(ev, fn) { (listeners[ev] ||= []).push(fn); return () => { listeners[ev] = listeners[ev].filter((f) => f !== fn); }; },
  };
  /** One stage's picture at time t. */
  function view(ctx, st, t, info) {
    if (st === "doors") { // her door opens; the hull shudders as the bolts go and the door starts to move
      const D = doorOf(ship); let amp = 0; for (const [at, ev] of D.events) { const a = t - at, k = { unlock: 2, move: 1.5, open: 1 }[ev] || 0; if (a >= 0 && a < 0.3) amp += k * (1 - a / 0.3); }
      if (amp < 0.5) return D.draw(ctx, t);
      const jx = Math.round(Math.sin(t * 97) * amp), jy = Math.round(Math.cos(t * 71) * amp); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(jx, jy); D.draw(ctx, t); ctx.restore(); return; }
    if (st === "inside") { // we step through the door up to the far wall of her corridor, turn right to the bow, and walk her corridor
      const D = doorOf(ship), T = ENTRY_TIMES.inside, u = t / T, IN = 0.36, TURN = 0.66, bob = -Math.round(Math.abs(Math.sin(t * Math.PI * STEPS)) * 3) + 1, sway = Math.round(Math.sin(t * Math.PI * STEPS / 2) * 1.5);
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingEnabled = false;
      const vest = (kz, dx) => ctx.drawImage(D.vestibule, 200 - 200 / kz, 146 - 146 / kz, W / kz, H / kz, Math.round(dx) + sway, bob, W, H);
      if (u < IN) { const a = ease(u / IN), kz = 1 + 0.3 * a, kh = 1 + 3 * a * a; vest(kz, 0); // the wall comes up, the doorway goes past us
        if (!frontCv) frontCv = env.createCanvas(W, H); if (frontOf !== ship) { const f = frontCv.getContext("2d"); f.clearRect(0, 0, W, H); D.front(f, 9); frontOf = ship; }
        if (kh < 4) ctx.drawImage(frontCv, 200 - 200 / kh, 150 - 150 / kh, W / kh, H / kh, sway, bob, W, H); }
      else if (u < TURN) { const p = ease((u - IN) / (TURN - IN)); vest(1.3, -p * W); ctx.drawImage(D.walkAt(0) || D.corridor, Math.round(W * (1 - p)) + sway, bob); // turning: the wall swings away left, her corridor swings in
        if (p > 0.05 && p < 0.95) { ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(Math.round(W * (1 - p)) - 2 + sway, 0, 3, H); } }
      else { const cv = D.walkAt((t - TURN * T) * 1.3); ctx.drawImage(cv || D.corridor, sway, bob); }
      edge(ctx); return; }
    dock(dv);
    if (st === "dock") { ctx.drawImage(dockView, 0, 0); ui(ctx, info); return; }
    if (st === "approach") { // close in on her door, then dissolve into the door itself, close up, still settling in
      const d = A.door, u = ease(t / ENTRY_TIMES.approach), k = 1 + 1.6 * u, cx = 200 + (d.x + d.w / 2 - 200) * u, cy = 150 + (d.y + d.h / 2 - 150) * u;
      ctx.drawImage(dockView, cx - 200 / k, cy - 150 / k, W / k, H / k, 0, 0, W, H);
      const lv = Math.round(16 * ease((t / ENTRY_TIMES.approach - 0.4) / 0.5)); if (!lv) return;
      const D = doorOf(ship); if (!closeCv) { closeCv = env.createCanvas(W, H); mixCv = env.createCanvas(W, H); } if (closeOf !== ship) { const c = closeCv.getContext("2d"); D.draw(c, 0); closeOf = ship; } // as the doors stage starts, so the hand-over does not jump
      const sc = 0.7 + 0.3 * ease((t / ENTRY_TIMES.approach - 0.35) / 0.65), mx = mixCv.getContext("2d"); mx.globalCompositeOperation = "source-over"; mx.clearRect(0, 0, W, H); mx.imageSmoothingEnabled = false;
      mx.drawImage(closeCv, Math.round(200 - 200 * sc), Math.round(150 - 150 * sc), Math.round(W * sc), Math.round(H * sc));
      if (lv < 16) { mx.globalCompositeOperation = "destination-in"; mx.drawImage(mask(lv), 0, 0); mx.globalCompositeOperation = "source-over"; }
      ctx.drawImage(mixCv, 0, 0); }
  }
  /** A dark dithered rim round the view while we walk (it hides the bob's edge too). */
  function edge(c) { for (let i = 0; i < 4; i++) { const m = mask(14 - i * 3), o = i * 2; c.drawImage(m, 0, o, W, 2, 0, o, W, 2); c.drawImage(m, 0, H - o - 2, W, 2, 0, H - o - 2, W, 2); c.drawImage(m, o, 0, 2, H, o, 0, 2, H); c.drawImage(m, W - o - 2, 0, 2, H, W - o - 2, 0, 2, H); } }
  /** Waking: eyelids part, close once, then open on the cockpit; the dark thins as they do. */
  function wake(c, t) {
    const u = t / ENTRY_TIMES.awake; if (motion === "reduced") { fade(c, 1 - ease(u)); return; } // reduced motion: no blink, the dark just thins
    const o = u < 0.3 ? 0.4 * ease(u / 0.3) : u < 0.42 ? 0.4 - 0.32 * ease((u - 0.3) / 0.12) : 0.08 + 0.92 * ease((u - 0.42) / 0.58), dim = Math.round(9 * (1 - ease(u)));
    if (dim) c.drawImage(mask(dim), 0, 0); if (o >= 1) return;
    c.fillStyle = "#000"; const g = 158 * o;
    for (let x = 0; x < W; x += 8) { const q = (x + 4 - 200) / 210, h = Math.max(0, g * (1 - q * q * 0.55)), top = Math.round(150 - h), bot = Math.round(150 + h);
      if (top > 0) c.fillRect(x, 0, 8, top); if (bot < H) c.fillRect(x, bot, 8, H - bot);
      for (let i = 0; i < 4; i++) { const m = mask(13 - i * 3), a = top + i * 3, b = bot - (i + 1) * 3; if (h > i * 3 + 3) { c.drawImage(m, x, a, 8, 3, x, a, 8, 3); c.drawImage(m, x, b, 8, 3, x, b, 8, 3); } } }
  }
  function dock(c) {
    c.drawImage(hangar(), 0, 0); const u = ease(slideT), t = n / 60;
    dust(c, t);
    if (from && u < 1) { const ox = Math.round(-slideDir * W * u), nx = Math.round(slideDir * W * (1 - u)); c.drawImage(shipArt(from), ox, 0); c.drawImage(shipArt(ship), nx, 0); life(c, from, ox, t); life(c, ship, nx, t); }
    else { c.drawImage(shipArt(ship), 0, 0); life(c, ship, 0, t); }
  }
  /** Dust drifting down through the three lamps' light. */
  const MOTES = (() => { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); return Array.from({ length: 42 }, () => ({ lamp: [70, 200, 330][(r() * 3) | 0], a: r(), b: r(), sp: 4 + r() * 6, ph: r() * 6.28 })); })();
  function dust(c, t) {
    for (const m of MOTES) { const y = 14 + ((m.a * 220 + t * m.sp) % 220), w = 10 + (y - 11) * 0.45, x = Math.round(m.lamp + (m.b - 0.5) * 1.6 * w + Math.sin(t * 0.7 + m.ph) * 3);
      const near = 1 - y / 236; c.fillStyle = near > 0.55 ? "#d8c8a0" : near > 0.3 ? "#8e8670" : "#4e4c46"; c.fillRect(x, Math.round(y), 1, 1); }
    for (const gx of [20, 380]) for (const y of [60, 150]) { const lit = ((t + (gx === 20 ? 0 : 1)) % 2) < 1; c.fillStyle = lit ? "#ff5a30" : "#46140c"; c.fillRect(gx - 2, y + 1, 4, 2); if (lit) { c.fillStyle = "#ffd0b0"; c.fillRect(gx - 1, y + 1, 2, 1); } } // warning lamps on the girders
  }
  /** A ship's lights at the dock: red on her tail, green at her nose, a white strobe under her, the gantry beacon, engines idling, a glint over her glass. */
  function life(c, k, ox, t) {
    const S = spots(k), R = (col, x, y, w = 2, h = 2) => { c.fillStyle = col; c.fillRect(ox + x, y, w, h); }, on = (p, d, o = 0) => ((t + o) % p) < d;
    const lamp = (x, y, core, halo, lit) => { if (!lit) { R(halo, x - 1, y - 1, 3, 3); return; } R(core, x - 1, y - 1, 3, 3); R("#ffffff", x, y, 1, 1); c.fillStyle = halo; // a lit lamp: core, a dithered halo round it
      for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const r = Math.hypot(i, j); if (r > 1.5 && r < 5.5 && ((ox + x + i + y + j) & 1) && dz(x + i, y + j) < 1.1 - r / 5) c.fillRect(ox + x + i, y + j, 1, 1); } };
    if (S.tail) lamp(S.tail[0], S.tail[1], "#ff4a30", "#b02414", on(1.2, 0.5));
    if (S.nose) lamp(S.nose[0], S.nose[1], "#5aff8a", "#1a9a44", on(1.2, 0.5, 0.6));
    const st = t % 1.6; if (S.belly && (st < 0.05 || (st > 0.14 && st < 0.19))) lamp(S.belly[0], S.belly[1], "#ffffff", "#8aa8d8", true); // the strobe under her
    const d = S.door, bk = Math.floor(t * 2.5) % 2; lamp(d.x + d.w + 5, d.y + 4, "#ffc030", "#9a6010", bk === 0); // the door's beacon
    for (const [ex, y] of S.engines) { const f = (Math.sin(t * 23 + y * 0.3) + 1) / 2; // the engines idle: a short flickering exhaust
      for (let i = 0; i < 14; i++) for (let j = -4; j <= 4; j++) { const a = (1 - i / (10 + f * 4)) * (1 - Math.abs(j) / 5); if (a > 0 && dz(ex - i, y + j) < a) { c.fillStyle = a > 0.6 ? "#e4f6ff" : a > 0.35 ? "#78c4ff" : "#2a5a9a"; c.fillRect(ox + ex - i, y + j, 1, 1); } } }
    glint(c, k, ox, t);
  }
  /** Where her lights sit at the dock: from her own art when the game gave some (createEntry({ art })), else from her shape. */
  function spots(k) {
    const A = artOf(k); if (A) return { tail: A.tail, nose: A.nose, belly: A.belly, door: A.door, engines: A.engines || [] };
    const S = shape(k), tail = X0 + 8, nose = X0 + LEN - 6, mid = X0 + LEN * 0.5;
    return { tail: [tail, Math.round(S.top(tail)) - 3], nose: [nose - 1, Math.round((S.top(nose) + S.bot(nose)) / 2) - 1], belly: [mid, Math.round(S.bot(mid)) + 3], door: S.door,
      engines: [0.3, 0.7].map((v) => [X0 - 13, Math.round(S.top(X0) + (S.bot(X0) - S.top(X0)) * v)]) };
  }
  /** Every few seconds a band of light sweeps across her canopy glass. */
  const panesOf = {};
  function glint(c, k, ox, t) {
    const g = (t + (k.charCodeAt(7) || 0) * 0.37) % 4.2; if (g > 0.9) return;
    if (!panesOf[k] && artOf(k)) { const A = artOf(k); if (!A.glass) return; panesOf[k] = { cv: A.glass, ...A.glassBox }; }
    if (!panesOf[k]) { const S = shape(k), cv = env.createCanvas(W, H), x = cv.getContext("2d"); x.fillStyle = "#fff"; for (const pn of S.panes) { x.beginPath(); pn.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); }
      let x0 = W, x1 = 0, y0 = H, y1 = 0; for (const pn of S.panes) for (const [a, b] of pn) { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } panesOf[k] = { cv, x0, x1, y0: Math.floor(y0), y1: Math.ceil(y1) }; }
    const P = panesOf[k]; if (!glintCv) glintCv = env.createCanvas(W, H); const gx = glintCv.getContext("2d"); gx.globalCompositeOperation = "source-over"; gx.clearRect(0, 0, W, H);
    const bx = P.x0 - 30 + (P.x1 - P.x0 + 60) * (g / 0.9); gx.fillStyle = "#e8f4ff"; for (let y = P.y0; y <= P.y1; y++) { const x = Math.round(bx - (y - (P.y0 + P.y1) / 2) * 0.6); gx.fillRect(x, y, 3, 1); gx.fillRect(x + 6, y, 1, 1); }
    gx.globalCompositeOperation = "destination-in"; gx.drawImage(P.cv, 0, 0); gx.globalCompositeOperation = "source-over"; c.drawImage(glintCv, ox, 0);
  }
  /** Pick ship k at the dock; dir is the way she slides in (1 from the right, -1 from the left). */
  function pick(k, dir) { if (!ENTRY[k] || k === ship || stage !== "dock") return; slideDir = dir; from = ship; ship = k; slideT = 0; emit("select"); }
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
