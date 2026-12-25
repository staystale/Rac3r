// stagecheck.mjs - A STAGE, DRIVEN: per level, the game's own demo driver takes the player car
// (rally-4x4) along the stage with 3 AI racers (deterministic, nothing drawn): the stage's time, the
// AI's progress, hits and damage taken, the longest stand-still, page errors.
//   QUERY="&pebblefix=1" STAGES=turini-1,turini-2 FRAMES=30000 CHECK_PORT=8091 node tools/stagecheck.mjs
// CAR=bmv-e36peak drives another car (default rally-4x4), SEED=2 seeds the page's random numbers,
// AI=0 drives solo (a hill climb); the report also gives the top speed and the seconds spent off
// the road (more than a metre past its edge).
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage, installDriver } from './lib/determinism.mjs';

const STAGES = (process.env.STAGES || 'turini-1,turini-2').split(',');
const CAR = process.env.CAR || 'rally-4x4', SEED = Number(process.env.SEED || 0);
const FRAMES = Number(process.env.FRAMES || 30000), CHUNK = 60, QUERY = process.env.QUERY || '';
const srv = await startServer();
let bad = 0;
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const id of STAGES) {
    const errors = [];
    const page = await openPage(browser, srv.url, id, errors, `${QUERY}&noaudio=1&skip=world,ground,car`);
    await page.evaluate((seed) => window.__rt.seed(seed), SEED);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(([level, car, ai]) => window.__game.launch(level, car, { ai }), [id, CAR, Number(process.env.AI ?? 3)]);
    await page.waitForTimeout(400);
    await page.evaluate(installDriver);
    let prevHits = 0, hitLog = 0, done = false, dumped = false, still = 0, worstStill = 0, last = null;
    let topKmh = 0, offS = 0, worstOutM = 0;
    const log = [];
    for (let frame = 0; frame < FRAMES && !done; frame += CHUNK) {
      const sample = await page.evaluate((chunk) => {
        window.__rt.step(chunk);
        const game = window.__game, car = game.car;
        return { state: game.stage.state, t: game.stage.t, last: game.stage.last, pen: game.stage.pen,
          v: Math.hypot(car.vx, car.vy) * 3.6, hits: car.dmgHits, bill: Math.round(car.dmgBill || 0),
          x: Math.round(car.x), y: Math.round(car.y), prog: Math.round(car._prog || 0),
          outM: game.level.roadRiseAt ? +(game.level.roadRiseAt(car.x, car.y) || { outM: 0 }).outM.toFixed(1) : 0,
          ai: game.ai.map((entry) => Math.round(entry.car._prog || 0)) };
      }, CHUNK);
      still = sample.v < 3 && sample.state === 'running' ? still + CHUNK / 60 : 0;
      worstStill = Math.max(worstStill, still);
      if (sample.state === 'running') {
        topKmh = Math.max(topKmh, sample.v);
        if (sample.outM > 1) offS += CHUNK / 60;
        worstOutM = Math.max(worstOutM, sample.outM);
      }
      if (still >= 20 && !dumped) {
        dumped = true;
        console.log(id, 'STUCK', JSON.stringify(await page.evaluate(() => {
          const game = window.__game, car = game.car, lv = game.level;
          const near = (list, range) => list.filter((o) => Math.hypot(o.x - car.x, o.y - car.y) < range)
            .map((o) => `${o.kind}@${Math.round(o.x - car.x)},${Math.round(o.y - car.y)}`);
          return { x: Math.round(car.x), y: Math.round(car.y), heading: +car.heading.toFixed(2),
            surface: car.surface && car.surface.id, engPowerK: car.engPowerK, partsOff: car.partsOff,
            z: +(car.z || 0).toFixed(2), groundF: +(car.groundF || 0).toFixed(2), groundR: +(car.groundR || 0).toFixed(2),
            slopeLong: +(car.slopeLong || 0).toFixed(1), slopeLat: +(car.slopeLat || 0).toFixed(1),
            riseHere: lv.roadRiseAt ? lv.roadRiseAt(car.x, car.y) : null,
            solids: near(lv.solids, 14), cones: near(lv.cones, 6), bumps: near(lv.bumps, 30),
            ai: game.ai.map((entry) => Math.round(Math.hypot(entry.car.x - car.x, entry.car.y - car.y))) };
        })));
      }
      if (sample.hits !== prevHits && hitLog < 8) {
        hitLog++;
        if (process.env.SHOT) await page.screenshot({ path: `tools/scratch/hit-${id}-${hitLog}.png` });
        console.log(id, 'HIT', JSON.stringify(await page.evaluate(() => {
          const game = window.__game, car = game.car, lv = game.level;
          const near = (list, range) => list.filter((o) => Math.hypot(o.x - car.x, o.y - car.y) < range)
            .map((o) => `${o.kind}@${Math.round(o.x - car.x)},${Math.round(o.y - car.y)}`);
          return { t: +game.stage.t.toFixed(0), prog: Math.round(car._prog || 0), kmh: Math.round(Math.hypot(car.vx, car.vy) * 3.6),
            solids: near(lv.solids, 9), cones: near(lv.cones, 5) };
        })));
      }
      prevHits = sample.hits;
      if (process.env.TRACE && Math.round(sample.t * 60) % Number(process.env.TRACE_EVERY || 300) < CHUNK) console.log('t', Math.round(sample.t), 'prog', sample.prog, 'v', Math.round(sample.v), 'x', sample.x, 'y', sample.y, 'hits', sample.hits, 'outM', sample.outM, 'xy', sample.x, sample.y);
      log.push(sample); last = sample;
      if (sample.last != null) done = true;
    }
    const series = log.filter((item, idx) => idx % 12 === 11).map((item) =>
      `${Math.round(item.t)}s:${item.ai.join('/')}`).join(' ');
    console.log(id, JSON.stringify({ finished: done, stageS: +last.t.toFixed(1), stageTimeS: last.last,
      hits: last.hits, damageBill: last.bill, longestStandStillS: +worstStill.toFixed(1),
      car: CAR, seed: SEED, topKmh: Math.round(topKmh), offRoadS: +offS.toFixed(1), worstOutM,
      aiProgress: series }));
    if (errors.length) { bad++; console.log('PAGE ERRORS', errors.slice(0, 3).join(' | ')); }
    if (!done) bad++;
    await page.context().close();
  }
} finally { await browser.close(); srv.stop(); }
process.exit(bad ? 1 : 0);
