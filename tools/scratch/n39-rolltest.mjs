// n39-rolltest.mjs - scripted rollover tests on flat warm tarmac, one process per switch setting
// (ROLLSENSE=1 / LOWSTAY=1 in the environment). Measure only.
//   node n39-rolltest.mjs steady|flick|seventy|table
//   steady: lowest speed (m/s, then mph) at which a held steer lifts the car, per car and lock
//   flick: lowest speed at which a side to side flick (half period 0.45 s) lifts it
//   seventy: 70 mph, full lock held 3 s: lift time and peak pull, Volvos at SUSPENSION stock/5/10
//   table: SUSPENSION 1..10, tip point against steady cornering grip, the cars named in CARS
for (const name of ['ROLLSENSE', 'LOWSTAY']) if (process.env[name] === undefined) delete process.env[name];
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const { SURFACES } = await import('../../src/lab.ts');
const { applyTyre } = await import('../../src/cars.ts');
const { levelMods, stockLevels } = await import('../../src/carlevels.ts');
const { levelSpecOf } = await import('../../src/levelspec.ts');
const { tipPoint, stepTipping } = await import('../../src/physics/tip.ts');
const MPH = 0.44704, G = 9.81;
const CARS = (process.env.CARS || 'transfit-van,strange-l322,estate-4x4,volvoh-850t5r,mxfiver-na').split(',');

function make(id, suspension) {
  const car = makeCar(id);
  car.spec = { ...car.spec };
  const stock = stockLevels(id);
  const levels = stock ? { ...stock, ...(suspension ? { suspension } : {}) } : null;
  if (levels) {
    Object.assign(car.mods, levelMods(id, levels));
    Object.assign(car.spec, levelSpecOf(id, levels));
  }
  reset(car, 0, 0, 0);
  const opt = car.spec.tyreOpt || [65, 110];
  car.tyreT = Array(4).fill(car.spec.tyre?.peak ?? (opt[0] + opt[1]) / 2);
  car.surface = SURFACES.tarmac;
  car.gear = 3;
  return car;
}

/** Runs a steer pattern at a speed; returns the lift time (s) or null, and the peak pull in g. */
function run(id, suspension, speed, steerAt, seconds) {
  const car = make(id, suspension);
  car.vx = speed;
  const heat = [...car.tyreT];
  let peak = 0;
  for (let k = 0; k * DT < seconds; k++) {
    car.surface = SURFACES.tarmac;
    car.tyreT = [...heat];
    const input = { steer: steerAt(k * DT), throttle: car.t.vLong < speed ? 0.5 : 0, brake: 0,
      handbrake: 0 };
    step(car, input, DT);
    stepTipping(car, DT);
    peak = Math.max(peak, Math.abs(car._tipPull || 0) / G);
    if (car.roll) return { lift: k * DT, peak };
  }
  return { lift: null, peak };
}

/** Steady cornering grip, g (the n28 table's method). */
function grip(id, suspension) {
  const v0 = 22;
  let best = 0;
  for (let steer = 0.04; steer <= 0.6; steer += 0.04) {
    const car = make(id, suspension), heat = [...car.tyreT];
    car.vx = v0;
    let sum = 0, n = 0, bad = false;
    for (let k = 0; k * DT < 3.5 && !bad; k++) {
      car.surface = SURFACES.tarmac;
      car.tyreT = [...heat];
      step(car, { steer, throttle: car.t.vLong < v0 ? 0.5 : 0, brake: 0, handbrake: 0 }, DT);
      if (Math.abs(Math.atan2(car.t.vLat, Math.abs(car.t.vLong))) > 0.2) bad = true;
      if (k * DT > 2.5) { sum += Math.abs(car.t.vLong * car.yawRate); n++; }
    }
    if (!bad && n) best = Math.max(best, sum / n / G);
  }
  return best;
}

const mode = process.argv[2] || 'steady';
const tag = `ROLLSENSE=${process.env.ROLLSENSE ? 1 : 0} LOWSTAY=${process.env.LOWSTAY ? 1 : 0}`;
console.log('##', mode, tag);
if (mode === 'steady' || mode === 'flick') {
  for (const id of CARS) {
    const out = [];
    for (const lock of (mode === 'steady' ? [1, 0.5] : [1])) {
      let found = null;
      for (let speed = 8; speed <= 50 && found === null; speed += 1) {
        const pattern = mode === 'steady' ? () => lock
          : (time) => (Math.floor(time / 0.45) % 2 ? -lock : lock);
        const result = run(id, 0, speed, pattern, mode === 'steady' ? 4 : 6);
        if (result.lift !== null) found = speed;
      }
      out.push(`lock ${lock}: ${found === null ? 'no lift to 50 m/s' : `${found} m/s = ${(found / MPH).toFixed(0)} mph`}`);
    }
    console.log(id.padEnd(18), 'tipG', (tipPoint(make(id, 0)) / G).toFixed(2), '|', out.join(' | '));
  }
}
if (mode === 'seventy') {
  for (const id of ['estate-4x4', 'volvoh-850t5r']) {
    for (const level of [0, 5, 10]) {
      const label = level ? 'SUSP ' + level : 'SUSP stock';
      const result = run(id, level, 70 * MPH, () => 1, 3);
      console.log(id.padEnd(15), label.padEnd(11), 'tipG', (tipPoint(make(id, level)) / G).toFixed(2),
        'peak pull g', result.peak.toFixed(2), result.lift === null ? 'no lift' : 'LIFT at ' + result.lift.toFixed(2) + ' s');
    }
  }
}
if (mode === 'table') {
  for (const id of CARS) {
    console.log(id, 'level | tip g | grip g | tip/grip');
    for (let level = 1; level <= 10; level++) {
      const tip = tipPoint(make(id, level)) / G, hold = grip(id, level);
      console.log(' ', String(level).padStart(2), tip.toFixed(3), hold.toFixed(3), (tip / hold).toFixed(3));
    }
  }
}
