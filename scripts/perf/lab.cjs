// The perf lab: the bundle in real Chromium as a slowed phone (scripts/perf/lab.html is the page it drives).
//
//   node scripts/perf/lab.cjs frame <scenario> [cpu=4] [w=844] [h=390] [dpr=3] [seconds=8]
//       frame times of update() and of the host's own draw, the gap between frames, canvas calls a frame,
//       a CPU profile by function, and what ran in each long frame
//   node scripts/perf/lab.cjs bench [scenes=clean,damaged,...|all] [cpu=4] [runs=5]
//       ms a tick with no display in the loop, best of the runs: the steady number for before and after
//   node scripts/perf/lab.cjs once <scenario> [cpu=4] [runs=5] [frames=400]
//       a scene that plays once (core, chain, shear, impact, hulk, blowout): every frame's ms on a fresh
//       page, the least of the runs, and which frames were the worst
//   node scripts/perf/lab.cjs alloc <scenario> [cpu=1] [seconds=6]
//       garbage a frame and the functions that make it
//   node scripts/perf/lab.cjs load [cpu=4] [net=4g|none] [runs=3]
//       the start: script parsed and run, createCockpit(), art ready, the first frame; then a CPU profile of it
//
// Environment:
//   PLAYWRIGHT   path of a playwright module (default: require("playwright"); it is not a dependency of this repo)
//   CHROME       path of a Chromium to run (default: the one Playwright installed)
//   HOST=css|world|blit|none   how the cockpit reaches the screen (default css)     SHIP, BG, SEED, Q (more query)
//   BUNDLE=out/old.js   measure another build of the bundle (a path from the repo's root), to compare before and after
//   COUNT=1      wrap the canvas calls and count them (costs time: read frame times from a run without it)
//   LINE=1       one line of numbers, no profile       TOP=n TOPI=n   rows of the tables     HEADED=1 a window
// A slowdown of 4 stands for a mid-range phone, 6 for an old or hot one.
const http = require("http"), fs = require("fs"), path = require("path"), zlib = require("zlib");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const ROOT = path.resolve(__dirname, "../..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".png": "image/png" };
const NET = { "4g": { latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 } };

function serve() { // the repo over http, gzipped as a real host would send it
  const zipped = new Map();
  const srv = http.createServer((req, res) => {
    let file; try { file = path.join(ROOT, decodeURIComponent(req.url.split("?")[0])); } catch { res.writeHead(400); return res.end(); }
    const rel = path.relative(ROOT, file); // inside the repo only (a sibling folder that starts with the same name is not)
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    const head = { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" };
    if (/gzip/.test(req.headers["accept-encoding"] || "") && /\.(js|mjs|html)$/.test(file)) {
      if (!zipped.has(file)) zipped.set(file, zlib.gzipSync(fs.readFileSync(file)));
      res.writeHead(200, { ...head, "content-encoding": "gzip" }); return res.end(zipped.get(file));
    }
    res.writeHead(200, head); res.end(fs.readFileSync(file));
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}
const q = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2) : 0; };
const st = (a) => ({ n: a.length, mean: +(a.reduce((x, y) => x + y, 0) / (a.length || 1)).toFixed(2), p50: q(a, 0.5), p95: q(a, 0.95), max: q(a, 1) });
const keyOf = (cf) => (cf.functionName || "(anon)") + " " + (cf.url.split("/").pop().split("?")[0] || "") + ":" + (cf.lineNumber + 1);
const top = (m, total, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ((v / total) * 100).toFixed(1).padStart(5) + "%  " + k).join("\n");
const query = (scn) => "scn=" + scn + "&host=" + (process.env.HOST || "css") + (process.env.SHIP ? "&ship=" + process.env.SHIP : "") + (process.env.BG ? "&bg=" + process.env.BG : "") + (process.env.SEED ? "&seed=" + process.env.SEED : "") + (process.env.BUNDLE ? "&bundle=" + encodeURIComponent("/" + process.env.BUNDLE.replace(/^\/+/, "")) : "") + (process.env.Q ? "&" + process.env.Q : "");

async function open(w, h, dpr) {
  const browser = await chromium.launch({ headless: !process.env.HEADED, ...(process.env.CHROME && { executablePath: process.env.CHROME }), args: ["--enable-precise-memory-info"] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, hasTouch: true, isMobile: true });
  const page = await ctx.newPage(), errs = [];
  page.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
  return { browser, ctx, page, errs, cdp: await ctx.newCDPSession(page) };
}

async function frame(base, [scn = "clean", cpu = "4", w = "844", h = "390", dpr = "3", secs = "8"]) {
  const { browser, page, cdp, errs } = await open(w, h, dpr);
  if (process.env.COUNT) await page.addInitScript(() => {
    const C = CanvasRenderingContext2D.prototype, calls = (window.__calls = {});
    for (const m of ["fillRect", "drawImage", "putImageData", "getImageData", "clearRect", "fillText", "save", "setTransform"]) { const o = C[m]; C[m] = function () { calls[m] = (calls[m] || 0) + 1; return o.apply(this, arguments); }; }
    const ce = document.createElement.bind(document); document.createElement = function (tag) { if (String(tag).toLowerCase() === "canvas") calls.newCanvas = (calls.newCanvas || 0) + 1; return ce.apply(document, arguments); };
  });
  await page.goto(base + "/scripts/perf/lab.html?" + query(scn), { waitUntil: "load" });
  await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  const warm = ONCE.test(scn) ? 300 : 1500;
  await page.waitForTimeout(warm);
  await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start");
  await page.evaluate(() => { const L = window.__lab; if (window.__calls) for (const k in window.__calls) window.__calls[k] = 0; (function __marker__() { const e = performance.now() + 12; L.mark = performance.now(); while (performance.now() < e) { } })(); L.hp0 = performance.memory ? performance.memory.usedJSHeapSize : 0; L.on = true; });
  await page.waitForTimeout(+secs * 1000);
  const res = await page.evaluate(() => { const L = window.__lab; L.on = false; const c = window.__cockpit; return { upd: L.upd, host: L.host, gap: L.gap, ticks: L.ticks, long: L.long, mark: L.mark, view: L.view, n: L.n, calls: window.__calls || null, stats: c.stats || null, state: c.state }; });
  const { profile } = await cdp.send("Profiler.stop");
  await browser.close();
  const drawn = res.upd.filter((_, i) => res.ticks[i] > 0), tick = res.upd.map((v, i) => v / (res.ticks[i] || 1)).filter((_, i) => res.ticks[i] > 0), nTicks = res.ticks.reduce((a, b) => a + b, 0) || 1;
  const per = {}; if (res.calls) for (const k in res.calls) per[k] = +(res.calls[k] / nTicks).toFixed(1);
  const out = { scn, cpu: +cpu, host: process.env.HOST || "css", view: w + "x" + h + "@" + dpr, device: res.view.device.join("x"), update: st(drawn), tick: st(tick), hostDraw: st(res.host), gap: st(res.gap), over33: res.long.length, ticksPerCall: +(nTicks / (res.ticks.length || 1)).toFixed(2), ...(res.calls && { callsPerTick: per }), ...(res.stats && { stats: res.stats }), errs };
  if (process.env.LINE) {
    console.log([scn.padEnd(9), ("x" + cpu).padEnd(3), out.host.padEnd(5), out.view.padEnd(11), "tick p50 " + String(out.tick.p50).padStart(5), "p95 " + String(out.tick.p95).padStart(5), "max " + String(out.tick.max).padStart(6), "| update p95 " + String(out.update.p95).padStart(5), "max " + String(out.update.max).padStart(6), "x" + out.ticksPerCall, "| host p50 " + String(out.hostDraw.p50).padStart(5), "p95 " + String(out.hostDraw.p95).padStart(5), "| gap p50 " + String(out.gap.p50).padStart(5), "p95 " + String(out.gap.p95).padStart(5), "max " + String(out.gap.max).padStart(6), "| over33 " + out.over33, errs.length ? "| ERR " + errs[0] : ""].join(" "));
    if (res.long.length) console.log("   long [tick, update ms, host ms, ticks, stage]: " + res.long.slice(0, 12).map((l) => JSON.stringify(l)).join(" "));
    return;
  }
  console.log(JSON.stringify(out));
  const dt = profile.timeDeltas, ids = profile.samples, byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(), self = new Map(), incl = new Map();
  for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n.id);
  let total = 0, t = profile.startTime, markAt = null; const ts = [];
  for (let i = 0; i < ids.length; i++) {
    const d = dt[i] || 0, n = byId.get(ids[i]); t += d; ts.push(t); if (markAt == null && n.callFrame.functionName === "__marker__") markAt = t;
    if (n.callFrame.functionName === "(idle)") continue; total += d; const k = keyOf(n.callFrame); self.set(k, (self.get(k) || 0) + d);
    const seen = new Set(); for (let id = ids[i]; id != null; id = parent.get(id)) { const k2 = keyOf(byId.get(id).callFrame); if (!seen.has(k2)) { seen.add(k2); incl.set(k2, (incl.get(k2) || 0) + d); } }
  }
  const off = markAt == null ? null : markAt / 1000 - res.mark;
  console.log("--- long frames (over 33 ms): " + res.long.length);
  for (const l of res.long.slice(0, 10)) console.log("  tick " + l[0] + ": update " + l[1] + " ms, host " + l[2] + " ms, " + l[3] + " ticks" + (l[4] ? ", " + l[4] : ""));
  console.log("--- self time (share of busy time)"); console.log(top(self, total, +(process.env.TOP || 16)));
  console.log("--- inclusive"); console.log(top(incl, total, +(process.env.TOPI || 26)));
  void off;
}

const ONCE = /^(core|chain|shear|impact|hulk|blowout)$/; // scenes that play once: measured from their start
async function bench(base, [scns = "clean,damaged,dark,fire,heavy,zerog,fight", cpu = "4", runs = "5"]) {
  const { browser, page, cdp, errs } = await open(844, 390, 3);
  for (const scn of scns === "all" ? ["clean", "damaged", "dark", "fire", "heavy", "zerog", "fight", "blowout", "core", "chain", "shear", "impact", "hulk"] : scns.split(",")) {
    await page.goto(base + "/scripts/perf/lab.html?bench=1&" + query(scn), { waitUntil: "load" });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
    const once = ONCE.test(scn), r = await page.evaluate(([n, t, w]) => window.__bench(n, t, w), [once ? Math.min(3, +runs) : +runs, once ? 400 : 240, once ? 0 : 60]);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
    console.log(scn.padEnd(9) + " x" + cpu + "  ms a tick: mean " + String(r.mean).padStart(6) + "  p50 " + String(r.p50).padStart(6) + "  p95 " + String(r.p95).padStart(6) + "  worst " + String(r.max).padStart(7) + (errs.length ? "  ERR " + errs[0] : ""));
  }
  await browser.close();
}

// A scene that plays once (the ship's end, a blowout): every run is a fresh page, so nothing is painted ahead by
// the run before. The same seed gives the same work in every run, so each frame's number is the least of the runs.
async function once(base, [scn = "core", cpu = "4", runs = "5", ticks = "400"]) {
  const all = []; let stage = [], last = null;
  for (let r = 0; r < +runs; r++) {
    const { browser, page, cdp } = await open(844, 390, 3);
    await page.goto(base + "/scripts/perf/lab.html?bench=1&" + query(scn), { waitUntil: "load" });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
    const prof = process.env.AT && r === +runs - 1;
    if (prof) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 250 }); await cdp.send("Profiler.start"); }
    const res = await page.evaluate((t) => window.__once(t), +ticks);
    if (prof) last = { profile: (await cdp.send("Profiler.stop")).profile, res };
    all.push(res.ms); stage = res.stage; await browser.close();
  }
  const ms = all[0].map((_, i) => Math.min(...all.map((a) => a[i]))), over = (v) => ms.filter((x) => x > v).length;
  const worst = ms.map((v, i) => [i, v]).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP || 8));
  console.log(scn.padEnd(9) + " x" + cpu + "  ms a frame: p50 " + String(q(ms, 0.5)).padStart(6) + "  p95 " + String(q(ms, 0.95)).padStart(6) + "  worst " + String(q(ms, 1)).padStart(7) + "  | frames over 16.7 ms: " + over(16.7) + ", over 33 ms: " + over(33) + " of " + ms.length);
  console.log("   worst frames [frame, ms, stage]: " + worst.map(([i, v]) => "[" + i + ", " + v.toFixed(1) + (stage[i] ? ", " + stage[i] : "") + "]").join(" "));
  if (!last) return;
  // AT=125,131 (or AT=worst): what ran in those frames, from a CPU profile of the last run
  const { profile, res } = last, byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const ch of n.children || []) parent.set(ch, n.id);
  const ts = []; let t = profile.startTime, markAt = null;
  for (let i = 0; i < profile.samples.length; i++) { t += profile.timeDeltas[i] || 0; ts.push(t); if (markAt == null && byId.get(profile.samples[i]).callFrame.functionName === "__marker__") markAt = t; }
  if (markAt == null) return console.log("   (the profile has no marker: no frames to show)");
  const off = markAt / 1000 - res.mark, frames = process.env.AT === "worst" ? worst.slice(0, 4).map((w) => w[0]) : process.env.AT.split(",").map(Number);
  for (const f of frames) {
    const a = (res.at[f] + off) * 1000, b = a + res.ms[f] * 1000, incl = new Map(), self = new Map(); let total = 0;
    for (let i = 0; i < ts.length; i++) { if (ts[i] < a || ts[i] > b) continue; const d = profile.timeDeltas[i] || 0; total += d; const k0 = keyOf(byId.get(profile.samples[i]).callFrame); self.set(k0, (self.get(k0) || 0) + d);
      const seen = new Set(); for (let id = profile.samples[i]; id != null; id = parent.get(id)) { const k = keyOf(byId.get(id).callFrame); if (!seen.has(k)) { seen.add(k); incl.set(k, (incl.get(k) || 0) + d); } } }
    const rows = (m) => [...m.entries()].filter(([k]) => !/^\(root\)|^\(anon\) lab\.html|__once|^\(program\)/.test(k)).sort((x, y) => y[1] - x[1]).slice(0, +(process.env.TOPI || 9)).map(([k, v]) => k.replace(/ cockpit\.js/, "") + " " + (v / 1000).toFixed(1)).join(" | ");
    console.log("   frame " + f + " (" + res.ms[f].toFixed(1) + " ms in this run" + (stage[f] ? ", " + stage[f] : "") + ")");
    console.log("      inclusive ms: " + rows(incl));
    console.log("      self ms: " + rows(self));
  }
}

