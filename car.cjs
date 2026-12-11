// The retro space car (v0.2): a 1950s/60s classic car cockpit, drawn in pieces from the graph paper sketch.
// 480x300 (16:10, the sketch's own frame), scaled 4x nearest-neighbour. Same method as the ships: a window mask drawn
// by code, turned into a distance field by prep.py, then the trim, rivets and wear painted from that field; every
// module is its own transparent layer. Flat colour bands with a thin dithered seam between tones (not dither
// everywhere), light from the top left, ink outlines, and small imperfections: chips, scuffs, dull or missing rivets,
// worn spots, dust, a smear on the glass.
//   node car.cjs --mask                          masks/car_glass.png (the window shapes)
//   python prep.py <out> && node car.cjs <out>   pieces into <out>/car/ (and 4x), paper-to-pixel stages, sheet, and
//                                                the car as the engine's cockpit in <out>/car/engine/ (car-live.cjs)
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
// What the live parts show. The approved picture is these defaults; car-live.cjs sets them to draw every frame of a
// moving part (a needle at each reading, a lamp lit, a caution tile amber or red, a screen dark) for the engine.
const STATE = { gauge: {}, heading: -0.55, lamp: {}, caution: {}, screens: true,
  toggle: { POWER: 1, WIPE: 0, PAUSE: 0, REFIT: 0, REPAIR: 0 }, knob: 0, key: 1, gear: 1, shift: 1, selector: 0, arm: 0, armGuard: 0, visor: [0, 0], wheel: 0, wipe: 0 };
// toggle 0 down .. 1 up (0.5: on its way); knob 1 pulled; key 1 turned on; gear and shift: the lever's notch, 0 S C F;
// selector 0 GUN .. 3 ALL; armGuard 1 lifted; visor 1 down; wheel: radians it is turned (+ clockwise); wipe: radians the arms are up
const MARK = [1, 2, 3], UNLIT = [5, 12, 6]; // MARK: where a screen's picture goes (car-live finds it); UNLIT: a dark tube

// ---------- pixels ----------
let B, seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const blank = () => new Array(W * H).fill(null);
let set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = c; };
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
  x.beginPath(); roundPoly(x, SHIELD, [34, 0, 34, 16, 16]); x.fill(); // owner: rounder where the pillars meet the roof and the dash
  x.beginPath(); roundPoly(x, DOOR, [0, 14, 12, 0]); x.fill();
  x.beginPath(); roundPoly(x, flipX(DOOR), [0, 14, 12, 0]); x.fill();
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
const GAUGES = [["ENG", 304, 227, 0.62], ["FUEL", 341, 227, 0.7], ["COOL", 304, 252, 0.42], ["PWR", 341, 252, 0.8]]; // owner: up a few pixels, to clear the switch row
const GAUGE_R = 9;
const SCREEN = { x0: 207, x1: 283, y0: 189, y1: 269 }; // the scanner stands up above the dash line
const WHEEL = { x: 148, y: 233, rx: 75, ry: 68, t: 8 }; // a thin rim, like the v0.1 wheel
const MIRROR = { x: 235, y: 62, hw: 43, hh: 12, clip: 30 };
const VISORS = [{ x: 113, y: 28, hw: 74, hh: 18, a: -0.03 }, { x: 359, y: 30, hw: 73, hh: 18, a: 0.11 }]; // the era's long thin boards (owner's reference)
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
let seam; // the door shut line through the chrome: 1 where the windshield's frame ends and the door's begins
let metal, edge; // the chrome frame as one shape (1 = chrome), and for each of its pixels the distance D to its edge and the way that edge faces
const isMetal = (x, y) => metal[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))] === 1;

function loadField(m) {
  field = Array.from({ length: W * H }, (_, i) => ({ d: m.d[i], nx: m.nx[i], ny: m.ny[i], pane: m.pane[i] }));
  // the chrome: each pane's trim plus the pillars, then closed (fills the sharp notches where strips meet with a
  // fillet) and opened (rounds off spurs), never over the glass
  const disc = (r) => { const o = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 1) o.push([dx, dy]); return o; };
  const morph = (r, grow) => { const o = disc(r), src = metal, out = new Uint8Array(W * H), at = (x, y) => src[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out[y * W + x] = grow ? +o.some(([dx, dy]) => at(x + dx, y + dy)) : +o.every(([dx, dy]) => at(x + dx, y + dy));
    metal = out; };
  metal = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const f = field[y * W + x]; metal[y * W + x] = +(f.d >= 0 && (f.d < TRIM + 0.5 || !!pillarAt(x, y))); }
  morph(7, true); morph(7, false); morph(2, false); morph(2, true);
  for (let i = 0; i < W * H; i++) if (field[i].d < 0) metal[i] = 0;
  // The doors open (owner): the windshield's frame and each door's window frame are separate pieces. The shut line
  // runs where a pixel is as far from the windshield as from the door glass: down the middle of each A-pillar,
  // through the joint above it and through the beltline trim below it.
  seam = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!metal[y * W + x]) continue;
    const dS = polyD(SHIELD, x + 0.5, y + 0.5), dD = polyD(x < CX ? DOOR : flipX(DOOR), x + 0.5, y + 0.5);
    if (Math.abs(dS - dD) < 0.72 && dS < 40) { seam[y * W + x] = 1; metal[y * W + x] = 0; }
  }
  const near = disc(5);
  edge = new Array(W * H).fill(null);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!metal[y * W + x]) continue;
    let D = 9, nx = 0, ny = 0;
    for (const [dx, dy] of near) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || metal[Y * W + X]) continue; const d = Math.hypot(dx, dy) + (seam[Y * W + X] ? 1 : 0); if (d < D) { D = d; nx = -dx / d; ny = -dy / d; } }
    edge[y * W + x] = { D, nx, ny };
  }
  // the dash starts right under the chrome, following it
  belt = new Array(W).fill(H);
  for (let x = 0; x < W; x++) for (let y = H - 1; y > 150; y--) if (metal[y * W + x] || seam[y * W + x]) { belt[x] = y + 1; break; }
}

