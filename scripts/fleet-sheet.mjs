// Renders every ship type's cockpit through the engine, lights on, to one sheet for looking at.
//   node scripts/fleet-sheet.mjs [out.png] [side] [type ...]     (default out/fleet-sheet.png, her maker's paint, every type)
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, FLEET, FLEET_IDS } from "../src/index.js";
import PACKS from "../src/fleet/all.js";

const OUT = process.argv[2] || "out/fleet-sheet.png", side = process.argv[3] && process.argv[3] !== "-" ? process.argv[3] : undefined, only = process.argv.slice(4);
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const ids = FLEET_IDS.filter((id) => !only.length || only.includes(id)), S = 2, COLS = ids.length < 3 ? ids.length : 3, PAD = 10, CAP = 26;
const sheet = createCanvas(COLS * (400 * S + PAD) + PAD, Math.ceil(ids.length / COLS) * (300 * S + CAP + PAD) + PAD), g = sheet.getContext("2d");
g.fillStyle = "#0b0e14"; g.fillRect(0, 0, sheet.width, sheet.height); g.imageSmoothingEnabled = false;
for (const [n, id] of ids.entries()) {
  const ship = addShip(PACKS.find((p) => p.id === id), { side }), c = createCockpit({ env, seed: 5, ship, background: "space" }); await c.ready;
  c.setControls({ throttle: 2, stick: 0.4, masterGuard: 1, armGuard: 1, arm: 1, selector: 1, range: 1, refit: 1 }); c.setReadings({ caution: { POLICE: 1, LOCK: 2 } }); for (let k = 0; k < 140; k++) c.step();
  const x = PAD + (n % COLS) * (400 * S + PAD), y = PAD + CAP + Math.floor(n / COLS) * (300 * S + CAP + PAD);
  g.drawImage(c.canvas, 0, 0, 400, 300, x, y, 400 * S, 300 * S);
  g.fillStyle = "#e8ecf4"; g.font = "bold 16px sans-serif"; g.fillText(`${FLEET[id].type}  ·  ${FLEET[id].after}${side ? "  ·  flown by " + side : ""}`, x, y - 8);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, sheet.toBuffer("image/png")); console.log("wrote", OUT, sheet.width, sheet.height);
