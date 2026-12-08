// The end of the ship. annihilate() plays one of five deaths, picked from the seed or asked for by name:
//   core     the power core goes critical: everything inside fails at once, a white-out, the cockpit bursts into small bits
//   chain    blasts walk down her hull toward us, her parts tear off ahead, debris pelts the glass, panes go one by one, then she breaks up
//   shear    she snaps: a lurch, the world outside starts to roll, big slabs of her peel away, the cockpit splits into a few big pieces that drift apart
//   impact   one huge hit from a side: that side caves in and blows, and the cockpit is flung apart away from it
//   hulk     she dies but holds together: the power fails, the lights stutter out, a few parts drift off, the stars turn slowly past a dead cockpit as it goes dark
// Inside, her lines burst behind the console as she fails: engine oil, reactor coolant and hydraulic fluid sprayed over the glass.
// Outside the glass her own parts (plates, girders, her guns, her nose, an engine pod, a dish) are thrown out ahead of us
// and shrink away. Every death ends in the same dithered fade to black as boarding; "gone" is raised at full black.
// outside: false is for a game that draws its own world behind the glass and makes her outside happen there: the engine
// draws none of her parts, the things from behind us, the blasts on her hull or the debris flying at the glass, and she
// does not roll, but every event still comes (explosion outside true, eject with the part, pelt with its mark on the glass).
// The engine hands in a kernel (its drawing context, its hits and breaks); sound stays with the game (events only).
import { W, H, BAYER, mulberry, hyp } from "./util.js";
import { palOf } from "./door.js";

export const ANNIHILATIONS = ["core", "chain", "shear", "impact", "hulk"];
const WEIGHT = { impact: 0.22, chain: 0.24, core: 0.2, shear: 0.18, hulk: 0.16 };
const VPX = 200, VPY = 128;
const REAR = ["tank", "tank", "crate", "crate", "crate", "engine", "fins", "fins", "pipe", "pipe", "rib", "rib", "slab", "girder", "plate", "bit", "bit", "core"]; // where her nose points: the far end of everything thrown out ahead
const S60 = (s) => Math.round(s * 60);

/** Each death as a timeline in seconds. breakup null = she stays in one piece. */
const PLANS = {
  core: { cascade: [0, 0.95], bursts: [[0.05, 1.05, 8, "reactor,reactor,engine,hydraulics,leak"]], fires: 4, flicker: true, booms: [[0.35, 0.9, 2]], ejects: [], ring: 1.2, pelt: null, panes: { all: 1.1 }, rear: [[0.3, 1.1, 6]], wave: 26, breakup: 1.2, grid: [7, 6], speed: 6, grow: 0.045, flash: 0.95, roll: 0, dark: 2.3, darkLen: 0.9 },
  chain: { cascade: [0.6, 1.8], bursts: [[0.45, 2.0, 6, "engine,hydraulics,reactor,leak"]], fires: 2, booms: [[0, 1.9, 9, "walk"]], ejects: [[0.1, 1.9, 9]], ring: null, pelt: [0.5, 1.9, 9], panes: { stagger: [1.0, 1.85] }, rear: [[0.4, 2.0, 8]], wave: 20, breakup: 2.2, grid: [6, 6], speed: 4.4, grow: 0.035, flash: 0.85, roll: 0, dark: 3.4, darkLen: 0.9 },
  shear: { cascade: [0.3, 1.2], bursts: [[0.2, 1.4, 5, "hydraulics,hydraulics,engine,leak"]], fires: 1, booms: [[0, 0.2, 1]], ejects: [[0.05, 1.2, 6, "slab"]], ring: null, pelt: null, panes: { side: [0.5, 0.85] }, rear: [[0.1, 1.3, 6]], wave: 18, breakup: 1.5, grid: [4, 3], speed: 3.4, grow: 0.022, flash: 0.7, roll: 0.012, lurch: 30, dark: 3.0, darkLen: 1.0 },
  impact: { cascade: [0, 0.4], bursts: [[0, 0.4, 3, "engine,hydraulics,reactor"]], near: true, fires: 1, booms: [[0, 0.3, 3, "side"]], ejects: [[0, 0.4, 7, "side"]], ring: null, pelt: null, panes: { near: 0.05 }, rear: [], wave: 22, breakup: 0.45, grid: [6, 5], speed: 5.6, grow: 0.04, flash: 0.8, roll: 0, lurch: 34, dark: 1.8, darkLen: 0.8 },
  hulk: { cascade: [0.1, 1.9], bursts: [[0.3, 2.6, 5, "leak,reactor,leak,hydraulics,engine"]], fires: 1, power: 0.35, booms: [[0, 0.8, 2, "far"]], ejects: [[0.2, 2.2, 3, "drift"]], ring: null, pelt: null, panes: { one: 0.9 }, rear: [[0.3, 2.8, 6, "drift"]], wave: 0, breakup: null, flash: 0, roll: 0.0018, dark: 3.2, darkLen: 1.6 },
};

// ---------- pixel helpers ----------
const hexOf = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, "0")).join("");
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const ramp = (r, t, x, y) => { t = Math.max(0, Math.min(1, t)) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; };
const HOT = [255, 176, 64], WHITE = [255, 250, 230], EMBER = [200, 70, 20];

