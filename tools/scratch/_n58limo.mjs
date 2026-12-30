// _n58limo.mjs - a long vehicle part way round the mansion's ring drive, before and after the
// ring was widened (?homegarage): the vehicle stands on the ring's middle line at a quarter turn,
// nose along the drive (the rear axle cuts in a little, as at walking pace), the whole mansion
// frame from above. node tools/scratch/_n58limo.mjs <out dir> [car id] [garage 1|0]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';

const OUT = (process.argv[2] || 'n58limo') + '/', CAR = process.argv[3] || 'routemonster';
const ON = process.argv[4] !== '0';
const row = ROSTER.find((entry) => entry.id === CAR), base = row.lf + row.lr;
const RING = ON ? 13.5 : 13, CENTRE = [0, -14];
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const angleDeg of [20, 125]) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + `&storyhub=1&homebuy=1&flyfields=1&flylive=1&night=0&car=${CAR}&level=storyhub-mansion`
    + (ON ? '&homegarage=1' : ''));
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  // (the front axle on the middle line, the body's middle half a wheelbase behind it, a little
  // inside: the rear axle's circle)
  const turn = Math.sqrt(RING * RING - (base / 2) ** 2);
  const angle = angleDeg * Math.PI / 180, lead = Math.atan2(base / 2, turn);
  const pose = [CENTRE[0] + turn * Math.cos(angle - lead), CENTRE[1] + turn * Math.sin(angle - lead),
    angle + Math.PI / 2 - lead];
  await page.evaluate(([px, py, head]) => {
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
    game.renderer.snap(car);
    game.renderer.setScene?.({ x: 0, y: -10, zoom: 0.26 });
  }, pose);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}${CAR}-${ON ? 'after' : 'before'}-${angleDeg}.png` });
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
