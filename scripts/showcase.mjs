// The pictures in the README: every ship, damage as it builds up, power from cold, the crew at work, heavy hits,
// the ship's end, the pop-out monitors, the wide cockpits, an animated GIF of a cockpit in a fight, and the space car
// alive (a sheet and a GIF of her driven through her controls). Everything is rendered by the engine itself with a fixed seed.
//   node scripts/showcase.mjs [outdir]   (default docs/)
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, createPopout, SHIPS } from "../src/index.js";
import { paintSky } from "./sky.mjs";

const OUT = process.argv[2] || "docs", env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const SHIP_KEYS = Object.keys(SHIPS).filter((k) => k !== "car"), W = 400, H = 300, GAP = 4;
fs.mkdirSync(OUT, { recursive: true });
const make = async (o = {}) => { const c = createCockpit({ env, seed: 11, ...o }); await c.ready; for (let i = 0; i < 40; i++) c.step(); return c; };
const run = (c, n, each) => { for (let i = 0; i < n; i++) { if (each) each(i); c.step(); } };
const SKY = paintSky(createCanvas, W, H); // what is outside the glass (scripts/sky.mjs)
const snap = (c) => { const s = createCanvas(W, H), x = s.getContext("2d"); x.drawImage(SKY, 0, 0); x.drawImage(c.canvas, 0, 0); return s; };
/** Lay 400x300 frames out in a grid, a dark gap between them. */
function sheet(frames, cols, name) {
  const rows = Math.ceil(frames.length / cols), cv = createCanvas(cols * W + (cols - 1) * GAP, rows * H + (rows - 1) * GAP), x = cv.getContext("2d");
  x.fillStyle = "#05060a"; x.fillRect(0, 0, cv.width, cv.height);
  frames.forEach((f, i) => x.drawImage(f, (i % cols) * (W + GAP), Math.floor(i / cols) * (H + GAP)));
  const p = path.join(OUT, name); fs.writeFileSync(p, cv.toBuffer("image/png")); console.log(p);
}

// 1. the four ships, powered and clean
const ships = []; for (const ship of SHIP_KEYS) ships.push(snap(await make({ ship })));
sheet(ships, 2, "ships.png");

// 2. damage on one ship: clean, a few hits, a hard fight, nearly lost
{ const c = await make({ ship: "cockpit6", ownHull: true }), f = [snap(c)];
  run(c, 60, (i) => { if (i % 20 === 0) c.hit("laser", 120 + i * 3, 90 + i); }); f.push(snap(c));
  c.setModules({ engine: "malfunctioning", scanner: "destroyed" }); run(c, 90, (i) => { if (i % 15 === 0) c.hit(i % 30 ? "missile" : "laser"); }); f.push(snap(c));
  c.blowout(); c.dropWires(); c.fire({ module: "engine", intensity: 1 }); c.set({ hull: 0.15 }); run(c, 80, (i) => { if (i % 25 === 0) c.hit("missile"); }); f.push(snap(c));
  sheet(f, 2, "damage.png"); }

// 3. power from cold and dark to lit
{ const c = await make({ ship: "cockpit1" }), f = []; c.set({ power: false, quick: true }); run(c, 30); f.push(snap(c));
  c.set({ power: true }); run(c, 25); f.push(snap(c)); run(c, 200); f.push(snap(c)); sheet(f, 3, "power.png"); }

// 4. the crew at work: guns firing from their mounts, the rig welding a broken instrument, mend bars, the red edge
{ const f = []; for (const ship of ["cockpit4", "cockpit5"]) { const c = await make({ ship });
    c.setModules({ engine: "malfunctioning", scanner: "destroyed" }); const sc = c.instruments().find((i) => i.module === "scanner");
    c.setWork([{ module: "scanner", t: 4, need: 7.5, live: true }, { module: "engine", t: 2, need: 5 }], { brackets: true });
    if (sc) c.rig({ x: sc.x, y: sc.y, spark: 8 }); c.set({ hull: 0.2 });
    run(c, 70, (i) => { if (i % 6 === 0) c.muzzle((i / 6) & 1); if (i % 7 === 0) c.scuff(140 + i * 1.6, 70 + (i % 21) * 4); });
    c.muzzle(0); c.muzzle(1); c.hurt(9); c.step(); f.push(snap(c)); }
  sheet(f, 2, "crew.png"); }

// 5. heavy hits: a missile bursting on the glass, a pane cracking as it gives way, the pane blown out
{ const c = await make({ ship: "cockpit4", hitBlasts: true }), f = [];
  c.hit("missile", 250, 110, 2.4); run(c, 6); f.push(snap(c));
  c.blowout(); run(c, 14); f.push(snap(c)); run(c, 50); f.push(snap(c));
  sheet(f, 3, "hits.png"); }

