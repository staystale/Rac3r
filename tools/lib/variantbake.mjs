// variantbake.mjs - THE EXTRA VARIANTS' BAKE (?soundvariants): the generated sounds the owner
// passed (tools/sounds/listen/batch1, batch2; tools/lib/gensounds*.mjs) copied into assets/sound/,
// each LEVEL-MATCHED to the recording it sits beside (RMS over its window, the peak never above that
// recording's, or -1 dBFS when the file is peakier: the rest is a trim in the game's tables, printed
// by tools/soundvariantsbake.mjs as dB), and listed in the manifest: crash layers under "layers" (key -> file), the crash
// tiers' and the tyre thud's under "crash", the ice speed bands' under roadfx "variantsMore" (ice in band order, mud beds, tarmac rolls).
// The game picks among a material's keys at random (src/crashmaterials.ts VARIANT_LAYER_KEYS).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, wavBytes, rms, SAMPLE_RATE } from './dsp.mjs';
import { matchLevel, levelWindow, readAsset } from './genmatch.mjs';

// samples: a hit's level is matched over its first 300 ms, a layer's over the whole file
const HIT_WINDOW = Math.round(0.3 * SAMPLE_RATE);
// the highest peak a baked file reaches (-1 dBFS)
const PEAK_CAP = 0.89;
const listen = (batch, name) => `tools/sounds/listen/${batch}/${name}.wav`;
const redo = (name) => listen('redo', name);

// [key, source, the file it sits beside (under assets/sound/), match window]: an impact over its
// first 300 ms, the rollover and the glass (long, a quiet tail) over the whole file
const LAYERS = [
  ...['A', 'B'].flatMap((letter) => [
    [`concrete-${letter}`, listen('batch1', `concrete-${letter}`), 'crashlayers/rock-heavy.wav'],
    [`plastic-${letter}`, listen('batch1', `plastic-${letter}`), 'crashlayers/bush-1.wav'],
    [`paper-${letter}`, listen('batch1', `paper-${letter}`), 'crashlayers/bush-2.wav'],
    [`cloth-${letter}`, listen('batch1', `cloth-${letter}`), 'crashlayers/leaves.wav'],
    [`metal-${letter}`, listen('batch1', `metal-${letter}`), 'crashlayers/pole-2.wav']]),
  ...['B', 'C'].flatMap((letter) => [
    [`hut-${letter}`, listen('batch2', `hut-${letter}`), 'crashlayers/smash-3.wav'],
    [`rockheavy-${letter}`, listen('batch2', `rockheavy-${letter}`),
      'crashlayers/rock-heavy.wav'],
    [`rocklight-${letter}`, listen('batch2', `rocklight-${letter}`),
      'crashlayers/rock-light.wav']]),
].map((row) => [...row, HIT_WINDOW]);
LAYERS.push(...['B', 'C'].map((letter) => [`roll-${letter}`, listen('batch2', `roll-${letter}`),
  'crashlayers/roll-1.wav', Infinity]),
['glass-B', listen('batch2', 'glass-B'), 'crashlayers/glass-2.wav', Infinity],
  // the redo set the owner passed: a car hit for small things, two more rail scrapes, and three
  // tree mixes (wood and leaves in one file, level-matched to wood-2 with its leaves already)
  ['car-B', redo('car-B'), 'crashlayers/car-2.wav', HIT_WINDOW],
  ['rail-D', redo('rail-D'), 'crashlayers/rail-a.wav', Infinity],
  ['rail-E', redo('rail-E'), 'crashlayers/rail-a.wav', Infinity],
  ...['B', 'C', 'D'].map((letter) => [`tree-${letter}`, redo(`tree-${letter}`), null, Infinity]));
// the car's crash tiers B and C (batch 1) and the tyre thud's (batch 2)
const CRASHES = [...['light', 'medium', 'heavy'].flatMap((tier) => ['B', 'C'].map((letter) =>
  [`${tier}-${letter}`, listen('batch1', `crash-${tier}-${letter}`), `rec-crash-${tier}.wav`])),
['tyre-B', listen('batch2', 'tyre-B'), 'rec-crash-tyre.wav'],
['tyre-C', listen('batch2', 'tyre-C'), 'rec-crash-tyre.wav']];
// the road loops: [file name, source, the loop it sits beside], by use
const ROAD = { ice: [['ice-h1-B', listen('batch2', 'ice-h1-B'), 'roadfx/ice-h1-loop.wav'],
  ['ice-h2-B', listen('batch2', 'ice-h2-B'), 'roadfx/ice-h2-loop.wav']],
  mudBed: [['mud-B', redo('mud-B'), 'roadfx/grass-1-loop.wav'],
    ['mud-C', redo('mud-C'), 'roadfx/grass-1-loop.wav']],
  roll: [['roll-B', redo('tarmacroll-B'), 'roadfx/roll-1-loop.wav'],
    ['roll-C', redo('tarmacroll-C'), 'roadfx/roll-1-loop.wav']] };

/** One file baked: level-matched to its reference and written; returns the report row. */
function bakeOne(root, rel, source, refRel, windowSamples) {
  const raw = readWav(readFileSync(root + source));
  // (no reference: the file is already at its level, the peak only capped)
  const ref = refRel ? readAsset(refRel) : raw;
  const sig = matchLevel(raw, ref, windowSamples, PEAK_CAP);
  const part = (one) => levelWindow(one, windowSamples);
  writeFileSync(root + 'assets/sound/' + rel, wavBytes(sig));
  const peak = sig.reduce((top, value) => Math.max(top, Math.abs(value)), 0);
  return { rel, seconds: sig.length / SAMPLE_RATE, rmsDb: 20 * Math.log10(rms(sig)),
    refRmsDb: 20 * Math.log10(rms(ref)), peakDb: 20 * Math.log10(peak),
    // dB the game's table adds on top (the file's level under its reference's, in the window)
    trimDb: 20 * Math.log10(rms(part(ref)) / rms(part(sig))) };
}

/**
 * Bakes the extra variants.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .layers keys, .crash keys, .roadfx.variantsMore)
 * @returns {object[]} a report row per file
 */
export function bakeVariants(root, manifest) {
  mkdirSync(root + 'assets/sound/crashlayers/', { recursive: true });
  const rows = [];
  for (const [key, source, ref, windowSamples] of LAYERS) {
    const rel = `crashlayers/${key}.wav`;
    rows.push(bakeOne(root, rel, source, ref, windowSamples));
    manifest.layers[key] = rel;
  }
  for (const [key, source, ref] of CRASHES) {
    const rel = `rec-crash-${key}.wav`;
    rows.push(bakeOne(root, rel, source, ref, HIT_WINDOW));
    manifest.crash[key] = rel;
  }
  manifest.roadfx.variantsMore = Object.fromEntries(Object.entries(ROAD).map(([use, list]) => [use,
    list.map(([key, source, ref]) => {
      const rel = `roadfx/${key}.wav`;
      rows.push(bakeOne(root, rel, source, ref, Infinity));
      return rel;
    })]));
  return rows;
}
