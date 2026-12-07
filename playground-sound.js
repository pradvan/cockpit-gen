// The playground's sounds: what a game might play on the cockpit's events (sound stays in the game; the engine only
// raises "crack" and "blowout"). Every sound is made on the spot with WebAudio, no files. Take this file as a start.
// The effects engine below is a copy of sfx.js from sound-gen (MIT), the sound kit in the same family as this one:
// an effect is data, layers of tone and noise. window.CockpitSound = { unlock(), play(name, { pan, force, at }), muted }.
(function () {
"use strict";
// A small seeded random, so two players made with the same seed play exactly alike, noise and room included.
function rand(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// A second of white noise in ctx, from a seed (the same noise every time), for sfx() and the player.
function noiseBuffer(ctx, seed) {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0), r = rand(seed == null ? 1 : seed);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return b;
}

// A drive curve, made once for each amount: straight for a quiet sound, bending over as it gets loud.
// level: where it tops out (1/k keeps a quiet sound as loud as it was; 1 keeps a full-scale wave full scale).
const CURVES = new Map();
function driveCurve(k, unit) {
  const key = k + (unit ? 'u' : ''), top = unit ? Math.tanh(k) : k;
  let c = CURVES.get(key);
  if (!c) { c = new Float32Array(1025); for (let i = 0; i < 1025; i++) c[i] = Math.tanh(k * (i / 512 - 1)) / top; CURVES.set(key, c); }
  return c;
}
// A layer's options: the object at its end, if it has one. Its delay: the number in the delay's place, or opts.at.
const layerOpts = L => { const o = L[L.length - 1]; return o && typeof o === 'object' ? o : null; };
const layerAt = (L, i) => (typeof L[i] === 'number' ? L[i] : (layerOpts(L) || {}).at || 0);
// How long a sound lasts, in seconds: the end of its last layer.
function soundSeconds(sound) {
  let end = 0;
  for (const L of Array.isArray(sound) ? sound : sound.layers) end = Math.max(end, L[0] === 'noise' ? layerAt(L, 4) + L[1] : layerAt(L, 6) + L[3]);
  return end;
}
// The layers of one take of a sound. Take 0 is the sound as written. A sound with takes: [[layers], ...] has takes
// written out (take 1 is the first of them); with takes: n the others are made from the written one, every layer a
// little higher or lower, longer or shorter, louder or softer, the same way every time (so a take can be tested).
function takeOf(sound, take) {
  const n = takesOf(sound), i = ((take | 0) % n + n) % n;
  if (!i) return sound.layers;
  if (Array.isArray(sound.takes)) return sound.takes[i - 1];
  const r = rand(i * 7919 + sound.layers.length * 104729), by = v => 1 + (r() * 2 - 1) * v;
  return sound.layers.map(L => {
    const o = layerOpts(L), M = L.slice(), p = by(0.09), s = by(0.14), l = by(0.16);
    if (M[0] === 'noise') { M[1] *= s; M[2] *= l; M[3] *= by(0.2); if (o && o.to) M[M.length - 1] = Object.assign({}, o, { to: o.to * p }); }
    else { M[1] *= p; M[2] *= p; M[3] *= s; M[4] *= l; }
    return M;
  });
}
const takesOf = sound => (Array.isArray(sound.takes) ? sound.takes.length + 1 : Math.max(1, sound.takes | 0));

// One sound effect (score.js SOUNDS) into out, now (or opts.at seconds from now). sound: the effect, or only its layers. noise: a buffer of white
// noise (noiseBuffer). rnd: the chance in it (Math.random if left out; a seeded rand() for the same sound every time).
// pan: -1 (left) to 1 (right), 0 if left out. opts: { take (which take; by chance if left out), room (a node its
// sound.room share goes to: a reverb's input), at (seconds from now it starts: a far sound arriving late) }. Returns
// the seconds it lasts, from its start.
//
// A layer is ['tone', from Hz, to Hz, seconds, loudness, wave, delay] or ['noise', seconds, loudness, filter Hz, delay],
// and may end in options:
//   a      seconds it takes to come in (it starts at full loudness if left out: a click)
//   hold   seconds it stays at full loudness before it dies away (the body of a hit)
//   drive  the wave pressed against a ceiling: fatter, brighter, heard on small speakers (1 a little, 6 a lot)
//   at     the delay, when the delay's place is left out
//   tone:  bend (seconds the pitch takes to fall or rise; the whole length if left out), det (a second oscillator this
//          many cents apart), lp (a lowpass, Hz, or [from, to]), fm ([ratio, depth Hz, seconds]: metal)
//   noise: type (lowpass, bandpass, highpass), q, to (the filter's last Hz; an eighth of its first if left out),
//          grains (so many short crackles spread over its length instead of one burst)
// The effect itself may have: drive (the whole sound against a ceiling of 1/drive), jitter (each play is up to this
// far off in pitch, twice that in loudness), takes, room (how much of it goes to opts.room), duck (the player).
function sfx(ctx, out, noise, sound, gain, rnd, pan, opts) {
  rnd = rnd || Math.random; opts = opts || {};
  const def = Array.isArray(sound) ? null : sound, has = n => typeof ctx[n] === 'function';
  const layers = def ? takeOf(def, opts.take == null ? Math.floor(rnd() * takesOf(def)) : opts.take) : sound;
  const now = ctx.currentTime + Math.max(0, opts.at || 0), jit = (def && def.jitter) || 0, tune = jit ? 1 + (rnd() * 2 - 1) * jit : 1;
  if (jit) gain *= 1 + (rnd() * 2 - 1) * jit * 2;
  const own = []; // the nodes of the sound's own chain: cut loose when its last layer has ended
  if (pan && has('createStereoPanner')) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(out); out = p; own.push(p); }
  const shaper = (k, unit) => { const w = ctx.createWaveShaper(); w.curve = driveCurve(k, unit); return w; };
  if (def && (def.drive || (def.room && opts.room))) {
    // The whole sound through one gain (and its drive before it), so its loudness never changes its colour.
    const g = ctx.createGain(); g.gain.value = gain; g.connect(out); gain = 1; out = g; own.push(g);
    if (def.room && opts.room) { const s = ctx.createGain(); s.gain.value = def.room; g.connect(s); s.connect(opts.room); own.push(s); }
    if (def.drive && has('createWaveShaper')) { const w = shaper(def.drive, false); w.connect(g); out = w; own.push(w); }
  }
  // A layer's loudness over its time: in (a), held (hold), then dying away to its end.
  const shape = (p, t, dur, level, o) => {
    const a = o ? Math.min(o.a || 0, dur * 0.5) : 0, hold = o ? Math.min(o.hold || 0, dur - a - 0.005) : 0;
    if (a) { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(level, t + a); } else p.setValueAtTime(level, t);
    if (hold > 0) p.setValueAtTime(level, t + a + hold);
    p.exponentialRampToValueAtTime(0.0001, t + dur);
  };
  let end = 0, last = null;
  for (const L of layers) {
    const gn = ctx.createGain(), o = layerOpts(L);
    let into = gn;
    if (o && o.drive && has('createWaveShaper')) { into = shaper(o.drive, true); into.connect(gn); }
    if (L[0] === 'noise') {
      const t = now + layerAt(L, 4), dur = L[1], src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), level = L[2] * gain;
      src.buffer = noise; src.loop = true; f.type = (o && o.type) || 'lowpass'; f.frequency.setValueAtTime(L[3], t);
      if (o && o.q) f.Q.value = o.q;
      f.frequency.exponentialRampToValueAtTime(o && o.to ? o.to : Math.max(60, L[3] / 8), t + dur);
      if (o && o.grains) {
        // Crackle: short bursts at chance moments, each quieter the later it comes.
        const n = o.grains, len = Math.min(0.03, dur / n * 0.7);
        gn.gain.setValueAtTime(0.0001, now);
        for (let i = 0; i < n; i++) {
          const at = t + (i + rnd() * 0.3) * (dur / n);
          gn.gain.setValueAtTime(level * (1 - 0.75 * i / n) * (0.5 + rnd() * 0.5), at); gn.gain.exponentialRampToValueAtTime(0.0001, at + len);
        }
      } else if (o) { if (layerAt(L, 4)) gn.gain.setValueAtTime(0.0001, now); shape(gn.gain, t, dur, level, o); }
      else { gn.gain.setValueAtTime(level, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
      src.connect(f); f.connect(into); gn.connect(out); src.start(t, rnd() * 0.5, dur);
      if (t + dur > end) { end = t + dur; last = src; }
    } else {
      const t = now + layerAt(L, 6), dur = L[3], level = L[4] * gain, f0 = L[1] * tune, f1 = L[2] * tune;
      gn.gain.setValueAtTime(0.0001, now);
      if (o) shape(gn.gain, t, dur, level, o); else { gn.gain.setValueAtTime(level, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
      if (o && o.lp) {
        const lp = ctx.createBiquadFilter(), from = Array.isArray(o.lp) ? o.lp[0] : o.lp, to = Array.isArray(o.lp) ? o.lp[1] : o.lp;
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(from, t);
        if (to !== from) lp.frequency.exponentialRampToValueAtTime(to, t + dur);
        lp.connect(into); into = lp;
      }
      let mod = null;
      if (o && o.fm) {
        const m = ctx.createOscillator(), depth = ctx.createGain();
        m.frequency.setValueAtTime(f0 * o.fm[0], t); depth.gain.setValueAtTime(o.fm[1], t); depth.gain.exponentialRampToValueAtTime(1, t + Math.min(dur, o.fm[2] || dur));
        m.connect(depth); m.start(t); m.stop(t + dur + 0.02); mod = depth;
      }
      for (const cents of o && o.det ? [-o.det / 2, o.det / 2] : [0]) {
        const osc = ctx.createOscillator();
        osc.type = L[5]; osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + ((o && o.bend) || dur));
        if (cents) osc.detune.setValueAtTime(cents, t);
        if (mod) mod.connect(osc.frequency);
        osc.connect(into); osc.start(t); osc.stop(t + dur + 0.02);
        if (t + dur + 0.02 > end) { end = t + dur + 0.02; last = osc; }
      }
      gn.connect(out);
    }
  }
  if (own.length && last) last.onended = () => { for (const n of own) if (typeof n.disconnect === 'function') try { n.disconnect(); } catch (e) { /* already gone */ } };
  return end - now;
}

// An effect: ['tone', from Hz, to Hz, seconds, loudness, wave, delay, opts] or ['noise', seconds, loudness, filter Hz, delay, opts].
const SOUNDS = {
  // the pane starts to go: a snap where it broke, crackle racing across it, the glass singing under load, the frame groaning
  crack: { level: 1.8, drive: 3, jitter: 0.05, takes: 4, layers: [
    ['noise', 0.008, 1, 9000, { type: 'highpass' }],
    ['tone', 5200, 4600, 0.05, 0.2, 'sine', { fm: [2.3, 1600, 0.04] }],
    ['noise', 0.42, 0.75, 5200, { type: 'bandpass', q: 1.3, to: 2600, grains: 16 }],
    ['noise', 0.3, 0.45, 8000, 0.12, { type: 'highpass', to: 5000, grains: 10 }],
    ['tone', 2600, 1500, 0.42, 0.07, 'sine', { a: 0.06, fm: [2.1, 700, 0.4] }],
    ['tone', 150, 95, 0.42, 0.16, 'sawtooth', { a: 0.12, hold: 0.15, lp: [700, 300] }],
  ] },
  // it goes: the pressure bangs it out, the pane bursts into glass, and a low boom through the hull
  blowout: { drive: 2.6, jitter: 0.04, takes: 4, layers: [
    ['noise', 0.025, 1, 8000, { type: 'highpass', to: 4000 }],
    ['tone', 120, 36, 0.7, 0.9, 'sine', { hold: 0.05, drive: 5, bend: 0.4 }],
    ['noise', 0.55, 0.9, 1100, { to: 110, hold: 0.06, drive: 2 }],
    ['noise', 0.2, 0.8, 5200, { type: 'bandpass', q: 0.7, to: 2600, hold: 0.02, drive: 2 }],
    ['noise', 0.5, 0.5, 6200, 0.03, { type: 'highpass', to: 3500, grains: 18 }],
    ['tone', 3300, 2900, 0.18, 0.12, 'sine', { fm: [2.7, 2200, 0.08] }],
    ['tone', 5200, 4700, 0.22, 0.08, 'sine', 0.04, { fm: [3.1, 2500, 0.1] }],
    ['noise', 0.8, 0.25, 7500, 0.14, { type: 'bandpass', q: 1.5, to: 5000, grains: 14 }],
  ] },
  // pieces of the pane clatter off the frame on their way out
  tinkle: { level: 3.2, drive: 4, jitter: 0.1, takes: 5, layers: [
    ['noise', 0.9, 0.4, 7000, 0.1, { type: 'highpass', to: 4500, grains: 9 }],
    ['tone', 4800, 4500, 0.09, 0.07, 'sine', 0.18, { fm: [2.6, 1200, 0.05] }],
    ['tone', 6200, 5900, 0.07, 0.05, 'sine', 0.37],
    ['tone', 3900, 3700, 0.1, 0.06, 'sine', 0.55, { fm: [3.3, 900, 0.06] }],
    ['tone', 5600, 5300, 0.06, 0.04, 'sine', 0.8],
  ] },
};
// the air going out of the hole: a roar as long as the cockpit vents (about 4 s from full pressure), thinning as it empties
function roar(force) {
  const L = 0.8 + 3.6 * force, hold = L * 0.3;
  return { drive: 3, layers: [
    ['noise', L, 0.9 * force + 0.1, 1500, { type: 'bandpass', q: 0.6, to: 260, a: 0.03, hold }],
    ['noise', L * 0.85, 0.45 * force + 0.05, 5000, { type: 'highpass', to: 1400, a: 0.02, hold: hold * 0.8 }],
    ['tone', 3100, 1900, L * 0.7, 0.03, 'sine', { a: 0.05, hold: hold * 0.5 }],
    ['tone', 62, 34, L * 0.8, 0.35 * force, 'sine', { a: 0.05, hold, lp: 300 }],
  ] };
}

let ac = null, out = null, noise = null, muted = false;
function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC();
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.2;
  out = ac.createGain(); out.gain.value = muted ? 0 : 0.8; out.connect(comp); comp.connect(ac.destination);
  noise = noiseBuffer(ac, 7);
}
/** Play one sound: "crack", "blowout", "tinkle" or "roar". pan -1..1, force 0..1 (the roar's length and weight), at seconds from now. */
function play(name, o) {
  o = o || {}; if (!ac || muted) return 0;
  const def = name === 'roar' ? roar(o.force == null ? 1 : o.force) : SOUNDS[name]; if (!def) return 0;
  const k = name === 'blowout' && o.force != null ? 0.45 + 0.55 * o.force : 1; // a pane popping out of an empty cockpit is quieter
  return sfx(ac, out, noise, def, k * (def.level || 1), Math.random, o.pan || 0, { at: o.at || 0 });
}
window.CockpitSound = { unlock, play, SOUNDS, roar,
  get muted() { return muted; }, set muted(v) { muted = !!v; if (out) out.gain.value = muted ? 0 : 0.8; } };
})();
