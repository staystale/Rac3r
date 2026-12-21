// fd-job10.mjs - round 4, one slice of the field suite for a variant of fd-variants10.json (about 15 min on the PC):
// VARNAMES=push70 FIELD=4 node tools/scratch/fd-job10.mjs ; prints the totals, then every incident log line
// ("@@ name" then the file) so the tables can be made where the files are wanted (fd-bands.mjs)
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, readFileSync, readdirSync } from 'node:fs';
const dir = 'fd-where10'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir);
const run = spawnSync('node', ['tools/scratch/fd-proof.mjs'], { env: { ...process.env, VARFILE: 'tools/scratch/fd-variants10.json', LAPS: '0',
  WHERE_DIR: dir, INC_DIR: dir, SEEDS_2: '7,3,11,5,19,23', SEEDS_4: '7,3,11,5,19,23,2,4,6,8,9,13' }, encoding: 'utf8', maxBuffer: 1e9 });
console.log(run.stdout);
for (const file of readdirSync(dir).filter((name) => name.startsWith('fd-inc-'))) console.log('@@ ' + file + '\n' + readFileSync(`${dir}/${file}`, 'utf8'));
process.exit(0);
