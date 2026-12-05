// enginebake.mjs - the ENGINE LOOPS of tools/soundbake.mjs: one seamless loop (a whole number of
// engine cycles, 2 revs each) per family x variant x load x rpm point. Pure DSP, seeded.
//   firing pulses (a sharp attack, a few ms of decay) at the family's firing angles over the
//   720-degree cycle, each with timing and strength jitter (that is what makes it mechanical);
//   per bank a comb filter (the pipe's resonance); a few resonant formants; saturation; ON
//   load brighter with intake noise, OFF load muffled with a sparse crackle.
// PHONE SPEAKERS play little under ~250 Hz: the pulses' harmonics carry the engine through the
// 250-4000 Hz band; a high-pass at 110 Hz and low-passes keep nothing harsh over ~6 kHz.
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, comb, addScaled, saturate,
  rms, softLimit, noise } from './dsp.mjs';

// seconds a loop lasts at least
const MIN_LOOP_S = 0.36;

// FAMILIES: rpm points (idle..redline), the firing angles of each bank (degrees over 720), the
// pulse's decay (s) and attack (s), each bank's pipe resonance (Hz), formants [Hz, Q, weight],
// the clatter of a diesel's knock (0..1)
export const FAMILIES = {
  i4: { label: 'INLINE-4', rpm: [800, 1600, 2800, 4200, 5800, 7500],
    banks: [[0, 180, 360, 540]], tau: 0.0028, atk: 0.0004, pipes: [260], clatter: 0,
    formants: [[420, 3, 1], [1100, 4, 0.8], [2300, 5, 0.5]] },
  // CROSS-PLANE V8: each bank fires unevenly (90, 180, 270, 180 / 180, 90, 180, 270 degrees:
  // the lumpy burble), the two banks together evenly; two pipes of different length
  v8: { label: 'V8 CROSS-PLANE', rpm: [650, 1300, 2400, 3700, 5000, 6500],
    banks: [[0, 90, 270, 540], [180, 360, 450, 630]], tau: 0.0033, atk: 0.0005,
    pipes: [200, 232], clatter: 0,
    formants: [[300, 2.5, 1], [800, 3, 0.9], [1700, 4, 0.6], [2800, 5, 0.35]] },
  diesel: { label: 'DIESEL', rpm: [700, 1100, 1800, 2600, 3500, 4500],
    banks: [[0, 180, 360, 540]], tau: 0.0016, atk: 0.00015, pipes: [300], clatter: 0.9,
    formants: [[350, 2, 1], [900, 3, 0.7], [1900, 3, 0.5]] },
};

// VARIANTS: A mellow, B sporty, C raw. jitter: timing +-, strength: +-, drive: saturation,
// lowPass: the ON load's top (Hz), comb: pipe feedback, tauK: pulse length scale, formK: formants'
// frequency scale, qualK: their Q scale, hiss: intake noise level
export const VARIANTS = {
  A: { label: 'mellow', jitter: 0.015, strength: 0.08, drive: 1.0, lowPass: 3000, comb: 0.4,
    tauK: 1.3, formK: 0.85, qualK: 0.9, hiss: 0.1 },
  B: { label: 'sporty', jitter: 0.02, strength: 0.1, drive: 1.6, lowPass: 4200, comb: 0.55,
    tauK: 1.0, formK: 1.0, qualK: 1.0, hiss: 0.16 },
  C: { label: 'raw', jitter: 0.03, strength: 0.12, drive: 3.0, lowPass: 5000, comb: 0.65,
    tauK: 0.7, formK: 1.15, qualK: 1.3, hiss: 0.22 },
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
  const span = Math.ceil(tau * 9 * SAMPLE_RATE);
  for (let k = 0; k < span; k++) {
    const secs = (k - frac) / SAMPLE_RATE;
    if (secs <= 0) continue;
    const value = amp * (1 - Math.exp(-secs / atk)) * Math.exp(-secs / tau);
    buf[(first + k) % buf.length] += value;
  }
}

/**
 * A bank's pulse train over the loop, each firing jittered.
 * @param {object} def the family
 * @param {object} variant the variant
 * @param {number[]} angles the bank's firing angles
 * @param {{cycles: number, length: number}} size the loop
 * @param {() => number} rand the seeded random
 * @returns {Float64Array} the pulses
 */
