// homesoundrecipes.mjs - how each home sound is cut from its recording: the loops (steady
// textures), the one-shot variants, the rendered car passes and the synthesised ghost sounds.
// Every stem comes out mono at the game's rate, trimmed, faded, and levelled to REF_LUFS; the
// per-home loudness is a gain on top (tools/homesounds.mjs), never baked in.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { RATE, bq, calmestStart, fade, lufs, makeLoop, readSource } from './homesoundlib.mjs';
import { biquad, readWav, seededRandom } from './dsp.mjs';

/** Loudness every stem is cut to, LUFS (the game's loops sit between -18 and -25). */
export const REF_LUFS = -23;
const ENGINE_DIR = fileURLToPath(new URL('../../assets/sound/engine/', import.meta.url));
const cache = new Map();

/**
 * A source recording, decoded once.
 * @param {string} id the Mixkit number (for example 2472)
 * @returns {Promise<Float64Array>} mono at the game's rate
 */
export async function src(id) {
  if (!cache.has(id)) {
    const dir = process.env.HOMESOUND_SRC;
    cache.set(id, await readSource(`${dir}/mixkit-${id}/${id}.mp3`));
  }
  return cache.get(id);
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
 * Scales a stem to REF_LUFS (RMS-matched when it is too short to measure).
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
  // a transient sound is held at a peak of -3 dBFS, so it can sit under its LUFS target
  gain = Math.min(gain, 0.708 / Math.max(top, 1e-9));
  return sig.map((val) => val * gain);
}

/**
 * A levelled loop from a calm stretch of a recording.
 * @param {Float64Array} sig the recording
 * @param {{sec: number, xfade: number, chain: Array, from?: number}} opt length, cross-fade, filters
 * @returns {Float64Array} the loop
 */
export function loopOf(sig, opt) {
  const sec = Math.min(opt.sec, sig.length / RATE - 0.1);
  const from = opt.from ?? calmestStart(sig, sec);
  const part = filt(sig.slice(from, from + Math.round(sec * RATE)), opt.chain);
  return level(makeLoop(part, opt.xfade));
}

/**
 * The best non-overlapping windows of a recording for a band of sound (for example bird song).
 * @param {Float64Array} sig the recording
 * @param {number} sec window length
 * @param {number} count how many windows
 * @param {number} hpHz only energy above this counts
 * @returns {number[]} start samples, best first
 */
export function busiestWindows(sig, sec, count, hpHz) {
  const bright = filt(sig, [['hp', hpHz], ['hp', hpHz]]), hop = Math.round(RATE / 4), env = [];
  for (let at = 0; at + hop <= bright.length; at += hop) {
    let sum = 0;
    for (let i = at; i < at + hop; i++) sum += bright[i] * bright[i];
    env.push(sum / hop);
  }
  const span = Math.round(sec * 4), scores = [];
  for (let at = 0; at + span <= env.length; at++) {
    let sum = 0;
    for (let i = at; i < at + span; i++) sum += Math.min(env[i], 1e-3);
    scores.push({ at, sum });
  }
  scores.sort((a, b) => b.sum - a.sum);
  const picked = [];
  for (const cand of scores) {
    if (picked.every((was) => Math.abs(was - cand.at) > span)) picked.push(cand.at);
    if (picked.length === count) break;
  }
  return picked.map((at) => at * hop);
}

/**
 * Cuts, filters, fades and levels one stretch as a one-shot.
 * @param {Float64Array} sig the recording
 * @param {number} fromSec start, seconds
 * @param {number} lenSec length, seconds
 * @param {Array} chain filters
 * @param {number[]} fades fade in and out, seconds
 * @returns {Float64Array} the levelled one-shot
 */
export function shotOf(sig, fromSec, lenSec, chain, fades = [0.08, 0.25]) {
  const from = Math.max(0, Math.round(fromSec * RATE));
  const part = filt(sig.slice(from, from + Math.round(lenSec * RATE)), chain);
  return level(fade(part, fades[0], fades[1]));
}

/**
 * A delayed, darker copy mixed in (distance and a hint of open air).
 * @param {Float64Array} sig the sound
 * @param {number} delaySec echo delay
 * @param {number} gain echo gain
 * @param {number} tailSec silence added so the echo is not cut
 * @returns {Float64Array} longer sound with the echo
 */
export function withEcho(sig, delaySec, gain, tailSec) {
  const out = new Float64Array(sig.length + Math.round(tailSec * RATE));
  out.set(sig);
  const echo = filt(sig, [['lp', 1200]]), lag = Math.round(delaySec * RATE);
  for (let i = 0; i < echo.length; i++) out[i + lag] += echo[i] * gain;
  for (let i = 0; i < echo.length; i++) out[i + lag * 2] += echo[i] * gain * gain;
  return out;
}

