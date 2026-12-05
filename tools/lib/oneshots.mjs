// oneshots.mjs - the ONE-SHOTS and the TURBO loop of tools/soundbake.mjs: a gear change (a
// short soft thunk), the blow-off (a filtered "pssh"), exhaust pops (a crackle of 2-5 small
// pops), and the turbo whistle (a narrow-band whine in a loop, pitched by boost in the game).
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, addScaled, noise, rms,
  softLimit } from './dsp.mjs';

const toSamples = (secs) => Math.round(secs * SAMPLE_RATE);

/**
 * A damped sine added into a buffer.
 * @param {Float64Array} buf the buffer (changed)
 * @param {number} start first sample
 * @param {number} freq Hz
 * @param {number} decayS decay time constant, s
 * @param {number} amp strength
 */
function addThump(buf, start, freq, decayS, amp) {
  const span = Math.min(buf.length - start, toSamples(decayS * 6));
  for (let k = 0; k < span; k++) {
    const secs = k / SAMPLE_RATE;
    const env = (1 - Math.exp(-secs / 0.002)) * Math.exp(-secs / decayS);
    buf[start + k] += amp * env * Math.sin(2 * Math.PI * freq * secs);
  }
}

/**
 * A noise burst with an exponential decay, added into a buffer.
 * @param {Float64Array} buf the buffer (changed)
 * @param {number} start first sample
 * @param {number} decayS decay, s
 * @param {number} amp strength
 * @param {() => number} rand the seeded random
 */
function addBurst(buf, start, decayS, amp, rand) {
  const span = Math.min(buf.length - start, toSamples(decayS * 6));
  for (let k = 0; k < span; k++) {
    buf[start + k] += amp * (rand() * 2 - 1) * Math.exp(-k / (decayS * SAMPLE_RATE));
  }
}

/**
 * Scales a one-shot to a peak and fades its ends.
 * @param {Float64Array} sig the sound (changed)
 * @param {number} peak the peak level, 0..1
 * @returns {Float64Array} the sound
 */
function finish(sig, peak) {
  let top = 1e-9;
  for (const val of sig) top = Math.max(top, Math.abs(val));
  const fade = toSamples(0.01);
  for (let i = 0; i < sig.length; i++) {
    const edge = Math.min(1, (sig.length - 1 - i) / fade);
    sig[i] *= peak / top * edge;
  }
  softLimit(sig);
  return sig;
}

/**
 * A gear change: a soft thunk (a low thump and a dull click), 4 variants.
 * @param {number} variant 0..3
 * @returns {Float64Array} the sound
 */
export function gearThunk(variant) {
  const rand = seededRandom('gear' + variant);
  const sig = new Float64Array(toSamples(0.22));
  addThump(sig, 0, [85, 100, 120, 140][variant], 0.045 + 0.01 * variant, 1);
  addBurst(sig, 0, 0.006, 0.5, rand);
  const out = biquad(biquad(sig, biquadCoefs('lp', [900, 1200, 1500, 1800][variant], 0.7)),
    biquadCoefs('hp', 60, 0.7));
  return finish(out, 0.6);
}

/**
 * The blow-off: a filtered noise burst "pssh", a touch of a flutter, 4 variants.
 * @param {number} variant 0..3
 * @returns {Float64Array} the sound
 */
export function blowOff(variant) {
  const rand = seededRandom('blow' + variant);
  const length = toSamples([0.32, 0.4, 0.46, 0.5][variant]);
  const src = noise(length, rand);
  const out = new Float64Array(length);
  // the band falls as the valve closes
  const parts = 8;
  for (let part = 0; part < parts; part++) {
    const from = Math.floor(part * length / parts), to = Math.floor((part + 1) * length / parts);
    const freq = [3200, 2800, 3600, 2400][variant] * (1 - 0.45 * part / parts);
    const band = biquad(src, biquadCoefs('bp', freq, 1.4));
    for (let i = from; i < to; i++) out[i] = band[i];
  }
  for (let i = 0; i < length; i++) {
    const secs = i / SAMPLE_RATE, total = length / SAMPLE_RATE;
    const flutter = 1 + 0.25 * Math.sin(2 * Math.PI * (28 + 6 * variant) * secs);
    out[i] *= Math.min(1, secs / 0.012) * Math.pow(1 - secs / total, 1.6) * flutter;
  }
  return finish(biquad(out, biquadCoefs('hp', 700, 0.7)), 0.55);
}

/**
 * Exhaust pops: 2-5 small pops, soft, irregularly spaced, 4 variants.
 * @param {number} variant 0..3
 * @returns {Float64Array} the sound
 */
export function exhaustPops(variant) {
  const rand = seededRandom('pops' + variant);
  const sig = new Float64Array(toSamples(0.55));
  const count = 2 + variant;
  let at = toSamples(0.01);
  for (let n = 0; n < count; n++) {
    const amp = 0.55 + rand() * 0.45;
    addBurst(sig, at, 0.004 + 0.002 * rand(), amp, rand);
    addThump(sig, at, 110 + 40 * rand(), 0.02, amp * 0.9);
    at += toSamples(0.04 + rand() * 0.09);
  }
  return finish(biquad(biquad(sig, biquadCoefs('lp', 3000, 0.7)), biquadCoefs('hp', 150, 0.7)),
    0.55);
}

/**
 * The turbo whistle: a narrow-band whine in a seamless loop (a whole number of cycles), with a
 * little breath around it. 3 variants (A soft, B bright, C dirty).
 * @param {'A'|'B'|'C'} varId the variant
 * @returns {{samples: Float64Array, freq: number}} the loop, its pitch
 */
export function turboWhistle(varId) {
  const rand = seededRandom('turbo' + varId);
  const length = toSamples(0.4);
  const want = { A: 1600, B: 2400, C: 2000 }[varId];
  const freq = Math.round(want * length / SAMPLE_RATE) * SAMPLE_RATE / length;
  const sig = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const phase = 2 * Math.PI * freq * i / SAMPLE_RATE;
    sig[i] = Math.sin(phase) + (varId === 'A' ? 0.08 : 0.25) * Math.sin(2 * phase + 0.7)
      + (varId === 'C' ? 0.18 * Math.sin(3 * phase) : 0);
  }
  const breath = circular(noise(length, rand),
    (src) => biquad(src, biquadCoefs('bp', freq, 6)));
  addScaled(sig, breath, 0.8 * rms(sig) / Math.max(1e-9, rms(breath)) * 0.25);
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) out[i] = sig[i] * 0.2 / rms(sig) * 0.7;
  return { samples: out, freq };
}
