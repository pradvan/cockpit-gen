// The retro space car (v0.2): a 1950s/60s classic car cockpit, drawn in pieces from the graph paper sketch.
// 480x300 (16:10, the sketch's own frame), scaled 4x nearest-neighbour. Same method as the ships: a window mask drawn
// by code, turned into a distance field by prep.py, then the trim, rivets and wear painted from that field; every
// module is its own transparent layer. Flat colour bands with a thin dithered seam between tones (not dither
// everywhere), light from the top left, ink outlines, and small imperfections: chips, scuffs, dull or missing rivets,
// worn spots, dust, a smear on the glass.
//   node car.cjs --mask                          masks/car_glass.png (the window shapes)
//   python prep.py <out> && node car.cjs <out>   pieces into <out>/car/ (and 4x), paper-to-pixel stages, sheet
// The modules are the kit's own: the four gauges read engine, fuel, cooling and power; the screen is the scanner
// with its LONG and SHORT range keys.
const { createCanvas } = require("canvas");
const fs = require("fs"), path = require("path");

const W = 480, H = 300, SCALE = 4, CX = 241; // CX: the car's centre line (the sketch is drawn about it)
const LV = [-0.55, -0.83];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const R = (a) => a.map(hex);

// ---------- palette: seafoam paint, chrome, brushed steel, ivory, cherry red ----------
const SEA = R(["#071615", "#0d2624", "#163a37", "#20524c", "#2e6c63", "#44897d", "#68aa9b", "#a8d8c8"]);
const ROOF = R(["#050c0c", "#0a1615", "#10201e", "#172c29", "#1f3935"]);
const CHROME = R(["#121418", "#2a2e36", "#4c535e", "#7a828e", "#a6aeb8", "#d2d8de", "#f4f6f8"]);
const STEEL = R(["#24272c", "#3a3e44", "#52575e", "#6c7178", "#868b92", "#a2a6ac", "#c0c3c7"]);
const IVORY = R(["#2c251c", "#54493a", "#86775e", "#b2a284", "#d2c4a4", "#e8dec4", "#f8f2e2"]);
const RED = R(["#2a0808", "#5c1012", "#8e181c", "#c02428", "#e2503e", "#ff9480"]);
const TURQ = R(["#062a2c", "#0b4f50", "#12807c", "#22b0a4", "#5ad8c8", "#b4f4ea"]); // the hub badge
const PHOS = R(["#061006", "#0e2612", "#1b4d24", "#35a85a", "#9cf5ae"]); // the kit's green phosphor
const INK = [8, 10, 12], SHADE = [0, 0, 0, 96];
const TRIM = 10; // trim width round every pane: two trims meeting make an A-pillar

// ---------- pixels ----------
let B, seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const blank = () => new Array(W * H).fill(null);
const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = c; };
const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? B[y * W + x] : null);
// clean tone: flat bands, a checker seam only in the middle of a step
const tone = (r, t, x, y) => {
  const s = Math.max(0, Math.min(1, t)) * (r.length - 1), b = Math.floor(s), f = s - b;
  return r[Math.min(r.length - 1, f < 0.4 ? b : f > 0.6 ? b + 1 : (x + y) & 1 ? b + 1 : b)];
};
const lit = (nx, ny) => -(nx * LV[0] + ny * LV[1]);
function fill(box, inside, shade) {
  const [x0, y0, x1, y1] = box;
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(H - 1, Math.ceil(y1)); y++)
    for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(W - 1, Math.ceil(x1)); x++) if (inside(x + 0.5, y + 0.5)) { const c = shade(x, y); if (c) set(x, y, c); }
}
// a part: drawn alone, then ink-outlined (and optionally a stippled cast shadow down-right), then laid on the layer
function part(fn, { outline = true, shadow = 0 } = {}) {
  const keep = B; B = blank(); fn(); const P = B; B = keep;
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? P[y * W + x] : null);
  if (shadow) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!P[y * W + x] && at(x - shadow, y - shadow) && (x + y) % 2 && !B[y * W + x]) B[y * W + x] = SHADE;
  if (outline) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!P[y * W + x] && (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1))) B[y * W + x] = INK;
  for (let i = 0; i < W * H; i++) if (P[i]) B[i] = P[i];
}
const sdBox = (cx, cy, hw, hh, r) => (x, y) => { const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
const inBox = (cx, cy, hw, hh, r) => { const s = sdBox(cx, cy, hw, hh, r); return (x, y) => s(x, y) <= 0; };
const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
const rot = (cx, cy, a, test) => (x, y) => { const c = Math.cos(-a), s = Math.sin(-a), dx = x - cx, dy = y - cy; return test(cx + dx * c - dy * s, cy + dx * s + dy * c); };
// a rolled ring: a tube between r0 and r1, lit across its section
function ring(cx, cy, r0, r1, C) {
  fill([cx - r1 - 1, cy - r1 - 1, cx + r1 + 1, cy + r1 + 1], (x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; }, (x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) || 1, u = ((d - r0) / (r1 - r0)) * 2 - 1;
    return tone(C, 0.55 + lit(dx / d, dy / d) * u * 0.55, x, y);
  });
}
let FONT = null; // the kit's 3x5 letters
const text = (s, x, y, c) => FONT(s, x, y, (px, py) => set(px, py, c));
const textW = (s) => s.length * 4 - 1;

