// ci-park2.mjs - REVERSE AND PARALLEL PARKING MEASURE (?tcpark, ?tctraffic, ?parkedsys): per bay
// kind, parks done / tried, how square (heading error deg, offset from the bay middle m, bay
// lines crossed), seconds per park, aborts, stuck cars, contacts with other cars.
// node tools/scratch/ci-park2.mjs traffic [seeds=2] [seconds=300]   learner cars on their loops
// node tools/scratch/ci-park2.mjs forced [reps=3]                   one forced park per kind and approach
process.env.TCMAP = '1'; process.env.TCTRAFFIC = '1'; process.env.PARKEDSYS ??= '1'; process.env.TCPARK = '1';
const { makeCar, reset, step, PHYSICS_STEP_SECONDS: DT } = await import('../../src/vehicle.ts');
const L = await import('../../src/lab.ts');
const { carContact, carContacts } = await import('../../src/contact.ts');
const { createTraffic } = await import('../../src/traffic.ts');
const { parkMiller } = await import('../../src/core/random.ts');
const { parkStateOf } = await import('../../src/ai/driverPark.ts');
const { pickBayFor } = await import('../../src/ai/parkPick.ts');
const { planCarOf } = await import('../../src/ai/parkPlan.ts');
const MODE = process.argv[2] || 'traffic';
L.setLevel('testcentre');
const level = L.LEVEL;
const KINDS = ['forward', 'reverse', 'parallel'];
const DEG = 180 / Math.PI;

/** The bay lines the car's footprint crosses: the bay's closed edges with a corner outside. */
function linesCrossed(car, bay) {
  const cos = Math.cos(bay.heading), sin = Math.sin(bay.heading), hc = Math.cos(car.heading), hs = Math.sin(car.heading);
  const open = bay.kind === 'reverse' ? 'u+' : bay.kind === 'parallel' ? 'v+' : 'u-';
  const out = new Set();
  for (const a of [-0.5, 0.5]) for (const w of [-0.5, 0.5]) {
    const px = car.x + hc * a * car.spec.len - hs * w * car.spec.wid - bay.x;
    const py = car.y + hs * a * car.spec.len + hc * w * car.spec.wid - bay.y;
    const u = px * cos + py * sin, v = -px * sin + py * cos;
    if (u > bay.len / 2) out.add('u+'); if (u < -bay.len / 2) out.add('u-');
    if (v > bay.wid / 2) out.add('v+'); if (v < -bay.wid / 2) out.add('v-');
  }
  out.delete(open);
  return out.size;
}

const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : NaN);
const f = (n, d = 2) => (Number.isFinite(n) ? n.toFixed(d) : '-');

function newWorld(seed) {
  const traffic = createTraffic({ rnd: parkMiller(seed * 7919) });
  traffic.reset(null, 0);
  traffic.parkBays(level.bays);
  traffic.startLoops(level);
  return { traffic, world: traffic.loopWorld() };
}
const player = makeCar('hatch-fwd'); player.spec = { ...player.spec, id: 'player' };
reset(player, -280, -210, 0);
const idle = { steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0 };

