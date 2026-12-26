// advancedcheck.mjs - THE ADVANCED LICENCE'S TICKS, MEASURED IN NODE (docs/specs/advanced-licence.md).
// Drives the game's own car physics (vehicle.ts) on the Test Centre's own numbers (the wet pan: centre
// -100,95 radius 40, mu 0.72; the dry apron: tarmac mu 0.94) and prints what each tick would read.
// Nothing here is game code: the readers below are the shape the build would give src/missions.
// node tools/scratch/advancedcheck.mjs [drift|handbrake|wet|night]   (no argument: all four)
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: dt } = await import('../../src/vehicle.ts');
const { driftStep, newDriftState } = await import('../../src/ai/driftControl.ts');
const { SURFACES } = await import('../../src/world/surfaces.ts');
const { lampTypeOf } = await import('../../src/render/lamptypes.ts');
const { RULES } = await import('../../src/ai/driftRun.ts');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const DEG = 180 / Math.PI, G = 9.81;
const want = process.argv[2] || 'all';
const on = (name) => want === 'all' || want === name;
const fmt = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : 'n/a');

// the numbers the game already uses (file in brackets); the ones marked CHOICE are the owner's
const N = {
  ANGLE_MIN_RAD: 0.26,     // ai/driftScore.ts: a slide counts from 15 deg
  LINK_GAP_S: 0.6,         // ai/driftScore.ts: slides within 0.6 s are one chain
  SPIN_RAD: RULES.spinRad, // ai/driftRun.ts: heading 70 deg off the travel ...
  SPIN_MS: RULES.spinMs,   // ... at over 3 m/s ...
  SPIN_S: RULES.spinS,     // ... for 1.5 s is a spin
  DRIFT_KMH: 30,           // CHOICE: the slide's least speed on the pan (drift events use 50 km/h)
  DRIFT_HOLD_S: 6,         // CHOICE: seconds of slide to be ticked
  DRIFT_SHARE: 0.6,        // CHOICE: share of the orbit under slide
  ORBIT_DEG: 300,          // CHOICE: the orbit round the island to be ticked
  CONES_MAX_SHARE: 0.25,   // CHOICE: share of the cones you may knock
  HB_MIN_DEG: 140, HB_MAX_DEG: 270,   // CHOICE: the half-turn's heading change
  HB_WITHIN_S: 7, HB_AWAY_MPS: 3,     // CHOICE: done within, and moving off the other way at
  REACT_S: 1.0,            // CHOICE: the brake reaction allowed at the wet stop's signal
};

/** A flat apron/pan car: AE86 (no aids, rear drive) or the school car. */
function carOn(id, surf) {
  const car = makeCar(id);
  car.surface = SURFACES[surf];
  return car;
}

