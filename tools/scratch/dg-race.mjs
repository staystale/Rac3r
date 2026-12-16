// dg-race.mjs (worker DG; dd-race.mjs of worker DD plus lifts, passes, contacts, time lost, one DGRES line) - a 3-lap standing-start race, 17 AI + one more AI in your place, node only, as
// fieldbench.mjs runs them (barrier, ground, ai with the loose objects + the lamp posts as
// game/ai.ts refreshAIObstacles hands them, vehicle, contacts, wake, cones). Traces every car's
// lateral offset from its own racing line over the last WINDOW m before the start/finish line, each lap, and reports every SWERVE: a sideways
// step > STEP m inside 0.5 s with no other car within 15 m ahead (same lane, +-4 m). Per swerve the
// driver's reasons: obstacle dodge (state.obst grew), the loose obstacle in reach, follow reason, state.dodge.
// node tools/scratch/dd-race.mjs [level] [diff] [seed] [laps] [ai] [car]   env WINDOW=80 STEP=1 STOP=1 (a stopped car on the straight)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { carContacts } from '../../src/contact.ts';
import { wakeStep } from '../../src/physics/wake.ts';
import { hit, hitRoll, applyBurst, stepDamage, tooInjured, repair } from '../../src/damage.ts';
import { tripCheck, rolling, stepRoll } from '../../src/roll.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { applyGround } from '../../src/world/wear.ts';
import { clampWorld } from '../../src/world/crossings.ts';
import { createCones } from '../../src/cones.ts';
import { activeLamps } from '../../src/world/lamps.ts';
import { createAIDriver } from '../../src/ai/circuit.ts';
import { aiTraits } from '../../src/ai/traits.ts';
const [levelId = 'snotterton-100', dArg = '4', seedArg = '1', lapsArg = '3', aiArg = '17', carId = 'hatch-rwd'] = process.argv.slice(2);
const DIFF = +dArg, SEED = +seedArg, LAPS = +lapsArg, N = +aiArg + 1;
const WINDOW = +(process.env.WINDOW || 100000), STEP = +(process.env.STEP || 1);
L.setLevel(levelId); L.clearWear();
const sub = L.LEVEL.subtrack, total = sub.totalDist, spawn = L.LEVEL.spawn;
const lateral = Math.max(1.6, Math.min(3.2, sub.width / 2 - 1.8));
const startDist = L.querySubtrack(sub, spawn.x, spawn.y).trackDist;
const field = [];
for (let slot = 0; slot < N; slot++) {
  const car = makeCar(carId); car.spec = { ...car.spec, id: carId + '#' + (slot + 1) };
  const dist = ((startDist - slot * 7) % total + total) % total;
  const spot = L.onTrack(sub, dist, slot % 2 ? lateral : -lateral, {});
  reset(car, spot.x, spot.y, spot.rot);
  const driver = createAIDriver(L.LEVEL, aiTraits(DIFF, slot, N, SEED));
  car.mods.power *= driver.traits.power ?? 1;
  field.push({ car, driver, n: slot + 1, stuckS: 0, prog: null, lastQ: null, lapT: 0, laps: [], hist: [], obs: [], obsT: 0, obstSeen: 0 });
}
if (process.env.STOP || process.env.SLOW) {   // a dead car on the straight, 200 m ahead of the line
  const car = makeCar(carId); car.spec = { ...car.spec, id: 'stopped' };
  const p = L.onTrack(sub, (total - 150) % total, 0.5, {}); reset(car, p.x, p.y, p.rot);
  field.push({ car, driver: null, n: 99, stopped: true, slowV: +(process.env.SLOW || 0), sd: (total - 150) % total, obs: [], hist: [], laps: [] });
}
const cones = createCones(), cars = field.map((f) => f.car), lamps = activeLamps();
const line = L.LEVEL._line;
const M = { dumps: 0, liftS: 0, liftBadS: 0, lostS: 0, lostBadS: 0, dodgeS: 0, contactSteps: 0, contactEps: 0, passes: 0, dodgeNoCar: 0, dodgeNoCarAll: 0 }; let prevC = 0, rankT = 0; const prevSign = new Map(); const CT = +(process.env.CT || 3);
const obstEv = []; const bins = {}; const events = []; let t = 0, nextPrint = 0;
const racersAll = () => field.filter((f) => !f.stopped);
const rel = (a, b) => { const dx = b.x - a.x, dy = b.y - a.y, c = Math.cos(a.heading), s = Math.sin(a.heading); return [dx * c + dy * s, -dx * s + dy * c]; };
while (t < 60 + LAPS * 120) {
  for (const f of field) {
    const car = f.car;
    if (f.stopped && f.slowV) { f.sd = (f.sd + f.slowV * DT) % total; const p = L.onTrack(sub, f.sd, 0.5, {}); reset(car, p.x, p.y, p.rot); car.vx = f.slowV * Math.cos(p.rot); car.vy = f.slowV * Math.sin(p.rot); continue; }
    if (f.stopped) { car.vx = car.vy = 0; continue; }
    const v0x = car.vx, v0y = car.vy; clampWorld(car, DT); hit(car, v0x, v0y); applyGround(car, DT);
    if (f.obsT <= 0) {   // game/ai.ts refreshAIObstacles
      f.obsT = 0.25; const near2 = 45 * 45;
      f.obs = cones.list.filter((o) => (o.x - car.x) ** 2 + (o.y - car.y) ** 2 < near2 && !(o.kind === 'banger' || o.kind === 'caravan')).map((o) => ({ x: o.x, y: o.y, r: o.r, kind: o.kind }));
      for (const lamp of lamps) { if (lamp.down || (lamp.x - car.x) ** 2 + (lamp.y - car.y) ** 2 >= near2) continue; f.obs.push({ x: lamp.x, y: lamp.y, r: lamp.solid.r ?? 0.3, fixed: true, kind: 'lamp' }); }
    }
    f.obsT -= DT;
    const lap = f.prog == null ? 1 : Math.max(1, Math.floor(f.prog / total) + 1);
    const obstBefore = f.driver.state.obst || 0;
    const AB = process.env.ABLATE || '';
    const want = f.driver.drive(car, DT, () => ({ obstacles: AB.includes('obs') ? [] : f.obs, cars: AB.includes('cars') ? [] : cars.filter((o) => { if (o === car) return false; if (!AB.includes('far')) return true; const [fw, lt] = rel(car, o); return Math.hypot(fw, lt) < +(process.env.FAR || 15); }), lap, laps: LAPS, crossed: f.prog != null && f.prog >= 0 }));
    f.obstNow = (f.driver.state.obst || 0) > obstBefore;
    if (rolling(car)) stepRoll(car, DT, (k, s, w) => hitRoll(car, k, s, w));
    else { step(car, want, DT); tripCheck(car, DT); stepTipping(car, DT); applyBurst(car); }
    stepDamage(car, DT);
    const sp = Math.hypot(car.vx, car.vy); f.stuckS = sp < 1 ? f.stuckS + DT : 0;
    const rolledStill = car.roll && car.roll.phase !== 'rolling' && car.roll.still > 1.5;
    if (tooInjured(car) || rolledStill || f.stuckS > 4) { const sPt = L.findNearestSubtrackPoint(sub, car.x, car.y); reset(car, sPt.x, sPt.y, sPt.heading); repair(car); f.driver.relocate(); f.stuckS = 0; f.resets = (f.resets || 0) + 1; }
    // progress / lap
    const q = L.querySubtrack(sub, car.x, car.y);
    if (isFinite(q.dist)) {
      if (f.prog == null) f.prog = q.trackDist > total / 2 ? q.trackDist - total : q.trackDist;
      else { let dq = q.trackDist - f.lastQ; if (dq > total / 2) dq -= total; if (dq < -total / 2) dq += total; const b = Math.floor(f.prog / total); f.prog += dq; if (Math.floor(f.prog / total) > b && f.prog > 0) { if (b >= 0) f.laps.push(t - f.lapT); f.lapT = t; } }
      f.lastQ = q.trackDist;
    }
    f.td = q.trackDist; f.off = q.dist;
  }
  let sv = field.map((f) => [f.car.vx, f.car.vy]);
  const nC = carContacts(cars); if (t > 5) { if (nC > 0) M.contactSteps++; if (nC > 0 && !prevC) M.contactEps++; prevC = nC; } cars.forEach((c, i) => hit(c, sv[i][0], sv[i][1]));
  for (const c of cars) c.dragMul = c.wakeDown = 1; wakeStep(cars); cones.step(cars, DT);
  t += DT;
  { const sc = field.find((q) => q.stopped); if (sc) for (const f of field) { if (f.stopped) continue; const [fw, lt] = rel(f.car, sc.car); const on = Math.abs(fw) < 4.4 && Math.abs(lt) < 2.1; if (on) M.slowHit = (M.slowHit || 0) + 1; if (on && !f.onSlow) { M.slowEps = (M.slowEps || 0) + 1; if (process.env.DUMP && M.slowEps % +process.env.DUMP === 0 && M.dumps < 3) { M.dumps++; console.log('TOUCH racer', f.n, 't', t.toFixed(1), 'v', Math.hypot(f.car.vx, f.car.vy).toFixed(1), 'slowV', sc.slowV, 'trace (fw m: closing m/s, follow, why, dodge):', (f.tr || []).filter((q, i) => i % 8 === 0).map((q) => q.fw.toFixed(0) + ':' + q.cl.toFixed(0) + ',' + (q.fo ? 'F' : '-') + ',' + q.why + ',' + q.dg.toFixed(1)).join(' | ')); } } f.onSlow = on; { const sp = Math.hypot(f.car.vx, f.car.vy); (f.tr ??= []).push({ fw, cl: sp - sc.slowV, fo: f.driver.state.follow, why: f.driver.state.followWhy || '', dg: f.driver.state.dodge || 0 }); if (f.tr.length > 400) f.tr.shift(); if (fw < -5 || fw > 400 || Math.abs(lt) > 6) f.tr.length = 0; } } }
  if (t > 5) for (const f of field) {   // lifts: held by the follow cap while no car clearly slower is ahead in my lane
    if (f.stopped || f.prog == null) continue;
    const st = f.driver.state, car = f.car, sp = Math.hypot(car.vx, car.vy);
    if (Math.abs(st.dodge || 0) > 1) M.dodgeS += DT;
    if (!st.follow) continue;
    let lead = null; for (const o of field) { if (o === f) continue; const [fw, lt] = rel(car, o.car); if (fw > 1 && fw < 90 && Math.abs(lt) < 2.6 && (!lead || fw < lead.fw)) lead = { fw, v: Math.hypot(o.car.vx, o.car.vy), stopped: !!o.stopped }; }
    const slower = lead && (lead.stopped || sp - lead.v > CT);
    const lost = Math.max(0, 1 - sp / Math.max(sp, st.vPlan || sp)) * DT;
    M.liftS += DT; M.lostS += lost; if (!slower) { M.liftBadS += DT; M.lostBadS += lost; }
  }
  if (t > 20 && t >= rankT) { rankT = t + 0.25; for (const a of racersAll()) for (const b of racersAll()) { if (a.n >= b.n || a.prog == null || b.prog == null) continue; const d = a.prog - b.prog, k = a.n * 100 + b.n; const sg = Math.sign(d); const ps = prevSign.get(k); if (Math.abs(d) < 40 && ps && sg && sg !== ps) M.passes++; if (Math.abs(d) < 40 && sg) prevSign.set(k, sg); else if (Math.abs(d) >= 40) prevSign.delete(k); } }
  // lonely-dodge map: steps with a dodge target and no car within 60 m ahead (+-10 m), by 10 m of track
  if (t > 25) for (const f of field) {
    if (f.stopped || f.prog == null || f.prog < total) continue;   // from lap 2 on
    const car = f.car, st = f.driver.state, bin = Math.floor((((f.td % total) + total) % total) / 10);
    const B = bins[bin] || (bins[bin] = { n: 0, lonely: 0, obst: 0, why: {} });
    B.n++; B.sum = (B.sum || 0) + Math.abs(st.dodge || 0); B.big = (B.big || 0) + (Math.abs(st.dodge || 0) > 2 ? 1 : 0);
    if (Math.abs(st.dodge || 0) < (+process.env.DODGE || 1.5)) continue;
    let car60 = false; for (const o of field) { if (o === f) continue; const [fw, lt] = rel(car, o.car); if (fw > -6 && fw < (+process.env.REACHM || 45) && Math.abs(lt) < (+process.env.LATM || 3.5)) { car60 = true; break; } }
    if (car60) continue;
    B.lonely++; if (f.obstNow) B.obst++;
  }
  // obstacle dodges (the driver's loose-object / lamp dodge began): where, and which object is in reach
  for (const f of field) if (!f.stopped && f.obstNow && f.prog != null) {
    const car = f.car, toEnd = total - (((f.td % total) + total) % total);
    const o = f.obs.map((q) => { const [fw, lt] = rel(car, q); return { fw, lt, k: q.kind, fixed: q.fixed }; }).filter((q) => q.fw > 2 && q.fw < 40 && Math.abs(q.lt) < 8).sort((a, b) => a.fw - b.fw)[0];
    obstEv.push({ toEnd: +toEnd.toFixed(0), what: o ? o.k + (o.fixed ? '(fixed)' : '') + ' fw' + o.fw.toFixed(0) + ' lt' + o.lt.toFixed(1) : '?' });
  }
  // DG: the driver's own dodge (state.dodge, m) stepping 1 m or more in 0.5 s, with and without a car within 15 m ahead (+-4 m)
  if (t > 25) for (const f of field) {
    if (f.stopped || f.prog == null || f.prog < 0) continue;
    const st = f.driver.state; (f.dh ??= []).push({ t, d: st.dodge || 0 }); if (f.dh.length > 40) f.dh.shift();
    const old = f.dh.find((h) => t - h.t <= 0.5 && t - h.t > 0.3); if (!old || Math.abs((st.dodge || 0) - old.d) < 1 || (f.lastD != null && t - f.lastD < 1.5)) continue;
    f.lastD = t; let nearD = false; for (const o of field) { if (o === f) continue; const [fw, lt] = rel(f.car, o.car); if (fw > -1 && fw < 15 && Math.abs(lt) < 4) { nearD = true; break; } }
    M.dodgeNoCarAll++; if (!nearD && !f.obstNow) { M.dodgeNoCar++; const tag = (st.atk ? 'atk' : '') + (st.cover ? 'cover' : '') + (st.wide && t < (st.wideUntil || 0) ? 'wide' : '') + (st.follow ? 'follow' : '') + (st.gapBase != null ? 'gap' : ''); (M.tags ??= {})[tag || 'other'] = (M.tags[tag || 'other'] || 0) + 1; }
  }
  // swerve detection
  for (const f of field) {
    if (f.stopped || f.prog == null || f.prog < 0) continue;
    const car = f.car, st = f.driver.state, pts = st.path.pts, pt = pts[st.i ?? 0];
    if (!pt) continue;
    const toEnd = total - (((f.td % total) + total) % total);   // m to the line ahead
    const inWin = toEnd <= WINDOW + 20;
    const lat = -(car.x - pt.x) * Math.sin(pt.h) + (car.y - pt.y) * Math.cos(pt.h);
    f.hist.push({ t, lat, toEnd }); if (f.hist.length > 60) f.hist.shift();
    if (!inWin || toEnd > WINDOW) continue;
    const old = f.hist.find((h) => t - h.t <= 0.5 && t - h.t > 0.3) ;
    if (!old) continue;
    if (Math.abs(lat - old.lat) < STEP) continue;
    if (f.lastEv != null && t - f.lastEv < 1.5) continue;
    // a car within 15 m ahead (same lane +-4)?
    let near = null;
    for (const o of field) { if (o === f) continue; const [fw, lt] = rel(car, o.car); if (fw > -1 && fw < 15 && Math.abs(lt) < 4) { near = o.n + '@' + fw.toFixed(1); break; } }
    f.lastEv = t;
    // the loose obstacles in reach
    const obs = f.obs.filter((o) => { const [fw, lt] = rel(car, o); return fw > 0 && fw < 40 && Math.abs(lt) < 9; }).map((o) => { const [fw, lt] = rel(car, o); return o.kind + '(' + fw.toFixed(0) + ',' + lt.toFixed(1) + ')'; });
    const ahead = []; for (const o of field) { if (o === f) continue; const [fw, lt] = rel(car, o.car); if (fw > -8 && fw < 60 && Math.abs(lt) < 10) ahead.push("#" + o.n + "(" + fw.toFixed(0) + "," + lt.toFixed(1) + ",v" + Math.hypot(o.car.vx, o.car.vy).toFixed(0) + ")"); }
    events.push({ ahead: ahead.join(" "), n: f.n, lap: Math.max(1, Math.floor(f.prog / total) + 1), t: +t.toFixed(1), toEnd: +toEnd.toFixed(0), dLat: +(lat - old.lat).toFixed(1), lat: +lat.toFixed(1), near, v: +Math.hypot(car.vx, car.vy).toFixed(0), dodge: +(st.dodge || 0).toFixed(1), obstNow: f.obstNow, why: st.followWhy || '', follow: !!st.follow, obs: obs.join(' ') });
  }
  if (field.filter((f) => !f.stopped).every((f) => f.prog != null && f.prog >= total * LAPS)) break;
}
const racers = field.filter((f) => !f.stopped);
const lapAll = racers.flatMap((f) => f.laps.slice(1)); // lap 1 is standing-start; laps 2.. are flying
const best = racers.map((f) => Math.min(...f.laps)).filter(isFinite);
console.log(`${levelId} diff ${DIFF} seed ${SEED} ${N} cars ${LAPS} laps: ${t.toFixed(0)} s; mean flying lap ${(lapAll.reduce((a, b) => a + b, 0) / Math.max(1, lapAll.length)).toFixed(2)} s, mean best ${(best.reduce((a, b) => a + b, 0) / Math.max(1, best.length)).toFixed(2)}, mean lap1 ${(racers.reduce((a, f) => a + (f.laps[0] || 0), 0) / racers.length).toFixed(2)}, put back ${racers.reduce((a, f) => a + (f.resets || 0), 0)}`);
const unexplained = events.filter((e) => !e.near && !process.env.ALL);
console.log(`swerves in last ${WINDOW} m: ${events.length}, with no car within 15 m ahead: ${unexplained.length}`);
for (const e of unexplained) console.log(' ', JSON.stringify(e));
if (process.env.STOP) { const s = field.find((f) => f.stopped); let hits = 0; console.log('stopped car at', s.car.x.toFixed(0), s.car.y.toFixed(0), 'events with near', events.length - unexplained.length); }

