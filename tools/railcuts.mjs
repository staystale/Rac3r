// railcuts.mjs - THE RAIL IMPACT LAYER'S CUTS (?crashlayers; owner 12-06: "maybe we should use our scrape sound, but just a
// section of it"): short sections of the scrape recording the crash scrape loops (tools/sounds/rec/scrape-v8-loop.wav,
// crashtable.ts CRASH_SCRAPE), each at a strong onset: a hard start (no fade in), RAIL_LEN_S long, a quick cosine fade-out,
// peak -3 dBFS. The three strongest onsets, at least RAIL_APART_S apart, become layer-rail-a / -b / -c in tools/sounds/rec/
// (the owner picks one; soundbake.mjs bakes them).   node tools/railcuts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { readWav, wavBytes } from './lib/dsp.mjs';
import { pickOnsets, cutAt } from './lib/railcut.mjs';

const dir = fileURLToPath(new URL('../tools/sounds/rec/', import.meta.url));
const sig = readWav(readFileSync(dir + 'scrape-v8-loop.wav'));
for (const [index, cand] of pickOnsets(sig).slice(0, 3).entries()) {
  const name = 'layer-rail-' + 'abc'[index] + '.wav';
  writeFileSync(dir + name, wavBytes(cutAt(sig, cand.at)));
  console.log(name, 'onset at', cand.at.toFixed(2), 's, +', cand.score.toFixed(1), 'dB over the 60 ms before');
}
