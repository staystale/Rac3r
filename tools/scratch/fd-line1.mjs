import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { racingLine } = await import('../../src/ai/line.ts');
L.setLevel(process.argv[2]);
const line = racingLine(L.LEVEL), n = line.n;
const i0 = +process.argv[3], a = +process.argv[4], b = +process.argv[5];
const o = [], R = [];
for (let i = a; i <= b; i += 1) { const p = line.pts[(i + n) % n]; o.push(p.off.toFixed(2)); R.push(Math.round(p.R)); }
console.log('off', o.join(' ')); console.log('R  ', R.join(' '));
process.exit(0);
