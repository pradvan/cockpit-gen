// A sheet of wide cockpits: one picture per ship, a row per width (4:3, 16:10, 16:9, a phone on its side, 21:9),
// a column per moment (a fight with a hit flash on the hull's red, power off, the break-up at her end).
//   node scripts/wide-sheet.mjs <out-dir> [ship ...] [--widths=400,480,536,648,704]
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const args = process.argv.slice(2), out = args.find((a) => !a.startsWith("--") && !a.startsWith("cockpit")) || "out/wide";
const ships = args.filter((a) => a.startsWith("cockpit")), ws = (args.find((a) => a.startsWith("--widths=")) || "").slice(9);
const SHIPS = ships.length ? ships : ["cockpit1", "cockpit6", "cockpit4", "cockpit5"];
const WIDTHS = ws ? ws.split(",").map(Number) : [400, 480, 536, 648, 704];
const NAME = { 400: "4:3", 480: "16:10", 536: "16:9", 648: "phone", 704: "21:9", 720: "2.4:1" };

const MOMENTS = {
  /** hits on the box and on both wings, oil, a fire, smoke, the hull low (red pulse), a hit flash from the left */
  fight: async (c) => {
    c.set({ hull: 0.22 });
    for (const [t, x, y] of [["missile", 260, 120], ["bullet", 120, 80], ["laser", 330, 70], ["collision", -40, 150], ["missile", 450, 110], ["bullet", -20, 60]]) c.hit(t, x, y);
    c.moduleHit("engine"); c.fire(90, 280, 0.9, "oil"); c.dropWires(-30);
    for (let k = 0; k < 150; k++) c.step();
    c.hit("missile", -50, 140); for (let k = 0; k < 2; k++) c.step();
  },
  /** power off: the whole view goes dark together */
  dark: async (c) => { c.hit("missile", 200, 120); c.set({ power: false }); for (let k = 0; k < 60; k++) c.step(); },
  /** the end: a core breach, a beat after the white-out */
  end: async (c) => { for (let k = 0; k < 30; k++) c.step(); c.annihilate("core"); for (let k = 0; k < 150; k++) c.step(); },
};

fs.mkdirSync(out, { recursive: true });
const LABEL = 22, GAP = 8, cols = Object.keys(MOMENTS), colW = Math.max(...WIDTHS);
for (const ship of SHIPS) {
  const sheet = createCanvas(cols.length * (colW + GAP) + GAP, WIDTHS.length * (300 + LABEL + GAP) + GAP), sx = sheet.getContext("2d");
  sx.fillStyle = "#0b0e14"; sx.fillRect(0, 0, sheet.width, sheet.height); sx.font = "14px sans-serif";
  for (const [r, width] of WIDTHS.entries()) for (const [k, m] of cols.entries()) {
    const c = createCockpit({ env, seed: 42, ship, width, background: "space" }); await c.ready;
    await MOMENTS[m](c);
    const x = GAP + k * (colW + GAP) + (colW - width) / 2, y = GAP + r * (300 + LABEL + GAP);
    sx.fillStyle = "#9aa4b8"; sx.fillText(`${ship}  ${NAME[width] || ""} ${width}x300  ${m}`, x, y + 15);
    sx.drawImage(c.canvas, x, y + LABEL);
    if (width > 400) { sx.fillStyle = "rgba(255,255,255,0.25)"; for (const bx of [c.box.x, c.box.x + 400]) sx.fillRect(x + bx, y + LABEL - 6, 1, 4); } // where the box ends, above the picture
  }
  const f = path.join(out, `${ship}.png`); fs.writeFileSync(f, sheet.toBuffer("image/png")); console.log(f);
}
