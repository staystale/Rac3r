// soundvariantsbake.mjs - bakes only the extra variants (tools/lib/variantbake.mjs) into the
// existing assets/sound/ and its manifest, without rebaking the engines (soundbake.mjs does all of
// it, this part included).  node tools/soundvariantsbake.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bakeVariants } from './lib/variantbake.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const path = root + 'assets/sound/manifest.json';
const manifest = JSON.parse(readFileSync(path, 'utf8'));
for (const row of bakeVariants(root, manifest)) {
  console.log(row.rel.padEnd(34), row.seconds.toFixed(2) + 's', 'rms', row.rmsDb.toFixed(1),
    '(beside', row.refRmsDb.toFixed(1) + ') peak', row.peakDb.toFixed(1),
    'trim dB', row.trimDb.toFixed(2));
}
writeFileSync(path, JSON.stringify(manifest, null, 1) + '\n');
