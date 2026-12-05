// enginebake.mjs - the ENGINE LOOPS of tools/soundbake.mjs: one seamless loop (a whole number of
// engine cycles, 2 revs each) per family x variant x load x rpm point. Pure DSP, seeded.
// ROUND 2 (owner: "a bit weak and high-pitched, whining noises ... more meaty, less irritating"):
//   firing pulses LONG and soft (8-15 ms, a soft attack) so the energy sits low; each cylinder a
//   fixed strength of its own (the half-order lump of a real engine) over a small random jitter;
//   per bank a comb filter of a LONG pipe with little feedback (no metallic ring); broad low
//   formants (body ~120-200 Hz, ~350-550 Hz, Q 1-2); a gentle low-pass; warm asymmetric
//   saturation AFTER the formants (harmonics in 150-800 Hz suggest the bass a phone speaker
//   cannot play); a gentle compressor. ON load brighter with a little intake noise; OFF muffled
//   with a sparse soft crackle. The round-1 'B' files (assets/sound/engine/*-B-*) are frozen.
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, comb, addScaled, saturateWarm,
  rms, softLimit, noise, compress } from './dsp.mjs';

// seconds a loop lasts at least
const MIN_LOOP_S = 0.36;

// FAMILIES: rpm points (idle..redline), the firing angles of each bank (degrees over 720), the
// pulse's decay (s) and attack (s), each bank's pipe resonance (Hz; long pipes, low), formants
// [Hz, Q, weight], the clatter of a diesel's knock (0..1)
export const FAMILIES = {
  i4: { label: 'INLINE-4', rpm: [800, 1600, 2800, 4200, 5800, 7500],
    banks: [[0, 180, 360, 540]], tau: 0.010, atk: 0.0018, pipes: [140], clatter: 0,
    formants: [[150, 1.4, 1], [420, 1.4, 0.9], [900, 1.1, 0.4]] },
  // CROSS-PLANE V8: each bank fires unevenly (90, 180, 270, 180 / 180, 90, 180, 270 degrees:
  // the lumpy burble), the two banks together evenly; two pipes of different length
  v8: { label: 'V8 CROSS-PLANE', rpm: [650, 1300, 2400, 3700, 5000, 6500],
    banks: [[0, 90, 270, 540], [180, 360, 450, 630]], tau: 0.012, atk: 0.002,
    pipes: [105, 122], clatter: 0,
    formants: [[120, 1.3, 1], [360, 1.4, 0.9], [800, 1.1, 0.4]] },
  diesel: { label: 'DIESEL', rpm: [700, 1100, 1800, 2600, 3500, 4500],
    banks: [[0, 180, 360, 540]], tau: 0.008, atk: 0.001, pipes: [165], clatter: 0.45,
    formants: [[180, 1.4, 1], [500, 1.5, 0.9], [1000, 1.2, 0.5]] },
};

// VARIANTS: M 'R2 meaty', X 'R2 meatier' (more saturation, more low body). jitter: timing +-,
// strength: random strength +-, spread: each cylinder's fixed strength +-, drive and bias: the
// warm saturation, lowPass: the ON load's top (Hz), comb: pipe feedback, formK: formants'
// frequency scale, bodyK: the first formant's extra weight, ratio: compressor, level: loudness,
// hiss: intake noise
export const VARIANTS = {
  M: { label: 'R2 meaty', jitter: 0.02, strength: 0.04, spread: 0.06, drive: 2.2, bias: 0.25,
    lowPass: 2800, comb: 0.28, formK: 1.0, bodyK: 1.0, ratio: 3, level: 1.0, hiss: 0.06 },
  X: { label: 'R2 meatier', jitter: 0.02, strength: 0.04, spread: 0.1, drive: 3.6, bias: 0.35,
    lowPass: 2500, comb: 0.3, formK: 0.92, bodyK: 1.5, ratio: 4, level: 1.1, hiss: 0.05 },
};

/**
 * The loop's size: a whole number of engine cycles near MIN_LOOP_S.
 * @param {number} rpm the wanted rpm
 * @returns {{cycles: number, length: number, rpm: number}} cycles, samples, the rpm it really is
 */
