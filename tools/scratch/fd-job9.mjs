// fd-job8.mjs - round 4: the skill-scaled braking spread (WTOP), r0 (WR0), the push moments:
// laps d0/d4 on 4 levels, the pole car (3 seeds, pedal rows), the field suite d2 (24 races) and
// d4 (48 races) with WHERE logs, per variant of fd-variants9.json
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync } from 'node:fs';
const dir = 'fd-where'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const run = (args, env = {}) => {
  const out = spawnSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e9, encoding: 'utf8' });
  return (out.stdout || '') + (out.status ? ' FAILED ' + String(out.stderr).slice(0, 300) : '');
};
const keep = (text) => text.split('\n').filter((l) => !/^venue/.test(l)).join('\n');
const variants = JSON.parse(readFileSync('tools/scratch/fd-variants9.json', 'utf8'));
const common = { VARFILE: 'tools/scratch/fd-variants9.json', WHERE_DIR: dir, INC_DIR: dir };
console.log(keep(run(['tools/scratch/fd-batch.mjs', 'sillystone,thruston,castle-cum,moanaco'], { VARFILE: common.VARFILE, PAR: '3' })));
for (const variant of variants) for (const seed of ['1', '2', '3']) {
  const dials = Object.fromEntries(Object.entries(variant.env).filter(([k]) => k.startsWith('FDX_')));
  const query = variant.env.WIDELINE === '1' ? '&wideline=1' : '';
  let out = keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...dials }));
  if (!/FIRST/.test(out)) out = keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...dials }));
  const lines = out.split('\n'), at = lines.findIndex((l) => /FIRST/.test(l));
  console.log(`== pole ${variant.name} seed ${seed}\n` + (at < 0 ? 'FAILED' : lines.slice(at, at + 1).concat(lines.filter((l) => /^ {2,}\{/.test(l)).slice(0, 5)).join('\n')));
}
console.log(keep(run(['tools/scratch/fd-proof.mjs'], { ...common, LAPS: '0', FIELD: '2', SEEDS_2: '7,3,11,5,19,23' })));
console.log(keep(run(['tools/scratch/fd-proof.mjs'], { ...common, LAPS: '0', FIELD: '4', SEEDS_4: '7,3,11,5,19,23,2,4,6,8,9,13' })));
const files = [];
for (const d of ['2', '4']) for (const v of variants) files.push(`${dir}/fd-where-${v.name}-d${d}.jsonl`);
console.log(keep(run(['tools/scratch/fd-where-sum.mjs', ...files])));
for (const d of ['2', '4']) console.log(keep(run(['tools/scratch/fd-bands.mjs', dir, variants.map((v) => v.name).join(','), d])));
process.exit(0);