// ---------- the windows, measured off the sketch (flattened to its 16:10 frame) ----------
// Windshield: wide under the roof header, narrowing to the dash. Door glass from the A-pillars out to the frame edge
// and down to the beltline. The trim round each pane is TRIM wide, so the gaps here are the pillars.
const SHIELD = [[18, 42], [CX, 38], [464, 42], [396, 205], [86, 205]]; // owner: wider than the sketch, taken from the doors
const DOOR = [[0, 74], [12, 74], [67, 206], [0, 222]]; // its inner edge runs parallel to the windshield's: one even pillar
const PILLAR = 18; // the A-pillar: one chrome strip between windshield and door glass, one row of rivets
const flipX = (p) => p.map(([x, y]) => [2 * CX - x, y]);
function roundPoly(ctx, P, rs) {
  ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
  for (let i = 1; i <= P.length; i++) { const a = P[i % P.length], b = P[(i + 1) % P.length]; ctx.arcTo(a[0], a[1], b[0], b[1], rs[i % P.length]); }
  ctx.closePath();
}
function writeMask() {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.antialias = "none";
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff";
  x.beginPath(); roundPoly(x, SHIELD, [30, 0, 30, 6, 6]); x.fill();
  x.beginPath(); roundPoly(x, DOOR, [0, 6, 4, 0]); x.fill();
  x.beginPath(); roundPoly(x, flipX(DOOR), [0, 6, 4, 0]); x.fill();
  const d = x.getImageData(0, 0, W, H).data, o = createCanvas(W, H), ox = o.getContext("2d"), od = ox.createImageData(W, H);
  for (let i = 0; i < W * H; i++) { const v = d[i * 4] > 127 ? 255 : 0; od.data[i * 4] = od.data[i * 4 + 1] = od.data[i * 4 + 2] = v; od.data[i * 4 + 3] = 255; }
  ox.putImageData(od, 0, 0);
  fs.mkdirSync(path.join(__dirname, "masks"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "masks", "car_glass.png"), o.toBuffer("image/png"));
  console.log("masks/car_glass.png");
}

// ---------- where things sit (all measured off the sketch) ----------
const PANEL = { x0: 120, x1: 362, y0: 216, y1: 288, r: 12 }; // the steel instrument panel, centre of the dash
// label, x, y, reading: a 2x2 cluster right of the scanner, clear of the wheel
const GAUGES = [["ENG", 304, 231, 0.62], ["FUEL", 341, 231, 0.7], ["COOL", 304, 260, 0.42], ["PWR", 341, 260, 0.8]];
const GAUGE_R = 9;
const SCREEN = { x0: 207, x1: 283, y0: 189, y1: 269 }; // the scanner stands up above the dash line
const WHEEL = { x: 148, y: 233, rx: 75, ry: 68, t: 12 };
const MIRROR = { x: 235, y: 62, hw: 43, hh: 12, clip: 30 };
const VISORS = [{ x: 113, y: 42, hw: 72, hh: 32, a: -0.03 }, { x: 359, y: 44, hw: 71, hh: 33, a: 0.11 }];
const DOORS = { left: 72, right: 2 * CX - 72 }; // the dash runs between the door cards
const segD = (px, py, [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy))); return Math.hypot(px - ax - vx * t, py - ay - vy * t); };
const polyD = (P, x, y) => { let m = 1e9; for (let i = 0; i < P.length; i++) m = Math.min(m, segD(x, y, P[i], P[(i + 1) % P.length])); return m; };
// which side of an A-pillar a pixel is on: { a: distance to the glass on its left, b: to the glass on its right } or null
function pillarAt(x, y) {
  if (y < 60 || y > 212) return null;
  const left = x < CX, door = left ? DOOR : flipX(DOOR), dS = polyD(SHIELD, x + 0.5, y + 0.5), dD = polyD(door, x + 0.5, y + 0.5);
  if (dS + dD > PILLAR + 2 || dS > PILLAR || dD > PILLAR) return null;
  return left ? { a: dD, b: dS } : { a: dS, b: dD };
}
let field, belt; // window field from prep.py; belt[x]: first row of the dash below the beltline trim

function loadField(m) {
  field = Array.from({ length: W * H }, (_, i) => ({ d: m.d[i], nx: m.nx[i], ny: m.ny[i], pane: m.pane[i] }));
  const low = new Array(W).fill(0);
  for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (field[y * W + x].d < 0) { low[x] = y; break; }
  belt = low.map((_, x) => { let m = 0; for (let j = -14; j <= 14; j++) if (x + j >= 0 && x + j < W) m = Math.max(m, low[x + j]); return m + TRIM + 1; });
}

