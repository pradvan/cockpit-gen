// The retro space car: a 1950s/60s classic car cockpit, drawn in pieces.
// Same method as the four ships: a window mask drawn by code, turned into a distance field by prep.py, the frame
// painted by cockpits.cjs's painter, then every module drawn as its own transparent 400x300 layer
// (fixed palettes, ordered dither, light from the top left, outlines and cast shadows, whole pixels only).
//   node car.cjs --mask                 masks/car_glass.png (the window shapes)
//   python prep.py <out> && node car.cjs <out>   layers into <out>/car/ (400x300 and 4x), stage pictures, sheet
// Palette: seafoam turquoise painted trim, ivory, chrome, a brushed steel instrument panel, cherry red accents.
const { createCanvas } = require("canvas");
const fs = require("fs"), path = require("path");

const W = 400, H = 300, SCALE = 4;
const LV = [-0.55, -0.83]; // light from the top left
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const R = (a) => a.map(hex);

// ---------- palette ----------
const SEA = R(["#061416", "#0c2a2c", "#164644", "#23665f", "#3a8a7e", "#62b0a0", "#9ad6c4", "#d4f2e6"]); // seafoam paint
const IVORY = R(["#2a2218", "#4a3e2c", "#7a6a50", "#a8987a", "#cec0a0", "#e8dcc0", "#f8f0dc"]);
const CHROME = R(["#0e1014", "#262a32", "#4a505c", "#7c8490", "#aab2bc", "#d6dce2", "#ffffff"]);
const STEEL = R(["#1c1e22", "#2e3136", "#43474e", "#5a5f66", "#71767e", "#898e95", "#a4a8ae", "#c2c5c9"]); // brushed panel
const RED = R(["#2a0606", "#5a0c0e", "#8e1418", "#c42024", "#e8483e", "#ff8a78"]);
const AMBER = R(["#3a1c02", "#7a4006", "#c47a10", "#f0b030", "#ffe08a"]);
const INK = [8, 10, 12];
const SHADOW = [0, 0, 0, 110];
const CAR = { // the frame: seafoam pillars and roof, chrome window trim, chrome dot rivets along the pillars
  file: "car", seed: 1957, dashY: 9999, mainR: 8, sideR: 6, smallPanes: true,
  H: ["#04100f", "#0a201f", "#123230", "#1a4642", "#235a54", "#2e7068", "#3c887e"],
  FR: ["#0e1014", "#262a32", "#4a505c", "#7c8490", "#aab2bc", "#d6dce2", "#ffffff"],
  S: ["#0e1014", "#262a32", "#4a505c", "#7c8490", "#aab2bc", "#d6dce2", "#ffffff"],
};

// ---------- pixels ----------
let B, seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const blank = () => new Array(W * H).fill(null);
const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) B[y * W + x] = c; };
const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? B[y * W + x] : null);
const dith = (t, x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16 < t;
const ramp = (r, t, x, y) => {
  t = Math.max(0, Math.min(1, t)) * (r.length - 1);
  const b = Math.floor(t);
  return r[Math.min(r.length - 1, b + (dith(t - b, x, y) ? 1 : 0))];
};
function fill(box, inside, shade) {
  const [x0, y0, x1, y1] = box;
  for (let y = Math.max(0, y0 | 0); y <= Math.min(H - 1, y1); y++)
    for (let x = Math.max(0, x0 | 0); x <= Math.min(W - 1, x1); x++) if (inside(x + 0.5, y + 0.5)) set(x, y, shade(x, y));
}
// a part: drawn on its own, then outlined and given a dithered cast shadow down and right, then laid on the layer
function part(fn, { outline = true, shadow = 2 } = {}) {
  const keep = B; B = blank(); fn(); const P = B; B = keep;
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? P[y * W + x] : null);
  if (shadow) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!P[y * W + x] && at(x - shadow, y - shadow) && (x + y) % 2 && !B[y * W + x]) B[y * W + x] = SHADOW;
  if (outline) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    if (!P[y * W + x] && (at(x + 1, y) || at(x - 1, y) || at(x, y + 1) || at(x, y - 1))) B[y * W + x] = INK;
  for (let i = 0; i < W * H; i++) if (P[i]) B[i] = P[i];
}
const lit = (nx, ny) => -(nx * LV[0] + ny * LV[1]);
const rbox = (cx, cy, hw, hh, r) => (x, y) => { // rounded box test
  const qx = Math.abs(x - cx) - hw + r, qy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r <= 0;
};
const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
function inPoly(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
// a domed round thing (knob, hub, lamp): shaded by its normal
const dome = (cx, cy, r, ramp_, bias = 0.5) => (x, y) => {
  const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r;
  return ramp(ramp_, bias + lit(nx, ny) * 0.45, x, y);
};
// a chrome ring between r0 and r1: a rolled tube lit from the top left
function ring(cx, cy, r0, r1, C = CHROME) {
  fill([cx - r1 - 1, cy - r1 - 1, cx + r1 + 1, cy + r1 + 1], (x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; }, (x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy) || 1, u = ((d - r0) / (r1 - r0)) * 2 - 1;
    return ramp(C, 0.5 + lit(dx / d, dy / d) * u * 0.5 + (1 - Math.abs(u)) * 0.12, x, y);
  });
}

