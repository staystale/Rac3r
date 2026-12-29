// homesoundrecipes.mjs - the helpers that cut and shape the home sounds from their recordings:
// source reading, filters, levelling, seamless clips, echo and room, a Doppler pass rendered
// from any sound (the game's engine loops, its siren), grain shuffling (voices through a wall,
// ghosts). Everything is mono at the masters' RATE (44.1 kHz); a stem is levelled to REF_LUFS and
// the per-home loudness is a gain on top (tools/lib/homesoundhomes.mjs), never baked in.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { RATE, bq, fade, lufs, makeLoop, readSource, resample } from './homesoundlib.mjs';
import { biquad, readWav, seededRandom } from './dsp.mjs';

/** Loudness every stem is cut to, LUFS (the game's loops sit between -18 and -25). */
export const REF_LUFS = -23;
const SOUND_DIR = fileURLToPath(new URL('../../assets/sound/', import.meta.url));
const cache = new Map();

/**
 * A source recording, decoded once.
 * @param {string} key the source folder name, for example 'mixkit-2472'
 * @returns {Promise<Float64Array>} mono at RATE
 */
export async function src(key) {
  if (!cache.has(key)) {
    const dir = `${process.env.HOMESOUND_SRC}/${key}/`;
    const name = key.replace(/^[a-z]+-/, '') + '.mp3';
    cache.set(key, await readSource(dir + name));
  }
  return cache.get(key);
}

/**
 * One of the game's own sounds (22050 Hz WAV), up to RATE.
 * @param {string} path the file under assets/sound
 * @returns {Float64Array} mono at RATE
 */
export function gameSound(path) {
  return resample(readWav(readFileSync(SOUND_DIR + path)), 22050, RATE);
}

/**
 * Runs filters in turn.
 * @param {Float64Array} sig the signal
 * @param {Array<[string, number, number?]>} chain [kind, Hz, Q] each (a 4-pole is two entries)
 * @returns {Float64Array} filtered copy
 */
export function filt(sig, chain) {
  return chain.reduce((acc, [kind, hz, qual]) => biquad(acc, bq(kind, hz, qual ?? 0.707)), sig);
}

/**
 * What a phone's speaker passes: almost nothing under 450 Hz (12 dB/oct x2) and a gentle top
 * roll-off.
 * @param {Float64Array} sig the signal
 * @returns {Float64Array} the phone version
 */
export function phoneOf(sig) {
  return filt(sig, [['hp', 450], ['hp', 450], ['lp', 9000]]);
}

/**
 * Scales a stem to REF_LUFS (peak held at -3 dBFS for transients; RMS-matched when too short).
 * @param {Float64Array} sig the stem
 * @returns {Float64Array} the levelled copy
 */
export function level(sig) {
  let now = lufs(sig);
  if (!Number.isFinite(now)) {
    let sum = 0;
    for (const val of sig) sum += val * val;
    now = 10 * Math.log10(sum / sig.length + 1e-12) - 0.7;
  }
  let gain = Math.pow(10, (REF_LUFS - now) / 20), top = 0;
  for (const val of sig) top = Math.max(top, Math.abs(val));
  gain = Math.min(gain, 0.708 / Math.max(top, 1e-9));
  return sig.map((val) => val * gain);
}

/**
 * A seamless levelled clip (a bed's part) from a stretch of a recording.
 * @param {Float64Array} sig the recording
 * @param {number} from start, seconds
 * @param {number} len length, seconds (the clip is 1.5 s shorter: the cross-fade)
 * @param {Array} chain filters
 * @returns {Float64Array} the clip, a loop
 */
export function clipOf(sig, from, len, chain) {
  const start = Math.round(Math.min(from, sig.length / RATE - len - 0.1) * RATE);
  const part = filt(sig.slice(start, start + Math.round(len * RATE)), chain);
  return level(makeLoop(part, 1.5));
}

/**
 * Cuts, filters, fades and levels one stretch as a one-shot take.
 * @param {Float64Array} sig the recording
 * @param {number} fromSec start, seconds
 * @param {number} lenSec length, seconds
 * @param {Array} chain filters
 * @param {number[]} fades fade in and out, seconds
 * @returns {Float64Array} the levelled take
 */
export function takeOf(sig, fromSec, lenSec, chain = [], fades = [0.05, 0.25]) {
  const from = Math.max(0, Math.round(fromSec * RATE));
  const part = filt(sig.slice(from, from + Math.round(lenSec * RATE)), chain);
  return level(fade(part, fades[0], fades[1]));
}

/**
 * A delayed, darker copy mixed in (distance, open air).
 * @param {Float64Array} sig the sound
 * @param {number} delaySec echo delay
 * @param {number} gain echo gain
 * @param {number} tailSec silence added so the echo is not cut
 * @returns {Float64Array} longer sound with the echo
 */
export function withEcho(sig, delaySec, gain, tailSec) {
  const lag = Math.round(delaySec * RATE), out = new Float64Array(sig.length + Math.round(tailSec * RATE));
  out.set(sig);
  const echo = filt(sig, [['lp', 2400]]);
  for (let i = 0; i < echo.length; i++) {
    if (i + lag < out.length) out[i + lag] += echo[i] * gain;
    if (i + lag * 2 < out.length) out[i + lag * 2] += echo[i] * gain * gain;
  }
  return out;
}

