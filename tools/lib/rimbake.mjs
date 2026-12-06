// rimbake.mjs - THE RIM AND AXLE LOOPS (?rimdrag, tools/soundbake.mjs), all derived from our own
// approved scrape recording (tools/sounds/rec/scrape-v8-loop.wav: Mike Koenig "Train Wheels
// Grinding" and Mixkit parts, credited in src/creditsdata.ts). Each is a steady stretch of it,
// pitched by resampling, filtered, looped with a crossfade and set to one RMS:
//   roll  a RIM ROLLING: pitched up 1.5x, high-passed 300 Hz (the game adds a tremolo at the wheel's
//         turning rate)
//   slide a RIM LOCKED or SLIDING: another stretch, 1.15x, high-passed 200 Hz
//   axle  a STUB AXLE or FRAME dragging: pitched down to 0.65x, low-passed 2.5 kHz
import { SAMPLE_RATE, biquad, biquadCoefs } from './dsp.mjs';

// dBFS RMS of each loop (the game sets its level by speed)
const LOOP_RMS_DB = -18;
// s: the crossfade at a loop's join
const JOIN_S = 0.25;

/**
 * Pitch by resampling (rate above 1: higher and shorter).
 * @param {Float64Array} sig the sound
 * @param {number} rate the pitch factor
 * @returns {Float64Array} the resampled sound
 */
function resample(sig, rate) {
  const out = new Float64Array(Math.floor(sig.length / rate));
  for (let i = 0; i < out.length; i++) {
    const at = i * rate, low = Math.floor(at), frac = at - low;
    out[i] = sig[low] * (1 - frac) + (sig[low + 1] ?? sig[low]) * frac;
  }
  return out;
}

const filter = (sig, kind, hz) =>
  biquad(biquad(sig, biquadCoefs(kind, hz, 0.7)), biquadCoefs(kind, hz, 0.7));
const cut = (sig, from, to) =>
  sig.slice(Math.round(from * SAMPLE_RATE), Math.min(sig.length, Math.round(to * SAMPLE_RATE)));

/**
 * A loop of the sound with a crossfade at the join.
 * @param {Float64Array} sig the sound
 * @returns {Float64Array} the loop (shorter by the crossfade)
 */
function loopOf(sig) {
  const join = Math.round(JOIN_S * SAMPLE_RATE), out = new Float64Array(sig.length - join);
  for (let i = 0; i < out.length; i++) {
    out[i] = i < join ? sig[i] * Math.sin(i / join * Math.PI / 2)
      + sig[sig.length - join + i] * Math.cos(i / join * Math.PI / 2) : sig[i];
  }
  return out;
}

/**
 * Sets a loop's RMS, keeping its peak under 0.95.
 * @param {Float64Array} sig the loop
 * @returns {Float64Array} the loop at LOOP_RMS_DB
 */
function atRms(sig) {
  let energy = 0;
  for (const val of sig) energy += val * val;
  const gain = 10 ** (LOOP_RMS_DB / 20) / Math.sqrt(energy / sig.length);
  let top = 0;
  for (const val of sig) top = Math.max(top, Math.abs(val * gain));
  const scale = top > 0.95 ? gain * 0.95 / top : gain;
  return sig.map((val) => val * scale);
}

/**
 * The three loops.
 * @param {Float64Array} scrape the approved scrape loop (tools/sounds/rec/scrape-v8-loop.wav)
 * @returns {{roll: Float64Array, slide: Float64Array, axle: Float64Array}} the loops
 */
export function rimLoops(scrape) {
  return {
    roll: atRms(loopOf(filter(resample(cut(scrape, 0.5, 6), 1.5), 'hp', 300))),
    slide: atRms(loopOf(filter(resample(cut(scrape, 6, 11.5), 1.15), 'hp', 200))),
    axle: atRms(loopOf(filter(resample(cut(scrape, 0.5, 6), 0.65), 'lp', 2500))),
  };
}
