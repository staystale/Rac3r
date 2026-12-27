// laprecheck.mjs - the lap recorder's node check (?laprec=1): a lap driven by the scripted driver
// is sampled into a tape and (1) the tape comes back unchanged after packing, (2) the run is
// identical with the sampling on and off (the car's state hashed every step), (3) the store keeps
// the best 8 of a key and forgets a lap only when its post is answered OK.
//   node tools/laprecheck.mjs [level] [car]
import { createHash } from 'node:crypto';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../src/vehicle.ts';
import * as L from '../src/lab.ts';
import { createAutoDriver } from '../src/ai/autodrive.ts';
import { newLapTape, pushSample, packTape, unpackTape } from '../src/game/laptape.ts';

const levelId = process.argv[2] || 'thruston', carId = process.argv[3] || 'hatch-rwd';
const SECONDS = 40;

/**
 * Drives the scripted driver for SECONDS, sampling every 2nd step when asked.
 * @param {boolean} sample sample the car into a tape
 * @returns {{hash: string, tape: object}} the run's state hash and its tape
 */
function drive(sample) {
  L.setLevel(levelId);
  L.clearWear();
  const car = makeCar(carId), sub = L.LEVEL.subtrack;
  reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
  const driver = createAutoDriver(sub), hash = createHash('sha256'), tape = newLapTape();
  for (let at = 0; at < SECONDS / PHYSICS_STEP_SECONDS; at++) {
    L.applyGround(car, PHYSICS_STEP_SECONDS);
    const inp = driver.drive(car, PHYSICS_STEP_SECONDS);
    step(car, inp, PHYSICS_STEP_SECONDS);
    if (sample && at % 2 === 0) {
      pushSample(tape, { x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy,
        yawRate: car.yawRate, steer: inp.steer, throttle: inp.throttle, brake: inp.brake,
        handbrake: !!inp.handbrake, gear: car.gear, wheelsOff: at % 7 === 0 ? 5 : 0 });
    }
    hash.update([car.x, car.y, car.heading, car.vx, car.vy, car.yawRate, car.rpm, car.gear]
      .map((value) => value.toFixed(9)).join(','));
  }
  return { hash: hash.digest('hex'), tape };
}

const off = drive(false), on = drive(true);
let failed = false;
const verdict = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${detail}`);
  if (!ok) failed = true;
};
verdict('the run is identical with the recorder on and off', off.hash === on.hash,
  off.hash.slice(0, 12));

const packed = packTape(on.tape), back = unpackTape(packed);
const same = !!back && Object.keys(on.tape).every((key) => key === 'bad'
  || JSON.stringify(on.tape[key]) === JSON.stringify(back[key]));
verdict('a tape comes back unchanged after packing', same,
  `${packed.n} samples, ${packed.d.length} characters of packed text`);

// the store, on a fake device
const disk = new Map();
globalThis.localStorage = { getItem: (key) => disk.get(key) ?? null,
  setItem: (key, text) => disk.set(key, String(text)), removeItem: (key) => disk.delete(key) };
const { keepLap, unsentIds, sendKept, lapCount, KEEP_PER_KEY } =
  await import('../src/game/lapstore.ts');
for (let i = 0; i < 12; i++) keepLap({ id: 'lap' + i, key: 'a|b|', time: 90 - i, tape: packed });
verdict('only the best 8 laps of a key are kept', unsentIds().length === KEEP_PER_KEY
  && lapCount('a|b|') === 12, `${unsentIds().length} kept, ${lapCount('a|b|')} counted`);
let answers = 0;
const first = await sendKept(async () => answers++ !== 0);
const left = unsentIds().length;
const second = await sendKept(async () => true);
verdict('a lap is forgotten only when its post is answered OK',
  !first && left === 1 && second && unsentIds().length === 0, `${left} left after one refusal`);
process.exitCode = failed ? 1 : 0;
