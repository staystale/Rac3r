// n27drivers.mjs - THE SCRIPTED DRIVERS OF THE REBUILT ADVANCED LESSONS (?advlessons2): one function
// per lesson, (car, t, memo) -> { steer, throttle, brake, handbrake, lights } once per physics step,
// from the lesson's real start with controls only (no placed car, no preset speed). Each takes a
// `style`: 'good' does the skill, 'lazy' ignores the teacher, and the named misses fail a way.
// The node check (advancedreaders2.mjs) and the page runner (n27-lessons-run.mjs) drive the same.
import { PATH_LAY } from '../../src/missions/lessonlay.ts';
import { LANE_LAY } from '../../src/missions/lessonlay2.ts';
import { SKID_LAY, BOX_LAY, RING_LAY, NIGHT_ROUTE, NIGHT_BOX } from '../../src/missions/lessonlay.ts';
import { driftStep, newDriftState } from '../../src/ai/driftControl.ts';
import { gripCircle } from './advdrivers.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wrapPi = (turn) => turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
const speedOf = (car) => Math.hypot(car.vx, car.vy);
/** Steers at a point and holds a speed (m/s). */
export function goTo(car, tx, ty, v, gain = 2) {
  const want = Math.atan2(ty - car.y, tx - car.x);
  return { steer: clamp(wrapPi(want - car.heading) * gain, -1, 1),
    throttle: clamp(0.3 + 0.6 * (v - speedOf(car)), 0, 1), brake: v < speedOf(car) - 3 ? 0.4 : 0 };
}

// ---------------------------------------------------------------- lesson 1
/** Down the road, brake after the line (styles: good, early, slow, late, nocone, lazy). */
function skidStop(car, t, memo, style) {
  const lane = clamp(wrapPi(Math.PI / 2 - 0.1 * (SKID_LAY.x - car.x) - car.heading) * 2, -1, 1);
  const speed = speedOf(car);
  if (style === 'lazy') return { steer: lane, throttle: speed < 5 ? 0.5 : 0.1 };
  if (memo.at === undefined && car.y >= SKID_LAY.lineY) memo.at = t;
  if (style === 'early' && car.y > SKID_LAY.lineY - 14) return { steer: lane, brake: 0.8 };
  if (style === 'slow' && memo.at === undefined) return { steer: lane, throttle: speed < 10 ? 0.6 : 0.1 };
  if (memo.at === undefined) return { steer: lane, throttle: clamp(0.3 + 0.6 * (20 - speed), 0, 1) };
  const since = t - memo.at;
  if (style === 'late') return { steer: lane, brake: since > 2.2 ? 1 : 0 };
  // steer round the cone: out to the right, then back to the lane, braking and easing when locked
  const past = car.y > SKID_LAY.coneY + 4;
  const aim = style === 'nocone' || past ? SKID_LAY.x : SKID_LAY.x + 3;
  const wantHeading = Math.PI / 2 - 0.35 * clamp((aim - car.x) / 2, -1, 1);
  const steer = clamp(wrapPi(wantHeading - car.heading) * 2, -1, 1);
  const pedal = style === 'weak' ? 0.3 : 0.75;
  return { steer, throttle: 0, brake: since >= 0.25 && !car.t.lockedF ? pedal : 0 };
}
/** The slides: round the pan on the grip line, a throttle kick, a catch; again. */
function slides(car, t, memo, style) {
  const R = 12, speed = speedOf(car), lock = car.spec.steerMax || 0.56;
  // (a circle on the car's west side, its middle level with y 98: clear of the cone and barrier)
  memo.c ??= { x: car.x - R, y: SKID_LAY.panY + 3 };
  if (style === 'lazy') return gripCircle(car, 5, R, memo.c, 0.08);
  const isSpin = style === 'spin';
  if (memo.k === undefined && speed < (isSpin ? 8 : 5.5)) return gripCircle(car, isSpin ? 9.5 : 7.5, R, memo.c, 0.08);
  memo.k ??= t;
  const since = t - memo.k;
  if (since > 2.2 && style !== 'spin') {
    memo.k = undefined;
    memo.n = (memo.n ?? 0) + 1;
    return gripCircle(car, 7.5, R, memo.c, 0.08);
  }
  const co = Math.cos(car.heading), si = Math.sin(car.heading);
  const vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
  const front = Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)), beta = Math.atan2(vLat, Math.max(1, vLong));
  if (isSpin) return since < 0.3 ? { steer: 0.2, throttle: 1 } : { steer: 1, throttle: 1 };
  if (since < 0.3) return { steer: 0.3, throttle: 1 };
  // (once caught, lift and brake a little: a car left at speed runs straight off the pan)
  return { steer: clamp((front + 0.1 * beta) / lock, -1, 1), throttle: speed > 9 ? 0 : 0.25,
    brake: speed > 11 ? 0.35 : 0 };
}
/**
 * The slide as the instructor tells it: from where the car stands, gas to get moving, turn in, a full
 * gas stab (or the handbrake) to get the back out, then steer into it and ease the gas; again.
 */
