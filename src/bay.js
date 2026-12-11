// The bay at the dock (boarding, src/entry.js): the hangar, lit the live way (flat colour underneath, light laid over it
// each frame: a cone under each lamp, a pool where it lands, dust turning in it, the warning lamps washing the posts red),
// the bay alive (a control room with an operator, crew on the gallery, a hoist that swings, steam now and then, a welder at
// her leg, two crew talking, one going through the crates, a deck tug), the terminal the pilot picks ships at, the lift that
// takes him up to her door, and her door opening on her own picture. People are the game's: it hands boarding a
// person(ctx, who, x, soles, pose) that draws one (cockpit-gen draws none of its own). Everything moves from the time alone.
import { W, H } from "./util.js";

export const FLOOR = 236, GROUND = 250; // the row her feet stand on; the row the pilot's soles and the lift's base stand on (nearer us)
export const TERM_X = 26, MAN_X = 31, LIFT_W = 20; // the terminal's left edge, where the pilot stands at it (his middle), the lift's width
const LAMPS = [70, 200, 330], LAMPC = "255,226,162";
const DECK = ["#05060a", "#0b0d13", "#12151d", "#1a1e28", "#242a36", "#313847", "#454e60", "#6a748a"], HZ = ["#c8961e", "#141008"];
const hexA = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const DK = DECK.map(hexA);
export const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const mix = (a, b, t) => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const flat = (r, t) => r[Math.max(0, Math.min(r.length - 1, Math.round(Math.max(0, Math.min(1, t)) * (r.length - 1))))];

