// cy-panai.mjs - the one AI's slide controller on the skid pan at race spec, with the rear axle's telemetry averaged
// over the held slide: the closed-loop answer to "can the car hold 30 deg+". R, V, AIM (rad), SECS. FIT=1 (default).
process.env.S13ROAD ??= '1'; process.env.DRIFTSPEC ??= '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { driftStep, newDriftState } = await import('../../src/ai/driftControl.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const E = process.env, id = E.CAR || 'drift-s13';
for (const R of (E.R || '30').split(',').map(Number)) for (const V of (E.V || '15,18,21').split(',').map(Number)) for (const aim of (E.AIM || '0.52,0.7').split(',').map(Number)) {
  const car = makeCar(id); if (E.FIT !== '0') fitDriftBuild(car, id);
  reset(car, R, 0, Math.PI / 2);
  const st = newDriftState(3), ask = { angle: aim, skill: 1 };
  let t = 0; while (t < 5) { const v = Math.hypot(car.vx, car.vy); step(car, { steer: 0, throttle: v < V ? 1 : 0, brake: 0, handbrake: 0 }, dt); t += dt; }
  const CX = car.x - R, CY = car.y; t = 0;
  let spinI = 0;
  const acc = { n: 0, spin: 0, ang: 0, v: 0, FxR: 0, FyR: 0, FyMaxR: 0, slipR: 0, slipSpeedR: 0, torque: 0, rpm: 0, thr: 0, yaw: 0, drift: 0, radius: 0, spinR: 0, lim: 0 }, gears = {};
  const SECS = Number(E.SECS ?? 15);
  while (t < SECS + 6) {
    const fx = car.x + Math.cos(car.heading) * car.spec.lf, fy = car.y + Math.sin(car.heading) * car.spec.lf;
    const look = (2 + Math.hypot(car.vx, car.vy) * 0.15) / R;
    const o = driftStep(car, { hAhead: Math.atan2(car.y - CY, car.x - CX) + look + Math.PI / 2, cross: R - Math.hypot(fx - CX, fy - CY), kappa: 1 / R, vWant: V }, ask, st, dt);

    let thr = o.throttle;
    if (E.SPIN && o.drifting && st.phase === 'hold') {   // feather the throttle: a PI on the rear wheelspin ratio (the driven wheels' lead over road speed)
      const sp = Math.hypot(car.vx, car.vy), ratio = (car.wheelSpin || 0) / Math.max(5, sp), err = Number(E.SPIN) - ratio;
      spinI = Math.max(-0.4, Math.min(0.6, spinI + err * dt * 0.8)); thr = Math.max(0, Math.min(1, 0.45 + 0.9 * err + spinI));
    }
    step(car, { steer: o.steer, throttle: thr, brake: o.brake, handbrake: o.handbrake }, dt); t += dt;
    if (t > 6 && st.inDrift) {
      const T = car.t; acc.n++; acc.spin += (car.wheelSpin || 0) / Math.max(5, Math.hypot(car.vx, car.vy)); acc.ang += st.angle; acc.v += Math.hypot(car.vx, car.vy); acc.FxR += T.FxR; acc.FyR += T.FyR; acc.FyMaxR += T.FyMaxR; acc.slipR += Math.abs(T.slipR);
      acc.slipSpeedR += T.slipSpeedR; acc.torque += T.torque; acc.rpm += car.rpm; acc.thr += o.throttle; acc.yaw += car.yawRate; acc.radius += Math.hypot(car.x - CX, car.y - CY); acc.spinR += T.spinR ? 1 : 0; acc.lim += car.rpm > car.spec.redline - 100 ? 1 : 0;
      gears[car.gear] = (gears[car.gear] || 0) + 1;
    }
  }
  const n = Math.max(1, acc.n), f = (x, k = 1, d = 0) => +(x / n * k).toFixed(d);
  console.log(`R ${R} V ${V} aim ${(aim * 57.3).toFixed(0)}deg: in-drift ${(100 * acc.n / ((SECS) / dt)).toFixed(0)}% of time; angle ${f(acc.ang, 57.3)} deg, v ${f(acc.v, 1, 1)} m/s, radius ${f(acc.radius, 1, 1)} m, spin ratio ${f(acc.spin, 1, 2)}, rear slip ${f(acc.slipR, 57.3)} deg, rear slip speed ${f(acc.slipSpeedR, 1, 1)} m/s, FxR ${f(acc.FxR)} N, FyR ${f(acc.FyR)} N (peak ${f(acc.FyMaxR)} N), wheel torque ${f(acc.torque)} Nm, rpm ${f(acc.rpm)} (limiter ${(100 * acc.lim / n).toFixed(0)}%), spinning ${(100 * acc.spinR / n).toFixed(0)}%, throttle ${f(acc.thr, 1, 2)}, gears ${JSON.stringify(gears)}, lat accel ${(f(acc.v, 1, 3) ** 2 / f(acc.radius, 1, 3)).toFixed(1)} m/s2`);
}
