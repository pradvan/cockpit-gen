// A ship's airlock seen close: her hull plating filling the view, her door frame, the door itself opening its own way
// (ENTRY[k].door), and her corridor behind it. Used by boarding (entry.js). The hull with its frame, the corridor and
// the door leaves are painted once per ship; per frame they are only placed (the iris is painted in 24 steps, ahead of
// time while the dock sits idle). Steam is worked out from the time alone, so the same time always draws the same picture.
import { W, H, BAYER } from "./util.js";
import { KIT_STYLE, ENTRY, SHIPS } from "./data.js";
import { glyphs } from "./kit.js";

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const ramp = (r, t, x, y) => { t = Math.max(0, Math.min(1, t)) * (r.length - 1); const b = Math.floor(t); return r[Math.min(r.length - 1, b + (dz(x, y) < t - b ? 1 : 0))]; };
const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const LV = [-0.55, -0.83], RIM = 16, CX = 200, CY = 150, WALK = 8;

/** The doorway's shape for each kind of door: a signed distance (negative inside) and its box. */
const OPENING = {
  plug: (() => { const x0 = 112, y0 = 38, w = 176, h = 226, r = 22, cx = x0 + w / 2, cy = y0 + h / 2; return { box: [x0, y0, w, h], sd: (x, y) => { const qx = Math.abs(x - cx) - w / 2 + r, qy = Math.abs(y - cy) - h / 2 + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; } }; })(),
  blast: (() => { const x0 = 106, y0 = 36, x1 = 294, y1 = 266, c = 18; return { box: [x0, y0, x1 - x0, y1 - y0], sd: (x, y) => { const dx = Math.max(x0 - x, x - x1), dy = Math.max(y0 - y, y - y1), dc = (Math.abs(x - CX) - (x1 - x0) / 2 + Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + c) / Math.SQRT2; return Math.max(dx, dy, dc); } }; })(),
  iris: { box: [87, 37, 226, 226], sd: (x, y) => Math.hypot(x - CX, y - CY) - 113 },
  double: { box: [118, 36, 164, 230], sd: (x, y) => { const rect = Math.max(118 - x, x - 282, y - 266), arc = y < 118 ? Math.hypot(x - CX, y - 118) - 82 : Math.max(118 - x, x - 282); return y < 118 ? arc : rect; } },
};
/** When each door does what, in seconds from the start of the doors stage. */
export const DOOR_EVENTS = {
  plug: [[0.15, "unlock"], [0.35, "vent"], [0.55, "move"], [2.0, "open"]],
  blast: [[0.15, "unlock"], [0.35, "unlock"], [0.5, "vent"], [0.9, "move"], [2.0, "open"]],
  iris: [[0.2, "unlock"], [0.35, "vent"], [0.6, "move"], [1.8, "open"]],
  double: [[0.25, "unlock"], [0.5, "vent"], [0.55, "move"], [1.75, "open"]],
};
const VENT = { plug: [0.35, 0.9], blast: [0.5, 1.3], iris: [0.35, 0.8], double: [0.5, 0.75] };

function layer() { const buf = new Array(W * H).fill(null); return { buf, set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) buf[y * W + x] = c; }, get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? buf[(y | 0) * W + (x | 0)] : null; } }; }
function toCanvas(env, L) { const c = env.createCanvas(W, H), cx = c.getContext("2d"), im = cx.getImageData(0, 0, W, H); for (let i = 0; i < W * H; i++) { const v = L.buf[i]; if (!v) continue; im.data[i * 4] = v[0]; im.data[i * 4 + 1] = v[1]; im.data[i * 4 + 2] = v[2]; im.data[i * 4 + 3] = 255; } cx.putImageData(im, 0, 0); return c; }
const rivet = (L, x, y, R) => { L.set(x + 1, y, R[0]); L.set(x + 1, y + 1, R[0]); L.set(x, y + 1, R[0]); L.set(x, y, R[3]); L.set(x - 1, y, R[5]); L.set(x, y - 1, R[5]); L.set(x - 1, y - 1, R[6]); };
const hexBolt = (L, x, y, S, D) => { L.set(x - 1, y - 1, S[5]); L.set(x, y - 1, S[4]); L.set(x + 1, y - 1, S[3]); L.set(x - 1, y, S[4]); L.set(x, y, S[2]); L.set(x + 1, y, S[2]); L.set(x - 1, y + 1, S[3]); L.set(x, y + 1, S[2]); L.set(x + 1, y + 1, S[1]); L.set(x + 2, y + 2, D); };
const tw = (s, sc = 1) => (String(s).length * 4 - 1) * sc;
const stencil = (L, s, x, y, sc, c) => glyphs(String(s), x, y, (px, py) => L.set(px, py, c), sc);
export { paintCorridor, paintVestibule };
/** A 400x300 canvas, black on lv of every 16 pixels in Bayer order and clear elsewhere: laid over a picture it darkens it by lv/16. Tiled from 4x4, so it is cheap. */
export function ditherMask(env, lv) {
  const tile = env.createCanvas(4, 4), tx = tile.getContext("2d"), im = tx.createImageData(4, 4); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (BAYER[y][x] < lv) im.data[(y * 4 + x) * 4 + 3] = 255; tx.putImageData(im, 0, 0);
  const m = env.createCanvas(W, H), mx = m.getContext("2d"); mx.fillStyle = mx.createPattern(tile, "repeat"); mx.fillRect(0, 0, W, H); return m;
}
export function palOf(k) { const K = KIT_STYLE[k] || KIT_STYLE.cockpit6, h = (r) => r.map(hex); const HH = h(K.H), B = K.body === "M" ? [HH[0], HH[2], HH[3], HH[4], HH[5], HH[6], hex(K.FR[3])] : h(K[K.body]); return { K, H: HH, FR: h(K.FR), S: h(K.S), B, HAZ: ENTRY[k].haz.map(hex), paint: hex(K.paint), light: hex(ENTRY[k].light) }; }