// ---------- the frame: roof, header, A-pillars, door frames and beltline trim (glass left clear) ----------
function frame(on = true) {
  B = blank(); seed = 1957;
  // roof and body: dark painted seafoam, darker away from the glass (the sketch's hatching into the corners)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    set(x, y, tone(ROOF, 0.95 - Math.min(1, (f.d - TRIM) / 40) * 0.8, x, y));
  }
  // chrome trim round every pane: gasket, lit inner bevel, face, outer bevel, outline, a shadow on the roof
  const step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const d = f.d, l = lit(f.nx, f.ny), pl = pillarAt(x, y);
    if (pl) { // one strip: lit bevel on its left edge, dark on its right, a flat chrome face between
      const e = Math.min(pl.a, pl.b);
      set(x, y, e < 1 ? INK : e < 2.5 ? (pl.a < pl.b ? CHROME[6] : CHROME[2]) : e < 3.5 ? (pl.a < pl.b ? CHROME[5] : CHROME[3]) : CHROME[4]);
      continue;
    }
    if (d < 1) set(x, y, INK);
    else if (d < 2.5) set(x, y, [CHROME[2], CHROME[4], CHROME[6]][step(l)]);
    else if (d < TRIM - 2) set(x, y, [CHROME[3], CHROME[4], CHROME[4]][step(-l * 0.6 + 0.2)]);
    else if (d < TRIM - 0.5) set(x, y, [CHROME[2], CHROME[3], CHROME[5]][step(-l)]);
    else if (d < TRIM + 0.5) set(x, y, INK);
    else if (d < TRIM + 2.5 && f.ny >= -0.2 && (x + y) & 1) set(x, y, ROOF[0]);
  }
  // where two trims meet (the pillars): a crease
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const f = field[y * W + x]; if (f.d < 0 || f.d > TRIM || pillarAt(x, y)) continue;
    const g = field[y * W + x + 1], h = field[(y + 1) * W + x];
    if ((g.d >= 0 && g.pane !== f.pane) || (h.d >= 0 && h.pane !== f.pane)) { set(x, y, INK); set(x + 1, y + 1, CHROME[5]); }
  }
  // rivets down the middle of the trim, about 9 px apart; a few dull, one or two gone (only the hole left)
  const placed = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const pl = pillarAt(x, y);
    if (pl ? Math.abs(pl.a - pl.b) > 0.7 : Math.abs(f.d - TRIM / 2) > 0.5) continue;
    if (placed.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < 81)) continue;
    const near = [field[y * W + x + 3], field[y * W + x - 3], field[(y + 3) * W + x], field[(y - 3) * W + x]];
    if (!pl && near.some((g) => g && g.d >= 0 && g.pane !== f.pane && g.d < TRIM)) continue; // not where trims meet
    placed.push([x, y]);
    const r = rnd();
    if (r < 0.04) { set(x, y, INK); set(x - 1, y, CHROME[1]); continue; } // lost rivet
    const hi = r < 0.2 ? CHROME[4] : CHROME[6];
    set(x + 1, y + 1, INK); set(x + 1, y, CHROME[1]); set(x, y + 1, CHROME[1]); set(x, y, CHROME[3]); set(x - 1, y - 1, hi); set(x, y - 1, CHROME[5]); set(x - 1, y, CHROME[5]);
  }
  // wear: polish rubbed bright and pits on the chrome, paint chips and scuffs on the roof
  for (let k = 0; k < 160; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0, f = field[y * W + x];
    if (f.d > 2.5 && f.d < TRIM - 2 && !pillarAt(x, y)) set(x, y, rnd() < 0.6 ? CHROME[6] : CHROME[2]);
  }
  for (let k = 0; k < 90; k++) {
    const x = rnd() * W | 0, y = rnd() * 160 | 0, f = field[y * W + x];
    if (f.d > TRIM + 3) { set(x, y, rnd() < 0.5 ? ROOF[4] : SEA[3]); if (rnd() < 0.3) set(x + 1, y, ROOF[0]); }
  }
  for (let i = 0; i < W * H; i++) if (field[i].d < 0) B[i] = null; // the glass stays clear
  // faint glare streaks in each pane's top left, and a wiper smear low on the windshield
  const minU = new Map();
  for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d >= 0) continue; const u = (i % W) + ((i / W) | 0); if (!(minU.get(f.pane) <= u)) minU.set(f.pane, u); }
  for (let i = 0; i < W * H; i++) {
    const f = field[i]; if (f.d >= 0) continue;
    const k = (i % W) + ((i / W) | 0) - minU.get(f.pane);
    if ((k >= 26 && k < 30) || (k >= 36 && k < 38)) B[i] = [255, 255, 255, k < 30 ? 20 : 12];
  }
  for (let a = 0.2; a < Math.PI - 0.2; a += 0.012) { // the arc a wiper leaves
    const x = 170 + Math.cos(a) * 96, y = 206 - Math.sin(a) * 92;
    if (field[(y | 0) * W + (x | 0)].d < -2 && ((a * 400) | 0) % 3) set(x, y, [230, 236, 255, 10]);
  }
  if (!on) for (let i = 0; i < B.length; i++) { const c = B[i]; if (c && c.length === 3) B[i] = [Math.round(c[0] * 0.45 + 3), Math.round(c[1] * 0.48 + 5), Math.round(c[2] * 0.58 + 12)]; }
  return B;
}

