// n28-ardstraffic.mjs - THE ARDS TEST'S TRAFFIC against the lent car, on the real game page (fake
// clock, nothing drawn; the page and player as _opentrack.mjs): the leg launched as the ARDS sheet
// launches it (open track, the class, difficulty 1, the owner's link's switches), a stand-in of
// that difficulty at the wheel from the pit box, the out lap left out, then LAPS timed laps.
//   lent car: stock | lent (ardsdata.ts); traffic: the game's (stock) | up (the leg's trafficSteps;
//   upN: N steps) | clear (no cars: the clear lap)
// SKILL=0..4: the stand-in's own difficulty (1). Every touch is listed (TOUCH), the out lap's too.
//   node tools/scratch/n28-ardstraffic.mjs [LEVEL,..] [MODES] [SEEDS] [LAPS] ; env CONC (3),
//   MAX_MIN (18): no new run is begun after it. By default Castle Kum on two seeds, then the others on one.
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';
import { ARDS_LEGS } from '../../src/missions/ardsdata.ts';
import { stockLevels } from '../../src/carlevels.ts';
import { LINK_NAMES } from './n28-link.mjs';

const [only = 'castle-cum,brands-snatch-indy,thruston', modeList = 'stock-clear,stock,lent-clear,lent-up', seedList = '7,13', lapsArg = '3'] = process.argv.slice(2);
const legs = only.split(',').map((id) => ARDS_LEGS.find((leg) => leg.levelId === id));
const jobs = [];
for (const [at, leg] of legs.entries()) for (const seed of seedList.split(',').map(Number).slice(0, at && !process.argv[2] ? 1 : 9)) for (const mode of modeList.split(',')) jobs.push({ leg, seed, mode });
const T0 = Date.now(), errors = [], rows = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });

