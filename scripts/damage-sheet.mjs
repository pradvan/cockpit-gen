// Damage sheets: every kind of mark, fluid and fire the engine draws, so the variety (or the lack of it) shows at a glance.
// Each instance is its own cockpit with its own seed, hit at the same spot.
//   node scripts/damage-sheet.mjs [outdir] [srcdir]   (default out/damage and ../src; srcdir renders another copy of the engine)
// Writes marks-glass / marks-frame (each weapon, six seeds, close up), marks-1x (as they read at 1x), fluids (four seeds
// each), fire (fuels, fireballs, sparks per weapon, smoke) and, when the engine has them, variants-glass / variants-frame /
// variants-fluids (every named look, forced).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createCanvas, ImageData, loadImage } from "canvas";
import { paintSky } from "./sky.mjs";

const OUT = process.argv[2] || "out/damage", SRC = path.resolve(process.argv[3] || path.join(import.meta.dirname, "../src"));
const { createCockpit } = await import(pathToFileURL(path.join(SRC, "index.js")).href);
const DATA = await import(pathToFileURL(path.join(SRC, "data.js")).href);
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const W = 400, H = 300, SHIP = "cockpit6", N = 6;
fs.mkdirSync(OUT, { recursive: true });

const make = async (seed, o = {}) => { const c = createCockpit({ env, seed, ship: SHIP, layout: "classic", ...o }); await c.ready; for (let i = 0; i < 5; i++) c.step(); return c; };
const run = (c, n) => { for (let i = 0; i < n; i++) c.step(); };
/** The cockpit over the README's sky (the game's world shows through the glass). */
const SKY = paintSky(createCanvas, W, H), snap = (c) => { const s = createCanvas(W, H), x = s.getContext("2d"); x.drawImage(SKY, 0, 0); x.drawImage(c.canvas, 0, 0); return s; };
const crop = (src, cx, cy, size, k) => { const c = createCanvas(size * k, size * k), x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(src, Math.round(cx - size / 2), Math.round(cy - size / 2), size, size, 0, 0, size * k, size * k); return c; };
const label = (c, text) => { const x = c.getContext("2d"); x.font = "bold 11px sans-serif"; x.fillStyle = "#000"; x.fillText(text, 5, c.height - 4); x.fillStyle = "#fff"; x.fillText(text, 4, c.height - 5); return c; };

// spots on this ship: a glass point deep in the big pane, and a frame point with frame all round it
const probe = await make(1);
const deep = (x, y, r, kind) => { for (let a = 0; a < 6.28; a += 0.4) for (const d of [r / 2, r]) if (probe.at(x + Math.cos(a) * d, y + Math.sin(a) * d) !== kind) return false; return true; };
let GLASS = null, FRAME = null;
for (let r = 0; r < 200 && !GLASS; r += 2) for (let a = 0; a < 6.28 && !GLASS; a += 0.3) { const x = Math.round(200 + Math.cos(a) * r), y = Math.round(110 + Math.sin(a) * r * 0.6); if (deep(x, y, 22, "glass")) GLASS = [x, y]; }
for (const [x, y] of [[120, 40], [280, 40], [60, 150], [340, 150], [200, 20]]) if (!FRAME && probe.at(x, y) === "frame" && deep(x, y, 9, "frame")) FRAME = [x, y];
if (!FRAME) for (let y = 20; y < 200 && !FRAME; y += 3) for (let x = 20; x < 380 && !FRAME; x += 3) if (deep(x, y, 10, "frame")) FRAME = [x, y];

function sheet(name, rows) { // rows: [label, [canvas...]]; each row keeps its own cell size
  const LW = 96, gap = 4, wide = Math.max(...rows.map(([, cs]) => cs.reduce((a, c) => a + c.width + gap, 0))), cv = createCanvas(LW + wide, rows.reduce((a, [, cs]) => a + Math.max(...cs.map((c) => c.height)) + gap, 0)), x = cv.getContext("2d");
  x.fillStyle = "#101218"; x.fillRect(0, 0, cv.width, cv.height); x.font = "bold 12px sans-serif"; let y = 0;
  for (const [text, cs] of rows) { x.fillStyle = "#cfd6e4"; text.split("\n").forEach((l, j) => x.fillText(l, 6, y + 16 + j * 14)); let cx = LW; for (const c of cs) { x.drawImage(c, cx, y); cx += c.width + gap; } y += Math.max(...cs.map((c) => c.height)) + gap; }
  const p = path.join(OUT, name); fs.writeFileSync(p, cv.toBuffer("image/png")); console.log(p);
}
const SIZE = { bullet: 44, laser: 44, missile: 110, collision: 180, chip: 24, scrape: 24 };
const weapons = Object.keys(DATA.WEAPONS);
/** One hit of that weapon, close up. Collisions break from the frame on the side they came from, so they come from the left. */
async function mark(w, where, seed, variant) {
  const spot = where === "glass" ? GLASS : FRAME, c = await make(seed); c.hit(w, spot[0], spot[1], w === "collision" ? Math.PI : seed * 1.1, variant && { variant }); run(c, 200);
  const off = w === "collision" && where === "glass" ? -50 : 0, size = where === "frame" && w === "collision" ? 64 : SIZE[w] || 64;
  return crop(snap(c), spot[0] + off, spot[1], size, Math.max(1, Math.round(132 / size)));
}

