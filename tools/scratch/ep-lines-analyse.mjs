// ep-lines-analyse.mjs - the AI cars' lateral offsets from the racing line (ep-run.mjs lines) vs
// the painted tracks' own spread (game/stagetracks.ts: base +-1 m, wanders 0.4 / 0.15 m).
// node tools/scratch/ep-lines-analyse.mjs <ep-level-lines.json> ...
import { readFileSync } from 'node:fs';

const lcg = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const stat = (arr) => {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b), n = arr.length;
  const mean = arr.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  return { n, mean: +mean.toFixed(2), sd: +sd.toFixed(2), p50: +sorted[n >> 1].toFixed(2),
    p90: +sorted[Math.floor(n * 0.9)].toFixed(2), max: +sorted[n - 1].toFixed(2) };
};
for (const file of process.argv.slice(2)) {
  const { level, fin, rows } = JSON.parse(readFileSync(file, 'utf8'));
  const cars = new Map();
  for (const [num, dist, lat, speed] of rows) {
    if (dist < 5 || dist > fin) continue;
    if (!cars.has(num)) cars.set(num, []);
    cars.get(num).push([dist, lat, speed]);
  }
  console.log('==', level, 'finish', Math.round(fin), 'cars', [...cars.keys()].join(','));
  const abs = [], perCar = {};
  for (const [num, list] of cars) {
    const lats = list.map((r) => r[1]);
    perCar[num] = { samples: list.length, ...stat(lats), from: Math.round(list[0][0]),
      to: Math.round(list[list.length - 1][0]), absMean: +(lats.reduce((a, b) => a + Math.abs(b), 0) / lats.length).toFixed(2) };
    for (const l of lats) abs.push(Math.abs(l));
  }
  console.log('per car lateral off the racing line (m):', JSON.stringify(perCar));
  console.log('|lateral| all cars:', JSON.stringify(stat(abs)));
  // across-car spread per 20 m bin where >= 2 cars passed: max - min of the cars' mean lateral
  const bins = new Map();
  for (const [num, list] of cars) for (const [dist, lat] of list) {
    const bin = Math.floor(dist / 20);
    if (!bins.has(bin)) bins.set(bin, new Map());
    const cell = bins.get(bin);
    if (!cell.has(num)) cell.set(num, []);
    cell.get(num).push(lat);
  }
  const ranges = [], sds = [];
  for (const cell of bins.values()) {
    if (cell.size < 2) continue;
    const means = [...cell.values()].map((l) => l.reduce((a, b) => a + b, 0) / l.length);
    ranges.push(Math.max(...means) - Math.min(...means));
    const mean = means.reduce((a, b) => a + b, 0) / means.length;
    sds.push(Math.sqrt(means.reduce((a, b) => a + (b - mean) ** 2, 0) / means.length));
  }
  console.log('across-car spread per 20 m bin, range max-min (m):', JSON.stringify(stat(ranges)));
  console.log('across-car spread per 20 m bin, sd (m):', JSON.stringify(stat(sds)));
  // painted: base U(-1,1) + 0.4 sin + 0.15 sin, same cars count
  const painted = [], pr = [];
  const nums = [...cars.keys()];
  for (let bin = 0; bin < Math.floor(fin / 20); bin++) {
    const lat = nums.map((num) => {
      const rand = lcg(Math.imul(num || 1, 2654435761));
      const base = (rand() * 2 - 1), pl = rand() * 6.283, ps = rand() * 6.283, dist = bin * 20 + 10;
      return base + 0.4 * Math.sin(dist / 120 * 6.283 + pl) + 0.15 * Math.sin(dist / 37 * 6.283 + ps);
    });
    painted.push(Math.sqrt(lat.reduce((a, b) => a + b * b, 0) / lat.length));
    pr.push(Math.max(...lat) - Math.min(...lat));
  }
  console.log('painted model, rms lateral (m):', JSON.stringify(stat(painted)), ' range:', JSON.stringify(stat(pr)));
}