// ---------- the frame: roof, header, A-pillars, door frames and beltline trim (glass left clear) ----------
function frame(on = true) {
  B = blank(); seed = 1957;
  // roof and body: dark painted seafoam, darker away from the glass (the sketch's hatching into the corners)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    set(x, y, tone(ROOF, 0.95 - Math.min(1, (f.d - TRIM) / 40) * 0.8, x, y));
  }
  // The chrome is ONE piece (owner: "the frames should connect smoothly"): every pane's trim and the pillars are one
  // shape with filleted joints (metal, from loadField), shaded from its own edge: ink outline, a bevel lit by the
  // way the edge faces, a flat face. No seams where strips meet.
  const step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (seam[i]) { set(x, y, INK); continue; }
    if (!metal[i]) { if (field[i].d >= 0 && (x + y) & 1 && (isMetal(x - 1, y - 1) || isMetal(x - 2, y - 2))) set(x, y, ROOF[0]); continue; } // its shadow on the roof
    const D = edge[i].D, l = lit(edge[i].nx, edge[i].ny);
    set(x, y, D < 1.2 ? INK : D < 2.6 ? [CHROME[2], CHROME[4], CHROME[6]][step(l)] : D < 3.7 ? [CHROME[3], CHROME[4], CHROME[5]][step(l)] : CHROME[4]);
  }
  // rivets down the middle of the trim, about 9 px apart; a few dull, one or two gone (only the hole left)
  const placed = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const f = field[y * W + x]; if (f.d < 0) continue;
    const pl = pillarAt(x, y);
    if (!metal[y * W + x]) continue;
    const side = pl ? (pl.a < pl.b ? 1 : 2) : 0; // each frame has its own row down its half of the pillar
    if (pl ? Math.abs(Math.min(pl.a, pl.b) - 4.5) > 0.5 : Math.abs(f.d - TRIM / 2) > 0.5) continue;
    if (placed.some(([px, py, ps]) => (!side || !ps || ps === side) && (px - x) ** 2 + (py - y) ** 2 < 81)) continue;
    const near = [field[y * W + x + 3], field[y * W + x - 3], field[(y + 3) * W + x], field[(y - 3) * W + x]];
    if (!pl && near.some((g) => g && g.d >= 0 && g.pane !== f.pane && g.d < TRIM)) continue; // not where trims meet
    placed.push([x, y, side]);
    const r = rnd();
    if (r < 0.04) { set(x, y, INK); set(x - 1, y, CHROME[1]); continue; } // lost rivet
    const hi = r < 0.2 ? CHROME[4] : CHROME[6];
    set(x + 1, y + 1, INK); set(x + 1, y, CHROME[1]); set(x, y + 1, CHROME[1]); set(x, y, CHROME[3]); set(x - 1, y - 1, hi); set(x, y - 1, CHROME[5]); set(x - 1, y, CHROME[5]);
  }
  // wear: polish rubbed bright and pits on the chrome, paint chips and scuffs on the roof
  for (let k = 0; k < 160; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0, f = field[y * W + x];
    if (metal[y * W + x] && edge[y * W + x].D > 3.7 && !pillarAt(x, y)) set(x, y, rnd() < 0.6 ? CHROME[6] : CHROME[2]);
  }
  for (let k = 0; k < 90; k++) {
    const x = rnd() * W | 0, y = rnd() * 160 | 0, f = field[y * W + x];
    if (f.d > TRIM + 3) { set(x, y, rnd() < 0.5 ? ROOF[4] : SEA[3]); if (rnd() < 0.3) set(x + 1, y, ROOF[0]); }
  }
  for (let i = 0; i < W * H; i++) if (field[i].d < 0) B[i] = null; // the glass stays clear
  // The glass gleam, as faint as the ships' (cockpits.cjs: alpha 22 and 14). The door glass is flat, so it gets the
  // ships' two straight diagonal streaks in its top left. The windshield is a curved glass (owner: "the rounded one,
  // not the straight one"): its gleam is two arcs bowed toward the top left corner, from under the visor round to
  // the pillar.
  const minU = new Map(), shield = field[112 * W + CX].pane, ARC = { x: 150, y: 160, r: 96, r2: 86, a0: 196, a1: 262 };
  for (let i = 0; i < W * H; i++) { const f = field[i]; if (f.d >= 0 || f.pane === shield) continue; const u = (i % W) + ((i / W) | 0); if (!(minU.get(f.pane) <= u)) minU.set(f.pane, u); }
  for (let i = 0; i < W * H; i++) {
    const f = field[i]; if (f.d >= 0) continue;
    const x = i % W, y = (i / W) | 0;
    if (f.pane === shield) {
      const dx = x + 0.5 - ARC.x, dy = y + 0.5 - ARC.y, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;
      if (a < ARC.a0 || a > ARC.a1) continue;
      if (Math.abs(r - ARC.r) < 2) B[i] = [255, 255, 255, 22]; else if (Math.abs(r - ARC.r2) < 1 && a > ARC.a0 + 6 && a < ARC.a1 - 6) B[i] = [255, 255, 255, 14];
      continue;
    }
    const k = x + y - minU.get(f.pane);
    if ((k >= 26 && k < 30) || (k >= 36 && k < 38)) B[i] = [255, 255, 255, k < 30 ? 22 : 14];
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
      else if (!door && k < 12) c = k < 4 ? ROOF[4] : k < 7 ? ROOF[3] : k < 10 ? ROOF[2] : ROOF[1]; // the dark top roll, lit along its lip
      else if (post) c = tone(SEA, 0.3 - k / 300, x, y);
      else c = tone(SEA, (door ? 0.42 : 0.5) - k / 240, x, y);
      set(x, y, c);
    }
    // kick post edges and door seams
    for (const x of [DOORS.left, DOORS.left + 10, DOORS.right - 10, DOORS.right]) for (let y = belt[x] + 1; y < H; y++) { set(x, y, INK); set(x + 1, y, SEA[5]); }
    // one chrome spear the full width of the cabin (a period touch): level across the dash under the panel, then
    // falling away along each door card toward us
    const SPEAR = { y: 263, drop: 40 }; // owner: a steeper, curving sweep down each door
    for (let x = 0; x < W; x++) {
      const out = x < DOORS.left ? (DOORS.left - x) / DOORS.left : x > DOORS.right ? (x - DOORS.right) / (W - 1 - DOORS.right) : 0;
      const y = SPEAR.y + Math.round(out ** 1.5 * SPEAR.drop);
      if (Math.abs(x - DOORS.left) <= 1 || Math.abs(x - DOORS.right) <= 1) continue; // broken at the door's shut line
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
  // chrome door hardware on each door card: a lever handle and a window crank
  for (const flip of [false, true]) part(() => {
    const X = (x) => (flip ? 2 * CX - 1 - x : x), hx = 32, hy = 243, kx = 40, ky = 271; // owner: a little bigger
    for (let i = 0; i <= 22; i++) { const x = X(hx - i), y = hy + Math.round(i * 0.35); set(x, y - 1, CHROME[6]); set(x, y, CHROME[5]); set(x, y + 1, CHROME[4]); set(x, y + 2, CHROME[2]); } // the lever
    fill([X(hx) - 4, hy - 3, X(hx) + 4, hy + 5], disc(X(hx), hy + 1, 4), (x, y) => (y < hy + 1 ? CHROME[5] : CHROME[3])); // its rose
    fill([X(kx) - 5, ky - 5, X(kx) + 5, ky + 5], disc(X(kx), ky, 4.5), (x, y) => (y < ky ? CHROME[5] : CHROME[3])); // crank boss
    for (let i = 0; i <= 12; i++) { const x = X(kx + i), y = ky - Math.round(i * 0.6); set(x, y - 1, CHROME[6]); set(x, y, CHROME[4]); set(x, y + 1, CHROME[2]); } // crank arm
    fill([X(kx + 13) - 4, ky - 12, X(kx + 13) + 4, ky - 4], disc(X(kx + 13), ky - 8, 3.5), (x, y) => (y < ky - 8 ? IVORY[5] : IVORY[3])); // its knob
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
      for (let k = 0; k < 4; k++) { const a = Math.PI * (0.83 + ((k + 0.5) / 4) * 1.33); set(gx + Math.cos(a) * (r - 3.6), gy + Math.sin(a) * (r - 3.6), IVORY[3]); } // minor ticks
      for (let t = 0.8; t < 1; t += 0.03) { const a = Math.PI * (0.83 + t * 1.33); set(gx + Math.cos(a) * (r - 2.8), gy + Math.sin(a) * (r - 2.8), RED[4]); } // the red band
      const a = Math.PI * (0.83 + (STATE.gauge[label] ?? v) * 1.33); // the needle at its reading
      for (let d = 0; d < r - 3.5; d += 0.5) set(gx + Math.cos(a) * d, gy + Math.sin(a) * d, RED[3]);
      set(gx, gy, INK);
      set(gx - 4, gy - 3, [255, 255, 255]); set(gx - 3, gy - 4, [255, 255, 255]); // a glint on the glass
    });
    text(label, Math.round(gx - textW(label) / 2), gy + GAUGE_R + 1, INK);
  }
  return B;
}

