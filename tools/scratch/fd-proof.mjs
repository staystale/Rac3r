// fd-proof.mjs - the PC proof run: lap times (8 levels, d0 + d4) and the field suite, ?wideline off,
// on with no brake gain (1w0) and on: node tools/scratch/fd-proof.mjs [diff for the field suite]
import { execFileSync } from 'node:child_process';
const diff = process.argv[2] || '2';
const run = (args, env = {}) => execFileSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e8 }).toString().split('\n').filter((l) => !/^venue/.test(l)).join('\n');
console.log(run(['tools/scratch/fd-batch.mjs'], { MODES: '0,1w0,1', PAR: '3' }));
for (const [name, env] of [['off', { WIDELINE: '0' }], ['on-nobrake', { WIDELINE: '1', FDX_WBRAKE: '0' }], ['on', { WIDELINE: '1' }]]) {
  const out = run(['--import', './tools/scratch/fd-preload.mjs', 'tools/aifieldsuite.mjs', diff], env);
  console.log(`== field suite d${diff} ${name}\n` + out.split('\n').filter((l) => /INCIDENTS|TOTAL/.test(l)).join('\n'));
}
process.exit(0);