// ---------- the dash: door cards, kick posts, the painted dash and its steel instrument panel ----------
function dash() {
  B = blank(); seed = 41;
  part(() => {
    for (let x = 0; x < W; x++) for (let y = belt[x]; y < H; y++) {
      const k = y - belt[x], door = x < DOORS.left || x >= DOORS.right, post = !door && (x < DOORS.left + 10 || x >= DOORS.right - 10);
      let c;
      if (k === 0) c = INK; // the beltline trim's shadow edge
      else if (k < 3) c = SEA[door ? 2 : 3];
      else if (post) c = tone(SEA, 0.3 - k / 300, x, y);
      else c = tone(SEA, (door ? 0.42 : 0.5) - k / 240, x, y);
      set(x, y, c);
    }
    // kick post edges and door seams
    for (const x of [DOORS.left, DOORS.left + 10, DOORS.right - 10, DOORS.right]) for (let y = belt[x] + 1; y < H; y++) { set(x, y, INK); set(x + 1, y, SEA[5]); }
    // one chrome spear the full width of the cabin (a period touch): level across the dash under the panel, then
    // falling away along each door card toward us
    const SPEAR = { y: 263, drop: 17 };
    for (let x = 0; x < W; x++) {
      const out = x < DOORS.left ? (DOORS.left - x) / DOORS.left : x > DOORS.right ? (x - DOORS.right) / (W - 1 - DOORS.right) : 0;
      const y = SPEAR.y + Math.round(out * SPEAR.drop);
      set(x, y, CHROME[out ? 5 : 6]); set(x, y + 1, CHROME[3]); set(x, y + 2, INK);
    }
  }, { outline: false });
  // the instrument panel: brushed steel with a chrome edge, rounded below
  part(() => {
    const { x0, x1, y0, y1, r } = PANEL, s = sdBox((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, r);
    fill([x0, y0, x1, y1], (x, y) => s(x, y) <= 0, (x, y) => {
      const e = -s(x + 0.5, y + 0.5);
      if (e < 1.5) return y < (y0 + y1) / 2 && x < (x0 + x1) / 2 + 60 ? CHROME[5] : CHROME[2];
      if (e < 3) return CHROME[3];
      return STEEL[y < y0 + 10 ? 5 : y > y1 - 12 ? 3 : 4];
    });
    // brushing: sparse horizontal streaks, not a texture on every pixel
    for (let k = 0; k < 70; k++) {
      const y = y0 + 4 + ((rnd() * (y1 - y0 - 8)) | 0), xa = x0 + 4 + ((rnd() * (x1 - x0 - 30)) | 0), len = 10 + ((rnd() * 30) | 0), c = rnd() < 0.6 ? STEEL[5] : STEEL[3];
      for (let x = xa; x < xa + len; x++) if (s(x + 0.5, y + 0.5) < -3) set(x, y, c);
    }
    // a few scratches and a small dent
    for (let k = 0; k < 7; k++) {
      let x = x0 + 10 + rnd() * (x1 - x0 - 20), y = y0 + 8 + rnd() * (y1 - y0 - 16); const ang = -0.6 + rnd() * 1.2, n = 3 + ((rnd() * 6) | 0);
      for (let j = 0; j < n; j++) { set(x, y, STEEL[1]); set(x, y - 1, STEEL[6]); x += Math.cos(ang); y += Math.sin(ang); }
    }
    set(330, 272, STEEL[2]); set(331, 272, STEEL[1]); set(330, 271, STEEL[6]);
    // screws in the corners
    for (const [sx, sy] of [[x0 + 6, y0 + 6], [x1 - 7, y0 + 6], [x0 + 12, y1 - 7], [x1 - 13, y1 - 7]]) {
      set(sx, sy, CHROME[5]); set(sx + 1, sy, CHROME[3]); set(sx, sy + 1, CHROME[3]); set(sx + 1, sy + 1, INK); set(sx - 1, sy, CHROME[2]);
    }
  });
  // dust on the dash top, scuffs on the door paint
  for (let k = 0; k < 60; k++) { const x = rnd() * W | 0, y = belt[x] + 2 + ((rnd() * 8) | 0); const c = get(x, y); if (c && c.length === 3 && (x < PANEL.x0 || x > PANEL.x1)) set(x, y, SEA[5]); }
  for (let k = 0; k < 50; k++) { const x = rnd() * W | 0, y = 230 + rnd() * 70 | 0; if (x < DOORS.left - 2 || x > DOORS.right + 2) set(x, y, rnd() < 0.5 ? SEA[4] : SEA[0]); }
  return B;
}

// ---------- the gauges: engine, fuel, cooling, power ----------
function gauges() {
  B = blank(); seed = 51;
  for (const [label, gx, gy, v] of GAUGES) {
    part(() => {
      const r = GAUGE_R;
      ring(gx, gy, r - 2.2, r + 0.4, CHROME);
      fill([gx - r, gy - r, gx + r, gy + r], disc(gx, gy, r - 2.2), (x, y) => (y < gy - 3 ? IVORY[6] : IVORY[5]));
      for (let k = 0; k <= 4; k++) { // ticks over a 240 degree sweep, the last one red
        const a = Math.PI * (0.83 + (k / 4) * 1.33);
        set(gx + Math.cos(a) * (r - 3.6), gy + Math.sin(a) * (r - 3.6), k === 4 ? RED[3] : INK);
      }
      const a = Math.PI * (0.83 + v * 1.33); // the needle at its reading
      for (let d = 0; d < r - 3.5; d += 0.5) set(gx + Math.cos(a) * d, gy + Math.sin(a) * d, RED[3]);
      set(gx, gy, INK);
    });
    text(label, Math.round(gx - textW(label) / 2), gy + GAUGE_R + 2, INK);
  }
  return B;
}

// ---------- the scanner: a tube screen in a steel housing that stands up off the dash, LONG and SHORT keys ----------
function screen() {
  B = blank(); seed = 61;
  const { x0, x1, y0, y1 } = SCREEN;
  part(() => {
    const top = (x) => y0 + 2 - Math.round(((x - x0) / (x1 - x0)) * 2); // its top edge leans a touch, as cut
    fill([x0, y0, x1, y1], (x, y) => y >= top(x) && inBox((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, 4)(x, y), (x, y) => {
      if (y <= top(x) + 1 || x <= x0 + 1) return STEEL[6];
      if (x >= x1 - 2 || y >= y1 - 2) return STEEL[2];
      return STEEL[y > y1 - 20 ? 3 : 4];
    });
  }, { shadow: 2 });
  part(() => { // the tube: a scope with range rings, a sweep and three contacts
    const sx = x0 + 6, sy = y0 + 8, ex = x1 - 6, ey = y0 + 52, cx = Math.round((sx + ex) / 2), cy = Math.round((sy + ey) / 2);
    const tube = inBox((sx + ex) / 2, (sy + ey) / 2, (ex - sx) / 2, (ey - sy) / 2, 6);
    fill([sx, sy, ex, ey], tube, (x, y) => {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sweep = (a + Math.PI * 2 - 0.6) % (Math.PI * 2);
      if (Math.abs(d - 9) < 0.5 || Math.abs(d - 18) < 0.5) return PHOS[2];
      if (Math.abs(x + 0.5 - cx) < 0.5 || Math.abs(y + 0.5 - cy) < 0.5) return d < 20 ? PHOS[1] : PHOS[0];
      if (sweep < 0.5 && d < 20) return sweep < 0.12 ? PHOS[4] : PHOS[2];
      return d < 20 ? PHOS[1] : PHOS[0];
    });
    for (const [bx, by] of [[cx + 10, cy - 8], [cx - 13, cy + 5], [cx + 4, cy + 14]]) { set(bx, by, PHOS[4]); set(bx + 1, by, PHOS[3]); set(bx, by + 1, PHOS[3]); }
    set(cx, cy, PHOS[4]);
    for (let k = 0; k < 6; k++) set(sx + 4 + k, sy + 2 + k, [255, 255, 255, 40]); // glass glint
  });
  for (const [label, kx] of [["LONG", 239], ["SHORT", 263]]) part(() => { // ivory keys
    const w = textW(label) + 4, bx = Math.round(kx - w / 2), by = y1 - 16;
    fill([bx, by, bx + w, by + 8], inBox(bx + w / 2, by + 4, w / 2, 4, 1.5), (x, y) => (y < by + 2 ? IVORY[6] : y > by + 6 ? IVORY[3] : IVORY[5]));
    text(label, bx + 2, by + 2, INK);
  });
  return B;
}

// ---------- the sun visors: the roof's own dark seafoam, hung from it on chrome rods and hinges ----------
function visors() {
  B = blank(); seed = 71;
  for (const [i, v] of VISORS.entries()) {
    const out = i === 0 ? -1 : 1, rod = v.y - v.hh - 1; // the rod runs along the top edge; the hinge is at the outer end
    part(() => { // hinge bracket up into the roof at the outer end, a clip at the inner end
      const hx = v.x + out * (v.hw - 6), cx = v.x - out * (v.hw - 4);
      fill([hx - 3, 0, hx + 3, rod + 3], (x, y) => Math.abs(x - hx) <= 2.5 && y < rod + 3, (x) => (x < hx ? CHROME[5] : CHROME[3]));
      fill([cx - 3, rod - 4, cx + 3, rod + 3], inBox(cx, rod, 3, 3.5, 1), (x, y) => (y < rod ? CHROME[5] : CHROME[2]));
    });
    part(() => {
      const shape = rot(v.x, v.y, v.a, inBox(v.x, v.y, v.hw, v.hh, 7));
      const ly = (x, y) => (y - v.y) * Math.cos(v.a) - (x - v.x) * Math.sin(v.a); // local y
      fill([v.x - v.hw - 8, v.y - v.hh - 14, v.x + v.hw + 8, v.y + v.hh + 14], shape, (x, y) => {
        const l = ly(x + 0.5, y + 0.5);
        if (l < -v.hh + 3) return CHROME[4]; // the rod
        if (l < -v.hh + 5) return SEA[3]; // the lit top edge
        return l > v.hh - 4 ? ROOF[1] : l > v.hh - 10 ? ROOF[3] : ROOF[4]; // padded: rounding under
      });
      // stitching inset round the edge
      const a1 = rot(v.x, v.y, v.a, inBox(v.x, v.y + 2, v.hw - 4, v.hh - 5, 5)), a2 = rot(v.x, v.y, v.a, inBox(v.x, v.y + 2, v.hw - 3, v.hh - 4, 6));
      fill([v.x - v.hw - 8, v.y - v.hh - 14, v.x + v.hw + 8, v.y + v.hh + 14], (x, y) => a2(x, y) && !a1(x, y), (x, y) => ((x + y) % 3 ? ROOF[1] : null));
      // a crease where it has been folded down a thousand times, and a few scuffs
      for (let x = v.x - v.hw + 14; x < v.x + v.hw - 20; x++) { const y = v.y - 2 + Math.round((x - v.x) * Math.tan(v.a)) + (x % 17 === 0 ? 1 : 0); if (get(x, y)) set(x, y, ROOF[2]); }
      for (let k = 0; k < 10; k++) { const x = v.x - v.hw + 10 + rnd() * (v.hw * 2 - 20), y = v.y + rnd() * v.hh * 0.6; if (get(x, y)) set(x, y, rnd() < 0.5 ? SEA[3] : ROOF[1]); } // chips and scuffs, like the roof
    });
  }
  return B;
}

// ---------- the rear-view mirror: hung from the middle of the header on a clip and stalk ----------
function mirror() {
  B = blank(); seed = 81;
  const m = MIRROR;
  part(() => {
    // the clip on the header (a small loop) and the stalk down to the mirror's top
    fill([m.x - 3, m.clip - 3, m.x + 3, m.clip + 3], (x, y) => { const d = Math.hypot(x - m.x, y - m.clip); return d <= 3 && d >= 1.4; }, (x, y) => (y < m.clip ? CHROME[5] : CHROME[3]));
    fill([m.x - 1, m.clip + 3, m.x + 1, m.y - m.hh + 1], (x) => Math.abs(x - m.x) <= 1, (x) => (x < m.x ? CHROME[5] : CHROME[2]));
    const body = inBox(m.x, m.y, m.hw, m.hh, m.hh), glass = inBox(m.x, m.y, m.hw - 3, m.hh - 3, m.hh - 3);
    fill([m.x - m.hw, m.y - m.hh, m.x + m.hw, m.y + m.hh], (x, y) => body(x, y) && !glass(x, y), (x, y) => (y < m.y - m.hh + 3 ? CHROME[5] : y > m.y + m.hh - 4 ? CHROME[2] : CHROME[4]));
    // the glass shows what is behind: dark space, a few stars, the car's own rear window frame across the bottom
    fill([m.x - m.hw, m.y - m.hh, m.x + m.hw, m.y + m.hh], glass, (x, y) => {
      if (y > m.y + 4) return ROOF[2];
      if (rnd() < 0.05) return [200, 210, 236];
      return y < m.y - 4 ? [10, 12, 26] : [16, 18, 40];
    });
    for (let k = 0; k < 9; k++) set(m.x - m.hw + 8 + k, m.y - m.hh + 3 + k, [255, 255, 255, 50]); // a glint
  });
  return B;
}

// ---------- the wheel: a thick ivory rim, a chrome bar across, a hexagon hub, a half horn ring ----------
function wheel() {
  B = blank(); seed = 91;
  const { x: cx, y: cy, rx, ry, t } = WHEEL;
  const rho = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry);
  part(() => { // the half horn ring under the bar
    const hr = 0.68;
    fill([cx - rx, cy, cx + rx, cy + ry], (x, y) => { const p = rho(x, y); return y > cy + 10 && p > hr - 0.035 && p < hr + 0.035; }, (x, y) => (y < cy + ry * 0.55 ? CHROME[5] : CHROME[3]));
  });
  part(() => { // the bar from rim to rim and the hub
    const inner = 1 - t / rx;
    fill([cx - rx, cy - 9, cx + rx, cy + 9], (x, y) => Math.abs(y - cy - 0.5) <= 7.5 && rho(x, y) < inner + 0.04, (x, y) => (y < cy - 4 ? CHROME[5] : y < cy + 2 ? CHROME[4] : y < cy + 6 ? CHROME[3] : CHROME[2]));
    const hexa = (x, y) => { const dx = Math.abs(x - cx), dy = Math.abs(y - cy); return dy <= 20 && dx <= 26 - dy * 0.55; };
    fill([cx - 27, cy - 21, cx + 27, cy + 21], hexa, (x, y) => {
      const dx = x - cx, dy = y - cy, inside = Math.abs(dy) <= 14 && Math.abs(dx) <= 19 - Math.abs(dy) * 0.55;
      if (!inside) return dy < 0 ? (dx < 0 ? CHROME[5] : CHROME[4]) : dx < 0 ? CHROME[3] : CHROME[2];
      return dy < -6 ? TURQ[4] : dy < 6 ? TURQ[3] : TURQ[2]; // turquoise enamel badge
    });
    for (let k = -6; k <= 6; k++) set(cx + k, cy - 3 + Math.abs(k) * 0.5, CHROME[6]); // a chrome V on the badge
    set(cx + 9, cy + 7, TURQ[1]); set(cx + 10, cy + 7, TURQ[1]); set(cx + 9, cy + 8, TURQ[2]); // a chip in the enamel
  }, { shadow: 2 });
  part(() => { // the rim, lit from the top left; worn bright where the hands go, grubby at the bottom
    fill([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], (x, y) => { const p = rho(x, y); return p <= 1 && p >= 1 - t / rx; }, (x, y) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, p = Math.hypot(dx, dy) || 1, u = ((p - (1 - t / rx)) / (t / rx)) * 2 - 1;
      let v = 0.55 + lit(dx / p, dy / p) * u * 0.5 + (1 - Math.abs(u)) * 0.15;
      const a = Math.atan2(dy, dx);
      if (Math.abs(a + 2.3) < 0.25 || Math.abs(a + 0.85) < 0.25) v += 0.12; // ten and two
      if (dy > 0.8 && rnd() < 0.08) return IVORY[2]; // grime where nobody holds it
      return tone(IVORY, v, x, y);
    });
    for (let a = 0; a < Math.PI; a += Math.PI / 16) { // finger grips along the inside, underneath
      const x = cx + Math.cos(a) * (rx - t + 1), y = cy + Math.sin(a) * (ry - t + 1);
      if (Math.sin(a) > 0.3) set(x, y, IVORY[2]);
    }
  }, { shadow: 3 });
  return B;
}