// 6. the ship's end, four ways, each caught as she comes apart
{ const f = []; for (const [kind, t] of [["core", 2.8], ["chain", 3.4], ["shear", 3.4], ["impact", 0.8]]) {
    const c = await make({ ship: "cockpit6" }); c.annihilate({ kind }); run(c, Math.round(t * 60)); f.push(snap(c)); }
  sheet(f, 2, "end.png"); }

// 7. pop-out monitors: one swinging in from the side, one folded down from the frame; the game draws what is on them
{ const f = []; for (const ship of ["cockpit1", "cockpit6"]) { const c = await make({ ship }), po = createPopout({ env, ship });
    const content = createCanvas(W, H), cx = content.getContext("2d"), v = snap(c), vx = v.getContext("2d");
    const paint = (m, ink) => { const r = po.screen(m); cx.clearRect(0, 0, W, H); cx.fillStyle = "#07140e"; cx.fillRect(r.x, r.y, r.w, r.h); cx.fillStyle = ink;
      for (let k = 0; k < 6; k++) cx.fillRect(r.x + 6, r.y + 8 + k * 14, k ? r.w - 30 - (k * 13) % 40 : 60, k ? 5 : 7); };
    const L = { x: 8, y: 4, w: 196, h: 150, from: "left" }, T = { x: 210, y: 60, w: 170, h: 100, from: "top" };
    paint(L, "#7dffa0"); po.draw(vx, { ...L, open: 1, content }); paint(T, "#ffb030"); po.draw(vx, { ...T, open: 0.8, content }); f.push(v); }
  sheet(f, 2, "monitors.png"); }

// 8. wide screens: each ship at 21:9, the 4:3 box in the middle and the cockpit carried on to the edges
{ const WW = 704, sky = paintSky(createCanvas, WW, H), f = [];
  for (const ship of SHIP_KEYS) { const c = await make({ ship, width: WW }), s = createCanvas(WW, H), x = s.getContext("2d"); x.drawImage(sky, 0, 0); x.drawImage(c.canvas, 0, 0); f.push(s); }
  const cv = createCanvas(WW, f.length * H + (f.length - 1) * GAP), x = cv.getContext("2d"); x.fillStyle = "#05060a"; x.fillRect(0, 0, cv.width, cv.height);
  f.forEach((s, i) => x.drawImage(s, 0, i * (H + GAP))); const p = path.join(OUT, "wide.png"); fs.writeFileSync(p, cv.toBuffer("image/png")); console.log(p); }

// 9. the GIF: the DE-32 in a fight, about four seconds
{ const c = await make({ ship: "cockpit6", ownHull: true }), frames = [];
  const plan = (i) => { if (i === 30) c.hit("laser", 150, 110); if (i === 55) c.hit("missile"); if (i === 70) c.setModules({ scanner: "destroyed" });
    if (i === 90) c.hit("laser", 260, 80); if (i === 120) c.hit("missile"); if (i === 150) { c.blowout(); c.dropWires(); } if (i === 175) c.hit("missile");
    if (i > 20 && i % 9 === 0 && i < 140) c.muzzle((i / 9) & 1); if (i === 200) c.set({ hull: 0.18 }); };
  for (let i = 0; i < 240; i++) { plan(i); c.step(); if (i % 3 === 0) frames.push(snap(c).getContext("2d").getImageData(0, 0, W, H).data); }
  const p = path.join(OUT, "fight.gif"); fs.writeFileSync(p, gif(frames, W, H, 5)); console.log(p); }

