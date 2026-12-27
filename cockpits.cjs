// Pixel-art cockpit frames for cockpit1 (Hondo Civix, Pontex Aztek), cockpit6 (Taiyota Takoma), cockpit4 (Chevron Silvrado), cockpit5 (spare).
// The window shapes are the original cockpits' exact ones (masks/, turned into a distance field by prep.py).
// Drawn at 720x300 (the wide cockpit: the 400x300 box in columns 160..559, wings beside it) with a fixed palette per
// ship and ordered dither, no anti-aliasing. Glass is alpha 0. The _off picture is the same, darkened.
// Writes <ship>_wide_on / _wide_off (720x300) and the box's own <ship>_on / _off, the middle 400 columns scaled 4x
// nearest-neighbour to 1600x1200; the damage layers (_cracks, _oils) are the box's, 400x300 scaled 4x.
// The random detail is laid box first, on the seed and in the order it had when the art was 400 wide, then the wings
// on a seed of their own: the wings add to the box and do not move what is in it.
//   python prep.py <outdir> && node cockpits.cjs <outdir> [cockpit1|cockpit6|cockpit4|cockpit5]
const { createCanvas } = require("canvas");
const fs = require("fs"), path = require("path");
// Each ship's hull, frame and steel ramps are the shared list's (COCKPIT_PAINT), so the art, the instruments, the ship
// seen from outside (ship-gen) and a portrait's backdrop (avatar-gen) are the same colours.
const { COCKPIT_PAINT, SHIP_TYPES, cabinPaint } = require("./src/universe.mjs");
const paintOf = (id) => ({ H: COCKPIT_PAINT[id].hull, FR: COCKPIT_PAINT[id].frame, S: COCKPIT_PAINT[id].steel });
const OUT = process.argv[2], ONLY = process.argv[3];
const MAIN = require.main === module; // run as a script: build the four ships; required: lend the frame painter
const WIDE = 720, BOX = 400, OX = 160, H = 300, SCALE = 4;
let W = WIDE; // the picture being painted: the wide cockpit, or (damage layers) the box
const LV = [-0.55, -0.83]; // light comes from the top-left

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

let buf, seed, wseed, HU, FR, ST, field; // pixels, rng states (box, wings), the ship's hull / frame / steel ramps, its window field
const boxRnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), wingRnd = () => ((wseed = (wseed * 16807) % 2147483647) / 2147483647);
let rnd = boxRnd; // the wings' detail is drawn with rnd = wingRnd, so the box's draws stay as they were
const onWings = (fn) => { rnd = wingRnd; try { fn(); } finally { rnd = boxRnd; } };
const wingX = () => { const v = (rnd() * 2 * OX) | 0; return v < OX ? v : v + BOX; }; // a column in a wing
const WING_N = (n) => Math.round((n * 2 * OX) / BOX); // as many in the wings as the box has, for the same density
const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; };
const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? buf[y * W + x] : null);
const mix = (a, b, t) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
const ramp = (r, t, x, y) => { // ordered-dither pick from a colour ramp
  t = Math.max(0, Math.min(1, t)) * (r.length - 1);
  const b = Math.floor(t), f = t - b;
  return r[Math.min(r.length - 1, b + ((BAYER[y & 3][x & 3] + 0.5) / 16 < f ? 1 : 0))];
};
function rivet(x, y) {
  set(x + 1, y, FR[0]); set(x + 1, y + 1, FR[0]); set(x, y + 1, FR[0]); // shadow
  set(x, y, FR[2]); set(x - 1, y, FR[4]); set(x, y - 1, FR[4]); set(x - 1, y - 1, FR[6]); set(x - 1, y - 2, FR[5]); set(x - 2, y - 1, FR[5]);
}
function hexBolt(x, y) { // steel hex head, 3x3
  set(x - 1, y - 1, ST[5]); set(x, y - 1, ST[4]); set(x + 1, y - 1, ST[3]);
  set(x - 1, y, ST[4]); set(x, y, ST[2]); set(x + 1, y, ST[2]);
  set(x - 1, y + 1, ST[3]); set(x, y + 1, ST[2]); set(x + 1, y + 1, ST[1]); set(x + 2, y + 1, HU[0]); set(x + 1, y + 2, HU[0]); set(x + 2, y + 2, HU[0]);
}