/** Her hull close up with the doorway cut out of it: plating, seams, bolts, her stripe, the frame, a ring of warning paint. */
function* paintHull(k, O) { // in steps (a yield between them), so a door can be built over several frames
  const P = palOf(k), L = layer(), D = P.H[0], bolt = P.K.bolt === "rivet" ? (x, y) => rivet(L, x, y, P.FR) : (x, y) => hexBolt(L, x, y, P.S, D);
  const field = new Float32Array(W * H), nx = new Float32Array(W * H), ny = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { if (y && y % 25 === 0) yield; for (let x = 0; x < W; x++) { const i = y * W + x, d = O.sd(x + 0.5, y + 0.5); field[i] = d; nx[i] = O.sd(x + 1.5, y + 0.5) - O.sd(x - 0.5, y + 0.5); ny[i] = O.sd(x + 0.5, y + 1.5) - O.sd(x + 0.5, y - 0.5); } }
  const step = (v) => (v > 0.35 ? 2 : v > -0.35 ? 1 : 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!x && y % 60 === 0) yield; const i = y * W + x, d = field[i]; if (d < 0) continue; const l = Math.hypot(nx[i], ny[i]) || 1, lit = -((nx[i] / l) * LV[0] + (ny[i] / l) * LV[1]);
    if (d < 1.2) L.set(x, y, D);
    else if (d < 3.2) L.set(x, y, [P.S[2], P.S[4], P.S[6]][step(lit)]); // the inner lip, lit toward the light
    else if (d < RIM - 1.5) L.set(x, y, ramp(P.S.slice(2, 6), 0.55 - lit * 0.25 - y / 900, x, y)); // the frame's face
    else if (d < RIM - 0.4) L.set(x, y, [P.S[1], P.S[3], P.S[5]][step(-lit)]);
    else if (d < RIM + 0.8) L.set(x, y, D);
    else if (d < RIM + 6) L.set(x, y, (((x + y) % 12) < 6) ? ramp(P.HAZ.slice(1), 0.7 - y / 600, x, y) : P.HAZ[0]); // warning paint round the door
    else if (d < RIM + 7) L.set(x, y, D);
    else { let c = ramp(P.FR.slice(1, 6), 0.78 - y / 520 - Math.abs(x - CX) / 1100, x, y);
      if (y > 196 && y < 207) c = ramp(P.HAZ, 0.9 - (y - 196) / 14, x, y); // her stripe, as at the dock
      if (y === 196) c = P.HAZ[2];
      L.set(x, y, c); } }
  yield;
  const clear = (x, y) => field[y * W + x] > RIM + 9;
  for (const sy of [22, 114, 222]) for (let x = 0; x < W; x++) if (clear(x, sy)) { L.set(x, sy, P.FR[1]); L.set(x, sy + 1, P.FR[5]); if (x % 16 === 6 && clear(x, sy + 5)) bolt(x, sy + 5); }
  for (const sx of [54, 346]) for (let y = 0; y < H; y++) if (clear(sx, y)) { L.set(sx, y, P.FR[1]); L.set(sx + 1, y, P.FR[5]); if (y % 16 === 8) bolt(sx + 5, y); }
  yield;
  { const placed = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const d = field[y * W + x]; if (Math.abs(d - (RIM - 1.5 + 3.2) / 2) > 0.5) continue; if (placed.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < 300)) continue; placed.push([x, y]); bolt(x, y); } } // bolts round the frame
  yield;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = field[y * W + x]; if (d >= 0 || d < -5) continue; const top = ny[y * W + x] < -0.3 || nx[y * W + x] < -0.3; if (top && dz(x, y) < 0.55) L.set(x, y, D); } // the frame's shadow falling inward
  yield;
  const name = SHIPS[k].name.toUpperCase(); stencil(L, name, 16, 36, 2, P.paint); stencil(L, ENTRY[k].bay, 400 - 16 - tw(ENTRY[k].bay), 36, 1, P.paint);
  for (let y = 120; y < 178; y++) for (let x = 322; x < 356; x++) L.set(x, y, x === 322 || y === 120 ? P.S[5] : x === 355 || y === 177 ? D : ramp(P.S.slice(1, 5), 0.6 - (y - 120) / 120, x, y)); // the door panel
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) L.set(328 + c * 8 + i, 144 + r * 9 + j, j === 3 || i === 5 ? D : P.S[i === 0 || j === 0 ? 6 : 4]);
  return { L, field };
}