// ---------- the driver's dial: a round hooded dial standing up off the dash top, seen through the wheel ----------
// Like the '51's speedometer pod; here it is the navigation compass. A dark cowl over a chrome bezel, an ivory face.
const POD = { x: 146, y: 212, r: 22 }; // big, like the '51's speedometer dome (owner: "that big gauge thing")
function pod() {
  B = blank(); seed = 55;
  const { x: px, y: py, r } = POD;
  part(() => { // a hood arched over the top half of the dial, like the '51's binnacle
    fill([px - r - 6, py - r - 6, px + r + 6, py + 4], (x, y) => { const d = Math.hypot(x + 0.5 - px, y + 0.5 - py); return d >= r - 0.5 && d <= r + 5.5 && y <= py + 3; }, (x, y) => {
      const d = Math.hypot(x + 0.5 - px, y + 0.5 - py); return d > r + 4.2 ? ROOF[4] : d > r + 2 ? ROOF[2] : ROOF[1];
    });
  });
  part(() => {
    ring(px, py, r - 2.6, r + 0.4, CHROME);
    fill([px - r, py - r, px + r, py + r], disc(px, py, r - 2.6), (x, y) => { const d = Math.hypot(x + 0.5 - px, y + 0.5 - py); return y < py - r * 0.45 ? IVORY[4] : d > r - 5 ? IVORY[5] : IVORY[6]; }); // shaded under its hood
    for (let k = 0; k < 32; k++) { // a compass rose: long ticks at the quarters, red at north
      const a = (k / 32) * Math.PI * 2 - Math.PI / 2, long = k % 8 === 0, mid = k % 4 === 0;
      for (let d = r - (long ? 7.5 : mid ? 6 : 4.8); d <= r - 3.6; d += 0.5) set(px + Math.cos(a) * d, py + Math.sin(a) * d, k === 0 ? RED[3] : INK);
    }
    const h = STATE.heading; // the heading needle, turquoise, with a dark tail
    for (let d = -5; d < r - 6; d += 0.4) { const w = d > 0 ? Math.max(0, 1.2 - d / 12) : 0.6; for (let o = -w; o <= w; o += 0.5) set(px + Math.cos(h) * d - Math.sin(h) * o, py + Math.sin(h) * d + Math.cos(h) * o, d < 0 ? INK : TURQ[3]); }
    fill([px - 2, py - 2, px + 2, py + 2], disc(px, py, 1.8), () => CHROME[5]);
    for (let k = 0; k < 6; k++) set(px - 12 + k, py - 12 + Math.round(k * 0.4), IVORY[6]); // a glint on the glass
  });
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
      if (STATE.screens !== true) return STATE.screens ? MARK : UNLIT;
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy), a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sweep = (a + Math.PI * 2 - 0.6) % (Math.PI * 2);
      if (Math.abs(d - 9) < 0.5 || Math.abs(d - 18) < 0.5) return PHOS[2];
      if (Math.abs(x + 0.5 - cx) < 0.5 || Math.abs(y + 0.5 - cy) < 0.5) return d < 20 ? PHOS[1] : PHOS[0];
      if (sweep < 0.7 && d < 20) return sweep < 0.1 ? PHOS[4] : sweep < 0.3 ? PHOS[3] : sweep < 0.5 || (x + y) & 1 ? PHOS[2] : PHOS[1]; // the sweep fades behind itself
      return d < 20 ? PHOS[1] : PHOS[0];
    });
    if (STATE.screens === true) {
      for (const [bx, by] of [[cx + 10, cy - 8], [cx - 13, cy + 5], [cx + 4, cy + 14]]) { set(bx, by, PHOS[4]); set(bx + 1, by, PHOS[3]); set(bx, by + 1, PHOS[3]); }
      set(cx, cy, PHOS[4]);
    }
    for (let k = 0; k < 6; k++) set(sx + 4 + k, sy + 2 + k, [255, 255, 255, 40]); // glass glint
  });
  jewel(x1 - 12, y0 + 56, "a", 3, "mine"); text("MINE", x1 - 30, y0 + 55, INK); // the mining lamp (amber when the laser runs), between the tube and the keys
  for (const sx of [x0 + 4, x1 - 5]) { set(sx, y1 - 5, CHROME[6]); set(sx + 1, y1 - 5, STEEL[1]); set(sx, y1 - 4, STEEL[1]); } // two screws
  for (const [label, kx] of [["LONG", 239], ["SHORT", 263]]) part(() => { // ivory keys
    const w = textW(label) + 4, bx = Math.round(kx - w / 2), by = y1 - 16;
    fill([bx, by, bx + w, by + 8], inBox(bx + w / 2, by + 4, w / 2, 4, 1.5), (x, y) => (y < by + 2 ? IVORY[6] : y > by + 6 ? IVORY[3] : IVORY[5]));
    text(label, bx + 2, by + 2, INK);
  });
  return B;
}

// ---------- the sun visors: light leather, the wheel's ivory (owner), hung from the roof on chrome loops and stalks ----------
function visors() {
  B = blank(); seed = 71;
  for (const [i, v0] of VISORS.entries()) {
    const d = STATE.visor[i], st = d ? (d < 1 ? 0.45 : 1.35) : 1, v = d ? { ...v0, hh: v0.hh * st, y: v0.y - v0.hh + v0.hh * st } : v0; // down, it hangs from the rod: taller, its face to us
    const shade = (c) => (d === 1 && c ? IVORY[Math.max(1, IVORY.indexOf(c) - 1)] : c); // against the glass it is lit from behind
    const out = i === 0 ? -1 : 1, rod = v.y - v.hh - 1; // the rod runs along the top edge; the hinge is at the outer end
    part(() => { // hinge bracket up into the roof at the outer end, a clip at the inner end
      // the visor is tilted: find its top edge at each end where it really is, so the bracket and clip meet it
      const at = (lx) => [v.x + lx * Math.cos(v.a) + (v.hh + 1) * Math.sin(v.a), v.y + lx * Math.sin(v.a) - (v.hh + 1) * Math.cos(v.a)];
      const [hx, hy] = at(out * (v.hw - 6)).map(Math.round), [cx, cy] = at(-out * (v.hw - 4)).map(Math.round);
      // mounted like the rear-view mirror (owner): a small chrome loop clipped to the roof and a thin stalk down to it
      const loop = (lx, ly) => fill([lx - 3, ly - 3, lx + 3, ly + 3], (x, y) => { const d = Math.hypot(x - lx, y - ly); return d <= 3 && d >= 1.4; }, (x, y) => (y < ly ? CHROME[5] : CHROME[3]));
      const hl = Math.max(4, hy - 9);
      loop(hx, hl);
      fill([hx - 1, hl + 3, hx + 1, hy + 1], (x) => Math.abs(x - hx) <= 1, (x) => (x < hx ? CHROME[5] : CHROME[2]));
      loop(cx, cy - 1); // the clip that holds the inner end up
    });
    part(() => {
      // The '50s visor: a long thin board, flat along the top, a big sweeping curve down from the hinge at the outer
      // end, a small rounded corner at the inner end, the bottom edge bowed a little; a dark welt binding all round
      // and a dark pull tab sewn on at the bottom.
      const c = Math.cos(v.a), sn = Math.sin(v.a);
      const local = (x, y) => { const dx = x + 0.5 - v.x, dy = y + 0.5 - v.y; return [(dx * c + dy * sn) * out, -dx * sn + dy * c]; }; // u: toward the outer end
      const bottom = (u) => v.hh + 2 * (1 - (u / v.hw) ** 2);
      const Ro = v.hh * 1.5, Ri = 6;
      const inside = (u, l, g = 0) => { // g: shrink, for the binding
        const hw = v.hw - g, top = -v.hh + g, bot = bottom(u) - g;
        if (u > hw || u < -hw || l < top || l > bot) return false;
        if (u > hw - Ro && l > bot - Ro && ((u - (hw - Ro)) / Ro) ** 2 + ((l - (bot - Ro)) / Ro) ** 2 > 1) return false; // the sweep under the hinge
        if (u > hw - 3 && l < top + 3 && ((u - (hw - 3)) / 3) ** 2 + ((l - (top + 3)) / 3) ** 2 > 1) return false;
        if (u < -hw + Ri && l > bot - Ri && ((u + hw - Ri) / Ri) ** 2 + ((l - (bot - Ri)) / Ri) ** 2 > 1) return false; // the inner end
        if (u < -hw + 3 && l < top + 3 && ((u + hw - 3) / 3) ** 2 + ((l - (top + 3)) / 3) ** 2 > 1) return false;
        return true;
      };
      const box = [v.x - v.hw - 10, v.y - v.hh - 14, v.x + v.hw + 10, v.y + v.hh + 14];
      fill(box, (x, y) => inside(...local(x, y)), (x, y) => shade((() => {
        const [u, l] = local(x, y);
        if (!inside(u, l, 1.6)) return IVORY[1]; // the welt binding
        if (l < -v.hh + 3) return IVORY[6]; // the lit top edge
        const tab = l > bottom(u) - 9 && Math.abs(u + v.hw * 0.25) < 17 - (bottom(u) - l) * 0.9; // the pull tab, toward the inner end
        if (tab) return l < bottom(u) - 8 ? IVORY[1] : IVORY[2]; // a darker leather tab, its sewn top edge catching the light
        return l > bottom(u) - 5 ? IVORY[3] : l > 4 ? IVORY[4] : IVORY[5]; // padded leather (owner: the wheel's colour), rounding under
      })()));
      fill(box, (x, y) => { const [u, l] = local(x, y); return inside(u, l, 2.6) && !inside(u, l, 3.4); }, (x, y) => ((x + y) % 3 ? IVORY[2] : null)); // stitching inside the binding
      for (let k = 0; k < 8; k++) { const x = v.x - v.hw + 12 + rnd() * (v.hw * 2 - 24), y = v.y - 8 + rnd() * 16; if (get(x, y) && get(x, y) !== IVORY[1]) set(x, y, rnd() < 0.5 ? IVORY[5] : IVORY[2]); } // scuffs
      if (d === 1 && i === 1) { // the passenger's has a vanity mirror on its face
        const mx = Math.round(v.x + 6), my = Math.round(v.y + 1);
        for (let y = my - 6; y <= my + 6; y++) for (let x = mx - 16; x <= mx + 16; x++) { const e = Math.min(x - mx + 16, mx + 16 - x, y - my + 6, my + 6 - y);
          if ((x === mx - 16 || x === mx + 16) && (y === my - 6 || y === my + 6)) continue;
          set(x, y, e === 0 ? INK : e === 1 ? (y < my ? CHROME[5] : CHROME[2]) : y < my - 1 ? ROOF[3] : ROOF[2]); }
        for (let k = 0; k < 6; k++) set(mx - 12 + k, my - 4 + k, [255, 255, 255, 60]); // a glint
      }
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
      if (y > m.y + 5) return y === m.y + 6 ? IVORY[5] : IVORY[3]; // the top of the leather bench seat
      if (!inBox(m.x, m.y - 2, m.hw - 10, 7, 4)(x + 0.5, y + 0.5)) return ROOF[y < m.y - 6 ? 3 : 2]; // the cabin round the rear window
      if (rnd() < 0.05) return [200, 210, 236];
      return y < m.y - 4 ? [10, 12, 26] : [16, 18, 40];
    });
    for (let k = 0; k < 9; k++) set(m.x - m.hw + 8 + k, m.y - m.hh + 3 + k, [255, 255, 255, 50]); // a glint
  });
  return B;
}

