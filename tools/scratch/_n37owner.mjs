// _n37owner.mjs - the owner's recorded laps turned into per-metre profiles (and their legality):
//   node _n37owner.mjs <folder of lap json> <out json>
// Per lap: the facts, the profile (arrays a metre), the corners of its level, and the lap's
// legality: wheels past the track edge (share of the lap, the furthest, where, on what ground).
import fs from 'node:fs';
import { makeCar } from '../../src/vehicle.ts';
import { L, prepLevel, cornersOf, profileOf } from './_n37lib.mjs';

const [dir, out] = process.argv.slice(2);
const cache = new Map();
const rows = [];
const round = (list, places = 2) => Array.from(list, (one) => (typeof one === 'number'
  ? +one.toFixed(places) : one));
for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.json')).sort()) {
  const lap = JSON.parse(fs.readFileSync(`${dir}/${file}`, 'utf8'));
  if (!cache.has(lap.level)) {
    const lv = prepLevel(lap.level);
    cache.set(lap.level, { lv, corners: cornersOf(lv) });
  }
  const { lv, corners } = cache.get(lap.level);
  L.setLevel(lap.level);   // (the level's ground under the wheels for this lap)
  const car = makeCar(lap.car);
  const prof = profileOf(lv, lap.samples, car.spec);
  if (!prof) { console.log(file, 'NOT A LAP OF THE LEVEL'); continue; }
  // legality: past the edge by how much, where, on what
  let offM = 0, furthest = 0, at = 0, surfaces = {};
  for (let m = 0; m < prof.n; m++) if (prof.edge[m] > 0) {
    offM++;
    surfaces[prof.surf[m]] = (surfaces[prof.surf[m]] || 0) + 1;
    if (prof.edge[m] > furthest) { furthest = prof.edge[m]; at = m; }
  }
  const lapTime = prof.t[prof.n - 1];
  rows.push({ file, level: lap.level, car: lap.car, time: lap.time, flying: lap.flying, tyre: lap.tyre,
    weather: lap.weather, levels: lap.levels, build: lap.build, aids: lap.aids, ai: lap.ai,
    offSamples: lap.offSamples, total: lv.total, width: lv.width, profTime: +lapTime.toFixed(3),
    legality: { offShare: +(offM / prof.n).toFixed(4), furthestM: +furthest.toFixed(2), at, surfaces },
    prof: { n: prof.n, t: round(prof.t, 3), v: round(prof.v, 2), lat: round(prof.lat, 2),
      steer: round(prof.steer, 3), thr: round(prof.thr, 2), brk: round(prof.brk, 2),
      slip: round(prof.slip, 3), edge: round(prof.edge, 2), surf: prof.surf, hb: round(prof.hb, 0),
      ax: round(prof.ax, 2), ay: round(prof.ay, 2) },
    corners });
  console.log(file.slice(0, 52).padEnd(54), 'time', lap.time, 'prof', lapTime.toFixed(2), 'off', (100 * offM / prof.n).toFixed(1) + '%',
    'furthest', furthest.toFixed(2), 'at', at, JSON.stringify(surfaces));
}
fs.writeFileSync(out, JSON.stringify(rows));
console.log('wrote', out, rows.length, 'laps');
