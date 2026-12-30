// _n63hit.mjs - A REAL DRIVE INTO A ROW OF YOUR PARKED CARS on the Carstle's track (?homegarage):
// track A, the east lawn's row, the car coasting west at 40 and at 100 km/h from 28 m off. Logs
// every 50 ms: our speed, how many standing cars are moving, how far the first six have been
// shoved, their dents, the crash sounds asked for; then RESTART: every car back at its place with
// no dent, and the save (localStorage) the same text before the drive, after the hit and after the
// restart. node tools/scratch/_n63hit.mjs [speeds 40,100]   env: SIZE=440x746 PICS=dir
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const SPEEDS = (process.argv[2] || '40,100').split(',').map(Number);
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
if (process.env.PICS) mkdirSync(process.env.PICS, { recursive: true });
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000, rep: 1700,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: 'a', cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: 250 }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const kmh of SPEEDS) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((data) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(data)), store);
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (err) => errors.push(`${kmh}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&homebuy=1&carstle=1&owncards=1&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0'
    + '&flylive=1&flyfields=1&noaudio=1&guide=0&night=0');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(3000);
  const saveBefore = await page.evaluate(() => localStorage.getItem('carsim.story.v1'));
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /THE CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)", null,
    { timeout: 180000 });
  await page.waitForTimeout(6000);
  // the target: the eastmost standing car of the east lawn; the spy on the crash sounds
  const setup = await page.evaluate(async (speed) => {
    const game = window.__game, state = await import('/src/game/state.ts');
    window.__sounds = 0;
    const audio = state.shared.audio, real = audio && audio.crashes;
    if (real) audio.crashes = (...args) => { window.__sounds += (args[0] || []).length; return real.apply(audio, args); };
    const rows = game.traffic.parked.filter((row) => row.isYard && row.car.x > 50 && row.car.y > -23
      && row.car.y < 9).sort((one, two) => two.car.x - one.car.x);
    const target = rows[0].car;
    window.__start = game.traffic.parked.filter((row) => row.isYard).map((row) => [row.car.x, row.car.y,
      row.car.heading]);
    window.__first = rows.slice(0, 6).map((row) => row.car);
    window.__home = window.__first.map((car) => [car.x, car.y]);
    window.__speed = speed;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    const car = game.car;
    Object.assign(car, { x: target.x + 28, y: target.y, heading: Math.PI, vx: -speed / 3.6, vy: 0,
      yawRate: 0 });
    game.renderer.snap(car);
    return { x: target.x, y: target.y, standing: rows.length };
  }, kmh);
  console.log(`${kmh} km/h: aimed at the car at ${setup.x.toFixed(1)}, ${setup.y.toFixed(1)}; `
    + `${setup.standing} cars on that lawn`);
  const log = [];
  for (let step = 0; step < 40; step++) {
    log.push(await page.evaluate(() => {
      const game = window.__game, car = game.car;
      const moved = game.traffic.parked.filter((row) => row.isYard && !row.asleep).length;
      const shoved = window.__first.map((other, i) => Math.round(Math.hypot(other.x - window.__home[i][0],
        other.y - window.__home[i][1]) * 10) / 10);
      const dents = window.__first.map((other) => Math.round((other.dmg || []).reduce((sum, hit) => sum + hit, 0)
        * 100) / 100);
      return [Math.round(Math.hypot(car.vx, car.vy) * 3.6), moved, shoved, dents, window.__sounds];
    }));
    if (step === 6 && process.env.PICS) await page.screenshot({ path: `${process.env.PICS}/hit-${kmh}.png` });
    await page.waitForTimeout(60);
  }
  console.log(`${kmh} km/h [our km/h, cars moving, shove m of the first six, their dents, sounds]`);
  log.filter((row, i) => i % 3 === 0).forEach((row) => console.log('  ' + JSON.stringify(row)));
  const saveHit = await page.evaluate(() => localStorage.getItem('carsim.story.v1'));
  await page.evaluate(() => window.__game.restart());
  await page.waitForTimeout(6000);
  const after = await page.evaluate(() => {
    const rows = window.__game.traffic.parked.filter((row) => row.isYard);
    const back = rows.filter((row, i) => Math.hypot(row.car.x - window.__start[i][0], row.car.y - window.__start[i][1]) < 0.05
      && Math.abs(row.car.heading - window.__start[i][2]) < 0.01).length;
    const dented = rows.filter((row) => (row.car.dmg || []).some((hit) => hit > 0)).length;
    return { cars: rows.length, back, dented, asleep: rows.filter((row) => row.asleep).length };
  });
  const saveAfter = await page.evaluate(() => localStorage.getItem('carsim.story.v1'));
  console.log(`${kmh} km/h after RESTART: ${JSON.stringify(after)}; save unchanged: before=hit `
    + `${saveBefore === saveHit}, before=after ${saveBefore === saveAfter}, hit=after ${saveHit === saveAfter}`);
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
