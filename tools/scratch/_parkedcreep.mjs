// tools/scratch/_parkedcreep.mjs - R1 of docs/specs/parked-vehicles.md: how far a parked car
// drifts in 60 s on a slope, handbrake only (ai/standing.ts STANDING_INPUT) against the old
// brake 1 + handbrake 1 (ai/trafficBreak.ts PARKED). The slope force is put in by hand after
// applyGround (flat ground), facing uphill. node tools/scratch/_parkedcreep.mjs
process.env.TCMAP = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
L.setLevel('testcentre');
const HAND = { steer: 0, throttle: 0, brake: 0, handbrake: 1, reverse: 0 };
const BOTH = { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 };
function drift(id, grade, input, facing) {
  const car = makeCar(id);
  reset(car, -200, -150, facing);
  for (let tick = 0; tick < 60 * 120; tick++) {
    L.applyGround(car, DT);
    car.slopeLong = -(car.spec.mass || 1500) * 9.81 * grade;
    step(car, input, DT);
  }
  return Math.hypot(car.x + 200, car.y + 150);
}
for (const id of ['hatch-rwd', 'transfit-van', 'saloon-fwd']) {
  const out = [];
  for (const grade of (process.env.GRADES || '0.05,0.1,0.15,0.2,0.3').split(',').map(Number)) {
    out.push(`${(grade * 100) | 0}%: hand ${drift(id, grade, HAND, 0).toFixed(2)} both ${drift(id, grade, BOTH, 0).toFixed(2)}`);
  }
  console.log(id.padEnd(13), out.join(' | '));
}