// ---------- the wheel: a thick ivory rim, a chrome bar across, a hexagon hub, a half horn ring ----------
const GRIME = new Set(); // the rim's grime as first drawn: turned, the wheel keeps it
function wheel() { // the v0.1 wheel design, right for a '50s car: thin ivory rim, chrome horn ring, three chrome spokes, a domed hub
  B = blank(); seed = 91;
  const { x: cx, y: cy, rx, ry, t } = WHEEL, TH = STATE.wheel;
  const turn = (x, y, dir = 1) => { if (!TH) return [x, y]; const u = (x - cx) / rx, w = (y - cy) / ry, c = Math.cos(TH * dir), sn = Math.sin(TH * dir); return [cx + (u * c - w * sn) * rx, cy + (u * sn + w * c) * ry]; }; // round the rim's ellipse
  const rho = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry);
  const dome = (ox, oy, r, C, base = 0.5) => (x, y) => { const dx = (x + 0.5 - ox) / r, dy = (y + 0.5 - oy) / r, q = Math.min(1, Math.hypot(dx, dy)); return tone(C, base + lit(dx, dy) * q * 0.55 + (1 - q) * 0.12, x, y); };
  part(() => { // the column below the hub, in a seafoam shroud
    fill([cx - 9, cy, cx + 9, H - 1], (x) => Math.abs(x + 0.5 - cx) <= 8, (x, y) => tone(SEA, 0.5 + lit((x + 0.5 - cx) / 8, 0) * 0.4 - (y - cy) / 260, x, y));
  }, { shadow: 0 });
  part(() => {
    // spokes: left, right and down, chrome bars from the hub out to the rim, a little thicker at the hub
    for (const a of [Math.PI, 0, Math.PI / 2]) { // turned, each spoke runs round the rim's ellipse
      const e = [Math.cos(a + TH) * rx, Math.sin(a + TH) * ry], el = Math.hypot(...e);
      const ux = TH ? e[0] / el : Math.cos(a), uy = TH ? e[1] / el : Math.sin(a), reach = (TH ? el : a === Math.PI / 2 ? ry : rx) - t + 1;
      fill([cx - rx, cy - ry, cx + rx, cy + ry], (x, y) => {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, along = dx * ux + dy * uy, across = -dx * uy + dy * ux;
        return along > 10 && along < reach && Math.abs(across) <= 2.6 + Math.max(0, 1 - along / 30) * 2;
      }, (x, y) => { const across = -(x + 0.5 - cx) * uy + (y + 0.5 - cy) * ux; return tone(CHROME, 0.6 + lit(-uy, ux) * (across / 3.5) * 0.5, x, y); });
    }
    // the horn ring: a chrome tube round the hub, held by the spokes
    const hr = 0.6, hw = 0.045;
    fill([cx - rx, cy - ry, cx + rx, cy + ry], (x, y) => Math.abs(rho(x + 0.5, y + 0.5) - hr) <= hw, (x, y) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, p = Math.hypot(dx, dy) || 1, u = (p - hr) / hw;
      return tone(CHROME, 0.58 + lit(dx / p, dy / p) * u * 0.5, x, y);
    });
    // the hub: a chrome dome, a turquoise enamel badge on it, one glint
    fill([cx - 15, cy - 14, cx + 15, cy + 14], (x, y) => ((x + 0.5 - cx) / 14) ** 2 + ((y + 0.5 - cy) / 13) ** 2 <= 1, dome(cx, cy, 14, CHROME, 0.55));
    fill([cx - 8, cy - 8, cx + 8, cy + 8], (x, y) => ((x + 0.5 - cx) / 7.5) ** 2 + ((y + 0.5 - cy) / 7) ** 2 <= 1, dome(cx, cy, 7.5, TURQ, 0.5));
    set(cx - 3, cy - 3, TURQ[5]); set(cx - 2, cy - 3, TURQ[5]); set(cx - 3, cy - 2, TURQ[5]); set(...turn(cx + 4, cy + 3), TURQ[1]); // glint, and a chip (it turns with the wheel)
  }, { shadow: 3 });
  part(() => { // the rim, lit from the top left; worn bright where the hands go, grubby at the bottom
    fill([cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], (x, y) => { const p = rho(x, y); return p <= 1 && p >= 1 - t / rx; }, (x, y) => {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, p = Math.hypot(dx, dy) || 1, u = ((p - (1 - t / rx)) / (t / rx)) * 2 - 1;
      let v = 0.55 + lit(dx / p, dy / p) * u * 0.5 + (1 - Math.abs(u)) * 0.15;
      const a = TH ? ((Math.atan2(dy, dx) - TH + Math.PI * 3) % (Math.PI * 2)) - Math.PI : Math.atan2(dy, dx); // round the wheel
      if (Math.abs(a + 2.3) < 0.25 || Math.abs(a + 0.85) < 0.25) v += 0.12; // ten and two
      if (!TH) { if (dy > 0.8 && rnd() < 0.08) { GRIME.add(y * W + x); return IVORY[2]; } } // grime where nobody holds it
      else { const [gx, gy] = turn(x + 0.5, y + 0.5, -1); if (GRIME.has(Math.floor(gy) * W + Math.floor(gx))) return IVORY[2]; } // the same grime, turned
      return tone(IVORY, v, x, y);
    });
    for (let a = 0; a < Math.PI; a += Math.PI / 16) { // finger grips along the inside, underneath
      const x = cx + Math.cos(a + TH) * (rx - t + 1), y = cy + Math.sin(a + TH) * (ry - t + 1);
      if (Math.sin(a) > 0.3) set(x, y, IVORY[2]);
    }
  }, { shadow: 3 });
  return B;
}

