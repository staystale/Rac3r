// _carstledrive.mjs - the Carstle's tracks as a driver sees them (?carstle): the car stands on the
// road at named places, at 440x746, and the frame is taken. node tools/scratch/_carstledrive.mjs <dir>
// [a,b,c]. Places are given as world points; the car is put on the nearest point of the road,
// facing the way the road runs.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'carstledrive') + '/';
const KEYS = (process.argv[3] || 'a,b,c').split(',');
mkdirSync(OUT, { recursive: true });
// (the controls' names are the places on the pick screen's cards and the plan pictures)
const PLACES = {
  a: [['esse-one', 118, -112], ['esse-two', -130, -126], ['hairpin', 92, -176], ['start', -100, 100]],
  b: [['north-deck', -16, -66], ['west-deck', -45, -12.5], ['keep', -23.5, -32],
    ['north-esse', 96, -142], ['start', 0, 100]],
  c: [['hairpin-one', -72, -100], ['hairpin-two', 52, -120], ['moat', 10, -78], ['start', 78, -26]],
};
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${key}: ${err}`));
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + `&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${key}-track`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(220, 370);
  await page.waitForTimeout(3000);
  for (const [label, x, y] of PLACES[key]) {
    await page.evaluate(([tx, ty]) => {
      const game = window.__game, track = game.level.subtrack, car = game.car;
      let best = track.pts[0], gap = Infinity;
      for (const point of track.pts) {
        const away = Math.hypot(point.x - tx, point.y - ty);
        if (away < gap) [best, gap] = [point, away];
      }
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
      car.x = best.x;
      car.y = best.y;
      car.heading = best.heading;
      car.vx = 0;
      car.vy = 0;
      car.yawRate = 0;
      game.renderer.snap(car);
    }, [x, y]);
    await page.waitForTimeout(2500);
    console.log(key, label, 'cones in the level', await page.evaluate(() => JSON.stringify({
      level: (window.__game.level.cones || []).length, field: window.__game.cones.list.length,
      boards: (window.__game.level.boards || []).length })));
    await page.screenshot({ path: `${OUT}${key}-${label}.png` });
    console.log('shot', key, label);
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
