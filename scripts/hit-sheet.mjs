// Heavy hits on the cockpit, with and without the kit's blasts: node scripts/hit-sheet.mjs [out.png] [ship] [frames,comma]
// Rows: a hit (missile on the frame, missile on the glass, collision on the glass, a module blown, an instrument destroyed),
// once with hitBlasts off (before) and once on (after). Columns: frames after the hit. Over a starfield, so the glass shows.
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2] || "out/hit-sheet.png", ship = process.argv[3] || "cockpit6", times = (process.argv[4] || "1,4,8,14,22,34,50").split(",").map(Number);
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const HITS = [
  ["missile on the console", (c) => c.hit("missile", 120, 270, -1.2), [120, 250]],
  ["missile on the glass", (c) => c.hit("missile", 250, 110, 2.4), [250, 110]],
  ["collision on the glass", (c) => c.hit("collision", 140, 70, 0.8), [140, 70]],
  ["engine module blown", (c) => c.moduleHit("engine"), [90, 260]],
  ["reactor module blown", (c) => c.moduleHit("reactor"), [200, 260]],
  ["instrument destroyed", (c) => { c.hitInstrument("engine"); c.hitInstrument("engine"); }, null],
];
const CW = 200, CH = 150, LW = 150;
const sheet = createCanvas(LW + CW * times.length, CH * HITS.length * 2), sx = sheet.getContext("2d");
sx.fillStyle = "#111"; sx.fillRect(0, 0, sheet.width, sheet.height);
const view = createCanvas(400, 300), vx = view.getContext("2d");
let row = 0;
for (const [name, fn, at] of HITS) for (const on of [false, true]) {
  const c = createCockpit({ env, seed: 7, ship, background: "space", hitBlasts: on }); await c.ready;
  for (let k = 0; k < 240; k++) c.step(); // warmed up, as in a fight
  let [hx, hy] = at || [200, 250]; c.on("blast", (e) => { if (!at) [hx, hy] = [e.x, e.y]; });
  fn(c); let f = 0;
  for (const [col, t] of times.entries()) {
    while (f < t) { c.step(); f++; }
    vx.drawImage(c.canvas, 0, 0);
    const x0 = Math.max(0, Math.min(400 - CW, hx - CW / 2)), y0 = Math.max(0, Math.min(300 - CH, hy - CH / 2)); sx.drawImage(view, x0, y0, CW, CH, LW + col * CW, row * CH, CW, CH);
  }
  sx.fillStyle = on ? "#fd6" : "#aaa"; sx.font = "12px sans-serif"; sx.fillText(name, 6, row * CH + 20); sx.fillText(on ? "after (kit)" : "before", 6, row * CH + 36);
  row++;
}
sx.fillStyle = "#ddd"; for (const [col, t] of times.entries()) sx.fillText("+" + t, LW + col * CW + 4, 12);
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, sheet.toBuffer("image/png")); console.log("wrote", out);