// ---------- the hood, seen over the dash through the windshield: a panel of its own ----------
// A long glossy seafoam panel with shut lines round it, a chrome strip down its middle and a rocket ornament at its
// far end; under it, the dark body between hood and fenders. Lit by space: a bright crest, a dark band where the
// paint mirrors the black overhead, a soft streak of light, then the colour.
// It runs pillar to pillar (owner). In perspective: the far edge crowns, highest in the middle and falling to each
// side; the sides flare out as they come toward us; two creases run back to the ornament, where the lines meet.
const HOOD = { crest: 172, flat: 60, half: 166, drop: 28, spread: 1.3, ornament: 172 }; // owner's red line
const hoodTop = (x) => { const a = Math.abs(x - CX), t = Math.max(0, a - HOOD.flat) / (HOOD.half - HOOD.flat); return HOOD.crest + t * t * HOOD.drop; };
const hoodHalf = (y) => HOOD.half + Math.max(0, y - HOOD.crest - HOOD.drop) * HOOD.spread;
const inHood = (x, y) => y >= hoodTop(x) && Math.abs(x - CX) <= hoodHalf(y);
function hood() {
  B = blank(); seed = 101;
  part(() => {
    // Shaded as one rounded form, like a '50s hood (owner's reference): it bulges across, highest along a soft
    // centre spine, and turns down toward the fenders at each side; its far end rolls away out of sight. Lit from
    // the top left: a long highlight runs along the crown left of the spine, the right side falls into shadow, and
    // the sides that turn away mirror dark space.
    fill([0, HOOD.crest - 2, W - 1, H - 1], inHood, (x, y) => {
      const top = hoodTop(x), k = y - top, v = Math.min(1, (y - HOOD.crest) / (H - HOOD.crest));
      const hw = HOOD.half * (0.82 + 0.3 * v), u = Math.max(-1, Math.min(1, (x + 0.5 - CX) / hw));
      const roll = Math.max(0, 1 - k / 6); // the far end turning away
      const nx = Math.sign(u) * Math.abs(u) ** 1.6 * 0.95, ny = -0.55 + 0.35 * v + roll * 0.5;
      let t = 0.6 + lit(nx, ny) * 0.26 - roll * 0.14 - Math.max(0, Math.abs(u) - 0.8) * 0.6;
      const hx = CX - hw * 0.28, hlw = 1.2 + v * 5; // the long highlight along the crown
      const dh = Math.abs(x + 0.5 - hx);
      if (k > 3 && dh < hlw) return dh < hlw * 0.45 ? SEA[7] : SEA[6];
      if (k > 5 && Math.abs(x + 0.5 - (CX + hw * 0.5)) < 1 + v * 3 && u < 0.62) t -= 0.12; // space mirrored on the right
      if (k < 1) return SEA[5]; // the edge of the roll catches the light
      return tone(SEA, Math.max(0.05, Math.min(0.95, t)), x, y);
    });
    for (let y = HOOD.ornament + 4; y < H; y++) { const w = Math.round((y - HOOD.ornament) / 18); for (let dx = -w; dx <= w; dx++) set(CX + dx, y, dx < 0 ? CHROME[5] : dx > 0 ? CHROME[3] : CHROME[6]); }
    for (let k = 0; k < 22; k++) { const x = CX - 140 + rnd() * 280, y = hoodTop(x) + 4 + rnd() * 16; if (get(x, y)) set(x, y, rnd() < 0.5 ? SEA[1] : SEA[7]); } // stone chips
  });
  part(() => { // the hood ornament: a little chrome rocket with swept wings, a turquoise porthole, on a chrome plinth
    const ROCKET = [
      "......K......",
      ".....KWK.....",
      ".....KWDK....",
      "....KWLDK....",
      "....KTOtK....",
      "....KtTtK....",
      "....KWLDK....",
      "...KKWLDKK...",
      "..KWKWLDKdK..",
      ".KWLKWLDKDdK.",
      "KWLDKWLDKDdDK",
      "KKKK.KMDK.KKK",
      "....KTKtK....",
      "...KWWLDdK...",
      "..KKKKKKKKK..",
    ];
    const C = { K: INK, W: CHROME[6], L: CHROME[5], M: CHROME[4], D: CHROME[3], d: CHROME[2], T: TURQ[4], t: TURQ[2], O: TURQ[5] };
    const ox = CX - 6, oy = HOOD.crest + 1 - ROCKET.length; // its plinth sits on the paint
    ROCKET.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) set(ox + i, oy + j, C[ch]); }));
  }, { outline: false });
  return B;
}

// ---------- the fenders: two round tubes either side of the hood that taper off under the door glass ----------
// Each runs on a curve from its front end (beside the hood) out and back under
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
      if (ny < -0.6 && bd > 0.45 && bd < 0.7) return CHROME[5]; // chrome along the crest
      return tone(SEA, 0.56 + l * bd * 0.5 + (1 - bd) * 0.1, x, y);
    });
    for (let k = 0; k < 6; k++) { const p = pts[(20 + rnd() * 160) | 0]; const x = p.x + (rnd() - 0.5) * p.r, y = p.y + (rnd() - 0.3) * p.r; if (get(x, y)) set(x, y, SEA[1]); } // chips
  });
  return B;
}

// ---------- the side mirrors: round chrome mirrors on stalks, out on each door, seen through the door glass ----------
// Like the '51's: a round head on a bent stalk standing off the door top. Outside the glass, so the frame draws over it.
const SIDE_MIRROR = { x: 29, y: 187, r: 11, foot: [45, 213] }; // owner: the glass bigger and lower, the foot where it was // owner: smaller, shorter, and a shape with something to it
function mirrors() {
  B = blank(); seed = 121;
  for (const flip of [false, true]) {
    const X = (x) => (flip ? 2 * CX - x : x), m = SIDE_MIRROR, hx = X(m.x), [fx, fy] = [X(m.foot[0]), m.foot[1]], out = flip ? 1 : -1;
    part(() => { // a short curved stalk off the door top
      for (let t = 0; t <= 1; t += 0.02) {
        const x = fx + (hx - fx) * t - out * Math.sin(t * Math.PI) * 3, y = fy + (m.y + m.r * 0.7 - fy) * t;
        set(x - 1, y, CHROME[5]); set(x, y, CHROME[4]); set(x + 1, y, CHROME[2]);
      }
      fill([fx - 5, fy - 3, fx + 5, fy + 3], inBox(fx, fy, 5, 2.5, 2), (x, y) => (y < fy ? CHROME[5] : CHROME[3])); // its foot on the door
    });
    part(() => { // the head: a chrome bullet shell tapering away ahead of the glass, a peak over the top, a round glass facing us
      const r = m.r, tip = [hx + out * (r + 7), m.y - 5];
      fill([hx - r - 9, m.y - r - 7, hx + r + 9, m.y + r + 2], (x, y) => { // the shell: every circle between the head and the tip
        for (let t = 0; t <= 1; t += 0.1) if (Math.hypot(x - (hx + (tip[0] - hx) * t), y - (m.y + (tip[1] - m.y) * t)) <= r * (1 - t) + 0.6) return true; return false;
      }, (x, y) => tone(CHROME, 0.62 - (y - (m.y - r)) / (r * 2.4) + (Math.abs(y - (m.y - 3)) < 1 ? 0.3 : 0), x, y));
      fill([hx - r - 1, m.y - r - 1, hx + r + 1, m.y + r + 1], disc(hx, m.y, r), (x, y) => {
        const dx = (x + 0.5 - hx) / r, dy = (y + 0.5 - m.y) / r, q = Math.hypot(dx, dy);
        if (q > 0.7) return tone(CHROME, 0.55 + lit(dx / q, dy / q) * 0.45, x, y);
        if (Math.abs(dx + dy * 0.6 + 0.15) < 0.16) return [190, 200, 226]; // a streak across the glass
        return dy > 0.15 ? [26, 30, 52] : [12, 14, 28];
      });
      for (let k = -3; k <= 3; k++) set(hx + k, m.y - r - 1 - (Math.abs(k) < 2 ? 1 : 0), CHROME[6]); // the little peak over the glass
    });
  }
  return B;
}