/**
 * A small room's reverb: a few short feedback combs (the sound heard from the next room).
 * @param {Float64Array} sig the sound
 * @param {number} wet the reverb's share, 0..1
 * @returns {Float64Array} the sound with its room
 */
export function smallRoom(sig, wet) {
  const out = new Float64Array(sig.length + Math.round(0.5 * RATE));
  out.set(sig);
  for (const [ms, fb] of [[23, 0.6], [31, 0.55], [47, 0.5], [61, 0.45]]) {
    const lag = Math.round(ms * RATE / 1000), comb = new Float64Array(out.length);
    for (let i = 0; i < out.length; i++) {
      comb[i] = (i < sig.length ? sig[i] : 0) + (i >= lag ? comb[i - lag] * fb : 0);
    }
    for (let i = 0; i < out.length; i++) out[i] += comb[i] * wet * 0.3;
  }
  return out;
}

/**
 * Shuffled grains of a recording: short overlapping Hann grains from random places, half of them
 * reversed, so no word survives (the talk-like rhythm and tone stay).
 * @param {Float64Array} sig the recording
 * @param {object} opt seconds long, grain seconds, seed, rate (pitch), spread (seconds of source)
 * @returns {Float64Array} the shuffled sound
 */
export function grains(sig, opt) {
  const rand = seededRandom(opt.seed), size = Math.round(opt.grain * RATE), hop = size >> 1;
  const out = new Float64Array(Math.round(opt.seconds * RATE));
  const range = Math.max(1, Math.min(sig.length, Math.round(opt.spread * RATE)) - size * 2);
  for (let at = 0; at + size < out.length; at += hop) {
    const from = opt.from + Math.floor(rand() * range), back = rand() < 0.5;
    for (let i = 0; i < size; i++) {
      const pos = from + (back ? size - 1 - i : i) * (opt.rate ?? 1);
      const idx = Math.floor(pos), frac = pos - idx;
      const val = (sig[idx] ?? 0) * (1 - frac) + (sig[idx + 1] ?? 0) * frac;
      out[at + i] += val * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
    }
  }
  return out;
}

/**
 * A sound going past, rendered offline: its pitch bends with the Doppler shift, its level follows
 * 1/distance, its brightness the distance; an optional tyre-noise layer.
 * @param {Float64Array} loop the sound's loop (the game's baked engine, its siren)
 * @param {{speed: number, closest: number, half: number, tyre: boolean, seed: string}} opt
 * metres per second, closest approach m, the road length each side m
 * @returns {Float64Array} the pass (levelled)
 */
export function dopplerPass(loop, opt) {
  const total = 2 * opt.half / opt.speed, count = Math.round(total * RATE);
  const rand = seededRandom(opt.seed), out = new Float64Array(count);
  let phase = 0, low = 0, noiseLow = 0;
  for (let i = 0; i < count; i++) {
    const at = i / RATE, posX = opt.speed * (at - total / 2);
    const dist = Math.sqrt(posX * posX + opt.closest * opt.closest);
    const approach = opt.speed * opt.speed * (at - total / 2) / dist;
    phase += 1 / (1 + approach / 343);
    const idx = Math.floor(phase), frac = phase - idx;
    const val = loop[idx % loop.length] * (1 - frac) + loop[(idx + 1) % loop.length] * frac;
    const near = Math.min(1, opt.closest / dist);
    const cutoff = 450 + 7000 * Math.pow(near, 1.6);
    const coef = 1 - Math.exp(-2 * Math.PI * cutoff / RATE);
    noiseLow += 0.06 * ((rand() * 2 - 1) - noiseLow);
    const tyre = opt.tyre ? noiseLow * 0.5 * (opt.speed / 14) : 0;
    low += coef * ((val + tyre) * near - low);
    out[i] = low;
  }
  return level(fade(out, 0.6, 0.8));
}

/**
 * A sound played at another speed (pitch and length change together).
 * @param {Float64Array} sig the sound
 * @param {number} rate 1 = as is, 0.97 = a little lower and longer
 * @returns {Float64Array} the new sound
 */
export function pitched(sig, rate) {
  const out = new Float64Array(Math.floor(sig.length / rate));
  for (let i = 0; i < out.length; i++) {
    const pos = i * rate, idx = Math.floor(pos), frac = pos - idx;
    out[i] = sig[idx] * (1 - frac) + (sig[idx + 1] ?? sig[idx]) * frac;
  }
  return out;
}

/**
 * Joins sounds with silences between.
 * @param {Array<Float64Array|number>} parts sounds, and numbers (seconds of silence)
 * @returns {Float64Array} the joined sound
 */
export function chained(parts) {
  const lens = parts.map((part) => typeof part === 'number' ? Math.round(part * RATE) : part.length);
  const out = new Float64Array(lens.reduce((sum, len) => sum + len, 0));
  let at = 0;
  parts.forEach((part, idx) => {
    if (typeof part !== 'number') out.set(part, at);
    at += lens[idx];
  });
  return out;
}
