// The cockpit engine: a 400x300 pixel cockpit that takes damage and runs its instruments.
// One createCockpit() call = one cockpit with all its own state. No DOM besides canvases, no game code:
// the host feeds it hits and numbers, calls update(dt), and draws cockpit.canvas wherever it likes.
// A wide cockpit (width > 400) keeps the 400x300 box in the middle of its canvas: every x the engine and the host use is
// a box x, so the box keeps its numbers; the wings are x < 0 and x >= 400. Pixel buffers cover the whole view and are
// indexed through at() / xOf() / yOf(); the canvas carries a base translate of OX so drawing calls take box x as they are.
import { W, H, mulberry, BAYER, clamp01, hyp, snapWidth, viewOf, MAX_W } from "./util.js";
import { MODULES, CONDITIONS, SHIPS, WEAPONS, SYSTEMS, TAKES, GLASS_LOOK, OILC, STEEL, WIRE, MARK_VARIANTS, FLUID_VARIANTS, FUELS, MODULE_FUEL, COOLANT, HYD, KIT_STYLE } from "./data.js";
import { SHIP_DATA } from "./assets.js";
import { GLASS_GRADES } from "./universe.mjs";
import { createKit } from "./kit.js";
import { wrapOf, dashFor, cabinOf } from "./wrap.js";
import { damageScale, COCKPIT_SIZES } from "./sizes.js";
import { createExtras } from "./extras.js";
import { createAnnihilation } from "./annihilate.js";
import { createArmMarks } from "./armmarks.js";
import { createBlasts, snapR } from "./blast.js";

const FRAME_MS = 1000 / 60, GLOW_FRAMES = 150; // laser glow lasts 2.5 s
/** Heavy hits blast with the explosion kit: at most this many at once, one every HB_GAP frames (a burst of fire is not a hail). */
const HB_MAX = 6, HB_GAP = 8;
/** Which kit fireball a heavy hit makes: by what hit and where (glass = just outside it, "out"; frame or console = "in"). */
const HIT_BLAST = { missile: { recipe: "burst", R: 24, out: ["burst", 32] }, collision: { recipe: "crackle", R: 16, out: ["pop", 16] }, flak: { recipe: "pop", R: 8, out: ["pop", 12], flav: "oil" } };
/** An EMP: how many frames the lights are out (they come back through the quick boot), and how long its ring runs. */
const EMP_FRAMES = 84, WAVE_FRAMES = 30;
const MODULE_BLAST = { engine: "oil", reactor: "reactor", hydraulics: "chemical" };
const MAX_DROPS = 6; // hanging wire bundles at once
/** A destroyed instrument keeps the holes of this many later hits; past that a hit only sparks (its housing is full of them). */
const MAX_AGAIN = 48;
/** The console's own hole pixels are packed (one per pixel, its last colour) once there are more than this. */
const CONFX_PACK = 6000;
/** Is k a key of that table itself (not "constructor", "__proto__" or another name every object inherits)? */
const own = (t, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(t, k);
/** v as a finite number, or d. */
const num = (v, d = 0) => (v !== null && v !== "" && typeof v !== "boolean" && Number.isFinite(+v) ? +v : d);

/** The browser's canvases and images. Node hosts pass their own (node-canvas has the same shape). */
function browserEnv() {
  return {
    createCanvas: (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; },
    createImageData: (w, h) => new ImageData(w, h),
    loadImage: (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }),
  };
}

// The wide glass map of a ship (720 x 300, the box in its middle), decoded once.
const WIDE_MAPS = new Map();
function wideMap(d) { // d: a cockpit's glass maps (SHIP_DATA's entry)
  let m = WIDE_MAPS.get(d); if (m) return m;
  m = new Int8Array(MAX_W * H); let i = 0;
  for (const run of d.wide.rle.split(",")) { const [v, n] = run.split(":").map(Number); m.fill(v, i, i + n); i += n; }
  WIDE_MAPS.set(d, m); return m;
}
// The panes a view vw wide shows, by their number in the wide map (the box's always, first): index = the pane's number there.
function idsAt(d, vw, shut) {
  if (vw === W || !d.wide || shut) return d.panes.map((_, p) => p); // shut wings: the box's panes only
  const m = wideMap(d), c0 = (MAX_W - vw) / 2, seen = new Set();
  for (let y = 0; y < H; y++) for (let x = c0; x < c0 + vw; x++) { const q = m[y * MAX_W + x]; if (q >= 0) seen.add(q); }
  return [...seen].sort((a, b) => a - b);
}

/**
 * Make a cockpit.
 * @param {object} [o]
 * @param {string} [o.ship="cockpit1"] which cockpit art and style
 * @param {number} [o.seed] seed for every random choice (same seed + same calls = same pixels)
 * @param {number} [o.width=400] the view's width at 300 tall, 400 (4:3) to 720, in steps of 8 (others are rounded):
 *   the box stays in the middle and the cockpit carries on left and right of it. Fixed for the cockpit's life.
 * @param {"open"|"shut"} [o.wings="open"] "shut": armour shutters closed over every pane outside the box, so a wide
 *   cockpit asks the game to draw its world no wider than the 4:3 box
 * @param {"box"|"wrap"} [o.layout="box"] "wrap": the cabin wraps round you and the instruments stand across the whole view,
 *   the car, and a cockpit of the host's own, come as they do in the box
 * @param {HTMLCanvasElement} [o.canvas] draw into this canvas (width x 300) instead of a new one
 * @param {"space"|"transparent"} [o.background="transparent"] "space" draws a placeholder starfield behind the glass
 * @param {boolean} [o.ownHull=false] hits lower the hull by themselves (the lab); otherwise the host sets the hull
 * @param {Object<string,string|null>} [o.modules] module type -> condition; omitted = every module fitted and new
 * @param {object} [o.screens] { radar, target, ownship, weapons }(ctx, w, h, info): the game draws its own screen pictures
 * @param {object} [o.images] { [ship]: { on, off } } already-loaded images to use instead of the embedded art
 * @param {object} [o.env] { createCanvas, createImageData, loadImage } for hosts without a DOM
 * @param {string} [o.grade] how strong her glass is, a GLASS_GRADES key ("plain", "laminated", "armoured", "bulletproof");
 *   left out, each ship has the grade the shared list gives her
 * @param {Object<string,string>} [o.damageSize] draw a ship's damage as on another size of cockpit: { cockpit4: "light" };
 *   left out, by her own size (COCKPIT_SIZES)
 * @param {boolean} [o.foot=true] false leaves off the console's foot strip, for a game's own keys along the bottom
 */
