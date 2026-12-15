// cy-sweep.mjs - cy-qsall for several GAINS settings in turn (the PC has no sh): the last DIFFS lines of each.
// node tools/scratch/cy-sweep.mjs '{}' '{"feintS":0.3}' ...   (env as cy-qsall: SEEDS, DIFFS, field switches)
import { spawnSync } from 'node:child_process';
for (const g of process.argv.slice(2)) {
  const run = spawnSync('node', ['tools/scratch/cy-qsall.mjs'], { env: { ...process.env, G: g }, encoding: 'utf8' });
  const lines = run.stdout.trim().split('\n'), n = (process.env.DIFFS ?? '0,1,2,3,4').split(',').length;
  console.log('G=' + g); console.log(lines.slice(-n).join('\n'));
}