/**
 * A car going past, rendered offline from the game's own baked engine loop: its pitch bends with
 * the Doppler shift, its level follows 1/distance, its brightness the distance, with tyre noise.
 * @param {{loop: string, speed: number, closest: number, seed: string}} opt engine file name
 * (without .wav), metres per second, closest approach metres
 * @returns {Float64Array} the pass (levelled)
 */
export function carPass(opt) {
  const loop = readWav(readFileSync(ENGINE_DIR + opt.loop + '.wav'));
  const half = 45, total = 2 * half / opt.speed, count = Math.round(total * RATE);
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
    const cutoff = 350 + 5000 * Math.pow(near, 1.6);
    const coef = 1 - Math.exp(-2 * Math.PI * cutoff / RATE);
    const tyre = rand() * 2 - 1;
    noiseLow += 0.06 * (tyre - noiseLow);
    low += coef * ((val + (noiseLow - 0.0) * 0.5 * (opt.speed / 14)) * near - low);
    out[i] = low;
  }
  return level(fade(out, 0.6, 0.8));
}

/**
 * Candidate A of the ghost sounds: the graveyard wind recording, band-passed into a slow moan.
 * @param {Float64Array} sig the wind recording
 * @param {number} fromSec start
 * @returns {Float64Array} the levelled sound
 */
export function ghostWind(sig, fromSec) {
  const part = filt(sig.slice(Math.round(fromSec * RATE), Math.round((fromSec + 6) * RATE)),
    [['hp', 220], ['bp', 520, 3], ['lp', 1400]]);
  return level(withEcho(fade(part, 1.8, 2.2), 0.4, 0.35, 1.2));
}

/**
 * Candidate B: a hollow, glassy tone with a slow slide and tremolo (synthesised).
 * @param {number} baseHz the note
 * @param {string} seed the random seed
 * @returns {Float64Array} the levelled sound
 */
export function ghostTone(baseHz, seed) {
  const rand = seededRandom(seed), count = Math.round(6.5 * RATE), out = new Float64Array(count);
  const drift = 0.6 + rand() * 0.4;
  let ph1 = 0, ph2 = 0, ph3 = 0;
  for (let i = 0; i < count; i++) {
    const at = i / RATE, slide = 1 - 0.07 * Math.sin(Math.PI * at / 6.5) - 0.02 * at / 6.5 * drift;
    const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 4.6 * at);
    const freq = baseHz * slide * vib;
    ph1 += 2 * Math.PI * freq / RATE;
    ph2 += 2 * Math.PI * freq * 2.005 / RATE;
    ph3 += 2 * Math.PI * freq * 3.01 / RATE;
    const trem = 0.75 + 0.25 * Math.sin(2 * Math.PI * 0.8 * at + 1);
    out[i] = (Math.sin(ph1) + 0.45 * Math.sin(ph2) + 0.2 * Math.sin(ph3)) * trem;
  }
  return level(withEcho(fade(out, 2.2, 2.6), 0.5, 0.45, 1.6));
}

/**
 * Candidate C: a slow breath of air through a narrow moving band (synthesised, no voice).
 * @param {string} seed the random seed
 * @returns {Float64Array} the levelled sound
 */
export function ghostBreath(seed) {
  const rand = seededRandom(seed), count = Math.round(6 * RATE), out = new Float64Array(count);
  const white = new Float64Array(count);
  for (let i = 0; i < count; i++) white[i] = rand() * 2 - 1;
  const blocks = 60, step = Math.floor(count / blocks);
  for (let blk = 0; blk < blocks; blk++) {
    const centre = 380 + 420 * Math.sin(Math.PI * blk / blocks) + 60 * Math.sin(blk / 3);
    const from = blk * step, seg = white.slice(from, from + step + 400);
    const band = biquad(seg, bq('bp', centre, 9));
    for (let i = 0; i < step; i++) out[from + i] += band[i] * (i < 400 ? 1 : 1);
  }
  return level(withEcho(fade(out, 2.4, 2.6), 0.45, 0.4, 1.4));
}

/**
 * Owl hoots from the forest recording: the windows where a hoot sits near 650 Hz.
 * @param {Float64Array} sig the recording
 * @returns {Float64Array[]} the levelled hoots
 */
export function owlHoots(sig) {
  const marks = [[0.0, 4.2], [23.4, 4.2], [45.3, 7.4], [62.6, 4.4], [77.6, 7.4]];
  return marks.map(([from, len]) => shotOf(sig, from, len,
    [['hp', 300], ['hp', 300], ['lp', 1500], ['lp', 1500]], [0.5, 1.2]));
}
