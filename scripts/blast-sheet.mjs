// Every explosion recipe in its flavours, at a few times: node scripts/blast-sheet.mjs [out.png] [frames,comma] [scale]
// Rows: recipe x flavour (and size). Columns: ticks after it goes up. Drawn on black and on a starfield, alternating rows.
import { createCanvas } from "canvas";
import { createBlasts } from "../src/blast.js";
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2] || "out/blast-sheet.png", times = (process.argv[3] || "2,6,12,20,30,44,60,80").split(",").map(Number), sc = +(process.argv[4] || 1);
const ROWS = [["pop", "fuel", 16], ["burst", "fuel", 24], ["burst", "chemical", 24], ["fuel", "fuel", 32], ["fuel", "oil", 48], ["string", "oil", 16],
  ["reactor", "reactor", 48], ["reactor", "reactor", 64], ["crackle", "electric", 16], ["rupture", "fuel", 32], ["rupture", "oil", 48], ["burst", "fuel", 64]];
const CW = 220, CH = 180, LW = 110;
const sheet = createCanvas((LW + CW * times.length) * sc, CH * ROWS.length * sc), sx = sheet.getContext("2d"); sx.imageSmoothingEnabled = false;
sx.fillStyle = "#111"; sx.fillRect(0, 0, sheet.width, sheet.height);
const cell = createCanvas(CW, CH), cx = cell.getContext("2d");
for (const [row, [recipe, flav, R]] of ROWS.entries()) {
  const K = { canvasOf: (w, h) => createCanvas(w, h), emit() {}, calm: () => false, envKey: createCanvas };
  const kit = createBlasts(K); kit.add(recipe, CW / 2, CH / 2, { R, flav, seed: 1000 + row * 17, dir: 0.4 });
  let f = 0;
  for (const [col, t] of times.entries()) {
    while (f < t) { kit.step(); f++; }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = row % 2 ? "#0a0e2a" : "#000"; cx.fillRect(0, 0, CW, CH);
    if (row % 2) { cx.fillStyle = "#c8d0ff"; for (let k = 0; k < 40; k++) cx.fillRect((k * 97) % CW, (k * 61) % CH, 1, 1); }
    kit.draw(cx, "in");
    sx.drawImage(cell, (LW + col * CW) * sc, row * CH * sc, CW * sc, CH * sc);
  }
  sx.fillStyle = "#ddd"; sx.font = `${12 * sc}px sans-serif`; sx.fillText(`${recipe} ${flav} R${R}`, 6 * sc, (row * CH + 20) * sc);
}
sx.fillStyle = "#888"; times.forEach((t, i) => sx.fillText(`t ${t}`, (LW + i * CW + 4) * sc, 12 * sc));
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, sheet.toBuffer("image/png")); console.log("wrote", out);