// ---------- the picture ----------
function draw(ship, on) {
  buf = new Array(W * H).fill(null);
  seed = ship.seed; wseed = ship.seed * 53 + 11;
  const rim = new Uint8Array(W * H); // the lit inner bevels, which catch starlight when the power is out
  if (ship.shell) ship.shell({ W, H, field, HU, FR, ST, ramp, set, get, hexBolt, LV, rim, ship, dashTop: ship.dashTop && ship.dashTop.map(hex) }); // a cabin of its own (shell.cjs)
  else {
  // hull: soft vignette and scuffs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, ramp(HU.slice(1, 6), 0.55 - Math.abs(y - 150) / 520 - Math.abs(x - W / 2) / 900, x, y));
  for (let k = 0; k < 260; k++) { const x = OX + (rnd() * BOX | 0), y = rnd() * H | 0; set(x, y, HU[rnd() < 0.5 ? 4 : 1]); if (rnd() < 0.4) set(x + 1, y, HU[4]); }
  onWings(() => { for (let k = 0; k < WING_N(260); k++) { const x = wingX(), y = rnd() * H | 0; set(x, y, HU[rnd() < 0.5 ? 4 : 1]); if (rnd() < 0.4) set(x + 1, y, HU[4]); } });
  // struts with volume: lit near each window and toward the light, darker deep in the strut
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const t = (f.d - f.pane.R) / 16; if (t < 0) continue; // 0 just outside the rim, 1 deep in the strut
    const lit = -(f.nx * LV[0] + f.ny * LV[1]);
    set(x, y, ramp(HU.slice(1, 7), 0.62 - Math.min(1, t) * 0.5 + (t < 0.6 ? lit * 0.18 * (1 - t) : 0), x, y));
  }
  // crease where two struts meet (neighbouring pixels belong to different windows)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const g = field[y * W + x + 1], h = field[(y + 1) * W + x];
    if ((g.d >= 0 && g.pane !== f.pane) || (h.d >= 0 && h.pane !== f.pane)) { set(x, y, HU[0]); set(x + 1, y + 1, HU[4]); }
  }
  // armour plate line on the struts, parallel to each frame (X-Wing / TIE style plating)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const ring = f.pane.R + 9;
    if (f.d < ring || f.d >= ring + 1) continue;
    const near = [field[y * W + x + 2], field[y * W + x - 2], field[(y + 2) * W + x], field[(y - 2) * W + x]];
    if (near.some((g) => g && g.d >= 0 && g.pane !== f.pane)) continue; // not across a crease
    set(x, y, HU[0]);
    const ox = Math.round(f.nx), oy = Math.round(f.ny); set(x + ox, y + oy, HU[5]);
  }
  // the cabin wall past the last windows, in perspective: the side walls run back toward us from the canopy, so their
  // stringers are lines out of the vanishing point (they open like a fan toward the screen edge), the frames get further
  // apart the nearer they are, and the conduit and the rivet rows ride the same lines. Nothing is drawn flat on.
  // A ship with rounded glass (glassBow) has a rounded cabin: her frames are hoops and her stringers sag, round rivets.
  // And it is a working ship: plates of different ages, lines that wander a pixel, rivets missing, scratches, dents,
  // grime under the stringers, a patch welded on.
  { const VPX = W / 2, VPY = 140, round = ship.glassBow ? 1 : 0, deep = (x, y) => { const f = field[y * W + x]; return f && f.d > f.pane.R + 13; };
    let ws = ship.seed * 31 + 7; const wr = () => ((ws = (ws * 16807) % 2147483647) / 2147483647), hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 97;
    const wobF = Array.from({ length: 24 }, () => (wr() - 0.5) * 1.6), wobS = Array.from({ length: 24 }, () => (wr() - 0.5) * 2.2);
    const SE = (x, y) => { const yn = (y - VPY) / 150; return Math.abs(x - VPX) + round * 11 * yn * yn + wobF[(y >> 4) % 24]; }; // hoops bulge away from the middle height
    const VE = (x, y) => { const s = Math.abs(x - VPX); return ((y - VPY) * 200) / s + round * 9 * Math.sin(((s - 214) / 146) * Math.PI) + wobS[(x >> 4) % 24]; };
    const band = (v) => Math.floor((v + 115) / 46), plate = (s) => Math.floor(Math.log(s / 214) / Math.log(1.085)), near = (s) => 214 * Math.pow(1.085, plate(s));
    const shade = (x, y, d) => { const ix = HU.indexOf(get(x, y)); if (ix >= 0) set(x, y, HU[Math.max(0, Math.min(6, ix + d))]); };
    const wall = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { if (!deep(x, y)) continue;
      const s0 = Math.abs(x - VPX); if (s0 < 222) continue; // the wings only
      const s = SE(x, y), v = VE(x, y), k = s0 / 200, side = x < VPX ? 0 : 1, pid = hash(plate(s) * 4 + side, band(v));
      const fw = 1 + Math.round(k * 1.6), sw = Math.max(1, Math.round(k * 1.3));
      const intoF = s - near(s), sv = (v + 115) - band(v) * 46, svPx = sv * k;
      if (intoF < fw + 2) { set(x, y, intoF < 1 ? HU[6] : intoF < fw + 1 ? HU[4] : HU[0]); continue; }
      if (svPx < sw + 2) { set(x, y, svPx < 1 ? HU[6] : svPx < sw + 1 ? HU[4] : HU[0]); continue; }
      wall[y * W + x] = 1;
      if (pid % 6 === 0) shade(x, y, -1); else if (pid % 6 === 1 && (x + y) % 2) shade(x, y, 1); // plates of different ages
      { const t = intoF / (near(s) * 0.085); if (t > 0.55 && (BAYER[y & 3][x & 3] + 0.5) / 16 < (t - 0.55) * 1.4) shade(x, y, -1); } // each plate falls into shade toward the next frame
      const wide = near(s) * 0.085;
      if (Math.abs(intoF - wide * 0.5) < 0.6 && y % 2 && pid % 4) set(x, y, HU[y % 4 === 1 ? 5 : 2]); // a rib down most plates
      if (v > -108 && v < -100) set(x, y, v < -106 ? ST[5] : v > -102 ? ST[1] : ST[3]); // the conduit, thicker as it comes near
      else if ((sv < 46 && sv > 38) || sv < 8) { const row = sv < 8 ? 5 : 41;
        if (Math.abs(sv - row) * k < 0.7 && (Math.abs(intoF - fw - 5) < 0.6 || Math.abs(intoF - (wide - 4)) < 0.6) && hash(x, y) % 6) (round ? rivet : ship.fasten)(x, y); } // one in six is gone
    }
    const spot = () => { for (let n = 0; n < 400; n++) { const x = (wr() * W) | 0, y = 8 + ((wr() * (H - 60)) | 0); if (wall[y * W + x]) return [x, y]; } return null; };
    for (let n = 0; n < 34; n++) { const p = spot(); if (!p) break; // scratches: a bright line with its shadow, along the wall or across it
      const a = wr() < 0.6 ? Math.atan2(p[1] - VPY, p[0] - VPX) + (wr() - 0.5) * 0.5 : wr() * 6.28, len = 5 + wr() * 18;
      for (let t = 0; t < len; t++) { const x = Math.round(p[0] + Math.cos(a) * t), y = Math.round(p[1] + Math.sin(a) * t); if (!wall[y * W + x]) break; set(x, y, HU[wr() < 0.7 ? 5 : 6]); if (wall[(y + 1) * W + x]) shade(x, y + 1, -1); } }
    for (let n = 0; n < 12; n++) { const p = spot(); if (!p) break; const r = 3 + wr() * 4; // dents: dark where the light cannot reach, a lit lower lip
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const q = Math.hypot(dx, dy * 1.3) / r, x = Math.round(p[0] + dx), y = Math.round(p[1] + dy); if (q > 1 || !wall[y * W + x]) continue;
        const lit = (dx * 0.55 + dy * 0.83) / r; if (lit < -0.2) shade(x, y, -1); else if (lit > 0.45 && q > 0.6) shade(x, y, 1); } }
    for (let n = 0; n < 26; n++) { const p = spot(); if (!p) break; const len = 6 + wr() * 22, w2 = wr() < 0.3 ? 2 : 1; // grime running down the plates
      for (let t = 0; t < len; t++) for (let u = 0; u < w2; u++) { const x = p[0] + u, y = p[1] + t; if (!wall[y * W + x]) break; if ((BAYER[y & 3][x & 3] + 0.5) / 16 < 0.75 * (1 - t / len)) shade(x, y, -1); } }
    for (let n = 0; n < 4; n++) { const p = spot(); if (!p) break; const pw = 10 + ((wr() * 8) | 0), ph = 8 + ((wr() * 6) | 0), sk = (wr() - 0.5) * 0.5; // a patch plate welded over a hole
      let ok = true; for (let dy = -1; dy <= ph && ok; dy++) for (let dx = -1; dx <= pw; dx++) if (!wall[(p[1] + dy) * W + p[0] + dx + Math.round(dy * sk)]) { ok = false; break; }
      if (!ok) continue;
      for (let dy = 0; dy < ph; dy++) for (let dx = 0; dx < pw; dx++) { const x = p[0] + dx + Math.round(dy * sk), y = p[1] + dy, edge = dx === 0 || dy === 0 || dx === pw - 1 || dy === ph - 1;
        set(x, y, edge ? (dx === 0 || dy === 0 ? HU[6] : HU[0]) : HU[(dx + dy) % 3 ? 4 : 5]); }
      for (const [dx, dy] of [[2, 2], [pw - 3, 2], [2, ph - 3], [pw - 3, ph - 3]]) set(p[0] + dx + Math.round(dy * sk), p[1] + dy, ST[5]); }
  }
  // window frames: gasket, lit inner bevel, seam, face, outer bevel, outline, cast shadow
  const step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const R = f.pane.R, d = f.d, lit = -(f.nx * LV[0] + f.ny * LV[1]);
    if (d < 1.2) set(x, y, HU[0]);
    else if (d < 3.2) { set(x, y, [FR[2], FR[4], FR[6]][step(lit)]); if (step(lit) > 0) rim[y * W + x] = step(lit); }
    else if (d < 3.9) set(x, y, FR[1]);
    else if (d < R - 1.5) set(x, y, [FR[3], FR[4], FR[5]][step(-lit * 0.6 + 0.2)]);
    else if (d < R - 0.4) set(x, y, [FR[1], FR[2], FR[4]][step(-lit)]);
    else if (d < R + 0.6) set(x, y, HU[0]);
    else if (d < R + 2.6 && f.ny >= -0.2) { const c = get(x, y); set(x, y, (x + y) % 2 ? HU[1] : c); }
  }
  // wear on the frame faces
  const wear = (x, y) => { const f = field[y * W + x]; if (f.d > 4 && f.d < f.pane.R - 1.5) ship.wear(x, y); };
  for (let k = 0; k < 260; k++) { const x = OX + (rnd() * BOX | 0), y = rnd() * H | 0; wear(x, y); }
  // fasteners along the middle of each frame face, at least 12 px apart: the box's, then the wings'
  const placed = [];
  const fasten = (x0, x1) => { for (let y = 2; y < H - 2; y++) for (let x = x0; x < x1; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    if (Math.abs(f.d - (f.pane.R + 2.4) / 2) > 0.5) continue;
    if (placed.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < 144)) continue;
    placed.push([x, y]); ship.fasten(x, y);
  } };
  fasten(OX + 2, OX + BOX - 2); fasten(2, OX); fasten(OX + BOX, W - 2);
  // overhead shadow: the hull darkens toward the ceiling so the eye goes to the window
  for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < f.pane.R + 1) continue;
    const c = get(x, y), i = HU.indexOf(c);
    if (i > 0 && (BAYER[y & 3][x & 3] + 0.5) / 16 < (44 - y) / 44) set(x, y, HU[i - 1]);
  }
  if (ship.accent) ship.accent((x) => x >= OX && x < OX + BOX, 40);
  onWings(() => { for (let k = 0; k < WING_N(260); k++) { const x = wingX(), y = rnd() * H | 0; wear(x, y); }
    if (ship.accent) ship.accent((x) => x < OX || x >= OX + BOX, WING_N(40)); });
  if (ship.decorate) ship.decorate();
  }
  for (let i = 0; i < buf.length; i++) if (field[i].d < 0) buf[i] = null; // glass stays clear
  // canopy glare that tells how each pane sits: the pane dead ahead is flat on to us (two thin streaks at 45 degrees);
  // the further a pane is round the side, the more it is turned away: its streaks stand up toward the vertical on one
  // side and lie down on the other, grow wider and brighter (a grazing pane mirrors more), and a third streak appears
  // a ship with curved glass (glassBow) bows its streaks: they bend round the pane's middle like a reflection on a dome
  const across = (q, x, y) => { const s = (x - q.cx) * q.ny - (y - q.cy) * q.nx; return x * q.nx + y * q.ny + q.bow * s * s; };
  // not every pane catches the light: the one dead ahead always, under half of the rest, the same pair on both sides (lit)
  const info = new Map();
  for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d >= 0) continue; let q = info.get(f.pane); if (!q) info.set(f.pane, q = { x: 0, y: 0, n: 0, min: Infinity }); q.x += i % W; q.y += (i / W) | 0; q.n++; }
  for (const q of info.values()) { const dx = (q.x / q.n - W / 2) / (W / 2), dy = (q.y / q.n - 140) / 150, a = ((52 - 40 * Math.abs(dx) + 14 * dy) * Math.PI) / 180, side = dx < -0.12 ? -1 : 1; // the left side is the right side in a mirror; the pane dead ahead keeps the plain 52 degrees
    q.turn = Math.min(1, Math.abs(dx) * 1.15 + Math.abs(dy) * 0.25); q.nx = Math.sin(a) * side; q.ny = Math.cos(a); q.cx = q.x / q.n; q.cy = q.y / q.n; { const h = (Math.round(Math.abs(q.cx - W / 2) / 12) * 73 + Math.round(q.cy / 12) * 151 + ship.seed) % 100; q.lit = Math.abs(dx) < 0.12 || h < 45; } q.bow = -(ship.glassBow || 0) / Math.max(40, Math.sqrt(q.n)); } // the streak runs along (cos a, -sin a); (nx, ny) is across it
  for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d >= 0) continue; const q = info.get(f.pane), u = across(q, i % W, (i / W) | 0); if (u < q.min) q.min = u; }
  for (let i = 0; i < W * H; i++) {
    const f = field[i]; if (f.d >= 0) continue;
    const q = info.get(f.pane), k = across(q, i % W, (i / W) | 0) - q.min, w1 = 4, g1 = 22, w2 = 2, g2 = 31; // quiet again: the two thin streaks every pane had before; only their angle tells how the pane sits
    if (!q.lit) continue;
    if (k >= g1 && k < g1 + w1) buf[i] = [255, 255, 255, 22];
    else if (k >= g2 && k < g2 + w2) buf[i] = [255, 255, 255, 14];
  }
  if (!ship.shell) { // dash lip in the foreground: a shelf below the windows with a lit top edge (Wing Commander style)
  const low = new Array(W).fill(0);
  for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) { const f = field[y * W + x]; if (f.d < f.pane.R + 3) { low[x] = y; break; } }
  const tops = new Array(W).fill(null);
  for (let x = 0; x < W; x++) {
    let top = ship.dashY;
    for (let j = -8; j <= 8; j++) if (x + j >= 0 && x + j < W) top = Math.max(top, low[x + j] + 5);
    top += Math.round(Math.abs(x - W / 2) / 40); // the shelf curves down toward the sides
    if (top > H - 3) continue;
    // top face (tilted up toward the light), front lip, then the darker front face
    const D = ship.dashTop ? ship.dashTop.map(hex) : FR, FH = 9;
    set(x, top, HU[0]); set(x, top + 1, D[5]);
    for (let y = top + 2; y < top + FH && y < H; y++) set(x, y, ramp(D.slice(2, 5), 0.85 - (y - top) / (FH * 1.6), x, y));
    const lip = top + FH;
    set(x, lip, HU[0]); set(x, lip + 1, FR[5]); set(x, lip + 2, FR[3]); set(x, lip + 3, HU[0]);
    if (ship.stripe) for (let j = 4; j < 7; j++) set(x, lip + j, ((x + j) >> 2) % 2 ? hex(ship.stripe) : HU[0]);
    for (let y = lip + (ship.stripe ? 7 : 4); y < H; y++) set(x, y, ramp(HU.slice(0, 5), 0.7 - (y - lip) / 40, x, y));
    tops[x] = top;
  }
  // dash top seams, receding toward the view centre
  for (let xs = (OX + 30) % 48; xs < W; xs += 48) for (let k = 2; k < 9; k++) { // where they were in the box, and on out
    const t = tops[Math.min(W - 1, Math.max(0, xs))]; if (t == null) continue;
    const x = Math.round(xs + ((xs - W / 2) * k) / 40);
    set(x, t + k, HU[0]); set(x + 1, t + k, ship.dashTop ? hex(ship.dashTop[6]) : FR[6]);
  }
  if (ship.dashBolts) for (let x = (OX + 14) % 24; x < W; x += 24) { const t = tops[x]; if (t != null) hexBolt(x, t + 5); }
  }
  if (!on) { // powered down: much darker and cooler, but the window rims still catch cold starlight
    for (let i = 0; i < buf.length; i++) {
      const c = buf[i]; if (!c || c.length !== 3) continue;
      const d = [Math.round(c[0] * 0.42 + 3), Math.round(c[1] * 0.46 + 5), Math.round(c[2] * 0.56 + 12)];
      buf[i] = rim[i] ? mix(d, rim[i] === 2 ? [150, 172, 212] : [86, 100, 132], rim[i] === 2 ? 0.55 : 0.35) : d;
    }
  }
  return buf;
}

