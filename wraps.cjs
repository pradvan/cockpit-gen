// The wrapped cockpits (layout "wrap"): the same ships, painted with the same painter (cockpits.cjs), seen from the seat
// with the cabin closing round you: the windows turn away to the sides, the frames thicken as they come near.
//   node wraps.cjs --masks                            masks/<id>_wrap.png, the window shapes, from the corners below
//   python prep.py --wraps <outdir>                   their fields, <outdir>/wrap/<id>_field.json
//   node wraps.cjs <outdir> [id,id]                   <outdir>/wrap/<id>_on, _off .png; all of them: and <outdir>/wrap-data.json
const fs = require("fs"), path = require("path");
const { createCanvas } = require("canvas");
const K = require("./cockpits.cjs"), shell = require("./shell.cjs"), { CAPITALS } = require("./src/capital.js"), { TYPE_COCKPITS, COCKPITS } = require("./src/universe.mjs");
const W = K.WIDE, H = K.H, C = W / 2;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const neg = (p) => [-p[0], p[1], p[2]];

// ---------- the windows: corners [dx from the middle, y, how thick the frame is there], the left half mirrored onto the right ----------
// Panes are lists of corners; the beams are their sides. A corner is named once and shared, so beams meet where they should.
function windows(o) {
  const k = (p) => p.join(), seen = new Set(), bars = [];
  for (const q of o.panes) q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[0] < 0 || b[0] < 0) && a[0] !== -b[0]) return; if (a[0] === 0 && b[0] === 0 && !o.post) return;
    const [m, n] = a[0] < 0 ? [b, a] : [a, b], id = [k(m), k(n)].sort().join("|"); if (!seen.has(id)) { seen.add(id); bars.push([m, n]); } });
  return { vy: 116, room: "cage", ...o, bars };
}
const span = (a, b) => [a, neg(a), neg(b), b]; // the pane dead ahead, across the middle
/** Rows of corners from the head of the glass to the foot, each [dx, y] from the middle out; w: the beams by column. A first column at 0 is a post in the middle. */
function grid(w, rows, o) {
  const R = rows.map((r) => r.map(([x, y], i) => [x, y, w[i]])), panes = [], post = R[0][0][0] === 0;
  for (let j = 0; j + 1 < R.length; j++) { if (!post) panes.push(span(R[j][0], R[j + 1][0])); for (let i = 0; i + 1 < w.length; i++) panes.push([R[j][i], R[j][i + 1], R[j + 1][i + 1], R[j + 1][i]]); }
  return windows({ round: 6, post, top: R[0], sill: R[R.length - 1], panes, ...o });
}
const hall = (w, rows, o) => grid(w, rows, { vy: 100, room: "hall", ...o });
const WINDOWS = {
  cockpit6() { // six-sided glass ahead, a skylight over it, the cage opening out toward you
    const WT = [92, 72, 17], WS = [136, 130, 18], WB = [96, 212, 18], RO = [118, 30, 22], UO = [222, 58, 27], LB = [184, 224, 21], SB = [268, 242, 30], QT = [380, 2, 40], QB = [380, 272, 40];
    return windows({ round: 5, vy: 120, top: [RO, UO, QT], sill: [WB, LB, SB, QB], panes: [[WT, neg(WT), neg(WS), neg(WB), WB, WS], [WT, neg(WT), neg(RO), RO], [WT, WS, UO, RO], [WS, LB, SB, UO], [WS, WB, LB], [UO, SB, QB, QT]] }); },
  cockpit1() { // a great round port ahead, the rest fitted round it
    const A = [58, 30, 17], B = [116, 84, 17], D = [116, 158, 18], E = [64, 212, 18], U = [186, 26, 24], S = [198, 230, 24], QT = [390, -14, 42], QB = [390, 274, 42];
    return windows({ round: 12, top: [A, U, QT], sill: [E, S, QB], panes: [[A, neg(A), neg(B), neg(D), neg(E), E, D, B], [A, U, B], [B, U, S, D], [D, S, E], [U, QT, QB, S]] }); },
  cockpit5() { // one tall windshield, the side glass in two rows
    const A = [84, 32, 19], M = [92, 116, 18], B = [100, 210, 19], T = [196, 26, 24], N = [207, 122, 24], S = [218, 230, 25], QT = [390, -16, 42], QM = [390, 132, 42], QB = [390, 274, 42];
    return windows({ round: 4, top: [A, T, QT], sill: [B, S, QB], panes: [[A, neg(A), neg(M), neg(B), B, M], [A, T, N, M], [M, N, S, B], [T, QT, QM, N], [N, QM, QB, S]] }); },
  shuttle: () => grid([15, 17, 20, 28, 42], [[[0, 28], [112, 28], [154, 25], [240, 12], [400, -30]], [[0, 62], [118, 63], [163, 64], [248, 58], [400, 42]], [[0, 210], [128, 212], [178, 221], [260, 239], [400, 276]]], { round: 8 }),
  courier() { // a bush plane: braces in a W
    const T = [[0, 30, 13], [74, 30, 14], [152, 40, 18], [240, 32, 25], [400, 0, 40]], S = [[66, 210, 14], [138, 212, 16], [196, 222, 21], [262, 238, 27], [400, 276, 40]];
    return windows({ round: 3, top: T, sill: S, panes: [[T[0], neg(S[0]), S[0]], ...S.slice(0, 4).map((s, i) => [T[i], T[i + 1], S[i + 1], s])] }); },
  tug: () => grid([15, 16, 20, 28, 42], [[[46, 32], [106, 42], [172, 44], [252, 32], [410, -10]], [[46, 208], [108, 212], [176, 220], [258, 238], [410, 276]]], { round: 20 }),
  fighter() { // a birdcage: two arches and the spokes between them
    const a = [28, 98, 12], b = [72, 130, 13], c = [30, 212, 13], d = [88, 212, 15], o = [46, 34, 15], p = [120, 78, 16], q = [156, 146, 18], r = [166, 218, 19], U = [184, 26, 22], V = [214, 228, 24], QT = [390, -12, 40], QB = [390, 274, 40];
    return windows({ round: 3, top: [o, U, QT], sill: [c, d, r, V, QB], panes: [span(a, c), [a, b, d, c], span(o, a), [a, o, p, b], [b, p, q, r, d], [o, U, p], [p, U, V, r, q], [U, QT, QB, V]] }); },
  cutter() { // a police helicopter: two big panes cut away at the foot, a chin window beside each
    const T = [[0, 28, 13], [122, 30, 15], [218, 18, 22], [400, -26, 38]], S = [0, 212, 13], c = [82, 212, 15], e = [134, 164, 16], f = [180, 224, 19], g = [232, 234, 24], h = [400, 276, 38];
    return windows({ round: 6, post: true, top: T, sill: [S, c, f, g, h], panes: [[T[0], T[1], e, c, S], [e, f, c], [T[1], T[2], g, f, e], [T[2], T[3], h, g]] }); },
  interceptor() { // a bubble: one hoop inside another
    const hoop = [78, 60, 42, 24, 0].map((d) => [Math.cos((d * Math.PI) / 180) * 110, 212 - Math.sin((d * Math.PI) / 180) * 126, 17 + (78 - d) / 60]), out = [[112, 32, 20], [150, 64, 21], [178, 108, 22], [194, 162, 23], [200, 228, 24]], QT = [390, -12, 40], QB = [390, 274, 40];
    const both = (L) => [...[...L].reverse().map(neg), ...L], c = hoop[4], q = out[4];
    return windows({ round: 9, top: [out[0], QT], sill: [c, q, QB], panes: [both(hoop), [...both(out), ...[...hoop].reverse(), ...hoop.map(neg)], [QT, QB, ...[...out].reverse()]] }); },
  hauler() { // a cab-over: two square panes, a row of lights over them
    const T = [[0, 26, 16], [62, 26, 16], [124, 26, 18], [172, 24, 21], [252, 8, 29], [410, -36, 42]], M = [[0, 62, 16], [62, 62, 16], [128, 62, 18], [178, 64, 21], [258, 58, 29], [410, 44, 42]], S = [[0, 206, 17], [134, 208, 19], [186, 218, 22], [266, 236, 30], [410, 276, 42]];
    return windows({ round: 7, post: true, top: T, sill: S, panes: [...[0, 1, 2, 3, 4].map((i) => [T[i], T[i + 1], M[i + 1], M[i]]), [M[0], M[1], M[2], S[1], S[0]], [M[2], M[3], S[2], S[1]], [M[3], M[4], S[3], S[2]], [M[4], M[5], S[4], S[3]]] }); },
  gunship: () => grid([19, 21, 26, 42], [[[50, 26], [122, 40], [204, 60], [410, 6]], [[54, 66], [132, 80], [214, 102], [410, 78]], [[62, 210], [150, 214], [232, 234], [410, 280]]], { round: 2 }),
  freighter: () => grid([15, 17, 21, 28, 42], [[[36, 48], [98, 46], [162, 44], [244, 32], [410, -8]], [[42, 148], [112, 152], [184, 160], [264, 174], [410, 196]], [[42, 208], [116, 212], [190, 221], [272, 239], [410, 276]]], { round: 5 }),
  corvette: () => grid([14, 15, 17, 21, 29, 42], [[[27, 54], [84, 50], [146, 42], [218, 30], [304, 6], [440, -40]], [[23, 206], [74, 208], [130, 213], [194, 224], [272, 241], [400, 276]]], { round: 4 }),
  // ---------- the big ships: a bridge, a wall of glass in facets round a room ----------
  kestrel: () => hall([17, 20, 27, 36], [[[84, 44], [200, 34], [292, 4], [420, -40]], [[84, 84], [200, 78], [292, 60], [420, 34]], [[84, 164], [200, 172], [292, 198], [420, 236]]]),
  cockpit4: () => hall([24, 26, 32, 44], [[[122, 50], [222, 44], [324, 22], [470, -18]], [[106, 162], [206, 170], [308, 196], [470, 238]]], { round: 4 }), // armour, the glass leaning in at the foot
  destroyer() { // slits in armour: a long six-sided one ahead
    const a = [96, 62, 26], b = [114, 106, 25], c = [100, 150, 26], T = [222, 50, 32], S = [222, 168, 32], QT = [440, 0, 50], QB = [440, 222, 50];
    return windows({ round: 7, vy: 98, room: "hall", top: [a, T, QT], sill: [c, S, QB], panes: [[a, neg(a), neg(b), neg(c), c, b], [a, T, S, c, b], [T, QT, QB, S]] }); },
  tanker: () => hall([15, 16, 19, 25, 40], [[[54, 38], [150, 34], [232, 16], [322, -14], [470, -60]], [[50, 164], [138, 169], [214, 184], [300, 208], [450, 250]]], { round: 4 }), // a merchant's bridge: tall panes leaning out at the head
  bulker: () => hall([20, 21, 24, 30, 44], [[[66, 42], [160, 36], [246, 16], [336, -12], [480, -56]], [[66, 162], [160, 168], [246, 186], [336, 212], [480, 252]]], { round: 17 }), // round cornered lights in thick plate
  frigate: () => hall([14, 16, 19, 25, 38], [[[0, 32], [100, 30], [190, 18], [286, -10], [430, -56]], [[0, 74], [106, 73], [198, 67], [294, 50], [430, 22]], [[0, 164], [120, 168], [216, 182], [312, 206], [450, 246]]], { round: 9 }), // an airliner's lines: a post ahead, eyebrow lights
  cruiser: () => hall([15, 17, 21, 28, 42], [[[60, 32], [146, 26], [228, 8], [318, -22], [470, -72]], [[62, 74], [150, 71], [234, 60], [324, 40], [470, 8]], [[62, 118], [150, 119], [234, 120], [324, 124], [470, 128]], [[60, 162], [146, 167], [228, 183], [318, 208], [470, 252]]], { round: 3 }), // a battleship: three tiers of glass
};
function mask({ panes, bars, round: r }) {
  const m = new Uint8Array(W * H), L = (p) => [C - p[0], p[1], p[2]];
  const fill = (q, v) => { for (let y = 0; y < H; y++) { const xs = [], t = y + 0.5;
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; if ((a[1] <= t) !== (b[1] <= t)) xs.push(a[0] + ((t - a[1]) * (b[0] - a[0])) / (b[1] - a[1])); }); xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x < Math.min(W, xs[i + 1] - 0.5); x++) m[y * W + x] = v; } };
  for (const p of panes) fill(p.map(L), 1);
  for (const [a0, b0] of bars) { const a = L(a0), b = L(b0), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    fill([[a[0] + (nx * a[2]) / 2, a[1] + (ny * a[2]) / 2], [b[0] + (nx * b[2]) / 2, b[1] + (ny * b[2]) / 2], [b[0] - (nx * b[2]) / 2, b[1] - (ny * b[2]) / 2], [a[0] - (nx * a[2]) / 2, a[1] - (ny * a[2]) / 2]], 0); }
  for (const [x, y, w] of new Set(bars.flat())) for (let b = Math.max(0, Math.floor(y - w / 2)); b < Math.min(H, y + w / 2); b++) for (let a = Math.max(0, Math.floor(C - x - w / 2)); a < Math.min(W, C - x + w / 2); a++) if (Math.hypot(a + 0.5 - C + x, b + 0.5 - y) < w / 2) m[b * W + a] = 0; // beams meet in a round
  for (let y = 0; y < H; y++) for (let x = 0; x < C; x++) m[y * W + W - 1 - x] = m[y * W + x];
  const D = [], G = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? 1 : m[y * W + x]), op = new Uint8Array(W * H); // corners rounded by a disc
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1) D.push([x, y]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y * W + x] && D.every(([a, b]) => G(x + a, y + b))) for (const [a, b] of D) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H) op[Y * W + X] = 1; }
  return op;
}

