// sweep the slide controller's gains on the skid pan: node _driftsweep.mjs  (random search, SECS 30)
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { driftStep, newDriftState, GAINS } = await import('../../src/ai/driftControl.ts');
export async function pan({ car: carId = 'drift-s13', R = 30, angle = 0.6, skill = 1, secs = 30, vWant = Math.sqrt(R * Number(process.env.AD ?? 12)), run = vWant }) {
  const car = makeCar(carId); if (process.env.FIT) (await import('../../src/game/driftdeal.ts')).fitDriftBuild(car, carId); reset(car, R, 0, Math.PI / 2);
  if (process.env.SURF) car.surface = (await import('../../src/world/surfaces.ts')).SURFACES[process.env.SURF];
  const st = newDriftState(3), ask = { angle, skill };
  let t = 0; while (t < 5) { const v = Math.hypot(car.vx, car.vy); step(car, { steer: 0, throttle: v < run ? 1 : 0, brake: 0, handbrake: 0 }, dt); t += dt; }
  const CX = car.x - R, CY = car.y; t = 0;
  let spins = 0, spun = false, n = 0, sum = 0, sum2 = 0, inD = 0, vsum = 0, off = 0, bad = false;
  while (t < secs + 6) {
    const fx = car.x + Math.cos(car.heading) * car.spec.lf, fy = car.y + Math.sin(car.heading) * car.spec.lf;
    const look = (2 + Math.hypot(car.vx, car.vy) * 0.15) / R;
    const o = driftStep(car, { hAhead: Math.atan2(car.y - CY, car.x - CX) + look + Math.PI / 2,
      cross: R - Math.hypot(fx - CX, fy - CY), kappa: 1 / R, vWant }, ask, st, dt);
    step(car, { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake }, dt); t += dt;
    if (!Number.isFinite(car.x)) { bad = true; break; }
    if (process.env.TRACE && Math.abs(t % (Number(process.env.TR ?? 0.5))) < dt) console.log(t.toFixed(1), st.phase, "d", (st.angle * 57.3).toFixed(0), "v", Math.hypot(car.vx, car.vy).toFixed(1), "rc", Math.hypot(car.x - CX, car.y - CY).toFixed(1), "str", o.steer.toFixed(2), "thr", o.throttle.toFixed(2), "hb", o.handbrake, "yaw", car.yawRate.toFixed(2), "sR", (car.t.slipR || 0).toFixed(2), "delta", car.delta.toFixed(2), "cross", (R - Math.hypot(fx - CX, fy - CY)).toFixed(1));
    if (t > 6) {
      const speed = Math.hypot(car.vx, car.vy); n++; sum += st.angle; sum2 += st.angle * st.angle; vsum += speed; if (st.inDrift) inD++;
      if (Math.abs(Math.hypot(car.x - CX, car.y - CY) - R) > R * 0.25) off++;
      const diff = Math.abs(Math.atan2(Math.sin(car.heading - Math.atan2(car.vy, car.vx)), Math.cos(car.heading - Math.atan2(car.vy, car.vx))));
      if (diff > 1.22 && speed > 3) { if (!spun) { spins++; spun = true; } } else if (diff < 0.6) spun = false;
    }
  }
  const mean = sum / n, sd = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  return { meanDeg: +(mean * 57.3).toFixed(1), sdDeg: +(sd * 57.3).toFixed(1), inDriftPct: +(100 * inD / n).toFixed(0),
    speedKmh: +(3.6 * vsum / n).toFixed(1), spinsPerMin: +(spins * 60 / secs).toFixed(1), offPct: +(100 * off / n).toFixed(0), bad,
    score: Math.abs(mean - angle) * 57.3 + sd * 57.3 * 0.5 + off * 100 / n + spins * 10 };
}
if (process.argv[1].endsWith('_driftsweep.mjs')) {
  Object.assign(GAINS, JSON.parse(process.env.G0 || '{}')); const base = { ...GAINS }; let best = null, bestScore = 1e9;
  const keys = ['kd', 'thr0', 'kr', 'ki', 'kb', 'kbd', 'kv', 'kx', 'kxa', 'pathMax', 'initLock', 'thrFloor', 'kdd', 'kPath', 'pathCut'];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const N = Number(process.env.N ?? 60);
  for (let i = 0; i < N; i++) {
    const g = { ...base }; if (i > 0 && i % 4 !== 0) for (const k of keys) g[k] = base[k] * Math.exp((rnd() - 0.5) * Number(process.env.SPREAD ?? 1.6)) * (rnd() < 0.05 ? 0 : 1);
    Object.assign(GAINS, g);
    const conds = JSON.parse(process.env.CONDS || '[[18,0.35]]');
    const rs = []; for (const [R, angle, car] of conds) rs.push(await pan({ R, angle, car, secs: 25 }));
    const r = { ...rs[0], score: rs.reduce((sum, x) => sum + x.score, 0) / rs.length,
      all: rs.map((x) => x.meanDeg + '/' + x.sdDeg + '/' + x.offPct).join(' ') };
    if (r.score < bestScore) { bestScore = r.score; best = { g, r }; console.log(i, JSON.stringify(r), JSON.stringify(Object.fromEntries(keys.map((k) => [k, +g[k].toFixed(3)])))); }
  }
}