// ---------- the window mask (drawn from the graph paper sketch) ----------
// Windshield: wide, bowed top and bottom, wider at the bottom. Side windows past the A-pillars.
const SHIELD = { top: 30, bow: 7, bottom: 170, tl: 98, tr: 302, bl: 70, br: 330 };
function shieldPath(ctx) {
  const s = SHIELD, r = 14;
  ctx.moveTo(s.tl + r, s.top);
  ctx.quadraticCurveTo(200, s.top - s.bow * 2, s.tr - r, s.top);
  ctx.quadraticCurveTo(s.tr, s.top, s.tr + 2, s.top + r);
  ctx.lineTo(s.br, s.bottom - r);
  ctx.quadraticCurveTo(s.br + 1, s.bottom, s.br - r, s.bottom + 1);
  ctx.quadraticCurveTo(200, s.bottom + 5, s.bl + r, s.bottom + 1);
  ctx.quadraticCurveTo(s.bl - 1, s.bottom, s.bl, s.bottom - r);
  ctx.lineTo(s.tl - 2, s.top + r);
  ctx.quadraticCurveTo(s.tl, s.top, s.tl + r, s.top);
}
function sidePath(ctx, flip) {
  const P = [[6, 56], [62, 42], [40, 172], [6, 180]].map(([x, y]) => [flip ? W - x : x, y]);
  ctx.moveTo((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
  for (let i = 1; i <= 4; i++) { const a = P[i % 4], b = P[(i + 1) % 4]; ctx.arcTo(a[0], a[1], b[0], b[1], 9); }
  ctx.closePath();
}
function writeMask() {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff";
  x.beginPath(); shieldPath(x); x.fill();
  x.beginPath(); sidePath(x, false); x.fill();
  x.beginPath(); sidePath(x, true); x.fill();
  const d = x.getImageData(0, 0, W, H).data, o = createCanvas(W, H), ox = o.getContext("2d"), od = ox.createImageData(W, H);
  for (let i = 0; i < W * H; i++) { const v = d[i * 4] > 127 ? 255 : 0; od.data[i * 4] = od.data[i * 4 + 1] = od.data[i * 4 + 2] = v; od.data[i * 4 + 3] = 255; }
  ox.putImageData(od, 0, 0);
  fs.mkdirSync(path.join(__dirname, "masks"), { recursive: true });
  fs.writeFileSync(path.join(__dirname, "masks", "car_glass.png"), o.toBuffer("image/png"));
  console.log("masks/car_glass.png");
}

// ---------- the pieces ----------
const VP = [200, 112]; // the vanishing point: the first dot on the paper
const dashTop = (x) => 172 + Math.round(((x - 200) / 200) ** 2 * 14);
const WHEEL = { x: 152, y: 254, r: 44, t: 4 };

function backdrop() { // what is out there: a space highway running to the vanishing point, a ringed planet
  B = blank(); seed = 31;
  const SKY = R(["#03030a", "#070818", "#0c0d26", "#141436", "#1e1a48", "#2c2058", "#3c2864"]);
  fill([0, 0, W - 1, H - 1], () => true, (x, y) => ramp(SKY, 0.15 + Math.max(0, 1 - Math.abs(y - VP[1]) / 120) * 0.7 - Math.abs(x - 200) / 1400, x, y));
  for (let k = 0; k < 240; k++) {
    const x = rnd() * W | 0, y = rnd() * H | 0, b = rnd();
    set(x, y, b > 0.92 ? [255, 255, 255] : b > 0.6 ? [190, 200, 230] : [110, 116, 150]);
    if (b > 0.97) { set(x + 1, y, [150, 160, 200]); set(x - 1, y, [150, 160, 200]); set(x, y + 1, [150, 160, 200]); set(x, y - 1, [150, 160, 200]); }
  }
  // ringed planet, top right
  const P = { x: 270, y: 66, r: 26 }, BAND = R(["#2a1206", "#5a2a10", "#8e4a1c", "#c47a34", "#e8aa5c", "#fcd898"]);
  const ringAt = (x, y, front) => { const dx = (x - P.x) / 52, dy = (y - P.y + (x - P.x) * 0.18) / 9; const d = Math.hypot(dx, dy); return d > 0.62 && d < 1 && (front ? y > P.y - (x - P.x) * 0.18 : true); };
  fill([P.x - 54, P.y - 30, P.x + 54, P.y + 30], (x, y) => ringAt(x, y, false), (x, y) => ramp(IVORY, 0.35 + (x - P.x + 52) / 260, x, y));
  fill([P.x - P.r, P.y - P.r, P.x + P.r, P.y + P.r], disc(P.x, P.y, P.r), (x, y) => {
    const nx = (x - P.x) / P.r, ny = (y - P.y) / P.r, band = Math.sin((y - P.y + nx * 4) * 0.55) * 0.12;
    return ramp(BAND, 0.42 + lit(nx, ny) * 0.5 + band, x, y);
  });
  fill([P.x - 54, P.y - 30, P.x + 54, P.y + 30], (x, y) => ringAt(x, y, true), (x, y) => ramp(IVORY, 0.4 + (x - P.x + 52) / 240, x, y));
  // the highway: beacons on two rails and a dashed centre line, all running to the vanishing point
  for (let i = 0; i < 26; i++) {
    const t = (i + 0.5) / 26, z = t * t, s = Math.max(1, Math.round(z * 5));
    for (const [ex, col] of [[-260, AMBER], [260, R(["#06303a", "#0c6a7a", "#30b8c8", "#8ef0f8", "#e8ffff"])]]) {
      const x = VP[0] + ex * z, y = VP[1] + (H + 40 - VP[1]) * z;
      fill([x - s, y - s, x + s, y + s], disc(x, y, s), (px, py) => dome(x, y, s, col, 0.65)(px, py));
    }
    if (i % 2 === 0) { const x = VP[0], y = VP[1] + (H + 40 - VP[1]) * z; fill([x - s, y, x + s, y + s * 2], () => true, (px, py) => ramp(IVORY, 0.4 + z * 0.4, px, py)); }
  }
  // tail lights of a car far ahead
  set(VP[0] - 3, VP[1] + 4, RED[4]); set(VP[0] + 3, VP[1] + 4, RED[4]); set(VP[0] - 3, VP[1] + 3, RED[2]); set(VP[0] + 3, VP[1] + 3, RED[2]);
  return B;
}

function dash() { // the dashboard: seafoam painted top, chrome strip, a brushed steel instrument panel, glovebox
  B = blank(); seed = 41;
  part(() => {
    for (let x = 0; x < W; x++) {
      const top = dashTop(x);
      for (let y = top; y < H; y++) {
        const k = y - top;
        if (k < 12) set(x, y, k === 0 ? SEA[7] : ramp(SEA, 0.82 - k / 16, x, y)); // painted top, tilted to the light
        else if (k < 15) set(x, y, [CHROME[6], CHROME[4], CHROME[1]][k - 12]); // chrome strip
        else { // brushed steel: horizontal grain, darker down the face
          const grain = Math.sin(y * 2.7 + Math.sin(x * 0.07 + y) * 1.4) * 0.07 + ((x * 7 + y * 13) % 17 === 0 ? 0.08 : 0);
          set(x, y, ramp(STEEL, 0.78 - (k - 15) / 150 + grain, x, y));
        }
      }
    }
    // a second chrome strip low on the panel, and engine-turned swirls on the steel (a period touch)
    for (let x = 0; x < W; x++) { const y = dashTop(x) + 98; set(x, y, CHROME[5]); set(x, y + 1, CHROME[2]); }
    // engine-turned steel under the strip: rows of overlapping polished circles, each with a circular sheen
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (y < dashTop(x) + 101) continue;
      let best = null;
      for (let row = -1; row <= 1; row++) for (let col = -1; col <= 1; col++) {
        const r0 = Math.floor((y - 4) / 7) + row, c0 = Math.floor(x / 8) + col;
        const cx = c0 * 8 + (r0 % 2 ? 4 : 0), cy = r0 * 7 + 4;
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 36 && (!best || r0 * 1000 + c0 > best.k)) best = { k: r0 * 1000 + c0, cx, cy };
      }
      if (!best) continue;
      const a = Math.atan2(y - best.cy, x - best.cx);
      set(x, y, ramp(STEEL, 0.5 + Math.cos(2 * a - 0.9) * 0.28 - (y - dashTop(x) - 101) / 160, x, y));
    }
    // speaker grille in the middle of the painted top
    for (let x = 178; x < 222; x += 3) for (let k = 3; k < 9; k++) set(x + Math.round((x - 200) * k / 60), dashTop(x) + k, SEA[1]);
  }, { shadow: 0, outline: false });
  for (let x = 0; x < W; x++) set(x, dashTop(x) - 1, INK);
  // glovebox: a panel seam with a chrome push button
  part(() => {
    const g = rbox(344, 250, 34, 17, 5);
    fill([306, 230, 382, 270], (x, y) => g(x, y) && !rbox(344, 250, 32, 15, 4)(x, y), (x, y) => (y < 250 ? STEEL[1] : STEEL[6]));
    fill([334, 236, 354, 242], rbox(344, 239, 9, 3, 2), (x, y) => ramp(CHROME, 0.75 - (y - 236) / 8, x, y));
    fill([341, 242, 347, 246], disc(344, 244, 2.5), dome(344, 244, 2.5, CHROME));
  }, { shadow: 0 });
  return B;
}

