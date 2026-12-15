// enginebake.mjs - the ENGINE LOOPS of tools/soundbake.mjs: one seamless loop (a whole number of
// engine cycles, 2 revs each) per family x variant x load x rpm point. Pure DSP, seeded.
// ROUND 2 (owner: "a bit weak and high-pitched, whining noises ... more meaty, less irritating"):
//   firing pulses LONG and soft (8-15 ms, a soft attack) so the energy sits low; each cylinder a
//   fixed strength of its own (the half-order lump of a real engine) over a small random jitter;
//   per bank a comb filter of a LONG pipe with little feedback (no metallic ring); broad low
//   formants (body ~120-200 Hz, ~350-550 Hz, Q 1-2); a gentle low-pass; warm asymmetric
//   saturation AFTER the formants (harmonics in 150-800 Hz suggest the bass a phone speaker
//   cannot play); a gentle compressor. ON load brighter with a little intake noise; OFF muffled
//   with a sparse soft crackle.
import { buildRotaryLoop } from './rotarybake.mjs';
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
  // INLINE-6 / V6 / FLAT-6: six firings 120 degrees apart, the smoothest: short pulses (a silky
  // overlap), a longer pipe and the formants raised for a creamier rasp than the four's
  six: { label: 'SIX', rpm: [850, 1800, 3200, 5000, 7000, 9500],
    banks: [[0, 120, 240, 360, 480, 600]], tau: 0.007, atk: 0.0012, pipes: [150], clatter: 0,
    formants: [[170, 1.4, 1], [520, 1.4, 1], [1150, 1.1, 0.6]] },
  // V10: two banks of five (72 degrees between firings), short hard pulses, two short pipes and
  // bright formants: a high, hard-edged wail, more urgent than the V8
  ten: { label: 'V10', rpm: [900, 2200, 4200, 6500, 9000, 12000],
    banks: [[0, 144, 288, 432, 576], [72, 216, 360, 504, 648]], tau: 0.0055, atk: 0.0008,
    pipes: [95, 108], clatter: 0,
    formants: [[190, 1.4, 1], [600, 1.6, 1], [1400, 1.2, 0.8]] },
  // INLINE-5: five firings 144 degrees apart, a little uneven (the cylinders' exhaust runs differ:
  // the warble), pipe lengths unequal
  five: { label: 'INLINE-5', topBoostDb: 7.5, rpm: [800, 1600, 2800, 4200, 5400, 6600],
    banks: [[0, 138, 292, 430, 584]], tau: 0.009, atk: 0.0015, pipes: [135], clatter: 0,
    formants: [[160, 1.4, 1], [450, 1.4, 1], [980, 1.1, 0.5]] },
  // THREE: three firings 240 degrees apart, long soft pulses that barely part (the lumpy thrum)
  three: { label: 'THREE', rpm: [800, 1600, 2800, 4200, 5800, 8500],
    banks: [[0, 240, 480]], tau: 0.016, atk: 0.0025, pipes: [160], clatter: 0,
    formants: [[140, 1.3, 1], [400, 1.4, 0.9], [850, 1.1, 0.4]] },
  // TWIN (a four-stroke twin: the 2CV's boxer, the 126's inline): two firings 360 degrees apart,
  // one a revolution, a light putt-putt with a buzzy upper formant
  twin: { label: 'TWIN', rpm: [800, 1400, 2200, 3200, 4500, 6500],
    banks: [[0, 360]], tau: 0.011, atk: 0.0015, pipes: [150], clatter: 0,
    formants: [[190, 1.3, 1], [520, 1.5, 1], [1250, 1.3, 0.8]] },
  // TWO-STROKE TWIN (the Trabant): each cylinder fires every revolution, so four firings in two
  // revs (the pulse rate of a four) but very short, a ring-ding buzz with little body
  twostroke: { label: 'TWO-STROKE TWIN', rpm: [800, 1400, 2200, 3200, 4000, 5000],
    banks: [[0, 180, 360, 540]], tau: 0.0045, atk: 0.0006, pipes: [120], clatter: 0.1,
    formants: [[240, 1.4, 0.8], [700, 1.6, 1], [1600, 1.3, 1]] },
  // ELECTRIC: no combustion, a motor whine (see buildEvLoop); the rpm is the motor's
  ev: { label: 'ELECTRIC', rpm: [800, 3000, 6000, 9500, 13000, 16600], banks: [], ev: true },
  // ROTARY (rotarybake.mjs; owner pick 12-15): a rotor fires once a shaft turn, so the pulse rate
  // is rotors x rpm / 60; the M variant only (no meatier one). Points: the car's idle to its limit
  rotary2: { label: 'ROTARY 2-ROTOR', rpm: [850, 1700, 3000, 4500, 6000, 7500], banks: [],
    rotary: { rotors: 2, idle: 850 }, onlyVariant: 'M' },
  rotary4: { label: 'ROTARY 4-ROTOR', rpm: [2500, 4000, 5500, 7000, 8300, 9500], banks: [],
    rotary: { rotors: 4, idle: 2500 }, onlyVariant: 'M' },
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
 * A family's gain at the top of its range, dB (sound polish pass: the inline-5 measured -0.2 dB at
 * 85% revs against +5.6 for the i4, K-weighted, though its cruise matched). It ramps from 0.4 of
 * its range to 0.85 of it, the cruise untouched; 7.5 dB at the top measured +5 dB at 85% revs (the
 * loops crossfade and the compressor take a share).
 * @param {object} def the family
 * @param {number} frac the rpm point 0..1
 * @returns {number} the extra gain, dB
 */