export function createCockpit(o = {}) {
  const env = o.env || browserEnv();
  const { VW, OX, X0, X1 } = viewOf(snapWidth(o.width)); // VW: the view's width; the box sits from OX on the canvas; the view runs X0..X1 in box x
  const SHUTTERS = VW !== W && o.wings === "shut"; let shutMask = null; // shut wings: the glass outside the box, under shutters
  const canvasOf = (w = VW, h = H) => env.createCanvas(w, h);
  const imageData = (w = VW, h = H) => env.createImageData(w, h);
  const at = (x, y) => y * VW + x + OX, xOf = (j) => j % VW - OX, yOf = (j) => (j / VW) | 0; // a whole-view buffer's index for box (x, y), and back
  const view = o.canvas || canvasOf(), vx = view.getContext("2d"); vx.imageSmoothingEnabled = false;
  const base = (x = 0, y = 0) => vx.setTransform(1, 0, 0, 1, x + OX, y); // the box's origin on the canvas, plus a shake
  let rs = (o.seed ?? Math.random() * 2 ** 31) | 0; // the same generator as mulberry, its state kept where save() can read it
  const rnd = () => { rs = (rs + 0x6d2b79f5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const listeners = Object.create(null); const emit = (ev, d) => { for (const f of listeners[ev] || []) f(d); };
  const ownHull = !!o.ownHull, background = o.background || "transparent";
  const ownFires = o.ownFires !== false; // false: the host owns fires (fire() / extinguish()); the engine never starts one itself
  let calm = o.motion === "reduced"; // reduced motion: no kick, no edge flash, no shake
  let screens = o.screens || {}, R = {}; // R: readings from the host
  const PF = { cache: true, lighting: true, stats: false }; // setPerf(): the kept pictures, the cabin light, the timing of each frame
  const ext = { energy: 1, power: true };
  const WRAP = o.layout === "wrap"; let wrapped = null; // the ship's wrapped dash, when that is what is shown
  const wrapFor = (k) => (WRAP && !(o.images && o.images[k]) ? wrapOf(k) : null);
  let KB = null; // KB: the built kit (housing pictures, slots, controls): modules in slots round the cockpit
  const kit = createKit(env, o.labels || {}, { foot: o.foot !== false });
  // every live effect is plotted on the same whole-pixel grid as the art
  const px = (x, y, c) => { vx.fillStyle = c; vx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const chunkG = new Uint8Array(40 * 40), chunkX = new Float64Array(8), chunkY = new Float64Array(8);
  function chunk(p) { // a piece of a blown pane tumbling out into space: a flat plate of glass, lit on the edge facing the light, smaller as it goes
    const sc = p.s * (1 - 0.8 * (p.life / p.max)), nv = p.shape.length, vxs = nv <= 8 ? chunkX : new Float64Array(nv), vys = nv <= 8 ? chunkY : new Float64Array(nv);
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity; // the plate's box: outside it nothing is glass, so no test
    for (let v = 0; v < nv; v++) { const a = p.shape[v][0], r = p.shape[v][1], X = vxs[v] = p.x + Math.cos(a + p.a) * r * sc, Y = vys[v] = p.y + Math.sin(a + p.a) * r * sc; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    const e = Math.ceil(sc) + 1, N = 2 * e + 3, x0 = Math.round(p.x), y0 = Math.round(p.y), flat = Math.abs(Math.cos(p.a * 1.7)), sa = Math.sin(p.a), ca = Math.cos(p.a); // turning edge on, a plate is a sliver
    const g = N * N <= chunkG.length ? chunkG : new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const di = i - e - 1, dj = j - e - 1; let c = false;
      const x = x0 + di + 0.5, y = y0 + dj + 0.5;
      if (x >= bx0 && x <= bx1 && y >= by0 && y <= by1 && (flat >= 0.25 || Math.abs(di * sa - dj * ca) <= 0.8)) { for (let a = 0, b = nv - 1; a < nv; b = a++) { const xi = vxs[a], yi = vys[a], xj = vxs[b], yj = vys[b]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } }
      g[j * N + i] = c ? 1 : 0; }
    // the body under its own alpha, then the dark edge, then the lit one: three passes, as each has its colour
    const pass = (which, col) => { let set = false; for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!g[k]) continue; const w = !g[k - 1] || !g[k - N] ? 2 : !g[k + 1] || !g[k + N] ? 1 : 0; if (w !== which) continue; if (!set) { vx.fillStyle = col; set = true; } vx.fillRect(x0 + i - e - 1, y0 + j - e - 1, 1, 1); } };
    vx.globalAlpha = 0.45 + 0.35 * flat; pass(0, "#a8c0e4"); vx.globalAlpha = 1; pass(1, "#4a5a7a"); pass(2, "#eef4ff");
    if ((p.life + p.g) % 24 < 3) px(x0, y0, "#ffffff"); // it catches the light as it turns
  }

  /** Many pixels [x, y, d] in a few colours: of(x, y, d) says which of cs (-1: none). One colour after the other, as a change of colour is what costs. */
  function dots(list, cs, of) {
    const by = cs.map(() => []); for (const [x, y, d] of list) { const k = of(x, y, d); if (k >= 0) by[k].push(Math.round(x), Math.round(y)); }
    by.forEach((b, k) => { if (!b.length) return; vx.fillStyle = cs[k]; for (let i = 0; i < b.length; i += 2) vx.fillRect(b[i], b[i + 1], 1, 1); });
  }
  function line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) px(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c); }

  // ---------- the cockpit: art, glass map, distance from each glass pixel to the frame ----------
  let ck, pane, din, paneInfo, paneList, frameList, viewIds, imgOn = null, imgOff = null, imgOut = null, frontOn = null, frontOff = null, carArt = null, ready = Promise.resolve(); // front: a cockpit's own dash and fittings (the car), where a ship's kit goes // viewIds[p]: pane p's number in the wide map
  // The art comes larger than the cockpit. Sampling it down is the same picture every time, so it is done once a ship.
  let artOn = null, artOff = null, artOut = null; // artOut: what a cockpit shows through its glass of its own (the car's hood), under the glass marks
  // Wide, the art is the ship's wide art (720 across, the box in its middle) cut to the view; art that is only the box's
  // (a host's own 4:3 pictures) gets plain hull plate beside it.
  const sized = (img) => {
    if (VW === W && img.width === W && img.height === H) return img;
    const c = canvasOf(), x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    if (VW === W) { x.drawImage(img, 0, 0, W, H); return c; }
    if (img.width * H === img.height * MAX_W) { x.drawImage(img, (VW - MAX_W) / 2, 0, MAX_W, H); if (shutMask) shutters(x); return c; }
    x.fillStyle = (KIT_STYLE[ck] || KIT_STYLE.cockpit6).H[3]; x.fillRect(0, 0, OX, H); x.fillRect(OX + W, 0, OX, H); x.drawImage(img, OX, 0, W, H); return c;
  };
  // Armour shutters over the wing glass: slats in the ship's hull ramp, a lit edge and a shadow line on each
  const shutters = (x) => {
    const id = x.getImageData(0, 0, VW, H), d = id.data, R = (KIT_STYLE[ck] || KIT_STYLE.cockpit6).H.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
    for (let j = 0; j < VW * H; j++) { if (!shutMask[j]) continue; const y = yOf(j), r = y % 7, c = r === 0 ? R[0] : r === 1 ? R[5] : r < 4 ? R[3] : (BAYER[y & 3][j & 3] < 8 ? R[2] : R[3]);
      d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
  };
  const setArt = (on, off, out) => { rawArt = [on, off, out]; artOn = edged(on, true); artOff = edged(off, false); const thick = GLASS_LOOK[grade].edge.length > 0; imgOn = thick && VW === W ? artOn : on; imgOff = thick && VW === W ? artOff : off; imgOut = out || null; artOut = out ? sized(out) : null; };
  /** The art onto a context at x (box x on the view, 0 on a view-sized scratch canvas). Kept pictures off, the 4:3 art is sampled down every time. */
  const art = (c, on, x) => { if (PF.cache || VW !== W) c.drawImage(on ? artOn : artOff, x, 0); else c.drawImage(on ? imgOn : imgOff, 0, 0, W, H); };
  const outArt = (c, x) => { if (PF.cache || VW !== W) c.drawImage(artOut, x, 0); else c.drawImage(imgOut, 0, 0, W, H); };
  // ---------- what her glass is made of (GLASS_GRADES), and how thick it looks ----------
  let grade = "laminated", gradeSet = null, GR = GLASS_GRADES.laminated, rawArt = null; // gradeSet: the grade the host asked for, over the ship's own; rawArt: the art as it came
  const askGrade = (g) => { if (g != null && !own(GLASS_GRADES, g)) throw new Error("cockpit-gen: no grade of glass " + g); gradeSet = g ?? null; };
  const setGrade = () => { const g = gradeSet || (SHIPS[ck] && SHIPS[ck].grade); grade = own(GLASS_GRADES, g) ? g : "laminated"; GR = GLASS_GRADES[grade]; };
  askGrade(o.grade);
  const damageSize = { ...o.damageSize }; for (const k of Object.keys(damageSize)) if (!own(COCKPIT_SIZES, damageSize[k])) throw new Error("cockpit-gen: no size of cockpit " + damageSize[k]);
  /** The edge of thick glass, where it goes into its frame: a line a layer, painted into the art once, so a blown pane takes its edge with it. */
  const edged = (img, lit) => { const q = lit ? 1 : 0.4; // the cabin light is what shows it: dim with the power off
    const E = GLASS_LOOK[grade], c0 = img && sized(img); if (!img || (!E.edge.length && !E.tint)) return c0;
    const c = canvasOf(), x = c.getContext("2d"); x.imageSmoothingEnabled = false; const id = imageData(), d = id.data; let ink = false;
    for (const l of paneList) { let deep = 0; for (const j of l) if (din[j] > deep) deep = din[j]; const n = Math.min(E.edge.length, Math.floor(deep / 3)); // a narrow pane shows fewer layers: it stays glass
      for (const j of l) { const e = din[j] <= n ? E.edge[din[j] - 1] : E.tint; if (!e) continue; d[j * 4] = e[0] * q; d[j * 4 + 1] = e[1] * q; d[j * 4 + 2] = e[2] * q; d[j * 4 + 3] = e[3]; ink = true; } }
    if (!ink) return c0;
    x.putImageData(id, 0, 0); x.drawImage(c0, 0, 0); return c; }; // under the art: her glare streaks and what stands before the glass stay on top
  let frame = 0, onA = 1, flick = 0, acc = 0, zap = 0, dark = 0, waves = []; // zap: frames an arc still has the lights stuttering; dark: frames an EMP still has them out; waves: its rings
  // a picture with each colour of a map changed for its other (a side's paint over her maker's), and the box cut from the middle of a wide one
  const repainted = (img, map) => { const c = env.createCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const id = x.getImageData(0, 0, img.width, img.height), d = id.data;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] !== 255) continue; const to = map.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); if (to != null) { d[i] = to >> 16; d[i + 1] = (to >> 8) & 255; d[i + 2] = to & 255; } }
    x.putImageData(id, 0, 0); return c; };
  const middle = (img) => { const c = env.createCanvas(W, H), x = c.getContext("2d"); x.drawImage(img, (img.width - W) / 2, 0, W, H, 0, 0, W, H); return c; };
  function loadShip(k) {
    if (!own(SHIP_DATA, k)) throw new Error("cockpit-gen: unknown ship " + k);
    const was = ck; ck = k; wrapped = wrapFor(k); const cabin = cabinOf(k, wrapped), d = cabin.data, given = o.images && o.images[k], wide = VW !== W && d.wide && (!given || given.wide);
    pane = new Int8Array(VW * H);
    if (wide) { // the wide map cut to the view; the panes in view numbered in order, so the box's keep theirs
      const full = wideMap(d); viewIds = idsAt(d, VW, SHUTTERS); const to = new Int8Array(128).fill(-1); viewIds.forEach((q, p) => (to[q] = p));
      const c0 = (MAX_W - VW) / 2; shutMask = SHUTTERS ? new Uint8Array(VW * H) : null;
      for (let y = 0; y < H; y++) for (let x = 0; x < VW; x++) { const q = full[y * MAX_W + c0 + x], j = y * VW + x;
        if (shutMask && q >= 0 && (x < OX || x >= OX + W)) { shutMask[j] = 1; pane[j] = -1; } else pane[j] = q < 0 ? -1 : to[q]; }
    } else {
      const box = VW === W ? pane : new Int8Array(W * H); let i = 0;
      for (const run of d.rle.split(",")) { const [v, n] = run.split(":").map(Number); box.fill(v, i, i + n); i += n; }
      if (box !== pane) { pane.fill(-1); for (let y = 0; y < H; y++) pane.set(box.subarray(y * W, y * W + W), at(0, y)); } // no wide map: the wings are frame
      viewIds = d.panes.map((_, p) => p); shutMask = null;
    }
    setGrade(); DZ = own(damageSize, k) ? COCKPIT_SIZES[damageSize[k]].damage : damageScale(k); T = null; paneList = viewIds.map(() => []); frameList = []; shardsOf = []; shardAhead = null;
    for (let j = 0; j < VW * H; j++) (pane[j] >= 0 ? paneList[pane[j]] : frameList).push(j);
    paneInfo = wide ? paneList.map((l) => { let sx = 0, sy = 0; for (const j of l) { sx += xOf(j); sy += yOf(j); } return { cx: Math.round(sx / l.length), cy: Math.round(sy / l.length), area: l.length }; }) : d.panes; // centres of what shows
    // multi-source BFS: how deep each pixel sits from the glass/frame boundary (capped)
    din = new Uint8Array(VW * H).fill(255); const q = [];
    for (const j of frameList) { din[j] = 0; q.push(j); }
    for (let h = 0; h < q.length; h++) { const j = q[h], x = xOf(j), y = yOf(j), nd = din[j] + 1; if (nd > 40) continue;
      for (const k2 of [x > X0 ? j - 1 : -1, x < X1 - 1 ? j + 1 : -1, y > 0 ? j - VW : -1, y < H - 1 ? j + VW : -1]) if (k2 >= 0 && din[k2] > nd) { din[k2] = nd; q.push(k2); } }
    const A = given || cabin.art, crop = !wide && !A.on && !!A.wide, src = wide || crop ? A.wide : A, front = A.front || null; // crop: a ship that comes as her wide art alone, the box its middle
    frontOn = frontOff = carArt = null; // carArt: the car's live parts (frames and lid), drawn by the kit
    if (given) { setArt(src.on, src.off, src.out); if (front) { frontOn = front.on; frontOff = front.off; carArt = front.live ? { live: front.live, lid: front.lid } : null; } ready = Promise.resolve(); }
    else { setArt(null, null); const im = (u) => (u ? env.loadImage(u) : null);
      ready = Promise.all([src.on, src.off, src.out, front && front.on, front && front.off, front && front.live && front.live.on, front && front.live && front.live.off, front && front.lid && front.lid.on, front && front.lid && front.lid.off].map(im))
        .then(([a, b, c, f0, f1, l0, l1, d0, d1]) => { if (ck === k) { if (A.repaint) { a = repainted(a, A.repaint.on); b = repainted(b, A.repaint.off); } if (crop) { a = middle(a); b = middle(b); c = c && middle(c); } setArt(a, b, c); frontOn = f0; frontOff = f1; carArt = l0 ? { live: { on: l0, off: l1 || null }, lid: d0 ? { on: d0, off: d1 || null } : null } : null; } }); }
    if (was !== k) { // a change of ship: where her controls stand when she comes (the car: the key in, at S, on GUN); the same ship again (load()) keeps the host's
      const def = (s) => (s && SHIP_DATA[s].live && SHIP_DATA[s].live.defaults) || null, pd = def(was), cd = def(k);
      if (pd) for (const key of [...Object.keys(pd), "wipe", "lamp", "visorL", "visorR"]) CT[key] = CA[key] = CT_BASE[key];
      if (cd) { Object.assign(CT, cd); Object.assign(CA, cd); }
      WIPE.t = WIPE.th = 0;
    }
    reset();
    return ready;
  }
  const glassAt = (x, y) => { x |= 0; y |= 0; return x >= X0 && y >= 0 && x < X1 && y < H && pane[at(x, y)] >= 0; };
  const frameAt = (x, y) => { x |= 0; y |= 0; return x >= X0 && y >= 0 && x < X1 && y < H && pane[at(x, y)] < 0; };
  const paneAt = (x, y) => (glassAt(x, y) ? pane[at(x | 0, y | 0)] : -1);

  // ---------- pixel buffers: glass marks, glass fluids, frame damage, oil on the screen ----------
  // dirty: the whole layer goes up to its canvas; part: only the rectangle x0..x1, y0..y1 (canvas x) that put() wrote since the last time
  const layer = () => { const c = canvasOf(); return { img: imageData(), c, x: c.getContext("2d"), dirty: false, ink: false, part: false, x0: VW, y0: H, x1: -1, y1: -1 }; };
  const L = { glass: layer(), fluid: layer(), frame: layer(), burn: layer(), screen: layer() };
  const px32 = (l) => l.u32 || (l.u32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H)); // a layer's pixels, four bytes at a time
  function put(lay, x, y, c) { // alpha-over one pixel, c = [r,g,b,a]
    x |= 0; y |= 0; if (x < X0 || y < 0 || x >= X1 || y >= H) return;
    lay.ink = true; x += OX; // from here on, canvas x
    const i = (y * VW + x) * 4, d = lay.img.data, A = c[3] / 255, B = d[i + 3] / 255, oo = A + B * (1 - A); if (oo <= 0) return;
    for (let k = 0; k < 3; k++) d[i + k] = (c[k] * A + d[i + k] * B * (1 - A)) / oo;
    d[i + 3] = oo * 255; lay.part = true;
    if (x < lay.x0) lay.x0 = x; if (x > lay.x1) lay.x1 = x; if (y < lay.y0) lay.y0 = y; if (y > lay.y1) lay.y1 = y;
  }
  function flush() {
    for (const k in L) { const l = L[k]; if (!l.dirty && !l.part) continue;
      if (l.dirty || !PF.cache) l.x.putImageData(l.img, 0, 0); else l.x.putImageData(l.img, 0, 0, l.x0, l.y0, l.x1 - l.x0 + 1, l.y1 - l.y0 + 1);
      l.dirty = l.part = false; l.x0 = VW; l.y0 = H; l.x1 = l.y1 = -1; }
  }
  let S; // all damage state
  // ---------- how big damage is drawn (COCKPIT_SIZES, damage): a bridge's window wall stands further off than a fighter's ----------
  let DZ = [1, 1], T = null; // DZ: [far, near]. T: what is being drawn is drawn small about this point: { x, y, s }
  const NEAR_Y = 226; // from this row down it is your own console, close by
  const sizeAt = (x, y) => (y >= NEAR_Y || consoleAt(x, y) ? DZ[1] : DZ[0]);
  /** Draw fn's marks at size z about (x, y): every pixel it writes, and every look it takes at the glass, is drawn in toward that point. Lines stay a pixel wide. */
  function drawnAt(x, y, z, fn) { if (z === 1) return fn(); T = { x, y, s: z }; try { return fn(); } finally { T = null; } }
  const TX = (x) => (T ? T.x + (x - T.x) * T.s : x), TY = (y) => (T ? T.y + (y - T.y) * T.s : y);
  const onGlass = (x, y) => glassAt(TX(x), TY(y)), onFrame = (x, y) => frameAt(TX(x), TY(y));
  const G = (x, y, c) => { x = TX(x); y = TY(y); const p = paneAt(x, y); if (p >= 0 && !S.blown.has(p)) put(L.glass, x, y, c); };
  const F = (x, y, c) => { x = TX(x); y = TY(y); const p = paneAt(x, y); if (p >= 0 && !S.blown.has(p)) put(L.fluid, x, y, c); };
  const M = (x, y, c) => { x = TX(x); y = TY(y); if (frameAt(x, y)) put(L.frame, x, y, c); };
  const SC = (x, y, c) => { if (!S.blown.has(paneAt(x, y))) put(L.screen, x, y, c); }; // nothing sticks in an open frame

  // ---------- marks on the glass ----------
  const CR = [236, 242, 255, 230], CS = [190, 206, 232, 110], CHIP = [255, 255, 255, 255], DARK = [24, 24, 32, 170], HOLE = [8, 8, 12, 235];
  const SLAG = [118, 100, 86, 230], MELT = [214, 200, 172, 210], BUBBLE = [236, 222, 196, 235], HAZE = [180, 188, 204, 80];
  /** A look from a weighted table, drawn with the mark's own generator: always one draw, so asking for a look by name
   *  leaves the rest of that seed's choices where they were. */
  function choose(r, table, want) {
    let t = r() * table.reduce((a, e) => a + e[1], 0), got = table[table.length - 1][0];
    for (const [k, w] of table) if ((t -= w) < 0) { got = k; break; }
    return want && table.some((e) => e[0] === want) ? want : got;
  }
  function crack(x, y, a, len, branchy, r) { // returns where it stopped
    for (let s = 0; s < len; s++) {
      if (s % 3 === 0) a += (r() - 0.5) * 0.5;
      x += Math.cos(a); y += Math.sin(a);
      if (!onGlass(x, y)) return [x, y]; // cracks stop at the frame
      G(x, y, CR); if (!T || T.s >= 0.7) G(x + 1, y + 1, CS); // far off, a hairline has no shadow of its own: it would only thicken it
      if (branchy && r() < 0.035) crack(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), len * (0.25 + r() * 0.3), false, r);
    }
    return [x, y];
  }
  function rays(x, y, n, lo, hi, r, from = 0, branchy = 0.3) { for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + r() * 0.7; crack(x + Math.cos(a) * from, y + Math.sin(a) * from, a, lo + r() * (hi - lo), r() < branchy, r); } }
  function hole(x, y, s, r) { G(x, y, HOLE); ring(x, y, 1.3 * s, DARK, 1, r); ring(x, y, 2.3 * s, [235, 240, 250, 230], 0.9, r); ring(x, y, 3.3 * s, CS, 0.6, r); }
  function heatChecks(cx, cy, Rr, n, r) { // fine dim cracks out of a melted spot: shorter and fainter than a bullet's
    for (let k = 0; k < n; k++) { const t = r() * 6.28, L = 2 + (r() * 3 | 0); for (let s = 0; s < L; s++) { const X = cx + Math.cos(t) * (Rr + s), Y = cy + Math.sin(t) * (Rr + s); if (!onGlass(X, Y)) break; G(X, Y, s ? CS : [150, 156, 170, 175]); } }
  }
  function crater(x, y, R, r) { for (let j = -R - 1; j <= R + 1; j++) for (let i = -R - 1; i <= R + 1; i++) { const d = Math.hypot(i, j); if (d < R) G(x + i, y + j, HOLE); else if (d < R + 1 && r() < 0.8) G(x + i, y + j, CHIP); } }
  const markA = (m) => m.a ?? (m.seed % 6283) / 1000; // the way a mark runs: the angle given to hit(), or one of its own
  function streak(m, r, len, w, lit, hot, dark, stop) { // a 1-px scratch through (m.x, m.y) along markA(m), lit with a dark pixel beside it
    const a = markA(m), ux = Math.cos(a), uy = Math.sin(a); let nx = -uy, ny = ux; if (ny < 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; } // dark side: down or right
    const ox = Math.round(nx), oy = Math.round(ny), half = len / 2;
    for (const dir of [1, -1]) { let j = 0; // j: the line steps a pixel sideways now and then (uneven)
      for (let s = dir > 0 ? 0 : 1; s <= half; s++) {
        if (s > 1 && r() < 0.08) j = j ? 0 : (r() < 0.5 ? 1 : -1);
        const x = Math.round(m.x + ux * s * dir + nx * j), y = Math.round(m.y + uy * s * dir + ny * j);
        if (!stop(x, y)) break; // stops at the frame (or the glass)
        if (s > 1 && r() < 0.1) continue; // a gap
        w(x, y, s >= half - 1 ? dark : r() < 0.2 ? hot : lit); w(x + ox, y + oy, dark);
      }
    }
  }
  const ring = (x, y, rad, c, keep, r, w = G) => { for (let t = 0; t < Math.PI * 2; t += 0.6 / Math.max(1, rad)) if (r() < keep) w(x + Math.cos(t) * rad, y + Math.sin(t) * rad, c); };
  const MARKS = {
    bullet(m, r) { if (GR.takes.shot === 0) return stopped(m, r); // a round through the glass: always a dark hole in a crushed white rim, in one of five breaks
      const v = choose(r, MARK_VARIANTS.glass.bullet, m.v), a = markA(m), ux = Math.cos(a), uy = Math.sin(a);
      if (v === "star") { rays(m.x, m.y, 4 + (r() * 5 | 0), 4, 16, r); hole(m.x, m.y, 1, r); }
      else if (v === "punch") { // a clean punch: a cone of crushed glass round the hole, a couple of hairlines past it
        const R1 = 4 + r() * 2; film(G, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1), [214, 222, 236, 130], 0.7);
        ring(m.x, m.y, R1, CR, 0.85, r); ring(m.x, m.y, R1 + 1, CS, 0.6, r); rays(m.x, m.y, 2 + (r() * 2 | 0), 3, 9, r, R1, 0); hole(m.x, m.y, 1, r);
      } else if (v === "glance") { // it skipped off: a gouged groove ending in a chipped pit, short cracks off its sides
        const len = 8 + r() * 9;
        for (let s = 0; s <= len; s++) { const x = m.x - ux * s, y = m.y - uy * s, q = s / len; G(x, y, q < 0.8 ? CHIP : CR); if (q < 0.7) { G(x - uy, y + ux, DARK); G(x + uy, y - ux, CS); }
          if (s > 2 && r() < 0.22) { const sd = r() < 0.5 ? 1 : -1; crack(x - uy * sd, y + ux * sd, a + Math.PI + sd * (1.1 + r() * 0.7), 3 + r() * 6, false, r); } }
        rays(m.x, m.y, 3, 3, 8, r, 2, 0); hole(m.x, m.y, 0.8, r);
      } else if (v === "burst") { // two or three rounds close together, their cracks running into each other
        const n = 2 + (r() < 0.4 ? 1 : 0), pts = [];
        for (let k = 0; k < n; k++) { const d = k * (6 + r() * 5); pts.push([m.x + ux * d + (r() - 0.5) * 4, m.y + uy * d + (r() - 0.5) * 4]); }
        for (const [x, y] of pts) rays(x, y, 3 + (r() * 2 | 0), 3, 10, r, 0, 0.15);
        for (let k = 1; k < n; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; crack(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), false, r); }
        for (const [x, y] of pts) hole(x, y, 0.85, r);
      } else { // spall: the inner face flaked off round the hole, a frosted bruise with flakes at its edge
        const R1 = 5 + r() * 3; film(G, Math.round(m.x), Math.round(m.y), Math.round(R1), Math.round(R1 * (0.8 + r() * 0.3)), [205, 215, 232, 150], 0.95);
        for (let k = 0; k < 8 + r() * 6; k++) { const t = r() * 6.28, d = R1 + r() * 3; G(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, r() < 0.5 ? CHIP : CS); }
        rays(m.x, m.y, 5 + (r() * 4 | 0), 3, 9, r, R1 * 0.6, 0.1); hole(m.x, m.y, 1.15, r);
      }
    },
    laser(m, r) { // a beam melts the glass: a milky blister of slag that glows, then cools to a pale scar ringed with heat checks
      const v = choose(r, MARK_VARIANTS.glass.laser, m.v), a = markA(m), ux = Math.cos(a), uy = Math.sin(a); m.glow = [];
      const burn = (cx, cy, Rr) => {
        const e = Math.ceil(Rr * 1.7);
        for (let y = -e; y <= e; y++) for (let x = -e; x <= e; x++) {
          const d = Math.hypot(x, y) / (Rr * (0.85 + 0.22 * Math.sin(Math.atan2(y, x) * 3 + m.seed))), X = Math.round(cx + x), Y = Math.round(cy + y);
          if (d < 0.4) { G(X, Y, r() < 0.25 ? BUBBLE : SLAG); m.glow.push([X, Y, d]); }
          else if (d < 0.75) { G(X, Y, r() < 0.18 ? [96, 84, 76, 220] : MELT); m.glow.push([X, Y, d]); }
          else if (d < 1) { if (BAYER[Y & 3][X & 3] < 10) G(X, Y, [150, 156, 170, 175]); }
          else if (d < 1.7 && r() < (1.7 - d) * 0.35) G(X, Y, HAZE);
        }
        heatChecks(cx, cy, Rr, 3 + (r() * 4 | 0), r);
      };
      if (v === "spot") burn(m.x, m.y, 3.5 + r() * 2.5);
      else if (v === "slash") { // the beam swept: a melted groove along its path, heat checks across it, a burn where it bit first
        const half = 7 + r() * 9;
        for (let s = -half; s <= half; s++) { const w = 0.6 + 1.4 * Math.sqrt(1 - Math.abs(s) / half), x = m.x + ux * s, y = m.y + uy * s;
          for (let o = -Math.ceil(w) - 1; o <= Math.ceil(w) + 1; o++) { const X = Math.round(x - uy * o), Y = Math.round(y + ux * o), q = Math.abs(o) / w;
            if (q < 0.5) { G(X, Y, SLAG); m.glow.push([X, Y, 0.2]); } else if (q <= 1) { G(X, Y, MELT); m.glow.push([X, Y, 0.5]); } else if (r() < 0.4) G(X, Y, HAZE); }
          if (r() < 0.1) { const sd = r() < 0.5 ? 1 : -1, t = a + sd * Math.PI / 2 + (r() - 0.5) * 0.4; for (let k = 0, n = 1 + (r() * 3 | 0); k < n; k++) G(x - uy * (w + 1) * sd + Math.cos(t) * k, y + ux * (w + 1) * sd + Math.sin(t) * k, CS); } }
        burn(m.x - ux * half, m.y - uy * half, 2.5 + r());
      } else { // pulse: a row of small burns, one per pulse
        const n = 3 + (r() < 0.5 ? 1 : 0), gap = 6 + r() * 3;
        for (let k = 0; k < n; k++) { const d = (k - (n - 1) / 2) * gap; burn(m.x + ux * d + (r() - 0.5) * 2, m.y + uy * d + (r() - 0.5) * 2, 1.8 + r() * 1.2); }
      }
    },
    missile(m, r) { // a blast against the glass: shrapnel pits all round, then one of three breaks
      const v = choose(r, MARK_VARIANTS.glass.missile, m.v);
      for (let k = 0; k < 12 + r() * 14; k++) { const t = r() * 6.28, d = 10 + r() * 34, x = m.x + Math.cos(t) * d, y = m.y + Math.sin(t) * d; G(x, y, CHIP); G(x + 1, y + 1, DARK); if (r() < 0.3) G(x + Math.cos(t), y + Math.sin(t), CS); }
      if (v === "web") { // a big spider crack in a smudge of blast soot, broken rings
        film(G, Math.round(m.x), Math.round(m.y), 16 + (r() * 6 | 0), 14 + (r() * 6 | 0), [150, 146, 142, 110], 0.8);
        for (let k = 0; k < 90; k++) { const t = r() * 6.28, d = 3 + r() * 14; G(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, [30, 26, 26, 120 + r() * 80]); }
        rays(m.x, m.y, 8 + (r() * 5 | 0), 25, 75, r, 0, 1);
        ring(m.x, m.y, 6, CR, 0.6, r); ring(m.x, m.y, 12, CS, 0.5, r);
        for (let k = 0; k < 14; k++) G(m.x + r() * 6 - 3, m.y + r() * 6 - 3, CHIP);
      } else if (v === "bullseye") { // a crater in concentric broken rings, short radial cracks between them
        const n = 3 + (r() * 3 | 0); let rad = 5 + r() * 2;
        for (let k = 0; k < n; k++) { ring(m.x, m.y, rad, k % 2 ? CS : CR, 0.8 - k * 0.08, r); ring(m.x, m.y, rad + 1, CS, 0.3, r); rad += 4 + r() * 3 + k * 1.5; }
        rays(m.x, m.y, 10 + (r() * 6 | 0), 8, rad, r, 4, 0.2); crater(m.x, m.y, 3, r);
      } else { // frost: the whole patch crazed white, a few long cracks running out of it
        const rx = 20 + r() * 10, ry = 15 + r() * 8;
        film(G, Math.round(m.x), Math.round(m.y), Math.round(rx), Math.round(ry), [214, 222, 236, 120], 1.2);
        for (let k = 0; k < 34; k++) { const t = r() * 6.28, d = Math.sqrt(r()); crack(m.x + Math.cos(t) * rx * d, m.y + Math.sin(t) * ry * d, r() * 6.28, 3 + r() * 6, false, r); }
        for (let k = 0; k < 4 + r() * 3; k++) { const t = r() * 6.28; crack(m.x + Math.cos(t) * rx * 0.8, m.y + Math.sin(t) * ry * 0.8, t, 20 + r() * 40, true, r); }
        crater(m.x, m.y, 2, r);
      }
    },
    collision(m, r) { // something big struck the frame: the break starts at the frame on the side it came from
      const v = choose(r, MARK_VARIANTS.glass.collision, m.v), ra = r() * 6.28, a0 = m.a ?? ra, back = a0 + Math.PI, cb = Math.cos(back), sb = Math.sin(back);
      let x = m.x, y = m.y; while (onGlass(x + Math.cos(a0), y + Math.sin(a0))) { x += Math.cos(a0); y += Math.sin(a0); }
      if (onGlass(x + cb * 2, y + sb * 2)) { x += cb * 2; y += sb * 2; } // start a little in from the edge, or the first step can land on the frame
      const chips = (n) => { for (let k = 0; k < n; k++) G(x + r() * 6 - 3, y + r() * 6 - 3, k % 3 ? CS : CHIP); };
      if (v === "run") { // a long crack running in from the frame, chipped where it started
        chips(12); crack(x, y, back + (r() - 0.5) * 0.4, 50 + r() * 70, true, r); crack(x, y, back + (r() - 0.5) * 1.4, 20 + r() * 30, true, r);
      } else if (v === "gouge") { // dragged in off the frame: parallel scratches, chipped along their length
        const n = 3 + (r() * 3 | 0), len = 25 + r() * 30, spread = (r() - 0.5) * 0.25;
        for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * (2 + r()), sx = x - sb * o, sy = y + cb * o, aa = back + spread * k * 0.3, L = len * (0.6 + r() * 0.4);
          for (let s = 0; s < L; s++) { const X = sx + Math.cos(aa) * s, Y = sy + Math.sin(aa) * s; if (!onGlass(X, Y) || r() < 0.12) continue; G(X, Y, r() < 0.25 ? CHIP : CR); if (r() < 0.06) G(X + 1, Y + 1, DARK); } }
        crack(x, y, back + (r() - 0.5) * 0.6, 20 + r() * 30, true, r); chips(10);
      } else if (v === "edge") { // the frame crushed the pane's edge: chips and short cracks along it, one crack running beside it
        const t = back + Math.PI / 2, L = 18 + r() * 20;
        for (let s = -L; s <= L; s++) { let X = x + Math.cos(t) * s, Y = y + Math.sin(t) * s, g = 0;
          while (g < 12 && !onGlass(X, Y)) { X += cb; Y += sb; g++; } if (!onGlass(X, Y)) continue;
          while (g > -12 && onGlass(X + Math.cos(a0), Y + Math.sin(a0))) { X += Math.cos(a0); Y += Math.sin(a0); g--; }
          G(X, Y, r() < 0.5 ? CHIP : CR); if (r() < 0.5) G(X + cb, Y + sb, CS);
          if (r() < 0.12) crack(X, Y, back + (r() - 0.5) * 0.8, 3 + r() * 9, false, r); }
        for (const sd of [0, Math.PI]) crack(x + cb * 5, y + sb * 5, t + sd + (r() - 0.5) * 0.3, L, false, r);
        crack(x, y, back + (r() - 0.5) * 0.5, 15 + r() * 25, true, r);
      } else { // fork: the pane split in a Y across it
        chips(8); const [fx, fy] = crack(x, y, back + (r() - 0.5) * 0.2, 15 + r() * 25, false, r);
        for (const sd of [-1, 1]) crack(fx, fy, back + sd * (0.35 + r() * 0.35), 40 + r() * 60, true, r);
        for (let k = 0; k < 5; k++) G(fx + r() * 4 - 2, fy + r() * 4 - 2, CHIP);
      }
    },
    chip(m, r) { // a small knock: a 2 to 3 px pit with a dark bruise, and one or two thin rays
      const x = Math.round(m.x), y = Math.round(m.y), d = [[1, 0], [0, 1], [-1, 0], [0, -1]][(r() * 4) | 0];
      G(x, y, CHIP); G(x + d[0], y + d[1], CR); if (r() < 0.5) G(x - d[1], y + d[0], CR);
      for (const [bx, by] of [[1, 1], [0, 1], [1, 0]]) if (!(bx === d[0] && by === d[1])) { G(x + bx, y + by, [24, 24, 32, 170]); break; } // the bruise under it
      const n = 1 + (r() < 0.5 ? 1 : 0), a0 = markA(m);
      for (let i = 0; i < n; i++) { const a = a0 + i * (2 + r() * 2), len = 2 + ((r() * 3) | 0); // 2 to 4 px, one pixel wide
        for (let s = 2; s < 2 + len; s++) { const rx = Math.round(x + Math.cos(a) * s), ry = Math.round(y + Math.sin(a) * s); if (!onGlass(rx, ry)) break; G(rx, ry, s === 2 ? CR : CS); } }
    },
    scrape(m, r) { // something dragged across the glass: a lit line along its run, a dark pixel under it, a gap or two
      streak(m, r, 6 + r() * 8, G, CR, CHIP, [24, 24, 32, 170], onGlass);
    },
  };
  function stopped(m, r) { // a round that bulletproof glass stopped: lead flattened in a crushed white pit, a pale bruise round it, no hole
    const R0 = 2 + r() * 1.2, R1 = R0 + 3 + r() * 2.5, e = Math.ceil(R1);
    for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const d = Math.hypot(i, j);
      if (d <= R0 * 0.55) G(m.x + i, m.y + j, i + j < 0 ? LEAD : [60, 60, 68, 255]); else if (d <= R0) G(m.x + i, m.y + j, CHIP);
      else if (d <= R1 && (BAYER[(m.y + j) & 3][(m.x + i) & 3] + 0.5) / 16 < 0.75 * (1 - (d - R0) / (R1 - R0))) G(m.x + i, m.y + j, [214, 226, 240, 130]); }
    for (let k = 0; k < 3 + r() * 3; k++) { const a = r() * 6.28; crack(m.x + Math.cos(a) * R0, m.y + Math.sin(a) * R0, a, 3 + r() * 5, false, r); }
  }
  /** Stage 1, cracked: a few long cracks run in from the frame and across the pane. */
  function split(p) {
    const r = mulberry(p * 613 + 11), c = paneInfo[p], l = paneList[p], across = Math.sqrt(l.length);
    for (let k = 0; k < GLASS_LOOK[grade].split; k++) { let j = l[(r() * l.length) | 0]; for (let t = 0; t < 60 && din[j] > 2; t++) j = l[(r() * l.length) | 0]; // a place by the frame
      const x = xOf(j), y = yOf(j); crack(x, y, Math.atan2(c.cy - y, c.cx - x) + (r() - 0.5) * 0.7, across * (0.5 + r() * 0.6), true, r); }
  }
  /** Stage 2, crazed: a pane past its limit. Plain glass has broken into big pieces, clear between the cracks; the rest is a dense web in a frosted film, whiter the more layers it has. */
  function craze(p) {
    const r = mulberry(p * 977 + 3), C = GLASS_LOOK[grade].craze;
    for (const j of paneList[p]) { const x = xOf(j), y = yOf(j); if ((x * 7 + y * 3) % 5 < C.film) G(x, y, [215, 225, 240, 70]); }
    for (let k = 0; k < (Math.max(12, paneList[p].length / 900) * C.web) / DZ[0]; k++) { const j = paneList[p][(r() * paneList[p].length) | 0]; crack(xOf(j), yOf(j), r() * 6.28, (C.len[0] + r() * C.len[1]) * DZ[0], true, r); }
  }
  const SHARD = [[40, 48, 60, 170], [245, 250, 255, 220], [190, 208, 232, 120]];
  let shardsOf = []; // by pane: [pixel, colour, pixel, colour, ..]; the same for a pane every time, so worked out once a ship
  function shardJob(p) { const r = mulberry(p * 131 + 7), ph = [r() * 6, r() * 6, r() * 6]; let deep = 0; for (const j of paneList[p]) deep = Math.max(deep, din[j]); return { p, ph, k: Math.min(1, deep / 30) * GLASS_LOOK[grade].shard * DZ[0], i: 0, list: [] }; } // k: narrow panes keep thinner edges
  function shardWork(job, n) { // up to n more of the pane's pixels; true once its list is whole
    const { ph, k, list } = job, c = paneInfo[job.p], px = paneList[job.p], far = 12 * k, end = Math.min(px.length, job.i + n);
    for (; job.i < end; job.i++) {
      const j = px[job.i], d = din[j]; if (d > far) continue; // deeper in than the longest shard reaches: no sums
      const x = xOf(j), y = yOf(j), a = Math.atan2(y - c.cy, x - c.cx);
      const len = 2 * k + 9 * k * Math.abs(Math.sin(a * 5 + ph[0]) * 0.6 + Math.sin(a * 13 + ph[1]) * 0.3 + Math.sin(a * 29 + ph[2]) * 0.2);
      if (d > len) continue;
      list.push(j, d <= 1 ? 0 : d >= len - 1 ? 1 : 2);
    }
    return job.i >= px.length;
  }
  let shardAhead = null;
  /** While a pane is giving way or she is ending, the panes still whole have their shards worked out a little a frame. */
  function warmShards(n) {
    if (!PF.cache) return;
    if (!shardAhead) { let p = 0; while (p < paneList.length && (shardsOf[p] || S.blown.has(p))) p++; if (p >= paneList.length) return; shardAhead = shardJob(p); }
    if (shardWork(shardAhead, n)) { shardsOf[shardAhead.p] = shardAhead.list; shardAhead = null; }
  }
  function shards(p) { // a blown pane: jagged glass left in the frame
    let list = PF.cache ? shardsOf[p] : null;
    if (!list) {
      const job = shardAhead && shardAhead.p === p ? shardAhead : shardJob(p); if (job === shardAhead) shardAhead = null;
      shardWork(job, 1e9); list = job.list;
      if (PF.cache) shardsOf[p] = list;
    }
    for (let i = 0; i < list.length; i += 2) { const j = list[i]; put(L.glass, xOf(j), yOf(j), SHARD[list[i + 1]]); }
  }

  // ---------- marks on the frame (the inside of the ship) ----------
  function wires(m, r, n) { m.wires = Array.from({ length: n }, () => ({ len: 10 + r() * 20, col: WIRE[(r() * WIRE.length) | 0], ph: r() * 6.28, sway: 1 + r() * 3, dx: (r() - 0.5) * 6, live: r() < 0.6 })); }
  const LEAD = [92, 92, 100, 255], TINT = [[56, 70, 150, 210], [104, 66, 132, 190], [168, 128, 70, 170]]; // heat tint on steel: blue, purple, straw
  function frameHole(x, y, s, r) { // a round through the plate: dark hole, lit and shadowed rim, soot
    const e = Math.ceil(7.1 * s);
    for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const d = Math.hypot(i, j) / (1.6 * s);
      if (d < 1.6) M(x + i, y + j, [10, 14, 40, 255]); else if (d < 2.6) M(x + i, y + j, i + j < 0 ? STEEL[4] : STEEL[1]);
      else if (d < 3.6 && r() < 0.7) M(x + i, y + j, i + j < 0 ? STEEL[3] : STEEL[0]); else if (d < 4.4 && r() < 0.3) M(x + i, y + j, [18, 16, 16, 160]); }
    if (r() < 0.6) M(x, y, [230, 230, 255, 255]); // a star through the hole
  }
  const FRAME_MARKS = {
    bullet(m, r) { // glancing (gouge, ricochet, dimple), a clean hole or a burst of them, or a hole torn into the wiring
      const v = choose(r, MARK_VARIANTS.frame.bullet, m.v), a = r() * 6.28, ux = Math.cos(a), uy = Math.sin(a);
      if (v === "gouge") { const len = 5 + r() * 6;
        for (let s = 0; s <= len; s++) { const x = m.x + ux * s, y = m.y + uy * s; M(x, y, STEEL[4]); M(x + 1, y + 1, STEEL[0]); }
        for (let k = 0; k < 6; k++) M(m.x + r() * 4 - 2, m.y + r() * 4 - 2, k % 2 ? STEEL[1] : [18, 16, 16, 200]);
      } else if (v === "ricochet") { // it skipped off: a lead smear where it bit, a bright streak, then a skip or two further on
        const len = 7 + r() * 8;
        for (let s = 0; s <= len; s++) { const x = m.x + ux * s, y = m.y + uy * s; M(x, y, s < 2 ? LEAD : STEEL[4]); if (s < len * 0.6) M(x - uy, y + ux, STEEL[0]); }
        for (let k = 0; k < 4; k++) M(m.x + r() * 3 - 1.5, m.y + r() * 3 - 1.5, [18, 16, 16, 200]);
        let s = len + 2 + r() * 2; for (let k = 0; k < 2; k++) { M(m.x + ux * s, m.y + uy * s, STEEL[4]); M(m.x + ux * (s + 1), m.y + uy * (s + 1), STEEL[3]); s += 3 + r() * 3; }
      } else if (v === "dimple") { // it did not go through: a round dent, its far side lit, lead smeared in the middle
        const R = 2 + r() * 1.5, e = Math.ceil(R * 1.4);
        for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const d = Math.hypot(i, j) / R;
          if (d <= 1) M(m.x + i, m.y + j, d < 0.45 ? LEAD : i + j > 0 ? STEEL[3] : STEEL[0]); else if (d < 1.4) M(m.x + i, m.y + j, i + j < 0 ? STEEL[4] : STEEL[1]); }
      } else if (v === "burst") { const n = 2 + (r() < 0.4 ? 1 : 0), gap = 5 + r() * 3; for (let k = 0; k < n; k++) frameHole(m.x + ux * gap * k, m.y + uy * gap * k, 0.65, r); }
      else { frameHole(m.x, m.y, 1, r); if (v === "wired") wires(m, r, 1 + (r() * 3 | 0)); }
    },
    laser(m, r) { // a beam on bare metal: char, then the steel's heat colours round it (blue, purple, straw), glowing at first
      const v = choose(r, MARK_VARIANTS.frame.laser, m.v), a = r() * 6.28, ux = Math.cos(a), uy = Math.sin(a); m.glow = [];
      const tint = (X, Y, q) => { if (q < 1.9 && (BAYER[Y & 3][X & 3] + 0.5) / 16 < 0.8 - (q - 1) * 0.85) M(X, Y, TINT[Math.min(2, ((q - 1) / 0.3) | 0)]); };
      const scorch = (cx, cy, rx, ry, core) => { const e = Math.ceil(Math.max(rx, ry) * 1.9);
        for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const X = Math.round(cx + i), Y = Math.round(cy + j), t = Math.atan2(j, i), d = Math.hypot(i / rx, j / ry) * (1 + 0.1 * Math.sin(t * 3 + m.seed) + 0.07 * Math.sin(t * 5 - m.seed));
          if (d < core) { M(X, Y, [40, 34, 30, 255]); m.glow.push([X, Y, d]); } else if (d < 1) M(X, Y, [18, 14, 12, 225]); else tint(X, Y, d); } };
      if (v === "scorch") scorch(m.x, m.y, 4 + r() * 2, 3.5 + r() * 2, 0.4);
      else if (v === "gash") { // the beam cut a slot: a glowing slit, a lit lip, heat colours down both sides, slag run out of it
        const half = 5 + r() * 5;
        for (let s = -half; s <= half; s++) { const x = m.x + ux * s, y = m.y + uy * s, w = 1.2 * (1 - Math.abs(s) / half) + 0.3;
          for (let o = -5; o <= 5; o++) { const X = Math.round(x - uy * o), Y = Math.round(y + ux * o), ao = Math.abs(o);
            if (ao <= w) { M(X, Y, [10, 8, 8, 255]); m.glow.push([X, Y, 0.15]); } else if (ao <= w + 1) { M(X, Y, Y < y ? STEEL[4] : STEEL[1]); m.glow.push([X, Y, 0.5]); } else tint(X, Y, 1 + (ao - w - 1) * 0.3); } }
        for (let k = 0; k < 1 + r() * 3; k++) { const s = (r() - 0.5) * half * 1.4, x = Math.round(m.x + ux * s), y = Math.round(m.y + uy * s) + 1, L = 2 + (r() * 5 | 0);
          for (let j = 0; j < L; j++) M(x, y + j, [70, 60, 56, 255]); M(x, y + L, STEEL[3]); }
      } else { // blister: the paint bubbled and split, soot and heat colour round it
        scorch(m.x, m.y, 5 + r() * 2, 4 + r() * 2, 0);
        for (let k = 0; k < 5 + r() * 5; k++) { const t = r() * 6.28, d = r() * 5, bx = Math.round(m.x + Math.cos(t) * d), by = Math.round(m.y + Math.sin(t) * d);
          M(bx, by, STEEL[3]); M(bx + 1, by, STEEL[1]); M(bx, by + 1, STEEL[1]); M(bx + 1, by + 1, [12, 10, 10, 255]); m.glow.push([bx, by, 0.3]); }
      }
    },
    missile(m, r) { // a plate torn open, blown out in petals, or a whole panel gone; wires and smoke from the hole
      const v = choose(r, MARK_VARIANTS.frame.missile, m.v);
      if (v === "torn") { const rx = 11 + r() * 5, ry = 8 + r() * 4;
        for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) {
          const a = Math.atan2(y, x), e = 1 + 0.35 * Math.sin(a * 7 + m.seed) + 0.15 * Math.sin(a * 17), d = Math.hypot(x / rx, y / ry) / e;
          if (d < 0.75) M(m.x + x, m.y + y, (x * 3 + y) % 7 === 0 ? [40, 30, 22, 255] : [8, 8, 10, 255]);
          else if (d < 1) M(m.x + x, m.y + y, y < 0 ? STEEL[3] : STEEL[1]);
          else if (d < 1.35 && r() < 0.6) M(m.x + x, m.y + y, [16, 14, 14, 200]);
        }
        for (let k = 0; k < 5; k++) { const a = r() * 6.28; M(m.x + Math.cos(a) * rx * 0.9, m.y + Math.sin(a) * ry * 0.9, STEEL[4]); }
      } else if (v === "petals") { // blown outward: a dark crater, the plate peeled back round it in lit petals
        const R0 = 5 + r() * 3, n = 5 + (r() * 4 | 0), e = Math.ceil(R0);
        for (let k = 0; k < 60; k++) { const t = r() * 6.28, d = R0 + 4 + r() * 9; if (r() < 0.6) M(m.x + Math.cos(t) * d, m.y + Math.sin(t) * d, [16, 14, 14, 200]); }
        for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) if (Math.hypot(i, j) < R0) M(m.x + i, m.y + j, (i * 3 + j) % 7 === 0 ? [40, 30, 22, 255] : [8, 8, 10, 255]);
        for (let k = 0; k < n; k++) { const t = (k / n) * 6.28 + r() * 0.5, L = 4 + r() * 6, w0 = 1.5 + r() * 1.5, ct = Math.cos(t), st = Math.sin(t);
          for (let s = 0; s <= L; s++) { const w = w0 * (1 - s / (L + 1)); for (let o = -Math.ceil(w); o <= Math.ceil(w); o++) { const X = m.x + ct * (R0 - 1 + s) - st * o, Y = m.y + st * (R0 - 1 + s) + ct * o;
            M(X, Y, Math.abs(o) >= w ? STEEL[0] : o * ct - o * st < 0 ? STEEL[4] : STEEL[2]); } } }
      } else { // a whole plate blown off its rivets: the ribs and a pipe behind it, one corner left hanging
        const w = 14 + (r() * 8 | 0), h = 9 + (r() * 5 | 0), x0 = Math.round(m.x - w / 2), y0 = Math.round(m.y - h / 2), py = y0 + Math.round(h * 0.6);
        for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const X = x0 + i, Y = y0 + j;
          if (j === -1 || i === -1) { if (r() < 0.75) M(X, Y, STEEL[3]); } else if (j === h || i === w) M(X, Y, STEEL[0]);
          else M(X, Y, Y === py ? STEEL[2] : Y === py + 1 ? STEEL[1] : (i % 6 === 2 ? [30, 30, 36, 255] : i % 6 === 1 ? [44, 44, 50, 255] : [8, 8, 10, 255])); }
        for (let i = 1; i < w; i += 4) { M(x0 + i, y0 - 3, [6, 6, 8, 255]); M(x0 + i, y0 + h + 2, [6, 6, 8, 255]); }
        const cx = r() < 0.5 ? x0 : x0 + w - 1, sx = cx === x0 ? 1 : -1, cy = y0 + h - 1; // the flap hangs from a bottom corner
        for (let j = 0; j < 6; j++) for (let i = 0; i < 6 - j; i++) M(cx + sx * i, cy + 1 + j, i === 0 || i === 5 - j ? STEEL[0] : STEEL[3]);
      }
      if (r() < 0.75) wires(m, r, 3 + (r() * 4 | 0)); m.smoke = true;
    },
    tear(m, r) { // where the ceiling gave: a dark gap with a bent lit lip
      for (let x = -5; x <= 5; x++) { const h = 2 + ((r() * 2) | 0); for (let y = -h; y <= 0; y++) M(m.x + x, m.y + y, [8, 8, 10, 255]); M(m.x + x, m.y + 1, STEEL[3]); if (r() < 0.4) M(m.x + x, m.y + 2, STEEL[1]); }
    },
    collision(m, r) { // a dent, a buckled plate, or a crumple of short creases
      const v = choose(r, MARK_VARIANTS.frame.collision, m.v), a = r() * 3.14;
      const crease = (cx, cy, aa, len, w0) => { for (let s = -len; s <= len; s++) { const x = cx + Math.cos(aa) * s, y = cy + Math.sin(aa) * s, w = w0 * (1 - Math.abs(s) / len);
        M(x, y, STEEL[0]); M(x + Math.sin(aa) * w, y - Math.cos(aa) * w, STEEL[3]); M(x - Math.sin(aa) * w, y + Math.cos(aa) * w, STEEL[1]); } };
      if (v === "dent") crease(m.x, m.y, a, 10 + r() * 8, 2);
      else if (v === "buckle") { // a wavy ridge, lit, between two dark creases
        const len = 12 + r() * 8, ph = r() * 6.28, ca = Math.cos(a), sa = Math.sin(a);
        for (let s = -len; s <= len; s++) { const wv = Math.sin(s * 0.45 + ph) * 1.6, x = m.x + ca * s - sa * wv, y = m.y + sa * s + ca * wv, k = 1 - Math.abs(s) / len;
          M(x, y, STEEL[4]); M(x + sa, y - ca, STEEL[2]); M(x - sa, y + ca, STEEL[1]); if (k > 0.25) { M(x + sa * 2.5, y - ca * 2.5, STEEL[0]); M(x - sa * 2.5, y + ca * 2.5, STEEL[0]); } }
      } else { // crumple: short creases fanned out from where it struck, scuffed paint
        const n = 3 + (r() * 3 | 0);
        for (let k = 0; k < n; k++) { const aa = a + (k / n) * 3.14 + (r() - 0.5) * 0.4, L = 4 + r() * 5; crease(m.x + Math.cos(aa) * L * 0.7, m.y + Math.sin(aa) * L * 0.7, aa, L, 1.5); }
        for (let k = 0; k < 10; k++) M(m.x + r() * 12 - 6, m.y + r() * 12 - 6, r() < 0.5 ? STEEL[3] : STEEL[4]);
      }
    },
    chip(m, r) { // a small dent: a 4 to 6 px crease with a lit ridge over it
      const a = markA(m), ux = Math.cos(a), uy = Math.sin(a), len = 2 + (r() < 0.5 ? 1 : 0); let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; } // ridge on the upper side
      const ox = Math.round(nx), oy = Math.round(ny);
      for (let s = -len; s <= len; s++) { const x = Math.round(m.x + ux * s), y = Math.round(m.y + uy * s);
        M(x, y, STEEL[0]); if (Math.abs(s) < len) { M(x + ox, y + oy, STEEL[3]); M(x - ox, y - oy, STEEL[1]); } }
    },
    scrape(m, r) { // a bright scratch along the run: lit steel over a dark edge
      streak(m, r, 6 + r() * 6, M, STEEL[4], STEEL[4], STEEL[0], onFrame);
    },
  };
  const ARMS = createArmMarks({ G, M, dots, line, BAYER, choose, markA, crack, heatChecks, hole, frameHole, onGlass, bare: (x, y) => onFrame(x, y) && !consoleAt(TX(x), TY(y)), CR, CS, CHIP, DARK }); // plasma, arc, flame, flak
  Object.assign(MARKS, ARMS.glass); Object.assign(FRAME_MARKS, ARMS.frame);
  /** One mark, at the size things are where it is. */
  function drawMark(m) {
    const r = mulberry(m.seed), z = m.onFrame ? sizeAt(m.x, m.y) : DZ[0];
    drawnAt(m.x, m.y, z, () => (m.onFrame ? FRAME_MARKS : MARKS)[m.type](m, r));
    if (z === 1) return;
    if (m.glow) m.glow = m.glow.map(([x, y, d]) => [Math.round(m.x + (x - m.x) * z), Math.round(m.y + (y - m.y) * z), d]);
    if (m.wires) for (const w of m.wires) { w.len *= z; w.dx *= z; w.sway *= z; }
    if (m.lick) for (const q of m.lick) { q[0] = m.x + (q[0] - m.x) * z; q[1] = m.y + (q[1] - m.y) * z; }
  }
  const artC = canvasOf(), holeC = canvasOf(), artX = artC.getContext("2d"), holeX = holeC.getContext("2d"); let holeImg = null;
  // ---------- how a pane wears: whole, cracked, crazed, gone (GLASS_STAGES) ----------
  const limitOf = (p) => (4 + paneList[p].length / 6000) * GR.hold; // what crazes it: bigger panes take more, and stronger glass; GONE times that and it goes
  const GONE = 1.9, CRACKED = 0.25; // it cracks at a quarter of all it can take
  const stageOf = (p) => (S.blown.has(p) ? 3 : S.crazed.has(p) ? 2 : S.cracked.has(p) ? 1 : 0);
  const worn = () => S.crazed.size * 1000 + S.cracked.size; // changes when a pane reaches another stage: every mark is then drawn again over it
  /** Which panes are cracked, from what each has taken. Kept from the hits, so a save needs no word of it. */
  function recrack() { S.cracked = new Set(); for (let p = 0; p < paneList.length; p++) if (!S.blown.has(p) && (S.crazed.has(p) || (S.hits[p] || 0) >= limitOf(p) * GONE * CRACKED)) S.cracked.add(p); }
  /** A hit on pane p, its mark just added: what it counts for against her grade of glass, and the stage that brings it to. */
  function wear(p, type, x, y) {
    const was = worn(), stage = stageOf(p), take = WEAPONS[type].w * GR.takes[TAKES[type]]; if (!take) return markAdded(was); // it leaves its mark and no more
    const h = (S.hits[p] = (S.hits[p] || 0) + take), limit = limitOf(p);
    if (h >= limit * GONE) return fail(p, x, y) ? redrawMarks() : markAdded(was); // already going: only the new mark
    if (h >= limit) S.crazed.add(p);
    if (h >= limit * GONE * CRACKED) S.cracked.add(p);
    markAdded(was);
    if (stageOf(p) > stage) emit("glass", { pane: p, stage: stageOf(p), grade, x: Math.round(x), y: Math.round(y) });
  }
  /** The last mark was just added. The marks are drawn in order, so with no pane giving way, none blown and no pane newly
   *  cracked or crazed (was: worn() before this hit) the new one goes on top of what is there; otherwise all of them again. */
  function markAdded(was) {
    if (marksStale || !PF.cache || worn() !== was) return redrawMarks();
    const m = S.marks[S.marks.length - 1], open = S.failing.length || S.blown.size;
    if (open) { // the webs and shards lie over the marks: start from the layers as the marks left them, not from every mark again
      if (!markBase || markBase.n !== S.marks.length - 1) return redrawMarks();
      L.glass.img.data.set(markBase.glass); L.frame.img.data.set(markBase.frame); L.glass.ink = markBase.ink[0]; L.frame.ink = markBase.ink[1];
    }
    if (m.onFrame || !S.blown.has(m.p)) drawMark(m);
    if (open) { keepBase(); overMarks(); L.glass.dirty = L.frame.dirty = true; } else markBase = null;
    flush();
  }
  let marksStale = false; // a pane blew out this frame: the marks are drawn again once, before they are next shown
  /** While a pane is open or giving way: the glass and frame layers as crazing and the marks left them (n: how many marks),
   *  so a new mark is one more on top of them, then the webs and shards again. The same writes in the same order: the same bytes. */
  let markBase = null;
  function keepBase() {
    if (!PF.cache || !(S.failing.length || S.blown.size)) { markBase = null; return; }
    const n = L.glass.img.data.length; if (!markBase) markBase = { glass: new Uint8ClampedArray(n), frame: new Uint8ClampedArray(n), ink: [false, false], n: 0 };
    markBase.glass.set(L.glass.img.data); markBase.frame.set(L.frame.img.data); markBase.ink = [L.glass.ink, L.frame.ink]; markBase.n = S.marks.length;
  }
  function overMarks() { // what lies over the marks: the cracks running across a failing pane, the glass left in a blown one's frame
    for (const f of S.failing) for (let i = 0; i < f.drawn; i++) webPx(f.pts[i]);
    for (const p of S.blown) shards(p);
  }
  function redrawMarks() {
    marksStale = false;
    for (const l of [L.glass, L.frame]) { l.img.data.fill(0); l.dirty = true; l.ink = false; }
    for (const p of S.cracked) if (!S.blown.has(p)) split(p);
    for (const p of S.crazed) if (!S.blown.has(p)) craze(p);
    for (const m of S.marks) if (m.onFrame || !S.blown.has(m.p)) drawMark(m);
    keepBase(); overMarks();
    const hole = holeImg || (holeImg = imageData()); hole.data.fill(0); // the shape of the blown panes, to cut out of the art
    for (const p of S.blown) for (const j of paneList[p]) hole.data[j * 4 + 3] = 255;
    holeX.putImageData(hole, 0, 0);
    flush();
  }

  // ---------- fluids ----------
  function blob(w, x0, y0, rad, inner, edge, rough = 0) {
    const out = rad * (1 + rough) * 1.000001, core = 0.7 * rad * (1 - rough) * 0.999999; // past out it is outside whatever the edge does, within core it is inner: no sums for either
    for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) {
      const h = hyp(x, y); if (h > out) continue;
      if (h <= core) { w(x0 + x, y0 + y, inner); continue; }
      const e = rough ? 1 + rough * Math.sin(Math.atan2(y, x) * 5 + x0) : 1, d = h / (rad * e); if (d <= 1) w(x0 + x, y0 + y, d > 0.7 ? edge : inner);
    }
  }
  function film(w, x0, y0, rx, ry, c, amt) { // drawn small it is a smaller patch, as open as ever: not the big one's dots pushed together
    if (T) { const t = T, x = Math.round(TX(x0)), y = Math.round(TY(y0)); T = null; film(w, x, y, Math.max(1, Math.round(rx * t.s)), Math.max(1, Math.round(ry * t.s)), c, amt); T = t; return; }
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d < 1 && (BAYER[(y0 + y) & 3][(x0 + x) & 3] + 0.5) / 16 < amt * (1 - d)) w(x0 + x, y0 + y, c); } }
  // k: "oil" a thick run that wanders and ends in a bulb, "thin" a quick 1-px streak (coolant); none: the first kind. hi: the glint at its foot
  const drip = (x, y, len, speed, c, wide, scr, k, hi) => S.drips.push({ x: scr ? x : TX(x), y: scr ? y : TY(y), len: T && !scr ? len * T.s : len, cur: 0, speed, c, wide, scr: !!scr, ...(k && { k }), ...(hi && { hi }) });
  function fromBelow(spread) { const ox = X0 + 40 + rnd() * (VW - 80); return [ox, DZ[0] === 1 ? H + 4 : sill(ox) + 4, -Math.PI / 2 + (rnd() - 0.5) * spread]; }
  /** The foot of the glass near column x: where a spill drawn small starts from, or it would never reach the window. */
  function sill(x) { const y = lowGlass(x); return Math.min(H, y + (H - y) * DZ[0]); }
  function lowGlass(x) { for (let y = H - 1; y > 60; y--) if (glassAt(x, y) || glassAt(x - 8, y) || glassAt(x + 8, y)) return y; return H; }
  const fromSide = (left, y) => (DZ[0] === 1 ? y : Math.min(y, lowGlass(left ? X0 + 24 : X1 - 24) - 12)); // the same for one that comes in from the side
  const about = (x, y) => { T = DZ[0] === 1 ? null : { x, y, s: DZ[0] }; };
  function glassSpot(y0, y1) { // a point on intact glass between those rows, on the biggest pane when it can
    let big = -1; for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && (big < 0 || paneList[q].length > paneList[big].length)) big = q;
    for (let k = 0; k < 300; k++) { const x = X0 + 20 + rnd() * (VW - 40), y = y0 + rnd() * (y1 - y0), p = paneAt(x, y); if (p >= 0 && !S.blown.has(p) && (p === big || k > 150)) return [Math.round(x), Math.round(y)]; }
    const j = paneList[0][(rnd() * paneList[0].length) | 0]; return [xOf(j), yOf(j)];
  }
  let wantV = null; // the look the host asked for: moduleHit(kind, { variant })
  const OIL = { core: OILC[0], body: OILC[6], glint: OILC[2], film: OILC[3], rim: OILC[4], hi: OILC[5] };
  function oilDrop(w, x, y, rad) { blob(w, x, y, rad, OIL.core, OIL.body, rad > 2 ? 0.25 : 0); if (rad >= 1.5) { w(x - rad * 0.45, y - rad * 0.5, OIL.hi); w(x + rad * 0.6, y + rad * 0.6, OIL.rim); } }
  function crown(w, cx, cy, R, c, runs, scr, k) { // a big splat: its body, spikes flung out round it ending in droplets, satellite drops, runs from its foot
    blob(w, cx, cy, R, c.core, c.body, 0.35);
    for (let n = 9 + (rnd() * 7 | 0), i = 0; i < n; i++) { const t = (i / n) * 6.28 + rnd() * 0.4, ct = Math.cos(t), st = Math.sin(t), L = R * (1.3 + rnd() * 1.2) + 2;
      for (let s = R * 0.8; s < L; s += 0.7) { const q = (s - R * 0.8) / (L - R * 0.8); w(cx + ct * s, cy + st * s, c.core); if (q < 0.4) w(cx + ct * s - st, cy + st * s + ct, c.body); }
      blob(w, cx + ct * L, cy + st * L, 0.8 + rnd() * 1.2, c.core, c.body); }
    for (let i = 0; i < 6 + rnd() * 8; i++) { const t = rnd() * 6.28, d = R * 1.6 + rnd() * R * 2; blob(w, cx + Math.cos(t) * d, cy + Math.sin(t) * d, 0.6 + rnd() * 1.2, c.core, c.body); }
    for (let t = -2.5; t < -1.3; t += 0.18) w(cx + Math.cos(t) * R * 0.6, cy + Math.sin(t) * R * 0.6, c.hi); // a glint along its top
    for (let t = 0.1; t < 1.5; t += 0.12) w(cx + Math.cos(t) * R, cy + Math.sin(t) * R, c.rim); // light through its thin lower edge
    for (let i = 0; i < runs; i++) drip(cx + (rnd() - 0.5) * R * 1.4, cy + R * 0.6, 20 + rnd() * 70, k === "oil" ? 0.05 + rnd() * 0.1 : 0.2 + rnd() * 0.3, c.core, rnd() < 0.5, scr, k, c.hi);
  }
  function oilOnScreen() { // oil on the screen itself (the camera / HUD), over the cockpit: a few splats, one big crown, or a smear dragged across
    const v = choose(rnd, [["splat", 2], ["crown", 1], ["smear", 1]]), cx = X0 + 40 + rnd() * (VW - 80), cy = 150 + rnd() * 130;
    if (v === "smear") { const L = 50 + rnd() * 60, bend = (rnd() - 0.5) * 0.03; let x = cx, y = cy, a = rnd() * 6.28;
      for (let s = 0; s < L; s++) { a += bend; x += Math.cos(a); y += Math.sin(a); const wd = 5 * (1 - s / L) + 1.5;
        for (let o = -Math.ceil(wd); o <= Math.ceil(wd); o++) { const X = Math.round(x - Math.sin(a) * o), Y = Math.round(y + Math.cos(a) * o), q = Math.abs(o) / wd;
          if (q > 1 || (s > L * 0.6 && (BAYER[Y & 3][X & 3] + 0.5) / 16 > (L - s) / (L * 0.4))) continue;
          SC(X, Y, q > 0.8 ? OIL.rim : (o + 16) % 3 === 0 ? OIL.body : OIL.core); if (o === -Math.ceil(wd) + 1 && rnd() < 0.3) SC(X, Y, OIL.hi); } }
      return; }
    if (v === "crown") crown(SC, cx, cy, 6 + rnd() * 5, OIL, 2 + (rnd() * 3 | 0), true, "oil");
    else for (let k = 0; k < 3 + rnd() * 3; k++) { const x = cx + (rnd() - 0.5) * 90, y = cy + (rnd() - 0.5) * 60, rad = 3 + rnd() * 6;
      blob(SC, x, y, rad, OILC[0], OIL.body, 0.25); SC(x - rad * 0.4, y - rad * 0.4, OILC[2]); SC(x - rad * 0.4 + 1, y - rad * 0.4, OILC[2]); SC(x + rad * 0.6, y + rad * 0.6, OIL.rim);
      if (rnd() < 0.7) drip(x, y + rad, 10 + rnd() * 40, 0.08 + rnd() * 0.15, OILC[0], rad > 5, true, "oil"); }
    for (let k = 0; k < 120; k++) { const a = rnd() * 6.28, d = 10 + rnd() * 70; SC(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, OIL.body); }
  }
  const FLUIDS = {
    engine() { // engine oil, thick and black-brown with amber edges and glints: a spray fan, one big gob, or a spatter flung from the side
      const v = choose(rnd, FLUID_VARIANTS.engine, wantV === "curtain" ? "spray" : wantV); // the curtain look was dropped; asking for it gets the spray
      if (v === "spray") { const [ox, oy, base] = fromBelow(0.9); about(ox, oy);
        film(F, Math.round(ox + Math.cos(base) * 110), Math.round(oy + Math.sin(base) * 110), 60 + (rnd() * 30 | 0), 45 + (rnd() * 20 | 0), OIL.film, 0.9);
        for (let k = 0; k < 12 + rnd() * 6; k++) {
          const a = base + (rnd() - 0.5) * 0.9, len = 60 + rnd() * 160;
          for (let s = 20; s < len; s += 1.5) {
            if (rnd() < 0.12) continue;
            const t = s / len, rad = Math.max(0.6, 3.6 * Math.pow(1 - t, 0.6) * (0.6 + rnd() * 0.6)), x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s;
            blob(F, x, y, rad, OIL.core, OIL.body); if (rad > 2 && rnd() < 0.3) F(x - 1, y - 1, OIL.glint); if (rad > 2.4 && rnd() < 0.25) F(x + rad * 0.6, y + rad * 0.6, OIL.rim);
            if (rad > 2.2 && rnd() < 0.05) drip(x, y + rad, 8 + rnd() * 30, 0.06 + rnd() * 0.12, OIL.core, rnd() < 0.4, false, "oil");
          }
        }
      } else if (v === "gob") { const [cx, cy] = glassSpot(70, 210); about(cx, cy); film(F, cx, cy, 40, 30, OIL.film, 0.6); crown(F, cx, cy, 7 + rnd() * 6, OIL, 3 + (rnd() * 4 | 0), false, "oil"); }
      else if (v === "spatter") { // droplets in a cone, each drawn out into a tail that points back where it came from
        const side = rnd() < 0.5, ox = side ? X0 - 6 : X1 + 6, oy = fromSide(side, 170 + rnd() * 110), base = side ? -(0.15 + rnd() * 0.45) : Math.PI + 0.15 + rnd() * 0.45; about(ox, oy);
        for (let k = 0; k < 80 + rnd() * 40; k++) { const a = base + (rnd() - 0.5) * 0.8, s = 40 + Math.pow(rnd(), 0.8) * 300, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 0.8 + rnd() * 2.6 * (1 - s / 400);
          for (let j = 1, n = 2 + rad * 3; j < n; j++) F(x - Math.cos(a) * j, y - Math.sin(a) * j, j < n * 0.5 ? OIL.core : OIL.body);
          oilDrop(F, x, y, rad); if (rad > 1.8 && rnd() < 0.3) drip(x, y + rad, 6 + rnd() * 20, 0.06 + rnd() * 0.08, OIL.core, false, false, "oil"); }
      }
      T = null; if (rnd() < 0.6) oilOnScreen(); // that is on your own screen, as near as ever
    },
    reactor() { // coolant, thin and quick, green or blue: a fine mist, a pinhole jet that arcs up the glass, or beads sweated over a wide patch
      const v = choose(rnd, FLUID_VARIANTS.reactor, wantV), C = COOLANT[rnd() < 0.5 ? 0 : 1], BEAD = [...C.bead, 210], HI = [...C.hi, 230], RUN = [...C.bead, 150];
      const bead = (x, y, rad) => { blob(F, x, y, rad, BEAD, BEAD); if (rad >= 0.9) F(x - 1, y - 1, HI); };
      const run = (x, y, len) => drip(x, y, len, 0.35 + rnd() * 0.6, RUN, false, false, "thin", HI);
      if (v === "mist") { const [ox, oy, base] = fromBelow(0.5); about(ox, oy);
        film(F, Math.round(ox + Math.cos(base) * 120), Math.round(oy + Math.sin(base) * 120), 80, 55, [...C.film, 40], 0.9);
        for (let k = 0; k < 1100; k++) { const a = base + (rnd() - 0.5) * 1.1, s = 20 + Math.pow(rnd(), 0.7) * 220; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...C.mist, 110 + rnd() * 100]); }
        for (let k = 0; k < 40; k++) { const a = base + (rnd() - 0.5) * 1, s = 40 + rnd() * 180, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s; bead(x, y, 1 + rnd()); if (rnd() < 0.25) run(x, y + 2, 6 + rnd() * 18); }
      } else if (v === "jet") { // a pinhole: a fine jet arcs up the glass, beading as it goes, and bursts into mist where it lands
        const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1, sp = 4 + rnd() * 1.3, gx = (rnd() - 0.5) * 0.05; let x = X0 + 40 + rnd() * (VW - 80), y = DZ[0] === 1 ? H + 2 : sill(x) + 2, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp; about(x, y);
        for (let k = 0; k < 160 && y > 8 && x > X0 && x < X1; k++) { x += vx; y += vy; vy += 0.035; vx += gx; if (k < 3) continue;
          F(x, y, [...C.mist, 230]); F(x + 1, y, [...C.mist, 170]); if (rnd() < 0.5) F(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, [...C.mist, 150]);
          if (rnd() < 0.3) bead(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, 0.9 + rnd() * 0.8); if (rnd() < 0.07) run(x, y + 1, 8 + rnd() * 30);
          if (vy > 1.2) break; }
        for (let k = 0; k < 320; k++) { const t = rnd() * 6.28, d = Math.pow(rnd(), 0.6) * 26; F(x + Math.cos(t) * d, y + Math.sin(t) * d * 0.7, [...C.mist, 90 + rnd() * 110]); }
        for (let k = 0; k < 10; k++) { const t = rnd() * 6.28, d = rnd() * 20, bx = x + Math.cos(t) * d, by = y + Math.sin(t) * d * 0.7; bead(bx, by, 0.8 + rnd()); if (rnd() < 0.4) run(bx, by + 2, 10 + rnd() * 40); }
      } else { // beads of every size over a wide patch, the big ones running in thin fast streaks
        const [cx, cy] = glassSpot(60, 220); about(cx, cy); film(F, cx, cy, 80, 55, [...C.film, 30], 0.45);
        for (let k = 0; k < 140 + rnd() * 60; k++) { const t = rnd() * 6.28, d = Math.sqrt(rnd()), x = cx + Math.cos(t) * d * 90, y = cy + Math.sin(t) * d * 60, big = rnd() < 0.25;
          bead(x, y, big ? 1.3 + rnd() * 0.9 : 0.7 + rnd() * 0.5); if (rnd() < (big ? 0.6 : 0.15)) run(x, y + 2, 6 + rnd() * 40); }
      }
    },
    hydraulics() { // hydraulic fluid, red and thinner than oil: spatter from the side, a pulsing jet, or a fine mist with a few big splats
      const v = choose(rnd, FLUID_VARIANTS.hydraulics, wantV), side = rnd() < 0.5, ox = side ? X0 - 4 : X1 + 4, oy = fromSide(side, 160 + rnd() * 100), base = (side ? 0 : Math.PI) + (rnd() - 0.5) * 0.6; about(ox, oy);
      const splat = (x, y, rad) => { blob(F, x, y, rad, HYD.core, HYD.rim, 0.3); F(x - rad * 0.4, y - rad * 0.4, HYD.hi); };
      const run = (x, y, wide) => drip(x, y, 6 + rnd() * 24, 0.3 + rnd() * 0.4, HYD.core, wide, false, null, HYD.hi);
      if (v === "spatter") {
        for (let k = 0; k < 7 + rnd() * 4; k++) { const a = base + (rnd() - 0.5) * 0.7, s = 30 + rnd() * 170, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 2 + rnd() * 4;
          splat(x, y, rad); if (rnd() < 0.5) run(x, y + rad - 1, rad > 3.5); }
        for (let k = 0; k < 160; k++) { const a = base + (rnd() - 0.5) * 0.9, s = 20 + rnd() * 220; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, HYD.rim); }
      } else if (v === "jet") { // pulsing: spurts strung along an arc, a run under most of them
        const sp = 4 + rnd() * 1.5, a = (side ? -0.35 : Math.PI + 0.35) + (rnd() - 0.5) * 0.4; let x = ox, y = oy, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
        let ph = 0, on = 4 + (rnd() * 3 | 0), off = 2 + (rnd() * 4 | 0);
        for (let k = 0; k < 120 && x > X0 - 8 && x < X1 + 8 && y < H; k++) { x += vx * (0.85 + rnd() * 0.3); y += vy; vy += 0.04; ph++;
          if (ph > on + off) { ph = 0; on = 3 + (rnd() * 4 | 0); off = 1 + (rnd() * 5 | 0); }
          if (ph > on) { if (rnd() < 0.3) F(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, HYD.rim); continue; }
          const rad = 0.9 + (ph === (on >> 1) ? 1 + rnd() : 0) + rnd() * 0.6; splat(x + (rnd() - 0.5) * 2, y + (rnd() - 0.5) * 2, rad); if (ph === on && rnd() < 0.7) run(x, y + rad, rad > 2); }
      } else { // a fine red mist, and a few big splats with crowns
        for (let k = 0; k < 600; k++) { const a = base + (rnd() - 0.5) * 0.9, s = 20 + Math.pow(rnd(), 0.8) * 230; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...HYD.mist, 90 + rnd() * 100]); }
        for (let k = 0; k < 2 + rnd() * 3; k++) { const a = base + (rnd() - 0.5) * 0.6, s = 60 + rnd() * 160; crown(F, ox + Math.cos(a) * s, oy + Math.sin(a) * s, 2.5 + rnd() * 2.5, HYD, 1 + (rnd() * 2 | 0), false, null); }
      }
    },
    leak() { // the slow leaky-pipe kind
      const j = paneList[0][(rnd() * paneList[0].length) | 0], x = xOf(j), y = Math.min(yOf(j), 150); about(x, y);
      blob(F, x, y, 3 + rnd() * 3, OILC[0], OILC[1]); F(x - 2, y - 2, OILC[2]);
      for (let k = 0; k < 3; k++) drip(x - 3 + rnd() * 6, y + 3, 20 + rnd() * 60, 0.1 + rnd() * 0.15, OILC[1], k === 0);
    },
  };
  function wind(x, y) { // air rushing to a blown pane: [ux, uy, strength, dist], strong in the blast, then a draft while it stays open
    if (!S.vent) return null; const dx = S.vent.x - x, dy = S.vent.y - y, d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d, S.vent.t > 0 ? S.vent.force * (0.35 + 0.6 * (S.vent.t / 240)) : 0.04 + 0.18 * S.air, d];
  }
  // Which way is down in the cabin, in screen pixels (setDown): [0, 1] when she stands. Wires hang that way, sparks,
  // debris and foam fall that way, drips run that way, flames, embers and smoke lean away from it.
  let DN = [0, 1], TILT = false;
  function wire(ax, ay, len, upto, rest, col, thick) { // rest(k) = the hanging x at k; returns the tip
    const w = wind(ax, ay); let x = ax, y = ay;
    for (let k = 0; k <= upto; k++) {
      const t = k / len; x = rest(k); y = ay + k;
      if (w) { const b = w[2] * Math.pow(t, 0.7), reach = Math.min(k, w[3]), fl = Math.sin(frame * 0.7 + k * 0.45) * w[2] * 2.2 * t;
        x = x * (1 - b) + (ax + w[0] * reach) * b - w[1] * fl; y = y * (1 - b) + (ay + w[1] * reach) * b + w[0] * fl; }
      if (TILT) { const dx = x - ax, dy = y - ay; x = ax + dx * DN[1] + dy * DN[0]; y = ay - dx * DN[0] + dy * DN[1]; } // the whole run turns about its fixing to hang the new way
      px(x, y, col); if (thick) px(x + 1, y, col);
    }
    return [x, y];
  }
  function stepDrips() {
    for (const d of S.drips) {
      if (d.cur >= d.len) continue; const wr = d.scr ? SC : F;
      const slim = !d.scr && DZ[0] < 0.7; // far off, a run is a pixel wide
      const before = d.cur | 0; d.cur = Math.min(d.len, d.cur + d.speed);
      if (TILT) d.x += Math.max(-2, Math.min(2, DN[0] / Math.max(0.35, Math.abs(DN[1])))) * ((d.cur | 0) - before); // what runs from here on runs slantwise
      const w = wind(d.x, d.y + d.cur); if (w) { d.x += w[0] * w[2] * 0.6; d.y += w[1] * w[2] * 0.4; }
      const done = d.cur >= d.len, end = d.y + d.len;
      if (d.k === "oil") { // viscous: a thick run that wanders a pixel now and then, its bulb sagging at the foot
        for (let y = before; y <= (d.cur | 0); y++) { if (y > 3 && rnd() < 0.04) d.x += rnd() < 0.5 ? 1 : -1;
          wr(d.x, d.y + y, OILC[0]); if (slim) continue; wr(d.x + 1, d.y + y, d.wide || y < d.len * 0.4 ? OIL.body : OILC[4]); if (d.wide && y < d.len * 0.2) wr(d.x - 1, d.y + y, OIL.body); }
        if (done && slim) { wr(d.x, end + 1, OILC[0]); wr(d.x + 1, end + 1, OIL.body); }
        else if (done) { blob(wr, Math.round(d.x) + 0.5, end + 1, d.wide ? 2 : 1.4, OILC[0], OIL.body); wr(d.x + 2, end + 2, OILC[4]); wr(d.x, end, OILC[5]); }
      } else if (d.k === "thin") { // a quick 1-px streak with a bead at its foot
        for (let y = before; y <= (d.cur | 0); y++) wr(d.x, d.y + y, d.c);
        if (done) { wr(d.x, end + 1, d.c); wr(d.x + 1, end + 1, d.c); wr(d.x, end, d.hi || d.c); }
      } else {
        for (let y = before; y <= (d.cur | 0); y++) { wr(d.x, d.y + y, d.c); if (slim) continue; if (d.wide || y < d.len * 0.3) wr(d.x + 1, d.y + y, d.c); if (y < d.len * 0.12) wr(d.x - 1, d.y + y, d.c); }
        if (done) { wr(d.x, end + 1, d.c); wr(d.x + 1, end + 1, d.c); wr(d.x, end - 1, d.hi || OILC[2]); }
      }
    }
    if (S.drips.some((d) => d.cur >= d.len)) S.drips = S.drips.filter((d) => d.cur < d.len); // a run that has stopped is all in its layer now
  }
  // ---------- fire: pixel flames that rise (cabin gravity), a fireball in zero-G, out when a pane blows ----------
  const FW = 20, FH = 34;
  /** fuel: a FUELS key (its flame colours and smoke); by default the module's own (MODULE_FUEL), else "plain". w: how wide its base spreads. */
  function addFire(x, y, i, mod = null, fuel = null) { const id = ++S.fireSeq; S.fires.push({ id, mod, x: Math.round(x), y: Math.round(y), i, heat: new Uint8Array(FW * FH), ph: rnd() * 6.28, air: 1,
    fuel: own(FUELS, fuel) ? fuel : (own(MODULE_FUEL, mod) && MODULE_FUEL[mod]) || "plain", w: 0.65 + rnd() * 0.35, flare: 0 }); return id; }
  const fuelOf = (f) => (own(FUELS, f.fuel) ? FUELS[f.fuel] : FUELS.plain);
  function fireSpot(mod) { // the base of a fire at that module's instrument, or by the console when it has none
    const i = INST.find((q) => q.mod === mod && q.t !== "switches");
    if (i) return [i.cx, Math.min(H - 4, i.cy + Math.min(10, (i.rad || 8) * 0.5))];
    const s = MODULE_SPOTS(); return s[mod === "engine" ? 0 : mod === "power_core" ? 2 : 1];
  }
  function foam(f) { for (let k = 0; k < 40; k++) P.push({ k: "foam", x: f.x, y: f.y - 4, vx: (rnd() - 0.5) * 2, vy: -rnd() * 1.5, life: 0, max: 30 + rnd() * 20 }); }
  function extinguish(which) { // undefined = every fire, a number = that fire, a string = the fires at that module
    const out = S.fires.filter((f) => which == null || (typeof which === "number" ? f.id === which : f.mod === which));
    for (const f of out) foam(f);
    S.fires = S.fires.filter((f) => !out.includes(f)); return out.length;
  }
  function stepFire(f, lean) { // heat-rises fire: each cell copies the one below, cooling and drifting; it sways, and now and then flares up
    if (f.flare > 0) f.flare--; else if (rnd() < 0.006 * f.i * f.air) f.flare = 20 + ((rnd() * 30) | 0);
    const base = Math.round(18 * clamp01(f.i * f.air)), top = base ? Math.min(18, base + (f.flare ? 3 : 0) + (fuelOf(f).arcs ? 2 : 0)) : 0, wd = (FW / 2) * (f.w || 1), sw = Math.sin(frame * 0.021 + f.ph);
    for (let x = 0; x < FW; x++) { const edge = 1 - Math.abs(x - FW / 2 + 0.5) / wd; f.heat[(FH - 1) * FW + x] = top && edge > 0 && rnd() < 0.9 * edge + 0.1 ? Math.max(1, Math.round(top * (0.55 + 0.45 * edge))) : 0; }
    for (let y = 1; y < FH; y++) { const rl = lean + (rnd() < Math.abs(sw) * 0.3 ? Math.sign(sw) : 0); for (let x = 0; x < FW; x++) {
      const v = f.heat[y * FW + x]; if (!v) { f.heat[(y - 1) * FW + x] = 0; continue; }
      const r = (rnd() * 3) | 0, dx = Math.max(0, Math.min(FW - 1, x - r + 1 + rl));
      f.heat[(y - 1) * FW + dx] = Math.max(0, v - (r & 1) - (rnd() < 0.3 ? 1 : 0));
    } }
  }
  function scorch(f) { // a burning fire chars what it licks; the burn stays after it goes out (until repaired)
    const z = sizeAt(f.x, f.y), rx = (7 + 6 * f.i) * z, ry = (14 + 12 * f.i) * z;
    for (let k = 0; k < 4; k++) {
      const a = rnd() * 6.28, d = Math.pow(rnd(), 0.7), x = f.x + Math.cos(a) * rx * d, y = f.y - ry * 0.55 + Math.sin(a) * ry * d;
      if (!frameAt(x, y)) continue;
      const base = y > f.y - 6 * z;
      put(L.burn, x, y, base ? [10, 7, 6, 110] : d < 0.5 ? [16, 11, 8, 70] : [22, 16, 12, 40]);
      if (base && rnd() < 0.08) put(L.burn, x, y, [60, 22, 10, 200]); // a glowing ember speck in the char
    }
  }
  // A flame is some hundreds of opaque pixels in a small box: they are written into a little picture and laid on with one
  // call. plot() takes what px() takes; a pixel outside the box, or a colour that is not plain hex, goes straight to px().
  const PLOT = 64, plotImg = imageData(PLOT, PLOT), plotC = canvasOf(PLOT, PLOT), plotX = plotC.getContext("2d"), plot32 = new Uint32Array(plotImg.data.buffer, plotImg.data.byteOffset, PLOT * PLOT), hexes = new Map();
  let plotAt = null, plotW = 0, plotH = 0;
  const hex32 = (c) => { let v = hexes.get(c); if (v === undefined) { v = 0; if (/^#[0-9a-f]{6}$/i.test(c)) { rgb8[0] = parseInt(c.slice(1, 3), 16); rgb8[1] = parseInt(c.slice(3, 5), 16); rgb8[2] = parseInt(c.slice(5, 7), 16); rgb8[3] = 255; v = rgb32[0]; } hexes.set(c, v); } return v; };
  function plotBegin(x0, y0, w, h) { if (!PF.cache || w > PLOT || h > PLOT) { plotAt = null; return; } plotAt = [x0, y0]; plotW = w; plotH = h; plot32.fill(0); }
  function plot(x, y, c) {
    if (!plotAt) return px(x, y, c);
    const i = Math.round(x) - plotAt[0], j = Math.round(y) - plotAt[1], v = hex32(c);
    if (!v || i < 0 || j < 0 || i >= plotW || j >= plotH) return px(x, y, c);
    plot32[j * PLOT + i] = v;
  }
  function plotEnd() { if (!plotAt) return; plotX.putImageData(plotImg, 0, 0, 0, 0, plotW, plotH); vx.drawImage(plotC, 0, 0, plotW, plotH, plotAt[0], plotAt[1], plotW, plotH); plotAt = null; }
  function drawFire(f) { // the base curves into a mound (sides tucked up), its lowest pixels flicker, over an ember bed
    const pal = fuelOf(f).pal, lift = (x) => Math.round(Math.pow(Math.abs(x - FW / 2 + 0.5) / (FW / 2), 1.6) * 7 + 1.2 * Math.sin(x * 1.7 + f.ph)), z = sizeAt(f.x, f.y), dot = z === 1 ? plot : (x, y, c) => plot(f.x + (x - f.x) * z, f.y + (y - f.y) * z, c);
    plotBegin(f.x - FW / 2, f.y - FH - 10, FW, FH + 16);
    if (f.air > 0) for (let x = 2; x < FW - 2; x++) { const e = 1 - Math.abs(x - FW / 2 + 0.5) / (FW / 2), h = Math.round(e * 2.5 + (rnd() < 0.3 ? 1 : 0));
      for (let y = 0; y <= h; y++) dot(f.x - FW / 2 + x, f.y + 2 - y - lift(x) * 0.4, y === h ? (rnd() < 0.3 ? "#ffb33c" : "#c8501a") : rnd() < 0.15 ? "#e8721c" : "#5a1c0c"); }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const v = f.heat[y * FW + x]; if (!v) continue;
      if (y >= FH - 3 && rnd() < (y - (FH - 4)) * 0.25) continue; // ragged bottom edge
      dot(f.x - FW / 2 + x, f.y - FH + 1 + y - lift(x), pal[v]);
    }
    plotEnd();
  }
  function drawFireball(f) { // zero-G: flame has nowhere to rise, so it balls up and wobbles, shedding globs
    const z = sizeAt(f.x, f.y), Rr = (4 + 7 * f.i) * z, cx = f.x, cy = f.y - 8 * z, t = frame, pal = fuelOf(f).pal, span = Math.ceil(Rr * 2.8) + 3;
    plotBegin(Math.round(cx - Rr * 1.4) - 1, Math.round(cy - Rr * 1.4) - 1, span, span);
    for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
      const a = Math.atan2(y, x), e = 1 + 0.2 * Math.sin(a * 3 + t * 0.11 + f.ph) + 0.1 * Math.sin(a * 7 - t * 0.19), d = hyp(x, y) / (Rr * e);
      if (d > 1) continue;
      const c = d < 0.3 ? pal[18] : d < 0.55 ? pal[15] : d < 0.78 ? pal[11] : d < 0.92 ? pal[7] : (BAYER[(cy + y) & 3][(cx + x) & 3] < 8 ? "#5a6cff" : "#3a2a6e");
      plot(cx + x, cy + y, c);
    }
    plotEnd();
    if (rnd() < 0.15 * f.i) { const a = rnd() * 6.28; P.push({ k: "glob", x: cx + Math.cos(a) * Rr, y: cy + Math.sin(a) * Rr, vx: Math.cos(a) * 0.25, vy: Math.sin(a) * 0.25, life: 0, max: 50 + rnd() * 40 }); }
  }

  // ---------- particles: sparks, smoke, shards, foam, globs ----------
  const P = [];
  const SMOKE_TONES = [["#2e2c2c", "#1e1c1d"], ["#5c5c62", "#46464c"], ["#8c8e96", "#6c6e76"]]; // black (oil), grey, pale (electrics, coolant)
  const puffs = SMOKE_TONES.map(([hi, lo]) => [2, 3, 4, 5, 6, 8, 10].map((r) => { // dithered smoke puff sprites on the pixel grid, one set per tone
    const c = canvasOf(r * 2 + 1, r * 2 + 1), x = c.getContext("2d");
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d <= 1 && (BAYER[(j + 16) & 3][(i + 16) & 3] + 0.5) / 16 < 1 - d * 0.8) { x.fillStyle = d < 0.5 ? hi : lo; x.fillRect(i + r, j + r, 1, 1); } }
    return c; }));
  // spark kinds: hot (bullets, the default), melt (a beam: molten drops that fall heavy), grind (a collision: fast streaks one way), blue (an electrical arc)
  const SPARK = { hot: ["#fff6c8", "#ffb33c", "#c0501c"], melt: ["#ffffff", "#ff8a40", "#a02010"], grind: ["#fffbe0", "#ffd060", "#e07020"], blue: ["#ffffff", "#a8d0ff", "#4a6ad8"], plasma: SYSTEMS.plasma.colours, emp: SYSTEMS.emp.colours };
  function nearestFrame(x, y) { // nearest strut/frame pixel, for sparks
    let best = null, bd = 1e9;
    for (let k = 0; k < 600; k++) { const j = frameList[(rnd() * frameList.length) | 0], fx = xOf(j), fy = yOf(j), d = (fx - x) ** 2 + (fy - y) ** 2; if (d < bd) { bd = d; best = [fx, fy]; } }
    return best || [x, y];
  }
  function sparks(x, y, n, up, kind) {
    const dir = rnd() * 6.28, z = sizeAt(x, y), far = z !== 1 && { z }; // z: thrown less far, and falling slower, in a bigger room
    for (let k = 0; k < n; k++) {
      if (kind === "grind") { const a = dir + (rnd() - 0.5) * 0.7, v = (1.6 + rnd() * 2.2) * z; P.push({ ...far, k: "spark", s: kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 14 + rnd() * 16 }); continue; }
      const a = (up ? -Math.PI / 2 : 0) + (rnd() - 0.5) * (up ? 2.2 : 6.28), v = (kind === "melt" || kind === "plasma" ? 0.3 + rnd() * 1 : 0.6 + rnd() * 1.8) * z;
      P.push({ ...far, k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: (kind === "blue" ? 10 : kind === "melt" ? 30 : 20) + rnd() * 25, ...(kind && kind !== "hot" && { s: kind }) });
    }
  }
  const smokePuff = (x, y, vx, vy, max, tone, z = sizeAt(x, y)) => P.push({ ...(z !== 1 && { z }), k: "smoke", x, y, vx: vx * z, vy: vy * z, life: 0, max, ...(tone != null && tone !== 1 && { tone }) });
  const MODULE_SPOTS = () => [[40 + rnd() * 60, 286], [300 + rnd() * 60, 286], [170 + rnd() * 60, 292]];

  // ---------- hits ----------
  function aimFromDirection(angle) { // a point on the side the shot came from: glass mostly, the frame a third of the time
    const th = angle ?? rnd() * 6.28, wantFrame = rnd() < 0.33;
    for (let k = 0; k < 400; k++) {
      const s = 0.15 + rnd() * 0.85, x = 200 + Math.cos(th) * s * (190 + OX) + (rnd() - 0.5) * 40, y = 140 + Math.sin(th) * s * 130 + (rnd() - 0.5) * 40;
      if (wantFrame ? frameAt(x, y) && frameAt(x + 4, y) && frameAt(x - 4, y) && frameAt(x, y + 4) && frameAt(x, y - 4) && y < 270 : glassAt(x, y)) return [x | 0, y | 0];
    }
    const j = paneList[0][(rnd() * paneList[0].length) | 0]; return [xOf(j), yOf(j)];
  }
  function podOver(c) { // anything fitted overhead (pods, lamp strips) in the way of wires hanging from column c
    for (let y = 0; y < 110; y++) for (let x = c - 6; x <= c + 6; x++) if (x >= X0 && x < X1 && SOLID[at(x, y)]) return true;
    return false;
  }
  function ceilingAnchor(x) { // the nearest column where the ship's structure reaches the top edge; wires come out of its lower lip
    for (let k = 0; k < 800; k++) { const c = Math.round(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); if (c < X0 + 8 || c > X1 - 8) continue;
      if (frameAt(c, 0) && frameAt(c - 3, 0) && frameAt(c + 3, 0) && !podOver(c)) { let y = 0; while (y < 30 && frameAt(c, y + 1)) y++; return [c, Math.max(3, y - 2)]; } }
    return null;
  }
  function dropWires(x) { // a ceiling panel gives: a bundle of wires falls from the structure overhead and swings
    if (S.drops.length >= MAX_DROPS) return; // each swinging bundle costs a frame; past six the ceiling is down already
    const top = ceilingAnchor(x ?? X0 + 30 + rnd() * (VW - 60)); if (!top) return;
    const [x0, y0] = top, n = 2 + (rnd() * 4 | 0), z = DZ[0];
    S.marks.push({ type: "tear", x: x0, y: y0, p: -1, seed: (rnd() * 1e9) | 0, onFrame: true, t0: 0 }); redrawMarks();
    S.drops.push({ x: x0, y0, cur: 0, swing: 7, wires: Array.from({ length: n }, () => ({ len: (30 + rnd() * 70) * z, col: WIRE[(rnd() * WIRE.length) | 0], dx: (rnd() - 0.5) * 16 * z, ph: rnd() * 6.28, sway: (1 + rnd() * 2.5) * z, live: rnd() < 0.5, thick: rnd() < 0.3 && z > 0.7 })) });
    for (let k = 0; k < 8; k++) P.push({ k: "spark", x: x0 + (rnd() - 0.5) * 10, y: y0, vx: (rnd() - 0.5) * 1.5, vy: rnd(), life: 0, max: 20 + rnd() * 20 });
    emit("wires", { x: x0, y: y0 });
  }
  function setHull(v) { // crossing half and a quarter brings the ceiling down and knocks out an instrument
    if (num(v, NaN) !== num(v, 0)) return; // not a number: the hull stays as it is
    const before = S.hull; S.hull = clamp01(+v);
    if (S.hull < before) for (const th of [0.5, 0.25]) if (before >= th && S.hull < th) { dropWires(); const l = liveInst(); breakInstrument(l[(rnd() * l.length) | 0], 1); }
  }
  const SPARK_OF = { bullet: "hot", laser: "melt", missile: "hot", collision: "grind", plasma: "plasma", arc: "blue", flame: "hot", flak: "hot" };
  /** An EMP: no mark and nothing broken. Its ring runs over the cockpit, the live instruments spark, and the lights are out for a moment. */
  function emp(x, y) {
    const on = online(); waves.push({ x, y, t: 0 }); kickFrom(x, y, 1, 0);
    if (on) for (const i of INST) if (rnd() < 0.5) { S.arcs.push({ x: i.cx, y: i.cy + 4, t: 4 + ((rnd() * 8) | 0) }); sparks(i.cx, i.cy, 4, true, "emp"); }
    if (on || dark > 0) { dark = EMP_FRAMES; emit("emp", { x: Math.round(x), y: Math.round(y), seconds: EMP_FRAMES / 60 }); }
  }
  /** Soot over the console where a flame rolled across it. */
  function soot(x, y) { const z = DZ[1]; for (let j = -16; j <= 5; j++) for (let i = -15; i <= 15; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j, d = Math.hypot(i / 14, (j + 5) / 11) / z; if (d < 1 && consoleAt(X, Y) && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - d) * 1.2) S.conFx.push([X, Y, "#0c0909"]); } if (S.conFx.length > CONFX_PACK) S.conFx = packFx(S.conFx); }
  function hit(type = "bullet", x, y, angle, opts) {
    if (!own(WEAPONS, type)) type = "bullet";
    const aimed = num(x, NaN) === num(x, 0) && num(y, NaN) === num(y, 0); // a point needs both numbers; without them it comes from the angle
    if (aimed) { x = +x; y = +y; } else [x, y] = aimFromDirection(angle);
    if (type === "emp") return emp(x, y);
    const w = WEAPONS[type], p = paneAt(x, y), light = type === "chip" || type === "scrape";
    if (ownHull) setHull(S.hull - w.dmg);
    if (light) { // a light knock: a nudge, a few sparks, a pit or a scratch; it never drops wires or breaks an instrument
      kickFrom(x, y, 0.8, 0);
      if (consoleAt(x, y)) return sparks(x, y, 3, true);
      const m = { type, x: x | 0, y: y | 0, p, seed: (rnd() * 1e9) | 0, t0: frame }; if (aimed && typeof angle === "number") m.a = angle;
      sparks(x, y, 3, false);
      if (frameAt(x, y)) { m.onFrame = true; S.marks.push(m); return markAdded(worn()); }
      if (p < 0 || S.blown.has(p)) return; // off the cockpit, or through an empty frame
      S.marks.push(m); return wear(p, type, x, y);
    }
    if (rnd() < { bullet: 0.05, laser: 0.05, missile: 0.4, collision: 0.3, plasma: 0.05, arc: 0.2, flame: 0, flak: 0.15 }[type]) dropWires();
    if (type === "arc" && !calm) zap = 42; // the lights stutter three times (not in reduced motion)
    hitBlast(type, x, y, angle); S.rings.push({ x, y, t: 0, big: type === "missile" }); kickFrom(x, y, w.shake * 1.6, type === "missile" ? 26 : type === "collision" ? 20 : 12);
    const sk = SPARK_OF[type];
    if (type === "flame") { for (let k = 0; k < 14; k++) P.push({ k: "ember", x: x + (rnd() - 0.5) * 16, y: y - rnd() * 8, vx: (rnd() - 0.5) * 0.5, vy: -0.4 - rnd() * 0.8, life: 0, max: 30 + rnd() * 40 }); for (let k = 0; k < 3; k++) smokePuff(x + (rnd() - 0.5) * 12, y - 12, (rnd() - 0.5) * 0.3, -0.3, 130, 0);
      if (consoleAt(x, y)) return soot(x, y); } // it licks at the instruments and breaks none
    if (type === "flak" && consoleAt(x, y)) for (let k = 0; k < 5; k++) { const a = rnd() * 6.28, d = 4 + rnd() * 14; metalHoleFx(S.conFx, (x + Math.cos(a) * d) | 0, (y + Math.sin(a) * d * 0.7) | 0, false); }
    if (consoleAt(x, y)) { if (!breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 20 : 3)) { metalHoleFx(S.conFx, x | 0, y | 0, type === "missile"); if (S.conFx.length > CONFX_PACK) S.conFx = packFx(S.conFx); } sparks(x, y, 14, true, sk); return; }
    const m = { type, x, y, p, seed: (rnd() * 1e9) | 0, t0: frame };
    if (typeof angle === "number") m.a = angle; // the way it came in: a glancing round runs along it, a collision breaks from that side
    if (opts && opts.variant) m.v = opts.variant; // ask for one look (MARK_VARIANTS)
    if (frameAt(x, y)) { // the shot hit the ship's structure: damage inside the cabin
      if (type !== "flame") breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 30 : 8);
      m.onFrame = true; S.marks.push(m); sparks(x, y, type === "missile" ? 30 : type === "laser" ? 9 : 14, false, sk);
      if (type === "missile") { for (let k = 0; k < 6; k++) smokePuff(x, y, (rnd() - 0.5) * 0.6, -0.2 - rnd() * 0.3, 120, 0);
        for (let k = 0; k < 7; k++) { const a = rnd() * 6.28, v = 0.6 + rnd() * 1.4, z = sizeAt(x, y); P.push({ k: "debris", x, y, vx: Math.cos(a) * v * z, vy: (Math.sin(a) * v - 0.6) * z, life: 0, max: 60 + rnd() * 30, c: ["#5a5a64", "#3a3a40", "#8a8f99", "#2a2622"][(rnd() * 4) | 0] }); } }
      return markAdded(worn());
    }
    const [fx, fy] = nearestFrame(x, y); sparks(fx, fy, type === "missile" ? 26 : type === "laser" ? 7 : 10, false, sk);
    if (p < 0 || S.blown.has(p)) return; // off the view, or through an empty frame
    S.marks.push(m); wear(p, type, x, y);
  }
  // ---------- a pane giving way: cracks race across it from where it broke, it holds a moment, then it goes ----------
  const failing = (p) => S.failing.some((f) => f.p === p);
  const okPane = (p) => Number.isInteger(p) && p >= 0 && p < paneList.length; // a pane this view has
  const biggestPane = () => { let p = -1, n = -1; for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && !failing(q) && paneList[q].length > n) { n = paneList[q].length; p = q; } return p; };
  function web(f) { // the cracks of a failing pane, as pixels sorted by how far the break has to run to reach them
    const r = mulberry(f.seed), pts = [], on = (x, y) => paneAt(x, y) === f.p, n = 9 + ((r() * 6) | 0), ang = [];
    const walk = (x, y, a, s, len, depth) => {
      for (let k = 0; k < len; k++) {
        if (k % 4 === 0) a += (r() - 0.5) * 0.2;
        x += Math.cos(a); y += Math.sin(a); s++;
        if (!on(Math.round(x), Math.round(y))) return;
        pts.push([Math.round(x), Math.round(y), s, depth ? 1 : 0]);
        if (depth < 1 && k > 12 && r() < 0.012) walk(x, y, a + (r() < 0.5 ? -1 : 1) * (0.35 + r() * 0.5), s, 15 + r() * 40, depth + 1);
      }
    };
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + (r() - 0.5) * 0.5; ang.push(a); walk(f.x, f.y, a, 0, 400, 0); }
    for (let R = 6 + r() * 3; R < 260; R *= 1.45 + r() * 0.25) // the rings of a spider web, each arc between two rays, not all of them
      for (let k = 0; k < n; k++) { if (r() < 0.2) continue; const a0 = ang[k], a1 = k + 1 < n ? ang[k + 1] : ang[0] + 6.28, sag = 0.88 + r() * 0.1;
        for (let a = a0; a < a1; a += 0.8 / R) { const u = (a - a0) / (a1 - a0), rr = R * (sag + (1 - sag) * Math.abs(u * 2 - 1)), x = Math.round(f.x + Math.cos(a) * rr), y = Math.round(f.y + Math.sin(a) * rr); if (on(x, y)) pts.push([x, y, R * 1.2, 2]); } }
    pts.sort((a, b) => a[2] - b[2]);
    f.reach = pts.length ? pts[pts.length - 1][2] : 1; f.pts = pts; f.drawn = 0;
    return f;
  }
  const FAIL_FRAMES = 26; // about 0.43 s from the first crack to the blowout
  const failTarget = (f) => { const u = Math.min(1, f.t / (FAIL_FRAMES * 0.62)), R = f.reach * (1 - Math.pow(1 - u, 2.2)); let i = f.drawn; while (i < f.pts.length && f.pts[i][2] <= R) i++; return i; };
  const webPx = ([x, y, , k]) => { if (k === 0) { G(x, y, CR); G(x + 1, y + 1, CS); } else if (k === 1) G(x, y, CR); else { G(x, y, [228, 236, 255, 220]); G(x, y + 1, CS); } };
  function fail(p, x, y) { // a pane past what it can take: it starts to go, and blows out FAIL_FRAMES later; true when it starts
    if (p == null) p = biggestPane();
    if (!okPane(p) || S.blown.has(p) || failing(p)) return;
    if (x == null || paneAt(x, y) !== p) { const m = S.marks.filter((q) => q.p === p && !q.onFrame).pop(), j = paneList[p][(rnd() * paneList[p].length) | 0]; [x, y] = m ? [m.x, m.y] : [xOf(j), yOf(j)]; }
    const f = web({ p, x: Math.round(x), y: Math.round(y), seed: (rnd() * 1e9) | 0, t: 0 });
    S.failing.push(f); S.shake = Math.max(S.shake, 3);
    emit("crack", { pane: p, x: f.x, y: f.y, seconds: FAIL_FRAMES / 60 });
    return true;
  }
  function stepFailing() {
    for (const f of S.failing.slice()) {
      f.t++; const to = failTarget(f); for (; f.drawn < to; f.drawn++) webPx(f.pts[f.drawn]);
      if (f.t % 7 === 0) S.shake = Math.max(S.shake, 2); // the frame groans
      if (f.t >= FAIL_FRAMES) { S.failing.splice(S.failing.indexOf(f), 1); blowout(f.p, true); }
    }
  }
  function blowout(p, now) {
    if (p == null) p = biggestPane();
    if (!okPane(p) || S.blown.has(p)) return;
    if (!now) return fail(p);
    S.failing = S.failing.filter((f) => f.p !== p);
    const force = Math.max(0.08, S.air); // already decompressed? then the pane just pops and drifts out
    S.blown.add(p); S.shake = Math.round(4 + 20 * force); S.vent = { x: paneInfo[p].cx, y: paneInfo[p].cy, t: Math.round(240 * force), force };
    const fl32 = px32(L.fluid), sc32 = px32(L.screen);
    for (const j of paneList[p]) { fl32[j] = 0; sc32[j] = 0; if (rnd() < 0.02) { const x = xOf(j), y = yOf(j); P.push({ k: "shard", x, y, vx: ((paneInfo[p].cx - x) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), vy: ((paneInfo[p].cy - y) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), life: 0, max: (30 + rnd() * 30) / (0.25 + 0.75 * force) }); } }
    { // and bigger pieces among the grit: a few plates of glass and a scatter of mid-sized ones, tumbling away as they go
      const n = paneList[p].length, big = Math.min(9, 3 + ((n / 3500) | 0)), mid = Math.min(16, 4 + ((n / 1600) | 0)), sp = 0.25 + 0.75 * force;
      for (let k = 0; k < big + mid; k++) {
        const j = paneList[p][(rnd() * n) | 0], x = xOf(j), y = yOf(j), s = (k < big ? 6 + rnd() * 5 : 2 + rnd() * 1.8) * DZ[0], nv = 4 + ((rnd() * 3) | 0), shape = [];
        for (let v = 0; v < nv; v++) shape.push([(v / nv) * 6.28 + (rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.5]);
        const slow = k < big ? 0.6 : 0.9;
        P.push({ k: "chunk", x, y, vx: ((paneInfo[p].cx - x) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, vy: ((paneInfo[p].cy - y) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.35, s, shape, g: (rnd() * 40) | 0, life: 0, max: (55 + rnd() * 45) / (0.35 + 0.65 * force) });
      }
    }
    for (let k = 0; k < 30 * force; k++) { const j = frameList[(rnd() * frameList.length) | 0]; P.push({ k: "debris", x: xOf(j), y: yOf(j), vx: 0, vy: 0, life: 0, max: 200, c: ["#8a8f99", "#a89c84", "#5a5048", "#6c6258", "#3a3a40"][(rnd() * 5) | 0] }); }
    L.fluid.dirty = true; L.screen.dirty = true; S.drips = S.drips.filter((d) => d.scr || paneAt(d.x, d.y) !== p);
    if (PF.cache) marksStale = true; else redrawMarks();
    emit("blowout", { pane: p, force, x: Math.round(paneInfo[p].cx), y: Math.round(paneInfo[p].cy) });
  }
  function moduleHit(kind, opts) { // something burst below the console: engine oil, reactor coolant, hydraulic fluid, or a slow leak
    if (!own(FLUIDS, kind)) return; wantV = (opts && opts.variant) || null; try { FLUIDS[kind](); } finally { T = null; wantV = null; }
    if (kind !== "leak") { S.damaged[kind] = (S.damaged[kind] || 0) + 1; if (ownHull) setHull(S.hull - 0.05); kickFrom(200, 300, 6, 0); breakModule({ engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind], 1, true); const [sx, sy] = MODULE_SPOTS()[kind === "engine" ? 0 : kind === "reactor" ? 2 : 1]; sparks(sx, sy, 18, true); heavyBlast("pop", sx, sy - 6, 16, MODULE_BLAST[kind] || "fuel", "in"); if (ownFires && rnd() < 0.35) addFire(sx, sy, 0.4 + rnd() * 0.4, { engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind]); }
  }
  function repair() { // in stages: fires out, fluids cleaned, panes reglazed, crazing, then marks
    const anyFluid = [L.fluid, L.screen].some(inked);
    if (S.fires.length) { for (const f of S.fires) foam(f); S.fires = []; }
    else if (anyFluid || S.drips.length) { for (const l of [L.fluid, L.screen]) { l.img.data.fill(0); l.dirty = true; } S.drips = []; }
    else if (S.failing.length) S.failing.pop(); // caught in time: the pane holds, cracked
    else if (S.blown.size) { const p = [...S.blown].pop(); S.blown.delete(p); S.crazed.delete(p); S.hits[p] = 0; S.marks = S.marks.filter((m) => m.onFrame || m.p !== p); if (!S.blown.size) { S.vent = null; S.air = 1; } }
    else if (S.crazed.size) { const p = [...S.crazed].pop(); S.crazed.delete(p); S.hits[p] = Math.min(Math.floor(S.hits[p] / 2), limitOf(p) * 0.9); }
    else if (S.marks.length || S.cracked.size || S.drops.length || INST.some((i) => i.dmg) || S.conFx.length) { S.marks.splice(0, 6); if (!S.marks.length) S.hits = {}; /* the last mark is out: the glass is as good as new */ S.drops = []; S.damaged = {}; for (const i of INST) { i.dmg = 0; i.hist = null; i.stuck = null; i.fx = null; i.again = null; i.smokeT = 0; } S.conFx = []; KEEP.clear(); }
    else { L.burn.img.data.fill(0); L.burn.dirty = true; } // burn marks are scrubbed last
    recrack(); if (ownHull) setHull(S.hull + 0.12); redrawMarks();
  }
  const inked = (l) => l.ink && (l.ink = l.img.data.some((v, i) => i % 4 === 3 && v)); // a layer scanned once after it was drawn on, then known
  const damaged = () => !!(S.fires.length || S.drips.length || S.blown.size || S.failing.length || S.crazed.size || S.cracked.size || S.marks.length || S.drops.length || S.conFx.length || INST.some((i) => i.dmg) || [L.fluid, L.screen, L.burn].some(inked));

  // ---------- the frame loop ----------
  const space = canvasOf();
  (() => { const c = space.getContext("2d"), g = c.createLinearGradient(0, 0, VW, H); g.addColorStop(0, "#142a78"); g.addColorStop(1, "#2a2a9c"); c.fillStyle = g; c.fillRect(0, 0, VW, H);
    const r = mulberry(7); for (let i = 0, n = Math.round((260 * VW) / W); i < n; i++) { c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff"; c.fillRect(r() * VW | 0, r() * H | 0, 1, 1); } })();
  let bigSpace = null; // a wider starfield for when the world outside rolls (the end of the ship): no corners show
  function drawSpace(roll) {
    if (!roll) return vx.drawImage(space, X0, 0);
    const S2 = Math.max(520, 2 * Math.ceil(hyp(VW / 2, H / 2)) + 20); // the view's corners stay inside it however far it turns
    if (!bigSpace) { bigSpace = canvasOf(S2, S2); const c = bigSpace.getContext("2d"), g = c.createLinearGradient(0, 0, S2, S2); g.addColorStop(0, "#142a78"); g.addColorStop(1, "#2a2a9c"); c.fillStyle = g; c.fillRect(0, 0, S2, S2);
      const r = mulberry(7); for (let i = 0, n = Math.round((590 * S2 * S2) / (520 * 520)); i < n; i++) { c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff"; c.fillRect(r() * S2 | 0, r() * S2 | 0, 1, 1); } }
    vx.save(); vx.translate(200, 150); vx.rotate(-roll); vx.drawImage(bigSpace, -S2 / 2, -S2 / 2); vx.restore();
  }
  const hazeC = canvasOf(), hazeX = hazeC.getContext("2d"); let hazeAt = -1, hazeImg = null;
  function haze() { // ceiling smoke, dithered on the pixel grid; past half full it fills the cabin
    if (Math.abs(S.smoke - hazeAt) < 0.004) return; hazeAt = S.smoke;
    const img = hazeImg || (hazeImg = imageData()), depth = S.smoke * H * 0.75; img.data.fill(0); const fill = S.smoke > 0.55 ? (S.smoke - 0.55) * 0.9 : 0;
    for (let y = 0; y < H; y++) { const dens = (y < depth ? 0.75 * S.smoke * (1 - y / depth) : 0) + fill; if (dens <= 0) continue;
      for (let x = X0; x < X1; x++) if ((BAYER[y & 3][x & 3] + 0.5) / 16 < dens) { const i = at(x, y) * 4; img.data[i] = 58; img.data[i + 1] = 58; img.data[i + 2] = 64; img.data[i + 3] = 215; } }
    hazeX.putImageData(img, 0, 0);
  }
  const energy = () => clamp01(ext.energy);
  // the cockpit runs off the power core: no power, no energy, no core (or a destroyed one) = no power
  const online = () => ext.power && !dark && energy() > 0.005 && FITTED.has("power_core") && !INST.some((i) => i.mod === "power_core" && i.dmg >= 2);
  const ST = { ms: 0, step: 0, cabin: 0, instruments: 0, light: 0, effects: 0 }, clock = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
  function tick() { if (!PF.stats) return tick1(); const t0 = clock(); ST.t = t0; tick1(); ST.ms = clock() - t0; ST.effects = clock() - ST.t; }
  const lap = (k) => { if (PF.stats) { const t = clock(); ST[k] = t - ST.t; ST.t = t; } };
  function tick1() { // one 60 Hz frame: simulate and draw
    frame++; ST.step = ST.cabin = ST.instruments = ST.light = ST.effects = 0;
    if (AN.active) { // the end of the ship: once she has broken up, the cockpit is gone and only the wreckage is drawn
      AN.step();
      if (AN.gone) { base(); vx.fillStyle = "#000"; vx.fillRect(X0, 0, VW, H); vx.setTransform(1, 0, 0, 1, 0, 0); return; }
      if (AN.broken) { base(); vx.clearRect(X0, 0, VW, H); if (background === "space") drawSpace(AN.roll); AN.drawBroken(); AN.drawTop(); vx.setTransform(1, 0, 0, 1, 0, 0); return; }
    }
    if (dark > 0) { dark--; if (!dark && online()) QUICK2 = true; } // the EMP wears off: she boots again, the quick way
    stepControls();
    const hull = S.hull, venting = S.blown.size > 0, zeroG = !venting && hull <= 0.1;
    // lights: flicker from damage and low power
    if (zap > 0 && --zap % 14 === 13) flick = 5;
    if (online()) {
      if (flick > 0) flick--;
      else if (hull < 0.9 && rnd() < (hull < 0.5 ? 0.012 : hull < 0.75 ? 0.006 : 0.003)) flick = 3;
      else if (energy() < 0.2 && rnd() < (energy() < 0.1 ? 0.03 : 0.012)) flick = 4 + (rnd() * 6 | 0);
    }
    onA += ((online() ? (flick ? 0.2 : 1) : 0) - onA) * (flick ? 1 : 0.18);
    // ambient: sparks from the struts, arcs from damaged modules, consoles blowing under 10%
    if (online() && hull < 0.75 && rnd() < (hull < 0.25 ? 0.03 : hull < 0.5 ? 0.015 : 0.006)) { const j = frameList[(rnd() * frameList.length) | 0]; sparks(xOf(j), yOf(j), 6 + rnd() * 8, false); }
    const dmgd = Object.values(S.damaged).reduce((a, b) => a + b, 0);
    if (online() && dmgd && rnd() < 0.01 * dmgd) { const [sx, sy] = MODULE_SPOTS()[(rnd() * 3) | 0]; S.arcs.push({ x: sx, y: sy, t: 4 }); sparks(sx, sy - 6, 6, true); }
    if (hull < 0.1 && online() && rnd() < 0.01) { const l = liveInst(), ci = l[(rnd() * l.length) | 0]; breakInstrument(ci, 2); for (let k = 0; k < 5; k++) smokePuff(ci ? ci.cx : 200, ci ? ci.cy : 280, (rnd() - 0.5) * 0.4, -0.3, 120);
      const [sx, sy] = ci ? [ci.cx, ci.cy] : MODULE_SPOTS()[(rnd() * 3) | 0]; sparks(sx, sy, 40, true); S.rings.push({ x: sx, y: sy, t: 0, big: true }); S.shake = 12; if (!venting && ownFires) addFire(sx, sy, 0.7, ci ? ci.mod || null : null); }
    // fires: no air once a pane blows, so they lean toward the hole and go out
    const vent = S.vent, lean = vent ? Math.sign(vent.x - 200) : 0;
    for (const f of S.fires) { const z = sizeAt(f.x, f.y);
      if (venting) f.air = Math.max(0, f.air - 0.02); else f.i = Math.min(1, f.i + 0.0005);
      if (frame % 2 === 0) stepFire(f, (venting ? lean : 0) - (TILT ? Math.round(DN[0] * 2) : 0)); // tilted: the flames rise the new way up
      if (f.air > 0 && frame % 3 === 0) scorch(f);
      if (venting && f.air > 0 && rnd() < 0.4 * f.air) { const w = wind(f.x, f.y - 10); P.push({ k: "spark", x: f.x + (rnd() - 0.5) * 8, y: f.y - 6 - rnd() * 14, vx: w[0] * 1.5, vy: w[1] * 1.5, life: 0, max: 30 + rnd() * 30 }); }
      const fu = fuelOf(f);
      if (!venting && rnd() < (fu.smoke === 0 ? 0.7 : 0.5) * f.i) smokePuff(f.x + (rnd() - 0.5) * 6 * z, f.y - 14 * z, (rnd() - 0.5) * 0.3, -0.3 - rnd() * 0.3, 200 + rnd() * 120, fu.smoke);
      if (!venting && !zeroG && rnd() < 0.05 * f.i) P.push({ k: "ember", x: f.x + (rnd() - 0.5) * FW * 0.6 * (f.w || 1) * z, y: f.y - (6 + rnd() * 14) * z, vx: (rnd() - 0.5) * 0.3 * z, vy: (-0.5 - rnd() * 0.6) * z, life: 0, max: 30 + rnd() * 40 });
      if (fu.arcs && f.air > 0 && rnd() < 0.07 * f.air) { S.arcs.push({ x: f.x + (rnd() - 0.5) * 10, y: f.y - 2, t: 2 + ((rnd() * 3) | 0), up: (14 + rnd() * 18 * f.i) * z }); if (rnd() < 0.5) sparks(f.x + (rnd() - 0.5) * 8, f.y - 6 - rnd() * 10, 3 + ((rnd() * 4) | 0), true, "blue"); } // live wiring crackling in the flames
    }
    S.fires = S.fires.filter((f) => f.air > 0 || f.heat.some((v) => v));
    // smoke: builds while fires burn; with a pane gone it streams out through the hole
    if (venting) {
      if (S.smoke > 0) { S.smoke = Math.max(0, S.smoke - 0.004); for (let k = 0; k < 3; k++) smokePuff(X0 + rnd() * VW, rnd() * S.smoke * H * 0.75, 0, 0, 90); }
      if (vent.t > 0) vent.t--;
      S.air = Math.max(0, S.air - 0.006); // empties in about 3 s
    } else S.smoke = Math.max(0, Math.min(1, S.smoke + S.fires.reduce((a, f) => a + f.i, 0) * 0.0009 - 0.0003));
    stepFailing(); stepDrips(); if (marksStale) redrawMarks(); flush(); haze(); XT.step(S); if (marksStale) redrawMarks();
    if (S.failing.length || AN.active) warmShards(800);
    if (HB.count || HB.smoke) HB.step();
    lap("step");

    // draw: space (or nothing), glass marks and fluids, frame and its damage, then the cabin, the screen
    base(); vx.clearRect(X0, 0, VW, H);
    const sh = S.shake > 0 && !calm ? S.shake * 0.5 : 0, [kx, ky] = kickOffset(), [jx, jy] = XT.jolt; const ox = Math.round((rnd() - 0.5) * sh + kx) + jx, oy = Math.round((rnd() - 0.5) * sh + ky) + jy, roll = AN.roll; if (S.shake > 0) S.shake--;
    base(ox, oy);
    if (background === "space") drawSpace(roll); // as she tumbles the cockpit holds still and the world outside turns
    if (imgOut) { headlamps(); outArt(vx, X0); kit.drawOut(vx, KC); } // the car's own body seen through the glass: in front of the world, behind the glass
    if (AN.active) AN.drawOutside(); // her own parts thrown out ahead of us, seen through the glass
    if (HB.count || HB.smoke) HB.draw(vx, "out"); // a heavy hit on the glass blows up just outside it
    if (L.glass.ink) vx.drawImage(L.glass.c, X0, 0); if (L.fluid.ink) vx.drawImage(L.fluid.c, X0, 0);
    XT.drawGlass(S); // scuffs, our muzzles and the cutter: seen through the glass, behind the frame
    for (const m of S.marks) if (m.glow && !m.onFrame && frame - m.t0 < GLOW_FRAMES && !S.blown.has(m.p)) glowMark(m);
    for (const r of S.rings) { const rad = 1 + r.t * (r.big ? 3 : 1.4) * sizeAt(r.x, r.y); if (r.t < 6) for (let t = 0; t < 6.28; t += 0.8 / rad) px(r.x + Math.cos(t) * rad, r.y + Math.sin(t) * rad, r.t < 3 ? "#ffffff" : "#c8d4f0"); r.t++; }
    S.rings = S.rings.filter((r) => r.t < 6);
    for (const p of P) if (p.k === "shard") px(p.x, p.y, p.life % 4 < 2 ? "#e8f0ff" : "#9fb2d8"); else if (p.k === "chunk") chunk(p);
    for (const f of S.failing) for (let i = Math.max(0, f.drawn - 6); i < f.drawn; i++) if (f.pts[i][3] === 0 && rnd() < 0.5) px(f.pts[i][0], f.pts[i][1], "#ffffff"); // the running ends of the cracks glint
    if (imgOff && imgOn && !S.blown.size && (onA > 0.999 || onA < 0.001)) { if (!(imgOut && onA > 0.5)) art(vx, false, X0); if (onA > 0.5) art(vx, true, X0); } // the car's gleam and shadows are see-through: laid once
    else if (imgOff && imgOn) { // the cockpit art, with blown panes cut out of it (its glare streaks are glass and go with the glass)
      const a = artX; a.clearRect(0, 0, VW, H); a.imageSmoothingEnabled = false;
      if (!(imgOut && onA > 0.999)) art(a, false, 0); a.globalAlpha = clamp01(onA); art(a, true, 0); a.globalAlpha = 1;
      if (S.blown.size) { a.globalCompositeOperation = "destination-out"; a.drawImage(holeC, 0, 0); a.globalCompositeOperation = "source-over"; }
      vx.drawImage(artC, X0, 0);
    }
    if (L.burn.ink) vx.drawImage(L.burn.c, X0, 0); if (L.frame.ink) vx.drawImage(L.frame.c, X0, 0);
    vx.drawImage(onA > 0.5 ? KB.on : KB.off, KB.view ? X0 : 0, 0); if (frontOn) vx.drawImage(onA > 0.5 ? frontOn : frontOff, (W - frontOn.width) / 2, 0); lap("cabin"); drawKit();
    if (L.screen.ink) vx.drawImage(L.screen.c, X0, 0); // engine oil splashed over the cockpit and its console; wires, fire and smoke sit in front
    lap("instruments"); lighting(1 - clamp01(onA)); lap("light");
    for (const m of S.marks) if (m.onFrame) {
      if (m.glow && frame - m.t0 < GLOW_FRAMES) glowMark(m);
      if (m.wires) for (const w of m.wires) { // loose wires hang and sway; live ones spark at the tip
        const sw = Math.sin(frame * 0.05 + w.ph) * w.sway, [ex, ey] = wire(m.x, m.y, w.len, w.len, (k) => m.x + w.dx * (k / w.len) + sw * (k / w.len) ** 2, w.col);
        px(ex, ey + 1, "#c8a070");
        if (w.live && online() && rnd() < 0.02) sparks(ex, ey + 1, 4, false);
      }
      if (m.smoke && !venting && rnd() < 0.05) smokePuff(m.x, m.y, (rnd() - 0.5) * 0.3, -0.25, 140);
    }
    for (const f of S.fires) zeroG ? drawFireball(f) : drawFire(f);
    for (const p of P) {
      p.life++;
      if (S.vent && p.k !== "shard" && p.k !== "chunk") { const k = S.vent.t > 0 ? 0.0018 * S.vent.force : 0.0002 + 0.0006 * S.air; p.vx += (S.vent.x - p.x) * k; p.vy += (S.vent.y - p.y) * k; } // air rushes out
      p.x += p.vx; p.y += p.vy;
      const t = p.life / p.max;
      if (p.k === "spark") { const sk = SPARK[p.s] || SPARK.hot, c = t < 0.4 ? sk[0] : t < 0.75 ? sk[1] : sk[2]; if (!zeroG) { const g = (p.s === "melt" ? 0.1 : 0.06) * (p.z || 1); if (TILT) { p.vx += g * DN[0]; p.vy += g * DN[1]; } else p.vy += g; } if (p.y > H - 2) { p.vy *= -0.4; p.y = H - 2; }
        if (p.s === "grind" && t < 0.6) line(p.x - p.vx * 1.5, p.y - p.vy * 1.5, p.x, p.y, c); else px(p.x, p.y, c); if (p.s === "melt" && t < 0.35) px(p.x + 1, p.y, c); }
      else if (p.k === "ember") { if (TILT) { p.vx -= DN[0] * 0.02; p.vy += (1 - DN[1]) * 0.02; } p.vx += (rnd() - 0.5) * 0.06; px(p.x, p.y, t < 0.3 ? "#ffd264" : t < 0.7 ? "#f07a1c" : "#8a2a10"); }
      else if (p.k === "glob") { const c = t < 0.3 ? "#ffd264" : t < 0.6 ? "#f08424" : t < 0.85 ? "#b83c10" : "#4a2a2a"; px(p.x, p.y, c); if (t < 0.4) px(p.x + 1, p.y, c); }
      else if (p.k === "smoke") { if (TILT) { p.vx -= DN[0] * 0.012; p.vy += (1 - DN[1]) * 0.012; } if (!S.vent && p.y < 30) { p.vy = 0; p.vx += (rnd() - 0.5) * 0.05; } const pt = puffs[p.tone ?? 1], sp = pt[Math.min(pt.length - 1, (t * pt.length * 1.4) | 0) * (p.z || 1) | 0]; vx.globalAlpha = 0.55 * (1 - t); vx.drawImage(sp, Math.round(p.x - sp.width / 2), Math.round(p.y - sp.height / 2)); vx.globalAlpha = 1; }
      else if (p.k === "debris") { if (!S.vent) { if (TILT) { p.vx += 0.03 * DN[0]; p.vy += 0.03 * DN[1]; } else p.vy += 0.03; } px(p.x, p.y, p.c); if (p.life % 6 < 3) px(p.x + 1, p.y, p.c); }
      else if (p.k === "chunk") { p.a += p.va; p.vx *= 0.995; p.vy *= 0.995; }
      else if (p.k === "foam") { if (TILT) { p.vx += 0.04 * DN[0]; p.vy += 0.04 * DN[1]; } else p.vy += 0.04; px(p.x, p.y, "#e8eef4"); px(p.x + 1, p.y, "#c8d0d8"); }
      if (S.vent && Math.hypot(p.x - S.vent.x, p.y - S.vent.y) < 10) p.life = p.max; // gone out through the hole
    }
    for (let i = P.length - 1; i >= 0; i--) if (P[i].life >= P[i].max || P[i].x < X0 - 10 || P[i].x > X1 + 10 || P[i].y > H + 10) P.splice(i, 1);
    for (const a of S.arcs) if (a.up) { let x = a.x, y = a.y; while (y > a.y - a.up) { const nx = x + (rnd() - 0.5) * 7, ny = y - 2 - rnd() * 3; line(x, y, nx, ny, a.t % 2 ? "#ffffff" : "#a8d0ff"); if (rnd() < 0.3) line(nx, ny, nx + (rnd() - 0.5) * 8, ny - rnd() * 4, "#6a98ff"); x = nx; y = ny; } a.t--; }
    else { let x = a.x - 14, y = a.y - 6; for (let k = 0; k < 6; k++) { const nx = x + 5, ny = a.y - 4 - rnd() * 10; line(x, y, nx, ny, a.t % 2 ? "#ffffff" : "#a8d0ff"); x = nx; y = ny; } a.t--; }
    S.arcs = S.arcs.filter((a) => a.t > 0);
    for (const d of S.drops) { // fallen wires: drop in, swing, settle into a sway; live ends spark
      const fall = Math.max(...d.wires.map((w) => w.len)); d.cur = Math.min(fall, d.cur + 4); d.swing = Math.max(1, d.swing * 0.985);
      for (const w of d.wires) {
        const L2 = Math.min(w.len, d.cur), sw = Math.sin(frame * 0.045 + w.ph) * w.sway * d.swing / 2;
        const [ex, ey0] = wire(d.x, d.y0, w.len, L2, (k) => { const t = k / w.len; return d.x + w.dx * t + sw * t * t + Math.sin(k * 0.13 + w.ph) * 1.6 * t; }, w.col, w.thick);
        if (L2 >= w.len) { const ey = ey0 - 1; px(ex - 1, ey + 1, "#c8a070"); px(ex + 1, ey + 1, "#c8a070"); px(ex, ey + 2, "#e0b880");
          if (w.live && online() && rnd() < 0.025) sparks(ex, ey + 2, 5, false); }
      }
    }
    XT.drawRig();
    if (hazeAt > 0) vx.drawImage(hazeC, X0, 0);
    // warning light: red = hull failing, amber = power low (hull wins when both)
    if (online()) {
      const red = hull < 0.5, per = hull < 0.1 ? 12 : hull < 0.25 ? 40 : 110, amber = !red && energy() < 0.2;
      if (red || amber) { const a = (red ? (hull < 0.1 ? 0.16 : 0.09) : 0.08) * (0.5 + 0.5 * Math.sin((frame / (amber ? 30 : per)) * 6.28)); vx.fillStyle = red ? `rgba(255,30,20,${a})` : `rgba(255,170,20,${a})`; vx.fillRect(X0, 0, VW, H); }
    }
    if (waves.length) { for (const q of waves) { const u = ++q.t / WAVE_FRAMES; for (const [s, c] of [[1, "#b48bff"], [0.985, "#b48bff"], [0.86, "#5a3aa8"], [0.55, "#b48bff"]]) hoop(q.x, q.y, (1 - (1 - u) ** 2) * 230 * s, u, c); } waves = waves.filter((q) => q.t < WAVE_FRAMES); }
    if (HB.count || HB.smoke) HB.draw(vx, "in"); // heavy hits on the frame and the console
    drawFlash();
    XT.drawTop(S);
    AN.drawTop();
    vx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const LW = VW / 4, LH = 75, warmL = new Float32Array(LW * LH), coolL = new Float32Array(LW * LH), lightImg = imageData(), lightC = canvasOf(), lightX = lightC.getContext("2d");
  const cellOn = new Uint8Array(LW * LH); // cells holding pixels in lightImg
  // what each cell held last frame, and what kind of pixel each one is (0 the light never lands here, 1 a kit housing, 2 the cabin)
  const wasW = new Float32Array(LW * LH), wasC = new Float32Array(LW * LH), kindOf = new Uint8Array(VW * H), light32 = new Uint32Array(lightImg.data.buffer, lightImg.data.byteOffset, VW * H);
  const B16 = BAYER.flat().map((v) => v / 16), rgb8 = new Uint8ClampedArray(4), rgb32 = new Uint32Array(rgb8.buffer), litPx = new Uint32Array(5), litA = new Uint8Array(5);
  let cellsOn = 0, lightKey = null, lightShade = -1, lightLit = -1;
  function addLight(map, x, y, r, I) { // quarter-resolution light pools, in cells from the view's left edge
    const cx = (x - X0) / 4, cy = y / 4, cr = r / 4;
    for (let j = Math.max(0, (cy - cr) | 0); j <= Math.min(LH - 1, (cy + cr) | 0); j++) for (let i = Math.max(0, (cx - cr) | 0); i <= Math.min(LW - 1, (cx + cr) | 0); i++) {
      const d = hyp(i - cx, j - cy) / cr; if (d < 1) map[j * LW + i] += I * (1 - d) * (1 - d); }
  }
  function lightKinds(dim) { // where the light and the shade may land: not on the view through the glass, not on a lit housing's own picture
    const open = new Uint8Array(paneInfo.length), col = KB ? KB.col : null, clear = background !== "space"; for (const p of S.blown) open[p] = 1;
    for (let j = 0; j < VW * H; j++) {
      const glass = pane[j] >= 0 && !SOLID[j], bx = xOf(j); // the kit's own maps cover the box only (a wrapped one's, the view)
      kindOf[j] = (SOLID[j] === 2 && dim) || (glass && (clear || !open[pane[j]])) ? 0 : col && (KB.view ? col[j] >= 0 : bx >= 0 && bx < W && col[yOf(j) * W + bx] >= 0) ? 1 : 2;
    }
  }
  function lighting(dark) { // dark = how far the cabin lights are down (0 on .. 1 off)
    warmL.fill(0); coolL.fill(0);
    for (const f of S.fires) { const I = f.i * Math.max(f.air, 0.15) * (0.8 + 0.2 * Math.sin(frame * 0.3 + f.ph) + rnd() * 0.12); addLight(warmL, f.x, f.y - 12, 50 + 60 * f.i, I * 1.3); }
    for (const p of P) if (p.k === "spark" && p.life < p.max * 0.6) addLight(warmL, p.x, p.y, 14, 0.22); else if (p.k === "glob") addLight(warmL, p.x, p.y, 16, 0.3);
    for (const a of S.arcs) addLight(coolL, a.x, a.y - 8, 60, 1);
    for (const r of S.rings) addLight(warmL, r.x, r.y, r.big ? 110 : 30, (r.big ? 1.4 : 0.6) * (1 - r.t / 6));
    for (const m of S.marks) if (m.glow && frame - m.t0 < GLOW_FRAMES) addLight(warmL, m.x, m.y, 26, 0.6 * (1 - (frame - m.t0) / GLOW_FRAMES));
    kitLights(1 - dark);
    XT.lights(addLight, warmL, coolL);
    if (!PF.lighting) return;
    const shadeA = Math.round(110 * dark), lit = 0.2 + 0.45 * dark, dim = dark < 0.5;
    // a cell is worked out again only when its light changed, or when something every cell reads did (the shade, the ship, an open pane)
    for (let q = 1; q <= 4; q++) litA[q] = Math.round(255 * Math.min(0.85, (q / 4) * lit));
    const key = (dim ? "d" : "l") + (S.blown.size ? [...S.blown].join() : ""), lits = litA[1] | (litA[2] << 8) | (litA[3] << 16) | (litA[4] << 24); let all = !PF.cache || shadeA !== lightShade || lits !== lightLit;
    if (key !== lightKey || KB !== lightKB || pane !== lightPane) { lightKinds(dim); lightKey = key; lightKB = KB; lightPane = pane; all = true; }
    lightShade = shadeA; lightLit = lits;
    rgb8[0] = 3; rgb8[1] = 3; rgb8[2] = 9; rgb8[3] = shadeA; const shadePx = rgb32[0];
    let bx0 = LW, by0 = LH, bx1 = -1, by1 = -1; // cells written or cleared this frame, for the upload
    for (let cy = 0, k = 0; cy < LH; cy++) for (let cx = 0; cx < LW; cx++, k++) {
      const w = warmL[k], c = coolL[k];
      if (!all && w === wasW[k] && c === wasC[k]) continue;
      wasW[k] = w; wasC[k] = c;
      const Lq = Math.min(1, w + c), j0 = cy * 4 * VW + cx * 4;
      if (!shadeA && Lq < 1 / 64) { // below the first band everywhere in the cell: nothing to draw
        if (cellOn[k]) { cellOn[k] = 0; cellsOn--; for (let y = 0; y < 4; y++) { const j = j0 + y * VW; light32[j] = light32[j + 1] = light32[j + 2] = light32[j + 3] = 0; }
          if (cx < bx0) bx0 = cx; if (cy < by0) by0 = cy; if (cx > bx1) bx1 = cx; if (cy > by1) by1 = cy; }
        continue;
      }
      if (!cellOn[k]) { cellOn[k] = 1; cellsOn++; }
      if (cx < bx0) bx0 = cx; if (cy < by0) by0 = cy; if (cx > bx1) bx1 = cx; if (cy > by1) by1 = cy;
      const t = c / (w + c + 1e-6), base = Lq * 4;
      rgb8[0] = 255 - 105 * t; rgb8[1] = 150 + 40 * t; rgb8[2] = 60 + 195 * t; // warm to cool; banded and dithered, like the art
      for (let q = 1; q <= 4; q++) { rgb8[3] = litA[q]; litPx[q] = rgb32[0]; }
      for (let y = 0, b = 0; y < 4; y++) for (let x = 0, j = j0 + y * VW; x < 4; x++, j++, b++) {
        const kind = kindOf[j]; if (!kind) { light32[j] = 0; continue; }
        const q = Math.floor(base + B16[b]);
        light32[j] = q > 0 ? litPx[q] : kind === 1 ? 0 : shadePx; // kit housings carry their own lights-off picture
      }
    }
    if (bx1 >= 0) lightX.putImageData(lightImg, 0, 0, bx0 * 4, by0 * 4, (bx1 - bx0 + 1) * 4, (by1 - by0 + 1) * 4);
    if (cellsOn > 0) vx.drawImage(lightC, X0, 0);
  }
  let lightKB = null, lightPane = null;
  // ---- hit feedback: the cockpit kicks away from the side that was hit, and that edge of the screen flashes ----
  const flashImg = imageData(), flashC = canvasOf(), flashX = flashC.getContext("2d");
  function kickFrom(x, y, A, flashLen) {
    const dx = x - 200, dy = (y - 150) * 4 / 3, l = Math.hypot(dx, dy) || 1;
    if (calm) return;
    S.kick = { ux: dx / l, uy: dy / l, A, t: 0 }; if (flashLen) S.flash = { ux: dx / l, uy: dy / l, t: 0, max: flashLen };
  }
  function kickOffset() { const k = S.kick; if (!k || k.t > 40) return [0, 0]; const a = -k.A * Math.exp(-k.t / 7) * Math.cos(k.t * 0.75); k.t++; return [k.ux * a, k.uy * a]; }
  let flashOf = null, flashJ = new Uint32Array(0), flashW = new Float64Array(0), flashN = 0, flashBox = null;
  function flashReach(fl) { // every pixel on the side that was hit, and how strongly the flash reaches it
    if (flashJ.length < VW * H) { flashJ = new Uint32Array(VW * H); flashW = new Float64Array(VW * H); }
    flashImg.data.fill(0); flashN = 0; let x0 = VW, y0 = H, x1 = -1, y1 = -1; // the box round what it reaches, in canvas x
    for (let y = 0; y < H; y++) for (let x = X0; x < X1; x++) {
      const proj = ((x - 200) / (200 + OX)) * fl.ux + ((y - 150) / 150) * fl.uy, w = clamp01((proj - 0.5) / 0.5), cx = x + OX;
      if (w > 0) { flashJ[flashN] = y * VW + cx; flashW[flashN++] = w; if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    flashOf = fl; flashBox = null; return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }
  function drawFlash() {
    const fl = S.flash; if (!fl || fl.t >= fl.max) return; const I = 1 - fl.t / fl.max, d = flashImg.data, hot = fl.t < 3;
    const fresh = flashOf !== fl, box = fresh ? flashReach(fl) : flashBox;
    for (let n = 0; n < flashN; n++) {
      const j = flashJ[n], oo = j * 4, x = xOf(j), y = yOf(j);
      if ((BAYER[y & 3][x & 3] + 0.5) / 16 < flashW[n] * I * 0.75) { d[oo] = hot ? 255 : 210; d[oo + 1] = hot ? 236 : 40; d[oo + 2] = hot ? 210 : 24; d[oo + 3] = 200; } else d[oo + 3] = 0;
    }
    if (fresh || !box) flashX.putImageData(flashImg, 0, 0); else flashX.putImageData(flashImg, 0, 0, box[0], box[1], box[2], box[3]); // the first frame of a flash wipes the last one
    flashBox = box; vx.drawImage(flashC, X0, 0); fl.t++;
  }
  /** An EMP's ring, breaking up as it goes (u 0 to 1). */
  function hoop(x, y, R, u, c) { const n = Math.ceil(R * 4.5); vx.fillStyle = c; for (let k = 0; k < n; k++) { const a = (k / n) * 6.2832, X = Math.round(x + Math.cos(a) * R), Y = Math.round(y + Math.sin(a) * R * 0.8); if ((BAYER[Y & 3][X & 3] + 0.5) / 16 < 1.15 - u && X >= X0 && X < X1 && Y >= 0 && Y < H) vx.fillRect(X, Y, 1, 1); } }
  function glowMark(m) { const t = (frame - m.t0) / GLOW_FRAMES; if (ARMS.glow(m, t, frame, frame - m.t0, m.onFrame ? sizeAt(m.x, m.y) : DZ[0])) return; for (const [x, y, d] of m.glow) if (d < 0.7 - t * 0.6) px(x, y, d < 0.25 - t * 0.2 ? "#fff3c0" : t < 0.5 ? "#ff8a2a" : "#b8361a"); }

  // ---------- the instruments for the modules the ship has fitted (no module, no instrument: a blank cover plate) ----------
  // A module's condition drives its instrument: new/refurbished work, malfunctioning flickers (dmg 1), destroyed is dead (dmg 2).
  let AN = null; // the end of the ship, built at start
  let FITTED = new Set(MODULES), INST = []; const SOLID = new Uint8Array(VW * H); // SOLID: 1 = housing, 2 = glowing face (not shaded)
  function lipAt(c) { let y = 0; while (y < 140 && frameAt(c, y)) y++; return y; } // how far the frame hangs down at column c
  // ---- what lives on the instruments ----
  const modState = (i) => (i.mod && !FITTED.has(i.mod) ? 2 : i.dmg); // 0 ok, 1 malfunctioning, 2 destroyed
  const modValue = {
    power_core: () => energy(),
    engine: () => R.engine ?? 0.55 + 0.15 * Math.sin(frame * 0.01),
    weapon: () => R.weapon ?? 0.4 + 0.6 * ((frame % 240) / 240),
    cooling: () => R.cooling ?? Math.min(1, 0.3 + 0.12 * (S.damaged.engine || 0) + 0.2 * S.fires.length),
  };
  // instrument damage, worked out once when it happens and kept as pixels: cracks stay inside that instrument's glass
  const glassOf = (i) => i.kg || (() => false); // the instrument's own glass, which its cracks may not leave
  function crackFx(out, cx, cy, Rr, rays, inside, r, from = 0) { // an impact: chipped centre, branching jagged rays, a broken ring
    const ray = (x, y, a, len, depth) => {
      for (let s = 0; s < len; s++) {
        if (s % 2 === 0) a += (r() - 0.5) * 0.8;
        x += Math.cos(a); y += Math.sin(a); if (!inside(x, y)) return;
        if (s >= from) { out.push([x, y, "#e8f0fa"]); if (r() < 0.5 && inside(x + 1, y + 1)) out.push([x + 1, y + 1, "#6e7c94"]); }
        if (depth < 2 && r() < 0.07) ray(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), len * 0.45, depth + 1);
      }
    };
    for (let k = 0; k < rays; k++) ray(cx, cy, (k / rays) * 6.28 + r() * 0.6, Rr * (0.45 + r() * 0.7), 0);
    for (let t = 0; t < 6.28; t += 0.9 / Math.max(2, Rr * 0.3)) if (r() < 0.55) { const x = cx + Math.cos(t) * Rr * 0.3, y = cy + Math.sin(t) * Rr * 0.3; if (inside(x, y)) out.push([x, y, "#aebad0"]); }
    if (!from) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]]) if (inside(cx + dx, cy + dy)) out.push([cx + dx, cy + dy, dx || dy ? "#c8d4e4" : "#ffffff"]);
  }
  function sootFx(out, cx, cy, Rr, r) { const kitL = true; // opaque pixels only: soot is a sparser dither of solid dark
    for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) { const d = Math.hypot(x, y) / Rr, X = cx + x | 0, Y = cy + y | 0; if (d < 1 && consoleAt(X, Y) && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - d) * (kitL ? 0.6 : 0.9)) out.push([X, Y, kitL ? (d < 0.5 ? "#070505" : "#120e0c") : d < 0.5 ? "rgba(6,4,4,0.75)" : "rgba(10,8,8,0.5)"]); } }
  function holeFx(out, cx, cy, Rr, inside, r) { // glass blown in at a point: ragged hole, bright rim, what's behind
    const ph = r() * 6;
    for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
      const X = cx + x, Y = cy + y; if (!inside(X, Y)) continue;
      const a = Math.atan2(y, x), d = Math.hypot(x, y) / (Rr * (1 + 0.3 * Math.sin(a * 5 + ph) + 0.15 * Math.sin(a * 11 + ph * 2)));
      if (d < 1) out.push([X, Y, (Math.sin(x * 0.9 + ph) + Math.cos(y * 1.3)) > 0.8 ? "#3a3f4a" : "#101216"]);
      else if (d < 1.15) out.push([X, Y, "#f0f6ff"]);
      else if (d < 1.35) out.push([X, Y, (x + y) & 1 ? "#a8b6cc" : "#56647c"]);
    }
  }
  /** The same picture with one entry a pixel: each pixel's last colour, in the order they were last drawn. */
  function packFx(fx) { const last = new Map(); for (const e of fx) { const k = (e[0] + 1024) * 4096 + e[1]; last.delete(k); last.set(k, e); } return [...last.values()]; }
  function metalHoleFx(out, cx, cy, big) { // a shot through console metal: dark hole, bent lit petals, soot
    const Rr = big ? 2.2 : 1.4, z = DZ[1];
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const X = cx + x, Y = cy + y; if (!consoleAt(X, Y)) continue; const d = Math.hypot(x, y) / z;
      if (d < Rr) out.push([X, Y, "#050608"]);
      else if (d < Rr + 1.2) out.push([X, Y, x + y < 0 ? "#9aa2b0" : "#14161b"]);
      else if (d < Rr + 4 && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - (d - Rr) / 4) * 0.5) out.push([X, Y, "#0a0808"]);
    }
  }
  // An instrument keeps every step of its damage (hist: [x, y, level] per break), so a destroyed one still shows
  // the cracks it took while it was malfunctioning: each step is drawn over the ones before, from its own seed.
  const histOf = (i) => i.hist || (i.dmg ? [[i.at ? i.at[0] : null, i.at ? i.at[1] : null, i.dmg]] : []);
  function makeFx(i) {
    const base = (i.ph * 1e6) | 0, steps = histOf(i).map(([x, y, st], k) => { const px = []; return { px, hole: stepFx(i, px, x == null ? null : [x, y], st, mulberry(k ? (base + k * 7919) | 0 : base)) }; });
    const out = steps.flatMap((s) => s.px);
    // the soot of a later break would bury the older cracks: they stay on top, except where a later hole punched the glass out
    steps.forEach((s, k) => { const later = steps.slice(k + 1).map((q) => q.hole).filter(Boolean); if (later.length) for (const p of s.px) if (!later.some((h) => Math.hypot(p[0] - h[0], p[1] - h[1]) < h[2] * 1.4 + 1)) out.push(p); });
    return out;
  }
  function stepFx(i, out, hitAt, st, r) {
    const inside = glassOf(i), z = DZ[1], hr = Math.max(3, i.rad * 0.3) * z;
    const at = () => { if (hitAt && inside(hitAt[0], hitAt[1])) return [hitAt[0] | 0, hitAt[1] | 0]; for (let k = 0; k < 200; k++) { const x = i.cx + (r() - 0.5) * i.rad * 1.4, y = i.cy + (r() - 0.5) * i.rad * 0.9; if (inside(x, y)) return [x | 0, y | 0]; } return [i.cx | 0, i.cy | 0]; };
    if (i.kit) { // kit instruments: cracks from the hit across its own glass; destroyed = blown in and sooted
      if (!i.kg(i.cx, i.cy) && !i.kg(i.cx - 1, i.cy)) { if (st === 2) sootFx(out, i.cx | 0, i.cy | 0, Math.round(9 * z), r); return; } // no glass (stick, switch bank)
      const [x, y] = at();
      if (st === 1) crackFx(out, x, y, Math.max(10, i.rad * 1.1) * z, 5, inside, r);
      else { sootFx(out, x, y, Math.max(8, i.rad * 0.8) * z, r); holeFx(out, x, y, hr, inside, r); crackFx(out, x, y, Math.max(10, i.rad * 1.4) * z, 6, inside, r, hr + 1 | 0); return [x, y, hr]; }
    }
  }
  function hitAgain(i, at, big) { // a destroyed instrument still takes punishment: every hit leaves its own mark
    const [x, y] = at.map((v) => v | 0), a = [x, y, big ? 1 : 0, (rnd() * 1e9) | 0];
    if (!i.again || i.again.length < MAX_AGAIN) { (i.again ||= []).push(a); i.fx = (i.fx || []).concat(againFx(i, a)); } sparks(x, y, big ? 18 : 8, true); if (big) i.smokeT = Math.max(i.smokeT || 0, 240);
  }
  function againFx(i, [x, y, big]) { const out = []; metalHoleFx(out, x, y, big); return out; } // the pixels of one later hit: straight into the housing
  const fullFx = (i) => (i.dmg ? (i.again || []).reduce((fx, a) => fx.concat(againFx(i, a)), makeFx(i)) : null); // all of an instrument's damage, from seeds
  const screenInfo = () => ({ frame, hull: S.hull, energy: energy(), air: S.air });
  let quiet = false; // set while the host sets a condition, so it does not hear its own change back
  function breakInstrument(i, by, at, big) {
    if (!i) return; const was = i.dmg;
    if (was === 2) { if (at) hitAgain(i, at, big); return; }
    const hist = histOf(i); i.at = at; i.dmg = Math.min(2, i.dmg + by); if (i.dmg === was) return;
    i.hist = hist.concat([[at ? at[0] | 0 : null, at ? at[1] | 0 : null, i.dmg]]); i.fx = makeFx(i);
    if (i.dmg === 2) { sparks(i.cx, i.cy, 22, true); heavyBlast("crackle", i.cx, i.cy, 12, "electric", "in"); S.rings.push({ x: i.cx, y: i.cy, t: 0, big: false }); i.smokeT = 420;
      if (i.t === "tube" || i.t === "cooling") for (let k = 0; k < 3; k++) drip(i.x + (k % 2), i.y + i.h * (0.3 + k * 0.2), 10 + rnd() * 20, 0.2 + rnd() * 0.2, [74, 176, 255, 220], k === 0, true); } // coolant runs down the console
    if (i.mod && !quiet && (i.t !== "switches")) emit("instrument", { module: i.mod, level: i.dmg, condition: i.dmg === 2 ? "destroyed" : "malfunctioning" });
  }
  function breakNear(x, y, by, rad) { // the instrument the shot landed on takes it at that point; others in the blast take damage
    let any = false;
    for (const i of INST) if (Math.hypot(i.cx - x, i.cy - y) < rad + i.rad) { breakInstrument(i, by, [x, y], by >= 2); any = true; }
    return any;
  }
  function breakModule(m, by, fromHit) { quiet = !fromHit; for (const i of INST) if (i.mod === m) breakInstrument(i, by); quiet = false; }
  const liveInst = () => INST.filter((i) => i.dmg < 2);
  const instList = () => INST.filter((i) => i.mod && i.t !== "switches");
  function hitInstrument(mod, type) { // a hit that lands on that module's instrument (or one of them), at a point on its glass
    const c = instList().filter((i) => i.mod === mod && (!type || i.t === type)); if (!c.length) return false;
    const i = c[(rnd() * c.length) | 0], inside = glassOf(i); let at = [i.cx, i.cy];
    for (let k = 0; k < 60; k++) { const x = i.cx + (rnd() - 0.5) * i.rad * 1.4, y = i.cy + (rnd() - 0.5) * i.rad * 0.9; if (inside(x, y)) { at = [x | 0, y | 0]; break; } }
    breakInstrument(i, 1, at, false); sparks(at[0], at[1], 10, true); S.rings.push({ x: at[0], y: at[1], t: 0, big: false });
    return true;
  }
  const consoleAt = (x, y) => { x |= 0; y |= 0; return x >= X0 && y >= 0 && x < X1 && y < H && SOLID[at(x, y)] > 0; };
  // every instrument's damage is kept exactly as it happened, through refits and reshapes, until a repair
  const KEEP = new Map(), instKey = (i) => i.slot ? "kit:" + i.slot : i.t + ":" + (i.mod || "") + ":" + (i.t === "monitor" ? "" : i.x + "," + i.y);
  function rebuildKeep(reshaped) {
    for (const oi of INST) KEEP.set(instKey(oi), instSave(oi));
    INST = buildKit(ck); applyKeep(reshaped); XT.reship();
  }
  const instSave = (i) => ({ dmg: i.dmg, at: i.at ?? null, ph: i.ph, stuck: i.stuck ?? null, v: i.v, again: i.again ?? null, ...(i.hist && { hist: i.hist }), fx: i.fx ?? null });
  function applyKeep(reshaped) { // kept damage onto the freshly built instruments; its pixels come back from the seeds when they are not at hand
    for (const i of INST) { const oi = KEEP.get(instKey(i)); if (!oi) continue; Object.assign(i, { ph: oi.ph, at: oi.at, stuck: oi.stuck, v: oi.v, dmg: oi.dmg, again: oi.again && oi.again.slice(), hist: oi.hist ? oi.hist.map((h) => h.slice()) : null });
      i.fx = oi.dmg ? (oi.fx && !(reshaped && i.t === "monitor") ? oi.fx : fullFx(i)) : null; }
  }
  function setLevel(i, lvl) { // the host says how the module is: raise to break it, lower to mend it
    if (lvl > i.dmg) { quiet = true; breakInstrument(i, lvl - i.dmg); quiet = false; }
    else if (lvl < i.dmg) { const kept = histOf(i).filter((h) => h[2] <= lvl); i.dmg = lvl; i.hist = lvl ? (kept.length ? kept : [[null, null, lvl]]) : null; i.stuck = null; i.again = null; i.fx = lvl ? makeFx(i) : null; i.smokeT = 0; }
  }
  function setModules(map, replace) { // map: type -> condition ("new" | "refurbished" | "malfunctioning" | "destroyed"), null/false = not fitted
    const want = new Set(replace ? [] : FITTED), levels = {};
    for (const [m, c] of Object.entries(map)) { if (!MODULES.includes(m)) continue; if (c == null || c === false) want.delete(m); else { want.add(m); if (c === true) levels[m] = 0; else if (own(CONDITIONS, c)) levels[m] = CONDITIONS[c]; } } // an unknown condition fits it as it is
    const changed = want.size !== FITTED.size || [...want].some((m) => !FITTED.has(m));
    if (changed) { FITTED = want; rebuildKeep(false); }
    for (const [m, lvl] of Object.entries(levels)) for (const i of INST) if (i.mod === m) setLevel(i, lvl);
  }

  // ---------- the kit: modules in slots, controls the host moves, a boot sequence ----------
  const makeKit = (k = ck) => (wrapped ? kit.buildWrap(k, FITTED, glassAt, dashFor(wrapped, VW), VW, OX) : kit.build(k, FITTED, glassAt, SHIP_DATA[k]));
  function buildKit(k) {
    SOLID.fill(0);
    KB = makeKit(k);
    if (KB.view) for (let j = 0; j < VW * H; j++) SOLID[j] = KB.sol[j] & 7;
    else for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) { const s2 = KB.sol[j] & 7; if (s2) SOLID[at(x, y)] = s2; } // the kit is drawn in the box
    return KB.inst.map((i) => Object.assign(i, { dmg: 0, hist: null, v: 0, stuck: null, ph: rnd() * 6.28 })); // the kit's parts keep a hold of these very objects
  }
  // controls: CT is what the host asked for, CA where the parts are on their way there (mechanical: they move without power)
  const CT = { master: 1, masterGuard: 0, arm: 0, armGuard: 0, selector: 3, range: 0, throttle: 0, stick: 0, pause: 0, refit: 0, repair: 0, refitLamp: null, repairLamp: null,
    wipe: 0, lamp: 0, visorL: 0, visorR: 0 }; // the car's own: the wipers, the headlamps, the two sun visors
  const CA = { ...CT }, CT_BASE = { ...CT };
  let ARMED = null; // what the weapons panel's three places say, where the game said so (setReadings({ arms }))
  /** Name them: [a, b, c], each a weapon system (SYSTEMS) or a word of up to four letters; null or "" is the panel's own (GUN, BEAM, MSL). */
  function setArms(list) {
    const word = (v) => { if (v == null) return null; const t = own(SYSTEMS, String(v).toLowerCase()) ? SYSTEMS[String(v).toLowerCase()].label : String(v).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4); return t || null; };
    const named = Array.isArray(list) ? [0, 1, 2].map((i) => word(list[i])) : null; ARMED = named && named.some(Boolean) ? named : null;
    if (!kit.setArms(ARMED) || !KB) return;
    const { on, off, col } = kit.repaint(makeKit); KB = { ...KB, on, off, col }; // other words on the same panel: every instrument, needle and screen stays the one it is
  }
  const WIPE = { t: 0, th: 0, lamps: false }; // the car's wipers: t 0 parked .. 1 up .. 2 parked again; whether the headlamps are on
  /** The blades take the scuffs they pass over: between where they were and where they are. */
  function wipeScuffs() {
    const g = SHIP_DATA[ck].live && SHIP_DATA[ck].live.wipers; if (!g) return;
    const th = (WIPE.t < 1 ? WIPE.t : 2 - WIPE.t) * g.max, a = Math.min(WIPE.th, th) - 0.03, b = Math.max(WIPE.th, th) + 0.03; WIPE.th = th;
    XT.wipe((x, y) => g.pivots.some(([px, py]) => { const dx = x - px, dy = py - y, r = hyp(dx, dy); if (r < g.reach[0] || r > g.reach[1]) return false;
      const need = Math.atan2(dy, dx) - Math.asin(Math.min(1, g.drop / r)); return need >= a && need <= b; }));
  }
  let beams = null; // the headlamps' light out ahead, made once
  function headlamps() {
    if (!(CA.lamp > 0.5) || !online()) return;
    if (!beams) { beams = canvasOf(W, H); const x = beams.getContext("2d"), d = x.createImageData(W, H);
      for (const side of [-1, 1]) { const bx = 201 + side * 64, by = 172, tx = 201 + side * 10, ty = 112; // from under the hood's far edge, narrowing to the distance
        for (let y = ty; y <= by; y++) { const t = (y - ty) / (by - ty), cx = tx + (bx - tx) * t, hw = 4 + 34 * t;
          for (let px = Math.floor(cx - hw); px <= Math.ceil(cx + hw); px++) { if (px < 0 || px >= W) continue; const e = 1 - Math.abs(px - cx) / hw, v = e * (0.25 + 0.75 * t) * 0.55;
            if (v > BAYER[y & 3][px & 3] / 16) { const o = (y * W + px) * 4; d.data[o] = 255; d.data[o + 1] = 236; d.data[o + 2] = 188; d.data[o + 3] = Math.round(40 + 60 * t); } } } }
      x.putImageData(d, 0, 0); }
    vx.drawImage(beams, 0, 0);
  }
  const toward = (a, b, sp) => (Math.abs(b - a) <= sp ? b : a + Math.sign(b - a) * sp);
  let BOOT = null, SHUT = null, wasOn = true, QUICK = false, QUICK2 = false; // QUICK2: this once, after an EMP
  function stepControls() {
    for (const k of ["masterGuard", "armGuard"]) CA[k] = toward(CA[k], CT[k], 1 / 6); // a guard swings over six frames
    for (const k of ["master", "arm", "pause", "refit", "repair", "wipe", "lamp"]) CA[k] = toward(CA[k], CT[k], 1 / 3); // a toggle throws in three
    for (const k of ["visorL", "visorR"]) CA[k] = toward(CA[k], CT[k], 1 / 8); // a visor swings in eight
    if ((WIPE.t > 0 || CA.wipe > 0.5) && online()) { WIPE.t += 1 / 36; if (WIPE.t >= 2) { WIPE.t = CA.wipe > 0.5 ? WIPE.t - 2 : 0; emit("wipe", {}); } wipeScuffs(); } // up and back in 1.2 s, then park
    if ((CA.lamp > 0.5) !== WIPE.lamps) { WIPE.lamps = CA.lamp > 0.5; emit("lamps", { on: WIPE.lamps }); }
    for (const k of ["selector", "range"]) CA[k] = toward(CA[k], CT[k], 1 / 4); // a knob clicks round
    { const d = CT.throttle - CA.throttle; CA.throttle = toward(CA.throttle, CT.throttle, Math.max(0.125, Math.abs(d) * 0.2)); } // the lever travels for about eight frames
    CA.stick += (CT.stick - CA.stick) * 0.2; if (Math.abs(CT.stick - CA.stick) < 0.01) CA.stick = CT.stick;
    const on = online(); // power on: the boot sequence; power off: everything goes dark in reverse, fast
    if (on && !wasOn) { BOOT = { t: 0, len: QUICK || QUICK2 ? 60 : 180 }; SHUT = null; QUICK2 = false; }
    if (!on && wasOn) { SHUT = { t: 0, len: 24 }; BOOT = null; }
    wasOn = on;
    if (BOOT && ++BOOT.t >= BOOT.len) BOOT = null;
    if (SHUT && ++SHUT.t >= SHUT.len) SHUT = null;
  }
  const blink = (v) => (v === 2 ? ((frame >> 4) & 1) : v ? 1 : 0);
  const kitLevel = (mod) => { const i = INST.find((q) => q.mod === mod); return i ? i.dmg : 0; };
  const CAUTION_DEFAULT = { // what the caution lamps show when the host does not say: 0 off, 1 amber, 2 red
    FIRE: () => (S.fires.length ? 2 : 0), BREACH: () => (S.blown.size ? 2 : S.crazed.size ? 1 : 0), HULL: () => (S.hull < 0.25 ? 2 : S.hull < 0.5 ? 1 : 0),
    AIR: () => (S.air < 0.5 ? 2 : S.air < 0.95 ? 1 : 0), ENGINE: () => kitLevel("engine"), WEAPONS: () => kitLevel("weapon"), POLICE: () => 0, LOCK: () => 0 };
  const KC = { // what the kit's frame loop reads
    get f() { return frame; }, get keep() { return PF.cache; }, get dark() { return onA <= 0.5; }, get pw() { return online() || !!SHUT; }, get arms() { return ARMED; }, get R() { return R; }, get A() { return CA; },
    get boot() { return BOOT; }, get shut() { return SHUT; }, get screens() { return screens; }, rnd, st: (i) => modState(i),
    get PH() { return kit.style.PH; }, get PHc() { return kit.style.PHc; }, get art() { return carArt; }, get wipe() { return WIPE.t < 1 ? WIPE.t : 2 - WIPE.t; },
    info: (id) => ({ ...screenInfo(), phosphor: kit.style.PHc, style: kit.style.name, id, range: CT.range, selector: CT.selector, booting: !!BOOT, ...(ARMED && { arms: ["GUN", "BEAM", "MSL"].map((d, i) => ARMED[i] || d) }) }),
    value: (key) => key === "core" ? energy() : key === "fuel" ? clamp01(R.fuel ?? 0.7) : key === "rpm" ? (R.engine ?? clamp01(0.08 + CA.throttle * 0.29 + 0.02 * Math.sin(frame * 0.05))) : key === "cooling" ? modValue.cooling() : 0,
    lamp(key) {
      if (key === "core") return 1;
      if (key === "mining") { const v = R.lamps && R.lamps.mining; return v == null ? 1 : v; }
      if (key === "pause") return CA.pause > 0.5 ? 1 : 0;
      if (key === "refit" || key === "repair") { const hint = CT[key + "Lamp"]; return hint == null ? (CA[key] > 0.5 ? 1 : 0) : blink(hint); }
      if (key === "arm") return (R.lamps && R.lamps.arm != null ? R.lamps.arm : CA.arm > 0.5) ? 1 : 0;
      const v = R.lamps && R.lamps[key]; return v == null ? 1 : v;
    },
    caution: (t) => { const v = R.caution && R.caution[t]; return v == null ? CAUTION_DEFAULT[t]() : v; },
    modLevel: (m) => (FITTED.has(m) ? kitLevel(m) : -1),
  };
  // The damage drawn on the instruments and on the console is the same every frame until one of them is hit or mended,
  // and every pixel of it is opaque: it is kept as one picture and laid on with one call.
  const FXW = WRAP ? VW : W, FX0 = WRAP ? X0 : 0, fxC = canvasOf(FXW, H), fxX = fxC.getContext("2d"), fxSeen = []; let fxCon = null, fxConN = -1, fxInk = false; // the console's damage: in the box (a wrapped cockpit's console runs across the view)
  function fxPicture() {
    let same = fxCon === S.conFx && fxConN === S.conFx.length && fxSeen.length === INST.length;
    for (let k = 0; same && k < INST.length; k++) same = fxSeen[k] === ((INST[k].dmg && INST[k].fx) || null);
    if (same) return fxInk;
    fxX.clearRect(0, 0, FXW, H); fxInk = false; fxSeen.length = INST.length; fxCon = S.conFx; fxConN = S.conFx.length;
    const dots = (list) => { for (const d of list) { fxX.fillStyle = d[2]; fxX.fillRect(Math.round(d[0]) - FX0, Math.round(d[1]), 1, 1); fxInk = true; } };
    for (let k = 0; k < INST.length; k++) { const fx = (INST[k].dmg && INST[k].fx) || null; fxSeen[k] = fx; if (fx) dots(fx); }
    dots(S.conFx); // the console stands in front of the frame and the lower glass
    return fxInk;
  }
  function drawKit() {
    kit.draw(vx, KC);
    const kept = PF.cache;
    for (const i of INST) {
      if (!kept && i.dmg && i.fx) for (const [x, y, c] of i.fx) px(x, y, c);
      if (i.smokeT > 0) { i.smokeT--; if (rnd() < 0.07) smokePuff(i.cx + (rnd() - 0.5) * 6, i.cy - 3, (rnd() - 0.5) * 0.3, -0.3, 150); }
      if (modState(i) >= 2 && i.mod && FITTED.has(i.mod) && online() && rnd() < 0.01) sparks(i.cx, i.cy, 5, true);
    }
    if (!kept) for (const [x, y, c] of S.conFx) px(x, y, c);
    else if (fxPicture()) vx.drawImage(fxC, FX0, 0);
    kit.drawTop(vx, KC);
  }
  function kitLights(on) {
    if (on < 0.05) return;
    for (const i of INST) { if (modState(i) >= 2) continue; if (i.scr) addLight(coolL, i.cx, i.cy, i.t === "radar" ? 60 : 50, 0.35 * on); }
  }
  const CT_RANGE = { master: [0, 1], masterGuard: [0, 1], arm: [0, 1], armGuard: [0, 1], selector: [0, 3], range: [0, 1], throttle: [0, 3], stick: [-1, 1], pause: [0, 1], refit: [0, 1], repair: [0, 1], refitLamp: [0, 2], repairLamp: [0, 2],
    wipe: [0, 1], lamp: [0, 1], visorL: [0, 1], visorR: [0, 1] };
  function setControls(p) {
    for (const [k, v] of Object.entries(p || {})) { if (!own(CT_RANGE, k)) continue; const r = CT_RANGE[k];
      if (v == null) { if (k.endsWith("Lamp")) CT[k] = null; continue; }
      if (num(v, NaN) !== num(v, 0)) continue; // not a number: the control stays where it was
      CT[k] = k === "stick" ? Math.max(-1, Math.min(1, +v)) : Math.max(r[0], Math.min(r[1], Math.round(+v))); }
  }

  function reset() { // a fresh, undamaged cockpit for the current ship
    S = { fireSeq: 0, hull: 1, marks: [], hits: {}, crazed: new Set(), cracked: new Set(), blown: new Set(), failing: [], drips: [], fires: [], damaged: {}, smoke: 0, rings: [], arcs: [], shake: 0, vent: null, drops: [], air: 1, kick: null, flash: null, conFx: [] };
    if (dark) { wasOn = ext.power; onA = +wasOn; } zap = dark = 0; waves = []; KEEP.clear(); P.length = 0; for (const l of Object.values(L)) { l.img.data.fill(0); l.dirty = true; } hazeAt = -1; redrawMarks(); INST = buildKit(ck); BOOT = SHUT = null; XT.reship(); XT.clear(); if (AN) { AN.clear(); ext.power = true; }
  }

  // ---------- save / load: the lasting damage as plain JSON (sparks, rings, shake and the flash are not kept) ----------
  const SAVE_VERSION = 2; // 2: the view's width is kept (a v1 save is a 400 one)
  function packLayer(l) { // a palette of the layer's colours, then runs of [colour index, length] as varints, base64
    const px32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H), pal = [0], at = new Map([[0, 0]]), out = [];
    const vint = (n) => { while (n > 127) { out.push((n & 127) | 128); n >>>= 7; } out.push(n); };
    for (let j = 0; j < px32.length;) { const c = px32[j]; let n = 1; while (j + n < px32.length && px32[j + n] === c) n++;
      if (!at.has(c)) { at.set(c, pal.length); pal.push(c); } vint(at.get(c)); vint(n); j += n; }
    if (pal.length === 1) return null; // empty
    let s = ""; const bytes = Uint8Array.from(out); for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
    return { pal, runs: btoa(s) };
  }
  /** sw: the width the layer was saved at. Another width: the columns both views share are copied (box x stays box x). */
  function unpackLayer(l, d, sw) {
    l.img.data.fill(0); l.dirty = true; l.ink = !!d; if (!d) return;
    const mine = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, VW * H), px32 = sw === VW ? mine : new Uint32Array(sw * H), s = atob(d.runs); let k = 0;
    const vint = () => { let n = 0, sh = 0, b; do { b = s.charCodeAt(k++); n |= (b & 127) << sh; sh += 7; } while (b & 128); return n >>> 0; };
    for (let j = 0; k < s.length;) { const c = d.pal[vint()], n = vint(); px32.fill(c, j, j + n); j += n; }
    if (px32 === mine) return;
    const so = (sw - W) / 2, a = Math.max(X0, -so), b = Math.min(X1, W + so); // the box x both views hold
    for (let y = 0; y < H; y++) mine.set(px32.subarray(y * sw + a + so, y * sw + b + so), at(a, y));
  }
  function save() {
    const inst = {}; for (const [k, v] of KEEP) inst[k] = v; for (const i of INST) inst[instKey(i)] = instSave(i);
    for (const k of Object.keys(inst)) { if (!inst[k].dmg) delete inst[k]; else { const { fx, ...seeds } = inst[k]; inst[k] = seeds; } } // only damage, and as seeds: the pixels come back from them
    return {
      v: SAVE_VERSION, width: VW, ...(SHUTTERS && { shut: true }), ...(wrapped && { layout: "wrap" }), ...(cabinOf(ck, wrapped).data.cabin && { cabin: cabinOf(ck, wrapped).data.cabin }), ship: ck, fitted: [...FITTED], frame, rng: rs, energy: ext.energy, power: ext.power,
      ...(gradeSet && { grade: gradeSet }), hull: S.hull, air: S.air, smoke: S.smoke, hits: S.hits, crazed: [...S.crazed], blown: [...S.blown], damaged: S.damaged, vent: S.vent,
      ...(S.failing.length && { failing: S.failing.map(({ p, x, y, seed, t }) => ({ p, x, y, seed, t })) }), // the cracks come back from the seed
      marks: S.marks.map(({ type, x, y, p, seed, onFrame, a, v }) => ({ type, x, y, p, seed, onFrame: !!onFrame, ...(a != null && { a }), ...(v != null && { v }) })), // wires, glow and smoke come back from the seed
      fireSeq: S.fireSeq, fires: S.fires.map((f) => ({ id: f.id, mod: f.mod, x: f.x, y: f.y, i: f.i, ph: f.ph, air: f.air, fuel: f.fuel, w: f.w })), drips: S.drips, drops: S.drops, conFx: S.conFx, inst,
      layers: { fluid: packLayer(L.fluid), screen: packLayer(L.screen), burn: packLayer(L.burn) },
    };
  }
  /** A save as the engine takes it, checked before anything changes: a save may come from anywhere (an older version,
   *  a newer one, a hand edit, a stranger). What cannot be read throws; what is not known is dropped; numbers are made
   *  numbers and every list is capped, so no save can hang the page or leave the cockpit half loaded. */
  const SAVE_CAP = { marks: 5000, drips: 600, fires: 48, conFx: 30000, failing: 32, again: MAX_AGAIN, hist: 8, pal: 4096, runs: 4e6 };
  function cleanSave(d) {
    if (!d || typeof d !== "object" || (d.v !== 1 && d.v !== SAVE_VERSION)) throw new Error("cockpit-gen: unknown save version " + (d && d.v));
    if (!own(SHIP_DATA, d.ship)) throw new Error("cockpit-gen: unknown ship " + d.ship);
    const list = (a, max) => (Array.isArray(a) ? (a.length > max ? a.slice(-max) : a) : []), obj = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : {});
    const fin = (v) => num(v, NaN) === num(v, 0), int = (v, dv = 0) => Math.trunc(num(v, dv)), rgba = (c) => Array.isArray(c) && c.length === 4 && c.every(fin) ? c.map((v) => +v & 255) : null;
    const hits = {}; for (const [q, v] of Object.entries(obj(d.hits))) if (Number.isInteger(+q) && +q >= 0 && fin(v)) hits[+q] = +v;
    const damaged = {}; for (const [k, v] of Object.entries(obj(d.damaged))) if (own(FLUIDS, k) && fin(v)) damaged[k] = int(v);
    const marks = list(d.marks, SAVE_CAP.marks).filter((m) => m && fin(m.x) && fin(m.y) && (m.onFrame ? own(FRAME_MARKS, m.type) : own(MARKS, m.type)))
      .map((m) => ({ type: m.type, x: +m.x, y: +m.y, p: m.p == null ? null : int(m.p, -1), seed: int(m.seed), onFrame: !!m.onFrame, ...(fin(m.a) && { a: +m.a }), ...(typeof m.v === "string" && { v: m.v }) }));
    const drips = list(d.drips, SAVE_CAP.drips).filter((q) => q && fin(q.x) && fin(q.y) && (q.k === "oil" || rgba(q.c))).map((q) => {
      const len = Math.max(0, Math.min(H, num(q.len))), k = q.k === "oil" || q.k === "thin" ? q.k : null, hi = rgba(q.hi);
      return { x: +q.x, y: +q.y, len, cur: Math.max(0, Math.min(len, num(q.cur))), speed: Math.max(0, Math.min(4, num(q.speed))), c: rgba(q.c), wide: !!q.wide, scr: !!q.scr, ...(k && { k }), ...(hi && { hi }) }; });
    const drops = list(d.drops, MAX_DROPS).filter((q) => q && fin(q.x) && fin(q.y0)).map((q) => ({ x: +q.x, y0: +q.y0, cur: num(q.cur), swing: Math.max(0, Math.min(20, num(q.swing))),
      wires: list(q.wires, 8).filter((w) => w && typeof w === "object").map((w) => ({ len: Math.max(0, Math.min(H, num(w.len, 30))), col: typeof w.col === "string" ? w.col : WIRE[0], dx: Math.max(-20, Math.min(20, num(w.dx))), ph: num(w.ph), sway: Math.max(0, Math.min(5, num(w.sway, 1))), live: !!w.live, thick: !!w.thick })) }));
    const fires = list(d.fires, SAVE_CAP.fires).filter((f) => f && fin(f.x) && fin(f.y)).map((f) => ({ ...(f.id != null && { id: int(f.id) }), mod: typeof f.mod === "string" ? f.mod : null, x: +f.x, y: +f.y, i: clamp01(num(f.i, 0.5)), ph: num(f.ph), air: clamp01(num(f.air, 1)),
      ...(own(FUELS, f.fuel) && { fuel: f.fuel }), ...(f.fuel === "classic" && { fuel: "classic" }), ...(fin(f.w) && { w: Math.max(0.1, Math.min(2, +f.w)) }) }));
    let conFx = list(d.conFx, SAVE_CAP.conFx).filter((e) => Array.isArray(e) && fin(e[0]) && fin(e[1]) && typeof e[2] === "string").map((e) => [int(e[0]), int(e[1]), e[2]]);
    if (conFx.length > CONFX_PACK) conFx = packFx(conFx);
    const failing = list(d.failing, SAVE_CAP.failing).filter((f) => f && Number.isInteger(f.p) && fin(f.x) && fin(f.y)).map((f) => ({ p: f.p, x: +f.x, y: +f.y, seed: int(f.seed), t: Math.max(0, Math.min(FAIL_FRAMES - 1, int(f.t))) }));
    const v = d.vent && typeof d.vent === "object" && fin(d.vent.x) && fin(d.vent.y) ? { x: +d.vent.x, y: +d.vent.y, t: Math.max(0, Math.min(600, int(d.vent.t))), force: clamp01(num(d.vent.force, 0.5)) } : null;
    const at2 = (a) => (Array.isArray(a) && fin(a[0]) && fin(a[1]) ? [+a[0], +a[1]] : null);
    const inst = {}; for (const [k, q] of Object.entries(obj(d.inst))) { if (!q || typeof q !== "object") continue; const dmg = int(q.dmg); if (dmg < 1 || dmg > 2) continue;
      const hist = list(q.hist, SAVE_CAP.hist).filter((h) => Array.isArray(h) && (h[2] === 1 || h[2] === 2)).map((h) => [fin(h[0]) ? +h[0] : null, fin(h[1]) ? +h[1] : null, h[2]]);
      inst[k] = { dmg, at: at2(q.at), ph: num(q.ph), stuck: fin(q.stuck) ? +q.stuck : null, v: fin(q.v) ? +q.v : q.v == null || typeof q.v === "string" ? q.v ?? null : null,
        again: Array.isArray(q.again) ? list(q.again, SAVE_CAP.again).filter((g) => Array.isArray(g) && fin(g[0]) && fin(g[1])).map((g) => [int(g[0]), int(g[1]), g[2] ? 1 : 0, int(g[3])]) : null, ...(hist.length && { hist }) }; }
    const layers = {}; for (const k of ["fluid", "screen", "burn"]) { const l = obj(d.layers)[k];
      if (l == null) { layers[k] = null; continue; }
      if (!Array.isArray(l.pal) || l.pal.length > SAVE_CAP.pal || !l.pal.every(fin) || typeof l.runs !== "string" || l.runs.length > SAVE_CAP.runs) throw new Error("cockpit-gen: a save layer that cannot be read (" + k + ")");
      try { atob(l.runs); } catch { throw new Error("cockpit-gen: a save layer that cannot be read (" + k + ")"); }
      layers[k] = { pal: l.pal.map((c) => +c >>> 0), runs: l.runs }; }
    return { v: d.v, width: d.width, shut: !!d.shut, wrap: d.layout === "wrap", cabin: d.cabin || 0, ship: d.ship, ...(own(GLASS_GRADES, d.grade) && { grade: d.grade }), fitted: Array.isArray(d.fitted) ? d.fitted.filter((m) => MODULES.includes(m)) : [...MODULES],
      frame: Math.max(0, int(d.frame)), rng: int(d.rng), energy: num(d.energy, 1), power: d.power == null ? true : !!d.power,
      hull: clamp01(num(d.hull, 1)), air: clamp01(num(d.air, 1)), smoke: clamp01(num(d.smoke)), hits, crazed: (Array.isArray(d.crazed) ? d.crazed : []).filter(Number.isInteger), blown: (Array.isArray(d.blown) ? d.blown : []).filter(Number.isInteger),
      damaged, vent: v, ...(failing.length && { failing }), marks, fireSeq: d.fireSeq == null ? null : Math.max(0, int(d.fireSeq)), fires, drips, drops, conFx, inst, layers };
  }
  /** Throws (and changes nothing) on a save it cannot read; otherwise the save's ship and its damage. */
  function load(d) {
    const c = cleanSave(d), was = save();
    try { return applySave(c); } catch (e) { applySave(cleanSave(was)); throw e; } // something in it still failed: the cockpit as it was
  }
  /** A save from the ship's other layout: her windows and instruments are elsewhere, so what is marked at a place stays behind
   *  (glass, marks, oil, hanging wires); how broken each instrument is, the hull, the fires' modules and the rest come along. */
  function otherLayout(d) {
    const inst = {}; for (const [k, i] of Object.entries(d.inst)) inst[k] = { ...i, at: null, again: null, hist: i.hist ? i.hist.map((h) => [null, null, h[2]]) : undefined };
    return { ...d, hits: {}, crazed: [], blown: [], failing: [], vent: null, marks: [], drips: [], drops: [], conFx: [], air: d.blown.length ? 1 : d.air, inst, layers: { fluid: null, screen: null, burn: null },
      fires: d.fires.map((f) => { const i = f.mod && INST.find((q) => q.mod === f.mod); return i ? { ...f, x: i.cx, y: i.cy } : f; }) };
  }
  function applySave(d) {
    const sw = d.v === 1 ? W : snapWidth(d.width); // a save from another width: what is off this view is dropped, new wings start clean
    FITTED = new Set(d.fitted); if (d.grade) gradeSet = d.grade; // a save says a grade only when the game had set one
    const p = loadShip(d.ship); // a fresh cockpit for that ship, then the damage on top
    if (d.wrap !== !!wrapped || d.cabin !== (cabinOf(d.ship, wrapped).data.cabin || 0)) d = otherLayout(d); // her windows were others when it was saved, or her instruments stood elsewhere
    // a pane's number in the save's view, to its number in this one (-1: not in this view, or not a pane at all)
    const from = sw === VW && d.shut === SHUTTERS ? null : idsAt(cabinOf(d.ship, wrapped).data, sw, d.shut), mp = (q) => { const r = from ? (from[q] == null ? -1 : viewIds.indexOf(from[q])) : q; return okPane(r) ? r : -1; };
    const seen = (x) => sw === VW || (x >= X0 && x < X1), ps = (a) => [...new Set(a.map(mp).filter((q) => q >= 0))];
    const hits = {}; for (const [q, v] of Object.entries(d.hits)) if (mp(+q) >= 0) hits[mp(+q)] = v;
    const blown = ps(d.blown);
    Object.assign(S, { hull: d.hull, air: d.air, smoke: d.smoke, hits, crazed: new Set(ps(d.crazed)), blown: new Set(blown), damaged: { ...d.damaged }, vent: d.vent && (sw === VW || blown.length ? { ...d.vent } : null),
      marks: d.marks.filter((m) => seen(m.x) && (m.onFrame || m.p == null || mp(m.p) >= 0)).map((m) => ({ ...m, ...(!m.onFrame && m.p != null && { p: mp(m.p) }), t0: -1e9 })), drips: d.drips.filter((x) => seen(x.x)).map((x) => ({ ...x })), drops: d.drops.filter((x) => seen(x.x)).map((x) => ({ ...x, wires: x.wires.map((w) => ({ ...w })) })), conFx: d.conFx.slice(),
      fireSeq: d.fireSeq ?? d.fires.length, fires: d.fires.filter((f) => seen(f.x)).map((f, k) => ({ id: k + 1, mod: null, fuel: (own(MODULE_FUEL, f.mod) && MODULE_FUEL[f.mod]) || "plain", w: 1, ...f, ...(f.fuel === "classic" && { fuel: "plain" }), flare: 0, heat: new Uint8Array(FW * FH) })),
      failing: (d.failing || []).filter((f) => mp(f.p) >= 0 && !blown.includes(mp(f.p))).map((f) => { const g = web({ ...f, p: mp(f.p) }); g.drawn = failTarget(g); return g; }) });
    recrack(); for (const k of ["fluid", "screen", "burn"]) unpackLayer(L[k], d.layers[k], sw);
    redrawMarks();
    KEEP.clear(); for (const [k, v] of Object.entries(d.inst)) KEEP.set(k, { ...v, fx: null });
    INST = buildKit(ck); applyKeep(false);
    zap = dark = 0; waves = [];
    ext.energy = d.energy; ext.power = d.power; frame = d.frame; rs = d.rng | 0; onA = online() ? 1 : 0; hazeAt = -1; wasOn = online(); BOOT = SHUT = null;
    return p;
  }

  // ---------- start ----------
  // the parts and effects a game used to draw over the cockpit (src/extras.js)
  const VIEW = { VW, OX, X0, X1, B0: WRAP ? X0 : 0, B1: WRAP ? X1 : W }; // B0..B1: where instruments may stand
  const XT = createExtras({ view: VIEW, vx, px, line, rnd, imageData, canvasOf, ship: () => ck, glassAt, paneAt, solidAt: (x, y) => consoleAt(x, y), lipAt, insts: () => instList(), online, calm: () => calm,
    emit, frame: () => frame, wear: () => o.wear !== false, sparks, smokePuff });
  // the end of the ship (src/annihilate.js)
  AN = createAnnihilation({ view: VIEW, base, envKey: env.createCanvas, vx, rnd, emit, canvasOf, canvas: view, ship: () => ck, mounts: () => XT.mounts(), calm: () => calm, glassAt,
    clearMask: () => { const m = new Uint8Array(VW * H); for (let j = 0; j < VW * H; j++) m[j] = pane[j] >= 0 && !SOLID[j] ? 1 : 0; return m; }, insts: () => INST.filter((i) => i.t !== "switches"),
    breakInstrument: (i, by, at, big) => breakInstrument(i, by, at, big), sparks, shake: (n) => { if (!calm) S.shake = Math.max(S.shake, n); },
    fire: (x, y, i) => { if (ownFires && !S.blown.size) addFire(x, y, i); }, kick: (x, y, a, fl) => kickFrom(x, y, a, fl), hurt: (n) => XT.hurt(n),
    setHull: (v) => setHull(v), power: (on) => { ext.power = on; }, flicker: () => { flick = 3 + ((rnd() * 5) | 0); },
    panes: () => paneInfo.map((p, i) => ({ i, cx: p.cx, cy: p.cy })), blown: (p) => S.blown.has(p), failing: (p) => failing(p),
    blowout: (p) => blowout(p, true), fail: (p) => fail(p), hit: (t, x, y) => hit(t, x, y), moduleHit: (k) => moduleHit(k) });
  // heavy hits blast with the same kit as the end of the ship (src/blast.js); its pictures are shared with the death's
  const HB = createBlasts({ envKey: env.createCanvas, canvasOf, emit: (n, e) => { if (n === "pop") emit("pop", e); }, calm: () => calm });
  const hbOn = o.hitBlasts !== false; let hbLast = -99; // the kit paints each fireball two frames ahead of showing it, and keeps them for the page
  /** A heavy hit's blast: never in a death (it has its own), capped and spaced. No engine dice are drawn (the kit has its own), so everything else plays as before. */
  function heavyBlast(recipe, x, y, R, flav, layer, dir) {
    if (!hbOn || AN.active || HB.count >= HB_MAX || frame - hbLast < HB_GAP) return null;
    hbLast = frame;
    const B = HB.add(recipe, x, y, { R: R * sizeAt(x, y), flav, layer, dir, quiet: true });
    emit("blast", { x: B.x, y: B.y, recipe, flavour: B.flav, size: +(snapR(R) / 24).toFixed(2), outside: layer === "out" });
    return B;
  }
  function hitBlast(type, x, y, angle) {
    const h = HIT_BLAST[type]; if (!h) return; // bullets and lasers stay sparks and marks
    const dir = typeof angle === "number" ? angle + Math.PI : undefined; // it throws back the way the shot came
    if (consoleAt(x, y) || frameAt(x, y)) heavyBlast(h.recipe, x, y, h.R, h.flav || "fuel", "in", dir);
    else heavyBlast(h.out[0], x, y, h.out[1], h.flav || (type === "collision" ? "electric" : "fuel"), "out", dir);
  }
  if (o.modules) { FITTED = new Set(); for (const [m, c] of Object.entries(o.modules)) if (c != null && c !== false && MODULES.includes(m)) FITTED.add(m); }
  loadShip(o.ship || "cockpit1");
  if (o.modules) setModules(o.modules);

  const api = {
    /** The canvas the cockpit draws into (width x 300; the box in its middle). Glass is see-through unless background is "space". */
    canvas: view, width: VW, height: H,
    /** Where the 400x300 box sits on the canvas: { x, y, w, h }. Every x the cockpit takes and gives is a box x (canvas x - box.x). */
    get box() { return { x: OX, y: 0, w: W, h: H }; },
    /** "wrap" when this ship is shown in her wrapped cockpit, else "box". */
    get layout() { return wrapped ? "wrap" : "box"; },
    /** Resolves when the ship's art has loaded. */
    get ready() { return ready; },
    get ship() { return ck; },
    /** Switch ship (cockpit art and instrument style); damage is cleared. */
    setShip(k) { return loadShip(k); },
    /** Advance by dtMs of real time: runs whole 60 Hz frames (at most 4 per call) and draws the last one. Returns frames run. */
    update(dtMs = FRAME_MS) {
      dtMs = num(dtMs); if (!(dtMs > 0)) return 0; // 0, less or not a number: no time has passed (one bad dt must not stop the clock)
      acc = Math.min(acc + dtMs, FRAME_MS * 4); let n = 0;
      while (acc >= FRAME_MS - 1e-6) {
        acc -= FRAME_MS; n++;
        // A frame that will be drawn over at once is run with nothing let through to the canvas: the same steps, the same
        // dice, no pixels. Not while the ship is ending: that reads its own picture back.
        if (acc >= FRAME_MS - 1e-6 && PF.cache && !AN.active) { vx.save(); vx.beginPath(); vx.rect(0, 0, 0, 0); vx.clip(); tick(); vx.restore(); }
        else tick();
      }
      return n;
    },
    /** Switches for measuring: { cache: false } redraws everything every frame (the picture is the same, the cost is not),
     *  { lighting: false } leaves out the cabin light and shade, { stats: true } times each frame for the stats reading. */
    setPerf(p) { for (const k of Object.keys(PF)) if (p && p[k] != null) PF[k] = !!p[k]; },
    /** The cost of the last frame run, in ms, once setPerf({ stats: true }) is on: { ms, step (the rules and the damage layers),
     *  cabin (space, glass, the art), instruments, light, effects (fire, sparks, smoke, wires, flashes) }. Zeros until then. */
    get stats() { return { ms: ST.ms, step: ST.step, cabin: ST.cabin, instruments: ST.instruments, light: ST.light, effects: ST.effects }; },
    /** Run exactly one frame. */
    step() { tick(); },
    /** A hit on the cockpit. x, y in cockpit pixels; without them the shot lands on the side given by angle (radians, 0 = right, PI/2 = down) or anywhere.
     *  opts.variant asks for one look of that mark (MARK_VARIANTS); otherwise the mark picks one from its seed. */
    hit(type, x, y, angle, opts) { hit(type, x, y, angle, opts); },
    /** A hit from a direction: angle in radians on the screen (0 = from the right, PI/2 = from below). */
    hitFrom(type, angle, opts) { hit(type, null, null, angle, opts); },
    /** Something burst behind the console: "engine" (oil), "reactor" (coolant), "hydraulics", "leak". opts.variant asks for one look (FLUID_VARIANTS). */
    moduleHit(kind, opts) { moduleHit(kind, opts); },
    /** Start a fire at (x, y) (default: a random spot by the console), intensity 0..1; fuel a FUELS key ("plain", "oil", "electric", "chemical").
     *  The object form { module, x, y, intensity, fuel }: at that module's instrument, burning its own fuel unless one is given. */
    fire(x, y, intensity = 0.5, fuel) {
      const pt = (a, b) => num(a, NaN) === num(a, 0) && num(b, NaN) === num(b, 0), heat = (v) => clamp01(num(v, 0.5));
      if (x && typeof x === "object") { const [fx, fy] = pt(x.x, x.y) ? [+x.x, +x.y] : fireSpot(x.module); return addFire(fx, fy, heat(x.intensity), x.module ?? null, x.fuel); }
      if (!pt(x, y)) [x, y] = MODULE_SPOTS()[(rnd() * 3) | 0]; return addFire(+x, +y, heat(intensity), null, fuel);
    },
    /** Put fires out with a foam puff: all of them, the one with that id, or those at that module. Returns how many. */
    extinguish(which) { return extinguish(which); },
    /** The fitted instruments: where each sits on the cockpit and how broken it is (0 ok, 1 malfunctioning, 2 destroyed). */
    instruments() { return instList().map((i) => ({ module: i.mod, type: i.t, x: Math.round(i.cx), y: Math.round(i.cy), level: i.dmg })); },
    /** A hit that lands on that module's instrument (optionally that instrument type). Emits "instrument" when it breaks. Returns false when nothing of that module is fitted. */
    hitInstrument(module, type) { return hitInstrument(module, type); },
    /** "full" (default) or "reduced": no kick, no edge flash and no shake. */
    setMotion(m) { calm = m === "reduced"; if (calm) { S.kick = null; S.flash = null; } },
    get motion() { return calm ? "reduced" : "full"; },
    /** Shake the cockpit (docking, a blast nearby): about amount/2 pixels, easing off over amount frames. Ignored in reduced motion. */
    shake(amount = 8) { if (!calm) S.shake = Math.max(S.shake, Math.round(num(amount))); },
    /** Our own guns jolt the seat: a short shudder that dies away (amount in pixels, about 1 to 7). Off in reduced motion. */
    recoil(amount = 3) { XT.recoil(amount); },
    /** This frame's recoil offset [x, y]: the host may move what it draws outside by half of it, so the cockpit moves against the view. */
    get jolt() { return XT.jolt; },
    /** A red flash round the edge of the view (no direction); amount 16 is a full hit. Under a quarter hull the edge pulses by itself. */
    hurt(amount = 16) { XT.hurt(amount); },
    /** Debris ticking off the canopy at (x, y): a small scuff on the glass that fades over 4 s. False if (x, y) is not glass. Event "scuff". */
    scuff(x, y) { return XT.scuff(x, y); },
    /** Our gun on side 0 (left) or 1 (right) fires: a flash at its muzzle under the glass, and its light in the cabin. */
    muzzle(side = 0) { XT.muzzle(side); },
    /** The cutter's emitter under the nose, lit or dark. */
    emitter(on) { XT.emitter(on); },
    /** Where this ship's guns and nose emitter sit on the screen: { guns: [{x, y}, {x, y}], nose: {x, y} }. Start tracers there. */
    mounts() { return XT.mounts(); },
    /** Mending in hand: [{ module (or x, y), t, need, live }]. A bar on each instrument (bright while live, dim when put down),
     *  the welder at the live one; { brackets: true } also marks every broken instrument and fire with blinking brackets. */
    setWork(list, opts) { XT.setWork(list, opts); },
    /** The repair rig: { x, y, spark, stowed } puts its torch at (x, y) (spark > 0 = welding), null hides the arm; the rail stays once used. */
    rig(r) { XT.rig(r); },
    /** Run n repair stages (stops early when nothing is left). Returns how many ran. */
    repairStages(n = 1) { let k = 0; for (; k < n && damaged(); k++) repair(); return k; },
    /** Blow out a pane (index), or the largest intact one. */
    blowout(p, o) { blowout(p == null ? null : num(p, -1), !!(o && o.now)); },
    /** Which way is down in the cabin: [x, y] in screen pixels (any length; nothing, or [0, 1], is upright). A walker on
     *  her side passes where the ground is: wires hang that way, sparks, debris and foam fall that way, drips run that
     *  way, flames, embers and smoke lean away from it. Upright it changes nothing: the same pixels as before. */
    setDown(v) { const x = v && +v[0] || 0, y = v ? +v[1] : 1, l = Math.hypot(x, y); DN = l > 1e-6 ? [x / l, y / l] : [0, 1]; TILT = Math.abs(DN[0]) > 1e-3 || DN[1] < 0; if (!TILT) DN = [0, 1]; },
    /** The way that is down now: [x, y], a unit vector. */
    get down() { return DN.slice(); },
    /** What her glass is made of and how each pane stands: { grade, panes: [{ pane, stage (0 whole, 1 cracked, 2 crazed, 3 gone), left (0..1), x, y }] }. */
    glass() { return { grade, panes: paneInfo.map((c, p) => ({ pane: p, stage: stageOf(p), left: S.blown.has(p) ? 0 : clamp01(1 - (S.hits[p] || 0) / (limitOf(p) * GONE)), x: Math.round(c.cx), y: Math.round(c.cy) })) }; },
    /** Fit other glass: a GLASS_GRADES key, or null for the ship's own. What each pane has taken stays, against the new strength. Kept by save(). */
    setGrade(g) { askGrade(g); const was = GR.hold; setGrade(); shardsOf = []; shardAhead = null; if (rawArt && rawArt[0]) setArt(...rawArt);
      for (const p in S.hits) S.hits[p] *= GR.hold / was; recrack(); redrawMarks(); },
    /** Bring wires down from the ceiling (optionally near column x). */
    dropWires(x) { dropWires(x); },
    /** One repair stage: fires, fluids, panes, crazing, marks and instruments, burns. */
    repair() { repair(); },
    /** Repair everything at once. */
    repairAll() { for (let k = 0; k < 40 && damaged(); k++) repair(); },
    /** The lasting damage as plain JSON (about 10-40 KB when badly hurt); load() it into any cockpit to get it back. */
    save() { return save(); },
    /** Restore a save (switches to its ship). Resolves when that ship's art is ready. */
    load(d) { return load(d); },
    /** Clear all damage. */
    reset() { HB.clear(); reset(); },
    /** Start again from a seed: the ship undamaged, and everything the engine counts or rolls (its dice, its frame count, the
     *  controls' travel) as if nothing had come before. Two cockpits of the same ship, width and fit that are given the same
     *  seed and then the same calls and step()s are the same to the end, whatever they went through before: a flight can be
     *  played again from a record of it. */
    fresh(seed = 1) {
      HB.fresh(); XT.fresh(); rs = seed | 0; frame = 0; flick = 0; acc = 0; hbLast = -99; ext.energy = 1; ext.power = true;
      const own0 = (SHIP_DATA[ck].live && SHIP_DATA[ck].live.defaults) || {}; Object.assign(CT, CT_BASE, own0); Object.assign(CA, CT_BASE, own0); WIPE.t = WIPE.th = 0; WIPE.lamps = false;
      reset(); onA = 1; wasOn = true;
    },
    /** The end of the ship. o.kind: "core", "chain", "shear", "impact" or "hulk" (otherwise one is picked from the seed); o.x, o.y: where it starts.
     *  o.outside false: a game with its own world behind the glass. Nothing of hers is drawn outside the cockpit (parts, blasts,
     *  pelts flying at us) and she does not roll (roll stays 0); the events still come so the game can make them happen.
     *  Plays out by itself over 4.8 to 7 s and ends at full black: events annihilate, explosion, pop, ring, eject, pelt, burst, breach, powerdown, breakup, dark, gone.
     *  The view stays black until reset(). Returns the kind. */
    annihilate(o) { HB.clear(); if (dark) { dark = 0; wasOn = online(); onA = 1; } zap = 0; waves = []; return AN.start(typeof o === "string" ? { kind: o } : o || {}); },
    /** A blast from the explosion kit, for the game: recipe (RECIPE_NAMES), at view (x, y); o: { R (8 to 64), flav (FLAVOURS), outside (true: just outside the glass, behind the frame), dir (radians), delay (frames) }. Not during a death. Returns false when it was not made. */
    blast(recipe, x, y, o = {}) { if (AN.active || HB.count >= HB_MAX + 4) return false; HB.add(recipe, x, y, { R: o.R, flav: o.flav, dir: o.dir, delay: o.delay, layer: o.outside ? "out" : "in", quiet: true }); return true; },
    /** How many kit blasts from hits (and blast()) are playing. */
    get blasts() { return HB.count; },
    /** null, or the end under way: { kind, stage ("meltdown", "breakup", "dark", "gone"), seconds, parts, pieces, fade }. */
    get annihilation() { return AN.state; },
    /** How far she has tumbled (radians) as she goes: the cockpit holds still and the world outside turns the other way.
     *  A game drawing its own world behind the glass turns it by -roll about the middle of the view. 0 otherwise. */
    get roll() { return AN.roll; },
    /** Hull, energy (0..1) and power (bool). Hull drops past 50% and 25% bring the ceiling down. */
    set(st) { if (!st) return; if (st.energy != null) ext.energy = num(st.energy, ext.energy); if (st.power != null) { QUICK = !!st.quick; ext.power = !!st.power; } if (st.hull != null) setHull(st.hull); },
    /** Instrument readings from the game (0..1 unless noted): engine, weapon, cooling, beam, cargo (array per bay), heading (degrees), roll (radians), pitch (pixels). Missing ones run the demo motion. */
    setReadings(r) { if (!r) return; const c = R.caution, l = R.lamps; r = { ...r };
      for (const [k, v] of Object.entries(r)) { if (typeof v === "number" && !Number.isFinite(v)) delete r[k]; else if (Array.isArray(v)) r[k] = v.map((q) => (typeof q === "number" && !Number.isFinite(q) ? 0 : q)); } // a NaN would stick in the needle for good
      if ("arms" in r) { const a = r.arms; delete r.arms; setArms(a); }
      R = { ...R, ...r }; if (r.caution) R.caution = { ...c, ...r.caution }; if (r.lamps) R.lamps = { ...l, ...r.lamps }; },
    /** Fit / unfit modules and set their conditions: { scanner: "new", weapon: "destroyed", cargo: null }. replace = the map is the whole fit. */
    setModules(map, replace = false) { setModules(map, replace); },
    /** Replace the screen pictures: { radar, target, ownship, weapons }(ctx, w, h, info), each at its screenRects() size. */
    setScreens(s) { screens = s || {}; },
    /** The hit areas of the controls, [{ id, kind, x, y, w, h, n?, notchY?, cx?, cy? }]. */
    controls() { return KB ? KB.ctl.map((c) => ({ ...c, ...(c.notchY ? { notchY: c.notchY.slice() } : {}) })) : []; },
    /** How the controls look (the engine animates them there): master, masterGuard, arm, armGuard, pause, refit, repair 0/1; selector 0..3; range 0/1; throttle 0..3; stick -1..1; refitLamp, repairLamp 0 off, 1 lit, 2 blink (null = follow the switch). */
    setControls(p) { setControls(p); },
    /** Where the controls are asked to be (a fresh car comes with her key in, at S, on GUN, her visors down). */
    getControls() { const o = {}; for (const k of Object.keys(CT_RANGE)) if (CT[k] != null) o[k] = CT[k]; return o; },
    /** Where each screen sits, [{ id, x, y, w, h, round? }]; painters given to setScreens draw at that size, 1:1. */
    screenRects() { return KB ? KB.scr.map((r) => ({ ...r })) : []; },
    /** True while the boot sequence runs (power coming on). */
    get booting() { return !!BOOT; },
    /** The hull, 0..1. */
    get hull() { return S.hull; },
    /** Is the cockpit powered (power on, energy left, a working power core)? */
    get online() { return online(); },
    /** A read-only summary of the damage. */
    get state() { return { hull: S.hull, air: S.air, smoke: S.smoke, fires: S.fires.length, blown: [...S.blown], cracking: S.failing.map((f) => f.p), crazed: [...S.crazed], marks: S.marks.length, wires: S.drops.length, damaged: damaged(), fitted: [...FITTED], instruments: INST.filter((i) => i.mod && i.t !== "switches").map((i) => ({ module: i.mod, type: i.t, level: i.dmg })) }; },
    /** Listen for "glass" {pane, stage, grade, x, y}, "crack" {pane, x, y, seconds}, "blowout" {pane, force, x, y}, "instrument" {module, level, condition}, "wires" {x, y}. Returns an unsubscribe function. */
    on(ev, fn) { if (typeof fn !== "function") throw new TypeError("cockpit-gen: on() takes a function"); (listeners[ev] ||= []).push(fn); return () => { listeners[ev] = listeners[ev].filter((f) => f !== fn); }; },
    /** Where is (x, y)? "glass", "frame", "console" or "outside". */
    at(x, y) { return consoleAt(x, y) ? "console" : glassAt(x, y) ? "glass" : frameAt(x, y) ? "frame" : "outside"; },
    /** Lab and test access to the internals; not a stable API. */
    _internals: { get INST() { return INST; }, get KB() { return KB; }, get CA() { return CA; }, kit, glassOf, podOver, ceilingAnchor, consoleAt, get S() { return S; }, get frame() { return frame; }, get SOLID() { return SOLID; }, get pane() { return pane; }, get P() { return P; }, get flash() { return S.flash; }, get kick() { return S.kick; }, AN_parts: () => AN._parts, AN_pieces: () => AN._pieces },
  };
  return api;
}
