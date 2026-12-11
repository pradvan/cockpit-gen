// Pixel-art cockpit frames for cockpit1 (Hondo Civix, Pontex Aztek), cockpit6 (Taiyota Takoma), cockpit4 (Chevron Silvrado), cockpit5 (spare).
// The window shapes are the original cockpits' exact ones (masks/, turned into a distance field by prep.py).
// Drawn at 400x300 (half of the 800x600 game) with a fixed palette per ship and ordered dither, no anti-aliasing,
// then scaled 4x nearest-neighbour to 1600x1200. Glass is alpha 0. The _off picture is the same, darkened.
//   python prep.py <outdir> && node cockpits.cjs <outdir> [cockpit1|cockpit6|cockpit4|cockpit5]
const { createCanvas } = require("canvas");
const fs = require("fs"), path = require("path");
const OUT = process.argv[2], ONLY = process.argv[3];
const MAIN = require.main === module; // run as a script: build the four ships; required: lend the frame painter (car.cjs)
const W = 400, H = 300, SCALE = 4;
const LV = [-0.55, -0.83]; // light comes from the top-left

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

let buf, seed, HU, FR, ST, field; // pixels, rng state, the ship's hull / frame / steel ramps, its window field
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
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
  seed = ship.seed;
  // hull: soft vignette and scuffs
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, ramp(HU.slice(1, 6), 0.55 - Math.abs(y - 150) / 520 - Math.abs(x - 200) / 900, x, y));
  for (let k = 0; k < 260; k++) { const x = rnd() * W | 0, y = rnd() * H | 0; set(x, y, HU[rnd() < 0.5 ? 4 : 1]); if (rnd() < 0.4) set(x + 1, y, HU[4]); }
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
  // window frames: gasket, lit inner bevel, seam, face, outer bevel, outline, cast shadow
  const step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  const rim = new Uint8Array(W * H);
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
  for (let k = 0; k < 260; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0, f = field[y * W + x];
    if (f.d > 4 && f.d < f.pane.R - 1.5) ship.wear(x, y);
  }
  // fasteners along the middle of each frame face, at least 12 px apart
  const placed = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    if (Math.abs(f.d - (f.pane.R + 2.4) / 2) > 0.5) continue;
    if (placed.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < 144)) continue;
    placed.push([x, y]); ship.fasten(x, y);
  }
  // overhead shadow: the hull darkens toward the ceiling so the eye goes to the window
  for (let y = 0; y < 44; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < f.pane.R + 1) continue;
    const c = get(x, y), i = HU.indexOf(c);
    if (i > 0 && (BAYER[y & 3][x & 3] + 0.5) / 16 < (44 - y) / 44) set(x, y, HU[i - 1]);
  }
  if (ship.accent) ship.accent();
  if (ship.decorate) ship.decorate();
  for (let i = 0; i < buf.length; i++) if (field[i].d < 0) buf[i] = null; // glass stays clear
  // faint canopy glare: two soft diagonal streaks in the top-left of each window
  const minU = new Map();
  for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d >= 0) continue; const u = (i % W) + ((i / W) | 0); if (!(minU.get(f.pane) <= u)) minU.set(f.pane, u); }
  for (let i = 0; i < W * H; i++) {
    const f = field[i]; if (f.d >= 0) continue;
    const k = (i % W) + ((i / W) | 0) - minU.get(f.pane);
    if ((k >= 22 && k < 26) || (k >= 31 && k < 33)) buf[i] = [255, 255, 255, k < 26 ? 22 : 14];
  }
  // dash lip in the foreground: a shelf below the windows with a lit top edge (Wing Commander style)
  const low = new Array(W).fill(0);
  for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) { const f = field[y * W + x]; if (f.d < f.pane.R + 3) { low[x] = y; break; } }
  const tops = new Array(W).fill(null);
  for (let x = 0; x < W; x++) {
    let top = ship.dashY;
    for (let j = -8; j <= 8; j++) if (x + j >= 0 && x + j < W) top = Math.max(top, low[x + j] + 5);
    top += Math.round(Math.abs(x - 200) / 40); // the shelf curves down toward the sides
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
  for (let xs = 30; xs < W; xs += 48) for (let k = 2; k < 9; k++) {
    const t = tops[Math.min(W - 1, Math.max(0, xs))]; if (t == null) continue;
    const x = Math.round(xs + ((xs - 200) * k) / 40);
    set(x, t + k, HU[0]); set(x + 1, t + k, ship.dashTop ? hex(ship.dashTop[6]) : FR[6]);
  }
  if (ship.dashBolts) for (let x = 14; x < W; x += 24) { const t = tops[x]; if (t != null) hexBolt(x, t + 5); }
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
    file: "cockpit1", dashY: 268,
    accent() { // verdigris patina blooms on the copper frame faces
      const V = ["#1f4a3c", "#2f6e58", "#4c9a7c"].map(hex);
      const face = [];
      for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d > 4 && f.d < f.pane.R - 1.5) face.push(i); }
      for (let k = 0; k < 40; k++) {
        const i0 = face[(rnd() * face.length) | 0], cx = i0 % W, cy = (i0 / W) | 0;
        for (let j = 0; j < 14; j++) { const x = cx + ((rnd() * 7) | 0) - 3, y = cy + ((rnd() * 3) | 0) - 1, f = field[y * W + x];
          if (f && f.d > 3.9 && f.d < f.pane.R - 1.5) set(x, y, V[(rnd() * 3) | 0]); }
      }
    }, seed: 1968, mainR: 9, sideR: 7,
    H: ["#0a0706", "#140e0c", "#1e1512", "#2a1d19", "#382722", "#48332c", "#5e443a"],
    FR: ["#13080d", "#2e1510", "#47221a", "#79463b", "#9f5f4d", "#c49186", "#ecc8b8"],
    S: ["#120f10", "#221d1f", "#3a3336", "#5b5256", "#7a7173", "#9c9596", "#d4cfd0"],
    wear(x, y) { if (rnd() < 0.3) { set(x, y, FR[2]); set(x + 1, y, FR[1]); } else set(x, y, FR[3]); },
    fasten: rivet,
  },
  { // TAIYOTA TAKOMA (t1_02): slate blue, grey engine blocks
    file: "cockpit6", dashY: 272, dashBolts: true,
    dashTop: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"], seed: 2207, mainR: 8, sideR: 7,
    H: ["#06070b", "#0d0f15", "#14171f", "#1c202b", "#262b38", "#323848", "#434a5e"],
    FR: ["#0b0d14", "#1e2638", "#34405a", "#4a5a7c", "#5c6d91", "#8494b6", "#c4cfe6"],
    S: ["#0c0c0c", "#1c1c1c", "#2e2e2e", "#434343", "#5b5b5b", "#737373", "#9c9596"],
    wear(x, y) { if (rnd() < 0.5) set(x, y, FR[5]); else { set(x, y, FR[2]); set(x + 1, y, FR[2]); } },
    fasten: hexBolt,
  },
  { // CHEVRON SILVRADO (t1_03): taupe armour, black plating; one window, so panel seams run out from it
    file: "cockpit4", dashY: 266, smallPanes: true, stripe: "#ff9a20", seed: 4404, mainR: 11, sideR: 6,
    H: ["#050506", "#0b090a", "#111112", "#191a1b", "#212121", "#2c2a29", "#3a3634"],
    FR: ["#0b090a", "#2a201c", "#56443b", "#6f5951", "#816962", "#98857b", "#c9b9ad"],
    S: ["#0d0d0d", "#1e1e1e", "#2f2f2f", "#444444", "#585858", "#716865", "#9a9290"],
    wear(x, y) { set(x, y, ST[4]); if (rnd() < 0.4) set(x + 1, y, ST[5]); },
    fasten: hexBolt,
    decorate: () => seams([204, 140], [[0, 0], [110, 0], [290, 0], [400, 0], [400, 150], [0, 300], [120, 300], [280, 300], [400, 300]]),
  },
  { // cockpit5 Aurum: gunmetal frame, brass bolts; a windshield, two leaning side wings and a skylight over each wing
    file: "cockpit5", dashY: 258, smallPanes: true,
    dashTop: ["#140f06", "#1a1f2a", "#2a3140", "#3a4456", "#4a566a", "#d4ac48", "#f4dc90"], seed: 5150, mainR: 10, sideR: 6,
    H: ["#05060a", "#0a0c13", "#10131c", "#171b26", "#1f2532", "#2a3140", "#384154"],
    FR: ["#0a0c10", "#1c2228", "#2e3842", "#46525e", "#5e6c78", "#8a98a4", "#cfd8de"],
    S: ["#140f06", "#2c210c", "#4e3a14", "#7a5a1e", "#a8822c", "#d4ac48", "#f4dc90"],
    wear(x, y) { if (rnd() < 0.4) set(x, y, FR[5]); else { set(x, y, FR[2]); set(x + 1, y, FR[1]); } },
    fasten: hexBolt,
    decorate: () => seams([200, 120], [[0, 0], [140, 0], [260, 0], [400, 0], [0, 300], [100, 300], [300, 300], [400, 300]]),
  },
];
// panel joints running out from a point inside the window to the screen edge (for one-window cockpits)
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
function save(b, file) {
  const c = createCanvas(W * SCALE, H * SCALE), ctx = c.getContext("2d");
  const img = ctx.createImageData(W * SCALE, H * SCALE);
  for (let y = 0; y < H * SCALE; y++) for (let x = 0; x < W * SCALE; x++) {
    const p = b[((y / SCALE) | 0) * W + ((x / SCALE) | 0)], o = (y * W * SCALE + x) * 4;
    if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; }
  }
  ctx.putImageData(img, 0, 0);
  fs.writeFileSync(file, c.toBuffer("image/png"));
}
// set the ship and window field the painter works on (car.cjs paints its own frame through this)
function use(ship, m) {
  HU = ship.H.map(hex); FR = ship.FR.map(hex); ST = ship.S.map(hex);
  const panes = Array.from({ length: m.panes }, (_, i) => ({ R: i === 0 ? ship.mainR : ship.sideR })); // pane 0 = main window
  field = Array.from({ length: W * H }, (_, i) => ({ d: m.d[i], nx: m.nx[i], ny: m.ny[i], pane: panes[Math.max(0, m.pane[i])], pid: m.pane[i] }));
  paneCount = m.panes;
}
module.exports = { draw, use, save, set, rivet, W, H, SCALE };
if (MAIN) {
const DATA = {}; // pane map per cockpit for the playground (glass pixel -> pane index, frame -> -1), run-length coded
const MASKS = JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8"));
for (const ship of SHIPS) {
  if (ONLY && ship.file !== ONLY) continue;
  const m = MASKS[ship.file];
  use(ship, m);
  save(draw(ship, true), path.join(OUT, ship.file + "_on.png"));
  save(draw(ship, false), path.join(OUT, ship.file + "_off.png"));
  { const runs = []; let v = null, n = 0, info = Array.from({ length: m.panes }, () => ({ x: 0, y: 0, n: 0 }));
    for (let i = 0; i < W * H; i++) {
      const p = m.d[i] < 0 ? m.pane[i] : -1;
      if (p >= 0) { info[p].x += i % W; info[p].y += (i / W) | 0; info[p].n++; }
      if (p === v) n++; else { if (v !== null) runs.push(v + ":" + n); v = p; n = 1; }
    }
    runs.push(v + ":" + n);
    DATA[ship.file] = { rle: runs.join(","), panes: info.map((q) => ({ cx: Math.round(q.x / q.n), cy: Math.round(q.y / q.n), area: q.n })) }; }
  save(cracks(ship, 1), path.join(OUT, ship.file + "_cracks.png"));
  save(cracks(ship, 2), path.join(OUT, ship.file + "_cracks2.png"));
  save(oils(ship, false), path.join(OUT, ship.file + "_oils.png"));
  save(oils(ship, true), path.join(OUT, ship.file + "_oils_in.png"));
  console.log("ok", ship.file);
}
const DATA_HEAD = "// generated by cockpits.cjs: glass pane map per cockpit (400x300)";
fs.writeFileSync(path.join(OUT, "cockpit-data.js"), [DATA_HEAD, "window.COCKPIT_DATA = " + JSON.stringify(DATA) + ";", ""].join("\n"));
}