// 10. the space car, alive, at her own 16:10 (480): readings and cautions lit; the controls thrown; damage; power off
{ const CW = 480, sky = await loadImage("art/car/sky.png"), shot = (c) => { const s = createCanvas(CW, H), x = s.getContext("2d"); x.drawImage(sky, 0, 0); x.drawImage(c.canvas, 0, 0); return s; };
  const car = async () => { const c = createCockpit({ env, seed: 11, ship: "car", width: CW }); await c.ready; return c; }, f = [];
  { const c = await car(); c.setReadings({ engine: 0.85, fuel: 0.3, heading: 200, weapon: 0.7, lamps: { gun: 1, beam: 2, msl: 1 }, caution: { FIRE: 2, AIR: 1, POLICE: 2 } });
    c.setControls({ range: 1, arm: 1, armGuard: 1, pause: 1 }); run(c, 300); while ((c._internals.frame >> 4) & 1) c.step(); f.push(shot(c)); }
  { const c = await car(); c.setControls({ stick: -0.6, throttle: 3, visorL: 0, visorR: 0, wipe: 1, lamp: 1 }); run(c, 58); f.push(shot(c)); }
  { const c = await car(); run(c, 30); c.hit("missile", 201, 219); c.hit("missile", 17, 158); c.hit("bullet", 301, 227); c.hit("laser", 150, 90); run(c, 60); f.push(shot(c)); }
  { const c = await car(); run(c, 30); c.set({ power: false }); run(c, 60); f.push(shot(c)); }
  const cv = createCanvas(2 * CW + GAP, 2 * H + GAP), x = cv.getContext("2d"); x.fillStyle = "#05060a"; x.fillRect(0, 0, cv.width, cv.height);
  f.forEach((s, i) => x.drawImage(s, (i % 2) * (CW + GAP), ((i / 2) | 0) * (H + GAP))); const p = path.join(OUT, "car-live.png"); fs.writeFileSync(p, cv.toBuffer("image/png")); console.log(p);
  // the GIF: key out, in; power; the lever through its notches; the wheel; the wipers and the lamps; the visors; a hit
  const c = await car(), frames = [];
  const plan = (i) => { if (i === 0) { c.setControls({ master: 0, masterGuard: 0, throttle: 0 }); c.set({ power: false }); } if (i === 20) c.setControls({ masterGuard: 1 }); if (i === 30) { c.setControls({ master: 1 }); c.set({ power: true, quick: true }); }
    if (i === 90) c.setControls({ throttle: 1 }); if (i === 100) c.setControls({ throttle: 2 }); if (i === 110) c.setControls({ throttle: 3 });
    if (i === 120) c.setControls({ stick: -1 }); if (i === 150) c.setControls({ stick: 1 }); if (i === 185) c.setControls({ stick: 0, wipe: 1, lamp: 1 });
    if (i === 230) c.setControls({ wipe: 0, visorL: 0, visorR: 0 }); if (i === 262) c.hit("missile", 201, 219); if (i === 275) c.setControls({ visorL: 1, visorR: 1 }); };
  for (let i = 0; i < 300; i++) { plan(i); c.step(); if (i % 5 === 0) frames.push(shot(c).getContext("2d").getImageData(0, 0, CW, H).data); }
  const g = path.join(OUT, "car.gif"); fs.writeFileSync(g, gif(frames, CW, H, 8)); console.log(g); }

// ---------- a small animated GIF writer: one shared palette of the most used colours, LZW, no dependency ----------
function gif(frames, w, h, delay) {
  const count = new Map(); for (const d of frames) for (let i = 0; i < d.length; i += 16) { const k = (d[i] >> 2 << 12) | (d[i + 1] >> 2 << 6) | (d[i + 2] >> 2); count.set(k, (count.get(k) || 0) + 1); }
  const pal = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 256).map(([k]) => [((k >> 12) & 63) << 2, ((k >> 6) & 63) << 2, (k & 63) << 2]);
  while (pal.length < 256) pal.push([0, 0, 0]);
  const near = new Map(), nearest = (r, g, b) => { const k = (r >> 2 << 12) | (g >> 2 << 6) | (b >> 2); let v = near.get(k); if (v != null) return v; let best = 1e9;
    for (let j = 0; j < 256; j++) { const p = pal[j], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < best) { best = d; v = j; } } near.set(k, v); return v; };
  const out = [], u8 = (...b) => out.push(...b), u16 = (v) => u8(v & 255, v >> 8);
  u8(...Buffer.from("GIF89a")); u16(w); u16(h); u8(0xf7, 0, 0); for (const p of pal) u8(...p);
  u8(0x21, 0xff, 11, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0); // loop forever
  for (const d of frames) {
    const idx = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) idx[i] = nearest(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    u8(0x21, 0xf9, 4, 0, delay & 255, delay >> 8, 0, 0); u8(0x2c); u16(0); u16(0); u16(w); u16(h); u8(0);
    u8(8); const data = lzw(idx); for (let i = 0; i < data.length; i += 255) { const n = Math.min(255, data.length - i); u8(n); for (let j = 0; j < n; j++) out.push(data[i + j]); } u8(0);
  }
  u8(0x3b); return Buffer.from(out);
}
function lzw(idx) {
  const CLEAR = 256, END = 257, bytes = []; let size = 9, next = 258, dict = new Map(), acc = 0, bits = 0;
  const emit = (code) => { acc |= code << bits; bits += size; while (bits >= 8) { bytes.push(acc & 255); acc >>>= 8; bits -= 8; } };
  emit(CLEAR); let cur = idx[0];
  for (let i = 1; i < idx.length; i++) { const k = idx[i], key = cur * 256 + k, hit = dict.get(key);
    if (hit != null) { cur = hit; continue; }
    emit(cur); if (next < 4096) { dict.set(key, next++); if (next > (1 << size) && size < 12) size++; } else { emit(CLEAR); dict = new Map(); size = 9; next = 258; }
    cur = k; }
  emit(cur); emit(END); if (bits > 0) bytes.push(acc & 255); return bytes;
}
