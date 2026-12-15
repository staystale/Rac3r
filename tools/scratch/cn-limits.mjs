// cn-limits.mjs - what the park step's limits mean in metres and degrees (the engine's own share
// judge on the school car): the largest offset across / along the bay, and the largest heading off
// it, that still pass with the other two perfect; and the same for the line rule.
import { shareInBox } from '../../src/world/pitpick.ts';
const car = { spec: { len: 3.595, wid: 1.595 } };
const TOL = 0.15, MIN = 0.9;
const bays = { 'forward bay A (5.5 x 2.8)': [5.5, 2.8], 'reverse bay B (4.8 x 2.4)': [4.8, 2.4], 'coned box (6 x 3)': [6, 3] };
const share = (len, wid, across, along, deg) => {
  car.x = along; car.y = across; car.heading = (deg * Math.PI) / 180;
  return shareInBox(car, { x: 0, y: 0, heading: 0, len: len + 2 * TOL, wid: wid + 2 * TOL, side: 0 }, 9, 5);
};
const largest = (fn) => { let best = 0; for (let v = 0; v <= 3; v += 0.01) if (fn(v) >= MIN) best = v; return +best.toFixed(2); };
for (const [name, [len, wid]] of Object.entries(bays)) {
  const across = largest((v) => share(len, wid, v, 0, 0));
  const along = largest((v) => share(len, wid, 0, v, 0));
  let deg = 0; for (let d = 0; d <= 40; d += 0.5) if (share(len, wid, 0, 0, d) >= MIN) deg = d;
  console.log(name, 'offset across <= ' + across + ' m, along <= ' + along + ' m, heading <= ' + deg + ' deg by share alone (rule: 8 deg)');
}