console.log('lonely dodge (|dodge|>0.5, no car within 60 m ahead), share of steps by 10 m bin of lap (laps 2+), obst = from a loose obstacle:');
const row = [];
for (let b = 0; b <= Math.floor(total / 10); b++) { const B = bins[b]; if (B && B.n && B.lonely / B.n > 0.03) row.push(b * 10 + ':' + (100 * B.lonely / B.n).toFixed(0) + '%' + (B.obst ? '(o' + (100 * B.obst / B.n).toFixed(0) + ')' : '')); }
console.log(row.join(' '));

{ const r2 = []; for (let b = 0; b <= Math.floor(total / 20); b++) { let n = 0, sum = 0, big = 0; for (const k of [2 * b, 2 * b + 1]) { const B = bins[k]; if (B) { n += B.n; sum += B.sum || 0; big += B.big || 0; } } if (n) r2.push(b * 20 + ':' + (sum / n).toFixed(2) + '/' + (100 * big / n).toFixed(0) + '%'); }
  console.log('mean |dodge| m / share of steps > 2 m, per 20 m of lap (laps 2+):'); console.log(r2.join(' ')); }

{ const near = obstEv.filter((e) => e.toEnd <= WINDOW || e.toEnd >= total - 15); const kinds = {}; for (const e of obstEv) { const k = e.what.split(' ')[0] + '@' + Math.round((total - e.toEnd) / 25) * 25; kinds[k] = (kinds[k] || 0) + 1; }
  console.log('obstacle dodges begun: ' + obstEv.length + ' (' + near.length + ' within the last ' + WINDOW + ' m or 15 m past the line)'); console.log('  by object@lap position (m): ' + JSON.stringify(kinds)); }

