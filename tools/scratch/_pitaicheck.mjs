// _pitaicheck.mjs - ?pitstops step 2 in the real game (deterministic, the browser): (1) THE LIMITER
// DRIVEN - your car put on the pit lane at 30 m/s with the throttle held flat: its speed each
// second for 4 s (the limit 60 km/h); (2) THE AI'S STOPS - an F1 race VS AI over LAPS laps at a
// venue with a pit lane (the compulsory stop: a dry F1 race), your car on the demo driver: per AI
// car the stops made (the lap, the s it stood in its box), the missed-stop penalty at the end, the
// game's put-backs (a jump of 15 m+ in one frame); the finish order with the penalties.
// node tools/scratch/_pitaicheck.mjs [level] [ai] [laps] [seed]   (the game takes 10 laps at most)
// ?fuel: your car (the demo driver, which never pits) is kept above 20 L, so the race can finish -
// the AI's fuel is the thing measured.
// PITSHOTS=844x390 / 390x844: the AI's stops photographed at that size (your car parked by box 1).
// WEATHER=rain [SEASON=0..3, default 2]: the race in that weather from its start.
// PITSUMMARY=1: one line at the end - the stops by lap, the stops missed (the penalty), the longest
// queue on the pit lane (cars turned in, not yet in their boxes) and when, the cars that ran dry
// before their finish, the contacts between cars at the lane's entry (40 m of its start), on it and
// at its exit (a car's damage hits up with another car within 6 m), and the s cars stood still on
// the lane out of their boxes, and what the two cars in each such contact were doing (turning in
// - its last 14 m to its box -, stopping - slow by its box, not yet in -, in its box, pulling out,
// after its stop - on down the lane -, re-picked - a new box in the last 3 s -, on the lane further
// back, or on the track); no photos of slow cars.
// MISSTRACE=1: each AI's last 10 s on the pit lane (every 0.25 s) printed when it misses its box
// (on down the lane past it, its stop not made): m along the lane, m to its box, km/h and its
// target, its phase and why it is held, m across off its box, the car ahead on the lane (gap, km/h,
// phase, in its box) and the car in its own box.
// PITTRACE=1: each AI's state the frame before each put-back (which watch was running: watchT the
// 6 s stuck watch, progressT the 10 s no-progress watch, hurtWait a crash, beachT ?beached), and
// its state every 0.25 s on the pit branch's first PITTRACE_M m (default 200).
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver } from '../lib/determinism.mjs';

