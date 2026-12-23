// codriverreactcheck.mjs - THE CO-DRIVER REACTIONS ON A STAGE (?codriverreact=1): the real game,
// deterministic, nothing drawn (as dakarvoicecheck.mjs). Scripted crashes on a stage; for each,
// what the car's own state did (tip lean, roll, repair bill, hits, wrecked) and what the voice
// said and why (CODRIVERREACT_LOG).
//   STAGE=dakar-1 SCENES=normal,tip,roll,wall,hits,wreck node tools/codriverreactcheck.mjs
// A Dakar stage is opened with &dakarvoice=1 too. SWITCH=0 leaves ?codriverreact off. Scenes
// (each on a fresh page):
//   normal  the demo driver over FRAMES frames: no crash reaction may fire; complaints are listed
//   tip     the car slid sideways on the stage's ground at each of SPEEDS m/s, SEEDS seeds
//           (a real trip into the two-wheel state): seconds in the tip, whether it rolled
//   roll    the same, listing the roll: its seconds, the faces it passed through, the bill
//   wall    the car driven at each of SPEEDS m/s square into the nearest solid (a tree or rock)
//   hits    the game's own damage.hit() with a head-on impact of each of SPEEDS m/s on a mended
//           car (the sim's call after a collision): the bill one impact adds, hits, wrecked
//   wreck   head-on impacts of 30 m/s one after another until the car is wrecked
import { startServer, launchBrowser } from './lib/browser.mjs';
import { openPage } from './lib/determinism.mjs';

const STAGE = process.env.STAGE || 'dakar-1';
const SCENES = (process.env.SCENES || 'normal,tip,roll,wall,hits,wreck').split(',');
const SPEEDS = (process.env.SPEEDS || '4,7,10,15,20,25,30,40').split(',').map(Number);
const SEEDS = Number(process.env.SEEDS || 4), FRAMES = Number(process.env.FRAMES || 12000);
const CAR = process.env.CAR || 'rally-4x4', SWITCH = process.env.SWITCH !== '0';
const EXTRA = (SWITCH ? '&codriverreact=1' : '') + (STAGE.startsWith('dakar') ? '&dakarvoice=1' : '')
  + '&skip=world,ground,car';

/**
 * Page side: one scene on the running game; plain data back.
 * @param {{scene: string, speeds: number[], seeds: number, car: string, frames: number}} args
 * @returns {Promise<object>} what happened
 */
