// dsp.mjs - pure DSP on Float64Arrays for tools/soundbake.mjs (no Web Audio): a seeded random
// generator, RBJ biquads, circular filtering (a loop filtered to its steady state, so its ends
// meet), a comb filter, soft saturation and limiting, an FFT, and the 16-bit WAV writer.
export const SAMPLE_RATE = 22050;

/**
 * A seeded random generator (mulberry32): the bake is repeatable.
 * @param {string} text the seed text
 * @returns {() => number} random in 0..1
 */
export function seededRandom(text) {
  let seed = 2166136261;
  for (const ch of text) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let mix = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mix = (mix + Math.imul(mix ^ (mix >>> 7), 61 | mix)) ^ mix;
    return ((mix ^ (mix >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * RBJ biquad coefficients.
 * @param {'lp'|'hp'|'bp'} kind the filter
 * @param {number} freq corner or centre frequency, Hz
 * @param {number} qual its Q
 * @returns {number[]} [b0, b1, b2, a1, a2] (normalised)
 */
export function biquadCoefs(kind, freq, qual) {
  const omega = 2 * Math.PI * Math.min(freq, SAMPLE_RATE * 0.45) / SAMPLE_RATE;
  const alpha = Math.sin(omega) / (2 * qual), cosw = Math.cos(omega);
  let bee = [0, 0, 0];
  if (kind === 'lp') bee = [(1 - cosw) / 2, 1 - cosw, (1 - cosw) / 2];
  else if (kind === 'hp') bee = [(1 + cosw) / 2, -(1 + cosw), (1 + cosw) / 2];
  else bee = [alpha, 0, -alpha];
  const a0 = 1 + alpha;
  return [bee[0] / a0, bee[1] / a0, bee[2] / a0, -2 * cosw / a0, (1 - alpha) / a0];
}

/**
 * Runs a biquad over a signal (a new array).
 * @param {Float64Array} input the signal
 * @param {number[]} coefs from biquadCoefs
 * @returns {Float64Array} the filtered signal
 */
export function biquad(input, coefs) {
  const [b0, b1, b2, a1, a2] = coefs;
  const out = new Float64Array(input.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const y0 = b0 * input[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = input[i]; y2 = y1; y1 = y0;
    out[i] = y0;
  }
  return out;
}

/**
 * Applies a filter chain to a LOOP: the loop is tiled, filtered, and the last tile kept, so the
 * filter has reached its steady state and the loop's end flows into its start.
 * @param {Float64Array} loop one loop
 * @param {(sig: Float64Array) => Float64Array} chain the filter chain
 * @param {number} tiles how many copies to run (more for a long tail)
 * @returns {Float64Array} the filtered loop
 */
export function circular(loop, chain, tiles = 6) {
  const long = new Float64Array(loop.length * tiles);
  for (let tile = 0; tile < tiles; tile++) long.set(loop, tile * loop.length);
  return chain(long).slice((tiles - 1) * loop.length);
}

/**
 * A feedback comb filter y[n] = x[n] + gain * y[n - delay]: a pipe's resonance.
 * @param {Float64Array} input the signal
 * @param {number} delay the delay, samples
 * @param {number} gain the feedback, 0..0.95
 * @returns {Float64Array} the filtered signal
 */
export function comb(input, delay, gain) {
  const out = new Float64Array(input.length);
  const del = Math.max(1, Math.round(delay));
  for (let i = 0; i < input.length; i++) {
    out[i] = input[i] + (i >= del ? gain * out[i - del] : 0);
  }
  return out;
}

/**
 * Adds a signal into another, scaled.
 * @param {Float64Array} into the target (changed)
 * @param {Float64Array} from the source
 * @param {number} gain the scale
 */
export function addScaled(into, from, gain) {
  for (let i = 0; i < into.length; i++) into[i] += from[i] * gain;
}

/**
 * Soft saturation (tanh), the signal's loudness kept.
 * @param {Float64Array} sig the signal (changed)
 * @param {number} drive 0.5 gentle .. 4 hard
 */
export function saturate(sig, drive) {
  let peak = 1e-9;
  for (const val of sig) peak = Math.max(peak, Math.abs(val));
  const norm = 1 / Math.tanh(drive);
  for (let i = 0; i < sig.length; i++) sig[i] = Math.tanh(drive * sig[i] / peak) * norm * peak;
}

/**
 * The RMS of a signal.
 * @param {Float64Array} sig the signal
 * @returns {number} RMS
 */
export function rms(sig) {
  let sum = 0;
  for (const val of sig) sum += val * val;
  return Math.sqrt(sum / Math.max(1, sig.length));
}

// the limiter's ceiling: 0.70 = -3.1 dBFS
const CEILING = 0.70, KNEE_START = 0.45;

/**
 * A soft limiter: linear to the knee, then a tanh curve that never passes the ceiling (no
 * memory, so a loop's seam is untouched).
 * @param {Float64Array} sig the signal (changed)
 */
export function softLimit(sig) {
  const room = CEILING - KNEE_START;
  for (let i = 0; i < sig.length; i++) {
    const mag = Math.abs(sig[i]);
    if (mag > KNEE_START) sig[i] = Math.sign(sig[i]) * (KNEE_START + room * Math.tanh((mag - KNEE_START) / room));
  }
}

/**
 * White noise.
 * @param {number} length samples
 * @param {() => number} rand the seeded random
 * @returns {Float64Array} noise -1..1
 */
export function noise(length, rand) {
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) out[i] = rand() * 2 - 1;
  return out;
}

/**
 * A 16-bit mono WAV file.
 * @param {Float64Array} sig the signal, -1..1
 * @returns {Buffer} the file
 */
export function wavBytes(sig) {
  const data = Buffer.alloc(sig.length * 2);
  for (let i = 0; i < sig.length; i++) {
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(sig[i] * 32767))), i * 2);
  }
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8);
  head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(SAMPLE_RATE, 24); head.writeUInt32LE(SAMPLE_RATE * 2, 28);
  head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

/**
 * Reads a 16-bit mono WAV back (the bake's check).
 * @param {Buffer} bytes the file
 * @returns {Float64Array} the signal
 */
export function readWav(bytes) {
  const count = (bytes.length - 44) / 2;
  const out = new Float64Array(count);
  for (let i = 0; i < count; i++) out[i] = bytes.readInt16LE(44 + i * 2) / 32767;
  return out;
}

/**
 * In-place radix-2 FFT.
 * @param {Float64Array} real real parts (changed)
 * @param {Float64Array} imag imaginary parts (changed)
 */
export function fft(real, imag) {
  const size = real.length;
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [real[i], real[j]] = [real[j], real[i]]; [imag[i], imag[j]] = [imag[j], imag[i]]; }
  }
  for (let len = 2; len <= size; len <<= 1) {
    const ang = -2 * Math.PI / len;
    for (let start = 0; start < size; start += len) {
      for (let k = 0; k < len / 2; k++) {
        const wre = Math.cos(ang * k), wim = Math.sin(ang * k);
        const lo = start + k, hi = start + k + len / 2;
        const tre = real[hi] * wre - imag[hi] * wim, tim = real[hi] * wim + imag[hi] * wre;
        real[hi] = real[lo] - tre; imag[hi] = imag[lo] - tim;
        real[lo] += tre; imag[lo] += tim;
      }
    }
  }
}

