// Renders the capital ships' bridges through the engine, lights on, to one sheet for looking at: each bridge in the box
// and wide, then any other cockpits named, to hold her against.
//   node scripts/capital-sheet.mjs [out.png] [ship ...]     (default out/capital-sheet.png; ship: a cockpit's or a ship type's id)
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS } from "../src/index.js";
import PACKS from "../src/fleet/all.js";
import BRIDGES from "../src/capitals/all.js";

const OUT = process.argv[2] || "out/capital-sheet.png", beside = process.argv.slice(3);
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const shot = async (ship, width) => { const c = createCockpit({ env, seed: 5, ship, background: "space", width }); await c.ready;
  c.setControls({ throttle: 2, stick: 0.4, masterGuard: 1, armGuard: 1, arm: 1, selector: 1, range: 1, refit: 1 }); c.setReadings({ caution: { POLICE: 1, LOCK: 2 } }); for (let k = 0; k < 140; k++) c.step();
  return { c: c.canvas, w: c.width, name: `${SHIPS[ship].name}  ·  ${SHIPS[ship].type}${width ? "  ·  wide" : ""}` }; };
const rows = [];
for (const p of BRIDGES) { const k = addShip(p); rows.push([await shot(k), await shot(k, 704)]); }
if (beside.length) rows.push(await Promise.all(beside.map((id) => shot(SHIPS[id] ? id : addShip(PACKS.find((p) => p.id === id))))));
const S = 2, PAD = 10, CAP = 26, wide = Math.max(...rows.map((r) => r.reduce((a, s) => a + s.w * S + PAD, PAD)));
const sheet = createCanvas(wide, rows.length * (300 * S + CAP + PAD) + PAD), g = sheet.getContext("2d");
g.fillStyle = "#0b0e14"; g.fillRect(0, 0, sheet.width, sheet.height); g.imageSmoothingEnabled = false;
rows.forEach((r, j) => { let x = PAD; const y = PAD + CAP + j * (300 * S + CAP + PAD);
  for (const s of r) { g.drawImage(s.c, 0, 0, s.w, 300, x, y, s.w * S, 300 * S); g.fillStyle = "#e8ecf4"; g.font = "bold 16px sans-serif"; g.fillText(s.name, x, y - 8); x += s.w * S + PAD; } });
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, sheet.toBuffer("image/png")); console.log("wrote", OUT, sheet.width, sheet.height);
