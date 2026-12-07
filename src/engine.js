// The cockpit engine: a 400x300 pixel cockpit that takes damage and runs its instruments.
// One createCockpit() call = one cockpit with all its own state. No DOM besides canvases, no game code:
// the host feeds it hits and numbers, calls update(dt), and draws cockpit.canvas wherever it likes.
import { W, H, mulberry, BAYER, lerp, clamp01, inQuad, quadMap, bbox, tex } from "./util.js";
import { MODULES, CAUTIONS, CONDITIONS, TRIM, RAMP, PHOS, STYLES, MON_STYLES, LAMP, OVERHEAD, STRUTS, WEAPONS, SCREEN_W, SCREEN_H, OILC, STEEL, WIRE, MARK_VARIANTS, FLUID_VARIANTS, FUELS, MODULE_FUEL, COOLANT, HYD } from "./data.js";
import { SHIP_DATA, ART } from "./assets.js";
import { createKit } from "./kit.js";
import { createExtras } from "./extras.js";

const FRAME_MS = 1000 / 60, GLOW_FRAMES = 150; // laser glow lasts 2.5 s
const MAX_DROPS = 6; // hanging wire bundles at once

/** The browser's canvases and images. Node hosts pass their own (node-canvas has the same shape). */
function browserEnv() {
  return {
    createCanvas: (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; },
    createImageData: (w, h) => new ImageData(w, h),
    loadImage: (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }),
  };
}

/**
 * Make a cockpit.
 * @param {object} [o]
 * @param {string} [o.ship="cockpit1"] which cockpit art and style
 * @param {number} [o.seed] seed for every random choice (same seed + same calls = same pixels)
 * @param {HTMLCanvasElement} [o.canvas] draw into this 400x300 canvas instead of a new one
 * @param {"space"|"transparent"} [o.background="transparent"] "space" draws a placeholder starfield behind the glass
 * @param {boolean} [o.ownHull=false] hits lower the hull by themselves (the lab); otherwise the host sets the hull
 * @param {Object<string,string|null>} [o.modules] module type -> condition; omitted = every module fitted and new
 * @param {object} [o.screens] { scanner(ctx, w, h, info), cpu(ctx, w, h, info) }: the game draws its own monitor pictures
 * @param {object} [o.images] { [ship]: { on, off } } already-loaded images to use instead of the embedded art
 * @param {object} [o.env] { createCanvas, createImageData, loadImage } for hosts without a DOM
 * @param {"classic"|"kit"} [o.layout="classic"] "kit": modules in slots round the cockpit (radar, monitors, weapons panel, power master, caution lamps)
 */
