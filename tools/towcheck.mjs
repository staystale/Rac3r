// towcheck.mjs - A TOWED BODY ON A BALL (?towing; physics/towbodies.ts, physics/trailer.ts), headless
// with the game's own steps: the single-axle caravan behind a hatch, an estate and a big 4x4. At
// several speeds: the sway after a steering kick (the hitch angle's peaks, the period, the damping
// ratio; the speed it stops damping is the critical speed), the braking distance with and without
// the caravan's own brakes and without it at all, a hard lane change, and a reverse jack-knife.
// node tools/towcheck.mjs [sway | brake | lane | reverse]   (default: all)  NOSE=0.065 CA=9
process.env.TOWING = '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../src/vehicle.ts');
const { SURFACES } = await import('../src/lab.ts');
const { attachTowBody, stepTrailer } = await import('../src/physics/trailer.ts');
const { TOW_BODIES } = await import('../src/physics/towbodies.ts');

const CARS = ['hatch-fwd', 'estate-4x4', 'strange-l322'];
const part = process.argv[2] || 'all';
const want = (name) => part === 'all' || part === name;
// m/s: the reversing pace held (4 km/h)
const REVERSE_MPS = 4 / 3.6;
const SPEEDS_KPH = [50, 70, 80, 90, 100, 110, 120];
const nose = process.env.NOSE ? Number(process.env.NOSE) : null;
const corner = process.env.CA ? Number(process.env.CA) : null;
// BODY=horsebox-two: another body's row (default the caravan's)
const BODY = process.env.BODY || 'caravan-single';
const row = TOW_BODIES.find((body) => body.id === BODY);
console.log(`BODY ${row.name}: ${row.massKg} kg, nose ${row.noseShare}, ${row.axles} axle(s), ${row.brakes} brakes`);
if (nose !== null) row.noseShare = nose;
if (corner !== null) row.corneringPerLoad = corner;

const drive = (steer, throttle, brake = 0, reverse = 0) => ({ steer, throttle, brake,
  handbrake: 0, reverse });
const signedHitch = (car) => Math.atan2(Math.sin(car.trailer.heading - car.heading),
  Math.cos(car.trailer.heading - car.heading));
const deg = (rad) => rad * 180 / Math.PI;

/** A car on tarmac, with the caravan hitched (brakes: its row's, or an override) or none. */
function rig(carId, towing = true, brakes = null) {
  const car = makeCar(carId);
  reset(car, 0, 0, 0);
  car.surface = SURFACES.tarmac;
  if (towing) {
    const body = attachTowBody(car, BODY);
    body.surface = SURFACES.tarmac;
    if (brakes) body.spec.tow.brakes = brakes;
  }
  return car;
}
/** One step of the car, then its caravan. */
function both(car, input) {
  car.surface = SURFACES.tarmac;
  step(car, input, dt);
  if (car.trailer) {
    car.trailer.surface = SURFACES.tarmac;
    stepTrailer(car, input.brake, dt);
  }
}
/** The throttle that holds a speed (m/s). */
const hold = (car, speed) => Math.max(0, Math.min(1, 0.25 + 0.6 * (speed - car.t.vLong)));
/** Drives to a speed and lets it settle. */
function cruise(car, kph, seconds = 25) {
  for (let t = 0; t < seconds; t += dt) both(car, drive(0, hold(car, kph / 3.6)));
}

/** The half-cycle peaks (deg) of a signal's swing, first few after a start. */
function peaksOf(samples) {
  const peaks = [];
  let best = 0, sign = 0, at = 0;
  samples.forEach(([time, value], i) => {
    const now = Math.sign(value);
    if (sign !== 0 && now !== 0 && now !== sign) {
      peaks.push({ time: at, amp: best });
      best = 0;
    }
    if (now !== 0) sign = now;
    if (Math.abs(value) > best) { best = Math.abs(value); at = time; }
    if (i === samples.length - 1) peaks.push({ time: at, amp: best });
  });
  return peaks;
}

if (want('sway')) {
  console.log('SWAY: steer kick 0.25 for 0.3 s at speed, hands off after; hitch angle peaks (deg),'
    + ' period, damping ratio (positive: it dies away; <= 0: it grows - past the critical speed)');
  for (const carId of CARS) {
    for (const kph of SPEEDS_KPH) {
      const car = rig(carId);
      cruise(car, kph);
      const samples = [];
      for (let t = 0; t < 14; t += dt) {
        const steer = t < 0.3 ? 0.25 : 0;
        both(car, drive(steer, hold(car, kph / 3.6)));
        if (t > 0.45) samples.push([t, deg(signedHitch(car))]);
      }
      const peaks = peaksOf(samples).filter((peak) => peak.amp > 0.05).slice(0, 6);
      const first = peaks[0]?.amp ?? 0, third = peaks[2]?.amp ?? 0;
      const last = peaks[peaks.length - 1];
      const period = peaks.length > 2 ? (peaks[2].time - peaks[0].time) : 0;
      const delta = first > 0 && third > 0 ? Math.log(first / third) / 1 : 0;
      const zeta = period > 0 ? delta / Math.sqrt(4 * Math.PI * Math.PI + delta * delta) : NaN;
      const hitchEnd = Math.abs(samples[samples.length - 1][1]);
      console.log(`${carId.padEnd(13)} ${String(kph).padStart(3)} km/h (${(kph / 1.609).toFixed(0)} mph): `
        + `peaks ${peaks.slice(0, 4).map((peak) => peak.amp.toFixed(1)).join(' ')} deg, period `
        + `${period.toFixed(2)} s, zeta ${Number.isNaN(zeta) ? '-' : zeta.toFixed(2)}, end `
        + `${hitchEnd.toFixed(2)} deg${car.trailer.pinFree ? ' PIN FREE' : ''}`
        + (hitchEnd > 8 || (last && last.amp > first * 1.05 && peaks.length > 3)
          ? '  <- UNSTABLE' : ''));
    }
  }
}