async function runJob({ leg, seed, mode }) {
  const page = await openPage(browser, server.url, leg.levelId, errors, '&skip=world,ground,car' + LINK_NAMES.map((name) => '&' + name + '=1').join(''), 1);
  try {
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate((value) => window.__rt.seed(value), seed);
    const isLent = mode.startsWith('lent');
    await page.evaluate(async ([id, carId, levels, tyre, steps]) => {
      const { openTuneOf } = await import('/src/game/opentrack.ts');
      window.__game.launch(id, carId, { openTrack: true, ai: 0, aiCars: 'class', diff: 1, laps: 0, levels, tyre,
        aiTune: openTuneOf(1), testDrive: true, time: 12, ...(steps ? { aiUp: { steps, ahead: 0, inClass: true } } : {}) });
    }, [leg.levelId, leg.car, isLent ? leg.levels : stockLevels(leg.car), isLent ? leg.tyre : '', mode.endsWith('-up') ? leg.trafficSteps : +(/-up(\d)$/.exec(mode)?.[1] ?? 0)]);
    await page.waitForTimeout(SETTLE_MS);
    return await page.evaluate(async ([isClear, wanted, persona, skill]) => {
      const game = window.__game;
      const { createAIDriver } = await import('/src/ai/circuit.ts');
      const { aiTraits } = await import('/src/ai/traits.ts');
      const { branchesOf, looseBandOf, racingLine, nearestIdx } = await import('/src/ai/line.ts');
      const { carContact } = await import('/src/contact.ts');
      const level = game.level, pits = level.pits, driver = createAIDriver(level, aiTraits(skill, 0, 6, persona));
      if (isClear) game.ai.length = 0;
      if (pits) {
        const branch = branchesOf(level, racingLine(level, looseBandOf(level, driver.traits.skill))).pit, boxIndex = pits.boxes.length - 1;
        game.car._pitPick = boxIndex;
        driver.state.path = branch;
        driver.state.i = nearestIdx(branch.pts, game.car.x, game.car.y);
        driver.state.pit = { plan: 99, decLap: 99, want: false, done: true, phase: 'out', until: 0, boxI: driver.state.i };
      }
      game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
        ...driver.drive(game.car, Math.max(dt, 1 / 120), { cars: game.ai.map((one) => one.car), hold: false, lap: 1, laps: 99, pits: { on: !!pits, compulsory: false } }),
        reverse: 0, shiftUp: false, shiftDown: false });
      const total = level.subtrack.totalDist, laps = [], side = new Map(), touch = new Map(), marks = new Map(), aiLaps = [], speeds = [], touches = [];
      let hitsSeen = game.car.dmgHits || 0, brakes = 0;
      const fresh = () => ({ caught: 0, passedBy: 0, hits: 0, held: 0, who: [] });
      const heat = () => Math.round(game.car.tyreT.reduce((sum, each) => sum + each, 0) / 4), temps = [heat()];
      let now = 0, lapNo = game.lap.lap, one = fresh(), ends = 0;
      const field = game.ai.length, models = [...new Set(game.ai.map((each) => each.car.spec.id.split('#')[0]))];
      for (let frame = 0; frame < 900 * 60 && laps.length < wanted; frame++) {
        window.__rt.step(1);
        now = frame / 60;
        const you = game.car, v = Math.hypot(you.vx, you.vy);
        speeds.push(v);
        if (v < speeds[Math.max(0, speeds.length - 31)] - 2) brakes = now;
        // (the tyres' mean temperature: in the box, then every 15 s of the out lap, then at each lap's end)
        if (!ends && frame && frame % 900 === 0) temps.push(heat());
        for (const { car } of game.ai) {
          if (car._prog === undefined || you._prog === undefined) continue;
          // (on the lap, whatever number of laps each has done)
          const gap = ((car._prog - you._prog + total * 1000.5) % total) - total / 2, was = side.get(car);
          if (was !== undefined && Math.abs(was) < 60 && Math.abs(gap) < 60) { if (was > 0 && gap <= 0) one.caught++; if (was < 0 && gap >= 0) one.passedBy++; }
          side.set(car, gap);
          const at = Math.floor(car._prog / total), mark = marks.get(car);
          if (!mark) marks.set(car, { at, t: -1 }); else if (at > mark.at) { if (mark.t >= 0) aiLaps.push(now - mark.t); marks.set(car, { at, t: now }); }
          if (Math.hypot(car.x - you.x, car.y - you.y) > 7 || !carContact(you, car)) continue;
          const last = touch.get(car);
          touch.set(car, now);
          if (last !== undefined && now - last <= 1) continue;
          const along = (car.x - you.x) * Math.cos(you.heading) + (car.y - you.y) * Math.sin(you.heading);
          one.hits++;
          const turn = (car.heading - you.heading) * 180 / Math.PI, off = -(car.x - you.x) * Math.sin(you.heading) + (car.y - you.y) * Math.cos(you.heading);
          touches.push({ lap: ends + 1, t: +game.lap.lapTime.toFixed(1), x: Math.round(you.x), y: Math.round(you.y), along: +along.toFixed(1), side: +off.toFixed(1), kmh: Math.round(v * 3.6), its: Math.round(Math.hypot(car.vx, car.vy) * 3.6), turn: Math.round(((turn % 360) + 540) % 360 - 180), slowing: now - brakes < 0.3, following: !!driver.state.follow, fails: null });
          one.who.push((along < -1 ? 'AI behind hit you' : along > 1 ? 'you hit the car ahead' : 'side') + ' closing ' + Math.hypot(car.vx - you.vx, car.vy - you.vy).toFixed(1) + ' m/s');
        }
        if ((you.dmgHits || 0) > hitsSeen) { hitsSeen = you.dmgHits; const near = touches[touches.length - 1]; if (near && near.fails === null) near.fails = true; else touches.push({ lap: ends + 1, t: +game.lap.lapTime.toFixed(1), x: Math.round(you.x), y: Math.round(you.y), other: 'no new car touch: same car again or an object' }); }
        if (driver.state.follow && v > 5) one.held += 1 / 60;
        if (game.lap.lap !== lapNo) {
          lapNo = game.lap.lap;
          temps.push('L' + heat());
          // (the first end is the out lap's)
          if (ends++ > 0) laps.push({ s: +game.lap.lastTime.toFixed(2), ...one, held: +one.held.toFixed(1) });
          one = fresh();
        }
      }
      aiLaps.sort((a, b) => a - b);
      return { touches, field, models: models.length, laps, aiLap: aiLaps.length ? +aiLaps[aiLaps.length >> 1].toFixed(1) : null, aiN: aiLaps.length, simS: Math.round(now), kw: +(game.car.mods.power).toFixed(3), tyre: game.car.spec.tyre?.id ?? '-', temps: temps.join(' '), wear: +Math.max(...(game.car.tyreWear ?? [0])).toFixed(3), aiTyres: game.ai.map((each) => each.car.spec.tyre?.id ?? 'own').join(' '), aiPower: game.ai.map((each) => +each.car.mods.power.toFixed(2)).join(' ') };
    }, [mode.endsWith('-clear'), +lapsArg, seed, +(process.env.SKILL || 1)]);
  } finally { await page.context().close(); }
}
let next = 0;
await Promise.all(Array.from({ length: +(process.env.CONC || 3) }, async () => {
  while (next < jobs.length && Date.now() - T0 < +(process.env.MAX_MIN || 18) * 60000) {
    const job = jobs[next++], began = Date.now();
    try {
      const row = { leg: job.leg.levelId, seed: job.seed, mode: job.mode, ...await runJob(job) };
      rows.push(row);
      for (const each of row.touches) console.log('TOUCH', job.leg.levelId, job.mode, job.seed, JSON.stringify(each));
      delete row.touches;
      console.log('ROW ' + JSON.stringify({ ...row, took: Math.round((Date.now() - began) / 1000) }));
    } catch (err) { console.log('FAILED RUN', job.leg.levelId, job.mode, job.seed, String(err).slice(0, 300)); }
  }
}));
const mean = (list) => list.length ? list.reduce((sum, each) => sum + each, 0) / list.length : NaN;
console.log('leg | mode | timed laps | clear lap | mean lap | lost to traffic | best | worst | cars caught a lap | passed by | held s a lap | contacts a lap | laps with contact | traffic lap | cars');
for (const leg of legs) for (const mode of modeList.split(',')) {
  const mine = rows.filter((row) => row.leg === leg.levelId && row.mode === mode), laps = mine.flatMap((row) => row.laps);
  const clear = mean(rows.filter((row) => row.leg === leg.levelId && row.mode === mode.split('-')[0] + '-clear').flatMap((row) => row.laps.map((lap) => lap.s)));
  const times = laps.map((lap) => lap.s), avg = (key) => mean(laps.map((lap) => lap[key])).toFixed(2);
  console.log(['SUM ' + leg.levelId, mode, laps.length, clear.toFixed(1), mean(times).toFixed(1), (mean(times) - clear).toFixed(1), Math.min(...times), Math.max(...times), avg('caught'), avg('passedBy'), avg('held'), avg('hits'), laps.filter((lap) => lap.hits).length + ' of ' + laps.length, mean(mine.map((row) => row.aiLap)).toFixed(1), mine[0]?.field].join(' | '));
}
console.log('page errors', errors.length, errors.slice(0, 3).join(' | '), 'in', Math.round((Date.now() - T0) / 1000), 's');
await browser.close(); server.stop(); process.exit(0);
