// gensounds2.mjs - GENERATED variants (batch 2) of the sounds that have one recording: the crash
// layers (rail, car, wood, rock, glass, rollover, wooden smash), the tyre thud, and the tarmac,
// mud and ice loops. Same synthesis as gensounds.mjs. Each entry names the existing file it sits
// beside (`ref`, relative to assets/sound/) so the bake can match its level: an impact to the
// A file's first 300 ms RMS (peak no higher than the A's), a loop to the A's whole-file RMS.
import { SAMPLE_RATE, seededRandom, biquad, biquadCoefs, circular, noise } from './dsp.mjs';
import { blank, addSine, addNoise, addCrunch, finish } from './gensounds.mjs';

const PI2 = 2 * Math.PI;

/** A seamless loop: noise through `bands`, times a slow modulation of whole cycles. */
function loopOf(seconds, rand, bands, modulation = []) {
  const length = Math.round(seconds * SAMPLE_RATE);
  const sig = circular(noise(length, rand), (long) =>
    bands.reduce((acc, [kind, freq, qual]) => biquad(acc, biquadCoefs(kind, freq, qual)), long));
  for (let i = 0; i < length; i++) {
    let gain = 1;
    for (const [cycles, depth, phase] of modulation) {
      gain *= 1 - depth + depth * (0.5 + 0.5 * Math.sin(PI2 * cycles * i / length + phase));
    }
    sig[i] *= gain;
  }
  return sig;
}

/** Small wet bubbles (a squelch) on a loop: short rising sines at random places. */
function addBubbles(sig, rand, count, lowHz, highHz) {
  for (let n = 0; n < count; n++) {
    const freq = lowHz + rand() * (highHz - lowHz), startS = rand() * sig.length / SAMPLE_RATE;
    const first = Math.round(startS * SAMPLE_RATE);
    for (let i = 0; i < 0.06 * SAMPLE_RATE; i++) {
      const time = i / SAMPLE_RATE, at = (first + i) % sig.length;
      sig[at] += Math.sin(PI2 * (freq + 900 * time) * time) * Math.exp(-time * 60) * 0.2;
    }
  }
}

/** A metal body: partials (freq, gain, decayS) and a noise tick. */
function ring(rand, seconds, partials, tickHz, extra = {}) {
  const sig = blank(seconds);
  for (const [freq, gain, decayS] of partials) addSine(sig, { freq, decayS, gain });
  addNoise(sig, rand, { kind: 'hp', freq: tickHz, decayS: 0.02, gain: 0.8 });
  if (extra.crunch) addCrunch(sig, rand, extra.crunch);
  return sig;
}

// a thump and a crunch, the body of most impacts
function thumpCrunch(rand, { seconds, body, crunchHz, count, span }) {
  const sig = blank(seconds);
  addSine(sig, { freq: body, endFreq: body * 0.5, decayS: seconds * 0.2, gain: 1 });
  addNoise(sig, rand, { kind: 'lp', freq: crunchHz * 0.5, decayS: seconds * 0.1, gain: 1.1 });
  addCrunch(sig, rand, { count, spanS: span, lowHz: crunchHz * 0.5, highHz: crunchHz * 2.5,
    decayS: 0.02, gain: 0.5 });
  return sig;
}

/** Broken glass: a burst, then many high tinkles with ringing partials. */
function glass(rand, seconds, tone) {
  const sig = blank(seconds);
  addNoise(sig, rand, { kind: 'hp', freq: 3000 * tone, decayS: 0.12, gain: 1 });
  addCrunch(sig, rand, { count: 90, spanS: seconds * 0.8, lowHz: 3500 * tone, highHz: 9000,
    decayS: 0.012, gain: 0.5 });
  for (let n = 0; n < 14; n++) {
    addSine(sig, { freq: (3000 + rand() * 5000) * tone, decayS: 0.05 + rand() * 0.12,
      gain: 0.15 + rand() * 0.2, startS: rand() * seconds * 0.6 });
  }
  return sig;
}

/** The rollover crunch: three swells of crushing metal over a low rumble. */
function rollover(rand, tone) {
  const sig = blank(2.6);
  for (const [startS, gain] of [[0.2, 0.7], [0.9, 1], [1.6, 0.8]]) {
    addSine(sig, { freq: 80 * tone, endFreq: 45, decayS: 0.25, gain, startS });
    addCrunch(sig, rand, { count: 26, spanS: 0.5, lowHz: 600 * tone, highHz: 3800 * tone,
      decayS: 0.03, gain: gain * 0.5 });
    addNoise(sig, rand, { kind: 'lp', freq: 700, decayS: 0.2, gain: gain * 0.8, startS });
  }
  return sig;
}