export function loopSize(rpm) {
  const cycleS = 120 / rpm;
  const cycles = Math.max(2, Math.ceil(MIN_LOOP_S / cycleS));
  const length = Math.round(cycles * cycleS * SAMPLE_RATE);
  return { cycles, length, rpm: 120 * cycles * SAMPLE_RATE / length };
}

/**
 * One firing pulse added into a loop (circular), at a fractional sample.
 * @param {Float64Array} buf the loop (changed)
 * @param {number} at where it starts, samples (fractional)
 * @param {number} amp strength
 * @param {number} tau decay, s
 * @param {number} atk attack, s
 */
function addPulse(buf, at, amp, tau, atk) {
  const first = Math.floor(at), frac = at - first;
  const span = Math.ceil(tau * 7 * SAMPLE_RATE);
  for (let k = 0; k < span; k++) {
    const secs = (k - frac) / SAMPLE_RATE;
    if (secs <= 0) continue;
    buf[(first + k) % buf.length] += amp * (1 - Math.exp(-secs / atk)) * Math.exp(-secs / tau);
  }
}

/**
 * A diesel's knock: a short noise burst at a firing.
 * @param {Float64Array} buf the clatter loop (changed)
 * @param {number} at the firing, samples
 * @param {number} amp strength
 * @param {() => number} rand the seeded random
 */
function addClatter(buf, at, amp, rand) {
  const first = Math.floor(at), span = Math.round(0.004 * SAMPLE_RATE);
  for (let k = 0; k < span; k++) {
    buf[(first + k) % buf.length] += amp * (rand() * 2 - 1) * Math.exp(-k / (0.0011 * SAMPLE_RATE));
  }
}

/**
 * Each cylinder's fixed strength for an engine (the same every cycle and every rpm point).
 * @param {string} famId the family
 * @param {object} variant the variant
 * @returns {number[]} one strength per cylinder, in bank order
 */
function cylinderStrengths(famId, variant) {
  const rand = seededRandom('cyl-' + famId);
  return FAMILIES[famId].banks.flat().map(() => 1 + (rand() * 2 - 1) * variant.spread);
}

/**
 * A bank's pulse train over the loop, each firing jittered.
 * @param {object} def the family
 * @param {object} variant the variant
 * @param {{angles: number[], first: number, strengths: number[]}} bank the bank's firing angles,
 * its first cylinder's index and every cylinder's fixed strength
 * @param {{cycles: number, length: number}} size the loop
 * @param {() => number} rand the seeded random
 * @returns {Float64Array} the pulses
 */
function pulseTrain(def, variant, bank, size, rand) {
  const buf = new Float64Array(size.length);
  const cylinders = bank.strengths.length;
  const gap = size.length / (size.cycles * cylinders);
  // a pulse never longer than its firing gap, or it smears into a hum
  const tau = Math.min(def.tau, 0.9 * gap / SAMPLE_RATE);
  const clatter = new Float64Array(size.length);
  for (let cycle = 0; cycle < size.cycles; cycle++) {
    bank.angles.forEach((angle, idx) => {
      const nominal = (cycle * 720 + angle) / (720 * size.cycles) * size.length;
      const at = nominal + (rand() * 2 - 1) * variant.jitter * gap;
      const amp = bank.strengths[bank.first + idx] * (1 + (rand() * 2 - 1) * variant.strength);
      addPulse(buf, at, amp, tau, def.atk);
      if (def.clatter) addClatter(clatter, at, amp * def.clatter, rand);
    });
  }
  const knock = circular(clatter, (sig) => biquad(biquad(sig, biquadCoefs('bp', 1800, 0.7)),
    biquadCoefs('lp', 2400, 0.7)));
  addScaled(buf, knock, 1);
  return buf;
}

/**
 * The linear chain after the pipes: broad low formants in parallel with the dry sound, the
 * high-pass (below what matters) and the low-pass (the load's brightness).
 * @param {object} def the family
 * @param {object} variant the variant
 * @param {boolean} isOn throttle on
 * @returns {(sig: Float64Array) => Float64Array} the chain
 */