// ---------------------------------------------------------------------------------------------
// 1. CONTROL A DRIFT: the wet pan, an island of 8 cones at r 18, a fence of 12 at r 34, the lane 26 m
// ---------------------------------------------------------------------------------------------
const PAN = { R_IN: 18, R_OUT: 34, R: 26, N_IN: 8, N_OUT: 12 };
const panCones = () => {
  const out = [];
  for (let i = 0; i < PAN.N_IN; i++) out.push({ x: PAN.R_IN * Math.cos(i / PAN.N_IN * 2 * Math.PI), y: PAN.R_IN * Math.sin(i / PAN.N_IN * 2 * Math.PI), down: false });
  for (let i = 0; i < PAN.N_OUT; i++) out.push({ x: PAN.R_OUT * Math.cos(i / PAN.N_OUT * 2 * Math.PI), y: PAN.R_OUT * Math.sin(i / PAN.N_OUT * 2 * Math.PI), down: false });
  return out;
};
/** Is a cone under the car's footprint (a car's rectangle plus 0.3 m)? */
function hitCones(car, cones) {
  const co = Math.cos(car.heading), si = Math.sin(car.heading);
  for (const cone of cones) {
    if (cone.down) continue;
    const dx = cone.x - car.x, dy = cone.y - car.y;
    const along = dx * co + dy * si, across = -dx * si + dy * co;
    if (Math.abs(along) < car.spec.len / 2 + 0.3 && Math.abs(across) < car.spec.wid / 2 + 0.3) cone.down = true;
  }
}
/** The reading of the car this step (the drift tick's input). */
function reading(car) {
  const co = Math.cos(car.heading), si = Math.sin(car.heading), speed = Math.hypot(car.vx, car.vy);
  const along = car.vx * co + car.vy * si;
  const beta = Math.atan2(-car.vx * si + car.vy * co, Math.max(1, along));
  const side = Math.sign(car.yawRate) || 1;
  const travel = Math.atan2(car.vy, car.vx), diff = car.heading - travel;
  const off = Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)));
  return { angle: -side * beta, speed, r: Math.hypot(car.x, car.y), orbit: Math.atan2(car.y, car.x),
    spun: off > N.SPIN_RAD && speed > N.SPIN_MS };
}
/** The drift tick: its counters, step by step, and the verdict at the end. */
function newDriftTick() {
  return { t: 0, slideS: 0, chainS: 0, bestChainS: 0, gapS: 0, spinS: 0, spinEnded: false, orbitRad: 0, lastOrbit: null, rMin: 1e9, rMax: 0, movingS: 0, slideMoving: 0, maxAng: 0 };
}
function stepDriftTick(tick, read, dtS) {
  tick.t += dtS;
  const sliding = read.angle > N.ANGLE_MIN_RAD && read.speed * 3.6 >= N.DRIFT_KMH && !read.spun;
  if (tick.lastOrbit !== null) {
    let d = read.orbit - tick.lastOrbit; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI;
    tick.orbitRad += Math.abs(d);
  }
  tick.lastOrbit = read.orbit;
  tick.rMin = Math.min(tick.rMin, read.r); tick.rMax = Math.max(tick.rMax, read.r);
  tick.maxAng = Math.max(tick.maxAng, read.angle * DEG);
  if (read.speed > 2) tick.movingS += dtS;
  if (sliding) { tick.slideS += dtS; tick.chainS += dtS; tick.gapS = 0; tick.bestChainS = Math.max(tick.bestChainS, tick.chainS); }
  else { tick.gapS += dtS; if (tick.gapS > N.LINK_GAP_S) tick.chainS = 0; }
  tick.spinS = read.spun ? tick.spinS + dtS : 0;
  if (tick.spinS >= N.SPIN_S) tick.spinEnded = true;
}
function driftVerdict(tick, cones) {
  const knocked = cones.filter((cone) => cone.down).length, orbitDeg = tick.orbitRad * DEG;
  const share = tick.slideS / Math.max(1, tick.t);
  const why = [];
  if (tick.spinEnded) why.push('SPUN');
  if (orbitDeg < N.ORBIT_DEG) why.push('NOT ROUND (' + fmt(orbitDeg, 0) + ' of ' + N.ORBIT_DEG + ' deg)');
  if (tick.bestChainS < N.DRIFT_HOLD_S) why.push('SLIDE NOT HELD (best chain ' + fmt(tick.bestChainS) + ' s of ' + N.DRIFT_HOLD_S + ')');
  if (share < N.DRIFT_SHARE) why.push('SLIDE ONLY ' + fmt(share * 100, 0) + '% OF THE ORBIT');
  if (knocked > cones.length * N.CONES_MAX_SHARE) why.push('CONES ' + knocked + '/' + cones.length);
  return { tick: why.length === 0, why, knocked, orbitDeg, share };
}
/** A run on the pan with a driver: 'ai' (the game's slide controller, aim rad), 'grip', 'spin' or 'late'. */
function driftRun(id, who, V, aim) {
  const car = carOn(id, process.env.SURF || 'wet'), R = Number(process.env.R || PAN.R), cones = panCones(), tick = newDriftTick();
  reset(car, R, 0, Math.PI / 2); car.vx = 0; car.vy = 0;
  const st = newDriftState(3), lf = car.spec.lf, lock = car.spec.steerMax || 0.56, L = car.spec.L;
  let t = 0, ended = null, driven = false, tRun = null;
  // 5 s getting round at speed on the grip line first (every driver); the tick counts from 5 s
  while (t < 5) { const v = Math.hypot(car.vx, car.vy); step(car, { steer: clamp((Math.atan(L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (Math.hypot(car.x, car.y) - R)) / lock, -1, 1), throttle: clamp(0.25 + 0.5 * (V - v), 0, 1), brake: 0, handbrake: 0 }, dt); t += dt; }
  tRun = t;
  const END = who === 'grip' ? 16 : 30;
  while (t < tRun + END && !ended) {
    const read = reading(car);
    let input;
    if (who === 'ai') {
      const fx = car.x + Math.cos(car.heading) * lf, fy = car.y + Math.sin(car.heading) * lf;
      const o = driftStep(car, { hAhead: Math.atan2(car.y, car.x) + (2 + read.speed * 0.15) / R + Math.PI / 2, cross: R - Math.hypot(fx, fy), kappa: 1 / R, vWant: V }, { angle: aim, skill: 1 }, st, dt);
      input = { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake };
    } else if (who === 'grip') {   // keeps the tyres gripping, round at speed
      input = { steer: clamp((Math.atan(L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (read.r - R)) / lock, -1, 1), throttle: clamp(0.25 + 0.5 * (V - read.speed), 0, 1), brake: 0, handbrake: 0 };
    } else {   // 'spin': a feint, then full lock and full throttle and nothing else (loses it)
      const since = t - tRun;
      input = since < 0.3 ? { steer: -0.6, throttle: 0.3, brake: 0, handbrake: 0 } : { steer: 1, throttle: 1, brake: 0, handbrake: 0 };
    }
    step(car, input, dt); t += dt;
    if (!Number.isFinite(car.x)) break;
    hitCones(car, cones);
    stepDriftTick(tick, reading(car), dt);
    // the run ends: a spin (the tick reads it), or round and past 300 deg, or the pan's edge
    if (tick.spinEnded || Math.hypot(car.x, car.y) > 40 || tick.orbitRad * DEG > 340) ended = tick.spinEnded ? 'spin' : Math.hypot(car.x, car.y) > 40 ? 'edge' : 'round';
  }
  return { ...driftVerdict(tick, cones), tick, ended: ended || 'time', endKmh: Math.hypot(car.vx, car.vy) * 3.6 };
}
if (process.env.SWEEP) { for (const V of [10,12,14,16]) for (const aim of [0.3,0.45]) { const r = driftRun(process.env.CAR||'truenoh-ae86','ai',V,aim), k=r.tick; console.log('SWEEP', process.env.SURF||'wet', 'R', process.env.R||26, 'V',V,'aim',aim,'->', r.why.length?r.why.join(';'):'TICK', 'slide',fmt(k.slideS),'chain',fmt(k.bestChainS),'orbit',fmt(r.orbitDeg,0),'peak',fmt(k.maxAng,0),'cones',r.knocked,'end',r.ended); } process.exit(0); }
if (on('drift')) {
  console.log('\n=== 1. CONTROL A DRIFT (wet pan, mu ' + SURFACES.wet.mu + ', island r ' + PAN.R_IN + ' / fence r ' + PAN.R_OUT + ', Nissun Sylvya S13 at its stock levels, no aids) ===');
  console.log('tick = slide (>=' + fmt(N.ANGLE_MIN_RAD * DEG, 0) + ' deg, >=' + N.DRIFT_KMH + ' km/h) held a chain of >=' + N.DRIFT_HOLD_S + ' s, >=' + N.DRIFT_SHARE * 100 + '% of the orbit, round >=' + N.ORBIT_DEG + ' deg, no spin (' + fmt(N.SPIN_RAD * DEG, 0) + ' deg off the travel at >' + N.SPIN_MS + ' m/s for ' + N.SPIN_S + ' s), <=' + N.CONES_MAX_SHARE * 100 + '% of ' + (PAN.N_IN + PAN.N_OUT) + ' cones down');
  const cases = [['held slide (game slide controller, aim 26 deg, 10 m/s)', 'ai', 10, 0.45], ['half-hearted slide (aim 17 deg, 10 m/s)', 'ai', 10, 0.3], ['too fast for the pan (12 m/s, aim 26 deg)', 'ai', 12, 0.45],
    ['gripping round at 10 m/s (no slide)', 'grip', 10, 0], ['full lock + full throttle (spin)', 'spin', 10, 0]];
  for (const [label, who, V, aim] of cases) {
    const r = driftRun('drift-s13', who, V, aim), k = r.tick;
    console.log(`${label}: ${r.why.length ? 'NO TICK ' + r.why.join('; ') : 'TICK'} | slide ${fmt(k.slideS)} s of ${fmt(k.t)} s (best chain ${fmt(k.bestChainS)}), peak ${fmt(k.maxAng, 0)} deg, orbit ${fmt(r.orbitDeg, 0)} deg, r ${fmt(k.rMin, 0)}-${fmt(k.rMax, 0)} m, cones down ${r.knocked}, ended ${r.ended} at ${fmt(r.endKmh, 0)} km/h`);
  }
}

// ---------------------------------------------------------------------------------------------
// 2. HANDBRAKE TURN: the dry apron, a straight run in, handbrake and lock, face back the way you came
// ---------------------------------------------------------------------------------------------
function hbRun(id, V, hbS, opts = {}) {
  const car = carOn(id, 'tarmac');
  reset(car, 0, 0, 0); car.vx = V; car.vy = 0; car.gear = 3; car.rpm = 4500;
  const h0 = car.heading;
  let t = 0, hbSeen = 0, headTurn = 0, lastH = car.heading, peakDeg = 0, awayAt = null, doneAt = null, tHb = 0.3;
  let handbrake = 0;
  const lockDir = 1;
  while (t < 9) {
    const hbT = t >= tHb && t < tHb + hbS ? 1 : 0;
    handbrake = clamp(handbrake + clamp(hbT - handbrake, -dt / 0.1, dt / 0.1), 0, 1);   // the input's 0.1 s ramp
    const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
    let steer = 0;
    if (t >= tHb && t < tHb + (opts.lockS ?? hbS + 0.3)) steer = lockDir;   // lock in with the pull
    else if (t >= tHb + (opts.lockS ?? hbS + 0.3)) steer = opts.noCounter ? lockDir : clamp(-beta * 2.0, -1, 1);   // counter-steer
    const throttle = t > tHb + hbS + 0.1 && !opts.noGo ? 0.8 : 0;
    step(car, { steer, throttle, brake: 0, handbrake }, dt); t += dt;
    if (handbrake > 0.5) hbSeen += dt;
    let d = car.heading - lastH; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; headTurn += d; lastH = car.heading;
    peakDeg = Math.max(peakDeg, Math.abs(headTurn) * DEG);
    const speed = Math.hypot(car.vx, car.vy);
    // moving off the new way: the car's velocity along the way it came from (-x), over the away speed
    if (awayAt === null && car.vx < -N.HB_AWAY_MPS && Math.abs(headTurn) * DEG > N.HB_MIN_DEG) awayAt = t;
    if (doneAt === null && t - tHb > 0.5 && speed < 0.3) doneAt = t;
  }
  const turn = Math.abs(headTurn) * DEG;
  const why = [];
  if (hbSeen < 0.1) why.push('NO HANDBRAKE');
  if (peakDeg > N.HB_MAX_DEG) why.push('SPUN ROUND (' + fmt(peakDeg, 0) + ' deg)');
  else if (turn < N.HB_MIN_DEG) why.push('NOT ROUND (' + fmt(turn, 0) + ' deg)');
  if (!why.length && (awayAt === null || awayAt - tHb > N.HB_WITHIN_S + 2)) why.push('NOT AWAY THE OTHER WAY');
  return { why, turn, peakDeg, awayAt: awayAt === null ? null : awayAt - tHb, x: car.x, y: car.y, finalKmh: Math.hypot(car.vx, car.vy) * 3.6 };
}
if (on('handbrake')) {
  console.log('\n=== 2. HANDBRAKE TURN (dry tarmac apron, mu ' + SURFACES.tarmac.mu + ', Truenoh AE86 stock, no aids) ===');
  console.log('tick = handbrake pulled (input > 0.5), the heading turns ' + N.HB_MIN_DEG + '-' + N.HB_MAX_DEG + ' deg (never beyond), and the car is moving back the way it came at > ' + N.HB_AWAY_MPS + ' m/s within ' + N.HB_WITHIN_S + ' s of the pull (+2 s of grace; the 140-270 window is wide because the turn is very sensitive to speed and counter-steer timing)');
  const cases = [['50 km/h, 0.5 s pull, lock then counter, go', 13.9, 0.5, {}], ['40 km/h, 0.5 s pull', 11.1, 0.5, {}], ['30 km/h, 0.5 s pull', 8.3, 0.5, {}], ['60 km/h, 0.5 s pull', 16.7, 0.5, {}],
    ['50 km/h, a tap (0.15 s) and lock', 13.9, 0.15, {}], ['50 km/h, no handbrake (lock only)', 13.9, 0.0, { lockS: 0.8 }],
    ['50 km/h, 0.5 s pull, never counter-steers, holds the lock', 13.9, 0.5, { noCounter: true }], ['50 km/h, 1.0 s pull, holds the lock, no go (spins)', 13.9, 1.0, { noCounter: true, noGo: true }]];
  for (const [label, V, hb, opts] of cases) {
    const r = hbRun('truenoh-ae86', V, hb, opts);
    console.log(`${label}: ${r.why.length ? 'NO TICK ' + r.why.join('; ') : 'TICK'} | turned ${fmt(r.turn, 0)} deg (peak ${fmt(r.peakDeg, 0)}), moving away at ${r.awayAt === null ? 'never' : fmt(r.awayAt) + ' s'}, end ${fmt(r.finalKmh, 0)} km/h`);
  }
}

// ---------------------------------------------------------------------------------------------
// 3. WET: the emergency stop, in the school car (ABS) and in a car with none
// ---------------------------------------------------------------------------------------------
function stopRun(id, surf, kmh, o = {}) {
  const car = carOn(id, surf);
  reset(car, 0, 0, 0); car.vx = kmh / 3.6; car.vy = 0;
  for (let i = 0; i < 60; i++) step(car, { steer: 0, throttle: 0.2, brake: 0, handbrake: 0 }, dt);   // settle
  car.vx = kmh / 3.6; car.vy = 0; car.x = 0; car.y = 0; car.heading = 0; car.yawRate = 0;
  let t = 0, locked = 0, absT = 0, maxSide = 0, reactX = 0, travelled = 0, startedAt = null, released = false;
  const react = o.reactS ?? 0;
  while (Math.hypot(car.vx, car.vy) > 0.3 && t < 20) {
    const braking = t >= react;
    if (braking && startedAt === null) startedAt = t;
    let steer = 0, brake = braking ? (o.pedal ?? 1) : 0;
    if (o.swerve && braking && t < react + 1.2) steer = o.swerve;
    if (o.releaseWhenLocked && braking && car.t.lockedF && !released) { released = true; }
    if (o.releaseWhenLocked && released && t < react + 1.5) { brake = 0.0; }
    step(car, { steer, throttle: 0, brake, handbrake: 0 }, dt); t += dt;
    if (t <= react) reactX = car.x;
    if (car.t.lockedF || car.t.lockedR) locked += dt;
    if (car.t.absWorking) absT += dt;
    maxSide = Math.max(maxSide, Math.abs(car.y));
  }
  return { stopM: car.x - reactX, totalM: car.x, t: t - react, locked, absT, side: maxSide, headDeg: car.heading * DEG };
}
if (on('wet')) {
  console.log('\n=== 3. WET EMERGENCY STOP (Kiya Pickanto school car: ABS; Truenoh AE86: no ABS) ===');
  const speeds = [48.3, 64];   // 30 mph (the Test Centre limit) and 40 mph
  for (const id of ['kiya-pickanto', 'truenoh-ae86']) {
    for (const kmh of speeds) {
      const dry = stopRun(id, 'tarmac', kmh), wet = stopRun(id, 'wet', kmh);
      const reactM = kmh / 3.6 * N.REACT_S;
      console.log(`${id} ${kmh} km/h full brake: dry ${fmt(dry.stopM)} m, wet ${fmt(wet.stopM)} m (x${fmt(wet.stopM / dry.stopM, 2)}); wheels locked ${fmt(wet.locked)} s wet, ABS working ${fmt(wet.absT)} s; with ${N.REACT_S} s to react: dry ${fmt(dry.stopM + reactM)} m, wet ${fmt(wet.stopM + reactM)} m`);
    }
  }
  console.log('-- steering while braking on the wet from 48.3 km/h: sideways metres gained in the stop, full pedal, lock held 1.2 s --');
  for (const id of ['kiya-pickanto', 'truenoh-ae86']) {
    const full = stopRun(id, 'wet', 48.3, { swerve: 0.5 }), eased = stopRun(id, 'wet', 48.3, { swerve: 0.5, pedal: 0.7 }), rel = stopRun(id, 'wet', 48.3, { swerve: 0.5, releaseWhenLocked: true });
    console.log(`${id}: full pedal + steer ${fmt(full.side)} m sideways, stop ${fmt(full.stopM)} m (locked ${fmt(full.locked)} s); 70% pedal + steer ${fmt(eased.side)} m, stop ${fmt(eased.stopM)} m (locked ${fmt(eased.locked)} s); released when the fronts lock + steer ${fmt(rel.side)} m, stop ${fmt(rel.stopM)} m`);
  }
  const k = stopRun('kiya-pickanto', 'wet', 48.3), kd = stopRun('kiya-pickanto', 'tarmac', 48.3);
  console.log(`tick = a barrier of cones ${fmt(kd.stopM + 48.3 / 3.6 * N.REACT_S + 8, 0)} m past the signal at 48.3 km/h would need: the pedal down within ${N.REACT_S} s of the signal and a stop short of the barrier (no contact): the wet stop ${fmt(k.stopM + 48.3 / 3.6 * N.REACT_S)} m with the allowed reaction; driving on dry-road habits (a dry-length gap) = ${fmt(kd.stopM + 48.3 / 3.6 * N.REACT_S)} m`);
}

// ---------------------------------------------------------------------------------------------
// 4. NIGHT: lights on, and never faster than you can stop inside your lights
// ---------------------------------------------------------------------------------------------
if (on('night')) {
  console.log('\n=== 4. NIGHT (Kiya Pickanto school car; the lamps reach ' + lampTypeOf('kiya-pickanto').reachM + ' m past the nose, render/lamptypes.ts) ===');
  const reach = lampTypeOf(undefined).reachM, len = makeCar('kiya-pickanto').spec.len;
  console.log('a dark obstacle shows at the lamps\' reach ' + reach + ' m (the beam starts AT the nose, so ' + fmt(reach + 0) + ' m from the nose). Brake after a reaction time; stopping distance from the sight point:');
  for (const reactS of [0.7, 1.0]) {
    for (const surf of ['tarmac', 'wet']) {
      const row = [];
      for (const kmh of [30, 40, 48.3, 56, 64, 72, 80]) {
        const s = stopRun('kiya-pickanto', surf, kmh), need = s.stopM + kmh / 3.6 * reactS;
        row.push(`${fmt(kmh, 0)}: ${fmt(need, 0)} m ${need <= reach ? 'ok' : 'HIT'}`);
      }
      console.log(`react ${reactS} s, ${surf}: ${row.join(' | ')}`);
    }
  }
  const safe = [];
  for (const surf of ['tarmac', 'wet']) {
    let best = 0;
    for (let kmh = 20; kmh <= 120; kmh += 1) { const s = stopRun('kiya-pickanto', surf, kmh); if (s.stopM + kmh / 3.6 * 1.0 <= reach) best = kmh; }
    safe.push(surf + ' ' + best + ' km/h (' + fmt(best / 1.609, 0) + ' mph)');
  }
  console.log('fastest speed that stops inside the lamps with 1.0 s to react: ' + safe.join(', '));
  console.log('tick = LIGHTS on (car.lightsOn, as the ?tcexaminer night line already reads it: headlightsWanted() && !car.lightsOn) for all but the first 5 s, and the dark obstacle (a parked car, engine and lights off: ai/trafficParked.ts engineOff) is reached with no hit (car.dmgHits unchanged)');
}
