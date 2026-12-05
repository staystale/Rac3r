// oneshots.mjs - the ONE-SHOTS and the TURBO loop of tools/soundbake.mjs, ROUND 2 (owner: "the pops
// should be like poof, like bangs and actual pops; the gear changes like chains or mechanical
// clunking, like a reload sound, not just a click"). Each sound is LAYERED:
//   POPS    a low BANG body (low-passed noise + a downward thump 120 -> 50 Hz), a "poof" of air
//           (band-passed noise), a little crackle tail; warmly saturated; sets of 1-4 pops
//   GEAR    a brief grind of the gear teeth (noise at a sliding tooth rate) ending in a small
//           metal tick
//   BLOW-OFF a soft breathy "pssh" (three noise bands, the highest dying first), no tone
//   TURBO   a narrow band of filtered noise, a "whoosh-whistle" (pitched by playbackRate)
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, addScaled, noise, rms,
  softLimit, saturateWarm } from './dsp.mjs';

const toSamples = (secs) => Math.round(secs * SAMPLE_RATE);

/**
 * Noise through a high-pass and a low-pass.
 * @param {Float64Array} src noise
 * @param {number} low high-pass corner, Hz (0: none)
 * @param {number} high low-pass corner, Hz
 * @returns {Float64Array} the band
 */
function band(src, low, high) {
  let out = biquad(biquad(src, biquadCoefs('lp', high, 0.7)), biquadCoefs('lp', high, 0.7));
  if (low > 0) out = biquad(biquad(out, biquadCoefs('hp', low, 0.7)), biquadCoefs('hp', low, 0.7));
  return out;
}

/**
 * Adds a noise burst (band-limited, attack then exponential decay) into a buffer.
 * @param {Float64Array} buf the buffer (changed)
 * @param {number} start first sample
 * @param {{low: number, high: number, attackS: number, decayS: number, amp: number}} spec the burst
 * @param {() => number} rand the seeded random
 */
function addBurst(buf, start, spec, rand) {
  const span = Math.min(buf.length - start, toSamples(spec.decayS * 6 + spec.attackS));
  if (span <= 0) return;
  const shaped = band(noise(span, rand), spec.low, spec.high);
  for (let k = 0; k < span; k++) {
    const secs = k / SAMPLE_RATE;
    const env = (1 - Math.exp(-secs / spec.attackS)) * Math.exp(-secs / spec.decayS);
    buf[start + k] += spec.amp * shaped[k] * env * 4;
  }
}

/**
 * Adds a damped sine (a metal partial or a body thump) into a buffer.
 * @param {Float64Array} buf the buffer (changed)
 * @param {number} start first sample
 * @param {number} freq Hz
 * @param {number} decayS decay time constant, s
 * @param {number} amp strength
 */
function addPartial(buf, start, freq, decayS, amp) {
  const span = Math.min(buf.length - start, toSamples(decayS * 6));
  for (let k = 0; k < span; k++) {
    const secs = k / SAMPLE_RATE;
    buf[start + k] += amp * (1 - Math.exp(-secs / 0.0004)) * Math.exp(-secs / decayS)
      * Math.sin(2 * Math.PI * freq * secs);
  }
}

/**
 * Adds a pitch-falling thump (a sine sweeping down) into a buffer.
 * @param {Float64Array} buf the buffer (changed)
 * @param {number} start first sample
 * @param {number} fromHz where the pitch starts
 * @param {number} toHz where it settles
 * @param {number} amp strength
 */
function addSweep(buf, start, fromHz, toHz, amp) {
  const span = Math.min(buf.length - start, toSamples(0.2));
  let phase = 0;
  for (let k = 0; k < span; k++) {
    const secs = k / SAMPLE_RATE;
    phase += 2 * Math.PI * (toHz + (fromHz - toHz) * Math.exp(-secs / 0.02)) / SAMPLE_RATE;
    buf[start + k] += amp * (1 - Math.exp(-secs / 0.001)) * Math.exp(-secs / 0.05) * Math.sin(phase);
  }
}

/**
 * Scales a one-shot to a peak and fades its end.
 * @param {Float64Array} sig the sound (changed)
 * @param {number} peak the peak level, 0..1
 * @returns {Float64Array} the sound
 */
function finish(sig, peak) {
  let top = 1e-9;
  for (const val of sig) top = Math.max(top, Math.abs(val));
  const fade = toSamples(0.015);
  for (let i = 0; i < sig.length; i++) {
    sig[i] *= peak / top * Math.min(1, (sig.length - 1 - i) / fade);
  }
  softLimit(sig);
  return sig;
}

/**
 * One pop: a bang body, a thump, a poof of air and a crackle tail.
 * @param {Float64Array} buf the set (changed)
 * @param {number} start first sample
 * @param {number} size 0.4 small .. 1 big
 * @param {() => number} rand the seeded random
 */
function addPop(buf, start, size, rand) {
  addBurst(buf, start, { low: 0, high: 300 + 300 * size, attackS: 0.0015, decayS: 0.04 + 0.05 * size,
    amp: size * 1.2 }, rand);
  addSweep(buf, start, 120, 50, size * 1.1);
  addBurst(buf, start, { low: 400, high: 1500, attackS: 0.012, decayS: 0.05 + 0.04 * size,
    amp: size * 0.55 }, rand);
  const ticks = 2 + Math.floor(rand() * 5);
  for (let n = 0; n < ticks; n++) {
    const at = start + toSamples(0.04 + rand() * 0.16);
    addBurst(buf, at, { low: 500, high: 1800, attackS: 0.0003, decayS: 0.0012, amp: 0.08 * size }, rand);
  }
}

