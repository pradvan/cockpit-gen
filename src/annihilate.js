// The end of the ship. annihilate() plays one of five deaths, picked from the seed or asked for by name:
//   core     the power core goes critical: a first surge, everything inside fails, a white-out, twin reactor blasts tear the cockpit into small bits
//   chain    blasts walk down her hull toward us, a fuel tank goes, debris pelts the glass, panes go one by one, then the fire walks in and she breaks up
//   shear    she snaps: a lurch, the world outside starts to roll, big slabs of her peel away, the cockpit splits at a seam of fire into a few big pieces
//   impact   one huge hit from a side: that side caves in and blows, the cockpit is flung apart away from it, and what is left of her keeps going up
//   hulk     she dies but holds together: the power fails, her systems crackle and pop, a few parts drift off, the stars turn slowly past a dead cockpit
// Every blast is a recipe from src/blast.js (a flash, the core, secondary pops, flame tongues, rings, smoke coloured by what
// burns), never one sprite twice the same. Debris is thrown by the blast nearest it, kicked again by later ones, and not all
// of it goes far: some of the wreck stays round us, turning slowly, as a dead ship hangs where she died.
// Inside, her lines burst behind the console as she fails: engine oil, reactor coolant and hydraulic fluid sprayed over the glass.
// Every death ends in a dithered fade to black; "gone" is raised at full black.
// outside: false is for a game that draws its own world behind the glass and makes her outside happen there: the engine
// draws none of her parts, the things from behind us, the blasts on her hull or the debris flying at the glass, and she
// does not roll, but every event still comes (explosion outside true, eject with the part, pelt with its mark on the glass).
// down: for a game on the ground (a walker that goes over and lies there), a function giving the screen direction of the
// ground [x, y]: the cockpit's pieces are thrown by the blasts, then fall to the ground and out of the view; none of them
// stays hanging round us (a wreck field is for space; on the ground her pieces lie in the game's own world).
// The engine hands in a kernel (its drawing context, its hits and breaks); sound stays with the game (events only).
import { W, H, BAYER, mulberry, hyp } from "./util.js";
/** Pixels a frame a frame: how hard the ground pulls the cockpit's pieces when the game says where it is (down). */
const GRAVITY = 0.3;
import { palOf } from "./palette.js";
import { createBlasts, snapR } from "./blast.js";

export const ANNIHILATIONS = ["core", "chain", "shear", "impact", "hulk"];
const WEIGHT = { impact: 0.22, chain: 0.24, core: 0.2, shear: 0.18, hulk: 0.16 };
const VPX = 200, VPY = 128;
const REAR = ["tank", "tank", "crate", "crate", "crate", "engine", "fins", "fins", "pipe", "pipe", "rib", "rib", "slab", "girder", "plate", "bit", "bit", "core"]; // where her nose points: the far end of everything thrown out ahead
const S60 = (s) => Math.round(s * 60);

/** Each death as a timeline in seconds. breakup null = she stays in one piece. debris: shares of flung, tumbling and
 *  staying (the wreck field round us). after: blasts among the wreckage once she has broken up [t0, t1, n]. */
const PLANS = {
  core: { cascade: [0, 1.5], bursts: [[0.05, 1.65, 10, "reactor,reactor,engine,hydraulics,leak"]], fires: 4, flicker: true, surge: 0.9, booms: [[0.35, 1.7, 4]], ejects: [], ring: 1.95, pelt: null, panes: { all: 1.8 }, rear: [[0.3, 1.8, 8]], wave: 26, breakup: 1.95, grid: [7, 6], speed: 5, grow: 0.03, flash: 0.95, roll: 0, cluster: "core", after: [2.3, 4.1, 8], debris: [0.5, 0.33, 0.17], dark: 4.6, darkLen: 0.9 },
  chain: { cascade: [0.6, 2.6], bursts: [[0.45, 2.8, 8, "engine,hydraulics,reactor,leak"]], fires: 3, booms: [[0, 2.7, 14, "walk"]], tank: 2.3, ejects: [[0.1, 2.7, 12]], ring: null, pelt: [0.5, 2.6, 12], panes: { stagger: [1.4, 2.6] }, rear: [[0.4, 2.8, 10]], wave: 20, breakup: 3.0, grid: [6, 6], speed: 3.6, grow: 0.025, flash: 0.85, roll: 0, cluster: "chain", after: [3.3, 5.2, 8], debris: [0.4, 0.35, 0.25], dark: 5.6, darkLen: 0.9 },
  shear: { cascade: [0.3, 1.6], bursts: [[0.2, 1.8, 6, "hydraulics,hydraulics,engine,leak"]], fires: 2, booms: [[0, 0.2, 1], [0.6, 1.7, 4, "far"]], ejects: [[0.05, 1.7, 8, "slab"]], ring: null, pelt: null, panes: { side: [0.7, 1.1] }, rear: [[0.1, 1.8, 8]], wave: 18, breakup: 1.9, grid: [4, 3], speed: 2.4, grow: 0.016, flash: 0.7, roll: 0.012, lurch: 30, cluster: "shear", after: [2.3, 4.8, 6], debris: [0.25, 0.4, 0.35], dark: 5.2, darkLen: 1.0 },
  impact: { cascade: [0, 0.4], bursts: [[0, 0.4, 3, "engine,hydraulics,reactor"]], near: true, fires: 1, booms: [[0, 0.3, 3, "side"], [0.6, 2.2, 5, "far"]], ejects: [[0, 0.4, 7, "side"]], ring: null, pelt: null, panes: { near: 0.05 }, rear: [], wave: 22, breakup: 0.45, grid: [6, 5], speed: 4.6, grow: 0.03, flash: 0.8, roll: 0, lurch: 34, cluster: "impact", after: [0.8, 3.6, 9], debris: [0.45, 0.35, 0.2], dark: 4.0, darkLen: 0.8 },
  hulk: { cascade: [0.1, 3.2], bursts: [[0.3, 4.2, 7, "leak,reactor,leak,hydraulics,engine"]], fires: 2, power: 0.35, booms: [[0, 3.8, 5, "far"]], crackles: [0.2, 4.4, 10], ejects: [[0.2, 4.0, 5, "drift"]], ring: null, pelt: null, panes: { one: 1.4 }, rear: [[0.3, 4.4, 9, "drift"]], wave: 0, breakup: null, flash: 0, roll: 0.0018, debris: [0.1, 0.3, 0.6], dark: 5.4, darkLen: 1.6 },
};
/** The fireballs each death will need, painted ahead from the moment she starts to go (earliest first). */
const WARM = {
  core: [["reactor", 24], ["reactor", 64], ["reactor", 48], ["fuel", 48], ["oil", 32], ["fuel", 32], ["electric", 16], ["fuel", 8]],
  chain: [["fuel", 24], ["oil", 24], ["fuel", 48], ["oil", 48], ["fuel", 64], ["fuel", 16], ["oil", 16], ["fuel", 32], ["fuel", 8]],
  shear: [["oil", 48], ["fuel", 48], ["fuel", 32], ["oil", 32], ["fuel", 16], ["fuel", 8]],
  impact: [["fuel", 64], ["oil", 48], ["fuel", 48], ["fuel", 32], ["oil", 32], ["fuel", 8]],
  hulk: [["electric", 8], ["electric", 12], ["fuel", 16], ["oil", 16], ["fuel", 24], ["fuel", 8]],
};
const WARM_BUDGET = 12000; // pixels of fireball painted ahead each tick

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

