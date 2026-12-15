// rotary.mjs - ROTARY ENGINE CANDIDATES for the owner to pick (no game code). Six made from the game's own engine
// voice recipe (enginebake.mjs: soft firing pulses, a pipe comb, broad formants, warm saturation, a gentle compressor),
// driven by the physics of a Wankel instead of a piston four:
//   - each rotor fires ONCE per output (eccentric) shaft revolution (3 chambers x 1 firing per rotor turn, and the
//     rotor turns once per 3 shaft turns). So a 2-rotor fires 2 per shaft rev (the pulse rate of a four-cylinder at
//     the same rpm: the sound differs in character, not in pitch) and a 4-rotor 4 per rev (the pulse rate of an
//     eight, a scream at 9000 rpm). Rotors are evenly spaced in time.
//   - the idle is BRAPPY: the idle firings are uneven (weak burns, a few near-misfires, timing wander, a sharp bark of
//     exhaust at each), and it smooths out as the rpm climbs (irregular -> 0 by about 4000 rpm).
//   - the top is smooth and high: short sharp pulses in an open exhaust, formants and low-pass set high.
// Each clip: idle, a blip, a rev up and a high-rev pass (Doppler), pre-mixed into ONE wav, levelled to the engine voice.
//   node tools/scratch/rotary/rotary.mjs <outDir>
import { writeFileSync, mkdirSync } from 'node:fs';
import { wavBytes, rms, seededRandom, noise, biquad, biquadCoefs, comb, compress,
  SAMPLE_RATE as RATE } from '../../lib/dsp.mjs';

const OUT = process.argv[2];
const toDb = (lin) => 20 * Math.log10(lin + 1e-9);
const fromDb = (dB) => 10 ** (dB / 20);
// the engine voice as played: loops are -13.8 dB RMS, voice mix gain 0.8 (audiosamples.ts): -15.7 dBFS RMS
const ENGINE_RMS_DB = -13.8 + toDb(0.8), PEAK_CEIL_DB = -0.5;

// the clip's timeline, seconds: idle, blip, idle, rev up, hold, then the pass
const T = { idleEnd: 1.3, blipAt: 1.3, blipEnd: 1.7, revStart: 2.0, revEnd: 4.2, passStart: 4.2, passEnd: 6.9, total: 7.4 };

/** The rpm at time t: idle, a throttle blip, the rev up (a smooth curve), then held near the top through the pass. */
function rpmAt(o, t) {
  const blipTop = o.idle * 2.3;
  if (t < T.blipAt) return o.idle * (1 + 0.025 * Math.sin(t * 5.1) + 0.015 * Math.sin(t * 13.7));   // hunting at idle
  if (t < T.blipEnd) {
    const u = (t - T.blipAt) / (T.blipEnd - T.blipAt);
    return o.idle + (blipTop - o.idle) * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 2 * (u < 0.87 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * (u - 0.87) / 0.13));
  }
  if (t < T.revStart) return o.idle * (1 + 0.02 * Math.sin(t * 6.3));
  if (t < T.revEnd) {
    const u = (t - T.revStart) / (T.revEnd - T.revStart);
    return o.idle + (o.top - o.idle) * (1 - (1 - u) ** 1.7);
  }
  return o.top * (1 - 0.012 * Math.sin((t - T.revEnd) * 2.2));                          // held, a hair of wobble
}

/**
 * The Doppler pitch factor and the gain at time t: a pass, the car at 55 m/s, 9 m off the line, mid-pass at the middle.
 * It blends in over 0.7 s from the driver's own sound (factor 1, gain 1) so there is no jump where the pass begins.
 */
function pass(t) {
  if (t < T.passStart) return { f: 1, g: 1 };
  const speed = 55, h = 9, mid = (T.passStart + T.passEnd) / 2;
  const x = speed * (t - mid), dist = Math.hypot(x, h), vr = speed * x / dist;      // vr > 0 once it is going away
  const f = 343 / (343 + vr), g = Math.max(0.3, Math.min(1.35, (14 / dist) ** 0.8));
  const u = Math.min(1, (t - T.passStart) / 0.7), w = u * u * (3 - 2 * u);
  return { f: 1 + (f - 1) * w, g: 1 + (g - 1) * w };
}

/**
 * The firing pulse train for the whole clip. Rotors fire evenly (the firing phase advances rotors x rpm/60 per second);
 * the idle irregularity is applied to each firing's strength and timing.
 */
