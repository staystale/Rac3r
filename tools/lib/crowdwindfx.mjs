// crowdwindfx.mjs - THE CROWD AND WIND BAKE (?crowdwind): the owner's two picked loops (tools/
// sounds/rec/crowd-venue-1-loop.wav, wind-2-loop.wav; sources in ROAD-SOURCES.txt) scaled to one
// RMS (so src/audiocrowdwind.ts's levels mean the same for both) into assets/sound/crowdwind/,
// listed in the manifest's "crowdwind" key.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { readWav, rms, wavBytes } from './dsp.mjs';

// dBFS: the loops' common RMS (the crowd file was -19.2, the wind -17.9)
export const CROWDWIND_RMS_DB = -24;

/**
 * Bakes the crowd and the wind.
 * @param {string} root the repo root (with a trailing slash)
 * @param {object} manifest the manifest (gets .crowdwind)
 * @returns {object[]} a row per file: name, rms before / after (dBFS)
 */
export function bakeCrowdwind(root, manifest) {
  const outDir = root + 'assets/sound/crowdwind/';
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  const bake = (name, source) => {
    const sig = readWav(readFileSync(`${root}tools/sounds/rec/${source}`));
    const gain = 10 ** (CROWDWIND_RMS_DB / 20) / rms(sig);
    const made = sig.map((val) => val * gain);
    writeFileSync(`${outDir}${name}.wav`, wavBytes(made));
    rows.push({ name, before: 20 * Math.log10(rms(sig)), after: 20 * Math.log10(rms(made)) });
    return `crowdwind/${name}.wav`;
  };
  manifest.crowdwind = { crowd: bake('crowd', 'crowd-venue-1-loop.wav'),
    wind: bake('wind', 'wind-2-loop.wav') };
  return rows;
}