/** Bayer dither tiles: level 0 (none) to 16 (solid black). */
function fadeTiles(K) { return Array.from({ length: 17 }, (_, lv) => sprite(K, 4, 4, (x, y) => (BAYER[y][x] < lv ? [0, 0, 0] : null))); }
const GLOW = { fuel: [255, 196, 74], oil: [252, 160, 50], reactor: [190, 232, 255], electric: [200, 220, 255], chemical: [220, 240, 120] };

const CACHE = new WeakMap(); // pictures shared by every cockpit made with the same canvas maker
export function createAnnihilation(K) {
  let A = null; const C = CACHE.get(K.envKey) || { tiles: null }; if (K.envKey) CACHE.set(K.envKey, C);
  let tiles = C.tiles;
  const rnd = K.rnd, vx = K.vx;
  // the view: box x everywhere; a wide view runs X0..X1 and the canvas carries the box's offset (base())
  const { VW, X0, X1 } = K.view || { VW: W, X0: 0, X1: W }, base = K.base || ((x = 0, y = 0) => vx.setTransform(1, 0, 0, 1, x, y));
  const onView = (v) => Math.round(Math.max(X0, Math.min(X1, v)));
  const toScreen = (o) => [VPX + o.X / o.z, VPY + o.Y / o.z];
  const kit = createBlasts({ envKey: K.envKey, canvasOf: K.canvasOf, emit: K.emit, calm: K.calm }, (x, y, str, reach, flav, layer) => A && kick(x, y, str, reach, flav, layer));
  const seed = () => (rnd() * 4294967296) >>> 0;

  // ---------- starting ----------
  function start(o = {}) {
    if (A) return A.kind;
    const kind = PLANS[o.kind] ? o.kind : pick();
    const P = PLANS[kind], x = o.x ?? (kind === "impact" ? (rnd() < 0.5 ? 40 + rnd() * 60 : 300 + rnd() * 60) : 120 + rnd() * 160), y = o.y ?? (kind === "core" ? 270 : kind === "impact" ? 80 + rnd() * 120 : 120 + rnd() * 80);
    const pal = palOf(K.ship()), sr = mulberry((rnd() * 1e9) | 0);
    A = { kind, P, x: Math.round(x), y: Math.round(y), f: 0, stage: "meltdown", pal, sr, parts: [], bits: [], pieces: null, cores: [], plan: [], roll: 0, vroll: 0, flash: 0, fadeLv: 0, done: false, sides: Math.sign(x - 200) || 1,
      own: o.outside !== false, down: typeof o.down === "function" ? o.down : null }; // outside false: the game makes her outside happen in its own world (events only, no roll)
    tiles = C.tiles ||= fadeTiles(K);
    kit.clear(); for (const [fl, R] of WARM[kind]) kit.want(fl, R);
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
  /** A blast inside the cockpit (over it until she breaks up, then among the wreckage). */
  function inside(recipe, x, y, o) { return kit.add(recipe, x, y, { ...o, layer: "in", seed: seed() }); }

  function schedule(A) {
    const P = A.P;
    // inside: the instruments fail one after another, nearest the trouble first; some go with a crackle or a pop
    const list = K.insts().slice().sort((a, b) => Math.hypot(a.cx - A.x, a.cy - A.y) - Math.hypot(b.cx - A.x, b.cy - A.y));
    const n = P.near ? Math.ceil(list.length * 0.5) : list.length;
    list.slice(0, n).forEach((i, k) => at(P.cascade[0] + (P.cascade[1] - P.cascade[0]) * (k / Math.max(1, n - 1)), () => { K.breakInstrument(i, 2, [i.cx | 0, i.cy | 0], true); K.sparks(i.cx, i.cy, 6, true); K.shake(6);
      if (rnd() < 0.45) inside(rnd() < 0.6 ? "crackle" : "pop", i.cx, i.cy, { R: rnd() < 0.5 ? 12 : 16, flav: rnd() < 0.6 ? "electric" : "fuel", quiet: true }); }));
    for (let k = 0; k < P.fires; k++) at(P.cascade[0] + rnd() * (P.cascade[1] - P.cascade[0]), () => { const i = list[(rnd() * list.length) | 0]; K.fire(i ? i.cx : 60 + rnd() * 280, i ? i.cy : 280, 0.6 + rnd() * 0.4); });
    if (P.power != null) at(P.power, () => { K.power(false); K.emit("powerdown", {}); });
    if (P.flicker) for (let s = 0.1; s < P.cascade[1]; s += 0.15 + rnd() * 0.15) at(s, () => K.flicker());
    if (P.surge != null) at(P.surge, () => { inside("reactor", A.x, A.y - 24, { R: 24, flav: "reactor" }); K.shake(12); K.emit("explosion", { x: A.x, y: A.y - 24, size: 1, outside: false, recipe: "reactor", flavour: "reactor" }); }); // a first surge that does not yet break her
    if (P.crackles) spread(P.crackles, () => { const i = list[(rnd() * list.length) | 0]; if (!i) return; inside("crackle", i.cx, i.cy, { R: 16, flav: "electric" }); K.sparks(i.cx, i.cy, 8, true); if (rnd() < 0.4) K.flicker(); });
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
    if (P.tank != null) at(P.tank, () => boomOut("tank"));
    for (const e of P.ejects) spread(e, (k, n, how) => { eject(how); if (how !== "drift" && rnd() < 0.6) eject(how === "slab" ? "slab" : how); });
    if (P.ring != null) at(P.ring, () => { for (let k = 0; k < 10; k++) eject("ring", k / 10); });
    if (P.pelt) spread(P.pelt, () => pelt());
    for (const e of P.rear) spread(e, (k, n, how) => rear(how === "drift"));
    for (const [t0, t1, n, kinds] of P.bursts) { const ks = kinds.split(","); spread([t0, t1, n], (k) => { const kind = ks[k % ks.length]; K.moduleHit(kind); K.emit("burst", { kind }); }); } // her lines rupture behind the console: oil, coolant, hydraulic fluid sprayed over the glass
    if (P.breakup != null) {
      at(Math.max(0, P.breakup - 0.25), () => cluster(9)); // the fire is laid a few ticks early, unseen, so its first frames are painted ahead
      at(Math.max(0, P.breakup - 0.1), () => { A.pre = 0; }); // she ignites a beat before she comes apart: the pieces burst out of the fire
      at(P.breakup + 0.02, () => { for (let k = 0; k < P.wave; k++) rear(false, true); }); // and all of her behind us comes past
      for (let k = 0; k < 5; k++) at(P.breakup + 0.12 + k * (0.12 + rnd() * 0.1), () => boomOut(k % 2 ? "far" : k === 2 ? "tank" : null)); // her tanks going up
      at(P.breakup, () => breakup());
      if (P.after) spread(P.after, () => after());
    }
    at(P.dark, () => { if (A.darkAt != null) return; A.stage = "dark"; A.darkAt = A.f; K.emit("dark", {}); }); // reduced motion went dark at the breakup
    A.plan.sort((a, b) => a[0] - b[0]);
  }

  // ---------- the fire she goes up in: a cluster of blasts, its own for each death ----------
  function cluster(lead) {
    const x = A.x, y = A.y, s = A.sides, add = (rec, px, py, o) => inside(rec, px, py, { quiet: !(o.delay > 0), ...o, delay: (o.delay || 0) + lead });
    const core = (px, py, str, flav) => A.cores.push({ x: px, y: py, str, flav });
    if (A.kind === "core") { // twin reactor blasts, a ring of fuel and oil going up round them, her tanks last
      add("reactor", x, y - 10, { R: 64, flav: "reactor", delay: 0 }); core(x, y - 10, 2.2, "reactor");
      const x2 = x + (rnd() - 0.5) * 120, y2 = y - 50 - rnd() * 30; add("reactor", x2, y2, { R: 48, flav: "reactor", delay: 6 }); core(x2, y2, 1.6, "reactor");
      const n = 6 + ((rnd() * 3) | 0); for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + rnd() * 0.5, d = 90 + rnd() * 60; add(rnd() < 0.5 ? "fuel" : "burst", x + Math.cos(a) * d, y - 20 + Math.sin(a) * d * 0.7, { R: rnd() < 0.5 ? 32 : 48, flav: rnd() < 0.5 ? "fuel" : "oil", delay: 8 + rnd() * 22 }); }
      for (let k = 0; k < 3; k++) add("fuel", X0 + 40 + rnd() * (VW - 80), 40 + rnd() * 200, { R: 48, flav: "oil", delay: 40 + rnd() * 30 });
    } else if (A.kind === "chain") { // the fire walks in from her far side and meets us
      const ex = s > 0 ? X1 + 10 : X0 - 10, ey = y + (rnd() - 0.5) * 60;
      for (let k = 0; k < 5; k++) { const u = k / 4, px = ex + (x - ex) * u, py = ey + (y - ey) * u + (rnd() - 0.5) * 40; add(k % 2 ? "burst" : "fuel", px, py, { R: k < 2 ? 32 : 48, flav: rnd() < 0.5 ? "fuel" : "oil", delay: k * 4 }); core(px, py, 1 + u, "fuel");
        if (k < 4) add("string", px, py, { R: 16, flav: "oil", dir: Math.atan2(y - ey, x - ex), delay: k * 4 + 2 }); }
      add("burst", x, y, { R: 64, flav: "fuel", delay: 18 }); core(x, y, 2, "fuel");
    } else if (A.kind === "shear") { // she splits along a seam of fire; each half goes up on its own
      add("string", x, 10, { R: 16, flav: "fuel", dir: Math.PI / 2, delay: 0 }); add("string", x, 150, { R: 16, flav: "oil", dir: Math.PI / 2, delay: 3 });
      for (const side of [-1, 1]) { const px = x + side * (60 + rnd() * 30), py = y + (rnd() - 0.5) * 50; add("rupture", px, py, { R: 48, flav: side < 0 ? "oil" : "fuel", dir: side < 0 ? Math.PI : 0, delay: side < 0 ? 0 : 3 }); core(px, py, 1.4, "fuel");
        add("fuel", px + side * 20, py + 40, { R: 32, flav: "fuel", delay: 10 + rnd() * 12 }); }
      core(x, y, 0.8, "fuel");
    } else { // impact: one huge blast on the side she was hit, thrown across the screen away from it
      const away = s > 0 ? Math.PI : 0;
      add("rupture", x, y, { R: 64, flav: "fuel", dir: away, delay: 0 }); core(x, y, 2.2, "fuel");
      add("burst", x - s * 50, y - 40 + rnd() * 20, { R: 48, flav: "oil", delay: 3 }); add("burst", x - s * 40, y + 40 + rnd() * 20, { R: 48, flav: "fuel", delay: 7 });
      add("fuel", x - s * (110 + rnd() * 40), y + (rnd() - 0.5) * 80, { R: 32, flav: "oil", delay: 12 + rnd() * 10 });
    }
  }

  // ---------- debris: thrown by the blast nearest it, kicked by every later one ----------
  function kick(x, y, str, reach, flav, layer) {
    if (layer === "in" && A.pieces) for (const p of A.pieces) {
      const dx = p.x - x, dy = p.y - y, d = hyp(dx, dy) || 1; if (d > reach) continue;
      const k = str * (1 - d / reach) * (p.cls === "stay" ? 0.35 : 1) * 1.4;
      p.vx += (dx / d) * k; p.vy += (dy / d) * k; p.va += (rnd() - 0.5) * 0.03 * str; p.heat = Math.max(p.heat, 0.7); p.flav = flav;
    }
    if (A.own) for (const p of A.parts) {
      if (p.at) continue; const [sx, sy] = toScreen(p), dx = sx - x, dy = sy - y, d = hyp(dx, dy) || 1; if (d > reach) continue;
      const k = str * (1 - d / reach) * (p.cls === "stay" ? 0.3 : 0.8);
      p.vX += (dx / d) * k * p.z; p.vY += (dy / d) * k * p.z; p.va += (rnd() - 0.5) * 0.05 * str; p.burn = true; p.flav = flav;
    }
  }
  /** Which way a piece goes: flung far, tumbling off slowly, or staying in the wreck field round us. Big pieces stay more. */
  function debrisClass(big) {
    const [f, t, s] = A.P.debris, ws = s * (big ? 1.6 : 0.6), sum = f + t + ws, u = rnd() * sum;
    return u < ws ? (A.down ? "tumble" : "stay") : u < ws + t ? "tumble" : "fling"; // on the ground nothing hangs in the air
  }
  function after() { // something in the wreck goes up: a piece of the cockpit, one of her parts, or a tank we cannot see
    const ps = (A.pieces || []).filter((p) => p.x > X0 && p.x < X1 && p.y > 0 && p.y < H);
    const parts = A.own ? A.parts.filter((p) => !p.at && p.z < 4) : [];
    const recs = ["burst", "fuel", "pop", "burst", "string", "fuel"], rec = recs[(rnd() * recs.length) | 0];
    if (ps.length && (rnd() < 0.7 || !parts.length)) {
      const p = ps[(rnd() * ps.length) | 0], R = snapR(Math.max(16, Math.min(48, Math.sqrt(p.w * p.h) * 0.7)));
      const flav = p.flav === "reactor" && rnd() < 0.5 ? "reactor" : rnd() < 0.45 ? "oil" : "fuel";
      inside(flav === "reactor" ? "reactor" : rec, p.x, p.y, { R, flav });
      K.emit("explosion", { x: Math.round(p.x), y: Math.round(p.y), size: +(R / 24).toFixed(2), outside: false, recipe: rec, flavour: flav });
      if (rnd() < 0.4 && p.w > 12 && p.h > 12) split(p);
      return;
    }
    if (parts.length) { const p = parts[(rnd() * parts.length) | 0], [sx, sy] = toScreen(p), R = snapR(Math.max(8, Math.min(32, 28 / p.z)));
      kit.add(rec, sx, sy, { R, flav: rnd() < 0.5 ? "oil" : "fuel", layer: "out", seed: seed() });
      K.emit("explosion", { x: Math.round(sx), y: Math.round(sy), size: +(R / 24).toFixed(2), outside: true, recipe: rec, flavour: "fuel" }); return; }
    boomOut("far");
  }
  function split(p) { // a later blast breaks a piece in two
    if (p.pend) return; p.gone = true; const hw = p.w >> 1;
    for (const [x0, w] of [[0, hw], [hw, p.w - hw]]) {
      const c = K.canvasOf(w, p.h), cx = c.getContext("2d"); cx.drawImage(p.c, x0, 0, w, p.h, 0, 0, w, p.h);
      const g = K.canvasOf(w, p.h); g.getContext("2d").drawImage(p.g, x0, 0, w, p.h, 0, 0, w, p.h);
      const side = x0 ? 1 : -1, ca = Math.cos(p.a), sa = Math.sin(p.a), off = (side * w) / 2 * p.s;
      A.pieces.push({ ...p, gone: false, c, g, w, x: p.x + ca * off, y: p.y + sa * off, vx: p.vx + ca * side * (p.cls === "stay" ? 0.6 : 1.5), vy: p.vy + sa * side * (p.cls === "stay" ? 0.6 : 1.5), va: p.va + side * (p.cls === "stay" ? 0.01 : 0.03), cls: p.cls === "stay" ? "stay" : "tumble", drag: p.cls === "stay" ? 0.93 : 0.985, heat: 1 }); // a wreck-field piece breaks in two and both halves stay
    }
  }

  // ---------- outside ----------
  function boomOut(how, k, n) { // a blast on her hull, seen ahead of us
    let X, Y, z, rec, flav = rnd() < 0.35 ? "oil" : "fuel";
    if (how === "walk") { const u = k / Math.max(1, n - 1); z = 3.2 - u * 2.1; X = (rnd() - 0.5) * 160; Y = 120 + rnd() * 60; rec = rnd() < 0.35 ? "string" : "burst"; } // from her nose toward us
    else if (how === "side") { z = 1.1 + rnd() * 0.6; X = A.sides * (150 + rnd() * 120); Y = 20 + rnd() * 150; rec = rnd() < 0.5 ? "rupture" : "fuel"; }
    else if (how === "far") { z = 2.4 + rnd() * 1.4; X = (rnd() - 0.5) * 260; Y = 100 + rnd() * 80; rec = A.kind === "hulk" && rnd() < 0.5 ? "crackle" : rnd() < 0.5 ? "pop" : "burst"; if (rec === "crackle") flav = "electric"; }
    else if (how === "tank") { z = 1.3 + rnd() * 0.8; X = (rnd() - 0.5) * 280; Y = 110 + rnd() * 70; rec = "fuel"; }
    else { z = 1.2 + rnd() * 1.2; X = (rnd() - 0.5) * 300; Y = 120 + rnd() * 70; rec = rnd() < 0.4 ? "fuel" : "burst"; }
    if (A.kind === "core" && rnd() < 0.3) { rec = "reactor"; flav = "reactor"; }
    const size = (how === "tank" ? 1.6 : 0.8) + rnd() * 1.2, [sx, sy] = toScreen({ X, Y, z }), R = snapR(Math.max(8, Math.min(48, (22 * size * 1.4) / z)));
    if (A.own) kit.add(rec, sx, sy, { R, flav, layer: "out", seed: seed(), dir: Math.atan2(sy - VPY, sx - VPX) });
    if (how !== "far") { K.shake(Math.round(6 / z + 2) + (how === "tank" ? 4 : 0)); K.hurt(8); }
    K.emit("explosion", { x: Math.round(sx), y: Math.round(sy), size: +(size / z).toFixed(2), outside: true, recipe: rec, flavour: flav });
    if (how !== "far" && rnd() < 0.7) eject(how === "walk" || how === "tank" ? null : how);
  }
  function eject(how, u) { // one of her parts torn off and thrown out ahead
    const types = how === "slab" ? ["slab", "slab", "plate", "girder"] : ["plate", "plate", "girder", "bit", "bit", "pod", "dish", "plate"];
    let type = types[(rnd() * types.length) | 0], X, Y, z = 1;
    const m = K.mounts();
    if ((A.gunsGone || 0) < m.guns.length && how !== "drift" && rnd() < 0.3) { // each gun goes once: the one on the side she broke first
      const order = m.guns.map((g, k) => [g, k]).sort((a, b) => (Math.sign(b[0].x - VPX) === A.sides) - (Math.sign(a[0].x - VPX) === A.sides) || a[1] - b[1]);
      const g = order[A.gunsGone || 0][0]; A.gunsGone = (A.gunsGone || 0) + 1; type = "gun"; X = g.x - VPX; Y = g.y - VPY + 8; }
    if (!A.noseGone && type !== "gun" && how !== "drift" && rnd() < 0.2) { A.noseGone = true; type = "nose"; X = m.nose.x - VPX; Y = m.nose.y - VPY + 20; z = 1.4; }
    if (X == null) {
      if (how === "ring") { const a = Math.PI * (0.1 + 0.8 * u); X = -Math.cos(a) * 260; Y = 170 + Math.sin(a) * 30; }
      else if (how === "side") { X = A.sides * (220 + rnd() * 60); Y = 40 + rnd() * 160; }
      else { X = (rnd() - 0.5) * 420; Y = 175 + rnd() * 50; if (rnd() < 0.3) { X = (rnd() < 0.5 ? -1 : 1) * 240; Y = 60 + rnd() * 120; } }
    }
    if (!A.own) { const [sx, sy] = toScreen({ X, Y, z }); K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) }); return; } // the game throws it in its own world
    const cls = how === "drift" ? "stay" : type === "gun" || type === "nose" ? "fling" : debrisClass(type === "slab" || type === "girder" || type === "dish");
    const slow = cls === "stay" ? 0.14 : cls === "tumble" ? 0.45 : how === "slab" ? 0.55 : 1;
    const out = Math.sign(X) || 1;
    const p = { type, cls, spr: PARTS[type](K, A.pal, A.sr), X, Y, z, vX: (out * (0.5 + rnd() * 2.5) + (how === "side" ? -A.sides * 1.5 : 0)) * slow, vY: (-1.2 - rnd() * 2.4) * slow, vz: (0.025 + rnd() * 0.045) * slow * (cls === "stay" ? 0.3 : 1), a: rnd() * 6.28, va: (rnd() - 0.5) * 0.25 * (how === "slab" ? 0.4 : 1) * (cls === "stay" ? 0.25 : 1), burn: type === "pod" || rnd() < 0.5, life: 0,
      drag: cls === "stay" ? 0.965 : cls === "tumble" ? 0.99 : 1, flav: A.kind === "core" && rnd() < 0.4 ? "reactor" : rnd() < 0.5 ? "oil" : "fuel" };
    if (type === "gun" || type === "nose") { p.vY = -2 - rnd(); p.vz = 0.05; }
    A.parts.push(p);
    const [sx, sy] = toScreen(p); K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) });
  }
  function pelt() { // a piece of her thrown back at the glass
    const g = K.panes().filter((p) => !K.blown(p.i) && !K.failing(p.i)); if (!g.length) return;
    let tx = 0, ty = 0; for (let k = 0; k < 40; k++) { tx = X0 + 30 + rnd() * (VW - 60); ty = 20 + rnd() * 220; if (K.glassAt(tx, ty)) break; }
    const z = 2.6, big = rnd() < 0.5;
    if (!A.own) { K.hit(big ? "collision" : "chip", tx, ty); K.emit("pelt", { x: tx | 0, y: ty | 0, big }); return; } // no piece flies at us: only its mark on the glass
    A.parts.push({ type: big ? "plate" : "bit", spr: PARTS[big ? "plate" : "bit"](K, A.pal, A.sr), X: (tx - VPX) * 0.7, Y: (ty - VPY) * 0.7, z, vX: 0, vY: 0, vz: -0.05 - rnd() * 0.03, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.3, burn: rnd() < 0.5, life: 0, at: [tx, ty], big, flav: "fuel" });
  }
  function rear(drift, wave) { // a piece of her from behind the camera: close and huge at the edge, then away past us and shrinking ahead
    const type = REAR[(rnd() * REAR.length) | 0], a = rnd() * 6.28, sx = VPX + Math.cos(a) * (230 + rnd() * 80), sy = VPY + Math.sin(a) * (170 + rnd() * 60);
    if (!A.own) { K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) }); return; }
    const z = drift ? 0.7 + rnd() * 0.5 : 0.3 + rnd() * 0.35, k = drift ? 0.25 : wave ? 1.3 : 1;
    const p = { type, rear: true, cls: drift ? "stay" : "fling", spr: PARTS[type](K, A.pal, A.sr), X: (sx - VPX) * z, Y: (sy - VPY) * z, z, vX: Math.cos(a) * rnd() * 2 * k, vY: Math.sin(a) * rnd() * 2 * k, vz: (0.03 + rnd() * 0.06) * k, a: rnd() * 6.28, va: (rnd() - 0.5) * (drift ? 0.06 : 0.35), burn: !drift && rnd() < 0.7, life: 0, drag: 1, flav: type === "core" ? "reactor" : type === "tank" ? "oil" : "fuel" };
    A.parts.push(p); K.emit("eject", { part: type, x: onView(sx), y: Math.round(Math.max(0, Math.min(H, sy))) });
  }
  function stepOutside(broken) {
    for (const p of A.parts) {
      p.life++; p.X += p.vX; p.Y += p.vY; p.z += p.vz; p.a += p.va;
      if (p.drag !== 1) { p.vX *= p.drag; p.vY *= p.drag; p.va *= 0.995; if (p.cls === "stay") p.vz *= 0.99; }
      if (p.burn && p.z > 0.8 && p.life < 150) {
        if (rnd() < 0.3) A.bits.push({ X: p.X + (rnd() - 0.5) * 6 * p.z, Y: p.Y + (rnd() - 0.5) * 6 * p.z, z: p.z, vX: -p.vX * 0.2, vY: -p.vY * 0.2, vz: -p.vz * 0.3, life: 0, max: 14 + rnd() * 16, hot: true });
        if (p.life < 90 && rnd() < 0.07) { const [sx, sy] = toScreen(p); kit.puff(sx + (rnd() - 0.5) * 4, sy + (rnd() - 0.5) * 4, p.flav, -p.vX * 0.05 / p.z, -p.vY * 0.05 / p.z - 0.05, p.z < 1.5 ? 2 : 1, 30 + rnd() * 24, "out"); } // its trail, in the colour of what burns
      }
      if (p.at && p.z <= 0.72) { // it reaches the glass
        p.gone = true;
        if (!broken && K.glassAt(p.at[0], p.at[1])) { K.hit(p.big ? "collision" : "chip", p.at[0], p.at[1]); K.emit("pelt", { x: p.at[0] | 0, y: p.at[1] | 0, big: !!p.big }); }
      }
      if (p.z > 14 || p.z < 0.25) p.gone = true;
    }
    A.parts = A.parts.filter((p) => !p.gone);
    for (const b of A.bits) { b.life++; b.X += b.vX; b.Y += b.vY; b.z = Math.max(0.4, b.z + b.vz); b.vX *= 0.97; b.vY *= 0.97; }
    A.bits = A.bits.filter((b) => b.life < b.max);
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
    if (pass !== "front") kit.draw(vx, "out");
    for (const p of far) {
      const [sx, sy] = toScreen(p), s = Math.min(3, 1 / p.z) * (p.type === "bit" ? 2.5 : 2);
      vx.save(); vx.translate(Math.round(sx), Math.round(sy)); vx.rotate(Math.round(p.a * 8) / 8); vx.scale(s, s); vx.drawImage(p.spr, -(p.spr.width >> 1), -(p.spr.height >> 1)); vx.restore();
    }
    if (pass === "back") return;
    for (const b of A.bits) { const [sx, sy] = toScreen(b), t = b.life / b.max; vx.fillStyle = t < 0.3 ? "#fff3c0" : t < 0.6 ? "#ffa030" : "#a83a18"; const n = b.z < 1 ? 2 : 1; vx.fillRect(Math.round(sx), Math.round(sy), n, n);
      if (b.streak && t < 0.6) { const sp = Math.hypot(b.vX, b.vY) || 1; for (let q = 1; q < 4; q++) vx.fillRect(Math.round(sx - (b.vX / sp) * q * 2), Math.round(sy - (b.vY / sp) * q * 2), 1, 1); } } // hot streaks
  }

  // ---------- the break-up: the cockpit as it is this instant, cut into pieces that fly apart ----------
  // Where the cuts run depends only on the seed and the glass, not on the picture: it is worked out a few rows a frame
  // while she fails (cutRows), so the break-up frame only has to lift the pixels.
  function cutPlan() {
    // own, clear: one entry a view pixel, row by row from X0; sx, WY: box x
    const [cols, rows] = A.P.grid, cw = VW / cols, ch = H / rows, r = A.sr, N = cols * rows, sx = new Float32Array(N), sy = new Float32Array(N);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { sx[j * cols + i] = X0 + (i + 0.15 + r() * 0.7) * cw; sy[j * cols + i] = (j + 0.15 + r() * 0.7) * ch; }
    const ph = r() * 6.28;
    return { cols, rows, cw, ch, N, sx, sy, y: 0, own: new Int16Array(VW * H).fill(-1), clear: K.clearMask(),
      WX: Float32Array.from({ length: H }, (_, y) => 7 * Math.sin(y * 0.19 + ph)), WY: Float32Array.from({ length: VW }, (_, i) => 7 * Math.sin((X0 + i) * 0.17 + ph * 2)), J: Float32Array.from({ length: 64 }, (_, k) => 3 * Math.sin(k * 0.61 + ph)) };
  }
  function cutRows(n) {
    const C = A.cut; if (!C || C.y >= H) return;
    const { cols, rows, cw, ch, sx, sy, own, clear, WX, WY, J } = C;
    for (const y1 = Math.min(H, C.y + n); C.y < y1; C.y++) { const y = C.y;
      for (let x = X0, j = y * VW; x < X1; x++, j++) {
        if (clear[j]) continue; // the glass shatters on its own; it is not a piece of the cockpit
        // the cut lines wander (a smooth warp, stepped to whole pixels) so the pieces have torn, jagged edges but no speckle
        const wx = x + Math.round(WX[y] + J[(y + (x >> 4)) & 63]), wy = y + Math.round(WY[x - X0] + J[(x + (y >> 4) + 17) & 63]);
        const ci = Math.max(0, Math.min(cols - 1, ((wx - X0) / cw) | 0)), cj = Math.max(0, Math.min(rows - 1, (wy / ch) | 0));
        let best = -1, bd = Infinity;
        for (let b = Math.max(0, cj - 1); b <= Math.min(rows - 1, cj + 1); b++) for (let a = Math.max(0, ci - 1); a <= Math.min(cols - 1, ci + 1); a++) { const k = b * cols + a, dx = wx - sx[k], dy = wy - sy[k], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = k; } }
        own[j] = best;
      }
    }
  }
  function breakup() {
    if (K.calm()) { A.stage = "dark"; A.darkAt = A.f; A.skipBreak = true; K.emit("breakup", { pieces: 0 }); K.emit("dark", {}); return; }
    cutRows(H); // a quick death may not have finished the cuts
    const snap = A.snap || K.canvasOf(VW, H), sxc = snap.getContext("2d"); if (!A.snap) sxc.drawImage(K.canvas, 0, 0); // the cockpit before the fire was drawn over it
    const src = sxc.getImageData(0, 0, VW, H).data, { own, N } = A.cut, r = A.sr; // src and own run row by row from X0; box[] holds box x
    const box = new Int16Array(N * 4); for (let k = 0; k < N; k++) { box[k * 4] = X1; box[k * 4 + 1] = H; box[k * 4 + 2] = X0 - 1; box[k * 4 + 3] = -1; }
    for (let y = 0, j = 0; y < H; y++) for (let x = X0; x < X1; x++, j++) { const k = own[j]; if (k < 0 || src[j * 4 + 3] < 8) continue; const b = k * 4; if (x < box[b]) box[b] = x; if (y < box[b + 1]) box[b + 1] = y; if (x > box[b + 2]) box[b + 2] = x; if (y > box[b + 3]) box[b + 3] = y; }
    A.pieces = [];
    const sp = A.P.speed, made = new Array(N).fill(null);
    for (let k = 0; k < N; k++) { if (box[k * 4 + 3] < 0) continue; const w = box[k * 4 + 2] - box[k * 4] + 1, h = box[k * 4 + 3] - box[k * 4 + 1] + 1, c = K.canvasOf(w, h), cx = c.getContext("2d"), im = cx.createImageData(w, h), g = K.canvasOf(w, h), gx = g.getContext("2d"), gm = gx.createImageData(w, h);
      made[k] = { c, cx, im, d: im.data, g, gx, gm, gd: gm.data, n: 0 }; }
    for (let y = 0, j = 0; y < H; y++) for (let x = X0; x < X1; x++, j++) { // one pass over the picture lifts every piece and its hot torn edge
      const k = own[j]; if (k < 0 || src[j * 4 + 3] < 8) continue; const m = made[k], d = m.d; m.n++;
      const o = ((y - box[k * 4 + 1]) * (box[k * 4 + 2] - box[k * 4] + 1) + (x - box[k * 4])) * 4, edge = own[j - 1] !== k || own[j + 1] !== k || own[j - VW] !== k || own[j + VW] !== k;
      const t = edge ? 0.75 : own[j - 2] !== k || own[j + 2] !== k || own[j - 2 * VW] !== k || own[j + 2 * VW] !== k ? 0.25 : 0; // the torn metal goes dark; its glow is a layer of its own that cools
      d[o] = src[j * 4] + (60 - src[j * 4]) * t; d[o + 1] = src[j * 4 + 1] + (22 - src[j * 4 + 1]) * t; d[o + 2] = src[j * 4 + 2] + (14 - src[j * 4 + 2]) * t; d[o + 3] = 255;
      if (edge) { const gd = m.gd; gd[o] = 255; gd[o + 1] = 214; gd[o + 2] = 120; gd[o + 3] = 255; }
    }
    const lifted = [];
    for (let k = 0; k < N; k++) { const m = made[k]; if (!m || m.n < 12) continue; lifted.push(k); } // their pictures are written over the next frames, while the white-out hides them
    const sizes = lifted.map((k) => made[k].n).sort((a, b) => a - b), median = sizes[sizes.length >> 1] || 0;
    for (const k of lifted) {
      const m = made[k], x0 = box[k * 4], y0 = box[k * 4 + 1], w = box[k * 4 + 2] - x0 + 1, h = box[k * 4 + 3] - y0 + 1;
      const pcx = x0 + w / 2, pcy = y0 + h / 2;
      // the blast nearest it throws it: away from that core, as hard as that core is strong
      let c = A.cores[0] || { x: A.x, y: A.y, str: 1.5, flav: "fuel" }, cd = Infinity; for (const q of A.cores) { const d = hyp(pcx - q.x, pcy - q.y) / q.str; if (d < cd) { cd = d; c = q; } }
      let dx = pcx - c.x, dy = pcy - c.y, l = Math.hypot(dx, dy);
      if (l < 12) { const a = r() * 6.28; dx = Math.cos(a); dy = Math.sin(a); l = 1; } // right on the blast: any way out
      const ux = dx / l + (r() - 0.5) * 0.35, uy = dy / l + (r() - 0.5) * 0.35, ul = Math.hypot(ux, uy), near = 1.5 - Math.min(1, l / 300) * 0.5, cls = debrisClass(m.n > median), str = Math.min(1.4, 0.6 + c.str * 0.35);
      const v = cls === "stay" ? 0.5 + r() * 0.8 : cls === "tumble" ? sp * (0.35 + r() * 0.35) * near * str : sp * (0.9 + r() * 0.6) * near * str;
      const push = cls === "fling" ? 0.08 + sp * 0.04 + r() * 0.08 : 0, drag = cls === "stay" ? 0.93 : cls === "tumble" ? 0.985 : 1;
      const keep = cls === "stay" ? 0.08 + r() * 0.15 : 0; // a wreck-field piece never quite stops: it keeps drifting
      A.pieces.push({ c: m.c, g: m.g, pend: m, x: pcx, y: pcy, w, h, ux: ux / ul, uy: uy / ul, vx: (ux / ul) * v, vy: (uy / ul) * v, push, drag, keep, cls, age: 0, heat: 1, flav: c.flav, a: 0,
        va: (r() - 0.5) * (cls === "stay" ? 0.02 : cls === "tumble" ? 0.05 + sp * 0.02 : 0.1 + sp * 0.04), s: 1, vs: cls === "stay" ? 0.0006 : A.P.grow * (cls === "tumble" ? 0.4 : 1) * (0.6 + r() * 0.8) });
    }
    // the wreck field always has its share, the biggest pieces first: they hang round us as a dead ship hangs where she died
    const want = A.down ? 0 : Math.max(1, Math.round(A.pieces.length * A.P.debris[2] * 0.6));
    if (want) for (const p of A.pieces.slice().sort((a, b) => b.w * b.h - a.w * a.h)) { if (A.pieces.filter((q) => q.cls === "stay").length >= want) break; if (p.cls === "stay") continue;
      const v = 0.5 + r() * 0.8; Object.assign(p, { cls: "stay", vx: p.ux * v, vy: p.uy * v, push: 0, drag: 0.93, keep: 0.08 + r() * 0.15, va: (r() - 0.5) * 0.02, vs: 0.0006 }); }
    for (let k = 0; k < 220; k++) { const gx = X0 + 20 + r() * (VW - 40), gy = 10 + r() * 250; if (!K.glassAt(gx, gy)) continue; const dx = gx - A.x, dy = gy - A.y, l = Math.hypot(dx, dy) || 1; A.glass ||= []; A.glass.push({ x: gx, y: gy, vx: (dx / l) * (1 + r() * 3), vy: (dy / l) * (1 + r() * 3), life: 0, max: 30 + r() * 50 }); }
    for (let k = 0; k < 170; k++) { const a = r() * 6.28, v = 3 + r() * 8; A.bits.push({ X: (A.x - VPX) * 0.9, Y: (A.y - VPY) * 0.9, z: 0.9, vX: Math.cos(a) * v, vY: Math.sin(a) * v, vz: 0, life: 0, max: 18 + r() * 30, hot: true, streak: true }); } // a spray of white-hot metal
    A.stage = "breakup"; A.white = A.kind === "core" ? 8 : 6; A.flash = 0; A.quake = 16;
    K.emit("breakup", { pieces: A.pieces.length });
    const main = A.cores[0] || { flav: "fuel" };
    K.emit("explosion", { x: A.x, y: A.y, size: 3, outside: false, recipe: A.kind === "core" ? "reactor" : A.kind === "impact" ? "rupture" : "burst", flavour: main.flav });
  }
  function stepPieces() {
    let put = A.white > 1 ? Math.ceil(A.pieces.length / Math.max(1, A.white - 1)) : A.pieces.length; // the pictures of the pieces, a share a frame under the white-out
    for (const p of A.pieces) if (p.pend && put-- > 0) { p.pend.cx.putImageData(p.pend.im, 0, 0); p.pend.gx.putImageData(p.pend.gm, 0, 0); p.pend = null; }
    const fall = A.down ? A.down() || [0, 1] : null; // on the ground: gravity takes every piece toward it
    for (const p of A.pieces) {
      p.age++;
      if (!fall || p.age < 30) { p.vx += p.ux * p.push; p.vy += p.uy * p.push; } /* on the ground a piece is thrown, then only falls */ if (fall) { p.vx += fall[0] * GRAVITY; p.vy += fall[1] * GRAVITY; }
      if (p.drag !== 1) { const s = hyp(p.vx, p.vy); if (s > p.keep) { const f = Math.max(p.drag, p.keep / s); p.vx *= f; p.vy *= f; } p.va *= p.cls === "stay" ? 0.99 : 0.998; }
      p.x += p.vx; p.y += p.vy; p.a += p.va; p.s = Math.min(2.6, p.s + p.vs);
      if (p.heat > 0) p.heat = Math.max(0, p.heat - 0.011);
      if (p.heat > 0.3 && rnd() < 0.18 * p.heat) kit.puff(p.x + (rnd() - 0.5) * p.w * 0.4, p.y + (rnd() - 0.5) * p.h * 0.4, p.flav, -p.vx * 0.15, -p.vy * 0.15 - 0.05, rnd() < 0.5 ? 1 : 2, 28 + rnd() * 30, "in"); // it trails smoke of what burns
      if (p.heat > 0.4 && rnd() < 0.1) A.bits.push({ X: (p.x - VPX) * 0.9, Y: (p.y - VPY) * 0.9, z: 0.9, vX: p.vx * 0.3, vY: p.vy * 0.3, vz: 0, life: 0, max: 20 + rnd() * 20, hot: true });
    }
    A.pieces = A.pieces.filter((p) => !p.gone && p.x > X0 - p.w * p.s && p.x < X1 + p.w * p.s && p.y > -p.h * p.s && p.y < H + p.h * p.s);
  }
  function drawBroken() {
    vx.imageSmoothingEnabled = false;
    if (A.quake > 0.5 && !K.calm()) { base(Math.round((rnd() - 0.5) * A.quake), Math.round((rnd() - 0.5) * A.quake)); A.quake *= 0.9; }
    drawOutside("back");
    kit.draw(vx, "in", "old"); // the fire that has burned a while, and all the smoke, behind the wreckage
    for (const p of A.pieces) {
      if (p.pend) continue; // not written yet: it is under the white-out
      vx.save(); vx.translate(Math.round(p.x), Math.round(p.y)); vx.rotate(p.a); vx.scale(p.s, p.s); vx.drawImage(p.c, -p.w / 2, -p.h / 2);
      const lv = Math.ceil(p.heat * 4) / 4; if (lv > 0) { vx.globalAlpha = lv; vx.drawImage(p.g, -p.w / 2, -p.h / 2); vx.globalAlpha = 1; } // the torn edge cools: white, orange, dark
      vx.restore();
    }
    const gfall = A.down ? A.down() || [0, 1] : null; for (const g of A.glass || []) { g.life++; if (gfall) { g.vx += gfall[0] * GRAVITY * 0.6; g.vy += gfall[1] * GRAVITY * 0.6; } g.x += g.vx; g.y += g.vy; vx.fillStyle = g.life % 4 < 2 ? "#eef4ff" : "#9fb2d8"; vx.fillRect(Math.round(g.x), Math.round(g.y), 1, 1); }
    if (A.glass) A.glass = A.glass.filter((g) => g.life < g.max);
    kit.draw(vx, "in", "young"); // fresh blasts burst over the pieces
    drawOutside("front"); // her parts from behind us, close and huge, in front of everything
    base();
  }

  // ---------- the fade ----------
  function drawFade() {
    if (A.stage !== "dark" && A.stage !== "gone") return;
    const u = Math.min(1, (A.f - A.darkAt) / S60(A.P.darkLen));
    let lv = Math.round(16 * u * u * (3 - 2 * u));
    if (lv < 16 && lv > 3 && rnd() < 0.12) lv = Math.max(0, lv - 4); // the last lights stutter
    base();
    if (lv >= 16) { vx.fillStyle = "#000"; vx.fillRect(X0, 0, VW, H); }
    else if (lv > 0) { vx.fillStyle = vx.createPattern(tiles[lv], "repeat"); vx.fillRect(X0, 0, VW, H); }
    A.fadeLv = lv;
    if (u >= 1 && A.stage === "dark") { A.stage = "gone"; K.emit("gone", { kind: A.kind }); }
  }
  // The blinding flash: it builds over the beat before she comes apart, holds solid white while she does (the cockpit turns
  // to wreckage behind it), then falls away through an orange afterglow.
  function drawFlash() {
    if (K.calm()) return;
    let a = 0, c = "255,254,246";
    if (A.pre != null && !A.pieces) a = Math.min(0.85, 0.2 + A.pre * 0.13); // building
    else if (A.white > 0) { a = 1; if (--A.white === 0) A.flash = A.P.flash; }
    else if (A.flash > 0) { a = Math.min(1, A.flash); if (A.flash < 0.55) c = "255,190,110"; A.flash -= 0.06; }
    if (a <= 0) return;
    base(); vx.fillStyle = `rgba(${c},${a})`; vx.fillRect(X0, 0, VW, H);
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
      kit.warm(WARM_BUDGET);
      if (A.P.breakup != null && !A.pieces) cutRows(24);
      while (A.plan.length && A.plan[0][0] <= A.f) A.plan.shift()[1]();
      if (A.P.roll && A.own) { A.vroll += A.P.roll * (A.kind === "hulk" ? 0.02 : 0.06) * A.sides; A.vroll = Math.max(-A.P.roll * 3, Math.min(A.P.roll * 3, A.vroll)); A.roll += A.vroll; }
      if (A.stage === "meltdown" && A.f % 9 === 0) K.shake(A.kind === "hulk" ? 2 : Math.min(14, 3 + A.f / 12));
      kit.step();
      if (A.pieces) stepPieces();
      stepOutside(!!A.pieces);
    },
    drawOutside() { if (A) drawOutside(); },
    /** After the break-up the cockpit is gone: space (or nothing), her parts, the fire, the flying pieces and the wreck field. */
    drawBroken() { if (!A) return; drawBroken(); },
    /** Over the whole cockpit: the blasts inside it (until the break-up), the flash, the fade. */
    drawTop() {
      if (!A) return;
      if (!A.pieces) {
        if (A.pre != null) { if (!A.snap) A.snap = K.canvasOf(VW, H); const c = A.snap.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, VW, H); c.drawImage(K.canvas, 0, 0); A.pre++; } // the cockpit as it is, before the fire is drawn over it
        base(); vx.imageSmoothingEnabled = false; kit.draw(vx, "in");
      }
      drawFlash(); drawFade();
    },
    get state() { return A && { kind: A.kind, outside: A.own, stage: A.stage, seconds: +(A.f / 60).toFixed(2), parts: A.parts.length, pieces: A.pieces ? A.pieces.length : 0, blasts: kit.count, smoke: kit.smoke, fade: A.fadeLv / 16 }; },
    clear() { A = null; kit.clear(); },
    /** Test access. */
    get _parts() { return A ? A.parts : []; }, get _pieces() { return A ? A.pieces : null; }, get _blasts() { return kit.list; },
  };
}