/** Paint a w x h sprite: fn(x, y) returns [r,g,b] or null. */
function sprite(K, w, h, fn) {
  const c = K.canvasOf(w, h), x = c.getContext("2d"), im = x.createImageData(w, h), d = im.data;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = fn(i, j); if (!v) continue; const o = (j * w + i) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
/** A polygon's inside test. */
const inPoly = (vs, x, y) => { let c = false; for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) { const [xi, yi] = vs[i], [xj, yj] = vs[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
/** A torn outline round a w x h box: n points, each pulled in by a random bite. */
const torn = (r, w, h, n, bite) => Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.28, ca = Math.cos(a), sa = Math.sin(a), s = 1 / Math.max(Math.abs(ca) / (w / 2), Math.abs(sa) / (h / 2)), b = 1 - r() * bite; return [w / 2 + ca * s * b, h / 2 + sa * s * b]; });
/** Shade a filled mask: lit top-left edge, dark bottom-right edge, a hot torn rim where asked. */
function shadeMask(w, h, inside, body, P, hotRim, r) {
  const lit = P.FR[6], dark = P.H[1];
  return (x, y) => {
    if (!inside(x, y)) return null;
    const up = inside(x, y - 1), lf = inside(x - 1, y), dn = inside(x, y + 1), rt = inside(x + 1, y);
    if (!dn || !rt) return hotRim && ((x * 7 + y * 13) % 5 === 0) ? HOT : dark;
    if (!up || !lf) return hotRim && r() < 0.25 ? WHITE : lit;
    return body(x, y);
  };
}

// ---------- her parts, painted in her own colours ----------
const PARTS = {
  plate(K, P, r) { const w = 16 + ((r() * 18) | 0), h = 9 + ((r() * 11) | 0), vs = torn(r, w, h, 9, 0.45), stripe = r() < 0.35, seam = 6 + ((r() * 5) | 0);
    return sprite(K, w, h, shadeMask(w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5), (x, y) => {
      if (stripe && y > h * 0.55 && y < h * 0.8) return ramp(P.HAZ, ((x + y) % 8 < 4) ? 0.9 : 0.1, x, y);
      if (x % seam === 0) return P.FR[1]; if (x % seam === 2 && y % 4 === 2) return P.S[5]; // seams and rivets
      return ramp(P.FR.slice(1, 6), 0.75 - y / (h * 1.6) - x / (w * 4), x, y); }, P, true, r)); },
  slab(K, P, r) { const w = 40 + ((r() * 30) | 0), h = 22 + ((r() * 18) | 0), vs = torn(r, w, h, 14, 0.35), ribs = 9 + ((r() * 4) | 0);
    return sprite(K, w, h, shadeMask(w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5), (x, y) => {
      if (y % ribs === 0) return P.FR[1]; if (y % ribs === 1) return P.FR[5]; if (x % 5 === 0 && y % ribs === 3) return P.S[5];
      if (y > h * 0.45 && y < h * 0.58) return ramp(P.HAZ, ((x + y) % 10 < 5) ? 0.9 : 0.15, x, y);
      return ramp(P.FR.slice(1, 6), 0.7 - y / (h * 1.5), x, y); }, P, true, r)); },
  girder(K, P, r) { const w = 26 + ((r() * 24) | 0), h = 7, cell = 6;
    return sprite(K, w, h, (x, y) => { if (y === 0) return P.S[6]; if (y === 1) return P.S[4]; if (y === h - 1) return P.S[1]; if (y === h - 2) return P.S[3];
      const u = x % cell, v = y - 2; if (u === v || u === cell - 1 - v) return P.S[(u === v) ? 5 : 2]; return null; }); },
  gun(K, P, r) { const w = 26 + ((r() * 14) | 0), h = 9;
    return sprite(K, w, h, (x, y) => { if (x < 9) { if (y < 1 || y > 8) return null; return ramp(P.S.slice(1, 6), 0.8 - y / 10 - (x === 8 ? 0.4 : 0), x, y); } // the mount block
      if (y < 3 || y > 6) return x > w - 3 && (y === 2 || y === 7) ? P.S[3] : null; if (x >= w - 2) return P.S[0]; // the barrel and its dark bore
      return [P.S[6], P.S[4], P.S[2], P.S[1]][y - 3]; }); },
  nose(K, P, r) { const w = 30 + ((r() * 10) | 0), h = 20 + ((r() * 6) | 0);
    return sprite(K, w, h, shadeMask(w, h, (x, y) => { const u = x / w, half = (h / 2) * (1 - u * u * 0.85); return Math.abs(y - h / 2) < half && !(x < 4 && (y * 5) % 7 < 3); }, (x, y) => {
      if (Math.abs(x - w * 0.55) < 2) return ramp(P.HAZ, 0.8, x, y);
      return ramp(P.FR.slice(1, 7), 0.85 - y / h * 0.8, x, y); }, P, true, r)); },
  pod(K, P, r) { const w = 28 + ((r() * 8) | 0), h = 13;
    return sprite(K, w, h, (x, y) => { const e = Math.abs(y - 6) / 6.5; if (e > 1) return null;
      if (x < 4) return e < 0.6 ? (x < 2 ? HOT : [255, 236, 170]) : P.H[2]; // the bell, still burning
      if (x % 7 === 0) return P.FR[1]; return ramp(P.FR.slice(1, 6), 0.85 - e * 0.5 - (y > 6 ? 0.3 : 0), x, y); }); },
  dish(K, P, r) { const w = 15, h = 15;
    return sprite(K, w, h, (x, y) => { const d = Math.hypot(x - 7, y - 7); if (d > 7.2) return null; if (d > 6) return P.S[5]; if (d < 1.2) return P.S[6]; if (Math.abs(x - y) < 0.6 || Math.abs(x + y - 14) < 0.6) return P.S[2]; return ramp(P.S.slice(1, 5), 0.7 - (x + y) / 30, x, y); }); },
  // the rest of her, which the cockpit never shows: what was behind us, thrown past when she goes
  tank(K, P, r) { const w = 22 + ((r() * 10) | 0), h = 12 + ((r() * 5) | 0), band = 6 + ((r() * 3) | 0), haz = (r() * w) | 0;
    return sprite(K, w, h, (x, y) => { const e = Math.abs(y - (h - 1) / 2) / (h / 2), end = Math.min(x, w - 1 - x); if (e > 1 || (end < 2 && e > 0.75)) return null;
      if (Math.abs(x - haz) < 2) return ramp(P.HAZ, ((y >> 1) & 1) ? 0.9 : 0.1, x, y); if (x % band === 0) return P.S[1];
      return ramp(P.S.slice(1, 7), 0.92 - e * 0.55 - (y > h / 2 ? 0.25 : 0) - (end < 2 ? 0.2 : 0), x, y); }); },
  crate(K, P, r) { const w = 13 + ((r() * 8) | 0), h = 11 + ((r() * 6) | 0), st = r() < 0.5;
    return sprite(K, w, h, (x, y) => { if (x === 0 || y === 0) return P.FR[5]; if (x === w - 1 || y === h - 1) return P.H[1]; if (x === 1 || y === 1 || x === w - 2 || y === h - 2) return P.FR[2];
      if (Math.abs(x * h - y * w) < w || Math.abs((w - x) * h - y * w) < w) return P.FR[2]; if (st && y > h * 0.4 && y < h * 0.6) return ramp(P.HAZ, ((x + y) % 6 < 3) ? 0.9 : 0.1, x, y);
      return ramp(P.FR.slice(2, 6), 0.7 - y / (h * 2), x, y); }); },
  engine(K, P, r) { const w = 32 + ((r() * 8) | 0), h = 18, bw = w - 10;
    return sprite(K, w, h, (x, y) => { if (x < bw) { if (y < 2 || y > h - 3) return x % 6 < 3 ? P.S[3] : null; if (x % 5 === 0) return P.H[2]; if (y === 2) return P.S[5]; return ramp(P.S.slice(1, 5), 0.75 - y / h * 0.6, x, y); } // the block, cooling ribs
      const u = (x - bw) / 10, half = 4 + u * 5; if (Math.abs(y - h / 2) > half) return null; if (Math.abs(y - h / 2) > half - 1.5) return P.S[4]; return u > 0.3 && Math.abs(y - h / 2) < half - 2 ? (u > 0.7 ? HOT : [255, 236, 170]) : P.H[1]; }); }, // the bell, still lit
  fins(K, P, r) { const w = 24 + ((r() * 10) | 0), h = 13 + ((r() * 5) | 0);
    return sprite(K, w, h, (x, y) => { if (y < 3) return y === 0 ? P.S[6] : ramp(P.S.slice(2, 6), 0.6, x, y); if (x % 3 === 2) return null; if ((x * 7 + y) % 11 === 0 && y > h - 4) return null; return x % 3 === 0 ? P.S[5] : P.S[2]; }); },
  pipe(K, P, r) { const w = 20 + ((r() * 10) | 0), h = 14 + ((r() * 8) | 0), t = 4;
    return sprite(K, w, h, (x, y) => { const onH = y < t && x < w - t, onV = x >= w - t && y < h, corner = x >= w - t && y < t; if (!onH && !onV) return null; const k = onH && !corner ? y : x - (w - t);
      if ((onH && x % 9 === 0) || (onV && y % 9 === 0)) return P.S[6]; return [P.S[5], P.S[4], P.S[2], P.S[1]][Math.min(3, k)]; }); },
  rib(K, P, r) { const R = 16 + ((r() * 8) | 0), w = R * 2, h = R + 2;
    return sprite(K, w, h, (x, y) => { const d = Math.hypot(x - R, y - R); if (d > R || d < R - 4 || y > R) return null; const a = Math.atan2(y - R, x - R); if (d > R - 3 && d < R - 1 && Math.round(a * 6) % 2 === 0 && (x + y) % 4 === 0) return P.H[1]; return d > R - 1.2 ? P.FR[5] : ramp(P.FR.slice(1, 5), 0.6 - (R - d) / 8, x, y); }); },
  core(K, P, r) { const w = 19, h = 19;
    return sprite(K, w, h, (x, y) => { const d = Math.hypot(x - 9, y - 9); if (d > 9.3) return null; if (x === 3 || x === 15 || y === 3 || y === 15) return d > 6 ? P.S[4] : null; if (d > 8) return P.S[3];
      return d < 3 ? [240, 255, 255] : d < 5 ? [150, 230, 255] : d < 7 ? [70, 150, 255] : [30, 60, 160]; }); }, // the reactor's heart, still glowing
  bit(K, P, r) { const w = 3 + ((r() * 5) | 0), h = 2 + ((r() * 4) | 0), vs = torn(r, w, h, 6, 0.5), hot = r() < 0.4;
    return sprite(K, w, h, (x, y) => inPoly(vs, x + 0.5, y + 0.5) || (x === w >> 1 && y === h >> 1) ? (hot && r() < 0.5 ? HOT : ramp(P.FR.slice(1, 6), 0.6 - y / h * 0.5, x, y)) : null); },
};

