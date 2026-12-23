// Renders the four cockpit ships through the engine, lights on, to one sheet for looking at.   node scripts/four-sheet.mjs [out.png]
import fs from "node:fs";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, SHIPS, SHIP_COCKPITS } from "../src/index.js";
const OUT = process.argv[2] || "out/four-sheet.png", env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, S = 2, PAD = 10, CAP = 26;
const sheet = createCanvas(2 * (400 * S + PAD) + PAD, 2 * (300 * S + CAP + PAD) + PAD), g = sheet.getContext("2d");
g.fillStyle = "#0b0e14"; g.fillRect(0, 0, sheet.width, sheet.height); g.imageSmoothingEnabled = false;
for (const [n, id] of SHIP_COCKPITS.entries()) { const c = createCockpit({ env, seed: 5, ship: id, background: "space" }); await c.ready;
  c.setControls({ throttle: 2, stick: 0.4, masterGuard: 1, armGuard: 1, arm: 1, selector: 1, range: 1, refit: 1 }); c.setReadings({ caution: { POLICE: 1, LOCK: 2 } }); for (let k = 0; k < 140; k++) c.step();
  const x = PAD + (n % 2) * (400 * S + PAD), y = PAD + CAP + (n >> 1) * (300 * S + CAP + PAD);
  g.drawImage(c.canvas, 0, 0, 400, 300, x, y, 400 * S, 300 * S); g.fillStyle = "#e8ecf4"; g.font = "bold 16px sans-serif"; g.fillText(`${id}  ·  ${SHIPS[id].name}  ·  ${SHIPS[id].type}`, x, y - 8); }
fs.writeFileSync(OUT, sheet.toBuffer("image/png")); console.log("wrote", OUT);