function cluster() { // the binnacle: a hooded steel pod with two big gauges and a row of lamps
  B = blank(); seed = 51;
  const cx = 152, GY = 192, hood = (x, y) => ((x - cx) / 48) ** 2 + ((y - GY) / 32) ** 2 <= 1 && y <= GY + 18;
  part(() => {
    fill([cx - 50, GY - 34, cx + 50, GY + 18], hood, (x, y) => ramp(SEA, 0.72 - (y - GY + 32) / 70 + lit((x - cx) / 48, -0.6) * 0.2, x, y));
    const face = (x, y) => ((x - cx) / 42) ** 2 + ((y - GY - 4) / 24) ** 2 <= 1 && y <= GY + 18;
    fill([cx - 44, GY - 22, cx + 44, GY + 18], face, (x, y) => ramp(STEEL, 0.32 + (y - GY + 20) / 90, x, y)); // shaded recess under the hood
  });
  for (const [gx, label] of [[cx - 19, 0], [cx + 19, 1]]) part(() => {
    const gy = GY, r = 14;
    ring(gx, gy, r - 2.5, r);
    fill([gx - r, gy - r, gx + r, gy + r], disc(gx, gy, r - 2.5), (x, y) => ramp(IVORY, 0.78 - (y - gy + r) / 60, x, y)); // ivory face
    for (let k = 0; k <= 8; k++) { // ticks over a 240 degree sweep
      const a = Math.PI * (0.83 + (k / 8) * 1.33), r0 = k % 2 ? r - 5 : r - 6.5;
      for (let d = r0; d < r - 3; d += 0.5) set(gx + Math.cos(a) * d, gy + Math.sin(a) * d, k >= 7 ? RED[3] : INK);
    }
    const a = Math.PI * (label ? 1.55 : 1.9); // needles at rest, at different readings
    for (let d = -2; d < r - 4; d += 0.4) set(gx + Math.cos(a) * d, gy + Math.sin(a) * d, RED[3]);
    fill([gx - 2, gy - 2, gx + 2, gy + 2], disc(gx, gy, 1.8), dome(gx, gy, 1.8, CHROME));
  }, { shadow: 1 });
  part(() => { // warning lamps between and under the gauges
    for (const [lx, col] of [[cx - 4, AMBER], [cx + 4, R(["#02200a", "#0a5a20", "#20a040", "#70e890", "#d0ffe0"])]]) fill([lx - 2, GY + 10, lx + 2, GY + 14], disc(lx, GY + 12, 2), dome(lx, GY + 12, 2, col, 0.55));
  }, { shadow: 0 });
  return B;
}