function topBoostDb(def, frac) {
  if (!def.topBoostDb) return 0;
  return def.topBoostDb * Math.max(0, Math.min(1, (frac - 0.4) / 0.45));
}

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

// an electric motor's whirr: its orders of the motor's turning [order, weight] (the main one is
// order 4, an octave under the first version's 8), the depth of the slow beat at the shaft's turning,
// the rotor's low band of noise (Hz, share of the tone's level) and the loop's top (Hz)
const EV_ORDERS = [[2, 0.55], [4, 1], [6, 0.35], [8, 0.1]];
const EV_BEAT = 0.28;
const EV_ROTOR_HZ = 200, EV_ROTOR_SHARE = 0.35;
const EV_TOP_HZ = 1500;

/**
 * An electric motor's loop: a few low orders of the motor's turning (a whole number of cycles in
 * the loop, so it is seamless; the game's playbackRate raises the whirr with the rpm), a deep slow
 * beat at the shaft's turning, a soft low band of rotor noise riding the same beat, and a faint
 * band of inverter noise. Lifting off (the 'off' load) is the quiet
 * regen: the lowest orders only, well under the throttle.
 * @param {string} famId the family (ev)
 * @param {string} varId M or X (X: a fuller low order)
 * @param {'on'|'off'} load the throttle
 * @param {number} point index into the family's rpm points
 * @returns {{samples: Float64Array, rpm: number, cycles: number}} the loop and its true rpm
 */
function buildEvLoop(famId, varId, load, point) {
  const def = FAMILIES[famId], variant = VARIANTS[varId], isOn = load === 'on';
  const size = loopSize(def.rpm[point]);
  const rand = seededRandom(`${famId}-${varId}-${load}-${point}`);
  const frac = point / (def.rpm.length - 1);
  const revs = size.cycles * 2;
  const sig = new Float64Array(size.length);
  EV_ORDERS.forEach(([order, weight], idx) => {
    if (!isOn && order > 8) return;
    const phase = rand() * 2 * Math.PI;
    const gain = weight * (idx === 0 ? variant.bodyK : 1);
    for (let i = 0; i < sig.length; i++) {
      const turn = i / sig.length;
      const beat = 1 + EV_BEAT * Math.sin(2 * Math.PI * revs * turn);
      sig[i] += gain * beat * Math.sin(2 * Math.PI * revs * order * turn + phase);
    }
  });
  const rotor = circular(noise(sig.length, rand), (src) => biquad(src,
    biquadCoefs('bp', EV_ROTOR_HZ, 0.7)));
  for (let i = 0; i < rotor.length; i++) {
    rotor[i] *= 1 + Math.sin(2 * Math.PI * revs * 3 * i / rotor.length);
  }
  addScaled(sig, rotor, rms(sig) * EV_ROTOR_SHARE / Math.max(1e-9, rms(rotor)));
  const hum = circular(noise(sig.length, rand), (src) => biquad(src, biquadCoefs('bp', 1400, 0.8)));
  addScaled(sig, hum, rms(sig) * 0.03 / Math.max(1e-9, rms(hum)));
  const shaped = circular(sig, (src) => biquad(biquad(src, biquadCoefs('hp', 100, 0.8)),
    biquadCoefs('lp', EV_TOP_HZ, 0.7)));
  // (3 dB under the first version: 0.13 + 0.05 x frac and 0.04 + 0.02 x frac, x 0.708)
  const target = (isOn ? 0.092 + 0.035 * frac : 0.028 + 0.014 * frac) * variant.level;
  const scale = target / Math.max(1e-9, rms(shaped));
  for (let i = 0; i < shaped.length; i++) shaped[i] *= scale;
  softLimit(shaped);
  return { samples: shaped, rpm: size.rpm, cycles: size.cycles };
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
  if (def.ev) return buildEvLoop(famId, varId, load, point);
  if (def.rotary) return buildRotaryLoop(def, famId, load, point);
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
  const target = (isOn ? 0.19 + 0.07 * frac : 0.1 + 0.05 * frac) * variant.level
    * 10 ** (topBoostDb(def, frac) / 20);
  const scale = target / Math.max(1e-9, rms(sig));
  for (let i = 0; i < sig.length; i++) sig[i] *= scale;
  softLimit(sig);
  return { samples: sig, rpm: size.rpm, cycles: size.cycles };
}