/** Her corridor, seen from the doorway: one-point perspective to the cockpit hatch at the end, in her own panels and light.
 * phase (0..1) walks it one rib nearer: the ribs, lamps and panels slide toward us, so a loop of phases is walking. */
function paintCorridor(k, phase = 0, L = layer(), y0 = 0, y1 = H) {
  const P = palOf(k), E = ENTRY[k], D = P.H[0], FX = 36, FY = 28, VY = 146, B = P.B, light = P.light, warm = mix(B[5], light, 0.5);
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const dx = x + 0.5 - CX, dy = y + 0.5 - VY, sx = Math.abs(dx) / FX, sy = Math.abs(dy) / FY, s = Math.max(sx, sy);
    if (s <= 1) { // the far end: the cockpit hatch, dark, a lamp either side
      const inner = Math.abs(dx) < FX - 6 && Math.abs(dy) < FY - 4; L.set(x, y, inner ? ramp([D, P.H[1], P.H[2]], 0.5 - dy / 60, x, y) : ramp(B.slice(1, 5), 0.5, x, y)); continue; }
    const z = Math.log(s) * 3.4 - phase, rib = (z % 1 + 1) % 1, near = Math.min(1, (s - 1) / 4), wall = sx >= sy;
    let c;
    if (rib < 0.07 || rib > 0.97) c = rib < 0.035 ? B[5] : D; // a rib round the corridor
    else if (wall) { const v = dy / (FY * s); // -1 at the ceiling, 1 at the floor
      c = ramp(B.slice(1, 6), 0.3 + near * 0.35 - Math.abs(v) * 0.15, x, y);
      if (Math.abs(Math.abs(v) - 0.72) < 0.02 || Math.abs(rib - 0.1) < 0.02 || Math.abs(rib - 0.94) < 0.02) c = B[1]; // panel edges
      if (E.lamps === "wall" && Math.abs(v + 0.4) < 0.1 && Math.abs(rib - 0.5) < 0.08) c = light;
      if (E.lamps === "sconce" && Math.abs(v + 0.25) < 0.1 && Math.abs(rib - 0.5) < 0.05) c = light;
      if (E.lamps === "sconce" && Math.abs(v + 0.25 + 0.2) < 0.18 && Math.abs(rib - 0.5) < 0.12 && dz(x, y) < 0.4) c = warm; // its glow up the wall
      if (E.lamps === "work" && (Math.abs(v - 0.3) < 0.035 || Math.abs(v - 0.45) < 0.035)) c = ramp(P.S.slice(2, 6), 0.7 - (v - 0.3) * 4, x, y); // pipes
      if (E.lamps === "strip" && v < -0.55 && dz(x, y) < 0.3 * (1 + v)) c = warm;
    } else if (dy < 0) { const h = dx / (FX * s); // the ceiling
      c = ramp(B.slice(0, 4), 0.35 + near * 0.3, x, y);
      if (E.lamps === "strip" && Math.abs(h) < 0.16) c = rib > 0.15 && rib < 0.85 ? light : B[2];
      if (E.lamps === "work" && Math.abs(Math.abs(h) - 0.75) < 0.1 && Math.abs(rib - 0.5) < 0.1) c = light;
      if (E.lamps === "wall" && Math.abs(h) < 0.5 && (Math.round(h * 10) & 1)) c = B[1];
    } else { const h = dx / (FX * s); // the floor
      c = ramp(B.slice(0, 4), 0.3 + near * 0.35, x, y);
      if (E.lamps === "sconce" && Math.abs(h) < 0.6) c = ramp([[40, 8, 12], [80, 16, 22], [120, 30, 34], [150, 50, 44]], 0.4 + near * 0.4, x, y); // a carpet
      else if (((Math.round(h * 12) + 100) % 2 === 0)) c = B[0]; // grating
    }
    const glow = E.lamps === "work" ? 0.18 : 0.1; if (dz(x, y) < glow) c = mix(c, light, 0.3); // her light, over everything
    L.set(x, y, c);
  }
  return L;
}