// ---------- the wipers: two chrome arms parked along the foot of the windshield, outside the glass ----------
// Both lie the same way (tandem, as the era's did). The driver's is mostly behind the dial and the wheel.
const WIPERS = [{ x: 160, y: 203 }, { x: 287, y: 203 }]; // the pivots, on the cowl
function wipers() { // sized to the glass (owner: the first ones were too small): a long blade on a stout arm
  B = blank(); seed = 131;
  for (const w of WIPERS) part(() => {
    const th = STATE.wipe, keep = set; // running, each arm swings up about its pivot
    if (th) set = (x, y, c) => { const dx = x - w.x, dy = y - w.y; keep(w.x + dx * Math.cos(th) + dy * Math.sin(th), w.y - dx * Math.sin(th) + dy * Math.cos(th), c); };
    try { wiper(w); } finally { set = keep; }
  });
  return B;
}
function wiper(w) {
  {
    const mx = w.x + 60, my = w.y - 13; // where the arm meets the blade
    for (let t = 0; t <= 1; t += 0.005) { const x = w.x + (mx - w.x) * t, y = w.y + (my - w.y) * t; set(x, y - 1, CHROME[6]); set(x, y, CHROME[4]); set(x, y + 1, CHROME[2]); } // the arm
    for (let d = -48; d <= 48; d += 0.5) { const x = mx + d, y = my - 2 - d * 0.06; set(x, y, CHROME[d < 0 ? 6 : 5]); set(x, y + 1, CHROME[3]); set(x, y + 2, STEEL[0]); set(x, y + 3, STEEL[0]); } // the blade: a chrome spine over the rubber
    for (let y = my - 4; y <= my + 2; y++) for (let x = mx - 3; x <= mx + 3; x++) if (inBox(mx, my - 1, 3, 2.5, 1)(x + 0.5, y + 0.5)) set(x, y, y < my - 1 ? CHROME[6] : CHROME[3]); // the clip that holds the blade
    fill([w.x - 4, w.y - 4, w.x + 4, w.y + 4], disc(w.x, w.y, 3.6), (x, y) => (y < w.y ? CHROME[6] : CHROME[3])); // the pivot
  }
}

// ---------- the small controls: toggle switches for power and the wipers, the lamp's pull knob, the key in its switch ----------
// Owner: a spaceship car needs a power toggle, the wipers a toggle too; no heat or air, no clock.
const SWITCHES = [["POWER", 225, "on"], ["WIPE", 246, "off"], ["LAMP", 265, "knob"], ["PAUSE", 296, "off", "a"], ["REFIT", 319, "off", "b"], ["REPAIR", 344, "off", "g"]]; // label, x, kind, lamp; one row along the foot of the panel
const KNOB_Y = 282, KEY = { x: 280, y: 282 };
function controls() {
  B = blank(); seed = 151;
  for (const [label, kx, kind] of SWITCHES) {
    part(() => {
      if (kind === "knob") { // a pull knob: an ivory button in a chrome collar; pulled, it stands out on a chrome stem
        const ky = KNOB_Y - (STATE.knob ? 2 : 0);
        if (STATE.knob) for (let y = ky + 2; y <= KNOB_Y + 2; y++) for (let x = kx - 1; x <= kx; x++) set(x, y, x < kx ? CHROME[6] : CHROME[3]);
        fill([kx - 4, ky - 4, kx + 4, ky + 4], disc(kx, ky, 3.2), (x, y) => {
          const d = Math.hypot(x + 0.5 - kx, y + 0.5 - ky);
          if (d > 2.1) return y < ky ? CHROME[5] : CHROME[2];
          return x + y < kx + ky - 1 ? IVORY[6] : IVORY[4];
        });
        return;
      }
      // a toggle: a chrome nut on the panel and a bat lever, thrown up for on, down for off (half way: end on, a stub)
      fill([kx - 4, KNOB_Y - 3, kx + 4, KNOB_Y + 3], disc(kx, KNOB_Y, 3), (x, y) => (y < KNOB_Y ? CHROME[4] : CHROME[2]));
      const v = STATE.toggle[label], up = v > 0.5 ? -1 : 1;
      if (v > 0 && v < 1) { for (const dx of [-1, 0]) { set(kx + dx, KNOB_Y - 1, CHROME[6]); set(kx + dx, KNOB_Y, CHROME[5]); } return; }
      for (let k = 0; k <= 4; k++) for (const dx of [-1, 0]) set(kx + dx, KNOB_Y - 1 + (up < 0 ? -k : k + 1), dx < 0 ? CHROME[6] : k === 4 ? CHROME[5] : CHROME[up < 0 ? 5 : 3]);
    });
    text(label, Math.round(kx - textW(label) / 2), KNOB_Y - 11, INK);
  }
  for (const [label, kx, , lamp] of SWITCHES) if (lamp) jewel(kx + 5, KNOB_Y - 3, lamp, 2, label.toLowerCase()); // the kit's lamp beside each of its three switches
  part(() => { // the throttle quadrant: the gear lever's four notches (the kit's 0 S C F) on an ivory plate, a red mark at the one in use
    const qx = 166, qy = 241;
    fill([qx, qy, qx + 21, qy + 8], inBox(qx + 10.5, qy + 4, 10.5, 4, 1.5), (x, y) => (y < qy + 2 ? IVORY[6] : IVORY[5]));
    ["0", "S", "C", "F"].forEach((t, i) => text(t, qx + 2 + i * 5, qy + 2, i === STATE.gear ? RED[3] : INK));
  });
  part(() => { // the ignition switch, the key in it, and a cherry red fob hanging off the key
    const { x: kx, y: ky } = KEY;
    fill([kx - 4, ky - 4, kx + 4, ky + 4], disc(kx, ky, 3.4), (x, y) => (y < ky ? CHROME[5] : CHROME[3]));
    if (STATE.key === 1) for (let y = ky - 2; y <= ky + 2; y++) for (let x = kx - 1; x <= kx; x++) set(x, y, y < ky ? CHROME[6] : CHROME[4]); // the key's bow, edge on: turned to ON
    else if (STATE.key) for (let k = -2; k <= 2; k++) { set(kx + k - 1, ky - k - 1, CHROME[6]); set(kx + k, ky - k - 1, CHROME[4]); set(kx + k, ky - k, CHROME[4]); } // turning
    else for (let x = kx - 3; x <= kx + 2; x++) for (let y = ky - 1; y <= ky; y++) set(x, y, y < ky ? CHROME[6] : CHROME[4]); // off: the bow lies flat
    set(kx - 1, ky + 3, CHROME[2]); set(kx, ky + 4, CHROME[4]); set(kx, ky + 5, CHROME[2]); set(kx + 1, ky + 6, CHROME[4]); // the chain
    for (let y = ky + 7; y <= ky + 13; y++) for (let x = kx - 1; x <= kx + 3; x++) {
      if ((y === ky + 7 || y === ky + 13) && (x === kx - 1 || x === kx + 3)) continue; // clipped corners
      set(x, y, x === kx - 1 || y === ky + 7 ? RED[4] : x === kx + 3 || y === ky + 13 ? RED[2] : RED[3]);
    }
    set(kx + 1, ky + 8, INK); // the hole the chain goes through
  });
  return B;
}

// ---------- the column shifter: a chrome lever off the steering column, an ivory ball on its end, behind the wheel ----------
const SHIFT = { from: [150, 240], to: [194, 203], r: 4.6, step: 0.13 }; // to: the ball at S; step: radians from notch to notch
function shifter() {
  B = blank(); seed = 141;
  part(() => {
    const [ax, ay] = SHIFT.from, r = SHIFT.r, k = STATE.shift - 1, R0 = Math.hypot(SHIFT.to[0] - ax, SHIFT.to[1] - ay), a0 = Math.atan2(SHIFT.to[1] - ay, SHIFT.to[0] - ax);
    const [bx, by] = k ? [ax + Math.cos(a0 + k * SHIFT.step) * R0, ay + Math.sin(a0 + k * SHIFT.step) * R0] : SHIFT.to; // a notch a step round the column
    for (let t = 0; t <= 1; t += 0.01) { const x = ax + (bx - ax) * t, y = ay + (by - ay) * t; set(x, y - 1, CHROME[6]); set(x, y, CHROME[4]); set(x, y + 1, CHROME[2]); }
    fill([bx - r - 1, by - r - 1, bx + r + 1, by + r + 1], disc(bx, by, r), (x, y) => { const dx = (x + 0.5 - bx) / r, dy = (y + 0.5 - by) / r; return tone(IVORY, 0.62 + lit(dx, dy) * 0.45, x, y); });
    set(bx - 2, by - 2, IVORY[6]);
  }, { shadow: 2 });
  return B;
}