/** The hangar, flat: wall plates, girders, the lamps' housings, a gallery and the control room's frame, pipes, drums and crates, the deck. No light on it: that is laid on live. */
export function paintBay(L) {
  let seed = 91; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const WALL = DK.slice(1, 5), DK0 = DK.slice(0, 5);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) L.set(x, y, y < FLOOR ? flat(WALL, 0.2 + y / 560 - Math.abs(x - 200) / 1600) : flat(DK0, 0.6 - (y - FLOOR) / 150));
  for (let y = 40; y < FLOOR; y += 48) for (let x = 0; x < W; x++) { L.set(x, y, DK[0]); L.set(x, y + 1, DK[4]); } // wall plate seams
  for (let x = 0; x < W; x += 64) for (let y = 0; y < FLOOR; y++) if ((y % 48) > 1) L.set(x + ((y / 48) | 0) * 9, y, DK[1]); // the plates' upright joints, staggered
  for (const gx of [20, 120, 280, 380]) for (let y = 0; y < FLOOR; y++) for (let i = 0; i < 12; i++) L.set(gx - 6 + i, y, i === 0 || i === 11 ? DK[0] : flat(DK.slice(2, 7), 0.9 - i / 14)); // girders, lit on the left
  for (const gx of [20, 120, 280, 380]) for (let y = 10; y < FLOOR; y += 22) { L.set(gx, y, DK[6]); L.set(gx + 1, y + 1, DK[0]); }
  for (const lx of LAMPS) for (let i = -12; i < 12; i++) { L.set(lx + i, 7, DK[0]); L.set(lx + i, 8, DK[5]); L.set(lx + i, 10, [230, 200, 140]); L.set(lx + i, 11, DK[0]); } // the lamps' housings (the tube is lit live)
  // the gallery: a walkway across the bay on brackets, its rail in front of whoever walks it
  for (let x = 0; x < W; x++) { L.set(x, 111, DK[0]); L.set(x, 112, DK[6]); L.set(x, 113, DK[4]); L.set(x, 114, DK[0]); }
  for (let x = 8; x < W; x += 52) for (let j = 0; j < 8; j++) { L.set(x + j, 115 + j, DK[0]); L.set(x + j, 114 + j, DK[3]); }
  // the control room over the bay: its frame (the window band is lit live)
  for (let y = 56; y < 84; y++) for (let x = 136; x < 264; x++) L.set(x, y, y === 56 || y === 83 || x === 136 || x === 263 ? DK[0] : y === 57 ? DK[6] : DK[3]);
  // a pipe run low on the wall, a valve where the steam comes off
  for (let x = 0; x < W; x++) { L.set(x, 196, DK[0]); L.set(x, 197, DK[6]); L.set(x, 198, DK[4]); L.set(x, 199, DK[3]); L.set(x, 200, DK[0]); if (x % 46 === 0) for (let j = 195; j < 202; j++) { L.set(x, j, DK[0]); L.set(x + 1, j, DK[5]); } }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) L.set(306 + i, 190 + j, i === 0 || j === 0 ? DK[0] : [150, 40, 28]);
  // drums and crates on the deck at the left, by the terminal (the far side of the walkway the pilot takes)
  const box = (x, y, w, h, c0, c1) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) L.set(x + i, y + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? DK[0] : j === 1 ? c1 : (j + i * 3) % 11 === 0 ? DK[0] : c0); };
  box(2, 218, 20, 18, [58, 74, 62], [92, 116, 98]); box(4, 204, 16, 14, [74, 66, 44], [112, 100, 68]); box(372, 222, 24, 14, [58, 74, 62], [92, 116, 98]);
  for (const dx of [356, 364]) for (let j = 0; j < 14; j++) for (let i = 0; i < 7; i++) L.set(dx + i, 222 + j, i === 0 || i === 6 ? DK[0] : j % 5 === 0 ? DK[1] : [44, 70, 120]);
  for (let x = 0; x < W; x++) { L.set(x, FLOOR, DK[6]); L.set(x, FLOOR + 1, DK[0]); for (let y = FLOOR + 2; y < FLOOR + 6; y++) L.set(x, y, (((x + y) % 14) < 7) ? [200, 150, 40] : DK[0]); } // the deck edge and its stripes
  for (let x = 0; x < W; x += 40) for (let y = FLOOR + 6; y < H; y++) L.set(x + Math.round((y - FLOOR) * (x - 200) / 300), y, DK[0]); // deck plates running toward us
  for (let x = 0; x < W; x++) if (((x >> 3) & 1) === 0) L.set(x, GROUND + 4, DK[3]); // a painted walkway line on the deck
  for (let i = 0; i < 180; i++) { const x = (rnd() * W) | 0, y = (rnd() * H) | 0, c = L.get(x, y); if (c && c !== DK[0]) L.set(x, y, DK[rnd() < 0.5 ? 1 : 3]); }
  for (const gx of [20, 380]) for (const y of [60, 150]) { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) L.set(gx - 3 + i, y + j, i === 0 || i === 5 || j === 0 || j === 3 ? DK[0] : [70, 20, 14]); } // warning lamps on the girders
}

/** A soft oval of light in three bands, made once (drawn with globalAlpha). */
function oval(env, rx, ry, col) {
  const c = env.createCanvas(rx * 2 + 2, ry * 2 + 2), x = c.getContext("2d");
  for (let yy = -ry; yy <= ry; yy++) { const tt = 1 - (yy / ry) ** 2; if (tt <= 0) continue; const hw = rx * Math.sqrt(tt);
    for (const [k, m] of [[1, 0.35], [0.7, 0.35], [0.4, 0.4]]) { x.fillStyle = "rgba(" + col + "," + m + ")"; x.fillRect(Math.round(rx + 1 - hw * k), ry + 1 + yy, Math.round(hw * k * 2), 1); } }
  return c;
}

