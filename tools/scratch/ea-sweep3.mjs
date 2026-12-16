// ea-sweep3.mjs (worker EA): the Pirrelly Hard / Medium dry tarmac steps against the Semi-Slick (1.24)
// and the Soft on a gt car at Castle Kum, difficulty 3 and 4. node tools/scratch/ea-sweep3.mjs [car]
// STEPS=hard/medium,hard/medium,... (the tarmac grip of each)
import { spawnSync } from 'node:child_process';
const car = process.argv[2] || 'porch-gt3r';
const STEPS = (process.env.STEPS || '1.19/1.22,1.25/1.26,1.25/1.27,1.26/1.27').split(',');
const run = (diff, tweak) => spawnSync(process.execPath, ['tools/scratch/dw-ladder.mjs', 'castle-cum',
  car, 'semi-slick,p-hard,p-medium,p-soft', '3'], { encoding: 'utf8',
  env: { ...process.env, TYRERANGE: '1', DIFF: diff, TWEAK: tweak } }).stdout;
for (const diff of ['3', '4']) for (const step of STEPS) {
  const [hard, medium] = step.split('/');
  process.stdout.write(run(diff, `p-hard:tarmac=${hard};p-medium:tarmac=${medium}`)
    .replace(/"seed"/g, `"diff":${diff},"step":"${step}","seed"`));
}
