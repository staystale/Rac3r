// _rivalcrash.mjs - does running into a RIVAL racer beside a police car give a star, wherever the
// nearest traffic car is? You at 40 m/s hit a rival at 25 m/s; a traffic car 60 m ahead or behind
// at 25 m/s. The one that ran into the other gets the star, the one hit does not.
import { createHeat, stepHeats } from '../../src/ai/policeHeat.ts';
const carAt = (x, vx) => ({ x, y: 0, vx, vy: 0, heading: 0, spec: { len: 4.4, wid: 1.8 }, dmg: [0, 0, 0, 0] });
let bad = 0;
for (const trafficX of [60, -60, null]) {
  const you = carAt(0, 28), rival = carAt(4.5, 25), cop = carAt(20, 25);
  const slots = [{ car: cop, police: { mode: 'cruise' } }];
  if (trafficX != null) slots.push({ car: carAt(trafficX, 25) });
  const orders = { stars: 0, dueUntil: 0, owed: 0, heats: new Map(), suspects: [] };
  const driver = (car, isYou) => ({ car, frame: null, isYou, camera: false, touched: true, kind: isYou ? 'you' : 'ai', owner: null });
  const drivers = [driver(you, true), driver(rival, false)];
  const level = { _hw: { geo: { median: 0, centres: [], oncoming: [] } } };
  stepHeats(orders, drivers, { dt: 1 / 120, level, slots, cars: slots.map((slot) => slot.car) });
  const got = [you, rival].map((car) => orders.heats.get(car).offences.join() || '-');
  const ok = got[0] === 'crash' && got[1] === '-';
  bad += !ok;
  console.log(`traffic at ${trafficX}: you ${got[0]}, rival ${got[1]} ${ok ? 'ok' : 'WRONG'}`);
}
console.log(bad ? bad + ' WRONG' : 'ALL OK');