/** The live light and life of the bay. env: { createCanvas }. person: the game's (ctx, who, x, soles, pose) or null. */
export function createBay(env, person) {
  const ovals = {}, ov = (rx, ry, col) => ovals[rx + "," + ry + "," + col] || (ovals[rx + "," + ry + "," + col] = oval(env, rx, ry, col));
  const glow = (c, cx, cy, rx, ry, col, a) => { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(ov(rx, ry, col), Math.round(cx - rx - 1), Math.round(cy - ry - 1)); c.globalAlpha = 1; };
  const cone = (() => { const c = env.createCanvas(200, FLOOR + 10), x = c.getContext("2d"), ly = 7, y1 = FLOOR + 8, n = y1 - ly - 5; // one lamp's cone through the bay's air (the same for each)
    for (let y = ly + 5; y < y1; y++) { const f = (y - ly - 5) / n, hw = 12 + (y - ly) * 0.42, a = 0.12 * (1 - f) + 0.02; x.fillStyle = "rgba(" + LAMPC + "," + a.toFixed(3) + ")"; x.fillRect(Math.round(100 - hw), y, Math.round(hw * 2), 1); x.fillStyle = "rgba(" + LAMPC + "," + (a * 0.8).toFixed(3) + ")"; x.fillRect(Math.round(100 - hw * 0.5), y, Math.round(hw), 1); }
    return c; })();
  const level = (i, t) => { const ph = Math.floor(t * 14 + i * 31); if (i === 2 && (ph % 53 === 3 || ph % 53 === 5 || ph % 53 === 6)) return 0.35; return 0.9 + 0.1 * Math.sin(t * 1.3 + i * 2.1); }; // one tube stutters now and then; all of them breathe a little
  const R = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const who = (c, id, x, y, pose) => { if (person) person(c, id, Math.round(x), Math.round(y), pose); };
  let arc = null;
  const B = {
    /** Behind her: the control room, the gallery and its crew, the lamps' cones, a hoist, steam, the warning lamps. */
    back(c, t) {
      // the control room's window band: screens that change, an operator who moves about
      R(c, "#3a2e1c", 138, 60, 124, 18); for (let i = 0; i < 5; i++) { const sx = 142 + i * 24, on = Math.floor(t * (0.7 + i * 0.3) + i) % 3; R(c, "#0a1a14", sx, 63, 12, 7); R(c, ["#5aff8a", "#58c8ff", "#ffb040"][(i + on) % 3], sx + 1, 64 + on, 10 - on * 2, 1); R(c, "#1e7a40", sx + 1, 68, 4 + ((on * 3 + i) % 6), 1); }
      { const ox = 200 + Math.sin(t * 0.35) * 40 + Math.sin(t * 0.9) * 6, walking = Math.abs(Math.cos(t * 0.35)) > 0.3; c.save(); c.beginPath(); c.rect(138, 60, 124, 18); c.clip(); who(c, "crew4", ox, 84, { facing: walking ? (Math.cos(t * 0.35) > 0 ? "right" : "left") : "front", walk: walking ? (t * 1.8) % 1 : null }); c.restore(); }
      for (const x of [138, 168, 199, 230, 261]) R(c, "#05060a", x, 60, 1, 18);
      // crew on the gallery: one walks it end to end, one leans on the rail and looks down
      { const span = 220, ph = (t * 12) % (span * 2), x = 70 + (ph < span ? ph : span * 2 - ph); who(c, "crew0", x, 111, { facing: ph < span ? "right" : "left", walk: (t * 1.8) % 1 }); who(c, "crew1", 344 + Math.round(Math.sin(t * 0.5)), 111, { facing: "front", walk: null }); }
      for (let x = 0; x < W; x += 7) R(c, "#242a36", x, 101, 1, 10); R(c, "#454e60", 0, 100, W, 1); // the gallery rail in front of them
      // the lamps' cones, each breathing; the tube itself
      LAMPS.forEach((lx, i) => { const lv = level(i, t); c.globalAlpha = lv; c.drawImage(cone, lx - 100, 0); c.globalAlpha = 1; R(c, lv < 0.6 ? "#8a6a3a" : "#fff2c8", lx - 12, 9, 24, 1); });
      glow(c, 200, 70, 70, 16, "90,255,150", 0.08 + 0.03 * Math.sin(t * 2.2)); // the control room's glow
      // a chain hoist under the roof, swinging a little
      { const hx = 352, sw = Math.sin(t * 1.1) * 3; R(c, "#05060a", hx - 5, 12, 11, 4); R(c, "#454e60", hx - 4, 13, 9, 1); for (let y = 16; y < 84; y += 2) R(c, y % 4 ? "#454e60" : "#1a1e28", hx + sw * (y - 16) / 68, y, 1, 2); const bx = hx + sw; R(c, "#05060a", bx - 3, 84, 7, 5); R(c, "#c8961e", bx - 2, 85, 5, 3); R(c, "#454e60", bx, 89, 1, 4); R(c, "#454e60", bx - 2, 92, 3, 1); }
      // steam let off from the valve on the pipe run, now and then
      { const s = (t + 1.5) % 5.5; if (s < 2.2) for (let n = 0; n < 6; n++) { const a = s - n * 0.12; if (a < 0) continue; const px = 308 + Math.sin(n * 2.1 + a * 2) * (2 + a * 4), py = 190 - a * 22, r = 1.5 + a * 3.5; c.globalAlpha = Math.max(0, 0.5 * (1 - a / 2.2)); c.fillStyle = "#aab4c4"; c.beginPath(); c.arc(px, py, r, 0, 6.283); c.fill(); c.globalAlpha = 1; } }
      // the warning lamps on the girders turn about
      for (const [gx, o] of [[20, 0], [380, 1]]) for (const y of [60, 150]) { const lit = ((t + o + (y > 100 ? 0.5 : 0)) % 2) < 1; R(c, lit ? "#ff5a30" : "#46140c", gx - 2, y + 1, 4, 2); if (lit) R(c, "#ffd0b0", gx - 1, y + 1, 2, 1); }
    },
    /** Her own lights: red on her tail, green at her nose, a strobe under her; her engines only when eng > 0 (never at the dock). */
    lamps(c, A, ox, t, eng = 0, q = {}) {
      const oy = q.oy | 0, burn = Math.round((q.burn || 1) * 4) / 4; // q: { oy } she is off her skids by so much; { steady } her lamps hold lit (she is awake); { burn } how long her flames are (1: idling)
      const lamp = (x, y, core, halo, lit) => { y += oy; if (!lit) { R(c, halo, ox + x - 1, y - 1, 3, 3); return; } R(c, core, ox + x - 1, y - 1, 3, 3); R(c, "#ffffff", ox + x, y); glow(c, ox + x, y, 6, 6, halo === "#b02414" ? "255,74,48" : halo === "#1a9a44" ? "90,255,138" : "200,220,255", 0.5); };
      if (A.tail) lamp(A.tail[0], A.tail[1], "#ff4a30", "#b02414", q.steady || (t % 1.2) < 0.5);
      if (A.nose) lamp(A.nose[0], A.nose[1], "#5aff8a", "#1a9a44", q.steady || ((t + 0.6) % 1.2) < 0.5);
      const st = t % 1.6; if (A.belly && (st < 0.08 || (st > 0.16 && st < 0.24))) lamp(A.belly[0], A.belly[1], "#ffffff", "#8aa8d8", true);
      if (eng > 0) for (const [ex, ey0] of A.engines || []) { const ey = ey0 + oy, f = (Math.sin(t * 23 + ey0) + 1) / 2, len = Math.round(16 * burn), hw = burn > 1.6 ? 4 : 3; // they light only once she is boarded and shut
        for (let i = 0; i < len; i++) for (let j = -hw; j <= hw; j++) { const a = eng * (1 - i / ((10 + f * 5) * burn)) * (1 - Math.abs(j) / (hw + 1)); if (a > 0.15) R(c, a > 0.6 ? "#e4f6ff" : a > 0.35 ? "#78c4ff" : "#2a5a9a", ox + ex - i, ey + j); }
        glow(c, ox + ex - Math.round(10 * burn), ey, Math.round(22 * burn), 8, "120,196,255", 0.35 * eng); glow(c, ox + ex - Math.round(14 * burn), FLOOR + 4, Math.round(34 * burn), 5, "120,196,255", 0.25 * eng * (burn > 1 ? 1.6 : 1)); }
    },
    /** The bay's terminal: a short post with a slanted head and a lit screen (which ship is picked: n of count). The pilot stands in front with his back to us and hides most of it. */
    terminal(c, t, n, count, busy) { const x = TERM_X, y = GROUND - 1;
      R(c, DECK[0], x - 2, y + 1, 16, 2); R(c, DECK[0], x, y - 1, 10, 2); R(c, DECK[5], x + 1, y - 1, 8, 1); R(c, DECK[0], x + 3, y - 12, 4, 11); R(c, DECK[4], x + 4, y - 12, 2, 11); R(c, DECK[6], x + 4, y - 12, 1, 11); // foot and post
      R(c, DECK[0], x - 2, y - 21, 14, 10); R(c, DECK[5], x - 1, y - 20, 12, 8); R(c, DECK[7], x - 1, y - 20, 12, 1); // head
      R(c, "#06140c", x, y - 19, 10, 5); R(c, busy && Math.floor(t * 10) % 2 ? "#d8ffe0" : "#5aff8a", x + 1, y - 18, 8, 1); for (let i = 0; i < count; i++) R(c, i === n ? "#d8ffe0" : "#1e7a40", x + 1 + i * 2, y - 16, 1, 2); // the screen: the ships, the picked one bright
      R(c, Math.floor(t * 2) % 2 ? "#ffc030" : "#6a4810", x + 9, y - 12, 1, 1); },
    /** The lift: a base on the deck in front of her door, a piston and guide rods, a platform with a rail. x: its left edge; top: the platform's deck (where soles stand). */
    lift(c, x, top, moving, t) { const w = LIFT_W, by = GROUND + 1, gap = by - 3 - (top + 2);
      R(c, DECK[0], x - 1, by - 3, w + 2, 4); R(c, DECK[5], x, by - 2, w, 2); R(c, DECK[7], x, by - 2, w, 1); for (let i = 0; i < w; i++) if ((i >> 1) & 1) R(c, HZ[0], x + i, by - 1, 1, 1); // base
      if (gap > 0) { for (const gx of [x + 2, x + w - 4]) { R(c, DECK[0], gx, top + 2, 2, gap); R(c, DECK[6], gx, top + 2, 1, gap); } // guide rods
        const sl = Math.min(gap, 8); R(c, DECK[0], x + w / 2 - 3, by - 3 - sl, 6, sl); R(c, DECK[4], x + w / 2 - 2, by - 3 - sl, 4, sl); // the sleeve
        if (gap > 8) { R(c, "#aab8c8", x + w / 2 - 1, top + 2, 2, gap - 8); R(c, "#e6f0fa", x + w / 2 - 1, top + 2, 1, gap - 8); } } // the piston, chrome
      R(c, DECK[0], x - 1, top, w + 2, 3); R(c, DECK[6], x, top, w, 1); R(c, DECK[4], x, top + 1, w, 1); for (let i = 0; i < w; i++) if (((i + 1) >> 1) & 1) R(c, HZ[0], x + i, top + 2, 1, 1); // platform, hazard edge
      R(c, DECK[0], x, top - 9, 1, 9); R(c, DECK[0], x, top - 9, 7, 1); R(c, DECK[6], x, top - 8, 1, 8); R(c, DECK[5], x + 1, top - 5, 6, 1); // a rail on its outer end
      if (moving && Math.floor(t * 6) % 2) { R(c, "#ffc030", x - 1, top - 11, 2, 2); glow(c, x, top - 10, 8, 6, "255,192,48", 0.4); } },
    /** In front: a welder at her forward leg (wx), two crew talking, one going through the crates, a deck tug crossing. */
    front(c, t, wx0, st = {}) { // st: { back } 0..1 the welder steps back from her; { watch } an x the two talking turn to; { wave } one of them raises an arm
      const bk = st.back || 0, wx = wx0 - Math.round(30 * bk);
      { const burst = !bk && (t % 3.4) < 2.1, on = burst && hash(Math.floor(t * 18), 3) > 0.35; arc = on ? [wx + 5, GROUND - 6] : null; who(c, "crew2", wx, GROUND, bk > 0 && bk < 1 ? { facing: "left", walk: (t * 1.8) % 1 } : { facing: "right", walk: null, act: bk ? null : "weld" });
        if (on) { const [ax, ay] = arc; R(c, "#ffffff", ax - 1, ay - 1, 2, 2); for (let n = 0; n < 7; n++) { const a = hash(Math.floor(t * 18), n + 9) * 3.14, d = 2 + hash(Math.floor(t * 18), n + 40) * 9; R(c, n % 3 ? "#ffd070" : "#ffffff", ax + Math.cos(a) * d, ay - Math.sin(a) * d * 0.7 + d * d * 0.03); } } }
      { const look = st.watch != null, f0 = look ? (st.watch < 336 ? "left" : "right") : "right", f1 = look ? (st.watch < 346 ? "left" : "right") : "left", up = st.wave ? (Math.floor(t * 5) % 2 ? -1 : 0) : null;
        who(c, "crew0b", 336, GROUND + 3, { facing: st.wave ? "front" : f0, walk: null, act: st.wave ? "wave" : look ? null : "chat", bob: up != null ? up : look ? 0 : Math.floor(t * 1.6) % 2 }); who(c, "crew1b", 346, GROUND + 3, { facing: f1, walk: null, act: look ? null : "chat", bob: look ? 0 : Math.floor(t * 1.6 + 1) % 2 }); }
      who(c, "crew3", 14, GROUND - 14, { facing: "back", walk: null, act: "search", bob: Math.floor(t * 1.3) % 2 });
      { const x = ((t * 30 + 300) % 640) - 120, y = H - 16, bob = Math.floor(t * 8) % 2; // a deck tug with a crate, its lamp turning
        R(c, "#05060a", x, y + 3, 26, 8); R(c, "#c8961e", x + 1, y + 4, 24, 6); R(c, "#f2c040", x + 1, y + 4, 24, 1); for (let i = 2; i < 24; i += 6) R(c, "#141008", x + i, y + 7, 3, 2);
        R(c, "#05060a", x + 17, y - 4, 9, 8); R(c, "#313847", x + 18, y - 3, 7, 6); R(c, "#58c8ff", x + 19, y - 2, 4, 3); R(c, "#05060a", x + 1, y - 5, 14, 9); R(c, "#4e6258", x + 2, y - 4, 12, 7); R(c, "#aa3c28", x + 2, y - 1, 12, 1);
        for (const ux of [x + 4, x + 20]) { R(c, "#05060a", ux - 2, y + 9, 5, 4); R(c, "#454e60", ux - 1 + bob, y + 10, 2, 2); }
        const lit = Math.floor(t * 4) % 2; R(c, lit ? "#ffc030" : "#6a4810", x + 20, y - 6, 2, 2); if (lit) glow(c, x + 21, y - 5, 7, 6, "255,192,48", 0.45); }
    },
    /** Over everything: the pools on the deck, dust in the lamps, the warning lamps' red, the terminal's green, the welder's blue, her door's light, the lift's lamp. */
    over(c, t, st) {
      LAMPS.forEach((lx, i) => { const lv = level(i, t); glow(c, lx, FLOOR + 22, 80, 14, LAMPC, 0.22 * lv); glow(c, lx, 60, 50, 40, LAMPC, 0.05 * lv);
        for (let m = 0; m < 12; m++) { const s1 = ((m * 2654435761 + i * 977) >>> 0) % 1000 / 1000, s2 = ((m * 40503 + i * 131) >>> 0) % 997 / 997, n = FLOOR - 20, y = 14 + ((s1 * n + t * (3 + s2 * 5)) % n), hw = (12 + y * 0.42) * 0.85, x = lx + (s2 * 2 - 1) * hw + Math.sin(t * 0.9 + m) * 2, tw = 0.5 + 0.5 * Math.sin(t * 3 + m * 1.7);
          c.fillStyle = "rgba(" + LAMPC + "," + (lv * (0.15 + 0.35 * tw * (1 - y / n))).toFixed(3) + ")"; c.fillRect(Math.round(x), Math.round(y), 1, 1); } });
      for (const [gx, o] of [[20, 0], [380, 1]]) for (const y of [60, 150]) { const ph = ((t + o + (y > 100 ? 0.5 : 0)) % 2), a = ph < 1 ? Math.sin(ph * Math.PI) : 0; glow(c, gx, y + 2, 14, 10, "255,80,40", 0.2 * a); }
      glow(c, TERM_X + 5, GROUND - 16, 14, 12, "90,255,138", 0.12 + 0.04 * Math.sin(t * 5) + (st.busy ? 0.1 : 0));
      if (arc) { glow(c, arc[0], arc[1], 12, 9, "150,200,255", 0.3); glow(c, arc[0], GROUND + 2, 14, 3, "150,200,255", 0.25); }
      if (st.door > 0.02 && st.d) { const d = st.d; glow(c, d.x + d.w / 2, d.y + d.h / 2, Math.round(d.w * 1.5), Math.round(d.h * 0.9), st.light, 0.14 * st.door); glow(c, d.x + d.w / 2 - 4, d.y + d.h + 3, 22, 4, st.light, 0.24 * st.door); }
    },
    /** The deck shines a little: a faint mirror of what stands on it. */
    mirror(c) { const src = c.canvas; for (let r = 0; r < 22; r++) { c.globalAlpha = 0.14 * (1 - r / 22); c.drawImage(src, 0, FLOOR - 1 - r, W, 1, 0, FLOOR + 7 + r, W, 1); } c.globalAlpha = 1; },
  };
  return B;
}