function instructed(car, t, memo, style) {
  const speed = speedOf(car), lock = car.spec.steerMax || 0.56;
  const co = Math.cos(car.heading), si = Math.sin(car.heading), vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
  const front = Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)), beta = Math.atan2(vLat, Math.max(1, vLong));
  memo.phase ??= 'roll';
  // (a person keeps the car on the pan: when it is more than 28 m from the middle, steer back towards it)
  const toMiddle = wrapPi(Math.atan2(96 - car.y, -100 - car.x) - car.heading);
  const away = Math.hypot(car.x + 100, car.y - 96) > 28;
  if (memo.phase === 'roll') {
    if (speed > 7 && !away) { memo.phase = 'stab'; memo.t0 = t; }
    return { steer: away ? clamp(toMiddle * 1.5, -1, 1) : 0.15, throttle: away ? 0.35 : 0.7 };
  }
  const since = t - memo.t0;
  if (memo.phase === 'stab') {
    if (since > 0.6) { memo.phase = 'catch'; memo.t1 = t; }
    return { steer: 0.5, throttle: 1, handbrake: style === 'hb' && since < 0.4 ? 1 : 0 };
  }
  // catch: the front wheels pointed where the car goes, the gas eased
  if (t - memo.t1 > 3.2) memo.phase = 'roll';
  const catchSteer = clamp((front + 0.1 * beta) / lock, -1, 1);
  const calm = Math.abs(beta) < 0.1 && speed > 3;
  return { steer: calm && away ? clamp(toMiddle * 1.5, -1, 1) : catchSteer, throttle: speed > 8 ? 0 : 0.15, brake: speed > 10 ? 0.3 : 0 };
}

/** Lesson 1 from rest at the top of the road: the stop, then the slides. */
export function skidDriver(style = 'good') {
  return (car, t, memo) => {
    const stop = memo.stop ??= {};
    // (controls only: the stop is over when the car, past the line, has stood still for a second)
    if (stop.at !== undefined && speedOf(car) < 0.3) memo.still = (memo.still ?? 0) + 1 / 120;
    if (memo.still > 1) memo.stopped = true;
    if (memo.stopped && (style === 'stab' || style === 'hb')) return instructed(car, t, memo.slide ??= {}, style);
    if (memo.stopped) return slides(car, t, memo.slide ??= {}, style === 'lazy' ? 'lazy' : 'good');
    if (stop.at !== undefined && speedOf(car) < 0.3) return { brake: 1 };
    return skidStop(car, t, stop, style);
  };
}

// ---------------------------------------------------------------- lesson 2
/** One handbrake turn in the box (side -1 left, 1 right), then out; then round to come in again. */
export function boxDriver(style = 'good', entryMps = 11.5) {
  const B = BOX_LAY;
  return (car, t, memo) => {
    const speed = speedOf(car);
    memo.turn ??= 0;
    memo.phase ??= 'in';
    const side = memo.turn === 0 ? -1 : 1;
    if (style === 'lazy') return goTo(car, B.gateX - 20, B.y, 3);
    if (memo.phase === 'in') {
      const trigger = B.pullX - (style === 'slowpull' ? 3 : 0);
      if (car.x > trigger && speed > (style === 'slowpull' ? 5 : Math.min(9.5, entryMps - 1))) { memo.phase = 'pull'; memo.t0 = t; }
      return goTo(car, car.x < B.gateX + 2 ? B.gateX + 8 : B.pullX + 14, B.y, style === 'slowpull' ? 6 : entryMps, 3);
    }
    if (memo.phase === 'pull') {
      const age = t - memo.t0, hbOn = age < (style === 'short' ? 0.1 : 0.5);
      const wrongSide = style === 'wrong' ? -side : side;
      if (age > 3.4 && style !== 'nocounter') memo.phase = 'out';
      const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
      const lock = style === 'nocounter' ? 9 : style === 'short' ? 0.3 : 2.4;
      const steer = age < lock ? wrongSide : clamp(-beta * 2, -1, 1);
      return { steer, throttle: age > 0.2 ? 1 : 0, handbrake: hbOn ? 1 : 0 };
    }
    // out: aim west through the gate, then (outside) turn round to come back in
    if (memo.phase === 'out') {
      if (car.x < B.gateX - 12) { memo.phase = 'round'; memo.turn++; memo.r0 = t; }
      return goTo(car, B.gateX - 16, B.y, 8, 3);
    }
    if (memo.phase === 'round') {
      // a wide U-turn through the south, then back at the gate
      const heading = wrapPi(car.heading);
      if (Math.abs(wrapPi(car.heading)) < 0.25 && t - memo.r0 > 1.5) { memo.phase = 'in'; return goTo(car, B.pullX, B.y, 9); }
      return { steer: -1, throttle: speed < 5 ? 0.6 : 0.2, brake: speed > 7 ? 0.3 : 0 };
    }
    return {};
  };
}

