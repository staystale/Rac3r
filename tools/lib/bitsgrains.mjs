// bitsgrains.mjs - THE GRAINS OF A "METAL BITS FALLING" RECORDING (tools/soundbake.mjs): the
// short stretches around its sharpest taps and tinkles, so the game can scatter a few of them
// after a big crash. Pure DSP: a 10 ms RMS envelope, its local peaks above a share of the loudest,
// at least a gap apart, loudest first.
import { SAMPLE_RATE } from './dsp.mjs';

// s: the envelope window, the gap between grains, a grain's length, and the share of the loudest
// peak a grain must reach
const WINDOW_S = 0.01, GAP_S = 0.15, GRAIN_S = 0.22, SHARE = 0.2;
// grains kept at most
const MAX_GRAINS = 12;

/**
 * Finds the grains of a recording.
 * @param {Float64Array} sig the recording (22050 Hz)
 * @returns {number[][]} [start s, length s] per grain, best first
 */
export function findGrains(sig) {
  const size = Math.round(WINDOW_S * SAMPLE_RATE), count = Math.floor(sig.length / size);
  const env = new Float64Array(count);
  for (let w = 0; w < count; w++) {
    let energy = 0;
    for (let i = 0; i < size; i++) energy += sig[w * size + i] ** 2;
    env[w] = Math.sqrt(energy / size);
  }
  const top = Math.max(...env);
  const peaks = [];
  for (let w = 1; w < count - 1; w++) {
    if (env[w] >= env[w - 1] && env[w] > env[w + 1] && env[w] > SHARE * top) peaks.push(w);
  }
  peaks.sort((one, two) => env[two] - env[one]);
  const picked = [];
  for (const w of peaks) {
    const at = w * WINDOW_S;
    if (picked.every((other) => Math.abs(other - at) >= GAP_S) && picked.length < MAX_GRAINS) {
      picked.push(at);
    }
  }
  const total = sig.length / SAMPLE_RATE;
  return picked.map((at) => {
    const start = Math.max(0, at - 0.01);
    return [+start.toFixed(3), +Math.min(GRAIN_S, total - start).toFixed(3)];
  });
}