// ---------- the hood, seen over the dash through the windshield: a panel of its own ----------
// A long glossy seafoam panel with shut lines round it, a chrome strip down its middle and a rocket ornament at its
// far end; under it, the dark body between hood and fenders. Lit by space: a bright crest, a dark band where the
// paint mirrors the black overhead, a soft streak of light, then the colour.
const HOOD = { crest: 186, half: 104, spread: 0.75, ornament: 182 };
const hoodTop = (x) => { const a = Math.abs(x - CX); return HOOD.crest + (a / 150) ** 2 * 6 + (a > HOOD.half - 10 ? ((a - HOOD.half + 10) / 10) ** 2 * 8 : 0); };
const inHood = (x, y) => y >= hoodTop(x) && Math.abs(x - CX) <= HOOD.half + (y - HOOD.crest) * HOOD.spread;
function hood() {
  B = blank(); seed = 101;
  part(() => {
    fill([0, HOOD.crest - 2, W - 1, H - 1], inHood, (x, y) => {
      const k = y - Math.round(hoodTop(x)), side = HOOD.half + (y - HOOD.crest) * HOOD.spread - Math.abs(x - CX);
      if (side < 1.5) return x < CX ? SEA[6] : SEA[2]; // its rolled edges: lit on the left, shaded on the right
      const gloss = k >= 8 && k <= 9 && Math.abs(x - CX) < 120 - (k - 8) * 30;
      return k === 0 ? SEA[7] : k < 2 ? SEA[6] : k < 4 ? SEA[3] : gloss ? SEA[6] : tone(SEA, 0.64 - (k - 4) / 90, x, y);
    });
    for (let y = HOOD.ornament + 4; y < H; y++) { const w = Math.round((y - HOOD.ornament) / 18); for (let dx = -w; dx <= w; dx++) set(CX + dx, y, dx < 0 ? CHROME[5] : dx > 0 ? CHROME[3] : CHROME[6]); }
    for (let k = 0; k < 18; k++) { const x = CX - 90 + rnd() * 180, y = hoodTop(x) + 4 + rnd() * 16; if (get(x, y)) set(x, y, rnd() < 0.5 ? SEA[1] : SEA[7]); } // stone chips
  });
  part(() => { // the rocket on the hood: a chrome body, swept fins, a turquoise nose
    const ox = CX, oy = HOOD.ornament;
    for (let y = oy - 10; y <= oy + 3; y++) { const half = y < oy - 7 ? 0 : 1; for (let dx = -half; dx <= half; dx++) set(ox + dx, y, y < oy - 7 ? TURQ[4] : dx < 0 ? CHROME[6] : dx > 0 ? CHROME[3] : CHROME[5]); }
    for (const sx of [-1, 1]) { set(ox + sx * 2, oy + 1, CHROME[4]); set(ox + sx * 3, oy + 2, CHROME[3]); set(ox + sx * 3, oy + 3, CHROME[2]); set(ox + sx * 2, oy + 2, CHROME[4]); }
  });
  return B;
}