function formantChain(def, variant, isOn) {
  const top = isOn ? variant.lowPass : 1200;
  return (sig) => {
    const mix = Float64Array.from(sig, (val) => val * 0.4);
    def.formants.forEach(([freq, qual, gain], idx) => {
      const band = biquad(sig, biquadCoefs('bp', freq * variant.formK, qual));
      addScaled(mix, band, gain * (idx === 0 ? variant.bodyK : 1) * (isOn ? 1.6 : 1.1));
    });
    const low = biquad(biquad(mix, biquadCoefs('hp', 105, 0.8)), biquadCoefs('hp', 105, 0.8));
    const out = biquad(low, biquadCoefs('lp', top, 0.7));
    return biquad(out, biquadCoefs('lp', top * 1.3, 0.6));
  };
}

/**
 * ON load: a little low-band intake noise, more with the revs.
 * @param {Float64Array} sig the engine (changed)
 * @param {object} variant the variant
 * @param {number} frac the rpm point 0..1
 * @param {() => number} rand the seeded random
 */
function addIntake(sig, variant, frac, rand) {
  const hiss = circular(noise(sig.length, rand), (src) => biquad(src, biquadCoefs('bp', 600, 0.8)));
  const level = rms(sig) * variant.hiss * (0.4 + 0.9 * frac) / Math.max(1e-9, rms(hiss));
  addScaled(sig, hiss, level);
}

/**
 * OFF load: a sparse, soft crackle, more of it at higher revs.
 * @param {Float64Array} sig the engine (changed)
 * @param {number} frac the rpm point 0..1
 * @param {() => number} rand the seeded random
 */
function addCrackle(sig, frac, rand) {
  const count = frac < 0.2 ? (rand() < 0.4 ? 1 : 0) : 1 + Math.floor(rand() * (1 + 3 * frac));
  const base = rms(sig);
  const clicks = new Float64Array(sig.length);
  for (let n = 0; n < count; n++) {
    addClatter(clicks, rand() * sig.length, base * (1.4 + rand()), rand);
  }
  addScaled(sig, circular(clicks, (src) => biquad(src, biquadCoefs('bp', 700, 0.8))), 1);
}

/**
 * One engine loop.
 * @param {string} famId i4, v8 or diesel
 * @param {string} varId M or X
 * @param {'on'|'off'} load the throttle
 * @param {number} point index into the family's rpm points
 * @returns {{samples: Float64Array, rpm: number, cycles: number}} the loop and its true rpm
 */
export function buildEngineLoop(famId, varId, load, point) {
  const def = FAMILIES[famId], variant = VARIANTS[varId], isOn = load === 'on';
  const size = loopSize(def.rpm[point]);
  const rand = seededRandom(`${famId}-${varId}-${load}-${point}`);
  const frac = point / (def.rpm.length - 1);
  const strengths = cylinderStrengths(famId, variant);
  const total = new Float64Array(size.length);
  let first = 0;
  def.banks.forEach((angles, idx) => {
    const train = pulseTrain(def, variant, { angles, first, strengths }, size, rand);
    first += angles.length;
    const gain = variant.comb * (isOn ? 1 : 0.7);
    addScaled(total, circular(train, (sig) => comb(sig, SAMPLE_RATE / def.pipes[idx], gain)),
      idx ? 0.9 : 1);
  });
  let sig = circular(total, formantChain(def, variant, isOn));
  // WARM saturation after the formants, then its DC and the harmonics above the top removed
  saturateWarm(sig, variant.drive * (isOn ? 1 : 0.7), variant.bias);
  if (isOn) addIntake(sig, variant, frac, rand); else addCrackle(sig, frac, rand);
  const top = isOn ? variant.lowPass : 1200;
  sig = circular(sig, (src) => biquad(biquad(src, biquadCoefs('hp', 100, 0.8)),
    biquadCoefs('lp', top * 1.1, 0.7)));
  const thresh = rms(sig) * 1.1;
  sig = circular(sig, (src) => compress(src, thresh, variant.ratio, 0.003, 0.05));
  // levels: louder with the revs, the overrun well under the throttle
  const target = (isOn ? 0.19 + 0.07 * frac : 0.1 + 0.05 * frac) * variant.level;
  const scale = target / Math.max(1e-9, rms(sig));
  for (let i = 0; i < sig.length; i++) sig[i] *= scale;
  softLimit(sig);
  return { samples: sig, rpm: size.rpm, cycles: size.cycles };
}