function consoleStack() { // centre: a chrome-framed radio with a green tube display, push buttons, two round dials
  B = blank(); seed = 61;
  part(() => {
    const box = rbox(246, 214, 32, 22, 4);
    fill([212, 190, 280, 238], box, (x, y) => ramp(STEEL, 0.62 - (y - 192) / 120 + ((x + y * 3) % 11 === 0 ? 0.06 : 0), x, y));
    fill([212, 190, 280, 238], (x, y) => box(x, y) && !rbox(246, 214, 30, 20, 3)(x, y), (x, y) => ramp(CHROME, 0.8 - (y - 190) / 70, x, y));
  });
  part(() => { // the tube display: a tuning scale and a glowing needle
    const G = R(["#020a04", "#04200c", "#0a3a18", "#1a6a30", "#40b060", "#a0ffb8"]);
    fill([222, 198, 270, 214], rbox(246, 206, 22, 7, 2), (x, y) => ramp(G, 0.22 + (y - 198) / 60, x, y));
    for (let x = 226; x < 268; x += 4) { set(x, 203, G[4]); if (x % 8 === 2) set(x, 204, G[4]); }
    for (let y = 200; y < 213; y++) set(254, y, G[5]);
    for (let x = 224; x < 268; x += 2) set(x, 199, G[3]);
  }, { shadow: 0 });
  part(() => { // five push buttons
    for (let k = 0; k < 5; k++) {
      const bx = 226 + k * 10;
      fill([bx - 4, 222, bx + 4, 230], rbox(bx, 226, 3.5, 3.5, 1.5), (x, y) => ramp(IVORY, 0.85 - (y - 222) / 12 - (x - bx + 4) / 40, x, y));
    }
  }, { shadow: 1 });
  for (const kx of [296, 318]) part(() => { // the two round dials from the sketch: chrome bezels, seafoam centres
    ring(kx, 214, 6, 9);
    fill([kx - 6, 208, kx + 6, 220], disc(kx, 214, 6), dome(kx, 214, 6, SEA, 0.45));
    for (let d = 0; d < 5; d++) set(kx + d * 0.6, 214 - d, IVORY[6]);
  }, { shadow: 2 });
  return B;
}

