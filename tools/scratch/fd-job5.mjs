// fd-job5.mjs - ABLATION: base / line only / brake only / both: the field suite at d2 and d4 (same
// 24 races a row, WHERE logs of every spin and well-off), the pole car (3 seeds) and its summaries
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
const dir = 'fd-where'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const run = (args, env = {}) => {
  const out = spawnSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e9, encoding: 'utf8' });
  return (out.stdout || '') + (out.status ? ' FAILED ' + String(out.stderr).slice(0, 300) : '');
};
const keep = (text) => text.split('\n').filter((l) => !/^venue/.test(l)).join('\n');
console.log(keep(run(['tools/scratch/fd-proof.mjs'], { LAPS: '0', FIELD: '2,4', VARFILE: 'tools/scratch/fd-variants5.json', WHERE_DIR: dir })));
const files = [];
for (const d of ['2', '4']) for (const v of ['base', 'line', 'brake', 'both']) files.push(`${dir}/fd-where-${v}-d${d}.jsonl`);
console.log(keep(run(['tools/scratch/fd-where-sum.mjs', ...files])));
const variants = JSON.parse(execFileSync('node', ['-e', "process.stdout.write(require('fs').readFileSync('tools/scratch/fd-variants5.json','utf8'))"]).toString());
for (const variant of variants) for (const seed of ['1', '2', '3']) {
  const dials = Object.fromEntries(Object.entries(variant.env).filter(([k]) => k.startsWith('FDX_')));
  const query = variant.env.WIDELINE === '1' ? '&wideline=1' : '';
  const out = keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...dials }));
  console.log(`== pole ${variant.name} seed ${seed}\n` + out.split('\n').filter((l) => /FIRST|FAILED/.test(l)).join('\n'));
}
process.exit(0);
