// startsounds.mjs - ENGINE START-UP CANDIDATES for the owner to pick (no game code): 5 cut from free-licence
// recordings (decoded first with decode.mjs; see SOURCES.md) and 5 MADE from the game's own engine idle loops plus a
// synthesised starter motor. Each is trimmed to about 1-1.5 s, faded out, and levelled to the engine voice as played.
//   node tools/scratch/startsounds/startsounds.mjs <decodedDir> <outDir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readWav, wavBytes, rms, seededRandom, noise, biquad, biquadCoefs,
  SAMPLE_RATE as RATE } from '../../lib/dsp.mjs';

const SOUND = fileURLToPath(new URL('../../../assets/sound/', import.meta.url));
const [DECODED, OUT] = [process.argv[2], process.argv[3]];
const toDb = (lin) => 20 * Math.log10(lin + 1e-9);
const fromDb = (dB) => 10 ** (dB / 20);
const secs = (count) => Math.round(count * RATE);
const loadGame = (file) => readWav(readFileSync(SOUND + file));

// the engine voice as played: every engine loop file is -13.8 dB RMS (levelpeek.mjs) and the voice's mix gain is
// VOICE_LEVEL 0.8 (audiosamples.ts), so a running engine is 0.8 x -13.8 dB = -15.7 dBFS RMS. Everything is levelled to that.
const ENGINE_RMS_DB = -13.8 + toDb(0.8);
const PEAK_CEIL_DB = -0.5;

/** The sound with a short fade in and a longer fade out. */
function fades(sig, inS, outS) {
  const out = Float64Array.from(sig), nIn = secs(inS), nOut = secs(outS);
  for (let i = 0; i < nIn; i++) out[i] *= i / nIn;
  for (let i = 0; i < nOut; i++) out[out.length - 1 - i] *= (i / nOut) ** 1.3;
  return out;
}

// ---- the made ones
/** The engine loop read at a changing playback rate, gated by a gain; rate(t) and gain(t) are functions of seconds. */
function engineRead(loop, count, rate, gain) {
  const out = new Float64Array(count);
  const body = loop.length;
  let pos = 0;
  for (let i = 0; i < count; i++) {
    const t = i / RATE, amp = gain(t);
    pos += rate(t);
    if (amp <= 0) continue;
    const base = Math.floor(pos), frac = pos - base;
    out[i] = (loop[base % body] * (1 - frac) + loop[(base + 1) % body] * frac) * amp;
  }
  return out;
}

/**
 * The starter motor: a whir (the pinion gear, harmonics of a tone that dips with each compression stroke) over the
 * thump of the engine turning over, with the solenoid clunk at the start. 'on' is when the starter is running.
 */
function starter(count, o, seed) {
  const rand = seededRandom(seed), out = new Float64Array(count);
  const air = biquad(noise(count, rand), biquadCoefs('bp', 1800, 0.8));
  const thumpSrc = biquad(noise(count, rand), biquadCoefs('lp', o.thumpHz ?? 180, 0.7));
  let whinePhase = 0, pulsePhase = 0;
  for (let i = 0; i < count; i++) {
    const t = i / RATE;
    const on = t < o.endS ? Math.min(1, t / 0.04) : Math.max(0, 1 - (t - o.endS) / 0.12);
    if (on <= 0) continue;
    // the crank speed: winds up in 0.15 s, creeps up while it cranks
    const speed = (0.55 + 0.45 * Math.min(1, t / 0.15)) * (1 + (o.creep ?? 0.15) * Math.min(1, t / o.endS));
    pulsePhase += o.pulseHz * speed / RATE;
    const dip = 1 + o.depth * Math.sin(2 * Math.PI * pulsePhase);       // the motor labours on each compression
    whinePhase += o.whineHz * speed * dip / RATE;
    let whir = 0;
    for (let k = 1; k <= 5; k++) whir += Math.sin(2 * Math.PI * whinePhase * k) / k ** 1.3;
    const beat = Math.max(0, Math.sin(2 * Math.PI * pulsePhase)) ** 2;   // thump shape: once a compression
    out[i] = on * (o.whirGain * whir * (0.8 + 0.2 * dip) + o.airGain * air[i] + o.thumpGain * thumpSrc[i] * (0.3 + beat));
  }
  // the solenoid clunk: a damped 90 Hz knock and a click
  for (let i = 0; i < secs(0.09); i++) {
    const t = i / RATE;
    out[i] += o.clunk * (Math.sin(2 * Math.PI * 90 * t) * Math.exp(-t * 45) + 0.5 * (rand() * 2 - 1) * Math.exp(-t * 300));
  }
  // set against the engine (RMS 1): the cranking part is 0.8 of it
  const crank = out.subarray(0, secs(o.endS));
  const k = 0.8 / rms(crank);
  return out.map((v) => v * k);
}