function visors() { // padded ivory sun visors at the top of the windshield, chrome hinges
  B = blank(); seed = 71;
  for (const [vx, flip] of [[136, false], [264, true]]) part(() => {
    const v = rbox(vx, 42, 36, 11, 5);
    fill([vx - 38, 30, vx + 38, 54], v, (x, y) => {
      const nyv = (y - 42) / 11;
      return ramp(IVORY, 0.62 - nyv * 0.25 + (Math.abs(y - 42) > 8 ? -0.2 : 0), x, y);
    });
    for (let x = vx - 32; x < vx + 32; x++) if (x % 3) { set(x, 34, IVORY[2]); set(x, 50, IVORY[2]); } // stitching
    const hx = flip ? vx - 34 : vx + 34; // hinge at the inner end, toward the mirror
    fill([hx - 3, 26, hx + 3, 34], rbox(hx, 30, 2.5, 4, 1), (x, y) => ramp(CHROME, 0.8 - (y - 26) / 12, x, y));
  }, { shadow: 2 });
  return B;
}

function mirror() { // the rear-view mirror on a chrome stalk; its glass shows the stars behind you
  B = blank(); seed = 81;
  part(() => {
    fill([197, 22, 203, 38], rbox(200, 30, 2, 8, 1), (x, y) => ramp(CHROME, 0.85 - (x - 197) / 8, x, y));
    const body = rbox(200, 46, 26, 9, 6);
    fill([172, 36, 228, 56], body, (x, y) => ramp(CHROME, 0.75 - (y - 36) / 26 + lit(0, (y - 46) / 9) * 0.1, x, y));
    fill([175, 39, 225, 53], rbox(200, 46, 23, 6, 4), (x, y) => {
      if (rnd() < 0.03) return [210, 220, 240];
      return ramp(R(["#04040c", "#0a0c1c", "#14183a", "#2a3060"]), 0.3 + (y - 39) / 30, x, y);
    });
    for (let k = 0; k < 8; k++) set(180 + k * 2 - Math.floor(k / 3), 40 + k, [255, 255, 255, 60]); // a glint across the glass
  }, { shadow: 2 });
  return B;
}

