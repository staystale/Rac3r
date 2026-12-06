// a scan across a car's front axle line on a screenshot (heading 0): runs of colour from the car's
// left to its right, in screen px, with the wheel runs marked; node tools/scratch/_wheelscan.mjs <png> <ppm> <axleM> <W> <H>
import { readFileSync } from 'node:fs';
import { decodePng } from '../lib/png.mjs';
const [file, ppmArg, axleArg] = process.argv.slice(2);
const png = decodePng(readFileSync(file)), { width, height, rgba } = png;
const ppm = Number(ppmArg), x = Math.round(width / 2 + Number(axleArg) * ppm);
const runs = []; let prev = null;
for (let y = 0; y < height; y++) {
  const i = (y * width + x) * 4, key = rgba[i] + ',' + rgba[i + 1] + ',' + rgba[i + 2];
  if (!prev || prev.key !== key) { prev = { key, from: y, to: y }; runs.push(prev); } else prev.to = y;
}
console.log(runs.filter(r => r.to - r.from >= 1 || true).map(r => `${r.from}-${r.to}:${r.key}`).join('  '));
