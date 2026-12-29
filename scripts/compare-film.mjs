// Two films that compare: the four grades of glass under the same fire, and the same hits in a small cockpit and on a
// capital ship's bridge. Every pixel is the engine's, twice its size; the same seed gives the same film.
//   node scripts/compare-film.mjs <dir>        writes glass.mp4 and rooms.mp4 (1280x720, 30 a second, needs ffmpeg) and a .jpg of each
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit, addShip, SHIPS, GLASS_GRADES } from "../src/index.js";
import PACKS from "../src/fleet/all.js";
import { paintSky } from "./sky.mjs";

const OUT = process.argv[2]; if (!OUT) { console.log("usage: node scripts/compare-film.mjs <dir>"); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, SKY = paintSky(createCanvas, 400, 300), W = 1280, H = 720;
const make = async (id, o = {}) => { const ship = SHIPS[id] ? id : addShip(PACKS.find((p) => p.id === id)), c = createCockpit({ env, seed: 11, ship, ownFires: false, ...o }); await c.ready; for (let k = 0; k < 200; k++) c.step(); return c; };
const near = (c, kind, x0, y0) => { for (let r = 0; r < 160; r += 2) for (let a = 0; a < 6.28; a += 0.2) { const x = Math.round(x0 + Math.cos(a) * r), y = Math.round(y0 + Math.sin(a) * r); if ([[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]].every(([i, j]) => c.at(x + i, y + j) === kind)) return [x, y]; } return [x0, y0]; };
const tag = (g, x, y, text, sub) => { g.font = "bold 24px Consolas, monospace"; const w = Math.max(g.measureText(text).width, sub ? (g.font = "18px Consolas, monospace", g.measureText(sub).width) : 0) + 24; g.fillStyle = "rgba(8,10,16,0.82)"; g.fillRect(x, y, w, sub ? 62 : 38); g.fillStyle = "#ffb030"; g.fillRect(x, y, 4, sub ? 62 : 38); g.font = "bold 24px Consolas, monospace"; g.fillStyle = "#ffffff"; g.fillText(text, x + 14, y + 27); if (sub) { g.font = "18px Consolas, monospace"; g.fillStyle = "#b8c4d8"; g.fillText(sub, x + 14, y + 51); } };

const FILMS = {
  /** One window four times over, each in another grade, and the same rounds into all four. */
  async glass() {
    const ids = ["plain", "laminated", "armoured", "bulletproof"], cs = []; for (const grade of ids) cs.push(await make("cockpit5", { grade, wear: false }));
    const words = ["whole", "cracked", "crazed", "gone"], shots = Array.from({ length: 58 }, (_, k) => [138 + ((k * 0.618034 * 128) % 128), 50 + ((k * 0.754878 * 100) % 100)].map(Math.round)), n = [0, 0, 0, 0];
    const paneOf = (c) => { const q = c.glass(); return (Array.isArray(q) ? q : q.panes).reduce((m, p) => Math.max(m, p.stage), 0); };
    return { frames: 300, poster: 90, frame(i, g) {
      cs.forEach((c, k) => { if (i >= 20 && i < 252 && i % 4 === 0) { const [x, y] = shots[(i - 20) >> 2]; c.hit("bullet", x, y, k + i); n[k]++; } c.step(); c.step();
        const X = (k % 2) * 642, Y = (k >> 1) * 362; g.save(); g.beginPath(); g.rect(X, Y, 638, 358); g.clip(); g.drawImage(SKY, 40, 14, 319, 179, X, Y, 638, 358); g.drawImage(c.canvas, 40, 14, 319, 179, X, Y, 638, 358); g.restore();
        tag(g, X + 14, Y + 306, `${GLASS_GRADES[ids[k]].name.toUpperCase()}: ${words[paneOf(c)]}`); });
      } };
  },
  /** A fighter and a cruiser's bridge take the same hits: far things on the bridge break small. */
  async rooms() {
    const cs = [await make("fighter", { grade: "laminated" }), await make("cruiser", { grade: "laminated" })], names = [["FIGHTER", "15 metres"], ["CRUISER", "42 metres"]];
    const say = [[20, "bullet", "glass", 150, 110], [40, "bullet", "glass", 262, 120], [60, "laser", "glass", 205, 150], [85, "missile", "glass", 200, 90], [150, "missile", "frame", 120, 200], [185, "laser", "frame", 290, 190]];
    return { frames: 330, poster: 225, frame(i, g) {
      cs.forEach((c, k) => { for (const [t, w, kind, x, y] of say) if (i === t) c.hit(w, ...near(c, kind, x, y), 0.6);
        if (i === 115) c.dropWires(120); if (i === 130) c.moduleHit("engine", { variant: "gob" }); if (i === 210) c.fire(150, 275, 0.8); if (i === 230) c.dropWires(290); c.step(); c.step();
        const X = k * 642; g.save(); g.beginPath(); g.rect(X, 0, 638, 600); g.clip(); g.drawImage(SKY, 40, 0, 319, 300, X, 0, 638, 600); g.drawImage(c.canvas, 40, 0, 319, 300, X, 0, 638, 600); g.restore();
        tag(g, X + 14, 630, ...names[k]); });
      } };
  },
};
for (const [name, build] of Object.entries(FILMS)) { if (process.env.ONLY && !process.env.ONLY.split(",").includes(name)) continue;
  const film = await build(), cv = createCanvas(W, H), g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", `${W}x${H}`, "-r", "30", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", process.env.CRF || "25", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(OUT, name + ".mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < film.frames; i++) { g.fillStyle = "#0b0e14"; g.fillRect(0, 0, W, H); film.frame(i, g); if (i === film.poster) fs.writeFileSync(path.join(OUT, name + ".jpg"), cv.toBuffer("image/jpeg", { quality: 0.86 })); if (!ff.stdin.write(cv.toBuffer("raw"))) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); console.log(name, fs.statSync(path.join(OUT, name + ".mp4")).size); }
