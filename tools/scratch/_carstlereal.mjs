// _carstlereal.mjs - the Carstle's track DRIVEN in the page by the scripted driver (src/ai/
// autodrive.ts) on the player's own car, as a real session: (1) at the moat on THE SNAKE the round
// map and the car are pictured while really driving; (2) the best lap: lap 1 is driven into a
// gantry post near its end (a hit: it must NOT become the best), lap 2 is clean (it must).
// node tools/scratch/_carstlereal.mjs <out dir> [track c]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'carstlereal') + '/', KEY = process.argv[3] || 'c';
mkdirSync(OUT, { recursive: true });
const car = ROSTER.find((row) => stockLevels(row.id)) ;
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000, rep: 1500,
  home: 'carstle', carstleTrack: KEY, licences: ['driving'], done: ['tc1'], tried: true,
  started: true, owned: [{ id: 'c1', carId: 'hatch-rwd', condition: 'fair',
    levels: stockLevels('hatch-rwd'), uses: 0 }] } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
// (SMALL=1: a small page runs about as fast as the game does; the pictures need the phone's)
const SMALL = process.env.SMALL === '1';
const context = await browser.newContext({ viewport: SMALL ? { width: 320, height: 200 }
  : { width: 440, height: 746 }, deviceScaleFactor: SMALL ? 1 : 2, isMobile: !SMALL, hasTouch: !SMALL });
await context.addInitScript((data) => localStorage.setItem('carsim.story.v1', JSON.stringify(data)),
  store);
const page = await context.newPage();
page.setDefaultTimeout(600000);
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
  + `&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${KEY}-track`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(220, 370);
await page.waitForTimeout(2500);
// (the way EVENTS > THE CARSTLE TRACK launches it: a test drive; only these laps reach the cabinet)
await page.evaluate((levelId) => window.__game.launch(levelId, 'hatch-rwd', { ai: 0, testDrive: true,
  weather: { mode: 'dry', season: 2 }, time: 12 }), `storyhub-carstle-${KEY}-track`);
await page.waitForTimeout(2500);
// the driver, and which way a positive steer turns the car (probed from the grid, then restarted)
const setup = await page.evaluate(async () => {
  const game = window.__game, auto = await import('/src/ai/autodrive.ts');
  const driver = auto.createAutoDriver(game.level.subtrack);
  window.__real = { driver, mode: 'drive', log: [] };
  game.input.update = () => {
    const real = window.__real, car = game.car;
    if (real.mode === 'probe') return { steer: 0.6, throttle: 0.6, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false };
    const base = driver.drive(car);
    const toPost = real.post ? Math.hypot(real.post[0] - car.x, real.post[1] - car.y) : 1e9;
    const ahead = real.post && Math.cos(car.heading) * (real.post[0] - car.x)
      + Math.sin(car.heading) * (real.post[1] - car.y) > 0;
    if (real.post && game.lap.lap === 2 && game.lap.lapTime > 30 && toPost < 16 && toPost > 2.5 && ahead
      && (car.dmgHits ?? 0) === (real.hitsAtStart ??= (car.dmgHits ?? 0))) {
      const want = Math.atan2(real.post[1] - car.y, real.post[0] - car.x);
      let error = want - car.heading;
      while (error > Math.PI) error -= 2 * Math.PI;
      while (error < -Math.PI) error += 2 * Math.PI;
      return { ...base, steer: real.sign * Math.max(-1, Math.min(1, 2.5 * error)), throttle: 0.35,
        brake: 0, reverse: 0, shiftUp: false, shiftDown: false };
    }
    return { ...base, reverse: 0, shiftUp: false, shiftDown: false };
  };
  window.__real.mode = 'probe';
  const before = game.car.heading;
  await new Promise((done) => setTimeout(done, 2500));
  let delta = game.car.heading - before;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  // (no turn seen: the car did not move in the probe, and the way a car turns is what every other
  // run found: a positive steer turns it clockwise)
  window.__real.sign = delta < 0 ? -1 : 1;
  window.__real.mode = 'drive';
  game.restart();
  return { probeDelta: +delta.toFixed(2) };
});
console.log('steer probe', JSON.stringify(setup));
await page.waitForTimeout(2500);
const state = () => page.evaluate(() => {
  const game = window.__game, lap = game.lap, save = JSON.parse(localStorage
    .getItem('carsim.story.v1')).save;
  return { lap: lap.lap, last: lap.lastTime, best: lap.bestTime, now: +lap.lapTime.toFixed(1),
    hits: game.car.dmgHits ?? 0, touches: game.car.dmgTouches ?? 0,
    speed: +Math.hypot(game.car.vx, game.car.vy).toFixed(1),
    kept: save.carstleBest ?? null, x: +game.car.x.toFixed(0), y: +game.car.y.toFixed(0) };
});
// (1) the moat on the snake: drive until the car is at it, then picture it
let shotMoat = false, hitSet = false, tick = 0, stillFor = 0;
const began = Date.now();
for (;;) {
  const now = await state();
  tick++;
  // (lap 1 hit something and the driver cannot reverse: a reset gets it going, and marks the lap
  // unclean, which it is already)
  if (now.lap === 2 && now.hits > 0 && now.speed < 0.3) {
    stillFor++;
    if (stillFor >= 5) {
      await page.evaluate(() => window.__game.reset());
      stillFor = 0;
      console.log('lap 2: stuck after the hit, RESET', JSON.stringify(now));
    }
  } else stillFor = 0;
  if (tick % 12 === 0) console.log('t', Math.round((Date.now() - began) / 1000), JSON.stringify(now));
  if (KEY === 'c' && !shotMoat && now.lap === 1 && Math.abs(now.x - 10) < 6 && Math.abs(now.y + 78) < 6) {
    shotMoat = true;
    await page.screenshot({ path: `${OUT}${KEY}-moat-driving.png` });
    console.log('moat shot', JSON.stringify(now));
  }
  if (!hitSet) {
    hitSet = true;
    const post = await page.evaluate(() => {
      const gantry = window.__game.level.props.find((prop) => prop.kind === 'gantry');
      const across = [Math.cos(gantry.rot), Math.sin(gantry.rot)], half = gantry.wid / 2;
      window.__real.post = [gantry.x + across[0] * half, gantry.y + across[1] * half];
      return window.__real.post;
    });
    console.log('lap 2 will steer at the gantry post', JSON.stringify(post));
  }
  if (now.lap === 2) {
    if (!global.__logged) {
      global.__logged = true;
      console.log('after lap 1', JSON.stringify(now));
    }
  }
  if (now.lap >= 3 || Date.now() - began > 780000) {
    console.log('after lap 2', JSON.stringify(now));
    break;
  }
  await page.waitForTimeout(400);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await context.close();
await browser.close();
server.stop?.();
process.exit(0);