// ---------- the fenders: two round tubes either side of the hood that taper off under the door glass ----------
// Each runs on a curve from its front end (beside the hood, a chrome headlight bezel on its nose) out and back under
// the side window, thinning as it goes. Shaded as a tube: lit across its section from the top left, a chrome line
// along its crest.
const FENDER = { p0: [134, 196], p1: [64, 198], p2: [-6, 224], r0: 10, r1: 2 };
function fenders() {
  B = blank(); seed = 111;
  part(() => { // the body low down, under the fenders and the hood, in shadow
    for (let x = 0; x < W; x++) for (let y = Math.round(198 + ((x - CX) / 240) ** 2 * 10); y < H; y++) set(x, y, (x + y) % 5 ? SEA[1] : SEA[2]);
  }, { outline: false });
  for (const flip of [false, true]) part(() => {
    const X = (x) => (flip ? 2 * CX - x : x), { p0, p1, p2, r0, r1 } = FENDER, N = 260, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N, a = (1 - t) ** 2, b = 2 * (1 - t) * t, c = t * t;
      pts.push({ t, x: X(a * p0[0] + b * p1[0] + c * p2[0]), y: a * p0[1] + b * p1[1] + c * p2[1], r: r0 + (r1 - r0) * t ** 0.8 }); }
    const xs = pts.map((p) => p.x), x0 = Math.min(...xs) - 12, x1 = Math.max(...xs) + 12;
    fill([x0, p0[1] - 14, x1, p2[1] + 6], () => true, (x, y) => {
      let best = null, bd = 1e9;
      for (const p of pts) { const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) / p.r; if (d < bd) { bd = d; best = p; } }
      if (bd > 1) return null;
      const nx = (x + 0.5 - best.x) / (bd * best.r || 1), ny = (y + 0.5 - best.y) / (bd * best.r || 1), l = lit(nx, ny);
      if (best.t < 0.05) return tone(CHROME, 0.55 + l * bd * 0.5, x, y); // the headlight bezel on its nose
      if (ny < -0.6 && bd > 0.45 && bd < 0.7) return CHROME[5]; // chrome along the crest
      return tone(SEA, 0.56 + l * bd * 0.5 + (1 - bd) * 0.1, x, y);
    });
    for (let k = 0; k < 6; k++) { const p = pts[(20 + rnd() * 160) | 0]; const x = p.x + (rnd() - 0.5) * p.r, y = p.y + (rnd() - 0.3) * p.r; if (get(x, y)) set(x, y, SEA[1]); } // chips
  });
  return B;
}