function pulseTrain(def, variant, angles, size, rand) {
  const buf = new Float64Array(size.length);
  const cylinders = def.banks.reduce((sum, bank) => sum + bank.length, 0);
  const gap = size.length / (size.cycles * cylinders);
  const clatter = new Float64Array(size.length);
  for (let cycle = 0; cycle < size.cycles; cycle++) {
    for (const angle of angles) {
      const nominal = (cycle * 720 + angle) / (720 * size.cycles) * size.length;
      const at = nominal + (rand() * 2 - 1) * variant.jitter * gap;
      const amp = 1 + (rand() * 2 - 1) * variant.strength;
      addPulse(buf, at, amp, def.tau * variant.tauK, def.atk);
      if (def.clatter) addClatter(clatter, at, amp * def.clatter, rand);
    }
  }
  addScaled(buf, circular(clatter, (sig) => biquad(sig, biquadCoefs('bp', 2600, 0.8))), 1);
  return buf;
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
 * The linear chain after the pipes: formants in parallel with the dry sound, the high-pass and
 * the low-passes (the load's brightness).
 * @param {object} def the family
 * @param {object} variant the variant
 * @param {boolean} isOn throttle on
 * @returns {(sig: Float64Array) => Float64Array} the chain
 */
function formantChain(def, variant, isOn) {
  const weight = isOn ? 1 : 0.6;
  const top = isOn ? variant.lowPass : 1400;
  return (sig) => {
    const mix = Float64Array.from(sig, (val) => val * 0.5);
    for (const [freq, qual, gain] of def.formants) {
      const band = biquad(sig, biquadCoefs('bp', freq * variant.formK, qual * variant.qualK));
      addScaled(mix, band, gain * weight * 1.6);
    }
    let out = biquad(biquad(mix, biquadCoefs('hp', 110, 0.7)), biquadCoefs('hp', 110, 0.7));
    out = biquad(out, biquadCoefs('lp', top, 0.7));
    return biquad(out, biquadCoefs('lp', top * 1.2, 0.6));
  };
}

/**
 * ON load: a little filtered intake noise, more with the revs.
 * @param {Float64Array} sig the engine (changed)
 * @param {object} variant the variant
 * @param {number} frac the rpm point 0..1
 * @param {() => number} rand the seeded random
 */
function addIntake(sig, variant, frac, rand) {
  const hiss = circular(noise(sig.length, rand), (src) => biquad(src, biquadCoefs('bp', 1000, 0.9)));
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
    addClatter(clicks, rand() * sig.length, base * (1.8 + rand()), rand);
  }
  addScaled(sig, circular(clicks, (src) => biquad(src, biquadCoefs('bp', 1500, 0.8))), 1);
}

/**
 * One engine loop.
 * @param {string} famId i4, v8 or diesel
 * @param {string} varId A, B or C
 * @param {'on'|'off'} load the throttle
 * @param {number} point index into the family's rpm points
 * @returns {{samples: Float64Array, rpm: number, cycles: number}} the loop and its true rpm
 */
export function buildEngineLoop(famId, varId, load, point) {
  const def = FAMILIES[famId], variant = VARIANTS[varId], isOn = load === 'on';
  const size = loopSize(def.rpm[point]);
  const rand = seededRandom(`${famId}-${varId}-${load}-${point}`);
  const frac = point / (def.rpm.length - 1);
  const total = new Float64Array(size.length);
  def.banks.forEach((angles, bank) => {
    const train = pulseTrain(def, variant, angles, size, rand);
    const delay = SAMPLE_RATE / def.pipes[bank];
    const gain = variant.comb * (isOn ? 1 : 0.7);
    addScaled(total, circular(train, (sig) => comb(sig, delay, gain)), bank ? 0.9 : 1);
  });
  let sig = circular(total, formantChain(def, variant, isOn));
  saturate(sig, variant.drive * (isOn ? 1 : 0.7));
  if (isOn) addIntake(sig, variant, frac, rand); else addCrackle(sig, frac, rand);
  sig = circular(sig, (src) => biquad(src, biquadCoefs('lp', isOn ? 5200 : 2200, 0.7)));
  // levels: louder with the revs, the overrun well under the throttle
  const target = (isOn ? 0.15 + 0.07 * frac : 0.08 + 0.04 * frac);
  const scale = target / Math.max(1e-9, rms(sig));
  for (let i = 0; i < sig.length; i++) sig[i] *= scale;
  softLimit(sig);
  return { samples: sig, rpm: size.rpm, cycles: size.cycles };
}
