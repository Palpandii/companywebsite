/**
 * Project click sounds, made live with the Web Audio API (no audio files to download).
 *   crackers   → a rocket whistle, a boom and crackling sparks
 *   sweets     → a crunchy murukku bite and a sugar-sparkle chime
 *   vehicle    → a diesel engine rumble and a two-tone truck horn
 *   kettimelam → thavil drum roll, thalam cymbals and a rising nadaswaram run
 *   money      → cash drawer slide, a cash-register "cha-ching" and coins dropping on a counter
 */

let ctx = null;
let master = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const noiseCache = new Map();
function noise(seconds) {
  const key = Math.round(seconds * 10);
  if (noiseCache.has(key)) return noiseCache.get(key);
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseCache.set(key, buf);
  return buf;
}

/** A filtered noise hit with an exponential decay. */
function noiseHit(t, { dur = 0.1, type = 'bandpass', freq = 2000, q = 1, gain = 0.5, attack = 0.002 } = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise(dur + 0.05);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** A pitched tone with an envelope; freq can be a number or [from, to] for a glide. */
function tone(t, { type = 'sine', freq = 440, dur = 0.3, gain = 0.3, attack = 0.01, release = null, filter = null, vibrato = 0 } = {}) {
  const o = ctx.createOscillator();
  o.type = type;
  const [f0, f1] = Array.isArray(freq) ? freq : [freq, freq];
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  let node = o;
  if (vibrato) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = 6;
    depth.gain.value = vibrato;
    lfo.connect(depth).connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + dur + 0.1);
  }
  if (filter) {
    const f = ctx.createBiquadFilter();
    f.type = filter.type || 'lowpass';
    f.frequency.value = filter.freq;
    f.Q.value = filter.q || 0.8;
    node.connect(f);
    node = f;
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.setValueAtTime(gain, t + Math.max(attack, dur - (release ?? dur * 0.6)));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  node.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/* ------------------------------------------------------------------ */

function crackers() {
  const t = ctx.currentTime + 0.02;
  // Rocket whistle climbing into the sky
  tone(t, { type: 'sine', freq: [700, 2600], dur: 0.62, gain: 0.16, attack: 0.03, release: 0.1, vibrato: 18 });
  noiseHit(t, { dur: 0.6, type: 'highpass', freq: 5000, gain: 0.05, attack: 0.05 });
  // Boom
  const b = t + 0.64;
  tone(b, { type: 'sine', freq: [120, 38], dur: 0.7, gain: 0.9, attack: 0.004, release: 0.65 });
  noiseHit(b, { dur: 0.9, type: 'lowpass', freq: 900, q: 0.5, gain: 0.85, attack: 0.003 });
  // Crackling sparks raining down
  for (let i = 0; i < 34; i++) {
    const at = b + 0.12 + Math.random() * 1.3;
    noiseHit(at, { dur: 0.02 + Math.random() * 0.03, type: 'highpass', freq: 2500 + Math.random() * 3500, gain: 0.12 + Math.random() * 0.25 });
  }
  // A smaller second shell
  const b2 = t + 1.05;
  tone(b2, { type: 'sine', freq: [160, 50], dur: 0.45, gain: 0.45, attack: 0.004 });
  noiseHit(b2, { dur: 0.5, type: 'lowpass', freq: 1400, gain: 0.4 });
}

function sweets() {
  const t = ctx.currentTime + 0.02;
  // Crunchy murukku bite: three short dry crunches
  [0, 0.085, 0.16].forEach((d, i) => {
    noiseHit(t + d, { dur: 0.05, type: 'bandpass', freq: 1800 + i * 500, q: 0.9, gain: 0.85 });
    noiseHit(t + d + 0.012, { dur: 0.03, type: 'highpass', freq: 4500, gain: 0.18 });
  });
  // Sugar sparkle: bright arpeggio with a soft echo
  const notes = [1046.5, 1318.5, 1568, 2093, 2637];
  notes.forEach((f, i) => {
    const at = t + 0.26 + i * 0.07;
    tone(at, { type: 'triangle', freq: f, dur: 0.5, gain: 0.3, attack: 0.004, release: 0.45 });
    tone(at + 0.18, { type: 'sine', freq: f * 2, dur: 0.35, gain: 0.04, attack: 0.004 });
  });
  tone(t + 0.62, { type: 'sine', freq: 3136, dur: 0.7, gain: 0.05, attack: 0.01, vibrato: 12 });
}

function vehicle() {
  const t = ctx.currentTime + 0.02;
  // Diesel engine: low saw that chugs (amplitude LFO) and revs up
  const o = ctx.createOscillator();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(42, t);
  o.frequency.exponentialRampToValueAtTime(78, t + 0.9);
  o.frequency.exponentialRampToValueAtTime(55, t + 1.5);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 320;
  const amp = ctx.createGain();
  amp.gain.value = 0;
  const chug = ctx.createOscillator();
  const chugDepth = ctx.createGain();
  chug.frequency.setValueAtTime(11, t);
  chug.frequency.linearRampToValueAtTime(22, t + 0.9);
  chugDepth.gain.value = 0.22;
  chug.connect(chugDepth).connect(amp.gain);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(1, t + 0.12);
  env.gain.setValueAtTime(1, t + 1.2);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
  const bias = ctx.createConstantSource ? ctx.createConstantSource() : null;
  if (bias) {
    bias.offset.value = 0.3;
    bias.connect(amp.gain);
    bias.start(t);
    bias.stop(t + 1.8);
  }
  o.connect(lp).connect(amp).connect(env).connect(master);
  o.start(t);
  chug.start(t);
  o.stop(t + 1.8);
  chug.stop(t + 1.8);
  noiseHit(t, { dur: 1.5, type: 'lowpass', freq: 220, gain: 0.25, attack: 0.1 });

  // Two-tone air horn: honk … hoooonk
  const horn = (at, dur) => {
    [311, 392].forEach((f) => {
      tone(at, { type: 'square', freq: f, dur, gain: 0.09, attack: 0.02, release: 0.06, filter: { type: 'lowpass', freq: 1800, q: 1.2 } });
      tone(at, { type: 'sawtooth', freq: f * 1.005, dur, gain: 0.05, attack: 0.02, release: 0.06, filter: { type: 'bandpass', freq: 900, q: 1.5 } });
    });
  };
  horn(t + 0.55, 0.22);
  horn(t + 0.86, 0.6);
}

function kettimelam() {
  const t = ctx.currentTime + 0.02;
  const beat = 0.11; // fast festive thavil roll
  const hits = 22;
  for (let i = 0; i < hits; i++) {
    const at = t + i * beat;
    const crescendo = 0.35 + (i / hits) * 0.65;
    if (i % 2 === 0) {
      // Thavil bass side (thoppi): pitched thump + skin slap
      tone(at, { type: 'sine', freq: [150, 62], dur: 0.16, gain: 0.55 * crescendo, attack: 0.002, release: 0.15 });
      noiseHit(at, { dur: 0.04, type: 'bandpass', freq: 900, q: 1.2, gain: 0.25 * crescendo });
    } else {
      // Treble side (valanthalai): sharp crack with a stick
      noiseHit(at, { dur: 0.05, type: 'bandpass', freq: 2600, q: 2, gain: 0.35 * crescendo });
      tone(at, { type: 'triangle', freq: [520, 380], dur: 0.06, gain: 0.12 * crescendo, attack: 0.002 });
    }
    // Thalam (small cymbals) on every second hit
    if (i % 4 === 0) noiseHit(at, { dur: 0.22, type: 'highpass', freq: 6500, gain: 0.12 * crescendo, attack: 0.003 });
  }
  // Final big "melam" hit
  const end = t + hits * beat;
  tone(end, { type: 'sine', freq: [130, 45], dur: 0.6, gain: 0.8, attack: 0.002 });
  noiseHit(end, { dur: 0.7, type: 'highpass', freq: 5000, gain: 0.25 });

  // Nadaswaram: nasal reed (saw → bandpass) with vibrato, a fast rising run that holds high Sa
  const sa = 466.16; // Bb4
  const scale = [1, 16 / 15, 5 / 4, 4 / 3, 3 / 2, 8 / 5, 15 / 8, 2];
  const run = [0, 1, 2, 3, 4, 5, 6, 7, 6, 7];
  run.forEach((step, i) => {
    const at = t + 0.15 + i * 0.13;
    const f = sa * scale[step];
    const last = i === run.length - 1;
    const dur = last ? 1.3 : 0.16;
    tone(at, { type: 'sawtooth', freq: f, dur, gain: last ? 0.16 : 0.12, attack: 0.015, release: last ? 0.5 : 0.05, vibrato: last ? 9 : 4, filter: { type: 'bandpass', freq: 1400, q: 1.6 } });
    tone(at, { type: 'square', freq: f / 2, dur, gain: 0.025, attack: 0.02, filter: { type: 'lowpass', freq: 900 } });
  });
}

function money() {
  const t = ctx.currentTime + 0.02;
  // Keys pressed on the register
  [0, 0.08].forEach((d) => noiseHit(t + d, { dur: 0.03, type: 'bandpass', freq: 3200, q: 3, gain: 0.3 }));
  // Drawer slides out and clunks
  noiseHit(t + 0.16, { dur: 0.18, type: 'bandpass', freq: 700, q: 0.8, gain: 0.25, attack: 0.04 });
  tone(t + 0.34, { type: 'sine', freq: [180, 90], dur: 0.12, gain: 0.35, attack: 0.002 });
  // "Cha-ching": the bell, two bright metallic strikes with inharmonic partials
  const bell = (at, base, g) => {
    [1, 2.76, 5.4, 8.93].forEach((m, i) => tone(at, { type: 'sine', freq: base * m, dur: 1.1 - i * 0.2, gain: g / (i + 1), attack: 0.002 }));
    noiseHit(at, { dur: 0.05, type: 'highpass', freq: 6000, gain: 0.12 });
  };
  bell(t + 0.36, 1568, 0.22);
  bell(t + 0.5, 2093, 0.26);
  // Coins tumbling onto the counter: quick metallic clinks that bounce and settle
  for (let i = 0; i < 9; i++) {
    const at = t + 0.75 + i * 0.07 + (i > 5 ? (i - 5) * 0.05 : 0);
    const f = 3200 + ((i * 677) % 1400);
    const g = 0.14 * (1 - i / 12);
    tone(at, { type: 'sine', freq: f, dur: 0.18, gain: g, attack: 0.001 });
    tone(at, { type: 'sine', freq: f * 1.51, dur: 0.12, gain: g * 0.5, attack: 0.001 });
  }
}

const PLAYERS = { crackers, sweets, vehicle, kettimelam, money };

const KEY = 'lenotech_project_sound';
export function soundsEnabled() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}
export function setSoundsEnabled(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* ignore */ }
}

let lastPlay = 0;
/** Plays the sound for a project type. Ignores rapid double clicks. */
export function playProjectSound(type) {
  if (!type || !PLAYERS[type] || !soundsEnabled()) return;
  const now = performance.now();
  if (now - lastPlay < 700) return;
  lastPlay = now;
  if (!audio()) return;
  try {
    PLAYERS[type]();
  } catch { /* audio is a nicety; never break the click */ }
}