// 1. marks, close up: each weapon N times on the glass and N times on the frame
for (const where of ["glass", "frame"]) {
  const rows = []; for (const w of weapons) { const cs = []; for (let s = 0; s < N; s++) cs.push(await mark(w, where, 100 + s)); rows.push([w + "\n(" + where + ")", cs]); }
  sheet(`marks-${where}.png`, rows);
}
// 2. every named look, forced, three seeds each (only an engine that has them)
if (DATA.MARK_VARIANTS) for (const where of ["glass", "frame"]) {
  const rows = []; for (const [w, list] of Object.entries(DATA.MARK_VARIANTS[where])) for (const [v] of list) { const cs = []; for (let s = 0; s < 3; s++) cs.push(await mark(w, where, 200 + s, v)); rows.push([w + "\n" + v, cs]); }
  sheet(`variants-${where}.png`, rows);
}
// 3. the same marks as they read at 1x: one cockpit per weapon, seven hits from round the clock
{ const cs = []; for (const w of weapons) { const c = await make(7); for (let k = 0; k < 7; k++) { c.hit(w, null, null, k * 0.9); run(c, 3); } run(c, 200); cs.push(label(snap(c), w)); }
  const rows = []; for (let i = 0; i < cs.length; i += 3) rows.push(["", cs.slice(i, i + 3)]); sheet("marks-1x.png", rows); }
// 4. fluids: each module burst on its own (1x, after the drips have run); four seeds, then every named look
const burst = async (kind, seed, variant) => { const c = await make(seed, { ownFires: false }); c.moduleHit(kind, variant && { variant }); run(c, 360); return label(snap(c), kind + (variant ? " " + variant : "")); };
{ const rows = []; for (const kind of ["engine", "reactor", "hydraulics", "leak"]) { const cs = []; for (let s = 0; s < 4; s++) cs.push(await burst(kind, 300 + s)); rows.push([kind, cs]); } sheet("fluids.png", rows); }
if (DATA.FLUID_VARIANTS) { const rows = []; for (const [kind, list] of Object.entries(DATA.FLUID_VARIANTS)) { const cs = []; for (const [v] of list) cs.push(await burst(kind, 320, v)); rows.push([kind, cs]); } sheet("variants-fluids.png", rows); }
// 5. fire (2x): each fuel a second or so in, fireballs in zero-G, a spark burst per weapon, smoke after a long burn
{ const rows = [], spot = [200, 286], fuels = DATA.FUELS ? Object.keys(DATA.FUELS) : ["classic"];
  for (const fuel of fuels) { const cs = []; for (let s = 0; s < 5; s++) { const c = await make(500 + s); c.fire(spot[0], spot[1], 0.45 + s * 0.12, fuel); run(c, 70 + s * 9); cs.push(crop(snap(c), spot[0], spot[1] - 26, 64, 2)); } rows.push(["fire\n" + fuel, cs]); }
  const cs = []; for (const fuel of fuels) { const c = await make(600); c.set({ hull: 0.08 }); c.fire(spot[0], spot[1] - 30, 0.8, fuel); run(c, 60); cs.push(crop(snap(c), spot[0], spot[1] - 40, 64, 2)); } rows.push(["fireball\n(zero-G)", cs]);
  for (const where of ["glass", "frame"]) { const cs = []; for (const w of ["bullet", "laser", "missile", "collision"]) { const sp = where === "glass" ? GLASS : FRAME, c = await make(700, { motion: "reduced" }); c.hit(w, sp[0], sp[1]); run(c, 5); cs.push(label(crop(snap(c), sp[0], sp[1], 64, 2), w)); } rows.push(["sparks\n(" + where + ")", cs]); }
  const sm = []; for (const fuel of fuels) { const c = await make(800); c.fire(200, 286, 0.8, fuel); run(c, 420); sm.push(label(crop(snap(c), 200, 200, 200, 1), fuel)); } rows.push(["smoke\n7 s", sm]);
  sheet("fire.png", rows); }