// name -> { make(rand), ref, mode: 'hit' | 'loop' }. Variants B and C of each A (the A is the
// file the game plays today).
export const MAKERS2 = {
  'rail-B': { ref: 'crashlayers/rail-a.wav', mode: 'hit', make: (rand) => finish(ring(rand, 0.5,
    [[150, 1, 0.2], [380, 0.8, 0.15], [720, 0.5, 0.1]], 1800,
    { crunch: { count: 10, spanS: 0.2, lowHz: 400, highHz: 2000, decayS: 0.02, gain: 0.4 } })) },
  'rail-C': { ref: 'crashlayers/rail-a.wav', mode: 'hit', make: (rand) => finish(ring(rand, 0.45,
    [[240, 1, 0.14], [610, 0.7, 0.1], [1150, 0.4, 0.07]], 2600,
    { crunch: { count: 14, spanS: 0.15, lowHz: 600, highHz: 3000, decayS: 0.015, gain: 0.4 } })) },
  'car-B': { ref: 'crashlayers/car-2.wav', mode: 'hit', make: (rand) => finish(thumpCrunch(rand,
    { seconds: 1.0, body: 130, crunchHz: 1500, count: 34, span: 0.5 })) },
  'car-C': { ref: 'crashlayers/car-2.wav', mode: 'hit', make: (rand) => finish(thumpCrunch(rand,
    { seconds: 1.1, body: 95, crunchHz: 1100, count: 42, span: 0.65 })) },
  'wood-B': { ref: 'crashlayers/wood-2.wav', mode: 'whole', make: (rand) => {
    const sig = blank(0.5);
    addSine(sig, { freq: 260, endFreq: 200, decayS: 0.05, gain: 1 });
    addNoise(sig, rand, { kind: 'bp', freq: 2200, qual: 1.2, decayS: 0.02, gain: 0.9 });
    addCrunch(sig, rand, { count: 6, spanS: 0.2, lowHz: 1500, highHz: 4500, decayS: 0.008,
      gain: 0.4 });
    return finish(sig);
  } },
  'wood-C': { ref: 'crashlayers/wood-2.wav', mode: 'whole', make: (rand) => {
    const sig = blank(0.55);
    addSine(sig, { freq: 180, endFreq: 140, decayS: 0.07, gain: 1 });
    addNoise(sig, rand, { kind: 'bp', freq: 1400, qual: 1, decayS: 0.03, gain: 0.9 });
    addCrunch(sig, rand, { count: 9, spanS: 0.3, lowHz: 1000, highHz: 4000, decayS: 0.01,
      gain: 0.4 });
    return finish(sig);
  } },
  'rockheavy-B': { ref: 'crashlayers/rock-heavy.wav', mode: 'hit', make: (rand) => finish(
    thumpCrunch(rand, { seconds: 0.8, body: 70, crunchHz: 900, count: 30, span: 0.5 })) },
  'rockheavy-C': { ref: 'crashlayers/rock-heavy.wav', mode: 'hit', make: (rand) => finish(
    thumpCrunch(rand, { seconds: 0.9, body: 55, crunchHz: 700, count: 22, span: 0.6 })) },
  'rocklight-B': { ref: 'crashlayers/rock-light.wav', mode: 'hit', make: (rand) => finish(
    thumpCrunch(rand, { seconds: 0.6, body: 150, crunchHz: 1600, count: 12, span: 0.3 })) },
  'rocklight-C': { ref: 'crashlayers/rock-light.wav', mode: 'hit', make: (rand) => finish(
    thumpCrunch(rand, { seconds: 0.7, body: 120, crunchHz: 1200, count: 16, span: 0.4 })) },
  'glass-B': { ref: 'crashlayers/glass-2.wav', mode: 'whole', make: (rand) => finish(
    glass(rand, 1.4, 1)) },
  'glass-C': { ref: 'crashlayers/glass-2.wav', mode: 'whole', make: (rand) => finish(
    glass(rand, 1.6, 0.8)) },
  'roll-B': { ref: 'crashlayers/roll-1.wav', mode: 'whole', make: (rand) => finish(
    rollover(rand, 1)) },
  'roll-C': { ref: 'crashlayers/roll-1.wav', mode: 'whole', make: (rand) => finish(
    rollover(rand, 0.75)) },
  'hut-B': { ref: 'crashlayers/smash-3.wav', mode: 'hit', make: (rand) => {
    const sig = thumpCrunch(rand, { seconds: 1.0, body: 200, crunchHz: 2000, count: 55, span: 0.6 });
    addSine(sig, { freq: 330, endFreq: 250, decayS: 0.06, gain: 0.6 });
    return finish(sig);
  } },
  'hut-C': { ref: 'crashlayers/smash-3.wav', mode: 'hit', make: (rand) => {
    const sig = thumpCrunch(rand, { seconds: 1.0, body: 150, crunchHz: 1500, count: 70, span: 0.7 });
    addSine(sig, { freq: 230, endFreq: 180, decayS: 0.08, gain: 0.6 });
    return finish(sig);
  } },
  'tyre-B': { ref: 'rec-crash-tyre.wav', mode: 'hit', make: (rand) => {
    const sig = blank(0.45);
    addSine(sig, { freq: 100, endFreq: 55, decayS: 0.12, gain: 1 });
    addNoise(sig, rand, { kind: 'lp', freq: 500, decayS: 0.08, gain: 1.2 });
    return finish(sig);
  } },
  'tyre-C': { ref: 'rec-crash-tyre.wav', mode: 'hit', make: (rand) => {
    const sig = blank(0.5);
    addSine(sig, { freq: 75, endFreq: 45, decayS: 0.16, gain: 1 });
    addNoise(sig, rand, { kind: 'lp', freq: 350, decayS: 0.1, gain: 1.2 });
    addNoise(sig, rand, { kind: 'bp', freq: 1200, qual: 1, decayS: 0.02, gain: 0.4 });
    return finish(sig);
  } },
  // the road's roll on hard ground: a broad hiss and a faint tread hum, slow swells
  'tarmacroll-B': { ref: 'roadfx/roll-1-loop.wav', mode: 'loop', make: (rand) => loopOf(8, rand,
    [['bp', 1500, 0.6], ['lp', 4000, 0.7]], [[3, 0.3, 0], [7, 0.15, 1]]) },
  'tarmacroll-C': { ref: 'roadfx/roll-1-loop.wav', mode: 'loop', make: (rand) => loopOf(8, rand,
    [['bp', 2300, 0.5], ['hp', 500, 0.7]], [[5, 0.35, 2], [11, 0.15, 0]]) },
  // mud: a low squelching bed with bubbles
  'mud-B': { ref: 'roadfx/grass-1-loop.wav', mode: 'loop', make: (rand) => {
    const sig = loopOf(3, rand, [['lp', 700, 0.8], ['hp', 90, 0.7]], [[4, 0.5, 0], [9, 0.25, 1]]);
    addBubbles(sig, rand, 10, 250, 500);
    return sig;
  } },
  'mud-C': { ref: 'roadfx/grass-1-loop.wav', mode: 'loop', make: (rand) => {
    const sig = loopOf(3, rand, [['lp', 500, 0.9], ['hp', 70, 0.7]], [[3, 0.55, 2], [7, 0.3, 0]]);
    addBubbles(sig, rand, 14, 180, 400);
    return sig;
  } },
  // ice: the slide's hiss, a band each for the two speed bands (ice-h1 slower, ice-h2 faster)
  'ice-h1-B': { ref: 'roadfx/ice-h1-loop.wav', mode: 'loop', make: (rand) => loopOf(7.5, rand,
    [['bp', 1700, 1.4]], [[2, 0.25, 0], [5, 0.1, 1]]) },
  'ice-h2-B': { ref: 'roadfx/ice-h2-loop.wav', mode: 'loop', make: (rand) => loopOf(7.5, rand,
    [['bp', 2000, 1.2], ['hp', 600, 0.7]], [[3, 0.2, 1], [6, 0.1, 0]]) },
};

/**
 * Makes every batch-2 sound (at its own level; the bake matches it to its reference).
 * @returns {Record<string, {signal: Float64Array, ref: string, mode: string}>} by name
 */
export function makeBatch2() {
  const out = {};
  for (const [name, row] of Object.entries(MAKERS2)) {
    out[name] = { signal: row.make(seededRandom('b2-' + name)), ref: row.ref, mode: row.mode };
  }
  return out;
}
