// _flowcheck.mjs - ?flowtraffic (owner 11-29: the highway racers "not wait and move fluidly into a
// space between or clear lane and weave thru"), measure: the real game, deterministic (seeded),
// nothing drawn, your car on ?autopilot. Per run, every driver on the road (the racers, and the
// speeders - the same driver in the traffic):
//   HELD    the share of its driving (over 8 m/s, after 15 s) held BEHIND TRAFFIC below the speed
//           it wants (state.follow and state.capBinds, the nearest car ahead within 40 m and 2.5 m
//           across a traffic car - not a racer or you), and its LONGEST hold (holds under 1 s apart behind
//           the same driver joined)
//   SPEED   its mean speed, km/h
//   ACROSS  the share of its driving more than 0.6 m off every lane's middle (part-lane places)
//   TOUCHES racer-racer and racer-traffic touches (bodies overlapping; a pair again after 0.5 s
//           apart is a new one), and the hard ones (closing over 30 km/h)
// RUNS=motorway,dual,single,deafvalley,freedrive SEEDS=1,2 SECONDS=180 DIFF=0-4; RAC3R_QUERY
// flowtraffic=1. ?wallshoulder: each kind's seconds past the lanes (shoulder, slip, verge), each
// racer's (by skill, risk), and the touches on or within 3 s of leaving one.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, SETTLE_MS } from '../lib/determinism.mjs';

const ALL_RUNS = {
  motorway: { level: 'highway', opts: { ai: 5, traffic: 1.5, road: 'motorway' } },
  motorway1: { level: 'highway', opts: { ai: 5, traffic: 1, road: 'motorway' } },
  dual: { level: 'highway', opts: { ai: 5, traffic: 1.5, road: 'dual' } },
  single: { level: 'highway', opts: { ai: 5, traffic: 1.5, road: 'twisty' } },
  deafvalley: { level: 'highway', opts: { ai: 5, traffic: 1.5, road: 'twisty', scenery: 'canyon' } },
  freedrive: { level: 'highway', opts: { ai: 0, traffic: 1.5, road: 'motorway' } },
};
const RUN_IDS = (process.env.RUNS || Object.keys(ALL_RUNS).join(',')).split(',');
const SEEDS = (process.env.SEEDS || '1,2').split(',').map(Number);
const SECONDS = Number(process.env.SECONDS || 180), CHUNK = 600;
const SKIP = '&skip=world,ground,car&autopilot=1' + extraQuery();

/** Page side: whether two bodies overlap (the first's axes). */
function overlapFlow(car, other) {
  const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
  const dx = other.x - car.x, dy = other.y - car.y, turn = other.heading - car.heading;
  const along = dx * cos + dy * sin, across = -dx * sin + dy * cos;
  const reachAlong = other.spec.len / 2 * Math.abs(Math.cos(turn))
    + other.spec.wid / 2 * Math.abs(Math.sin(turn));
  const reachAcross = other.spec.len / 2 * Math.abs(Math.sin(turn))
    + other.spec.wid / 2 * Math.abs(Math.cos(turn));
  return Math.abs(along) < car.spec.len / 2 + reachAlong
    && Math.abs(across) < car.spec.wid / 2 + reachAcross;
}

