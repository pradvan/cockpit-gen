// The space car's demo reel: her controls first (key, lever, wheel, wipers, lamps, visors), then the damage, then her end.
// Car only, no lab: the engine itself, stepped one frame at a time at 60 fps over her own sky, so every frame is exact.
//   node scripts/car-demo.mjs <out dir> [a|b]      writes <out>/raw/f000000.png ... (480x300) and timeline.json
// Encode with the ffmpeg line printed at the end (4x nearest neighbour, 1920x1200, 60 fps, silent track).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, ImageData, loadImage } from "canvas";
import { createCockpit } from "../src/index.js";

const out = process.argv[2] || "out/car-demo", raw = path.join(out, "raw"), TAKE = process.argv[3] || "a";
fs.rmSync(raw, { recursive: true, force: true }); fs.mkdirSync(raw, { recursive: true });
const env = { createCanvas, createImageData: (w, h) => new ImageData(w, h), loadImage };
const W = 480, H = 300, FPS = 60, X = -40; // box x = car x - 40
const c = createCockpit({ env, seed: TAKE === "b" ? 19 : 7, ship: "car", width: W });
await c.ready;
const sky = await loadImage("art/car/sky.png");
const frame = createCanvas(W, H), fx = frame.getContext("2d");

// Her readings drift a little all the time so the dials live; damage pushes them.
const R = { engine: 0.2, fuel: 0.72, cooling: 0.3, heading: 58.5 };
const caution = { FIRE: 0, BREACH: 0, HULL: 0, AIR: 0, ENGINE: 0, WEAPONS: 0, POLICE: 0, LOCK: 0 };
let engineTo = 0.2, headingTo = 58.5, hull = 1;

const T = []; // [second, label, fn]
const at = (s, label, fn) => T.push([s, label, fn]);
const ctl = (o) => c.setControls(o);

// ---- 1. the cute part: she wakes and shows off ----
c.set({ energy: 0.8, power: false, hull: 1 }); // cold: the key brings her up
ctl({ master: 0, masterGuard: 1, throttle: 0, selector: 0, stick: 0, wipe: 0, lamp: 0, visorL: 1, visorR: 1, arm: 0, armGuard: 0 });
c.setReadings({ ...R, weapon: 0, caution });
for (let k = 0; k < 60; k++) c.step(); // let her settle dark before the first frame (power off fades)
at(1.2, "key", () => { ctl({ master: 1 }); c.set({ power: true }); });                  // the key turns: she boots
at(3.6, "lever S", () => { ctl({ throttle: 1 }); engineTo = 0.45; });
at(4.4, "lever C", () => { ctl({ throttle: 2 }); engineTo = 0.65; });
at(5.2, "lever F", () => { ctl({ throttle: 3 }); engineTo = 0.9; });
at(6.0, "wheel left", () => { ctl({ stick: -1 }); headingTo = 20; });
at(7.0, "wheel right", () => { ctl({ stick: 1 }); headingTo = 100; });
at(8.0, "wheel centre", () => { ctl({ stick: 0 }); headingTo = 70; });
at(8.6, "bugs", () => { for (const [x, y] of [[205, 110], [228, 140], [180, 128], [250, 102], [214, 160]]) c.scuff(x + X, y); });
at(9.6, "wipers", () => ctl({ wipe: 1 }));
at(11.8, "wipers park", () => ctl({ wipe: 0 }));
at(12.6, "lamps", () => ctl({ lamp: 1 }));
at(14.4, "lamps off", () => ctl({ lamp: 0 }));
at(14.8, "visor left up", () => ctl({ visorL: 0 }));
at(15.5, "visor right up", () => ctl({ visorR: 0 }));
at(16.5, "visors down", () => ctl({ visorL: 1, visorR: 1 }));
at(17.3, "gun selector", () => ctl({ selector: 1 }));
at(17.8, "arm guard", () => ctl({ armGuard: 1 }));
at(18.3, "arm", () => { ctl({ arm: 1 }); caution.WEAPONS = 1; });

