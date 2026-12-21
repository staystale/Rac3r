// fd-job6.mjs - ablation round 2: the barrier-room fix and the margin / corner-speed variants:
// lap times, the field suite d2 + d4 with WHERE logs, the missing pole-car seeds
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const dir = 'fd-where'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const run = (args, env = {}) => {
  const out = spawnSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e9, encoding: 'utf8' });
  return (out.stdout || '') + (out.status ? ' FAILED ' + String(out.stderr).slice(0, 300) : '');
};
const keep = (text) => text.split('\n').filter((l) => !/^venue/.test(l)).join('\n');
console.log(keep(run(['tools/scratch/fd-proof.mjs'], { FIELD: '2,4', LEVELS: 'sillystone,thruston,castle-cum,moanaco', VARFILE: 'tools/scratch/fd-variants6.json', WHERE_DIR: dir })));
const files = [];
for (const d of ['2', '4']) for (const v of ['wall', 'wall-m16', 'wall-k94', 'line-wall']) files.push(`${dir}/fd-where-${v}-d${d}.jsonl`);
console.log(keep(run(['tools/scratch/fd-where-sum.mjs', ...files])));
const poles = [['line-wall', { FDX_WNOBRAKE: '1' }, '&wideline=1'], ['wall', {}, '&wideline=1'], ['brake-only', { FDX_WNOLINE: '1' }, '&wideline=1'], ['line-only', { FDX_WNOBRAKE: '1' }, '&wideline=1']];
for (const [name, dials, query] of poles) for (const seed of ['1', '2', '3']) {
  let out = keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...dials }));
  if (!/FIRST/.test(out)) out = keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...dials }));
  console.log(`== pole ${name} seed ${seed}\n` + out.split('\n').filter((l) => /FIRST|FAILED/.test(l)).join('\n'));
}
process.exit(0);
