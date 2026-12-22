// gensounds3.mjs - THE REDO SET (owner's batch 2 verdicts): each new sound is made from, or shaped
// by, the existing sound it replaces beside, so it keeps that sound's character.
//  car   a hit with the old car crash's spectrum and burst shape, other detail (shaped noise bursts)
//  rail  more cuts of the scrape recording at strong onsets (the way the rail layer was made)
//  tree  mixes of the tree's wood knock and leaves with other recorded wood and bush hits
//  roll  the tarmac roll recording played at other pitches and rotations, mixed (a loop stays a loop)
//  mud   the grass bed at other pitches under squelch and wet-click events shaped like the foleys
import { SAMPLE_RATE, seededRandom, noise, readWav } from './dsp.mjs';
import { readFileSync } from 'node:fs';
import { matchSpectrum, cyclicResample, readAsset } from './genmatch.mjs';
import { pickOnsets, cutAt } from './railcut.mjs';

// samples: the mud loops' length (a power of two, 2.97 s, so the spectrum shaping is circular)
const MUD_LENGTH = 65536;
const burst = (length, rand, decayS) => noise(length, rand).map((value, i) =>
  value * Math.exp(-i / SAMPLE_RATE / decayS));

/** A car crash like car-2: bursts at its own times, shaped to its spectrum. */
function carCrash(rand, tailPerS) {
  const sig = new Float64Array(Math.round(1.0 * SAMPLE_RATE));
  const bursts = [[0, 1, 0.06], [0.17 + rand() * 0.08, 0.5, 0.05], [0.3 + rand() * 0.08, 0.4, 0.05],
    [0.45 + rand() * 0.08, 0.22, 0.06], [0.62 + rand() * 0.08, 0.12, 0.05]];
  for (const [startS, gain, decayS] of bursts) {
    const first = Math.round(startS * SAMPLE_RATE);
    burst(sig.length - first, rand, decayS).forEach((value, i) => { sig[first + i] += value * gain; });
  }
  burst(sig.length, rand, 1 / tailPerS).forEach((value, i) => { sig[i] += value * 0.12; });
  return matchSpectrum(sig, readAsset('crashlayers/car-2.wav'));
}

/** The tree's old sound: wood-2 and the leaves with it, at the game's relative level. */
export function treeNow() {
  return mix([[readAsset('crashlayers/wood-2.wav'), 1, 0],
    [readAsset('crashlayers/leaves.wav'), 1.8, 0]]);
}

// layers: [signal, gain, delayS] summed
function mix(layers) {
  const length = Math.max(...layers.map(([sig, , delay]) => sig.length + Math.round(delay * SAMPLE_RATE)));
  const out = new Float64Array(length);
  for (const [sig, gain, delay] of layers) {
    const first = Math.round(delay * SAMPLE_RATE);
    for (let i = 0; i < sig.length; i++) out[first + i] += sig[i] * gain;
  }
  return out;
}

/** A tree hit: a breaking-wood recording and a leaves-rustle recording, at the game's trims. */
function treeMix(wood, woodGain, leaves, leavesGain, leavesDelayS) {
  return mix([[readAsset('crashlayers/' + wood + '.wav'), woodGain, 0],
    [readAsset('crashlayers/' + leaves + '.wav'), leavesGain, leavesDelayS]]);
}

/** The tarmac roll: two copies of the recording at other pitches and rotations, summed. */
function tarmacRoll(rateOne, rotOne, rateTwo, rotTwo) {
  const loop = readAsset('roadfx/roll-1-loop.wav'), fade = Math.round(0.5 * SAMPLE_RATE);
  return mix([[cyclicResample(loop, rateOne, rotOne, loop.length, fade), 1, 0],
    [cyclicResample(loop, rateTwo, rotTwo, loop.length, fade), 0.7, 0]]);
}