// ---------- ships ----------
// Hull (H), frame (FR) and steel (S) ramps come from each ship's exterior sprite. mainR / sideR = frame width in px.
const SHIPS = [
  { // HONDO CIVIX (t1_01): brick-copper riveted plates
    file: "cockpit1", dashY: 268, glassBow: 0.5,
    accent(where, count) { // verdigris patina blooms on the copper frame faces (where: the columns to bloom in)
      const V = ["#1f4a3c", "#2f6e58", "#4c9a7c"].map(hex);
      const face = [];
      for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d > 4 && f.d < f.pane.R - 1.5 && where(i % W)) face.push(i); }
      for (let k = 0; k < count; k++) {
        const i0 = face[(rnd() * face.length) | 0], cx = i0 % W, cy = (i0 / W) | 0;
        for (let j = 0; j < 14; j++) { const x = cx + ((rnd() * 7) | 0) - 3, y = cy + ((rnd() * 3) | 0) - 1, f = field[y * W + x];
          if (f && f.d > 3.9 && f.d < f.pane.R - 1.5) set(x, y, V[(rnd() * 3) | 0]); }
      }
    }, seed: 1968, mainR: 9, sideR: 7,
    ...paintOf("cockpit1"),
    wear(x, y) { if (rnd() < 0.3) { set(x, y, FR[2]); set(x + 1, y, FR[1]); } else set(x, y, FR[3]); },
    fasten: rivet,
  },
  { // TAIYOTA TAKOMA (t1_02): slate blue, grey engine blocks
    file: "cockpit6", dashY: 272, dashBolts: true,
    dashTop: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"], seed: 2207, mainR: 8, sideR: 7,
    ...paintOf("cockpit6"),
    wear(x, y) { if (rnd() < 0.5) set(x, y, FR[5]); else { set(x, y, FR[2]); set(x + 1, y, FR[2]); } },
    fasten: hexBolt,
  },
  { // CHEVRON SILVRADO (t1_03): taupe armour, black plating; one window, so panel seams run out from it
    file: "cockpit4", dashY: 266, glassBow: 0.55, smallPanes: true, stripe: "#ff9a20", seed: 4404, mainR: 11, sideR: 6,
    ...paintOf("cockpit4"),
    wear(x, y) { set(x, y, ST[4]); if (rnd() < 0.4) set(x + 1, y, ST[5]); },
    fasten: hexBolt,
    decorate: () => seams([364, 140], [[0, 0], [150, 0], [270, 0], [450, 0], [570, 0], [720, 0], [720, 150], [0, 150], [0, 300], [140, 300], [280, 300], [440, 300], [580, 300], [720, 300]]),
  },
  { // cockpit5 Aurum: gunmetal frame, brass bolts; a windshield, two leaning side wings and a skylight over each wing
    file: "cockpit5", dashY: 258, smallPanes: true,
    dashTop: ["#140f06", "#1a1f2a", "#2a3140", "#3a4456", "#4a566a", "#d4ac48", "#f4dc90"], seed: 5150, mainR: 10, sideR: 6,
    ...paintOf("cockpit5"),
    wear(x, y) { if (rnd() < 0.4) set(x, y, FR[5]); else { set(x, y, FR[2]); set(x + 1, y, FR[1]); } },
    fasten: hexBolt,
    decorate: () => seams([360, 120], [[0, 0], [130, 0], [300, 0], [420, 0], [590, 0], [720, 0], [0, 300], [120, 300], [260, 300], [460, 300], [600, 300], [720, 300]]),
  },
];
// The ship types' cockpits (fleet.py draws their windows): each painted in her maker's colours from the shared list.
// [frame px round her main glass, round the rest, how round her cabin is]
const FLEET_CUT = {
  shuttle: [8, 6, 0.5], courier: [6, 5, 0], tug: [10, 10, 0.3], fighter: [7, 7, 0.5], cutter: [7, 6, 0.4], interceptor: [8, 8, 0.6], hauler: [8, 6, 0.3], gunship: [10, 8, 0],
  freighter: [9, 6, 0], corvette: [7, 7, 0], destroyer: [9, 6, 0.3], tanker: [7, 7, 0], bulker: [7, 6, 0.6], frigate: [8, 6, 0], cruiser: [9, 9, 0.3],
};
const squareBolt = (x, y) => { set(x, y, ST[5]); set(x + 1, y, ST[3]); set(x, y + 1, ST[3]); set(x + 1, y + 1, ST[1]); };
/** A cabin to paint from a wide mask: p = { hull, frame, steel } ramps (seven each, dark to light), cut as FLEET_CUT has it. */
const cabin = (file, p, [mainR, sideR, bow], seed) => ({ file, H: p.hull, FR: p.frame, S: p.steel, seed, mainR, sideR, dashY: 236, glassBow: bow || undefined, smallPanes: true,
  wear(x, y) { set(x, y, FR[(x * 7 + y * 3) % 3 ? 3 : 5]); }, fasten: bow ? rivet : squareBolt });