const [level = 'brands-snatch', aiArg = '5', lapsArg = '4', seedArg = '1', carId = 'track-rwd']
  = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, level, errors, '&pitstops=1' + extraQuery());
  // (PITSHOTS=390x844: the whole run at that size - a page resized mid-race drew a frame
  // half laid out; default 844x390)
  const SHOT_SIZE = /^\d+x\d+$/.test(process.env.PITSHOTS || '') ? process.env.PITSHOTS : '844x390';
  if (process.env.PITSHOTS) {
    const [width, height] = SHOT_SIZE.split('x').map(Number);
    await page.setViewportSize({ width, height });
  }
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), +seedArg);
  // (WEATHER=rain / snow / ...: the race's weather from its start)
  await page.evaluate(launchLevel, [level, { car: carId, ai: +aiArg, laps: +lapsArg, pits: true,
    ...(process.env.WEATHER ? { weather: { mode: process.env.WEATHER,
      season: +(process.env.SEASON || 2) } } : {}) }]);
  await page.evaluate(() => window.__rt.step(60 * 8));
  // (1) the limiter, driven
  const speeds = await page.evaluate(async () => {
    const game = window.__game, pits = game.level.pits;
    const geo = await import('/src/world/venuegeo.ts');
    const len = geo.lineLength(pits.pts), mid = geo.pointAlong(pits.pts, len * 0.1),
      ahead = geo.pointAlong(pits.pts, len * 0.1 + 1);
    const heading = Math.atan2(ahead.y - mid.y, ahead.x - mid.x);
    const keep = game.input.update;
    Object.assign(game.car, { x: mid.x, y: mid.y, heading, vx: 30 * Math.cos(heading),
      vy: 30 * Math.sin(heading), yawRate: 0 });
    game.car._p = null;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    const tyre = await import('/src/world/tyrewall.ts');
    const sub = game.level.subtrack, roadOff = tyre.querySubtrack(sub, mid.x, mid.y).dist - sub.width / 2;
    const out = [[roadOff]];
    for (let s = 0; s < 4; s++) {
      window.__rt.step(60);
      out.push([Math.hypot(game.car.vx, game.car.vy) * 3.6, !!game.pitLimiter]);
    }
    game.input.update = keep;
    game.reset();
    return out;
  });
  const [[roadOff]] = speeds.splice(0, 1);
  console.log(`${level}: the limiter, throttle flat from 108 km/h on the pit lane (put 10 % along it, ${roadOff.toFixed(1)} m past the road's edge): `
    + speeds.map(([kmh, light], i) => `${i + 1} s ${kmh.toFixed(0)} km/h${light ? '' : ' (off the lane)'}`).join(', '));
  // (2) the AI's stops
  await page.evaluate(installDriver);
  // PITSHOTS: your car parked just off the lane by box 1 (on the garages' side, braked) as the
  // camera's stand - the AI's stops photographed at the game's zoom as they happen: turning into a
  // box, standing in it, pulling out (tools/scratch/_pitshot-*.png)
  if (process.env.PITSHOTS) {
    await page.evaluate(() => {
      const game = window.__game, pits = game.level.pits, box = pits.boxes[1];
      const out = pits.width / 2 + 1.5, cos = Math.cos(box.heading), sin = Math.sin(box.heading);
      Object.assign(game.car, { x: box.x - sin * out * box.side, y: box.y + cos * out * box.side,
        heading: box.heading, vx: 0, vy: 0, yawRate: 0 });
      game.car._p = null;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
    });
  }
  await page.evaluate(([PITTRACE, PITTRACE_M, MISSTRACE]) => {
    window.__pits = new Map();
    window.__MISSTRACE = MISSTRACE;
    window.__pitTick = () => {
      const game = window.__game;
      {
        const branch = game.level._branches?.pit, laps = game.flow ? game.flow.laps : 0;
        const queue = game.ai.filter((entry) => branch && entry.drv.state.path === branch
          && entry.drv.state.pit?.phase === 'lane').length;
        if (queue > (window.__queueMax || 0)) { window.__queueMax = queue; window.__queueAt = game.flow ? game.flow.t : 0; }
        const lane = game.level.pits?.pts || [], start = lane[0], end = lane[lane.length - 1];
        const near = (point, car) => point && Math.hypot(car.x - point[0], car.y - point[1]) < 40;
        const tally = (window.__pitTally ||= { entry: 0, lane: 0, exit: 0, stillS: 0, stillMax: 0 });
        for (const entry of game.ai) {
          const car = entry.car, onLane = branch && entry.drv.state.path === branch;
          const zone = near(start, car) ? 'entry' : near(end, car) ? 'exit' : onLane ? 'lane' : null;
          const hits = car.dmgHits || 0, was = car.__hitsWas ?? hits;
          car.__hitsWas = hits;
          const what = (one) => {
            const st = one.drv.state, pit = st.pit, now = game.flow ? game.flow.t : 0;
            if (one.car._pitPick !== one.car.__pickWas) { one.car.__pickAt = (one.car.__pickWas ?? -1) >= 0 && (one.car._pitPick ?? -1) >= 0 ? now : one.car.__pickAt; one.car.__pickWas = one.car._pitPick; }
            if (!branch || st.path !== branch) return 'track';
            if (one.car.__pickAt != null && now - one.car.__pickAt < 3) return 're-picked';
            if (!pit || pit.phase === 'race') return 'after its stop';
            if (pit.phase === 'stopped') return 'in its box';
            if (pit.phase === 'out') return 'pulling out';
            const toBox = pit.boxI >= 0 ? (pit.boxI - (st.i ?? 0)) * branch.sp : Infinity;
            if (Math.abs(toBox) < 4 && Math.hypot(one.car.vx, one.car.vy) < 2) return 'stopping';
            return toBox < 14 ? 'turning in' : 'lane';
          };
          for (const one of game.ai) what(one);
          const hitBy = zone && hits > was ? game.ai.filter((other) => other !== entry
            && Math.hypot(other.car.x - car.x, other.car.y - car.y) < 6) : [];
          if (hitBy.length) {
            tally[zone]++;
            const nearest = hitBy.sort((p, q) => Math.hypot(p.car.x - car.x, p.car.y - car.y) - Math.hypot(q.car.x - car.x, q.car.y - car.y))[0];
            const pair = [what(entry), what(nearest)].sort().join(' / ');
            (tally.causes ||= {})[pair] = (tally.causes[pair] || 0) + 1;
          }
          if (onLane && Math.hypot(car.vx, car.vy) < 0.5 && entry.drv.state.pit?.phase !== 'stopped') {
            tally.stillS += 1 / 60;
            car.__stillS = (car.__stillS || 0) + 1 / 60;
            tally.stillMax = Math.max(tally.stillMax, car.__stillS);
          }
        }
        for (const entry of game.ai) {
          const prog = entry.car._prog || 0, total = game.level.subtrack.totalDist;
          if (entry.car.fuelL != null && entry.car.fuelL < 0.5 && prog < laps * total) (window.__dryCars ||= new Set()).add(entry.car);
        }
      }
      if (game.car.fuelL != null && game.car.fuelL < 20) game.car.fuelL = 60;
      for (const entry of game.ai) {
        const car = entry.car, pit = entry.drv.state.pit;
        let rec = window.__pits.get(car);
        if (!rec) { rec = { stops: [], in: false, from: 0, putBacks: 0, x: car.x, y: car.y }; window.__pits.set(car, rec); }
        const total = game.level.subtrack.totalDist, lapNow = Math.floor((car._prog || 0) / total) + 1;
        const onBranch = !!game.level._branches?.pit && entry.drv.state.path === game.level._branches.pit;
        if (window.__MISSTRACE) {
          const branch = game.level._branches?.pit, st = entry.drv.state, pits = game.level.pits;
          if (onBranch && pit && Math.round((game.flow ? game.flow.t : 0) * 60) % 15 === 0) {
            const sp = branch.sp, along = (st.i ?? 0) * sp, toBox = pit.boxI >= 0 ? (pit.boxI - (st.i ?? 0)) * sp : null;
            const myBoxI = (car._pitPick ?? -1) >= 0 ? car._pitPick : Math.min(pits.boxes.length - 1, Math.max(0, car._pitBox ?? 0)), box = pits.boxes[myBoxI];
            const bp = pit.boxI >= 0 ? branch.pts[pit.boxI] : null;
            const across = bp ? (car.x - bp.x) * -Math.sin(bp.h) + (car.y - bp.y) * Math.cos(bp.h) : null;
            const boxLat = bp ? (box.x - bp.x) * -Math.sin(bp.h) + (box.y - bp.y) * Math.cos(bp.h) : null;
            let ahead = null;
            for (const other of game.ai) {
              if (other === entry || other.drv.state.path !== branch) continue;
              const gap = ((other.drv.state.i ?? 0) - (st.i ?? 0)) * sp;
              if (gap > 0 && (!ahead || gap < ahead.gap)) ahead = { gap, v: Math.hypot(other.car.vx, other.car.vy) * 3.6, phase: other.drv.state.pit?.phase, inBox: !!other.car._inBox, n: game.ai.indexOf(other) + 1, box: (other.car._pitPick ?? -1) >= 0 ? other.car._pitPick : other.car._pitBox };
            }
            const occupant = game.ai.find((other) => other !== entry && Math.hypot(other.car.x - box.x, other.car.y - box.y) < 3);
            (rec.hist ||= []).push({ t: +(game.flow.t).toFixed(2), along: along | 0, toBox: toBox == null ? null : +toBox.toFixed(1),
              v: +(Math.hypot(car.vx, car.vy) * 3.6).toFixed(0), vT: +((st.vT ?? 0) * 3.6).toFixed(0), phase: pit.phase, why: st.follow ? st.followWhy || 'yes' : '',
              off: across == null ? null : +(across - boxLat).toFixed(1),
              ahead: ahead ? `AI${ahead.n}(box ${ahead.box}) ${ahead.gap.toFixed(0)}m ${ahead.v.toFixed(0)}kmh ${ahead.phase}${ahead.inBox ? ' inbox' : ''}` : '',
              inMyBox: occupant ? `AI${game.ai.indexOf(occupant) + 1}` : '' });
            if (rec.hist.length > 40) rec.hist.shift();
          }
          if (rec.lastPhase === 'lane' && pit && pit.phase === 'race' && !pit.done && onBranch)
            (window.__misses ||= []).push({ ai: game.ai.indexOf(entry) + 1, box: (car._pitPick ?? -1) >= 0 ? car._pitPick : car._pitBox, t: +(game.flow.t).toFixed(2), hist: (rec.hist || []).slice() });
          if (!onBranch) rec.hist = [];
          rec.lastPhase = pit ? pit.phase : null;
        }
        if (Math.hypot(car.x - rec.x, car.y - rec.y) > 15) {
          rec.putBacks++;
          (rec.where ||= []).push(`lap ${lapNow} at ${(((car._prog || 0) % total) + total) % total | 0} m${onBranch || rec.wasBranch ? ' (pit lane)' : ''}`);
          // PITTRACE: the state the frame before it was put back (which watch fired)
          if (rec.prev) (rec.why ||= []).push(rec.prev);
        }
        if (onBranch && !rec.wasBranch) { (rec.branchLaps ||= []).push(lapNow); if ((car._prog ?? 0) < 0) rec.early = (rec.early || 0) + 1; }
        rec.wasBranch = onBranch;
        // SLOW ON THE PIT LANE (not in its box): once 1.5 s under 2 m/s there, its state recorded
        // and its place kept for a photograph at the end
        const slowV = Math.hypot(car.vx, car.vy);
        rec.slowT = onBranch && slowV < 2 && !(pit && pit.phase === 'stopped') ? (rec.slowT || 0) + 1 / 60 : 0;
        if (rec.slowT > 1.5 && !rec.stuckAt) {
          const st = entry.drv.state, others = [game.car, ...game.ai.map((e) => e.car)].filter((o) => o !== car);
          const nearest = others.reduce((best, o) => Math.min(best, Math.hypot(o.x - car.x, o.y - car.y)), Infinity);
          const branch = game.level._branches.pit;
          rec.stuckAt = { x: car.x, y: car.y, heading: car.heading, lapM: (((car._prog || 0) % total) + total) % total | 0,
            branchM: ((st.i ?? 0) * branch.sp) | 0, boxM: pit && pit.boxI >= 0 ? (pit.boxI * branch.sp) | 0 : null,
            phase: pit && pit.phase, vT: st.vT, follow: st.follow ? st.followWhy || 'yes' : '', capBinds: !!st.capBinds,
            want: entry.want ? { thr: entry.want.throttle, brk: entry.want.brake, st: entry.want.steer } : null,
            nearestCar: nearest, watch: entry.stuckWatch ? { t: entry.stuckWatch.t } : null, progressT: entry.progressT,
            hurt: entry.hurtWait ?? null };
        }
        // PITTRACE=1: each AI's state every frame kept (the last before a put-back reported), and
        // logged every 0.25 s on the pit branch's first PITTRACE_M m (default 200)
        if (PITTRACE) {
          const st = entry.drv.state, near = [game.car, ...game.ai.map((e) => e.car)].filter((o) => o !== car)
            .map((o) => [Math.hypot(o.x - car.x, o.y - car.y), o === game.car]).sort((p, q) => p[0] - q[0])[0];
          const dmg = (car.dmg || [0]).reduce((a, b) => a + b, 0) / (car.dmg || [0]).length;
          const branchM = onBranch ? ((st.i ?? 0) * game.level._branches.pit.sp) | 0 : null;
          rec.prev = { t: +(game.flow ? game.flow.t : 0).toFixed(2), lapM: (((car._prog || 0) % total) + total) % total | 0, branchM,
            v: +(slowV * 3.6).toFixed(0), vT: +((st.vT ?? 0) * 3.6).toFixed(0), phase: pit && pit.phase, follow: st.follow ? st.followWhy || 'yes' : '',
            near: +near[0].toFixed(1), nearYou: near[1], dmg: +dmg.toFixed(2), hurtWait: entry.hurtWait ?? null,
            watchT: +(entry.stuckWatch?.t ?? 0).toFixed(1), progressT: +(entry.progressT ?? 0).toFixed(1), beachT: +(entry.beachT ?? 0).toFixed(1),
            thr: +(entry.want?.throttle ?? 0).toFixed(2), brk: +(entry.want?.brake ?? 0).toFixed(2), steer: +(entry.want?.steer ?? 0).toFixed(2) };
          if (onBranch && branchM < PITTRACE_M && Math.round((game.flow ? game.flow.t : 0) * 60) % 15 === 0) (window.__pitLog ||= []).push({ ai: game.ai.indexOf(entry) + 1, ...rec.prev });
        }
        rec.x = car.x; rec.y = car.y;
        const t = game.flow ? game.flow.t : 0;
        const inBox = pit && pit.phase === 'stopped';
        const temps = () => (car.tyreT || []).map((temp) => Math.round(temp));
        if (inBox && !rec.in) { rec.from = t; rec.tIn = temps(); rec.fIn = car.fuelL; }
        if (!inBox && rec.in) rec.stops.push({ lap: Math.floor((car._prog || 0) / game.level.subtrack.totalDist) + 1, s: t - rec.from, tIn: rec.tIn, tOut: temps(), fIn: rec.fIn, fOut: car.fuelL });
        if (car.fuelL != null && car.fuelL < 0.5) rec.dry = (rec.dry || 0) + 1;
        rec.in = inBox;
      }
    };
  }, [!!process.env.PITTRACE, Number(process.env.PITTRACE_M || 200), !!process.env.MISSTRACE]);
  let done = false;
  // CHUNKS: 10 s of race each (default 60: 10 min; a fuel race needs ~20 min to reach its stop)
  const chunks = Number(process.env.CHUNKS || 60);
  const shots = { weave: 0, stopped: 0, out: 0 }, SHOT_MAX = 3;
  const step = process.env.PITSHOTS ? 30 : 600;
  for (let frames = 0; frames < chunks * 600 && !done; frames += step) {
    done = await page.evaluate((count) => {
      for (let f = 0; f < count; f++) { window.__rt.step(1); window.__pitTick(); }
      return !!window.__game.flow && window.__game.flow.state === 'done';
    }, step);
    if (!process.env.PITSHOTS) continue;
    // (an AI turning into its box - on the lane within 14 m of it, not yet stopped -, standing in
    // it, or pulling out: each photographed SHOT_MAX times, at 844x390 and 390x844)
    const now = await page.evaluate(() => window.__game.ai.map((entry) => {
      const st = entry.drv.state, pit = st.pit, branch = window.__game.level._branches?.pit;
      if (!pit || !branch || st.path !== branch) return null;
      const toBox = pit.boxI >= 0 ? (pit.boxI - st.i) * branch.sp : Infinity;
      return pit.phase === 'lane' && toBox < 14 && toBox > 0 ? 'weave'
        : pit.phase === 'stopped' ? 'stopped' : pit.phase === 'out' ? 'out' : null;
    }).find((kind) => kind) || null);
    if (!now || shots[now] >= SHOT_MAX) continue;
    shots[now]++;
    await page.screenshot({ path: `tools/scratch/_pitshot-${level}-${now}${shots[now]}-${SHOT_SIZE}.png` });
  }
  const out = await page.evaluate(() => {
    const game = window.__game;
    const rows = game.ai.map((entry, i) => {
      const rec = window.__pits.get(entry.car) || { stops: [], putBacks: 0 };
      return { i: i + 1, box: entry.car._pitBox, skill: entry.drv.traits.skill, stops: rec.stops,
        pen: entry.car._pitPen || 0, putBacks: rec.putBacks, where: rec.where || [],
        branchLaps: rec.branchLaps || [], early: rec.early || 0, why: rec.why || [], plan: entry.drv.state.pit?.plan, stuckAt: rec.stuckAt || null, dryFrames: rec.dry || 0,
        fuelNow: entry.car.fuelL, lapNow: Math.floor((entry.car._prog || 0) / game.level.subtrack.totalDist) + 1 };
    });
    const results = (game.flow?.results || []).map((row) => `${row.pos}. #${row.num}${row.player ? ' (you)' : ''}`
      + ` ${row.total.toFixed(1)} s${row.penalty ? ' (+' + row.penalty + ' s)' : ''}`);
    return { rows, results, state: game.flow?.state, raceS: game.flow ? game.flow.t : 0,
      laps: game.flow ? game.flow.laps : 0 };
  });
  for (const row of out.rows) {
    console.log(`  AI ${row.i} (box ${row.box}, skill ${row.skill.toFixed(2)}): stops ${row.stops.length ? row.stops.map((stop) => `lap ${stop.lap}, ${stop.s.toFixed(1)} s in the box, tyres ${stop.tIn} -> ${stop.tOut} C${stop.fIn != null ? `, fuel ${stop.fIn.toFixed(1)} -> ${stop.fOut.toFixed(1)} L` : ''}`).join('; ') : 'none'} | penalty ${row.pen} s | put-backs ${row.putBacks}`
      + ` | planned lap ${row.plan ?? '-'}, onto the pit lane on lap ${row.branchLaps.join(', ') || 'never'}`
      + (row.where.length ? ` | put back: ${row.where.join('; ')}` : '')
      + (row.why.length ? `
    BEFORE EACH PUT-BACK: ${row.why.map((one) => JSON.stringify(one)).join('\n      ')}` : '')
      + (row.stuckAt ? `
    SLOW ON THE PIT LANE: ${JSON.stringify(row.stuckAt)}` : '')
      + (row.fuelNow != null ? ` | now lap ${row.lapNow}, fuel ${row.fuelNow.toFixed(1)} L, frames under 0.5 L ${row.dryFrames}` : ''));
  }
  if (process.env.PITSUMMARY) {
    const byLap = {};
    for (const row of out.rows) for (const stop of row.stops) byLap[stop.lap] = (byLap[stop.lap] || 0) + 1;
    const extra = await page.evaluate(() => ({ queue: window.__queueMax || 0, at: window.__queueAt || 0,
      dry: window.__dryCars ? window.__dryCars.size : 0, tally: window.__pitTally || {} }));
    console.log(`  PIT SUMMARY: stops by lap ${JSON.stringify(byLap)}; planned laps ${JSON.stringify(out.rows.map((row) => row.plan))}; missed (penalty) ${out.rows.filter((row) => row.pen > 0).length}; longest queue on the lane ${extra.queue} cars (t ${extra.at.toFixed(0)} s); ran dry before the finish ${extra.dry}; contacts at the entry ${extra.tally.entry || 0}, on the lane ${extra.tally.lane || 0}, at the exit ${extra.tally.exit || 0}; held still on the lane ${(extra.tally.stillS || 0).toFixed(0)} car-s (one car at most ${(extra.tally.stillMax || 0).toFixed(1)} s)`);
    console.log(`  TURNED IN BEFORE FIRST LINE CROSSING: ${out.rows.reduce((all, row) => all + row.early, 0)} of ${out.rows.length} cars`);
    console.log(`  PIT CONTACTS BY WHAT THE TWO CARS WERE DOING: ${JSON.stringify(Object.fromEntries(Object.entries(extra.tally.causes || {}).sort((p, q) => q[1] - p[1])))}`);
  }
  for (const row of out.rows) {
    if (!row.stuckAt || process.env.PITSUMMARY) continue;
    await page.evaluate((one) => {
      const car = window.__game.car;
      Object.assign(car, { x: one.x, y: one.y, heading: one.heading, vx: 0, vy: 0, yawRate: 0 });
      car._p = null;
      window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
      window.__rt.step(30);
    }, row.stuckAt);
    await page.screenshot({ path: `tools/scratch/_pitslow-${level}-ai${row.i}.png` });
  }
  if (process.env.PITTRACE) for (const one of await page.evaluate(() => window.__pitLog || [])) console.log(`  PITTRACE ${JSON.stringify(one)}`);
  if (process.env.MISSTRACE) {
    for (const miss of await page.evaluate(() => window.__misses || [])) {
      console.log(`  MISSED: AI ${miss.ai} (box ${miss.box}) at t ${miss.t}`);
      for (const row of miss.hist) console.log(`    t${row.t} along ${row.along} toBox ${row.toBox} ${row.v}/${row.vT}kmh ${row.phase} ${row.why} off ${row.off} | ahead ${row.ahead} | in my box ${row.inMyBox || '-'}`);
    }
  }
  console.log(`  race of ${out.laps} laps, ${out.state} at ${out.raceS.toFixed(0)} s; results: ${out.results.join(' | ')}`);
  console.log(`  page errors: ${errors.length ? errors.slice(0, 3).join(' | ') : 'none'}`);
} finally {
  await browser.close();
  server.stop();
}