if (MODE === 'traffic') {
  const SEEDS = +(process.argv[3] || 2), SECS = +(process.argv[4] || 300);
  for (let seed = +(process.env.FIRST || 1); seed < +(process.env.FIRST || 1) + SEEDS; seed++) {
    const { traffic, world } = newWorld(seed);
    const tally = Object.fromEntries(KINDS.map((k) => [k, { tried: 0, done: 0, off: [], ang: [], lines: [], secs: [], aborts: 0, contacts: 0, hitParked: 0 }]));
    const track = world.cars.filter((lc) => lc.host).map((lc) => ({ lc, seen: { attempts: 0, completed: 0, bad: 0 }, kind: null, lastX: lc.car.x, lastY: lc.car.y, since: 0, worst: 0 }));
    const touch = new Map();
    let t = 0, steps = 0;
    while (t < SECS) {
      traffic.step(DT, { player, others: [], visible: () => true, held: false });
      L.barrierClamp(player); L.solidClamp(player); L.applyGround(player, DT); step(player, idle, DT);
      t += DT; steps++;
      for (const tr of track) {
        const park = parkStateOf(tr.lc.host);
        if (park.pick) tr.kind = park.pick.bay.kind;
        if (park.attempts > tr.seen.attempts) { tally[tr.kind ?? 'forward'].tried += park.attempts - tr.seen.attempts; tr.seen.attempts = park.attempts; }
        if (park.completed > tr.seen.completed) {
          const rec = park.records[park.records.length - 1], k = tr.kind ?? 'forward', c = tally[k];
          c.done++; c.off.push(rec.offsetM); c.ang.push(rec.angleRad * DEG); c.secs.push(rec.seconds);
          c.lines.push(linesCrossed(tr.lc.car, park.pick.bay));
          tr.seen.completed = park.completed;
        }
        const bad = park.lost + park.stuck;
        if (bad > tr.seen.bad) { tally[tr.kind ?? 'forward'].aborts += bad - tr.seen.bad; tr.seen.bad = bad; }
        if (steps % 12 === 0) {
          const moved = Math.hypot(tr.lc.car.x - tr.lastX, tr.lc.car.y - tr.lastY);
          if (moved > 1.5 || park.phase === 'stand') { tr.lastX = tr.lc.car.x; tr.lastY = tr.lc.car.y; tr.since = 0; }
          else if (!tr.lc.blocked && !tr.lc.holding) tr.since += 12 * DT;
          tr.worst = Math.max(tr.worst, tr.since);
        }
      }
      if (steps % 12 === 0) {
        const all = traffic.cars;
        for (const tr of track) {
          const park = parkStateOf(tr.lc.host);
          if (park.phase === 'ring' || park.phase === 'brake') continue;
          for (const other of all) {
            if (other === tr.lc.car || Math.hypot(other.x - tr.lc.car.x, other.y - tr.lc.car.y) > 7) continue;
            const key = all.indexOf(other) + ':' + all.indexOf(tr.lc.car);
            if (carContact(tr.lc.car, other) && t - (touch.get(key) ?? -9) > 1) {
              touch.set(key, t); tally[tr.kind ?? 'forward'].contacts++;
              if (!world.cars.some((c) => c.car === other)) tally[tr.kind ?? 'forward'].hitParked++;
              if (process.env.VERBOSE) console.log(`${t.toFixed(0)}s contact ${tr.kind} ${park.phase} at ${tr.lc.car.x.toFixed(1)},${tr.lc.car.y.toFixed(1)} v${Math.hypot(tr.lc.car.vx, tr.lc.car.vy).toFixed(1)} other ${other.x.toFixed(1)},${other.y.toFixed(1)} v${Math.hypot(other.vx, other.vy).toFixed(1)} ${world.cars.some((c) => c.car === other) ? "loopcar" : "parked"}`);
            }
          }
        }
      }
    }
    for (const k of KINDS) {
      const c = tally[k];
      console.log(`seed ${seed} ${k.padEnd(8)} done/tried ${c.done}/${c.tried}  heading err ${f(mean(c.ang), 1)} deg (max ${f(Math.max(...c.ang, NaN), 1)})  offset ${f(mean(c.off))} m (max ${f(Math.max(...c.off, NaN))})  lines ${f(mean(c.lines), 1)}  s/park ${f(mean(c.secs), 0)}  aborts ${c.aborts}  contacts ${c.contacts} (with parked cars ${c.hitParked})`);
    }
    const s = world.stats;
    console.log(`seed ${seed} stuckCars ${track.filter((x) => x.worst > 20).length} worstStill ${f(Math.max(...track.map((x) => x.worst)), 1)} putBacks ${s.stuckPutBacks} possessions ${s.possessions}`);
  }
} else {
  const REPS = +(process.argv[3] || 3);
  const SECS = 420;
  // one free bay of each kind, and three places on the ring the car starts from
  const wanted = { forward: 'A', reverse: 'B', parallel: 'P' };
  for (const kind of (process.env.KINDS ? process.env.KINDS.split(",") : KINDS)) {
    const bays = level.bays.filter((b) => b.kind === kind && b.lot === wanted[kind] && !b.carId);
    for (let rep = 0; rep < REPS; rep++) {
      const bay = bays[Math.floor(((rep + 0.5) / REPS) * bays.length)];
      const { traffic, world } = newWorld(rep + 1);
      world.possessAt = 1e9;
      const lc = world.cars.find((c) => c.host), ring = lc.host.main;
      for (const other of world.cars) if (other !== lc) { reset(other.car, 9000, 9000, 0); }
      world.cars.splice(0, world.cars.length, lc);
      const startIdx = Math.floor(ring.n * [0.1, 0.45, 0.8][rep % 3]);
      const p = ring.pts[startIdx];
      reset(lc.car, p.x, p.y, p.h);
      lc.at = startIdx; lc.host.state.i = startIdx;
      const park = parkStateOf(lc.host);
      const pick = pickBayFor(level, { pts: ring.pts, spacingM: ring.sp, at: startIdx }, planCarOf(lc.car.spec), bay);
      if (!pick) { console.log(`${kind} rep ${rep} bay ${bay.x.toFixed(0)},${bay.y.toFixed(0)}: NO PICK (plan has no way in or out)`); continue; }
      park.pick = pick; park.phase = 'brake'; park.attempts++; park.startedAt = lc.host.state.t; lc.car._parkBay = bay;
      let t = 0, contacts = 0, steps = 0, final = ""; const touch = new Map();
      while (t < SECS && !(park.phase === 'ring' && park.attempts > 0 && park.rejoined + park.lost + park.stuck > 0)) {
        traffic.step(DT, { player, others: [], visible: () => true, held: false });
        L.barrierClamp(player); L.solidClamp(player); L.applyGround(player, DT); step(player, idle, DT);
        t += DT; steps++;
        if (park.phase === "stand" && !final) { const dx = lc.car.x - bay.x, dy = lc.car.y - bay.y; final = "along " + (dx * Math.cos(bay.heading) + dy * Math.sin(bay.heading)).toFixed(2) + " across " + (-dx * Math.sin(bay.heading) + dy * Math.cos(bay.heading)).toFixed(2) + " lines " + linesCrossed(lc.car, bay); }
        if (process.env.BACKTRACE === kind + rep && park.phase === "backin" && steps % 30 === 0) { const dx = lc.car.x - bay.x, dy = lc.car.y - bay.y; let e = (lc.car.heading - bay.heading) * DEG; e = ((e + 540) % 360) - 180; console.log("bk", t.toFixed(1), "along", (dx * Math.cos(bay.heading) + dy * Math.sin(bay.heading)).toFixed(2), "across", (-dx * Math.sin(bay.heading) + dy * Math.cos(bay.heading)).toFixed(2), "herr", e.toFixed(1), "v", (lc.car.vx * Math.cos(lc.car.heading) + lc.car.vy * Math.sin(lc.car.heading)).toFixed(2), "steer", park.controls.steer.toFixed(2), "pt", park.course.at + "/" + park.course.count); }
        if (process.env.TRACE === kind + rep && steps % (+process.env.EVERY || 120) === 0 && t >= (+process.env.FROM || 0)) console.log(t.toFixed(0), park.phase, lc.car.x.toFixed(1), lc.car.y.toFixed(1), (lc.car.heading * DEG).toFixed(0), Math.hypot(lc.car.vx, lc.car.vy).toFixed(2), park.course ? park.course.at + "/" + park.course.count + " dir " + park.course.dir + " pt " + park.course.pts[2*park.course.at].toFixed(1) + "," + park.course.pts[2*park.course.at+1].toFixed(1) + " want " + park.course.speeds[park.course.at].toFixed(2) + " steer " + park.controls.steer.toFixed(2) + " thr " + park.controls.throttle.toFixed(2) + " br " + park.controls.brake.toFixed(2) : "", "bay", bay.x.toFixed(1), bay.y.toFixed(1), (bay.heading*DEG).toFixed(0));
        if (steps % 12 === 0) for (const other of traffic.cars) {
          if (other === lc.car || Math.hypot(other.x - lc.car.x, other.y - lc.car.y) > 7) continue;
          if (carContact(lc.car, other) && t - (touch.get(other) ?? -9) > 1) { touch.set(other, t); contacts++; }
        }
      }
      const rec = park.records[0];
      console.log(`${kind.padEnd(8)} rep ${rep} bay ${bay.x.toFixed(0)},${bay.y.toFixed(0)} side ${pick.side} start ${(0.1 + 0.35 * (rep % 3)).toFixed(2)}: ${rec ? `parked off ${f(rec.offsetM)} m ang ${f(rec.angleRad * DEG, 1)} deg ${f(rec.seconds, 0)} s` : 'NOT PARKED'} rejoined ${park.rejoined} lost ${park.lost} stuck ${park.stuck} nudges ${park.nudged} contacts ${contacts} total ${t.toFixed(0)} s end ${park.phase} ${final}`);
    }
  }
}
