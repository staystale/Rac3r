// enginelevelphase.mjs - THE CRANK PHASES of ?enginelevel (src/enginelevel.ts): for every family
// variant and load, each rpm point's loop gets an offset (engine cycles) so that the crossfade
// with the point before it keeps its loudness. The loops are the same engine pitched to one note,
// so their sum depends on their phase: the offset is searched where the blend reads what two
// unrelated loops would (the equal-power rule: cos^2 A + sin^2 B), at three places of the blend.
// Pure node: reads assets/sound/, resamples by linear interpolation, K-weights.
import { readFileSync } from 'node:fs';
import { SAMPLE_RATE, biquad, readWav } from './dsp.mjs';

// the phase grid: offsets tried per loop (cycles = 1 / this)
const GRID = 64;
// where in a blend (0..1) the offset is judged, and how long a render is, s
const BLEND_AT = [0.2, 0.35, 0.5, 0.65, 0.8];
const RENDER_S = 0.9;

/**
 * The K-weighting: a 38 Hz high-pass then a +4 dB high shelf at 1.5 kHz (as tools/soundlevels.mjs
 * and the browser audit).
 * @returns {number[][]} the two filters' coefficients
 */
function kFilters() {
  const rate = SAMPLE_RATE;
  const hp = (freq, qual) => {
    const w = 2 * Math.PI * freq / rate, c = Math.cos(w), al = Math.sin(w) / (2 * qual), a0 = 1 + al;
    return [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, -2 * c / a0, (1 - al) / a0];
  };
  const shelf = (freq, qual, gainDb) => {
    const w = 2 * Math.PI * freq / rate, c = Math.cos(w), s = Math.sin(w);
    const amp = 10 ** (gainDb / 40), al = s / (2 * qual), r = 2 * Math.sqrt(amp) * al;
    const a0 = (amp + 1) - (amp - 1) * c + r;
    return [amp * ((amp + 1) + (amp - 1) * c + r) / a0, -2 * amp * ((amp - 1) + (amp + 1) * c) / a0,
      amp * ((amp + 1) + (amp - 1) * c - r) / a0, 2 * ((amp - 1) - (amp + 1) * c) / a0,
      ((amp + 1) - (amp - 1) * c - r) / a0];
  };
  return [hp(38, 0.5), shelf(1500, 0.707, 4)];
}
const FILTERS = kFilters();

/**
 * K-weighted power of a signal (after its first 0.1 s).
 * @param {Float64Array} sig the signal
 * @returns {number} mean square
 */
export function power(sig) {
  const weighted = biquad(biquad(sig, FILTERS[0]), FILTERS[1]);
  let sum = 0;
  const from = Math.round(0.1 * SAMPLE_RATE);
  for (let i = from; i < weighted.length; i++) sum += weighted[i] * weighted[i];
  return sum / (weighted.length - from);
}

/**
 * A loop played at an rpm from a crank phase (what the voice does with its source).
 * @param {{samples: Float64Array, point: number, cycles: number}} loop the loop
 * @param {number} rpm the engine rpm
 * @param {number} offset the loop's phase offset, cycles
 * @returns {Float64Array} the render
 */
export function render(loop, rpm, offset) {
  const length = loop.samples.length, out = new Float64Array(Math.round(RENDER_S * SAMPLE_RATE));
  const rate = rpm / loop.point;
  let pos = (offset % 1) * length / loop.cycles;
  for (let i = 0; i < out.length; i++) {
    const base = Math.floor(pos), frac = pos - base;
    out[i] = loop.samples[base % length] * (1 - frac) + loop.samples[(base + 1) % length] * frac;
    pos += rate;
  }
  return out;
}

/**
 * How far a mix of renders reads from the equal-power sum of its parts, dB (absolute).
 * @param {{sig: Float64Array, gain: number}[]} parts the renders and their gains
 * @returns {number} the miss, dB
 */
function miss(parts) {
  const mix = new Float64Array(parts[0].sig.length);
  let target = 0;
  for (const part of parts) {
    for (let i = 0; i < mix.length; i++) mix[i] += part.sig[i] * part.gain;
    target += part.gain * part.gain * power(part.sig);
  }
  return Math.abs(10 * Math.log10(power(mix) / target));
}

/**
 * Reads one family variant's loops.
 * @param {object} manifest the manifest
 * @param {string} famId family
 * @param {string} varId variant
 * @returns {{on: object[], off: object[]}} the loops by load
 */