// ---------- the bridge's room: her deck, a station under each facet, the crew's empty seats ----------
function bridge(buf, on, paint, sillOf, ink, leather) {
  const HU = paint.hull.map(hex), ST = paint.steel.map(hex), A = ink, VX = C, VY = 108;
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = on ? c : [Math.round(c[0] * 0.42 + 3), Math.round(c[1] * 0.46 + 5), Math.round(c[2] * 0.56 + 12)]; };
  const glow = (x, y, c) => set(x, y, on ? c : A[0]); // what is lit goes out with the power
  const dith = (r, l, x, y) => { l = Math.max(0, Math.min(r.length - 1.01, l)); const b = l | 0; return r[b + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < l - b ? 1 : 0)]; };
  const F = sillOf[0][0] === 0 ? sillOf : [[0, sillOf[0][1], sillOf[0][2]], ...sillOf], along = (dx) => { dx = Math.abs(dx); let i = 0; while (i < F.length - 2 && dx > F[i + 1][0]) i++; const a = F[i], b = F[i + 1], t = (dx - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const sill = (dx) => along(dx)[0], under = (dx) => along(dx)[1] / 2 + 6; // the foot of the glass, and how far below it the stations start
  for (let x = 0; x < W; x++) { const top = Math.round(sill(x - VX + 0.5) + under(x - VX)) + 8; // the deck: plates in perspective, dark under the stations
    for (let y = top; y < H; y++) { const d = 260 / (y - VY), wx = ((x - VX) * d) / 40, wz = d * 9, e = d / 40;
      let c = dith(ST, 2.7 - Math.abs(x - VX) / 330 - (y - top < 9 ? 1.2 - (y - top) * 0.13 : 0), x, y);
      if (Math.abs(wx - Math.round(wx)) < e * 0.6) c = ST[1]; if (Math.abs(wz - Math.round(wz / 2) * 2) < ((9 * 260) / (y - VY) ** 2) * 0.55) c = ST[1]; set(x, y, c); } }
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 97;
  function bench(x0, x1, h, seed, big) { // a facet's station: a sloped desk of small screens, keys and dials along the sill
    const yf = (x) => Math.round(sill(x - VX) + under(x - VX)), e = x1 - x0;
    for (let x = x0; x < x1; x++) { const t = yf(x), u = x - x0;
      for (let k = -3; k < h + 12; k++) { const y = t + k; let c;
        if (k < -2) c = ST[0]; else if (k < -1) c = ST[6]; else if (k < 1) c = dith(ST, 4.3, x, y); else if (k === 1) c = ST[1]; else if (k < h - 2) c = dith(ST, 3.1 - k / h, x, y); else if (k === h - 2) c = ST[4]; else if (k === h - 1) c = ST[5]; else if (k === h) c = ST[0]; else c = dith(HU, 2.4 - (k - h) / 8, x, y);
        if ((u === 0 || u === e - 1) && k >= -2) c = ST[0]; else if (u === 1 && k > 1 && k < h) c = ST[5]; else if (u === e - 2 && k > 1 && k < h) c = ST[1]; set(x, y, c); }
      if ((x * 5) % 3 === 0) set(x, t + h + 12, HU[0]); }
    const sw = big ? 24 : 17, sh = h - 7, at = (x, y, c, lit) => (lit ? glow : set)(x, yf(x) + y, c);
    let j = 0; for (let x = x0 + 5; x + 9 < x1 - 3;) { const k = hash(seed, j++) % 5, w = Math.min(k < 3 ? sw : k === 3 ? 11 : 9, x1 - 4 - x); if (w < 7) break;
      if (k < 3) { for (let a = -1; a <= w; a++) for (let b = 2; b <= sh + 3; b++) at(x + a, b, a === -1 || b === 2 ? ST[1] : a === w || b === sh + 3 ? ST[5] : b === 3 || a === 0 ? ST[0] : A[0]);
        for (let a = 2; a < w - 1; a++) if (k === 0) { at(x + a, sh + 1 - Math.round(((Math.sin(a * 0.7 + seed) + 1) * (sh - 4)) / 2), A[3], 1); if (a % 3 === 0) at(x + a, sh + 1, A[1], 1); }
          else if (k === 1) { const v = (hash(a >> 1, seed) % (sh - 2)) + 1; if (a % 2) for (let b = 0; b < v; b++) at(x + a, sh + 1 - b, b === v - 1 ? A[3] : A[2], 1); }
          else for (let b = 4; b < sh + 2; b += 2) if (a < 3 + (hash(b, seed + j) % (w - 3))) at(x + a, b, b === 4 ? A[3] : A[2], 1);
        for (let a = 0; a < 3; a++) at(x + 4 - a, 3 + a, A[1]); }
      else if (k === 3) { for (let a = 0; a + 1 < w; a += 3) for (let b = 3; b < sh + 3; b += 3) { const q = hash(a + j * 7, b + seed), lit = q % 7 === 0 ? ["#6ad87a", "#2c7a3a"] : q % 5 === 0 ? ["#ffe9a8", "#c8841a"] : q % 11 === 0 ? ["#ff7058", "#a02818"] : null, c = lit && on ? lit.map(hex) : [ST[5], ST[2]];
        at(x + a, b, c[0]); at(x + a + 1, b, c[1]); at(x + a, b + 1, c[1]); at(x + a + 1, b + 1, ST[0]); } }
      else { const r = Math.min(4, ((sh + 1) / 2) | 0); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const q = Math.hypot(a, b); if (q <= r + 0.3) at(x + r + a, 2 + r + b, q > r - 0.8 ? (a + b < 0 ? ST[6] : ST[2]) : q > r - 1.6 ? ST[0] : HU[0]); }
        for (let q = 0; q < r - 1; q++) at(x + r + Math.round(q * 0.6), 2 + r - q, A[4], 1); }
      x += w + 4; }
  }
  for (let i = F.length - 2; i >= 0; i--) { const p = F[i][0], q = F[i + 1][0], h = Math.round(13 + ((p + q) / 2) * 0.026), big = p > 180; if (i === 0 && sillOf[0][0] !== 0) { bench(VX - q, VX + q, h, 83, false); break; }
    bench(Math.max(-40, VX - q), VX - p - 1, h, i * 26 + 5, big); bench(VX + p + 1, Math.min(W + 40, VX + q), h, i * 26 + 18, big); }
  const CH = leather; // the seats' leather
  const slab = (x0, y0, w, h, r, R, l) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d2 = Math.hypot(Math.max(r - x - 0.5, x + 0.5 - (w - r), 0), Math.max(r - y - 0.5, y + 0.5 - (h - r), 0)); if (d2 > r) continue;
    const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1 || d2 > r - 1; set(x0 + x, y0 + y, edge ? R[0] : x === 1 || y === 1 ? R[Math.min(R.length - 1, l + 2)] : x === w - 2 || y === h - 2 ? R[l - 1] : dith(R, l + 0.6 - y / h, x0 + x, y0 + y)); } };
  function seat(cx, foot, k) { // from behind: foot, post, arms, padded back and headrest
    const R = Math.round, w = R(9 * k), h = R(19 * k), by = foot - R(9 * k) - h;
    for (let u = -w; u <= w; u++) for (let v = 0; v < 3; v++) if ((u + v) & 1) set(cx + u + 1, foot + v, ST[0]);
    slab(cx - R(6 * k), foot - 2, R(12 * k), 4, 1.5, ST, 3); slab(cx - 1, foot - R(9 * k), 3, R(8 * k), 0.5, ST, 3);
    slab(cx - w - 2, foot - R(18 * k), 4, R(8 * k), 1, ST, 2); slab(cx + w - 2, foot - R(18 * k), 4, R(8 * k), 1, ST, 2);
    slab(cx - w, by, w * 2, h, 4 * k, CH, 3); slab(cx - R(5 * k), by - R(6 * k), R(10 * k), R(7 * k), 2.5 * k, CH, 3);
    for (const s of [-1, 1]) for (let y = 4; y < h - 4; y++) set(cx + R(s * w * 0.42), by + y, CH[1]); for (let x = -w + 4; x < w - 4; x++) set(cx + x, by + R(h * 0.55), CH[1]);
  }
  for (const [dx, k] of [[78, 0.9], [150, 1.05], [236, 1.35], [318, 1.7]]) { const f = Math.round(sill(dx) + under(dx) + 35 * k); seat(C - dx, f, k); seat(C + dx, f, k); }
}

