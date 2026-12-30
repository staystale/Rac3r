// _n63pics.mjs - A LAP BY THE PARKED FIELD: the Carstle's track with 250 cars at home, the car stood on
// the road beside the field at two places a layout, day or night (env NIGHT=1).
// node tools/scratch/_n63pics.mjs <out dir> [a,b,c] [counts 250]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const KEYS = (process.argv[3] || 'a,b,c').split(','), COUNTS = (process.argv[4] || '250').split(',').map(Number);
const OUT = (process.argv[2] || 'n63pics') + '/';
// where the car stands: beside the field on each layout (m, m, heading in degrees)
const SPOTS = { a: [['south-leg', -14, 84, 0], ['apron', 10, 87, 0]],
  b: [['west-leg', -70, -11.5, 180], ['gap', -52, -11.5, 180]], c: [['west-leg', -92, 14, -90], ['north', -88, -45, -90]] };
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
mkdirSync(OUT, { recursive: true });
const storeOf = (count, key) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000,
  rep: 1700, licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: 'carstle',
  carstleTrack: key, cards: { homes: ['carstle'], offers: [], guides: ['garage'] },
  owned: Array.from({ length: Math.max(1, count) }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) for (const count of COUNTS) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((store) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(store));
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.__draw = [];
    window.requestAnimationFrame = (frame) => raf((now) => {
      const began = performance.now();
      try { frame(now); } finally { window.__work.push(performance.now() - began); }
    });
  }, storeOf(count, key));
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  page.on('pageerror', (err) => errors.push(`${key} ${count}: ${err}`));
  await page.goto(`${server.url}/?touch=1&story=1&storyhub=1&storybank=1&storymoney=1&homecars=1`
    + '&homebuy=1&carstle=1&owncards=1&homegarage=1&storyevents=1&newevents=1&menu=1&loadscreen=0'
    + `&flylive=1&flyfields=1&noaudio=1&guide=0&night=${process.env.NIGHT ? 1 : 0}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(3000);
  await page.locator('#menu button', { hasText: /EVENTS/ }).first().click();
  await page.waitForTimeout(2500);
  await page.locator('#menu button', { hasText: /THE CARSTLE TRACK/ }).first().click();
  await page.waitForFunction("window.__game.level && /-track$/.test(window.__game.level.id)", null,
    { timeout: 180000 });
  await page.waitForTimeout(4000);
  // (the car stood on the road beside the field, brake on, the standing cars waking as they come in view)
  for (const [label, px, py, degrees] of SPOTS[key]) {
    await page.evaluate(([x, y, head]) => {
      const game = window.__game, car = game.car;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
      Object.assign(car, { x, y, heading: head, yawRate: 0, vx: 0, vy: 0 });
      game.renderer.snap(car);
    }, [px, py, degrees * Math.PI / 180]);
    await page.waitForTimeout(4000);
    await page.screenshot({ path: `${OUT}${key}-${count}-${label}${process.env.NIGHT ? '-night' : ''}.png` });
    console.log(key, count, label, 'awake', await page.evaluate(() => window.__game.traffic.cars.length));
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
