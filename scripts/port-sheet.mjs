// Contact sheet of the crew parts: every ship with its gun mounts firing, the
// cutter lit, scuffs on the glass, a broken and a wrecked instrument under repair, the rig welding, the low-hull edge.
// node scripts/port-sheet.mjs out.png
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS } from "../src/index.js";

const out = process.argv[2] || "out/port-sheet.png";
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const ships = Object.keys(SHIPS), sheet = createCanvas(800, 300 * ships.length), sx = sheet.getContext("2d");
sx.imageSmoothingEnabled = false;
for (const [k, ship] of ships.entries()) {
  const c = createCockpit({ env, seed: 9, ship, background: "space" }); await c.ready;
  for (let n = 0; n < 30; n++) c.step();
  sx.drawImage(c.canvas, 0, 300 * k); // clean, for comparison
  c.setModules({ engine: "malfunctioning", scanner: "destroyed" });
  const inst = c.instruments(), eng = inst.find((i) => i.module === "engine"), m = c.mounts();
  c.setWork([{ module: "engine", t: 3, need: 5, live: true }, { module: "scanner", t: 2, need: 7.5, live: false }], { brackets: true });
  c.rig({ x: inst.find((i) => i.module === "scanner").x, y: inst.find((i) => i.module === "scanner").y, spark: 6 });
  c.emitter(true); c.set({ hull: 0.2 });
  for (let n = 0; n < 90; n++) { if (n % 6 === 0) c.muzzle((n / 6) & 1); if (n % 5 === 0) c.scuff(150 + n * 1.3, 60 + (n % 30) * 3); c.step(); }
  c.muzzle(0); c.muzzle(1); c.hurt(10); c.step();
  sx.drawImage(c.canvas, 400, 300 * k);
  console.log(ship, "guns", JSON.stringify(m.guns), "nose", JSON.stringify(m.nose), "rail@200", c.state ? "" : "", eng ? "engine at " + eng.x + "," + eng.y : "no engine");
}
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, sheet.toBuffer("image/png"));
console.log("wrote", out);