/** A door's opening by kind: is x, y inside it (grown by g). */
export const doorShape = (type, d) => { const cx = d.x + d.w / 2, cy = d.y + d.h / 2; return (x, y, g = 0) => { x += 0.5; y += 0.5;
  if (type === "iris") return Math.hypot((x - cx) / (d.w / 2 + g), (y - cy) / (d.h / 2 + g)) <= 1;
  if (type === "double") { const ry = d.y + d.w / 2; return x >= d.x - g && x < d.x + d.w + g && y < d.y + d.h + g && (y >= ry || Math.hypot(x - cx, y - ry) <= d.w / 2 + g); }
  const r = type === "plug" ? Math.min(6, d.w / 3) + g : 1, qx = Math.max(0, Math.abs(x - cx) - (d.w / 2 + g - r)), qy = Math.max(0, Math.abs(y - cy) - (d.h / 2 + g - r)); return Math.hypot(qx, qy) <= r; }; };

/** Her door on her own picture, opened by a (0 shut .. 1 open), its own way: the plug sinks and slides aft, the blast door's two leaves part,
 *  the iris blades draw back turning, the double leaves swing in. Behind it her lit corridor. push: the plug sinking in (0..1); puff: seconds
 *  since the seals let go (air round the frame). Returns { cv, x, y, open } where open is a canvas the same size, opaque where the doorway shows. */