{ const quiet = events.filter((e) => !e.near && !e.obstNow).length, lap2 = racers.flatMap((f) => f.laps.slice(1));
  if (process.env.TAGS) console.log('TAGS', JSON.stringify(M.tags));
  console.log('DGRES ' + JSON.stringify({ lv: levelId, d: DIFF, seed: SEED, slowHit: M.slowHit || 0, slowEps: M.slowEps || 0, swerveNoCar: quiet, dodgeNoCar: M.dodgeNoCar, dodgeAll: M.dodgeNoCarAll, swerveNoCarObst: unexplained.length - quiet, swerveAll: events.length, liftS: +M.liftS.toFixed(1), liftBadS: +M.liftBadS.toFixed(1), lostS: +M.lostS.toFixed(1), lostBadS: +M.lostBadS.toFixed(1), dodgeS: +M.dodgeS.toFixed(1), passes: M.passes, contactEps: M.contactEps, contactSteps: M.contactSteps, lap: +(lap2.reduce((a, b) => a + b, 0) / Math.max(1, lap2.length)).toFixed(2), best: +(best.reduce((a, b) => a + b, 0) / Math.max(1, best.length)).toFixed(2), putBack: racers.reduce((a, f) => a + (f.resets || 0), 0), T: +t.toFixed(0) })); }