if (want('brake')) {
  console.log('\nBRAKING from 100 km/h, full pedal, ABS on, straight: stopping distance (m), time (s),'
    + ' the hitch angle at most (deg), the car alone for comparison');
  for (const carId of CARS) {
    for (const [label, towing, brakes] of [['no caravan', false, null],
      ['caravan, its brakes', true, null], ['caravan, NO brakes', true, 'none'],
      ['caravan, on the pedal', true, 'ebs']]) {
      const car = rig(carId, towing, brakes);
      cruise(car, 100, 22);
      const x0 = car.x, y0 = car.y;
      let time = 0, worst = 0;
      for (; time < 12 && car.t.vLong > 0.3; time += dt) {
        both(car, drive(0, 0, 1));
        if (car.trailer) worst = Math.max(worst, Math.abs(deg(signedHitch(car))));
      }
      console.log(`${carId.padEnd(13)} ${label.padEnd(24)} ${Math.hypot(car.x - x0, car.y - y0).toFixed(1)} m `
        + `${time.toFixed(2)} s, hitch at most ${worst.toFixed(1)} deg`);
    }
  }
}

if (want('lane')) {
  console.log('\nLANE CHANGE: one sine of steering (1.6 s; amplitude 0.06 = a lane change, 0.12 = an'
    + ' emergency swerve) at speed, then hands off: the sideways shift (m), the hitch angle and the'
    + ' caravan yaw rate at most, the time the hitch takes to settle under 1 deg; "alone" is the'
    + ' same car without it');
  for (const carId of CARS) {
    for (const [amp, kph, towing] of [[0.06, 80, false], [0.06, 80, true], [0.06, 100, true],
      [0.12, 80, false], [0.12, 80, true], [0.12, 100, true], [0.12, 110, true]]) {
      const car = rig(carId, towing);
      cruise(car, kph);
      let worst = 0, yawMax = 0, settled = 0, minY = 0, maxY = 0;
      for (let t = 0; t < 12; t += dt) {
        const steer = t < 1.6 ? amp * Math.sin(2 * Math.PI * t / 1.6) : 0;
        both(car, drive(steer, hold(car, kph / 3.6)));
        const hitch = car.trailer ? Math.abs(deg(signedHitch(car))) : 0;
        worst = Math.max(worst, hitch);
        yawMax = Math.max(yawMax, Math.abs(deg(car.trailer ? car.trailer.yawRate : car.yawRate)));
        minY = Math.min(minY, car.y); maxY = Math.max(maxY, car.y);
        if (t > 1.6 && hitch > 1) settled = t - 1.6;
      }
      console.log(`${carId.padEnd(13)} amp ${amp} ${String(kph).padStart(3)} km/h ${towing ? 'caravan' : 'alone  '}: `
        + `shift ${(maxY - minY).toFixed(1)} m, hitch ${worst.toFixed(1)} deg, yaw ${yawMax.toFixed(0)} deg/s, `
        + `settles in ${settled.toFixed(1)} s, heading ${Math.abs(deg(car.heading)).toFixed(0)} deg`);
    }
  }
}

if (want('reverse')) {
  console.log('\nREVERSING at 4 km/h from a 1 deg kink: the time to the hitch stop (fold), or the'
    + ' hitch angle after 25 s, with the driver steering = gain x the hitch angle (0: hands off)');
  for (const carId of CARS) {
    for (const gain of [0, 3, -3]) {
      const car = rig(carId);
      const kink = 0.0175;
      const body = car.trailer, pinX = body.x + Math.cos(body.heading) * body.spec.lf,
        pinY = body.y + Math.sin(body.heading) * body.spec.lf;
      body.heading += kink;
      body.x = pinX - Math.cos(body.heading) * body.spec.lf;
      body.y = pinY - Math.sin(body.heading) * body.spec.lf;
      let foldAt = null, worst = 0;
      for (let t = 0; t < 25; t += dt) {
        const steer = Math.max(-1, Math.min(1, gain * signedHitch(car)));
        // (reversing at a held walking pace, 4 km/h)
        both(car, drive(steer, 0, 0,
          Math.max(0, Math.min(1, 0.3 + 0.8 * (REVERSE_MPS - Math.max(0, -car.t.vLong))))));
        const hitch = Math.abs(deg(signedHitch(car)));
        worst = Math.max(worst, hitch);
        if (foldAt === null && hitch >= body.spec.tow.hitchMaxDeg - 1) foldAt = t;
      }
      console.log(`${carId.padEnd(13)} gain ${String(gain).padStart(2)}: ${foldAt === null
        ? `no fold (${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(1)} km/h), the hitch at most ${worst.toFixed(1)} deg, ends ${Math.abs(deg(signedHitch(car))).toFixed(1)} deg`
        : `FOLDS to the stop after ${foldAt.toFixed(1)} s`}, ${Math.hypot(car.x, car.y).toFixed(1)} m back`);
    }
  }
}
process.exit(0);