/** What is right behind her side door: the far wall of her corridor, close, because her corridor runs along her, left and
 * right of the door (to the bow on the right, aft on the left). Floor and ceiling run off both ways, ribs and lamps along
 * them, a sign pointing to the cockpit. One-point view from the doorway: the wall is flat and near, the ribs are vertical on
 * it and run toward us across the floor and ceiling. */
function paintVestibule(k, L = layer(), y0 = 0, y1 = H) { // rows y0..y1 of it; its lamps, locker and signs go on with the last rows
  const P = palOf(k), E = ENTRY[k], D = P.H[0], B = P.B, light = P.light, warm = mix(B[5], light, 0.5), VY = 146, WT = 62, WB = 232, RIB = 58, RX0 = 200 - RIB * 2.5;
  const ribAt = (x) => { const r = (((x - RX0) % RIB) + RIB) % RIB; return r < 3 ? r : -1; }; // the ribs on the far wall, every RIB px
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y >= WT && y < WB) { // the far wall
      const v = (y - WT) / (WB - WT), r = ribAt(x);
      c = ramp(B.slice(1, 6), 0.62 - v * 0.38, x, y);
      if (Math.abs(v - 0.3) < 0.006 || Math.abs(v - 0.74) < 0.006) c = B[1]; // panel seams
      if (((x - RX0 + RIB * 10) % RIB === RIB >> 1) && v > 0.3 && v < 0.74) c = B[1];
      if (E.lamps === "work" && (Math.abs(v - 0.8) < 0.012 || Math.abs(v - 0.86) < 0.012)) c = ramp(P.S.slice(2, 6), 0.7 - (v - 0.8) * 6, x, y); // pipes along her
      if (E.lamps === "sconce" && v > 0.74) c = ramp([[60, 30, 20], [90, 50, 30], [120, 70, 40]], 0.4 + (1 - v) * 1.5, x, y); // wood below the rail
      if (Math.abs(v - 0.62) < 0.012) c = P.S[5]; else if (Math.abs(v - 0.62 - 0.018) < 0.006) c = P.S[2]; // the handrail
      if (r >= 0) c = r === 0 ? B[5] : r === 1 ? B[3] : D; // a rib
      if (dz(x, y) < 0.06) c = mix(c, light, 0.25);
    } else { // ceiling above, floor below: they run toward us; ribs on them run to the vanishing point
      const up = y < WT, edge = up ? WT : WB, q = (y - VY) / (edge - VY), xw = 200 + (x - 200) / q, near = Math.min(1, Math.abs(y - edge) / 60), r = ribAt(xw);
      c = up ? ramp(B.slice(0, 4), 0.55 - near * 0.4, x, y) : ramp(B.slice(0, 4), 0.5 - near * 0.25, x, y);
      if (!up && E.lamps === "sconce" && Math.abs(y - WB - 20) < 14) c = ramp([[40, 8, 12], [80, 16, 22], [120, 30, 34], [150, 50, 44]], 0.6 - near * 0.4, x, y); // the carpet along her
      else if (!up && ((Math.round((y - WB) / (1 + near * 4)) & 1) === 0) && near > 0.05) c = mix(c, B[0], 0.5); // grating
      if (up && E.lamps === "strip" && Math.abs(y - WT + 10) < 4) c = ribAt(xw) < 0 ? light : B[2]; // a strip lamp along her
      if (r >= 0) c = r === 0 ? B[4] : D;
    }
    if (y >= WT - 1 && y <= WT) c = D; if (y >= WB && y <= WB + 1) c = D; // where wall meets ceiling and floor
    L.set(x, y, c);
  }
  if (y1 < H) return L;
  // lamps on the wall between the ribs, each with its glow
  for (let i = -3; i < 4; i++) { const lx = Math.round(RX0 + RIB * (i + 0.5)), ly = E.lamps === "sconce" ? WT + 52 : WT + 30; if (lx < 4 || lx > W - 4) continue;
    if (E.lamps === "wall" || E.lamps === "sconce") { for (let y = -9; y <= 9; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x, y * 1.3) / 11; if (d < 1 && dz(lx + x, ly + y) < (1 - d) * 0.5) L.set(lx + x, ly + y, warm); } for (let y = -3; y <= 3; y++) for (let x = -2; x <= 2; x++) L.set(lx + x, ly + y, Math.abs(x) === 2 || Math.abs(y) === 3 ? D : light); }
    if (E.lamps === "work") { for (let x = -5; x <= 5; x++) { L.set(lx + x, WT + 4, D); L.set(lx + x, WT + 5, light); } for (let y = 6; y < 26; y++) for (let x = -14; x <= 14; x++) if (Math.abs(x) < 6 + y * 0.4 && dz(lx + x, WT + y) < 0.22 * (1 - y / 26)) L.set(lx + x, WT + y, warm); }
  }
  // a locker between two ribs, and the sign: COCKPIT to the bow (right), AFT to the left
  const lk = Math.round(RX0 + RIB * 0.5) - 12; for (let y = WT + 70; y < WB - 6; y++) for (let x = lk; x < lk + 24; x++) L.set(x, y, x === lk || y === WT + 70 ? P.S[5] : x === lk + 23 || y === WB - 7 ? D : ramp(P.S.slice(1, 5), 0.6 - (y - WT) / 300, x, y));
  for (let y = WT + 76; y < WT + 96; y += 4) for (let x = lk + 4; x < lk + 20; x++) L.set(x, y, D); // its vents
  const sx = 214, sy = WT + 10, sw = 80, sh = 14; for (let y = sy; y < sy + sh; y++) for (let x = sx; x < sx + sw; x++) L.set(x, y, x === sx || y === sy || x === sx + sw - 1 || y === sy + sh - 1 ? D : P.HAZ[1]);
  stencil(L, "COCKPIT", sx + 6, sy + 4, 1, P.HAZ[0]); for (let i = 0; i < 5; i++) for (let j = i - 4; j <= 4 - i; j++) L.set(sx + sw - 10 + i, sy + 7 + j, P.HAZ[0]); // and its arrow, to the bow
  for (let x = sx + sw - 16; x < sx + sw - 10; x++) { L.set(x, sy + 6, P.HAZ[0]); L.set(x, sy + 7, P.HAZ[0]); L.set(x, sy + 8, P.HAZ[0]); }
  const ax = 120; stencil(L, "AFT", ax + 8, sy + 4, 1, B[1]); for (let i = 0; i < 5; i++) for (let j = -i; j <= i; j++) L.set(ax + i, sy + 7 + j, B[1]);
  stencil(L, String(E.bay || "").split(" ").pop(), 200 - 4, WB - 22, 2, B[1]); // the deck number, big, on the wall
  return L;
}

