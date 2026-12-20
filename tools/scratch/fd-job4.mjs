// fd-job4.mjs - the pole car's first brake, per seed in its own process, off / on / on with no brake
// gain (rows printed), then the field suite at d4 for the variants of fd-variants4.json
import { execFileSync } from 'node:child_process';
const run = (args, env = {}) => {
  try { return execFileSync('node', args, { env: { ...process.env, ...env }, maxBuffer: 1e9 }).toString(); }
  catch (err) { return String(err.stdout || '') + ' FAILED ' + String(err.stderr || err).slice(0, 300); }
};
const keep = (text) => text.split('\n').filter((l) => !/^venue/.test(l)).join('\n');
for (const [name, query, env] of [['off', '', {}], ['on', '&wideline=1', {}], ['on gain 0', '&wideline=1', { FDX_WBRAKE: '0' }]]) {
  for (const seed of ['1', '2', '3']) {
    console.log(`== pole car ${name} seed ${seed}\n` + keep(run(['tools/scratch/fd-polebrake.mjs'], { SEEDS: seed, RAC3R_QUERY: query, ...env })));
  }
}
console.log(keep(run(['tools/scratch/fd-proof.mjs'], { LAPS: '0', FIELD: '4', VARFILE: 'tools/scratch/fd-variants4.json' })));
process.exit(0);