function wheel() { // a thin ivory wheel with a chrome horn ring, three chrome spokes and a red enamel badge
  B = blank(); seed = 91;
  const { x: cx, y: cy, r, t } = WHEEL;
  part(() => { // the column behind the hub, seafoam shroud
    fill([cx - 7, cy, cx + 7, H - 1], (x) => Math.abs(x - cx) <= 6, (x, y) => ramp(SEA, 0.55 + lit((x - cx) / 6, 0) * 0.4 - (y - cy) / 200, x, y));
  }, { shadow: 0 });
  part(() => {
    // spokes: left, right and down, chrome bars from hub to rim
    for (const a of [Math.PI, 0, Math.PI / 2]) {
      const ux = Math.cos(a), uy = Math.sin(a);
      fill([cx - r, cy - r, cx + r, cy + r], (x, y) => {
        const dx = x - cx, dy = y - cy, along = dx * ux + dy * uy, across = -dx * uy + dy * ux;
        return along > 6 && along < r - t && Math.abs(across) <= 2.5 + (along < 14 ? 1.2 : 0);
      }, (x, y) => { const across = -(x - cx) * uy + (y - cy) * ux; return ramp(CHROME, 0.6 + lit(-uy, ux) * (across / 3) * 0.5, x, y); });
    }
    ring(cx, cy, 26, 28.5); // horn ring
    ring(cx, cy, r - t * 2, r, IVORY); // the rim
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 14) { // finger grips under the rim
      const x = cx + Math.cos(a) * (r - t), y = cy + Math.sin(a) * (r - t);
      if (Math.sin(a) > 0.2) set(x, y + 1, IVORY[2]);
    }
    fill([cx - 11, cy - 11, cx + 11, cy + 11], disc(cx, cy, 10), dome(cx, cy, 10, CHROME)); // hub
    fill([cx - 6, cy - 6, cx + 6, cy + 6], disc(cx, cy, 5), dome(cx, cy, 5, RED, 0.55)); // badge
    set(cx - 2, cy - 2, RED[5]); set(cx, cy, IVORY[6]);
  }, { shadow: 3 });
  return B;
}

const PIECES = [ // back to front
  ["backdrop", backdrop], ["frame", null], ["dash", dash], ["cluster", cluster], ["console", consoleStack],
  ["visors", visors], ["mirror", mirror], ["wheel", wheel],
];

// ---------- output ----------
function toCanvas(b, scale = 1, base = null) {
  const c = createCanvas(W * scale, H * scale), ctx = c.getContext("2d"), img = ctx.createImageData(W * scale, H * scale);
  for (let y = 0; y < H * scale; y++) for (let x = 0; x < W * scale; x++) {
    const i = ((y / scale) | 0) * W + ((x / scale) | 0), p = b[i], o = (y * W * scale + x) * 4;
    if (p) { img.data[o] = p[0]; img.data[o + 1] = p[1]; img.data[o + 2] = p[2]; img.data[o + 3] = p.length > 3 ? p[3] : 255; }
  }
  ctx.putImageData(img, 0, 0); return c;
}
function over(a, b) { // b over a, whole pixels, alpha blend for the few translucent ones (glare, shadows)
  const o = a.slice();
  for (let i = 0; i < o.length; i++) {
    const p = b[i]; if (!p) continue;
    const al = p.length > 3 ? p[3] / 255 : 1, q = o[i];
    o[i] = al >= 1 || !q ? p : [0, 1, 2].map((k) => Math.round(q[k] * (1 - al) + p[k] * al)).concat(q.length > 3 ? [Math.max(q[3], p[3])] : []);
  }
  return o;
}
// the graph paper the sketch was drawn on, and pencil
const PAPER = [234, 233, 224], GRID = [176, 194, 214], GRID2 = [140, 164, 194], PENCIL = [64, 64, 72];
function paper() { const b = blank(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = x % 40 === 0 || y % 40 === 0 ? GRID2 : x % 8 === 0 || y % 8 === 0 ? GRID : PAPER; return b; }
function edges(layer, solid = true) { // pencil line round everything a layer covers
  const b = blank(), on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && layer[y * W + x] && (!solid || layer[y * W + x].length < 4 || layer[y * W + x][3] > 200);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y) && !(on(x + 1, y) && on(x - 1, y) && on(x, y + 1) && on(x, y - 1))) b[y * W + x] = PENCIL;
  return b;
}
function dots() { // the perspective points: the vanishing point and rows of dots along the windshield edges
  const b = blank(), dot = (x, y) => { for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) b[(y + c) * W + x + a] = PENCIL; };
  dot(VP[0], VP[1]);
  for (let x = SHIELD.tl; x <= SHIELD.tr; x += 17) { dot(x, SHIELD.top - Math.round(SHIELD.bow * (1 - ((x - 200) / 102) ** 2))); }
  for (let x = SHIELD.bl; x <= SHIELD.br; x += 20) dot(x, SHIELD.bottom + 2);
  for (const x of [6, 62, 40, W - 6, W - 62, W - 40]) dot(x, x === 6 || x === W - 6 ? 56 : x === 40 || x === W - 40 ? 172 : 42);
  return b;
}