const FLEET = Object.keys(SHIP_TYPES).map((id, n) => cabin(id, cabinPaint(id), FLEET_CUT[id], 1000 + n * 311));
// panel joints running out from a point inside the window to the screen edge (wide picture x)
function seams(C, targets) {
  for (const [tx, ty] of targets) {
    const n = Math.max(Math.abs(tx - C[0]), Math.abs(ty - C[1]));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(C[0] + ((tx - C[0]) * k) / n), y = Math.round(C[1] + ((ty - C[1]) * k) / n);
      const f = field[y * W + x];
      if (!f || f.d < f.pane.R + 2) continue;
      set(x, y, HU[0]); set(x + 1, y + 1, HU[4]);
    }
  }
}

// ---------- damage layers (transparent PNGs the game fades in over the cockpit) ----------
const glass = (x, y) => x >= 0 && y >= 0 && x < W && y < H && field[(y | 0) * W + (x | 0)].d < 0;
let paneCount = 1;
function pickPane(p, margin) { // a glass pixel of pane p, at least `margin` px from its frame
  for (let k = 0; k < 20000; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0, inP = (a, b) => glass(x + a, y + b) && field[((y + b) | 0) * W + ((x + a) | 0)].pid === p;
    if ([[0, 0], [margin, 0], [-margin, 0], [0, margin], [0, -margin]].every(([a, b]) => inP(a, b))) return [x, y];
  }
  return null;
}
function pickGlass(margin) { // a random glass pixel, at least `margin` px from the frame
  for (let k = 0; k < 4000; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0;
    if ([[0, 0], [margin, 0], [-margin, 0], [0, margin], [0, -margin]].every(([a, b]) => glass(x + a, y + b))) return [x, y];
  }
  return [200, 150];
}
const CRACK = [236, 242, 255, 235], CRACK_SOFT = [190, 206, 232, 120], CHIP = [255, 255, 255, 255];
function crackRay(x, y, a, len, branchy) {
  for (let s = 0; s < len; s++) {
    if (s % 3 === 0) a += (rnd() - 0.5) * 0.5;
    x += Math.cos(a); y += Math.sin(a);
    if (!glass(x, y)) return; // cracks stop at the frame
    set(x, y, CRACK); if (!get(x + 1, y + 1)) set(x + 1, y + 1, CRACK_SOFT);
    if (branchy && rnd() < 0.035) crackRay(x, y, a + (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.6), len * (0.25 + rnd() * 0.3), false);
  }
}
function impact(cx, cy, size) {
  const rays = 5 + (rnd() * 4 | 0);
  for (let r = 0; r < rays; r++) crackRay(cx, cy, (r / rays) * Math.PI * 2 + rnd() * 0.6, size * (0.5 + rnd() * 0.7), true);
  for (const ring of [size * 0.12, size * 0.25]) { // broken concentric rings
    for (let t = 0; t < Math.PI * 2; t += 1 / ring) if (rnd() < 0.55) { const x = cx + Math.cos(t) * ring, y = cy + Math.sin(t) * ring; if (glass(x, y)) set(x, y, CRACK_SOFT); }
  }
  for (let k = 0; k < 8; k++) set(cx + ((rnd() * 5) | 0) - 2, cy + ((rnd() * 5) | 0) - 2, CHIP);
}
function cracks(ship, level) {
  buf = new Array(W * H).fill(null); seed = ship.seed * 7 + level;
  const n = level === 1 ? 2 : 3;
  for (let k = 0; k < n; k++) { const [x, y] = pickGlass(12); impact(x, y, level === 1 ? 34 : 60); }
  if (ship.smallPanes) for (let p = 1; p < paneCount; p++) { // level 1: one small window cracked, level 2: all of them
    if (level === 1 && p > 1) break;
    const at = pickPane(p, 6); if (at) impact(at[0], at[1], level === 1 ? 16 : 24);
  }
  return buf;
}
const OIL = [[18, 14, 10, 235], [34, 26, 16, 225], [58, 44, 26, 215], [130, 118, 96, 235]];
function splat(cx, cy, size, ok) {
  const discs = 5 + (rnd() * 6 | 0), bottoms = [];
  for (let k = 0; k < discs; k++) {
    const r = 1 + rnd() * size, x0 = cx + (rnd() - 0.5) * size * 2.2, y0 = cy + (rnd() - 0.5) * size * 1.6;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const dd = Math.hypot(x, y) / r; if (dd > 1 || !ok(x0 + x, y0 + y)) continue;
      set(x0 + x, y0 + y, dd > 0.8 ? OIL[2] : dd > 0.5 ? OIL[1] : OIL[0]);
    }
    if (r > 2) set(x0 - r * 0.4, y0 - r * 0.4, OIL[3]); // wet glint
    bottoms.push([x0, y0 + r]);
  }
  for (const [x0, y0] of bottoms) if (rnd() < 0.45) { // drips run down
    const len = 6 + rnd() * 34, wide = rnd() < 0.4;
    let y = y0;
    for (; y < y0 + len && ok(x0, y); y++) { set(x0, y, OIL[1]); if (wide) set(x0 + 1, y, OIL[0]); }
    if (ok(x0, y)) { set(x0, y, OIL[0]); set(x0 + 1, y, OIL[0]); set(x0, y + 1, OIL[1]); set(x0, y - 1, OIL[3]); }
  }
  for (let k = 0; k < size * 3; k++) { const a = rnd() * Math.PI * 2, d = size * (1.4 + rnd() * 1.6), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8; if (ok(x, y)) set(x, y, OIL[1]); }
}
function oils(ship, inside) {
  buf = new Array(W * H).fill(null); seed = ship.seed * 13 + (inside ? 2 : 1);
  if (inside) { // a few splats on the cabin itself: frame, struts, dash (lower half and the sides)
    const any = (x, y) => x >= 0 && y >= 0 && x < W && y < H && field[(y | 0) * W + (x | 0)].d >= 0;
    for (let k = 0; k < 5; k++) { let x, y; do { x = rnd() * W | 0; y = 120 + rnd() * 170 | 0; } while (!any(x, y)); splat(x, y, 4 + rnd() * 3, any); }
  } else {
    for (let k = 0; k < 6; k++) { const [x, y] = pickGlass(6); splat(x, y, 3 + rnd() * 5, glass); }
    if (ship.smallPanes) for (let p = 1; p < paneCount; p++) { const at = pickPane(p, 4); if (at) splat(at[0], at[1], 2 + rnd() * 2, glass); }
  }
  return buf;
}

