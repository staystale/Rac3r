// _crashspill.mjs - ?crashspill numbers: hits of set damage from the front / rear on a front- and a
// mid-engined car; per row the oil chance, oil cells (distinct), water burst cells, engWater after,
// and the time to 115 C driving on; plus 20 rollover impacts.
//   node tools/scratch/_crashspill.mjs [seeds]        (CRASHSPILL=1 for the switch on)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { engineInit, stepEngine } from '../../src/physics/engineheat.ts';

L.setLevel('test-track');
const SEEDS = Number(process.argv[2] || 10);
const seeded = (seed) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const count = () => { let oil = 0, wet = 0;
  for (const cell of L.wearMap.values()) { if (cell.cover === 'oil') oil++; if (cell.cover === 'wet') wet++; }
  return { oil, wet }; };
const fresh = (id) => { L.clearWear(); const car = makeCar(id); reset(car, -140, -36, 0); engineInit(car); return car; };
// the closing speed that makes a hit of damage `want` from `dir` (+1 front, -1 rear)
const speedFor = (id, want, dir) => { let lo = 1, hi = 80;
  for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2, car = fresh(id);
    car.vx = 0; const amt = hit(car, dir * mid, 0, 1 / 120, seeded(7)); if (amt < want) lo = mid; else hi = mid; }
  return (lo + hi) / 2; };
const driveOn = (car) => { let timeS = 0; car.vx = 20;
  for (; timeS < 120; timeS += DT) { L.applyGround(car, DT);
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: false, shiftUp: false, shiftDown: false }, DT);
    stepEngine(car, DT); if (car.engT >= 115) return timeS.toFixed(0) + ' s'; }
  return 'none'; };
const mean = (list) => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
const rows = [];
for (const id of ['hatch-rwd', 'lambo-awd']) for (const dir of [1, -1]) for (const want of [0.2, 0.4, 0.8, 1.2]) {
  const speed = speedFor(id, want, dir), oils = [], wets = [], water = [], times = [], gotAmt = [];
  let chance = 0;
  for (let seed = 1; seed <= SEEDS; seed++) {
    const car = fresh(id); car.vx = 0; const amt = hit(car, dir * speed, 0, 1 / 120, seeded(seed));
    const cnt = count(); gotAmt.push(amt); oils.push(cnt.oil); wets.push(cnt.wet); water.push(car.engWater ?? 1);
    if (cnt.oil > 0) chance++;
    times.push(driveOn(car));
  }
  console.log(`${id} ${dir > 0 ? 'FRONT' : 'REAR '} amt ${want} (got ${mean(gotAmt)}) oil-chance ${chance}/${SEEDS}`
    + ` oil cells [${oils}] mean ${mean(oils)} | wet cells [${wets}] mean ${mean(wets)} | engWater`
    + ` ${(water.reduce((a, b) => a + b, 0) / water.length).toFixed(3)} | 115C: ${times.join(',')}`);
}
for (const id of ['hatch-rwd', 'lambo-awd']) {
  const oils = [], oldRandom = Math.random; 
  for (let seed = 1; seed <= 20; seed++) { Math.random = seeded(seed); const car = fresh(id);
    hitRoll(car, seed % 2 ? 'side' : 'roof', 1, 3); oils.push(count().oil); }
  Math.random = oldRandom;
  console.log(`${id} 20 rolls: oil cells [${oils}] mean ${mean(oils)} max ${Math.max(...oils)}`);
}
// DIRECT, on clean ground (no glass or debris to block a drop): crashOil by damage and engine share,
// the drops asked (rnd calls: 2 for the rolls, 2 per drop) and the distinct cells; crackOnHit's
// water by the crack's size
import { crashOil } from '../../src/world/oil.ts';
import { crackOnHit } from '../../src/physics/engineheat.ts';
const pad = () => { const car = fresh('hatch-rwd'); car.x = -140; car.y = -36; return car; };
for (const share of [1, 0]) for (const want of [0.2, 0.4, 0.5, 0.75, 1, 1.2, 1.5]) {
  const cells = [], drops = []; let chance = 0;
  for (let seed = 1; seed <= 200; seed++) { const car = pad(), rand = seeded(seed); let calls = 0;
    crashOil(car, want, () => { calls++; return rand(); }, share);
    if (calls > 1) { chance++; drops.push((calls - 2) / 2); cells.push(count().oil); } }
  const avg = (list) => list.length ? (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1) : '-';
  console.log(`DIRECT crashOil amt ${want} engine-end ${share ? 'NEAR' : 'FAR '}: chance ${(chance / 2).toFixed(0)}%`
    + ` drops ${Math.min(...drops, 99)}-${Math.max(0, ...drops)} mean ${avg(drops)}`
    + ` distinct cells ${Math.min(...cells, 99)}-${Math.max(0, ...cells)} mean ${avg(cells)}`);
}
for (const size of [0, 0.2, 0.5, 1]) {
  const wet = [], water = [];
  for (let seed = 1; seed <= 200; seed++) { const car = pad(); crackOnHit(car, 0.15 + 0.45 * size, seeded(seed));
    wet.push(count().wet); water.push(Math.round((1 - car.engWater) * 60)); }
  const avg = (list) => (list.reduce((a, b) => a + b, 0) / list.length).toFixed(1);
  console.log(`DIRECT crackOnHit size ${size}: water taken ${Math.min(...water)}-${Math.max(...water)} cells`
    + ` (mean ${avg(water)}), distinct wet cells ${Math.min(...wet)}-${Math.max(...wet)} mean ${avg(wet)}`);
}
