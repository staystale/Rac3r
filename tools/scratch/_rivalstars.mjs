// _rivalstars.mjs - a RIVAL racer earns its own stars by your rules, and is a suspect to chase:
// running into you, into another rival, and speeding past a police car (80 and 105 mph).
import { createHeat, stepHeats } from '../../src/ai/policeHeat.ts';
const carAt = (x, vx) => ({ x, y: 0, vx, vy: 0, heading: 0, spec: { len: 4.4, wid: 1.8 }, dmg: [0, 0, 0, 0] });
const run = (list) => {
  const slots = [{ car: carAt(20, 25), police: { mode: 'cruise' } }];
  const orders = { stars: 0, dueUntil: 0, owed: 0, heats: new Map(), suspects: [] };
  const drivers = list.map(({ car, isYou, touched }) => ({ car, frame: { s: car.x, off: 5 },
    isYou: !!isYou, camera: false, touched, kind: isYou ? 'you' : 'ai', owner: null }));
  stepHeats(orders, drivers, { dt: 1 / 120, slots, cars: slots.map((slot) => slot.car),
    level: { _hw: { geo: { median: 0, centres: [], oncoming: [] } } } });
  return { stars: list.map(({ car }) => orders.heats.get(car).stars), chased: orders.suspects.length, owed: orders.owed };
};
const cases = [
  ['rival rams you', [{ car: carAt(4.5, 25), isYou: true, touched: true }, { car: carAt(0, 28), touched: true }], [0, 1]],
  ['rival rams a rival', [{ car: carAt(4.5, 25), touched: true }, { car: carAt(0, 28), touched: true }], [0, 1]],
  ['you ram a rival', [{ car: carAt(0, 28), isYou: true, touched: true }, { car: carAt(4.5, 25), touched: true }], [1, 0]],
  ['rival at 80 mph by police', [{ car: carAt(0, 35.8) }], [1]],
  ['rival at 105 mph by police', [{ car: carAt(0, 47) }], [2]]];
let bad = 0;
for (const [name, list, want] of cases) {
  const got = run(list), ok = got.stars.join() === want.join() && got.chased === 1 && got.owed > 0;
  bad += !ok;
  console.log(`${name}: stars ${got.stars}, drivers to chase ${got.chased}, police owed ${got.owed} ${ok ? 'ok' : 'WRONG'}`);
}
console.log(bad ? bad + ' WRONG' : 'ALL OK');