async function alloc(base, [scn = "damaged", cpu = "1", secs = "6"]) {
  const { browser, page, cdp } = await open(844, 390, 3);
  await page.goto(base + "/scripts/perf/lab.html?" + query(scn), { waitUntil: "load" });
  await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
  await page.waitForTimeout(1500);
  await cdp.send("HeapProfiler.enable");
  const n0 = await page.evaluate(() => window.__lab.n);
  await cdp.send("HeapProfiler.startSampling", { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  await page.waitForTimeout(+secs * 1000);
  const { profile } = await cdp.send("HeapProfiler.stopSampling");
  const ticks = (await page.evaluate(() => window.__lab.n)) - n0;
  await browser.close();
  const self = new Map(), incl = new Map(); let total = 0;
  (function walk(n, stack) {
    const k = keyOf(n.callFrame), s2 = stack.includes(k) ? stack : stack.concat(k);
    if (n.selfSize) { total += n.selfSize; self.set(k, (self.get(k) || 0) + n.selfSize); for (const k2 of s2) incl.set(k2, (incl.get(k2) || 0) + n.selfSize); }
    for (const ch of n.children || []) walk(ch, s2);
  })(profile.head, []);
  console.log(scn.padEnd(9) + " garbage " + (total / 1024 / ticks).toFixed(1) + " KB a frame (" + ticks + " frames, " + (total / 1024 / +secs).toFixed(0) + " KB a second)");
  if (process.env.LINE) return;
  console.log("- self\n" + top(self, total, +(process.env.TOP || 12))); console.log("- inclusive\n" + top(incl, total, +(process.env.TOPI || 14)));
}

async function load(base, [cpu = "4", net = "4g", runs = "3"]) {
  const size = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return f + " " + Math.round(b.length / 1024) + " KB, " + Math.round(zlib.gzipSync(b).length / 1024) + " KB gzipped"; };
  console.log(size("bundle/cockpit.js") + " | " + size("bundle/cockpit.mjs"));
  let profile = null;
  for (let r = 0; r < +runs; r++) {
    const { browser, page, cdp } = await open(844, 390, 3);
    await cdp.send("Network.enable"); await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (NET[net]) await cdp.send("Network.emulateNetworkConditions", { offline: false, ...NET[net] });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: +cpu });
    if (r === +runs - 1) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 }); await cdp.send("Profiler.start"); }
    await page.goto(base + "/scripts/perf/lab.html?" + query("clean"), { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.__lab && window.__lab.ready, null, { timeout: 60000 });
    if (r === +runs - 1) profile = (await cdp.send("Profiler.stop")).profile;
    const m = await page.evaluate(() => { const T = window.__t, e = performance.getEntriesByType("resource").find((x) => /cockpit\.js/.test(x.name)); return { fetched: Math.round(e.responseEnd), run: Math.round(T.script - e.responseEnd), create: Math.round(T.create), ready: Math.round(T.ready), first: +T.first.toFixed(1), firstAt: Math.round(T.firstAt) }; });
    console.log("x" + cpu + " " + net + ": bundle fetched at " + m.fetched + " ms | parsed and run in " + m.run + " | createCockpit() " + m.create + " | art ready at " + m.ready + " | first update() " + m.first + " | first frame drawn at " + m.firstAt + " ms");
    await browser.close();
  }
  const dt = profile.timeDeltas, byId = new Map(profile.nodes.map((n) => [n.id, n])), fns = new Map(); let total = 0;
  for (let i = 0; i < profile.samples.length; i++) { const cf = byId.get(profile.samples[i]).callFrame; if (cf.functionName === "(idle)") continue; const d = dt[i] || 0; total += d; const k = keyOf(cf); fns.set(k, (fns.get(k) || 0) + d); }
  console.log("busy " + Math.round(total / 1000) + " ms to the first frame (slowed x" + cpu + "), by function:");
  console.log([...fns.entries()].sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP || 18)).map(([k, v]) => String(Math.round(v / 1000)).padStart(6) + " ms  " + k).join("\n"));
}

(async () => {
  const [mode, ...rest] = process.argv.slice(2), srv = await serve(), base = "http://127.0.0.1:" + srv.address().port;
  try { const modes = { frame, bench, once, alloc, load }; await (modes[mode] || frame)(base, mode in modes ? rest : [mode, ...rest]); } finally { srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
