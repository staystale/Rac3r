// gensounds.mjs - GENERATED impact sounds (no recordings): the synthesis the missing crash
// materials and the extra car-crash variants are made from. Every sound is a short sum of damped
// sines (the body), filtered noise bursts (the grit) and random micro-impacts (the crunch), seeded
// so a bake repeats. Output is peak -3 dBFS, a hard start and a quick fade-out, like the files in
// tools/sounds/rec/layer-*.wav; the level in the game is set by the tables, not here.
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, noise } from './dsp.mjs';

// dBFS the peak of every generated file is set to
const PEAK_DB = -3;
// s of fade-out at the end, so no file ends on a click
const END_FADE_S = 0.04;

export const blank = (seconds) => new Float64Array(Math.round(seconds * SAMPLE_RATE));
export const filtered = (sig, kind, freq, qual = 0.7) => biquad(sig, biquadCoefs(kind, freq, qual));

/** Adds a damped sine (a body or ring) into a signal. */
export function addSine(sig, { freq, endFreq = freq, decayS, gain, startS = 0 }) {
  const first = Math.round(startS * SAMPLE_RATE);
  let phase = 0;
  for (let i = first; i < sig.length; i++) {
    const time = (i - first) / SAMPLE_RATE;
    phase += 2 * Math.PI * (freq + (endFreq - freq) * Math.min(1, time / decayS)) / SAMPLE_RATE;
    sig[i] += Math.sin(phase) * Math.exp(-time / decayS * 4) * gain * Math.min(1, time / 0.002);
  }
}

/** Adds a noise burst through a filter, with an exponential decay. */
export function addNoise(sig, rand, { kind, freq, qual = 0.7, decayS, gain, startS = 0 }) {
  const first = Math.round(startS * SAMPLE_RATE);
  const length = Math.min(sig.length - first, Math.round(decayS * 2 * SAMPLE_RATE));
  if (length <= 0) return;
  const part = filtered(noise(length, rand), kind, freq, qual);
  for (let i = 0; i < length; i++) {
    sig[first + i] += part[i] * Math.exp(-i / SAMPLE_RATE / decayS * 4) * gain;
  }
}

/** Adds random micro-impacts (a crunch): more at the start, each a short band of noise. */
export function addCrunch(sig, rand, { count, spanS, lowHz, highHz, decayS, gain }) {
  for (let n = 0; n < count; n++) {
    const startS = spanS * rand() ** 2;
    const freq = lowHz * (highHz / lowHz) ** rand();
    addNoise(sig, rand, { kind: 'bp', freq, qual: 2 + rand() * 4, decayS: decayS * (0.5 + rand()),
      gain: gain * (1 - startS / spanS * 0.7) * (0.4 + rand() * 0.6), startS });
  }
}

/** Sets the peak, puts on the end fade and returns the sound. */
export function finish(sig) {
  let peak = 0;
  for (const value of sig) peak = Math.max(peak, Math.abs(value));
  const scale = 10 ** (PEAK_DB / 20) / (peak || 1);
  const fade = Math.round(END_FADE_S * SAMPLE_RATE);
  for (let i = 0; i < sig.length; i++) {
    sig[i] *= scale * (i > sig.length - fade ? (sig.length - i) / fade : 1);
  }
  return sig;
}