/** Fireball frames for every blast: white heart, yellow, orange, red, then a ragged grey smoke ring. */
const BOOM_PAL = [[255, 255, 240], [255, 236, 150], [255, 190, 70], [240, 120, 40], [190, 60, 30], [110, 40, 30], [70, 64, 66], [44, 42, 46]];
/** Frame f of N of a fireball of radius R. Big ones get lumps (billows) round a ragged edge. */
function boomFrame(K, R, N, f, seed) { const p = boomPainter(K, R, N, f, seed); p.rows(2 * R + 1); return p.canvas; }
/** The same frame, painted a few rows at a time: rows(n) paints n more and is true once the picture is whole. */
function boomPainter(K, R, N, f, seed) {
  const r = mulberry(seed), n = R > 40 ? 48 : 24, rag = Array.from({ length: n }, () => 0.72 + r() * 0.28), lumps = Array.from({ length: R > 40 ? 9 : 0 }, () => [r() * 6.28, 0.3 + r() * 0.45, 0.18 + r() * 0.16]);
  const t = f / (N - 1), rad = R * (0.35 + 0.65 * Math.sqrt(t)), heat = 1 - t;
  const reach = (rad * 1.25) ** 2, S = 2 * R + 1, nl = lumps.length, lx = new Float64Array(nl), ly = new Float64Array(nl), lw = new Float64Array(nl);
  lumps.forEach(([la, lr, ls], k) => { lx[k] = Math.cos(la) * lr * rad; ly[k] = Math.sin(la) * lr * rad; lw[k] = ls * rad * 1.6; }); // billows: hotter knots
  const canvas = K.canvasOf(S, S), cx = canvas.getContext("2d"), im = cx.createImageData(S, S), px = im.data, burnt = (t - 0.55) * 1.8, last = BOOM_PAL.length - 1;
  let y = 0;
  return { canvas, rows(count) {
    for (const y1 = Math.min(S, y + count); y < y1; y++) for (let x = 0; x < S; x++) {
      const dx = x - R, dy = y - R; if (dx * dx + dy * dy > reach) continue; // nothing out here: skip the sums
      const a = Math.atan2(dy, dx), k = ((a + Math.PI) / 6.2832) * n, k0 = Math.floor(k), u = k - k0, e0 = rag[k0 % n], e1 = rag[(k0 + 1) % n];
      let d = hyp(dx, dy) / (rad * (e0 + (e1 - e0) * u));
      for (let q = 0; q < nl; q++) { const ld = hyp(dx - lx[q], dy - ly[q]) / lw[q]; d = Math.min(d, 0.55 + ld * 0.5); }
      if (d > 1) continue;
      const z = dz(x, y);
      if (t > 0.55 && d < burnt && z < 0.9) continue; // burnt out from the middle
      const v = d * 0.7 + (1 - heat) * 0.9 + (z - 0.5) * 0.3; if (t > 0.6 && z > 1.4 - t) continue; // thinning smoke
      const c = BOOM_PAL[Math.max(0, Math.min(last, Math.floor(v * BOOM_PAL.length * 0.62)))], o = (y * S + x) * 4;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
    }
    if (y >= S && count > 0) cx.putImageData(im, 0, 0);
    return y >= S;
  } };
}
const BOOM_N = 14; // frames of a blast on her hull: each is painted the first time a blast reaches it
// The fireball the cockpit goes up in. It is painted a quarter of a frame a tick from the moment she starts to fail: frame k
// is whole 4(k + 1) ticks in and is first shown 4k ticks after she ignites, so no tick has to paint a whole one.
const BIG_R = 72, BIG_N = 16, BIG_ROWS = Math.ceil((2 * BIG_R + 1) / 4);