/** Diesel clatter: noise bursts at the firing rate, band-passed, loud at the catch and settling. */
function clatter(count, fireHz, startS, decayS, seed) {
  const rand = seededRandom(seed), out = new Float64Array(count);
  const knock = biquad(noise(count, rand), biquadCoefs('bp', 2600, 0.9));
  let phase = 0;
  for (let i = Math.floor(startS * RATE); i < count; i++) {
    const t = i / RATE - startS;
    phase += fireHz * (0.6 + 0.4 * Math.min(1, t / 0.3)) / RATE;
    const within = phase % 1;
    out[i] = knock[i] * Math.exp(-within * 9) * (0.35 + 0.65 * Math.exp(-t / decayS)) * Math.min(1, t / 0.04);
  }
  return out;
}

/** A catch: pitch rises from rate0 to flare x idle and settles to 1; the gain comes in over 'inS' from atS. */
const catchCurve = (atS, rate0, flare, tau) => (t) => {
  if (t < atS) return rate0;
  const age = t - atS;
  return 1 + (rate0 - 1) * Math.exp(-age / 0.09) + (flare - 1) * (1 - Math.exp(-age / 0.05)) * Math.exp(-age / tau);
};

function mix(count, parts) {
  const out = new Float64Array(count);
  for (const [sig, gain] of parts) for (let i = 0; i < Math.min(count, sig.length); i++) out[i] += sig[i] * gain;
  return out;
}

/** Engine loop scaled to RMS 1 so the starter can be set against it. */
const unit = (file) => { const loop = loadGame(file), k = 1 / rms(loop); return loop.map((v) => v * k); };

function made(kind) {
  const count = secs(1.7);
  const ramp = (atS, inS) => (t) => Math.min(1, Math.max(0, (t - atS) / inS)) ** 1.5;
  if (kind === 'quick') {                           // i4, a quick catch: 0.3 s of crank, the engine takes it
    const idle = unit('engine/i4-M-on-0.wav'), catchS = 0.32;
    const eng = engineRead(idle, count, catchCurve(catchS, 0.5, 1.3, 0.2), ramp(catchS, 0.08));
    const st = starter(count, { endS: catchS + 0.1, pulseHz: 9, whineHz: 420, depth: 0.12, whirGain: 0.5, airGain: 0.3,
      thumpGain: 0.9, clunk: 1.5 }, 'quick');
    return mix(count, [[eng, 1], [st, 1]]).subarray(0, secs(1.3));
  }
  if (kind === 'long') {                            // i4, a long crank: 1.1 s of slow cranking before it catches
    const idle = unit('engine/i4-M-on-0.wav'), catchS = 1.08;
    const eng = engineRead(idle, count, catchCurve(catchS, 0.45, 1.2, 0.25), ramp(catchS, 0.1));
    const st = starter(count, { endS: catchS + 0.1, pulseHz: 6.5, whineHz: 350, depth: 0.2, whirGain: 0.5, airGain: 0.3,
      thumpGain: 1.0, clunk: 1.5, creep: 0.05 }, 'long');
    return mix(count, [[eng, 1], [st, 1]]).subarray(0, secs(1.7));
  }
  if (kind === 'diesel') {                          // diesel van: slow heavy crank, the catch rattles
    const idle = unit('engine/diesel-M-on-0.wav'), catchS = 0.62;
    const eng = engineRead(idle, count, catchCurve(catchS, 0.5, 1.25, 0.25), ramp(catchS, 0.1));
    const st = starter(count, { endS: catchS + 0.12, pulseHz: 5.5, whineHz: 290, depth: 0.18, whirGain: 0.55, airGain: 0.25,
      thumpGain: 1.1, thumpHz: 140, clunk: 1.8, creep: 0.1 }, 'diesel');
    const rattle = clatter(count, 22, catchS, 0.55, 'diesel-clatter');
    return mix(count, [[eng, 1], [st, 1], [rattle, 1.1]]).subarray(0, secs(1.5));
  }
  if (kind === 'stumble') {                         // cold start: two false starts (it fires and dies), then it holds
    const idle = unit('engine/i4-M-on-0.wav'), final = 1.0;
    const bursts = [[0.38, 0.1, 0.45], [0.62, 0.16, 0.5]];
    const gain = (t) => {
      for (const [at, len, amp] of bursts) if (t >= at && t < at + len) return amp * Math.sin(Math.PI * (t - at) / len);
      return ramp(final, 0.1)(t);
    };
    const rate = (t) => (t < final ? 0.4 + 0.15 * Math.min(1, t / 0.6) : catchCurve(final, 0.55, 1.15, 0.25)(t));
    const eng = engineRead(idle, count, rate, gain);
    const st = starter(count, { endS: final + 0.1, pulseHz: 7.5, whineHz: 370, depth: 0.2, whirGain: 0.5, airGain: 0.3,
      thumpGain: 1.0, clunk: 1.5, creep: 0.1 }, 'stumble');
    return mix(count, [[eng, 1], [st, 1]]).subarray(0, secs(1.7));
  }
  const idle = unit('engine/v8-M-on-0.wav'), catchS = 0.5;   // big V8: heavy slow crank, a big blip on the catch
  const eng = engineRead(idle, count, catchCurve(catchS, 0.4, 1.7, 0.3), ramp(catchS, 0.06));
  const st = starter(count, { endS: catchS + 0.1, pulseHz: 11, whineHz: 240, depth: 0.15, whirGain: 0.55, airGain: 0.25,
    thumpGain: 1.2, thumpHz: 150, clunk: 2.0, creep: 0.1 }, 'v8');
  return mix(count, [[eng, 1], [st, 1]]).subarray(0, secs(1.5));
}