// ---------- outside: a game's own sky (art/car/sky.png, 480x300, rendered by that game's sky painter) ----------
async function backdrop() {
  const { loadImage } = require("canvas");
  const im = await loadImage(path.join(__dirname, "art", "car", "sky.png")), c = createCanvas(W, H), x = c.getContext("2d");
  x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H).data;
  B = blank(); for (let i = 0; i < W * H; i++) B[i] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  return B;
}

const PIECES = ["backdrop", "fenders", "hood", "frame", "dash", "gauges", "screen", "visors", "mirror", "wheel"]; // back to front

// ---------- output ----------
function toCanvas(b, scale = 1) {
  const c = createCanvas(W * scale, H * scale), ctx = c.getContext("2d"), img = ctx.createImageData(W * scale, H * scale);
  for (let y = 0; y < H * scale; y++) for (let x = 0; x < W * scale; x++) {
    const p = b[((y / scale) | 0) * W + ((x / scale) | 0)], o = (y * W * scale + x) * 4;
    if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; }
  }
  ctx.putImageData(img, 0, 0); return c;
}
function over(a, b) {
  const o = a.slice();
  for (let i = 0; i < o.length; i++) {
    const p = b[i]; if (!p) continue;
    const al = p.length > 3 ? p[3] / 255 : 1, q = o[i];
    o[i] = al >= 1 || !q ? p : [0, 1, 2].map((k) => Math.round(q[k] * (1 - al) + p[k] * al)).concat(q.length > 3 ? [Math.max(q[3], p[3])] : []);
  }
  return o;
}
const PAPER = [234, 233, 224], GRID = [178, 196, 216], PENCIL = [64, 64, 72];
function paper() { const b = blank(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = x % 19 === 0 || y % 19 === 0 ? GRID : PAPER; return b; }
function edges(layer) {
  const b = blank(), on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && layer[y * W + x] && (layer[y * W + x].length < 4 || layer[y * W + x][3] > 200);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y) && !(on(x + 1, y) && on(x - 1, y) && on(x, y + 1) && on(x, y - 1))) b[y * W + x] = PENCIL;
  return b;
}
function dots() { // the sketch's first page: a row of points along the roof header and one along the beltline
  const b = blank(), dot = (x, y) => { for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (x + a < W && y + c < H) b[(y + c) * W + x + a] = PENCIL; };
  for (const x of [40, 80, 130, 150, 170, 200, 241, 280, 310, 330, 350, 400, 442]) dot(x, 36);
  for (const x of [10, 60, 100, 130, 160, 190, 220, 241, 260, 290, 320, 350, 382, 420, 470]) dot(x, 210);
  return b;
}