/**
 * The power spectrum of a window (Hann), one-sided.
 * @param {Float64Array} sig the signal
 * @param {number} start first sample
 * @param {number} size window length (a power of 2)
 * @returns {Float64Array} power per bin (size / 2)
 */
export function windowPower(sig, start, size) {
  const real = new Float64Array(size), imag = new Float64Array(size);
  for (let i = 0; i < size; i++) {
    real[i] = (sig[(start + i) % sig.length] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
  }
  fft(real, imag);
  const out = new Float64Array(size / 2);
  for (let i = 0; i < size / 2; i++) out[i] = real[i] * real[i] + imag[i] * imag[i];
  return out;
}

/**
 * Asymmetric warm saturation: tanh with a bias (even harmonics), the bias's DC taken out and
 * the loudness kept. Memoryless apart from the DC term (a constant), so a loop's seam is safe.
 * @param {Float64Array} sig the signal (changed)
 * @param {number} drive 0.5 gentle .. 4 hard
 * @param {number} bias 0 symmetric .. 0.5 strongly asymmetric
 */
export function saturateWarm(sig, drive, bias) {
  let peak = 1e-9;
  for (const val of sig) peak = Math.max(peak, Math.abs(val));
  const rest = Math.tanh(bias);
  let sum = 0;
  for (let i = 0; i < sig.length; i++) {
    sig[i] = Math.tanh(drive * sig[i] / peak + bias) - rest;
    sum += sig[i];
  }
  const mean = sum / sig.length;
  for (let i = 0; i < sig.length; i++) sig[i] -= mean;
}

/**
 * A gentle feed-forward compressor (an envelope follower with attack and release), so the sound
 * is full, not spiky. Run it through circular() so the loop's ends meet.
 * @param {Float64Array} input the signal
 * @param {number} thresh the level the squeeze starts at
 * @param {number} ratio 2 gentle .. 6
 * @param {number} attackS attack, s
 * @param {number} releaseS release, s
 * @returns {Float64Array} the compressed signal
 */
export function compress(input, thresh, ratio, attackS, releaseS) {
  const out = new Float64Array(input.length);
  const atk = Math.exp(-1 / (attackS * SAMPLE_RATE)), rel = Math.exp(-1 / (releaseS * SAMPLE_RATE));
  let env = 0;
  for (let i = 0; i < input.length; i++) {
    const mag = Math.abs(input[i]);
    env = mag > env ? atk * env + (1 - atk) * mag : rel * env + (1 - rel) * mag;
    out[i] = input[i] * (env > thresh ? Math.pow(env / thresh, 1 / ratio - 1) : 1);
  }
  return out;
}
