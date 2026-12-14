// salt wear: N passes over a salt (or dirt) strip; counts of what each cell became. SALTWEAR=1 DAKAR456=1
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import * as W from '../../src/world/wear.ts';
import { WEATHER } from '../../src/world/weather.ts';
addStageLevels();
L.setLevel('dakar-6');
const x0 = 480.27, y0 = 450.2;
const trials = 200;
const tally = (passes, trackC) => {
  const out = {}; WEATHER.trackC = trackC;
  for (let n = 0; n < trials; n++) {
    W.clearWear();
    const cx = x0 + (n % 20) * 3, cy = y0 + Math.floor(n / 20) * 3;
    const cell = W.getCell(Math.floor(cx / W.WEAR_CELL), Math.floor(cy / W.WEAR_CELL));
    if (!cell) { out.none = (out.none || 0) + 1; continue; }
    const start = cell.base;
    for (let p = 0; p < passes; p++) W.passCell(cell, 20);
    const key = start + '>' + cell.base; out[key] = (out[key] || 0) + 1;
  }
  return out;
};
for (const [passes, trackC] of [[1, 20], [2, 20], [4, 20], [8, 20], [2, 5], [2, 35]]) console.log('passes', passes, 'trackC', trackC, JSON.stringify(tally(passes, trackC)));
