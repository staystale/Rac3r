// ea-sweep.mjs (worker EA): the Pilot Sporty grip steps on three road cars at Castle Kum, with the
// A-Sport, Tarmac Rally and Semi-Slick beside it. node tools/scratch/ea-sweep.mjs <level> <wet 0|1> <diff>
import { spawnSync } from 'node:child_process';
const [level = 'castle-cum', wet = '0', diff = '4'] = process.argv.slice(2);
const STEPS = (process.env.STEPS || '1.18/1.10,1.20/1.12,1.22/1.14,1.24/1.16,1.26/1.18').split(',');
const CARS = (process.env.CARS || 'ashtray-j,focust-st,seven-420r').split(',');
const REFS = process.env.REFS || 'yk-asport,tarmac-rally,semi-slick,ms-rain';
const ladder = (car, tyres, tweak) => spawnSync(process.execPath, [
  'tools/scratch/dw-ladder.mjs', level, car, tyres, '3', wet === '1' ? 'wet' : 'tarmac'], { encoding: 'utf8',
  env: { ...process.env, TYRERANGE: '1', DIFF: diff, WET: wet, TWEAK: tweak || '' } }).stdout;
for (const car of CARS) {
  process.stdout.write(ladder(car, REFS));
  for (const step of STEPS) {
    const [tar, wetGrip] = step.split('/');
    process.stdout.write(ladder(car, 'ms-sporty', 'ms-sporty:tarmac=' + tar + ',wet=' + wetGrip)
      .replace(/"tyre":"ms-sporty"/g, '"tyre":"sporty-' + step + '"'));
  }
}
