// The moving pictures: short scenes played by the engine itself, a frame for every 60 Hz step, so nothing is a screen
// recording. Each scene is a list of calls on a clock; the same seed gives the same film.
//   node scripts/film.mjs [outdir]             the README GIFs (400x300, 20 a second; default docs/)
//   node scripts/film.mjs video <dir>          the videos (1920x1080, 60 a second, silent; needs ffmpeg)
//   ONLY=fight,end node scripts/film.mjs ...   some of them; SIZE=720 for 1280x720 videos; CRF=22 for smaller files
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";
import { paintSky } from "./sky.mjs";
import { gif } from "./gif.mjs";

const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage }, H = 300;
const make = async (o = {}, warm = 40) => { const c = createCockpit({ env, seed: 11, ...o }); await c.ready; for (let i = 0; i < warm; i++) c.step(); return c; };
const skies = new Map(), skyFor = (w) => { if (!skies.has(w)) skies.set(w, paintSky(createCanvas, w, H)); return skies.get(w); };

/** One frame: the sky (turned when she tumbles), then the cockpit over it. */
function compose(c, w) {
  const s = createCanvas(w, H), x = s.getContext("2d"), sky = skyFor(w);
  x.fillStyle = "#060714"; x.fillRect(0, 0, w, H);
  if (c.roll) { x.save(); x.translate(w / 2, H / 2); x.rotate(-c.roll); x.drawImage(sky, -w / 2, -H / 2); x.restore(); } else x.drawImage(sky, 0, 0);
  x.drawImage(c.canvas, 0, 0);
  return s;
}

// ---------- the scenes: (width) => { frames, frame(i) } where frame(i) steps once and returns the picture ----------
const SHIPS_IN_ORDER = ["cockpit1", "cockpit6", "cockpit4", "cockpit5", "car"];
const SCENES = {
  /** Every cockpit in turn, lit and flying: a second each. */
  async roll(w, seconds = 5) {
    const each = Math.round(seconds * 60 / SHIPS_IN_ORDER.length), cs = [];
    for (const ship of SHIPS_IN_ORDER) { const c = await make({ ship, width: w }, 200); c.setReadings({ engine: 0.7, weapon: 0.6, heading: 40 }); cs.push(c); }
    return { frames: each * SHIPS_IN_ORDER.length, frame(i) { const c = cs[Math.floor(i / each)], t = i % each;
      c.setControls({ stick: Math.sin(t / each * Math.PI * 2) * 0.7, throttle: 1 + ((t / 20) | 0) % 3 }); c.setReadings({ heading: 40 + t * 2, engine: 0.5 + 0.4 * Math.sin(t / 12) });
      if (t % 14 === 5 && c.ship !== "car") c.muzzle((t / 14) & 1); c.step(); return compose(c, w); } };
  },
  /** Cold and dark to lit: the guard, the master switch, the boot. */
  async boot(w, seconds = 4) {
    const c = await make({ ship: "cockpit1", width: w }); c.setControls({ master: 0, masterGuard: 0 }); c.set({ power: false, quick: true }); for (let i = 0; i < 60; i++) c.step();
    return { frames: seconds * 60, frame(i) { if (i === 25) c.setControls({ masterGuard: 1 }); if (i === 45) { c.setControls({ master: 1 }); c.set({ power: true }); }
      if (i === 190) c.setControls({ throttle: 2 }); c.step(); return compose(c, w); } };
  },
  /** A fight: guns, lasers and missiles landing, an instrument lost, a fire. */
  async fight(w, seconds = 5) {
    const c = await make({ ship: "cockpit6", width: w, ownHull: true });
    return { frames: seconds * 60, frame(i) {
      if (i > 10 && i % 9 === 0 && i < 210) { c.muzzle((i / 9) & 1); c.recoil(2); }
      if (i === 30) c.hit("laser", 150, 110); if (i === 52) c.hit("bullet", 240, 90); if (i === 60) c.hit("bullet", 252, 96); if (i === 75) c.hit("missile", 120, 120);
      if (i === 95) c.setModules({ scanner: "destroyed" }); if (i === 115) c.hit("laser", 260, 80); if (i === 140) c.hit("missile", 300, 130);
      if (i === 165) c.moduleHit("engine"); if (i === 180) c.fire({ module: "engine", intensity: 1 }); if (i === 215) c.hit("missile"); if (i === 240) { c.set({ hull: 0.2 }); c.hurt(12); }
      if (i % 11 === 0) c.scuff(60 + (i * 7) % 280, 50 + (i * 3) % 90);
      c.step(); return compose(c, w); } };
  },
  /** A pane gives way: the missile, the cracks racing, the blowout, wires down, the cabin venting. */
  async blowout(w, seconds = 5) {
    const c = await make({ ship: "cockpit4", width: w, hitBlasts: true });
    return { frames: seconds * 60, frame(i) { if (i === 20) c.hit("missile", 250, 110, 2.4); if (i === 50) c.hit("laser", 140, 100); if (i === 70) c.blowout();
      if (i === 170) c.dropWires(); if (i === 200) c.fire({ module: "engine", intensity: 1 }); if (i === 230) { c.set({ hull: 0.15 }); c.hurt(14); }
      c.step(); return compose(c, w); } };
  },
  /** The repair rig rides out and welds a broken instrument while the mend bars fill. */
  async repair(w, seconds = 5) {
    const c = await make({ ship: "cockpit5", width: w }); c.hit("missile", 150, 100); c.hit("laser", 260, 90); c.setModules({ engine: "malfunctioning", scanner: "destroyed" });
    for (let i = 0; i < 90; i++) c.step();
    const sc = c.instruments().find((k) => k.module === "scanner"), n = seconds * 60;
    return { frames: n, frame(i) { const t = i / 60;
      if (i < n - 50) { c.setWork([{ module: "scanner", t: Math.min(t * 1.9, 7.5), need: 7.5, live: true }, { module: "engine", t: Math.min(t * 1.1, 5), need: 5 }], { brackets: true }); if (sc) c.rig({ x: sc.x, y: sc.y, spark: 8 }); }
      if (i === n - 50) { c.setModules({ engine: "ok", scanner: "ok" }); c.setWork([], { brackets: false }); c.rig(null); }
      c.step(); return compose(c, w); } };
  },
  /** The end of the ship. `kind` picks the death. */
  async end(w, seconds = 5, kind = "chain") {
    const c = await make({ ship: "cockpit6", width: w }); c.hit("missile", 200, 110); c.fire({ module: "engine", intensity: 1 }); for (let i = 0; i < 60; i++) c.step();
    return { frames: seconds * 60, frame(i) { if (i === 15) c.annihilate({ kind }); c.step(); return compose(c, w); } };
  },
  /** The space car, driven: key, power, the lever, the wheel, wipers and lamps, the visors, a hit. */
  async car(w, seconds = 5) {
    const c = await make({ ship: "car", width: w }, 0);
    return { frames: seconds * 60, frame(i) {
      if (i === 0) { c.setControls({ master: 0, masterGuard: 0, throttle: 0 }); c.set({ power: false }); } if (i === 20) c.setControls({ masterGuard: 1 }); if (i === 30) { c.setControls({ master: 1 }); c.set({ power: true, quick: true }); }
      if (i === 90) c.setControls({ throttle: 1 }); if (i === 100) c.setControls({ throttle: 2 }); if (i === 110) c.setControls({ throttle: 3 });
      if (i === 120) c.setControls({ stick: -1 }); if (i === 150) c.setControls({ stick: 1 }); if (i === 185) c.setControls({ stick: 0, wipe: 1, lamp: 1 });
      if (i === 230) c.setControls({ wipe: 0, visorL: 0, visorR: 0 }); if (i === 250) c.hit("missile", 201, 219); if (i === 262) c.hit("bullet", 301, 227); if (i === 275) c.setControls({ visorL: 1, visorR: 1 });
      c.step(); return compose(c, w); } };
  },
};
const scene = (name, w, seconds) => { const [base, arg] = name.split(":"); return SCENES[base](w, seconds, arg); };