export function createCockpit(o = {}) {
  const env = o.env || browserEnv();
  const canvasOf = (w = W, h = H) => env.createCanvas(w, h);
  const imageData = (w = W, h = H) => env.createImageData(w, h);
  const view = o.canvas || canvasOf(), vx = view.getContext("2d"); vx.imageSmoothingEnabled = false;
  let rs = (o.seed ?? Math.random() * 2 ** 31) | 0; // the same generator as mulberry, its state kept where save() can read it
  const rnd = () => { rs = (rs + 0x6d2b79f5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const listeners = {}; const emit = (ev, d) => { for (const f of listeners[ev] || []) f(d); };
  const ownHull = !!o.ownHull, background = o.background || "transparent";
  const ownFires = o.ownFires !== false; // false: the host owns fires (fire() / extinguish()); the engine never starts one itself
  let calm = o.motion === "reduced"; // reduced motion: no kick, no edge flash, no shake
  let screens = o.screens || {}, R = {}; // R: readings from the host
  const ext = { energy: 1, power: true };
  let LAYOUT = o.layout === "kit" ? "kit" : "classic", KB = null; // KB: the built kit (housing pictures, slots, controls)
  const kit = createKit(env, o.labels || {});
  // every live effect is plotted on the same whole-pixel grid as the art
  const px = (x, y, c) => { vx.fillStyle = c; vx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  function chunk(p) { // a piece of a blown pane tumbling out into space: a flat plate of glass, lit on the edge facing the light, smaller as it goes
    const sc = p.s * (1 - 0.8 * (p.life / p.max)), vs = p.shape.map(([a, r]) => [p.x + Math.cos(a + p.a) * r * sc, p.y + Math.sin(a + p.a) * r * sc]);
    const inside = (x, y) => { let c = false; for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) { const [xi, yi] = vs[i], [xj, yj] = vs[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
    const e = Math.ceil(sc) + 1, N = 2 * e + 3, x0 = Math.round(p.x), y0 = Math.round(p.y), flat = Math.abs(Math.cos(p.a * 1.7)), sa = Math.sin(p.a), ca = Math.cos(p.a); // turning edge on, a plate is a sliver
    const g = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const di = i - e - 1, dj = j - e - 1; if ((flat >= 0.25 || Math.abs(di * sa - dj * ca) <= 0.8) && inside(x0 + di + 0.5, y0 + dj + 0.5)) g[j * N + i] = 1; }
    const lit = [], dark = [], body = [];
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (!g[k]) continue; (!g[k - 1] || !g[k - N] ? lit : !g[k + 1] || !g[k + N] ? dark : body).push(x0 + i - e - 1, y0 + j - e - 1); }
    const fill = (a, c) => { if (!a.length) return; vx.fillStyle = c; for (let k = 0; k < a.length; k += 2) vx.fillRect(a[k], a[k + 1], 1, 1); };
    vx.globalAlpha = 0.45 + 0.35 * flat; fill(body, "#a8c0e4"); vx.globalAlpha = 1; fill(dark, "#4a5a7a"); fill(lit, "#eef4ff");
    if ((p.life + p.g) % 24 < 3) px(x0, y0, "#ffffff"); // it catches the light as it turns
  }

  function line(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) px(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c); }

  // ---------- the cockpit: art, glass map, distance from each glass pixel to the frame ----------
  let ck, pane, din, paneInfo, paneList, frameList, imgOn = null, imgOff = null, ready = Promise.resolve();
  let MON_STYLE = o.monitorStyle || null, frame = 0, onA = 1, flick = 0, acc = 0;
  function loadShip(k) {
    if (!SHIP_DATA[k]) throw new Error("cockpit-gen: unknown ship " + k);
    ck = k; const d = SHIP_DATA[k];
    pane = new Int8Array(W * H); let i = 0;
    for (const run of d.rle.split(",")) { const [v, n] = run.split(":").map(Number); pane.fill(v, i, i + n); i += n; }
    paneInfo = d.panes;
    paneList = paneInfo.map(() => []); frameList = [];
    for (let j = 0; j < W * H; j++) (pane[j] >= 0 ? paneList[pane[j]] : frameList).push(j);
    // multi-source BFS: how deep each pixel sits from the glass/frame boundary (capped)
    din = new Uint8Array(W * H).fill(255); const q = [];
    for (const j of frameList) { din[j] = 0; q.push(j); }
    for (let h = 0; h < q.length; h++) { const j = q[h], x = j % W, y = (j / W) | 0, nd = din[j] + 1; if (nd > 40) continue;
      for (const k2 of [x > 0 ? j - 1 : -1, x < W - 1 ? j + 1 : -1, y > 0 ? j - W : -1, y < H - 1 ? j + W : -1]) if (k2 >= 0 && din[k2] > nd) { din[k2] = nd; q.push(k2); } }
    const given = o.images && o.images[k];
    if (given) { imgOn = given.on; imgOff = given.off; ready = Promise.resolve(); }
    else { imgOn = imgOff = null; ready = Promise.all([env.loadImage(ART[k].on), env.loadImage(ART[k].off)]).then(([a, b]) => { if (ck === k) { imgOn = a; imgOff = b; } }); }
    reset();
    return ready;
  }
  const glassAt = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && pane[y * W + x] >= 0; };
  const frameAt = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && pane[y * W + x] < 0; };
  const paneAt = (x, y) => (glassAt(x, y) ? pane[(y | 0) * W + (x | 0)] : -1);

  // ---------- pixel buffers: glass marks, glass fluids, frame damage, oil on the screen ----------
  const layer = () => { const c = canvasOf(); return { img: imageData(), c, x: c.getContext("2d"), dirty: false, ink: false }; };
  const L = { glass: layer(), fluid: layer(), frame: layer(), burn: layer(), screen: layer() };
  function put(lay, x, y, c) { // alpha-over one pixel, c = [r,g,b,a]
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return;
    lay.ink = true;
    const i = (y * W + x) * 4, d = lay.img.data, A = c[3] / 255, B = d[i + 3] / 255, oo = A + B * (1 - A); if (oo <= 0) return;
    for (let k = 0; k < 3; k++) d[i + k] = (c[k] * A + d[i + k] * B * (1 - A)) / oo;
    d[i + 3] = oo * 255; lay.dirty = true;
  }
  const flush = () => { for (const l of Object.values(L)) if (l.dirty) { l.x.putImageData(l.img, 0, 0); l.dirty = false; } };
  let S; // all damage state
  const G = (x, y, c) => { const p = paneAt(x, y); if (p >= 0 && !S.blown.has(p)) put(L.glass, x, y, c); };
  const F = (x, y, c) => { const p = paneAt(x, y); if (p >= 0 && !S.blown.has(p)) put(L.fluid, x, y, c); };
  const M = (x, y, c) => { if (frameAt(x, y)) put(L.frame, x, y, c); };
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
      if (!glassAt(x, y)) return [x, y]; // cracks stop at the frame
      G(x, y, CR); G(x + 1, y + 1, CS);
      if (branchy && r() < 0.035) crack(x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), len * (0.25 + r() * 0.3), false, r);
    }
    return [x, y];
  }
  function rays(x, y, n, lo, hi, r, from = 0, branchy = 0.3) { for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + r() * 0.7; crack(x + Math.cos(a) * from, y + Math.sin(a) * from, a, lo + r() * (hi - lo), r() < branchy, r); } }
  function hole(x, y, s, r) { G(x, y, HOLE); ring(x, y, 1.3 * s, DARK, 1, r); ring(x, y, 2.3 * s, [235, 240, 250, 230], 0.9, r); ring(x, y, 3.3 * s, CS, 0.6, r); }
  function heatChecks(cx, cy, Rr, n, r) { // fine dim cracks out of a melted spot: shorter and fainter than a bullet's
    for (let k = 0; k < n; k++) { const t = r() * 6.28, L = 2 + (r() * 3 | 0); for (let s = 0; s < L; s++) { const X = cx + Math.cos(t) * (Rr + s), Y = cy + Math.sin(t) * (Rr + s); if (!glassAt(X, Y)) break; G(X, Y, s ? CS : [150, 156, 170, 175]); } }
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
    bullet(m, r) { // a round through the glass: always a dark hole in a crushed white rim, in one of five breaks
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
      let x = m.x, y = m.y; while (glassAt(x + Math.cos(a0), y + Math.sin(a0))) { x += Math.cos(a0); y += Math.sin(a0); }
      if (glassAt(x + cb * 2, y + sb * 2)) { x += cb * 2; y += sb * 2; } // start a little in from the edge, or the first step can land on the frame
      const chips = (n) => { for (let k = 0; k < n; k++) G(x + r() * 6 - 3, y + r() * 6 - 3, k % 3 ? CS : CHIP); };
      if (v === "run") { // a long crack running in from the frame, chipped where it started
        chips(12); crack(x, y, back + (r() - 0.5) * 0.4, 50 + r() * 70, true, r); crack(x, y, back + (r() - 0.5) * 1.4, 20 + r() * 30, true, r);
      } else if (v === "gouge") { // dragged in off the frame: parallel scratches, chipped along their length
        const n = 3 + (r() * 3 | 0), len = 25 + r() * 30, spread = (r() - 0.5) * 0.25;
        for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * (2 + r()), sx = x - sb * o, sy = y + cb * o, aa = back + spread * k * 0.3, L = len * (0.6 + r() * 0.4);
          for (let s = 0; s < L; s++) { const X = sx + Math.cos(aa) * s, Y = sy + Math.sin(aa) * s; if (!glassAt(X, Y) || r() < 0.12) continue; G(X, Y, r() < 0.25 ? CHIP : CR); if (r() < 0.06) G(X + 1, Y + 1, DARK); } }
        crack(x, y, back + (r() - 0.5) * 0.6, 20 + r() * 30, true, r); chips(10);
      } else if (v === "edge") { // the frame crushed the pane's edge: chips and short cracks along it, one crack running beside it
        const t = back + Math.PI / 2, L = 18 + r() * 20;
        for (let s = -L; s <= L; s++) { let X = x + Math.cos(t) * s, Y = y + Math.sin(t) * s, g = 0;
          while (g < 12 && !glassAt(X, Y)) { X += cb; Y += sb; g++; } if (!glassAt(X, Y)) continue;
          while (g > -12 && glassAt(X + Math.cos(a0), Y + Math.sin(a0))) { X += Math.cos(a0); Y += Math.sin(a0); g--; }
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
        for (let s = 2; s < 2 + len; s++) { const rx = Math.round(x + Math.cos(a) * s), ry = Math.round(y + Math.sin(a) * s); if (!glassAt(rx, ry)) break; G(rx, ry, s === 2 ? CR : CS); } }
    },
    scrape(m, r) { // something dragged across the glass: a lit line along its run, a dark pixel under it, a gap or two
      streak(m, r, 6 + r() * 8, G, CR, CHIP, [24, 24, 32, 170], glassAt);
    },
  };
  function craze(p) { // a pane past its limit: frosted film and a dense web
    const r = mulberry(p * 977 + 3);
    for (const j of paneList[p]) { const x = j % W, y = (j / W) | 0; if ((x * 7 + y * 3) % 5 === 0) G(x, y, [215, 225, 240, 70]); }
    for (let k = 0; k < Math.max(12, paneList[p].length / 900); k++) { const j = paneList[p][(r() * paneList[p].length) | 0]; crack(j % W, (j / W) | 0, r() * 6.28, 10 + r() * 25, true, r); }
  }
  function shards(p) { // a blown pane: jagged glass left in the frame
    const r = mulberry(p * 131 + 7), ph = [r() * 6, r() * 6, r() * 6], c = paneInfo[p];
    let deep = 0; for (const j of paneList[p]) deep = Math.max(deep, din[j]); const k = Math.min(1, deep / 30); // narrow panes keep thinner edges
    for (const j of paneList[p]) {
      const x = j % W, y = (j / W) | 0, a = Math.atan2(y - c.cy, x - c.cx);
      const len = 2 * k + 9 * k * Math.abs(Math.sin(a * 5 + ph[0]) * 0.6 + Math.sin(a * 13 + ph[1]) * 0.3 + Math.sin(a * 29 + ph[2]) * 0.2);
      const d = din[j]; if (d > len) continue;
      put(L.glass, x, y, d <= 1 ? [40, 48, 60, 170] : d >= len - 1 ? [245, 250, 255, 220] : [190, 208, 232, 120]);
    }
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
      streak(m, r, 6 + r() * 6, M, STEEL[4], STEEL[4], STEEL[0], frameAt);
    },
  };
  const artC = canvasOf(), holeC = canvasOf(), artX = artC.getContext("2d"), holeX = holeC.getContext("2d");
  function redrawMarks() {
    for (const l of [L.glass, L.frame]) { l.img.data.fill(0); l.dirty = true; l.ink = false; }
    for (const p of S.crazed) if (!S.blown.has(p)) craze(p);
    for (const m of S.marks) { const r = mulberry(m.seed); if (m.onFrame) FRAME_MARKS[m.type](m, r); else if (!S.blown.has(m.p)) MARKS[m.type](m, r); }
    for (const f of S.failing) for (let i = 0; i < f.drawn; i++) webPx(f.pts[i]);
    for (const p of S.blown) shards(p);
    const hole = imageData(); // the shape of the blown panes, to cut out of the art
    for (const p of S.blown) for (const j of paneList[p]) hole.data[j * 4 + 3] = 255;
    holeX.putImageData(hole, 0, 0);
    flush();
  }

  // ---------- fluids ----------
  function blob(w, x0, y0, rad, inner, edge, rough = 0) { for (let y = -rad - 1; y <= rad + 1; y++) for (let x = -rad - 1; x <= rad + 1; x++) { const e = 1 + rough * Math.sin(Math.atan2(y, x) * 5 + x0), d = Math.hypot(x, y) / (rad * e); if (d <= 1) w(x0 + x, y0 + y, d > 0.7 ? edge : inner); } }
  function film(w, x0, y0, rx, ry, c, amt) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = Math.hypot(x / rx, y / ry); if (d < 1 && (BAYER[(y0 + y) & 3][(x0 + x) & 3] + 0.5) / 16 < amt * (1 - d)) w(x0 + x, y0 + y, c); } }
  // k: "oil" a thick run that wanders and ends in a bulb, "thin" a quick 1-px streak (coolant); none: the first kind. hi: the glint at its foot
  const drip = (x, y, len, speed, c, wide, scr, k, hi) => S.drips.push({ x, y, len, cur: 0, speed, c, wide, scr: !!scr, ...(k && { k }), ...(hi && { hi }) });
  function fromBelow(spread) { const ox = 40 + rnd() * 320; return [ox, H + 4, -Math.PI / 2 + (rnd() - 0.5) * spread]; }
  function glassSpot(y0, y1) { // a point on intact glass between those rows, on the biggest pane when it can
    let big = -1; for (let q = 0; q < paneList.length; q++) if (!S.blown.has(q) && (big < 0 || paneList[q].length > paneList[big].length)) big = q;
    for (let k = 0; k < 300; k++) { const x = 20 + rnd() * 360, y = y0 + rnd() * (y1 - y0), p = paneAt(x, y); if (p >= 0 && !S.blown.has(p) && (p === big || k > 150)) return [Math.round(x), Math.round(y)]; }
    const j = paneList[0][(rnd() * paneList[0].length) | 0]; return [j % W, (j / W) | 0];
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
    const v = choose(rnd, [["splat", 2], ["crown", 1], ["smear", 1]]), cx = 40 + rnd() * 320, cy = 150 + rnd() * 130;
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
      if (v === "spray") { const [ox, oy, base] = fromBelow(0.9);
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
      } else if (v === "gob") { const [cx, cy] = glassSpot(70, 210); film(F, cx, cy, 40, 30, OIL.film, 0.6); crown(F, cx, cy, 7 + rnd() * 6, OIL, 3 + (rnd() * 4 | 0), false, "oil"); }
      else if (v === "spatter") { // droplets in a cone, each drawn out into a tail that points back where it came from
        const side = rnd() < 0.5, ox = side ? -6 : W + 6, oy = 170 + rnd() * 110, base = side ? -(0.15 + rnd() * 0.45) : Math.PI + 0.15 + rnd() * 0.45;
        for (let k = 0; k < 80 + rnd() * 40; k++) { const a = base + (rnd() - 0.5) * 0.8, s = 40 + Math.pow(rnd(), 0.8) * 300, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 0.8 + rnd() * 2.6 * (1 - s / 400);
          for (let j = 1, n = 2 + rad * 3; j < n; j++) F(x - Math.cos(a) * j, y - Math.sin(a) * j, j < n * 0.5 ? OIL.core : OIL.body);
          oilDrop(F, x, y, rad); if (rad > 1.8 && rnd() < 0.3) drip(x, y + rad, 6 + rnd() * 20, 0.06 + rnd() * 0.08, OIL.core, false, false, "oil"); }
      }
      if (rnd() < 0.6) oilOnScreen();
    },
    reactor() { // coolant, thin and quick, green or blue: a fine mist, a pinhole jet that arcs up the glass, or beads sweated over a wide patch
      const v = choose(rnd, FLUID_VARIANTS.reactor, wantV), C = COOLANT[rnd() < 0.5 ? 0 : 1], BEAD = [...C.bead, 210], HI = [...C.hi, 230], RUN = [...C.bead, 150];
      const bead = (x, y, rad) => { blob(F, x, y, rad, BEAD, BEAD); if (rad >= 0.9) F(x - 1, y - 1, HI); };
      const run = (x, y, len) => drip(x, y, len, 0.35 + rnd() * 0.6, RUN, false, false, "thin", HI);
      if (v === "mist") { const [ox, oy, base] = fromBelow(0.5);
        film(F, Math.round(ox + Math.cos(base) * 120), Math.round(oy + Math.sin(base) * 120), 80, 55, [...C.film, 40], 0.9);
        for (let k = 0; k < 1100; k++) { const a = base + (rnd() - 0.5) * 1.1, s = 20 + Math.pow(rnd(), 0.7) * 220; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...C.mist, 110 + rnd() * 100]); }
        for (let k = 0; k < 40; k++) { const a = base + (rnd() - 0.5) * 1, s = 40 + rnd() * 180, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s; bead(x, y, 1 + rnd()); if (rnd() < 0.25) run(x, y + 2, 6 + rnd() * 18); }
      } else if (v === "jet") { // a pinhole: a fine jet arcs up the glass, beading as it goes, and bursts into mist where it lands
        const a = -Math.PI / 2 + (rnd() - 0.5) * 1.1, sp = 4 + rnd() * 1.3, gx = (rnd() - 0.5) * 0.05; let x = 40 + rnd() * 320, y = H + 2, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
        for (let k = 0; k < 160 && y > 8 && x > 0 && x < W; k++) { x += vx; y += vy; vy += 0.035; vx += gx; if (k < 3) continue;
          F(x, y, [...C.mist, 230]); F(x + 1, y, [...C.mist, 170]); if (rnd() < 0.5) F(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, [...C.mist, 150]);
          if (rnd() < 0.3) bead(x + (rnd() - 0.5) * 4, y + (rnd() - 0.5) * 4, 0.9 + rnd() * 0.8); if (rnd() < 0.07) run(x, y + 1, 8 + rnd() * 30);
          if (vy > 1.2) break; }
        for (let k = 0; k < 320; k++) { const t = rnd() * 6.28, d = Math.pow(rnd(), 0.6) * 26; F(x + Math.cos(t) * d, y + Math.sin(t) * d * 0.7, [...C.mist, 90 + rnd() * 110]); }
        for (let k = 0; k < 10; k++) { const t = rnd() * 6.28, d = rnd() * 20, bx = x + Math.cos(t) * d, by = y + Math.sin(t) * d * 0.7; bead(bx, by, 0.8 + rnd()); if (rnd() < 0.4) run(bx, by + 2, 10 + rnd() * 40); }
      } else { // beads of every size over a wide patch, the big ones running in thin fast streaks
        const [cx, cy] = glassSpot(60, 220); film(F, cx, cy, 80, 55, [...C.film, 30], 0.45);
        for (let k = 0; k < 140 + rnd() * 60; k++) { const t = rnd() * 6.28, d = Math.sqrt(rnd()), x = cx + Math.cos(t) * d * 90, y = cy + Math.sin(t) * d * 60, big = rnd() < 0.25;
          bead(x, y, big ? 1.3 + rnd() * 0.9 : 0.7 + rnd() * 0.5); if (rnd() < (big ? 0.6 : 0.15)) run(x, y + 2, 6 + rnd() * 40); }
      }
    },
    hydraulics() { // hydraulic fluid, red and thinner than oil: spatter from the side, a pulsing jet, or a fine mist with a few big splats
      const v = choose(rnd, FLUID_VARIANTS.hydraulics, wantV), side = rnd() < 0.5, ox = side ? -4 : W + 4, oy = 160 + rnd() * 100, base = (side ? 0 : Math.PI) + (rnd() - 0.5) * 0.6;
      const splat = (x, y, rad) => { blob(F, x, y, rad, HYD.core, HYD.rim, 0.3); F(x - rad * 0.4, y - rad * 0.4, HYD.hi); };
      const run = (x, y, wide) => drip(x, y, 6 + rnd() * 24, 0.3 + rnd() * 0.4, HYD.core, wide, false, null, HYD.hi);
      if (v === "spatter") {
        for (let k = 0; k < 7 + rnd() * 4; k++) { const a = base + (rnd() - 0.5) * 0.7, s = 30 + rnd() * 170, x = ox + Math.cos(a) * s, y = oy + Math.sin(a) * s, rad = 2 + rnd() * 4;
          splat(x, y, rad); if (rnd() < 0.5) run(x, y + rad - 1, rad > 3.5); }
        for (let k = 0; k < 160; k++) { const a = base + (rnd() - 0.5) * 0.9, s = 20 + rnd() * 220; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, HYD.rim); }
      } else if (v === "jet") { // pulsing: spurts strung along an arc, a run under most of them
        const sp = 4 + rnd() * 1.5, a = (side ? -0.35 : Math.PI + 0.35) + (rnd() - 0.5) * 0.4; let x = ox, y = oy, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
        let ph = 0, on = 4 + (rnd() * 3 | 0), off = 2 + (rnd() * 4 | 0);
        for (let k = 0; k < 120 && x > -8 && x < W + 8 && y < H; k++) { x += vx * (0.85 + rnd() * 0.3); y += vy; vy += 0.04; ph++;
          if (ph > on + off) { ph = 0; on = 3 + (rnd() * 4 | 0); off = 1 + (rnd() * 5 | 0); }
          if (ph > on) { if (rnd() < 0.3) F(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, HYD.rim); continue; }
          const rad = 0.9 + (ph === (on >> 1) ? 1 + rnd() : 0) + rnd() * 0.6; splat(x + (rnd() - 0.5) * 2, y + (rnd() - 0.5) * 2, rad); if (ph === on && rnd() < 0.7) run(x, y + rad, rad > 2); }
      } else { // a fine red mist, and a few big splats with crowns
        for (let k = 0; k < 600; k++) { const a = base + (rnd() - 0.5) * 0.9, s = 20 + Math.pow(rnd(), 0.8) * 230; F(ox + Math.cos(a) * s, oy + Math.sin(a) * s, [...HYD.mist, 90 + rnd() * 100]); }
        for (let k = 0; k < 2 + rnd() * 3; k++) { const a = base + (rnd() - 0.5) * 0.6, s = 60 + rnd() * 160; crown(F, ox + Math.cos(a) * s, oy + Math.sin(a) * s, 2.5 + rnd() * 2.5, HYD, 1 + (rnd() * 2 | 0), false, null); }
      }
    },
    leak() { // the slow leaky-pipe kind
      const j = paneList[0][(rnd() * paneList[0].length) | 0], x = j % W, y = Math.min((j / W) | 0, 150);
      blob(F, x, y, 3 + rnd() * 3, OILC[0], OILC[1]); F(x - 2, y - 2, OILC[2]);
      for (let k = 0; k < 3; k++) drip(x - 3 + rnd() * 6, y + 3, 20 + rnd() * 60, 0.1 + rnd() * 0.15, OILC[1], k === 0);
    },
  };
  function wind(x, y) { // air rushing to a blown pane: [ux, uy, strength, dist], strong in the blast, then a draft while it stays open
    if (!S.vent) return null; const dx = S.vent.x - x, dy = S.vent.y - y, d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d, S.vent.t > 0 ? S.vent.force * (0.35 + 0.6 * (S.vent.t / 240)) : 0.04 + 0.18 * S.air, d];
  }
  function wire(ax, ay, len, upto, rest, col, thick) { // rest(k) = the hanging x at k; returns the tip
    const w = wind(ax, ay); let x = ax, y = ay;
    for (let k = 0; k <= upto; k++) {
      const t = k / len; x = rest(k); y = ay + k;
      if (w) { const b = w[2] * Math.pow(t, 0.7), reach = Math.min(k, w[3]), fl = Math.sin(frame * 0.7 + k * 0.45) * w[2] * 2.2 * t;
        x = x * (1 - b) + (ax + w[0] * reach) * b - w[1] * fl; y = y * (1 - b) + (ay + w[1] * reach) * b + w[0] * fl; }
      px(x, y, col); if (thick) px(x + 1, y, col);
    }
    return [x, y];
  }
  function stepDrips() {
    for (const d of S.drips) {
      if (d.cur >= d.len) continue; const wr = d.scr ? SC : F;
      const before = d.cur | 0; d.cur = Math.min(d.len, d.cur + d.speed);
      const w = wind(d.x, d.y + d.cur); if (w) { d.x += w[0] * w[2] * 0.6; d.y += w[1] * w[2] * 0.4; }
      const done = d.cur >= d.len, end = d.y + d.len;
      if (d.k === "oil") { // viscous: a thick run that wanders a pixel now and then, its bulb sagging at the foot
        for (let y = before; y <= (d.cur | 0); y++) { if (y > 3 && rnd() < 0.04) d.x += rnd() < 0.5 ? 1 : -1;
          wr(d.x, d.y + y, OILC[0]); wr(d.x + 1, d.y + y, d.wide || y < d.len * 0.4 ? OIL.body : OILC[4]); if (d.wide && y < d.len * 0.2) wr(d.x - 1, d.y + y, OIL.body); }
        if (done) { blob(wr, Math.round(d.x) + 0.5, end + 1, d.wide ? 2 : 1.4, OILC[0], OIL.body); wr(d.x + 2, end + 2, OILC[4]); wr(d.x, end, OILC[5]); }
      } else if (d.k === "thin") { // a quick 1-px streak with a bead at its foot
        for (let y = before; y <= (d.cur | 0); y++) wr(d.x, d.y + y, d.c);
        if (done) { wr(d.x, end + 1, d.c); wr(d.x + 1, end + 1, d.c); wr(d.x, end, d.hi || d.c); }
      } else {
        for (let y = before; y <= (d.cur | 0); y++) { wr(d.x, d.y + y, d.c); if (d.wide || y < d.len * 0.3) wr(d.x + 1, d.y + y, d.c); if (y < d.len * 0.12) wr(d.x - 1, d.y + y, d.c); }
        if (done) { wr(d.x, end + 1, d.c); wr(d.x + 1, end + 1, d.c); wr(d.x, end - 1, d.hi || OILC[2]); }
      }
    }
  }
  // ---------- fire: pixel flames that rise (cabin gravity), a fireball in zero-G, out when a pane blows ----------
  const FW = 20, FH = 34;
  /** fuel: a FUELS key (its flame colours and smoke); by default the module's own (MODULE_FUEL), else "classic". w: how wide its base spreads. */
  function addFire(x, y, i, mod = null, fuel = null) { const id = ++S.fireSeq; S.fires.push({ id, mod, x: Math.round(x), y: Math.round(y), i, heat: new Uint8Array(FW * FH), ph: rnd() * 6.28, air: 1,
    fuel: FUELS[fuel] ? fuel : (mod && MODULE_FUEL[mod]) || "classic", w: 0.65 + rnd() * 0.35, flare: 0 }); return id; }
  const fuelOf = (f) => FUELS[f.fuel] || FUELS.classic;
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
  function stepFire(f, lean) { // classic heat-rises fire: each cell copies the one below, cooling and drifting; it sways, and now and then flares up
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
    const rx = 7 + 6 * f.i, ry = 14 + 12 * f.i;
    for (let k = 0; k < 4; k++) {
      const a = rnd() * 6.28, d = Math.pow(rnd(), 0.7), x = f.x + Math.cos(a) * rx * d, y = f.y - ry * 0.55 + Math.sin(a) * ry * d;
      if (!frameAt(x, y)) continue;
      const base = y > f.y - 6;
      put(L.burn, x, y, base ? [10, 7, 6, 110] : d < 0.5 ? [16, 11, 8, 70] : [22, 16, 12, 40]);
      if (base && rnd() < 0.08) put(L.burn, x, y, [60, 22, 10, 200]); // a glowing ember speck in the char
    }
  }
  function drawFire(f) { // the base curves into a mound (sides tucked up), its lowest pixels flicker, over an ember bed
    const pal = fuelOf(f).pal, lift = (x) => Math.round(Math.pow(Math.abs(x - FW / 2 + 0.5) / (FW / 2), 1.6) * 7 + 1.2 * Math.sin(x * 1.7 + f.ph));
    if (f.air > 0) for (let x = 2; x < FW - 2; x++) { const e = 1 - Math.abs(x - FW / 2 + 0.5) / (FW / 2), h = Math.round(e * 2.5 + (rnd() < 0.3 ? 1 : 0));
      for (let y = 0; y <= h; y++) px(f.x - FW / 2 + x, f.y + 2 - y - lift(x) * 0.4, y === h ? (rnd() < 0.3 ? "#ffb33c" : "#c8501a") : rnd() < 0.15 ? "#e8721c" : "#5a1c0c"); }
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) {
      const v = f.heat[y * FW + x]; if (!v) continue;
      if (y >= FH - 3 && rnd() < (y - (FH - 4)) * 0.25) continue; // ragged bottom edge
      px(f.x - FW / 2 + x, f.y - FH + 1 + y - lift(x), pal[v]);
    }
  }
  function drawFireball(f) { // zero-G: flame has nowhere to rise, so it balls up and wobbles, shedding globs
    const Rr = 4 + 7 * f.i, cx = f.x, cy = f.y - 8, t = frame, pal = fuelOf(f).pal;
    for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
      const a = Math.atan2(y, x), e = 1 + 0.2 * Math.sin(a * 3 + t * 0.11 + f.ph) + 0.1 * Math.sin(a * 7 - t * 0.19), d = Math.hypot(x, y) / (Rr * e);
      if (d > 1) continue;
      const c = d < 0.3 ? pal[18] : d < 0.55 ? pal[15] : d < 0.78 ? pal[11] : d < 0.92 ? pal[7] : (BAYER[(cy + y) & 3][(cx + x) & 3] < 8 ? "#5a6cff" : "#3a2a6e");
      px(cx + x, cy + y, c);
    }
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
  const SPARK = { hot: ["#fff6c8", "#ffb33c", "#c0501c"], melt: ["#ffffff", "#ff8a40", "#a02010"], grind: ["#fffbe0", "#ffd060", "#e07020"], blue: ["#ffffff", "#a8d0ff", "#4a6ad8"] };
  function nearestFrame(x, y) { // nearest strut/frame pixel, for sparks
    let best = null, bd = 1e9;
    for (let k = 0; k < 600; k++) { const j = frameList[(rnd() * frameList.length) | 0], fx = j % W, fy = (j / W) | 0, d = (fx - x) ** 2 + (fy - y) ** 2; if (d < bd) { bd = d; best = [fx, fy]; } }
    return best || [x, y];
  }
  function sparks(x, y, n, up, kind) {
    const dir = rnd() * 6.28;
    for (let k = 0; k < n; k++) {
      if (kind === "grind") { const a = dir + (rnd() - 0.5) * 0.7, v = 1.6 + rnd() * 2.2; P.push({ k: "spark", s: kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: 14 + rnd() * 16 }); continue; }
      const a = (up ? -Math.PI / 2 : 0) + (rnd() - 0.5) * (up ? 2.2 : 6.28), v = kind === "melt" ? 0.3 + rnd() * 1 : 0.6 + rnd() * 1.8;
      P.push({ k: "spark", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: (kind === "blue" ? 10 : kind === "melt" ? 30 : 20) + rnd() * 25, ...(kind && kind !== "hot" && { s: kind }) });
    }
  }
  const smokePuff = (x, y, vx, vy, max, tone) => P.push({ k: "smoke", x, y, vx, vy, life: 0, max, ...(tone != null && tone !== 1 && { tone }) });
  const MODULE_SPOTS = () => [[40 + rnd() * 60, 286], [300 + rnd() * 60, 286], [170 + rnd() * 60, 292]];

  // ---------- hits ----------
  function aimFromDirection(angle) { // a point on the side the shot came from: glass mostly, the frame a third of the time
    const th = angle ?? rnd() * 6.28, wantFrame = rnd() < 0.33;
    for (let k = 0; k < 400; k++) {
      const s = 0.15 + rnd() * 0.85, x = 200 + Math.cos(th) * s * 190 + (rnd() - 0.5) * 40, y = 140 + Math.sin(th) * s * 130 + (rnd() - 0.5) * 40;
      if (wantFrame ? frameAt(x, y) && frameAt(x + 4, y) && frameAt(x - 4, y) && frameAt(x, y + 4) && frameAt(x, y - 4) && y < 270 : glassAt(x, y)) return [x | 0, y | 0];
    }
    const j = paneList[0][(rnd() * paneList[0].length) | 0]; return [j % W, (j / W) | 0];
  }
  function podOver(c) { // anything fitted overhead (pods, lamp strips) in the way of wires hanging from column c
    for (let y = 0; y < 110; y++) for (let x = c - 6; x <= c + 6; x++) if (x >= 0 && x < W && SOLID[y * W + x]) return true;
    return false;
  }
  function ceilingAnchor(x) { // the nearest column where the ship's structure reaches the top edge; wires come out of its lower lip
    for (let k = 0; k < 800; k++) { const c = Math.round(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); if (c < 8 || c > W - 8) continue;
      if (frameAt(c, 0) && frameAt(c - 3, 0) && frameAt(c + 3, 0) && !podOver(c)) { let y = 0; while (y < 30 && frameAt(c, y + 1)) y++; return [c, Math.max(3, y - 2)]; } }
    return null;
  }
  function dropWires(x) { // a ceiling panel gives: a bundle of wires falls from the structure overhead and swings
    if (S.drops.length >= MAX_DROPS) return; // each swinging bundle costs a frame; past six the ceiling is down already
    const at = ceilingAnchor(x ?? 30 + rnd() * 340); if (!at) return;
    const [x0, y0] = at, n = 2 + (rnd() * 4 | 0);
    S.marks.push({ type: "tear", x: x0, y: y0, p: -1, seed: (rnd() * 1e9) | 0, onFrame: true, t0: 0 }); redrawMarks();
    S.drops.push({ x: x0, y0, cur: 0, swing: 7, wires: Array.from({ length: n }, () => ({ len: 30 + rnd() * 70, col: WIRE[(rnd() * WIRE.length) | 0], dx: (rnd() - 0.5) * 16, ph: rnd() * 6.28, sway: 1 + rnd() * 2.5, live: rnd() < 0.5, thick: rnd() < 0.3 })) });
    for (let k = 0; k < 8; k++) P.push({ k: "spark", x: x0 + (rnd() - 0.5) * 10, y: y0, vx: (rnd() - 0.5) * 1.5, vy: rnd(), life: 0, max: 20 + rnd() * 20 });
    emit("wires", { x: x0, y: y0 });
  }
  function setHull(v) { // crossing half and a quarter brings the ceiling down and knocks out an instrument
    const before = S.hull; S.hull = clamp01(v);
    if (S.hull < before) for (const th of [0.5, 0.25]) if (before >= th && S.hull < th) { dropWires(); const l = liveInst(); breakInstrument(l[(rnd() * l.length) | 0], 1); }
  }
  const SPARK_OF = { bullet: "hot", laser: "melt", missile: "hot", collision: "grind" };
  function hit(type = "bullet", x, y, angle, opts) {
    if (!WEAPONS[type]) type = "bullet";
    const aimed = x != null; if (!aimed) [x, y] = aimFromDirection(angle);
    const w = WEAPONS[type], p = paneAt(x, y), light = type === "chip" || type === "scrape";
    if (ownHull) setHull(S.hull - w.dmg);
    if (light) { // a light knock: a nudge, a few sparks, a pit or a scratch; it never drops wires or breaks an instrument
      kickFrom(x, y, 0.8, 0);
      if (consoleAt(x, y)) return sparks(x, y, 3, true);
      const m = { type, x: x | 0, y: y | 0, p, seed: (rnd() * 1e9) | 0, t0: frame }; if (aimed && typeof angle === "number") m.a = angle;
      sparks(x, y, 3, false);
      if (frameAt(x, y)) { m.onFrame = true; S.marks.push(m); return redrawMarks(); }
      if (p < 0 || S.blown.has(p)) return; // off the cockpit, or through an empty frame
      S.marks.push(m); S.hits[p] = (S.hits[p] || 0) + w.w;
      const limit = 4 + paneList[p].length / 6000;
      if (S.hits[p] >= limit * 1.9) { fail(p, x, y); return redrawMarks(); }
      if (S.hits[p] >= limit) S.crazed.add(p);
      return redrawMarks();
    }
    if (rnd() < { bullet: 0.05, laser: 0.05, missile: 0.4, collision: 0.3 }[type]) dropWires();
    S.rings.push({ x, y, t: 0, big: type === "missile" }); kickFrom(x, y, w.shake * 1.6, type === "missile" ? 26 : type === "collision" ? 20 : 12);
    const sk = SPARK_OF[type];
    if (consoleAt(x, y)) { if (!breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 20 : 3)) metalHoleFx(S.conFx, x | 0, y | 0, type === "missile"); sparks(x, y, 14, true, sk); return; }
    const m = { type, x, y, p, seed: (rnd() * 1e9) | 0, t0: frame };
    if (typeof angle === "number") m.a = angle; // the way it came in: a glancing round runs along it, a collision breaks from that side
    if (opts && opts.variant) m.v = opts.variant; // ask for one look (MARK_VARIANTS)
    if (frameAt(x, y)) { // the shot hit the ship's structure: damage inside the cabin
      breakNear(x, y, type === "missile" ? 2 : 1, type === "missile" ? 30 : 8);
      m.onFrame = true; S.marks.push(m); sparks(x, y, type === "missile" ? 30 : type === "laser" ? 9 : 14, false, sk);
      if (type === "missile") { for (let k = 0; k < 6; k++) smokePuff(x, y, (rnd() - 0.5) * 0.6, -0.2 - rnd() * 0.3, 120, 0);
        for (let k = 0; k < 7; k++) { const a = rnd() * 6.28, v = 0.6 + rnd() * 1.4; P.push({ k: "debris", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 0, max: 60 + rnd() * 30, c: ["#5a5a64", "#3a3a40", "#8a8f99", "#2a2622"][(rnd() * 4) | 0] }); } }
      return redrawMarks();
    }
    const [fx, fy] = nearestFrame(x, y); sparks(fx, fy, type === "missile" ? 26 : type === "laser" ? 7 : 10, false, sk);
    if (S.blown.has(p)) return; // through an empty frame
    S.marks.push(m);
    S.hits[p] = (S.hits[p] || 0) + w.w;
    const limit = 4 + paneList[p].length / 6000; // bigger panes take more before they go
    if (S.hits[p] >= limit * 1.9) { fail(p, x, y); return redrawMarks(); }
    if (S.hits[p] >= limit) S.crazed.add(p);
    redrawMarks();
  }
  // ---------- a pane giving way: cracks race across it from where it broke, it holds a moment, then it goes ----------
  const failing = (p) => S.failing.some((f) => f.p === p);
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
  const failTarget = (f) => { const u = Math.min(1, f.t / (FAIL_FRAMES * 0.62)), R = f.reach * (1 - (1 - u) ** 2.2); let i = f.drawn; while (i < f.pts.length && f.pts[i][2] <= R) i++; return i; };
  const webPx = ([x, y, , k]) => { if (k === 0) { G(x, y, CR); G(x + 1, y + 1, CS); } else if (k === 1) G(x, y, CR); else { G(x, y, [228, 236, 255, 220]); G(x, y + 1, CS); } };
  function fail(p, x, y) { // a pane past what it can take: it starts to go, and blows out FAIL_FRAMES later
    if (p == null) p = biggestPane();
    if (p < 0 || S.blown.has(p) || failing(p)) return;
    if (x == null || paneAt(x, y) !== p) { const m = S.marks.filter((q) => q.p === p && !q.onFrame).pop(), j = paneList[p][(rnd() * paneList[p].length) | 0]; [x, y] = m ? [m.x, m.y] : [j % W, (j / W) | 0]; }
    const f = web({ p, x: Math.round(x), y: Math.round(y), seed: (rnd() * 1e9) | 0, t: 0 });
    S.failing.push(f); S.shake = Math.max(S.shake, 3);
    emit("crack", { pane: p, x: f.x, y: f.y, seconds: FAIL_FRAMES / 60 });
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
    if (p < 0 || S.blown.has(p)) return;
    if (!now) return fail(p);
    S.failing = S.failing.filter((f) => f.p !== p);
    const force = Math.max(0.08, S.air); // already decompressed? then the pane just pops and drifts out
    S.blown.add(p); S.shake = Math.round(4 + 20 * force); S.vent = { x: paneInfo[p].cx, y: paneInfo[p].cy, t: Math.round(240 * force), force };
    for (const j of paneList[p]) { L.fluid.img.data.fill(0, j * 4, j * 4 + 4); L.screen.img.data.fill(0, j * 4, j * 4 + 4); if (rnd() < 0.02) { const x = j % W, y = (j / W) | 0; P.push({ k: "shard", x, y, vx: ((paneInfo[p].cx - x) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), vy: ((paneInfo[p].cy - y) * 0.02 + (rnd() - 0.5)) * (0.25 + 0.75 * force), life: 0, max: (30 + rnd() * 30) / (0.25 + 0.75 * force) }); } }
    { // and bigger pieces among the grit: a few plates of glass and a scatter of mid-sized ones, tumbling away as they go
      const n = paneList[p].length, big = Math.min(9, 3 + ((n / 3500) | 0)), mid = Math.min(16, 4 + ((n / 1600) | 0)), sp = 0.25 + 0.75 * force;
      for (let k = 0; k < big + mid; k++) {
        const j = paneList[p][(rnd() * n) | 0], x = j % W, y = (j / W) | 0, s = k < big ? 6 + rnd() * 5 : 2 + rnd() * 1.8, nv = 4 + ((rnd() * 3) | 0), shape = [];
        for (let v = 0; v < nv; v++) shape.push([(v / nv) * 6.28 + (rnd() - 0.5) * 0.8, 0.5 + rnd() * 0.5]);
        const slow = k < big ? 0.6 : 0.9;
        P.push({ k: "chunk", x, y, vx: ((paneInfo[p].cx - x) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, vy: ((paneInfo[p].cy - y) * 0.018 + (rnd() - 0.5) * 1.4) * sp * slow, a: rnd() * 6.28, va: (rnd() - 0.5) * 0.35, s, shape, g: (rnd() * 40) | 0, life: 0, max: (55 + rnd() * 45) / (0.35 + 0.65 * force) });
      }
    }
    for (let k = 0; k < 30 * force; k++) { const j = frameList[(rnd() * frameList.length) | 0]; P.push({ k: "debris", x: j % W, y: (j / W) | 0, vx: 0, vy: 0, life: 0, max: 200, c: ["#8a8f99", "#a89c84", "#5a5048", "#6c6258", "#3a3a40"][(rnd() * 5) | 0] }); }
    L.fluid.dirty = true; L.screen.dirty = true; S.drips = S.drips.filter((d) => d.scr || paneAt(d.x, d.y) !== p);
    redrawMarks(); emit("blowout", { pane: p, force, x: Math.round(paneInfo[p].cx), y: Math.round(paneInfo[p].cy) });
  }
  function moduleHit(kind, opts) { // something burst below the console: engine oil, reactor coolant, hydraulic fluid, or a slow leak
    if (!FLUIDS[kind]) return; wantV = (opts && opts.variant) || null; FLUIDS[kind](); wantV = null;
    if (kind !== "leak") { S.damaged[kind] = (S.damaged[kind] || 0) + 1; if (ownHull) setHull(S.hull - 0.05); kickFrom(200, 300, 6, 0); breakModule({ engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind], 1, true); const [sx, sy] = MODULE_SPOTS()[kind === "engine" ? 0 : kind === "reactor" ? 2 : 1]; sparks(sx, sy, 18, true); if (ownFires && rnd() < 0.35) addFire(sx, sy, 0.4 + rnd() * 0.4, { engine: "engine", reactor: "power_core", hydraulics: "cooling" }[kind]); }
  }
  function repair() { // in stages: fires out, fluids cleaned, panes reglazed, crazing, then marks
    const anyFluid = [L.fluid, L.screen].some(inked);
    if (S.fires.length) { for (const f of S.fires) foam(f); S.fires = []; }
    else if (anyFluid || S.drips.length) { for (const l of [L.fluid, L.screen]) { l.img.data.fill(0); l.dirty = true; } S.drips = []; }
    else if (S.failing.length) S.failing.pop(); // caught in time: the pane holds, cracked
    else if (S.blown.size) { const p = [...S.blown].pop(); S.blown.delete(p); S.crazed.delete(p); S.hits[p] = 0; S.marks = S.marks.filter((m) => m.onFrame || m.p !== p); if (!S.blown.size) { S.vent = null; S.air = 1; } }
    else if (S.crazed.size) { const p = [...S.crazed].pop(); S.crazed.delete(p); S.hits[p] = Math.floor(S.hits[p] / 2); }
    else if (S.marks.length || S.drops.length || INST.some((i) => i.dmg) || S.conFx.length) { S.marks.splice(0, 6); S.drops = []; S.damaged = {}; for (const i of INST) { i.dmg = 0; i.stuck = null; i.fx = null; i.again = null; i.smokeT = 0; } S.conFx = []; KEEP.clear(); }
    else { L.burn.img.data.fill(0); L.burn.dirty = true; } // burn marks are scrubbed last
    if (ownHull) setHull(S.hull + 0.12); redrawMarks();
  }
  const inked = (l) => l.ink && (l.ink = l.img.data.some((v, i) => i % 4 === 3 && v)); // a layer scanned once after it was drawn on, then known
  const damaged = () => !!(S.fires.length || S.drips.length || S.blown.size || S.failing.length || S.crazed.size || S.marks.length || S.drops.length || S.conFx.length || INST.some((i) => i.dmg) || [L.fluid, L.screen, L.burn].some(inked));

  // ---------- the frame loop ----------
  const space = canvasOf();
  (() => { const c = space.getContext("2d"), g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#142a78"); g.addColorStop(1, "#2a2a9c"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const r = mulberry(7); for (let i = 0; i < 260; i++) { c.fillStyle = r() < 0.8 ? "#8f9bd0" : "#fff"; c.fillRect(r() * W | 0, r() * H | 0, 1, 1); } })();
  const hazeC = canvasOf(), hazeX = hazeC.getContext("2d"); let hazeAt = -1;
  function haze() { // ceiling smoke, dithered on the pixel grid; past half full it fills the cabin
    if (Math.abs(S.smoke - hazeAt) < 0.004) return; hazeAt = S.smoke;
    const img = imageData(), depth = S.smoke * H * 0.75, fill = S.smoke > 0.55 ? (S.smoke - 0.55) * 0.9 : 0;
    for (let y = 0; y < H; y++) { const dens = (y < depth ? 0.75 * S.smoke * (1 - y / depth) : 0) + fill; if (dens <= 0) continue;
      for (let x = 0; x < W; x++) if ((BAYER[y & 3][x & 3] + 0.5) / 16 < dens) { const i = (y * W + x) * 4; img.data[i] = 58; img.data[i + 1] = 58; img.data[i + 2] = 64; img.data[i + 3] = 215; } }
    hazeX.putImageData(img, 0, 0);
  }
  const energy = () => clamp01(ext.energy);
  // the cockpit runs off the power core: no power, no energy, no core (or a destroyed one) = no power
  const online = () => ext.power && energy() > 0.005 && FITTED.has("power_core") && !INST.some((i) => i.mod === "power_core" && i.dmg >= 2);
  function tick() { // one 60 Hz frame: simulate and draw
    frame++;
    stepControls();
    const hull = S.hull, venting = S.blown.size > 0, zeroG = !venting && hull <= 0.1;
    // lights: flicker from damage and low power
    if (online()) {
      if (flick > 0) flick--;
      else if (hull < 0.9 && rnd() < (hull < 0.5 ? 0.012 : hull < 0.75 ? 0.006 : 0.003)) flick = 3;
      else if (energy() < 0.2 && rnd() < (energy() < 0.1 ? 0.03 : 0.012)) flick = 4 + (rnd() * 6 | 0);
    }
    onA += ((online() ? (flick ? 0.2 : 1) : 0) - onA) * (flick ? 1 : 0.18);
    // ambient: sparks from the struts, arcs from damaged modules, consoles blowing under 10%
    if (online() && hull < 0.75 && rnd() < (hull < 0.25 ? 0.03 : hull < 0.5 ? 0.015 : 0.006)) { const j = frameList[(rnd() * frameList.length) | 0]; sparks(j % W, (j / W) | 0, 6 + rnd() * 8, false); }
    const dmgd = Object.values(S.damaged).reduce((a, b) => a + b, 0);
    if (online() && dmgd && rnd() < 0.01 * dmgd) { const [sx, sy] = MODULE_SPOTS()[(rnd() * 3) | 0]; S.arcs.push({ x: sx, y: sy, t: 4 }); sparks(sx, sy - 6, 6, true); }
    if (hull < 0.1 && online() && rnd() < 0.01) { const l = liveInst(), ci = l[(rnd() * l.length) | 0]; breakInstrument(ci, 2); for (let k = 0; k < 5; k++) smokePuff(ci ? ci.cx : 200, ci ? ci.cy : 280, (rnd() - 0.5) * 0.4, -0.3, 120);
      const [sx, sy] = ci ? [ci.cx, ci.cy] : MODULE_SPOTS()[(rnd() * 3) | 0]; sparks(sx, sy, 40, true); S.rings.push({ x: sx, y: sy, t: 0, big: true }); S.shake = 12; if (!venting && ownFires) addFire(sx, sy, 0.7, ci ? ci.mod || null : null); }
    // fires: no air once a pane blows, so they lean toward the hole and go out
    const vent = S.vent, lean = vent ? Math.sign(vent.x - 200) : 0;
    for (const f of S.fires) {
      if (venting) f.air = Math.max(0, f.air - 0.02); else f.i = Math.min(1, f.i + 0.0005);
      if (frame % 2 === 0) stepFire(f, venting ? lean : 0);
      if (f.air > 0 && frame % 3 === 0) scorch(f);
      if (venting && f.air > 0 && rnd() < 0.4 * f.air) { const w = wind(f.x, f.y - 10); P.push({ k: "spark", x: f.x + (rnd() - 0.5) * 8, y: f.y - 6 - rnd() * 14, vx: w[0] * 1.5, vy: w[1] * 1.5, life: 0, max: 30 + rnd() * 30 }); }
      const fu = fuelOf(f);
      if (!venting && rnd() < (fu.smoke === 0 ? 0.7 : 0.5) * f.i) smokePuff(f.x + (rnd() - 0.5) * 6, f.y - 14, (rnd() - 0.5) * 0.3, -0.3 - rnd() * 0.3, 200 + rnd() * 120, fu.smoke);
      if (!venting && !zeroG && rnd() < 0.05 * f.i) P.push({ k: "ember", x: f.x + (rnd() - 0.5) * FW * 0.6 * (f.w || 1), y: f.y - 6 - rnd() * 14, vx: (rnd() - 0.5) * 0.3, vy: -0.5 - rnd() * 0.6, life: 0, max: 30 + rnd() * 40 });
      if (fu.arcs && f.air > 0 && rnd() < 0.07 * f.air) { S.arcs.push({ x: f.x + (rnd() - 0.5) * 10, y: f.y - 2, t: 2 + ((rnd() * 3) | 0), up: 14 + rnd() * 18 * f.i }); if (rnd() < 0.5) sparks(f.x + (rnd() - 0.5) * 8, f.y - 6 - rnd() * 10, 3 + ((rnd() * 4) | 0), true, "blue"); } // live wiring crackling in the flames
    }
    S.fires = S.fires.filter((f) => f.air > 0 || f.heat.some((v) => v));
    // smoke: builds while fires burn; with a pane gone it streams out through the hole
    if (venting) {
      if (S.smoke > 0) { S.smoke = Math.max(0, S.smoke - 0.004); for (let k = 0; k < 3; k++) smokePuff(rnd() * W, rnd() * S.smoke * H * 0.75, 0, 0, 90); }
      if (vent.t > 0) vent.t--;
      S.air = Math.max(0, S.air - 0.006); // empties in about 3 s
    } else S.smoke = Math.max(0, Math.min(1, S.smoke + S.fires.reduce((a, f) => a + f.i, 0) * 0.0009 - 0.0003));
    stepFailing(); stepDrips(); flush(); haze(); XT.step(S);

    // draw: space (or nothing), glass marks and fluids, frame and its damage, then the cabin, the screen
    vx.setTransform(1, 0, 0, 1, 0, 0); vx.clearRect(0, 0, W, H);
    const sh = S.shake > 0 && !calm ? S.shake * 0.5 : 0, [kx, ky] = kickOffset(), [jx, jy] = XT.jolt; vx.setTransform(1, 0, 0, 1, Math.round((rnd() - 0.5) * sh + kx) + jx, Math.round((rnd() - 0.5) * sh + ky) + jy); if (S.shake > 0) S.shake--;
    if (background === "space") vx.drawImage(space, 0, 0);
    if (L.glass.ink) vx.drawImage(L.glass.c, 0, 0); if (L.fluid.ink) vx.drawImage(L.fluid.c, 0, 0);
    XT.drawGlass(S); // scuffs, our muzzles and the cutter: seen through the glass, behind the frame
    for (const m of S.marks) if (m.glow && !m.onFrame && frame - m.t0 < GLOW_FRAMES && !S.blown.has(m.p)) glowMark(m);
    for (const r of S.rings) { const rad = 1 + r.t * (r.big ? 3 : 1.4); if (r.t < 6) for (let t = 0; t < 6.28; t += 0.8 / rad) px(r.x + Math.cos(t) * rad, r.y + Math.sin(t) * rad, r.t < 3 ? "#ffffff" : "#c8d4f0"); r.t++; }
    S.rings = S.rings.filter((r) => r.t < 6);
    for (const p of P) if (p.k === "shard") px(p.x, p.y, p.life % 4 < 2 ? "#e8f0ff" : "#9fb2d8"); else if (p.k === "chunk") chunk(p);
    for (const f of S.failing) for (let i = Math.max(0, f.drawn - 6); i < f.drawn; i++) if (f.pts[i][3] === 0 && rnd() < 0.5) px(f.pts[i][0], f.pts[i][1], "#ffffff"); // the running ends of the cracks glint
    if (imgOff && imgOn && !S.blown.size && (onA > 0.999 || onA < 0.001)) { vx.drawImage(imgOff, 0, 0, W, H); if (onA > 0.5) vx.drawImage(imgOn, 0, 0, W, H); }
    else if (imgOff && imgOn) { // the cockpit art, with blown panes cut out of it (its glare streaks are glass and go with the glass)
      const a = artX; a.clearRect(0, 0, W, H); a.imageSmoothingEnabled = false;
      a.drawImage(imgOff, 0, 0, W, H); a.globalAlpha = clamp01(onA); a.drawImage(imgOn, 0, 0, W, H); a.globalAlpha = 1;
      if (S.blown.size) { a.globalCompositeOperation = "destination-out"; a.drawImage(holeC, 0, 0); a.globalCompositeOperation = "source-over"; }
      vx.drawImage(artC, 0, 0);
    }
    if (L.burn.ink) vx.drawImage(L.burn.c, 0, 0); if (L.frame.ink) vx.drawImage(L.frame.c, 0, 0);
    if (KB) { vx.drawImage(onA > 0.5 ? KB.on : KB.off, 0, 0); drawKit(); } else { vx.drawImage(housingC, 0, 0); drawPanelsLit(onA); }
    for (const [x, y, c] of S.conFx) px(x, y, c); // the console stands in front of the frame and the lower glass
    if (L.screen.ink) vx.drawImage(L.screen.c, 0, 0); // engine oil splashed over the cockpit and its console; wires, fire and smoke sit in front
    lighting(1 - clamp01(onA));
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
      if (p.k === "spark") { const sk = SPARK[p.s] || SPARK.hot, c = t < 0.4 ? sk[0] : t < 0.75 ? sk[1] : sk[2]; if (!zeroG) p.vy += p.s === "melt" ? 0.1 : 0.06; if (p.y > H - 2) { p.vy *= -0.4; p.y = H - 2; }
        if (p.s === "grind" && t < 0.6) line(p.x - p.vx * 1.5, p.y - p.vy * 1.5, p.x, p.y, c); else px(p.x, p.y, c); if (p.s === "melt" && t < 0.35) px(p.x + 1, p.y, c); }
      else if (p.k === "ember") { p.vx += (rnd() - 0.5) * 0.06; px(p.x, p.y, t < 0.3 ? "#ffd264" : t < 0.7 ? "#f07a1c" : "#8a2a10"); }
      else if (p.k === "glob") { const c = t < 0.3 ? "#ffd264" : t < 0.6 ? "#f08424" : t < 0.85 ? "#b83c10" : "#4a2a2a"; px(p.x, p.y, c); if (t < 0.4) px(p.x + 1, p.y, c); }
      else if (p.k === "smoke") { if (!S.vent && p.y < 30) { p.vy = 0; p.vx += (rnd() - 0.5) * 0.05; } const pt = puffs[p.tone ?? 1], sp = pt[Math.min(pt.length - 1, (t * pt.length * 1.4) | 0)]; vx.globalAlpha = 0.55 * (1 - t); vx.drawImage(sp, Math.round(p.x - sp.width / 2), Math.round(p.y - sp.height / 2)); vx.globalAlpha = 1; }
      else if (p.k === "debris") { if (!S.vent) p.vy += 0.03; px(p.x, p.y, p.c); if (p.life % 6 < 3) px(p.x + 1, p.y, p.c); }
      else if (p.k === "chunk") { p.a += p.va; p.vx *= 0.995; p.vy *= 0.995; }
      else if (p.k === "foam") { p.vy += 0.04; px(p.x, p.y, "#e8eef4"); px(p.x + 1, p.y, "#c8d0d8"); }
      if (S.vent && Math.hypot(p.x - S.vent.x, p.y - S.vent.y) < 10) p.life = p.max; // gone out through the hole
    }
    for (let i = P.length - 1; i >= 0; i--) if (P[i].life >= P[i].max || P[i].x < -10 || P[i].x > W + 10 || P[i].y > H + 10) P.splice(i, 1);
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
    if (hazeAt > 0) vx.drawImage(hazeC, 0, 0);
    // warning light: red = hull failing, amber = power low (hull wins when both)
    if (online()) {
      const red = hull < 0.5, per = hull < 0.1 ? 12 : hull < 0.25 ? 40 : 110, amber = !red && energy() < 0.2;
      if (red || amber) { const a = (red ? (hull < 0.1 ? 0.16 : 0.09) : 0.08) * (0.5 + 0.5 * Math.sin((frame / (amber ? 30 : per)) * 6.28)); vx.fillStyle = red ? `rgba(255,30,20,${a})` : `rgba(255,170,20,${a})`; vx.fillRect(0, 0, W, H); }
    }
    drawFlash();
    XT.drawTop(S);
    vx.setTransform(1, 0, 0, 1, 0, 0);
  }
  const LW = 100, LH = 75, warmL = new Float32Array(LW * LH), coolL = new Float32Array(LW * LH), lightImg = imageData(), lightC = canvasOf(), lightX = lightC.getContext("2d");
  const cellOn = new Uint8Array(LW * LH); // cells holding pixels in lightImg
  function addLight(map, x, y, r, I) { // quarter-resolution light pools
    const cx = x / 4, cy = y / 4, cr = r / 4;
    for (let j = Math.max(0, (cy - cr) | 0); j <= Math.min(LH - 1, (cy + cr) | 0); j++) for (let i = Math.max(0, (cx - cr) | 0); i <= Math.min(LW - 1, (cx + cr) | 0); i++) {
      const d = Math.hypot(i - cx, j - cy) / cr; if (d < 1) map[j * LW + i] += I * (1 - d) * (1 - d); }
  }
  function lighting(dark) { // dark = how far the cabin lights are down (0 on .. 1 off)
    warmL.fill(0); coolL.fill(0);
    for (const f of S.fires) { const I = f.i * Math.max(f.air, 0.15) * (0.8 + 0.2 * Math.sin(frame * 0.3 + f.ph) + rnd() * 0.12); addLight(warmL, f.x, f.y - 12, 50 + 60 * f.i, I * 1.3); }
    for (const p of P) if (p.k === "spark" && p.life < p.max * 0.6) addLight(warmL, p.x, p.y, 14, 0.22); else if (p.k === "glob") addLight(warmL, p.x, p.y, 16, 0.3);
    for (const a of S.arcs) addLight(coolL, a.x, a.y - 8, 60, 1);
    for (const r of S.rings) addLight(warmL, r.x, r.y, r.big ? 110 : 30, (r.big ? 1.4 : 0.6) * (1 - r.t / 6));
    for (const m of S.marks) if (m.glow && frame - m.t0 < GLOW_FRAMES) addLight(warmL, m.x, m.y, 26, 0.6 * (1 - (frame - m.t0) / GLOW_FRAMES));
    if (KB) kitLights(1 - dark); else panelLights(1 - dark);
    XT.lights(addLight, warmL, coolL);
    const d = lightImg.data, shadeA = Math.round(110 * dark), lit = 0.2 + 0.45 * dark;
    let bx0 = LW, by0 = LH, bx1 = -1, by1 = -1, any = false; // cells written or cleared this frame, for the upload
    for (let cy = 0; cy < LH; cy++) for (let cx = 0; cx < LW; cx++) {
      const k = cy * LW + cx, w = warmL[k], c = coolL[k], Lq = Math.min(1, w + c);
      if (!shadeA && Lq < 1 / 64) { // below the first band everywhere in the cell: nothing to draw
        if (cellOn[k]) { cellOn[k] = 0; for (let y = cy * 4; y < cy * 4 + 4; y++) for (let x = cx * 4; x < cx * 4 + 4; x++) d[(y * W + x) * 4 + 3] = 0;
          bx0 = Math.min(bx0, cx); by0 = Math.min(by0, cy); bx1 = Math.max(bx1, cx); by1 = Math.max(by1, cy); }
        continue;
      }
      cellOn[k] = 1; any = true; bx0 = Math.min(bx0, cx); by0 = Math.min(by0, cy); bx1 = Math.max(bx1, cx); by1 = Math.max(by1, cy);
      const t = c / (w + c + 1e-6);
      for (let y = cy * 4; y < cy * 4 + 4; y++) for (let x = cx * 4; x < cx * 4 + 4; x++) {
        const j = y * W + x, oo = j * 4;
        if ((SOLID[j] === 2 && dark < 0.5) || (pane[j] >= 0 && !S.blown.has(pane[j]) && !SOLID[j])) { d[oo + 3] = 0; continue; } // glass: the view outside stays as it is
        if (background !== "space" && pane[j] >= 0 && !SOLID[j]) { d[oo + 3] = 0; continue; } // an open frame shows the game's own world
        const q = Math.floor(Lq * 4 + BAYER[y & 3][x & 3] / 16) / 4; // banded and dithered, like the art
        if (q > 0) { d[oo] = 255 - 105 * t; d[oo + 1] = 150 + 40 * t; d[oo + 2] = 60 + 195 * t; d[oo + 3] = Math.round(255 * Math.min(0.85, q * lit)); }
        else if (KB && KB.col[j] >= 0) d[oo + 3] = 0; // kit housings carry their own lights-off picture
        else { d[oo] = 3; d[oo + 1] = 3; d[oo + 2] = 9; d[oo + 3] = shadeA; }
      }
    }
    if (bx1 >= 0) lightX.putImageData(lightImg, 0, 0, bx0 * 4, by0 * 4, (bx1 - bx0 + 1) * 4, (by1 - by0 + 1) * 4);
    if (any) vx.drawImage(lightC, 0, 0);
  }
  // ---- hit feedback: the cockpit kicks away from the side that was hit, and that edge of the screen flashes ----
  const flashImg = imageData(), flashC = canvasOf(), flashX = flashC.getContext("2d");
  function kickFrom(x, y, A, flashLen) {
    const dx = x - 200, dy = (y - 150) * 4 / 3, l = Math.hypot(dx, dy) || 1;
    if (calm) return;
    S.kick = { ux: dx / l, uy: dy / l, A, t: 0 }; if (flashLen) S.flash = { ux: dx / l, uy: dy / l, t: 0, max: flashLen };
  }
  function kickOffset() { const k = S.kick; if (!k || k.t > 40) return [0, 0]; const a = -k.A * Math.exp(-k.t / 7) * Math.cos(k.t * 0.75); k.t++; return [k.ux * a, k.uy * a]; }
  function drawFlash() {
    const fl = S.flash; if (!fl || fl.t >= fl.max) return; const I = 1 - fl.t / fl.max, d = flashImg.data, hot = fl.t < 3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const proj = ((x - 200) / 200) * fl.ux + ((y - 150) / 150) * fl.uy, w = clamp01((proj - 0.5) / 0.5), oo = (y * W + x) * 4;
      if (w > 0 && (BAYER[y & 3][x & 3] + 0.5) / 16 < w * I * 0.75) { d[oo] = hot ? 255 : 210; d[oo + 1] = hot ? 236 : 40; d[oo + 2] = hot ? 210 : 24; d[oo + 3] = 200; } else d[oo + 3] = 0;
    }
    flashX.putImageData(flashImg, 0, 0); vx.drawImage(flashC, 0, 0); fl.t++;
  }
  function glowMark(m) { const t = (frame - m.t0) / GLOW_FRAMES; for (const [x, y, d] of m.glow) if (d < 0.7 - t * 0.6) px(x, y, d < 0.25 - t * 0.2 ? "#fff3c0" : t < 0.5 ? "#ff8a2a" : "#b8361a"); }

  // ---------- the console: instruments for the modules the ship has fitted (no module, no instrument: a blank cover plate) ----------
  // A module's condition drives its instrument: new/refurbished work, malfunctioning flickers (dmg 1), destroyed is dead (dmg 2).
  let ST = STYLES.cockpit1, GM = RAMP.gunmetal, PH = PHOS.green, CON = ST.con;
  function applyStyle(k) { ST = STYLES[k] || STYLES.cockpit1; GM = RAMP[ST.gm]; PH = PHOS[ST.ph]; CON = ST.con; }
  let FITTED = new Set(MODULES), INST = []; const SOLID = new Uint8Array(W * H); // SOLID: 1 = console housing, 2 = glowing face (not shaded)
  const housingC = canvasOf(), hx = housingC.getContext("2d");
  const hp = (x, y, c) => { hx.fillStyle = c; hx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  function fillQuad(q, colorAt, mark = 1) {
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      if (x < 0 || y < 0 || x >= W || y >= H || !inQuad(q, x + 0.5, y + 0.5)) continue;
      const c = colorAt(x, y); if (!c) continue; hp(x, y, c); SOLID[y * W + x] = Math.max(SOLID[y * W + x], mark);
    }
  }
  function screw(x, y) { hp(x, y, GM[5]); hp(x + 1, y + 1, GM[1]); hp(x + 1, y, GM[3]); hp(x, y + 1, GM[3]); }
  // ---- side monitors: four corners per shape; the picture is mapped onto the screen in perspective ----
  function monitorGeom(side) {
    const st = MON_STYLES[MON_STYLE] || MON_STYLES[ST.mon], m = (q) => (q ? q.map(([x, y]) => [side < 0 ? x : W - 1 - x, y]) : null), dir = side < 0 ? 1 : -1;
    const sc = m(st.scr), scr = side < 0 ? sc : [sc[1], sc[0], sc[3], sc[2]]; // keep the picture the right way round on the right monitor
    const face = m(st.face);
    return { side, dir, face, scr, top: m(st.top), sideQ: m(st.side), hood: st.hood, round: st.round, uv: quadMap(scr), faceUv: quadMap(face), box: bbox(scr) };
  }
  const inMonitor = (g, x, y) => { // a rounded screen loses its corners (measured on the screen itself, so they stay round in perspective)
    if (!inQuad(g.scr, x + 0.5, y + 0.5)) return false; if (!g.round) return true;
    const [u, v] = g.uv(x + 0.5, y + 0.5), cu = Math.min(u, 1 - u) / 0.08, cv = Math.min(v, 1 - v) / 0.11; return cu >= 1 || cv >= 1 || Math.hypot(1 - cu, 1 - cv) <= 1;
  };
  function drawMonitorHousing(g) {
    if (g.sideQ) fillQuad(g.sideQ, (x, y) => tex(x, y, GM[1], GM[2]));
    fillQuad(g.top, (x, y) => tex(x, y, GM[4], GM[5]));
    fillQuad(g.face, (x, y) => {
      if (inMonitor(g, x, y)) return null;
      const [u, v] = g.faceUv(x + 0.5, y + 0.5); if (v < 0.02) return GM[6]; if (u < 0.012) return GM[1]; if (u > 0.988) return GM[5];
      const [su, sv] = g.uv(x + 0.5, y + 0.5); return su > -0.025 && su < 1.025 && sv > -0.035 && sv < 1.035 ? GM[0] : tex(x, y, GM[3], GM[2]);
    });
    if (g.hood) { const [p0, p1] = [g.face[0], g.face[1]], q = [[p0[0] - g.dir * 2, p0[1] + 1], [p1[0] + g.dir * 2, p1[1] + 1], [p1[0] + g.dir * 1, p1[1] + 9], [p0[0] - g.dir * 1, p0[1] + 9]]; // a sun hood over the screen, its underside in shadow
      fillQuad(q, (x, y) => (y - Math.min(p0[1], p1[1]) < 2 ? GM[5] : y - Math.min(p0[1], p1[1]) > 7 ? GM[0] : tex(x, y, GM[1], GM[0]))); }
    const [x0, y0, x1, y1] = g.box; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inMonitor(g, x, y)) { hp(x, y, "#040806"); SOLID[y * W + x] = 2; }
    const bx = g.side < 0 ? 16 : W - 22, by = 294; hp(bx, by, LAMP.g[0]); hp(bx + 1, by, LAMP.g[0]); // power lamp socket
    for (let k = 0; k < 4; k++) hp(bx + (g.side < 0 ? 6 : -10) + k * 3, by, GM[1]); // vent slots
    screw(g.face[0][0] + g.dir * 3, g.face[0][1] + 3); screw(g.face[1][0] - g.dir * 5, g.face[1][1] + 3);
  }
  // ---- the centre console, drawn from its shape ----
  const SQ = 0.84; // round instruments on the raked face read as slightly squashed
  const conTop = (x) => CON.top + (CON.curve ? CON.curve * ((x - 200) / ((CON.x1 - CON.x0) / 2)) ** 2 : 0);
  function conEdges(y) { const t = (y - CON.top) / (300 - CON.top); return [lerp(CON.x0, CON.bx0, t), lerp(CON.x1, CON.bx1, t)]; }
  function conInside(x, y) { const [l, r] = conEdges(y); if (x < l || x > r || y < conTop(x)) return false; return !CON.chamfer || Math.min(x - l, r - x) + (y - CON.top) >= CON.chamfer; }
  function drawConsoleHousing(k) {
    const C = CON, hgt = C.top - C.back, ch = C.chamfer || 0, putH = (x, y, c) => { hp(x, y, c); SOLID[y * W + x] = Math.max(SOLID[y * W + x], 1); };
    for (let x = C.x0; x <= C.x1; x++) for (let d = 1; d <= hgt; d++) { // the top face, pulled in by the rake as it goes back
      const xl = C.x0 + ch + (C.rake * d) / hgt, xr = C.x1 - ch - (C.rake * d) / hgt; if (x < xl || x > xr) continue;
      putH(x, Math.round(conTop(x)) - d, d === hgt ? GM[6] : tex(x, Math.round(conTop(x)) - d, GM[4], GM[5])); }
    if (ch) for (const side of [-1, 1]) for (let j = 0; j < ch; j++) for (let d = 1; d <= Math.max(1, hgt - 2); d++) { // the chamfers' own small faces
      const x = side < 0 ? C.x0 + ch - j - 1 + Math.round((C.rake * d) / hgt * 0.5) : C.x1 - ch + j + 1 - Math.round((C.rake * d) / hgt * 0.5), y = C.top + j - d; if (y < 0) continue; putH(x, y, d === 1 ? GM[5] : tex(x, y, GM[3], GM[4])); }
    for (let y = Math.floor(C.top); y < 300; y++) for (let x = Math.floor(Math.min(C.x0, C.bx0)); x <= Math.ceil(Math.max(C.x1, C.bx1)); x++) {
      if (!conInside(x, y)) continue; const [l, r] = conEdges(y), dy = y - Math.round(conTop(x)), t = (y - C.top) / (300 - C.top);
      if (dy === 0 || (ch && !conInside(x, y - 1) && dy > 0)) { putH(x, y, TRIM[k]); continue; } if (dy === 1 || (ch && !conInside(x, y - 2))) { putH(x, y, GM[0]); continue; }
      if (x - l < 1) { putH(x, y, GM[5]); continue; } if (r - x < 1) { putH(x, y, GM[0]); continue; }
      putH(x, y, t < 0.33 ? tex(x, y, GM[3], GM[4]) : t < 0.7 ? tex(x, y, GM[3], GM[2]) : tex(x, y, GM[2], GM[1]));
    }
    for (const [x, y] of [[C.x0 + ch + 4, conTop(C.x0 + ch + 4) + 4], [C.x1 - ch - 5, conTop(C.x1 - ch - 5) + 4], [C.bx0 + 4, 294], [C.bx1 - 5, 294]]) if (conInside(x, y)) screw(x, Math.round(y));
    if (ST.rivets) for (let x = C.x0 + 12; x < C.x1 - 10; x += 8) { const y = Math.round(conTop(x)) + 4; hp(x, y, GM[5]); hp(x + 1, y + 1, GM[0]); } // utility: a rivet row
  }
  function blankPlate(x, y, w, h, round) { // the slot of a module the ship does not have
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = i - w / 2 + 0.5, dy = j - h / 2 + 0.5; if (round && Math.hypot(dx / (w / 2), dy / (h / 2)) > 1) continue; hp(x + i, y + j, j === 0 || i === 0 ? GM[4] : j === h - 1 || i === w - 1 ? GM[0] : GM[2]); }
    screw(x + 2, y + 2); screw(x + w - 4, y + h - 4);
  }
  function gaugeGeo(i) { // where the needle pivots and sweeps: round dials sweep 250 degrees, square meters a 90 degree arc from a low pivot
    if (ST.gauge === "square") { const h = Math.round(i.r * 0.8); return { sq: true, x0: i.x - i.r, x1: i.x + i.r, y0: i.y - h, y1: i.y + h, px: i.x, py: i.y + h - 2, R: i.r * 1.2, a0: -135, a1: -45, k: 1 }; }
    return { sq: false, px: i.x, py: i.y, R: i.r - 1, a0: -215, a1: 35, k: SQ };
  }
  const gaugeGlass = (i) => { const g = gaugeGeo(i); return g.sq ? (x, y) => x > g.x0 && x < g.x1 && y > g.y0 && y < g.y1 : (x, y) => Math.hypot(x - i.x, (y - i.y) / SQ) <= i.r - 0.5; };
  function gaugeFace(cx, cy, r) {
    const bz = ST.bezel, ringW = ST.ring;
    if (ST.gauge === "square") { const h = Math.round(r * 0.8); for (let y = -h - 1; y <= h + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const edge = Math.abs(x) >= r || Math.abs(y) >= h; hp(cx + x, cy + y, edge ? (y <= -h || x <= -r ? bz[0] : bz[2]) : ST.face); SOLID[(cy + y) * W + cx + x] = edge ? 1 : 2; } return; }
    for (let y = -r - ringW - 1; y <= r + ringW + 1; y++) for (let x = -r - ringW - 1; x <= r + ringW + 1; x++) { const d = Math.hypot(x, y / SQ); if (d > r + ringW + 0.2) continue;
      hp(cx + x, cy + y, d > r ? (ringW > 1 && d > r + 1 ? (x + y < 0 ? bz[1] : bz[2]) : x + y < 0 ? bz[0] : bz[2]) : ST.face); SOLID[(cy + y) * W + cx + x] = d > r ? 1 : 2; }
  }
  function hoodPx(cx, cy, r) { // a military glare hood over the top of a dial, its inside in shadow
    const out = [], lip = -Math.round(r * 0.35); for (let y = -r - 4; y <= lip; y++) for (let x = -r - 3; x <= r + 3; x++) { const d = Math.hypot(x, y / SQ); if (d > r + 2.6) continue; out.push([cx + x, cy + y, y === lip ? GM[5] : d > r + 1.5 ? GM[4] : (x + y) & 1 ? GM[0] : GM[1]]); SOLID[(cy + y) * W + cx + x] = 1; }
    return out;
  }
  function switchBase(x, y) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) hp(x + i, y + j, j === 0 ? GM[5] : GM[1]); }
  function lampSocket(x, y, c) { hx.fillStyle = GM[0]; hx.fillRect(x - 1, y - 1, 4, 4); hx.fillStyle = LAMP[c][0]; hx.fillRect(x, y, 2, 2); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) SOLID[(y + j) * W + x + i] = 2; }
  function bevelBox(x, y, w, h) {
    hx.fillStyle = GM[2]; hx.fillRect(x, y, w, h); hx.fillStyle = GM[5]; hx.fillRect(x, y, w, 1); hx.fillRect(x, y, 1, h); hx.fillStyle = GM[0]; hx.fillRect(x, y + h - 1, w, 1); hx.fillRect(x + w - 1, y, 1, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) SOLID[(y + j) * W + x + i] = Math.max(SOLID[(y + j) * W + x + i], 1);
  }
  // ---- overhead pods: instruments hung from the frame above the pilot (cargo left, navigation middle, beam weapon right) ----
  function lipAt(c) { let y = 0; while (y < 140 && frameAt(c, y)) y++; return y; }
  function podMount(k, side, w) { // where a pod of width w hangs: under the lamp strip in the middle, off the frame's lowest-hanging top edge at the sides
    if (side === 0) { const [, oy, , oh] = OVERHEAD[k]; return { x: 200 - (w >> 1), y: oy + oh + 4, ax: [200 - 13, 200 + 12], ay: oy + oh - 1 }; }
    const t = side < 0 ? 80 : W - 80; let best = null;
    for (let c = t - 45; c <= t + 45; c++) { if (!frameAt(c, 0) || !frameAt(c - 4, 0) || !frameAt(c + 4, 0)) continue; const l = lipAt(c), s = l + Math.abs(c - t) * 0.4; if (!best || s < best.s) best = { c, l, s }; }
    if (!best) best = { c: t, l: 6 };
    return { x: Math.max(3, Math.min(W - 3 - w, best.c - (w >> 1))), y: best.l + 4, ax: [best.c - 4, best.c + 3], ay: best.l - 3 };
  }
  function drawPod(m, w, h) { // hung above eye level: we see its underside, and its face leans down toward us (wider at the bottom)
    const { x, y } = m;
    for (const ax of m.ax) for (let yy = m.ay; yy < y; yy++) { hp(ax, yy, GM[4]); hp(ax + 1, yy, GM[1]); SOLID[yy * W + ax] = SOLID[yy * W + ax + 1] = 1; } // brackets
    fillQuad([[x + 2, y], [x + w - 2, y], [x + w, y + h], [x, y + h]], (qx, qy) => {
      if (qy === y) return GM[0]; const l = (qx - x) - 2 * (1 - (qy - y) / h), r = (x + w) - 2 * (1 - (qy - y) / h) - qx;
      if (l < 1) return GM[5]; if (r < 1.2) return GM[1]; return (qy - y) / h < 0.5 ? tex(qx, qy, GM[2], GM[3]) : tex(qx, qy, GM[3], GM[4]);
    });
    fillQuad([[x, y + h], [x + w, y + h], [x + w - 3, y + h + 3], [x + 3, y + h + 3]], (qx, qy) => (qy === y + h ? GM[6] : tex(qx, qy, GM[4], GM[3]))); // underside, lit from the console below
    screw(x + 3, y + 2); screw(x + w - 5, y + 2);
  }
  function darkGlass(x0, y0, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { hp(x0 + i, y0 + j, j === 0 || i === 0 ? GM[0] : "#0a0c0a"); SOLID[(y0 + j) * W + x0 + i] = 2; } }
  function buildPods(k, add) {
    if (FITTED.has("cargo")) { const w = 32, h = 24, m = podMount(k, -1, w); drawPod(m, w, h); darkGlass(m.x + 5, m.y + 4, 22, 15); lampSocket(m.x + 8, m.y + 20, "a");
      add({ t: "bars", mod: "cargo", x: m.x + 7, y: m.y + 5, n: 4, dx: 5, h: 13, lamp: [m.x + 8, m.y + 20], gr: [m.x + 5, m.y + 4, m.x + 26, m.y + 18], cx: m.x + w / 2, cy: m.y + h / 2, rad: 14, fill: [0.8, 0.55, 0.3, 0.92] }); }
    if (FITTED.has("navigation")) { const w = 46, h = 26, m = podMount(k, 0, w), bx = m.x + 15, by = m.y + 13;
      drawPod(m, w, h); for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) { const d = Math.hypot(x, y); if (d > 10.2) continue; hp(bx + x, by + y, d > 9 ? (x + y < 0 ? GM[6] : GM[0]) : "#0a0c0a"); SOLID[(by + y) * W + bx + x] = d > 9 ? 1 : 2; }
      darkGlass(m.x + 28, m.y + 6, 14, 6); lampSocket(m.x + 30, m.y + 16, "g"); lampSocket(m.x + 37, m.y + 16, "a");
      add({ t: "ball", mod: "navigation", x: bx, y: by, r: 9, tape: [m.x + 29, m.y + 7, 12, 4], lamps: [[m.x + 30, m.y + 16], [m.x + 37, m.y + 16]], gr: [m.x + 28, m.y + 6, m.x + 41, m.y + 11], cx: m.x + w / 2, cy: by, rad: 20, a: 0, p: 0 }); }
    if (FITTED.has("beam_weapon")) { const w = 32, h = 24, m = podMount(k, 1, w); drawPod(m, w, h); darkGlass(m.x + 4, m.y + 4, 25, 8); lampSocket(m.x + 8, m.y + 16, "r"); switchBase(m.x + 18, m.y + 16); switchBase(m.x + 24, m.y + 16);
      add({ t: "charge", mod: "beam_weapon", x: m.x + 5, y: m.y + 5, n: 8, h: 6, lamp: [m.x + 8, m.y + 16], sw: [m.x + 19, m.y + 16], gr: [m.x + 4, m.y + 4, m.x + 28, m.y + 11], cx: m.x + w / 2, cy: m.y + h / 2, rad: 14 }); }
  }
  function buildPanels(k) {
    if (LAYOUT === "kit") return buildKit(k);
    KB = null;
    applyStyle(k); hx.clearRect(0, 0, W, H); SOLID.fill(0); const L2 = [];
    const has = (m) => FITTED.has(m), add = (oo) => L2.push({ dmg: 0, v: 0, stuck: null, ph: rnd() * 6.28, ...oo });
    // overhead lamp strip and strut warning lamps: part of the ship, whatever is fitted
    const ok = (x, y, w, h) => [[x, y], [x + w - 1, y], [x, y + h - 1], [x + w - 1, y + h - 1]].every(([a, b]) => frameAt(a, b));
    const [ox, oy, ow, oh] = OVERHEAD[k] || [150, 0, 100, 10];
    if (ok(ox, oy, ow, oh)) { bevelBox(ox, oy, ow, oh); const set = "gagbgrgagb"; for (let i = 0; i < 10; i++) lampSocket(ox + 6 + i * 9, oy + ((oh - 2) >> 1), set[i]); add({ t: "lamps", x: ox + 6, y: oy + ((oh - 2) >> 1), n: 10, dx: 9, dy: 0, set, cx: ox + ow / 2, cy: oy + oh / 2, rad: ow / 2 }); }
    for (const [sx, sy, dir] of STRUTS[k] || []) {
      const v = dir === "v", w = v ? 9 : 34, h = v ? 34 : 9; if (!ok(sx - (w >> 1), sy, w, h)) continue;
      bevelBox(sx - (w >> 1), sy, w, h); const lx = v ? sx - 1 : sx - 14, ly = v ? sy + 5 : sy + 3;
      for (let i = 0; i < 3; i++) lampSocket(lx + (v ? 0 : i * 11), ly + (v ? i * 10 : 0), "rag"[i]);
      add({ t: "lamps", x: lx, y: ly, n: 3, dx: v ? 0 : 11, dy: v ? 10 : 0, set: "rag", warn: true, cx: sx, cy: sy + h / 2, rad: 10 });
    }
    buildPods(k, add);
    // side monitors: scanner on the left, the CPU's status screen on the right
    for (const [side, mod] of [[-1, "scanner"], [1, "cpu"]]) {
      const g = monitorGeom(side); drawMonitorHousing(g);
      if (has(mod)) add({ t: "monitor", mod, g, cx: (g.box[0] + g.box[2]) / 2 + g.side * 6, cy: 258, rad: 46 });
      else { const [x0, y0, x1, y1] = g.box; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inMonitor(g, x, y)) { hp(x, y, (x + y) % 7 ? GM[1] : GM[2]); SOLID[y * W + x] = 1; } } // a dead blank panel
    }
    drawConsoleHousing(k); const Pl = ST.lay, roundG = ST.gauge !== "square";
    { const [x, y, r] = Pl.power; if (has("power_core")) { gaugeFace(x, y, r); add({ t: "gauge", mod: "power_core", x, y, r, big: true, cx: x, cy: y, rad: r }); } else blankPlate(x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3, roundG); }
    for (const [mod, n] of [["engine", 2], ["weapon", 3]]) { const [x, y, r] = Pl[mod], [sx, sy] = Pl[mod + "Sw"];
      if (has(mod)) { gaugeFace(x, y, r); for (let i = 0; i < n; i++) switchBase(sx + i * 7, sy); add({ t: "gauge", mod, x, y, r, cx: x, cy: y + 4, rad: r + 4 }); add({ t: "switches", mod, x: sx, y: sy, n, cx: sx + n * 3.5, cy: sy + 1, rad: n * 3 }); }
      else { blankPlate(x - r - 1, y - r - 1, 2 * r + 3, 2 * r + 3, roundG); blankPlate(sx - 2, sy - 5, n * 7 + 2, 9); } }
    { const [x, y, h] = Pl.cooling; if (has("cooling")) { bevelBox(x - 2, y - 2, 6, h + 4); add({ t: "tube", mod: "cooling", x, y, h, cx: x + 1, cy: y + h / 2, rad: 6 }); } else blankPlate(x - 3, y - 2, 8, h + 4); }
    { const [x, y] = Pl.mining; if (has("mining_laser")) { bevelBox(x - 3, y - 4, 8, 34); lampSocket(x, y, "a"); switchBase(x - 1, y + 14); switchBase(x - 1, y + 24); add({ t: "mining", mod: "mining_laser", x, y, cx: x + 1, cy: y + 15, rad: 6 }); } else blankPlate(x - 3, y - 4, 8, 34); }
    // the foot of the console: hazard stripes, a chrome or brass strip (foot: false leaves it off, for a game whose
    // own keys sit along the bottom edge)
    if (o.foot !== false) for (let x = CON.bx0 + 9; x < CON.bx1 - 8; x++) for (let y = 296; y < 299; y++) hp(x, y, ST.foot === "brass" ? ["#f6dc90", "#b08838", "#5a4018"][y - 296] : ST.foot === "chrome" ? ["#eef2f6", "#9aa2ae", "#3a3f48"][y - 296] : ((x + y) >> 1) % 2 ? (ST.foot === "red" ? "#a02018" : "#e8b020") : GM[0]);
    if (ST.hood) for (const i of L2) if (i.t === "gauge") i.hoodPx = hoodPx(i.x, i.y, i.r);
    return L2;
  }
  // ---- what lives on the instruments ----
  const modState = (i) => (i.mod && !FITTED.has(i.mod) ? 2 : i.dmg); // 0 ok, 1 malfunctioning, 2 destroyed
  const modValue = {
    power_core: () => energy(),
    engine: () => R.engine ?? 0.55 + 0.15 * Math.sin(frame * 0.01),
    weapon: () => R.weapon ?? 0.4 + 0.6 * ((frame % 240) / 240),
    cooling: () => R.cooling ?? Math.min(1, 0.3 + 0.12 * (S.damaged.engine || 0) + 0.2 * S.fires.length),
  };
  // instrument damage, worked out once when it happens and kept as pixels: cracks stay inside that instrument's glass
  function glassOf(i) { // the instrument's own glass, which its cracks may not leave
    if (i.kg) return i.kg;
    if (i.t === "monitor") return (x, y) => inMonitor(i.g, x, y);
    if (i.t === "gauge") return gaugeGlass(i);
    if (i.t === "tube") return (x, y) => x >= i.x && x <= i.x + 1 && y >= i.y && y < i.y + i.h;
    if (i.t === "mining") return (x, y) => x >= i.x && x <= i.x + 1 && y >= i.y && y <= i.y + 1;
    if (i.t === "ball") return (x, y) => Math.hypot(x - i.x, y - i.y) <= i.r - 0.5 || (x >= i.gr[0] && x <= i.gr[2] && y >= i.gr[1] && y <= i.gr[3]);
    if (i.gr) return (x, y) => x >= i.gr[0] && x <= i.gr[2] && y >= i.gr[1] && y <= i.gr[3];
    return () => false;
  }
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
  function sootFx(out, cx, cy, Rr, r) { const kitL = LAYOUT === "kit"; // the kit keeps to opaque pixels: soot is a sparser dither of solid dark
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
  function metalHoleFx(out, cx, cy, big) { // a shot through console metal: dark hole, bent lit petals, soot
    const Rr = big ? 2.2 : 1.4;
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const X = cx + x, Y = cy + y; if (!consoleAt(X, Y)) continue; const d = Math.hypot(x, y);
      if (d < Rr) out.push([X, Y, "#050608"]);
      else if (d < Rr + 1.2) out.push([X, Y, x + y < 0 ? "#9aa2b0" : "#14161b"]);
      else if (d < Rr + 4 && (BAYER[Y & 3][X & 3] + 0.5) / 16 < (1 - (d - Rr) / 4) * (LAYOUT === "kit" ? 0.5 : 0.8)) out.push([X, Y, LAYOUT === "kit" ? "#0a0808" : "rgba(8,6,6,0.6)"]);
    }
  }
  function makeFx(i) {
    const out = [], r = mulberry((i.ph * 1e6) | 0), inside = glassOf(i), st = i.dmg;
    const at = () => { if (i.at && inside(i.at[0], i.at[1])) return [i.at[0] | 0, i.at[1] | 0]; for (let k = 0; k < 200; k++) { const x = i.cx + (r() - 0.5) * i.rad * 1.4, y = i.cy + (r() - 0.5) * i.rad * 0.9; if (inside(x, y)) return [x | 0, y | 0]; } return [i.cx | 0, i.cy | 0]; };
    if (i.kit) { // kit instruments: cracks from the hit across its own glass; destroyed = blown in and sooted
      if (!i.kg(i.cx, i.cy) && !i.kg(i.cx - 1, i.cy)) { if (st === 2) sootFx(out, i.cx | 0, i.cy | 0, 9, r); return out; } // no glass (stick, switch bank)
      const [x, y] = at();
      if (st === 1) crackFx(out, x, y, Math.max(10, i.rad * 1.1), 5, inside, r);
      else { sootFx(out, x, y, Math.max(8, i.rad * 0.8), r); holeFx(out, x, y, Math.max(3, i.rad * 0.3), inside, r); crackFx(out, x, y, Math.max(10, i.rad * 1.4), 6, inside, r, Math.max(3, i.rad * 0.3) + 1 | 0); }
      return out;
    }
    if (i.t === "monitor") {
      const [hx0, hy0] = at();
      if (st === 1) crackFx(out, hx0, hy0, 34, 7, inside, r);
      else { // the tube is blown in: a ragged hole, a rim of glass, cracks running out, soot over screen and bezel
        sootFx(out, hx0, hy0, 26, r);
        const Rr = 11 + r() * 4, ph = r() * 6;
        for (let y = -Rr * 1.4; y <= Rr * 1.4; y++) for (let x = -Rr * 1.4; x <= Rr * 1.4; x++) {
          const X = hx0 + x, Y = hy0 + y; if (!inside(X, Y)) continue;
          const a = Math.atan2(y, x), e = 1 + 0.3 * Math.sin(a * 5 + ph) + 0.15 * Math.sin(a * 11 + ph * 2), d = Math.hypot(x, y) / (Rr * e);
          if (d < 1) { // inside the tube: the dark gun neck in the middle, lit innards, burnt phosphor at the edge
            const n = Math.sin(x * 0.9 + ph) + Math.cos(y * 1.3 - ph), core = d < 0.35;
            out.push([X, Y, core ? (n > 0.6 ? "#3a3f4a" : "#121418") : d > 0.82 ? (n > 0 ? "#4a3a2c" : "#2a221c") : n > 1 ? "#5a6070" : n > 0 ? "#2e323c" : "#1c1f26"]);
          } else if (d < 1.12) out.push([X, Y, "#f0f6ff"]);
          else if (d < 1.3) out.push([X, Y, (x + y) & 1 ? "#a8b6cc" : "#56647c"]);
        }
        crackFx(out, hx0, hy0, 42, 7, inside, r, (Rr * 1.3) | 0);
      }
    } else if (i.t === "gauge") {
      if (st === 1) crackFx(out, i.x + ((r() - 0.5) * i.r) | 0, i.y + ((r() - 0.5) * i.r) | 0, i.r * 2.2, 6, inside, r);
      else { // glass gone: fragments round the rim, the needle snapped and lying at the bottom, soot
        sootFx(out, i.x, i.y, i.r + 6, r);
        const Gg = gaugeGeo(i), frag = () => (r() < 0.5 ? "#d0dae8" : "#76849a");
        if (Gg.sq) { for (let x = Gg.x0 + 1; x < Gg.x1; x++) { if (r() < 0.4) out.push([x, Gg.y0 + 1 + (r() < 0.4 ? 1 : 0), frag()]); if (r() < 0.4) out.push([x, Gg.y1 - 1, frag()]); } for (let y = Gg.y0 + 1; y < Gg.y1; y++) { if (r() < 0.4) out.push([Gg.x0 + 1, y, frag()]); if (r() < 0.4) out.push([Gg.x1 - 1, y, frag()]); } }
        else for (let t = 0; t < 6.28; t += 0.5 / i.r) if (r() < 0.45) { const rr = i.r - 1 - r() * 2.5; out.push([i.x + Math.cos(t) * rr, i.y + Math.sin(t) * rr * SQ, frag()]); }
        const y = Gg.sq ? Gg.y1 - 2 : i.y + Math.round((i.r - 3) * SQ); for (let k = -3; k <= 3; k++) out.push([i.x + k, y + (k > 0 ? 1 : 0), ST.needle[0] === "#1a1410" ? "#1a1410" : "#c8b070"]);
      }
    } else if (i.t === "tube") {
      crackFx(out, i.x, i.y + (i.h * (0.3 + r() * 0.4)) | 0, 14, 4, inside, r);
      if (st === 2) sootFx(out, i.x + 1, i.y + i.h / 2, 9, r);
    } else if (i.gr) { // pod glass: cracked at the hit, or blown in with soot over the pod
      const [x, y] = at();
      if (st === 1) crackFx(out, x, y, i.rad * 1.6, 5, inside, r);
      else { sootFx(out, x, y, i.rad, r); holeFx(out, x, y, i.t === "ball" ? 6 : 3.5, inside, r); crackFx(out, x, y, i.rad * 1.4, 5, inside, r, 4); }
    } else if (st === 2) sootFx(out, i.cx, i.cy, i.t === "lamps" ? 6 : 8, r);
    return out;
  }
  function hitAgain(i, at, big) { // a destroyed instrument still takes punishment: every hit leaves its own mark
    const [x, y] = at.map((v) => v | 0), a = [x, y, big ? 1 : 0, (rnd() * 1e9) | 0];
    (i.again ||= []).push(a); i.fx = (i.fx || []).concat(againFx(i, a)); sparks(x, y, big ? 18 : 8, true); if (big) i.smokeT = Math.max(i.smokeT || 0, 240);
  }
  function againFx(i, [x, y, big, seed]) { // the pixels of one later hit, from its seed
    const r = mulberry(seed), g = glassOf(i), out = [];
    if ((i.t === "monitor" || i.gr) && g(x, y)) { holeFx(out, x, y, big ? 9 : 4 + r() * 2, g, r); crackFx(out, x, y, big ? 30 : 16, 5, g, r, big ? 10 : 5); sootFx(out, x, y, big ? 16 : 7, r); }
    else if (i.t === "gauge" && g(x, y)) { metalHoleFx(out, x, y, big); sootFx(out, x, y, 6, r); } // the glass is long gone: straight into the dial
    else metalHoleFx(out, x, y, big);
    return out;
  }
  const fullFx = (i) => (i.dmg ? (i.again || []).reduce((fx, a) => fx.concat(againFx(i, a)), makeFx(i)) : null); // all of an instrument's damage, from seeds
  function lampOn(i, k) {
    const c = i.set[k], t = frame;
    if (i.dmg >= 2 || (i.dmg === 1 && (k * 7 + Math.round(i.ph * 10)) % 3 === 0)) return 0;
    if (i.warn) return c === "r" ? (S.hull < 0.25 ? (t >> 3) & 1 : S.hull < 0.5 ? (t >> 5) & 1 : 0) : c === "a" ? (S.fires.length || S.vent ? (t >> 4) & 1 : 0) : 1;
    if (c === "r") return S.hull < 0.5 ? (t >> 4) & 1 : 0; // master caution
    if (c === "a") return energy() < 0.2 ? 1 : 0;
    if (c === "b") return S.air < 0.9 ? (t >> 3) & 1 : 1;
    return (k * 13 + (t >> 7)) % 5 ? 1 : 0;
  }
  // the monitors render into a small flat picture, then that is mapped onto the angled glass
  const srcC = canvasOf(SCREEN_W, SCREEN_H), sx = srcC.getContext("2d", { willReadFrequently: true });
  const monImg = imageData(), monC = canvasOf(), monX = monC.getContext("2d");
  function scannerScreen() {
    sx.fillStyle = PH[0]; sx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const cx = 44, cy = 30, sweep = frame * 0.05;
    sx.fillStyle = PH[1]; for (const r of [8, 16, 24]) for (let t = 0; t < 6.28; t += 0.9 / r) sx.fillRect(Math.round(cx + Math.cos(t) * r), Math.round(cy + Math.sin(t) * r * 0.9), 1, 1);
    sx.fillRect(cx - 26, cy, 53, 1); sx.fillRect(cx, cy - 23, 1, 47);
    for (let k = 0; k < 5; k++) { const a = sweep - k * 0.07; sx.fillStyle = k ? PH[2] : PH[4]; for (let r = 0; r < 25; r++) sx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.9), 1, 1); }
    const r = mulberry(11 + ((frame / 120) | 0)); for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = 6 + r() * 18, x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.9); sx.fillStyle = k === 0 ? "#ff5a48" : PH[4]; sx.fillRect(x, y, 2, 2); if (k === 0) { sx.fillStyle = PH[3]; sx.fillRect(x - 3, y - 3, 2, 1); sx.fillRect(x + 3, y - 3, 2, 1); sx.fillRect(x - 3, y + 4, 2, 1); sx.fillRect(x + 3, y + 4, 2, 1); } }
    sx.fillStyle = PH[3]; for (let k = 0; k < 4; k++) sx.fillRect(3 + k * 5, 3, 3, 2); sx.fillRect(66, 3, 18, 2);
  }
  function cpuScreen() { // ship status: a block per module lit by its condition, hull / power / air / heat bars
    sx.fillStyle = PH[0]; sx.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const rows = [["HULL", S.hull], ["PWR", energy()], ["AIR", S.air], ["TMP", modValue.cooling()]];
    rows.forEach(([, v], k) => { const y = 4 + k * 8; sx.fillStyle = PH[3]; sx.fillRect(3, y, 10, 3); for (let b = 0; b < 16; b++) { sx.fillStyle = b / 16 < v ? (k === 3 ? (v > 0.7 ? "#ff5a48" : PH[3]) : v < 0.25 ? "#ff5a48" : PH[3]) : PH[1]; sx.fillRect(17 + b * 4, y, 3, 3); } });
    MODULES.filter((m) => m !== "ownship").forEach((m, k) => { const i = INST.find((q) => q.mod === m), x = 3 + (k % 5) * 17, y = 39 + ((k / 5) | 0) * 8, st = FITTED.has(m) ? (i ? i.dmg : 0) : -1;
      sx.fillStyle = st < 0 ? PH[1] : st === 0 ? PH[3] : st === 1 ? ((frame >> 4) & 1 ? "#ffb030" : PH[1]) : "#ff3a2a"; sx.fillRect(x, y, 14, 5); });
  }
  const screenInfo = () => ({ frame, phosphor: PH, hull: S.hull, energy: energy(), air: S.air, style: ST.name });
  function drawMonitor(i, glow) {
    const g = i.g, st = modState(i), on = st < 2 && glow > 0.05;
    if (on) { const custom = screens[i.mod]; if (custom) { sx.save(); custom(sx, SCREEN_W, SCREEN_H, screenInfo()); sx.restore(); } else (i.mod === "scanner" ? scannerScreen : cpuScreen)(); }
    const src = on ? sx.getImageData(0, 0, SCREEN_W, SCREEN_H).data : null, d = monImg.data;
    const noise = st === 1, roll = (frame * 0.6) % SCREEN_H;
    const [bx0, by0, bx1, by1] = g.box;
    for (let x = bx0; x <= bx1; x++) for (let y = by0; y <= by1; y++) { if (!inMonitor(g, x, y)) continue;
      const oo = (y * W + x) * 4; let [u, v] = g.uv(x + 0.5, y + 0.5); u = Math.max(0, Math.min(0.999, u)); v = Math.max(0, Math.min(0.999, v));
      if (!src) { d[oo] = 4; d[oo + 1] = 8; d[oo + 2] = 6; d[oo + 3] = 255; if (v < 0.035 && ((u * 90) | 0) % 23 < 3) { d[oo] = 40; d[oo + 1] = 48; d[oo + 2] = 56; } continue; }
      let su = (u * SCREEN_W) | 0; const sv = (v * SCREEN_H) | 0; if (noise && Math.abs(sv - roll) < 2) su = (su + 7) % SCREEN_W;
      const so = (sv * SCREEN_W + su) * 4, dim = (y & 1) ? 0.7 : 1, n = noise && rnd() < 0.06 ? 120 : 0;
      d[oo] = Math.min(255, src[so] * dim + n); d[oo + 1] = Math.min(255, src[so + 1] * dim + n); d[oo + 2] = Math.min(255, src[so + 2] * dim + n); d[oo + 3] = Math.round(255 * Math.max(0.2, glow) * (noise && rnd() < 0.02 ? 0.3 : 1));
    }
    monX.putImageData(monImg, 0, 0, bx0, by0, bx1 - bx0 + 1, by1 - by0 + 1);
  }
  let monGlow = -1, monDirty = true; // the monitors redraw at 30 Hz
  function drawPanelsLit(on) {
    const glow = clamp01(on);
    if (frame % 2 === 0 || Math.abs(glow - monGlow) > 0.1 || monDirty) { monGlow = glow; monDirty = false; monX.clearRect(0, 0, W, H); for (const i of INST) if (i.t === "monitor") drawMonitor(i, glow); }
    vx.drawImage(monC, 0, 0);
    for (const i of INST) {
      const st = modState(i), live = glow > 0.05 && st < 2;
      if (i.t === "gauge") {
        const target = live ? modValue[i.mod]() : 0; i.v += ((i.stuck ?? target) - i.v) * 0.06;
        const Gg = gaugeGeo(i), jit = st === 1 ? (rnd() - 0.5) * 0.12 : 0, a = (Gg.a0 + (Gg.a1 - Gg.a0) * clamp01(i.v + jit)) * Math.PI / 180;
        if (live || ST.printed) { vx.globalAlpha = ST.printed ? 1 : glow; const n = i.big ? 20 : 10; for (let k = 0; k <= n; k++) { const ta = (Gg.a0 + ((Gg.a1 - Gg.a0) / n) * k) * Math.PI / 180, c = Math.cos(ta), sn = Math.sin(ta); // ticks: printed dials show them unlit too
            px(Gg.px + c * Gg.R, Gg.py + sn * Gg.R * Gg.k, k >= n - (i.big ? 3 : 1) ? ST.tick[2] : k % 5 === 0 ? ST.tick[0] : ST.tick[1]); if (k % 5 === 0 && (i.big || Gg.sq)) px(Gg.px + c * (Gg.R - 2), Gg.py + sn * (Gg.R - 2) * Gg.k, ST.tick[0]); } vx.globalAlpha = 1; }
        if (st < 2) line(Gg.px, Gg.py, Gg.px + Math.cos(a) * (Gg.R - 2), Gg.py + Math.sin(a) * (Gg.R - 2) * Gg.k, live ? ST.needle[0] : ST.needle[1]); else line(Gg.px, Gg.py, Gg.px - 2, Gg.py - 2, "#8a8270");
        if (i.big) { px(Gg.px - 1, Gg.py, GM[5]); px(Gg.px, Gg.py, live ? (S.hull < 0.25 ? "#ff3a2a" : "#3cdc64") : GM[3]); px(Gg.px + 1, Gg.py, GM[5]); } else px(Gg.px, Gg.py, GM[5]);
      } else if (i.t === "lamps") {
        for (let k = 0; k < i.n; k++) { if (glow < 0.05 || !lampOn(i, k)) continue; const x = i.x + k * i.dx, y = i.y + k * i.dy, c = LAMP[i.set[k]]; vx.globalAlpha = glow; vx.fillStyle = c[1]; vx.fillRect(x, y, 2, 2); px(x, y, c[2]); vx.globalAlpha = 1; }
        if (i.dmg >= 2) for (let k = 0; k < i.n; k++) px(i.x + k * i.dx + 1, i.y + k * i.dy + 1, "#e8f0ff");
      } else if (i.t === "switches") {
        for (let k = 0; k < i.n; k++) { const x = i.x + k * 7 + 1, up = st === 2 ? k % 2 : (i.mod === "weapon" ? (frame >> 7) % (i.n + 1) > k : 1); // levers; broken ones snapped
          if (st === 2 && k === 0) { px(x, i.y - 1, "#8a8f99"); continue; }
          drawSwitch(x, i.y, up, live); }
      } else if (i.t === "tube") {
        const v = live ? modValue.cooling() : 0; for (let k = 0; k < i.h; k++) { const lit = k / i.h >= 1 - v; px(i.x, i.y + k, lit ? (k / i.h < 0.3 ? "#ff3a2a" : k / i.h < 0.5 ? "#ffb030" : "#4ab0ff") : "#0c1014"); px(i.x + 1, i.y + k, lit && live ? (k / i.h < 0.3 ? "#ff8070" : "#8fd0ff") : "#0c1014"); }
        if (st === 1 && rnd() < 0.3) px(i.x, i.y + ((rnd() * i.h) | 0), "#ffffff");
      } else if (i.t === "mining") { if (live && (st === 0 || (frame >> 3) & 1)) { vx.fillStyle = LAMP.a[1]; vx.fillRect(i.x, i.y, 2, 2); px(i.x, i.y, LAMP.a[2]); } }
      else if (i.t === "ball") drawBall(i, st, live, glow);
      else if (i.t === "bars") drawBars(i, st, live, glow);
      else if (i.t === "charge") drawCharge(i, st, live, glow);
      if (i.dmg && i.fx) for (const [x, y, c] of i.fx) px(x, y, c);
      if (i.hoodPx) for (const [x, y, c] of i.hoodPx) px(x, y, c);
      if (i.smokeT > 0) { i.smokeT--; if (rnd() < 0.07) smokePuff(i.cx + (rnd() - 0.5) * 6, i.cy - 3, (rnd() - 0.5) * 0.3, -0.3, 150); }
      if (st >= 2 && i.mod && FITTED.has(i.mod) && online() && rnd() < 0.01) sparks(i.cx, i.cy, 5, true);
    }
  }
  function drawSwitch(x, y, up, live) {
    if (ST.sw === "rocker") { for (let j = 0; j < 4; j++) for (let k = -1; k <= 1; k++) { const raised = up ? j < 2 : j >= 2; px(x + k, y - 4 + j, k === 1 ? GM[0] : raised ? GM[5] : GM[2]); } if (live && up) px(x, y - 4, ST.tipLit); return; }
    line(x, y, x, y - (up ? 4 : 1), "#b8bcc6"); px(x, y - (up ? 4 : 1), live && up ? ST.tipLit : "#e8e8f0");
    if (ST.sw === "covered") { if (up) { px(x - 1, y - 6, "#c03020"); px(x, y - 6, "#c03020"); px(x + 1, y - 6, "#c03020"); px(x, y - 7, "#601008"); } // the cover flipped up: armed
      else for (let j = 0; j < 4; j++) for (let k = -1; k <= 1; k++) px(x + k, y - 4 + j, j === 0 ? "#e04838" : k === 1 ? "#601008" : "#b02818"); }
  }
  function podLamp(x, y, c, on, glow) { if (!on) return; vx.globalAlpha = glow; vx.fillStyle = LAMP[c][1]; vx.fillRect(x, y, 2, 2); px(x, y, LAMP[c][2]); vx.globalAlpha = 1; }
  function drawBall(i, st, live, glow) { // a painted attitude ball: mechanical, so it stays visible (dim) unpowered, frozen where it stopped
    if (live) { i.a += ((R.roll ?? 0.28 * Math.sin(frame * 0.004)) - i.a) * 0.05; i.p += ((R.pitch ?? 3 * Math.sin(frame * 0.0031)) - i.p) * 0.05; }
    const a = i.a + (st === 1 && live ? (rnd() - 0.5) * 0.25 : 0), ca = Math.cos(a), sa = Math.sin(a), lit = live ? 1 : 0.35;
    const sky = lit > 0.5 ? ["#2a5ca8", "#3c74c4"] : ["#121c2c", "#16223a"], gnd = lit > 0.5 ? ["#6a4422", "#80542a"] : ["#21160c", "#281a10"];
    for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
      if (Math.hypot(x, y) > 8.6) continue; const s = (y - i.p) * ca - x * sa;
      px(i.x + x, i.y + y, Math.abs(s) < 0.55 ? (live ? "#e8f0ff" : "#5a606a") : s > 0 ? gnd[(x + y) & 1 && Math.abs(s) % 4 < 0.6 ? 1 : 0] : sky[Math.abs(s) % 4 < 0.6 ? 1 : 0]);
    }
    if (live) { vx.globalAlpha = glow; for (const d of [-4, -3, -2, 2, 3, 4]) px(i.x + d, i.y, "#ffb030"); px(i.x, i.y + 1, "#ffb030"); // the little aircraft
      const [tx, ty, tw] = i.tape, hd = R.heading != null ? (R.heading / 360) * 48 : frame * 0.15; for (let x = 0; x < tw; x++) { if (((x + hd) | 0) % 4 === 0) { px(tx + x, ty + 2, "#d8f0dc"); if (((x + hd) | 0) % 12 === 0) px(tx + x, ty + 1, "#d8f0dc"); } } px(tx + (tw >> 1), ty, "#ffb030");
      vx.globalAlpha = 1; }
    podLamp(i.lamps[0][0], i.lamps[0][1], "g", live && (st === 0 || (frame >> 4) & 1), glow); podLamp(i.lamps[1][0], i.lamps[1][1], "a", live && st === 1 && (frame >> 3) & 1, glow);
  }
  function drawBars(i, st, live, glow) { // cargo bays: how full each hold is
    const fill = R.cargo || i.fill;
    for (let b = 0; b < i.n; b++) { const v = st === 1 && live && rnd() < 0.08 ? rnd() : fill[b] ?? 0;
      for (let k = 0; k < i.h; k += 2) { const on = live && k / i.h >= 1 - v, x = i.x + b * i.dx; vx.globalAlpha = on ? glow : 1;
        const c = on ? (k / i.h < 0.15 ? "#ff5a3a" : ST.hi) : "#0e1410"; px(x, i.y + k, c); px(x + 1, i.y + k, c); px(x + 2, i.y + k, on ? (k / i.h < 0.15 ? "#ffd070" : "#8af0a4") : "#0e1410"); vx.globalAlpha = 1; } }
    podLamp(i.lamp[0], i.lamp[1], "a", live && fill.some((f) => f > 0.9), glow);
  }
  function drawCharge(i, st, live, glow) { // the beam capacitor charging, a ready lamp when full, arm switches
    const v = live ? (R.beam ?? (frame % 300) / 300) : 0, full = v > 0.95;
    for (let s = 0; s < i.n; s++) { const on = live && s / i.n < v && !(st === 1 && rnd() < 0.15); vx.globalAlpha = on ? glow : 1;
      for (let y = 0; y < i.h; y++) { px(i.x + s * 3, i.y + y, on ? (full ? "#d0e0ff" : y === 0 ? "#9cc0ff" : "#4a8cff") : "#0a0e18"); px(i.x + s * 3 + 1, i.y + y, on ? (full ? "#ffffff" : "#6aa4ff") : "#0a0e18"); } vx.globalAlpha = 1; }
    podLamp(i.lamp[0], i.lamp[1], full ? "g" : "r", live && (full || (frame >> 4) & 1), glow);
    for (let k = 0; k < 2; k++) { const x = i.sw[0] + k * 6, up = st === 2 ? k : 1; if (st === 2 && k === 1) { px(x, i.sw[1] - 1, "#8a8f99"); continue; } drawSwitch(x, i.sw[1], up, live); }
  }
  function panelLights(on) {
    if (on < 0.05) return;
    for (const i of INST) {
      const st = modState(i); if (st >= 2) continue;
      if (i.t === "monitor") addLight(coolL, i.cx, 262, 70, 0.55 * on);
      else if (i.t === "gauge") addLight(warmL, i.x, i.y, i.r * 3, 0.15 * on);
      else if (i.t === "ball" || i.t === "bars" || i.t === "charge") addLight(coolL, i.cx, i.cy, 30, 0.2 * on);
      else if (i.t === "lamps") for (let k = 0; k < i.n; k++) if (lampOn(i, k)) addLight(i.set[k] === "b" || i.set[k] === "g" ? coolL : warmL, i.x + k * i.dx + 1, i.y + k * i.dy + 1, 14, 0.25 * on);
    }
  }
  let quiet = false; // set while the host sets a condition, so it does not hear its own change back
  function breakInstrument(i, by, at, big) {
    if (!i) return; const was = i.dmg;
    if (was === 2) { if (at) hitAgain(i, at, big); return; }
    i.at = at; i.dmg = Math.min(2, i.dmg + by); if (i.dmg === was) return;
    if (i.t === "gauge" && i.dmg === 1 && rnd() < 0.5) i.stuck = i.v;
    i.fx = makeFx(i);
    if (i.dmg === 2) { sparks(i.cx, i.cy, 22, true); S.rings.push({ x: i.cx, y: i.cy, t: 0, big: false }); i.smokeT = 420;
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
  const consoleAt = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && SOLID[y * W + x] > 0; };
  // every instrument's damage is kept exactly as it happened, through refits and reshapes, until a repair
  const KEEP = new Map(), instKey = (i) => i.slot ? "kit:" + i.slot : i.t + ":" + (i.mod || "") + ":" + (i.t === "monitor" ? "" : i.x + "," + i.y);
  function rebuildKeep(reshaped) {
    for (const oi of INST) KEEP.set(instKey(oi), instSave(oi));
    INST = buildPanels(ck); applyKeep(reshaped); XT.reship();
  }
  const instSave = (i) => ({ dmg: i.dmg, at: i.at ?? null, ph: i.ph, stuck: i.stuck ?? null, v: i.v, again: i.again ?? null, fx: i.fx ?? null });
  function applyKeep(reshaped) { // kept damage onto the freshly built instruments; its pixels come back from the seeds when they are not at hand
    for (const i of INST) { const oi = KEEP.get(instKey(i)); if (!oi) continue; Object.assign(i, { ph: oi.ph, at: oi.at, stuck: oi.stuck, v: oi.v, dmg: oi.dmg, again: oi.again && oi.again.slice() });
      i.fx = oi.dmg ? (oi.fx && !(reshaped && i.t === "monitor") ? oi.fx : fullFx(i)) : null; }
  }
  function setLevel(i, lvl) { // the host says how the module is: raise to break it, lower to mend it
    if (lvl > i.dmg) { quiet = true; breakInstrument(i, lvl - i.dmg); quiet = false; }
    else if (lvl < i.dmg) { i.dmg = lvl; i.stuck = null; i.again = null; i.fx = lvl ? makeFx(i) : null; i.smokeT = 0; }
  }
  function setModules(map, replace) { // map: type -> condition ("new" | "refurbished" | "malfunctioning" | "destroyed"), null/false = not fitted
    const want = new Set(replace ? [] : FITTED), levels = {};
    for (const [m, c] of Object.entries(map)) { if (!MODULES.includes(m)) continue; if (c == null || c === false) want.delete(m); else { want.add(m); levels[m] = CONDITIONS[c] ?? 0; } }
    const changed = want.size !== FITTED.size || [...want].some((m) => !FITTED.has(m));
    if (changed) { FITTED = want; rebuildKeep(false); }
    for (const [m, lvl] of Object.entries(levels)) for (const i of INST) if (i.mod === m) setLevel(i, lvl);
  }

  // ---------- the kit layout: modules in slots, controls the host moves, a boot sequence ----------
  function buildKit(k) {
    applyStyle(k); hx.clearRect(0, 0, W, H); SOLID.fill(0);
    KB = kit.build(k, FITTED, glassAt);
    for (let j = 0; j < W * H; j++) { const s2 = KB.sol[j] & 7; if (s2) SOLID[j] = s2; }
    return KB.inst.map((i) => Object.assign(i, { dmg: 0, v: 0, stuck: null, ph: rnd() * 6.28 })); // the kit's parts keep a hold of these very objects
  }
  // controls: CT is what the host asked for, CA where the parts are on their way there (mechanical: they move without power)
  const CT = { master: 1, masterGuard: 0, arm: 0, armGuard: 0, selector: 3, range: 0, throttle: 0, stick: 0, pause: 0, refit: 0, repair: 0, refitLamp: null, repairLamp: null };
  const CA = { ...CT };
  const toward = (a, b, sp) => (Math.abs(b - a) <= sp ? b : a + Math.sign(b - a) * sp);
  let BOOT = null, SHUT = null, wasOn = true, QUICK = false;
  function stepControls() {
    for (const k of ["masterGuard", "armGuard"]) CA[k] = toward(CA[k], CT[k], 1 / 6); // a guard swings over six frames
    for (const k of ["master", "arm", "pause", "refit", "repair"]) CA[k] = toward(CA[k], CT[k], 1 / 3); // a toggle throws in three
    for (const k of ["selector", "range"]) CA[k] = toward(CA[k], CT[k], 1 / 4); // a knob clicks round
    { const d = CT.throttle - CA.throttle; CA.throttle = toward(CA.throttle, CT.throttle, Math.max(0.125, Math.abs(d) * 0.2)); } // the lever travels for about eight frames
    CA.stick += (CT.stick - CA.stick) * 0.2; if (Math.abs(CT.stick - CA.stick) < 0.01) CA.stick = CT.stick;
    const on = online(); // power on: the boot sequence; power off: everything goes dark in reverse, fast
    if (on && !wasOn) { BOOT = { t: 0, len: QUICK ? 60 : 180 }; SHUT = null; }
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
    get f() { return frame; }, get dark() { return onA <= 0.5; }, get pw() { return online() || !!SHUT; }, get R() { return R; }, get A() { return CA; },
    get boot() { return BOOT; }, get shut() { return SHUT; }, get screens() { return screens; }, rnd, st: (i) => modState(i),
    get PH() { return kit.style.PH; }, get PHc() { return kit.style.PHc; },
    info: (id) => ({ ...screenInfo(), phosphor: kit.style.PHc, style: kit.style.name, id, range: CT.range, selector: CT.selector, booting: !!BOOT }),
    value: (key) => key === "core" ? energy() : key === "rpm" ? (R.engine ?? clamp01(0.08 + CA.throttle * 0.29 + 0.02 * Math.sin(frame * 0.05))) : key === "cooling" ? modValue.cooling() : 0,
    lamp(key) {
      if (key === "core" || key === "mining") return 1;
      if (key === "pause") return CA.pause > 0.5 ? 1 : 0;
      if (key === "refit" || key === "repair") { const hint = CT[key + "Lamp"]; return hint == null ? (CA[key] > 0.5 ? 1 : 0) : blink(hint); }
      if (key === "arm") return (R.lamps && R.lamps.arm != null ? R.lamps.arm : CA.arm > 0.5) ? 1 : 0;
      const v = R.lamps && R.lamps[key]; return v == null ? 1 : v;
    },
    caution: (t) => { const v = R.caution && R.caution[t]; return v == null ? CAUTION_DEFAULT[t]() : v; },
    modLevel: (m) => (FITTED.has(m) ? kitLevel(m) : -1),
  };
  function drawKit() {
    kit.draw(vx, KC);
    for (const i of INST) {
      if (i.dmg && i.fx) for (const [x, y, c] of i.fx) px(x, y, c);
      if (i.smokeT > 0) { i.smokeT--; if (rnd() < 0.07) smokePuff(i.cx + (rnd() - 0.5) * 6, i.cy - 3, (rnd() - 0.5) * 0.3, -0.3, 150); }
      if (modState(i) >= 2 && i.mod && FITTED.has(i.mod) && online() && rnd() < 0.01) sparks(i.cx, i.cy, 5, true);
    }
  }
  function kitLights(on) {
    if (on < 0.05) return;
    for (const i of INST) { if (modState(i) >= 2) continue; if (i.scr) addLight(coolL, i.cx, i.cy, i.t === "radar" ? 60 : 50, 0.35 * on); }
  }
  const CT_RANGE = { master: [0, 1], masterGuard: [0, 1], arm: [0, 1], armGuard: [0, 1], selector: [0, 3], range: [0, 1], throttle: [0, 3], stick: [-1, 1], pause: [0, 1], refit: [0, 1], repair: [0, 1], refitLamp: [0, 2], repairLamp: [0, 2] };
  function setControls(p) {
    for (const [k, v] of Object.entries(p || {})) { const r = CT_RANGE[k]; if (!r) continue;
      if (v == null) { if (k.endsWith("Lamp")) CT[k] = null; continue; }
      CT[k] = k === "stick" ? Math.max(-1, Math.min(1, +v)) : Math.max(r[0], Math.min(r[1], Math.round(+v))); }
  }

  function reset() { // a fresh, undamaged cockpit for the current ship
    S = { fireSeq: 0, hull: 1, marks: [], hits: {}, crazed: new Set(), blown: new Set(), failing: [], drips: [], fires: [], damaged: {}, smoke: 0, rings: [], arcs: [], shake: 0, vent: null, drops: [], air: 1, kick: null, flash: null, conFx: [] };
    KEEP.clear(); P.length = 0; for (const l of Object.values(L)) { l.img.data.fill(0); l.dirty = true; } hazeAt = -1; redrawMarks(); INST = buildPanels(ck); BOOT = SHUT = null; XT.reship(); XT.clear();
  }

  // ---------- save / load: the lasting damage as plain JSON (sparks, rings, shake and the flash are not kept) ----------
  const SAVE_VERSION = 1;
  function packLayer(l) { // a palette of the layer's colours, then runs of [colour index, length] as varints, base64
    const px32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, W * H), pal = [0], at = new Map([[0, 0]]), out = [];
    const vint = (n) => { while (n > 127) { out.push((n & 127) | 128); n >>>= 7; } out.push(n); };
    for (let j = 0; j < px32.length;) { const c = px32[j]; let n = 1; while (j + n < px32.length && px32[j + n] === c) n++;
      if (!at.has(c)) { at.set(c, pal.length); pal.push(c); } vint(at.get(c)); vint(n); j += n; }
    if (pal.length === 1) return null; // empty
    let s = ""; const bytes = Uint8Array.from(out); for (let k = 0; k < bytes.length; k += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
    return { pal, runs: btoa(s) };
  }
  function unpackLayer(l, d) {
    l.img.data.fill(0); l.dirty = true; l.ink = !!d; if (!d) return;
    const s = atob(d.runs), px32 = new Uint32Array(l.img.data.buffer, l.img.data.byteOffset, W * H); let k = 0;
    const vint = () => { let n = 0, sh = 0, b; do { b = s.charCodeAt(k++); n |= (b & 127) << sh; sh += 7; } while (b & 128); return n >>> 0; };
    for (let j = 0; k < s.length;) { const c = d.pal[vint()], n = vint(); px32.fill(c, j, j + n); j += n; }
  }
  function save() {
    const inst = {}; for (const [k, v] of KEEP) inst[k] = v; for (const i of INST) inst[instKey(i)] = instSave(i);
    for (const k of Object.keys(inst)) { if (!inst[k].dmg) delete inst[k]; else { const { fx, ...seeds } = inst[k]; inst[k] = seeds; } } // only damage, and as seeds: the pixels come back from them
    return {
      v: SAVE_VERSION, ship: ck, layout: LAYOUT, monitorStyle: MON_STYLE, fitted: [...FITTED], frame, rng: rs, energy: ext.energy, power: ext.power,
      hull: S.hull, air: S.air, smoke: S.smoke, hits: S.hits, crazed: [...S.crazed], blown: [...S.blown], damaged: S.damaged, vent: S.vent,
      ...(S.failing.length && { failing: S.failing.map(({ p, x, y, seed, t }) => ({ p, x, y, seed, t })) }), // the cracks come back from the seed
      marks: S.marks.map(({ type, x, y, p, seed, onFrame, a, v }) => ({ type, x, y, p, seed, onFrame: !!onFrame, ...(a != null && { a }), ...(v != null && { v }) })), // wires, glow and smoke come back from the seed
      fireSeq: S.fireSeq, fires: S.fires.map((f) => ({ id: f.id, mod: f.mod, x: f.x, y: f.y, i: f.i, ph: f.ph, air: f.air, fuel: f.fuel, w: f.w })), drips: S.drips, drops: S.drops, conFx: S.conFx, inst,
      layers: { fluid: packLayer(L.fluid), screen: packLayer(L.screen), burn: packLayer(L.burn) },
    };
  }
  function load(d) {
    if (!d || d.v !== SAVE_VERSION) throw new Error("cockpit-gen: unknown save version " + (d && d.v));
    MON_STYLE = d.monitorStyle ?? null;
    if (d.layout) LAYOUT = d.layout === "kit" ? "kit" : "classic";
    FITTED = new Set(d.fitted.filter((m) => MODULES.includes(m)));
    const p = loadShip(d.ship); // a fresh cockpit for that ship, then the damage on top
    Object.assign(S, { hull: d.hull, air: d.air, smoke: d.smoke, hits: { ...d.hits }, crazed: new Set(d.crazed), blown: new Set(d.blown), damaged: { ...d.damaged }, vent: d.vent && { ...d.vent },
      marks: d.marks.map((m) => ({ ...m, t0: -1e9 })), drips: d.drips.map((x) => ({ ...x })), drops: d.drops.map((x) => ({ ...x, wires: x.wires.map((w) => ({ ...w })) })), conFx: d.conFx.slice(),
      fireSeq: d.fireSeq ?? d.fires.length, fires: d.fires.map((f, k) => ({ id: k + 1, mod: null, fuel: (f.mod && MODULE_FUEL[f.mod]) || "classic", w: 1, ...f, flare: 0, heat: new Uint8Array(FW * FH) })),
      failing: (d.failing || []).map((f) => { const g = web({ ...f }); g.drawn = failTarget(g); return g; }) });
    for (const k of ["fluid", "screen", "burn"]) unpackLayer(L[k], d.layers[k]);
    redrawMarks();
    KEEP.clear(); for (const [k, v] of Object.entries(d.inst)) KEEP.set(k, { ...v, fx: null });
    INST = buildPanels(ck); applyKeep(false); monDirty = true;
    ext.energy = d.energy; ext.power = d.power; frame = d.frame; rs = d.rng | 0; onA = online() ? 1 : 0; hazeAt = -1; wasOn = online(); BOOT = SHUT = null;
    return p;
  }

  // ---------- start ----------
  // the parts and effects a game used to draw over the cockpit (src/extras.js)
  const XT = createExtras({ vx, px, line, rnd, imageData, canvasOf, ship: () => ck, glassAt, paneAt, solidAt: (x, y) => consoleAt(x, y), lipAt, insts: () => instList(), online, calm: () => calm,
    emit, frame: () => frame, wear: () => o.wear !== false, sparks, smokePuff });
  if (o.modules) { FITTED = new Set(); for (const [m, c] of Object.entries(o.modules)) if (c != null && c !== false && MODULES.includes(m)) FITTED.add(m); }
  loadShip(o.ship || "cockpit1");
  if (o.modules) setModules(o.modules);

  const api = {
    /** The 400x300 canvas the cockpit draws into. Glass is see-through unless background is "space". */
    canvas: view, width: W, height: H,
    /** Resolves when the ship's art has loaded. */
    get ready() { return ready; },
    get ship() { return ck; },
    /** Switch ship (cockpit art and instrument style); damage is cleared. */
    setShip(k) { MON_STYLE = o.monitorStyle || null; return loadShip(k); },
    /** Advance by dtMs of real time: runs whole 60 Hz frames (at most 4 per call) and draws the last one. Returns frames run. */
    update(dtMs = FRAME_MS) { acc = Math.min(acc + dtMs, FRAME_MS * 4); let n = 0; while (acc >= FRAME_MS - 1e-6) { acc -= FRAME_MS; tick(); n++; } return n; },
    /** Run exactly one frame. */
    step() { tick(); },
    /** A hit on the cockpit. x, y in cockpit pixels; without them the shot lands on the side given by angle (radians, 0 = right, PI/2 = down) or anywhere.
     *  opts.variant asks for one look of that mark (MARK_VARIANTS); otherwise the mark picks one from its seed. */
    hit(type, x, y, angle, opts) { hit(type, x, y, angle, opts); },
    /** A hit from a direction: angle in radians on the screen (0 = from the right, PI/2 = from below). */
    hitFrom(type, angle, opts) { hit(type, null, null, angle, opts); },
    /** Something burst behind the console: "engine" (oil), "reactor" (coolant), "hydraulics", "leak". opts.variant asks for one look (FLUID_VARIANTS). */
    moduleHit(kind, opts) { moduleHit(kind, opts); },
    /** Start a fire at (x, y) (default: a random spot by the console), intensity 0..1; fuel a FUELS key ("classic", "oil", "electric", "chemical").
     *  The object form { module, x, y, intensity, fuel }: at that module's instrument, burning its own fuel unless one is given. */
    fire(x, y, intensity = 0.5, fuel) {
      if (x && typeof x === "object") { const [fx, fy] = x.x != null ? [x.x, x.y] : fireSpot(x.module); return addFire(fx, fy, x.intensity ?? 0.5, x.module ?? null, x.fuel); }
      if (x == null) [x, y] = MODULE_SPOTS()[(rnd() * 3) | 0]; return addFire(x, y, intensity, null, fuel);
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
    shake(amount = 8) { if (!calm) S.shake = Math.max(S.shake, Math.round(amount)); },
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
    blowout(p, o) { blowout(p, !!(o && o.now)); },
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
    reset() { reset(); monDirty = true; },
    /** Hull, energy (0..1) and power (bool). Hull drops past 50% and 25% bring the ceiling down. */
    set(st) { if (st.energy != null) ext.energy = st.energy; if (st.power != null) { QUICK = !!st.quick; ext.power = !!st.power; } if (st.hull != null) setHull(st.hull); },
    /** Instrument readings from the game (0..1 unless noted): engine, weapon, cooling, beam, cargo (array per bay), heading (degrees), roll (radians), pitch (pixels). Missing ones run the demo motion. */
    setReadings(r) { const c = R.caution, l = R.lamps; R = { ...R, ...r }; if (r.caution) R.caution = { ...c, ...r.caution }; if (r.lamps) R.lamps = { ...l, ...r.lamps }; },
    /** Fit / unfit modules and set their conditions: { scanner: "new", weapon: "destroyed", cargo: null }. replace = the map is the whole fit. */
    setModules(map, replace = false) { setModules(map, replace); },
    /** Replace the monitor pictures: { scanner(ctx, w, h, info), cpu(ctx, w, h, info) }. */
    setScreens(s) { screens = s || {}; },
    /** "classic" (the bottom console, the default) or "kit" (modules in slots round the cockpit). Damage is kept per layout. */
    setLayout(l) { const n = l === "kit" ? "kit" : "classic"; if (n === LAYOUT) return; LAYOUT = n; rebuildKeep(true); monDirty = true; },
    get layout() { return LAYOUT; },
    /** Kit layout: the hit areas of its controls, [{ id, kind, x, y, w, h, n?, notchY?, cx?, cy? }]. Empty in classic. */
    controls() { return KB ? KB.ctl.map((c) => ({ ...c, ...(c.notchY ? { notchY: c.notchY.slice() } : {}) })) : []; },
    /** Kit layout: how the controls look (the engine animates them there): master, masterGuard, arm, armGuard, pause, refit, repair 0/1; selector 0..3; range 0/1; throttle 0..3; stick -1..1; refitLamp, repairLamp 0 off, 1 lit, 2 blink (null = follow the switch). */
    setControls(p) { setControls(p); },
    /** Kit layout: where each screen sits, [{ id, x, y, w, h, round? }]; painters given to setScreens draw at that size, 1:1. */
    screenRects() { return KB ? KB.scr.map((r) => ({ ...r })) : []; },
    /** True while the boot sequence runs (power coming on). */
    get booting() { return !!BOOT; },
    /** Change the side monitors' shape (a MON_STYLES key); null = the ship's own. */
    setMonitorStyle(k) { MON_STYLE = k; rebuildKeep(true); },
    /** The hull, 0..1. */
    get hull() { return S.hull; },
    /** Is the cockpit powered (power on, energy left, a working power core)? */
    get online() { return online(); },
    /** A read-only summary of the damage. */
    get state() { return { hull: S.hull, air: S.air, smoke: S.smoke, fires: S.fires.length, blown: [...S.blown], cracking: S.failing.map((f) => f.p), crazed: [...S.crazed], marks: S.marks.length, wires: S.drops.length, damaged: damaged(), fitted: [...FITTED], instruments: INST.filter((i) => i.mod && i.t !== "switches").map((i) => ({ module: i.mod, type: i.t, level: i.dmg })) }; },
    /** Listen for "crack" {pane, x, y, seconds}, "blowout" {pane, force, x, y}, "instrument" {module, level, condition}, "wires" {x, y}. Returns an unsubscribe function. */
    on(ev, fn) { (listeners[ev] ||= []).push(fn); return () => { listeners[ev] = listeners[ev].filter((f) => f !== fn); }; },
    /** Where is (x, y)? "glass", "frame", "console" or "outside". */
    at(x, y) { return consoleAt(x, y) ? "console" : glassAt(x, y) ? "glass" : frameAt(x, y) ? "frame" : "outside"; },
    /** Lab and test access to the internals; not a stable API. */
    _internals: { get INST() { return INST; }, get KB() { return KB; }, get CA() { return CA; }, kit, glassOf, podOver, ceilingAnchor, consoleAt, get S() { return S; }, get frame() { return frame; }, get SOLID() { return SOLID; }, get pane() { return pane; }, get P() { return P; }, get flash() { return S.flash; }, get kick() { return S.kick; } },
  };
  return api;
}