export function loadLoops(manifest, famId, varId) {
  const fam = manifest.families[famId], files = fam.variants[varId].files, out = { on: [], off: [] };
  for (const load of ['on', 'off']) {
    files[load].forEach((rel, index) => {
      const samples = readWav(readFileSync(new URL('../../assets/sound/' + rel, import.meta.url)));
      const point = fam.points[index];
      out[load].push({ samples, point, cycles: Math.max(1, Math.round(point * samples.length
        / SAMPLE_RATE / 120)) });
    });
  }
  return out;
}

/**
 * The best offset of a loop to follow the one before it.
 * @param {object} before the previous loop
 * @param {number} beforeOffset its offset
 * @param {object} loop this loop
 * @returns {number} the offset, cycles
 */
function bestAgainst(before, beforeOffset, loop) {
  let best = 0, bestMiss = Infinity;
  for (let step = 0; step < GRID; step++) {
    const offset = step / GRID;
    let total = 0;
    for (const blend of BLEND_AT) {
      const rpm = before.point + blend * (loop.point - before.point);
      total += miss([{ sig: render(before, rpm, beforeOffset), gain: Math.cos(blend * Math.PI / 2) },
        { sig: render(loop, rpm, offset), gain: Math.sin(blend * Math.PI / 2) }]);
    }
    if (total < bestMiss) { bestMiss = total; best = offset; }
  }
  return best;
}

/**
 * The miss of the four loops of a blend between two points at part throttle (on and off of the
 * point before and this point), summed over blends and throttles.
 * @param {object} loops the variant's loops
 * @param {number[][]} offsets the offsets so far [on, off]
 * @param {number} index the point
 * @param {number} offset the off loop's offset under test
 * @returns {number} dB
 */
function fourLoopMiss(loops, offsets, index, offset) {
  let total = 0;
  for (const blend of BLEND_AT) {
    const rpm = loops.on[index - 1].point + blend * (loops.on[index].point - loops.on[index - 1].point);
    const along = [Math.cos(blend * Math.PI / 2), Math.sin(blend * Math.PI / 2)];
    for (const throttle of [0.3, 0.7]) {
      const onGain = Math.sin(throttle * Math.PI / 2), offGain = Math.cos(throttle * Math.PI / 2);
      total += miss([
        { sig: render(loops.on[index - 1], rpm, offsets[0][index - 1]), gain: onGain * along[0] },
        { sig: render(loops.on[index], rpm, offsets[0][index]), gain: onGain * along[1] },
        { sig: render(loops.off[index - 1], rpm, offsets[1][index - 1]), gain: offGain * along[0] },
        { sig: render(loops.off[index], rpm, offset), gain: offGain * along[1] }]);
    }
  }
  return total;
}

/**
 * The best offset of an off loop: it follows the off loop before it and sits against the on loop
 * of its own point at half throttle.
 * @param {object} loops the variant's loops
 * @param {number[][]} offsets the offsets so far [on, off]
 * @param {number} index the point
 * @returns {number} the offset, cycles
 */
function bestOff(loops, offsets, index) {
  const loop = loops.off[index], on = loops.on[index];
  let best = 0, bestMiss = Infinity;
  for (let step = 0; step < GRID; step++) {
    const offset = step / GRID;
    let total = miss([{ sig: render(on, on.point, offsets[0][index]), gain: Math.SQRT1_2 },
      { sig: render(loop, on.point, offset), gain: Math.SQRT1_2 }]);
    if (index > 0) total += fourLoopMiss(loops, offsets, index, offset);
    if (total < bestMiss) { bestMiss = total; best = offset; }
  }
  return best;
}

/**
 * The phases of every family variant.
 * @param {object} manifest assets/sound/manifest.json
 * @returns {Record<string, number[]>} "famVar.load" -> offsets by rpm point, cycles
 */
export function bakePhases(manifest) {
  const table = {};
  for (const [famId, fam] of Object.entries(manifest.families)) {
    for (const varId of Object.keys(fam.variants)) {
      const loops = loadLoops(manifest, famId, varId), offsets = [[], []];
      for (let index = 0; index < fam.points.length; index++) {
        offsets[0].push(index === 0 ? 0
          : bestAgainst(loops.on[index - 1], offsets[0][index - 1], loops.on[index]));
        offsets[1].push(bestOff(loops, offsets, index));
      }
      table[famId + varId + '.on'] = offsets[0].map((v) => +v.toFixed(4));
      table[famId + varId + '.off'] = offsets[1].map((v) => +v.toFixed(4));
    }
  }
  return table;
}
