// _aidiag.mjs - DIAGNOSTIC ONLY (the AI-rework plan; the owner 11-23: "too slow through corners,
// especially sharper ones; they brake or steer on the straight like there's a corner but there
// isn't; they overshoot and go too fast on sharp hairpins"). Node, the circuit driver as the game
// runs it (clamps, ground, contacts, put-backs; Math.random seeded), ALONE (no other car: only the
// driver's own reasons) and in a FIELD of 6, LAPS laps. Per step, from the driver's state and the
// racing line (pts R, the car's speed plan prof):
//  - STRAIGHTS (the line's radius over 300 m from 40 m behind to 120 m ahead): braking (> 0.1)
//    and steering (the wheel off the line's own steer by > 0.08 rad, or 1 m/s+ across the line)
//    with the reason the driver had: following (its why), a mistake (its kind), a dodge, the plan
//    falling (a corner beyond 120 m in braking reach), or NONE (no reason: phantom);
//  - CORNERS (each local minimum of the plan under 40 m/s): the plan's apex speed and the car's
//    real minimum through it, against the car's grip limit there (sqrt(grip g x 9.81 x R) with
//    the car's measured steady grip - tools/carstats.mjs gripG; downforce cars more);
//  - HAIRPINS (R < 25 m): the speed at the turn-in point against the plan, the braking start
//    against the needed (the plan's), the most the car runs wide of the line past the apex.
// node tools/scratch/_aidiag.mjs [levels] [car] [laps] [gripG]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { hit, hitRoll, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
import { racingLine, profileOf } from '../../src/ai/line.ts';

let seedState = 0x5eed;
Math.random = () => { seedState = (seedState * 1664525 + 1013904223) >>> 0; return seedState / 4294967296; };
const [levelsArg = 'thruston,brands-snatch,castle-cum,moanaco,oultonpork', carId = 'hatch-fwd',
  lapsArg = '3', gripArg = '1.0'] = process.argv.slice(2);
const LAPS = +lapsArg, GRIP_G = +gripArg;

/** The line's index nearest a point near a hint. */
function lineIdx(line, x, y, hint) {
  let best = hint, bestD = Infinity;
  for (let k = -30; k <= 60; k++) {
    const i = ((hint + k) % line.n + line.n) % line.n, p = line.pts[i];
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) { bestD = d; best = i; }
  }
  // (lost - over 8 m from the nearest point in the window: the first call's hint is 0, so a
  // grid far from the line's start locked onto a parallel stretch - Moanaco's F1 read 5.5 %
  // braking under the plan, 92 % of it 13-47 m off the line; the whole line searched: 0.8 %)
  if (bestD > 64) {
    for (let i = 0; i < line.n; i++) {
      const p = line.pts[i], d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
  }
  return best;
}