function pulses(o, count, rand) {
  const buf = new Float64Array(count), bark = new Float64Array(count);
  let phase = 0, fired = 0;
  for (let i = 0; i < count; i++) {
    const t = i / RATE, { f, g } = pass(t), rpm = rpmAt(o, t);
    phase += o.rotors * rpm / 60 * f / RATE;
    while (phase >= fired + 1) {
      fired++;
      const rate = o.rotors * rpm / 60 * f, gap = 1 / rate;                               // s between firings
      const irr = o.irregular * Math.max(0, 1 - (rpm - o.idle) / (o.smoothBy - o.idle)) ** 1.5;   // 1 at idle, 0 by smoothBy
      // strength: mostly full, a weak burn now and then, a near-miss on the worst (the brap)
      let amp = 1 + irr * (rand() * 2 - 1) * 0.35;
      const pick = rand();
      if (pick < 0.16 * irr) amp *= 0.15 + 0.2 * rand();
      else if (pick < 0.34 * irr) amp *= 0.5 + 0.2 * rand();
      else if (pick > 1 - 0.14 * irr) amp *= 1.5;
      amp *= g * (1 + 0.04 * (rand() * 2 - 1));
      // a rotor pair's slight offset (the four-rotor's two pairs beat)
      const pairOff = o.rotors === 4 && fired % 2 ? o.pairOffset * gap : 0;
      const at = i + (pairOff + (rand() * 2 - 1) * (0.10 * irr + 0.01) * gap) * RATE;
      const tau = Math.min(o.tau * (1 + 0.6 * irr), 0.9 * gap), atk = Math.min(o.atk, tau * 0.3);
      const first = Math.max(0, Math.floor(at)), frac = at - Math.floor(at), span = Math.ceil(tau * 7 * RATE);
      for (let k = 0; k < span && first + k < count; k++) {
        const s = (k - frac) / RATE;
        if (s > 0) buf[first + k] += amp * (1 - Math.exp(-s / atk)) * Math.exp(-s / tau);
      }
      // the bark: a sharp exhaust crack at the firing, strong at idle, still there, thinner, higher up
      const barkAmp = amp * o.bark * (0.5 + 0.9 * irr) * (0.5 + 0.5 * Math.min(1, 4000 / rpm));
      const bs = Math.floor(at), blen = Math.round(0.005 * RATE);
      for (let k = 0; k < blen && bs + k < count; k++) bark[bs + k] += barkAmp * (rand() * 2 - 1) * Math.exp(-k / (0.0012 * RATE));
    }
  }
  return { buf, bark };
}

/** The chain of enginebake.mjs: a pipe comb, broad formants beside the dry, high-pass, low-pass, warm saturation, compressor. */
function voice(o, count, seed) {
  const rand = seededRandom(seed);
  const { buf, bark } = pulses(o, count, rand);
  const barkBand = biquad(bark, biquadCoefs('bp', o.barkHz, 0.8));
  let sig = comb(buf, RATE / o.pipe, o.comb);
  const mix = Float64Array.from(sig, (v) => v * 0.4);
  for (const [freq, qual, gain] of o.formants) {
    const band = biquad(sig, biquadCoefs('bp', freq, qual));
    for (let i = 0; i < count; i++) mix[i] += band[i] * gain * 1.6;
  }
  for (let i = 0; i < count; i++) mix[i] += barkBand[i] * 0.9;
  sig = biquad(biquad(mix, biquadCoefs('hp', 105, 0.8)), biquadCoefs('hp', 105, 0.8));
  sig = biquad(biquad(sig, biquadCoefs('lp', o.lowPass, 0.7)), biquadCoefs('lp', o.lowPass * 1.3, 0.6));
  // a fixed-scale warm saturation (not normalised to the clip's peak, so idle and top keep their own drive)
  const base = rms(sig) * 2.2, bias = 0.3, rest = Math.tanh(bias);
  let sum = 0;
  for (let i = 0; i < count; i++) { sig[i] = Math.tanh(o.drive * sig[i] / base + bias) - rest; sum += sig[i]; }
  for (let i = 0; i < count; i++) sig[i] -= sum / count;
  // the intake: a faint low-band rush that grows with the revs
  const hiss = biquad(noise(count, rand), biquadCoefs('bp', 700, 0.8)), hk = rms(sig) * 0.06 / rms(hiss);
  for (let i = 0; i < count; i++) sig[i] += hiss[i] * hk * (0.4 + 0.9 * Math.min(1, rpmAt(o, i / RATE) / o.top));
  sig = biquad(biquad(sig, biquadCoefs('hp', 100, 0.8)), biquadCoefs('lp', o.lowPass * 1.1, 0.7));
  sig = compress(sig, rms(sig) * 1.1, 3.5, 0.003, 0.05);
  // louder with the revs, as the game's loops are (about 2.7 dB idle to top)
  for (let i = 0; i < count; i++) sig[i] *= fromDb(2.7 * Math.min(1, Math.max(0, (rpmAt(o, i / RATE) - o.idle) / (o.top - o.idle))));
  return sig;
}

