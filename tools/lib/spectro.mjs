// spectro.mjs - spectrograms and level numbers of the bake: a PNG per family and variant (a sweep
// through the rpm points, ON then OFF, time to the right, 0-8 kHz up), and band-energy figures.
import { SAMPLE_RATE, windowPower } from './dsp.mjs';
import { encodePng } from './png.mjs';

const WINDOW = 512, HOP = 256, TOP_HZ = 8000, DB_RANGE = 60;

/**
 * The share of a loop's energy per band.
 * @param {Float64Array} sig the loop
 * @returns {{low: number, mid: number, high: number, over6k: number}} shares 0..1 (<250 Hz,
 * 250-4000, 4000-6000, >6000)
 */
export function bandShares(sig) {
  const sums = [0, 0, 0, 0];
  const size = 1024, binHz = SAMPLE_RATE / size;
  for (let start = 0; start < sig.length; start += size / 2) {
    const power = windowPower(sig, start, size);
    for (let bin = 1; bin < power.length; bin++) {
      const hz = bin * binHz;
      sums[hz < 250 ? 0 : hz < 4000 ? 1 : hz < 6000 ? 2 : 3] += power[bin];
    }
  }
  const total = sums.reduce((sum, val) => sum + val, 0) || 1;
  return { low: sums[0] / total, mid: sums[1] / total, high: sums[2] / total,
    over6k: sums[3] / total };
}

/**
 * A heat colour for 0..1.
 * @param {number} val the level
 * @returns {number[]} r, g, b
 */
function heat(val) {
  const hot = Math.max(0, Math.min(1, val));
  return [Math.round(255 * Math.min(1, hot * 2)), Math.round(255 * Math.max(0, hot * 2 - 1)
    * Math.min(1, 2 - hot * 1.2)), Math.round(120 * (1 - hot) * Math.min(1, hot * 4))];
}

/**
 * The spectrogram of a signal as an RGBA image.
 * @param {Float64Array} sig the signal
 * @returns {{width: number, height: number, rgba: Uint8Array}} the picture
 */
export function spectrogram(sig) {
  const frames = Math.floor((sig.length - WINDOW) / HOP);
  const bins = Math.round(TOP_HZ / (SAMPLE_RATE / WINDOW));
  const rgba = new Uint8Array(frames * bins * 4);
  const cols = [];
  let maxDb = -200;
  for (let frame = 0; frame < frames; frame++) {
    const power = windowPower(sig, frame * HOP, WINDOW);
    cols.push(power);
    for (let bin = 0; bin < bins; bin++) maxDb = Math.max(maxDb, 10 * Math.log10(power[bin] + 1e-12));
  }
  for (let frame = 0; frame < frames; frame++) {
    for (let bin = 0; bin < bins; bin++) {
      const dbs = 10 * Math.log10(cols[frame][bin] + 1e-12) - maxDb;
      const [red, green, blue] = heat(1 + dbs / DB_RANGE);
      const row = bins - 1 - bin, at = (row * frames + frame) * 4;
      rgba[at] = red; rgba[at + 1] = green; rgba[at + 2] = blue; rgba[at + 3] = 255;
    }
  }
  return { width: frames, height: bins, rgba };
}

/**
 * A spectrogram PNG, stretched taller for reading.
 * @param {Float64Array} sig the signal
 * @param {number} stretch vertical scale
 * @returns {Buffer} the PNG
 */
export function spectrogramPng(sig, stretch = 3) {
  const pic = spectrogram(sig);
  const tall = new Uint8Array(pic.width * pic.height * stretch * 4);
  for (let row = 0; row < pic.height * stretch; row++) {
    const src = Math.floor(row / stretch) * pic.width * 4;
    tall.set(pic.rgba.subarray(src, src + pic.width * 4), row * pic.width * 4);
  }
  return Buffer.from(encodePng(pic.width, pic.height * stretch, Buffer.from(tall.buffer)));
}
