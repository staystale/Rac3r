// n26-fit-fuji.mjs - fits the SRTM heights of the Fudji lap (n26-elev-fuji.mjs) as humps and
// dips (greedy least squares): node tools/scratch/n26-fit-fuji.mjs tools/scratch/n26-fuji-elev.json
import fs from 'node:fs';
const samples = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const base = Math.min(...samples.map((sample) => sample.h));
const target = samples.map((sample) => sample.h - base);
const shape = (r, sample, cx, cy) => {
  const dist = Math.hypot(sample.x - cx, sample.y - cy) / r;
  return dist >= 1 ? 0 : Math.cos(Math.PI / 2 * dist) ** 2;
};
const bumps = [];
let residual = target.slice();
const rms = (list) => Math.sqrt(list.reduce((sum, value) => sum + value * value, 0) / list.length);
console.log('range', Math.max(...target), 'rms start', rms(residual).toFixed(2));
for (let round = 0; round < 10; round++) {
  let best = null;
  for (const centre of samples) for (const r of [100, 150, 250, 400, 600]) {
    const column = samples.map((sample) => shape(r, sample, centre.x, centre.y));
    const norm = column.reduce((sum, value) => sum + value * value, 0);
    if (norm < 1e-6) continue;
    const gain = column.reduce((sum, value, i) => sum + value * residual[i], 0) / norm;
    const after = rms(residual.map((value, i) => value - gain * column[i]));
    if (!best || after < best.after) best = { x: centre.x, y: centre.y, r, gain, after, column };
  }
  residual = residual.map((value, i) => value - best.gain * best.column[i]);
  bumps.push({ kind: best.gain >= 0 ? 'hump' : 'dip', x: Math.round(best.x), y: Math.round(best.y),
    r: best.r, [best.gain >= 0 ? 'h' : 'd']: +Math.abs(best.gain).toFixed(1) });
  console.log(round, JSON.stringify(bumps.at(-1)), 'rms', best.after.toFixed(2));
}
console.log('base', base);
console.log(JSON.stringify(bumps));
