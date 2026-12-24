// _wakegap.mjs - THE TOW BY BUMPER GAP: a follower behind each vehicle at 2-25 m of clear air, at
// 90 km/h and 160 km/h: the drag it loses, and the drag the one in front loses (the push), %.
// node tools/scratch/_wakegap.mjs
import { wakeStep } from '../../src/physics/wake.ts';
import { makeCar } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
const place = (car, x, v) => Object.assign(car, { x, y: 0, heading: 0, vx: v, vy: 0 });
for (const kph of [90, 160]) for (const [behind, front, trailer] of [['hatch-fwd', 'hatch-fwd'],
  ['naffcar', 'naffcar'], ['f1t-freeari', 'f1t-freeari'], ['mini-fwd', 'mini-fwd'],
  ['hatch-fwd', 'transfit-lwb'], ['hatch-fwd', 'skool-bus'], ['skool-bus', 'skool-bus'],
  ['hatch-fwd', 'scanyah-r450', 'curtain']]) {
  const speed = kph / 3.6, lead = place(makeCar(front), 0, speed), rear = makeCar(behind);
  if (trailer) { lead.trailerChoice = trailer; attachTrailer(lead); }
  const last = lead.trailer || lead;
  const cells = [0.5, 2, 4, 8, 15, 25].map((gap) => {
    place(rear, last.x - last.spec.len / 2 - gap - rear.spec.len / 2, speed);
    wakeStep([lead, rear]);
    return `${gap}m ${(100 * (1 - rear.dragMul)).toFixed(0)}/${(100 * (1 - lead.dragMul)).toFixed(1)}`;
  });
  console.log(kph, `${behind} (${rear.spec.len}) behind ${front}${trailer ? '+trailer' : ''} (${last.spec.len})`, cells.join('  '));
}