/**
 * A pop set: 1-4 pops at uneven gaps (60-250 ms), varying size, warmly saturated.
 * @param {number} variant 0..3 (pops in the set = variant + 1)
 * @returns {Float64Array} the sound
 */
export function popSet(variant) {
  const rand = seededRandom('pops2-' + variant);
  const sig = new Float64Array(toSamples(1.1));
  let start = toSamples(0.01);
  for (let n = 0; n <= variant; n++) {
    addPop(sig, start, n === 0 ? 1 : 0.45 + 0.4 * rand(), rand);
    start += toSamples(0.06 + rand() * 0.19);
  }
  saturateWarm(sig, 1.8, 0.2);
  const out = biquad(biquad(sig, biquadCoefs('lp', 2200, 0.7)), biquadCoefs('hp', 45, 0.7));
  const used = out.slice(0, toSamples(0.25 + 0.2 * variant + 0.45));
  return finish(used, 0.62);
}

/**
 * A gear change (owner: "grinding gears" - a brief rub of the gear teeth, short and not harsh):
 *   1. THE GRIND: band-passed noise (300 Hz - 3 kHz) amplitude-modulated at a tooth rate
 *      (170-350 Hz by weight, +-15 % jitter a tooth, sliding down 30 % as the gears mesh), a soft
 *      15 ms attack and a quick fade, 100-180 ms;
 *   2. THE ENGAGE at its end: a small metal tick (a 1.5 ms transient 1.5-5 kHz + 3 short
 *      inharmonic partials 1-3 kHz, 40-80 ms) - quiet, it only marks the gear going in.
 * No low body. Quiet under the engine (the peak is low: the voice plays it at 0.8).
 * @param {number} variant 0 light hatch (short) .. 3 heavy truck box (longer, lower)
 * @returns {Float64Array} the sound
 */
export function gearGrind(variant) {
  const rand = seededRandom('gear3-' + variant);
  const grindS = [0.1, 0.13, 0.155, 0.18][variant], rate0 = [350, 300, 230, 170][variant];
  const grindN = toSamples(grindS), sig = new Float64Array(grindN + toSamples(0.12));
  const env = new Float64Array(grindN);
  for (let at = 0; at < grindN;) {
    const frac = at / grindN;
    const period = Math.round(SAMPLE_RATE / (rate0 * (1 - 0.3 * frac)) * (1 + (rand() * 2 - 1) * 0.15));
    const amp = 0.8 + 0.4 * rand();
    for (let k = 0; k < period && at + k < grindN; k++) {
      // a tooth: a bump over 70 % of the period, a small floor between
      const shape = k < period * 0.7 ? Math.sin(Math.PI * k / (period * 0.7)) ** 2 : 0;
      env[at + k] = amp * (0.15 + 0.85 * shape);
    }
    at += period;
  }
  const rub = band(noise(grindN, rand), 300, 3000);
  const attack = toSamples(0.015);
  for (let i = 0; i < grindN; i++) {
    const rise = Math.min(1, i / attack), fade = Math.min(1, (grindN - i) / (grindN * 0.4));
    sig[i] = rub[i] * env[i] * rise * rise * (3 - 2 * fade) * fade * fade * 3;
  }
  // the engage: a small tick and short inharmonic partials
  const scale = [1.15, 1, 0.9, 0.8][variant];
  addBurst(sig, grindN, { low: 1500, high: 5000, attackS: 0.0003, decayS: 0.0015, amp: 0.9 }, rand);
  [[1100, 0.07, 0.5], [1850, 0.05, 0.4], [2900, 0.04, 0.3]].forEach(([freq, decay, amp]) => {
    addPartial(sig, grindN, freq * scale, decay, amp);
  });
  const out = biquad(biquad(sig, biquadCoefs('hp', 250, 0.7)), biquadCoefs('lp', 5000, 0.7));
  return finish(out, 0.22);
}

/**
 * The blow-off: a soft breathy "pssh" of noise in three bands, the brightest dying first.
 * @param {number} variant 0..3
 * @returns {Float64Array} the sound
 */
export function blowOff(variant) {
  const rand = seededRandom('blow2-' + variant);
  const sig = new Float64Array(toSamples([0.32, 0.4, 0.46, 0.5][variant]));
  const bands = [[600, 1200, 0.2, 1], [1200, 2000, 0.13, 0.8], [2000, 3000, 0.07, 0.5]];
  for (const [low, high, decayS, amp] of bands) {
    addBurst(sig, 0, { low, high, attackS: 0.015, decayS: decayS * (0.8 + 0.15 * variant), amp }, rand);
  }
  return finish(biquad(sig, biquadCoefs('lp', 3000, 0.7)), 0.5);
}

/**
 * The turbo "whoosh-whistle": a narrow band of noise (Q about 5) at 1 kHz in a seamless loop; the
 * game's playbackRate lifts it to about 2 kHz at full boost. No tone, no harmonics.
 * @returns {{samples: Float64Array, freq: number}} the loop, its centre
 */
export function turboWhoosh() {
  const rand = seededRandom('turbo2');
  const length = toSamples(0.4);
  const raw = circular(noise(length, rand), (src) => biquad(biquad(src,
    biquadCoefs('bp', 1000, 5)), biquadCoefs('bp', 1000, 5)));
  const out = Float64Array.from(raw, (val) => val * 0.14 / Math.max(1e-9, rms(raw)));
  return { samples: out, freq: 1000 };
}
