// _pitaicheck.mjs - ?pitstops step 2 in the real game (deterministic, the browser): (1) THE LIMITER
// DRIVEN - your car put on the pit lane at 30 m/s with the throttle held flat: its speed each
// second for 4 s (the limit 60 km/h); (2) THE AI'S STOPS - an F1 race VS AI over LAPS laps at a
// venue with a pit lane (the compulsory stop: a dry F1 race), your car on the demo driver: per AI
// car the stops made (the lap, the s it stood in its box), the missed-stop penalty at the end, the
// game's put-backs (a jump of 15 m+ in one frame); the finish order with the penalties.
// node tools/scratch/_pitaicheck.mjs [level] [ai] [laps] [seed]   (the game takes 10 laps at most)
// ?fuel: your car (the demo driver, which never pits) is kept above 20 L, so the race can finish -
// the AI's fuel is the thing measured.
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { openPage, launchLevel, installDriver } from '../lib/determinism.mjs';

const [level = 'brands-snatch', aiArg = '5', lapsArg = '4', seedArg = '1', carId = 'track-rwd']
  = process.argv.slice(2);
const server = await startServer();
const browser = await launchBrowser();
try {
  const errors = [];
  const page = await openPage(browser, server.url, level, errors, '&pitstops=1' + extraQuery());
  await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
  await page.evaluate((value) => window.__rt.seed(value), +seedArg);
  await page.evaluate(launchLevel, [level, { car: carId, ai: +aiArg, laps: +lapsArg, pits: true }]);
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
  await page.evaluate(() => {
    window.__pits = new Map();
    window.__pitTick = () => {
      const game = window.__game;
      if (game.car.fuelL != null && game.car.fuelL < 20) game.car.fuelL = 60;
      for (const entry of game.ai) {
        const car = entry.car, pit = entry.drv.state.pit;
        let rec = window.__pits.get(car);
        if (!rec) { rec = { stops: [], in: false, from: 0, putBacks: 0, x: car.x, y: car.y }; window.__pits.set(car, rec); }
        const total = game.level.subtrack.totalDist, lapNow = Math.floor((car._prog || 0) / total) + 1;
        const onBranch = !!game.level._branches?.pit && entry.drv.state.path === game.level._branches.pit;
        if (Math.hypot(car.x - rec.x, car.y - rec.y) > 15) {
          rec.putBacks++;
          (rec.where ||= []).push(`lap ${lapNow} at ${(((car._prog || 0) % total) + total) % total | 0} m${onBranch || rec.wasBranch ? ' (pit lane)' : ''}`);
        }
        if (onBranch && !rec.wasBranch) (rec.branchLaps ||= []).push(lapNow);
        rec.wasBranch = onBranch;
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
  });
  let done = false;
  // CHUNKS: 10 s of race each (default 60: 10 min; a fuel race needs ~20 min to reach its stop)
  const chunks = Number(process.env.CHUNKS || 60);
  for (let chunk = 0; chunk < chunks && !done; chunk++) {
    done = await page.evaluate(() => {
      for (let f = 0; f < 600; f++) { window.__rt.step(1); window.__pitTick(); }
      return !!window.__game.flow && window.__game.flow.state === 'done';
    });
  }
  const out = await page.evaluate(() => {
    const game = window.__game;
    const rows = game.ai.map((entry, i) => {
      const rec = window.__pits.get(entry.car) || { stops: [], putBacks: 0 };
      return { i: i + 1, box: entry.car._pitBox, skill: entry.drv.traits.skill, stops: rec.stops,
        pen: entry.car._pitPen || 0, putBacks: rec.putBacks, where: rec.where || [],
        branchLaps: rec.branchLaps || [], plan: entry.drv.state.pit?.plan, dryFrames: rec.dry || 0,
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
      + (row.fuelNow != null ? ` | now lap ${row.lapNow}, fuel ${row.fuelNow.toFixed(1)} L, frames under 0.5 L ${row.dryFrames}` : ''));
  }
  console.log(`  race of ${out.laps} laps, ${out.state} at ${out.raceS.toFixed(0)} s; results: ${out.results.join(' | ')}`);
  console.log(`  page errors: ${errors.length ? errors.slice(0, 3).join(' | ') : 'none'}`);
} finally {
  await browser.close();
  server.stop();
}