// ================= the kit's own functions, in the car's dress (owner: what the other cockpits have, fitted to this car) =================
// a small toggle: a chrome nut and a bat lever, up for on, down for off
function toggle(kx, ky, on) {
  fill([kx - 3, ky - 2, kx + 3, ky + 2], disc(kx, ky, 2.4), (x, y) => (y < ky ? CHROME[4] : CHROME[2]));
  for (let k = 0; k <= 3; k++) for (const dx of [-1, 0]) set(kx + dx, ky - 1 + (on ? -k : k + 1), dx < 0 ? CHROME[6] : CHROME[on ? 5 : 3]);
}
// a jewel lamp: a glass bead in a chrome seat, dark until the game lights it (STATE.lamp[id]: 1 lit, 2 amber)
const JEWEL = { r: [[42, 10, 8], [110, 26, 22]], a: [[42, 28, 6], [116, 80, 20]], g: [[15, 36, 20], [30, 96, 48]], b: [[10, 20, 48], [36, 66, 130]] };
const JEWEL_LIT = { r: [[226, 48, 36], [255, 178, 160]], a: [[240, 160, 36], [255, 232, 170]], g: [[64, 212, 100], [210, 255, 220]], b: [[70, 140, 240], [200, 226, 255]] };
function jewel(x, y, col, n = 3, id) {
  const lit = (id && STATE.lamp[id]) || 0, J = lit ? JEWEL_LIT[lit === 2 ? "a" : col] : JEWEL[col];
  for (let j = -1; j <= n; j++) for (let i = -1; i <= n; i++) if (!((i === -1 || i === n) && (j === -1 || j === n))) set(x + i, y + j, i === -1 || j === -1 ? CHROME[5] : i === n || j === n ? CHROME[2] : J[0]);
  set(x, y, J[1]);
}
// a steel plate with a chrome edge, like the instrument panel
function plate(x0, y0, x1, y1, r) {
  const sd = sdBox((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, r);
  fill([x0, y0, x1, y1], (x, y) => sd(x, y) <= 0, (x, y) => { const e = -sd(x + 0.5, y + 0.5); return e < 1.5 ? (y < (y0 + y1) / 2 ? CHROME[5] : CHROME[2]) : y < y0 + 4 ? STEEL[5] : STEEL[4]; });
}

// ---------- the tell-tales: the kit's eight cautions in an overhead bar on the roof, between the visors (owner's pick) ----------
const CAUTIONS = [["FIRE", "BREACH", "HULL", "AIR"], ["ENGINE", "WEAPONS", "POLICE", "LOCK"]]; // the kit's own words and order
const CAUTION = { x: 181, y: 3, cols: [24, 28, 24, 16], pad: 8 }; // its ends run on under the visors (owner); the words stay clear of them
const TILE = [[[42, 38, 34], [30, 26, 21], [22, 19, 15], [118, 106, 90]], [[255, 206, 110], [240, 164, 48], [214, 132, 28], [70, 36, 6]], [[255, 140, 120], [222, 58, 44], [176, 30, 24], [60, 8, 6]]]; // unlit, amber, red: top row, upper, lower, the word
function caution() {
  B = blank(); seed = 171;
  const total = CAUTION.cols.reduce((a, b) => a + b + 1, -1), x0 = CAUTION.x, y0 = CAUTION.y, x1 = x0 + total + CAUTION.pad * 2, y1 = y0 + 22;
  part(() => {
    const sd = sdBox((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2, 3);
    fill([x0, y0, x1, y1], (x, y) => sd(x, y) <= 0, (x, y) => { const e = -sd(x + 0.5, y + 0.5); return e < 1.5 ? (y < (y0 + y1) / 2 ? CHROME[5] : CHROME[2]) : [16, 14, 13]; });
    CAUTIONS.forEach((row, j) => { let tx = x0 + CAUTION.pad; row.forEach((t, i) => { // dark glass tiles, the word unlit on each; lit amber or red
      const w = CAUTION.cols[i], ty = y0 + 2 + j * 9, T = TILE[STATE.caution[t] || 0];
      for (let b = 0; b < 8; b++) for (let a = 0; a < w; a++) if (sd(tx + a + 0.5, ty + b + 0.5) < -1.5) set(tx + a, ty + b, b === 0 ? T[0] : b < 4 ? T[1] : T[2]);
      text(t, tx + Math.round((w - textW(t)) / 2), ty + 2, T[3]);
      tx += w + 1; }); });
  });
  return B;
}

// ---------- the pillar scopes: two round tubes clamped to the A-pillars, as a gauge pod is: target on the left, the car herself on the right ----------
const SCOPE = { x: 57, y: 158, r: 14 }; // owner: further down the pillar, and no name plates
function scopes() {
  B = blank(); seed = 191;
  for (const flip of [false, true]) {
    const cx = flip ? 2 * CX - SCOPE.x : SCOPE.x, cy = SCOPE.y, r = SCOPE.r;
    part(() => { // the clamp round the pillar
      fill([cx - 12, cy - 5, cx + 12, cy + 5], rot(cx, cy, flip ? -0.39 : 0.39, inBox(cx, cy, 12, 4, 2)), (x, y) => (y < cy ? CHROME[5] : CHROME[3]));
    });
    part(() => {
      ring(cx, cy, r - 3, r + 0.4, CHROME);
      fill([cx - r, cy - r, cx + r, cy + r], disc(cx, cy, r - 3), (x, y) => (STATE.screens !== true ? (STATE.screens ? MARK : UNLIT) : Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r - 4.5 ? PHOS[0] : (x + y) % 9 === 0 ? PHOS[1] : [5, 12, 6]));
      const P = (x, y, c = PHOS[3]) => set(cx + x, cy + y, c);
      if (STATE.screens !== true) { /* a dark tube */ } else if (!flip) { // target: a wire ship in the brackets, a range bar under it
        for (const [bx, by] of [[-7, -6], [7, -6], [-7, 5], [7, 5]]) { P(bx, by, PHOS[2]); P(bx - Math.sign(bx), by, PHOS[2]); P(bx, by - Math.sign(by), PHOS[2]); }
        for (let k = 0; k <= 4; k++) { P(-k, -3 + k); P(k, -3 + k); } for (let k = -4; k <= 4; k++) P(k, 2, PHOS[2]); P(0, -4, PHOS[4]);
        for (let k = -5; k <= 1; k++) P(k, 7, PHOS[2]);
      } else { // the car from above: body, hood, cabin, the four corners where the game marks damage
        for (let y = -8; y <= 8; y++) for (let x = -4; x <= 4; x++) { const edge = Math.abs(x) === 4 || Math.abs(y) === 8; if (edge && !(Math.abs(x) === 4 && Math.abs(y) === 8)) P(x, y, PHOS[2]); }
        for (let x = -3; x <= 3; x++) { P(x, -2, PHOS[2]); P(x, 4, PHOS[2]); } P(0, -5, PHOS[3]); P(0, -6, PHOS[3]);
        for (const [x, y] of [[-6, -5], [6, -5], [-6, 5], [6, 5]]) { P(x, y); P(x, y + 1); }
      }
      for (let k = 0; k < 5; k++) set(cx - 7 + k, cy - 8 + k, [140, 160, 150]); // the kit's glare streak on the tube
    }, { shadow: 2 });
  }
  return B;
}

// ---------- the weapons set: where the '51 has its radio. A slot window and three ready lamps, the selector knob, the guarded arm switch ----------
const WEAPONS = { x0: 367, x1: 405, y0: 222, y1: 272 };
const SELECTOR = [[[5, -4], [4, -3]], [[6, -1], [5, -1]], [[6, 2], [5, 1]], [[4, 5], [3, 4]]]; // the pointer's two pixels at GUN, BEAM, MSL, ALL
function weapons() {
  B = blank(); seed = 201;
  const { x0, x1, y0, y1 } = WEAPONS;
  part(() => {
    plate(x0, y0, x1, y1, 5);
    for (let y = y0 + 4; y <= y0 + 9; y++) for (let x = x0 + 4; x <= x0 + 22; x++) set(x, y, y === y0 + 4 || x === x0 + 4 ? INK : STATE.screens === "mask" ? MARK : PHOS[x % 6 === 0 ? 1 : 0]); // the slot window
    ["gun", "beam", "msl"].forEach((id, i) => jewel(x0 + 26 + i * 4, y0 + 5, "g", 2, id)); // gun, beam, missile ready
    const kx = x0 + 9, ky = y0 + 25; // the selector, a radio knob
    ring(kx, ky, 2.5, 6, CHROME); fill([kx - 3, ky - 3, kx + 3, ky + 3], disc(kx, ky, 2.5), (x, y) => (x + y < kx + ky ? IVORY[6] : IVORY[4]));
    for (const [dx, dy] of SELECTOR[STATE.selector]) set(kx + dx, ky + dy, RED[3]); // its pointer, at GUN (BEAM, MSL, ALL round from it)
    ["GUN", "BEAM", "MSL", "ALL"].forEach((t, i) => text(t, x0 + 19, y0 + 14 + i * 6, INK));
    const ay = y1 - 8; // the arm switch under a red guard, its lamp, its name
    if (STATE.arm > 0 && STATE.arm < 1) { set(x0 + 7, ay, CHROME[6]); set(x0 + 8, ay, CHROME[5]); fill([x0 + 5, ay - 1, x0 + 11, ay + 3], disc(x0 + 8, ay + 1, 2.4), (x, y) => (y < ay + 1 ? CHROME[4] : CHROME[2])); } // on its way
    else toggle(x0 + 8, ay + 1, STATE.arm === 1);
    if (!STATE.armGuard) for (let y = ay - 5; y <= ay - 2; y++) for (let x = x0 + 4; x <= x0 + 12; x++) set(x, y, y === ay - 5 ? RED[4] : x === x0 + 4 ? RED[4] : RED[y === ay - 2 ? 2 : 3]); // the guard, down over it
    else { const top = STATE.armGuard < 1 ? ay - 8 : ay - 10; for (let y = top; y <= top + (STATE.armGuard < 1 ? 2 : 1); y++) for (let x = x0 + 4; x <= x0 + 12; x++) set(x, y, y === top ? RED[4] : RED[2]); // lifted: edge on, above the switch
      for (let y = top + 2; y <= ay - 5; y++) { set(x0 + 4, y, CHROME[3]); set(x0 + 12, y, CHROME[3]); } } // its hinge arms
    jewel(x0 + 16, ay - 1, "r", 3, "arm"); text("ARM", x0 + 23, ay - 2, INK);
    set(x1 - 4, y1 - 4, CHROME[6]); set(x0 + 3, y1 - 4, CHROME[6]);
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

const PIECES = ["backdrop", "fenders", "hood", "mirrors", "wipers", "frame", "scopes", "dash", "weapons", "controls", "pod", "gauges", "screen", "caution", "visors", "mirror", "shifter", "wheel"]; // back to front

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
  const L = { backdrop: await backdrop(), hood: hood(), mirrors: mirrors(), wipers: wipers(), fenders: fenders(), frame: frame(true), frame_off: frame(false), dash: dash(), controls: controls(), pod: pod(), gauges: gauges(), screen: screen(), visors: visors(), mirror: mirror(), caution: caution(), scopes: scopes(), weapons: weapons(), shifter: shifter(), wheel: wheel() };
  const boxes = {};
  for (const [name, b] of Object.entries(L)) {
    fs.writeFileSync(path.join(dir, name + ".png"), toCanvas(b).toBuffer("image/png"));
    fs.writeFileSync(path.join(big, name + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    b.forEach((p, i) => { if (p) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } });
    boxes[name] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  const meaning = { caution: "the eight cautions (fire, breach, hull, air, engine, weapons, police, lock) overhead, between the visors", scopes: "pillar tubes: target (left), own ship (right)", weapons: "weapons window and ready lamps, selector (gun, beam, msl, all), guarded arm switch", wipers: "wiper arms parked at the foot of the windshield (outside the glass)", controls: "power and wiper toggles, lamp knob, ignition key, pause, refit and repair toggles with lamps, throttle notches (0 S C F)", shifter: "column gear lever", hood: "hood panel, rocket ornament (seen through the glass)", fenders: "the body and the fender tubes either side, tapering under the door glass (under the hood)", mirrors: "side mirrors out on each door (seen through the glass)", pod: "navigation compass in a hooded dial before the driver", gauges: "engine, fuel, cooling, power readings", screen: "scanner, LONG and SHORT range keys, the mining lamp", wheel: "steering", mirror: "rear view", visors: "sun visors", dash: "door cards, dash, steel instrument panel", frame: "roof, A-pillars, beltline trim", backdrop: "outside the glass" };
  fs.writeFileSync(path.join(dir, "pieces.json"), JSON.stringify({ size: [W, H], order: PIECES, boxes, meaning }, null, 1) + "\n");
  const full = PIECES.slice(1).reduce((a, n) => over(a, L[n]), L.backdrop);
  fs.writeFileSync(path.join(dir, "car.png"), toCanvas(full).toBuffer("image/png"));
  fs.writeFileSync(path.join(big, "car.png"), toCanvas(full, SCALE).toBuffer("image/png"));
  const Pp = paper(), mods = ["scopes", "dash", "weapons", "controls", "pod", "gauges", "screen", "caution", "visors", "mirror", "shifter", "wheel"];
  const glassEdge = edges(L.frame.map((p) => (p && (p.length < 4 || p[3] > 200) ? null : [0, 0, 0])));
  const stages = [
    ["1-points", over(Pp, dots())],
    ["2-rough", [glassEdge, edges(L.dash), edges(L.gauges)].reduce(over, over(Pp, dots()))],
    ["3-frame", over(Pp, L.frame)],
    ["4-dash", over(over(Pp, L.frame), L.dash)],
    ["5-cutouts", mods.reduce((a, n) => over(a, L[n]), over(over(over(over(over(Pp, L.fenders), L.hood), L.mirrors), L.wipers), L.frame))],
    ["6-final", full],
  ];
  for (const [n, b] of stages) fs.writeFileSync(path.join(big, "stage-" + n + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
  const sheet = createCanvas(W * 3 * 2 + 4 * 8, H * 2 * 2 + 3 * 8), sx = sheet.getContext("2d");
  sx.fillStyle = "#101214"; sx.fillRect(0, 0, sheet.width, sheet.height); sx.imageSmoothingEnabled = false;
  stages.forEach(([, b], i) => sx.drawImage(toCanvas(b, 2), 8 + (i % 3) * (W * 2 + 8), 8 + ((i / 3) | 0) * (H * 2 + 8)));
  fs.writeFileSync(path.join(dir, "stages.png"), sheet.toBuffer("image/png"));
  const DRAW = { scopes, weapons, controls, pod, gauges, screen, caution, visors, shifter, wheel, wipers };
  require("./car-live.cjs").write(L, field.map((f) => (f.d < 0 ? 1 : 0)), path.join(dir, "engine"),
    { STATE, MARK, CAUTIONS, SWITCHES, KNOB_Y, KEY, WEAPONS, SHIFT, WHEEL, VISORS, SCREEN, WIPERS, render: (n) => DRAW[n]() }); // the car as the engine's cockpit
  console.log("car pieces:", Object.keys(L).join(", "), "->", dir);
}

if (require.main === module) {
  if (process.argv[2] === "--mask") writeMask();
  else main(process.argv[2] || "out").catch((e) => { console.error(e); process.exit(1); });
}
module.exports = { PIECES, W, H, CX, SHIELD, DOOR, DOORS, PANEL, GAUGES, GAUGE_R, SCREEN, WHEEL, MIRROR, VISORS, POD, SCOPE, WEAPONS, SWITCHES, KNOB_Y, KEY, SHIFT, CAUTION, CAUTIONS, WIPERS, SIDE_MIRROR, STATE };