/** Page side: one frame. */
function tickFlow() {
  const st = window.__flow, game = window.__game, frame = 1 / 60;
  st.t += frame;
  if (st.t < 15) return;
  const traffic = game.traffic ? game.traffic.cars : [];
  const drivers = [...game.ai.map((entry) => ({ car: entry.car, drv: entry.drv, who: 'racer' })),
    ...(game.traffic ? game.traffic.list.filter((slot) => slot.racer && !slot.parked)
      .map((slot) => ({ car: slot.car, drv: slot.racer, who: 'speeder' })) : [])];
  // (a car under 8 m/s is not driving: a start, a crash)
  for (const one of drivers) {
    const car = one.car, state = one.drv.state, speed = Math.hypot(car.vx, car.vy);
    const tally = st[one.who];
    if (speed < 8) continue;
    tally.s += frame;
    tally.v += speed * frame;
    // (?wallshoulder: past the lanes - the shoulder, a slip, the verge - and when it last was
    // (the rejoin's touches); each racer's own seconds there)
    if (state.optionOn) {
      tally[state.optionOn] = (tally[state.optionOn] || 0) + frame;
      st.shoulderAt.set(car, st.t);
      if (one.who === 'racer') {
        const own = st.own.get(car) || { s: 0, opt: 0 };
        own.opt += frame;
        st.own.set(car, own);
      }
    }
    // (where the car really is, from the road - either side of the switch: past the lanes on the
    // tarmac (the shoulder), off the carriageway's tarmac (the verge, a slip road))
    const level = window.__worldState.LEVEL, frameRd = level._hw && window.__roadFrame(level, car.x, car.y);
    let pos = null;
    if (frameRd) {
      const hw = level._hw.geo.hw, laneEdge = -hw + level._cfg.shoulder;
      if (frameRd.off < laneEdge - 0.5) pos = frameRd.off >= -hw ? 'posShoulder' : 'posOff';
    }
    if (pos) tally[pos] = (tally[pos] || 0) + frame;
    const picked = state.optionPickT != null && state.t - state.optionPickT < 0.1;
    if (picked) tally.picked = (tally.picked || 0) + frame;
    if (one.who === 'racer') {
      const own = st.own.get(car) || { s: 0, opt: 0 };
      own.s += frame;
      if (pos) own.pos = (own.pos || 0) + frame;
      if (picked) own.pick = (own.pick || 0) + frame;
      own.skill = one.drv.traits.skill;
      own.risk = one.drv.traits.risk;
      st.own.set(car, own);
    }
    const lanes = state.path && state.path.lanes;
    if (lanes && state.laneLat != null) {
      // (where it means to be across: its kept place and its dodge)
      const lat = state.laneLat + state.dodge;
      if (lanes.every((lane) => Math.abs(lane - lat) > 0.6)) tally.across += frame;
    }
    // (held behind TRAFFIC: the nearest car ahead within 40 m and 2.5 m across is a traffic car)
    const cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    let near = null, nearFwd = Infinity;
    for (const other of traffic) {
      if (other === car) continue;
      const dx = other.x - car.x, dy = other.y - car.y;
      const fwd = dx * cos + dy * sin, across = -dx * sin + dy * cos;
      if (fwd > 0 && fwd < 40 && Math.abs(across) < 2.5 && fwd < nearFwd) {
        near = other;
        nearFwd = fwd;
      }
    }
    for (const other of [game.car, ...game.ai.map((entry) => entry.car)]) {
      if (other === car) continue;
      const dx = other.x - car.x, dy = other.y - car.y;
      const fwd = dx * cos + dy * sin, across = -dx * sin + dy * cos;
      if (fwd > 0 && fwd < nearFwd && Math.abs(across) < 2.5) { near = null; nearFwd = fwd; }
    }
    const held = state.follow && state.capBinds && !!near;
    const run = st.runs.get(car) || { len: 0, gap: 9 };
    if (held) {
      run.len += run.gap < 1 ? run.gap + frame : frame;
      run.gap = 0;
      tally.held += frame;
    } else run.gap += frame;
    if (run.gap >= 1) run.len = 0;
    if (run.len > tally.longest) {
      tally.longest = run.len;
      tally.longestAt = `#${game.ai.findIndex((entry) => entry.car === car)} to ${st.t.toFixed(0)} s`;
    }
    st.runs.set(car, run);
  }
  // touches: racer-racer and racer-traffic
  const racers = game.ai.map((entry) => entry.car);
  const touch = (key, one, two, kind) => {
    const last = st.touching.get(key);
    if (last === undefined || st.t - last > 0.5) {
      st[kind]++;
      // (a racer-traffic touch on the shoulder or within 3 s of leaving it)
      if (kind === 'rt' && st.t - (st.shoulderAt.get(one) ?? -99) < 3) st.rtShoulder++;
      if (kind === 'rr' && Math.min(st.t - (st.shoulderAt.get(one) ?? -99),
        st.t - (st.shoulderAt.get(two) ?? -99)) < 3) st.rrShoulder++;
      // (TOUCHLOG=1: each racer-racer touch's drivers - where they meant to be, their reasons)
      if (kind === 'rr' && st.log) {
        const side = (car) => {
          const entry = game.ai.find((each) => each.car === car), state = entry.drv.state;
          const lanes = state.path && state.path.lanes, lat = (state.laneLat ?? 0) + state.dodge;
          const part = lanes ? lanes.every((lane) => Math.abs(lane - lat) > 0.6) : false;
          return { lat: +lat.toFixed(1), part, gap: state.gapBase != null, why: state.followWhy || '-',
            v: Math.round(Math.hypot(car.vx, car.vy) * 3.6) };
        };
        const cos = Math.cos(one.heading), sin = Math.sin(one.heading);
        const dx = two.x - one.x, dy = two.y - one.y;
        st.log.push({ t: +st.t.toFixed(1), along: +(dx * cos + dy * sin).toFixed(1),
          across: +(-dx * sin + dy * cos).toFixed(1), a: side(one), b: side(two) });
      }
      if (Math.hypot(one.vx - two.vx, one.vy - two.vy) * 3.6 > 30) st[kind + 'Hard']++;
    }
    st.touching.set(key, st.t);
  };
  for (let i = 0; i < racers.length; i++) {
    for (let j = i + 1; j < racers.length; j++) {
      if (Math.hypot(racers[i].x - racers[j].x, racers[i].y - racers[j].y) < 8
        && window.__flowOverlap(racers[i], racers[j])) touch(`R${i}:${j}`, racers[i], racers[j], 'rr');
    }
    for (let k = 0; k < traffic.length; k++) {
      if (Math.hypot(racers[i].x - traffic[k].x, racers[i].y - traffic[k].y) < 12
        && window.__flowOverlap(racers[i], traffic[k])) touch(`T${i}:${k}`, racers[i], traffic[k], 'rt');
    }
  }
}