/** Bayer dither tiles: level 0 (none) to 16 (solid black). */
function fadeTiles(K) { return Array.from({ length: 17 }, (_, lv) => sprite(K, 4, 4, (x, y) => (BAYER[y][x] < lv ? [0, 0, 0] : null))); }

const CACHE = new WeakMap(); // pictures shared by every cockpit made with the same canvas maker
export function createAnnihilation(K) {
  let A = null; const C = CACHE.get(K.envKey) || { booms: [], tiles: null, big: [], job: null }; if (K.envKey) CACHE.set(K.envKey, C);
  const big = C.big, booms = C.booms, boomAt = (f) => booms[f] || (booms[f] = boomFrame(K, 22, BOOM_N, f, 91)); let tiles = C.tiles;
  const bigRows = (rows) => { // up to this many more rows of the big fireball's frames
    while (rows > 0 && big.length < BIG_N) { const j = C.job || (C.job = { p: boomPainter(K, BIG_R, BIG_N, big.length, 517), y: 0 }), n = Math.min(rows, 2 * BIG_R + 1 - j.y);
      j.y += n; rows -= n; if (j.p.rows(n)) { big.push(j.p.canvas); C.job = null; } }
  };
  const bigFrame = (f) => { while (big.length <= f) bigRows(2 * BIG_R + 1); return big[f]; }; // a frame asked for before it is whole (a quick death) is finished now
  const rnd = K.rnd, vx = K.vx;
  const toScreen = (o) => [VPX + o.X / o.z, VPY + o.Y / o.z];

  // ---------- starting ----------
  function start(o = {}) {
    if (A) return A.kind;
    const kind = PLANS[o.kind] ? o.kind : pick();
    const P = PLANS[kind], x = o.x ?? (kind === "impact" ? (rnd() < 0.5 ? 40 + rnd() * 60 : 300 + rnd() * 60) : 120 + rnd() * 160), y = o.y ?? (kind === "core" ? 270 : kind === "impact" ? 80 + rnd() * 120 : 120 + rnd() * 80);
    const pal = palOf(K.ship()), sr = mulberry((rnd() * 1e9) | 0);
    A = { kind, P, x: Math.round(x), y: Math.round(y), f: 0, stage: "meltdown", pal, sr, parts: [], bits: [], blasts: [], pieces: null, plan: [], roll: 0, vroll: 0, flash: 0, fadeLv: 0, done: false, sides: Math.sign(x - 200) || 1,
      own: o.outside !== false }; // outside false: the game makes her outside happen in its own world (events only, no roll)
    tiles = C.tiles ||= fadeTiles(K);
    if (P.breakup != null) A.cut = cutPlan();
    schedule(A);
    K.setHull(0);
    if (P.lurch) K.kick(A.x, A.y, P.lurch, 22);
    K.emit("annihilate", { kind, x: A.x, y: A.y, seconds: (P.dark + P.darkLen) });
    return kind;
  }
  function pick() { let t = rnd() * 1.0, k = "chain"; for (const [n, w] of Object.entries(WEIGHT)) if ((t -= w) < 0) { k = n; break; } return k; }
  const at = (s, fn) => A.plan.push([S60(s), fn]);
  const spread = ([t0, t1, n, how], fn) => { for (let k = 0; k < n; k++) at(t0 + (n > 1 ? (t1 - t0) * (how === "walk" ? k / (n - 1) : rnd()) : 0), () => fn(k, n, how)); };

  function schedule(A) {
    const P = A.P;
    // inside: the instruments fail one after another, nearest the trouble first
    const list = K.insts().slice().sort((a, b) => Math.hypot(a.cx - A.x, a.cy - A.y) - Math.hypot(b.cx - A.x, b.cy - A.y));
    const n = P.near ? Math.ceil(list.length * 0.5) : list.length;
    list.slice(0, n).forEach((i, k) => at(P.cascade[0] + (P.cascade[1] - P.cascade[0]) * (k / Math.max(1, n - 1)), () => { K.breakInstrument(i, 2, [i.cx | 0, i.cy | 0], true); K.sparks(i.cx, i.cy, 6, true); K.shake(6); }));
    for (let k = 0; k < P.fires; k++) at(P.cascade[0] + rnd() * (P.cascade[1] - P.cascade[0]), () => { const i = list[(rnd() * list.length) | 0]; K.fire(i ? i.cx : 60 + rnd() * 280, i ? i.cy : 280, 0.6 + rnd() * 0.4); });
    if (P.power != null) at(P.power, () => { K.power(false); K.emit("powerdown", {}); });
    if (P.flicker) for (let s = 0.1; s < P.cascade[1]; s += 0.15 + rnd() * 0.15) at(s, () => K.flicker());
    // the glass
    const panes = K.panes().filter((p) => !K.blown(p.i));
    if (P.panes.all != null) { panes.forEach((p, k) => at(P.panes.all - 0.03 * k, () => K.blowout(p.i))); at(P.panes.all, () => K.emit("breach", {})); } // all at once, a frame or two apart
    if (P.panes.stagger) { const ps = panes.slice().sort(() => rnd() - 0.5); ps.forEach((p, k) => at(P.panes.stagger[0] + (P.panes.stagger[1] - P.panes.stagger[0] - 0.45) * (k / Math.max(1, ps.length - 1)), () => K.fail(p.i))); at(P.panes.stagger[1], () => K.emit("breach", {})); }
    if (P.panes.side) { const ps = panes.slice().sort((a, b) => (b.cx - a.cx) * A.sides); ps.slice(0, Math.max(1, Math.ceil(ps.length / 2))).forEach((p, k) => at(P.panes.side[k % 2], () => K.fail(p.i))); at(P.panes.side[1] + 0.45, () => K.emit("breach", {})); }
    if (P.panes.near != null) { const ps = panes.slice().sort((a, b) => Math.hypot(a.cx - A.x, a.cy - A.y) - Math.hypot(b.cx - A.x, b.cy - A.y)).slice(0, Math.max(1, Math.ceil(panes.length / 2)));
      at(0, () => K.hit("missile", A.x, A.y)); ps.forEach((p, k) => at(P.panes.near + 0.03 * k, () => K.blowout(p.i))); at(P.panes.near, () => K.emit("breach", {})); }
    if (P.panes.one != null && panes.length && rnd() < 0.6) at(P.panes.one, () => K.fail(panes[(rnd() * panes.length) | 0].i));
    // outside: blasts on her hull, her parts thrown out ahead, debris at the glass
    for (const b of P.booms) spread(b, (k, n, how) => boomOut(how, k, n));
    for (const e of P.ejects) spread(e, (k, n, how) => { eject(how); if (how !== "drift" && rnd() < 0.6) eject(how === "slab" ? "slab" : how); });
    if (P.ring != null) at(P.ring, () => { for (let k = 0; k < 10; k++) eject("ring", k / 10); });
    if (P.pelt) spread(P.pelt, () => pelt());
    for (const e of P.rear) spread(e, (k, n, how) => rear(how === "drift"));
    for (const [t0, t1, n, kinds] of P.bursts) { const ks = kinds.split(","); spread([t0, t1, n], (k) => { const kind = ks[k % ks.length]; K.moduleHit(kind); K.emit("burst", { kind }); }); } // her lines rupture behind the console: oil, coolant, hydraulic fluid sprayed over the glass
    if (P.breakup != null) {
      at(Math.max(0, P.breakup - 0.1), () => { A.bloom = 0; A.pre = true; }); // she ignites a beat before she comes apart: the pieces burst out of the fire
      at(P.breakup + 0.02, () => { for (let k = 0; k < P.wave; k++) rear(false, true); }); // and all of her behind us comes past
      for (let k = 0; k < 5; k++) at(P.breakup + 0.12 + k * (0.12 + rnd() * 0.1), () => boomOut(k % 2 ? "far" : null)); // her tanks going up
    }
    // the end
    if (P.breakup != null) at(P.breakup, () => breakup());
    at(P.dark, () => { A.stage = "dark"; A.darkAt = A.f; K.emit("dark", {}); });
    A.plan.sort((a, b) => a[0] - b[0]);
  }

  // ---------- outside ----------
  function boomOut(how, k, n) { // a blast on her hull, seen ahead of us
    let X, Y, z;
    if (how === "walk") { const u = k / Math.max(1, n - 1); z = 3.2 - u * 2.1; X = (rnd() - 0.5) * 160; Y = 120 + rnd() * 60; } // from her nose toward us
    else if (how === "side") { z = 1.1 + rnd() * 0.6; X = A.sides * (150 + rnd() * 120); Y = 20 + rnd() * 150; }
    else if (how === "far") { z = 2.4 + rnd() * 1.4; X = (rnd() - 0.5) * 260; Y = 100 + rnd() * 80; }
    else { z = 1.2 + rnd() * 1.2; X = (rnd() - 0.5) * 300; Y = 120 + rnd() * 70; }
    const size = 0.8 + rnd() * 1.2; if (A.own) A.blasts.push({ X, Y, z, t: 0, size });
    if (A.own) for (let j = 0; j < 14; j++) { const a = rnd() * 6.28, v = 1 + rnd() * 3; A.bits.push({ X, Y, z, vX: Math.cos(a) * v, vY: Math.sin(a) * v, vz: (rnd() - 0.3) * 0.02, life: 0, max: 30 + rnd() * 40, hot: true }); }
    if (how !== "far") { K.shake(Math.round(6 / z + 2)); K.hurt(8); }
    const [sx, sy] = toScreen({ X, Y, z }); K.emit("explosion", { x: Math.round(sx), y: Math.round(sy), size: +(size / z).toFixed(2), outside: true });
    if (how !== "far" && rnd() < 0.7) eject(how === "walk" ? null : how);
  }
  function eject(how, u) { // one of her parts torn off and thrown out ahead
    const types = how === "slab" ? ["slab", "slab", "plate", "girder"] : ["plate", "plate", "girder", "bit", "bit", "pod", "dish", "plate"];
    let type = types[(rnd() * types.length) | 0], X, Y, z = 1;
    const m = K.mounts();
    if (!A.gunsGone && how !== "drift" && rnd() < 0.3 && m.guns.length) { A.gunsGone = (A.gunsGone || 0) + 1; if (A.gunsGone > m.guns.length) A.gunsGone = m.guns.length; else { const g = m.guns[A.gunsGone - 1]; type = "gun"; X = g.x - VPX; Y = g.y - VPY + 8; } }
    if (!A.noseGone && type !== "gun" && how !== "drift" && rnd() < 0.2) { A.noseGone = true; type = "nose"; X = m.nose.x - VPX; Y = m.nose.y - VPY + 20; z = 1.4; }
    if (X == null) {
      if (how === "ring") { const a = Math.PI * (0.1 + 0.8 * u); X = -Math.cos(a) * 260; Y = 170 + Math.sin(a) * 30; }
      else if (how === "side") { X = A.sides * (220 + rnd() * 60); Y = 40 + rnd() * 160; }
      else { X = (rnd() - 0.5) * 420; Y = 175 + rnd() * 50; if (rnd() < 0.3) { X = (rnd() < 0.5 ? -1 : 1) * 240; Y = 60 + rnd() * 120; } }
    }
    if (!A.own) { const [sx, sy] = toScreen({ X, Y, z }); K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) }); return; } // the game throws it in its own world
    const slow = how === "drift" ? 0.25 : how === "slab" ? 0.55 : 1;
    const out = Math.sign(X) || 1;
    const p = { type, spr: PARTS[type](K, A.pal, A.sr), X, Y, z, vX: (out * (0.5 + rnd() * 2.5) + (how === "side" ? -A.sides * 1.5 : 0)) * slow, vY: (-1.2 - rnd() * 2.4) * slow, vz: (0.025 + rnd() * 0.045) * slow, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.25 * (how === "slab" ? 0.4 : 1), burn: type === "pod" || rnd() < 0.5, life: 0 };
    if (type === "gun" || type === "nose") { p.vY = -2 - rnd(); p.vz = 0.05; }
    A.parts.push(p);
    const [sx, sy] = toScreen(p); K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) });
  }
  function pelt() { // a piece of her thrown back at the glass
    const g = K.panes().filter((p) => !K.blown(p.i) && !K.failing(p.i)); if (!g.length) return;
    let tx = 0, ty = 0; for (let k = 0; k < 40; k++) { tx = 30 + rnd() * 340; ty = 20 + rnd() * 220; if (K.glassAt(tx, ty)) break; }
    const z = 2.6, big = rnd() < 0.5;
    if (!A.own) { K.hit(big ? "collision" : "chip", tx, ty); K.emit("pelt", { x: tx | 0, y: ty | 0, big }); return; } // no piece flies at us: only its mark on the glass
    A.parts.push({ type: big ? "plate" : "bit", spr: PARTS[big ? "plate" : "bit"](K, A.pal, A.sr), X: (tx - VPX) * 0.7, Y: (ty - VPY) * 0.7, z, vX: 0, vY: 0, vz: -0.05 - rnd() * 0.03, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.3, burn: rnd() < 0.5, life: 0, at: [tx, ty], big });
  }
  function rear(drift, wave) { // a piece of her from behind the camera: close and huge at the edge, then away past us and shrinking ahead
    const type = REAR[(rnd() * REAR.length) | 0], a = rnd() * 6.28, sx = VPX + Math.cos(a) * (230 + rnd() * 80), sy = VPY + Math.sin(a) * (170 + rnd() * 60);
    if (!A.own) { K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) }); return; }
    const z = drift ? 0.7 + rnd() * 0.5 : 0.3 + rnd() * 0.35, k = drift ? 0.25 : wave ? 1.3 : 1;
    const p = { type, rear: true, spr: PARTS[type](K, A.pal, A.sr), X: (sx - VPX) * z, Y: (sy - VPY) * z, z, vX: Math.cos(a) * rnd() * 2 * k, vY: Math.sin(a) * rnd() * 2 * k, vz: (0.03 + rnd() * 0.06) * k, a: rnd() * 6.28, va: (rnd() - 0.5) * (drift ? 0.06 : 0.35), burn: !drift && rnd() < 0.7, life: 0 };
    A.parts.push(p); K.emit("eject", { part: type, x: Math.round(Math.max(0, Math.min(W, sx))), y: Math.round(Math.max(0, Math.min(H, sy))) });
  }
  function stepOutside(broken) {
    for (const p of A.parts) {
      p.life++; p.X += p.vX; p.Y += p.vY; p.z += p.vz; p.a += p.va;
      if (p.burn && p.z > 0.8 && rnd() < 0.5) A.bits.push({ X: p.X + (rnd() - 0.5) * 6 * p.z, Y: p.Y + (rnd() - 0.5) * 6 * p.z, z: p.z, vX: -p.vX * 0.2, vY: -p.vY * 0.2, vz: -p.vz * 0.3, life: 0, max: 14 + rnd() * 16, hot: true, smoke: rnd() < 0.35 });
      if (p.at && p.z <= 0.72) { // it reaches the glass
        p.gone = true;
        if (!broken && K.glassAt(p.at[0], p.at[1])) { K.hit(p.big ? "collision" : "chip", p.at[0], p.at[1]); K.emit("pelt", { x: p.at[0] | 0, y: p.at[1] | 0, big: !!p.big }); }
      }
      if (p.z > 14 || p.z < 0.25) p.gone = true;
    }
    A.parts = A.parts.filter((p) => !p.gone);
    for (const b of A.bits) { b.life++; b.X += b.vX; b.Y += b.vY; b.z = Math.max(0.4, b.z + b.vz); b.vX *= 0.97; b.vY *= 0.97; }
    A.bits = A.bits.filter((b) => b.life < b.max);
    for (const b of A.blasts) b.t++;
    A.blasts = A.blasts.filter((b) => b.t < BOOM_N * 3);
  }
  const NEAR = 0.8; // nearer than this, a part flies in front of the breaking cockpit
  function drawOutside(pass = "all") {
    vx.imageSmoothingEnabled = false;
    const turn = A.P.roll && !K.calm() ? A.roll : 0; if (turn) { vx.save(); vx.translate(200, 150); vx.rotate(-turn); vx.translate(-200, -150); } // she tumbles: the world outside turns
    drawOutside_(pass);
    if (turn) vx.restore();
  }
  function drawOutside_(pass) {
    const far = A.parts.filter((p) => pass === "all" || (pass === "front") === (p.z < NEAR)).sort((a, b) => b.z - a.z);
    if (pass !== "front") for (const b of A.blasts) { const fr = boomAt(Math.min(BOOM_N - 1, (b.t / 3) | 0)), s = (b.size / b.z) * 1.6, [sx, sy] = toScreen(b); const w = Math.max(2, Math.round(fr.width * s)); vx.drawImage(fr, Math.round(sx - w / 2), Math.round(sy - w / 2), w, w); }
    for (const p of far) {
      const [sx, sy] = toScreen(p), s = Math.min(3, 1 / p.z) * (p.type === "bit" ? 2.5 : 2);
      vx.save(); vx.translate(Math.round(sx), Math.round(sy)); vx.rotate(Math.round(p.a * 8) / 8); vx.scale(s, s); vx.drawImage(p.spr, -(p.spr.width >> 1), -(p.spr.height >> 1)); vx.restore();
    }
    if (pass === "back") return;
    for (const b of A.bits) { const [sx, sy] = toScreen(b), t = b.life / b.max; vx.fillStyle = b.smoke ? (t < 0.5 ? "#6a6466" : "#3e3a3c") : t < 0.3 ? "#fff3c0" : t < 0.6 ? "#ffa030" : "#a83a18"; const n = b.smoke ? 2 : b.z < 1 ? 2 : 1; vx.fillRect(Math.round(sx), Math.round(sy), n, n);
      if (b.streak && t < 0.6) { const sp = Math.hypot(b.vX, b.vY) || 1; for (let q = 1; q < 4; q++) vx.fillRect(Math.round(sx - (b.vX / sp) * q * 2), Math.round(sy - (b.vY / sp) * q * 2), 1, 1); } } // hot streaks
  }

  // ---------- the break-up: the cockpit as it is this instant, cut into pieces that fly apart ----------
  // Where the cuts run depends only on the seed and the glass, not on the picture: it is worked out a few rows a frame
  // while she fails (cutRows), so the break-up frame only has to lift the pixels.
  function cutPlan() {
    const [cols, rows] = A.P.grid, cw = W / cols, ch = H / rows, r = A.sr, N = cols * rows, sx = new Float32Array(N), sy = new Float32Array(N);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { sx[j * cols + i] = (i + 0.15 + r() * 0.7) * cw; sy[j * cols + i] = (j + 0.15 + r() * 0.7) * ch; }
    const ph = r() * 6.28;
    return { cols, rows, cw, ch, N, sx, sy, y: 0, own: new Int16Array(W * H).fill(-1), clear: K.clearMask(),
      WX: Float32Array.from({ length: H }, (_, y) => 7 * Math.sin(y * 0.19 + ph)), WY: Float32Array.from({ length: W }, (_, x) => 7 * Math.sin(x * 0.17 + ph * 2)), J: Float32Array.from({ length: 64 }, (_, k) => 3 * Math.sin(k * 0.61 + ph)) };
  }
  function cutRows(n) {
    const C = A.cut; if (!C || C.y >= H) return;
    const { cols, rows, cw, ch, sx, sy, own, clear, WX, WY, J } = C;
    for (const y1 = Math.min(H, C.y + n); C.y < y1; C.y++) { const y = C.y;
      for (let x = 0; x < W; x++) {
        const j = y * W + x; if (clear[j]) continue; // the glass shatters on its own; it is not a piece of the cockpit
        // the cut lines wander (a smooth warp, stepped to whole pixels) so the pieces have torn, jagged edges but no speckle
        const wx = x + Math.round(WX[y] + J[(y + (x >> 4)) & 63]), wy = y + Math.round(WY[x] + J[(x + (y >> 4) + 17) & 63]);
        const ci = Math.max(0, Math.min(cols - 1, (wx / cw) | 0)), cj = Math.max(0, Math.min(rows - 1, (wy / ch) | 0));
        let best = -1, bd = Infinity;
        for (let b = Math.max(0, cj - 1); b <= Math.min(rows - 1, cj + 1); b++) for (let a = Math.max(0, ci - 1); a <= Math.min(cols - 1, ci + 1); a++) { const k = b * cols + a, dx = wx - sx[k], dy = wy - sy[k], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
        own[j] = best;
      }
    }
  }
  function breakup() {
    if (K.calm()) { A.stage = "dark"; A.darkAt = A.f; A.skipBreak = true; K.emit("breakup", { pieces: 0 }); return; }
    cutRows(H); // a quick death may not have finished the cuts
    const snap = A.snap || K.canvasOf(W, H), sxc = snap.getContext("2d"); if (!A.snap) sxc.drawImage(K.view, 0, 0); // the cockpit before the fire was drawn over it
    const src = sxc.getImageData(0, 0, W, H).data, { own, N } = A.cut, r = A.sr;
    const box = new Int16Array(N * 4); for (let k = 0; k < N; k++) { box[k * 4] = W; box[k * 4 + 1] = H; box[k * 4 + 2] = -1; box[k * 4 + 3] = -1; }
    for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) { const k = own[j]; if (k < 0 || src[j * 4 + 3] < 8) continue; const b = k * 4; if (x < box[b]) box[b] = x; if (y < box[b + 1]) box[b + 1] = y; if (x > box[b + 2]) box[b + 2] = x; if (y > box[b + 3]) box[b + 3] = y; }
    A.pieces = [];
    const sp = A.P.speed, made = new Array(N).fill(null);
    for (let k = 0; k < N; k++) { if (box[k * 4 + 2] < 0) continue; const w = box[k * 4 + 2] - box[k * 4] + 1, h = box[k * 4 + 3] - box[k * 4 + 1] + 1, c = K.canvasOf(w, h), cx = c.getContext("2d"), im = cx.createImageData(w, h); made[k] = { c, cx, im, d: im.data, n: 0 }; }
    for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) { // one pass over the picture lifts every piece
      const k = own[j]; if (k < 0 || src[j * 4 + 3] < 8) continue; const m = made[k], d = m.d; m.n++;
      const o = ((y - box[k * 4 + 1]) * (box[k * 4 + 2] - box[k * 4] + 1) + (x - box[k * 4])) * 4, edge = own[j - 1] !== k || own[j + 1] !== k || own[j - W] !== k || own[j + W] !== k;
      const t = edge ? 0.8 : own[j - 2] !== k || own[j + 2] !== k || own[j - 2 * W] !== k || own[j + 2 * W] !== k ? 0.3 : 0, hc = edge ? HOT : EMBER; // the torn edge glows, the metal behind it hot
      d[o] = src[j * 4] + (hc[0] - src[j * 4]) * t; d[o + 1] = src[j * 4 + 1] + (hc[1] - src[j * 4 + 1]) * t; d[o + 2] = src[j * 4 + 2] + (hc[2] - src[j * 4 + 2]) * t; d[o + 3] = 255;
    }
    for (let k = 0; k < N; k++) {
      const m = made[k]; if (!m) continue; const x0 = box[k * 4], y0 = box[k * 4 + 1], w = box[k * 4 + 2] - x0 + 1, h = box[k * 4 + 3] - y0 + 1, { c, cx, im, n } = m;
      if (n < 12) continue; cx.putImageData(im, 0, 0);
      // the blast throws every piece out from where it went up and keeps pushing: they speed up and are all off screen before the fade
      const pcx = x0 + w / 2, pcy = y0 + h / 2; let dx = pcx - A.x, dy = pcy - A.y, l = Math.hypot(dx, dy);
      if (l < 12) { const a = r() * 6.28; dx = Math.cos(a); dy = Math.sin(a); l = 1; } // right on the blast: any way out
      const ux = dx / l + (r() - 0.5) * 0.35, uy = dy / l + (r() - 0.5) * 0.35, ul = Math.hypot(ux, uy), v = sp * (0.9 + r() * 0.6) * (1.5 - Math.min(1, l / 300) * 0.5), push = 0.15 + sp * 0.06 + r() * 0.12;
      A.pieces.push({ c, x: pcx, y: pcy, w, h, ux: ux / ul, uy: uy / ul, vx: (ux / ul) * v, vy: (uy / ul) * v, push, a: 0, va: (r() - 0.5) * (0.1 + sp * 0.04), s: 1, vs: A.P.grow * (0.6 + r() * 0.8) });
    }
    for (let k = 0; k < 220; k++) { const gx = 20 + r() * 360, gy = 10 + r() * 250; if (!K.glassAt(gx, gy)) continue; const dx = gx - A.x, dy = gy - A.y, l = Math.hypot(dx, dy) || 1; A.glass ||= []; A.glass.push({ x: gx, y: gy, vx: (dx / l) * (1 + r() * 3), vy: (dy / l) * (1 + r() * 3), life: 0, max: 30 + r() * 50 }); }
    for (let k = 0; k < 170; k++) { const a = r() * 6.28, v = 3 + r() * 8; A.bits.push({ X: (A.x - VPX) * 0.9, Y: (A.y - VPY) * 0.9, z: 0.9, vX: Math.cos(a) * v, vY: Math.sin(a) * v, vz: 0, life: 0, max: 18 + r() * 30, hot: true, streak: true }); } // a spray of white-hot metal
    A.stage = "breakup"; A.white = A.kind === "core" ? 8 : 6; A.flash = 0; A.bloom ??= 0; A.ring = 0; A.quake = 16;
    K.emit("breakup", { pieces: A.pieces.length });
    K.emit("explosion", { x: A.x, y: A.y, size: 3, outside: false });
  }
  function drawBloom() { // the fireball she goes up in: big at once, the pieces burst out of it
    if (A.bloom == null || A.bloom >= BIG_N * 4) return;
    const fr = bigFrame(Math.min(BIG_N - 1, (A.bloom / 4) | 0)), s = Math.min(2.8, 1.2 + A.bloom * 0.06), w = Math.round(fr.width * s); vx.drawImage(fr, Math.round(A.x - w / 2), Math.round(A.y - w / 2), w, w); A.bloom++;
  }
  function drawRing() { // the shock front
    if (A.ring == null || A.ring > 18 || K.calm()) return; const R = 8 + A.ring * 16, c = A.ring < 5 ? "#fffbe8" : A.ring < 11 ? "#ffc060" : "#c05020";
    vx.fillStyle = c; for (let t = 0; t < 6.283; t += 1.2 / R) { const x = Math.round(A.x + Math.cos(t) * R), y = Math.round(A.y + Math.sin(t) * R * 0.8); if (dz(x, y) < 1 - A.ring / 20) vx.fillRect(x, y, 2, 2); }
    A.ring++;
  }
  function drawBroken() {
    vx.imageSmoothingEnabled = false;
    if (A.quake > 0.5 && !K.calm()) { vx.setTransform(1, 0, 0, 1, Math.round((rnd() - 0.5) * A.quake), Math.round((rnd() - 0.5) * A.quake)); A.quake *= 0.9; }
    drawOutside("back");
    const engulf = A.bloom != null && A.bloom < 22; if (!engulf) drawBloom();
    for (const p of A.pieces) {
      p.vx += p.ux * p.push; p.vy += p.uy * p.push; p.x += p.vx; p.y += p.vy; p.a += p.va; p.s = Math.min(2.6, p.s + p.vs);
      vx.save(); vx.translate(Math.round(p.x), Math.round(p.y)); vx.rotate(p.a); vx.scale(p.s, p.s); vx.drawImage(p.c, -p.w / 2, -p.h / 2); vx.restore();
      if (rnd() < 0.12) A.bits.push({ X: (p.x - VPX) * 0.9, Y: (p.y - VPY) * 0.9, z: 0.9, vX: p.vx * 0.3, vY: p.vy * 0.3, vz: 0, life: 0, max: 20 + rnd() * 20, hot: true, smoke: rnd() < 0.5 });
    }
    A.pieces = A.pieces.filter((p) => p.x > -p.w * p.s && p.x < W + p.w * p.s && p.y > -p.h * p.s && p.y < H + p.h * p.s);
    for (const g of A.glass || []) { g.life++; g.x += g.vx; g.y += g.vy; vx.fillStyle = g.life % 4 < 2 ? "#eef4ff" : "#9fb2d8"; vx.fillRect(Math.round(g.x), Math.round(g.y), 1, 1); }
    if (A.glass) A.glass = A.glass.filter((g) => g.life < g.max);
    if (engulf) drawBloom();
    drawRing();
    drawOutside("front"); // her parts from behind us, close and huge, in front of everything
    vx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---------- the fade ----------
  function drawFade() {
    if (A.stage !== "dark" && A.stage !== "gone") return;
    const u = Math.min(1, (A.f - A.darkAt) / S60(A.P.darkLen));
    let lv = Math.round(16 * u * u * (3 - 2 * u));
    if (lv < 16 && lv > 3 && rnd() < 0.12) lv = Math.max(0, lv - 4); // the last lights stutter
    vx.setTransform(1, 0, 0, 1, 0, 0);
    if (lv >= 16) { vx.fillStyle = "#000"; vx.fillRect(0, 0, W, H); }
    else if (lv > 0) { vx.fillStyle = vx.createPattern(tiles[lv], "repeat"); vx.fillRect(0, 0, W, H); }
    A.fadeLv = lv;
    if (u >= 1 && A.stage === "dark") { A.stage = "gone"; K.emit("gone", { kind: A.kind }); }
  }
  // The blinding flash: it builds over the beat before she comes apart, holds solid white while she does (the cockpit turns
  // to wreckage behind it), then falls away through an orange afterglow.
  function drawFlash() {
    if (K.calm()) return;
    let a = 0, c = "255,254,246";
    if (A.pre && !A.pieces) a = Math.min(0.85, 0.2 + (A.bloom || 0) * 0.13); // building
    else if (A.white > 0) { a = 1; if (--A.white === 0) A.flash = A.P.flash; }
    else if (A.flash > 0) { a = Math.min(1, A.flash); if (A.flash < 0.55) c = "255,190,110"; A.flash -= 0.06; }
    if (a <= 0) return;
    vx.setTransform(1, 0, 0, 1, 0, 0); vx.fillStyle = `rgba(${c},${a})`; vx.fillRect(0, 0, W, H);
  }

  return {
    start,
    get active() { return !!A; },
    /** True once she has broken up: the cockpit is no longer drawn, only the wreckage. */
    get broken() { return !!A && !!A.pieces; },
    get gone() { return !!A && A.stage === "gone"; },
    /** How far she has tumbled, radians (shear and hulk): the world outside turns by -roll, the cockpit holds still. */
    get roll() { return A && !K.calm() ? A.roll : 0; },
    /** One 60 Hz frame of the timeline; true while the normal cockpit is still drawn. */
    step() {
      if (!A) return;
      if (A.stage === "gone") return;
      A.f++;
      if (A.P.breakup != null) { bigRows(BIG_ROWS); if (!A.pieces) cutRows(24); }
      while (A.plan.length && A.plan[0][0] <= A.f) A.plan.shift()[1]();
      if (A.P.roll && A.own) { A.vroll += A.P.roll * (A.kind === "hulk" ? 0.02 : 0.06) * A.sides; A.vroll = Math.max(-A.P.roll * 3, Math.min(A.P.roll * 3, A.vroll)); A.roll += A.vroll; }
      if (A.stage === "meltdown" && A.f % 9 === 0) K.shake(A.kind === "hulk" ? 2 : Math.min(14, 3 + A.f / 12));
      stepOutside(!!A.pieces);
    },
    drawOutside() { if (A) drawOutside(); },
    /** After the break-up the cockpit is gone: space (or nothing), her parts, the fireball and the flying pieces. */
    drawBroken() { if (!A) return; drawBroken(); },
    /** Over the whole cockpit: the fire she ignites in (a beat before the break-up), the flash, the fade. */
    drawTop() { if (!A) return; if (A.pre && !A.pieces) { if (!A.snap) A.snap = K.canvasOf(W, H); const c = A.snap.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.drawImage(K.view, 0, 0); vx.setTransform(1, 0, 0, 1, 0, 0); drawBloom(); } drawFlash(); drawFade(); },
    get state() { return A && { kind: A.kind, outside: A.own, stage: A.stage, seconds: +(A.f / 60).toFixed(2), parts: A.parts.length, pieces: A.pieces ? A.pieces.length : 0, fade: A.fadeLv / 16 }; },
    clear() { A = null; },
    /** Test access. */
    get _parts() { return A ? A.parts : []; }, get _pieces() { return A ? A.pieces : null; },
  };
}