// ---------- out ----------
const only = process.env.ONLY ? new Set(process.env.ONLY.split(",")) : null, want = (n) => !only || only.has(n);

/** The README GIFs: 400 wide (the car at her own 480), every third frame. */
async function gifs(out) {
  fs.mkdirSync(out, { recursive: true });
  for (const [file, name, w, seconds] of [["roll.gif", "roll", 400, 5], ["boot.gif", "boot", 400, 4], ["blowout.gif", "blowout", 400, 4], ["repair.gif", "repair", 400, 4], ["end.gif", "end:chain", 400, 5]]) {
    if (!want(file.replace(".gif", ""))) continue;
    const s = await scene(name, w, seconds), frames = [];
    for (let i = 0; i < s.frames; i++) { const f = s.frame(i); if (i % 3 === 0) frames.push(f.getContext("2d").getImageData(0, 0, w, H).data); }
    const p = path.join(out, file); fs.writeFileSync(p, gif(frames, w, H, 5)); console.log(p, (fs.statSync(p).size / 1024 | 0) + " KB");
  }
}

/** A video: scenes end to end at 640x300, three times up on a 1920x1080 frame (twice up on 1280x720 with SIZE=720), with
 *  a bar above and below. */
async function video(file, parts) {
  const W = 640, small = process.env.SIZE === "720", K = small ? 2 : 3, FW = small ? 1280 : 1920, FH = small ? 720 : 1080, top = (FH - H * K) / 2, big = createCanvas(FW, FH), x = big.getContext("2d"); x.imageSmoothingEnabled = false;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", `${FW}x${FH}`, "-r", "60", "-i", "-", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
    "-c:v", "libx264", "-preset", "slow", "-crf", process.env.CRF || "15", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-shortest", "-movflags", "+faststart", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("close", (code) => (code ? no(new Error("ffmpeg " + code)) : ok())));
  for (const [name, seconds] of parts) { const s = await scene(name, W, seconds);
    for (let i = 0; i < s.frames; i++) { x.fillStyle = "#05060a"; x.fillRect(0, 0, FW, FH); x.drawImage(s.frame(i), 0, top, W * K, H * K);
      if (!ff.stdin.write(big.toBuffer("raw"))) await new Promise((r) => ff.stdin.once("drain", r)); } }
  ff.stdin.end(); await done; console.log(file, (fs.statSync(file).size / 1024 | 0) + " KB");
}
const CUTS = {
  "cockpit-gen-main": [["roll", 5], ["boot", 4], ["fight", 5], ["blowout", 4], ["end:chain", 5], ["car", 5]],
  "cockpit-gen-fight": [["fight", 5]], "cockpit-gen-end": [["end:shear", 5]], "cockpit-gen-car": [["car", 5]],
  "cockpit-gen-roll": [["roll", 5]], "cockpit-gen-boot": [["boot", 4]], "cockpit-gen-blowout": [["blowout", 5]], "cockpit-gen-repair": [["repair", 5]], "cockpit-gen-core": [["end:core", 5]],
};

if (process.argv[2] === "video") { const dir = process.argv[3]; if (!dir) throw new Error("usage: node scripts/film.mjs video <dir>"); fs.mkdirSync(dir, { recursive: true });
  for (const [name, parts] of Object.entries(CUTS)) if (want(name)) await video(path.join(dir, name + ".mp4"), parts);
} else await gifs(process.argv[2] || "docs");
