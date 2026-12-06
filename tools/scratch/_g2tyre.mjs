// _g2tyre.mjs: a car into the Stock Car tyre wall at 15, 30, 60 and 100 km/h (headless: the cones
// step, then damage.hit() as game/sim.ts does): the crash notes written (crashqueue.ts) and the
// sound each would play (audiocrash.ts pickCrash). Run from a worktree root: node tools/scratch/_g2tyre.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createCones } from '../../src/cones.ts';
import { hit } from '../../src/damage.ts';
import { takeCrashes } from '../../src/crashqueue.ts';
import { pickCrash } from '../../src/audiocrash.ts';

for (const kmh of [15, 30, 60, 100]) {
  L.setLevel('stock-car');
  const cones = createCones(), car = makeCar('hatch-rwd');
  reset(car, 100, 0, 0);
  const speed = kmh / 3.6;
  car.vx = speed;
  takeCrashes();
  const notes = [];
  for (let i = 0; i < 120 * 12; i++) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, { throttle: 0, brake: 0, steer: 0 }, PHYSICS_STEP_SECONDS);
    if (notes.length === 0) { car.vx = speed; car.vy = 0; }
    const vx0 = car.vx, vy0 = car.vy;
    cones.step(car, PHYSICS_STEP_SECONDS);
    hit(car, vx0, vy0);
    for (const note of takeCrashes()) notes.push(note);
  }
  const tyre = notes.filter((n) => n.kind === 'tyre' || n.kind === 'tyrestack');
  const picks = notes.map((n) => pickCrash(n.size, n.kind, n.isWheelHit, !!n.isKnock));
  console.log(`${String(kmh).padStart(3)} km/h: ${notes.length} notes (${tyre.length} tyre), sizes ${notes.slice(0, 8).map((n) => n.size.toFixed(1)).join(' ')}${notes.length > 8 ? ' ...' : ''}; `
    + `sounds ${picks.filter(Boolean).length}, gains ${picks.filter(Boolean).slice(0, 6).map((p) => p.tier + ':' + p.gain.toFixed(2)).join(' ')}`);
}
