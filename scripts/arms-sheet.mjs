// The newer hits and the weapons panel's words, to look at: node scripts/arms-sheet.mjs <out.png> [hits|variants|settled|console|emp|panel|docs] [zoom] [ship]
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, MARK_VARIANTS } from "../src/index.js";
import fs from "node:fs";

const [out = "out/arms.png", what = "hits", zoomArg, ship = "cockpit6"] = process.argv.slice(2), Z = +zoomArg || 2, FIVE = ["plasma", "arc", "flame", "flak"], env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const cells = [], make = async (o = {}) => { const c = createCockpit({ env, seed: 7, ship, background: "space", ...o }); await c.ready; for (let k = 0; k < 30; k++) c.step(); return c; };
const cut = (c, x, y, w, h) => { const t = createCanvas(w, h); t.getContext("2d").drawImage(c.canvas, -x, -y); return t; };
/** A place on the frame near the middle of the view, clear of the console. */
const strut = (c) => { let best = null, bd = 1e9; for (let y = 60; y < 200; y++) for (let x = 60; x < 340; x++) { let ok = true; for (let q = -6; ok && q <= 6; q += 3) ok = c.at(x + q, y) === "frame" && c.at(x, y + q) === "frame"; const d = Math.hypot(x - 200, y - 90); if (ok && d < bd) { bd = d; best = [x, y]; } } return best || [200, 20]; };
if (what === "hits") for (const t of FIVE) for (const after of [2, 20, 60, 200]) { const c = await make(); c.hit(t, 200, 110, 0.5); for (let k = 0; k < after; k++) c.step(); cells.push([cut(c, 140, 50, 120, 110), t + " +" + after]); }
if (what === "variants" || what === "settled") for (const where of ["glass", "frame"]) for (const t of FIVE) for (const [v] of MARK_VARIANTS[where][t]) { const c = await make(), [x, y] = where === "glass" ? [200, 110] : strut(c); c.hit(t, x, y, 0.5, { variant: v }); for (let k = 0; k < (what === "settled" ? 420 : 24); k++) c.step(); cells.push([cut(c, x - 50, y - 50, 100, 90), where + " " + t + " " + v]); }
if (what === "emp") for (const after of [1, 6, 14, 30, 70, 100, 140]) { const c = await make(); c.hit("emp", 150, 120); for (let k = 0; k < after; k++) c.step(); cells.push([cut(c, 0, 0, 400, 300), "emp +" + after]); }
if (what === "console") for (const t of FIVE) { const c = await make(); c.hit(t, 130, 265, 0.5); for (let k = 0; k < 16; k++) c.step(); cells.push([cut(c, 70, 190, 140, 110), t]); }
if (what === "panel") for (const k of ["cockpit1", "cockpit6", "cockpit4", "cockpit5", "car"]) for (const arms of [null, ["plasma", "laser", "shortrack"], ["autocannon", "arc", "longrack"]]) { const c = await make({ ship: k }); c.setReadings({ arms }); c.setControls({ selector: 0 }); for (let q = 0; q < 12; q++) c.step(); const s = c.controls().find((q) => q.id === "selector"), x = Math.max(0, Math.min(290, (s ? s.x : 100) - 30)); cells.push([cut(c, x, 210, 110, 90), k + " " + (arms || "as ever")]); }
if (what === "docs") for (const t of [...FIVE, "emp"]) { const c = await make(); if (t === "emp") c.hit("emp", 150, 120); else { c.hit(t, 130, 100, 0.5); c.hit(t, 262, 120, 2.4); const [x, y] = strut(c); c.hit(t, x, y); } for (let k = 0; k < (t === "emp" ? 12 : 18); k++) c.step(); cells.push([cut(c, 0, 0, 400, 300), { plasma: "plasma", arc: "arc", flame: "flame", flak: "flak", emp: "emp: the lights go out, and come back" }[t]]); }
if (what === "docs") { const c = await make({ ship: "cockpit1" }), s = c.controls().find((q) => q.id === "selector"); c.setReadings({ arms: ["autocannon", "plasma", "longrack"], weapon: 0.6 }); c.setControls({ selector: 1, arm: 1 }); for (let k = 0; k < 40; k++) c.step(); // and the panel, three times as large
  const t = createCanvas(400, 300), x = t.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c.canvas, s.x - 50, 200, 133, 100, 0, 0, 399, 300); cells.push([t, "arms: [\"autocannon\", \"plasma\", \"longrack\"]"]); }
const W = Math.max(...cells.map((c) => c[0].width)) * Z + 16 > 1840 ? 2000 : 1840; let x = 8, y = 18, rowH = 0; const pos = [];
for (const [c] of cells) { const w = c.width * Z, h = c.height * Z; if (x + w > W) { x = 8; y += rowH + 20; rowH = 0; } pos.push([x, y]); x += w + 8; rowH = Math.max(rowH, h); }
const cv = createCanvas(what === "docs" ? 8 + 3 * (400 * Z + 8) : W, y + rowH + 8), g = cv.getContext("2d");
if (what === "docs") pos.forEach((p, i) => { p[0] = 8 + (i % 3) * (400 * Z + 8); p[1] = 18 + ((i / 3) | 0) * (300 * Z + 20); });
if (what === "docs") cv.height = 18 + Math.ceil(cells.length / 3) * (300 * Z + 20);
g.fillStyle = "#05070b"; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false; g.font = "12px sans-serif";
cells.forEach(([c, label], i) => { const [px, py] = pos[i]; g.drawImage(c, px, py, c.width * Z, c.height * Z); g.fillStyle = "#a8b4c8"; g.fillText(label, px, py - 4); });
fs.writeFileSync(out, cv.toBuffer("image/png")); console.log(out, cv.width + "x" + cv.height);
