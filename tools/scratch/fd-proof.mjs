// fd-proof.mjs - the PC proof run: lap times (levels, d0 + d4) and the field suite for each VARIANT
// (see fd-batch.mjs): VARIANTS='[...]' LEVELS=a,b FIELD=2 node tools/scratch/fd-proof.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const variants = JSON.parse(process.env.VARIANTS || readFileSync(process.env.VARFILE, 'utf8')).filter((variant) => !process.env.VARNAMES || process.env.VARNAMES.split(',').includes(variant.name)), diffs = (process.env.FIELD || '2').split(',');
const run = (args, env = {}) => execFileSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e8 }).toString().split('\n').filter((l) => !/^venue/.test(l)).join('\n');
if (process.env.LAPS !== '0') console.log(run(['tools/scratch/fd-batch.mjs', process.env.LEVELS || ''].filter(Boolean), { PAR: '3' }));
for (const diff of diffs) {
  for (const variant of variants) {
    const out = run(['--import', './tools/scratch/fd-preload.mjs', 'tools/scratch/fd-fieldsuite.mjs', diff], { ...variant.env, ...(process.env['SEEDS_' + diff] ? { SEEDS: process.env['SEEDS_' + diff] } : {}), ...(process.env.WHERE_DIR ? { WHERE_OUT: `${process.env.WHERE_DIR}/fd-where-${variant.name}-d${diff}.jsonl`, INC_OUT: `${process.env.INC_DIR}/fd-inc-${variant.name}-d${diff}.jsonl` } : {}) });
    console.log(`== field suite d${diff} ${variant.name}\n` + out.split('\n').filter((l) => /INCIDENTS diff|TOTAL/.test(l)).join('\n'));
  }
}
process.exit(0);
