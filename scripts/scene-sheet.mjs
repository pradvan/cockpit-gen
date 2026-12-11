// Contact sheets of the bay's films, to judge them without a browser: boarding (whole and the short cut) and the scenes
// (she wakes, she goes, she comes home). node scripts/scene-sheet.mjs <board|short|wake|depart|arrive|home> [out=out/scene] [ship=cockpit6] [every=0.4] [game]
// "home" is arrive with the short cut and a hurt hull. game: a path to a game that has src/dock-art.js and src/people.js
// (Canopy Down), to see the film with its ships and its people; without it the kit's own ships, and boxes for people.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { createCanvas } from "canvas";
import { createEntry } from "../src/index.js";

const [what = "board", out = "out/scene", ship = "cockpit6", every0 = "0.4", game = ""] = process.argv.slice(2), every = +every0, cols = 4;
let person = (c, who, x, y, pose) => { c.fillStyle = who === "pilot" ? "#ffd24a" : "#8ab"; c.fillRect(x - 2, y - 15 + (pose.bob || 0), 5, 16); c.fillStyle = "#fff"; c.fillRect(x + (pose.facing === "left" ? -2 : pose.facing === "right" ? 2 : 0), y - 14, 1, 1); }, art;
if (game) {
  const { dockArt } = await import(pathToFileURL(game + "/src/dock-art.js")), { createPeople } = await import(pathToFileURL(game + "/src/people.js")), { buildShip } = await import(pathToFileURL(game + "/vendor/ship-gen.mjs"));
  person = createPeople(createCanvas);
  art = (k) => { const A = dockArt(k, createCanvas); if (!A || A.flight) return A; // her gear-up picture, set so her door is where it is when she stands
    try { const a = buildShip({ cockpit: k, seed: 1, gear: true }), s = buildShip({ cockpit: k, seed: 1 }), cv = createCanvas(400, 300), c = cv.getContext("2d"), im = c.createImageData(s.w, s.h); im.data.set(s.img); c.putImageData(im, A.door.x - a.hatch.x + (a.hatch.x - s.hatch.x), A.door.y - s.hatch.y); A.flight = cv; } catch (err) { console.log("flight art:", err.message); }
    return A; };
}
const e = createEntry({ env: { createCanvas }, ship, person, art, engines: false }), cv = createCanvas(400, 300), cx = cv.getContext("2d"), frames = [], heard = [];
for (const ev of ["step", "lift", "doors", "unlock", "vent", "move", "open", "inside", "shut", "alive", "dark", "aboard", "engines", "clamps", "hover", "gearUp", "burn", "away", "inbound", "gearDown", "touchdown", "spool", "sceneEnd", "home"]) e.on(ev, () => heard.push(ev));
const grab = (label) => { cx.fillStyle = "#123"; cx.fillRect(0, 0, 400, 300); e.draw(cx, {}); const c = createCanvas(400, 300), x = c.getContext("2d"); x.drawImage(cv, 0, 0); x.fillStyle = "#000"; x.fillRect(0, 0, 10 + label.length * 6, 11); x.fillStyle = "#ff0"; x.font = "9px monospace"; x.fillText(label, 3, 9); frames.push(c); };
const film = (over) => { let t = 0, next = 0, was = 0; while (!over() && t < 30) { e.step(1 / 60); t += 1 / 60; if (t >= next) { grab((e.scene || e.stage) + " " + t.toFixed(1) + (heard.length > was ? " " + heard.slice(was).join(",") : "")); was = heard.length; next += every; } } return t; };
for (let i = 0; i < 30; i++) e.step(1 / 60);
let secs = 0;
if (what === "board" || what === "short") { e.board({ short: what === "short" }); secs = film(() => e.stage === "dark"); }
else if (what === "wake") { e.play("wake"); secs = film(() => e.stage !== "scene"); }
else if (what === "depart") { e.play("wake"); while (e.stage === "scene") e.step(1 / 60); heard.length = 0; e.play("depart"); secs = film(() => e.stage !== "scene"); }
else { e.play("arrive", what === "home" ? { short: true, hull: 0.3 } : { hull: 0.75 }); secs = film(() => e.stage !== "scene"); for (let i = 0; i < 20; i++) e.step(1 / 60); grab("after: " + e.stage); }
const rows = Math.ceil(frames.length / cols), sheet = createCanvas(cols * 400, rows * 300), sx = sheet.getContext("2d");
frames.forEach((f, i) => sx.drawImage(f, (i % cols) * 400, Math.floor(i / cols) * 300));
fs.mkdirSync(out.replace(/[\\/][^\\/]*$/, "") || ".", { recursive: true }); fs.writeFileSync(`${out}-${what}.png`, sheet.toBuffer("image/png"));
console.log(`${out}-${what}.png`, frames.length, "frames", secs.toFixed(2), "s", heard.join(" "));