/** Page side: step frames. */
function stepFlow(count) {
  for (let frame = 0; frame < count; frame++) {
    window.__rt.step(1);
    window.__flowTick();
  }
}

/** One run. */
async function runOne(browser, base, id, seed) {
  const errors = [], run = ALL_RUNS[id];
  const page = await openPage(browser, base, run.level, errors, SKIP);
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((value) => window.__rt.seed(value), seed);
  await page.evaluate(launchLevel, [run.level, { car: 'hatch-rwd', ...run.opts,
    ...(process.env.DIFF ? { diff: Number(process.env.DIFF) } : {}) }]);
  await page.waitForTimeout(SETTLE_MS);
  // (EXPERIMENT: dials, env DIALS='{"FLOW_COMMIT":25}')
  await page.evaluate((dials) => { for (const [key, value] of Object.entries(dials))
    globalThis['__' + key] = value; }, JSON.parse(process.env.DIALS || '{}'));
  await page.evaluate(async () => {
    window.__roadFrame = (await import('/src/highway/road.ts')).roadFrame;
    window.__worldState = await import('/src/world/state.ts');
  });
  await page.evaluate(`window.__flow = { t: 0, runs: new Map(), touching: new Map(), rr: 0,
    rrHard: 0, rt: 0, rtHard: 0, rtShoulder: 0, rrShoulder: 0, shoulderAt: new Map(), own: new Map(), log: ${process.env.TOUCHLOG ? '[]' : 'null'},
    racer: { s: 0, held: 0, longest: 0, v: 0, plan: 0, across: 0 },
    speeder: { s: 0, held: 0, longest: 0, v: 0, plan: 0, across: 0 } };
    window.__flowTick = ${tickFlow.toString()}; window.__flowOverlap = ${overlapFlow.toString()};`);
  for (let done = 0; done < SECONDS * 60; done += CHUNK) {
    await page.evaluate(stepFlow, Math.min(CHUNK, SECONDS * 60 - done));
  }
  const flashes = await page.evaluate(async () => {
    const mod = await import('/src/game/flashes.ts');
    return mod.WALL_FLASHES ? { ...mod.WALL_FLASHES } : null;
  });
  const out = await page.evaluate(() => {
    const st = window.__flow;
    return { racer: st.racer, speeder: st.speeder, rr: st.rr, rrHard: st.rrHard, rt: st.rt,
      rtHard: st.rtHard, rtShoulder: st.rtShoulder, rrShoulder: st.rrShoulder, log: st.log,
      own: [...st.own.values()].map((own) => ({ skill: +own.skill.toFixed(2),
        risk: +(own.risk ?? 0.5).toFixed(2), s: Math.round(own.s), opt: +own.opt.toFixed(1),
        pos: +(own.pos || 0).toFixed(1), pick: +(own.pick || 0).toFixed(1) })) };
  });
  await page.context().close();
  out.flashes = flashes;
  out.errors = errors.slice(0, 3);
  return out;
}

/** One driver kind's line. */
function kindLine(name, tally) {
  if (tally.s < 1) return `${name}: none`;
  return `${name} ${tally.s.toFixed(0)} car-s: held ${(100 * tally.held / tally.s).toFixed(1)} %,`
    + ` longest ${tally.longest.toFixed(1)} s (${tally.longestAt || '-'}), ${(tally.v / tally.s * 3.6).toFixed(1)} km/h, part-lane ${(100 * tally.across / tally.s).toFixed(0)} %`;
}

const server = await startServer();
const browser = await launchBrowser();
try {
  for (const id of RUN_IDS) {
    for (const seed of SEEDS) {
      const out = await runOne(browser, server.url, id, seed);
      console.log(`${id} seed ${seed}: ${kindLine('racers', out.racer)} | `
        + `${kindLine('speeders', out.speeder)} | touches racer-racer ${out.rr} (hard ${out.rrHard}`
        + ` (on or leaving an option ${out.rrShoulder}),`
        + ` racer-traffic ${out.rt} (hard ${out.rtHard}, on or leaving an option ${out.rtShoulder})`
        + ` | racers on options: shoulder ${(out.racer.shoulder || 0).toFixed(1)}, slip ${(out.racer.slip || 0).toFixed(1)}, verge ${(out.racer.verge || 0).toFixed(1)} car-s`
        + ` | racers past the lanes (the road): shoulder ${(out.racer.posShoulder || 0).toFixed(1)}, off the tarmac ${(out.racer.posOff || 0).toFixed(1)} car-s; an option picked ${(out.racer.picked || 0).toFixed(1)} car-s`
        + ` | each (skill, risk: s on options / past the lanes / picked / s): ${out.own.map((own) => `${own.skill}/${own.risk}: ${own.opt}/${own.pos}/${own.pick}/${own.s}`).join(', ')}`
        + (out.flashes ? ` | flashes ${JSON.stringify(out.flashes)}` : '')
        + (out.errors.length ? ' | ERR ' + out.errors[0] : ''));
      for (const row of out.log || []) console.log('  TOUCH', JSON.stringify(row));
    }
  }
} finally {
  await browser.close();
  server.stop();
}
