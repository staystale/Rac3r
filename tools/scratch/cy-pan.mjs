// cy-pan.mjs - IS THE ANGLE LIMIT PHYSICS OR CONTROLLER? The drift S13 at race spec (421 kW, race levels,
// ?driftspec, aids off) on a flat skid pan, no fence: a steady grip circle at V, then an INITIATION, then a hold of
// the body angle to TARGET with the countersteer (the wheels along the front axle's travel + a PD on the angle);
// what angle the car holds, with the rear axle's telemetry.
// INIT: feint (the wheels the other way 0.3 s, then full lock in, throttle 1) | hb (handbrake 0.5 s, full lock)
//   | kick (feint + a gear down + throttle 1: the clutch-kick's torque spike) | lock (full lock and throttle only)
// GEAR: hold this gear from the start of the slide (a manual box) instead of the auto box's. THR: speed (the throttle holds V) | full.  TARGET deg, V list, R, ROWS=1 prints the trace.
// S13ROAD=1 DRIFTSPEC=1 are set here; STOCK=1: the stock road car instead.
process.env.S13ROAD ??= '1'; process.env.DRIFTSPEC ??= '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { fitDriftBuild } = await import('../../src/game/driftdeal.ts');
const E = process.env, R = Number(E.R ?? 45), INIT = E.INIT || 'feint', TARGET = Number(E.TARGET ?? 30) / 57.3;
const speeds = (E.V || '15,18,21').split(',').map(Number), id = E.CAR || 'drift-s13';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
for (const V of speeds) {
  const car = makeCar(id);
  if (!E.STOCK) fitDriftBuild(car, id);
  reset(car, R, 0, Math.PI / 2); car.vx = 0; car.vy = V;
  const lf = car.spec.lf, lock = car.spec.steerMax || 0.56, L = car.spec.L;
  const T0 = 8, END = T0 + Number(E.SECS ?? 6);
  let t = 0, tInit = null, held = false; const rows = []; const maxima = { rearSlip: 0, slipSpeedR: 0, tcs: 0, gears: new Set() };
  while (t < END) {
    const co = Math.cos(car.heading), si = Math.sin(car.heading);
    const vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co, speed = Math.hypot(car.vx, car.vy);
    const beta = Math.atan2(vLat, Math.max(1, vLong)), front = Math.atan2(vLat + car.yawRate * lf, Math.max(1, vLong));
    const angle = -beta;   // + = the nose into the (left) turn, off the way the car travels
    let steer, thr, hb = 0;
    if (t < T0) {   // the steady grip circle at V: yaw rate and speed held
      steer = (Math.atan(L / R) + 0.45 * (V / R - car.yawRate)) / lock; thr = clamp(0.25 + 0.5 * (V - speed), 0, 1);
    } else {
      if (tInit === null) { tInit = t; if (E.GEAR) { car.autoBox = false; car.gear = Number(E.GEAR); } }
      const since = t - tInit;
      thr = E.THR === 'full' ? 1 : clamp(0.3 + 0.35 * (V - speed), 0, 1);
      if (!held && (INIT === 'feint' || INIT === 'kick') && since < 0.3) { steer = -0.6; thr = INIT === 'kick' ? 0 : 0.3; }
      else if (!held) {
        steer = 1; thr = 1; if (INIT === 'hb' && since < 0.5) hb = 1;
        if (INIT === 'kick' && since < 0.6) { car.autoBox = false; if (since < 0.32) car.gear = Math.max(1, car.gear - Number(E.LOWER ?? 1)); }
        if (angle > 0.7 * TARGET || since > 1.6) held = true;
      } else steer = clamp((front + 1.0 * (TARGET - angle)) / lock, -1, 1);
    }
    step(car, { steer: clamp(steer, -1, 1), throttle: thr, brake: 0, handbrake: hb }, dt); t += dt;
    if (!Number.isFinite(car.x)) break;
    const T = car.t;
    if (t > T0) { maxima.rearSlip = Math.max(maxima.rearSlip, Math.abs(T.slipR || 0)); maxima.slipSpeedR = Math.max(maxima.slipSpeedR, T.slipSpeedR || 0); if (T.tcsWorking) maxima.tcs++; maxima.gears.add(car.gear); }
    if (t > T0 && Math.abs((t - T0) * 5 % 1) < dt * 5) rows.push({ t: +(t - T0).toFixed(1), v: +speed.toFixed(1), bodyDeg: +(angle * 57.3).toFixed(0), rearSlipDeg: +(Math.abs(T.slipR || 0) * 57.3).toFixed(0),
      yaw: +car.yawRate.toFixed(2), gear: car.gear, rpm: Math.round(car.rpm), thr: +thr.toFixed(2), FxR: Math.round(T.FxR || 0), FyR: Math.round(T.FyR || 0), FyMaxR: Math.round(T.FyMaxR || 0),
      spinR: T.spinR ? 1 : 0, slipSpeedR: +(T.slipSpeedR || 0).toFixed(1), torque: Math.round(T.torque || 0), delta: +car.delta.toFixed(2) });
  }
  const late = rows.filter((r) => r.t >= 2), peak = Math.max(...rows.map((r) => r.bodyDeg));
  const mean = late.length ? late.reduce((a, r) => a + r.bodyDeg, 0) / late.length : 0;
  const near = late.filter((r) => Math.abs(r.bodyDeg - TARGET * 57.3) < 6).length;
  console.log(`V ${V} (${(V * 3.6).toFixed(0)} km/h) ${INIT}/${E.THR || 'speed'} target ${(TARGET * 57.3).toFixed(0)}: peak ${peak} deg, mean 2-6 s ${mean.toFixed(0)} deg, within 6 deg of target ${near}/${late.length}; max rear slip angle ${(maxima.rearSlip * 57.3).toFixed(0)} deg, max rear slip speed ${maxima.slipSpeedR.toFixed(1)} m/s, TCS/aid steps ${maxima.tcs}, gears ${[...maxima.gears].join(',')}, final v ${rows.at(-1)?.v}`);
  if (E.ROWS) for (const r of rows) console.log('  ', JSON.stringify(r));
}
