// fd-pole10.mjs - round 4: the Sillystone pole car's first brake over seeds 1-3 for variants of a VARFILE (VARNAMES filter):
// VARFILE=tools/scratch/fd-variants10.json VARNAMES=push70 node tools/scratch/fd-pole10.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const variants = JSON.parse(readFileSync(process.env.VARFILE, 'utf8')).filter((v) => !process.env.VARNAMES || process.env.VARNAMES.split(',').includes(v.name));
for (const variant of variants) for (const seed of ['1', '2', '3']) {
  const dials = Object.fromEntries(Object.entries(variant.env).filter(([k]) => k.startsWith('FDX_')));
  const query = variant.env.WIDELINE === '1' ? '&wideline=1' : '';
  const run = () => spawnSync('node', ['tools/scratch/fd-polebrake.mjs'], { env: { ...process.env, SEEDS: seed, RAC3R_QUERY: query, ...dials }, encoding: 'utf8', maxBuffer: 1e8 }).stdout || '';
  let out = run(); if (!/FIRST/.test(out)) out = run();
  console.log(`== pole ${variant.name} seed ${seed} ` + (out.split('\n').find((l) => /FIRST/.test(l)) || 'FAILED').trim());
}
process.exit(0);
