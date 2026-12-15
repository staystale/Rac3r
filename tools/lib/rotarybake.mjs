// rotarybake.mjs - the ROTARY ENGINE LOOPS of tools/soundbake.mjs (?rotary; owner pick 12-15 "A 1",
// the made-1-rx7-road candidate of tools/scratch/rotary/rotary.mjs, for every rotary engine): one
// seamless loop per load x rpm point, a whole number of output-shaft revolutions long.
// The physics of a Wankel: each rotor fires ONCE per output-shaft revolution, evenly spaced, so
// the pulse rate is rotors x rpm / 60 (two rotors: a four-cylinder's rate; four: an eight's). The
// idle is brappy (weak burns, near-misses, timing wander, an exhaust bark at each firing) and
// smooths out as the rpm climbs. The chain after the pulses is enginebake.mjs's (a pipe comb,
// broad formants beside the dry sound, warm saturation, a gentle compressor).
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, comb, rms, softLimit, noise,
  compress, addScaled } from './dsp.mjs';

// seconds a loop lasts at least; the idle points are long so the idle's irregular firings do not
// repeat in a way the ear catches
const MIN_LOOP_S = 0.36, IDLE_LOOP_S = 1.2;
// the loop's rpm points below which the long idle loop is used (the first two)
const IDLE_POINTS = 2;
// the A1 candidate's firing pulse and chain, as measured to the owner (rotary.mjs)
export const ROTARY_RECIPE = { irregular: 1.0, tau: 0.008, atk: 0.0012, bark: 0.45,
  barkHz: 1500, pipe: 130, comb: 0.28, drive: 2.2, lowPass: 3200,
  formants: [[170, 1.4, 1], [520, 1.5, 1], [1300, 1.2, 0.8], [2600, 1.2, 0.35]] };
// the span of rpm over which the idle irregularity dies away (A1: 850 to 4000 rpm)
const SMOOTH_SPAN_RPM = 3150;

/**
 * The loop's size: a whole number of shaft revolutions.
 * @param {number} rpm the wanted rpm
 * @param {number} point the rpm point's index
 * @returns {{revs: number, length: number, rpm: number}} revolutions, samples, the rpm it is
 */
export function rotaryLoopSize(rpm, point) {
  const revS = 60 / rpm;
  const revs = Math.max(2, Math.ceil((point < IDLE_POINTS ? IDLE_LOOP_S : MIN_LOOP_S) / revS));
  const length = Math.round(revs * revS * SAMPLE_RATE);
  return { revs, length, rpm: 60 * revs * SAMPLE_RATE / length };
}

/**
 * One firing's strength by the idle's irregularity: mostly full, a weak burn now and then, a
 * near-miss on the worst (the brap), a strong one.
 * @param {number} irr the irregularity 0..1 at this rpm
 * @param {() => number} rand the seeded random
 * @returns {number} the strength factor
 */
function firingStrength(irr, rand) {
  let amp = 1 + irr * (rand() * 2 - 1) * 0.35;
  const pick = rand();
  if (pick < 0.16 * irr) amp *= 0.15 + 0.2 * rand();
  else if (pick < 0.34 * irr) amp *= 0.5 + 0.2 * rand();
  else if (pick > 1 - 0.14 * irr) amp *= 1.5;
  return amp * (1 + 0.04 * (rand() * 2 - 1));
}

/**
 * The firing pulses and the exhaust barks of a loop (circular).
 * @param {object} def the family's rotary record (rotors, idle rpm)
 * @param {{revs: number, length: number, rpm: number}} size the loop
 * @param {number} barkK the bark's strength (the overrun's is less)
 * @param {number} irrK the share of the idle irregularity kept
 * @param {() => number} rand the seeded random
 * @returns {{buf: Float64Array, bark: Float64Array}} the pulses and the barks
 */
function pulses(def, size, barkK, irrK, rand) {
  const recipe = ROTARY_RECIPE, count = size.length;
  const buf = new Float64Array(count), bark = new Float64Array(count);
  const firings = def.rotors * size.revs;
  const gap = count / firings, gapS = gap / SAMPLE_RATE;
  const irr = irrK * recipe.irregular
    * Math.max(0, 1 - (size.rpm - def.idle) / SMOOTH_SPAN_RPM) ** 1.5;
  const tau = Math.min(recipe.tau * (1 + 0.6 * irr), 0.9 * gapS);
  const atk = Math.min(recipe.atk, tau * 0.3);
  const span = Math.ceil(tau * 7 * SAMPLE_RATE);
  const barkLevel = barkK * recipe.bark * (0.5 + 0.9 * irr) * (0.5 + 0.5 * Math.min(1, 4000 / size.rpm));
  for (let n = 0; n < firings; n++) {
    const amp = firingStrength(irr, rand);
    const at = n * gap + (rand() * 2 - 1) * (0.1 * irr + 0.01) * gap;
    const first = Math.floor(at), frac = at - first;
    for (let k = 0; k < span; k++) {
      const secs = (k - frac) / SAMPLE_RATE;
      if (secs > 0) buf[(first + k) % count] += amp * (1 - Math.exp(-secs / atk)) * Math.exp(-secs / tau);
    }
    const blen = Math.round(0.005 * SAMPLE_RATE);
    for (let k = 0; k < blen; k++) {
      bark[(first + k) % count] += amp * barkLevel * (rand() * 2 - 1)
        * Math.exp(-k / (0.0012 * SAMPLE_RATE));
    }
  }
  return { buf, bark };
}

