// ge-wrcfield.mjs - AN ALL-WRC FIELD on a rally stage: the player's WRC car (its build picked, at
// its race levels) and 11 AI dealt from its class (VS AI: the class), the demo driver on the
// player parked on the brake (the event waits for you, so every AI runs the whole stage), the
// fake clock stepped until every AI is home or the cap; prints each AI's car and build, its stage
// time, how many are home (the race flow's finish times), page errors. Pictures none (nothing is drawn: &skip).
// STAGE=sweaty-lamb FRAMES=24000 [PLAYER=wrz-awd BUILD=wrz-awd:wrc SEED=0 LAPS=1] node tools/scratch/ge-wrcfield.mjs
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { openPage, SETTLE_MS } from '../lib/determinism.mjs';

const STAGE = process.env.STAGE || 'sweaty-lamb', CAP = +(process.env.FRAMES || 24000);
const PLAYER = process.env.PLAYER || 'wrz-awd', BUILD = process.env.BUILD || 'wrz-awd:wrc';
const SEED = +(process.env.SEED || 0), LAPS = +(process.env.LAPS || 1);
const STEP = 300;
const server = await startServer();
const browser = await launchBrowser();
const errors = [];
try {
  const page = await openPage(browser, server.url, STAGE, errors, '&skip=world,ground,car');
  await page.evaluate(() => {
    dispatchEvent(new KeyboardEvent('keydown', { key: 'x' }));
    window.__rt.step(10);
  });
  await page.evaluate((seed) => window.__rt.seed(seed), SEED);
  await page.evaluate(([stage, player, build, laps]) => {
    const level = build.endsWith(':wrc') ? 8 : 7;
    const race = { engine: level, body: level, suspension: 8, drivetrain: 8, quality: 8 };
    window.__game.launch(stage, player, { ai: 11, aiCars: 'class', diff: 2, laps,
      build, levels: race });
  }, [STAGE, PLAYER, BUILD, LAPS]);
  await page.waitForTimeout(SETTLE_MS);
  // (parked on the brake 80 m to the side of the start: a car left on the line holds up every
  // AI that comes up behind it, which is not what the field check is for)
  await page.evaluate(() => {
    const car = window.__game.car;
    car.x += 80 * Math.cos(car.heading + Math.PI / 2);
    car.y += 80 * Math.sin(car.heading + Math.PI / 2);
    window.__game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0,
      reverse: 0, shiftUp: false, shiftDown: false });
  });
  const field = await page.evaluate(() => window.__game.ai.map((entry) => ({
    id: entry.car.spec.id, build: entry.car.build, name: entry.car.spec.name })));
  console.log('field:', field.map((car) => `${car.id} [${car.build}]`).join(', '));
  const traits = await page.evaluate(() => window.__game.ai.map((entry) => {
    const t = entry.drv.traits || {};
    return `${entry.car.spec.id} ${t.persona} pace ${Number(t.pace).toFixed(3)} skill ${
      Number(t.skill).toFixed(2)}`;
  }));
  console.log('drivers:', traits.join(' | '));
  const status = () => page.evaluate(() => {
    const game = window.__game;
    const entries = game.flow ? game.flow.entries.filter((entry) => !entry.player) : [];
    return { done: entries.filter((entry) => entry.finish != null).length, all: entries.length,
      state: game.flow ? game.flow.state : 'no flow', raceT: Math.round(game.race.t) };
  });
  // seconds each AI car spent making under 5 m in 5 s while on the stage (stalled), and where
  const stalls = {};
  const last = {};
  const sample = () => page.evaluate(() => window.__game.ai.map((entry) => [entry.car.spec.id,
    Math.round(entry.car._prog || 0), Math.round(Math.hypot(entry.car.vx, entry.car.vy)),
    entry.drv.state.follow ? 1 : 0, Math.round(entry.drv.state.vT || 0)]));
  // every 20 s: each car's [race time, progress m, speed m/s, queueing behind a car, target m/s]
  const timeline = {};
  let frames = 0, now = await status();
  while (frames < CAP && now.done < now.all) {
    await page.evaluate((count) => window.__rt.step(count), STEP);
    frames += STEP;
    now = await status();
    for (const [id, prog, speed, follow, target] of await sample()) {
      if (frames % 1200 === 0) (timeline[id] = timeline[id] || []).push([frames / 60, prog, speed,
        follow, target]);
      if (prog > 0 && id in last && prog - last[id] < 5) {
        stalls[id] = stalls[id] || { seconds: 0, at: prog };
        stalls[id].seconds += STEP / 60;
      }
      last[id] = prog;
    }
  }
  console.log(`after ${frames} frames (race time ${now.raceT} s, flow ${now.state}): `
    + `${now.done} of ${now.all} AI home (${field.length} from the start line)`);
  const times = await page.evaluate(() => window.__game.flow.entries.filter((entry) =>
    !entry.player).map((entry) => `${entry.car.spec.id} ${entry.time == null ? 'not home'
    : entry.time.toFixed(1) + ' s'}`));
  console.log('stage times:', times.join(', '));
  // (a lap race: each car's lap times, s, and the field's mean best lap)
  const laps = await page.evaluate(() => window.__game.flow.entries.filter((entry) =>
    !entry.player).map((entry) => ({ id: entry.car.spec.id, best: entry.best,
    laps: entry.laps.map((lap) => Math.round(lap * 10) / 10) })));
  const bests = laps.map((lap) => lap.best).filter((best) => best != null);
  if (bests.length) {
    console.log('laps:', laps.map((lap) => `${lap.id} best ${lap.best == null ? '-'
      : lap.best.toFixed(1)} [${lap.laps.join(' ')}]`).join(' | '));
    console.log(`mean best lap ${(bests.reduce((sum, best) => sum + best, 0) / bests.length)
      .toFixed(2)} s, spread ${(Math.max(...bests) - Math.min(...bests)).toFixed(2)} s`);
  }
  const slow = times.filter((line) => /not home|(\d+\.\d) s/.test(line) && (/not home/.test(line)
    || parseFloat(line.split(' ').slice(-2)[0]) > 140)).map((line) => line.split(' ')[0]);
  for (const id of slow) console.log('timeline', id, JSON.stringify(timeline[id]));
  console.log('stalled (s, at m):', Object.entries(stalls).map(([id, stall]) =>
    `${id} ${stall.seconds} s at ${stall.at}`).join(', ') || 'none');
} finally {
  await browser.close();
  server.stop();
}
console.log('page errors:', errors.length, errors.slice(0, 3).join(' | '));
process.exit(errors.length ? 1 : 0);
