// What a game would otherwise draw over the cockpit on its own, now part
// of every cockpit and placed from that ship's own glass and frame:
//   wear      broken instruments spit sparks, wrecked ones smoke
//   edge      a red dithered edge: a flash when hurt(), a slow pulse under a quarter hull
//   recoil    the seat jolts with our own guns (separate from shake(), which is for hits)
//   scuffs    debris ticking off the canopy: small scuffs that fade
//   mounts    our own gun muzzles and the cutter's emitter at the foot of the glass, with their light in the cabin
//   work      mend bars on the instruments being mended, the welder at work, brackets on what is broken
//   rig       the repair rig: a carriage on a rail along the frame, a two-bone arm, the torch
// The engine hands in a kernel (its drawing context and the cockpit's maps); nothing here keeps damage state.
import { W, H, BAYER } from "./util.js";
import { KIT_STYLE, MOUNTS } from "./data.js";

const dz = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
const SCUFFS = [[[0, 0], [1, 0]], [[0, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0]], [[0, 0], [1, 0], [2, 1]]];
const TICK_LIFE = 240, EDGE = 12, BAR_W = 24;

export function createExtras(K) {
  const X = { recoil: 0, jx: 0, jy: 0, hurt: 0, ticks: [], muz: [0, 0], cut: false, work: [], brackets: false, rig: null, rigSeen: false, mounts: null, rail: null, edgeLvl: -1 };
  const { VW, X0, X1, B0 = 0, B1 = W } = K.view || { VW: W, X0: 0, X1: W }; // the red edge runs round the whole view, wings and all
  const edgeImg = K.imageData(VW, H), edgeC = K.canvasOf(VW, H), edgeX = edgeC.getContext("2d");
  const { px, line } = K, R = (c, x, y, w, h) => { K.vx.fillStyle = c; K.vx.fillRect(Math.round(x), Math.round(y), w, h); };
  const pal = () => KIT_STYLE[K.ship()] || KIT_STYLE.cockpit6;

  // ---------- where things sit on this ship ----------
  /** The lowest glass row at column x that nothing stands in front of (the console, the radar, a monitor). */
  function foot(x) { for (let y = 262; y > 110; y--) if (K.glassAt(x, y) && !K.solidAt(x, y) && !K.solidAt(x, y - 2) && K.glassAt(x, y - 3)) return y; return -1; }
  function findMounts() {
    const given = MOUNTS[K.ship()]; if (given) return { guns: given.guns.map((g) => ({ ...g })), nose: { ...given.nose } };
    const near = (x0, dir) => { for (let k = 0; k < 70; k++) { const x = x0 + dir * k, y = foot(x); if (y > 0) return { x, y: y - 3 }; } return { x: x0, y: 230 }; };
    return { guns: [near(112, -1), near(288, 1)], nose: near(200, 1) };
  }
  /** The rail the repair rig runs on: just above the glass along the top of the frame, smoothed, kept clear of fitted modules. */
  function findRail() {
    const raw = []; for (let c = 0; c < W; c++) raw[c] = Math.max(3, Math.min(70, K.lipAt(c) - 4));
    const y = raw.map((_, c) => { const win = raw.slice(Math.max(0, c - 8), c + 9).sort((a, b) => a - b); return win[win.length >> 1]; });
    let x0 = 200, x1 = 200; while (x0 > 40 && raw[x0 - 1] < 60) x0--; while (x1 < W - 40 && raw[x1 + 1] < 60) x1++; // the top edge only: stop where the frame drops into a strut
    return { y, x0, x1 };
  }
  const mounts = () => X.mounts || (X.mounts = findMounts());
  const rail = () => X.rail || (X.rail = findRail());

  // ---------- each frame, before drawing: spawn what the damage throws off ----------
  function step(S) {
    if (K.wear()) for (const i of K.insts()) { if (!i.dmg) continue; // a broken instrument spits, a wrecked one smokes
      if (K.online() && K.rnd() < 0.012 + 0.02 * i.dmg) K.sparks(i.cx + (K.rnd() - 0.5) * 8, i.cy + (K.rnd() - 0.5) * 6, 3 + i.dmg * 3, true);
      if (i.dmg > 1 && !S.blown.size && K.rnd() < 0.12) K.smokePuff(i.cx + (K.rnd() - 0.5) * 6, i.cy - 2, (K.rnd() - 0.5) * 0.07, -0.13 - K.rnd() * 0.1, 70 + K.rnd() * 60); }
    if (X.recoil > 0) { X.jx = Math.round((K.rnd() - 0.5) * 2 * X.recoil); X.jy = Math.round((K.rnd() - 0.3) * 2 * X.recoil); X.recoil *= 0.86; if (X.recoil < 0.3) X.recoil = 0; } else X.jx = X.jy = 0;
    if (X.hurt > 0) X.hurt = Math.max(0, X.hurt - 1);
    for (const w of X.work) if (w.live) { const p = where(w); if (p && K.rnd() < 0.6) K.sparks(p.x + (K.rnd() - 0.5) * 6, p.y + (K.rnd() - 0.5) * 4, 1, true); }
    const r = X.rig; if (r && r.spark > 0 && !r.stowed) K.sparks(r.x, r.y, 2, false);
  }

  // ---------- drawn on the glass, before the cockpit art: scuffs, our muzzles, the cutter ----------
  function drawGlass(S) {
    const f = K.frame();
    for (const t of X.ticks) { t.t++; if (S.blown.has(K.paneAt(t.x, t.y))) continue; const u = t.t / TICK_LIFE;
      if (t.t < 4) { px(t.x, t.y, "#ffffff"); px(t.x - 1, t.y, "#c8d8f0"); px(t.x + 1, t.y, "#c8d8f0"); px(t.x, t.y - 1, "#c8d8f0"); px(t.x, t.y + 1, "#c8d8f0"); continue; }
      for (const [a, b] of SCUFFS[t.s]) if (dz(t.x + a, t.y + b) > u) px(t.x + a, t.y + b, (a + b) & 1 ? "#9fb2d8" : "#e0eaf8"); }
    X.ticks = X.ticks.filter((t) => t.t < TICK_LIFE);
    const M = mounts();
    for (let s = 0; s < 2; s++) { const m = X.muz[s]; if (m <= 0) continue; const { x, y } = M.guns[s], arm = 1 + m;
      for (let k = 1; k <= arm; k++) { const c = k < 2 ? "#ffffff" : k < arm - 1 ? "#ffe27a" : "#ff8a3a"; px(x - k, y, c); px(x + k, y, c); if (k < arm - 1) { px(x, y - k, c); px(x, y + k, c); } }
      if (m > 2) { R("#ffffff", x - 1, y - 1, 3, 3); px(x - 2, y - 2, "#ffe9a0"); px(x + 2, y - 2, "#ffe9a0"); }
      X.muz[s]--; }
    if (X.cut) { const { x, y } = M.nose; R((f >> 1) & 1 ? "#d8ffe0" : "#7dffa0", x - 2, y, 5, 2); R("#d8ffe0", x - 1, y - 1, 3, 1); }
  }

  // ---------- drawn in the cabin, in front of the console: the repair rig ----------
  function bone(x0, y0, x1, y1, P) { // a jointed member, 5 px across its length: dark outline, a lit edge toward the light, steel, a shaded edge
    const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * -0.55 + ny * -0.83 < 0) { nx = -nx; ny = -ny; } // n faces the light (top left)
    const band = [[2.5, P.H[0]], [-2.5, P.H[0]], [2, P.H[0]], [-2, P.H[0]], [1.5, P.S[6]], [1, P.S[5]], [0.5, P.S[4]], [0, P.S[4]], [-0.5, P.S[3]], [-1, P.S[2]], [-1.5, P.S[1]]];
    for (const [k, c] of band) line(x0 + nx * k, y0 + ny * k, x1 + nx * k, y1 + ny * k, c);
    for (let s = 6; s < l - 4; s += 9) { const x = x0 + (dx * s) / l, y = y0 + (dy * s) / l; px(x + nx, y + ny, P.H[0]); px(x, y, P.S[6]); } // rivets down its length
  }
  function joint(x, y, P) { R(P.H[0], x - 3, y - 3, 7, 7); R(P.S[3], x - 2, y - 2, 5, 5); px(x - 2, y - 2, P.S[6]); px(x - 1, y - 2, P.S[5]); px(x - 2, y - 1, P.S[5]); R(P.S[1], x - 1, y + 2, 4, 1); R(P.S[1], x + 2, y - 1, 1, 4); px(x, y, P.H[0]); }
  function drawRail(P) {
    const r = rail();
    for (let x = r.x0; x < r.x1; x++) { const y = r.y[x]; if (K.solidAt(x, y) || K.solidAt(x, y + 1)) continue; // it passes behind anything fitted up there
      px(x, y - 1, P.H[0]); px(x, y, P.S[5]); px(x, y + 1, P.S[3]); px(x, y + 2, P.S[1]); px(x, y + 3, P.H[0]);
      if ((x - r.x0) % 32 === 4) { px(x, y - 2, P.H[0]); px(x, y, P.S[6]); px(x + 1, y + 1, P.S[2]); } } // the brackets that hold it to the frame
  }
  function drawRig() {
    if (!X.rigSeen) return; const P = pal(), f = K.frame(); drawRail(P);
    const r = X.rig, Rl = rail(); if (!r) return;
    const tx = Math.round(r.x), ty = Math.round(r.y), sx = Math.max(Rl.x0 + 9, Math.min(Rl.x1 - 10, Math.round(200 + (tx - 200) * 0.6))), sy = Rl.y[sx];
    // the carriage on the rail, its amber beacon turning while it works
    R(P.H[0], sx - 10, sy - 3, 21, 9); for (let x = sx - 9; x <= sx + 9; x++) for (let y = sy - 2; y <= sy + 4; y++) px(x, y, y === sy - 2 ? P.S[6] : y === sy + 4 ? P.S[1] : dz(x, y) < 0.5 - (y - sy) / 12 ? P.S[4] : P.S[3]);
    for (const bx of [sx - 7, sx + 6]) { px(bx, sy, P.H[0]); px(bx, sy - 1, P.S[6]); }
    R(r.stowed ? "#5a3a10" : (f >> 3) & 1 ? "#ffb030" : "#a05a10", sx - 1, sy - 5, 3, 2);
    // the arm: two members that reach for the work, the elbow out away from the middle of the glass
    const ax = sx, ay = sy + 5, ex0 = r.stowed ? sx + (sx < 200 ? -5 : 5) : tx, ey0 = r.stowed ? sy + 14 : ty - 6;
    const dx = ex0 - ax, dy = ey0 - ay, d = Math.hypot(dx, dy) || 1, half = d / 2, L = half * 1.08 + 4, out = Math.sqrt(Math.max(0, L * L - half * half)), side = ax < 200 ? -1 : 1;
    let nx = -dy / d, ny = dx / d; if (nx * side < 0) { nx = -nx; ny = -ny; }
    const elx = Math.round(ax + dx / 2 + nx * out), ely = Math.round(Math.max(sy + 4, ay + dy / 2 + ny * out));
    bone(ax, ay, elx, ely, P); bone(elx, ely, ex0, ey0, P); joint(ax, ay, P); joint(elx, ely, P);
    // the torch head
    R(P.H[0], ex0 - 3, ey0 - 2, 7, 8); R(P.S[4], ex0 - 2, ey0 - 1, 5, 5); R(P.S[6], ex0 - 2, ey0 - 1, 5, 1); R("#ffb030", ex0 - 2, ey0 + 3, 5, 1);
    if (r.stowed) return;
    R((f >> 1) & 1 ? "#8ac0ff" : "#3a7aff", tx - 1, ty - 2, 2, 2); // the pilot flame
    if (r.spark > 0) { const q = r.spark | 0; R("#ffffff", tx - 2, ty - 1, 5, 3); R("#ffffff", tx, ty - 3, 1, 7); R("#9ad8ff", tx - 4 - (q & 3), ty, 9 + (q & 3) * 2, 1); R("#9ad8ff", tx, ty - 5 - (q & 3), 1, 11 + (q & 3) * 2);
      for (let k = 0; k < 14; k++) { const a = K.rnd() * 6.2832, dd = K.rnd() * Math.max(2, 20 - q); px(tx + Math.cos(a) * dd, ty + Math.abs(Math.sin(a)) * dd * 1.3, k & 1 ? "#ffe27a" : "#ffffff"); } }
  }

  // ---------- drawn last, over everything: the red edge, mend bars and brackets ----------
  function where(w) {
    if (w.module) { const i = K.insts().find((q) => q.mod === w.module); if (i) return { x: i.cx, y: i.cy, rad: i.rad || 8 }; }
    return w.x != null ? { x: w.x, y: w.y, rad: w.rad || 8 } : null;
  }
  function bracket(x, y, q, c) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { R(c, x + a * q - (a > 0 ? 3 : 0), y + b * q, 4, 1); R(c, x + a * q, y + b * q - (b > 0 ? 3 : 0), 1, 4); } }
  function drawEdge(hull) {
    const pulse = hull < 0.25 ? 0.22 + 0.16 * Math.sin((K.frame() / 60) * 6) : 0, amt = K.calm() ? 0 : Math.max(X.hurt / 16, pulse), lvl = Math.round(amt * 32);
    if (lvl < 1) return;
    if (lvl !== X.edgeLvl) { X.edgeLvl = lvl; const a = lvl / 32, d = edgeImg.data; d.fill(0);
      for (let y = 0; y < H; y++) for (let x = X0; x < X1; x++) { const e = Math.min(x - X0, y, X1 - 1 - x, H - 1 - y); if (e >= EDGE) { x = X1 - 1 - EDGE; continue; }
        if (dz(x, e) < a * (1 - e / EDGE)) { const o = (y * VW + x - X0) * 4; d[o] = 255; d[o + 1] = 42; d[o + 2] = 26; d[o + 3] = 255; } }
      edgeX.putImageData(edgeImg, 0, 0); }
    K.vx.drawImage(edgeC, X0, 0);
  }
  function drawTop(S) {
    const f = K.frame(), blink = (f >> 3) & 1;
    if (X.brackets && blink) {
      for (const fi of S.fires) bracket(fi.x, fi.y - 8, 9, X.empty ? "#6a2a24" : "#ff5a48"); // dim when the extinguishers are spent
      for (const i of K.insts()) if (i.dmg && !X.work.some((w) => w.live && w.module === i.mod)) bracket(Math.round(i.cx), Math.round(i.cy), Math.max(8, Math.min(16, (i.rad || 8) + 2)), i.dmg > 1 ? "#ff8a3a" : "#ffd24a");
    }
    for (const w of X.work) { const p = where(w); if (!p) continue; const x = Math.max(B0 + 2, Math.min(B1 - BAR_W - 3, Math.round(p.x) - BAR_W / 2)), y = Math.max(3, Math.min(H - 6, Math.round(p.y - p.rad) - 7));
      R("#04050b", x - 1, y - 1, BAR_W + 2, 5); R("#2a3040", x, y, BAR_W, 3); R(w.live ? "#7dffa0" : "#3d8a55", x, y, Math.round(BAR_W * Math.max(0, Math.min(1, w.t / (w.need || 1)))), 3);
      if (w.live && (f % 7) < 3) { const cx = Math.round(p.x + Math.sin(f * 0.7) * 4), cy = Math.round(p.y + Math.cos(f * 0.9) * 3), z = 1 + (f % 3); R("#bfe8ff", cx - z, cy, z * 2 + 1, 1); R("#bfe8ff", cx, cy - z, 1, z * 2 + 1); px(cx, cy, "#ffffff"); } }
    drawEdge(S.hull);
  }

  // ---------- light thrown into the cabin ----------
  function lights(add, warm, cool) {
    const M = mounts(); for (let s = 0; s < 2; s++) if (X.muz[s] > 0) add(warm, M.guns[s].x, M.guns[s].y, 80, 0.25 * X.muz[s]);
    if (X.cut) add(cool, M.nose.x, M.nose.y, 30, 0.45);
    const r = X.rig; if (r && !r.stowed && r.spark > 0) add(cool, r.x, r.y, 90, 1.1);
    for (const w of X.work) if (w.live && (K.frame() % 7) < 3) { const p = where(w); if (p) add(cool, p.x, p.y, 40, 0.7); }
  }

  return {
    step, drawGlass, drawRig, drawTop, lights,
    get jolt() { return [X.jx, X.jy]; },
    /** A new ship: measure its mounts and rail again; drop what was on the old glass. */
    reship() { X.mounts = null; X.rail = null; X.ticks = []; X.edgeLvl = -1; },
    /** Wipe away the scuffs where gone(x, y) (the car's wipers passing over them); how many went. */
    wipe(gone) { const n = X.ticks.length; X.ticks = X.ticks.filter((t) => !gone(t.x, t.y)); return n - X.ticks.length; },
    fresh() { X.work = []; X.brackets = false; X.rig = null; X.rigSeen = X.cut = false; }, // nothing in hand, the rail not used yet
    clear() { X.ticks = []; X.muz = [0, 0]; X.hurt = 0; X.recoil = 0; X.jx = X.jy = 0; },
    recoil(a = 3) { if (!K.calm()) X.recoil = Math.max(X.recoil, +a || 0); },
    hurt(a = 16) { X.hurt = Math.max(X.hurt, +a || 0); },
    scuff(x, y) { x = Math.round(x); y = Math.round(y); if (!K.glassAt(x, y)) return false; X.ticks.push({ x, y, t: 0, s: (x * 31 + y * 17) % SCUFFS.length }); if (X.ticks.length > 40) X.ticks.shift(); K.emit("scuff", { x, y }); return true; },
    muzzle(side) { X.muz[side ? 1 : 0] = 5; },
    emitter(on) { X.cut = !!on; },
    mounts() { const M = mounts(); return { guns: M.guns.map((g) => ({ ...g })), nose: { ...M.nose } }; },
    setWork(list, o) { X.work = (list || []).map((w) => ({ ...w })); if (o && o.brackets != null) X.brackets = !!o.brackets; if (o && o.empty != null) X.empty = !!o.empty; },
    rig(r) { // the torch goes where it is sent, on the view: a point off it (or not a number) would draw an arm without end
      if (!r) { X.rig = null; return; }
      const x = +r.x, y = +r.y; if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      X.rig = { x: Math.max(X0, Math.min(X1 - 1, x)), y: Math.max(0, Math.min(H - 1, y)), spark: Number.isFinite(+r.spark) ? +r.spark : 0, stowed: !!r.stowed }; X.rigSeen = true; },
    get rigState() { return X.rig ? { ...X.rig } : null; },
    railY(x) { const r = rail(); return r.y[Math.max(0, Math.min(W - 1, Math.round(x)))]; },
  };
}
