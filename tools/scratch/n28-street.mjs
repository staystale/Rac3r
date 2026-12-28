// n28-street.mjs - THE SPREAD OF A STREET RACE'S FIELD: five rivals dealt as a street race deals them
// (story/careerramp.ts rampTune, one point of the plain ramp for all; cars of one class at stock),
// each driven alone on an empty motorway for T seconds from the roll: how far each gets.
//   node tools/scratch/n28-street.mjs [REPS] [SEEDS] [CAR of the class] [T]
import { LINK_NAMES } from './n28-link.mjs';
for (const name of LINK_NAMES) process.env[name.toUpperCase()] = '1';
const [reps = '5,102,350', seeds = '3', base = 'fjord-kar', T = '90'] = process.argv.slice(2);
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const H = await import('../../src/highway.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { hwFrames, hwGrid } = await import('../../src/highwayrace.ts');
const { rampTune } = await import('../../src/story/careerramp.ts');
const { classMates, canBeRival } = await import('../../src/carclass.ts');
H.addHighwayLevel();
const mates = classMates(base, null, null).filter((id) => canBeRival(id) && id !== base);
for (const rep of reps.split(',').map(Number)) for (let seed = 1; seed <= +seeds; seed++) {
  const level = H.createHighway(4242 + seed, 'motorway'), out = [], tune = rampTune(2, rep, seed * 7919);
  level.id = 'street' + rep + seed; L.LEVELS.push(level);
  for (let i = 0; i < 5; i++) {
    L.setLevel(level.id);
    const id = mates[(seed * 3 + i * 5) % mates.length], car = makeCar(id.split('#')[0]), at = hwGrid(level, 0), traits = aiTraits(2, i, 5, seed * 7919, tune);
    reset(car, at.x, at.y, at.h);
    const drv = createAIDriver(level, traits);
    car.mods.power *= traits.power ?? 1;
    let from = null, top = 0;
    for (let t = 0; t < +T; t += DT) {
      hwFrames(level, [car]);
      from ??= car._hwf?.s;
      const wish = drv.drive(car, DT, { cars: [], hold: false });
      L.barrierClamp(car); L.solidClamp(car); L.applyGround(car, DT); step(car, wish, DT);
      H.stepHighway(level, car);
      top = Math.max(top, Math.hypot(car.vx, car.vy) * 3.6);
    }
    out.push([Math.round(car._hwf.s - from), Math.round(top), traits.skill.toFixed(2), id]);
  }
  out.sort((one, two) => two[0] - one[0]);
  const m = out.map((each) => each[0]);
  console.log('STREET rep', rep, 'seed', seed, '| m in', T, 's', m.join(' '), '| first to last', ((1 - m[4] / m[0]) * 100).toFixed(1) + ' %', '| biggest hole', (Math.max(...m.slice(1).map((each, i) => m[i] - each)) / m[0] * 100).toFixed(1) + ' %', '|', out.map((each) => each[3] + ' skill ' + each[2] + ' top ' + each[1]).join(', '));
}
