// fc-hwflow.mjs - the highway finish with a field, headless: four racers on the grid slots, each
// carried at the same speed from the green (as the rolling start does), the flow's finish line
// is the green line + the distance for all of them; the rows behind cross it later.
// node tools/scratch/fc-hwflow.mjs
import * as H from '../../src/highway.ts';
import * as L from '../../src/lab.ts';
import { createHwFlow, hwGreenS, hwPoleS, hwSlot } from '../../src/highwayrace.ts';

H.addHighwayLevel();
const level = H.createHighway(4242, 'motorway');
level.id = 'fc';
L.LEVELS.push(level);
L.setLevel(level.id);
const green = hwGreenS(level), pole = hwPoleS(level);
const slots = [0, 1, 2, 3];
const cars = slots.map((slot) => ({ num: slot + 1, spec: { paint: '#fff' }, vx: 0, vy: 0,
  _hwf: { s: pole - hwSlot(level, slot).backM + 260, off: 0, v: 25 } }));
const flow = createHwFlow({ lv: level, cars: cars.map((car, index) => ({ car, player: index === 3 })),
  visible: () => true, finish: { m: 5000 } });
let time = 0;
const dt = 1 / 120;
while (flow.state !== 'done' && time < 400) {
  for (const car of cars) car._hwf.s += 25 * dt;
  flow.step(dt);
  time += dt;
}
const entries = flow.entries.map((entry) => ({ slot: entry.car.num - 1, doneT: +(entry.doneT ?? -1).toFixed(2) }));
console.log(JSON.stringify({ green, pole, finishS: flow.finish.s, finishMinusGreen: flow.finish.s - green,
  endWhy: flow.endWhy, flowT: +flow.t.toFixed(2), entries,
  results: flow.results.map((row) => ({ pos: row.pos, num: row.num, done: row.done, distKm: +(row.dist / 1000).toFixed(2) })) }));
process.exit(0);
