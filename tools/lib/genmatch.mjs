// genmatch.mjs - helpers that make a new sound take after an existing one: the spectrum of a
// reference put on a signal (so a generated hit or bed has the same tone, whatever its detail),
// a cyclic resample and a seam crossfade (a loop played at another pitch, rotated, stays a loop),
// and the level match every batch uses.
import { readFileSync } from 'node:fs';
import { fft, readWav, rms } from './dsp.mjs';

const ASSETS = new URL('../../assets/sound/', import.meta.url);
/** Reads one of the game's sound files.
 * @param {string} rel path under assets/sound/
 * @returns {Float64Array} the signal */
export const readAsset = (rel) => readWav(readFileSync(new URL(rel, ASSETS)));

/** Smooths a power spectrum over a third of an octave (a running mean in log frequency). */
function smoothThirdOctave(power) {
  const size = power.length, sums = new Float64Array(size + 1);
  for (let k = 0; k < size; k++) sums[k + 1] = sums[k] + power[k];
  const out = new Float64Array(size);
  for (let k = 0; k < size; k++) {
    const from = Math.floor(k / 1.12), to = Math.min(size, Math.ceil(k * 1.12) + 1);
    out[k] = (sums[to] - sums[from]) / Math.max(1, to - from);
  }
  return out;
}

/** The mean power per bin of a signal over frames of `size` (Hann, half hop; zero-padded). */
function meanPower(sig, size) {
  const power = new Float64Array(size / 2);
  let frames = 0;
  for (let start = 0; start === 0 || start + size / 2 < sig.length; start += size / 2) {
    const real = new Float64Array(size), imag = new Float64Array(size);
    for (let i = 0; i < size && start + i < sig.length; i++) {
      real[i] = sig[start + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / size));
    }
    fft(real, imag);
    for (let k = 0; k < size / 2; k++) power[k] += real[k] ** 2 + imag[k] ** 2;
    frames++;
  }
  return power.map((value) => value / frames);
}

/**
 * Puts a reference's spectrum on a signal: each bin is scaled so a third-octave smoothing of the
 * signal's power follows the reference's (the gain limited to limitDb), the signal's own time
 * structure kept.
 * @param {Float64Array} sig the signal (length a power of two for a loop, else it is padded)
 * @param {Float64Array} ref the sound to take after
 * @param {number} limitDb the most any bin is raised or cut, dB
 * @returns {Float64Array} the shaped signal, the same length
 */
export function matchSpectrum(sig, ref, limitDb = 24) {
  let size = 1024;
  while (size < sig.length) size *= 2;
  const real = new Float64Array(size), imag = new Float64Array(size);
  real.set(sig);
  fft(real, imag);
  const own = smoothThirdOctave(Float64Array.from({ length: size / 2 },
    (_, k) => real[k] ** 2 + imag[k] ** 2));
  const target = smoothThirdOctave(meanPower(ref, size));
  const limit = 10 ** (limitDb / 20);
  for (let k = 0; k <= size / 2; k++) {
    const bin = Math.min(k, size / 2 - 1);
    const gain = Math.min(limit, Math.max(1 / limit, Math.sqrt((target[bin] * size / 3 + 1e-18)
      / (own[bin] + 1e-18))));
    const scale = k < 2 ? 0 : gain;
    real[k] *= scale; imag[k] *= scale;
    if (k > 0 && k < size / 2) { real[size - k] *= scale; imag[size - k] *= scale; }
  }
  // inverse FFT by conjugation
  for (let i = 0; i < size; i++) imag[i] = -imag[i];
  fft(real, imag);
  return Float64Array.from({ length: sig.length }, (_, i) => real[i] / size);
}

/**
 * A loop resampled cyclically (rate 1.1 = a tenth higher and shorter in time) to a fixed length,
 * starting `rotate` of the way round, its end crossfaded into its start so it stays seamless.
 * @param {Float64Array} loop the loop
 * @param {number} rate playback rate
 * @param {number} rotate where it starts, 0..1 of the loop
 * @param {number} length the new length, samples
 * @param {number} fade the crossfade, samples
 * @returns {Float64Array} the new loop
 */
export function cyclicResample(loop, rate, rotate, length, fade) {
  const count = loop.length, first = rotate * count;
  const at = (index) => {
    const pos = (first + index * rate) % count, base = Math.floor(pos), frac = pos - base;
    return loop[base] * (1 - frac) + loop[(base + 1) % count] * frac;
  };
  const out = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    const weight = i < fade ? i / fade : 1;
    out[i] = at(i) * weight + (i < fade ? at(length + i) * (1 - weight) : 0);
  }
  return out;
}

/**
 * The part of a sound its level is read over: from its onset (the first sample over a tenth of its
 * peak, so a lead-in of silence does not count), `length` samples; the whole sound for Infinity.
 * @param {Float64Array} sig the sound
 * @param {number} length the window, samples
 * @returns {Float64Array} the window
 */
export function levelWindow(sig, length) {
  if (!Number.isFinite(length)) return sig;
  const top = sig.reduce((acc, value) => Math.max(acc, Math.abs(value)), 1e-9);
  let onset = 0;
  while (onset < sig.length && Math.abs(sig[onset]) < top * 0.1) onset++;
  return sig.subarray(onset, Math.min(sig.length, onset + length));
}

/**
 * Scales a sound to a reference's level, the peak never above the reference's.
 * @param {Float64Array} sig the sound
 * @param {Float64Array} ref the reference
 * @param {number} windowSamples a hit's matching window (the first ones), or Infinity for all
 * @param {number} peakCap the highest peak it may reach (default: the reference's own peak)
 * @returns {Float64Array} the scaled sound
 */
export function matchLevel(sig, ref, windowSamples = Infinity, peakCap = 0) {
  const part = (one) => levelWindow(one, windowSamples);
  let scale = rms(part(ref)) / (rms(part(sig)) || 1e-9);
  const peak = (one) => one.reduce((top, value) => Math.max(top, Math.abs(value)), 1e-9);
  scale = Math.min(scale, (peakCap || peak(ref)) / peak(sig));
  return sig.map((value) => value * scale);
}
