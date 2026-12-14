// _tcpark.mjs - THE TEST CENTRE AI PARKING MEASURE (?tcpark step 1, forward bays): N learner AI
// (hatch-fwd) on the ring; each now and then parks in a free forward bay, stands, backs out and
// rejoins. Node, deterministic per seed. Counts parks, final bay offset and angle, contacts (with
// the parked cars, other AI, solids), seconds, stuck, rejoin.
// node tools/scratch/_tcpark.mjs [seeds=12] [seconds=420] [n=4] [-v]
process.env.TCMAP = '1'; process.env.TCPARK ??= '1';
const { makeCar, step, reset, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact } = await import('../../src/contact.ts');
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const args = process.argv.slice(2).filter((a) => a !== '-v' && a !== '-t');
const VERBOSE = process.argv.includes('-v'), TRACE = process.argv.includes('-t');
const SEEDS = +(args[0] || 12), SECS = +(args[1] || 420), N = +(args[2] || 4);
L.setLevel('testcentre');
const level = L.LEVEL, sub = level.subtrack, total = sub.totalDist;
const parkedBays = level.bays.filter((b) => b.carId);
const dummies = parkedBays.map((b) => { const c = makeCar(process.env.CAR || 'hatch-fwd'); reset(c, b.x, b.y, b.heading); c.dummy = true; return c; });
const rectHit = (c, s) => { // car footprint samples inside a solid box
  const cos = Math.cos(c.heading), sin = Math.sin(c.heading);
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 2; j++) {
    const a = (i / 4 - 0.5) * c.spec.len * 0.96, w = (j / 2 - 0.5) * c.spec.wid * 0.96;
    const px = c.x + cos * a - sin * w - s.x, py = c.y + sin * a + cos * w - s.y;
    const sc = Math.cos(s.rot), ss = Math.sin(s.rot);
    if (Math.abs(px * sc + py * ss) < s.w / 2 && Math.abs(-px * ss + py * sc) < s.h / 2) return true;
  } return false;
};
const rows = [];
// ?parkedsys: steps spent standing in a bay, those with the engine off, off-engine steps moving
let standSteps = 0, standOff = 0, offMoving = 0, engineOnWhileLeaving = 0;
for (let seed = 1; seed <= SEEDS; seed++) {
  const field = [];
  for (let i = 0; i < N; i++) {
    const car = makeCar(process.env.CAR || 'hatch-fwd'); car.spec = { ...car.spec, id: (process.env.CAR || 'hatch-fwd') + '#' + i };
    const at0 = process.env.GRID ? total - 15 - i * 7 : i * total / N + seed * 97, p = L.onTrack(sub, ((at0 % total) + total) % total, process.env.GRID ? (i % 2 ? 2 : -2) : -2, {});
    reset(car, p.x, p.y, p.rot);
    field.push({ car, drv: createAIDriver(level, aiTraits(1, i, N, seed)), touch: new Map(), ev: { parked: 0, ai: 0, aiRing: 0, solid: 0 }, solidIn: false });
  }
  let t = 0, tick = 0;
  const log = [];
  while (t < SECS) {
    for (const f of field) {
      const c = f.car;
      L.barrierClamp(c); L.solidClamp(c); L.applyGround(c, DT);
      f.u = f.drv.drive(c, DT, { cars: field.filter((o) => o !== f).map((o) => o.car), lap: 1, laps: 99 }); step(c, f.u, DT);
    }
    t += DT; tick++;
    // contacts: AI-AI (physical), AI-parked (dummy), AI-solid
    for (let a = 0; a < field.length; a++) {
      const fa = field[a], pa = fa.drv.state.park;
      // (a give-up is put back on the ring, as the game's stuck watch does: game/aistuck.ts)
      if (pa && pa.stuck + pa.lost > (fa.putBacks || 0)) {
        fa.putBacks = pa.stuck + pa.lost;
        const q = L.findNearestSubtrackPoint(sub, fa.car.x, fa.car.y);
        reset(fa.car, q.x, q.y, q.heading);
        fa.drv.relocate();
      }
      if (pa && pa.phase === 'stand') { standSteps++; if (fa.car.engineOff) standOff++; }
      if (pa && ['back', 'out', 'wait', 'merge', 'in', 'ring', 'brake'].includes(pa.phase) && fa.car.engineOff) engineOnWhileLeaving++;
      if (fa.car.engineOff && Math.hypot(fa.car.vx, fa.car.vy) > 0.3) offMoving++;
      const parking = pa && pa.phase !== 'ring' && pa.phase !== 'brake';
      for (let b = a + 1; b < field.length; b++) {
        const key = 'ai' + b, fb = field[b], pb = fb.drv.state.park;
        const parkingB = pb && pb.phase !== 'ring' && pb.phase !== 'brake';
        const hit = carContact(fa.car, fb.car);
        if (hit && !(t - (fa.touch.get(key) ?? -9) < 1)) { fa.ev.ai++; fb.ev.ai++; if (!parking && !parkingB) { fa.ev.aiRing++; fb.ev.aiRing++; } if (VERBOSE) log.push(`${t.toFixed(0)}s AI${a}-AI${b} contact ${fa.drv.state.park?.phase}/${fb.drv.state.park?.phase} A ${fa.car.x.toFixed(0)},${fa.car.y.toFixed(0)} v${Math.hypot(fa.car.vx, fa.car.vy).toFixed(1)} B ${fb.car.x.toFixed(0)},${fb.car.y.toFixed(0)} v${Math.hypot(fb.car.vx, fb.car.vy).toFixed(1)}`); }
        if (hit) fa.touch.set(key, t);
      }
      for (let d = 0; d < dummies.length; d++) {
        const dm = dummies[d];
        if (Math.abs(dm.x - fa.car.x) > 6 || Math.abs(dm.y - fa.car.y) > 6) continue;
        const hit = carContact(fa.car, dm);
        const b = parkedBays[d]; dm.x = b.x; dm.y = b.y; dm.heading = b.heading; dm.vx = dm.vy = 0; dm.yawRate = 0;
        if (hit && !(t - (fa.touch.get('d' + d) ?? -9) < 1)) { fa.ev.parked++; if (VERBOSE) log.push(`${t.toFixed(0)}s AI${a} touched parked car at ${b.x.toFixed(0)},${b.y.toFixed(0)} phase ${pa?.phase} car ${fa.car.x.toFixed(1)},${fa.car.y.toFixed(1)} h ${(fa.car.heading * 57.3).toFixed(0)} bay ${pa?.pick ? pa.pick.bay.x.toFixed(1) + ',' + pa.pick.bay.y.toFixed(1) + ' h ' + (pa.pick.bay.heading * 57.3).toFixed(0) + ' side ' + pa.pick.side + ' R ' + pa.pick.wayIn.radiusM.toFixed(1) : '-'}`); }
        if (hit) fa.touch.set('d' + d, t);
      }
      if (tick % 12 === 0) {
        const inSolid = level.solids.some((s) => Math.hypot(s.x - fa.car.x, s.y - fa.car.y) < (s.r || 0) + 4 && rectHit(fa.car, s));
        if (inSolid && !fa.solidIn) fa.ev.solid++;
        fa.solidIn = inSolid;
      }
      if (TRACE && (process.env.TRACE_AI === undefined || +process.env.TRACE_AI === a) && pa && ['in', 'back', 'out', 'merge', 'stand'].includes(pa.phase) && (process.env.TRACE_EVERY ? tick % +process.env.TRACE_EVERY === 0 : tick % 60 === 0)) { const co = pa.course; log.push(`  ${t.toFixed(1)}s AI${a} ${pa.phase} xy ${fa.car.x.toFixed(1)},${fa.car.y.toFixed(1)} h ${(fa.car.heading * 57.3).toFixed(0)} v ${Math.hypot(fa.car.vx, fa.car.vy).toFixed(2)} steer ${fa.car.delta.toFixed(2)} cmd ${(fa.u?.steer ?? 0).toFixed(2)} thr ${(fa.u?.throttle ?? 0).toFixed(2)} rev ${(fa.u?.reverse ?? 0).toFixed(2)} brk ${(fa.u?.brake ?? 0).toFixed(2)} gear ${fa.car.gear} left ${co ? (co.along[co.count - 1] - co.along[co.at]).toFixed(1) : '-'} ${(() => { const b = pa.pick?.bay; if (!b) return ''; const dx = fa.car.x - b.x, dy = fa.car.y - b.y; return `uv ${(dx * Math.cos(b.heading) + dy * Math.sin(b.heading)).toFixed(2)},${(-dx * Math.sin(b.heading) + dy * Math.cos(b.heading)).toFixed(2)} dh ${(((fa.car.heading - b.heading) * 57.3 + 540) % 360 - 180).toFixed(0)}`; })()} want ${co ? co.speeds[co.at].toFixed(1) : "-"} pf ${JSON.stringify(co.pf && Object.fromEntries(Object.entries(co.pf).map(([k, v]) => [k, +v.toFixed(2)])))} at ${co ? co.at : "-"}/${co ? co.count : "-"} k ${co ? co.curve[co.at].toFixed(3) : "-"}`); }
      if (process.env.DUMPAT && pa && pa.phase === (process.env.DUMPPHASE || 'in') && pa.course && t > +process.env.DUMPAT && !pa._d2 && +process.env.DUMP === a) { pa._d2 = 1; const c = pa.course, rows = []; for (let i = Math.max(0, c.at - 6); i < Math.min(c.count, c.at + 40); i++) rows.push(`${i}:${c.pts[2 * i].toFixed(2)},${c.pts[2 * i + 1].toFixed(2)} along ${c.along[i].toFixed(2)}`); log.push(`AT ${c.at} car ${fa.car.x.toFixed(2)},${fa.car.y.toFixed(2)} h ${fa.car.heading.toFixed(2)} :: ` + rows.join(' | ')); }
      if (process.env.DUMP && pa && pa.phase === 'in' && pa.course && !pa._dumped && +process.env.DUMP === a) { pa._dumped = 1; const c = pa.course; const out = []; for (let i = 0; i < Math.min(c.count, 140); i += 2) out.push(c.pts[2 * i].toFixed(1) + ',' + c.pts[2 * i + 1].toFixed(1) + ':' + c.speeds[i].toFixed(1)); log.push('COURSE ' + out.join(' ')); }
      if (VERBOSE && pa && pa._last !== pa.phase) { const near = field.filter((o) => o !== fa).map((o) => Math.hypot(o.car.x - fa.car.x, o.car.y - fa.car.y)).sort((x, y) => x - y)[0]; log.push(`${t.toFixed(1)}s AI${a} ${pa._last}->${pa.phase} at ${fa.car.x.toFixed(0)},${fa.car.y.toFixed(0)} v ${Math.hypot(fa.car.vx, fa.car.vy).toFixed(1)} nearestAI ${near.toFixed(0)} m${pa.stuck > (pa._stuck || 0) ? ' STUCK' : ''}`); if (pa.stuck > (pa._stuck || 0)) { const c = fa.car, hits = []; for (const d of dummies) if (Math.hypot(d.x - c.x, d.y - c.y) < 3.6) hits.push(`parked@${d.x.toFixed(1)},${d.y.toFixed(1)} d${Math.hypot(d.x - c.x, d.y - c.y).toFixed(1)}`); for (const so of level.solids) if (Math.hypot(so.x - c.x, so.y - c.y) < 4) hits.push(`${so.kind}@${so.x.toFixed(1)},${so.y.toFixed(1)}`); for (const l of level.lamps || []) if (Math.hypot(l.x - c.x, l.y - c.y) < 3) hits.push(`lamp@${l.x},${l.y}`); const pr = { ...c, vx: Math.cos(c.heading) * 1.5, vy: Math.sin(c.heading) * 1.5, spec: c.spec, t: c.t }; L.barrierClamp(pr); const bHit = Math.hypot(pr.vx, pr.vy) < 1.4; const pr2 = { ...c, vx: Math.cos(c.heading) * 1.5, vy: Math.sin(c.heading) * 1.5, spec: c.spec, t: c.t }; L.solidClamp(pr2); const sHit = Math.hypot(pr2.vx, pr2.vy) < 1.4; hits.push(`ground ${L.zoneAt(c.x, c.y).name || L.zoneAt(c.x, c.y).id} barrierHit ${bHit} solidHit ${sHit}`); log.push(`   stuck pose ${c.x.toFixed(1)},${c.y.toFixed(1)} h ${(c.heading * 57.3).toFixed(0)} near: ${hits.join(' ') || 'nothing'} bay ${pa.pick ? pa.pick.bay.lot + '@' + pa.pick.bay.x.toFixed(0) + ',' + pa.pick.bay.y.toFixed(0) : ''}`); } pa._stuck = pa.stuck; pa._last = pa.phase; }
    }
  }
  if (VERBOSE || TRACE) console.log(log.slice(0, 2000).join('\n'));
  for (const f of field) { const p = f.drv.state.park || { attempts: 0, completed: 0, rejoined: 0, stuck: 0, none: 0, records: [] }; rows.push({ seed, p, ev: f.ev }); }
  console.log(`seed ${seed}: attempts ${field.reduce((s, f) => s + (f.drv.state.park?.attempts || 0), 0)} done ${field.reduce((s, f) => s + (f.drv.state.park?.completed || 0), 0)} rejoined ${field.reduce((s, f) => s + (f.drv.state.park?.rejoined || 0), 0)} stuck ${field.reduce((s, f) => s + (f.drv.state.park?.stuck || 0), 0)}`);
}
const all = rows.flatMap((r) => r.p.records);
const sum = (k) => rows.reduce((s, r) => s + r.p[k], 0), evs = (k) => rows.reduce((s, r) => s + r.ev[k], 0);
const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const off = all.map((r) => r.offsetM), ang = all.map((r) => r.angleRad * 180 / Math.PI), sec = all.map((r) => r.seconds);
console.log(`TOTAL attempted ${sum('attempts')} completed ${sum('completed')} rejoined ${sum('rejoined')} stuck ${sum('stuck')} nobay ${sum('none')}`);
console.log(`offset m mean ${mean(off).toFixed(2)} worst ${Math.max(0, ...off).toFixed(2)} | angle deg mean ${mean(ang).toFixed(1)} worst ${Math.max(0, ...ang).toFixed(1)} | square (<=0.4 m, <=5 deg) ${all.filter((r) => r.offsetM <= 0.4 && r.angleRad <= 0.0873).length}/${all.length}`);
console.log(`seconds to park mean ${mean(sec).toFixed(0)} max ${Math.max(0, ...sec).toFixed(0)}`);
console.log(`contacts: parked cars ${evs('parked')} AI-AI ${evs('ai')} (ring AI not parking ${evs('aiRing')}) solids ${evs('solid')}`);
console.log(`angle over 5 deg ${ang.filter((a) => a > 5).length}, over 10 deg ${ang.filter((a) => a > 10).length}; offset over 0.4 m ${off.filter((o) => o > 0.4).length}`);
const lots = {}; for (const r of all) lots[r.bayLot] = (lots[r.bayLot] || 0) + 1; console.log('by lot', JSON.stringify(lots));

console.log(`engine: stand steps ${standSteps}, engine off in ${standOff} (${(100 * standOff / Math.max(1, standSteps)).toFixed(1)} %); engine off while driving ${engineOnWhileLeaving}; engine off and moving >0.3 m/s ${offMoving} steps`);
