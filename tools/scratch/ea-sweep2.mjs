// ea-sweep2.mjs (worker EA): the Semi-Slick's dry tarmac steps against the Pilot Sporty on three road
// cars at Castle Kum, difficulty 3 and 4 (or wet). node tools/scratch/ea-sweep2.mjs <wet 0|1>
import { spawnSync } from 'node:child_process';
const wet = process.argv[2] || '0';
const STEPS = (process.env.STEPS || '1.18,1.22,1.25,1.28,1.31,1.34').split(',');
const CARS = ['ashtray-j', 'focust-st', 'seven-420r'];
const run = (car, diff, tyre, tweak) => spawnSync(process.execPath, ['tools/scratch/dw-ladder.mjs',
  'castle-cum', car, tyre, '3', wet === '1' ? 'wet' : 'tarmac'], { encoding: 'utf8',
  env: { ...process.env, TYRERANGE: '1', DIFF: diff, WET: wet, TWEAK: tweak || '' } }).stdout;
for (const diff of ['3', '4']) for (const car of CARS) {
  process.stdout.write(run(car, diff, 'ms-sporty,yk-asport').replace(/"seed"/g, '"diff":' + diff + ',"seed"'));
  for (const step of STEPS) process.stdout.write(run(car, diff, 'semi-slick',
    'semi-slick:tarmac=' + step).replace(/"tyre":"semi-slick"/g, '"tyre":"semi-' + step + '"')
    .replace(/"seed"/g, '"diff":' + diff + ',"seed"'));
}