export function openDoor(env, src, d, type, light, D, a, push, puff) {
  const m = 10, X = d.x - m, Y = d.y - m, w = d.w + m * 2, h = d.h + m * 2, s = src.getContext("2d").getImageData(X, Y, w, h);
  const oc = env.createCanvas(w, h), ox = oc.getContext("2d"), out = ox.createImageData(w, h), om = ox.createImageData(w, h);
  out.data.set(s.data); const inDoor = doorShape(type, d), cx = d.x + d.w / 2, cy = d.y + d.h / 2;
  const get = (x, y) => { x = Math.round(x) - X; y = y - Y; if (x < 0 || y < 0 || x >= w || y >= h) return D; const i = (y * w + x) * 4; return [s.data[i], s.data[i + 1], s.data[i + 2]]; };
  const set = (x, y, v, open) => { const i = ((y - Y) * w + (x - X)) * 4; out.data[i] = v[0]; out.data[i + 1] = v[1]; out.data[i + 2] = v[2]; out.data[i + 3] = 255; if (open) om.data[i + 3] = 255; };
  const inside = (x, y) => { const u = (x - d.x) / d.w, v = (y - d.y) / d.h; let col = mix(light, D, 0.3 + 0.45 * v); if (v < 0.16 && v > 0.08) col = mix(light, [255, 255, 255], 0.5); if (Math.abs(u - 0.5) < 0.06) col = mix(col, D, 0.45); if (v > 0.84) col = mix(light, D, 0.78); return col; };
  if (a > 0 || push > 0) for (let y = d.y; y < d.y + d.h; y++) for (let x = d.x; x < d.x + d.w; x++) { if (!inDoor(x, y)) continue; let v, open = false;
    if (type === "blast") { const hw = d.w / 2, sx = x < cx ? x + a * hw : x - a * hw; if ((x < cx ? sx < cx : sx >= cx)) v = get(sx, y); else { v = inside(x, y); open = true; } }
    else if (type === "plug") { const sx = x + a * (d.w + 1); if (sx < d.x + d.w) { v = mix(get(sx, y), D, 0.3 * push); if (a > 0 && sx > d.x + d.w - 1.5) v = D; } else { v = inside(x, y); open = true; } }
    else if (type === "iris") { const r = Math.hypot((x + 0.5 - cx) / (d.w / 2), (y + 0.5 - cy) / (d.h / 2)), an = Math.atan2(y - cy, x - cx) + a * 1.6, blade = 0.06 * Math.sin(an * 8); if (r < a * 1.05 + blade) { v = inside(x, y); open = true; } else v = r < a * 1.05 + blade + 0.12 ? D : get(x, y); }
    else { const k2 = 1 - a * 0.82, left = x < cx, hx = left ? d.x : d.x + d.w - 1, off = Math.abs(x - hx) / k2; if (off < d.w / 2) v = mix(get(left ? hx + off : hx - off, y), D, a * 0.45); else { v = inside(x, y); open = true; } }
    set(x, y, v, open); }
  if (puff > 0 && puff < 1.1) for (let q = 0; q < 7; q++) { const an = q * 0.9 + 0.3, px = cx + Math.cos(an) * (d.w / 2 + 1 + puff * 5), py = cy + Math.sin(an) * (d.h / 2 + 1) - puff * 6, r = 1 + puff * 2.5, fade = 1 - puff / 1.1;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const X2 = Math.round(px + i), Y2 = Math.round(py + j), qq = Math.hypot(i, j) / r; if (qq < 1 && X2 >= X && Y2 >= Y && X2 < X + w && Y2 < Y + h && hash(X2 * 7 + q, Y2 + Math.floor(puff * 20)) < (1 - qq) * fade * 0.8) { const k = ((Y2 - Y) * w + (X2 - X)) * 4; const v = mix([out.data[k], out.data[k + 1], out.data[k + 2]], [214, 226, 236], 0.8); set(X2, Y2, v, false); } } }
  ox.putImageData(out, 0, 0); const oc2 = env.createCanvas(w, h); oc2.getContext("2d").putImageData(om, 0, 0); // the doorway, for drawing whoever steps through it
  return { cv: oc, x: X, y: Y, open: oc2 };
}
