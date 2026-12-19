// enginelevelmeasure.mjs - MEASURES the engine level (tools/lib/enginelevelrender.mjs: the game's
// own voice rendered in the browser, K-weighted dB). Two jobs, with ?enginelevel off or on:
//   node tools/enginelevelmeasure.mjs sweep off|on out.json  - every family variant over its rpm
//     range at throttle 1 and 0.3 (neutral tone): the crossfade's dip
//   node tools/enginelevelmeasure.mjs cars off|on out.json   - every roster car: sweep mean, idle,
//     mid and high levels
import { writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { runRender } from './lib/enginelevelrender.mjs';

const [job, mode, outFile] = process.argv.slice(2);
const levelOn = mode === 'on';
if (job === 'sweep') {
  const manifest = JSON.parse(readFileSync(
    new URL('../assets/sound/manifest.json', import.meta.url), 'utf8'));
  const out = {};
  for (const [fam, entry] of Object.entries(manifest.families)) {
    for (const variant of Object.keys(entry.variants)) {
      const from = Math.ceil(entry.points[0] * 0.5 / 250) * 250;
      const to = entry.points[entry.points.length - 1] * 1.2;
      out[fam + variant] = await runRender({ kind: 'sweep', fam, variant, from, to, step: 250,
        throttles: [1, 0.3] }, levelOn);
    }
  }
  writeFileSync(outFile, JSON.stringify(out));
} else {
  writeFileSync(outFile, JSON.stringify(await runRender({ kind: 'cars' }, levelOn)));
}
console.log('wrote', outFile);
process.exit(0);