// ---------------------------------------------------------------- lesson 3
/** Lesson 3: speed on the grip line, then the game's own slide controller round the wider ring. */
export function ringDriver(V, aim, style = 'good', enter = V) {
  const D = RING_LAY, R = D.R, STEP_S = 1 / 120;
  return (car, t, memo) => {
    const speed = speedOf(car), lock = car.spec.steerMax || 0.56, lf = car.spec.lf;
    const x = car.x - D.x, y = car.y - D.y;
    if (style === 'lazy' || aim === 'grip' || (!memo.go && (t < 5 || speed < enter - 0.5))) return gripCircle(car, style === 'lazy' ? 6 : enter, R, D);
    memo.go ??= t;
    if (aim === 'spin') return t - memo.go < 0.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1 };
    memo.st ??= newDriftState(3);
    const fx = x + Math.cos(car.heading) * lf, fy = y + Math.sin(car.heading) * lf;
    const o = driftStep(car, { hAhead: Math.atan2(y, x) + (2 + speed * 0.15) / R + Math.PI / 2, cross: R - Math.hypot(fx, fy), kappa: 1 / R, vWant: V }, { angle: aim, skill: 1 }, memo.st, STEP_S);
    return { steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake };
  };
}

// ---------------------------------------------------------------- lesson 4
/**
 * Lesson 4: the game's own scripted driver on the lap's line (src/ai/autodrive.ts, built by the
 * caller from NIGHT_ROUTE: makeRouteDriver), lights on by the real key, then braked into the box.
 * styles: good, nolights, lazy (a crawl straight on, no lights), fast (too hot: more speed than the driver would).
 */
export function nightDriver(drive, style = 'good') {
  return (car, t, memo) => {
    const speed = speedOf(car);
    if (style === 'lazy') return { throttle: speed < 4 ? 0.4 : 0, steer: clamp(wrapPi(Math.PI / 2 - car.heading) * 2, -1, 1) };
    const out = drive(car);
    if (!memo.lit && style !== 'nolights') { memo.lit = t; out.lights = true; }
    if (t - (memo.lit ?? 0) > 0.3 && !memo.lit2) memo.lit2 = true;
    if (t > 20 && car.y > 33 && car.x < 8 && car.vy > 0 && !memo.brake) memo.brake = true;
    if (memo.brake) { out.throttle = 0; out.brake = speed > 0.3 ? 0.55 : 1; }
    return out;
  };
}
/** Builds a Subtrack from the route for createAutoDriver (points a metre apart). */
export function routeSubtrack() {
  const pts = []; let dist = 0;
  for (let i = 0; i < NIGHT_ROUTE.length - 1; i++) {
    const [ax, ay] = NIGHT_ROUTE[i], [bx, by] = NIGHT_ROUTE[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len));
    for (let k = 0; k < n; k++) pts.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n, dist: dist + len * k / n });
    dist += len;
  }
  pts.forEach((p, i) => {
    let sx = 0, sy = 0;
    for (let j = Math.max(0, i - 3); j <= Math.min(pts.length - 2, i + 3); j++) { const a = Math.atan2(pts[j + 1].y - pts[j].y, pts[j + 1].x - pts[j].x); sx += Math.cos(a); sy += Math.sin(a); }
    p.heading = Math.atan2(sy, sx); p.dirX = Math.cos(p.heading); p.dirY = Math.sin(p.heading); p.nx = -p.dirY; p.ny = p.dirX;
  });
  return { pts, totalDist: dist };
}
export { NIGHT_BOX };

/**
 * A thumb on a phone: the driver is read at `hz` times a second and its answer held between,
 * steer and throttle in steps of a quarter (a thumb pad, not a stick).
 */