/** The door itself, ready to place: canvases per leaf and the iris painter. */
export function createDoor(env, k, o = {}) {
  const E = ENTRY[k], type = E.door, O = OPENING[type], P = palOf(k), D = P.H[0];
  // The door is painted in steps, one a call of warm() (a frame each), so no frame has to paint all of it; anything that
  // needs the pictures before then finishes them at once (whole()).
  let field = null, hullCv = null, corrCv = null, vestCv = null, built = false, keep = o.keep !== false;
  const inside = (x, y) => field[y * W + x] < 0.5;
  const leaf = (pick, paint) => { const L = layer(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x, y) && pick(x, y)) L.set(x, y, paint(x, y)); return L; };
  const plate = (x, y, R) => ramp(R.slice(1, 6), 0.68 - (y - O.box[1]) / 520 - Math.abs(x - CX) / 900, x, y);
  const parts = {}, polar = [], rim = [], walk = []; let puffs = [];
  const IX = 87, IY = 37, IS = 226, IR = 113, TAU = Math.PI * 2, BL = P.S.slice(1, 6);
  const steps = (function* () {
    const hull = yield* paintHull(k, O); field = hull.field; yield;
    hullCv = toCanvas(env, hull.L); yield;
    { const L = layer(); for (let y = 0; y < H; y += 60) { paintCorridor(k, 0, L, y, Math.min(H, y + 60)); yield; } corrCv = walk[0] = toCanvas(env, L); yield; } // step 0 of the walk is the corridor itself
    { const L = layer(); for (let y = 0; y < H; y += 75) { paintVestibule(k, L, y, Math.min(H, y + 75)); yield; } vestCv = toCanvas(env, L); yield; }
    if (type === "plug") { // one slab: a raised panel, a porthole, a wheel handle
      const L = leaf(() => true, (x, y) => plate(x, y, P.S)); yield;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!inside(x, y)) continue; const d = field[y * W + x]; if (d > -3) L.set(x, y, d > -1.5 ? D : P.S[6]); else if (Math.abs(d + 18) < 0.6) L.set(x, y, P.S[1]); else if (Math.abs(d + 19) < 0.6) L.set(x, y, P.S[5]); }
      for (let y = 70; y < 120; y++) for (let x = 172; x < 228; x++) { const r = Math.hypot((x - 200) / 26, (y - 95) / 22); if (r < 1) L.set(x, y, r > 0.82 ? (y < 95 ? P.S[1] : P.S[5]) : ramp([[8, 14, 28], [20, 36, 60], [44, 72, 104]], 0.6 - (y - 70) / 70, x, y)); else if (r < 1.1) L.set(x, y, D); }
      for (let a = 0; a < 6.28; a += 0.01) { for (const rr of [16, 17]) L.set(Math.round(200 + Math.cos(a) * rr), Math.round(176 + Math.sin(a) * rr), rr === 16 ? P.S[6] : D); }
      for (let i = -16; i < 17; i++) { L.set(200 + i, 176, P.S[5]); L.set(200, 176 + i, P.S[5]); }
      parts.slab = toCanvas(env, L);
    } else if (type === "blast") { // two leaves meeting on a toothed seam, warning paint on their edges, ribs, keepers for the bars
      const seam = (y) => { const t = ((y - O.box[1]) % 20 + 20) % 20 / 20; return CX + Math.round((t < 0.5 ? t * 2 : 2 - t * 2) * 8 - 4); };
      const paint = (x, y) => { const sx = seam(y), i = Math.abs(x - sx); if (i < 1) return D; if (i < 10) return (((y - O.box[1] + i) % 12) < 6) ? ramp(P.HAZ.slice(1), 0.75 - i / 24, x, y) : P.HAZ[0]; if (i < 11) return D;
        if ((y - O.box[1]) % 58 === 40) return P.S[5]; if ((y - O.box[1]) % 58 === 41) return D; return plate(x, y, P.S); };
      parts.left = toCanvas(env, leaf((x, y) => x < seam(y), paint)); yield; parts.right = toCanvas(env, leaf((x, y) => x >= seam(y), paint));
      parts.bars = [112, 186];
    } else if (type === "double") { // two tall leaves with brass trim and a porthole each, hinged at the sides
      const paint = (x, y) => { const left = x < CX, ex = left ? x - 118 : 282 - x, d = field[y * W + x]; if (Math.abs(x - CX) < 1) return D; if (d > -3) return d > -1.5 ? D : P.S[5];
        if (d > -9 && d < -6) return ramp(P.S.slice(3, 7), 0.6 - y / 600, x, y); // the trim
        const px = left ? 159 : 241, r = Math.hypot((x - px) / 18, (y - 120) / 18); if (r < 1) return r > 0.8 ? (y < 120 ? P.S[3] : P.S[6]) : ramp([[30, 20, 10], [80, 56, 24], [160, 120, 60]], 0.6 - (y - 102) / 50, x, y);
        if (y > 150 && y < 240 && ex > 14 && ex < 68 && (y === 151 || y === 239 || ex === 15 || ex === 67)) return P.S[4]; // a raised panel
        return plate(x, y, P.FR); };
      parts.left = toCanvas(env, leaf((x) => x < CX, paint)); yield; parts.right = toCanvas(env, leaf((x) => x >= CX, paint));
    }
    yield;
    // the iris: each pixel's radius and angle are worked out once; a frame only turns the blades and colours them
    if (type === "iris") for (let y = IY; y < IY + IS; y++) for (let x = IX; x < IX + IS; x++) { if (x === IX && (y - IY) % 60 === 59) yield; const dx = x + 0.5 - CX, dy = y + 0.5 - CY, d = Math.hypot(dx, dy); if (d < IR) polar.push({ o: ((y - IY) * IS + (x - IX)) * 4, d, a0: Math.atan2(dy, dx) + (1 - d / IR) * 1.3, z: dz(x, y) }); }
    // where steam leaks: points on the doorway's edge, chosen once
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) { const d = field[y * W + x]; if (d > -1 && d < 1.5) rim.push([x, y]); }
    let seed = 4711; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    puffs = Array.from({ length: 30 }, () => { const [x, y] = rim[(rnd() * rim.length) | 0]; return { x, y, tb: VENT[type][0] + rnd() * (VENT[type][1] - VENT[type][0]), vx: (x - CX) * 0.15 + (rnd() - 0.5) * 20, vy: -12 - rnd() * 20, life: 0.9 + rnd() * 0.9 }; });
    for (const lv of [13, 4, 12, 2, 9, 5]) { yield; mask(lv); } // the corridor's lights stutter on through these: made now, not as the door moves
  })();
  const more = () => { if (!built && steps.next().done) built = true; return built; }, whole = () => { while (!built) more(); };
  const iris = type === "iris", IRIS_N = 24, irisFrames = [], irisIm = iris ? env.createCanvas(IS, IS).getContext("2d").createImageData(IS, IS) : null;
  function paintIris(u) { // blades from the rim to a hole of radius 113u, turning as they open
    const d8 = irisIm.data, rr = IR * u, tw0 = u * 1.1; d8.fill(0);
    for (const q of polar) { if (q.d < rr) continue;
      const turns = ((q.a0 + tw0) / TAU) * 8, f = ((turns % 1) + 1) % 1, idx = Math.floor(((turns % 8) + 8) % 8);
      let c; if (q.d - rr < 1.5) c = P.S[6]; else if (f < 0.05) c = D; else if (f < 0.1) c = P.S[5];
      else { const t = Math.max(0, Math.min(1, 0.35 + (idx & 1) * 0.25 + (1 - q.d / IR) * 0.2 - f * 0.15)) * (BL.length - 1), lo = Math.floor(t); c = BL[Math.min(BL.length - 1, lo + (q.z < t - lo ? 1 : 0))]; }
      d8[q.o] = c[0]; d8[q.o + 1] = c[1]; d8[q.o + 2] = c[2]; d8[q.o + 3] = 255; }
    const cv = env.createCanvas(IS, IS); cv.getContext("2d").putImageData(irisIm, 0, 0); return cv;
  }
  /** The iris i/IRIS_N open, painted the first time it is asked for (warm() paints them ahead, one a frame). */
  const irisFrame = (i) => irisFrames[i] || (irisFrames[i] = paintIris(i / IRIS_N));
  const masks = [], mask = (lv) => masks[lv] || (masks[lv] = ditherMask(env, lv));
  /** Her corridor is dark behind the shut door; as the door moves its lights stutter on. A mask level, 0 = lit. */
  const moveAt = DOOR_EVENTS[type].find((e) => e[1] === "move")[0];
  const lightsOut = (t) => { const a = t - moveAt - 0.15; if (a < 0) return 13; const F = [[0.08, 4], [0.16, 12], [0.22, 2], [0.32, 9], [0.4, 0], [0.46, 5]]; for (const [until, lv] of F) if (a < until) return lv; return 0; };
  const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const css = (c) => "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
  // the walk: WALK corridors a step apart, painted a few rows at a time (prepare) while the door opens
  const job = { i: 1, y: 0, L: null }; // step 0 is the corridor already painted
  // Steam: every puff's pixels go on one picture that is laid on with a single call. The last puff to touch a pixel wins,
  // as when each pixel was its own call. Only where the view is drawn 1:1 (shifted by whole pixels at most); otherwise a call a pixel.
  const PM = 8, PW = W + 2 * PM, PH = H + 2 * PM, STEAM = ["#eef4f8", "#b8c4d0", "#7a8696"], steamPx = new Uint32Array(3); let puffCv = null, puffX = null, puffIm = null, puff32 = null, was = null;
  function steam(c, t) {
    let plain = !keep || typeof c.getTransform !== "function" || c.globalAlpha !== 1 || c.globalCompositeOperation !== "source-over";
    if (!plain) { const m = c.getTransform(); plain = m.a !== 1 || m.b !== 0 || m.c !== 0 || m.d !== 1 || m.e !== Math.round(m.e) || m.f !== Math.round(m.f) || Math.abs(m.e) > PM || Math.abs(m.f) > PM; }
    if (!plain && !puffCv) { puffCv = env.createCanvas(PW, PH); puffX = puffCv.getContext("2d"); puffIm = puffX.createImageData(PW, PH); puff32 = new Uint32Array(puffIm.data.buffer, puffIm.data.byteOffset, PW * PH);
      const b = new Uint8ClampedArray(4), w = new Uint32Array(b.buffer); STEAM.forEach((h, i) => { b[0] = parseInt(h.slice(1, 3), 16); b[1] = parseInt(h.slice(3, 5), 16); b[2] = parseInt(h.slice(5, 7), 16); b[3] = 255; steamPx[i] = w[0]; }); }
    if (!plain && was) for (let y = was[1]; y <= was[3]; y++) puff32.fill(0, y * PW + was[0], y * PW + was[2] + 1);
    let bx0 = PW, by0 = PH, bx1 = -1, by1 = -1;
    for (const p of puffs) { const age = t - p.tb; if (age < 0 || age > p.life) continue; const a = Math.min(1, (1 - age / p.life) * 1.3), r = Math.min(16, 4 + age * 18), x0 = p.x + p.vx * age, y0 = p.y + p.vy * age;
      for (let y = Math.floor(y0 - r); y <= y0 + r; y++) for (let x = Math.floor(x0 - r); x <= x0 + r; x++) { const q = Math.hypot(x - x0, y - y0) / r; if (q > 1) continue; const v = a * (1 - q * q); if (dz(x, y) >= v) continue;
        const col = v > 0.45 ? 0 : v > 0.22 ? 1 : 2;
        if (plain) { R(c, STEAM[col], x, y, 1, 1); continue; }
        const bx = x + PM, by = y + PM; if (bx < 0 || by < 0 || bx >= PW || by >= PH) continue; // further off the view than any shift shows
        puff32[by * PW + bx] = steamPx[col]; if (bx < bx0) bx0 = bx; if (bx > bx1) bx1 = bx; if (by < by0) by0 = by; if (by > by1) by1 = by; } }
    if (plain) return;
    const now = bx1 >= 0 ? [bx0, by0, bx1, by1] : null, ux0 = Math.min(bx0, was ? was[0] : PW), uy0 = Math.min(by0, was ? was[1] : PH), ux1 = Math.max(bx1, was ? was[2] : -1), uy1 = Math.max(by1, was ? was[3] : -1);
    if (ux1 >= 0) puffX.putImageData(puffIm, 0, 0, ux0, uy0, ux1 - ux0 + 1, uy1 - uy0 + 1);
    was = now;
    if (now) c.drawImage(puffCv, bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1, bx0 - PM, by0 - PM, bx1 - bx0 + 1, by1 - by0 + 1);
  }
  function prepare(rows = 24) {
    whole();
    while (rows > 0 && job.i < WALK) { if (!job.L) job.L = layer(); const y1 = Math.min(H, job.y + rows); paintCorridor(k, job.i / WALK, job.L, job.y, y1); rows -= y1 - job.y; job.y = y1;
      if (job.y >= H) { walk[job.i] = toCanvas(env, job.L); job.i++; job.y = 0; job.L = null; } }
    return job.i >= WALK;
  }
  return {
    /** Paint up to `rows` rows of the walk; true once every step of it is ready. */
    prepare, get walkReady() { return built && job.i >= WALK; },
    /** True once her door is painted (warm() paints a step of it a call). */
    get whole() { return built; },
    /** false: steam is drawn a call a pixel, as it is where the view is scaled. */
    setKeep(on) { keep = !!on; },
    /** Paint one more step of the door's own opening ahead of time (the iris); true when there is nothing left to paint. */
    warm() { if (!built) { more(); return false; } if (!iris) return true; for (let i = 0; i < IRIS_N; i++) if (!irisFrames[i]) { irisFrame(i); return false; } return true; },
    /** The corridor `ribs` ribs further in (wraps), or null while the walk is still being painted. */
    walkAt(ribs) { whole(); if (job.i < WALK) return null; const f = ((ribs % 1) + 1) % 1; return walk[Math.floor(f * WALK) % WALK]; },
    type, events: DOOR_EVENTS[type], length: Math.max(...DOOR_EVENTS[type].map((e) => e[0])),
    /** The doorway's centre (where the corridor's far end is). */
    centre: { x: CX, y: CY }, box: O.box, get hull() { whole(); return hullCv; }, get corridor() { whole(); return corrCv; }, get vestibule() { whole(); return vestCv; },
    /** The door t seconds into opening: behind it the far wall of her corridor (close), the door, hull and frame, steam, the lamp. */
    draw(c, t) { whole(); c.drawImage(vestCv, 0, 0); const lv = lightsOut(t); if (lv) c.drawImage(mask(lv), 0, 0); this.front(c, t); },
    /** Everything in front of the corridor: the door, the hull and frame, steam, the lamp (the doorway left clear). */
    front(c, t) {
      whole();
      if (type === "plug") { const p = ease((t - 0.5) / 0.3), s = ease((t - 0.85) / 1.15) * 200, k = 1 - (8 * p) / O.box[3]; c.drawImage(parts.slab, 0, 0, W, H, Math.round(CX - CX * k - s), Math.round(CY - CY * k), Math.round(W * k), Math.round(H * k)); }
      else if (type === "blast") { const g = t < 0.9 ? 0 : t < 1.0 ? 3 * ease((t - 0.9) / 0.1) : 3 + 104 * ease((t - 1.0) / 1.0), b = ease(t / 0.45);
        c.drawImage(parts.left, -Math.round(g), 0); c.drawImage(parts.right, Math.round(g), 0);
        if (g < 1) for (const y of parts.bars) { const x = CX - 26 - Math.round(b * 24); R(c, css(D), x - 1, y - 5, 46, 11); R(c, css(P.S[4]), x, y - 4, 44, 9); R(c, css(P.S[6]), x, y - 4, 44, 1); R(c, css(P.S[1]), x, y + 3, 44, 1); R(c, css(P.HAZ[1]), x + 40, y - 1, 3, 3); } }
      else if (type === "iris") { const i = Math.round(ease((t - 0.6) / 1.2) * IRIS_N); if (i < IRIS_N) c.drawImage(irisFrame(i), IX, IY); }
      else if (type === "double") { const a = ease((t - 0.55) / 1.2), w = Math.max(6, Math.round(82 * Math.cos(a * 1.35))), dark = Math.round(a * 10);
        c.drawImage(parts.left, 118, 0, 82, H, 118, 0, w, H); c.drawImage(parts.right, 200, 0, 82, H, 282 - w, 0, w, H);
        if (dark) for (const x0 of [118, 282 - w]) c.drawImage(mask(dark), x0, 36, w, 230, x0, 36, w, 230); } // turned away from the light
      c.drawImage(hullCv, 0, 0);
      steam(c, t);
      const done = DOOR_EVENTS[type].find((e) => e[1] === "move")[0], lamp = t < 0.05 ? "#a01c10" : t < done ? "#ffb030" : "#5aff7a";
      R(c, css(D), 186, 4, 28, 12); R(c, css(P.S[2]), 187, 5, 26, 10); R(c, lamp, 189, 7, 22, 6); R(c, "#ffffff", 190, 7, 6, 1);
      R(c, t < done ? "#ff3a28" : "#5aff7a", 330, 128, 18, 8);
    },
  };
}
