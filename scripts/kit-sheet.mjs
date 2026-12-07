// Renders every ship in the kit layout (lights on, lights off, damaged, mid-boot) to PNGs, 3x nearest, for looking at.
//   node scripts/kit-sheet.mjs [outdir]   (default out/kit-shots)
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS } from "../src/index.js";

const OUT = process.argv[2] || "out/kit-shots", S = 3, only = process.argv[3];
fs.mkdirSync(OUT, { recursive: true });
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
function save(c, file) { const o = createCanvas(400 * S, 300 * S), x = o.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(c.canvas, 0, 0, 400 * S, 300 * S); fs.writeFileSync(path.join(OUT, file), o.toBuffer("image/png")); }
const states = {
  on: (c) => { c.setControls({ throttle: 2, stick: 0.4, masterGuard: 1, armGuard: 1, arm: 1, selector: 1, range: 1, pause: 0, refit: 1, repair: 0 }); c.setReadings({ caution: { POLICE: 1, LOCK: 2 } }); for (let k = 0; k < 40; k++) c.step(); },
  off: (c) => { c.set({ power: false }); for (let k = 0; k < 60; k++) c.step(); },
  damaged: (c) => { c.setModules({ scanner: "malfunctioning", cpu: "destroyed", weapon: "malfunctioning", navigation: "destroyed", engine: "malfunctioning" }); c.hit("missile", 200, 120); c.hit("bullet", 120, 90); c.hitInstrument("ownship"); c.fire({ module: "engine" }); c.set({ hull: 0.3 }); for (let k = 0; k < 50; k++) c.step(); },
  boot: (c) => { c.set({ power: false }); for (let k = 0; k < 40; k++) c.step(); c.set({ power: true }); for (let k = 0; k < 75; k++) c.step(); },
};
for (const ship of Object.keys(SHIPS)) {
  if (only && ship !== only) continue;
  for (const [name, fn] of Object.entries(states)) {
    const c = createCockpit({ env, seed: 5, ship, layout: "kit", background: "space" }); await c.ready; fn(c);
    save(c, `${ship}_${name}.png`);
  }
}
console.log("wrote", OUT);