// ---- the downloaded ones: [decoded file, start s, length s, fade-out s]
const CUTS = {
  'dl-1-small-petrol': ['0189.wav', 0.02, 1.8],
  'dl-2-old-car-long-crank': ['0872.wav', 8.3, 1.8],
  'dl-3-diesel-van': ['0967.wav', 0.12, 1.5],
  'dl-4-quick-modern': ['generic_car_startengine_1.wav', 0, 1.0],
  'dl-5-family-car': ['Starting_a_car_and_driving.wav', 15.85, 1.5],
};
const cut = ([file, from, len]) => {
  const src = readWav(readFileSync(`${DECODED}/${file}`));
  return src.slice(secs(from), secs(from + len));
};

/** A soft ceiling: linear to the knee, then a tanh curve that tops out at the ceiling (tames a lone click). */
function ceiling(sig, top) {
  const knee = top * 0.55, room = top - knee;
  return sig.map((v) => (Math.abs(v) > knee ? Math.sign(v) * (knee + room * Math.tanh((Math.abs(v) - knee) / room)) : v));
}

/** Levels one sound: RMS (after the soft ceiling) to the engine voice's, peak under PEAK_CEIL_DB. */
function level(sig) {
  const top = fromDb(PEAK_CEIL_DB), want = fromDb(ENGINE_RMS_DB);
  let gain = want / rms(sig), limited = false;
  for (let pass = 0; pass < 12; pass++) {
    const out = ceiling(sig.map((v) => v * gain), top);
    gain *= want / rms(out);
  }
  const out = ceiling(sig.map((v) => v * gain), top);
  let peak = 0;
  for (const v of sig) peak = Math.max(peak, Math.abs(v * gain));
  limited = peak > top;
  return { sig: out, limited };
}

mkdirSync(OUT, { recursive: true });
const files = {};
for (const [name, spec] of Object.entries(CUTS)) files[name] = cut(spec);
for (const kind of ['quick', 'long', 'diesel', 'stumble', 'v8']) files[`made-${kind}`] = made(kind);
const names = { 'made-quick': 'made-1-quick-catch', 'made-long': 'made-2-long-crank', 'made-diesel': 'made-3-diesel-clatter',
  'made-stumble': 'made-4-cold-stumble', 'made-v8': 'made-5-big-v8' };
console.log(`target: engine voice as played = ${ENGINE_RMS_DB.toFixed(1)} dBFS RMS (peak ceiling ${PEAK_CEIL_DB} dBFS)`);
for (const [key, raw] of Object.entries(files)) {
  const name = names[key] ?? key;
  const { sig, limited } = level(fades(raw, 0.003, 0.12));
  writeFileSync(`${OUT}/${name}.wav`, wavBytes(sig));
  let peak = 0;
  for (const v of sig) peak = Math.max(peak, Math.abs(v));
  console.log(`${name}.wav  ${(sig.length / RATE).toFixed(2)} s  peak ${toDb(peak).toFixed(1)}  rms ${toDb(rms(sig)).toFixed(1)} dBFS${limited ? '  (a click was soft-limited)' : ''}`);
}