function main(OUT) {
  const cp = require("./cockpits.cjs");
  CAR.fasten = cp.rivet; // chrome dot rivets: the dotted pillars of the sketch
  CAR.wear = (x, y) => { if (rnd() < 0.5) cp.set(x, y, CHROME[6]); else cp.set(x, y, CHROME[3]); }; // polish marks on the chrome
  const masks = JSON.parse(fs.readFileSync(path.join(OUT, "masks.json"), "utf8"));
  cp.use(CAR, masks.car);
  const dir = path.join(OUT, "car"), big = path.join(dir, "4x");
  fs.mkdirSync(big, { recursive: true });
  const layers = {};
  for (const [name, fn] of PIECES) {
    layers[name] = name === "frame" ? cp.draw(CAR, true).slice() : fn();
    if (name === "frame") layers.frame_off = cp.draw(CAR, false).slice();
  }
  const boxes = {};
  for (const [name, b] of Object.entries(layers)) {
    fs.writeFileSync(path.join(dir, name + ".png"), toCanvas(b).toBuffer("image/png"));
    fs.writeFileSync(path.join(big, name + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    b.forEach((p, i) => { if (p) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } });
    boxes[name] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  fs.writeFileSync(path.join(dir, "pieces.json"), JSON.stringify({ size: [W, H], order: PIECES.map((p) => p[0]), boxes }, null, 1) + "\n");
  // the finished cockpit
  const front = ["frame", "dash", "cluster", "console", "visors", "mirror", "wheel"];
  const full = front.reduce((a, n) => over(a, layers[n]), layers.backdrop);
  fs.writeFileSync(path.join(big, "car.png"), toCanvas(full, SCALE).toBuffer("image/png"));
  fs.writeFileSync(path.join(dir, "car.png"), toCanvas(full).toBuffer("image/png"));
  // paper to pixels, in the sketch's own steps
  const P = paper(), mods = ["dash", "cluster", "console", "visors", "mirror", "wheel"];
  const glassEdge = edges(layers.frame.map((p) => (p && (p.length < 4 || p[3] > 200) ? null : [0, 0, 0]))); // glare counts as glass
  const stages = [
    ["1-points", over(P, dots())],
    ["2-rough", [glassEdge, ...mods.map((n) => edges(layers[n]))].reduce(over, over(P, dots()))],
    ["3-frame", over(P, layers.frame)],
    ["4-modules", mods.slice(0, 3).reduce((a, n) => over(a, layers[n]), over(P, layers.frame))],
    ["5-cutouts", mods.reduce((a, n) => over(a, layers[n]), over(P, layers.frame))],
    ["6-final", full],
  ];
  for (const [n, b] of stages) fs.writeFileSync(path.join(big, "stage-" + n + ".png"), toCanvas(b, SCALE).toBuffer("image/png"));
  const sheet = createCanvas(W * 3 * 2 + 4 * 8, H * 2 * 2 + 3 * 8), sx = sheet.getContext("2d");
  sx.fillStyle = "#101214"; sx.fillRect(0, 0, sheet.width, sheet.height); sx.imageSmoothingEnabled = false;
  stages.forEach(([, b], i) => sx.drawImage(toCanvas(b, 2), 8 + (i % 3) * (W * 2 + 8), 8 + ((i / 3) | 0) * (H * 2 + 8)));
  fs.writeFileSync(path.join(dir, "stages.png"), sheet.toBuffer("image/png"));
  console.log("car pieces:", Object.keys(layers).join(", "), "->", dir);
}

if (require.main === module) {
  if (process.argv[2] === "--mask") writeMask();
  else main(process.argv[2] || "out");
}
module.exports = { PIECES, SHIELD, VP };