// ---------- each one: her windows, her paint, and a bridge's stations and seats ----------
const mixed = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), DARK = [10, 8, 12], PALE = [255, 250, 235];
const inkOf = (h) => { const c = hex(h); return [mixed(c, DARK, 0.86), mixed(c, DARK, 0.56), mixed(c, DARK, 0.24), c, mixed(c, PALE, 0.6)]; };
const leatherOf = (h) => { const c = hex(h); return [0.92, 0.8, 0.62, 0.42, 0.2, 0, -0.25].map((t) => (t < 0 ? mixed(c, PALE, -t) : mixed(c, DARK, t))); };
// Her frames: how much metal there is (of the widths above), what holds it together and how far apart, and whether they are one smooth casting.
const FRAME = {
  cockpit1: { metal: 0.62, bolts: ["rivet", 13], cast: true }, cockpit6: { metal: 0.62, bolts: ["hex", 26] }, cockpit4: { metal: 0.66, bolts: ["pair", 20] }, cockpit5: { metal: 0.58, bolts: ["screw", 18], brass: true },
  shuttle: { metal: 0.58, bolts: ["none"], groove: true, cast: true }, courier: { metal: 0.6, bolts: ["flush", 6] }, tug: { metal: 0.64, bolts: ["rivet", 9], cast: true }, fighter: { metal: 0.62, bolts: ["flush", 9] },
  cutter: { metal: 0.6, bolts: ["screw", 26] }, interceptor: { metal: 0.56, bolts: ["none"], cast: true }, hauler: { metal: 0.62, bolts: ["ends"] }, gunship: { metal: 0.62, bolts: ["pair", 15] },
  freighter: { metal: 0.6, bolts: ["rivet", 18] }, corvette: { metal: 0.6, bolts: ["screw", 14] }, kestrel: { metal: 0.58, bolts: ["ends"], groove: true }, destroyer: { metal: 0.66, bolts: ["hex", 22] },
  tanker: { metal: 0.6, bolts: ["weld"] }, bulker: { metal: 0.62, bolts: ["rivet", 24], cast: true }, frigate: { metal: 0.58, bolts: ["flush", 7], groove: true }, cruiser: { metal: 0.6, bolts: ["rivet", 8] },
};
function framed(id, G) { const f = FRAME[id]; for (const p of new Set([...G.panes.flat(), ...G.bars.flat(), ...G.top, ...G.sill])) p[2] = Math.max(8.5, p[2] * f.metal); return { ...G, ...f }; }
const SEATS = { kestrel: "#74624f", cockpit4: "#5c5650", destroyer: "#4a525c", tanker: "#8a6a3c", bulker: "#5c6440", frigate: "#46557c", cruiser: "#7a3440" };
const own = Object.fromEntries([...K.SHIPS, ...K.FLEET].map((s) => [s.file, s])), WRAPS = {};
for (const [id, windowsOf] of Object.entries(WINDOWS)) {
  const c = CAPITALS[id], ship = c ? K.cabin(id, c.paint, c.cut, c.seed) : own[id], ink = c ? c.ship.ink : (TYPE_COCKPITS[id] || COCKPITS[id]).ink;
  WRAPS[id] = { windows: () => framed(id, windowsOf()), ship, after: windowsOf().room === "hall" ? (buf, on) => bridge(buf, on, { hull: ship.H, steel: ship.S }, framed(id, windowsOf()).sill, inkOf(ink), leatherOf(SEATS[id])) : null };
}
module.exports = { WRAPS, windows, grid, span, neg, mask, shell, W }; // and the window builders, for a game that paints cabins of its own
if (require.main === module) {
  const [OUT = "out", ONLY] = process.argv.slice(2), MASKS = OUT === "--masks", { spawn } = require("child_process"), ids = ONLY ? ONLY.split(",") : Object.keys(WRAPS), N = 5;
  if (!ONLY) { // all of them: a few at a time, each lot in a process of its own
    Promise.all(Array.from({ length: N }, (_, k) => new Promise((ok, no) => spawn(process.execPath, [__filename, OUT, ids.filter((_, i) => i % N === k).join(",")], { stdio: "inherit" }).on("exit", (c) => (c ? no(new Error("wraps: a lot failed")) : ok())))))
      .then(() => { if (!MASKS) fs.writeFileSync(path.join(OUT, "wrap-data.json"), JSON.stringify(Object.fromEntries(ids.map((id) => [id, JSON.parse(fs.readFileSync(path.join(OUT, "wrap", id + ".json"), "utf8"))])))); }).catch((e) => { console.error(e.message); process.exitCode = 1; });
    return; }
  if (!MASKS) fs.mkdirSync(path.join(OUT, "wrap"), { recursive: true });
  for (const id of ids) { const w = WRAPS[id], G = w.windows();
    if (MASKS) { K.save(Array.from(mask(G), (v) => (v ? [255, 255, 255] : [0, 0, 0])), path.join(__dirname, "masks", id + "_wrap.png"), { w: W, scale: 1 }); continue; }
    const m = JSON.parse(fs.readFileSync(path.join(OUT, "wrap", id + "_field.json"), "utf8")); K.use(w.ship, m);
    for (const on of [true, false]) { const b = K.draw({ ...w.ship, shell: (p) => shell(p, G) }, on).slice(); if (w.after) w.after(b, on); K.save(b, path.join(OUT, "wrap", id + (on ? "_on.png" : "_off.png")), { w: W, scale: 1 }); }
    fs.writeFileSync(path.join(OUT, "wrap", id + ".json"), JSON.stringify({ ...K.glassMap(m, K.OX, K.BOX), wide: K.glassMap(m, 0, W) })); console.log("ok", id); }
}
