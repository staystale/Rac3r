// gensounds3.mjs - THE REDO SET (owner's batch 2 verdicts): each new sound is made from, or shaped
// by, the existing sound it replaces beside, so it keeps that sound's character.
//  car   a hit with the old car crash's spectrum and burst shape, other detail (shaped noise bursts)
//  rail  more cuts of the scrape recording at strong onsets (the way the rail layer was made)
//  tree  mixes of the tree's wood knock and leaves with other recorded wood and bush hits
//  roll  the tarmac roll recording played at other pitches and rotations, mixed (a loop stays a loop)
//  mud   beds from other recordings under soft splats of the mud foleys, shaped to the old bed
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

/**
 * A mud bed: a different recording for each bed (a low rustle or a dull dirt hiss, lowered), a
 * cloud of soft splats cut from the mud foleys over it (each fades in over 30 ms: no thump), the
 * whole shaped to the old mud bed's spectrum so it stays mud.
 */
function mudBed(rand, { bed, rate, rotate, splats, density }) {
  const fade = Math.round(0.4 * SAMPLE_RATE), attack = Math.round(0.03 * SAMPLE_RATE);
  const out = cyclicResample(readAsset(bed), rate, rotate, MUD_LENGTH, fade);
  const bedPeak = out.reduce((acc, value) => Math.max(acc, Math.abs(value)), 1e-9);
  const sources = splats.map((rel) => readAsset(rel));
  for (let n = 0; n < density * MUD_LENGTH / SAMPLE_RATE; n++) {
    const source = sources[Math.floor(rand() * sources.length)];
    const speed = 0.75 + rand() * 0.4, level = (0.1 + rand() * 0.2) * bedPeak;
    const length = Math.floor(source.length / speed), first = Math.floor(rand() * MUD_LENGTH);
    const top = source.reduce((acc, value) => Math.max(acc, Math.abs(value)), 1e-9);
    for (let i = 0; i < length; i++) {
      const pos = i * speed, base = Math.floor(pos), frac = pos - base;
      const value = source[base] * (1 - frac) + (source[base + 1] ?? 0) * frac;
      out[(first + i) % MUD_LENGTH] += value / top * level * Math.min(1, i / attack);
    }
  }
  return matchSpectrum(out, readAsset('roadfx/grass-1-loop.wav'), 12);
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
  // two beds from different recordings (the dirt hiss; the grass rustle), splats from other foleys
  'mud-B': { ref: 'roadfx/grass-1-loop.wav', window: Infinity, make: (rand) => mudBed(rand,
    { bed: 'roadfx/dirt-var-2.wav', rate: 0.85, rotate: 0.2, density: 5,
      splats: ['roadfx/mud-foley-1.wav', 'roadfx/mud-foley-4.wav'] }) },
  'mud-C': { ref: 'roadfx/grass-1-loop.wav', window: Infinity, make: (rand) => mudBed(rand,
    { bed: 'roadfx/grass-var-2.wav', rate: 0.8, rotate: 0.6, density: 7,
      splats: ['roadfx/mud-foley-1.wav', 'roadfx/mud-foley-5.wav', 'roadfx/mud-foley-4.wav'] }) },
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