// each generator: (rand) -> signal. Names are the file names.
const MAKERS = {
  // a wall, a block, a building: a dull thud, a gritty crack on top, a little low rumble
  'concrete-A': (rand) => {
    const sig = blank(0.7);
    addSine(sig, { freq: 110, endFreq: 55, decayS: 0.16, gain: 1 });
    addNoise(sig, rand, { kind: 'lp', freq: 1800, decayS: 0.07, gain: 1.4 });
    addCrunch(sig, rand, { count: 14, spanS: 0.25, lowHz: 1500, highHz: 5000, decayS: 0.012,
      gain: 0.5 });
    return finish(sig);
  },
  // deeper and longer: a boom with a tail of falling grit
  'concrete-B': (rand) => {
    const sig = blank(1.0);
    addSine(sig, { freq: 75, endFreq: 38, decayS: 0.28, gain: 1 });
    addSine(sig, { freq: 160, endFreq: 90, decayS: 0.1, gain: 0.5 });
    addNoise(sig, rand, { kind: 'lp', freq: 900, decayS: 0.15, gain: 1.2 });
    addCrunch(sig, rand, { count: 22, spanS: 0.6, lowHz: 900, highHz: 3500, decayS: 0.02,
      gain: 0.35 });
    return finish(sig);
  },
  // a cone, a bin, a crash cushion: a hollow plastic knock with a short ring
  'plastic-A': (rand) => {
    const sig = blank(0.45);
    addSine(sig, { freq: 420, endFreq: 330, decayS: 0.07, gain: 1 });
    addSine(sig, { freq: 900, endFreq: 800, decayS: 0.04, gain: 0.5 });
    addNoise(sig, rand, { kind: 'bp', freq: 1200, qual: 1.5, decayS: 0.03, gain: 0.8 });
    return finish(sig);
  },
  // lower and looser: a bigger drum, a scuff of noise after it
  'plastic-B': (rand) => {
    const sig = blank(0.55);
    addSine(sig, { freq: 260, endFreq: 190, decayS: 0.1, gain: 1 });
    addSine(sig, { freq: 610, endFreq: 520, decayS: 0.06, gain: 0.4 });
    addNoise(sig, rand, { kind: 'bp', freq: 700, qual: 1, decayS: 0.05, gain: 0.7 });
    addCrunch(sig, rand, { count: 5, spanS: 0.2, lowHz: 1500, highHz: 3500, decayS: 0.01,
      gain: 0.3 });
    return finish(sig);
  },
  // straw, cardboard, paper, mesh: a dry rustle of many tiny cracks, no body
  'paper-A': (rand) => {
    const sig = blank(0.5);
    addCrunch(sig, rand, { count: 60, spanS: 0.35, lowHz: 2500, highHz: 7500, decayS: 0.006,
      gain: 0.6 });
    addNoise(sig, rand, { kind: 'bp', freq: 3500, qual: 0.6, decayS: 0.1, gain: 0.5 });
    return finish(sig);
  },
  // a softer, longer crumple with a low pat in it (a bale of straw, a box flattened)
  'paper-B': (rand) => {
    const sig = blank(0.6);
    addSine(sig, { freq: 140, endFreq: 100, decayS: 0.05, gain: 0.6 });
    addCrunch(sig, rand, { count: 45, spanS: 0.45, lowHz: 1800, highHz: 6000, decayS: 0.01,
      gain: 0.5 });
    addNoise(sig, rand, { kind: 'bp', freq: 2200, qual: 0.7, decayS: 0.15, gain: 0.4 });
    return finish(sig);
  },
  // a tarp, a windsock, a sail: a cloth slap and a flap of low-passed air
  'cloth-A': (rand) => {
    const sig = blank(0.55);
    addNoise(sig, rand, { kind: 'lp', freq: 1400, decayS: 0.09, gain: 1.2 });
    addSine(sig, { freq: 120, endFreq: 80, decayS: 0.07, gain: 0.7 });
    addNoise(sig, rand, { kind: 'bp', freq: 500, qual: 0.8, decayS: 0.2, gain: 0.5, startS: 0.05 });
    return finish(sig);
  },
  // heavier: a wet slap and a longer billow
  'cloth-B': (rand) => {
    const sig = blank(0.75);
    addNoise(sig, rand, { kind: 'lp', freq: 900, decayS: 0.14, gain: 1.2 });
    addSine(sig, { freq: 90, endFreq: 60, decayS: 0.1, gain: 0.8 });
    addNoise(sig, rand, { kind: 'bp', freq: 350, qual: 0.8, decayS: 0.3, gain: 0.6, startS: 0.08 });
    return finish(sig);
  },
  // a hull, a steel plate, a container wall: a clang, inharmonic partials ringing out
  'metal-A': (rand) => {
    const sig = blank(0.9);
    for (const [freq, gain, decayS] of [[190, 1, 0.3], [530, 0.7, 0.22], [840, 0.5, 0.16],
      [1330, 0.35, 0.1]]) addSine(sig, { freq, decayS, gain });
    addNoise(sig, rand, { kind: 'hp', freq: 2500, decayS: 0.02, gain: 0.8 });
    return finish(sig);
  },
  // lower and longer, a big sheet booming, with a scrape of grit on the strike
  'metal-B': (rand) => {
    const sig = blank(1.3);
    for (const [freq, gain, decayS] of [[120, 1, 0.5], [310, 0.7, 0.4], [570, 0.5, 0.3],
      [980, 0.3, 0.18]]) addSine(sig, { freq, decayS, gain });
    addNoise(sig, rand, { kind: 'bp', freq: 3000, qual: 1, decayS: 0.04, gain: 0.7 });
    addCrunch(sig, rand, { count: 8, spanS: 0.15, lowHz: 2000, highHz: 6000, decayS: 0.01,
      gain: 0.3 });
    return finish(sig);
  },
};

// the car's own crash by weight: a thump, a metal crunch, glass bits; B and C of each tier
const CRASH_SHAPE = { light: { length: 0.8, body: 140, crunch: 18, glass: 0, span: 0.35 },
  medium: { length: 1.3, body: 100, crunch: 36, glass: 4, span: 0.7 },
  heavy: { length: 2.6, body: 65, crunch: 70, glass: 10, span: 1.6 } };

/** One car crash of a weight, its crunch voiced by `tone` (a spread of the bands). */
function carCrash(weight, rand, tone) {
  const shape = CRASH_SHAPE[weight];
  const sig = blank(shape.length);
  addSine(sig, { freq: shape.body * tone, endFreq: shape.body * tone * 0.5,
    decayS: shape.length * 0.2, gain: 1 });
  addNoise(sig, rand, { kind: 'lp', freq: 1200 * tone, decayS: shape.length * 0.08, gain: 1.2 });
  addCrunch(sig, rand, { count: shape.crunch, spanS: shape.span, lowHz: 700 * tone,
    highHz: 4500 * tone, decayS: 0.02, gain: 0.5 });
  addCrunch(sig, rand, { count: shape.glass, spanS: shape.span, lowHz: 5000, highHz: 9000,
    decayS: 0.015, gain: 0.25 });
  return finish(sig);
}
for (const weight of Object.keys(CRASH_SHAPE)) {
  MAKERS['crash-' + weight + '-B'] = (rand) => carCrash(weight, rand, 0.85);
  MAKERS['crash-' + weight + '-C'] = (rand) => carCrash(weight, rand, 1.25);
}

/**
 * Makes every generated sound.
 * @returns {Record<string, Float64Array>} file name (no extension) -> the signal
 */
export function makeGeneratedSounds() {
  const out = {};
  for (const [name, make] of Object.entries(MAKERS)) out[name] = make(seededRandom(name));
  return out;
}