/**
 * The chain after the pulses: the pipe comb, broad formants beside the dry sound, the bark's
 * band, high-pass, low-pass, a fixed-scale warm saturation.
 * @param {Float64Array} buf the pulses
 * @param {Float64Array} bark the barks
 * @param {boolean} isOn throttle on (the overrun is muffled and gentler)
 * @returns {Float64Array} the shaped loop
 */
function shape(buf, bark, isOn) {
  const recipe = ROTARY_RECIPE, top = isOn ? recipe.lowPass : 1200;
  const barkBand = circular(bark, (sig) => biquad(sig, biquadCoefs('bp', recipe.barkHz, 0.8)));
  const piped = circular(buf, (sig) => comb(sig, SAMPLE_RATE / recipe.pipe,
    recipe.comb * (isOn ? 1 : 0.7)));
  const mix = circular(piped, (sig) => {
    const out = Float64Array.from(sig, (val) => val * 0.4);
    for (const [freq, qual, gain] of recipe.formants) {
      addScaled(out, biquad(sig, biquadCoefs('bp', freq, qual)), gain * (isOn ? 1.6 : 1.1));
    }
    return out;
  });
  addScaled(mix, barkBand, 0.9);
  const filtered = circular(mix, (sig) => {
    const low = biquad(biquad(sig, biquadCoefs('hp', 105, 0.8)), biquadCoefs('hp', 105, 0.8));
    return biquad(biquad(low, biquadCoefs('lp', top, 0.7)), biquadCoefs('lp', top * 1.3, 0.6));
  });
  const drive = recipe.drive * (isOn ? 1 : 0.7), base = rms(filtered) * 2.2, bias = 0.3;
  const rest = Math.tanh(bias);
  let sum = 0;
  for (let i = 0; i < filtered.length; i++) {
    filtered[i] = Math.tanh(drive * filtered[i] / base + bias) - rest;
    sum += filtered[i];
  }
  for (let i = 0; i < filtered.length; i++) filtered[i] -= sum / filtered.length;
  return filtered;
}

/**
 * One rotary engine loop.
 * @param {object} def the family (rpm points, rotary: rotors and idle rpm)
 * @param {string} famId the family id (seeds the random)
 * @param {'on'|'off'} load the throttle
 * @param {number} point index into the family's rpm points
 * @returns {{samples: Float64Array, rpm: number, revs: number}} the loop and its true rpm
 */
export function buildRotaryLoop(def, famId, load, point) {
  const isOn = load === 'on', recipe = ROTARY_RECIPE;
  const size = rotaryLoopSize(def.rpm[point], point);
  const rand = seededRandom(`${famId}-M-${load}-${point}`);
  const frac = point / (def.rpm.length - 1);
  const { buf, bark } = pulses(def.rotary, size, isOn ? 1 : 0.5, isOn ? 1 : 0.6, rand);
  let sig = shape(buf, bark, isOn);
  if (isOn) {
    const hiss = circular(noise(sig.length, rand), (src) => biquad(src, biquadCoefs('bp', 700, 0.8)));
    addScaled(sig, hiss, rms(sig) * 0.06 * (0.4 + 0.9 * frac) / Math.max(1e-9, rms(hiss)));
  }
  const top = isOn ? recipe.lowPass : 1200;
  sig = circular(sig, (src) => biquad(biquad(src, biquadCoefs('hp', 100, 0.8)),
    biquadCoefs('lp', top * 1.1, 0.7)));
  const thresh = rms(sig) * 1.1;
  sig = circular(sig, (src) => compress(src, thresh, 3.5, 0.003, 0.05));
  // levels as the other families' (M variant): louder with the revs, the overrun well under
  const target = isOn ? 0.19 + 0.07 * frac : 0.1 + 0.05 * frac;
  const scale = target / Math.max(1e-9, rms(sig));
  for (let i = 0; i < sig.length; i++) sig[i] *= scale;
  softLimit(sig);
  return { samples: sig, rpm: size.rpm, revs: size.revs };
}
