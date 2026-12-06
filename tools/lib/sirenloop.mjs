// sirenloop.mjs - the POLICE SIREN LOOP of tools/soundbake.mjs, cut from a real recording:
// "Cop Car Siren" by Mike Koenig, SoundBible.com, CC BY 3.0 (tools/sounds/rec/siren-koenig.wav,
// 5.05 s, one pass-by, a US wail). Measured on the recording (0.1 s windows, FFT peak): the wail
// peaks at 1950 Hz at 0.83 s, falls to a 683 Hz trough at 3.6 s (a flat plateau 3.55-3.70 s),
// then rises; the level swells from -34 dB at the start to -11 dB at 2.2 s and back to -46 dB at
// the end (the car passing). The fall has no step at the loudest moment, so the Doppler drop
// cannot be told from the wail's own fall. The loop is the FALL played forward then BACKWARD
// (peak -> trough -> peak): a steady tone sounds the same reversed, the turning points are the
// wail's own extremes (pitch slope about zero), and every joint is sample-exact. A gain
// envelope then flattens the pass-by's swell.
import { SAMPLE_RATE, biquad, biquadCoefs } from './dsp.mjs';

// s, where the wail is at its highest and at its lowest pitch in the recording (measured)
const PEAK_AT_S = 0.83, TROUGH_AT_S = 3.62;
// Hz, the high-pass under the wail (its lowest tone is 683 Hz; road rumble lives below)
const HIGH_PASS_HZ = 350;
// s, the window the level is read over to flatten it (same as the 0.1 s readings the spread is reported in)
const LEVEL_WINDOW_S = 0.1;
// the most the envelope lifts a quiet part: +27.6 dB
const MAX_LIFT = 24;
// samples either side of a turning point searched for a waveform peak (slope about zero)
const SNAP = Math.round(0.003 * SAMPLE_RATE);

/**
 * The sample near a place where the waveform has the least slope (a crest), so a reversal there is
 * smooth.
 * @param {Float64Array} sig the signal
 * @param {number} at the sample to look around
 * @returns {number} the sample
 */
function nearestCrest(sig, at) {
  let best = at, bestSlope = Infinity;
  for (let i = at - SNAP; i <= at + SNAP; i++) {
    const isCrest = (sig[i] - sig[i - 1]) * (sig[i + 1] - sig[i]) <= 0;
    const slope = Math.abs(sig[i + 1] - sig[i - 1]);
    if (isCrest && slope < bestSlope) { bestSlope = slope; best = i; }
  }
  return best;
}

/**
 * The level (RMS) around each sample over a window.
 * @param {Float64Array} sig the signal
 * @param {number} windowS the window, s
 * @returns {Float64Array} RMS per sample
 */
function levelAround(sig, windowS) {
  const half = Math.round(windowS * SAMPLE_RATE / 2);
  const sums = new Float64Array(sig.length + 1);
  for (let i = 0; i < sig.length; i++) sums[i + 1] = sums[i] + sig[i] * sig[i];
  return Float64Array.from(sig, (_, i) => {
    const from = Math.max(0, i - half), to = Math.min(sig.length, i + half + 1);
    return Math.sqrt((sums[to] - sums[from]) / (to - from));
  });
}

/**
 * RMS in successive windows, dBFS.
 * @param {Float64Array} sig the signal
 * @param {number} windowS the window, s
 * @returns {number[]} dB per window
 */
export function windowedDb(sig, windowS = 0.1) {
  const size = Math.round(windowS * SAMPLE_RATE), out = [];
  for (let at = 0; at + size <= sig.length; at += size) {
    let energy = 0;
    for (let i = 0; i < size; i++) energy += sig[at + i] ** 2;
    out.push(10 * Math.log10(energy / size + 1e-12));
  }
  return out;
}

/**
 * The siren loop: the recording's wail fall, level-flattened, played forward and backward.
 * @param {Float64Array} recording the 22050 Hz recording
 * @returns {{loop: Float64Array, fall: Float64Array, before: number[], after: number[]}} the
 *   loop (RMS 1), the flattened fall, and the 0.1 s level readings (dB) of the fall before and
 *   after the flattening
 */
export function sirenLoop(recording) {
  let sig = recording;
  for (let pass = 0; pass < 2; pass++) sig = biquad(sig, biquadCoefs('hp', HIGH_PASS_HZ, 0.7071));
  const start = nearestCrest(sig, Math.round(PEAK_AT_S * SAMPLE_RATE));
  const end = nearestCrest(sig, Math.round(TROUGH_AT_S * SAMPLE_RATE));
  const fall = sig.slice(start, end + 1);
  const before = windowedDb(fall);
  const level = levelAround(fall, LEVEL_WINDOW_S);
  let target = 0;
  for (const val of level) target += val;
  target /= level.length;
  const flat = Float64Array.from(fall, (val, i) => val * Math.min(MAX_LIFT, target / level[i]));
  let energy = 0;
  for (const val of flat) energy += val * val;
  const scale = 1 / Math.sqrt(energy / flat.length);
  const norm = flat.map((val) => val * scale);
  const loop = new Float64Array(2 * (norm.length - 1));
  for (let i = 0; i < norm.length; i++) loop[i] = norm[i];
  for (let i = 1; i < norm.length - 1; i++) loop[norm.length - 1 + i] = norm[norm.length - 1 - i];
  return { loop, fall: norm, before, after: windowedDb(norm) };
}
