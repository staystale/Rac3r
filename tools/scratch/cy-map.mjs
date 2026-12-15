// cy-map.mjs - THE SUSTAINABLE-ANGLE MAP (docs/specs/drift.md 10.8): the slide controller on the skid pan at race spec,
// aim A deg at speed V on radius R, the angle held and the share of the time it is held. S13ROAD=1 DRIFTSPEC=1 set here.
// R=22,28,35,45 V=10,12,14,16,18,20 AIM=0.3,0.4,0.5,0.6 SECS=12 node tools/scratch/cy-map.mjs
process.env.S13ROAD ??= '1'; process.env.DRIFTSPEC ??= '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { driftStep, newDriftState } = await import('../../src/ai/driftControl.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const E = process.env, id = E.CAR || 'drift-s13', list = (k, d) => (E[k] || d).split(',').map(Number);
const rows = [];
for (const R of list('R', '22,28,35,45')) for (const V of list('V', '10,12,14,16,18,20')) for (const aim of list('AIM', '0.3,0.4,0.5,0.6')) {
  const car = makeCar(id); fitDriftBuild(car, id); reset(car, R, 0, Math.PI / 2);
  const st = newDriftState(3), ask = { angle: aim, skill: 1 };
  let t = 0; while (t < 5) { const v = Math.hypot(car.vx, car.vy); step(car, { steer: 0, throttle: v < V ? 1 : 0, brake: 0, handbrake: 0 }, dt); t += dt; }
  const CX = car.x - R, CY = car.y; t = 0; let n = 0, held = 0, ang = 0, vs = 0, rad = 0, bad = 0; const SECS = Number(E.SECS ?? 12);
  while (t < SECS + 4) {
    const fx = car.x + Math.cos(car.heading) * car.spec.lf, fy = car.y + Math.sin(car.heading) * car.spec.lf;
    const look = (2 + Math.hypot(car.vx, car.vy) * 0.15) / R;
    const o = driftStep(car, { hAhead: Math.atan2(car.y - CY, car.x - CX) + look + Math.PI / 2, cross: R - Math.hypot(fx - CX, fy - CY), kappa: 1 / R, vWant: V }, ask, st, dt);
    step(car, { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake }, dt); t += dt;
    if (t > 4) { n++; const radius = Math.hypot(car.x - CX, car.y - CY), sp = Math.hypot(car.vx, car.vy);
      // HELD: the angle within 40 % of the aim and the speed 70 % of V or more (the radius it runs at is reported)
      if (st.angle > 0.6 * aim && st.angle < 1.4 * aim && sp > 0.7 * V) { held++; ang += st.angle; vs += sp; rad += radius; } }
  }
  rows.push({ R, V, aim: +(aim * 57.3).toFixed(0), heldPct: Math.round(100 * held / n), angle: held ? +(ang / held * 57.3).toFixed(0) : 0, v: held ? +(vs / held).toFixed(1) : 0, a_lat: held ? +((vs / held) ** 2 / (rad / held)).toFixed(1) : 0 });
}
for (const r of rows) console.log(JSON.stringify(r));
