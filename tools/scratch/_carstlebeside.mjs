// _carstlebeside.mjs - WHAT LIES BESIDE A CARSTLE TRACK (?carstle), as a driver sees it, 440x746:
// the car stands on the road by each of the first rail runs and gravel traps the level has (up to
// 3 of each), and by one tyre-stack bend; prints how many rails (points) and traps the level has.
// WEATHER=dry|rain|snow. node tools/scratch/_carstlebeside.mjs <dir> [a,b,c]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'beside') + '/', WEATHER = process.env.WEATHER || 'dry';
const KEYS = (process.argv[3] || 'a,b,c').split(',');
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const key of KEYS) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (err) => errors.push(`${key}: ${err}`));
  const id = `storyhub-carstle-${key}-track`;
  await page.goto(`${server.url}/?touch=1&pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1`
    + `&storyhub=1&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=${id}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
  await page.mouse.click(220, 370);
  await page.waitForTimeout(2500);
  const spots = await page.evaluate(() => {
    const level = window.__game.level, pts = level.subtrack.pts;
    const nearest = (x, y) => {
      let best = 0, gap = Infinity;
      pts.forEach((point, i) => { const d = Math.hypot(point.x - x, point.y - y); if (d < gap) [best, gap] = [i, d]; });
      return best;
    };
    const place = (label, x, y) => {
      const i = nearest(x, y), p = pts[i], q = pts[(i + 1) % pts.length];
      return [label, p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x)];
    };
    const rails = (level.barriers || []).filter((bar) => bar.kind === 'armco');
    const traps = (level.zones || []).filter((zone) => zone.surface.id === 'gravel' && zone.rot);
    const out = [];
    rails.slice(0, 3).forEach((bar, n) => { const mid = bar.pts[bar.pts.length >> 1]; out.push(place('rail' + n, mid[0], mid[1])); });
    const seen = [];
    for (const zone of traps) {
      if (seen.every(([sx, sy]) => Math.hypot(sx - zone.x, sy - zone.y) > 40) && seen.length < 3) {
        seen.push([zone.x, zone.y]); out.push(place('trap' + (seen.length - 1), zone.x, zone.y));
      }
    }
    const stack = (level.cones || []).find((cone) => cone.kind === 'tyrestack');
    if (stack) out.push(place('tyres', stack.x, stack.y));
    console.log('beside', JSON.stringify({ railRuns: rails.length, railPoints: rails.reduce((n, bar) => n + bar.pts.length, 0), trapPatches: traps.length }));
    return { out, counts: { railRuns: rails.length, railPoints: rails.reduce((n, bar) => n + bar.pts.length, 0), trapPatches: traps.length } };
  });
  console.log(key, JSON.stringify(spots.counts));
  if (WEATHER !== 'dry') {
    await page.evaluate(([levelId, mode]) => window.__game.launch(levelId, 'hatch-rwd', { ai: 0,
      weather: { mode, season: mode === 'snow' ? 3 : 2 }, time: 12 }), [id, WEATHER]);
    await page.waitForTimeout(4000);
  }
  for (const [label, x, y, heading] of spots.out) {
    await page.evaluate(([px, py, head]) => {
      const game = window.__game, car = game.car;
      game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 1, reverse: 0,
        shiftUp: false, shiftDown: false });
      car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
      game.renderer.snap(car);
    }, [x, y, heading]);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: `${OUT}${key}-${WEATHER}-${label}.png` });
    console.log('shot', key, label);
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
