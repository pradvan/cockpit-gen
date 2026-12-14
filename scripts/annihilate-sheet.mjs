// A contact sheet of deaths (rows) at a few times (columns): node scripts/annihilate-sheet.mjs [ship] [out.png] [kinds,comma] [seconds,comma]
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";
import fs from "node:fs";
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const kinds = process.argv[4] ? process.argv[4].split(",") : ["core","chain","shear","impact","hulk"], ship = process.argv[2] || "cockpit6";
const times = process.argv[5] ? process.argv[5].split(",").map(Number) : [0.6, 1.5, 2.0, 2.4, 3.0, 3.8, 4.8];
const sheet = createCanvas(400 * times.length, 300 * kinds.length), sx = sheet.getContext("2d");
for (const [r, kind] of kinds.entries()) {
  const c = createCockpit({ env, seed: 7, ship, background: "space" }); await c.ready;
  const ev = []; for (const e of ["annihilate","explosion","eject","pelt","breach","powerdown","breakup","dark","gone","blowout"]) c.on(e, () => ev.push(e));
  for (let k = 0; k < 30; k++) c.step();
  c.annihilate({ kind });
  let f = 0, worst = 0;
  for (const [i, t] of times.entries()) { while (f < t * 60) { const t0 = performance.now(); c.step(); worst = Math.max(worst, performance.now() - t0); f++; } sx.drawImage(c.canvas, i * 400, r * 300); }
  while (f < 8 * 60) { const t0 = performance.now(); c.step(); worst = Math.max(worst, performance.now() - t0); f++; }
  const cnt = {}; for (const e of ev) cnt[e] = (cnt[e] || 0) + 1;
  console.log(kind, JSON.stringify(c.annihilation), "worst ms", worst.toFixed(1), JSON.stringify(cnt));
}
fs.mkdirSync("out", { recursive: true });
fs.mkdirSync("out", { recursive: true }); fs.writeFileSync(process.argv[3] || "out/annihilate.png", sheet.toBuffer("image/png"));
