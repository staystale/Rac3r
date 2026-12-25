// n25d-fd.mjs - the final drive that tops a car out at a speed at its limiter in top gear.
// node tools/scratch/n25d-fd.mjs <width> <aspect> <rim> <redline> <topGear> <kph>
import { tyreR } from '../../src/realcars.ts';
const [width, aspect, rim, redline, top, kph] = process.argv.slice(2).map(Number);
const radius = tyreR(width, aspect, rim);
const metresPerSecond = kph / 3.6;
console.log('wheelR', radius.toFixed(4), 'final drive', (redline * 2 * Math.PI * radius / 60
  / (top * metresPerSecond)).toFixed(2));