async function main(OUT) {
  const kit = await import("./src/kit.js");
  FONT = kit.glyphs;
  loadField(JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8")).car);
  const dir = path.join(OUT, "car"), big = path.join(dir, "4x");
  fs.mkdirSync(big, { recursive: true });
  const L = { backdrop: await backdrop(), hood: hood(), fenders: fenders(), frame: frame(true), frame_off: frame(false), dash: dash(), gauges: gauges(), screen: screen(), visors: visors(), mirror: mirror(), wheel: wheel() };
  const boxes = {};
  for (const [name, b] of Object.entries(L)) {
    fs.writeFileSync(path.join(dir, name + ".png"), toCanvas(b).toBuffer("image/png"));
    fs.writeFileSync(path.join(big, name + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    b.forEach((p, i) => { if (p) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } });
    boxes[name] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  const meaning = { hood: "hood panel, rocket ornament (seen through the glass)", fenders: "the body and the fender tubes either side, tapering under the door glass (under the hood)", gauges: "engine, fuel, cooling, power readings", screen: "scanner, LONG and SHORT range keys", wheel: "steering", mirror: "rear view", visors: "sun visors", dash: "door cards, dash, steel instrument panel", frame: "roof, A-pillars, beltline trim", backdrop: "outside the glass" };
  fs.writeFileSync(path.join(dir, "pieces.json"), JSON.stringify({ size: [W, H], order: PIECES, boxes, meaning }, null, 1) + "\n");
  const full = PIECES.slice(1).reduce((a, n) => over(a, L[n]), L.backdrop);
  fs.writeFileSync(path.join(dir, "car.png"), toCanvas(full).toBuffer("image/png"));
  fs.writeFileSync(path.join(big, "car.png"), toCanvas(full, SCALE).toBuffer("image/png"));
  const Pp = paper(), mods = ["dash", "gauges", "screen", "visors", "mirror", "wheel"];
  const glassEdge = edges(L.frame.map((p) => (p && (p.length < 4 || p[3] > 200) ? null : [0, 0, 0])));
  const stages = [
    ["1-points", over(Pp, dots())],
    ["2-rough", [glassEdge, edges(L.dash), edges(L.gauges)].reduce(over, over(Pp, dots()))],
    ["3-frame", over(Pp, L.frame)],
    ["4-dash", over(over(Pp, L.frame), L.dash)],
    ["5-cutouts", mods.reduce((a, n) => over(a, L[n]), over(over(over(Pp, L.fenders), L.hood), L.frame))],
    ["6-final", full],
  ];
  for (const [n, b] of stages) fs.writeFileSync(path.join(big, "stage-" + n + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
  const sheet = createCanvas(W * 3 * 2 + 4 * 8, H * 2 * 2 + 3 * 8), sx = sheet.getContext("2d");
  sx.fillStyle = "#101214"; sx.fillRect(0, 0, sheet.width, sheet.height); sx.imageSmoothingEnabled = false;
  stages.forEach(([, b], i) => sx.drawImage(toCanvas(b, 2), 8 + (i % 3) * (W * 2 + 8), 8 + ((i / 3) | 0) * (H * 2 + 8)));
  fs.writeFileSync(path.join(dir, "stages.png"), sheet.toBuffer("image/png"));
  console.log("car pieces:", Object.keys(L).join(", "), "->", dir);
}

if (require.main === module) {
  if (process.argv[2] === "--mask") writeMask();
  else main(process.argv[2] || "out").catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { PIECES, W, H, SHIELD, DOOR, PANEL, GAUGES, SCREEN, WHEEL, MIRROR, VISORS };