function runField(levelId, count) {
  L.setLevel(levelId); L.clearWear();
  const sub = L.LEVEL.subtrack, spawn = L.LEVEL.spawn, total = sub.totalDist;
  const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
  const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
  const field = [];
  for (let slot = 0; slot < count; slot++) {
    const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
    const dist = ((startDist - slot * 7) % total + total) % total;
    const spot = L.onTrack(sub, dist, count > 1 ? (slot % 2 ? lateral : -lateral) : 0, {});
    reset(car, spot.x, spot.y, spot.rot);
    const driver = createAIDriver(L.LEVEL, aiTraits(2, slot, count, 7));
    car.mods.power *= driver.traits.power ?? 1;
    field.push({ car, driver, stuckS: 0, idx: null, along: 0, last: null });
  }
  const line = racingLine(L.LEVEL), sp = line.sp;
  // the straights and the corners of the line
  const radiusAhead = (i, from, to) => {
    let least = Infinity;
    for (let k = Math.round(from / sp); k <= Math.round(to / sp); k++) least = Math.min(least, line.pts[((i + k) % line.n + line.n) % line.n].R);
    return least;
  };
  const straight = line.pts.map((_, i) => radiusAhead(i, -40, 120) > 300);
  const apexes = line.corners.map((corner) => corner.apex).filter((i) => line.pts[i].R < 150);
  const corners = new Map(apexes.map((i) => [i, { minV: Infinity, planV: Infinity, entryV: 0, brakeAt: null, wide: 0 }]));
  const stats = { strS: 0, brakeS: { follow: 0, mistake: 0, dodge: 0, plan: 0, none: 0 },
    steerS: { follow: 0, mistake: 0, dodge: 0, plan: 0, none: 0 }, resets: 0, distM: 0,
    driveS: 0, bothS: 0, flips: 0, pedalBrakeS: 0, phantom: {}, phantomS: 0, phantomLog: 0 };
  const cars = field.map((entry) => entry.car);
  const maxSteps = Math.round((LAPS * total / 25 + 60) / DT);
  for (let stepNo = 0; stepNo < maxSteps; stepNo++) {
    for (const entry of field) {
      const car = entry.car, v0x = car.vx, v0y = car.vy;
      clampWorld(car, DT); hit(car, v0x, v0y); applyGround(car, DT);
      const want = entry.driver.drive(car, DT, () => ({ obstacles: [], cars: cars.filter((o) => o !== car), lap: 1, laps: LAPS + 1 }));
      if (rolling(car)) stepRoll(car, DT, (k, s, w) => hitRoll(car, k, s, w));
      else { step(car, want, DT); tripCheck(car, DT); stepTipping(car, DT); applyBurst(car); }
      stepDamage(car, DT);
      entry.stuckS = Math.hypot(car.vx, car.vy) < 1 ? entry.stuckS + DT : 0;
      if (tooInjured(car) || entry.stuckS > 4) { if (process.env.PUTLOG) console.log(`  put-back at ${(stepNo * DT).toFixed(1)} s: ${tooInjured(car) ? 'injured' : 'stuck'}, track m ${L.querySubtrack(sub, car.x, car.y).trackDist.toFixed(0)}`); const q = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, q.x, q.y, q.heading); repair(car); entry.driver.relocate(); entry.stuckS = 0; stats.resets++; entry.idx = null; continue; }
      if (process.env.TRACE && count === 1 && stepNo % Math.round(+(process.env.TRACE_DT || 0.1) / DT) === 0 && stepNo * DT > +process.env.TRACE && stepNo * DT < +process.env.TRACE + 2) { const q = L.querySubtrack(sub, car.x, car.y); console.log(`  t ${(stepNo * DT).toFixed(1)} m ${q.trackDist.toFixed(0)} v ${(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0)} plan ${((entry.driver.state?.vT ?? 0) * 3.6).toFixed(0)} thr ${(want.throttle ?? 0).toFixed(2)} brk ${(want.brake ?? 0).toFixed(2)} st ${(want.steer ?? 0).toFixed(2)} edge ${q.side} ${q.dist.toFixed(1)} roll ${rolling(car) ? 1 : 0} yawRate ${(car.r ?? car.yawRate ?? 0).toFixed?.(2)} slip ${Math.atan2(car.vy * Math.cos(car.heading ?? 0) - car.vx * Math.sin(car.heading ?? 0), car.vx * Math.cos(car.heading ?? 0) + car.vy * Math.sin(car.heading ?? 0)).toFixed(2)}`); }
      if (stepNo * DT < 8) continue;
      const i = entry.idx = lineIdx(line, car.x, car.y, entry.idx ?? lineIdx(line, car.x, car.y, 0));
      const p = line.pts[i], speed = Math.hypot(car.vx, car.vy), state = entry.driver.state || {};
      stats.distM += speed * DT;
      // the pedals: both pressed (> 0.05 each), and a flip each time the foot goes from one pedal to the
      // other (brake > 0.05 with no throttle <-> throttle > 0.05 with no brake)
      if (speed > 10) {
        stats.driveS += DT; const br = want.brake || 0, th = want.throttle || 0;
        if (br > 0.05) stats.pedalBrakeS += DT;
        if (br > 0.05 && th > 0.05) stats.bothS += DT;
        const foot = br > 0.05 && th <= 0.05 ? 'b' : th > 0.05 && br <= 0.05 ? 't' : null;
        if (foot && entry.foot && foot !== entry.foot) stats.flips++;
        if (foot) entry.foot = foot;
      }
      const across = (car.vx * p.nx + car.vy * p.ny), off = (car.x - p.x) * p.nx + (car.y - p.y) * p.ny;
      // PHANTOM BRAKING: braking (> 0.1) while 3 %+ under what the road alone asks of this driver -
      // the line's plan over the stretch it reads (3 m + 0.25 s ahead, as driverSteps.profileSpeed)
      // x its pace - braking for something other than the road
      if (speed > 10 && (want.brake || 0) > 0.1) {
        entry.prof ||= profileOf(line, car.spec);
        let ahead = Infinity;
        for (let k = 0; k <= Math.round((3 + speed * 0.25) / sp); k++) ahead = Math.min(ahead, entry.prof[(i + k) % line.n]);
        const roadV = ahead * (entry.driver.traits.pace ?? 1);
        if (speed < 0.97 * roadV) {
          const why = state.follow ? 'follow ' + (state.followWhy || '') : Math.abs(state.dodge || 0) > 0.3 ? 'dodge'
            : state.mist ? 'mistake' : state.capBinds ? 'capped' : state.pit && state.pit.phase !== 'race' ? 'pit'
            : (state.vT != null && state.vT < speed - 0.5) ? 'target under the speed (other)' : 'none';
          const tag = Math.abs(want.brake - 0.35) < 1e-6 ? 'UNDERSTEER 0.35 (' + why.split(' ')[0] + ')' : why;
          stats.phantom[tag] = (stats.phantom[tag] || 0) + DT; stats.phantomS += DT;
          if (process.env.PHANTOM && why.startsWith(process.env.PHWHY || 'target') && stats.phantomLog++ < +process.env.PHANTOM) {
            console.log(`  PHANTOM t ${(stepNo * DT).toFixed(2)} car ${field.indexOf(entry) + 1} line m ${(i * sp).toFixed(0)} v ${(speed * 3.6).toFixed(0)} road ${(roadV * 3.6).toFixed(0)} vT ${((state.vT ?? 0) * 3.6).toFixed(0)} brk ${want.brake.toFixed(2)} thr ${(want.throttle || 0).toFixed(2)} zoneFF ${(state.zoneFF ?? 0).toFixed(2)} st ${(want.steer || 0).toFixed(2)} slipF ${(car.t?.slipF ?? 0).toFixed(3)} off ${off.toFixed(1)} nearest car ${(() => { let best = null; for (const o of cars) { if (o === car) continue; const dx = o.x - car.x, dy = o.y - car.y, fwd = dx * Math.cos(car.heading) + dy * Math.sin(car.heading), lat = -dx * Math.sin(car.heading) + dy * Math.cos(car.heading); if (fwd > -5 && (!best || Math.hypot(fwd, lat) < Math.hypot(best[0], best[1]))) best = [fwd, lat, Math.hypot(o.vx, o.vy) * 3.6]; } return best ? best[0].toFixed(0) + ' m ahead, ' + best[1].toFixed(1) + ' m across, ' + best[2].toFixed(0) + ' km/h' : '-'; })()} keys ${Object.keys(state).filter((k) => state[k] && typeof state[k] !== 'object' && typeof state[k] !== 'function').join(',')}`);
          }
        }
      }
      const reason = state.follow ? 'follow' : state.mist ? 'mistake' : Math.abs(state.dodge || 0) > 0.3 ? 'dodge'
        : (state.vT != null && state.vT < speed - 0.5) ? 'plan' : 'none';
      if (straight[i]) {
        stats.strS += DT;
        if ((want.brake || 0) > 0.1) stats.brakeS[reason] += DT;
        // STRBRK=n: the first n steps braking on a straight, lone car (where, its speed and target)
        if (process.env.STRBRK && count === 1 && (want.brake || 0) > 0.1 && (stats.strLog = (stats.strLog || 0) + 1) <= +process.env.STRBRK) {
          console.log(`  STRBRK t ${(stepNo * DT).toFixed(2)} line m ${(i * sp).toFixed(0)} v ${(speed * 3.6).toFixed(1)} vT ${((state.vT ?? 0) * 3.6).toFixed(1)} brk ${want.brake.toFixed(2)} thr ${(want.throttle || 0).toFixed(2)} st ${(want.steer || 0).toFixed(3)} off ${off.toFixed(2)} R ahead 0-120 m ${radiusAhead(i, 0, 120).toFixed(0)} slipF ${(car.t?.slipF ?? 0).toFixed(3)} slipR ${(car.t?.slipR ?? 0).toFixed(3)} gear ${car.gear}`);
        }
        if (Math.abs(across) > 1.0 && speed > 15) stats.steerS[reason] += DT;
      }
      // the corners: the nearest apex within 60 m ahead / 30 m past
      for (const a of apexes) {
        let rel = a - i; if (rel > line.n / 2) rel -= line.n; if (rel < -line.n / 2) rel += line.n;
        const m = rel * sp, c = corners.get(a);
        if (process.env.APEX && count === 1 && Math.abs(a * sp - +process.env.APEX) < 2 && m >= -10 && m <= 90 && stepNo % 6 === 0) console.log(`  APEX t ${(stepNo * DT).toFixed(1)} to-apex ${m.toFixed(0)} m v ${(speed * 3.6).toFixed(0)} plan ${((state.vT ?? 0) * 3.6).toFixed(0)} prof ${(line.prof?.[i] ?? 0).toFixed?.(0)} brk ${(want.brake || 0).toFixed(2)} thr ${(want.throttle || 0).toFixed(2)} R ${line.pts[i].R.toFixed(0)} off ${off.toFixed(1)} why ${state.follow ? 'follow' : state.mist ? 'mist' : ''}`);
        if (m >= -30 && m <= 60) {
          if (m >= -6 && m <= 6) { c.minV = Math.min(c.minV, speed); if (count === 1 && state.vT != null) c.planV = Math.min(c.planV, state.vT); }
          if (m > 0 && (want.brake || 0) > 0.1 && (c.brakeAt == null || m > c.brakeAt)) c.brakeAt = Math.max(c.brakeAt ?? 0, m);
          if (m < 0) c.wide = Math.max(c.wide, Math.abs(off));
          if (Math.abs(m - 20) < sp) c.entryV = speed;
        }
      }
    }
    const vel = cars.map((c) => [c.vx, c.vy]); carContacts(cars); cars.forEach((c, k) => hit(c, vel[k][0], vel[k][1]));
  }
  return { line, apexes, corners, stats, laps: stats.distM / total / count };
}