// ---- 2. BOOM ---- (take a: missiles, a blown windshield, a chain of blasts; take b: a ram, raking fire, a shear)
const B = 19.6;
if (TAKE === "b") {
  at(B, "BOOM ram", () => { c.hit("collision", 230, 150); c.shake(1.4); c.hurt(0.6); hull = 0.75; caution.HULL = 1; });
  at(B + 0.4, "scrape", () => c.hit("scrape", 330, 90));
  for (let k = 0; k < 7; k++) at(B + 0.8 + k * 0.09, "rake " + k, () => c.hit("laser", 70 + k * 45, 80 + k * 12)); // a laser rakes across
  at(B + 1.7, "left door blows", () => { c.blowout(1, { now: true }); caution.BREACH = 1; caution.AIR = 1; });
  at(B + 2.1, "chips", () => { for (let k = 0; k < 8; k++) c.hitFrom("chip", (k * 47) % 360); hull = 0.6; });
  at(B + 2.6, "wires", () => { c.dropWires(120); c.dropWires(300); });
  at(B + 2.9, "leak", () => c.moduleHit("leak"));
  at(B + 3.2, "electric fire", () => { c.fire(330, 235, 0.9, "electric"); caution.FIRE = 1; });
  at(B + 3.5, "power flickers", () => c.set({ power: false }));
  at(B + 3.65, "power back", () => c.set({ power: true }));
  at(B + 3.9, "power flickers 2", () => c.set({ power: false }));
  at(B + 4.0, "power back 2", () => { c.set({ power: true }); engineTo = 0.2; caution.ENGINE = 1; });
  at(B + 4.3, "instruments", () => { for (const i of c.instruments().slice(0, 2)) c.hitInstrument(i.module); });
  at(B + 4.7, "missile", () => { c.hit("missile", 150, 110); hull = 0.4; });
  at(B + 5.2, "chemical fire", () => c.fire(120, 240, 0.8, "chemical"));
  at(B + 5.5, "engine oil", () => c.moduleHit("engine"));
  at(B + 5.9, "windshield cracks", () => c.blowout(0));
  at(B + 6.6, "scrape 2", () => { c.hit("scrape", 100, 70); c.shake(0.8); hull = 0.2; });
  at(B + 7.0, "right door", () => c.blowout(2));
  at(B + 7.3, "instruments 2", () => { for (const i of c.instruments().slice(2, 5)) c.hitInstrument(i.module); });
  at(B + 7.7, "ram 2", () => { c.hit("collision", 200, 180); c.shake(1.5); hull = 0.05; });
  at(B + 8.6, "annihilate", () => { hull = 0; c.annihilate({ kind: "shear" }); });
} else {
at(B, "BOOM missile", () => { c.hit("missile", 200, 120); hull = 0.8; caution.LOCK = 0; });
at(B + 0.5, "bullets", () => { for (const [x, y] of [[120, 90], [270, 110], [150, 140]]) c.hit("bullet", x, y); });
at(B + 0.9, "bullets 2", () => { for (const [x, y] of [[300, 80], [90, 160], [240, 60]]) c.hit("bullet", x, y); hull = 0.7; caution.HULL = 1; });
at(B + 1.4, "laser", () => c.hit("laser", 330, 130));
at(B + 1.9, "engine oil", () => { c.moduleHit("engine"); caution.ENGINE = 1; engineTo = 0.3; });
at(B + 2.4, "collision", () => { c.hit("collision", 200, 200); c.shake(1); hull = 0.55; });
at(B + 2.9, "fire", () => { c.fire(140, 230, 0.8, "oil"); caution.FIRE = 1; });
at(B + 3.3, "instrument", () => { const i = c.instruments(); if (i[0]) c.hitInstrument(i[0].module); });
at(B + 3.6, "windshield cracks", () => { c.blowout(0); caution.BREACH = 1; caution.AIR = 1; hull = 0.4; });
at(B + 4.6, "door glass", () => c.blowout(1));
at(B + 5.0, "coolant", () => c.moduleHit("reactor"));
at(B + 5.3, "missile 2", () => { c.hit("missile", 330, 180); hull = 0.25; });
at(B + 5.8, "hydraulics", () => c.moduleHit("hydraulics"));
at(B + 6.2, "fire 2", () => c.fire(300, 240, 0.9, "electric"));
at(B + 6.6, "other door", () => c.blowout(2));
at(B + 7.0, "instrument 2", () => { for (const i of c.instruments().slice(1, 3)) c.hitInstrument(i.module); });
at(B + 7.6, "pepper", () => { for (let k = 0; k < 6; k++) c.hit("bullet", 60 + k * 55, 70 + (k % 3) * 40); hull = 0.1; });
at(B + 8.6, "annihilate", () => { hull = 0; c.annihilate({ kind: "chain" }); });
}
const END = B + 8.6 + 8.0; // her end runs to black; a beat of black after

T.sort((a, b) => a[0] - b[0]);
const marks = {}; let ti = 0, gone = null;
c.on("gone", () => { gone = gone ?? f; });
let f = 0;
const N = Math.round(END * FPS);
for (f = 0; f < N; f++) {
  const s = f / FPS;
  while (ti < T.length && T[ti][0] <= s) { marks[T[ti][1]] = +s.toFixed(3); T[ti][2](); ti++; }
  R.engine += (engineTo - R.engine) * 0.04 + Math.sin(f / 23) * 0.002;
  R.heading += (headingTo - R.heading) * 0.03;
  R.cooling = 0.3 + (1 - hull) * 0.5 + Math.sin(f / 41) * 0.01;
  R.fuel = Math.max(0, R.fuel - (hull < 0.6 ? 0.0006 : 0.00002));
  c.set({ hull });
  c.setReadings({ ...R, weapon: caution.WEAPONS, caution: { ...caution } });
  c.step();
  fx.drawImage(sky, 0, 0); fx.drawImage(c.canvas, 0, 0);
  fs.writeFileSync(path.join(raw, `f${String(f).padStart(6, "0")}.png`), frame.toBuffer("image/png"));
  if (gone != null && f > gone + FPS * 1.2) { f++; break; }
}
fs.writeFileSync(path.join(out, "timeline.json"), JSON.stringify({ fps: FPS, frames: f, seconds: +(f / FPS).toFixed(2), marks }, null, 1));
console.log(`${f} frames (${(f / FPS).toFixed(1)} s) in ${raw}`);
console.log(`ffmpeg -y -framerate 60 -i ${raw}/f%06d.png -f lavfi -i anullsrc=r=48000:cl=stereo -vf scale=1920:1200:flags=neighbor -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -shortest ${out}/car-demo.mp4`);