export function thumbOf(driver, hz = 9) {
  const holdS = 1 / hz, quarter = (value) => Math.round((value ?? 0) * 4) / 4;
  return (car, t, memo, state) => {
    memo.thumb ??= { at: -1, out: {} };
    // (the inner driver keeps its own memo and is read every step, so its state stays true)
    const own = driver(car, t, memo.inner ??= {}, state);
    if (t - memo.thumb.at >= holdS) {
      memo.thumb.at = t;
      memo.thumb.out = { ...own, steer: quarter(own.steer), throttle: quarter(own.throttle) };
    }
    return memo.thumb.out;
  };
}

/**
 * A person's reaction: the driver's answer, worked out each physics step (60 Hz is plenty), reaches
 * the car `delayS` seconds late.
 */
export function delayedOf(driver, delayS = 0.2) {
  return (car, t, memo, state) => {
    memo.queue ??= [];
    memo.queue.push({ at: t + delayS, out: driver(car, t, memo.inner ??= {}, state) });
    let out = memo.last ?? { steer: 0, throttle: 0 };
    while (memo.queue.length && memo.queue[0].at <= t) out = memo.last = memo.queue.shift().out;
    return out;
  };
}

// ---------------------------------------------------------------- lesson 1 as a path (?lessonpath)
/**
 * Lesson 1 as a path: flat out to the line, then the dodge. Styles: good, dab (a short brake first),
 * early (brakes before the line), slow, straight (into the cluster), wide (out of the path), stop (stops in
 * the path), lock (holds the brake hard while steering), slide (throttle and lock on the water).
 */
export function pathDriver(style = 'good', side = 1) {
  const P = PATH_LAY;
  return (car, t, memo) => {
    const front = car.y + car.spec.lf, speed = speedOf(car);
    if (style === 'slow') return { throttle: speed < 12 ? 0.5 : 0.1 };
    if (style === 'early' && front > P.lineY - 8) return { brake: 1 };
    if (front < P.lineY) return { throttle: 1 };
    memo.at ??= t;
    const since = t - memo.at;
    const pathX = (posY) => P.x + side * (style === 'straight' ? 0 : style === 'wide' ? 9
      * Math.min(1, (posY - P.lineY) / 20) : 3 * (posY < P.clusterY + 2 ? Math.min(1, (posY - P.lineY) / 24)
        : Math.max(0.15, 1 - (posY - P.clusterY - 2) / 14)));
    const want = Math.atan2(8, pathX(car.y + 8) - car.x);
    const steer = clamp(wrapPi(want - car.heading) * 2.5, -1, 1);
    if (style === 'stop') return { steer, brake: since > 0.3 ? 1 : 0 };
    if (style === 'lock') return { steer: side, brake: since < 3 ? 1 : 0 };
    if (style === 'slide') return { steer: since < 1.5 ? side : -side * 0.3, throttle: since < 1.5 ? 1 : 0 };
    return { steer, throttle: 0, brake: style === 'dab' && since < 0.4 ? 0.35 : 0 };
  };
}

// ---------------------------------------------------------------- lesson 2 as a lane (?clearlessons)
/**
 * Lesson 2 as one coned lane into one box, run south: in at the entry speed, pull and steer over to
 * the side of the turn (left first, then right), let go and counter steer, out of the lane. Styles:
 * good, slow (a pull under 20 mph), wrong (the wrong way first), wide (drives out of the area).
 */
export function laneDriver(style = 'good', entryMps = 10) {
  const Z = LANE_LAY;
  return (car, t, memo, state) => {
    const speed = speedOf(car);
    memo.turn ??= 0;
    memo.phase ??= 'in';
    const side = memo.turn === 0 || style === 'leftleft' ? -1 : 1;
    if (style === 'wide') return goTo(car, Z.x + 40, Z.startY + 20, 8);
    if (style === 'lazy') return car.y > Z.gateY - 4 ? { brake: 1 } : goTo(car, Z.x, Z.gateY - 3, 3);
    if (memo.phase === 'in') {
      if (car.y > Z.pullY && speed > (style === 'slow' ? 4 : 8.5)) { memo.phase = 'pull'; memo.t0 = t; }
      // (short: a tap of the handbrake, a short lock; nocounter: the lock held for good)
      return goTo(car, Z.x, Z.pullY + 14, style === 'slow' ? 6 : entryMps, 3);
    }
    if (memo.phase === 'pull') {
      const age = t - memo.t0, wrongSide = style === 'wrong' ? -side : side;
      if (age > 3.4 && style !== 'nocounter') memo.phase = 'out';
      const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
      const lock = style === 'nocounter' ? 9 : style === 'short' ? 0.3 : 2.4;
      const steer = age < lock ? wrongSide : clamp(-beta * 2, -1, 1);
      return { steer, throttle: age > 0.2 ? 1 : 0, handbrake: age < (style === 'short' ? 0.1 : 0.5) ? 1 : 0 };
    }
    if (state && (state.mem.turns ?? 0) > memo.turn) { memo.turn = state.mem.turns; memo.phase = 'in'; memo.t0 = undefined; }
    // out: first back to the lane's middle (so the gate is met straight), then up the lane
    return goTo(car, Z.x, car.y > Z.gateY + 10 ? Z.gateY + 4 : Z.gateY - 20, 8, 3);
  };
}