function ceiling(sig, top) {
  const knee = top * 0.55, room = top - knee;
  return sig.map((v) => (Math.abs(v) > knee ? Math.sign(v) * (knee + room * Math.tanh((Math.abs(v) - knee) / room)) : v));
}
/** RMS (after the soft ceiling) to the engine voice's, peak under the ceiling. */
function level(sig) {
  const top = fromDb(PEAK_CEIL_DB), want = fromDb(ENGINE_RMS_DB);
  let gain = want / rms(sig);
  for (let pass = 0; pass < 12; pass++) gain *= want / rms(ceiling(sig.map((v) => v * gain), top));
  return ceiling(sig.map((v) => v * gain), top);
}
function fades(sig, inS, outS) {
  const out = Float64Array.from(sig), nIn = Math.round(inS * RATE), nOut = Math.round(outS * RATE);
  for (let i = 0; i < nIn; i++) out[i] *= i / nIn;
  for (let i = 0; i < nOut; i++) out[out.length - 1 - i] *= (i / nOut) ** 1.3;
  return out;
}

// the six: rotors, idle/top rpm, smoothBy (the rpm the idle irregularity is gone by), irregular (how brappy), pulse
// tau/atk (s), bark (the crack's strength) and its band, pipe comb, formants [Hz, Q, weight], low-pass, drive
const CANDIDATES = {
  'made-1-rx7-road': { rotors: 2, idle: 850, top: 7500, smoothBy: 4000, irregular: 1.0, tau: 0.008, atk: 0.0012,
    bark: 0.45, barkHz: 1500, pipe: 130, comb: 0.28, drive: 2.2, lowPass: 3200, pairOffset: 0,
    formants: [[170, 1.4, 1], [520, 1.5, 1], [1300, 1.2, 0.8], [2600, 1.2, 0.35]] },
  'made-2-rx7-raspy': { rotors: 2, idle: 900, top: 8200, smoothBy: 4500, irregular: 1.5, tau: 0.0055, atk: 0.0008,
    bark: 0.9, barkHz: 1900, pipe: 110, comb: 0.3, drive: 3.4, lowPass: 3800, pairOffset: 0,
    formants: [[190, 1.4, 0.8], [640, 1.6, 1], [1600, 1.3, 1], [3000, 1.3, 0.5]] },
  'made-3-rx8-smooth': { rotors: 2, idle: 750, top: 9000, smoothBy: 3200, irregular: 0.55, tau: 0.010, atk: 0.0015,
    bark: 0.25, barkHz: 1300, pipe: 145, comb: 0.26, drive: 2.0, lowPass: 3000, pairOffset: 0,
    formants: [[150, 1.3, 1.1], [450, 1.4, 1], [1100, 1.2, 0.7], [2300, 1.2, 0.3]] },
  'made-4-787b-scream': { rotors: 4, idle: 1800, top: 9000, smoothBy: 5000, irregular: 0.4, tau: 0.0045, atk: 0.0006,
    bark: 0.35, barkHz: 2200, pipe: 95, comb: 0.3, drive: 2.6, lowPass: 4600, pairOffset: 0,
    formants: [[200, 1.4, 0.8], [680, 1.5, 1], [1500, 1.3, 1], [3200, 1.3, 0.6]] },
  'made-5-787b-raw': { rotors: 4, idle: 2000, top: 9400, smoothBy: 5500, irregular: 0.7, tau: 0.0038, atk: 0.0005,
    bark: 0.75, barkHz: 2500, pipe: 85, comb: 0.32, drive: 3.8, lowPass: 5000, pairOffset: 0.09,
    formants: [[220, 1.4, 0.7], [760, 1.6, 1], [1800, 1.3, 1.1], [3600, 1.3, 0.7]] },
  'made-6-787b-deep': { rotors: 4, idle: 1500, top: 8800, smoothBy: 4500, irregular: 0.6, tau: 0.0065, atk: 0.001,
    bark: 0.3, barkHz: 1700, pipe: 120, comb: 0.28, drive: 2.4, lowPass: 3800, pairOffset: 0.04,
    formants: [[170, 1.3, 1.1], [520, 1.4, 1], [1250, 1.2, 0.9], [2600, 1.2, 0.45]] },
};

mkdirSync(OUT, { recursive: true });
console.log(`target: engine voice as played = ${ENGINE_RMS_DB.toFixed(1)} dBFS RMS (peak ceiling ${PEAK_CEIL_DB} dBFS)`);
for (const [name, o] of Object.entries(CANDIDATES)) {
  const raw = voice(o, Math.round(T.total * RATE), name);
  const sig = level(fades(raw, 0.01, 0.35));
  writeFileSync(`${OUT}/${name}.wav`, wavBytes(sig));
  let peak = 0;
  for (const v of sig) peak = Math.max(peak, Math.abs(v));
  console.log(`${name}.wav  ${(sig.length / RATE).toFixed(2)} s  peak ${toDb(peak).toFixed(1)}  rms ${toDb(rms(sig)).toFixed(1)} dBFS`);
}