function needBrakeM(vFrom, vTo, decel = 7.5) { return vFrom > vTo ? (vFrom ** 2 - vTo ** 2) / (2 * decel) : 0; }

for (const levelId of levelsArg.split(',')) {
  for (const count of [1, 6]) {
    const r = runField(levelId, count), s = r.stats;
    const pct = (o) => Object.entries(o).filter(([, v]) => v > 0).map(([k, v]) => `${k} ${(100 * v / Math.max(0.01, s.strS)).toFixed(1)}%`).join(', ') || '-';
    console.log(`\n${levelId}, ${carId}, ${count === 1 ? 'ALONE' : 'FIELD of 6'}: ${r.laps.toFixed(1)} laps a car, ${s.resets} put-backs; PEDALS braking ${(100 * s.pedalBrakeS / s.driveS).toFixed(1)} % of the time, both pressed ${(100 * s.bothS / s.driveS).toFixed(1)} %, ${(60 * s.flips / s.driveS).toFixed(0)} flips a car-minute; BRAKING UNDER THE PLAN ${(100 * s.phantomS / s.driveS).toFixed(1)} % of the time (${Object.entries(s.phantom).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / s.driveS).toFixed(1) + '%').join(', ') || '-'}); on the straights (${s.strS.toFixed(0)} car-s): BRAKING ${pct(s.brakeS)}; OFF THE LINE ACROSS 1 m/s+ ${pct(s.steerS)}`);
    if (count !== 1) continue;
    const rows = [];
    for (const a of r.apexes) {
      const c = r.corners.get(a), R = r.line.pts[a].R, plan = c.planV, limit = Math.sqrt(GRIP_G * 9.81 * R * (r.line.pts[a].mu || 1));
      if (!Number.isFinite(c.minV)) continue;
      const hair = R < 25;
      rows.push(`${(a * r.line.sp).toFixed(0)} m R${R.toFixed(0)}${hair ? ' HAIRPIN' : ''}: plan ${(plan * 3.6).toFixed(0)} / car ${(c.minV * 3.6).toFixed(0)} / limit ${(limit * 3.6).toFixed(0)} km/h (car ${(100 * c.minV / limit).toFixed(0)} % of it)`
        + (hair ? `; 20 m before ${(c.entryV * 3.6).toFixed(0)} km/h, braking from ${c.brakeAt == null ? '-' : c.brakeAt.toFixed(0)} m (needs ${needBrakeM(c.entryV, plan).toFixed(0)} m from there), runs ${c.wide.toFixed(1)} m wide past` : ''));
    }
    console.log('  corners (apex: the plan / the car / the grip limit):\n    ' + rows.join('\n    '));
  }
}
