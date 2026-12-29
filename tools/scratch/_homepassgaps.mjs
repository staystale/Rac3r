// _homepassgaps.mjs - how often cars pass each home, from the numbers alone (no browser): a car's
// lap is the ring road's length over its pace (times LAP_FACTOR, measured on the flat with one
// car: about 27 s a lap), a rest out of view follows each visit (Learners.visitGapS), n cars run
// with random pace and phase; the visits are merged and counted; a police car follows a visit
// with the chance policeShare, never two in a row (ai/roamCop.ts). Prints the seconds between
// passes (mean, shortest, longest) and the police share. node tools/scratch/_homepassgaps.mjs
import { sceneOf } from '../../src/world/levels/homes/scene.ts';
import { PASSERS } from '../../src/world/levels/homes/traffic.ts';

// the flat, one car, measured on the PC: a visit every 26 to 29 s; its ring over the mean pace
const FLAT_MEASURED_LAP_S = 27.5;
const HOURS = 200, SEED = 7;
let state = SEED;
const rand = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
const between = (range) => range[0] + rand() * (range[1] - range[0]);

/**
 * The length of a home's ring road, m.
 * @param {string} id the scene id
 * @returns {number} metres
 */
function ringLength(id) {
  const pts = sceneOf(id).road.pts();
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const next = pts[(i + 1) % pts.length];
    sum += Math.hypot(next[0] - pts[i][0], next[1] - pts[i][1]);
  }
  return sum;
}

const PACE = (traffic) => traffic.paceMps ?? [8.9, 13.4];
const flatLap = ringLength('flat') / ((PACE(PASSERS.flat)[0] + PACE(PASSERS.flat)[1]) / 2);
const factor = FLAT_MEASURED_LAP_S / flatLap;
console.log(`ring/pace lap of the flat ${flatLap.toFixed(1)} s -> factor ${factor.toFixed(2)}`);

/**
 * One home's visits over a long time.
 * @param {string} key the PASSERS key
 * @param {string} id the scene id
 */
function simulate(key, id) {
  const traffic = PASSERS[key], ring = ringLength(id), horizon = HOURS * 3600;
  const cars = traffic.moving ?? 1, visits = [];
  for (let car = 0; car < cars; car++) {
    const pace = between(PACE(traffic)), lap = ring / pace * factor;
    let at = rand() * lap;
    while (at < horizon) {
      visits.push(at);
      at += lap + (traffic.visitGapS ? between(traffic.visitGapS) : 0);
    }
  }
  visits.sort((a, b) => a - b);
  const all = [], cops = [];
  let lastWasCop = false;
  for (const time of visits) {
    all.push(time);
    if (lastWasCop) { lastWasCop = false; continue; }
    if (traffic.policeShare && rand() < traffic.policeShare) {
      // (it comes on after the visit, within a lap, at 1.5 times the pace)
      const copAt = time + rand() * ring / PACE(traffic)[1] * factor / 1.5;
      all.push(copAt);
      cops.push(copAt);
      lastWasCop = true;
    }
  }
  all.sort((a, b) => a - b);
  const gaps = all.slice(1).map((time, i) => time - all[i]).filter((gap) => gap > 3);
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const copGaps = cops.slice(1).map((time, i) => time - cops[i]);
  console.log(`${key.padEnd(9)} ring ${ring.toFixed(0)} m, ${cars} car(s)`
    + `${traffic.visitGapS ? ', rest ' + traffic.visitGapS.join('-') + ' s' : ''}: passes ${all.length}`
    + ` in ${HOURS} h, a pass every ${mean.toFixed(1)} s on average, shortest ${Math.min(...gaps).toFixed(1)}`
    + `, longest ${Math.max(...gaps).toFixed(1)}`
    + (cops.length ? `; police ${(cops.length / all.length * 100).toFixed(1)} % of passes (1 in `
      + `${(all.length / cops.length).toFixed(1)}), a police car every ${(horizon / cops.length / 60).toFixed(1)} min`
      + `, shortest between two ${Math.min(...copGaps).toFixed(0)} s` : ''));
}

for (const [key, id] of [['caravan', 'caravan'], ['flat', 'flat'], ['terrace', 'terrace'], ['semi', 'semi'],
  ['detached', 'detached']]) simulate(key, id);
