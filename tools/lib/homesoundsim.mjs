// homesoundsim.mjs - how much a bed repeats itself: the strongest self-similarity at any lag over 3 s
// (the autocorrelation peak), of the waveform (an exact repeat reads about 1) and of the loudness
// pattern (50 ms steps: a repeating texture reads high even when its waveform does not).
import { fft } from './dsp.mjs';

/**
 * The highest autocorrelation at a lag of at least minLagS.
 * @param {Float64Array} sig the signal
 * @param {number} rate its sample rate, Hz
 * @param {number} minLagS the least lag, seconds
 * @returns {{r: number, lagS: number}} the peak and where
 */
function peakAuto(sig, rate, minLagS) {
  const len = sig.length;
  let size = 1;
  while (size < 2 * len) size <<= 1;
  const mean = sig.reduce((sum, val) => sum + val, 0) / len;
  const real = new Float64Array(size), imag = new Float64Array(size);
  for (let i = 0; i < len; i++) real[i] = sig[i] - mean;
  fft(real, imag);
  for (let i = 0; i < size; i++) { real[i] = real[i] * real[i] + imag[i] * imag[i]; imag[i] = 0; }
  fft(real, imag);
  let best = 0, at = 0;
  for (let lag = Math.round(minLagS * rate); lag < len * 0.8; lag++) {
    const val = real[lag] / real[0] * len / (len - lag);
    if (val > best) { best = val; at = lag; }
  }
  return { r: +Math.min(best, 1).toFixed(3), lagS: +(at / rate).toFixed(1) };
}

/**
 * Both self-similarity figures of a bed.
 * @param {Float64Array} sig the bed (mono)
 * @param {number} rate its sample rate
 * @returns {{wave: object, level: object}} the figures
 */
export function selfSimilarity(sig, rate) {
  const dec = Math.round(rate / 8000), len = Math.floor(sig.length / dec), small = new Float64Array(len);
  for (let i = 0; i < len; i++) {
    let sum = 0;
    for (let k = 0; k < dec; k++) sum += sig[i * dec + k];
    small[i] = sum / dec;
  }
  const rate8 = rate / dec, hop = Math.round(rate8 * 0.05), env = new Float64Array(Math.floor(len / hop));
  for (let i = 0; i < env.length; i++) {
    let sum = 0;
    for (let k = 0; k < hop; k++) sum += small[i * hop + k] ** 2;
    env[i] = Math.log(sum / hop + 1e-10);
  }
  return { wave: peakAuto(small, rate8, 3), level: peakAuto(env, 20, 3) };
}