// ---------------------------------------------------------------- lesson 4 as one lap (?clearlessons)
/**
 * A person-like lap of the south-east block: lights on at once, steer at a point ahead on the lap's
 * line, a speed that fits the bend (a share of the grip) up to the pace, and a stop in the box.
 * @param route the lap's line (NIGHT2_ROUTE)
 * @param paceMps the speed on the straights, m/s
 */
export function lapDriver(route, paceMps, style = 'good') {
  const pts = []; // dense, 1 m
  for (let i = 0; i < route.length - 1; i++) {
    const [ax, ay] = route[i], [bx, by] = route[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(len));
    for (let k = 0; k < n; k++) pts.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]);
  }
  pts.push(route[route.length - 1]);
  const bendAt = (i) => { const a = pts[Math.min(pts.length - 1, i + 8)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 16)];
    return Math.abs(wrapPi(Math.atan2(c[1] - a[1], c[0] - a[0]) - Math.atan2(a[1] - b[1], a[0] - b[0]))) / 8; };
  return (car, t, memo) => {
    const speed = speedOf(car);
    memo.idx ??= 0;
    let best = memo.idx, bestD = Infinity;
    for (let i = Math.max(0, memo.idx - 5); i < Math.min(pts.length, memo.idx + 60); i++) {
      const gap = Math.hypot(pts[i][0] - car.x, pts[i][1] - car.y);
      if (gap < bestD) { bestD = gap; best = i; }
    }
    memo.idx = best;
    const look = Math.min(pts.length - 1, best + Math.round(5 + speed * 0.7));
    const want = Math.atan2(pts[look][1] - car.y, pts[look][0] - car.x);
    const steer = clamp(wrapPi(want - car.heading) * 2.2, -1, 1);
    let target = paceMps;
    for (let k = 0; k < 40; k += 4) target = Math.min(target, Math.sqrt(3.2 / Math.max(0.002, bendAt(Math.min(pts.length - 2, best + k)))));
    // the stop: the box is at y 92 on the last leg
    const left = pts.length - 1 - best;
    if (left < 40) target = Math.min(target, Math.sqrt(Math.max(0, left - 12)) * 1.6);
    if (left < 14) target = 0;
    const lights = memo.lit ? {} : { lights: true };
    memo.lit = true;
    return { steer, throttle: speed < target ? Math.min(1, 0.3 + (target - speed) * 0.4) : 0, brake: speed > target + 0.4 ? Math.min(1, (speed - target) * 0.5) : (target === 0 && speed < 1 ? 1 : 0), ...lights };
  };
}

/** Lesson 2's lane at a steady throttle (a first-timer's), pulling at the arrow whatever the speed. */
export function laneThrottle(throttle) {
  const Z = LANE_LAY;
  return (car, t, memo, state) => {
    memo.turn ??= 0; memo.phase ??= 'in';
    const side = memo.turn === 0 ? -1 : 1, speed = speedOf(car);
    if (memo.phase === 'in') {
      if (car.y >= Z.pullY) { memo.phase = 'pull'; memo.t0 = t; (memo.pulls ??= []).push({ mph: speed / 0.44704, x: car.x, y: car.y, turn: memo.turn }); }
      return goTo(car, Z.x, Z.pullY + 14, 99, 3).steer !== undefined ? { steer: goTo(car, Z.x, Z.pullY + 14, 99, 3).steer, throttle } : { throttle };
    }
    if (memo.phase === 'pull') {
      const age = t - memo.t0;
      if (age > 3.4) memo.phase = 'out';
      const beta = Math.atan2(car.t.vLat, Math.max(1, Math.abs(car.t.vLong)));
      return { steer: age < 2.4 ? side : clamp(-beta * 2, -1, 1), throttle: age > 0.2 ? 1 : 0, handbrake: age < 0.5 ? 1 : 0 };
    }
    if (state && (state.mem.turns ?? 0) > memo.turn) { memo.turn = state.mem.turns; memo.phase = 'in'; }
    return goTo(car, Z.x, car.y > Z.gateY + 10 ? Z.gateY + 4 : Z.gateY - 20, 8, 3);
  };
}
