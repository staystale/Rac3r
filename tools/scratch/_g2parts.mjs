// _g2parts.mjs: car parts' sound notes, headless (stock-car level, the cones step + throwParts as
// game/sim.ts runs them): a big pile-up of 5 cars into the wall, 4 parts thrown from each, the
// notes per second by cause, the slides, and one car driving over a lying bumper and a mirror,
// pushing a bumper along. node tools/scratch/_g2parts.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createCones } from '../../src/cones.ts';
import { throwParts } from '../../src/world/debris.ts';
import { takePartNotes, activePartSlides } from '../../src/crashqueue.ts';

L.setLevel('stock-car');
const cones = createCones();
// ---- 1. a pile-up
const cars = [];
for (let i = 0; i < 5; i++) {
  const car = makeCar('hatch-rwd');
  reset(car, 60 + i * 3, -4 + i * 2, 0);
  car.vx = 28;
  car.partSpawn = [{ corner: 0, kind: 'bumper' }, { corner: 1, kind: 'mirror' },
    { corner: 2, kind: 'panel' }, { corner: 3, kind: 'wing' }];
  cars.push(car);
}
takePartNotes();
const secs = [];
for (let i = 0; i < 120 * 6; i++) {
  throwParts(cars, cones);
  for (const car of cars) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, { throttle: 0, brake: 0, steer: 0 }, PHYSICS_STEP_SECONDS);
    cones.step(car, PHYSICS_STEP_SECONDS);
  }
  const sec = Math.floor(i / 120);
  const bucket = secs[sec] ??= { off: 0, hit: 0, over: 0, slideSteps: 0 };
  for (const note of takePartNotes()) bucket[note.why]++;
  if (activePartSlides().length) bucket.slideSteps++;
}
console.log('PILE-UP (5 cars, 20 parts), part notes per sim second [off hit over | steps with a slide]:');
secs.forEach((b, s) => console.log(`  s${s}: off ${b.off} hit ${b.hit} over ${b.over} | slides ${b.slideSteps}/120`));

// ---- 2. a car meets lying parts: driven over (a bumper, a mirror), and one pushed along
function lying(kind, x, y, mass, r) {
  return { kind, mode: kind, part: true, mass, r, x, y, vx: 0, vy: 0, ang: 0, spin: 0, down: 0,
    moved: false, hitCount: 0, rollDist: 0, flipPhase: 0, flipSpeed: 0, wobblePhase: 0,
    wobbleAmp: 0, overChance: 0.6, fade: 1 };
}
for (const [label, overChance] of [['driven over (overChance 1)', 1], ['hit and pushed (overChance 0)', 0]]) {
  L.setLevel('stock-car');
  const lone = createCones();
  lone.list.length = 0;
  lone.add({ ...lying('bumper', 80, 0, 8, 0.8), overChance });
  lone.add({ ...lying('mirror', 90, 0, 1, 0.15), overChance });
  lone.rebuildGrid();
  const car = makeCar('hatch-rwd');
  reset(car, 60, 0, 0);
  const counts = { off: 0, hit: 0, over: 0 }, slideSteps = { n: 0, max: 0 };
  takePartNotes();
  for (let i = 0; i < 120 * 6; i++) {
    car.vx = 6; car.vy = 0;
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    step(car, { throttle: 0, brake: 0, steer: 0 }, PHYSICS_STEP_SECONDS);
    lone.step(car, PHYSICS_STEP_SECONDS);
    for (const note of takePartNotes()) counts[note.why]++;
    const slides = activePartSlides();
    if (slides.length) { slideSteps.n++; slideSteps.max = Math.max(slideSteps.max, ...slides.map((s) => s.speed)); }
  }
  console.log(`CAR AT 6 m/s, ${label}: notes off ${counts.off} hit ${counts.hit} over ${counts.over}; slide steps ${slideSteps.n}/720, top part speed ${slideSteps.max.toFixed(1)} m/s`);
}