/** A mud bed: the grass loop deeper or higher, squelches and wet clicks shaped like the foleys. */
function mudBed(rand, rate, rotate, squelchCount, clickCount) {
  const grass = readAsset('roadfx/grass-1-loop.wav'), fade = Math.round(0.4 * SAMPLE_RATE);
  const out = cyclicResample(grass, rate, rotate, MUD_LENGTH, fade);
  const squelchRef = readAsset('roadfx/mud-foley-1.wav'), clickRef = readAsset('roadfx/mud-foley-3.wav');
  // (each event's peak is a share of the bed's peak, so none spikes over the bed)
  const events = [[squelchRef, squelchCount, 0.28, 0.3], [clickRef, clickCount, 0.08, 0.15]];
  for (const [ref, count, lengthS, gain] of events) {
    for (let n = 0; n < count; n++) {
      const part = matchSpectrum(burst(Math.round(lengthS * SAMPLE_RATE), rand, lengthS / 4), ref);
      const first = Math.floor(rand() * MUD_LENGTH), level = gain * (0.5 + rand() * 0.5);
      const top = part.reduce((acc, value) => Math.max(acc, Math.abs(value)), 1e-9);
      part.forEach((value, i) => { out[(first + i) % MUD_LENGTH] += value / top * level; });
    }
  }
  return out;
}

// name -> { make(rand), ref, window }: ref is the file it sits beside (its level), window the
// samples the level is matched over (Infinity: the whole file)
const HIT_WINDOW = Math.round(0.3 * SAMPLE_RATE);
export const MAKERS3 = {
  'car-B': { ref: 'crashlayers/car-2.wav', window: HIT_WINDOW, make: (rand) => carCrash(rand, 5) },
  'car-C': { ref: 'crashlayers/car-2.wav', window: HIT_WINDOW, make: (rand) => carCrash(rand, 7) },
  'rail-D': { ref: 'crashlayers/rail-a.wav', window: Infinity, make: () => railCut(3) },
  'rail-E': { ref: 'crashlayers/rail-a.wav', window: Infinity, make: () => railCut(4) },
  'tree-B': { ref: 'tree-now', window: Infinity, make: () => treeMix('wood-4', 1, 'leaves', 1.8, 0.03) },
  'tree-C': { ref: 'tree-now', window: Infinity, make: () => treeMix('plywood', 1, 'bush-2', 1.2, 0) },
  'tree-D': { ref: 'tree-now', window: Infinity, make: () => treeMix('wood-2', 1, 'bush-4', 1.4, 0.06) },
  'tarmacroll-B': { ref: 'roadfx/roll-1-loop.wav', window: Infinity, make: () =>
    tarmacRoll(0.9, 0.3, 1.13, 0.7) },
  'tarmacroll-C': { ref: 'roadfx/roll-1-loop.wav', window: Infinity, make: () =>
    tarmacRoll(1.07, 0.5, 0.85, 0.1) },
  'mud-B': { ref: 'roadfx/grass-1-loop.wav', window: Infinity, make: (rand) =>
    mudBed(rand, 0.88, 0.3, 4, 6) },
  'mud-C': { ref: 'roadfx/grass-1-loop.wav', window: Infinity, make: (rand) =>
    mudBed(rand, 1.12, 0.6, 5, 8) },
};

// the rail cuts are made from the recording, the way tools/railcuts.mjs makes a, b and c
function railCut(index) {
  const scrape = readWav(readFileSync(new URL('../sounds/rec/scrape-v8-loop.wav', import.meta.url)));
  return cutAt(scrape, pickOnsets(scrape)[index].at);
}

/**
 * Makes the redo set (at its own level; the bake matches it to its reference).
 * @returns {Record<string, {signal: Float64Array, ref: string, window: number}>} by name
 */
export function makeRedo() {
  const out = {};
  for (const [name, row] of Object.entries(MAKERS3)) {
    out[name] = { signal: row.make(seededRandom('redo-' + name)), ref: row.ref, window: row.window };
  }
  return out;
}