async function playScene({ scene, speeds, seeds, frames }) {
  const game = window.__game, car = game.car, rt = window.__rt;
  const tip = await import('/src/physics/tip.ts'), dmg = await import('/src/damage.ts');
  const roll = await import('/src/roll.ts'), veh = await import('/src/vehicle.ts');
  const react = await import('/src/game/codriverreact.ts');
  const { LEVEL } = await import('/src/world/state.ts');
  const log = react.CODRIVERREACT_LOG, from = log.length;
  const dlog = (await import('/src/game/dakarvoice.ts')).DAKARVOICE_LOG;
  let dfrom = dlog.length;
  // (the clips load on real timers: one step asks for them, a real wait lets them come in)
  rt.step(1);
  await new Promise((resolve) => setTimeout(resolve, 3000));
  // the demo driver takes the car over the start line (the stage clock runs from there), then
  // the car is left with no input: the scenes stage the crash
  const auto = await import('/src/ai/autodrive.ts');
  const driver = auto.createAutoDriver(game.level.subtrack);
  game.input.update = () => ({ ...driver.drive(game.car), reverse: 0, shiftUp: false, shiftDown: false });
  let guard = 0;
  while (game.stage.state !== 'running' && guard++ < 3000) rt.step(1);
  const idle = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false, shiftDown: false };
  if (scene !== 'normal') game.input.update = () => idle;
  const start = { x: car.x, y: car.y, h: car.heading };
  const place = (x, y, heading, along, side) => {
    veh.reset(car, x, y, heading);
    dmg.repair(car);
    dmg.resetBill(car);
    car.vx = Math.cos(heading) * along - Math.sin(heading) * side;
    car.vy = Math.sin(heading) * along + Math.cos(heading) * side;
  };
  /** Steps `count` frames, sampling the car's state; what it did. */
  const sample = (count) => {
    const seen = { tipS: 0, rollS: 0, faces: [], bill0: car.dmgBill || 0, hits0: car.dmgHits || 0,
      maxStep: 0, injuredAtS: null, peakKmh: 0 };
    let prevBill = seen.bill0, prevFace = '';
    for (let frame = 0; frame < count; frame++) {
      rt.step(1);
      const face = car.roll ? car.roll.phase : 'none', bill = car.dmgBill || 0;
      if (tip.isTipping(car)) seen.tipS += 1 / 60;
      if (roll.rolling(car)) seen.rollS += 1 / 60;
      if (face !== prevFace) seen.faces.push(face);
      prevFace = face;
      seen.maxStep = Math.max(seen.maxStep, bill - prevBill);
      prevBill = bill;
      seen.peakKmh = Math.max(seen.peakKmh, Math.hypot(car.vx, car.vy) * 3.6);
      if (seen.injuredAtS === null && dmg.tooInjured(car)) seen.injuredAtS = +(frame / 60).toFixed(2);
    }
    seen.bill = Math.round((car.dmgBill || 0) - seen.bill0);
    seen.hits = (car.dmgHits || 0) - seen.hits0;
    seen.tipS = +seen.tipS.toFixed(2);
    seen.rollS = +seen.rollS.toFixed(2);
    seen.maxStep = Math.round(seen.maxStep);
    seen.peakKmh = Math.round(seen.peakKmh);
    return seen;
  };
  // (the Dakar co-driver's own light-damage phrase is listed too: one voice a hit)
  const said = (since) => [...log.slice(since).filter((row) => row.what !== 'drop')
    .map((row) => `${row.atS}s ${row.idea}:${row.what} "${row.text}" [${row.why}]`),
  ...dlog.slice(dfrom).filter((row) => row.idea === 'damage')
    .map((row) => `${row.atS}s dakar-${row.idea}:${row.what} "${row.text}"`)];
  const rows = [{ what: `stage state ${game.stage.state}` }];
  if (scene === 'normal') {
    for (let done = 0; done < frames && game.stage.state !== 'done'; done += 60) rt.step(60);
    // the routine co-driver's calls over the run: what it played, dropped, muted
    const pace = (await import('/src/game/codriver.ts')).CODRIVER_LOG;
    const dakar = (await import('/src/game/dakarvoice.ts')).DAKARVOICE_LOG;
    const count = (list) => list.reduce((sum, row) => ({ ...sum, [row.what]: (sum[row.what] || 0) + 1 }), {});
    rows.push({ what: `normal run ${game.stage.state}; pace calls ${JSON.stringify(count(pace))}; `
      + `dakar phrases ${JSON.stringify(count(dakar))}`, said: said(from) });
  } else if (scene === 'tip' || scene === 'roll') {
    for (const speed of speeds) for (let seed = 1; seed <= seeds; seed++) {
      rt.step(1800);
      rt.seed(seed * 7919);
      const since = log.length;
      dfrom = dlog.length;
      place(start.x, start.y, start.h, 0, speed);
      const seen = sample(300);
      rows.push({ what: `${scene} slide ${speed} m/s seed ${seed}`, seen, said: said(since) });
    }
  } else if (scene === 'wall') {
    // the nearest solid (a tree, rock or wall box) at least 60 m from the start, aimed at square
    let near = null, best = Infinity;
    for (const solid of LEVEL.solids || []) {
      const dist = Math.hypot(solid.x - start.x, solid.y - start.y);
      if (dist >= 60 && dist < best && Math.min(solid.w, solid.h) >= 0.6) { best = dist; near = solid; }
    }
    if (!near) rows.push({ what: 'no solid on this stage' });
    else for (const speed of speeds) {
      rt.step(1800);
      const len = best || 1, ux = (start.x - near.x) / len, uy = (start.y - near.y) / len;
      const since = log.length;
      dfrom = dlog.length;
      place(near.x + ux * 40, near.y + uy * 40, Math.atan2(-uy, -ux), speed, 0);
      const seen = sample(360);
      rows.push({ what: `wall ${speed} m/s`, seen, said: said(since) });
    }
  } else {
    const heading = start.h;
    for (const speed of scene === 'hits' ? speeds : [30, 30, 30, 30, 30, 30, 30, 30]) {
      rt.step(scene === 'hits' ? 1800 : 150);
      // (a mended car keeps its bill and hit count, as RESET does: the counters only grow)
      if (scene === 'hits') dmg.repair(car);
      else if (!car.dmg) place(start.x, start.y, heading, 0, 0);
      dfrom = dlog.length;
      const since = log.length, bill0 = car.dmgBill || 0, hits0 = car.dmgHits || 0;
      const vx0 = Math.cos(heading) * speed, vy0 = Math.sin(heading) * speed;
      car.vx = 0;
      car.vy = 0;
      dmg.hit(car, vx0, vy0);
      const injured = dmg.tooInjured(car);
      rt.step(240);
      rows.push({ what: `${scene} impact ${speed} m/s (stage ${game.stage.state})`, bill: Math.round((car.dmgBill || 0) - bill0),
        hits: (car.dmgHits || 0) - hits0, injured, said: said(since) });
      if (scene === 'wreck' && injured) break;
    }
  }
  return { rows, total: log.length - from };
}

const srv = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
let bad = 0;
try {
  for (const scene of SCENES) {
    const errors = [];
    const page = await openPage(browser, srv.url, STAGE, errors, EXTRA, 1);
    await page.evaluate(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); window.__rt.step(10); });
    await page.evaluate(([id, car]) => window.__game.launch(id, car, { ai: 0 }), [STAGE, CAR]);
    await page.waitForTimeout(4000);
    const result = await page.evaluate(playScene,
      { scene, speeds: SPEEDS, seeds: SEEDS, car: CAR, frames: FRAMES });
    console.log(`== ${scene} on ${STAGE} (${CAR}), switch ${SWITCH ? 'on' : 'off'}, `
      + `errors: ${errors.length ? errors.join(' | ') : 'none'}, reactions logged ${result.total}`);
    for (const row of result.rows) {
      console.log(' ', row.what, row.seen ? JSON.stringify(row.seen) : '',
        row.bill !== undefined ? `bill ${row.bill} hits ${row.hits} wrecked ${row.injured}` : '');
      for (const line of row.said || []) console.log('      says', line);
    }
    bad += errors.length;
    await page.context().close();
  }
} finally {
  await browser.close();
  srv.stop();
}
process.exit(bad ? 1 : 0);
