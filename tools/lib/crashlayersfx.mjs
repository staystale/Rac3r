// crashlayersfx.mjs - THE CRASH LAYERS' BAKE (?crashlayers): the owner's picked recordings for the object's
// own sound in a crash (tools/sounds/rec/layer-<key>.wav, cut and levelled for the listening folder, peak
// -3 dBFS, a hard start and a quick fade-out; sources in CRASHLAYERS-SOURCES.txt, the rail cuts by
// tools/railcuts.mjs from our scrape recording) into assets/sound/crashlayers/, listed in the manifest's
// "layers" key (key -> file) for src/audiocrash.ts. The keys the material table (src/crashmaterials.ts)
// names are the ones the game loads; a key listed here and not named there is never fetched.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, rms, wavBytes, SAMPLE_RATE } from './dsp.mjs';

// the keys: rail-a/b/c the scrape cuts (the owner picks one), car-2, wood-2, wood-4, pole-2, pole-4,
// smash-1, smash-3, glass-2 and roll-1 the picks
// and the owner's impacts of 12-07 (worker I's impacts / impacts2 / impacts3, CC0): rock-heavy (the
// heavy rock: impact-rock-heavy-1 and -3 together), rock-light (-1 alone), bush-1 / -2 / -4, leaves
// (impact-treeleaves-4, the owner's slow fade from 30 %), plywood (impact-wood-new-3)
export const LAYER_KEYS = ['rail-a', 'rail-b', 'rail-c', 'car-2', 'wood-2', 'wood-4', 'pole-2',
  'pole-4', 'smash-1', 'smash-3', 'glass-2', 'roll-1', 'rock-heavy', 'rock-light', 'bush-1',
  'bush-2', 'bush-4', 'leaves', 'plywood'];

/**
 * Bakes the crash layers.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .layers)
 * @returns {object[]} a row per file: name, length s, rms dBFS
 */
export function bakeCrashlayers(root, manifest) {
  const outDir = root + 'assets/sound/crashlayers/';
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  manifest.layers = {};
  for (const key of LAYER_KEYS) {
    const sig = readWav(readFileSync(`${root}tools/sounds/rec/layer-${key}.wav`));
    writeFileSync(`${outDir}${key}.wav`, wavBytes(sig));
    manifest.layers[key] = `crashlayers/${key}.wav`;
    rows.push({ name: key, seconds: sig.length / SAMPLE_RATE, rmsDb: 20 * Math.log10(rms(sig)) });
  }
  return rows;
}
