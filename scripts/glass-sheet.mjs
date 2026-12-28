// The grades of glass, each at its four stages: whole, cracked, crazed, gone.   node scripts/glass-sheet.mjs <out folder> [ship] [hit type]
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, GLASS_GRADES, GLASS_STAGES } from "../src/index.js";
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const out = process.argv[2] || "out", ship = process.argv[3] || "cockpit6", type = process.argv[4] || "bullet", Z = 2, CW = 400, CH = 200, T = 18;
if (/^[a-z]+$/.test(ship) && ship !== "car") for (const p of ["fleet", "capitals"].flatMap((d) => (fs.existsSync(`src/${d}/${ship}.js`) ? [`../src/${d}/${ship}.js`] : []))) addShip((await import(p)).default);
const ids = Object.keys(GLASS_GRADES), sheet = createCanvas(ids.length ? 4 * (CW + 8) * Z / 2 : 0, ids.length * (CH + T + 6) * Z / 2), x = sheet.getContext("2d"); x.imageSmoothingEnabled = false; x.fillStyle = "#101216"; x.fillRect(0, 0, sheet.width, sheet.height);
for (const [r, grade] of ids.entries()) for (const [s, name] of GLASS_STAGES.entries()) {
  const c = createCockpit({ env, ship, grade, seed: 5, background: "space", motion: "reduced", hitBlasts: false }); await c.ready;
  const p = c.glass().panes.reduce((a, b) => (Math.abs(b.x - 200) + Math.abs(b.y - 110) < Math.abs(a.x - 200) + Math.abs(a.y - 110) ? b : a)), at = () => c.glass().panes[p.pane].stage; let n = 0;
  const shot = (t) => { const a = n * 2.4, d = 8 + (n % 7) * 9; n++; let X = p.x + Math.cos(a) * d * 1.6, Y = p.y + Math.sin(a) * d * 0.7; if (c._internals.pane[(Y | 0) * 400 + (X | 0)] !== p.pane) { X = p.x; Y = p.y; } c.hit(t, X, Y); };
  if (s) for (let k = 0; k < 3; k++) shot(type); // marks first: a grade no round wears still shows them
  while (s && s < 3 && at() < s && n < 400) shot(n > 14 ? "missile" : type);
  if (s === 3) c.blowout(p.pane, { now: true });
  c.repairStages(0); for (let k = 0; k < (s === 3 ? 260 : 150); k++) c.step();
  const X = s * (CW + 8), Y = r * (CH + T + 6); x.drawImage(c.canvas, 0, 0, CW, CH, X, Y + T, CW, CH);
  x.fillStyle = "#e8e4d8"; x.font = "12px monospace"; x.fillText(`${GLASS_GRADES[grade].name}: ${name}${n && name !== "gone" ? `, after ${n}` : ""}`, X + 4, Y + 13);
}
fs.mkdirSync(out, { recursive: true }); const f = path.join(out, `glass-${ship}-${type}.png`); fs.writeFileSync(f, sheet.toBuffer("image/png")); console.log(f);