// ---------- run ----------
// b: a picture w wide; written from column x0, cols columns of it, scaled up by scale
function save(b, file, { w = W, x0 = 0, cols = w, scale = SCALE } = {}) {
  const c = createCanvas(cols * scale, H * scale), ctx = c.getContext("2d");
  const img = ctx.createImageData(cols * scale, H * scale);
  for (let y = 0; y < H * scale; y++) for (let x = 0; x < cols * scale; x++) {
    const p = b[((y / scale) | 0) * w + x0 + ((x / scale) | 0)], o = (y * cols * scale + x) * 4;
    if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; }
  }
  ctx.putImageData(img, 0, 0);
  fs.writeFileSync(file, c.toBuffer("image/png"));
}
// set the ship and window field the painter works on; x0, w: the columns of the mask's field to work on (the box: OX, BOX)
function use(ship, m, x0 = 0, w = m.d.length / H) {
  HU = ship.H.map(hex); FR = ship.FR.map(hex); ST = ship.S.map(hex);
  const panes = Array.from({ length: m.panes }, (_, i) => ({ R: i === 0 ? ship.mainR : ship.sideR })); // pane 0 = main window
  const mw = m.d.length / H; W = w;
  field = Array.from({ length: W * H }, (_, i) => { const j = ((i / W) | 0) * mw + x0 + (i % W); return { d: m.d[j], nx: m.nx[j], ny: m.ny[j], pane: panes[Math.max(0, m.pane[j])], pid: m.pane[j] }; });
  paneCount = m.panes;
}
// the glass map over columns x0..x0+w of a w-wide view of the mask: rle "pane:count" (-1 = frame) and each pane's centre
// in box x (from where it shows in this view) and its area here
function glassMap(m, x0, w) {
  const mw = m.d.length / H, runs = [], info = new Map(); let v = null, n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const j = y * mw + x0 + x, p = m.d[j] < 0 ? m.pane[j] : -1;
    if (p >= 0) { const q = info.get(p) || (info.set(p, { x: 0, y: 0, n: 0 }), info.get(p)); q.x += x0 + x - OX; q.y += y; q.n++; }
    if (p === v) n++; else { if (v !== null) runs.push(v + ":" + n); v = p; n = 1; }
  }
  runs.push(v + ":" + n);
  const ids = [...info.keys()].sort((a, b) => a - b);
  if (ids.some((p, i) => p !== i)) throw new Error("the panes in view are not numbered 0.." + (ids.length - 1) + ": " + ids);
  return { rle: runs.join(","), panes: ids.map((p) => { const q = info.get(p); return { cx: Math.round(q.x / q.n), cy: Math.round(q.y / q.n), area: q.n }; }) };
}
/** The frame width of each pane of the field in use: fn(its number). */
const rims = (fn) => { const seen = new Set(); for (const f of field) if (f.pid >= 0 && !seen.has(f.pane)) { seen.add(f.pane); f.pane.R = fn(f.pid); } };
module.exports = { SHIPS, seams, rims, draw, use, save, set, rivet, glassMap, cabin, FLEET, WIDE, BOX, OX, H, SCALE };
if (MAIN) {
const DATA = {}; // pane map per cockpit for the lab and the engine, run-length coded: the box's, and the wide one's
const MASKS = JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8"));
for (const ship of SHIPS) {
  if (ONLY && ship.file !== ONLY) continue;
  const m = MASKS[ship.file];
  if (m.d.length !== WIDE * H) throw new Error(ship.file + ": the ships' field must be the wide one (masks/" + ship.file + "_wide.png)");
  use(ship, m);
  for (const on of [true, false]) {
    const b = draw(ship, on), tag = on ? "_on.png" : "_off.png";
    save(b, path.join(OUT, ship.file + "_wide" + tag), { scale: 1 });
    save(b, path.join(OUT, ship.file + tag), { x0: OX, cols: BOX });
  }
  DATA[ship.file] = { ...glassMap(m, OX, BOX), wide: glassMap(m, 0, WIDE) };
  use(ship, m, OX, BOX); // the damage layers are the box's
  save(cracks(ship, 1), path.join(OUT, ship.file + "_cracks.png"));
  save(cracks(ship, 2), path.join(OUT, ship.file + "_cracks2.png"));
  save(oils(ship, false), path.join(OUT, ship.file + "_oils.png"));
  save(oils(ship, true), path.join(OUT, ship.file + "_oils_in.png"));
  console.log("ok", ship.file);
}
// the ship types: the wide picture alone (the box is its middle), and her glass maps
const FDATA = {};
for (const ship of FLEET) {
  if (ONLY && ship.file !== ONLY) continue;
  const m = MASKS[ship.file]; use(ship, m);
  for (const on of [true, false]) save(draw(ship, on), path.join(OUT, ship.file + "_wide" + (on ? "_on.png" : "_off.png")), { scale: 1 });
  FDATA[ship.file] = { ...glassMap(m, OX, BOX), wide: glassMap(m, 0, WIDE) };
  console.log("ok", ship.file);
}
if (!ONLY) fs.writeFileSync(path.join(OUT, "fleet-data.json"), JSON.stringify(FDATA));
const DATA_HEAD = "// generated by cockpits.cjs: glass pane map per cockpit (400x300; .wide: 720x300, the box in columns 160..559)";
fs.writeFileSync(path.join(OUT, "cockpit-data.js"), [DATA_HEAD, "window.COCKPIT_DATA = " + JSON.stringify(DATA) + ";", ""].join("\n"));
}
